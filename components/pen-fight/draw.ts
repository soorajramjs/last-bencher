// Canvas drawing for Pen Fight (notebook ink style). Pure functions; the camera is passed in.
export type View = { ctx: CanvasRenderingContext2D; X: (x: number) => number; Y: (y: number) => number; S: (v: number) => number; t: number };

export function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function drawFloor(v: View, w: number, h: number, cam: any, CW: number, CH: number) {
  const { ctx, X, Y, S } = v;
  ctx.fillStyle = '#e9dfc6'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(120,100,60,.18)'; ctx.lineWidth = S(0.15);
  const t = 30, x0 = Math.floor((cam.x - CW / 2 / cam.z) / t) * t, y0 = Math.floor((cam.y - CH / 2 / cam.z) / t) * t;
  for (let x = x0; x < cam.x + CW / 2 / cam.z + t; x += t) { ctx.beginPath(); ctx.moveTo(X(x), 0); ctx.lineTo(X(x), h); ctx.stroke(); }
  for (let y = y0; y < cam.y + CH / 2 / cam.z + t; y += t) { ctx.beginPath(); ctx.moveTo(0, Y(y)); ctx.lineTo(w, Y(y)); ctx.stroke(); }
}

export function drawDesk(v: View, W: number, H: number) {
  const { ctx, X, Y, S } = v;
  ctx.fillStyle = 'rgba(60,40,20,.18)'; ctx.fillRect(X(1), Y(1.6), S(W), S(H));
  ctx.fillStyle = '#fff6e2'; ctx.fillRect(X(0), Y(0), S(W), S(H));
  ctx.strokeStyle = 'rgba(29,58,154,.13)'; ctx.lineWidth = S(0.12);
  for (let y = 4; y < H; y += 7) { ctx.beginPath(); ctx.moveTo(X(0), Y(y)); for (let x = 0; x <= W; x += 5) ctx.lineTo(X(x), Y(y + Math.sin((x + y) * 0.21) * 0.8)); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,140,195,.45)'; ctx.lineWidth = S(1.6); ctx.strokeRect(X(0.8), Y(0.8), S(W - 1.6), S(H - 1.6));
  ctx.strokeStyle = '#1d3a9a'; ctx.lineWidth = S(0.3); ctx.strokeRect(X(0), Y(0), S(W), S(H));
  const carve = (txt: string, x: number, y: number, rot: number, size: number, a: number) => {
    ctx.save(); ctx.translate(X(x), Y(y)); ctx.rotate(rot); ctx.fillStyle = `rgba(29,58,154,${a})`;
    ctx.font = `${S(size)}px "Gochi Hand", cursive`; ctx.fillText(txt, 0, 0); ctx.restore();
  };
  carve('R + S', W * 0.12, H * 0.95, -0.1, 3, 0.3); carve('6B rocks', W * 0.7, H * 0.07, 0.06, 2.2, 0.25);
}

function blob(v: View, x: number, y: number, r: number, seed: number) {
  const { ctx, X, Y } = v; ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2, q = r * (0.86 + 0.14 * Math.sin(a * 3 + seed) + 0.06 * Math.sin(a * 7 + seed * 2));
    const px = x + Math.cos(a) * q, py = y + Math.sin(a) * q; i ? ctx.lineTo(X(px), Y(py)) : ctx.moveTo(X(px), Y(py));
  }
  ctx.closePath();
}

