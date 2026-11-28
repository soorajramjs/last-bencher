// Paper Toss: pure game state + fixed-step physics (no drawing, no React).
// World: x across the room (-RW..RW), y height off the floor, z depth (0 = your bench, 1 = the board).

export type Ammo = 'ball' | 'plane' | 'chalk';
type AmmoSpec = { name: string; unlock: number; vy: number; g: number; drag: number; wind: number; curve: number; bounce: number; blurb: string };
export const AMMO: Record<Ammo, AmmoSpec> = {
  ball: { name: 'Paper ball', unlock: 0, vy: 1.5, g: 2.3, drag: 0.35, wind: 0.1, curve: 0, bounce: 0.38, blurb: 'Light and floaty. Bounces, drifts in the fan.' },
  plane: { name: 'Paper plane', unlock: 300, vy: 0.8, g: 1.0, drag: 0.15, wind: 0.07, curve: 0.5, bounce: 0.15, blurb: 'Glides long, curves with the fan.' },
  chalk: { name: 'Chalk piece', unlock: 600, vy: 1.25, g: 2.3, drag: 0.05, wind: 0.015, curve: 0, bounce: 0.25, blurb: 'Fast and flat. Fan barely matters.' },
};
export const AMMO_ORDER: Ammo[] = ['ball', 'plane', 'chalk'];

export const K = 1.9, RW = 1.4, CEIL = 2.6, Y0 = 0.4, THROWS = 10, MAX_SLIPS = 3;
export const ROWS = [0.74, 0.53, 0.32];
export const SLOTS = [-1.0, -0.5, 0.5, 1.0];
export const DESKS: [number, number][] = [[-1.25, -0.25], [0.25, 1.25]];
export const DESK_TOP = 0.36, DESK_D = 0.12;
export const TABLE = { x1: -1.25, x2: -0.7, z1: 0.88, z2: 0.97, top: 0.5 }; // Ma'am's table, front-left
export const BANK = 20, BOUNCE = 10, LONG = 10, CLEAN = 50, TIFFIN_S = 5;

// Pseudo-3D projection: depth shrinks scale, floor rises toward the board. `s` = pixels per world unit at that depth.
export function view(W: number, H: number) {
  const U = W * 0.62, top = H * 0.12, span = H * 0.86;
  const P = (x: number, y: number, z: number) => {
    const k = 1 / (1 + K * z);
    return { x: W / 2 + x * U * k, y: top + span * k - y * U * k, s: U * k };
  };
  return { W, H, U, P };
}

export type TKind = 'sleeper' | 'topper' | 'friend' | 'bag' | 'bin' | 'chalkbox' | 'peon' | 'palm';
export type Target = {
  kind: TKind; name: string; x: number; z: number; r: number; rz: number; hi: number; lo: number; pts: number; label: string;
  down?: boolean; dead?: boolean; life?: number; vx?: number;
};
export type Kid = { x: number; z: number; girl: boolean };
export type Ball = {
  x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; rot: number; spin: number;
  contacts: number; bank: boolean; skip: boolean; trail: { x: number; y: number; z: number }[];
};
export type Pop = { x: number; y: number; z: number; text: string; color: string; t: number; row: number };
export type Mode = 'write' | 'warn' | 'face' | 'out';

export type Game = {
  ammo: Ammo; W: number; H: number; time: number;
  throws: number; score: number; combo: number; best: number; slips: number; hits: number;
  wind: number; windDir: number; fan: number; windT: number;
  ball: Ball | null; ready: boolean; wait: number;
  mode: Mode; mt: number; md: number; caughtT: number;
  targets: Target[]; kids: Kid[]; pops: Pop[];
  peonT: number; palmT: number; tiffinAt: number; tiffinUsed: boolean;
  banner: { text: string; color: string; t: number } | null;
  over: boolean; endT: number; done: boolean; rev: number;
};

const YEL = '#fff04d', PINK = '#ff8cc3', HEAT = '#ff6a2b', CRM = '#fff3d0';
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export const mult = (combo: number) => (combo >= 3 ? 2 : combo === 2 ? 1.5 : 1);
export const heat = (g: Game) => (g.mode === 'out' ? 0 : g.mode === 'write' ? Math.min(1, g.mt / g.md) : 1);
const rollWind = (g: Game) => { g.wind = Math.floor(Math.random() * 6); g.windDir = Math.random() < 0.5 ? -1 : 1; };
const say = (g: Game, text: string, color = YEL) => { g.banner = { text, color, t: 0 }; g.rev++; };

