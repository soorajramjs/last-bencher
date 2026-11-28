// A fist with N fingers up (1–4 fingers, 5 = four fingers and thumb, 6 = thumb only, 0 = closed).
const FINGERS = [
  { x: 55, y: 12, h: 68 }, // index
  { x: 38, y: 4, h: 76 },  // middle
  { x: 21, y: 6, h: 74 },  // ring
  { x: 4, y: 18, h: 62 },  // little
];

export default function Hand({ n, mirror, skin = '#d79b6b', size = 104 }: { n: number; mirror?: boolean; skin?: string; size?: number }) {
  const up = n >= 1 && n <= 5 ? Math.min(n, 4) : 0;
  return (
    <svg width={size} height={size * 1.4} viewBox="-4 0 112 152" style={{ transform: mirror ? 'scaleX(-1)' : undefined, display: 'block' }} aria-label={`${n || 'closed'} fingers`}>
      <g stroke="#1b1b1b" strokeWidth="3" fill={skin} strokeLinejoin="round">
        {FINGERS.map((f, i) => (i < up
          ? <rect key={i} x={f.x} y={f.y} width="15" height={f.h} rx="7" />
          : <rect key={i} x={f.x} y="56" width="15" height="26" rx="7" />))}
        <rect x="0" y="70" width="84" height="76" rx="22" />
        {n === 5 && <rect x="70" y="72" width="30" height="15" rx="7" transform="rotate(-32 70 72)" />}
        {n === 6 && <rect x="70" y="14" width="16" height="66" rx="8" />}
        {n !== 5 && n !== 6 && <rect x="50" y="84" width="34" height="14" rx="7" />}
        <path d="M22 110 q12 6 24 0" fill="none" strokeWidth="2" opacity=".5" />
      </g>
    </svg>
  );
}
