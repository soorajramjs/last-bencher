// X · O rules and the Topper's brain. Pure functions, no React.
export type P = 'X' | 'O';
export type Cell = P | null;
export type Variant = 'classic' | 'vanish' | 'ultimate';
export type Diff = 'easy' | 'medium' | 'hard';
export type Result = { winner: P | null; line: number[] | null };
export type G = {
  v: Variant;
  turn: P;
  moves: number;
  c: Cell[];                      // 9 cells, or 81 for 9-board (board * 9 + cell)
  at: number[];                   // move number each cell was marked on (animation keys)
  q: { X: number[]; O: number[] }; // vanish: placement order per side
  small: (P | 'D' | null)[];      // 9-board: result of each small board
  next: number;                   // 9-board: board you are sent to, -1 = free choice
};

export const VANISH_CAP = 30; // vanish games are a draw after this many moves
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const other = (p: P): P => (p === 'X' ? 'O' : 'X');

export function lineWin(b: (string | null)[]): { p: P; line: number[] } | null {
  for (const l of LINES) {
    const v = b[l[0]];
    if ((v === 'X' || v === 'O') && v === b[l[1]] && v === b[l[2]]) return { p: v, line: l };
  }
  return null;
}

export function newGame(v: Variant, starter: P): G {
  const n = v === 'ultimate' ? 81 : 9;
  return { v, turn: starter, moves: 0, c: Array(n).fill(null), at: Array(n).fill(-1), q: { X: [], O: [] }, small: Array(9).fill(null), next: -1 };
}

export function legal(g: G): number[] {
  const out: number[] = [];
  if (g.v !== 'ultimate') { g.c.forEach((v, i) => { if (!v) out.push(i); }); return out; }
  const boards = g.next >= 0 && !g.small[g.next] ? [g.next] : [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((b) => !g.small[b]);
  for (const b of boards) for (let k = 0; k < 9; k++) if (!g.c[b * 9 + k]) out.push(b * 9 + k);
  return out;
}

export function play(g: G, m: number): G {
  const p = g.turn;
  const n: G = { ...g, c: g.c.slice(), at: g.at.slice(), q: { X: g.q.X.slice(), O: g.q.O.slice() }, small: g.small.slice(), moves: g.moves + 1, turn: other(p) };
  n.c[m] = p; n.at[m] = g.moves;
  if (g.v === 'vanish') {
    const q = n.q[p]; q.push(m);
    if (q.length > 3) { const old = q.shift()!; n.c[old] = null; n.at[old] = -1; }
  }
  if (g.v === 'ultimate') {
    const b = Math.floor(m / 9), k = m % 9, sub = n.c.slice(b * 9, b * 9 + 9);
    const w = lineWin(sub);
    if (w) n.small[b] = w.p; else if (sub.every(Boolean)) n.small[b] = 'D';
    n.next = n.small[k] ? -1 : k;
  }
  return n;
}

/** null while the game is on. */
export function result(g: G): Result | null {
  if (g.v === 'ultimate') {
    const w = lineWin(g.small);
    if (w) return { winner: w.p, line: w.line };
    return legal(g).length ? null : { winner: null, line: null };
  }
  const w = lineWin(g.c);
  if (w) return { winner: w.p, line: w.line };
  if (g.v === 'vanish') return g.moves >= VANISH_CAP ? { winner: null, line: null } : null;
  return g.c.every(Boolean) ? { winner: null, line: null } : null;
}

// ---- the Topper ----
function lineScore(cells: (string | null)[], me: P, w2: number, w1: number): number {
  const op = other(me);
  let s = 0;
  for (const l of LINES) {
    let a = 0, o = 0, dead = false;
    for (const i of l) { const v = cells[i]; if (v === me) a++; else if (v === op) o++; else if (v === 'D') dead = true; }
    if (dead || (a && o)) continue;
    s += a === 2 ? w2 : a === 1 ? w1 : 0;
    s -= o === 2 ? w2 : o === 1 ? w1 : 0;
  }
  return s;
}

function evaluate(g: G): number {
  const me = g.turn;
  if (g.v !== 'ultimate') return g.v === 'vanish' ? lineScore(g.c, me, 10, 1) : 0;
  let s = lineScore(g.small, me, 60, 8) + (g.next === -1 ? 6 : 0);
  for (let b = 0; b < 9; b++) {
    const r = g.small[b];
    if (r === me) s += b === 4 ? 30 : 20;
    else if (r === other(me)) s -= b === 4 ? 30 : 20;
    else if (!r) s += lineScore(g.c.slice(b * 9, b * 9 + 9), me, 4, 0.5);
  }
  return s;
}

const BUDGET = 8000; // nodes per root move, keeps the 9-board snappy
let nodes = 0;
function negamax(g: G, d: number, a: number, b: number): number {
  nodes++;
  const r = result(g);
  if (r) return r.winner ? (r.winner === g.turn ? 1000 + d : -1000 - d) : 0;
  if (d === 0 || nodes > BUDGET) return evaluate(g);
  let best = -Infinity;
  for (const m of legal(g)) {
    const v = -negamax(play(g, m), d - 1, -b, -a);
    if (v > best) best = v;
    if (v > a) a = v;
    if (a >= b) break;
  }
  return best;
}

const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

export function cpuMove(g: G, diff: Diff): number {
  const ms = legal(g);
  const win = ms.find((m) => result(play(g, m))?.winner === g.turn);
  if (win !== undefined) return win;
  if (diff === 'easy' || (diff === 'medium' && Math.random() < 0.3)) return pick(ms);
  const depth = g.v === 'classic' ? 9 : g.v === 'vanish' ? 6 : ms.length <= 9 ? 4 : 2;
  let best = -Infinity, top: number[] = [];
  for (const m of ms) {
    nodes = 0;
    const v = -negamax(play(g, m), depth - 1, -Infinity, Infinity);
    if (v > best) { best = v; top = [m]; } else if (v === best) top.push(m);
  }
  return pick(top);
}
