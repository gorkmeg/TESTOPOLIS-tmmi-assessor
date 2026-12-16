/**
 * The NOVA campus seen from far away: low-poly hills, trees and the five buildings,
 * drawn as flat isometric volumes (one light side, one shade side) in the campus colours.
 * Decorative only.
 */

const C30 = Math.cos(Math.PI / 6);
const S30 = 0.5;

type Tone = { light: string; shade: string; top: string; win: string };

const TONES = {
  hq: { light: "#4f8be6", shade: "#2457ad", top: "#8fb4f0", win: "#dce9fb" },
  planning: { light: "#8f74e0", shade: "#5f43b8", top: "#b9a8ef", win: "#ece6fb" },
  team: { light: "#ef7b64", shade: "#c24a33", top: "#f6ab9a", win: "#fde4dd" },
  lab: { light: "#22ad9e", shade: "#0f786d", top: "#79d2c7", win: "#dcf4f1" },
  assessment: { light: "#f6c55f", shade: "#cf9424", top: "#fbe1a6", win: "#fff6df" },
} satisfies Record<string, Tone>;

function p(points: [number, number][]) {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

/** An isometric box standing on (x, y): w goes up-left, d goes up-right. */
function Box({ x, y, w, d, h, tone, floors = 0 }: { x: number; y: number; w: number; d: number; h: number; tone: Tone; floors?: number }) {
  const lx = x - w * C30;
  const ly = y - w * S30;
  const rx = x + d * C30;
  const ry = y - d * S30;
  const rows = Array.from({ length: floors }, (_, i) => (i + 1) / (floors + 1));
  return (
    <g>
      <polygon points={p([[x, y], [lx, ly], [lx, ly - h], [x, y - h]])} fill={tone.light} />
      <polygon points={p([[x, y], [rx, ry], [rx, ry - h], [x, y - h]])} fill={tone.shade} />
      <polygon points={p([[x, y - h], [lx, ly - h], [lx + d * C30, ly - h - d * S30], [rx, ry - h]])} fill={tone.top} />
      {rows.map((k) => (
        <g key={k} stroke={tone.win} strokeWidth={2.2} strokeLinecap="round" opacity={0.85}>
          <line x1={x - w * C30 * 0.82} y1={y - w * S30 * 0.82 - h * k} x2={x - w * C30 * 0.18} y2={y - w * S30 * 0.18 - h * k} strokeDasharray="5 5" />
          <line x1={x + d * C30 * 0.18} y1={y - d * S30 * 0.18 - h * k} x2={x + d * C30 * 0.82} y2={y - d * S30 * 0.82 - h * k} strokeDasharray="5 5" opacity={0.55} />
        </g>
      ))}
    </g>
  );
}

function Cone({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-1.5} y={-6} width={3} height={8} fill="#7a5a3a" />
      <polygon points="0,-44 -13,-4 0,-4" fill="#5b9a55" />
      <polygon points="0,-44 13,-4 0,-4" fill="#3f7a44" />
    </g>
  );
}

function Round({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-1.5} y={-8} width={3} height={10} fill="#7a5a3a" />
      <polygon points="0,-34 -13,-26 -13,-14 0,-6" fill="#79b062" />
      <polygon points="0,-34 13,-26 13,-14 0,-6" fill="#5a9450" />
    </g>
  );
}

export function Horizon({ className = "" }: { className?: string }) {
  return (
    <div className={className} aria-hidden>
    <svg viewBox="0 0 1440 240" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" focusable="false">
      {/* far hills */}
      <path d="M0 170 L120 140 L250 156 L390 126 L520 150 L660 132 L800 152 L960 120 L1110 146 L1260 128 L1440 150 L1440 240 L0 240 Z" fill="#bcd6aa" />
      {/* buildings */}
      <Box x={250} y={176} w={34} d={30} h={128} tone={TONES.hq} floors={6} />
      <polygon points={p([[250, 48], [250, 26], [268, 34], [250, 40]])} fill="#f2b640" />
      <Box x={420} y={170} w={44} d={36} h={70} tone={TONES.planning} floors={3} />
      <Box x={1035} y={172} w={56} d={40} h={52} tone={TONES.team} floors={2} />
      <Box x={1215} y={168} w={40} d={36} h={64} tone={TONES.lab} floors={3} />
      <circle cx={1222} cy={92} r={13} fill="#eef3f6" />
      <path d="M1209 92 A13 13 0 0 1 1235 92 Z" fill="#ffffff" />
      {/* assessment center: columns + pediment */}
      <Box x={735} y={178} w={60} d={46} h={40} tone={TONES.assessment} floors={0} />
      <polygon points={p([[735 - 60 * C30, 108], [735, 138], [735 - 30 * C30, 123 - 24]])} fill="#fbe1a6" />
      <polygon points={p([[735, 138], [735 - 30 * C30, 99], [735 - 30 * C30 + 46 * C30, 99 - 23], [735 + 46 * C30, 115]])} fill="#cf9424" />
      {[0.2, 0.4, 0.6, 0.8].map((k) => (
        <line key={k} x1={735 - 60 * C30 * k} y1={178 - 30 * k - 4} x2={735 - 60 * C30 * k} y2={178 - 30 * k - 36} stroke="#fff6df" strokeWidth={3} />
      ))}
      <line x1={712} y1={112} x2={712} y2={84} stroke="#14213d" strokeWidth={2} />
      <polygon points="712,84 730,90 712,96" fill="#e8634a" />
      {/* mid hills */}
      <path d="M0 196 L160 172 L330 188 L520 168 L700 190 L880 170 L1080 192 L1270 174 L1440 186 L1440 240 L0 240 Z" fill="#a3c98f" />
      {/* trees */}
      <Cone x={70} y={200} s={1.1} />
      <Round x={120} y={196} />
      <Cone x={330} y={196} s={0.9} />
      <Round x={362} y={194} s={1.1} />
      <Cone x={560} y={190} s={1.2} />
      <Cone x={592} y={194} s={0.8} />
      <Round x={880} y={190} s={1.2} />
      <Cone x={918} y={196} />
      <Round x={1120} y={200} s={0.9} />
      <Cone x={1330} y={196} s={1.15} />
      <Round x={1380} y={200} />
      {/* near ground */}
      <path d="M0 218 L220 206 L470 216 L760 204 L1010 218 L1250 206 L1440 214 L1440 240 L0 240 Z" fill="#8dbd78" />
    </svg>
    {/* morning mist: the ground melts into the campus fog colour of the page */}
    <div className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(180deg,rgb(211_226_238/0)_0%,#d3e2ee_92%)]" />
    </div>
  );
}