// Height of whatever solid top is under (x, z): a desk, Ma'am's table or the floor.
export function surface(x: number, z: number) {
  if (x > TABLE.x1 && x < TABLE.x2 && z > TABLE.z1 && z < TABLE.z2) return TABLE.top;
  for (const rz of ROWS) if (z > rz && z < rz + DESK_D) for (const [a, b] of DESKS) if (x > a && x < b) return DESK_TOP;
  return 0;
}

function layout() {
  const sl = pick(SLOTS), fr = pick(SLOTS), side = Math.random() < 0.5 ? -1 : 1;
  const targets: Target[] = [
    { kind: 'sleeper', name: 'Sleeper', x: sl, z: ROWS[0] + 0.03, r: 0.19, rz: 0.1, hi: 0.54, lo: 0.26, pts: 50, label: '+50' },
    { kind: 'topper', name: "Topper's notes", x: pick([-0.75, 0.75]), z: ROWS[1] + 0.06, r: 0.17, rz: 0.07, hi: 0.46, lo: 0.3, pts: 30, label: '+30' },
    { kind: 'friend', name: 'Friend', x: fr, z: ROWS[2] - 0.06, r: 0.12, rz: 0.07, hi: 0.72, lo: 0.46, pts: 20, label: '+20' },
    { kind: 'bag', name: "Monitor's bag", x: rnd(-0.08, 0.08), z: rnd(0.42, 0.62), r: 0.13, rz: 0.07, hi: 0.28, lo: 0, pts: -20, label: '-20' },
    { kind: 'bin', name: 'Bin', x: 0.92 * side, z: 0.18, r: 0.13, rz: 0.08, hi: 0.34, lo: 0.02, pts: 10, label: '+10', down: true },
    { kind: 'chalkbox', name: 'Chalk box', x: -0.92, z: 0.925, r: 0.09, rz: 0.06, hi: TABLE.top + 0.1, lo: TABLE.top - 0.02, pts: 60, label: '+60', down: true },
  ];
  const kids: Kid[] = [];
  ROWS.forEach((z, ri) => SLOTS.forEach((x, si) => {
    if ((ri === 0 && x === sl) || (ri === 2 && x === fr)) return;
    kids.push({ x, z: z - 0.06, girl: (ri + si) % 2 === 0 });
  }));
  return { targets, kids };
}

export function newGame(ammo: Ammo, W: number, H: number): Game {
  const g: Game = {
    ammo, W, H, time: 0, throws: 0, score: 0, combo: 0, best: 0, slips: 0, hits: 0,
    wind: 0, windDir: 1, fan: 0, windT: rnd(7, 12), ball: null, ready: true, wait: 0,
    mode: 'write', mt: 0, md: rnd(2.5, 4), caughtT: 0, pops: [],
    peonT: rnd(6, 10), palmT: rnd(5, 9), tiffinAt: 3 + Math.floor(Math.random() * 4), tiffinUsed: false, banner: null,
    over: false, endT: 0, done: false, rev: 0, ...layout(),
  };
  rollWind(g);
  return g;
}

// p = strength 0..1 (how deep), a = aim angle of the swipe (radians, 0 = straight up the room)
export function throwBall(g: Game, p: number, a: number) {
  if (!g.ready || g.over) return;
  g.ready = false; g.rev++;
  if (g.mode !== 'out') g.throws++; // tiffin-break throws are free
  if (g.mode === 'face') return caught(g, 0, Y0, 0.05);
  const A = AMMO[g.ammo];
  const range = Math.min(1.2, 0.12 + p * 1.05);
  const T = (A.vy + Math.sqrt(A.vy * A.vy + 2 * A.g * Y0)) / A.g; // time to reach the floor
  const reach = (1 - Math.exp(-A.drag * T)) / A.drag; // distance per unit speed, with air drag
  const f = view(g.W, g.H).P(0, 0, Math.min(range, 1));
  const tx = (Math.tan(a) * (g.H * 0.98 - f.y)) / f.s; // land where the swipe points (in still air)
  g.ball = {
    x: 0, y: Y0, z: 0, vx: tx / reach, vy: A.vy, vz: range / reach, t: 0, rot: 0,
    spin: (5 + p * 9) * (a < -0.03 ? -1 : 1), contacts: 0, bank: false, skip: false, trail: [],
  };
}

