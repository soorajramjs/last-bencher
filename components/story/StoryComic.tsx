'use client';
// Chapter 1: The New Kid. One comic page in the notebook style: ballpoint ink, highlighter fills,
// ink-dot halftone, red-pen accents. Drawn as one SVG (390 x 632) plus an HTML "How to climb" strip
// that reads the live save, so the numbers are always the player's own.
import { useState } from 'react';
import Link from 'next/link';
import { useSave } from '@/lib/save';
import { nextLevel, level, type Level } from '@/lib/levels';
import { PEN } from '@/lib/pens';
import { PenArt } from '@/components/PenArt';
import css from './story.module.css';

const INK = '#1d3a9a';
const RED = '#d23a2f';
const HY = '#fff04d', HP = '#ff8cc3', HG = '#9df27a', HO = '#ffbe5c';
const CAP = '#fff69a';       // caption-box yellow
const SKIN = '#e8b48a';
const WOOD = '#e2ae74';
const HEAD = 'var(--font-head)', HAND = 'var(--font-hand)', SCRAWL = 'var(--font-scrawl)';
const STEP = 250;            // ms between panels

type Pt = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;   // same digits on server and client
const pts = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');

// the eight panels, cut at angles with ~8px white gutters
const P: Pt[][] = [
  [[8, 8], [226, 8], [208, 146], [8, 152]],          // 1 window seat
  [[234, 8], [382, 8], [382, 140], [216, 146]],      // 2 chits
  [[8, 160], [206, 154], [188, 256], [8, 262]],      // 3 teacher
  [[214, 154], [382, 148], [382, 250], [196, 256]],  // 4 desk carving
  [[8, 270], [382, 258], [382, 418], [8, 432]],      // 5 THE FLICK
  [[8, 440], [196, 434], [182, 544], [8, 548]],      // 6 whispers
  [[204, 434], [382, 426], [382, 540], [190, 544]],  // 7 the Blacklist
  [[8, 556], [382, 548], [382, 624], [8, 624]],      // 8 meanwhile, class 10
];

// ---------- small drawing helpers ----------
function T({ x, y, size = 14, font = HAND, fill = INK, weight = 400, anchor = 'start', halo, rotate, children, italic }:
  { x: number; y: number; size?: number; font?: string; fill?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; halo?: string; rotate?: number; italic?: boolean; children: React.ReactNode }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fill={fill} transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
      style={{ fontFamily: font, fontSize: size, fontWeight: weight, fontStyle: italic ? 'italic' : undefined, ...(halo ? { paintOrder: 'stroke', stroke: halo, strokeWidth: 4, strokeLinejoin: 'round' } : {}) }}>
      {children}
    </text>
  );
}

function Caption({ x, y, w, lines, size = 13.5, fill = CAP, rotate = 0 }: { x: number; y: number; w: number; lines: string[]; size?: number; fill?: string; rotate?: number }) {
  const lh = size * 1.18, h = lines.length * lh + 8;
  return (
    <g transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}>
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke={INK} strokeWidth={2} />
      {lines.map((l, i) => <T key={i} x={x + 6} y={y + 4 + lh * (i + 0.8)} size={size} weight={700}>{l}</T>)}
    </g>
  );
}

