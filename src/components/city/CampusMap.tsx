"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactElement } from "react";
import { motion } from "motion/react";
import { LocateFixed, Minus, Plus } from "lucide-react";
import type { BuildingId } from "@/types/game";
import { BUILDINGS } from "@/data/world";
import { BUILDING_ART } from "./buildings";
import { Bench, INK, Lamp, P, PAPER, PineTree, Tree, pts } from "./iso";

export type CampusBuildingStatus = "locked" | "available" | "in_progress" | "completed";

export interface CampusBuildingView {
  id: BuildingId;
  name: string;
  status: CampusBuildingStatus;
  chapterLabel: string;
  missionTitle: string;
}

export interface CampusMapProps {
  buildings: CampusBuildingView[];
  selectedId: BuildingId | null;
  onSelect: (id: BuildingId) => void;
  reducedMotion: boolean;
}

const G = 110; // plane units per grid cell
const VB = { x: -680, y: -210, w: 1540, h: 860 };
const MIN_Z = 0.7;
const MAX_Z = 2.2;
const PURPLE = "#7B5CD6";
const BS = 1.3; // building art scale on the map

const STATUS_LABEL: Record<CampusBuildingStatus, string> = {
  locked: "Locked",
  available: "Available",
  in_progress: "In progress",
  completed: "Completed",
};

const ORDER: BuildingId[] = ["hq", "planning", "team", "lab", "assessment"];

const g2s = (col: number, row: number) => P(col * G, row * G);

/* Road to Quality: gate → HQ → Planning → Team → Lab → Assessment. */
const ROAD: [number, number][] = [
  [-1.15, 2.0],
  [0.2, 1.75],
  [1.0, 1.62],
  [2.0, 1.15],
  [3.0, 0.75],
  [3.6, 1.35],
  [2.6, 2.15],
  [1.2, 2.55],
  [0.25, 3.8],
  [1.3, 4.1],
  [2.4, 3.75],
  [3.0, 3.6],
  [4.0, 3.2],
  [4.9, 2.8],
];
const STOPS: Record<BuildingId, [number, number]> = {
  hq: [1.0, 1.62],
  planning: [3.0, 0.75],
  team: [0.25, 3.8],
  lab: [3.0, 3.6],
  assessment: [4.9, 2.8],
};

