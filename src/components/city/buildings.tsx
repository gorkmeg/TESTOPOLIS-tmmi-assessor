/**
 * Isometric art for the five NOVA campus buildings. Each is drawn with its
 * footprint centred on (0, 0) in local screen space.
 */
import type { ReactElement } from "react";
import type { BuildingId } from "@/types/game";
import {
  Box,
  GroundShadow,
  INK,
  LRect,
  P,
  PAPER,
  RRect,
  SKY,
  darken,
  leftFaceMatrix,
  lighten,
  pts,
} from "./iso";

const WIN = SKY;
const WIN_DARK = "#8DB4DA";

function HQ({ c }: { c: string }) {
  const bands: number[] = [];
  for (let z = 36; z <= 128; z += 12) bands.push(z);
  return (
    <g>
      <GroundShadow a={40} b={40} />
      <Box a={38} b={38} h={26} top={PAPER} left="#E9E4D8" right="#CFC8B8" />
      <polygon points={LRect(38, -9, 9, 0, 17)} fill={darken(c, 0.35)} stroke={INK} strokeWidth={1.5} />
      <polygon points={LRect(38, -16, 16, 19, 23)} fill={c} stroke={INK} strokeWidth={1} />
      <Box a={28} b={28} z={26} h={118} top={lighten(c, 0.45)} left={lighten(c, 0.12)} right={darken(c, 0.22)} />
      {bands.map((z) => (
        <g key={z}>
          <polygon points={LRect(28, -22, 22, z, z + 6)} fill={WIN} />
          <polygon points={RRect(28, 22, -22, z, z + 6)} fill={WIN_DARK} />
        </g>
      ))}
      <Box a={30} b={30} z={144} h={6} top={INK} left="#26365C" right={INK} />
      {/* NOVA sign standing on the roof */}
      <line x1={P(-14, 6, 150)[0]} y1={P(-14, 6, 150)[1]} x2={P(-14, 6, 156)[0]} y2={P(-14, 6, 156)[1]} stroke={INK} strokeWidth={1.5} />
      <line x1={P(14, 6, 150)[0]} y1={P(14, 6, 150)[1]} x2={P(14, 6, 156)[0]} y2={P(14, 6, 156)[1]} stroke={INK} strokeWidth={1.5} />
      <polygon points={LRect(6, -24, 24, 155, 173)} fill={PAPER} stroke={INK} strokeWidth={1.5} />
      <text
        transform={leftFaceMatrix(6)}
        x={0}
        y={-159}
        textAnchor="middle"
        fontSize={13}
        fontWeight={800}
        fill={c}
        style={{ fontFamily: "var(--font-display), system-ui, sans-serif", letterSpacing: "0.12em" }}
      >
        NOVA
      </text>
    </g>
  );
}

function Planning({ c }: { c: string }) {
  const cells: ReactElement[] = [];
  const marks = ["#E8634A", "", "#159A8C", "", "", "#F2B640", "", "", "#E8634A", "", "#159A8C", "", "", "", "#F2B640"];
  for (let r = 0; r < 3; r++) {
    for (let k = 0; k < 5; k++) {
      const x1 = -40 + k * 11;
      const z2 = 56 - r * 11;
      const m = marks[r * 5 + k];
      cells.push(
        <polygon key={`${r}-${k}`} points={LRect(28, x1, x1 + 9, z2 - 9, z2)} fill={m || "#EFEAF9"} stroke={INK} strokeWidth={0.75} />,
      );
    }
  }
  return (
    <g>
      <GroundShadow a={54} b={32} />
      <Box a={36} b={28} x={-12} h={78} top={lighten(c, 0.5)} left={lighten(c, 0.2)} right={darken(c, 0.2)} />
      {/* calendar / whiteboard wall */}
      <polygon points={LRect(28, -44, 14, 18, 70)} fill={PAPER} stroke={INK} strokeWidth={1.5} />
      <polygon points={LRect(28, -44, 14, 60, 70)} fill={darken(c, 0.15)} stroke={INK} strokeWidth={1.5} />
      {cells}
      <polygon points={LRect(28, -40, -30, 0, 13)} fill={INK} />
      {/* right face window columns */}
      {[-18, -4, 10].map((y) => (
        <polygon key={y} points={RRect(24, y + 8, y, 14, 66)} fill={WIN_DARK} />
      ))}
      {/* glass atrium */}
      <Box a={16} b={24} x={40} h={50} top="#DCEBF8" left="#CBE1F4" right="#A9C8E6" />
      {[30, 38, 46].map((x) => (
        <line key={x} x1={P(x, 24, 0)[0]} y1={P(x, 24, 0)[1]} x2={P(x, 24, 50)[0]} y2={P(x, 24, 50)[1]} stroke={INK} strokeWidth={1} />
      ))}
      {[-12, 0, 12].map((y) => (
        <line key={y} x1={P(56, y, 0)[0]} y1={P(56, y, 0)[1]} x2={P(56, y, 50)[0]} y2={P(56, y, 50)[1]} stroke={INK} strokeWidth={1} />
      ))}
      <polyline points={pts([P(24, 24, 25), P(56, 24, 25), P(56, -24, 25)])} fill="none" stroke={INK} strokeWidth={1} />
      <Box a={9} b={8} x={-24} y={-8} z={78} h={8} top="#E3E7EE" left="#C9CFDA" right="#A7AFBE" />
    </g>
  );
}