// speech bubble: ellipse + tail, outline drawn once around both
function Bubble({ cx, cy, rx, ry, tail, lines, size = 14, dashed, weight = 700 }:
  { cx: number; cy: number; rx: number; ry: number; tail: Pt; lines: string[]; size?: number; dashed?: boolean; weight?: number }) {
  const ang = Math.atan2(tail[1] - cy, tail[0] - cx), sp = 0.32;
  const a: Pt = [r1(cx + rx * 0.9 * Math.cos(ang - sp)), r1(cy + ry * 0.9 * Math.sin(ang - sp))];
  const b: Pt = [r1(cx + rx * 0.9 * Math.cos(ang + sp)), r1(cy + ry * 0.9 * Math.sin(ang + sp))];
  const tailD = `M${a[0]} ${a[1]} Q${r1((a[0] + tail[0]) / 2)} ${r1((a[1] + tail[1]) / 2 - 2)} ${tail[0]} ${tail[1]} Q${r1((b[0] + tail[0]) / 2 + 2)} ${r1((b[1] + tail[1]) / 2)} ${b[0]} ${b[1]} Z`;
  const dash = dashed ? '5 4' : undefined;
  const lh = size * 1.12, y0 = cy - ((lines.length - 1) * lh) / 2 + size * 0.36;
  return (
    <g>
      <path d={tailD} fill="#fff" stroke={INK} strokeWidth={2} strokeDasharray={dash} strokeLinejoin="round" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" stroke={INK} strokeWidth={2} strokeDasharray={dash} />
      <path d={tailD} fill="#fff" />
      {lines.map((l, i) => <T key={i} x={cx} y={y0 + i * lh} size={size} anchor="middle" weight={weight} italic={dashed}>{l}</T>)}
    </g>
  );
}

function burst(cx: number, cy: number, r1: number, r2: number, n: number, rot = 0) {
  const out: Pt[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n, r = i % 2 ? r2 * (0.85 + ((i * 37) % 10) / 40) : r1;
    out.push([+(cx + r * Math.cos(a)).toFixed(1), +(cy + r * Math.sin(a)).toFixed(1)]);
  }
  return pts(out);
}

// a school kid: round head, hair shape, white shirt with collar (54 x 58 box, centred on the face)
function Kid({ x, y, s = 1, hair, mouth, eyes = 'dot', flip, hairStyle = 0 }:
  { x: number; y: number; s?: number; hair: string; mouth: string; eyes?: 'dot' | 'wide' | 'side'; flip?: boolean; hairStyle?: 0 | 1 | 2 }) {
  const hairD = [
    'M7 27 Q8 6 27 8 Q46 6 47 27 Q41 15 30 17 Q24 13 18 18 Q11 19 7 27Z',
    'M6 30 Q4 6 27 7 Q50 6 48 30 L45 22 Q38 12 27 14 Q14 13 9 22Z M6 30 Q4 40 9 44 L10 30Z M48 30 Q50 40 45 44 L44 30Z',
    'M8 25 Q9 4 27 6 Q45 4 46 25 L41 18 L37 22 L33 16 L27 21 L22 15 L18 21 L13 17Z',
  ][hairStyle];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(-27 -30)`} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 66 Q7 50 27 50 Q47 50 49 66Z" fill="#fff" stroke={INK} strokeWidth={2} />
      <path d="M19 50 L27 58 L22 48Z M35 50 L27 58 L32 48Z" fill="#fff" stroke={INK} strokeWidth={1.6} />
      <circle cx="27" cy="30" r="20" fill={SKIN} stroke={INK} strokeWidth={2.2} />
      <path d={hairD} fill={hair} stroke={INK} strokeWidth={1.6} />
      {eyes === 'wide' ? <>
        <circle cx="19.5" cy="30" r="4.6" fill="#fff" stroke={INK} strokeWidth={1.6} /><circle cx="34.5" cy="30" r="4.6" fill="#fff" stroke={INK} strokeWidth={1.6} />
        <circle cx="19.5" cy="30" r="1.6" fill={INK} /><circle cx="34.5" cy="30" r="1.6" fill={INK} />
      </> : eyes === 'side' ? <>
        <circle cx="22" cy="30" r="2.5" fill={INK} /><circle cx="36" cy="30" r="2.5" fill={INK} />
        <path d="M17 24 L24 25.5 M31 25.5 L38 24" stroke={INK} strokeWidth={1.8} />
      </> : <>
        <circle cx="20" cy="30" r="2.5" fill={INK} /><circle cx="34" cy="30" r="2.5" fill={INK} />
      </>}
      <circle cx="13" cy="37" r="3" fill={HP} opacity={0.55} /><circle cx="41" cy="37" r="3" fill={HP} opacity={0.55} />
      <path d={mouth} fill={mouth.endsWith('Z') ? INK : 'none'} stroke={INK} strokeWidth={2.2} />
    </g>
  );
}
const SMILE = 'M20 40 Q27 46 34 40', OH = 'M23 40 Q27 35 31 40 Q27 46 23 40Z', SMIRK = 'M21 41 Q29 44 34 38', GRIN = 'M19 39 Q27 48 35 39Z';

function Pen({ id, width, x, y, rot, flip }: { id: string; width: number; x: number; y: number; rot: number; flip?: boolean }) {
  const pen = PEN[id] || PEN['use-and-throw'];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1) translate(${-width / 2} -12)`}>
      <PenArt pen={pen} width={width} />
    </g>
  );
}