function roadPath(): string {
  const p = ROAD.map(([c, r]) => g2s(c, r));
  let d = `M ${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i][0] + p[i + 1][0]) / 2;
    const my = (p[i][1] + p[i + 1][1]) / 2;
    d += ` Q ${p[i][0]} ${p[i][1]} ${mx} ${my}`;
  }
  const last = p[p.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  return d;
}

const ROAD_D = roadPath();

type Prop = { kind: "tree" | "pine" | "lamp" | "bench"; col: number; row: number; tone?: number; s?: number };
const PROPS: Prop[] = [
  { kind: "pine", col: -0.7, row: -0.6 },
  { kind: "pine", col: 0.1, row: -0.9, s: 1.15 },
  { kind: "tree", col: 2.0, row: -0.5, tone: 1 },
  { kind: "tree", col: 4.4, row: -0.4, tone: 2, s: 1.1 },
  { kind: "pine", col: 5.4, row: 0.3 },
  { kind: "tree", col: 6.0, row: 1.2, tone: 0 },
  { kind: "tree", col: -0.8, row: 2.6, tone: 2 },
  { kind: "pine", col: -0.6, row: 4.3 },
  { kind: "tree", col: 0.6, row: 4.6, tone: 1 },
  { kind: "tree", col: 2.0, row: 4.7, tone: 0, s: 0.9 },
  { kind: "pine", col: 4.2, row: 4.3 },
  { kind: "tree", col: 5.6, row: 3.8, tone: 2 },
  { kind: "tree", col: 1.9, row: 2.95, tone: 1, s: 0.85 },
  { kind: "tree", col: 4.1, row: 2.0, tone: 0, s: 0.8 },
  { kind: "lamp", col: 0.6, row: 1.4 },
  { kind: "lamp", col: 2.5, row: 0.75 },
  { kind: "lamp", col: 1.6, row: 2.25 },
  { kind: "lamp", col: 3.5, row: 3.95 },
  { kind: "lamp", col: 4.6, row: 3.2 },
  { kind: "bench", col: 2.45, row: 1.9 },
  { kind: "bench", col: 1.7, row: 4.15 },
];

function PropArt({ p }: { p: Prop }) {
  if (p.kind === "tree") return <Tree s={p.s ?? 1} tone={p.tone ?? 0} />;
  if (p.kind === "pine") return <PineTree s={p.s ?? 1} />;
  if (p.kind === "lamp") return <Lamp />;
  return <Bench />;
}

function Ground() {
  const tiles: ReactElement[] = [];
  for (let c = -1; c <= 6; c++) {
    for (let r = -1; r <= 4; r++) {
      const x = c * G - G / 2;
      const y = r * G - G / 2;
      tiles.push(
        <polygon
          key={`${c}:${r}`}
          points={pts([P(x, y), P(x + G, y), P(x + G, y + G), P(x, y + G)])}
          fill={(c + r) % 2 === 0 ? "#CFE6C4" : "#C6E0BA"}
          stroke="#B5D6A6"
          strokeWidth={1}
        />,
      );
    }
  }
  const x0 = -1.5 * G;
  const x1 = 6.5 * G;
  const y0 = -1.5 * G;
  const y1 = 4.5 * G;
  const d = 22;
  return (
    <g>
      {/* island slab */}
      <polygon
        points={pts([P(x0, y1), P(x1, y1), P(x1, y1, -d), P(x0, y1, -d)])}
        fill="#C9A77C"
        stroke={INK}
        strokeWidth={1.5}
      />
      <polygon
        points={pts([P(x1, y1), P(x1, y0), P(x1, y0, -d), P(x1, y1, -d)])}
        fill="#A9845A"
        stroke={INK}
        strokeWidth={1.5}
      />
      <polyline points={pts([P(x0, y1, -8), P(x1, y1, -8), P(x1, y0, -8)])} fill="none" stroke="#8A6A45" strokeWidth={1} />
      {tiles}
      <polygon
        points={pts([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)])}
        fill="none"
        stroke={INK}
        strokeWidth={1.5}
      />
    </g>
  );
}

function Pond() {
  const [cx, cy] = g2s(-0.35, 0.55);
  return (
    <g transform={`translate(${cx} ${cy})`} stroke={INK} strokeWidth={1.5}>
      <ellipse rx={62} ry={30} fill="#E8DCC0" />
      <ellipse rx={50} ry={23} fill="#9CC8EA" />
      <path d="M -26 -4 q 10 -5 20 0 M 6 8 q 10 -5 20 0" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
      <ellipse cx={22} cy={-6} rx={7} ry={3.5} fill="#5FA85A" strokeWidth={1} />
    </g>
  );
}

function Plaza() {
  const c = 3.95;
  const r = 2.35;
  const s = 0.42 * G;
  const [x, y] = [c * G, r * G];
  return (
    <g>
      <polygon
        points={pts([P(x - s, y - s), P(x + s, y - s), P(x + s, y + s), P(x - s, y + s)])}
        fill="#EFE6D2"
        stroke={INK}
        strokeWidth={1.5}
      />
      <polygon
        points={pts([P(x - s / 2, y - s / 2), P(x + s / 2, y - s / 2), P(x + s / 2, y + s / 2), P(x - s / 2, y + s / 2)])}
        fill="none"
        stroke="#D8CBAE"
        strokeWidth={1.5}
      />
    </g>
  );
}

function Gate() {
  const [x, y] = g2s(-1.2, 2.0);
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={1.5}>
      <rect x={-34} y={-46} width={6} height={44} fill={PAPER} />
      <rect x={22} y={-30} width={6} height={44} fill={PAPER} />
      <polygon points="-36,-52 30,-36 30,-26 -36,-42" fill={INK} />
      <text
        x={-3}
        y={-38}
        transform="rotate(13.5 -3 -38)"
        textAnchor="middle"
        fontSize={8}
        fontWeight={700}
        fill="#F2B640"
        stroke="none"
        style={{ fontFamily: "var(--font-display), system-ui, sans-serif", letterSpacing: "0.08em" }}
      >
        ROAD TO QUALITY
      </text>
    </g>
  );
}

function Scaffold({ a, b, h }: { a: number; b: number; h: number }) {
  const A = a + 5;
  const B = b + 5;
  const H = Math.min(h + 6, 110);
  const lines: ReactElement[] = [];
  const seg = (p1: [number, number], p2: [number, number], k: string) => (
    <line key={k} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} />
  );
  for (const x of [-A, 0, A]) lines.push(seg(P(x, B, 0), P(x, B, H), `lv${x}`));
  for (const y of [0, -B]) lines.push(seg(P(A, y, 0), P(A, y, H), `rv${y}`));
  for (let z = 14; z <= H; z += 18) {
    lines.push(seg(P(-A, B, z), P(A, B, z), `lh${z}`));
    lines.push(seg(P(A, B, z), P(A, -B, z), `rh${z}`));
  }
  for (let z = 0; z + 18 <= H; z += 18) {
    lines.push(seg(P(-A, B, z), P(0, B, z + 18), `ld${z}`));
    lines.push(seg(P(A, B, z), P(A, 0, z + 18), `rd${z}`));
  }
  return (
    <g stroke="#8A6A45" strokeWidth={1.5} strokeLinecap="round">
      {lines}
      <polygon points={pts([P(-A, B, 32), P(A, B, 32), P(A, B + 6, 32), P(-A, B + 6, 32)])} fill="#C9A77C" stroke={INK} strokeWidth={1} />
    </g>
  );
}

function Crane({ a, b, h }: { a: number; b: number; h: number }) {
  const [mx, my] = P(a + 16, -b - 6, 0);
  const top = Math.max(h + 50, 110);
  return (
    <g stroke={INK} strokeWidth={1.5} strokeLinejoin="round">
      <rect x={mx - 3} y={my - top} width={6} height={top} fill="#F2B640" />
      {Array.from({ length: Math.floor(top / 12) }, (_, i) => (
        <line key={i} x1={mx - 3} y1={my - i * 12} x2={mx + 3} y2={my - i * 12 - 12} strokeWidth={1} />
      ))}
      <rect x={mx - 70} y={my - top - 6} width={96} height={6} fill="#F2B640" />
      <rect x={mx + 14} y={my - top - 2} width={12} height={10} fill={INK} />
      <line x1={mx - 52} y1={my - top} x2={mx - 52} y2={my - top + 40} strokeWidth={1} />
      <rect x={mx - 57} y={my - top + 40} width={10} height={7} fill="#E8634A" />
    </g>
  );
}

function LockedSign({ a, b }: { a: number; b: number }) {
  const [x, y] = P(-a - 6, b + 18, 0);
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={1.5}>
      <line x1={-12} y1={0} x2={-12} y2={-20} />
      <line x1={12} y1={0} x2={12} y2={-20} />
      <rect x={-26} y={-36} width={52} height={18} fill="#F2B640" />
      <path d="M -26 -36 l 8 0 l -8 8 Z M 26 -18 l -8 0 l 8 -8 Z" fill={INK} />
      <text
        x={0}
        y={-23}
        textAnchor="middle"
        fontSize={10}
        fontWeight={800}
        fill={INK}
        stroke="none"
        style={{ fontFamily: "var(--font-display), system-ui, sans-serif", letterSpacing: "0.06em" }}
      >
        LOCKED
      </text>
      {/* cone */}
      <path d="M 32 0 l 5 -14 l 5 14 Z" fill="#E8634A" strokeWidth={1.25} />
      <line x1={34} y1={-6} x2={40} y2={-6} stroke="#fff" strokeWidth={2} />
    </g>
  );
}

function Pin({ top, color, reducedMotion }: { top: number; color: string; reducedMotion: boolean }) {
  const body = (
    <g stroke={INK} strokeWidth={1.5} strokeLinejoin="round">
      <path d="M 0 0 C -4 -8 -14 -14 -14 -26 A 14 14 0 0 1 14 -26 C 14 -14 4 -8 0 0 Z" fill={color} />
      <circle cx={0} cy={-26} r={5.5} fill={PAPER} />
    </g>
  );
  return (
    <g transform={`translate(0 ${-top - 8})`}>
      {reducedMotion ? (
        body
      ) : (
        <motion.g animate={{ y: [0, -7, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
          {body}
        </motion.g>
      )}
    </g>
  );
}

function ProgressFlag({ top, color }: { top: number; color: string }) {
  return (
    <g transform={`translate(-6 ${-top - 6})`} stroke={INK} strokeWidth={1.5} strokeLinejoin="round">
      <line x1={0} y1={0} x2={0} y2={-46} />
      <rect x={0} y={-46} width={74} height={20} fill={PAPER} />
      <rect x={0} y={-46} width={8} height={20} fill={color} />
      <text
        x={42}
        y={-32}
        textAnchor="middle"
        fontSize={10}
        fontWeight={800}
        fill={INK}
        stroke="none"
        style={{ fontFamily: "var(--font-display), system-ui, sans-serif" }}
      >
        In progress
      </text>
    </g>
  );
}

function StarPennant({ top }: { top: number }) {
  return (
    <g transform={`translate(-4 ${-top - 4})`} stroke={INK} strokeWidth={1.5} strokeLinejoin="round">
      <line x1={0} y1={0} x2={0} y2={-42} />
      <path d="M 0 -42 L 40 -32 L 0 -20 Z" fill="#F2B640" />
      <polygon
        points="13,-37 15,-33 19.5,-32.5 16,-29.5 17,-25 13,-27.5 9,-25 10,-29.5 6.5,-32.5 11,-33"
        fill={PAPER}
        strokeWidth={1}
      />
    </g>
  );
}

interface View {
  s: number;
  tx: number;
  ty: number;
}
const HOME: View = { s: 1, tx: 0, ty: 0 };
/** Default framing: portrait containers start zoomed in on the campus core. */
function homeFor(w: number, h: number): View {
  if (!w || !h || w / h >= 1.2) return HOME;
  const s = clamp(1.3 + (1.2 - w / h) * 0.6, 1, 1.9);
  return { s, tx: 90 - 90 * s, ty: 220 - 230 * s };
}
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const clampView = (v: View): View => {
  const lim = 520 * v.s;
  return { s: clamp(v.s, MIN_Z, MAX_Z), tx: clamp(v.tx, -lim, lim), ty: clamp(v.ty, -lim * 0.7, lim * 0.7) };
};

export function CampusMap({ buildings, selectedId, onSelect, reducedMotion }: CampusMapProps) {
  const uid = useId().replace(/:/g, "");
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<View>(HOME);
  const [hoverId, setHoverId] = useState<BuildingId | null>(null);
  const [focusId, setFocusId] = useState<BuildingId | null>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ id: number; x: number; y: number; tx: number; ty: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const touched = useRef(false);

  const byId = useMemo(() => {
    const m = new Map<BuildingId, CampusBuildingView>();
    for (const b of buildings) m.set(b.id, b);
    return m;
  }, [buildings]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: width, h: height });
      setView((v) => (touched.current ? v : homeFor(width, height)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit = size.w && size.h ? Math.min(size.w / VB.w, size.h / VB.h) : 1;
  const offX = (size.w - VB.w * fit) / 2;
  const offY = (size.h - VB.h * fit) / 2;

  // Wheel zoom needs a non-passive listener to prevent page scroll.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const f = Math.min(rect.width / VB.w, rect.height / VB.h);
      const ox = (rect.width - VB.w * f) / 2;
      const oy = (rect.height - VB.h * f) / 2;
      const vx = (e.clientX - rect.left - ox) / f + VB.x;
      const vy = (e.clientY - rect.top - oy) / f + VB.y;
      touched.current = true;
    setView((v) => {
        const s2 = clamp(v.s * Math.exp(-e.deltaY * 0.0015), MIN_Z, MAX_Z);
        const wx = (vx - v.tx) / v.s;
        const wy = (vy - v.ty) / v.s;
        return clampView({ s: s2, tx: vx - wx * s2, ty: vy - wy * s2 });
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const zoomBy = (k: number) => {
    touched.current = true;
    setView((v) => {
      const s2 = clamp(v.s * k, MIN_Z, MAX_Z);
      const cx = VB.x + VB.w / 2;
      const cy = VB.y + VB.h / 2;
      const wx = (cx - v.tx) / v.s;
      const wy = (cy - v.ty) / v.s;
      return clampView({ s: s2, tx: cx - wx * s2, ty: cy - wy * s2 });
    });
  };

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) > 5) {
      d.moved = true;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (d.moved) {
      touched.current = true;
      setView((v) => clampView({ s: v.s, tx: d.tx + dx / fit, ty: d.ty + dy / fit }));
    }
  };
  const endDrag = (e: ReactPointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    suppressClick.current = d.moved;
    drag.current = null;
    setDragging(false);
  };

  const onMapKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const step = 40;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const m = moves[e.key];
    if (m) {
      e.preventDefault();
      touched.current = true;
      setView((v) => clampView({ s: v.s, tx: v.tx + m[0], ty: v.ty + m[1] }));
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoomBy(1.2);
    } else if (e.key === "-") {
      e.preventDefault();
      zoomBy(1 / 1.2);
    } else if (e.key === "0") {
      e.preventDefault();
      setView(homeFor(size.w, size.h));
    }
  };

  const items = useMemo(() => {
    const list: { depth: number; key: string; node: "prop" | "building"; prop?: Prop; id?: BuildingId }[] = [];
    PROPS.forEach((p, i) => list.push({ depth: p.col + p.row, key: `p${i}`, node: "prop", prop: p }));
    ORDER.forEach((id) => {
      const g = BUILDINGS[id].grid;
      list.push({ depth: g.col + g.row + 0.3, key: id, node: "building", id });
    });
    return list.sort((a, b) => a.depth - b.depth);
  }, []);

  const tipId = dragging ? null : (hoverId ?? focusId);
  const tip = tipId ? byId.get(tipId) : undefined;
  let tipPos: { left: number; top: number } | null = null;
  if (tip && size.w) {
    const g = BUILDINGS[tip.id].grid;
    const [bx, by] = g2s(g.col, g.row);
    const top = BUILDING_ART[tip.id].top * BS + 40;
    const sx = offX + (bx * view.s + view.tx - VB.x) * fit;
    const sy = offY + ((by - top) * view.s + view.ty - VB.y) * fit;
    tipPos = { left: clamp(sx, 130, Math.max(130, size.w - 130)), top: clamp(sy, 110, size.h) };
  }

  const roadD = ROAD_D;

  return (
    <div
      ref={wrapRef}
      className="campus-map relative h-full w-full overflow-hidden select-none paper-ground"
      tabIndex={0}
      role="group"
      aria-label="NOVA campus map. Arrow keys pan, plus and minus zoom, 0 resets. Tab to reach each building."
      onKeyDown={onMapKey}
      style={{ touchAction: "none" }}
    >
      <svg
        className="block h-full w-full"
        viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ cursor: dragging ? "grabbing" : "grab" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <defs>
          <filter id={`desat-${uid}`}>
            <feColorMatrix type="saturate" values="0.12" />
            <feComponentTransfer>
              <feFuncR type="linear" slope="0.85" intercept="0.12" />
              <feFuncG type="linear" slope="0.85" intercept="0.12" />
              <feFuncB type="linear" slope="0.85" intercept="0.12" />
            </feComponentTransfer>
          </filter>
        </defs>

        <g transform={`translate(${view.tx} ${view.ty}) scale(${view.s})`}>
          {/* clouds (ambient) */}
          <g opacity={0.9}>
            {[
              { x: -520, y: -150, d: 38 },
              { x: 520, y: -120, d: 46 },
            ].map((c, i) =>
              reducedMotion ? (
                <Cloud key={i} x={c.x} y={c.y} />
              ) : (
                <motion.g
                  key={i}
                  animate={{ x: [0, 60, 0] }}
                  transition={{ duration: c.d, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Cloud x={c.x} y={c.y} />
                </motion.g>
              ),
            )}
          </g>

          <Ground />
          <Pond />
          <Plaza />

          {/* road */}
          <path d={roadD} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
          <path d={roadD} fill="none" stroke="#EDE3CD" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
          <path d={roadD} fill="none" stroke="#D3C3A1" strokeWidth={2} strokeDasharray="10 12" strokeLinecap="round" />

          {/* chapter stops */}
          {ORDER.map((id, i) => {
            const [sx, sy] = g2s(...STOPS[id]);
            const st = byId.get(id)?.status ?? "locked";
            const done = st === "completed";
            return (
              <g key={`stop-${id}`} transform={`translate(${sx} ${sy})`} aria-hidden="true">
                <ellipse rx={13} ry={7} fill={done ? "#F2B640" : PAPER} stroke={INK} strokeWidth={1.5} />
                <text
                  y={4}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight={800}
                  fill={INK}
                  style={{ fontFamily: "var(--font-display), system-ui, sans-serif" }}
                >
                  {i + 1}
                </text>
              </g>
            );
          })}

          <Gate />

          {items.map((it) => {
            if (it.node === "prop" && it.prop) {
              const [x, y] = g2s(it.prop.col, it.prop.row);
              return (
                <g key={it.key} transform={`translate(${x} ${y})`} aria-hidden="true">
                  <PropArt p={it.prop} />
                </g>
              );
            }
            const id = it.id as BuildingId;
            const b = byId.get(id);
            const meta = BUILDING_ART[id];
            const data = BUILDINGS[id];
            const status: CampusBuildingStatus = b?.status ?? "locked";
            const name = b?.name ?? data.name;
            const [x, y] = g2s(data.grid.col, data.grid.row);
            const selected = selectedId === id;
            const focused = focusId === id;
            const label = `${name} — ${b?.chapterLabel ?? ""}${b?.missionTitle ? `: ${b.missionTitle}` : ""} — ${STATUS_LABEL[status].toLowerCase()}`;
            const R = (meta.a + meta.b) * 1.05;
            const { Art } = meta;
            return (
              <g
                key={it.key}
                transform={`translate(${x} ${y}) scale(${BS})`}
                role="button"
                tabIndex={0}
                aria-label={label}
                aria-pressed={selected}
                className="campus-building"
                style={{ cursor: "pointer", outline: "none" }}
                onClick={() => {
                  if (suppressClick.current) {
                    suppressClick.current = false;
                    return;
                  }
                  onSelect(id);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(id);
                  }
                }}
                onPointerEnter={() => setHoverId(id)}
                onPointerLeave={() => setHoverId((h) => (h === id ? null : h))}
                onFocus={() => setFocusId(id)}
                onBlur={() => setFocusId((f) => (f === id ? null : f))}
              >
                {/* hit area */}
                <rect x={-R} y={-meta.top - 20} width={R * 2} height={meta.top + R / 2 + 30} fill="transparent" />

                {selected && (
                  <g>
                    <ellipse rx={R + 8} ry={(R + 8) / 2} fill={PURPLE} opacity={0.18} />
                    <ellipse rx={R + 8} ry={(R + 8) / 2} fill="none" stroke={PURPLE} strokeWidth={5} />
                  </g>
                )}
                {focused && (
                  <ellipse
                    rx={R + 16}
                    ry={(R + 16) / 2}
                    fill="none"
                    stroke={INK}
                    strokeWidth={2.5}
                    strokeDasharray="8 6"
                  />
                )}
                {status === "in_progress" && (
                  reducedMotion ? (
                    <ellipse rx={R} ry={R / 2} fill="none" stroke={data.accent} strokeWidth={3} />
                  ) : (
                    <motion.ellipse
                      rx={R}
                      ry={R / 2}
                      fill="none"
                      stroke={data.accent}
                      strokeWidth={3}
                      initial={{ scale: 0.85, opacity: 0.9 }}
                      animate={{ scale: 1.2, opacity: 0 }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                    />
                  )
                )}

                <g filter={status === "locked" ? `url(#desat-${uid})` : undefined}>
                  <Art c={data.accent} />
                </g>

                {status === "locked" && (
                  <>
                    <Scaffold a={meta.a} b={meta.b} h={meta.h} />
                    <Crane a={meta.a} b={meta.b} h={meta.h} />
                    <LockedSign a={meta.a} b={meta.b} />
                  </>
                )}
                {status === "available" && <Pin top={meta.top} color={data.accent} reducedMotion={reducedMotion} />}
                {status === "in_progress" && <ProgressFlag top={meta.top} color={data.accent} />}
                {status === "completed" && <StarPennant top={meta.top} />}
              </g>
            );
          })}
        </g>
      </svg>

      {tip && tipPos && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-10 w-60 -translate-x-1/2 -translate-y-full border-2 border-navy bg-paper-2 px-3 py-2 text-navy"
          style={{ left: tipPos.left, top: tipPos.top, boxShadow: "var(--shadow-hard)", borderRadius: "var(--radius-s)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-base font-extrabold leading-tight">{tip.name}</span>
            <span className={`campus-status campus-status--${tip.status}`}>{STATUS_LABEL[tip.status]}</span>
          </div>
          <div className="mt-0.5 text-xs font-bold uppercase tracking-wide text-muted">{tip.chapterLabel}</div>
          <div className="mt-0.5 text-sm leading-snug">{tip.missionTitle}</div>
        </div>
      )}

      <div className="absolute bottom-3 right-3 z-20 flex flex-col overflow-hidden border-2 border-navy bg-paper-2" style={{ boxShadow: "var(--shadow-hard)", borderRadius: "var(--radius-s)" }}>
        <button type="button" className="campus-ctl" aria-label="Zoom in" onClick={() => zoomBy(1.25)} disabled={view.s >= MAX_Z}>
          <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button type="button" className="campus-ctl" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.25)} disabled={view.s <= MIN_Z}>
          <Minus size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button type="button" className="campus-ctl" aria-label="Reset map view" onClick={() => setView(homeFor(size.w, size.h))}>
          <LocateFixed size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function Cloud({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={1.5} fill="#FFFFFF">
      <path d="M -40 0 a 16 16 0 0 1 20 -16 a 22 22 0 0 1 40 -4 a 14 14 0 0 1 24 20 Z" />
    </g>
  );
}
