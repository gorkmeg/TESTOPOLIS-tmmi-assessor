import type { ReactElement } from "react";
import type { BuildingId } from "@/types/game";
import { BUILDINGS } from "@/data/world";
import { INK, PAPER, darken, lighten } from "./iso";

const MUTE = "#A7ACB8";
const S = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: "round" as const };

function art(id: BuildingId, c: string, win: string): ReactElement {
  switch (id) {
    case "hq":
      return (
        <g {...S}>
          <rect x={13} y={6} width={14} height={28} fill={c} />
          <rect x={22} y={6} width={5} height={28} fill={darken(c)} stroke="none" />
          <rect x={13} y={6} width={14} height={28} fill="none" />
          {[11, 16, 21, 26].map((y) => (
            <line key={y} x1={15} y1={y} x2={25} y2={y} stroke={win} strokeWidth={2} />
          ))}
          <rect x={14} y={2} width={12} height={4} fill={PAPER} strokeWidth={1.25} />
          <rect x={8} y={28} width={24} height={6} fill={PAPER} />
          <rect x={18} y={30} width={4} height={4} fill={INK} stroke="none" />
        </g>
      );
    case "planning":
      return (
        <g {...S}>
          <rect x={5} y={10} width={20} height={24} fill={c} />
          <rect x={8} y={14} width={14} height={12} fill={PAPER} strokeWidth={1.25} />
          <line x1={8} y1={17} x2={22} y2={17} strokeWidth={1.25} />
          <rect x={10} y={19} width={3} height={2.5} fill={lighten(c, 0)} stroke="none" />
          <rect x={16} y={22} width={3} height={2.5} fill="#E8634A" stroke="none" />
          <rect x={25} y={18} width={10} height={16} fill={win} />
          <line x1={30} y1={18} x2={30} y2={34} strokeWidth={1} />
          <line x1={25} y1={25} x2={35} y2={25} strokeWidth={1} />
        </g>
      );
    case "team":
      return (
        <g {...S}>
          <rect x={3} y={18} width={34} height={16} fill={c} />
          {[6, 12, 18, 24, 30].map((x) => (
            <g key={x}>
              <rect x={x} y={21} width={4} height={4} fill={win} strokeWidth={1} />
              <rect x={x} y={28} width={4} height={4} fill={win} strokeWidth={1} />
            </g>
          ))}
          <rect x={3} y={15} width={34} height={3} fill="#9CCB86" />
          <circle cx={10} cy={13} r={3} fill="#5FA85A" />
          <circle cx={20} cy={12} r={3.5} fill="#5FA85A" />
          <circle cx={30} cy={13} r={3} fill="#5FA85A" />
        </g>
      );
    case "lab":
      return (
        <g {...S}>
          <line x1={28} y1={4} x2={28} y2={18} />
          <circle cx={28} cy={4} r={2} fill="#E8634A" />
          <path d="M 11 18 A 9 9 0 0 1 29 18 Z" fill={PAPER} />
          <rect x={6} y={18} width={24} height={16} fill={c} />
          <rect x={9} y={22} width={18} height={4} fill={win} strokeWidth={1} />
          <rect x={30} y={22} width={6} height={12} fill="#3A4561" />
          <circle cx={33} cy={26} r={0.9} fill="#7FE0C9" stroke="none" />
          <circle cx={33} cy={30} r={0.9} fill="#7FE0C9" stroke="none" />
        </g>
      );
    case "assessment":
      return (
        <g {...S}>
          <line x1={30} y1={2} x2={30} y2={12} />
          <path d="M 30 2 l 7 1.5 l -1.5 2.5 l 1.5 2.5 l -7 -1.5 Z" fill="#E8634A" strokeWidth={1.25} />
          <path d="M 4 16 L 20 8 L 36 16 Z" fill={c} />
          <rect x={6} y={16} width={28} height={3} fill={lighten(c, 0.2)} />
          {[8, 14, 20, 26, 31].map((x) => (
            <rect key={x} x={x} y={19} width={2.5} height={11} fill="#FFFFFF" strokeWidth={1} />
          ))}
          <rect x={4} y={30} width={32} height={2.5} fill="#E9E4D8" />
          <rect x={2} y={32.5} width={36} height={2.5} fill="#DDD6C6" />
        </g>
      );
  }
}

export function BuildingIcon({ id, size = 40, muted = false }: { id: BuildingId; size?: number; muted?: boolean }) {
  const c = muted ? MUTE : BUILDINGS[id].accent;
  const win = muted ? "#E3E1DC" : "#BFD9F2";
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" focusable="false">
      <ellipse cx={20} cy={36} rx={17} ry={2.5} fill={INK} opacity={0.15} />
      {art(id, c, win)}
    </svg>
  );
}
