'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Shell from '@/components/Shell';
import { PenArt } from '@/components/PenArt';
import { useSave } from '@/lib/save';
import { PENS, PLACES } from '@/lib/pens';
import { penStats, bars } from '@/lib/penStats';

const FILTERS = [
  { k: 'all', n: 'All 66' }, { k: 'mine', n: 'In my box' }, { k: 'gate', n: 'Gate shop' }, { k: 'local', n: 'Stationery' },
  { k: 'town', n: 'Town' }, { k: 'city', n: 'City' }, { k: 'fair', n: 'Fair' }, { k: 'boss', n: 'Boss pens' },
];

const LINES = [
  'Tested on a real school desk. Allegedly.', 'Approved by the back row.', 'Ma\'am confiscated three of these.',
  'Smells faintly of tiffin.', 'Lab-tested. The lab was the last bench.', 'Survived two exam seasons.',
];

export default function Showcase() {
  const s = useSave();
  const [f, setF] = useState('all');
  const list = useMemo(() => PENS.filter((p) => f === 'all' ? true : f === 'mine' ? !!s.owned[p.id] : f === 'boss' ? p.place === 'boss' : p.place === f), [f, s.owned]);
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);

  useEffect(() => { track.current?.scrollTo({ left: 0 }); setI(0); }, [f]);
  const onScroll = () => { const el = track.current; if (el) setI(Math.round(el.scrollLeft / el.clientWidth)); };
  const go = (d: number) => { const el = track.current; if (el) el.scrollBy({ left: d * el.clientWidth, behavior: 'smooth' }); };

  return (
    <Shell back="/" title="Index">
      <div className="h" style={{ fontSize: 32, lineHeight: 1 }}>Pen <span className="hl p">Showcase</span></div>
      <div className="small pencil">Window-shopping, like we did outside the stationery shop. Swipe through every pen and see its physics.</div>

      <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
        {FILTERS.map((x) => <button key={x.k} className={`btn ${f === x.k ? 'yellow' : ''}`} style={{ fontSize: 14, padding: '1px 9px' }} onClick={() => setF(x.k)}>{x.n}</button>)}
      </div>

      {list.length === 0 ? <p className="small red" style={{ marginTop: 14 }}>Nothing here yet.</p> : (
        <>
          <div className="row" style={{ justifyContent: 'space-between', marginTop: 12 }}>
            <button className="btn" onClick={() => go(-1)} disabled={i <= 0} aria-label="Previous pen">‹</button>
            <span className="h" style={{ fontSize: 18 }}>{Math.min(i + 1, list.length)} / {list.length}</span>
            <button className="btn" onClick={() => go(1)} disabled={i >= list.length - 1} aria-label="Next pen">›</button>
          </div>
          <div ref={track} onScroll={onScroll} style={{ display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory', gap: 0, marginTop: 8, scrollbarWidth: 'none' }}>
            {list.map((p, idx) => {
              const st = penStats(p), b = bars(st, p), owned = !!s.owned[p.id];
              const where = p.place === 'boss' ? 'Pink slip only (beat their owner)' : `${PLACES.find((x) => x.id === p.place)?.name} · ₹${p.price}`;
              return (
                <div key={p.id} style={{ flex: '0 0 100%', scrollSnapAlign: 'center', padding: '0 4px' }}>
                  <div className={`pcard ${p.rare ? 'rare' : ''} ${p.boss ? 'boss' : ''}`}>
                    <div className="top"><b style={{ fontSize: 22 }}>{p.name}</b><span className="small">{owned ? 'OWNED' : p.boss ? 'BOSS' : p.rare ? 'RARE' : ''}</span></div>
                    <div className="art" style={{ height: 96, background: 'repeating-linear-gradient(180deg, transparent 0 23px, #e6edf8 23px 24px)' }}>
                      <div style={{ transform: 'rotate(-8deg)' }}><PenArt pen={p} width={250} /></div>
                    </div>
                    <div style={{ padding: '6px 10px 10px' }}>
                      <div className="small pencil">{p.type} · {p.length} cm · {p.mass} g · {(p.radius * 20).toFixed(0)} mm thick</div>
                      {b.map((x) => (
                        <div key={x.k} style={{ marginTop: 6 }}>
                          <div className="row small" style={{ justifyContent: 'space-between' }}><b>{x.k}</b><span className="scrawl" style={{ fontSize: 17 }}>{x.note}</span></div>
                          <div style={{ height: 12, border: '2px solid var(--ink)', borderRadius: 7, background: '#fff', overflow: 'hidden' }}>
                            <div style={{ width: `${x.v}%`, height: '100%', background: 'repeating-linear-gradient(-45deg, var(--hy) 0 6px, #ffe27a 6px 10px)', borderRight: '2px solid var(--ink)' }} />
                          </div>
                        </div>
                      ))}
                      <div className="chit yellow small" style={{ marginTop: 10, transform: 'rotate(-.6deg)' }}>
                        <b>Lab notes:</b> {st.roll}. Half-power slide ≈ {st.half.toFixed(0)} cm. Momentum at full flick {Math.round(st.momentum)} g·cm/s.
                        {p.special ? <> Special: <b>{p.special}</b>.</> : null}
                        <div className="tiny pencil" style={{ marginTop: 2 }}>{LINES[idx % LINES.length]}</div>
                      </div>
                      <div className="small" style={{ marginTop: 8 }}>Where: <b>{where}</b></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="tiny pencil" style={{ marginTop: 8 }}>Numbers come from the same physics the game runs. <Link href="/science" style={{ textDecoration: 'underline' }}>How we worked them out →</Link></div>
        </>
      )}
    </Shell>
  );
}
