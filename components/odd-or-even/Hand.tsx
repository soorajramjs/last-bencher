// Hand-cricket hands. 1–4 = that many fingers up (index first), 5 = open palm with thumb out to the side,
// 6 = thumbs-up (curled fist, fat thumb pointing up and out), 0 = closed fist (toss only).
const FINGERS = [
  { x: 68, y: 12, h: 70 }, // index (next to the thumb)
  { x: 50, y: 4, h: 78 },  // middle
  { x: 32, y: 6, h: 76 },  // ring
  { x: 14, y: 18, h: 64 }, // little
];

type Props = { n: number; mirror?: boolean; skin?: string; size?: number; mini?: boolean };

export default function Hand({ n, mirror, skin = '#d79b6b', size = 96, mini }: Props) {
  const sw = mini ? 9 : 3.5;
  const up = n >= 1 && n <= 5 ? Math.min(n, 4) : 0;
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 125 150" aria-hidden="true"
      style={{ transform: mirror ? 'scaleX(-1)' : undefined, display: 'block', overflow: 'visible' }}>
      <g stroke="#1b1b1b" strokeWidth={sw} fill={skin} strokeLinejoin="round">
        {n === 6 ? (
          <>
            {/* thumbs-up: a fat thumb rising from the top-right of a curled fist */}
            <rect x="64" y="4" width="30" height="72" rx="15" transform="rotate(16 79 72)" />
            <rect x="28" y="62" width="70" height="82" rx="20" />
            {[62, 83, 104, 125].map((y) => <rect key={y} x="8" y={y} width="54" height="21" rx="10.5" />)}
          </>
        ) : (
          <>
            {FINGERS.map((f, i) => (i < up
              ? <rect key={i} x={f.x} y={f.y} width="16" height={f.h} rx="8" />
              : <rect key={i} x={f.x} y="56" width="16" height="28" rx="8" />))}
            <rect x="10" y="70" width="86" height="74" rx="22" />
            {n === 5
              ? <rect x="88" y="80" width="38" height="19" rx="9.5" transform="rotate(-35 88 89)" />
              : <rect x="44" y="86" width="44" height="16" rx="8" />}
            {!mini && <path d="M30 120 q14 7 28 0" fill="none" strokeWidth="2" opacity=".45" />}
          </>
        )}
      </g>
    </svg>
  );
}