export function drawZones(v: View, world: any, W: number, H: number) {
  const { ctx, X, Y, S, t } = v;
  world.zones.forEach((z: any, i: number) => {
    if (z.type === 'slip') { ctx.fillStyle = 'rgba(31,69,181,.28)'; blob(v, z.x, z.y, z.r, i + 1); ctx.fill(); ctx.strokeStyle = 'rgba(31,69,181,.5)'; ctx.lineWidth = S(0.12); ctx.stroke(); }
    if (z.type === 'sticky') { ctx.fillStyle = 'rgba(120,80,40,.12)'; blob(v, z.x, z.y, z.r, 5); ctx.fill();
      ctx.fillStyle = 'rgba(29,58,154,.6)';
      for (let k = 0; k < 9; k++) { const a = k * 2.4, q = z.r * 0.75 * (((k * 37) % 10) / 10); ctx.beginPath(); ctx.arc(X(z.x + Math.cos(a) * q), Y(z.y + Math.sin(a) * q), S(0.25), 0, 7); ctx.fill(); } }
    if (z.type === 'hole') { ctx.fillStyle = '#5b6b7a'; rr(ctx, X(z.x - 0.8), Y(z.y - 0.8), S(z.w + 1.6), S(z.h + 1.6), S(0.6)); ctx.fill();
      ctx.fillStyle = '#1e2730'; ctx.fillRect(X(z.x), Y(z.y), S(z.w), S(z.h));
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `${S(1.5)}px "Gochi Hand", cursive`; ctx.fillText('geometry box', X(z.x + 0.6), Y(z.y + z.h / 2)); }
  });
  if (world.wind.x || world.wind.y) {
    const d = Math.sign(world.wind.x) || 1; ctx.strokeStyle = 'rgba(29,58,154,.22)'; ctx.lineWidth = S(0.15);
    for (let k = 0; k < 6; k++) {
      const y = H * (0.15 + k * 0.14), off = (((t * 8 * d) % 20) + 20) % 20, x = off + (k % 2) * 10;
      for (let xx = x; xx < W; xx += 20) { ctx.beginPath(); ctx.moveTo(X(xx), Y(y)); ctx.lineTo(X(xx + 5 * d), Y(y)); ctx.lineTo(X(xx + 4 * d), Y(y - 0.8)); ctx.stroke(); }
    }
  }
}

