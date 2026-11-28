'use client';
// Hand-drawn boards: wobbly ink grid, ballpoint X, red-pen O, red cross-out on the winning line.
import type { G, Result } from './ai';

const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const jit = (s: number, a: number) => (rnd(s) - 0.5) * 2 * a;
const f = (n: number) => n.toFixed(1);

export function wobble(x1: number, y1: number, x2: number, y2: number, seed: number, amp = 3) {
  const mx = (x1 + x2) / 2 + jit(seed, amp), my = (y1 + y2) / 2 + jit(seed + 1, amp);
  return `M${f(x1 + jit(seed + 2, 1.5))} ${f(y1 + jit(seed + 3, 1.5))} Q${f(mx)} ${f(my)} ${f(x2 + jit(seed + 4, 1.5))} ${f(y2 + jit(seed + 5, 1.5))}`;
}

// a red-pen O: starts near the top, overshoots its own start a little
function oPath(cx: number, cy: number, r: number, seed: number) {
  const N = 16, start = -Math.PI / 2 - 0.5 + jit(seed, 0.3), sweep = Math.PI * 2.16;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const t = start + (sweep * i) / N, rr = r * (1 + jit(seed + i * 3, 0.07)) * (i > N - 3 ? 0.93 : 1);
    return [cx + Math.cos(t) * rr * 1.04, cy + Math.sin(t) * rr * 0.95];
  });
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < N; i++) d += ` Q${f(pts[i][0])} ${f(pts[i][1])} ${f((pts[i][0] + pts[i + 1][0]) / 2)} ${f((pts[i][1] + pts[i + 1][1]) / 2)}`;
  return d + ` L${f(pts[N][0])} ${f(pts[N][1])}`;
}

type MarkProps = { p: 'X' | 'O'; cx: number; cy: number; s: number; seed: number; w?: number; fading?: boolean; dim?: boolean };
export function Mark({ p, cx, cy, s, seed, w = 5, fading, dim }: MarkProps) {
  const common = { fill: 'none', strokeWidth: w, strokeLinecap: 'round' as const, pathLength: 1, className: 'xo-draw' };
  return (
    <g className={fading ? 'xo-fade' : ''} opacity={dim ? 0.28 : 1}>
      {p === 'X' ? (
        <>
          <path d={wobble(cx - s, cy - s, cx + s, cy + s, seed, s * 0.12)} stroke="var(--ink)" {...common} />
          <path d={wobble(cx + s, cy - s, cx - s, cy + s, seed + 7, s * 0.12)} stroke="var(--ink)" {...common} style={{ animationDelay: '.16s' }} />
        </>
      ) : (
        <path d={oPath(cx, cy, s * 1.05, seed)} stroke="var(--red)" {...common} style={{ animationDuration: '.45s' }} />
      )}
    </g>
  );
}

function WinLine({ a, b }: { a: [number, number]; b: [number, number] }) {
  const dx = (b[0] - a[0]) * 0.2, dy = (b[1] - a[1]) * 0.2;
  return <path d={wobble(a[0] - dx, a[1] - dy, b[0] + dx, b[1] + dy, 99, 5)} stroke="var(--red)" strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} className="xo-draw" style={{ animationDelay: '.35s', animationDuration: '.5s' }} />;
}

export const XO_CSS = `
.xo-draw{stroke-dasharray:1;stroke-dashoffset:0;animation:xoDraw .3s ease-out both}
@keyframes xoDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.xo-fade{animation:xoFade 1.6s ease-in-out infinite}
@keyframes xoFade{0%,100%{opacity:.45}50%{opacity:.18}}
.xo-hit{cursor:pointer;touch-action:manipulation}
.xo-pop{animation:xoPop .22s ease-out both}
@keyframes xoPop{from{opacity:0;transform:rotate(-.8deg) scale(.92)}to{opacity:1;transform:rotate(-.8deg) scale(1)}}
.xo-stamp{animation:xoStamp .35s ease-out both}
@keyframes xoStamp{from{opacity:0;transform:translate(-50%,-50%) rotate(-8deg) scale(1.6)}to{opacity:1;transform:translate(-50%,-50%) rotate(-8deg) scale(1)}}
`;

const Defs = () => (
  <defs>
    <filter id="xo-wob" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={4} />
      <feDisplacementMap in="SourceGraphic" scale={2.6} />
    </filter>
  </defs>
);

type BoardProps = { g: G; res: Result | null; onPick: (i: number) => void; canPick: (i: number) => boolean };