function pop(g: Game, x: number, y: number, z: number, text: string, color: string, row = 0) {
  g.pops.push({ x, y, z, text, color, t: -row * 0.12, row });
}
function caught(g: Game, x: number, y: number, z: number) {
  g.slips++; g.combo = 0; g.ball = null; g.caughtT = 1.6; g.wait = 1;
  pop(g, x, y, z, 'Caught!', '#ff5a4f'); g.rev++;
}
function endBall(g: Game, text?: string) {
  const b = g.ball!;
  if (text) { g.combo = 0; pop(g, b.x, Math.max(b.y, 0.2), b.z, text, CRM); }
  g.ball = null; g.wait = g.mode === 'out' ? 0.35 : 0.7; g.rev++;
}

function hit(g: Game, t: Target) {
  const b = g.ball!, at = (s: string, c: string, row: number) => pop(g, t.x, t.hi, t.z, s, c, row);
  if (t.pts < 0) {
    g.score = Math.max(0, g.score + t.pts); g.combo = 0;
    if (g.mode === 'write') g.mt += 1.2; // the monitor squeals: Ma'am turns sooner
    at("Monitor's bag -20", HEAT, 0); return endBall(g);
  }
  const lines: [string, string][] = [[`${t.name} +${t.pts}`, t.kind === 'friend' || t.kind === 'palm' ? PINK : YEL]];
  let add = t.pts;
  if (b.bank) { add += BANK; lines.push([`BANK +${BANK}`, CRM]); }
  else if (b.skip) { add += BOUNCE; lines.push([`BOUNCE +${BOUNCE}`, CRM]); }
  if (t.z >= 0.7) { add += LONG; lines.push([`LONG SHOT +${LONG}`, CRM]); }
  g.combo += t.kind === 'palm' ? 2 : 1; // passing the chit jumps the streak
  g.best = Math.max(g.best, g.combo); g.hits++;
  const m = mult(g.combo), tiffin = g.mode === 'out' ? 2 : 1;
  if (m > 1) lines.push([`streak x${m}`, PINK]);
  if (tiffin > 1) lines.push(['tiffin x2', PINK]);
  const pts = Math.round(add * m * tiffin);
  g.score += pts;
  if (lines.length > 1) lines.push([`= +${pts}`, YEL]);
  lines.forEach(([s, c], i) => at(s, c, i));
  if (t.kind === 'palm') g.targets = g.targets.filter((x) => x !== t);
  if (t.kind === 'peon') { t.dead = true; t.vx! *= 2.5; }
  endBall(g);
}

function events(g: Game, dt: number) {
  // the peon walks across the front of the class
  const peon = g.targets.find((t) => t.kind === 'peon');
  if (peon) { peon.x += peon.vx! * dt; if (Math.abs(peon.x) > RW + 0.2) g.targets = g.targets.filter((t) => t !== peon); }
  else if ((g.peonT -= dt) <= 0) {
    g.peonT = rnd(9, 15);
    const d = Math.random() < 0.5 ? -1 : 1;
    g.targets.push({ kind: 'peon', name: 'Peon', x: -d * (RW + 0.15), z: 0.87, r: 0.14, rz: 0.06, hi: 1.5, lo: 0.15, pts: 40, label: '+40', vx: d * 0.5 });
    say(g, 'The peon walks in with a circular. Moving target +40');
  }
  // a friend raises a hand for the chit
  const palm = g.targets.find((t) => t.kind === 'palm');
  if (palm) { if ((palm.life -= dt) <= 0) g.targets = g.targets.filter((t) => t !== palm); }
  else if ((g.palmT -= dt) <= 0) {
    g.palmT = rnd(8, 13);
    const k = pick(g.kids.filter((k) => k.z > 0.4));
    g.targets.push({ kind: 'palm', name: 'Chit passed', x: k.x + 0.1, z: k.z, r: 0.11, rz: 0.08, hi: 0.92, lo: 0.66, pts: 25, label: 'chit!', life: 2.5 });
    say(g, 'Hand up! Pass the chit: +25 and a streak boost', PINK);
  }
  // the fan regulator gets turned while you aim
  if (g.ready && (g.windT -= dt) <= 0) {
    g.windT = rnd(8, 14);
    const old = g.wind;
    while (g.wind === old) rollWind(g);
    say(g, g.wind ? `Someone turned the fan: Fan ${g.wind} ${g.windDir < 0 ? '←' : '→'}` : 'Someone switched the fan off', CRM);
  }
  if (g.banner && (g.banner.t += dt) > 2.4) g.banner = null;
}

