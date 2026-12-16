"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { motion } from "motion/react";
import type { BuildingId } from "@/types/game";
import { CAMPUS_ORDER, PLAZA_RADIUS, ROAD_RADIUS, SLOTS, SPUR_ANGLES, makeRng, screenAngleToWorld } from "./campus3d/layout";
import { STATUS_ICON, STATUS_LABEL, type Campus3DBuilding } from "./Campus3D";

export interface CampusOverviewMapProps {
  open: boolean;
  onClose: () => void;
  /** A marker was chosen: close and fly the campus camera there (or navigate to the campus). */
  onPick: (id: BuildingId) => void;
  buildings: Campus3DBuilding[];
  accents: Record<BuildingId, string>;
  reducedMotion: boolean;
}

const S2 = Math.SQRT1_2;
/** Top-down, rotated so "up" on the map is "into the distance" in the 3D view. */
const toMap = (x: number, z: number): [number, number] => [(x - z) * S2, (x + z) * S2];
const HALF = 62;

const STATUS_FILL: Record<Campus3DBuilding["status"], string> = {
  locked: "#8B93A3",
  available: "#F2B640",
  in_progress: "#7B5CD6",
  completed: "#159A8C",
};

function footprint(id: BuildingId): string {
  const s = SLOTS[id];
  const cos = Math.cos(s.rotY);
  const sin = Math.sin(s.rotY);
  return [
    [-s.halfW, -s.halfD],
    [s.halfW, -s.halfD],
    [s.halfW, s.halfD],
    [-s.halfW, s.halfD],
  ]
    .map(([lx, lz]) => toMap(s.x + lx * cos + lz * sin, s.z - lx * sin + lz * cos).join(","))
    .join(" ");
}

const TREES = (() => {
  const rng = makeRng(12);
  const out: [number, number, number][] = [];
  while (out.length < 46) {
    const x = (rng() - 0.5) * HALF * 2;
    const y = (rng() - 0.5) * HALF * 2;
    const r = Math.hypot(x, y);
    if (Math.abs(r - ROAD_RADIUS) < 6 || r < PLAZA_RADIUS + 2) continue;
    if (CAMPUS_ORDER.some((id) => Math.hypot(toMap(SLOTS[id].x, SLOTS[id].z)[0] - x, toMap(SLOTS[id].x, SLOTS[id].z)[1] - y) < 13)) continue;
    if (SPUR_ANGLES.some((a) => {
      const [wx, wz] = screenAngleToWorld(a, 1);
      const [dx, dy] = toMap(wx, wz);
      return Math.abs(x * dy - y * dx) < 5 && x * dx + y * dy > 0;
    })) continue;
    out.push([x, y, 1.6 + rng() * 1.4]);
  }
  return out;
})();

/**
 * Square top-down overview of the campus with one diamond marker per NOVA building.
 * A modal dialog: focus is trapped inside, Esc or the close button dismisses it.
 */
