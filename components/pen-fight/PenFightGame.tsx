'use client';
import { useEffect, useRef, useState } from 'react';
import LB from '@/lib/physics';
import { twistSetup } from './twists';
import { drawFloor, drawDesk, drawZones, drawBody, drawAim, drawGhost, drawBits, spawnBits, View, Bit } from './draw';
import { useSave, updateSave } from '@/lib/save';
import MaamEye from '@/components/MaamEye';

const P: any = LB;
export type MatchResult = { won: boolean; score: [number, number]; flicks: number; heatVoids: number };
type Props = {
  me: any; them: any; meName: string; themName: string; twist: string; cpu: 'easy' | 'medium' | 'hard' | 'topper';
  bestOf?: number; onEnd: (r: MatchResult) => void;
  cpuPower?: number;   // <1 makes the computer flick softer (first-run Chintu)
  W?: number; H?: number;
};

const MAX_DRAG = 9;

export default function PenFightGame({ me, them, meName, themName, twist, cpu, bestOf = 3, onEnd, cpuPower = 1, W = 60, H = 120 }: Props) {
  const save = useSave();
  const assistRef = useRef(save.settings.assist); assistRef.current = save.settings.assist;
  const cvRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [hud, setHud] = useState({ score: [0, 0] as [number, number], round: 1, heat: 0, msg: '', turn: 'A', flicks: 0 });
  const onEndRef = useRef(onEnd); onEndRef.current = onEnd;
  const [full, setFull] = useState(false);

  useEffect(() => {
    const cv = cvRef.current!, ctx = cv.getContext('2d')!;
    let CW = 360, CH = 600, dpr = 1, raf = 0, alive = true;
    const bits: Bit[] = [];
    const g: any = { world: null, turn: 'A', score: [0, 0], round: 1, flicks: 0, totalFlicks: 0, heat: 0, phase: 'aim', drag: null, ghost: null, cpuAim: null, banner: null, t: 0, voids: 0, label: '' };
    const cam = { x: 30, y: 60, z: 6 }, camT = { x: 30, y: 60, z: 6 };
    let userZoom = 1;
    const need = Math.ceil(bestOf / 2);

    const fit = () => {
      dpr = window.devicePixelRatio || 1;
      const box = boxRef.current!.getBoundingClientRect();
      CW = Math.max(280, Math.floor(box.width));
      CH = Math.max(420, Math.floor(window.innerHeight - box.top - 64));
      cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr);
      cv.style.width = CW + 'px'; cv.style.height = CH + 'px';
    };
    const zFit = () => Math.min(CW / (W + 8), CH / (H + 8));
    const X = (x: number) => ((x - cam.x) * cam.z + CW / 2) * dpr, Y = (y: number) => ((y - cam.y) * cam.z + CH / 2) * dpr, S = (v: number) => v * cam.z * dpr;
    const toWorld = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - CW / 2) / cam.z + cam.x, y: (e.clientY - r.top - CH / 2) / cam.z + cam.y }; };
    const body = (id: string) => g.world.bodies.find((b: any) => b.id === id);
    const push = (msg?: string) => setHud({ score: [g.score[0], g.score[1]], round: g.round, heat: g.heat, msg: msg ?? '', turn: g.turn, flicks: g.flicks });

    function frame(pts: number[][], margin: number, zMin: number, zMax: number) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      pts.forEach((p) => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
      const z = Math.max(zMin, Math.min(zMax, Math.min(CW / (x1 - x0 + margin * 2), CH / (y1 - y0 + margin * 2))));
      return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z };
    }
    function updateCamera(dt: number) {
      const zf = zFit();
      if (g.establish > 0) g.establish -= dt;
      if ((g.establish > 0 || g.full) && !g.drag) { Object.assign(camT, { x: W / 2, y: H / 2, z: zf }); }
      else if (!g.drag) {
        const pens = g.world.bodies.filter((b: any) => b.alive && (b.id === 'A' || b.id === 'B'));
        const moving = g.world.bodies.filter((b: any) => !b.fixed && b.alive && Math.hypot(b.vx, b.vy) > 1);
        let f: any;
        if (g.phase === 'moving' && moving.length) {
          const pts: number[][] = []; moving.forEach((b: any) => pts.push([b.x, b.y], [b.x + b.vx * 0.35, b.y + b.vy * 0.35]));
          f = frame(pts, 14, zf * 1.25, zf * 2.6);
        } else if (pens.length) {
          const mine = pens.find((b: any) => b.id === g.turn) || pens[0], other = pens.find((b: any) => b !== mine);
          const pts = [[mine.x, mine.y]]; if (other) pts.push([other.x, other.y]);
          f = frame(pts, 12, zf * 1.4, zf * 2.4);
          if (other && f.z <= zf * 1.4 + 1e-6) { f.x = mine.x + (other.x - mine.x) * 0.3; f.y = mine.y + (other.y - mine.y) * 0.3; }
        } else f = { x: W / 2, y: H / 2, z: zf };
        f.z *= userZoom; Object.assign(camT, f);
      }
      const hw = CW / 2 / camT.z, hh = CH / 2 / camT.z, pad = 6;
      camT.x = W + 2 * pad < 2 * hw ? W / 2 : Math.max(hw - pad, Math.min(W + pad - hw, camT.x));
      camT.y = H + 2 * pad < 2 * hh ? H / 2 : Math.max(hh - pad, Math.min(H + pad - hh, camT.y));
      const k = 1 - Math.exp(-dt * 4.5);
      cam.x += (camT.x - cam.x) * k; cam.y += (camT.y - cam.y) * k;
      cam.z = Math.exp(Math.log(cam.z) + (Math.log(camT.z) - Math.log(cam.z)) * k);
    }

    function newRound() {
      const key = twist === 'c10' ? ['c6', 'c7', 'c8', 'c9', 'c10'][(g.round - 1) % 5] : twist;
      const T = twistSetup(key, W, H);
      g.world = P.makeWorld({ W, H, muScale: 1, fingerMax: 220, fingerMass: 12, zones: T.zones, wind: T.wind });
      g.world.bodies.push(P.makeBody({ ...me, id: 'A' }, W * 0.4, H * 0.84, -Math.PI / 2 + 0.35));
      g.world.bodies.push(P.makeBody({ ...them, id: 'B' }, W * 0.6, H * 0.16, Math.PI / 2 + 0.3));
      T.bodies.forEach((o) => g.world.bodies.push(P.makeBody(o.def, o.x, o.y, o.a)));
      g.turn = g.round % 2 === 1 ? 'A' : 'B'; g.flicks = 0; g.phase = 'aim'; g.drag = g.ghost = g.cpuAim = null;
      g.heat = Math.max(0, g.heat - 25); g.label = T.label;
      g.banner = { text: `Round ${g.round}`, sub: T.label, t: 2.2 };
      Object.assign(cam, { x: W / 2, y: H / 2, z: zFit() }); g.establish = 1.6; // show the whole desk first, then glide in
      push(g.turn === 'A' ? 'Your turn: drag back from your pen, let go to flick.' : `${themName} is lining up…`);
      if (g.turn === 'B') cpuTurn();
    }

    function doFlick(id: string, px: number, py: number, dx: number, dy: number, power: number) {
      const b = body(id); if (!b || !b.alive) return;
      g.world.noise = 0; P.flick(g.world, b, px, py, dx, dy, power);
      g.flicks++; g.totalFlicks++; g.phase = 'moving'; acc = 0; push();
    }
    function finishTurn() {
      g.phase = 'aim';
      const A = body('A'), B = body('B');
      g.heat = Math.min(100, g.heat + g.world.noise / 140); g.world.noise = 0;
      if (!A.alive || !B.alive) {
        g.phase = 'over';
        let t: string;
        if (!A.alive && !B.alive) t = 'Both off! Replay the round.';
        else if (!B.alive) { g.score[0]++; t = 'Off the desk! Your round.'; }
        else { g.score[1]++; t = 'Your pen fell.'; }
        g.banner = { text: t, sub: `${g.flicks} flicks this round`, t: 1.5 }; push(t);
        setTimeout(() => {
          if (!alive) return;
          if (g.score[0] >= need || g.score[1] >= need) {
            onEndRef.current({ won: g.score[0] > g.score[1], score: [g.score[0], g.score[1]], flicks: g.totalFlicks, heatVoids: g.voids });
            return;
          }
          if (A.alive !== B.alive) g.round++;
          newRound();
        }, 1400);
        return;
      }
      if (g.heat >= 100) {
        g.phase = 'over'; g.voids++; g.heat = 40;
        g.banner = { text: "Ma'am heard that!", sub: 'Heat maxed: round void, pens reset. Flick softer!', t: 1.7 }; push("Ma'am heard that!");
        setTimeout(() => alive && newRound(), 1600); return;
      }
      g.turn = g.turn === 'A' ? 'B' : 'A';
      push(g.turn === 'A' ? 'Your turn.' : `${themName} is lining up…`);
      if (g.turn === 'B') cpuTurn();
    }
    function cpuTurn() {
      g.phase = 'cpu';
      setTimeout(() => {
        if (!alive || g.phase !== 'cpu') return;
        const plan = P.cpuPlan(g.world, 'B', 'A', cpu);
        const dx = Math.cos(plan.ang), dy = Math.sin(plan.ang), d = 1 + plan.power * 8, t0 = performance.now();
        g.cpuAim = { px: plan.px, py: plan.py, dx, dy, power: 0, fx: plan.px, fy: plan.py };
        const pull = () => {
          if (!alive || g.phase !== 'cpu') { g.cpuAim = null; return; }
          const k = Math.min(1, (performance.now() - t0) / 600);
          g.cpuAim.power = plan.power * k; g.cpuAim.fx = plan.px - dx * d * k; g.cpuAim.fy = plan.py - dy * d * k;
          if (k < 1) requestAnimationFrame(pull);
          else { g.cpuAim = null; doFlick('B', plan.px, plan.py, dx, dy, plan.power * cpuPower); push(`${themName} flicked.`); }
        };
        pull();
      }, 300);
    }
    function predict(d: any) {
      const w = P.clone(g.world), b = w.bodies.find((x: any) => x.id === 'A');
      P.flick(w, b, d.px, d.py, d.dx, d.dy, d.power);
      const trails = w.bodies.filter((x: any) => !x.fixed).map((x: any) => ({ id: x.id, pts: [[x.x, x.y]], dead: false, ref: x }));
      for (let i = 0; i < 240 * 6; i++) {
        P.step(w);
        if (i % 6 === 0) trails.forEach((tr: any) => { if (tr.ref.alive) tr.pts.push([tr.ref.x, tr.ref.y]); });
        if (!P.moving(w)) break;
      }
      trails.forEach((tr: any) => { tr.dead = !tr.ref.alive; });
      return trails.filter((tr: any) => tr.pts.length > 2);
    }

    function drawOffscreen() {
      ['A', 'B'].forEach((id) => {
        const b = body(id); if (!b || !b.alive) return;
        const sx = X(b.x) / dpr, sy = Y(b.y) / dpr, m = 22;
        if (sx > m && sx < CW - m && sy > m && sy < CH - m) return;
        const cx = CW / 2, cy = CH / 2, ang = Math.atan2(sy - cy, sx - cx);
        const tt = Math.min((CW / 2 - m) / Math.abs(Math.cos(ang) || 1e-6), (CH / 2 - m) / Math.abs(Math.sin(ang) || 1e-6));
        const ex = cx + Math.cos(ang) * tt, ey = cy + Math.sin(ang) * tt;
        ctx.save(); ctx.translate(ex * dpr, ey * dpr); ctx.rotate(ang);
        ctx.fillStyle = id === 'A' ? '#d23a2f' : '#1d3a9a'; ctx.beginPath(); ctx.moveTo(12 * dpr, 0); ctx.lineTo(-6 * dpr, -8 * dpr); ctx.lineTo(-6 * dpr, 8 * dpr); ctx.closePath(); ctx.fill(); ctx.restore();
        const o = body(id === 'A' ? 'B' : 'A'), dist = o ? Math.hypot(o.x - b.x, o.y - b.y) : 0;
        ctx.fillStyle = '#1d3a9a'; ctx.font = `${13 * dpr}px Kalam, cursive`; ctx.textAlign = 'center';
        ctx.fillText(`${id === 'A' ? 'you' : themName} · ${dist.toFixed(0)} cm`, (ex - Math.cos(ang) * 28) * dpr, (ey - Math.sin(ang) * 28 + 4) * dpr); ctx.textAlign = 'left';
      });
    }
    function drawBanner() {
      const bn = g.banner; if (!bn || bn.t <= 0) return;
      ctx.save(); ctx.globalAlpha = Math.min(1, bn.t / 0.4);
      const w = CW - 40, h = 70;
      ctx.translate(20 * dpr, 14 * dpr); ctx.rotate(-0.012);
      ctx.fillStyle = '#fff69a'; ctx.strokeStyle = '#1d3a9a'; ctx.lineWidth = 2 * dpr;
      ctx.beginPath(); ctx.roundRect(0, 0, w * dpr, h * dpr, 10 * dpr); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1d3a9a'; ctx.font = `${24 * dpr}px "Gochi Hand", cursive`; ctx.fillText(bn.text, 14 * dpr, 30 * dpr);
      ctx.font = `${13 * dpr}px Kalam, cursive`; ctx.fillText(bn.sub, 14 * dpr, 54 * dpr);
      ctx.restore();
    }
    function render() {
      const v: View = { ctx, X, Y, S, t: g.t };
      drawFloor(v, cv.width, cv.height, cam, CW, CH); drawDesk(v, W, H); drawZones(v, g.world, W, H);
      g.world.bodies.forEach((b: any) => drawBody(v, b, g.phase === 'aim' && b.id === 'A' && g.turn === 'A' && !g.drag));
      if (g.cpuAim) drawAim(v, g.cpuAim, '#1d3a9a');
      if (g.drag) { drawAim(v, g.drag, '#d23a2f'); if (g.ghost) drawGhost(v, g.ghost, 'A');
        ctx.fillStyle = '#1d3a9a'; ctx.font = `${16 * dpr}px Kalam, cursive`; ctx.fillText(Math.round(g.drag.power * 100) + '%', X(g.drag.fx) + S(2), Y(g.drag.fy)); }
      drawBits(v, bits, 1 / 60); drawOffscreen(); drawBanner();
    }

    let acc = 0, last = performance.now();
    const loop = (now: number) => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; g.t += dt;
      if (g.phase === 'moving') {
        acc += dt; while (acc >= P.DT) { P.step(g.world); acc -= P.DT; }
        if (g.world.events.length) { g.world.events.forEach((ev: any) => { if (ev.type === 'hit' && ev.j > 120 && ev.x !== undefined) spawnBits(bits, ev.x, ev.y, Math.min(14, 4 + Math.round(ev.j / 60))); }); g.world.events.length = 0; }
        if (!P.moving(g.world)) finishTurn();
      }
      g.world.bodies.forEach((b: any) => { if (b.fall) b.fall = Math.min(1, b.fall + dt * 2.5); });
      if (g.banner) g.banner.t -= dt;
      updateCamera(dt);
      try { render(); } catch (err) { console.warn(err); }
      raf = requestAnimationFrame(loop);
    };

    // input
    let lastPredict = 0;
    const down = (e: PointerEvent) => {
      if (g.phase !== 'aim' || g.turn !== 'A') return;
      const p = toWorld(e), b = body('A'); if (!b || !b.alive) return;
      const en = P.ends(b), c = P.closestOnSeg(p.x, p.y, en[0], en[1], en[2], en[3]);
      if (Math.hypot(p.x - c.x, p.y - c.y) > Math.max(b.r + 3, 40 / cam.z)) return;
      g.drag = { px: c.x, py: c.y, fx: p.x, fy: p.y, dx: 0, dy: 0, power: 0 }; cv.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!g.drag) return;
      const p = toWorld(e); g.drag.fx = p.x; g.drag.fy = p.y;
      const vx = g.drag.px - p.x, vy = g.drag.py - p.y, d = Math.hypot(vx, vy);
      if (d < 0.3) { g.drag.power = 0; g.ghost = null; return; }
      g.drag.dx = vx / d; g.drag.dy = vy / d; g.drag.power = Math.min(1, d / MAX_DRAG);
      const now = performance.now(); if (!assistRef.current) g.ghost = null; else if (now - lastPredict > 40) { g.ghost = predict(g.drag); lastPredict = now; }
    };
    const up = () => { if (!g.drag) return; const d = g.drag; g.drag = null; g.ghost = null; if (d.power >= 0.03) doFlick('A', d.px, d.py, d.dx, d.dy, d.power); };
    const cancel = () => { g.drag = null; g.ghost = null; };
    const wheel = (e: WheelEvent) => { e.preventDefault(); userZoom = Math.max(0.6, Math.min(1.8, userZoom * (e.deltaY > 0 ? 0.9 : 1.1))); };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', cancel); cv.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('resize', fit);
    (window as any).__lbZoom = (f: number) => { g.full = false; userZoom = Math.max(0.6, Math.min(1.8, userZoom * f)); };
    (window as any).__lbFull = () => { g.full = !g.full; return g.full; };

    fit(); newRound(); raf = requestAnimationFrame(loop);
    return () => {
      alive = false; cancelAnimationFrame(raf);
      cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up);
      cv.removeEventListener('pointercancel', cancel); cv.removeEventListener('wheel', wheel); window.removeEventListener('resize', fit);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="row" style={{ justifyContent: 'space-between', padding: '0 12px 6px', fontSize: 14 }}>
        <div style={{ lineHeight: 1 }}><b className="h" style={{ fontSize: 18 }}>You</b><br />{meName}</div>
        <div className="hbox h" style={{ padding: '0 12px', fontSize: 24 }}>{hud.score[0]} – {hud.score[1]}</div>
        <div style={{ lineHeight: 1, textAlign: 'right' }}><b className="h" style={{ fontSize: 18 }}>{themName}</b><br />{them.name}</div>
      </div>
      <div className="row" style={{ padding: '0 12px 6px', fontSize: 13, gap: 8 }}>
        <MaamEye heat={hud.heat} label={false} size={30} /><div className="heatbar"><i style={{ width: `${hud.heat}%` }} /></div>
        <span>Flicks {hud.flicks}</span>
        <button className="btn" title="Shows where the pens will go after your flick" style={{ fontSize: 13, padding: '0 8px', background: save.settings.assist ? 'var(--hg)' : '#fff' }}
          onClick={() => updateSave((d) => { d.settings.assist = !d.settings.assist; })}>Assist {save.settings.assist ? 'on' : 'off'}</button>
        <button className="btn" style={{ fontSize: 14, padding: '0 8px' }} onClick={() => (window as any).__lbZoom?.(1.15)}>+</button>
        <button className="btn" style={{ fontSize: 14, padding: '0 8px' }} onClick={() => (window as any).__lbZoom?.(1 / 1.15)}>−</button>
        <button className="btn" title="Whole desk" style={{ fontSize: 13, padding: '0 8px', background: full ? 'var(--hy)' : '#fff' }} onClick={() => setFull(!!(window as any).__lbFull?.())}>Desk</button>
      </div>
      <div ref={boxRef} style={{ padding: '0 8px' }}>
        <canvas ref={cvRef} style={{ display: 'block', touchAction: 'none', borderRadius: 12, border: '2px solid var(--ink)' }} />
      </div>
      <div className="small" style={{ textAlign: 'center', padding: '6px 12px', minHeight: 28 }}>{hud.msg}</div>
    </div>
  );
}