export function drawBody(v: View, b: any, active: boolean) {
  const { ctx, X, Y, S, t } = v;
  const d = b.def, look = d.look || {}, L = b.L, r = b.r, ink = '#1d3a9a';
  const ux = Math.cos(b.a), uy = Math.sin(b.a), cx = b.x - ux * b.c, cy = b.y - uy * b.c;
  ctx.save(); ctx.translate(X(cx), Y(cy)); ctx.rotate(b.a);
  const sc = b.fall ? Math.max(0.05, 1 - b.fall) : 1; ctx.scale(sc, sc); ctx.globalAlpha = b.fall ? Math.max(0, 1 - b.fall) : 1;
  const l = S(L), q = S(r);
  if (d.kind === 'eraser' || d.kind === 'sharpener' || d.kind === 'book') {
    const w = l + 2 * q, h = 2 * q;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; rr(ctx, -w / 2 + S(0.25), -h / 2 + S(0.35), w, h, S(0.5)); ctx.fill();
    ctx.fillStyle = d.kind === 'eraser' ? '#fff' : d.kind === 'sharpener' ? '#c9ccd2' : '#e8573f'; rr(ctx, -w / 2, -h / 2, w, h, S(0.5)); ctx.fill();
    if (d.kind === 'eraser') { ctx.fillStyle = '#9ec0ff'; ctx.fillRect(-w / 2, -h * 0.18, w, h * 0.36); }
    if (d.kind === 'book') { ctx.fillStyle = '#fff6e2'; ctx.fillRect(-w / 2 + S(0.8), -h / 2 + S(0.8), w - S(1.6), S(1)); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `${S(1.6)}px "Gochi Hand", cursive`; ctx.fillText('Science', -w / 2 + S(1.5), S(0.8)); }
    if (d.kind === 'sharpener') { ctx.fillStyle = '#7a8088'; ctx.beginPath(); ctx.arc(0, 0, q * 0.45, 0, 7); ctx.fill(); }
    ctx.strokeStyle = ink; ctx.lineWidth = S(0.13); rr(ctx, -w / 2, -h / 2, w, h, S(0.5)); ctx.stroke();
    ctx.restore(); return;
  }
  if (d.kind === 'ruler') {
    ctx.fillStyle = 'rgba(0,0,0,.15)'; rr(ctx, -l / 2 - q + S(0.2), -q * 1.6 + S(0.3), l + 2 * q, q * 3.2, S(0.2)); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,77,.92)'; rr(ctx, -l / 2 - q, -q * 1.6, l + 2 * q, q * 3.2, S(0.2)); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = S(0.1); ctx.stroke();
    for (let i = 0; i <= L; i++) { ctx.beginPath(); ctx.moveTo(-l / 2 + S(i), -q * 1.6); ctx.lineTo(-l / 2 + S(i), -q * 1.6 + (i % 5 ? q * 0.8 : q * 1.4)); ctx.stroke(); }
    ctx.restore(); return;
  }
  if (active) { const pulse = 0.45 + 0.2 * Math.sin(t * 5); ctx.fillStyle = `rgba(255,240,77,${pulse})`; rr(ctx, -l / 2 - S(1.2), -q - S(1.2), l + S(2.4), 2 * q + S(2.4), S(1.4)); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,0,0,.18)'; rr(ctx, -l / 2 + S(0.25), -q + S(0.35), l, 2 * q, q); ctx.fill();
  const tip = S(Math.min(1.6, L * 0.1)), cap = l * (look.capFrac || 0.3);
  ctx.fillStyle = look.body || '#fff'; rr(ctx, -l / 2 + tip * 0.6, -q, l - tip * 0.6, 2 * q, q * 0.6); ctx.fill();
  if (look.grip) { ctx.fillStyle = look.grip; ctx.fillRect(-l / 2 + tip * 0.6, -q, l * 0.3, 2 * q); }
  if (look.stripes) { ctx.fillStyle = look.stripes; ctx.fillRect(-l / 2 + tip, -q * 0.35, l - tip, q * 0.22); ctx.fillRect(-l / 2 + tip, q * 0.2, l - tip, q * 0.22); }
  ctx.fillStyle = look.cap || '#2f5fe0'; rr(ctx, l / 2 - cap, -q * 1.08, cap, q * 2.16, q * 0.6); ctx.fill();
  if (look.band) { ctx.fillStyle = look.band; ctx.fillRect(l / 2 - cap, -q * 1.08, S(0.35), q * 2.16); }
  ctx.fillStyle = look.tip || '#ccc'; ctx.beginPath(); ctx.moveTo(-l / 2, 0); ctx.lineTo(-l / 2 + tip, -q * 0.85); ctx.lineTo(-l / 2 + tip, q * 0.85); ctx.closePath(); ctx.fill();
  if (d.barrel === 'round') { const hy = Math.sin(b.roll) * q * 0.55; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = S(0.1); ctx.beginPath(); ctx.moveTo(-l / 2 + tip, hy); ctx.lineTo(l / 2 - S(0.3), hy); ctx.stroke(); }
  else { ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = S(0.06); [-0.5, 0.5].forEach((k) => { ctx.beginPath(); ctx.moveTo(-l / 2 + tip, q * k); ctx.lineTo(l / 2, q * k); ctx.stroke(); }); }
  if (d.clip === 'cap') { ctx.strokeStyle = ink; ctx.lineWidth = S(0.16); ctx.beginPath(); ctx.moveTo(l / 2 - cap * 0.85, -q * 1.25); ctx.lineTo(l / 2 - S(0.4), -q * 1.25); ctx.stroke(); }
  ctx.strokeStyle = ink; ctx.lineWidth = S(0.12); rr(ctx, -l / 2 + tip * 0.6, -q, l - tip * 0.6, 2 * q, q * 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-l / 2, 0); ctx.lineTo(-l / 2 + tip, -q * 0.85); ctx.lineTo(-l / 2 + tip, q * 0.85); ctx.closePath(); ctx.stroke();
  ctx.restore();
}