function teacher(g: Game, dt: number) {
  g.mt += dt;
  if (g.mode === 'write' && !g.tiffinUsed && g.throws >= g.tiffinAt && !g.ball && g.mt > 0.5) {
    g.tiffinUsed = true; g.mode = 'out'; g.mt = 0; g.md = TIFFIN_S;
    return say(g, `Tiffin break! Ma'am stepped out: free throws, double points`, YEL);
  }
  if (g.mt < g.md) return;
  g.mt = 0;
  if (g.mode === 'write') { g.mode = 'warn'; g.md = 0.4; }
  else if (g.mode === 'warn') { g.mode = 'face'; g.md = rnd(1.2, 2); }
  else { if (g.mode === 'out') say(g, "Ma'am is back", CRM); g.mode = 'write'; g.md = rnd(2, 4); }
}

function fly(g: Game, b: Ball, dt: number) {
  const A = AMMO[g.ammo], py = b.y;
  b.vx += (g.windDir * g.wind * A.wind + b.vx * A.curve) * dt;
  b.vx *= 1 - A.drag * dt; b.vz *= 1 - A.drag * dt; b.vy -= A.g * dt;
  b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
  b.rot += b.spin * dt;
  if (Math.floor(b.t * 30) !== Math.floor((b.t + dt) * 30)) { b.trail.push({ x: b.x, y: b.y, z: b.z }); if (b.trail.length > 36) b.trail.shift(); }
  b.t += dt;
  const t = g.targets.find((t) => !t.dead && Math.abs(b.x - t.x) < t.r && Math.abs(b.z - t.z) < t.rz && b.y <= t.hi && b.y >= t.lo && (!t.down || b.vy < 0));
  if (t) return hit(g, t);
  if (b.z >= 0.97) { b.z = 0.97; b.vz = -Math.abs(b.vz) * 0.35; b.vx *= 0.7; b.bank = true; b.contacts++; }
  if (Math.abs(b.x) > RW - 0.06) { b.x = Math.sign(b.x) * (RW - 0.06); b.vx = -b.vx * 0.5; b.bank = true; b.contacts++; }
  const top = surface(b.x, b.z);
  if (b.vy < 0 && b.y <= top && py > top - 0.08) {
    b.contacts++;
    if (b.contacts >= 4 || (top === 0 && b.skip) || Math.abs(b.vy) < 0.4) return endBall(g, top ? 'on the bench' : 'missed');
    b.y = top; b.vy = -b.vy * A.bounce; b.vx *= 0.55; b.vz *= 0.55; b.spin *= 0.6;
    if (top) b.bank = true; else b.skip = true;
  }
  if (b.z < -0.2 || b.t > 4) endBall(g, 'missed');
}

export function step(g: Game, dt: number) {
  g.time += dt; g.fan += dt * (1.5 + g.wind * 2.2);
  g.caughtT = Math.max(0, g.caughtT - dt);
  teacher(g, dt);
  if (!g.over) events(g, dt);
  const b = g.ball;
  if (b && g.mode === 'face') caught(g, b.x, b.y, b.z);
  else if (b) fly(g, b, dt);
  g.pops.forEach((p) => (p.t += dt));
  g.pops = g.pops.filter((p) => p.t < 1.6);
  if (!g.ball && !g.ready && !g.over) {
    g.wait -= dt;
    if (g.wait <= 0) {
      if (g.throws >= THROWS || g.slips >= MAX_SLIPS) {
        g.over = true; g.endT = 1.2;
        if (g.slips === 0) { g.score += CLEAN; g.endT = 2; say(g, `Clean record: no detention slips +${CLEAN}`, YEL); }
      } else { g.ready = true; rollWind(g); }
      g.rev++;
    }
  }
  if (g.over && !g.done && (g.endT -= dt) <= 0) { g.done = true; g.rev++; }
}