export function ClassicBoard({ g, res, onPick, canPick }: BoardProps) {
  const ctr = (i: number): [number, number] => [(i % 3) * 100 + 50, Math.floor(i / 3) * 100 + 50];
  const going = g.v === 'vanish' && !res ? [g.q.X.length === 3 ? g.q.X[0] : -1, g.q.O.length === 3 ? g.q.O[0] : -1] : [];
  return (
    <svg viewBox="0 0 300 300" style={{ width: '100%', display: 'block', position: 'relative' }}>
      <Defs />
      <g filter="url(#xo-wob)">
        <path d={`${wobble(102, 12, 104, 288, 1)} ${wobble(198, 10, 196, 288, 2)} ${wobble(12, 100, 288, 102, 3)} ${wobble(10, 198, 288, 196, 4)}`} stroke="var(--ink)" strokeWidth={3.4} fill="none" strokeLinecap="round" />
        {g.c.map((p, i) => p && <Mark key={`${i}-${g.at[i]}`} p={p} cx={ctr(i)[0]} cy={ctr(i)[1]} s={25} seed={g.at[i] * 13 + i} fading={going.includes(i)} />)}
        {res?.line && <WinLine a={ctr(res.line[0])} b={ctr(res.line[2])} />}
      </g>
      {g.c.map((_, i) => canPick(i) && <rect key={i} className="xo-hit" x={(i % 3) * 100} y={Math.floor(i / 3) * 100} width={100} height={100} fill="transparent" onClick={() => onPick(i)} />)}
    </svg>
  );
}

export function UltimateBoard({ g, res, onPick, canPick, active }: BoardProps & { active: number[] }) {
  const M = 9, S = (100 - 2 * M) / 3;
  const bc = (b: number): [number, number] => [(b % 3) * 100 + 50, Math.floor(b / 3) * 100 + 50];
  const cc = (i: number): [number, number] => {
    const b = Math.floor(i / 9), k = i % 9;
    return [(b % 3) * 100 + M + S * (k % 3) + S / 2, Math.floor(b / 3) * 100 + M + S * Math.floor(k / 3) + S / 2];
  };
  return (
    <svg viewBox="0 0 300 300" style={{ width: '100%', display: 'block', position: 'relative' }}>
      <Defs />
      {active.map((b) => <rect key={b} x={(b % 3) * 100 + 5} y={Math.floor(b / 3) * 100 + 5} width={90} height={90} rx={4} fill="var(--hy)" opacity={0.45} />)}
      <g filter="url(#xo-wob)">
        <path d={`${wobble(100, 6, 101, 294, 1)} ${wobble(200, 5, 199, 294, 2)} ${wobble(6, 100, 294, 101, 3)} ${wobble(5, 200, 294, 199, 4)}`} stroke="var(--ink)" strokeWidth={3.4} fill="none" strokeLinecap="round" />
        {Array.from({ length: 9 }, (_, b) => {
          const x = (b % 3) * 100 + M, y = Math.floor(b / 3) * 100 + M, e = 100 - 2 * M;
          return <path key={b} d={`${wobble(x + S, y, x + S, y + e, b * 10, 1.5)} ${wobble(x + 2 * S, y, x + 2 * S, y + e, b * 10 + 1, 1.5)} ${wobble(x, y + S, x + e, y + S, b * 10 + 2, 1.5)} ${wobble(x, y + 2 * S, x + e, y + 2 * S, b * 10 + 3, 1.5)}`} stroke="var(--ink2)" strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.85} />;
        })}
        {g.c.map((p, i) => p && <Mark key={`${i}-${g.at[i]}`} p={p} cx={cc(i)[0]} cy={cc(i)[1]} s={8} w={2.6} seed={g.at[i] * 13 + i} dim={!!g.small[Math.floor(i / 9)]} />)}
        {g.small.map((r, b) => (r === 'X' || r === 'O') && <Mark key={`big${b}`} p={r} cx={bc(b)[0]} cy={bc(b)[1]} s={30} w={6} seed={b * 31} />)}
        {res?.line && <WinLine a={bc(res.line[0])} b={bc(res.line[2])} />}
      </g>
      {g.c.map((_, i) => canPick(i) && <rect key={i} className="xo-hit" x={cc(i)[0] - S / 2} y={cc(i)[1] - S / 2} width={S} height={S} fill="transparent" onClick={() => onPick(i)} />)}
    </svg>
  );
}