export function CampusOverviewMap({ open, onClose, onPick, buildings, accents, reducedMotion }: CampusOverviewMapProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    const first = panelRef.current?.querySelector<HTMLElement>("[data-marker]");
    first?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll<HTMLElement>("button")];
      if (items.length === 0) return;
      const i = items.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        items[items.length - 1].focus();
      } else if (!e.shiftKey && i === items.length - 1) {
        e.preventDefault();
        items[0].focus();
      }
    };
    window.addEventListener("keydown", key, true);
    return () => {
      window.removeEventListener("keydown", key, true);
      restoreRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const ringPath = (() => {
    const pts = Array.from({ length: 73 }, (_, i) => {
      const a = (i / 72) * Math.PI * 2;
      return `${(Math.cos(a) * ROAD_RADIUS).toFixed(2)},${(Math.sin(a) * ROAD_RADIUS).toFixed(2)}`;
    });
    return `M ${pts.join(" L ")} Z`;
  })();

  return (
    <div className="ovm" role="presentation" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="ovm-panel"
        initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="ovm-head">
          <h2 id={titleId} className="ovm-title">NOVA campus map</h2>
          <button type="button" className="hud-icon-btn" onClick={onClose} aria-label="Close map">
            <X size={20} strokeWidth={1.75} aria-hidden />
          </button>
        </div>
        <div className="ovm-map">
          <svg viewBox={`${-HALF} ${-HALF} ${HALF * 2} ${HALF * 2}`} aria-hidden className="ovm-svg">
            <rect x={-HALF} y={-HALF} width={HALF * 2} height={HALF * 2} fill="#BCCBA3" />
            {TREES.map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? "#8DB474" : "#6F9B62"} />
            ))}
            {SPUR_ANGLES.map((a) => {
              const [x1, z1] = screenAngleToWorld(a, ROAD_RADIUS);
              const [x2, z2] = screenAngleToWorld(a, 140);
              const [p1, q1] = toMap(x1, z1);
              const [p2, q2] = toMap(x2, z2);
              return <line key={a} x1={p1} y1={q1} x2={p2} y2={q2} stroke="#E6D5AE" strokeWidth={5} />;
            })}
            <path d={ringPath} fill="none" stroke="#EFE8D6" strokeWidth={9} />
            <path d={ringPath} fill="none" stroke="#E6D5AE" strokeWidth={5} />
            <path d={ringPath} fill="none" stroke="#FBFAF6" strokeWidth={0.4} strokeDasharray="1.6 2.2" />
            <circle r={PLAZA_RADIUS} fill="#EFE8D6" />
            <circle r={3.4} fill="#8EC3E6" stroke="#FBFAF6" strokeWidth={0.8} />
            {CAMPUS_ORDER.map((id) => {
              const s = SLOTS[id];
              const [sx, sy] = toMap(s.stop[0], s.stop[1]);
              const [bx, by] = toMap(s.x, s.z);
              const b = buildings.find((x) => x.id === id);
              const locked = b?.status === "locked";
              return (
                <g key={id}>
                  <line x1={sx} y1={sy} x2={bx} y2={by} stroke="#EFE8D6" strokeWidth={3} />
                  <polygon points={footprint(id)} fill={locked ? "#BDBAB2" : accents[id]} stroke="#14213D" strokeWidth={0.6} />
                  {locked && <polygon points={footprint(id)} fill="url(#ovm-hatch)" />}
                </g>
              );
            })}
            <defs>
              <pattern id="ovm-hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="1.2" height="3" fill="#F2B640" opacity="0.8" />
              </pattern>
            </defs>
          </svg>
          {buildings.map((b) => {
            const [mx, my] = toMap(SLOTS[b.id].x, SLOTS[b.id].z);
            const Icon = STATUS_ICON[b.status];
            return (
              <button
                key={b.id}
                type="button"
                data-marker
                className="ovm-marker"
                data-status={b.status}
                style={{ left: `${((mx + HALF) / (HALF * 2)) * 100}%`, top: `${((my + HALF) / (HALF * 2)) * 100}%` }}
                aria-label={`${b.name} — Chapter ${b.chapter}: ${b.missionTitle} — ${STATUS_LABEL[b.status]}. Go there.`}
                onClick={() => onPick(b.id)}
              >
                <span className="ovm-diamond" style={{ ["--st" as string]: STATUS_FILL[b.status] }} aria-hidden>
                  <span>{b.chapter}</span>
                </span>
                <span className="ovm-label" aria-hidden>
                  <Icon size={14} strokeWidth={2} /> {b.name}
                </span>
              </button>
            );
          })}
        </div>
        <ul className="ovm-legend" aria-label="Legend">
          {(Object.keys(STATUS_LABEL) as Campus3DBuilding["status"][]).map((k) => {
            const Icon = STATUS_ICON[k];
            return (
              <li key={k}>
                <span className="ovm-legend__swatch" style={{ background: STATUS_FILL[k] }} aria-hidden>
                  <Icon size={12} strokeWidth={2.25} />
                </span>
                {STATUS_LABEL[k]}
              </li>
            );
          })}
        </ul>
      </motion.div>
    </div>
  );
}
