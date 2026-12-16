"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { BuildingId } from "@/types/game";
import { BUILDINGS } from "@/data/world";
import { BUILDING_ART } from "./buildings";
import { INK, Lamp, PineTree, Tree } from "./iso";

const LINEUP: { id: BuildingId; x: number; y: number; s: number }[] = [
  { id: "team", x: 170, y: 318, s: 1.0 },
  { id: "hq", x: 400, y: 306, s: 1.05 },
  { id: "planning", x: 640, y: 300, s: 1.0 },
  { id: "lab", x: 860, y: 312, s: 1.0 },
  { id: "assessment", x: 1060, y: 320, s: 1.0 },
];

function Drift({ on, children, dx = 30, dy = 0, d = 30 }: { on: boolean; children: ReactNode; dx?: number; dy?: number; d?: number }) {
  if (!on) return <g>{children}</g>;
  return (
    <motion.g animate={{ x: [0, dx, 0], y: [0, dy, 0] }} transition={{ duration: d, repeat: Infinity, ease: "easeInOut" }}>
      {children}
    </motion.g>
  );
}

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M -40 0 a 16 16 0 0 1 20 -16 a 22 22 0 0 1 40 -4 a 14 14 0 0 1 24 20 Z"
      fill="#FFFFFF"
      stroke={INK}
      strokeWidth={1.5}
    />
  );
}

export function TitleSkyline({ reducedMotion }: { reducedMotion: boolean }) {
  const on = !reducedMotion;
  return (
    <svg viewBox="0 0 1200 420" width="100%" style={{ display: "block", height: "auto" }} aria-hidden="true" focusable="false">
      {/* sky in flat bands */}
      <rect x={0} y={0} width={1200} height={420} fill="#E3EFF9" />
      <rect x={0} y={170} width={1200} height={140} fill="#D3E6F6" />
      <rect x={0} y={240} width={1200} height={70} fill="#BFD9F2" />

      {/* sun */}
      <Drift on={on} dx={0} dy={-6} d={9}>
        <circle cx={960} cy={140} r={76} fill="none" stroke="#F2B640" strokeWidth={3} strokeDasharray="4 10" strokeLinecap="round" />
        <circle cx={960} cy={140} r={58} fill="#F2B640" stroke={INK} strokeWidth={1.5} />
        <path d="M 928 118 a 36 36 0 0 1 26 -14" fill="none" stroke="#FBE3A6" strokeWidth={5} strokeLinecap="round" />
      </Drift>

      <Drift on={on} dx={40} d={34}>
        <Cloud x={190} y={96} s={1.2} />
        <Cloud x={560} y={64} />
      </Drift>
      <Drift on={on} dx={-30} d={40}>
        <Cloud x={780} y={118} s={0.8} />
      </Drift>

      {/* birds */}
      <g fill="none" stroke={INK} strokeWidth={1.5} strokeLinecap="round">
        <path d="M 680 150 q 6 -6 12 0 q 6 -6 12 0" />
        <path d="M 716 134 q 4 -4 8 0 q 4 -4 8 0" />
      </g>

      {/* far hills */}
      <path d="M 0 292 C 120 236 220 250 320 270 C 430 230 540 236 640 262 C 760 226 900 232 1010 262 C 1090 244 1160 246 1200 256 L 1200 320 L 0 320 Z" fill="#A9D0C2" stroke={INK} strokeWidth={1.5} />
      {/* ground */}
      <path d="M 0 304 L 1200 304 L 1200 420 L 0 420 Z" fill="#CFE6C4" />
      <line x1={0} y1={304} x2={1200} y2={304} stroke={INK} strokeWidth={1.5} />
      <path d="M 0 360 L 1200 352" stroke="#B5D6A6" strokeWidth={2} />

      {/* road to quality */}
      <path d="M 470 420 C 520 380 560 350 610 330 C 650 314 700 310 760 306 L 790 306 C 728 314 690 322 664 336 C 626 356 616 392 610 420 Z" fill="#EDE3CD" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M 540 420 C 570 380 600 352 640 334 C 680 318 720 312 774 307" fill="none" stroke="#D3C3A1" strokeWidth={2.5} strokeDasharray="12 12" />

      {/* buildings */}
      {LINEUP.map(({ id, x, y, s }, i) => {
        const { Art } = BUILDING_ART[id];
        return (
          <Drift key={id} on={on} dx={0} dy={-2} d={6 + i}>
            <g transform={`translate(${x} ${y}) scale(${s})`}>
              <Art c={BUILDINGS[id].accent} />
            </g>
          </Drift>
        );
      })}

      {/* foreground props */}
      <g transform="translate(40 330)"><PineTree s={1.3} /></g>
      <g transform="translate(290 345)"><Tree s={1.1} tone={1} /></g>
      <g transform="translate(520 345)"><Lamp /></g>
      <g transform="translate(735 350)"><Lamp /></g>
      <g transform="translate(760 372)"><Tree s={1.2} tone={2} /></g>
      <g transform="translate(960 352)"><PineTree s={1.1} /></g>
      <g transform="translate(1160 345)"><Tree s={1.2} tone={0} /></g>
      <g transform="translate(110 400)"><Tree s={1.4} tone={0} /></g>
      <g transform="translate(1100 410)"><PineTree s={1.4} /></g>
    </svg>
  );
}