function Team({ c }: { c: string }) {
  const wins: ReactElement[] = [];
  for (const z of [8, 24]) {
    for (let k = 0; k < 8; k++) {
      const x1 = -52 + k * 13.5;
      wins.push(<polygon key={`l${z}${k}`} points={LRect(30, x1, x1 + 9, z, z + 10)} fill={WIN} stroke={INK} strokeWidth={0.75} />);
    }
    for (let k = 0; k < 4; k++) {
      const y1 = 24 - k * 14;
      wins.push(<polygon key={`r${z}${k}`} points={RRect(58, y1, y1 - 9, z, z + 10)} fill={WIN_DARK} stroke={INK} strokeWidth={0.75} />);
    }
  }
  const bushes: [number, number, number][] = [
    [-44, -18, 6], [-30, -20, 5], [-16, 16, 6], [20, -16, 5], [36, 14, 7], [48, -20, 5],
  ];
  return (
    <g>
      <GroundShadow a={60} b={32} />
      <Box a={58} b={30} h={40} top={lighten(c, 0.5)} left={lighten(c, 0.15)} right={darken(c, 0.2)} />
      {wins}
      <polygon points={LRect(30, -6, 6, 0, 0)} fill="none" />
      {/* rooftop garden */}
      <polygon points={pts([P(-52, -24, 40), P(52, -24, 40), P(52, 24, 40), P(-52, 24, 40)])} fill="#9CCB86" stroke={INK} strokeWidth={1} />
      <polyline points={pts([P(-52, 0, 40), P(52, 0, 40)])} stroke="#E8DCC0" strokeWidth={4} />
      {bushes.map(([x, y, r]) => {
        const [sx, sy] = P(x, y, 40);
        return <circle key={`${x}${y}`} cx={sx} cy={sy - r + 1} r={r} fill="#5FA85A" stroke={INK} strokeWidth={1.25} />;
      })}
      {/* pergola */}
      <Box a={8} b={6} x={-4} y={10} z={40} h={2} top="#C98B5A" left="#B07445" right="#8A5A3B" sw={1} />
    </g>
  );
}

function Lab({ c }: { c: string }) {
  const [dx, dy] = P(0, 0, 50);
  return (
    <g>
      <GroundShadow a={52} b={32} />
      {/* server stacks */}
      <Box a={8} b={8} x={50} y={-14} h={30} top="#5B6680" left="#3A4561" right="#26365C" />
      <Box a={8} b={8} x={50} y={6} h={22} top="#5B6680" left="#3A4561" right="#26365C" />
      {[6, 12, 18, 24].map((z) => (
        <circle key={z} cx={P(46, -6, z)[0]} cy={P(46, -6, z)[1]} r={1.5} fill={z % 12 ? "#7FE0C9" : "#F2B640"} />
      ))}
      {[6, 12, 18].map((z) => (
        <circle key={`b${z}`} cx={P(46, 14, z)[0]} cy={P(46, 14, z)[1]} r={1.5} fill="#7FE0C9" />
      ))}
      <Box a={34} b={30} h={50} top={lighten(c, 0.5)} left={lighten(c, 0.15)} right={darken(c, 0.25)} />
      <polygon points={LRect(30, -28, 28, 26, 40)} fill={WIN} stroke={INK} strokeWidth={1} />
      <polygon points={RRect(34, 24, -24, 26, 40)} fill={WIN_DARK} stroke={INK} strokeWidth={1} />
      <polygon points={LRect(30, -8, 8, 0, 16)} fill={INK} />
      <polygon points={LRect(30, -26, -14, 6, 14)} fill={PAPER} stroke={INK} strokeWidth={1} />
      {/* dome */}
      <g transform={`translate(${dx} ${dy})`} stroke={INK} strokeWidth={1.5}>
        <ellipse cx={0} cy={0} rx={24} ry={12} fill={darken(c, 0.1)} />
        <path d="M -22 0 A 22 22 0 0 1 22 0 A 22 9 0 0 1 -22 0 Z" fill={PAPER} />
        <path d="M 2 -22 L 6 -6" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        <path d="M -12 -14 a 14 14 0 0 1 10 -6" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
      </g>
      {/* antenna */}
      <line x1={P(22, -20, 50)[0]} y1={P(22, -20, 50)[1]} x2={P(22, -20, 92)[0]} y2={P(22, -20, 92)[1]} stroke={INK} strokeWidth={1.5} />
      <line x1={P(22, -20, 80)[0] - 6} y1={P(22, -20, 80)[1]} x2={P(22, -20, 80)[0] + 6} y2={P(22, -20, 80)[1]} stroke={INK} strokeWidth={1.5} />
      <circle cx={P(22, -20, 94)[0]} cy={P(22, -20, 94)[1]} r={3.5} fill="#E8634A" stroke={INK} strokeWidth={1.5} />
    </g>
  );
}

