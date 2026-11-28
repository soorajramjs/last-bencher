// Paper Toss: draws the classroom from the last bench onto a 2D canvas.
import { Game, Target, view, RW, CEIL, ROWS, DESKS, Y0, TABLE } from './game';

export type Fonts = { hand: string; head: string; scrawl: string };
export type Aim = { dx: number; dy: number; p: number } | null;
type Pt = { x: number; y: number };

const INK = '#120c08', CREAM = '#fff3d0', HY = '#fff04d', HP = '#ff8cc3', HEAT = '#ff6a2b', SKIN = '#a8714a', HAIR = '#17100b', PAPER = '#fbf6e8';
let ctx: CanvasRenderingContext2D, V: ReturnType<typeof view>, F: Fonts;
const P = (x: number, y: number, z: number) => V.P(x, y, z);

function shape(pts: Pt[], fill?: string, lw = 2, stroke = INK) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function dot(x: number, y: number, r: number, fill?: string, lw = 2, stroke = INK) {
  ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function line(a: Pt, b: Pt, color: string, w: number) {
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function text(s: string, x: number, y: number, size: number, color: string, font = F.head, align: CanvasTextAlign = 'center', outline = true) {
  ctx.font = `${Math.round(size)}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
const face = (x1: number, x2: number, y1: number, y2: number, z: number) => [P(x1, y1, z), P(x2, y1, z), P(x2, y2, z), P(x1, y2, z)];
const flat = (x1: number, x2: number, y: number, z1: number, z2: number) => [P(x1, y, z1), P(x2, y, z1), P(x2, y, z2), P(x1, y, z2)];

function room() {
  const { W, H } = V;
  ctx.fillStyle = '#221810'; ctx.fillRect(0, 0, W, H);
  for (const s of [-RW, RW]) {
    shape([P(s, CEIL, 1), P(s, CEIL, -0.4), P(s, 0, -0.4), P(s, 0, 1)], '#3d5246');
    shape([P(s, 1.95, 0.78), P(s, 1.95, 0.42), P(s, 1.0, 0.42), P(s, 1.0, 0.78)], '#22303a'); // window
    line(P(s, 1.95, 0.6), P(s, 1.0, 0.6), INK, 2); line(P(s, 1.48, 0.78), P(s, 1.48, 0.42), INK, 2);
  }
  shape(face(-RW, RW, CEIL, 0, 1), '#536b5d');
  shape(face(-RW, RW, 0.45, 0, 1), '#425649', 0);
  line(P(-RW, 0.45, 1), P(RW, 0.45, 1), INK, 1.5);
  shape([P(-RW, 0, 1), P(RW, 0, 1), P(RW, 0, -0.4), P(-RW, 0, -0.4)], '#3b2b1e');
  ctx.globalAlpha = 0.28;
  for (let x = -RW; x <= RW + 0.01; x += 0.35) line(P(x, 0, 1), P(x, 0, -0.4), INK, 1);
  for (let z = 0.9; z > -0.4; z -= 0.2) line(P(-RW, 0, z), P(RW, 0, z), INK, 1);
  ctx.globalAlpha = 1;
  // board
  shape(face(-1.12, 0.92, 1.68, 0.72, 1), '#6b4424');
  shape(face(-1.06, 0.86, 1.62, 0.78, 1), '#1f3329');
  const u = P(0, 0, 1).s, c = 'rgba(233,239,230,.85)';
  const a = P(-0.98, 1.5, 1);
  text('Ch. 4 · Photosynthesis', a.x, a.y, Math.max(9, 0.13 * u), c, F.hand, 'left', false);
  line(P(-0.98, 1.42, 1), P(-0.2, 1.42, 1), c, 1);
  const b = P(-0.98, 1.27, 1);
  text('CO2 + water + sunlight', b.x, b.y, Math.max(8, 0.1 * u), c, F.hand, 'left', false);
  const d = P(-0.98, 1.1, 1);
  text('= glucose + O2', d.x, d.y, Math.max(8, 0.1 * u), c, F.hand, 'left', false);
  ctx.globalAlpha = 0.7;
  for (let i = 0; i < 5; i++) line(P(0.12 + i * 0.07, 1.3 + (i % 2) * 0.03, 1), P(0.16 + i * 0.07, 1.3 - (i % 2) * 0.02, 1), c, 1.2);
  ctx.globalAlpha = 1;
  shape(face(-1.12, 0.92, 0.74, 0.7, 0.98), '#7d5330', 1.5); // chalk tray
  const ck = P(1.16, 2.0, 1);
  dot(ck.x, ck.y, 0.12 * u, '#efe6cc');
  line(ck, { x: ck.x, y: ck.y - 0.08 * u }, INK, 1.5); line(ck, { x: ck.x + 0.06 * u, y: ck.y + 0.02 * u }, INK, 1.5);
  shape(face(-0.45, 0.45, 2.32, 2.26, 1), '#e8e2cc', 1.5); // tube light
}

function fan(g: Game) {
  const cx = V.W / 2, cy = V.H * 0.065, L = V.W * 0.2;
  line({ x: cx, y: 0 }, { x: cx, y: cy }, INK, 3);
  for (let i = 0; i < 3; i++) {
    const a = g.fan + i * 2.094, tip = { x: cx + Math.cos(a) * L, y: cy + Math.sin(a) * L * 0.2 };
    line({ x: cx, y: cy }, tip, INK, 11); line({ x: cx, y: cy }, tip, '#b3ac99', 7);
  }
  dot(cx, cy, 9, '#8c8574');
}

function teacher(g: Game) {
  if (g.mode === 'out') return chalkNote();
  const x = 0.55, z = 0.95, sh = g.mode === 'warn' ? Math.sin(g.time * 70) * 3 : 0;
  const T = (dx: number, y: number) => { const p = P(x + dx, y, z); return { x: p.x + sh, y: p.y }; };
  const u = P(x, 0, z).s;
  shape([T(-0.17, 0), T(0.17, 0), T(0.13, 1.12), T(-0.13, 1.12)], '#b8355f');
  line(T(-0.12, 1.08), T(0.16, 0.3), '#ffd23a', Math.max(2, 0.05 * u));
  line(T(-0.15, 0.06), T(0.15, 0.06), '#ffd23a', Math.max(1.5, 0.03 * u));
  if (g.mode !== 'face') {
    line(T(0.1, 1.02), T(0.3, 1.4), INK, 0.07 * u + 2); line(T(0.1, 1.02), T(0.3, 1.4), SKIN, 0.07 * u);
    dot(T(0.3, 1.42).x, T(0.3, 1.42).y, 0.03 * u, '#fff', 1);
    const h = T(0, 1.3); dot(h.x, h.y, 0.12 * u, HAIR);
    const bun = T(0, 1.22); dot(bun.x, bun.y, 0.065 * u, HAIR);
    dot(bun.x + 0.05 * u, bun.y - 0.03 * u, 0.02 * u, '#f3ecd6', 1); // jasmine
  } else {
    for (const s of [-1, 1]) {
      const pts = [T(0.12 * s, 1.02), T(0.24 * s, 0.78), T(0.12 * s, 0.64)];
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y); ctx.lineTo(pts[2].x, pts[2].y);
      ctx.strokeStyle = INK; ctx.lineWidth = 0.07 * u + 2; ctx.stroke(); ctx.strokeStyle = SKIN; ctx.lineWidth = 0.07 * u; ctx.stroke();
    }
    const h = T(0, 1.3); dot(h.x, h.y, 0.12 * u, SKIN);
    ctx.beginPath(); ctx.arc(h.x, h.y, 0.12 * u, Math.PI * 1.05, Math.PI * 1.95); ctx.fillStyle = HAIR; ctx.fill();
    for (const s of [-1, 1]) {
      dot(h.x + s * 0.045 * u, h.y + 0.01 * u, 0.035 * u, undefined, 1.5);
      line({ x: h.x + s * 0.02 * u, y: h.y - 0.04 * u }, { x: h.x + s * 0.08 * u, y: h.y - 0.06 * u }, INK, 1.5);
    }
    line({ x: h.x - 0.03 * u, y: h.y + 0.07 * u }, { x: h.x + 0.03 * u, y: h.y + 0.07 * u }, INK, 1.5);
    dot(h.x, h.y - 0.07 * u, 0.012 * u + 0.5, '#d23a2f', 0);
  }
  if (g.mode === 'warn') { const e = T(0, 1.62); text('!', e.x, e.y, Math.max(22, 0.4 * u), HY); }
  if (g.mode === 'face' && g.caughtT > 0) { const s = T(-0.55, 1.78); text('Who threw that?!', s.x, s.y, Math.max(16, 0.24 * u), CREAM, F.scrawl); }
}

function desk(x1: number, x2: number, z: number) {
  shape(flat(x1, x2, 0.36, z + 0.12, z), '#9b6838');
  shape(face(x1, x2, 0.36, 0.22, z), '#764b28');
  for (const x of [x1 + 0.05, x2 - 0.05]) line(P(x, 0.22, z), P(x, 0, z), INK, 2.5);
  line(P(x1 + 0.3, 0.36, z + 0.05), P(x1 + 0.55, 0.36, z + 0.08), 'rgba(255,230,190,.35)', 1); // compass scratch
}
function seat(x1: number, x2: number, z: number) {
  shape(flat(x1, x2, 0.24, z - 0.04, z - 0.12), '#8a5a30', 1.5);
  shape(face(x1, x2, 0.24, 0.17, z - 0.12), '#6a4222');
  for (const x of [x1 + 0.06, x2 - 0.06]) line(P(x, 0.17, z - 0.12), P(x, 0, z - 0.12), INK, 2.5);
}
function kid(x: number, z: number, girl: boolean) {
  const u = P(x, 0, z).s;
  shape([P(x - 0.15, 0.24, z), P(x + 0.15, 0.24, z), P(x + 0.12, 0.5, z), P(x - 0.12, 0.5, z)], '#ddd6c4');
  const h = P(x, 0.62, z);
  if (girl) for (const s of [-1, 1]) {
    line({ x: h.x + s * 0.07 * u, y: h.y }, { x: h.x + s * 0.09 * u, y: h.y + 0.2 * u }, HAIR, 0.045 * u + 1);
    dot(h.x + s * 0.09 * u, h.y + 0.2 * u, 0.03 * u, HP, 1);
  }
  dot(h.x, h.y, 0.1 * u, HAIR);
}
function sleeper(t: Target) {
  const { x, z } = t, u = P(x, 0, z).s;
  shape([P(x - 0.15, 0.24, z - 0.09), P(x + 0.15, 0.24, z - 0.09), P(x + 0.13, 0.4, z), P(x - 0.13, 0.4, z)], '#ddd6c4');
  const arms = P(x, 0.4, z + 0.03);
  ctx.beginPath(); ctx.ellipse(arms.x, arms.y, 0.17 * u, 0.05 * u, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ddd6c4'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  const h = P(x, 0.46, z + 0.01); dot(h.x, h.y, 0.1 * u, HAIR);
  text('zzz', h.x + 0.16 * u, h.y - 0.2 * u, Math.max(14, 0.2 * u), HY, F.scrawl);
}
function notebook(t: Target) {
  const { x, z } = t;
  shape(flat(x - 0.13, x + 0.13, 0.365, z - 0.05, z + 0.05), PAPER, 1.5);
  for (let i = 1; i < 4; i++) line(P(x - 0.11, 0.366, z - 0.05 + i * 0.025), P(x + 0.11, 0.366, z - 0.05 + i * 0.025), '#7d9be0', 1);
  line(P(x - 0.08, 0.366, z - 0.05), P(x - 0.08, 0.366, z + 0.05), '#e38a86', 1);
}
function bag(t: Target) {
  const { x, z } = t, u = P(x, 0, z).s;
  shape(flat(x - 0.13, x + 0.13, 0.26, z, z + 0.08), '#5e1828', 1.5);
  shape(face(x - 0.13, x + 0.13, 0.26, 0, z), '#7a2234');
  shape(face(x - 0.13, x + 0.13, 0.26, 0.15, z - 0.001), '#8e2c40', 1.5);
  const c = P(x, 0.08, z); text('M', c.x, c.y, Math.max(9, 0.12 * u), '#ffd23a', F.head, 'center', false);
}
function bin(t: Target) {
  const { x, z } = t, u = P(x, 0, z).s;
  shape([P(x - 0.1, 0, z), P(x + 0.1, 0, z), P(x + 0.13, 0.34, z), P(x - 0.13, 0.34, z)], '#56675e');
  for (const dx of [-0.05, 0, 0.05]) line(P(x + dx, 0.04, z), P(x + dx * 1.25, 0.3, z), 'rgba(0,0,0,.35)', 1.5);
  const r = P(x, 0.34, z);
  ctx.beginPath(); ctx.ellipse(r.x, r.y, 0.13 * u, 0.035 * u, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1f2622'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
}
function chalkNote() {
  const p = P(0.55, 1.05, 0.99), u = p.s;
  text('back in 5 min', p.x, p.y, Math.max(11, 0.16 * u), 'rgba(233,239,230,.85)', F.scrawl, 'center', false);
}
function table() {
  const { x1, x2, z1, z2, top } = TABLE;
  for (const x of [x1 + 0.05, x2 - 0.05]) line(P(x, top, z1), P(x, 0, z1), INK, 3);
  shape(flat(x1, x2, top, z2, z1), '#8a5a30');
  shape(face(x1, x2, top, top - 0.08, z1), '#6a4222');
}
function chalkbox(t: Target) {
  const { x, z } = t, y = TABLE.top;
  shape(flat(x - 0.08, x + 0.08, y + 0.08, z + 0.04, z - 0.04), '#f2ece0', 1.5);
  shape(face(x - 0.08, x + 0.08, y + 0.08, y, z - 0.04), '#3d6fb5', 1.5);
  for (const dx of [-0.04, 0, 0.04]) { const a = P(x + dx, y + 0.085, z); dot(a.x, a.y, 0.012 * a.s + 0.5, '#fff', 0); }
}
function peon(t: Target, time: number) {
  const { x, z } = t, u = P(x, 0, z).s, sw = Math.sin(time * 9) * 0.06;
  for (const s of [-1, 1]) line(P(x - 0.05 * s, 0.55, z), P(x - 0.05 * s + sw * s, 0, z), INK, 0.07 * u + 2);
  for (const s of [-1, 1]) line(P(x - 0.05 * s, 0.55, z), P(x - 0.05 * s + sw * s, 0.02, z), '#8b7b55', 0.07 * u);
  shape([P(x - 0.13, 0.55, z), P(x + 0.13, 0.55, z), P(x + 0.15, 1.15, z), P(x - 0.15, 1.15, z)], '#b9a46e');
  shape(face(x + 0.08, x + 0.26, 1.0, 0.72, z - 0.01), t.dead ? '#fbf6e8' : '#d9c48a', 1.5); // files under the arm
  const h = P(x, 1.3, z); dot(h.x, h.y, 0.11 * u, SKIN);
  shape(face(x - 0.12, x + 0.12, 1.42, 1.36, z), '#6d6045', 1.5); // cap
  if (t.dead) text('aiyo!', h.x, h.y - 0.3 * u, Math.max(14, 0.22 * u), CREAM, F.scrawl);
}
function palm(t: Target, time: number) {
  const u = P(t.x, 0, t.z).s, sh = P(t.x - 0.1, 0.5, t.z), hand = P(t.x, 0.8 + Math.sin(time * 10) * 0.02, t.z);
  line(sh, hand, INK, 0.05 * u + 2); line(sh, hand, '#ddd6c4', 0.05 * u);
  dot(hand.x, hand.y, 0.045 * u, SKIN, 1.5);
  ctx.save(); ctx.translate(hand.x + 0.05 * u, hand.y - 0.04 * u); ctx.rotate(0.3);
  ctx.fillStyle = PAPER; ctx.fillRect(-0.03 * u, -0.02 * u, 0.06 * u, 0.04 * u); ctx.restore();
}
function ring(t: Target, time: number) {
  if (t.dead) return;
  const c = P(t.x, (t.hi + t.lo) / 2, t.z), u = c.s, grow = t.kind === 'palm' ? 1 + Math.sin(time * 12) * 0.12 : 1;
  const rx = (t.r * u + 3) * grow, ry = (((t.hi - t.lo) / 2) * u + 4) * grow;
  const col = t.pts < 0 ? HEAT : t.kind === 'friend' || t.kind === 'palm' ? HP : HY;
  ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.ellipse(c.x, c.y, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
  const right = c.x < V.W * 0.72, lbl = t.kind === 'palm' ? `chit! +${t.pts}` : t.label;
  text(lbl, c.x + (right ? rx + 4 : -rx - 4), c.y - ry * 0.7, Math.max(15, 0.22 * u), col, F.head, right ? 'left' : 'right');
}
// streaks of air drifting across the room, so the fan can be read at a glance
function wind(g: Game) {
  if (!g.wind) return;
  ctx.globalAlpha = 0.3 + g.wind * 0.06;
  for (let i = 0; i < 3 + g.wind * 2; i++) {
    const y = 0.7 + ((i * 0.37) % 1) * 0.9, z = 0.1 + ((i * 0.61) % 1) * 0.8, len = 0.18 + g.wind * 0.05;
    const f = (g.time * (0.35 + g.wind * 0.25) + i * 0.53) % 1;
    const x0 = g.windDir > 0 ? -RW - len + f * (2 * RW + len) : RW + len - f * (2 * RW + len);
    line(P(x0, y, z), P(x0 + g.windDir * len, y + 0.02 * Math.sin(g.time * 4 + i), z), CREAM, 1.5);
  }
  ctx.globalAlpha = 1;
}
function banner(g: Game) {
  const b = g.banner; if (!b) return;
  const k = Math.min(1, b.t / 0.15, (2.4 - b.t) / 0.3);
  ctx.save(); ctx.globalAlpha = Math.max(0, k);
  ctx.font = `15px ${F.hand}`;
  const w = Math.min(V.W - 24, ctx.measureText(b.text).width + 24), h = 30;
  ctx.translate(V.W / 2, V.H * 0.135); ctx.rotate(-0.025);
  ctx.fillStyle = '#fff69a'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(247,236,186,.85)'; ctx.fillRect(-26, -h / 2 - 7, 52, 13);
  ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1d3a9a';
  ctx.fillText(b.text, 0, 1, w - 12);
  ctx.restore();
}

export function drawAmmo(c: CanvasRenderingContext2D, kind: string, x: number, y: number, r: number, ang: number) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round';
  c.beginPath();
  if (kind === 'plane') {
    c.moveTo(0, -r * 1.4); c.lineTo(r * 0.9, r); c.lineTo(0, r * 0.5); c.lineTo(-r * 0.9, r); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, -r * 1.4); c.lineTo(0, r * 0.5); c.stroke();
  } else if (kind === 'chalk') {
    c.rect(-r * 1.1, -r * 0.32, r * 2.2, r * 0.64); c.fillStyle = '#f4f1e6'; c.fill(); c.stroke();
  } else {
    // crumpled ball: lumpy outline + fold lines, so the spin reads
    for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI * 2, rr = r * (i % 2 ? 0.9 : 1.04); if (i) c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else c.moveTo(rr, 0); }
    c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-r * 0.6, -r * 0.2); c.lineTo(0, r * 0.1); c.lineTo(-r * 0.15, -r * 0.55); c.lineTo(r * 0.55, -r * 0.25);
    c.moveTo(-r * 0.45, r * 0.5); c.lineTo(r * 0.1, r * 0.25); c.lineTo(r * 0.5, r * 0.45);
    c.strokeStyle = '#8a7a62'; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); c.arc(r * 0.3, -r * 0.05, r * 0.12, 0, Math.PI * 2); c.fillStyle = '#d8ccb4'; c.fill();
  }
  c.restore();
}

function slip(g: Game) {
  const k = Math.min(1, (1.6 - g.caughtT) / 0.15), w = V.W * 0.62, h = 64;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(V.W / 2, V.H * 0.55); ctx.rotate(-0.06);
  ctx.fillStyle = '#ffe0ef'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = '#d23a2f'; ctx.lineWidth = 2.5; ctx.strokeRect(-w / 2, -h / 2, w, h);
  text('DETENTION SLIP', 0, -10, 24, '#d23a2f', F.head, 'center', false);
  text(`Ma'am saw that. Slip ${g.slips} of 3`, 0, 15, 14, '#1d3a9a', F.hand, 'center', false);
  ctx.restore();
}

export function draw(c: CanvasRenderingContext2D, g: Game, fonts: Fonts, aim: Aim) {
  ctx = c; F = fonts; V = view(g.W, g.H);
  room(); teacher(g); fan(g);
  const items: { z: number; f: () => void }[] = [{ z: (TABLE.z1 + TABLE.z2) / 2, f: table }];
  ROWS.forEach((z) => DESKS.forEach(([a, b]) => {
    items.push({ z: z + 0.06, f: () => desk(a, b, z) }, { z: z - 0.12, f: () => seat(a, b, z) });
  }));
  g.kids.forEach((k) => items.push({ z: k.z, f: () => kid(k.x, k.z, k.girl) }));
  for (const t of g.targets) {
    const f = {
      sleeper: () => sleeper(t), topper: () => notebook(t), friend: () => kid(t.x, t.z, false), bag: () => bag(t), bin: () => bin(t),
      chalkbox: () => chalkbox(t), peon: () => peon(t, g.time), palm: () => palm(t, g.time),
    }[t.kind];
    items.push({ z: t.kind === 'topper' || t.kind === 'chalkbox' || t.kind === 'palm' ? t.z - 0.001 : t.z, f });
  }
  const b = g.ball;
  if (b) {
    items.push({ z: b.z + 0.0005, f: () => { const s = P(b.x, 0, b.z); ctx.beginPath(); ctx.ellipse(s.x, s.y, 0.07 * s.s, 0.025 * s.s, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fill(); } });
    items.push({ z: b.z - 0.0005, f: () => {
      const p = P(b.x, b.y, b.z), q = P(b.x + b.vx * 0.02, b.y + b.vy * 0.02, b.z + b.vz * 0.02);
      const ang = g.ammo === 'plane' ? Math.atan2(q.x - p.x, p.y - q.y) : b.rot * (g.ammo === 'chalk' ? 1.6 : 1);
      drawAmmo(ctx, g.ammo, p.x, p.y, 0.07 * p.s, ang);
    } });
  }
  items.sort((a, b2) => b2.z - a.z).forEach((i) => i.f());
  wind(g);
  g.targets.forEach((t) => ring(t, g.time));
  if (b) { ctx.fillStyle = 'rgba(255,243,208,.55)'; b.trail.forEach((t) => { const p = P(t.x, t.y, t.z); ctx.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4); }); }
  // ball in hand + aim line
  const hand = P(0, Y0, 0);
  if (g.ready) {
    if (aim) {
      const len = Math.hypot(aim.dx, aim.dy) || 1, L = 30 + aim.p * V.H * 0.38;
      ctx.setLineDash([1, 10]);
      line(hand, { x: hand.x + (aim.dx / len) * L, y: hand.y - (aim.dy / len) * L }, CREAM, 3);
      ctx.setLineDash([]);
    }
    drawAmmo(ctx, g.ammo, hand.x, hand.y + Math.sin(g.time * 3) * 2, 0.08 * V.U, g.ammo === 'chalk' ? -0.4 : 0);
    if (!aim) text('Swipe up to throw · caught = detention', V.W / 2, V.H - 14, 15, CREAM, F.hand, 'center', false);
  }
  for (const p of g.pops) {
    if (p.t < 0) continue;
    const s = P(p.x, p.y, p.z);
    ctx.globalAlpha = Math.max(0, 1 - (p.t / 1.6) ** 2);
    text(p.text, Math.min(V.W - 70, Math.max(70, s.x)), s.y - 22 + p.row * 22 - p.t * 30, p.row ? 18 : 22, p.color);
    ctx.globalAlpha = 1;
  }
  banner(g);
  if (g.caughtT > 0) slip(g);
}
