'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Shell from '@/components/Shell';
import { useSave, updateSave, addParts, addMoney, Parts } from '@/lib/save';
import { AMMO, AMMO_ORDER, Ammo, Game, newGame, step, throwBall, heat, mult, THROWS, MAX_SLIPS, CLEAN, BANK, TIFFIN_S } from './game';
import { draw, drawAmmo, Fonts, Aim } from './draw';

const CREAM = '#f3e7d3', HY = 'var(--hy)';
const PART_NAMES: Record<keyof Parts, string> = { tape: 'Tape grip', band: 'Rubber band', coins: 'Coins', clip: 'Clip' };
const partsFor = (score: number) => (score >= 500 ? 4 : score >= 350 ? 3 : score >= 200 ? 2 : score >= 100 ? 1 : 0);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

type Result = { score: number; hits: number; slips: number; streak: number; best: boolean; parts: Partial<Parts>; money: number };

export default function PaperToss() {
  const s = useSave();
  const [phase, setPhase] = useState<'start' | 'play' | 'end'>('start');
  const [ammo, setAmmo] = useState<Ammo>('ball');
  const [round, setRound] = useState(0);
  const [res, setRes] = useState<Result | null>(null);
  const best = s.records.toss.best;

  const finish = (score: number, hits: number, slips: number, streak: number) => {
    const keys = Object.keys(PART_NAMES) as (keyof Parts)[];
    const parts: Partial<Parts> = {};
    for (let i = 0; i < partsFor(score); i++) { const k = keys[Math.floor(Math.random() * keys.length)]; parts[k] = (parts[k] || 0) + 1; }
    const money = Math.floor(score / 20);
    let isBest = false;
    updateSave((sv) => {
      isBest = score > sv.records.toss.best;
      sv.records.toss.best = Math.max(sv.records.toss.best, score);
      sv.records.toss.detentions += slips;
    });
    if (Object.keys(parts).length) addParts(parts);
    if (money) addMoney(money);
    setRes({ score, hits, slips, streak, best: isBest, parts, money });
    setPhase('end');
  };
  const play = () => { setRound((r) => r + 1); setPhase('play'); };

  return (
    <Shell back="/" title="Paper Toss" paper={false} tabs={false} wide style={{ background: '#1a110a', color: CREAM }}>
      {phase === 'start' && (
        <div>
          <h1 className="h" style={{ fontSize: 40, margin: '4px 0 0', color: CREAM, lineHeight: 1 }}>Paper Toss</h1>
          <div className="scrawl" style={{ fontSize: 24, color: HY, marginBottom: 12 }}>beat the heat</div>
          <div className="chit yellow" style={{ transform: 'rotate(-1.2deg)', color: 'var(--ink)', marginBottom: 18 }}>
            Best <b>{best}</b> · Detention slips so far <b>{s.records.toss.detentions}</b>
          </div>
          <div className="h" style={{ fontSize: 20, marginBottom: 8 }}>Pick your ammo</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
            {AMMO_ORDER.map((k) => {
              const a = AMMO[k], locked = best < a.unlock, on = ammo === k;
              return (
                <button key={k} disabled={locked} onClick={() => setAmmo(k)} className="pcard"
                  style={{ padding: 0, textAlign: 'left', opacity: locked ? 0.5 : 1, outline: on ? '4px solid var(--hy)' : 'none', transform: on ? 'rotate(-1.5deg)' : 'none', minWidth: 0 }}>
                  <div className="top"><b style={{ fontSize: 16 }}>{a.name}</b></div>
                  <div className="art" style={{ height: 46 }}><AmmoIcon kind={k} /></div>
                  <div className="st" style={{ fontSize: 12, lineHeight: 1.25, paddingTop: 4 }}>{locked ? `Best ${a.unlock} to unlock` : a.blurb}</div>
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: 15, lineHeight: 1.4, marginBottom: 10 }}>
            <div>Swipe up from the ball: the direction aims, a longer, faster swipe throws deeper. The fan pushes it sideways.</div>
            <div>Throw only while Ma'am writes. Caught = detention slip; 3 slips and you're out. {THROWS} throws.</div>
          </div>
          <div className="small" style={{ marginBottom: 18, color: '#cbbda5' }}>
            <span style={{ color: HY }}>Chalk box on Ma'am's table +60</span> · <span style={{ color: HY }}>Sleeper +50</span> · <span style={{ color: HY }}>Peon walking past +40</span> · <span style={{ color: HY }}>Topper's notebook +30</span> · <span style={{ color: 'var(--hp)' }}>Raised hand: pass the chit +25</span> · <span style={{ color: 'var(--hp)' }}>Friend +20</span> · <span style={{ color: HY }}>Bin +10</span> · <span style={{ color: 'var(--heat)' }}>Monitor's bag −20</span>.
            <br />Bonuses: bank off a wall, board or bench +{BANK} · long shot to the front rows +10 · streak x1.5 then x2 · tiffin break ({TIFFIN_S} s, Ma'am out) = free throws at double points · no detention slips +{CLEAN}.
          </div>
          <button className="btn yellow" style={{ width: '100%', fontSize: 24 }} onClick={play}>Start throwing</button>
        </div>
      )}
      {phase === 'play' && <Play key={round} ammo={ammo} onDone={finish} />}
      {phase === 'end' && res && <End res={res} onAgain={play} onAmmo={() => setPhase('start')} />}
    </Shell>
  );
}

function AmmoIcon({ kind }: { kind: Ammo }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, d = window.devicePixelRatio || 1;
    c.width = 60 * d; c.height = 40 * d;
    const ctx = c.getContext('2d')!; ctx.setTransform(d, 0, 0, d, 0, 0);
    drawAmmo(ctx, kind, 30, 20, 13, kind === 'plane' ? 1.2 : kind === 'chalk' ? -0.4 : 0);
  }, [kind]);
  return <canvas ref={ref} style={{ width: 60, height: 40 }} />;
}

function Eye() {
  return (
    <svg width="28" height="18" viewBox="0 0 28 18" style={{ flex: 'none' }}>
      <path d="M2 9 Q14 -2 26 9 Q14 20 2 9 Z" fill="#fff" stroke="#120c08" strokeWidth="2" />
      <circle cx="14" cy="9" r="4" fill="#120c08" />
    </svg>
  );
}

function Play({ ammo, onDone }: { ammo: Ammo; onDone: (score: number, hits: number, slips: number, streak: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLElement>(null), mood = useRef<HTMLSpanElement>(null), hot = useRef<HTMLSpanElement>(null);
  const done = useRef(onDone); done.current = onDone;
  const [hud, setHud] = useState({ throws: 0, score: 0, combo: 0, slips: 0, wind: 0, dir: 1 });

  useEffect(() => {
    const c = cv.current!, ctx = c.getContext('2d')!;
    const cs = getComputedStyle(document.documentElement);
    const fam = (v: string) => cs.getPropertyValue(v).trim() || 'cursive';
    const fonts: Fonts = { hand: fam('--f-kalam'), head: fam('--f-gochi'), scrawl: fam('--f-caveat') };
    let W = 0, H = 0, dpr = 1, g: Game = null;
    const size = () => {
      W = wrap.current!.clientWidth;
      H = Math.round(clamp(window.innerHeight - 150, W * 1.15, W * 1.6));
      dpr = Math.min(3, window.devicePixelRatio || 1);
      c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px';
      if (g) { g.W = W; g.H = H; }
    };
    size();
    g = newGame(ammo, W, H);
    const ro = new ResizeObserver(size); ro.observe(wrap.current!);

    let drag: { x0: number; y0: number; x: number; y: number; t0: number } | null = null;
    const pos = (e: PointerEvent) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const strength = (dx: number, dy: number, sec: number) => { const n = Math.hypot(dx, dy) / (H * 0.45); return clamp(n * 0.7 + clamp(n / sec / 3, 0, 1) * 0.35, 0.05, 1); };
    const down = (e: PointerEvent) => {
      const p = pos(e);
      if (!g.ready || p.y < H * 0.45) return;
      e.preventDefault(); drag = { x0: p.x, y0: p.y, x: p.x, y: p.y, t0: performance.now() };
      c.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => { if (drag) { const p = pos(e); drag.x = p.x; drag.y = p.y; } };
    const up = () => {
      if (!drag) return;
      const d = drag, dx = d.x - d.x0, dy = d.y0 - d.y; drag = null;
      if (dy < 18) return;
      throwBall(g, strength(dx, dy, Math.max(0.06, (performance.now() - d.t0) / 1000)), clamp(Math.atan2(dx, dy), -1, 1));
    };
    const cancel = () => { drag = null; };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', cancel);

    const DT = 1 / 120;
    let raf = 0, last = performance.now(), acc = 0, rev = -1, label = '';
    const frame = (now: number) => {
      acc += Math.min(0.1, (now - last) / 1000); last = now;
      while (acc >= DT) { step(g, DT); acc -= DT; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      let aim: Aim = null;
      if (drag) { const dx = drag.x - drag.x0, dy = Math.max(1, drag.y0 - drag.y); aim = { dx, dy, p: strength(dx, dy, Math.max(0.06, (now - drag.t0) / 1000)) }; }
      draw(ctx, g, fonts, aim);
      const h = heat(g);
      if (bar.current) bar.current.style.width = `${Math.round(h * 100)}%`;
      const l = g.mode === 'out' ? "Ma'am stepped out!" : g.mode === 'face' ? "Ma'am is WATCHING" : g.mode === 'warn' ? "She's turning!" : h > 0.6 ? "Ma'am: writing… for now" : "Ma'am: writing…";
      if (l !== label && mood.current) { label = l; mood.current.textContent = l; }
      if (hot.current) hot.current.style.visibility = h >= 0.7 ? 'visible' : 'hidden';
      if (g.rev !== rev) { rev = g.rev; setHud({ throws: g.throws, score: g.score, combo: g.combo, slips: g.slips, wind: g.wind, dir: g.windDir }); }
      if (g.done) { done.current(g.score, g.hits, g.slips, g.best); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', cancel);
    };
  }, [ammo]);

  const fan = hud.wind === 0 ? 'Fan off' : `Fan ${hud.wind} ${hud.dir < 0 ? '←' : '→'}`;
  return (
    <div style={{ margin: '-10px 0 0' }}>
      <div className="row" style={{ gap: 8, marginBottom: 6, fontSize: 15 }}>
        <Eye />
        <span ref={mood} style={{ whiteSpace: 'nowrap', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', flex: '0 1 auto' }}>Ma'am: writing…</span>
        <div className="heatbar" style={{ minWidth: 50 }}><i ref={bar} style={{ width: 0, transition: 'none' }} /></div>
        <span ref={hot} className="h" style={{ color: 'var(--heat)', fontSize: 16, visibility: 'hidden' }}>HOT</span>
      </div>
      <div className="row" style={{ gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
        <div className="chit" style={{ padding: '3px 9px', transform: 'rotate(-1.2deg)', color: 'var(--ink)', fontSize: 14, fontWeight: 700 }}>
          Throw {Math.min(THROWS, hud.throws + 1)}/{THROWS} · Score {hud.score} · {fan}
        </div>
        <span className="row" style={{ gap: 3, fontSize: 13 }} title="Streak: hits in a row">
          streak
          {[1, 2, 3].map((i) => <i key={i} style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, border: '2px solid var(--hp)', background: hud.combo >= i ? 'var(--hp)' : 'transparent' }} />)}
          {hud.combo > 0 && <b className="h" style={{ color: 'var(--hp)', fontSize: 15 }}>x{mult(hud.combo + 1)}</b>}
        </span>
        <span className="grow" />
        <span className="row" style={{ gap: 3 }} title="Detention slips">
          {Array.from({ length: MAX_SLIPS }, (_, i) => (
            <i key={i} style={{ display: 'inline-block', width: 14, height: 18, border: '2px solid #d23a2f', background: i < hud.slips ? '#ffe0ef' : 'transparent', transform: `rotate(${i * 4 - 4}deg)` }} />
          ))}
        </span>
      </div>
      <div ref={wrap} style={{ width: '100%', borderRadius: 6, overflow: 'hidden', border: '2.4px solid #120c08' }}>
        <canvas ref={cv} style={{ display: 'block', touchAction: 'none', userSelect: 'none' }} />
      </div>
    </div>
  );
}

function End({ res, onAgain, onAmmo }: { res: Result; onAgain: () => void; onAmmo: () => void }) {
  const got = (Object.keys(res.parts) as (keyof Parts)[]).filter((k) => res.parts[k]);
  const n = got.reduce((a, k) => a + res.parts[k], 0);
  return (
    <div>
      <div className="scrawl" style={{ fontSize: 24, color: HY }}>{res.slips >= MAX_SLIPS ? 'Three slips. Sent out of class.' : 'Bell rings. Round over.'}</div>
      <div className="row" style={{ alignItems: 'baseline', margin: '6px 0 2px' }}>
        <span className="h" style={{ fontSize: 56, lineHeight: 1, color: CREAM }}>{res.score}</span>
        {res.best && <span className="h hl" style={{ color: 'var(--ink)', fontSize: 20 }}>New best!</span>}
      </div>
      <div style={{ fontSize: 15, marginBottom: 14, color: '#cbbda5' }}>
        {res.hits} hits · best streak {res.streak} · {res.slips} detention slip{res.slips === 1 ? '' : 's'}
        {res.slips === 0 && <div style={{ color: HY }}>Clean record bonus +{CLEAN} included</div>}
      </div>
      <div className="chit yellow" style={{ color: 'var(--ink)', transform: 'rotate(-1deg)', marginBottom: 12 }}>
        <div className="tape" />
        <div className="h" style={{ fontSize: 20 }}>Tuning parts: {n}</div>
        {n ? got.map((k) => <div key={k}>{PART_NAMES[k]} × {res.parts[k]}</div>) : <div className="small">Score 100 for your first part.</div>}
        <div style={{ marginTop: 4 }}>Pocket money: ₹{res.money}</div>
      </div>
      <div className="small" style={{ marginBottom: 6 }}>Tuning parts upgrade your pens at the Pen Hospital.</div>
      <div className="tiny" style={{ color: '#cbbda5', marginBottom: 18 }}>100 → 1 part · 200 → 2 · 350 → 3 · 500 → 4. Plane unlocks at best 300, chalk at 600.</div>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <button className="btn yellow grow" onClick={onAgain}>Play again</button>
        <button className="btn" onClick={onAmmo}>Change ammo</button>
      </div>
      <div style={{ marginTop: 14 }}><Link href="/" className="small" style={{ textDecoration: 'underline' }}>Back to the index</Link></div>
    </div>
  );
}
