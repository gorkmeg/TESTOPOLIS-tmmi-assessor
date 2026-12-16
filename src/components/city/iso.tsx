/**
 * Isometric (2:1) drawing helpers for TESTOPOLIS art.
 * Plane coordinates: x runs "down-right", y runs "down-left", z is height.
 * Visible faces of a box: top, left (+y side, light) and right (+x side, shade).
 */
import type { ReactNode } from "react";

export const INK = "#14213D";
export const PAPER = "#FBFAF6";
export const SKY = "#BFD9F2";

export type Pt = [number, number];

export function P(x: number, y: number, z = 0): Pt {
  return [x - y, (x + y) / 2 - z];
}

export function pts(list: Pt[]): string {
  return list.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
}

function parse(hex: string): number[] {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

export function mix(a: string, b: string, t: number): string {
  const pa = parse(a);
  const pb = parse(b);
  return (
    "#" +
    pa
      .map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0"))
      .join("")
  );
}

export const lighten = (c: string, t = 0.35) => mix(c, "#ffffff", t);
export const darken = (c: string, t = 0.25) => mix(c, INK, t);

export interface BoxProps {
  a: number;
  b: number;
  h: number;
  z?: number;
  x?: number;
  y?: number;
  top: string;
  left: string;
  right: string;
  sw?: number;
}

export function Box({ a, b, h, z = 0, x = 0, y = 0, top, left, right, sw = 1.5 }: BoxProps) {
  const z1 = z + h;
  return (
    <g stroke={INK} strokeWidth={sw} strokeLinejoin="round">
      <polygon
        fill={left}
        points={pts([P(x - a, y + b, z), P(x + a, y + b, z), P(x + a, y + b, z1), P(x - a, y + b, z1)])}
      />
      <polygon
        fill={right}
        points={pts([P(x + a, y + b, z), P(x + a, y - b, z), P(x + a, y - b, z1), P(x + a, y + b, z1)])}
      />
      <polygon
        fill={top}
        points={pts([P(x - a, y - b, z1), P(x + a, y - b, z1), P(x + a, y + b, z1), P(x - a, y + b, z1)])}
      />
    </g>
  );
}

/** Rectangle drawn on a left (+y) face at plane y = Y. */
export function LRect(Y: number, x1: number, x2: number, z1: number, z2: number): string {
  return pts([P(x1, Y, z1), P(x2, Y, z1), P(x2, Y, z2), P(x1, Y, z2)]);
}

/** Rectangle drawn on a right (+x) face at plane x = X. */
export function RRect(X: number, y1: number, y2: number, z1: number, z2: number): string {
  return pts([P(X, y1, z1), P(X, y2, z1), P(X, y2, z2), P(X, y1, z2)]);
}

/** Transform that maps (u, v) text space onto a left face at plane y = Y (v = -z). */
export const leftFaceMatrix = (Y: number) => `matrix(1 0.5 0 1 ${-Y} ${Y / 2})`;
/** Transform that maps (u, v) onto a right face at plane x = X; u runs toward -y. */
export const rightFaceMatrix = (X: number) => `matrix(1 -0.5 0 1 ${X} ${X / 2})`;

export function GroundShadow({ a, b, dx = 10 }: { a: number; b: number; dx?: number }) {
  return (
    <polygon
      fill={INK}
      opacity={0.16}
      points={pts([P(-a + dx, -b), P(a + dx, -b), P(a + dx, b + 4), P(-a + dx, b + 4)])}
    />
  );
}

export function Group({ children, at }: { children: ReactNode; at: Pt }) {
  return <g transform={`translate(${at[0]} ${at[1]})`}>{children}</g>;
}

/* ---------- small props ---------- */

export function Tree({ s = 1, tone = 0 }: { s?: number; tone?: number }) {
  const crowns = ["#6DAE5F", "#4F9A5A", "#86BC6C"];
  const c = crowns[tone % crowns.length];
  return (
    <g transform={`scale(${s})`} stroke={INK} strokeWidth={1.5}>
      <ellipse cx={4} cy={1} rx={12} ry={5} fill={INK} opacity={0.15} stroke="none" />
      <rect x={-2} y={-16} width={4} height={16} fill="#8A5A3B" />
      <circle cx={0} cy={-26} r={13} fill={c} />
      <path d="M -6 -30 a 7 7 0 0 1 8 -5" fill="none" stroke={lighten(c, 0.4)} strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

export function PineTree({ s = 1 }: { s?: number }) {
  return (
    <g transform={`scale(${s})`} stroke={INK} strokeWidth={1.5} strokeLinejoin="round">
      <ellipse cx={4} cy={1} rx={9} ry={4} fill={INK} opacity={0.15} stroke="none" />
      <rect x={-2} y={-10} width={4} height={10} fill="#8A5A3B" />
      <polygon points="0,-44 12,-10 -12,-10" fill="#3F8C5C" />
      <polygon points="0,-44 12,-10 0,-10" fill="#2F7049" />
    </g>
  );
}

export function Lamp() {
  return (
    <g stroke={INK} strokeWidth={1.5}>
      <line x1={0} y1={0} x2={0} y2={-26} />
      <rect x={-4} y={-32} width={8} height={7} fill="#F2B640" />
    </g>
  );
}

export function Bench() {
  return (
    <g stroke={INK} strokeWidth={1.5} strokeLinejoin="round">
      <polygon points={pts([P(-10, 0, 5), P(10, 0, 5), P(10, 5, 5), P(-10, 5, 5)])} fill="#C98B5A" />
      <polygon points={pts([P(-10, -1, 5), P(10, -1, 5), P(10, -1, 11), P(-10, -1, 11)])} fill="#B07445" />
      <line x1={P(-8, 4)[0]} y1={P(-8, 4)[1]} x2={P(-8, 4, 5)[0]} y2={P(-8, 4, 5)[1]} />
      <line x1={P(8, 4)[0]} y1={P(8, 4)[1]} x2={P(8, 4, 5)[0]} y2={P(8, 4, 5)[1]} />
    </g>
  );
}
