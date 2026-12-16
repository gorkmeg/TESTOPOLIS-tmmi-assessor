import { useId } from "react";
import type { ReactElement } from "react";
import type { CharacterId } from "@/types/game";

const INK = "#14213D";

type Who = CharacterId | "alex";

interface Look {
  bg: string;
  skin: string;
  skinShade: string;
  cloth: string;
  clothShade: string;
  hairBack?: ReactElement;
  hairFront: ReactElement;
  extras?: ReactElement;
  front?: ReactElement;
}

const S = { stroke: INK, strokeWidth: 2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const LOOKS: Record<Who, Look> = {
  sophia: {
    bg: "#E6DEFA",
    skin: "#E9B48F",
    skinShade: "#D39A75",
    cloth: "#7B5CD6",
    clothShade: "#5A3FB0",
    hairBack: <path d="M 30 44 C 26 64 28 78 34 84 L 66 84 C 72 78 74 64 70 44 Z" fill="#3B2A22" {...S} />,
    hairFront: (
      <path d="M 31 46 C 30 30 40 22 51 22 C 63 22 71 31 69 46 C 62 40 52 36 44 34 C 40 39 35 43 31 46 Z" fill="#3B2A22" {...S} />
    ),
    extras: (
      <g {...S}>
        {/* headset */}
        <path d="M 30 48 C 30 28 70 28 70 48" fill="none" strokeWidth={2.5} />
        <rect x={26} y={44} width={7} height={12} rx={3} fill={INK} />
        <path d="M 30 56 C 32 64 38 66 44 66" fill="none" />
        <circle cx={45} cy={66} r={2.2} fill={INK} />
      </g>
    ),
    front: (
      <g {...S}>
        {/* tablet */}
        <rect x={56} y={74} width={22} height={28} rx={3} fill="#26365C" transform="rotate(-10 67 88)" />
        <rect x={59.5} y={78} width={15} height={19} rx={1} fill="#BFD9F2" strokeWidth={1.25} transform="rotate(-10 67 88)" />
        <path d="M 62 92 l 4 -5 l 3 3 l 5 -7" fill="none" stroke="#7B5CD6" strokeWidth={1.75} transform="rotate(-10 67 88)" />
      </g>
    ),
  },
  lucas: {
    bg: "#D3EFEA",
    skin: "#B97E58",
    skinShade: "#9E6644",
    cloth: "#159A8C",
    clothShade: "#0D6E64",
    hairFront: (
      <path d="M 32 44 C 30 28 40 21 51 21 C 62 21 70 28 68 44 C 66 36 60 32 52 32 C 44 32 36 35 32 44 Z" fill="#1E1A17" {...S} />
    ),
    extras: (
      <g {...S}>
        {/* beard shadow */}
        <path d="M 38 56 C 40 66 60 66 62 56 C 58 62 42 62 38 56 Z" fill="#3A2A20" strokeWidth={1.25} />
        {/* glasses */}
        <rect x={36} y={44} width={12} height={9} rx={3} fill="#FFFFFF" fillOpacity={0.35} />
        <rect x={52} y={44} width={12} height={9} rx={3} fill="#FFFFFF" fillOpacity={0.35} />
        <path d="M 48 48 L 52 48" />
      </g>
    ),
    front: (
      <g {...S}>
        {/* lanyard + badge */}
        <path d="M 40 72 L 50 92 L 60 72" fill="none" stroke="#F2B640" strokeWidth={3} />
        <rect x={44} y={90} width={12} height={10} rx={1.5} fill="#FBFAF6" strokeWidth={1.5} />
        <path d="M 47 94 h 6 M 47 97 h 4" strokeWidth={1.25} />
      </g>
    ),
  },
  emma: {
    bg: "#FBDCD4",
    skin: "#F3C9A8",
    skinShade: "#DFAE8A",
    cloth: "#E8634A",
    clothShade: "#B23E27",
    hairBack: <circle cx={50} cy={22} r={9} fill="#C4572B" {...S} />,
    hairFront: (
      <path d="M 31 48 C 28 30 38 24 50 24 C 63 24 72 31 69 48 L 66 42 C 60 38 54 33 50 30 C 45 36 38 40 31 48 Z" fill="#C4572B" {...S} />
    ),
    extras: (
      <g fill="#8A4A2C" stroke="none">
        <circle cx={41} cy={55} r={0.9} />
        <circle cx={44} cy={57} r={0.9} />
        <circle cx={58} cy={55} r={0.9} />
        <circle cx={55} cy={57} r={0.9} />
      </g>
    ),
    front: (
      <g {...S}>
        {/* laptop held at chest with bug-catcher sticker */}
        <path d="M 24 86 L 70 80 L 74 102 L 28 108 Z" fill="#D9DEE7" />
        <g transform="translate(50 92) rotate(-7)">
          <circle r={7} fill="#F2B640" strokeWidth={1.5} />
          <ellipse rx={2.6} ry={3.6} fill={INK} stroke="none" />
          <path d="M -2.5 -2 l -3 -2 M 2.5 -2 l 3 -2 M -2.6 1 h -3.5 M 2.6 1 h 3.5 M -2 3 l -3 2.5 M 2 3 l 3 2.5" strokeWidth={1.1} />
          <path d="M -6 -6 L 6 6" stroke="#E8634A" strokeWidth={1.75} />
        </g>
      </g>
    ),
  },
  david: {
    bg: "#D7E4F8",
    skin: "#7A4E35",
    skinShade: "#653E29",
    cloth: "#2F6FD6",
    clothShade: "#1F4FA0",
    hairFront: (
      <path d="M 33 42 C 32 28 41 23 50 23 C 59 23 68 28 67 42 C 64 34 58 31 50 31 C 42 31 36 34 33 42 Z" fill="#141210" {...S} />
    ),
    extras: <path d="M 43 60 C 47 58 53 58 57 60" fill="none" stroke="#141210" strokeWidth={2.5} strokeLinecap="round" />,
    front: (
      <g {...S}>
        {/* rolled sleeves: forearm + notebook */}
        <path d="M 22 100 C 26 92 30 88 36 86" fill="none" stroke="#7A4E35" strokeWidth={7} />
        <rect x={22} y={84} width={14} height={6} rx={2} fill="#6F9BE3" transform="rotate(-30 29 87)" />
        <rect x={34} y={80} width={22} height={26} rx={2} fill="#F2B640" transform="rotate(8 45 93)" />
        <path d="M 38 88 h 13 M 38 93 h 13 M 38 98 h 9" strokeWidth={1.25} transform="rotate(8 45 93)" />
        <path d="M 36 82 v 22" strokeWidth={2.5} transform="rotate(8 45 93)" />
      </g>
    ),
  },
  alex: {
    bg: "#FCEBC4",
    skin: "#D9A07A",
    skinShade: "#C1865F",
    cloth: "#F2B640",
    clothShade: "#C98E12",
    hairFront: (
      <path d="M 31 46 C 29 29 40 22 51 22 C 63 22 71 30 69 46 C 66 40 64 36 60 33 C 54 37 44 38 36 37 C 34 40 32 43 31 46 Z" fill="#5A3B2A" {...S} />
    ),
    front: (
      <g {...S}>
        {/* jacket lapels + clipboard */}
        <path d="M 40 72 L 50 86 L 60 72" fill="#FBFAF6" />
        <rect x={56} y={80} width={20} height={26} rx={2} fill="#C98B5A" transform="rotate(-8 66 93)" />
        <rect x={59} y={85} width={14} height={18} fill="#FBFAF6" strokeWidth={1.25} transform="rotate(-8 66 93)" />
        <rect x={62} y={78} width={8} height={5} rx={1} fill="#26365C" strokeWidth={1.25} transform="rotate(-8 66 93)" />
        <path d="M 61.5 90 l 2 2 l 3 -4 M 61.5 96 l 2 2 l 3 -4 M 68 90 h 3 M 68 96 h 3" strokeWidth={1.25} transform="rotate(-8 66 93)" />
      </g>
    ),
  },
};

export function Portrait({
  id,
  size = 64,
  className,
  title,
}: {
  id: CharacterId | "alex";
  size?: number;
  className?: string;
  title?: string;
}) {
  const clip = `pc-${useId().replace(/:/g, "")}`;
  const L = LOOKS[id];
  const a11y = title ? { role: "img" as const } : { "aria-hidden": true as const };
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} {...a11y}>
      {title ? <title>{title}</title> : null}
      <defs>
        <clipPath id={clip}>
          <circle cx={50} cy={50} r={47} />
        </clipPath>
      </defs>
      <circle cx={50} cy={50} r={47} fill={L.bg} />
      <g clipPath={`url(#${clip})`}>
        <circle cx={78} cy={22} r={16} fill="#FFFFFF" opacity={0.45} />
        {L.hairBack}
        {/* shoulders */}
        <path d="M 14 104 C 14 84 28 72 50 72 C 72 72 86 84 86 104 Z" fill={L.cloth} {...S} />
        <path d="M 66 74 C 78 80 86 90 86 104 L 70 104 Z" fill={L.clothShade} stroke="none" />
        {/* neck */}
        <path d="M 43 60 L 43 72 C 46 76 54 76 57 72 L 57 60 Z" fill={L.skinShade} {...S} />
        {/* head */}
        <ellipse cx={50} cy={48} rx={18} ry={20} fill={L.skin} {...S} />
        <ellipse cx={32.5} cy={50} rx={3} ry={4.5} fill={L.skinShade} {...S} strokeWidth={1.5} />
        <ellipse cx={67.5} cy={50} rx={3} ry={4.5} fill={L.skinShade} {...S} strokeWidth={1.5} />
        <circle cx={43} cy={49} r={1.8} fill={INK} />
        <circle cx={57} cy={49} r={1.8} fill={INK} />
        <path d="M 46 59 Q 50 62 54 59" fill="none" {...S} strokeWidth={1.75} />
        {L.hairFront}
        {L.extras}
        {L.front}
      </g>
      <circle cx={50} cy={50} r={47} fill="none" stroke={INK} strokeWidth={3} />
    </svg>
  );
}
