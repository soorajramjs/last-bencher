/* Last Bencher: pen physics (top-down, units: cm, g, s).
 *
 * Model, in plain words:
 * - A pen is a rigid capsule (a rod with round ends): mass, length, radius, balance point (com).
 * - A flick is a short collision between your finger (a small mass moving at a set speed) and the pen.
 *   Light pens leave the finger fast; heavy pens leave slowly. Hitting off-centre makes them spin.
 * - Friction is measured at 4 points along the pen, each carrying part of the weight
 *   (more weight on the heavy end). Sliding along the pen uses the pen's grip.
 * - Round barrels can ROLL sideways: they skid first, then roll with very little resistance.
 *   Hex pencils resist rolling. A clip drags at its end, so a rolling pen swings round it.
 * - Pens bounce off each other with real momentum: a heavy pen sends a light one flying.
 * - A pen falls only when its balance point (COM) goes past the desk edge. It can teeter.
 * - Fixed time step, so the same flick always gives the same result (the CPU relies on this).
 */
(function (global) {
  'use strict';
  const G = 981;            // cm/s^2
  const DT = 1 / 240;       // fixed step
  const ROLL_MU = 0.03;     // rolling resistance for round barrels
  const SLIP_EPS = 1.5;     // cm/s: below this a round pen is "rolling", not skidding
  const SLEEP_V = 0.25, SLEEP_W = 0.03;
  const S = [-0.375, -0.125, 0.125, 0.375]; // friction sample points (fraction of length)
  const PERP_MULT = { hex: 0.85, tri: 1.0, flat: 1.0 };

  function makeBody(def, x, y, a) {
    const m = def.mass, L = def.length, r = def.radius;
    return {
      def, id: def.id || def.name, x, y, a: a || 0, vx: 0, vy: 0, w: 0,
      m, L, r, I: m * L * L / 12 + m * r * r / 4,
      c: (def.com || 0) * L,            // COM offset from geometric centre, toward the cap
      fixed: !!def.fixed, alive: true, fall: 0,
      wr: 0, roll: 0,                   // spin about own axis (rolling) and its visual angle
      lastNoise: 0
    };
  }

  // tip (x1,y1) and cap (x2,y2) end points of the core segment
  function ends(b) {
    const ux = Math.cos(b.a), uy = Math.sin(b.a);
    const cx = b.x - ux * b.c, cy = b.y - uy * b.c, h = b.L / 2;
    return [cx - ux * h, cy - uy * h, cx + ux * h, cy + uy * h];
  }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  // closest points between segments p1-q1 and p2-q2 (Ericson)
  function closestSegSeg(p1x, p1y, q1x, q1y, p2x, p2y, q2x, q2y) {
    const d1x = q1x - p1x, d1y = q1y - p1y, d2x = q2x - p2x, d2y = q2y - p2y;
    const rx = p1x - p2x, ry = p1y - p2y;
    const a = d1x * d1x + d1y * d1y, e = d2x * d2x + d2y * d2y, f = d2x * rx + d2y * ry;
    let s, t;
    if (a <= 1e-9 && e <= 1e-9) { s = t = 0; }
    else if (a <= 1e-9) { s = 0; t = clamp(f / e, 0, 1); }
    else {
      const c = d1x * rx + d1y * ry;
      if (e <= 1e-9) { t = 0; s = clamp(-c / a, 0, 1); }
      else {
        const b = d1x * d2x + d1y * d2y, den = a * e - b * b;
        s = den !== 0 ? clamp((b * f - c * e) / den, 0, 1) : 0;
        t = (b * s + f) / e;
        if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); }
        else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); }
      }
    }
    return { ax: p1x + d1x * s, ay: p1y + d1y * s, bx: p2x + d2x * t, by: p2y + d2y * t, s, t };
  }

  function closestOnSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1) : 0;
    return { x: x1 + dx * t, y: y1 + dy * t, t };
  }

  // Desk twists. A zone is {type:'slip'|'sticky'|'hole', shape:'circle'|'rect', x,y,r | x,y,w,h}
  const ZONE_MU = { slip: 0.35, sticky: 2.2 };
  function zoneAt(world, x, y, type) {
    const zs = world.zones; if (!zs || !zs.length) return null;
    for (const z of zs) {
      if (type && z.type !== type) continue;
      const inside = z.shape === 'circle' ? (x - z.x) * (x - z.x) + (y - z.y) * (y - z.y) < z.r * z.r
                                           : x > z.x && x < z.x + z.w && y > z.y && y < z.y + z.h;
      if (inside) return z;
    }
    return null;
  }

  function applyImpulse(b, jx, jy, rx, ry) {
    if (b.fixed) return;
    b.vx += jx / b.m; b.vy += jy / b.m;
    b.w += (rx * jy - ry * jx) / b.I;
  }

  // ---------- friction ----------
  function friction(b, world, dt) {
    if (b.fixed || !b.alive) return;
    const def = b.def, mu = def.mu * world.muScale;
    const ux = Math.cos(b.a), uy = Math.sin(b.a), nx = -uy, ny = ux;
    const L = b.L, round = def.barrel === 'round';
    const muSide = round ? mu : mu * (PERP_MULT[def.barrel] || 1);
    const beta = 4 * b.c / (0.3125 * L * L);
    let wsum = 0; const wts = [];
    for (let i = 0; i < 4; i++) { const wv = Math.max(0.05, 1 + beta * S[i] * L); wts.push(wv); wsum += wv; }
    const Iax = 0.6 * b.m * b.r * b.r;       // pen barrel about its own axis (part hollow)
    let Fx = 0, Fy = 0, T = 0, dwr = 0, anySlip = false;
    for (let i = 0; i < 4; i++) {
      const off = S[i] * L - b.c, rx = ux * off, ry = uy * off;
      const vpx = b.vx - b.w * ry, vpy = b.vy + b.w * rx;
      const va = vpx * ux + vpy * uy, vp = vpx * nx + vpy * ny;
      const N = b.m * G * wts[i] / wsum;
      const z = zoneAt(world, b.x + rx, b.y + ry);
      const zm = z && ZONE_MU[z.type] ? ZONE_MU[z.type] : 1;
      // along the pen: plain sliding friction
      let fa = 0;
      if (Math.abs(va) > 1e-4) {
        const sp = Math.hypot(va, vp) || 1;
        fa = -N * mu * zm * va / sp;
      }
      // sideways: roll or skid
      let fp = 0;
      const clipHere = (def.clip === 'cap' && i === 3) || (def.clip === 'tip' && i === 0);
      if (round && !clipHere) {
        const slip = vp - b.wr * b.r;
        if (Math.abs(slip) > SLIP_EPS) {
          fp = -N * mu * zm * Math.sign(slip);
          dwr += -fp * b.r / Iax;               // skidding spins the barrel up toward rolling
          anySlip = true;
        } else if (Math.abs(vp) > 1e-4) {
          fp = -N * ROLL_MU * zm * Math.sign(vp);
        }
      } else if (Math.abs(vp) > 1e-4) {
        const sp = Math.hypot(va, vp) || 1;
        fp = -N * (clipHere ? mu * 1.2 : muSide) * zm * vp / sp;
      }
      const fx = fa * ux + fp * nx, fy = fa * uy + fp * ny;
      Fx += fx; Fy += fy; T += rx * fy - ry * fx;
    }
    // integrate velocity in the pen's own frame, never letting friction reverse motion
    let va = b.vx * ux + b.vy * uy, vp = b.vx * nx + b.vy * ny;
    const da = (Fx * ux + Fy * uy) / b.m * dt, dp = (Fx * nx + Fy * ny) / b.m * dt;
    va = (va * (va + da) <= 0 && Math.abs(da) >= Math.abs(va)) ? 0 : va + da;
    vp = (vp * (vp + dp) <= 0 && Math.abs(dp) >= Math.abs(vp)) ? 0 : vp + dp;
    b.vx = va * ux + vp * nx; b.vy = va * uy + vp * ny;
    const dw = T / b.I * dt;
    b.w = (b.w * (b.w + dw) <= 0 && Math.abs(dw) >= Math.abs(b.w)) ? 0 : b.w + dw;
    if (round) {
      if (anySlip) b.wr += dwr * dt;
      else b.wr = vp / b.r;                    // rolling cleanly: barrel spin matches travel
      b.roll += b.wr * dt;
    } else b.wr = 0;
    if (Math.hypot(b.vx, b.vy) < SLEEP_V && Math.abs(b.w) < SLEEP_W) { b.vx = b.vy = b.w = 0; b.wr = 0; }
  }

  // ---------- collisions ----------
  function collide(A, B, world) {
    if (!A.alive || !B.alive || (A.fixed && B.fixed)) return;
    const ea = ends(A), eb = ends(B);
    const cp = closestSegSeg(ea[0], ea[1], ea[2], ea[3], eb[0], eb[1], eb[2], eb[3]);
    let dx = cp.ax - cp.bx, dy = cp.ay - cp.by, d = Math.hypot(dx, dy);
    const R = A.r + B.r;
    if (d >= R) return;
    let nx, ny;
    if (d < 1e-6) { nx = -Math.sin(B.a); ny = Math.cos(B.a); d = 0; } else { nx = dx / d; ny = dy / d; }
    const px = cp.bx + nx * B.r, py = cp.by + ny * B.r;
    const rAx = px - A.x, rAy = py - A.y, rBx = px - B.x, rBy = py - B.y;
    const iMA = A.fixed ? 0 : 1 / A.m, iMB = B.fixed ? 0 : 1 / B.m;
    const iIA = A.fixed ? 0 : 1 / A.I, iIB = B.fixed ? 0 : 1 / B.I;
    // push apart
    const pen = R - d, corr = Math.max(0, pen - 0.01) / ((iMA + iMB) || 1) * 0.8;
    A.x += nx * corr * iMA; A.y += ny * corr * iMA; B.x -= nx * corr * iMB; B.y -= ny * corr * iMB;
    const rvx = (A.vx - A.w * rAy) - (B.vx - B.w * rBy);
    const rvy = (A.vy + A.w * rAx) - (B.vy + B.w * rBx);
    const vn = rvx * nx + rvy * ny;
    if (vn >= 0) return;
    const e = Math.min(A.def.e, B.def.e);
    const rnA = rAx * ny - rAy * nx, rnB = rBx * ny - rBy * nx;
    const k = iMA + iMB + rnA * rnA * iIA + rnB * rnB * iIB;
    const j = -(1 + e) * vn / k;
    applyImpulse(A, j * nx, j * ny, rAx, rAy); applyImpulse(B, -j * nx, -j * ny, rBx, rBy);
    // contact friction (pens rubbing)
    const tx = -ny, ty = nx, vt = rvx * tx + rvy * ty;
    const rtA = rAx * ty - rAy * tx, rtB = rBx * ty - rBy * tx;
    const kt = iMA + iMB + rtA * rtA * iIA + rtB * rtB * iIB;
    let jt = -vt / kt; const lim = 0.25 * j; jt = clamp(jt, -lim, lim);
    applyImpulse(A, jt * tx, jt * ty, rAx, rAy); applyImpulse(B, -jt * tx, -jt * ty, rBx, rBy);
    A.wr *= 0.6; B.wr *= 0.6;
    world.noise += j;                 // impact noise feeds teacher heat
    world.events.push({ type: 'hit', a: A.id, b: B.id, j, x: px, y: py });
  }

  function distToEdge(world, b) { return Math.min(b.x, world.W - b.x, b.y, world.H - b.y); }

  // ---------- world ----------
  function makeWorld(opts) {
    return {
      W: opts.W || 50, H: opts.H || 100, muScale: opts.muScale || 1,
      fingerMass: opts.fingerMass || 12, fingerE: opts.fingerE != null ? opts.fingerE : 0.5,
      fingerMax: opts.fingerMax || 220,
      zones: opts.zones || [], wind: opts.wind || { x: 0, y: 0 },
      bodies: [], t: 0, noise: 0, events: []
    };
  }

  function step(world) {
    const bs = world.bodies;
    // ceiling-fan wind: pushes moving pens (light pens drift more); too weak to start a resting pen
    const wx = world.wind.x, wy = world.wind.y;
    if (wx || wy) for (const b of bs) {
      if (!b.alive || b.fixed) continue;
      const f = (b.L * 2 * b.r) / 12.6, Fx = wx * f, Fy = wy * f;
      const movingNow = Math.hypot(b.vx, b.vy) > SLEEP_V;
      if (movingNow || Math.hypot(Fx, Fy) > b.def.mu * world.muScale * b.m * G) { b.vx += Fx / b.m * DT; b.vy += Fy / b.m * DT; }
    }
    for (const b of bs) if (b.alive && !b.fixed) friction(b, world, DT);
    for (const b of bs) if (b.alive && !b.fixed) { b.x += b.vx * DT; b.y += b.vy * DT; b.a += b.w * DT; }
    for (let i = 0; i < bs.length; i++) for (let k = i + 1; k < bs.length; k++) collide(bs[i], bs[k], world);
    for (const b of bs) {
      if (b.fixed || !b.alive) continue;
      if (b.x < 0 || b.x > world.W || b.y < 0 || b.y > world.H || zoneAt(world, b.x, b.y, 'hole')) {
        b.alive = false; b.fall = 1e-6; world.events.push({ type: 'fall', id: b.id });
      }
    }
    world.t += DT;
  }

  function moving(world) {
    for (const b of world.bodies) if (b.alive && !b.fixed && (Math.hypot(b.vx, b.vy) > SLEEP_V || Math.abs(b.w) > SLEEP_W || Math.abs(b.wr) > 0.5)) return true;
    return false;
  }

  // A flick: your finger (mass Mf, speed u) strikes the pen at point (px,py) in direction (dx,dy).
  function flick(world, b, px, py, dx, dy, power) {
    const u = clamp(power, 0, 1) * world.fingerMax;
    const Mf = world.fingerMass, ef = world.fingerE;
    const rx = px - b.x, ry = py - b.y, rn = rx * dy - ry * dx;
    const k = 1 / Mf + 1 / b.m + rn * rn / b.I;
    const j = (1 + ef) * u / k;
    applyImpulse(b, j * dx, j * dy, rx, ry);
    // a sideways flick on a round pen starts it skidding, not rolling
    world.noise += j * 0.5;
    return { j, u, v: j / b.m };
  }

  function clone(world) {
    const w = Object.assign({}, world);
    w.bodies = world.bodies.map(b => Object.assign({}, b));
    w.events = [];
    return w;
  }

  function settle(world, maxT) {
    const t0 = world.t;
    while (world.t - t0 < (maxT || 8)) { step(world); if (!moving(world)) break; }
    return world;
  }

  // ---------- computer opponent ----------
  // Tries many flicks in a copy of the world and keeps the best one. Difficulty = how many it
  // tries and how much it wobbles when it actually flicks.
  function cpuPlan(world, meId, themId, level, rng) {
    rng = rng || Math.random;
    const L = { easy: { n: 12, noiseA: 0.30, noiseP: 0.25 }, medium: { n: 40, noiseA: 0.12, noiseP: 0.12 },
                hard: { n: 90, noiseA: 0.05, noiseP: 0.06 }, topper: { n: 160, noiseA: 0.02, noiseP: 0.03 } }[level || 'medium'];
    const me0 = world.bodies.find(b => b.id === meId), them0 = world.bodies.find(b => b.id === themId);
    let best = null;
    for (let i = 0; i < L.n; i++) {
      const t = 0.1 + rng() * 0.8;                       // where along its pen it strikes
      const e = ends(me0);
      const px = e[0] + (e[2] - e[0]) * t, py = e[1] + (e[3] - e[1]) * t;
      const base = Math.atan2(them0.y - py, them0.x - px);
      const ang = base + (rng() - 0.5) * 1.3;
      const power = 0.25 + rng() * 0.75;
      const w = clone(world);
      const me = w.bodies.find(b => b.id === meId), them = w.bodies.find(b => b.id === themId);
      const before = distToEdge(w, them), myBefore = distToEdge(w, me);
      flick(w, me, px, py, Math.cos(ang), Math.sin(ang), power);
      settle(w, 6);
      let score = 0;
      if (!them.alive) score += 1000;
      if (!me.alive) score -= 1500;
      if (them.alive) score += (before - distToEdge(w, them)) * 8;
      if (me.alive) score += Math.min(0, distToEdge(w, me) - myBefore) * 4 + Math.min(distToEdge(w, me), 12);
      score -= w.noise * 0.002;                          // the CPU also prefers quiet flicks
      if (!best || score > best.score) best = { score, px, py, ang, power };
    }
    best.ang += (rng() - 0.5) * 2 * L.noiseA;
    best.power = clamp(best.power * (1 + (rng() - 0.5) * 2 * L.noiseP), 0.05, 1);
    return best;
  }

  global.LBPhysics = { G, DT, zoneAt, makeBody, makeWorld, step, moving, flick, clone, settle, ends, closestOnSeg, distToEdge, cpuPlan };
})(typeof window !== 'undefined' ? window : globalThis);

export default globalThis.LBPhysics;