function Assessment({ c }: { c: string }) {
  const wall = "#F7F0DC";
  const cols = [-32, -20, -8, 4, 16, 28];
  return (
    <g>
      <GroundShadow a={52} b={48} />
      <Box a={50} b={46} h={5} top="#E9E4D8" left="#DDD6C6" right="#C4BCA9" />
      <Box a={46} b={42} z={5} h={5} top="#F1EDE3" left="#E3DDCF" right="#CAC2B0" />
      <Box a={40} b={32} z={10} h={42} top={wall} left={wall} right="#E0D3B0" />
      {/* columns standing in front of the left face */}
      {cols.map((x) => (
        <g key={x}>
          <polygon points={LRect(38, x, x + 6, 10, 52)} fill="#FFFFFF" stroke={INK} strokeWidth={1.25} />
          <polygon points={LRect(38, x + 4, x + 6, 10, 52)} fill="#DCD3BF" />
        </g>
      ))}
      {[-12, 6].map((y) => (
        <polygon key={y} points={RRect(40, y + 10, y, 20, 42)} fill={WIN_DARK} stroke={INK} strokeWidth={1} />
      ))}
      {/* entablature + roof + pediment */}
      <Box a={42} b={40} y={-2} z={52} h={7} top={c} left={lighten(c, 0.2)} right={darken(c, 0.2)} />
      <polygon points={pts([P(0, 38, 78), P(42, 38, 59), P(42, -42, 59), P(0, -42, 78)])} fill={darken(c, 0.12)} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      <polygon points={pts([P(-42, 38, 59), P(42, 38, 59), P(0, 38, 78)])} fill={lighten(c, 0.3)} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={P(0, 38, 66)[0]} cy={P(0, 38, 66)[1]} r={4} fill={PAPER} stroke={INK} strokeWidth={1.25} />
      {/* flag */}
      <line x1={P(0, -30, 70)[0]} y1={P(0, -30, 70)[1]} x2={P(0, -30, 118)[0]} y2={P(0, -30, 118)[1]} stroke={INK} strokeWidth={1.5} />
      <path
        d={`M ${P(0, -30, 118)[0]} ${P(0, -30, 118)[1]} l 22 3 l -4 7 l 4 7 l -22 -3 Z`}
        fill="#E8634A"
        stroke={INK}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </g>
  );
}

export interface BuildingArtMeta {
  Art: (props: { c: string }) => ReactElement;
  /** Screen height from ground centre to the top of the art. */
  top: number;
  /** Footprint half extents in plane units (used for halos, scaffolding). */
  a: number;
  b: number;
  /** Main volume height (scaffolding height). */
  h: number;
}

export const BUILDING_ART: Record<BuildingId, BuildingArtMeta> = {
  hq: { Art: HQ, top: 180, a: 38, b: 38, h: 150 },
  planning: { Art: Planning, top: 92, a: 56, b: 28, h: 78 },
  team: { Art: Team, top: 62, a: 58, b: 30, h: 40 },
  lab: { Art: Lab, top: 102, a: 42, b: 30, h: 50 },
  assessment: { Art: Assessment, top: 124, a: 46, b: 42, h: 78 },
};
