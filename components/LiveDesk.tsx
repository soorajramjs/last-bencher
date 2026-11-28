'use client';
import { useEffect, useRef } from 'react';
import LB from '@/lib/physics';
import { PEN } from '@/lib/pens';
import { drawDesk, drawBody, drawGraffiti, View } from '@/components/pen-fight/draw';

const P: any = LB;
const W = 50, H = 90;
const DEMO: [string, string][] = [['045', 'gripper'], ['addgel', 'pinpoint'], ['vector', '045'], ['gripper', 'beta'], ['jotter', 'technotip']];

// The home screen's living desk: two pens fight on their own (attract mode) over the graffitied Blacklist.
export default function LiveDesk({ height = 460, tilt = true }: { height?: number; tilt?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!;
    let raf = 0, alive = true, dpr = 1, CW = 360, CH = height, z = 6, ox = 0, oy = 0;
    let world: any, turn = 'A', phase = 'aim', timer = 0.8, demo = 0, t = 0, acc = 0, last = performance.now();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const fit = () => {
      dpr = window.devicePixelRatio || 1; CW = cv.parentElement!.clientWidth; CH = height;
      cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr); cv.style.width = CW + 'px'; cv.style.height = CH + 'px';
      z = CW / (W + 2); ox = (CW - W * z) / 2; oy = 170 - 13 * z; // show the Blacklist graffiti just under the title
    };
    const X = (x: number) => (ox + x * z) * dpr, Y = (y: number) => (oy + y * z) * dpr, S = (v: number) => v * z * dpr;
    const start = () => {
      const [a, b] = DEMO[demo++ % DEMO.length];
      world = P.makeWorld({ W, H, fingerMax: 220, fingerMass: 12 });
      world.bodies.push(P.makeBody({ ...PEN[a], id: 'A' }, W * 0.44, H * 0.56, -Math.PI / 2 + 0.4));
      world.bodies.push(P.makeBody({ ...PEN[b], id: 'B' }, W * 0.58, H * 0.34, Math.PI / 2 + 0.35));
      turn = 'A'; phase = 'aim'; timer = 0.9;
    };
    const loop = (now: number) => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      if (!reduce) {
        if (phase === 'moving') {
          acc += dt; while (acc >= P.DT) { P.step(world); acc -= P.DT; }
          if (!P.moving(world)) {
            phase = 'aim'; timer = 1.1;
            const A = world.bodies[0], B = world.bodies[1];
            if (!A.alive || !B.alive) { phase = 'over'; setTimeout(() => alive && start(), 1000); }
            else turn = turn === 'A' ? 'B' : 'A';
          }
        } else if (phase === 'aim') {
          timer -= dt;
          if (timer <= 0) {
            const plan = P.cpuPlan(world, turn, turn === 'A' ? 'B' : 'A', 'medium');
            const me = world.bodies.find((b: any) => b.id === turn);
            P.flick(world, me, plan.px, plan.py, Math.cos(plan.ang), Math.sin(plan.ang), plan.power); phase = 'moving'; acc = 0;
          }
        }
        world.bodies.forEach((b: any) => { if (b.fall) b.fall = Math.min(1, b.fall + dt * 2.5); });
      }
      const v: View = { ctx, X, Y, S, t };
      ctx.fillStyle = '#e9dfc6'; ctx.fillRect(0, 0, cv.width, cv.height);
      drawDesk(v, W, H); drawGraffiti(v, W, H);
      world.bodies.forEach((b: any) => drawBody(v, b, false));
      raf = requestAnimationFrame(loop);
    };
    fit(); start(); raf = requestAnimationFrame(loop);
    window.addEventListener('resize', fit);
    return () => { alive = false; cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
  }, [height]);

  return (
    <div style={{ position: 'relative', height, overflow: 'hidden', perspective: tilt ? 900 : undefined, background: '#e9dfc6' }}>
      <div style={{ transform: tilt ? 'rotateX(16deg) scale(1.08)' : undefined, transformOrigin: '50% 60%' }}>
        <canvas ref={ref} style={{ display: 'block' }} aria-hidden />
      </div>
    </div>
  );
}
