'use client';
import { Suspense, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import PinkSlip from '@/components/pen-fight/PinkSlip';
import { PenCard } from '@/components/PenArt';
import { useSave, updateSave, getSave } from '@/lib/save';
import { PEN, tunedDef } from '@/lib/pens';
import { level as getLevel } from '@/lib/levels';
import type { MatchResult } from '@/components/pen-fight/PenFightGame';
import ShareWin from '@/components/ShareWin';

const PenFightGame = dynamic(() => import('@/components/pen-fight/PenFightGame'), { ssr: false });

export default function Page() {
  return <Suspense fallback={null}><PenFight /></Suspense>;
}

function PenFight() {
  const q = useSearchParams();
  const router = useRouter();
  const s = useSave();
  const lvlN = Number(q.get('level') || 0);
  const free = !lvlN;
  const L = lvlN ? getLevel(lvlN) : null;
  const myId = free ? (q.get('me') || s.equipped) : s.equipped;
  const themId = free ? (q.get('them') || 'natraj') : L!.pen;
  const twist = free ? (q.get('twist') || 'plain') : L!.twist;
  const cpu = (free ? (q.get('cpu') || 'medium') : L!.cpu) as any;
  const target = Number(q.get('beat') || 0); // a friend's flick count to beat

  const [stage, setStage] = useState<'intro' | 'play' | 'result' | 'slip'>('intro');
  const [res, setRes] = useState<{ r: MatchResult; money: number; noto: number; stars: number; first: boolean } | null>(null);
  const [key, setKey] = useState(0);

  if (!PEN[themId] || (!free && !L)) return <Shell back="/blacklist" title="Blacklist"><p>That rival doesn&apos;t exist.</p></Shell>;
  const myPen = PEN[myId] || PEN['use-and-throw'];
  const me = tunedDef(myPen, s.owned[myPen.id]);
  const them = tunedDef(PEN[themId]);
  const themName = free ? (q.get('name') || 'Computer') : L!.name;
  const locked = !free && s.notoriety < L!.need && !s.beaten.includes(L!.n);

  const finish = (r: MatchResult) => {
    const before = getSave();
    const first = !!L && !before.beaten.includes(L.n);
    let money = 0, noto = 0, stars = 0;
    if (r.won) {
      stars = 1 + (r.score[1] === 0 ? 1 : 0) + (r.score[1] === 0 && r.flicks <= 12 ? 1 : 0);
      money = free ? 10 : first ? L!.reward : Math.round(L!.reward / 3);
      noto = free ? 5 : first ? 20 + L!.n * 5 : 10;
    } else money = 5;
    updateSave((d) => {
      d.money += money; d.notoriety += noto;
      if (L && r.won) { if (!d.beaten.includes(L.n)) d.beaten.push(L.n); d.stars[L.n] = Math.max(d.stars[L.n] || 0, stars); }
    });
    setRes({ r, money, noto, stars, first });
    // Every Blacklist win gives the 5-chit draw until you've won that rival's pen.
    const slipPending = !!L && r.won && !before.bossDraws[L.n] && !before.owned[L.pen];
    setStage(slipPending ? 'slip' : 'result');
  };

  if (stage === 'slip' && L) {
    return <Shell back="/blacklist" title="Blacklist" tabs={false}>
      <PinkSlip penId={L.pen} lvl={L.n} onDone={(got) => { if (got) updateSave((d) => { d.bossDraws[L.n] = true; }); setStage('result'); }} />
    </Shell>;
  }

  if (stage === 'play') {
    return (
      <div className="paper" style={{ minHeight: '100dvh', paddingTop: 8 }}>
        <div style={{ padding: '0 12px 6px' }}><Link href={free ? '/free-play' : '/blacklist'} className="h">← quit</Link></div>
        <PenFightGame key={key} me={me} them={them} meName={myPen.name} themName={themName} twist={twist} cpu={cpu} onEnd={finish} />
      </div>
    );
  }

  if (stage === 'result' && res) {
    return (
      <Shell back={free ? '/free-play' : '/blacklist'} title={free ? 'Free play' : 'Blacklist'}>
        <div className={`h ${res.r.won ? '' : 'red'}`} style={{ fontSize: 40, lineHeight: 1, transform: 'rotate(-2deg)' }}>{res.r.won ? `${themName} crossed out!` : 'Lost this one.'}</div>
        <div style={{ fontSize: 18, marginTop: 6 }}>Final score <b>{res.r.score[0]} – {res.r.score[1]}</b> in {res.r.flicks} flicks{res.r.heatVoids ? ` · ${res.r.heatVoids} round(s) voided by Ma'am` : ''}</div>
        {res.r.won && L && <div className="red" style={{ fontSize: 28 }}>{'★'.repeat(res.stars)}{'☆'.repeat(3 - res.stars)}</div>}
        {target > 0 && <div className="hbox h" style={{ padding: '6px 12px', marginTop: 8, fontSize: 20, background: res.r.won && res.r.flicks < target ? 'var(--hg)' : '#fff' }}>
          {res.r.won && res.r.flicks < target ? `You beat your friend's ${target} flicks!` : res.r.won ? `Your friend did it in ${target}. So close: try again.` : `Your friend did it in ${target} flicks. Try again.`}</div>}
        <div className="chit yellow" style={{ marginTop: 12 }}>
          <span className="tape" />
          <div>+₹{res.money} pocket money{res.noto ? ` · +★${res.noto} notoriety` : ''}</div>
          {!res.r.won && <div className="small">Tip: tune your pen with parts from Paper Toss, or buy a heavier one with Odd or Even money.</div>}
          {res.r.won && L && !res.first && <div className="small">Rematch rewards are smaller. The next name is waiting.</div>}
        </div>
        {res.r.won && <ShareWin rival={themName} flicks={res.r.flicks} myPen={myPen.name}
          challenge={`/pen-fight?me=${myPen.id}&them=${themId}&twist=${twist}&cpu=${cpu}&name=${encodeURIComponent(themName)}&beat=${res.r.flicks}`} />}
        <div className="row" style={{ marginTop: 16, flexWrap: 'wrap' }}>
          <button className="btn solid" onClick={() => { setKey((k) => k + 1); setStage('play'); }}>Play again</button>
          <button className="btn" onClick={() => router.push(free ? '/free-play' : '/blacklist')}>{free ? 'Change pens' : 'Back to the Blacklist'}</button>
        </div>
      </Shell>
    );
  }

  // intro / pre-match card face-off
  const tip = (() => {
    const a = me, b = them;
    if (b.mass < a.mass * 0.8) return `${them.name} is lighter (${b.mass} g vs ${a.mass} g): a clean hit sends it far.`;
    if (b.mass > a.mass * 1.25) return `${them.name} is heavier (${b.mass} g vs ${a.mass} g): it's hard to push, so aim for the edge, not power.`;
    if (b.barrel === 'round' && b.clip !== 'cap') return `${them.name} is round with no clip: hit it side-on and it rolls.`;
    return 'Evenly matched. Soft flicks keep Ma\'am calm.';
  })();
  return (
    <Shell back={free ? '/free-play' : '/blacklist'} title={free ? 'Free play' : 'Blacklist'}>
      {target > 0 && <div className="chit yellow" style={{ marginBottom: 10, transform: 'rotate(-1deg)' }}><span className="tape" /><b>A friend challenged you!</b> They knocked {themName}&apos;s pen off in <b>{target}</b> flicks with the {myPen.name}. Same desk, same pens. Do it in fewer.</div>}
      <div className="h" style={{ fontSize: 30, lineHeight: 1 }}>{target > 0 ? 'Challenge' : free ? 'Free play' : `#${31 - L!.n} ${L!.name}`}</div>
      {!free && <div className="small pencil">Class {L!.cls} · {L!.style}{L!.boss ? ' · BOSS' : ''}{s.owned[L!.pen] ? '' : ` · win → 5-chit draw for their ${PEN[L!.pen].name}`}</div>}
      {!free && <div className="chit yellow small" style={{ marginTop: 8, display: 'inline-block', transform: 'rotate(-2deg)' }}>“{L!.taunt}”</div>}
      <div className="row" style={{ marginTop: 14, alignItems: 'flex-start', gap: 10 }}>
        <div className="grow"><div className="small h">You</div><PenCard pen={myPen} tune={s.owned[myPen.id]} /></div>
        <div className="h red" style={{ fontSize: 28, alignSelf: 'center' }}>vs</div>
        <div className="grow"><div className="small h">{themName}</div><PenCard pen={PEN[themId]} /></div>
      </div>
      <div className="hbox small" style={{ padding: '8px 12px', marginTop: 12 }}><b>Card tip:</b> {tip}</div>
      <div className="small pencil" style={{ marginTop: 8 }}>Best of 3 rounds. Loud flicks fill Ma&apos;am&apos;s heat bar; if it fills, the round is void.</div>
      {locked ? (
        <div className="small red" style={{ marginTop: 12 }}>Needs ★{L!.need} notoriety. Earn it in X · O.</div>
      ) : (
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn solid" onClick={() => setStage('play')}>Start match</button>
          <Link className="btn" href="/pencil-box">Change pen</Link>
        </div>
      )}
    </Shell>
  );
}
