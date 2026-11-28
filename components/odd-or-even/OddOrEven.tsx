'use client';
import { useEffect, useRef, useState } from 'react';
import Shell from '@/components/Shell';
import { useSave, updateSave, addMoney } from '@/lib/save';
import { TossView, Match, Break, End, VP } from './Views';
import { OE_CSS } from './styles';
import {
  G, Fmt, Diff, Inn, Result, FORMATS, DIFFS, newGame, playBall, advance, favourite, rnd,
} from './engine';

const REVEAL_MS = 1100;
const CLOCK_MS = 1500;

function payout(r: Result) {
  addMoney(r.money);
  updateSave((s) => {
    s.notoriety = Math.max(0, s.notoriety + r.noto);
    const o = s.records.oddEven;
    o.best = Math.max(o.best, r.yourRuns);
    o.matches += 1;
    if (r.outcome === 'win') o.wins += 1;
  });
}

export default function OddOrEven({ fontClass = '' }: { fontClass?: string }) {
  const save = useSave();
  const [g, setG] = useState<G>(() => newGame());
  const ref = useRef(g);
  const commit = (next: G) => {
    if (next.result && !ref.current.result) payout(next.result);
    ref.current = next; setG(next);
  };
  const act = useRef((n: number, timeout = false) => { if (ref.current.phase === 'live') commit(playBall(ref.current, n, timeout)); });

  // shot clock: a random hand comes out if you freeze
  useEffect(() => {
    if (g.phase !== 'live') return;
    const t = setTimeout(() => act.current(rnd(), true), CLOCK_MS);
    return () => clearTimeout(t);
  }, [g.phase, g.key]);
  // reveal pause before the next ball / innings / result
  useEffect(() => {
    if (g.phase !== 'reveal') return;
    const t = setTimeout(() => commit(advance(ref.current)), REVEAL_MS);
    return () => clearTimeout(t);
  }, [g.phase, g.key]);

  const I: Inn | undefined = g.inns[g.cur];
  const youBat = I?.bat === 'you';
  const f = FORMATS[g.fmt];
  const rec = save.records.oddEven;
  const fav = favourite(g.picks);
  const ticker = [
    `Highest innings ${rec.best}`, `Matches ${rec.matches}`, `Wins ${rec.wins}`,
    fav ? `Your favourite number: ${fav.n} (${fav.pct}%)` : 'The bowler is watching your hand',
    `${f.name} · ${DIFFS[g.diff].name}`, 'Pocket money buys and tunes pens for Pen Fight',
  ].join('  ·  ');

  const tv = (body: React.ReactNode, chan = 'Star Bench · Hand Cricket') => (
    <div className={`oe-tv ${fontClass}`}>
      <div className="oe-chan">{chan}</div>
      <div className="oe-bug"><span className="lg">LBTV</span><span className="lv"><i>●</i> LIVE</span></div>
      {body}
      <div className="oe-sub">&ldquo;{g.line}&rdquo;</div>
      <div className="oe-ticker"><span className="tag">Stats</span><span className="run"><span>{ticker}</span></span></div>
    </div>
  );

  return (
    <Shell back="/" title="Odd or Even" paper={false} wide style={{ background: '#16391a' }}>
      <style>{OE_CSS}</style>
      {g.phase === 'start' && tv(<Start g={g} setG={commit} rec={rec} />)}
      {(g.phase === 'call' || g.phase === 'tpick' || g.phase === 'tres') && tv(<TossView g={g} setG={commit} />, 'The Toss · Live')}
      {g.phase === 'ready' && I && tv(<Break g={g} setG={commit} />, `LBTV · ${f.name} · Innings break`)}
      {(g.phase === 'live' || g.phase === 'reveal' || g.phase === 'review') && I &&
        tv(<Match g={g} I={I} youBat={youBat} act={(n) => act.current(n)} setG={commit} />, `LBTV · ${f.name} · Innings ${g.cur + 1}`)}
      {g.phase === 'end' && tv(<End g={g} setG={commit} />, 'Match Summary')}
    </Shell>
  );
}


function Start({ g, setG, rec }: VP & { rec: { best: number; matches: number; wins: number } }) {
  return (
    <>
      <div style={{ marginTop: 6 }}>
        <div className="oe-title">Hand<br /><span>Cricket</span></div>
        <div className="oe-kicker">Odd or even · live from the last bench</div>
      </div>
      <div className="oe-panel">
        <div className="hd">Format</div>
        {(Object.keys(FORMATS) as Fmt[]).map((k) => (
          <button key={k} className={`oe-opt ${g.fmt === k ? 'on' : ''}`} onClick={() => setG({ ...g, fmt: k })}>
            {FORMATS[k].name}<small>{FORMATS[k].blurb}</small>
          </button>
        ))}
      </div>
      <div className="oe-panel">
        <div className="hd">Bowler</div>
        {(Object.keys(DIFFS) as Diff[]).map((k) => (
          <button key={k} className={`oe-opt ${g.diff === k ? 'on' : ''}`} onClick={() => setG({ ...g, diff: k })}>
            {DIFFS[k].name}<small>{DIFFS[k].blurb}</small>
          </button>
        ))}
      </div>
      <div className="oe-row">
        <button className="oe-btn oe-g" style={{ fontSize: 20, padding: '12px 0' }}
          onClick={() => setG({ ...g, phase: 'call', line: 'Captains in the middle. Call it: odd or even?' })}>Go to the toss</button>
      </div>
      <div className="oe-mid oe-strip" style={{ display: 'flex', marginTop: 12 }}>
        <span className="oe-n" style={{ flex: 1 }}>Best {rec.best}</span><span className="oe-w" style={{ flex: 1 }}>Played {rec.matches}</span><span className="oe-g" style={{ flex: 1 }}>Won {rec.wins}</span>
      </div>
    </>
  );
}

