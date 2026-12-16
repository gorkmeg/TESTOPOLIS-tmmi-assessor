"use client";

import { useEffect, useRef, useState } from "react";
import { Flag, Lock, LocateFixed, MapPin, Minus, Plus, RotateCcw, RotateCw, Star } from "lucide-react";
import type { BuildingId } from "@/types/game";
import { CAMPUS_ORDER, type CampusStatus } from "./campus3d/layout";
import type { CampusEngine, ScreenRect } from "./campus3d/engine";

export type { CampusStatus };

export interface Campus3DBuilding {
  id: BuildingId;
  name: string;
  chapter: number;
  missionTitle: string;
  status: CampusStatus;
  /** How the building unlocks (lockReason), shown in the lock tooltip. */
  lockReason?: string | null;
}

export interface Campus3DProps {
  buildings: Campus3DBuilding[];
  accents: Record<BuildingId, string>;
  /** Statuses the learner saw on the previous visit; changes since then animate in. */
  initialStatuses: Record<BuildingId, CampusStatus>;
  selectedId: BuildingId | null;
  onSelect: (id: BuildingId) => void;
  reducedMotion: boolean;
  /** Fly the camera to a building whenever `n` changes (e.g. picked on the overview map). */
  focusRequest?: { id: BuildingId; n: number } | null;
  /** Map keyboard shortcuts (arrows, +/-, Esc) are ignored while false, e.g. when a dialog is open. */
  keyboardEnabled?: boolean;
  /** Pixels covered by HUD at the top and bottom, so the overview frames the free area. */
  insets?: { top: number; bottom: number };
  /** Screen rectangles of HUD panels that building name tags should slide below. */
  getAvoidRects?: () => DOMRect[];
  /** Hover / focus preview (null when the pointer or focus leaves a building). */
  onPreview?: (id: BuildingId | null) => void;
  /** An unlocked building was activated: called after the short camera fly-in. */
  onOpen?: (id: BuildingId) => void;
}

export const STATUS_LABEL: Record<CampusStatus, string> = {
  locked: "Locked",
  available: "Available",
  in_progress: "In progress",
  completed: "Completed",
};

export const STATUS_ICON = { locked: Lock, available: MapPin, in_progress: Flag, completed: Star } as const;

function detectWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Full-bleed 3D campus. three.js is loaded on demand; buildings are made keyboard
 * accessible by real <button>s positioned over their projected screen rectangles.
 */