// ---------- the page ----------
export default function StoryComic({ marker }: { marker: string }) {
  const s = useSave();
  const [run, setRun] = useState(0);
  const MK = marker;

  const myPen = PEN[s.equipped] ? s.equipped : '045';
  const penName = PEN[myPen]?.name || '045 Fine';
  const nx = nextLevel(s.beaten);
  const parts = s.parts.tape + s.parts.band + s.parts.coins + s.parts.clip;
  const beaten = new Set(s.beaten);

  // Blacklist rows: the top two, the one you face next, and the bottom (Chintu), with gaps shown as ⋮
  const want = new Set<number>([30, 29, 1]);
  if (nx) want.add(nx.n); else want.add(2);
  if (nx && nx.n <= 2) want.add(2);
  const sorted = [...want].sort((a, b) => b - a);
  const rows: (Level | 'gap')[] = [];
  sorted.forEach((n, i) => { if (i && sorted[i - 1] - n > 1) rows.push('gap'); rows.push(level(n)); });

  const d = (i: number): React.CSSProperties => ({ animationDelay: `${i * STEP}ms` });
  const ds = (i: number): React.CSSProperties => ({ animationDelay: `${i * STEP + 180}ms` });

  const outline = (i: number) => <polygon points={pts(P[i])} fill="none" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" filter="url(#wob)" />;
  const fill = (i: number, f: string) => <polygon points={pts(P[i])} fill={f} />;

  const need = nx ? nx.need : 0;
  const pct = nx ? (need ? Math.min(1, s.notoriety / need) : 1) : 1;
  const ready = !!nx && s.notoriety >= need;

  return (
    <div className={css.wrap}>
      <div className={css.head}>
        <div className={css.title}>Chapter 1: <em>The New Kid</em></div>
        <Link href="/" className={css.back}>skip →</Link>
      </div>

      <svg key={run} className={css.svg} viewBox="0 0 390 632" role="img"
        aria-label={`Comic, Chapter 1: The New Kid. Your ${penName} flicks Chintu's pen off the desk in Class 6B, and word reaches Class 10.`}>
        <defs>
          <filter id="wob" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="2.2" />
          </filter>
          <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.15" fill={INK} opacity="0.32" />
          </pattern>
          <pattern id="dotsBig" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
            <circle cx="2.5" cy="2.5" r="1.25" fill={INK} opacity="0.4" />
          </pattern>
          <pattern id="rule" width="390" height="14" patternUnits="userSpaceOnUse" y="2">
            <rect width="390" height="14" fill="#fff" /><line x1="0" y1="13.5" x2="390" y2="13.5" stroke="#bfd1ec" strokeWidth="1" />
          </pattern>
          {P.map((p, i) => <clipPath key={i} id={`c${i}`}><polygon points={pts(p)} /></clipPath>)}
        </defs>

        <rect width="390" height="632" fill="#fff" />

        {/* 1. Window seat */}
        <g className={css.panel} style={d(0)}>
          <g clipPath="url(#c0)">
            {fill(0, '#fff')}
            <rect x="0" y="100" width="130" height="60" fill="url(#dots)" />
            <g filter="url(#wob)" stroke={INK} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
              {/* window with iron bars */}
              <rect x="122" y="24" width="80" height="98" fill="#fff" strokeWidth={2.4} />
              <circle cx="182" cy="42" r="10" fill={HY} />
              <path d="M124 122 L124 84 Q134 62 152 70 Q160 50 180 60 Q200 56 200 80 L200 122Z" fill={HG} />
              <path d="M150 122 L152 96 M176 122 L174 92" strokeWidth={2.4} />
              <path d="M136 44 q4 -4 8 0 q4 -4 8 0 M158 34 q3 -3 6 0 q3 -3 6 0" fill="none" strokeWidth={1.6} />
              {[138, 154, 170, 186].map((x) => <line key={x} x1={x} y1="24" x2={x} y2="122" strokeWidth={2.2} />)}
              <line x1="122" y1="73" x2="202" y2="73" strokeWidth={2.2} />
              <rect x="116" y="120" width="92" height="7" fill={HO} />
              {/* ceiling fan, slightly wonky */}
              <line x1="58" y1="0" x2="58" y2="84" strokeWidth={2.2} />
              <ellipse cx="58" cy="88" rx="8" ry="5" fill={HO} />
              <path d="M64 87 Q90 80 104 86 Q92 93 64 91Z M52 87 Q26 80 12 86 Q24 93 52 91Z M57 93 Q60 104 52 110 Q49 101 55 92Z" fill="#fff" />
              <path d="M20 74 Q58 64 96 74 M24 102 Q58 112 92 100" fill="none" strokeWidth={1.3} strokeDasharray="3 4" />
              {/* you, from behind, staring out */}
              <circle cx="92" cy="150" r="22" fill="#2a2a2a" />
              <path d="M78 136 q6 -6 12 -2 M92 131 q6 -3 10 3" fill="none" stroke="#fff" strokeWidth={1.2} opacity={0.5} />
            </g>
            <T x={14} y={128} size={16} font={SCRAWL} weight={700} rotate={-6}>kreee… kreee…</T>
          </g>
          {outline(0)}
          <Caption x={14} y={14} w={86} lines={['Class 6B.', 'Last bench.', 'Window seat.']} rotate={-1.5} />
        </g>

        {/* 2. Chits under the desk */}
        <g className={css.panel} style={d(1)}>
          <g clipPath="url(#c1)">
            {fill(1, HP)}
            <rect x="210" y="40" width="180" height="110" fill="url(#dots)" />
            <g filter="url(#wob)" stroke={INK} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
              {/* desk underside */}
              <path d="M210 0 H390 V32 Q300 38 210 34Z" fill={WOOD} />
              <path d="M236 18 Q280 14 320 20 M300 26 Q340 22 378 26" fill="none" strokeWidth={1.2} />
              {/* two hands passing the folded chit */}
              <path d="M210 100 L262 92 Q272 90 276 96 Q280 104 270 106 L210 116Z" fill="#fff" />
              <path d="M258 93 Q274 84 286 92 Q290 100 282 106 Q270 110 262 106Z" fill={SKIN} />
              <path d="M390 110 L338 102 Q328 100 324 106 Q322 114 332 116 L390 126Z" fill="#fff" />
              <path d="M342 103 Q326 96 314 104 Q311 112 319 117 Q332 120 340 116Z" fill={SKIN} />
              <g transform="rotate(-12 300 100)">
                <rect x="286" y="90" width="30" height="20" fill="#fff" />
                <path d="M286 90 L301 102 L316 90 M292 104 H310" fill="none" strokeWidth={1.4} />
              </g>
              <path d="M292 80 l-4 -6 M302 78 v-7 M312 80 l4 -6" strokeWidth={1.6} />
            </g>
          </g>
          {outline(1)}
          <Bubble cx={302} cy={56} rx={60} ry={17} tail={[290, 84]} lines={['pass it on…']} size={15} dashed />
          <Caption x={262} y={118} w={112} lines={['(It got opened.)']} size={13} fill="#fff" rotate={1.5} />
        </g>

        {/* 3. Teacher at the board */}
        <g className={css.panel} style={d(2)}>
          <g clipPath="url(#c2)">
            {fill(2, HG)}
            <rect x="0" y="210" width="210" height="60" fill="url(#dots)" />
            <g filter="url(#wob)" stroke={INK} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
              <rect x="14" y="164" width="186" height="52" fill={INK} />
              <rect x="10" y="214" width="194" height="5" fill={WOOD} />
              {/* her: bun, saree, pallu, chalk hand */}
              <path d="M56 262 L60 214 Q78 206 96 214 L102 262Z" fill={HP} />
              <path d="M62 216 L98 262 L86 262 L58 228Z" fill={HO} />
              <path d="M62 216 L98 262 M58 228 L86 262" fill="none" strokeWidth={1.2} strokeDasharray="2 3" />
              <path d="M94 216 Q106 202 118 190" fill="none" stroke={SKIN} strokeWidth={7} />
              <circle cx="120" cy="188" r="4.5" fill={SKIN} />
              <rect x="121" y="181" width="7" height="3.5" fill="#fff" strokeWidth={1} />
              <circle cx="78" cy="196" r="13" fill="#2a2a2a" />
              <circle cx="78" cy="208" r="7" fill="#2a2a2a" />
              <path d="M72 206 q6 4 12 0" fill="none" stroke="#fff" strokeWidth={1} opacity={0.6} />
              <circle cx="84" cy="203" r="2.2" fill={HO} strokeWidth={1} />
            </g>
            <T x={138} y={196} size={17} font={SCRAWL} weight={700} fill="#fff">½ + ⅓ = ?</T>
            <path d="M136 204 Q160 200 192 205" fill="none" stroke="#fff" strokeWidth={1.4} strokeLinecap="round" />
          </g>
          {outline(2)}
          <Caption x={14} y={164} w={110} lines={['She never turned.']} size={13} rotate={-2} />
          <g transform="rotate(-6 150 234)">
            <g className={css.sfx} style={ds(2)}>
              <polygon points={burst(150, 234, 58, 38, 11, 0.2)} fill="#fff" stroke={INK} strokeWidth={2} strokeLinejoin="round" filter="url(#wob)" />
              <T x={150} y={230} size={17} font={MK} fill={RED} anchor="middle" halo="#fff">WHO IS</T>
              <T x={150} y={250} size={17} font={MK} fill={RED} anchor="middle" halo="#fff">TALKING?!</T>
            </g>
          </g>
        </g>

        {/* 4. Desk carving with the compass */}
        <g className={css.panel} style={d(3)}>
          <g clipPath="url(#c3)">
            {fill(3, HO)}
            <g filter="url(#wob)" stroke={INK} strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M200 166 Q260 160 300 168 T390 164 M200 196 Q250 190 310 198 T390 190 M200 232 Q270 226 320 234 T390 228" strokeWidth={1.1} opacity={0.6} />
              <ellipse cx="248" cy="212" rx="9" ry="4" strokeWidth={1.1} opacity={0.6} />
              {/* compass from the geometry box */}
              <g transform="rotate(14 352 196)" strokeWidth={2}>
                <circle cx="352" cy="164" r="5" fill="#d9dde6" />
                <path d="M352 158 V150" strokeWidth={3} />
                <path d="M349 168 L336 232 L340 232 L353 169Z" fill="#d9dde6" />
                <path d="M355 168 L368 222 L364 224 L351 170Z" fill="#d9dde6" />
                <path d="M366 222 L367 234" strokeWidth={1.6} />
                <path d="M362 222 L368 214" fill={RED} stroke={INK} strokeWidth={1} />
              </g>
              <path d="M318 236 l6 -4 M322 240 l8 -2 M314 230 l4 -6" stroke="#fff" strokeWidth={1.6} />
            </g>
            <g transform="rotate(-4 270 186)">
              <T x={224} y={182} size={21} font={MK} fill="#fff6e0" halo={INK}>R.K. WAS</T>
              <T x={226} y={205} size={21} font={MK} fill="#fff6e0" halo={INK}>HERE &apos;98</T>
            </g>
          </g>
          {outline(3)}
          <Caption x={210} y={216} w={118} lines={['The compass was', 'never for circles.']} size={13} rotate={-1} />
        </g>

        {/* 5. THE FLICK (big central panel) */}
        <g className={css.panel} style={d(4)}>
          <g clipPath="url(#c4)">
            {fill(4, HY)}
            <rect x="0" y="250" width="390" height="190" fill="url(#dots)" />
            {/* speed lines from the hit */}
            <g stroke={INK} strokeWidth={1.3} opacity={0.55} strokeLinecap="round">
              {Array.from({ length: 22 }, (_, i) => {
                const a = (i / 22) * Math.PI * 2 + 0.1, r0 = 44 + (i % 3) * 8;
                return <line key={i} x1={r1(244 + r0 * Math.cos(a))} y1={r1(338 + r0 * Math.sin(a))} x2={r1(244 + 260 * Math.cos(a))} y2={r1(338 + 260 * Math.sin(a))} />;
              })}
            </g>
            <g filter="url(#wob)" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
              {/* the desk: top-down, edge on the right */}
              <path d="M0 250 H262 L288 440 H0Z" fill={WOOD} />
              <path d="M262 250 L288 440 L298 440 L272 250Z" fill="#a8743f" />
              <path d="M20 300 Q120 292 230 302 M14 392 Q110 384 250 396 M60 414 Q150 408 262 418" fill="none" strokeWidth={1.1} opacity={0.6} />
              <path d="M40 412 Q60 404 80 410" fill="none" strokeWidth={1.2} />
              {/* flicking hand */}
              <path d="M0 404 L40 384 Q50 380 54 388 L60 400 L10 432 L0 432Z" fill="#fff" />
              <path d="M44 384 Q56 368 74 368 L96 366 Q104 366 102 372 Q100 377 92 376 L78 378 Q84 386 76 394 Q64 404 52 398Z" fill={SKIN} />
              <path d="M78 378 Q72 380 68 386" fill="none" strokeWidth={1.4} />
              <path d="M106 352 Q116 360 112 372 M114 346 Q128 358 122 376" fill="none" strokeWidth={1.8} />
            </g>
            <Pen id={myPen} width={150} x={172} y={350} rot={-5} flip />
            {/* Chintu's pen leaving the desk */}
            <g stroke={INK} strokeLinecap="round" fill="none">
              <path d="M262 322 Q300 300 316 294 M266 336 Q306 318 330 318" strokeWidth={1.6} strokeDasharray="6 5" />
              <path d="M346 266 a20 20 0 0 1 22 18 M374 300 a20 20 0 0 1 -16 18" strokeWidth={2} />
            </g>
            <Pen id="pinpoint" width={108} x={338} y={292} rot={-38} />
            {/* Chintu, horrified */}
            <Kid x={346} y={392} s={1} hair="#3a2414" mouth={OH} eyes="wide" hairStyle={2} />
            <path d="M318 372 q-3 6 0 8 q3 -2 0 -8Z M374 368 q-3 6 0 8 q3 -2 0 -8Z" fill="#fff" stroke={INK} strokeWidth={1.4} />
          </g>
          {outline(4)}
          <Caption x={14} y={277} w={226} lines={['Lunch break. Chintu: “Nobody beats me.”']} size={13} rotate={-1} />
          {/* your pen's name tag */}
          <g transform="rotate(-3 150 384)">
            <rect x="110" y="372" width={Math.max(96, 30 + penName.length * 8)} height="22" fill="#fff" stroke={INK} strokeWidth={2} />
            <T x={116} y={388} size={15} font={HEAD}>Your <tspan fill={RED}>{penName}</tspan></T>
            <path d="M130 372 Q128 364 136 358" fill="none" stroke={RED} strokeWidth={2} strokeLinecap="round" />
            <path d="M132 356 l5 1 l-2 5" fill="none" stroke={RED} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <Bubble cx={268} cy={410} rx={46} ry={15} tail={[322, 398]} lines={['My Pinpoint!!']} size={13.5} />
          <g transform="rotate(-11 70 334)">
            <g className={css.sfx} style={ds(4)}>
              <T x={70} y={340} size={34} font={MK} fill={RED} anchor="middle" halo="#fff">FLICK!</T>
            </g>
          </g>
          <g transform="rotate(8 240 330)">
            <g className={css.sfx} style={{ animationDelay: `${4 * STEP + 380}ms` }}>
              <polygon points={burst(240, 328, 40, 24, 12, 0.1)} fill={HO} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" filter="url(#wob)" />
              <T x={240} y={340} size={30} font={MK} fill="#fff" anchor="middle" halo={INK}>TAK!</T>
            </g>
          </g>
        </g>

        {/* 6. Whispers */}
        <g className={css.panel} style={d(5)}>
          <g clipPath="url(#c5)">
            {fill(5, HG)}
            <rect x="0" y="430" width="200" height="120" fill="url(#dots)" />
            <circle cx="160" cy="512" r="18" fill="#9fb4e8" opacity={0.8} />
            <circle cx="24" cy="508" r="16" fill="#9fb4e8" opacity={0.8} />
            <Kid x={62} y={500} s={0.95} hair="#1d1d1d" mouth={GRIN} eyes="side" hairStyle={0} />
            <Kid x={124} y={502} s={0.95} hair="#5a2a10" mouth={OH} eyes="wide" hairStyle={1} flip />
            <path d="M86 506 Q94 498 92 510 Q90 516 84 514Z" fill={SKIN} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
            <path d="M96 494 l6 -3 M97 502 h7" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
          </g>
          {outline(5)}
          <Bubble cx={92} cy={455} rx={74} ry={17} tail={[72, 482]} lines={['Did you SEE that?']} size={15} />
          <Caption x={12} y={526} w={150} lines={['Word travels fast in 6B.']} size={13} rotate={-1} />
        </g>

        {/* 7. The Blacklist, last page of the notebook */}
        <g className={css.panel} style={d(6)}>
          <g clipPath="url(#c6)">
            {fill(6, 'url(#rule)')}
            <line x1="226" y1="420" x2="226" y2="550" stroke="#e38a86" strokeWidth={1.4} />
            {/* the ladder in the margin */}
            <g stroke={INK} strokeWidth={1.6} strokeLinecap="round" filter="url(#wob)">
              <line x1="208" y1="452" x2="206" y2="540" /><line x1="220" y1="452" x2="218" y2="540" />
              {[460, 474, 488, 502, 516, 530].map((y) => <line key={y} x1="207.5" y1={y} x2="219.5" y2={y - 0.5} />)}
            </g>
            <T x={232} y={449} size={16} font={HEAD} fill={RED}>THE BLACKLIST</T>
            <T x={334} y={449} size={13} font={SCRAWL} weight={700}>last page</T>
            {rows.map((r, i) => {
              const y = 464 + i * 13.4;
              if (r === 'gap') return <T key={i} x={240} y={y} size={13} weight={700}>⋮</T>;
              const isNext = nx && r.n === nx.n, done = beaten.has(r.n), top = r.n === 30;
              const full = `#${31 - r.n} ${top ? 'THE PRINCIPAL' : r.name}`;
              const label = full.length > 21 ? full.slice(0, 20) + '…' : full;   // the panel is ~146px wide
              return (
                <g key={i}>
                  {isNext && <rect x="230" y={y - 11} width="146" height="14" fill={HY} opacity={0.9} rx="3" />}
                  <T x={234} y={y} size={13} weight={top || isNext ? 700 : 400} fill={top ? RED : INK}>{label}{isNext && label.length <= 15 ? (r.n === 1 ? '  ← start' : '  ← next') : ''}</T>
                  {done && <line x1="232" y1={y - 4} x2={236 + label.length * 6.4} y2={y - 5} stroke={RED} strokeWidth={1.8} strokeLinecap="round" />}
                </g>
              );
            })}
          </g>
          {outline(6)}
        </g>

        {/* 8. MEANWHILE… Class 10 (the eyes) */}
        <g className={css.panel} style={d(7)}>
          <g clipPath="url(#c7)">
            {fill(7, SKIN)}
            <rect x="0" y="540" width="390" height="90" fill="url(#dotsBig)" />
            <g filter="url(#wob)" stroke={INK} strokeLinejoin="round" strokeLinecap="round">
              <path d="M190 540 H390 V560 L370 566 L350 558 L326 568 L300 560 L276 568 L252 559 L228 566 L206 558 L190 562Z" fill="#1d1d1d" strokeWidth={2} />
              {[248, 334].map((cx, k) => (
                <g key={cx}>
                  <path d={`M${cx - 30} 597 Q${cx} 579 ${cx + 30} 595 Q${cx} 609 ${cx - 30} 597Z`} fill="#fff" strokeWidth={2.2} />
                  <circle cx={cx + (k ? -6 : -8)} cy="595" r="8.5" fill={INK} strokeWidth={0} />
                  <circle cx={cx + (k ? -6 : -8)} cy="595" r="3.6" fill="#111" strokeWidth={0} />
                  <circle cx={cx + (k ? -3 : -5)} cy="592" r="2" fill="#fff" strokeWidth={0} />
                  <path d={k ? `M${cx - 30} 584 L${cx + 32} 574` : `M${cx - 32} 574 L${cx + 30} 584`} strokeWidth={5} fill="none" />
                  <path d={`M${cx - 24} 609 Q${cx} 616 ${cx + 24} 607`} strokeWidth={1.3} fill="none" />
                </g>
              ))}
            </g>
          </g>
          {outline(7)}
          <Bubble cx={104} cy={596} rx={86} ry={21} tail={[206, 594]} lines={['A new kid beat Chintu?', 'Let him come.']} size={13.5} />
          <Caption x={14} y={547} w={172} lines={['MEANWHILE… CLASS 10']} size={13.5} fill={HY} rotate={-2} />
        </g>
      </svg>

      {/* 9. How to climb */}
      <div key={`c${run}`} className={`${css.climb} ${css.panel}`} style={d(8)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <polygon points="0,4 100,0 100,100 0,100" fill="#fff" stroke={INK} strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <div className={css.climbHead}>HOW TO CLIMB <small>(from the bottom of the list)</small></div>
        {nx ? (
          <>
            <div className={css.next}>
              Next: <b>#{31 - nx.n} {nx.name}</b> needs <b className="red">★{need}</b> notoriety. You have <b>★{s.notoriety}</b>.
            </div>
            <div className={css.barRow}>
              <div className={css.bar}><i style={{ width: `${Math.round(pct * 100)}%` }} /></div>
              {ready ? <Link href="/blacklist" className={css.go}>Fight! →</Link> : <span>{Math.round(pct * 100)}%</span>}
            </div>
          </>
        ) : (
          <div className={css.next}>All 30 names crossed out. <b>The Principal</b> has been seen in the canteen queue, like a normal person.</div>
        )}
        <div className={css.rows}>
          <Link href="/xo" className={css.r}><b className={css.tag} style={{ background: HP }}>X · O</b><span>Get <b>★</b>: a draw on Hard = <b>+★40</b>, a win on Medium = <b>+★25</b>.</span></Link>
          <Link href="/odd-or-even" className={css.r}><b className={css.tag} style={{ background: HG }}>Odd or Even</b><span>Get <b>₹</b> (a win ≈ <b>₹20+</b>) → buy better pens. You have ₹{s.money}.</span></Link>
          <Link href="/paper-toss" className={css.r}><b className={css.tag} style={{ background: HO }}>Paper Toss</b><span>Get <b>⚙</b> → tune your pen at the Pen Hospital. You have ⚙{parts}.</span></Link>
          <Link href="/blacklist" className={css.r}><b className={css.tag} style={{ background: HY }}>Pen Fight</b><span>Win a fight → draw a chit → maybe win <b>their pen</b>.</span></Link>
        </div>
      </div>

      <div className={css.cta}>
        <Link href="/" className="btn solid">Open my notebook →</Link>
        <button type="button" className={css.again} onClick={() => { setRun((n) => n + 1); window.scrollTo({ top: 0 }); }}>Read again</button>
      </div>
    </div>
  );
}