export function drawAim(v: View, a: any, color: string) {
  const { ctx, X, Y, S } = v;
  const { px, py, dx, dy, power, fx, fy } = a;
  ctx.strokeStyle = '#1d3a9a'; ctx.setLineDash([S(0.8), S(0.6)]); ctx.lineWidth = S(0.16);
  ctx.beginPath(); ctx.moveTo(X(px), Y(py)); ctx.lineTo(X(fx), Y(fy)); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,240,77,.75)'; ctx.beginPath(); ctx.arc(X(fx), Y(fy), S(1.6), 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = S(0.3);
  const ax = px + dx * (3 + power * 8), ay = py + dy * (3 + power * 8), hx = Math.atan2(dy, dx);
  ctx.beginPath(); ctx.moveTo(X(px), Y(py)); ctx.lineTo(X(ax), Y(ay)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(X(ax), Y(ay)); ctx.lineTo(X(ax - Math.cos(hx - 0.5) * 1.2), Y(ay - Math.sin(hx - 0.5) * 1.2));
  ctx.moveTo(X(ax), Y(ay)); ctx.lineTo(X(ax - Math.cos(hx + 0.5) * 1.2), Y(ay - Math.sin(hx + 0.5) * 1.2)); ctx.stroke();
}

export function drawGhost(v: View, ghost: any[], turn: string) {
  const { ctx, X, Y, S } = v;
  ghost.forEach((tr) => {
    ctx.strokeStyle = tr.id === turn ? 'rgba(210,58,47,.8)' : 'rgba(29,58,154,.55)'; ctx.setLineDash([S(0.3), S(0.7)]); ctx.lineWidth = S(0.22);
    ctx.beginPath(); tr.pts.forEach((p: number[], i: number) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.stroke(); ctx.setLineDash([]);
    const last = tr.pts[tr.pts.length - 1];
    if (tr.dead) { ctx.fillStyle = '#d23a2f'; ctx.font = `${S(2.2)}px "Gochi Hand", cursive`; ctx.fillText('off!', X(last[0]) + S(0.5), Y(last[1])); }
  });
}

// Graffiti carved and scribbled on the desk: the Blacklist, the ladder, classic desk scrawl.
export function drawGraffiti(v: View, W: number, H: number, marker = '"Permanent Marker", "Gochi Hand", cursive') {
  const { ctx, X, Y, S } = v;
  const ink = '#1d3a9a', red = '#d23a2f';
  const fx = W / 50, fy = H / 90; // layout designed on a 50 × 90 desk
  const carve = (txt: string, x: number, y: number, size: number, rot: number, color: string, font: string | null, alpha: number) => {
    ctx.save(); ctx.translate(X(x * fx), Y(y * fy)); ctx.rotate(rot); ctx.font = `${S(size)}px ${font || marker}`;
    ctx.globalAlpha = alpha; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillText(txt, S(0.12), S(0.14));
    ctx.fillStyle = color; ctx.fillText(txt, 0, 0); ctx.restore();
  };
  const strike = (x1: number, y: number, len: number) => {
    ctx.save(); ctx.translate(X(x1 * fx), Y(y * fy)); ctx.rotate(-0.05); ctx.strokeStyle = 'rgba(210,58,47,.75)'; ctx.lineWidth = S(0.35);
    ctx.beginPath(); ctx.moveTo(0, -S(0.6)); ctx.lineTo(S(len), -S(0.9)); ctx.stroke(); ctx.restore();
  };
  carve('THE BLACKLIST', 3.5, 19, 3.6, -0.07, red, null, 0.7);
  const names: [string, boolean][] = [['#30 Chintu', true], ['#29 Pinky', true], ['#28 The Twins', false], ['#18 The Topper', false], ['#6 Class Monitor', false]];
  names.forEach(([n, done], i) => { const y = 23.5 + i * 3.3; carve(n, 5, y, 2.2, -0.05, ink, '"Gochi Hand", cursive', 0.6); if (done) strike(4.6, y, n.length * 1.05); });
  carve('#1 THE PRINCIPAL', 4.5, 41, 2.6, -0.05, red, null, 0.7);
  ctx.save(); ctx.globalAlpha = 0.55; ctx.strokeStyle = ink; ctx.lineWidth = S(0.35);
  ctx.beginPath(); ctx.moveTo(X(40.5 * fx), Y(78 * fy)); ctx.lineTo(X(41.5 * fx), Y(20 * fy)); ctx.moveTo(X(46.5 * fx), Y(78 * fy)); ctx.lineTo(X(47.5 * fx), Y(20 * fy)); ctx.stroke();
  for (let i = 0; i < 5; i++) { const y = (74 - i * 11.5) * fy; ctx.beginPath(); ctx.moveTo(X((40.6 + i * 0.2) * fx), Y(y)); ctx.lineTo(X((46.6 + i * 0.2) * fx), Y(y)); ctx.stroke(); }
  ctx.restore();
  ['6', '7', '8', '9', '10'].forEach((c, i) => carve(c, 37.4, 74.8 - i * 11.5, 2.2, 0, ink, '"Gochi Hand", cursive', 0.6));
  carve('★', 42.6, 17.5, 3.4, 0, red, null, 0.8);
  carve('climb ↑', 30, 66, 2.6, -0.5, red, '"Caveat", cursive', 0.7);
  carve('CHINTU WAS HERE', 6, 72, 2.4, 0.05, ink, null, 0.45);
  carve('6B > 6A', 22, 52, 3, -0.18, ink, null, 0.4);
  carve('|||| ||', 8, 58, 2.6, 0, ink, '"Caveat", cursive', 0.5);
  carve('flick hard, aim true', 7, 79.5, 2, -0.02, red, '"Caveat", cursive', 0.55);
  ctx.save(); ctx.globalAlpha = 0.4; ctx.strokeStyle = ink; ctx.lineWidth = S(0.25); ctx.beginPath();
  const hx = 29 * fx, hy = 30 * fy;
  ctx.moveTo(X(hx), Y(hy + 2)); ctx.bezierCurveTo(X(hx - 4), Y(hy - 1), X(hx - 1.5), Y(hy - 4), X(hx), Y(hy - 1.5));
  ctx.bezierCurveTo(X(hx + 1.5), Y(hy - 4), X(hx + 4), Y(hy - 1), X(hx), Y(hy + 2)); ctx.stroke(); ctx.restore();
}

// Pencil shavings / paper bits that fly on a hard hit.
export type Bit = { x: number; y: number; vx: number; vy: number; life: number; rot: number; c: string };
export function spawnBits(bits: Bit[], x: number, y: number, n: number) {
  const cols = ['#f1cf9f', '#d8283a', '#ffffff', '#c9925a'];
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = 8 + Math.random() * 22; bits.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.6 + Math.random() * 0.4, rot: Math.random() * 6, c: cols[i % cols.length] }); }
}
export function drawBits(v: View, bits: Bit[], dt: number) {
  const { ctx, X, Y, S } = v;
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i]; b.life -= dt; if (b.life <= 0) { bits.splice(i, 1); continue; }
    b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.9; b.vy *= 0.9; b.rot += dt * 8;
    ctx.save(); ctx.translate(X(b.x), Y(b.y)); ctx.rotate(b.rot); ctx.globalAlpha = Math.min(1, b.life * 2);
    ctx.fillStyle = b.c; ctx.strokeStyle = '#1d3a9a'; ctx.lineWidth = S(0.06);
    ctx.beginPath(); ctx.moveTo(-S(0.5), 0); ctx.quadraticCurveTo(0, -S(0.5), S(0.5), 0); ctx.quadraticCurveTo(0, S(0.2), -S(0.5), 0); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}