export function Campus3D(props: Campus3DProps) {
  const { buildings, selectedId, onSelect, reducedMotion, focusRequest, keyboardEnabled = true, insets } = props;
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<CampusEngine | null>(null);
  const btnRefs = useRef<Partial<Record<BuildingId, HTMLButtonElement | null>>>({});
  const latest = useRef(props);
  const [webgl] = useState(detectWebGL);
  const [failed, setFailed] = useState(false);
  const [placed, setPlaced] = useState(false);
  const dragged = useRef(false);
  const openTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (openTimer.current) window.clearTimeout(openTimer.current);
    },
    [],
  );

  useEffect(() => {
    latest.current = props;
  });

  // Create the engine once.
  useEffect(() => {
    if (!webgl) return;
    let cancelled = false;
    const onProject = (rects: Record<BuildingId, ScreenRect>) => {
      const wrap = wrapRef.current?.getBoundingClientRect();
      const avoid = (latest.current.getAvoidRects?.() ?? []).map((a) => ({
        left: a.left - (wrap?.left ?? 0),
        right: a.right - (wrap?.left ?? 0),
        bottom: a.bottom - (wrap?.top ?? 0),
      }));
      for (const id of CAMPUS_ORDER) {
        const el = btnRefs.current[id];
        const r = rects[id];
        if (!el || !r) continue;
        el.style.transform = `translate(${Math.round(r.x)}px, ${Math.round(r.y)}px)`;
        el.style.width = `${Math.round(r.w)}px`;
        el.style.height = `${Math.round(r.h)}px`;
        // Slide the name tag down (within the building) when a HUD panel covers its spot.
        const cx = r.x + r.w / 2;
        let minTop = 80; // never above the top edge of the screen
        for (const a of avoid) if (cx + 100 > a.left && cx - 100 < a.right) minTop = Math.max(minTop, a.bottom + 44);
        const dy = Math.min(Math.max(0, minTop - r.y), Math.max(0, r.h - 20));
        el.style.setProperty("--tag-dy", `${Math.round(dy)}px`);
      }
      setPlaced(true);
    };
    import("./campus3d/engine")
      .then(({ CampusEngine }) => {
        if (cancelled || !canvasRef.current) return;
        const p = latest.current;
        const statuses = Object.fromEntries(p.buildings.map((b) => [b.id, b.status])) as Record<BuildingId, CampusStatus>;
        engineRef.current = new CampusEngine({
          canvas: canvasRef.current,
          accents: p.accents,
          initialStatuses: p.initialStatuses,
          statuses,
          selected: p.selectedId,
          reducedMotion: p.reducedMotion,
          onProject,
        });
        if (p.insets) engineRef.current.setInsets(p.insets.top, p.insets.bottom);
        if (p.focusRequest) engineRef.current.focus(p.focusRequest.id);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [webgl]);

  const statusKey = buildings.map((b) => b.status).join(",");
  useEffect(() => {
    const statuses = Object.fromEntries(latest.current.buildings.map((b) => [b.id, b.status])) as Record<BuildingId, CampusStatus>;
    engineRef.current?.setStatuses(statuses);
  }, [statusKey]);

  const insetTop = insets?.top ?? 0;
  const insetBottom = insets?.bottom ?? 0;
  useEffect(() => {
    engineRef.current?.setInsets(insetTop, insetBottom);
  }, [insetTop, insetBottom]);

  useEffect(() => {
    engineRef.current?.setSelected(selectedId);
  }, [selectedId]);

  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    if (focusRequest) engineRef.current?.focus(focusRequest.id);
  }, [focusRequest]);

  // Pointer: drag to pan, wheel / pinch to zoom.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !webgl) return;
    const pts = new Map<number, { x: number; y: number }>();
    let start: { x: number; y: number } | null = null;
    let pinch = 0;
    let twist = 0;
    let rotating = false;
    const menu = (e: MouseEvent) => e.preventDefault();
    const local = (e: PointerEvent | WheelEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 && e.button !== 2 && e.pointerType === "mouse") return;
      if ((e.target as HTMLElement).closest("[data-map-ui]")) return;
      pts.set(e.pointerId, local(e));
      start = local(e);
      rotating = e.button === 2 || e.shiftKey;
      dragged.current = false;
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
        twist = Math.atan2(b.y - a.y, b.x - a.x);
      }
    };
    const move = (e: PointerEvent) => {
      const prev = pts.get(e.pointerId);
      if (!prev || !start) return;
      const p = local(e);
      if (pts.size >= 2) {
        pts.set(e.pointerId, p);
        const [a, b] = [...pts.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        if (pinch > 0) engineRef.current?.zoomBy(dist / pinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
        if (pinch > 0) engineRef.current?.rotateBy(-(ang - twist), true);
        pinch = dist;
        twist = ang;
        dragged.current = true;
        return;
      }
      if (!dragged.current && Math.hypot(p.x - start.x, p.y - start.y) > 6) {
        dragged.current = true;
        el.setPointerCapture(e.pointerId);
        el.dataset.dragging = "true";
      }
      if (dragged.current && rotating) engineRef.current?.rotateBy(-(p.x - prev.x) * 0.008, true);
      else if (dragged.current) engineRef.current?.panBy(p.x - prev.x, p.y - prev.y);
      pts.set(e.pointerId, p);
    };
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (pts.size === 0) {
        start = null;
        delete el.dataset.dragging;
        // The click (if any) fires right after pointerup; clear the drag flag after it.
        window.setTimeout(() => {
          dragged.current = false;
        }, 0);
      }
      pinch = 0;
    };
    const wheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest("[data-map-ui]")) return;
      e.preventDefault();
      const p = local(e);
      engineRef.current?.zoomBy(Math.exp(-e.deltaY * 0.0015), p.x, p.y);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("contextmenu", menu);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("contextmenu", menu);
    };
  }, [webgl]);

  // Keyboard: arrows pan, +/- zoom, Esc returns to the overview.
  useEffect(() => {
    if (!keyboardEnabled || !webgl) return;
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, select, [role=dialog]") || t.isContentEditable)) return;
      const eng = engineRef.current;
      if (!eng) return;
      const step = 70;
      switch (e.key) {
        case "ArrowLeft":
          eng.panBy(step, 0);
          break;
        case "ArrowRight":
          eng.panBy(-step, 0);
          break;
        case "ArrowUp":
          eng.panBy(0, step);
          break;
        case "ArrowDown":
          eng.panBy(0, -step);
          break;
        case "+":
        case "=":
          eng.zoomBy(1.25);
          break;
        case "-":
        case "_":
          eng.zoomBy(1 / 1.25);
          break;
        case "Escape":
          eng.overview();
          break;
        case "q":
        case "Q":
          eng.rotateBy(-Math.PI / 4);
          break;
        case "e":
        case "E":
          eng.rotateBy(Math.PI / 4);
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [keyboardEnabled, webgl]);

  const choose = (id: BuildingId) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    onSelect(id);
    engineRef.current?.focus(id);
    const b = buildings.find((x) => x.id === id);
    if (!b || b.status === "locked") return;
    // Unlocked: a short fly-in, then straight into the mission.
    if (openTimer.current) window.clearTimeout(openTimer.current);
    openTimer.current = window.setTimeout(() => props.onOpen?.(id), reducedMotion ? 0 : 650);
  };

  if (!webgl || failed) {
    return (
      <div className="c3d-fallback">
        <div className="c3d-fallback__box">
          <p className="c3d-fallback__title">The 3D campus needs WebGL</p>
          <p>Your browser could not start it, so here is the campus as a list. Everything in the game still works.</p>
          <ol>
            {buildings.map((b) => {
              const Icon = STATUS_ICON[b.status];
              return (
                <li key={b.id}>
                  <button type="button" aria-pressed={b.id === selectedId} onClick={() => onSelect(b.id)} className="c3d-fallback__item">
                    <span className="c3d-num" aria-hidden>{b.chapter}</span>
                    <span className="c3d-fallback__name">{b.name}</span>
                    <span className="c3d-fallback__status">
                      <Icon size={16} strokeWidth={1.75} aria-hidden /> {STATUS_LABEL[b.status]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="c3d" aria-label="NOVA campus map. Drag or use the arrow keys to pan, plus and minus to zoom, right-drag, Shift-drag or Q and E to rotate, Escape for the overview.">
      <canvas ref={canvasRef} className="c3d-canvas" aria-hidden />
      <div className="c3d-hits" data-placed={placed ? "true" : undefined}>
        {buildings.map((b) => {
          const Icon = STATUS_ICON[b.status];
          const sel = b.id === selectedId;
          return (
            <button
              key={b.id}
              ref={(el) => {
                btnRefs.current[b.id] = el;
              }}
              type="button"
              className="c3d-hit"
              data-status={b.status}
              data-selected={sel ? "true" : undefined}
              aria-pressed={sel}
              aria-label={`${b.name} — Chapter ${b.chapter}: ${b.missionTitle} — ${STATUS_LABEL[b.status]}${b.status === "locked" ? "" : b.status === "completed" ? ". Opens results" : ". Opens mission"}`}
              aria-describedby={b.status === "locked" ? `c3d-tip-${b.id}` : undefined}
              onClick={() => choose(b.id)}
              onPointerEnter={() => props.onPreview?.(b.id)}
              onPointerLeave={() => props.onPreview?.(null)}
              onFocus={() => props.onPreview?.(b.id)}
              onBlur={() => props.onPreview?.(null)}
            >
              {b.status === "locked" && (
                <>
                  <span className="c3d-lock" aria-hidden>
                    <Lock size={22} strokeWidth={2.25} />
                  </span>
                  <span className="c3d-tip" id={`c3d-tip-${b.id}`} role="tooltip">
                    <strong>Locked.</strong> {b.lockReason ?? "Complete the earlier chapters first."}
                  </span>
                </>
              )}
              <span className="c3d-tag" aria-hidden>
                <span className="c3d-num">{b.chapter}</span>
                <span className="c3d-tag__name">{b.name}</span>
                <Icon size={15} strokeWidth={2} className="c3d-tag__icon" />
              </span>
            </button>
          );
        })}
      </div>
      <div className="c3d-ctl" data-map-ui role="group" aria-label="Map view">
        <button type="button" onClick={() => engineRef.current?.rotateBy(-Math.PI / 4)} aria-label="Rotate left" title="Rotate left (Q)">
          <RotateCcw size={20} strokeWidth={1.75} aria-hidden />
        </button>
        <button type="button" onClick={() => engineRef.current?.rotateBy(Math.PI / 4)} aria-label="Rotate right" title="Rotate right (E)">
          <RotateCw size={20} strokeWidth={1.75} aria-hidden />
        </button>
        <button type="button" onClick={() => engineRef.current?.zoomBy(1.25)} aria-label="Zoom in" title="Zoom in (+)">
          <Plus size={20} strokeWidth={1.75} aria-hidden />
        </button>
        <button type="button" onClick={() => engineRef.current?.zoomBy(1 / 1.25)} aria-label="Zoom out" title="Zoom out (−)">
          <Minus size={20} strokeWidth={1.75} aria-hidden />
        </button>
        <button type="button" onClick={() => engineRef.current?.overview()} aria-label="Show the whole campus and reset rotation" title="Overview (Esc)">
          <LocateFixed size={20} strokeWidth={1.75} aria-hidden />
        </button>
      </div>
    </div>
  );
}
