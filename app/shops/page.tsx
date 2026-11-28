'use client';
import { useState } from 'react';
import Shell from '@/components/Shell';
import { PenCard } from '@/components/PenArt';
import { useSave, updateSave } from '@/lib/save';
import { PENS, PLACES, PlaceId } from '@/lib/pens';

// Daily stock: each shop shows a rotating handful of its pens.
function dailyStock(place: PlaceId) {
  const all = PENS.filter((p) => p.place === place);
  const day = Math.floor(Date.now() / 86400000);
  let seed = day * 31 + place.length * 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const shuffled = [...all].sort(() => rnd() - 0.5);
  return place === 'gate' ? all : shuffled.slice(0, Math.min(6, all.length));
}

export default function Shops() {
  const s = useSave();
  const [at, setAt] = useState<PlaceId>('gate');
  const unlocked = (id: PlaceId) => s.beaten.length >= (PLACES.find((p) => p.id === id)!.unlockAfter);
  const place = PLACES.find((p) => p.id === at)!;
  const visited = s.places.includes(at);

  const travel = () => {
    if (s.money < place.travel) return;
    updateSave((d) => { d.money -= place.travel; d.places.push(at); });
  };
  const buy = (id: string, price: number) => {
    if (s.money < price || s.owned[id]) return;
    updateSave((d) => { d.money -= price; d.owned[id] = { tape: 0, band: 0, coins: 0, clip: 0 }; });
  };

  return (
    <Shell back="/" title="Index">
      <div className="h" style={{ fontSize: 32 }}>Shops &amp; <span className="hl o">travel</span></div>
      <div className="small pencil">Stock changes every day. Better shops unlock as you climb the Blacklist; the first trip costs a bus or train ticket.</div>

      <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
        {PLACES.map((p) => (
          <button key={p.id} className={`btn ${at === p.id ? 'yellow' : ''} ${unlocked(p.id) ? '' : 'off'}`} style={{ fontSize: 15, padding: '2px 10px' }}
            onClick={() => setAt(p.id)}>{p.name}{!unlocked(p.id) ? ` · after ${p.unlockAfter} wins` : ''}</button>
        ))}
      </div>

      <div className="chit yellow" style={{ marginTop: 12, transform: 'rotate(-.8deg)' }}>
        <span className="tape" />
        <div className="h" style={{ fontSize: 20 }}>{place.name}</div>
        <div className="small">{place.blurb}</div>
      </div>

      {!unlocked(at) ? (
        <div className="small red" style={{ marginTop: 12 }}>Locked. Beat {place.unlockAfter} Blacklist names to unlock (you've beaten {s.beaten.length}).</div>
      ) : !visited && place.travel > 0 ? (
        <div style={{ marginTop: 12 }}>
          <div className="small">Ticket: <b>₹{place.travel}</b> (one-time)</div>
          <button className={`btn solid ${s.money < place.travel ? 'off' : ''}`} style={{ marginTop: 6 }} disabled={s.money < place.travel} onClick={travel}>Travel there</button>
          {s.money < place.travel && <div className="tiny red" style={{ marginTop: 4 }}>Earn pocket money in Odd or Even.</div>}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12, marginTop: 12 }}>
          {dailyStock(at).map((p) => {
            const have = !!s.owned[p.id], can = !have && s.money >= p.price;
            return (
              <PenCard key={p.id} pen={p} footer={
                <div style={{ marginTop: 6 }}>
                  {have ? <span className="hl g">In your box</span>
                    : <button className={`btn ${can ? 'solid' : 'off'}`} style={{ fontSize: 15, padding: '2px 10px', width: '100%' }} disabled={!can} onClick={() => buy(p.id, p.price)}>
                        {p.price === 0 ? 'Free' : `Buy ₹${p.price}`}</button>}
                </div>} />
            );
          })}
        </div>
      )}
    </Shell>
  );
}
