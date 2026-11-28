'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import { PenCard } from '@/components/PenArt';
import { useSave } from '@/lib/save';
import { PENS, PEN } from '@/lib/pens';

const TWISTS = [
  ['plain', 'Plain desk'], ['c6', 'Eraser + sharpener'], ['c7', 'Ink spill + dents'],
  ['c8', 'Ceiling fan'], ['c9', 'Ruler + geometry box'], ['c10', 'Farewell clutter'],
] as const;

export default function FreePlay() {
  const s = useSave();
  const router = useRouter();
  const owned = PENS.filter((p) => s.owned[p.id]);
  const [me, setMe] = useState<string>(s.equipped);
  const [them, setThem] = useState('natraj');
  const [twist, setTwist] = useState('plain');
  const [cpu, setCpu] = useState('medium');
  const seen = PENS.filter((p) => !p.boss || s.owned[p.id]);
  const myId = s.owned[me] ? me : s.equipped;

  return (
    <Shell back="/" title="Index">
      <div className="h" style={{ fontSize: 32 }}>Free <span className="hl">play</span></div>
      <div className="small pencil">Any of your pens vs any pen. Good for test-driving before you buy. Pays a little.</div>

      <div className="h" style={{ fontSize: 20, marginTop: 12 }}>Your pen</div>
      <select className="btn" style={{ fontSize: 16, width: '100%' }} value={myId} onChange={(e) => setMe(e.target.value)}>
        {owned.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.mass} g)</option>)}
      </select>
      <div className="h" style={{ fontSize: 20, marginTop: 10 }}>Computer&apos;s pen</div>
      <select className="btn" style={{ fontSize: 16, width: '100%' }} value={them} onChange={(e) => setThem(e.target.value)}>
        {seen.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.mass} g){s.owned[p.id] ? '' : ' · not owned'}</option>)}
      </select>
      <div className="row" style={{ marginTop: 10, gap: 10 }}>
        <div className="grow"><PenCard pen={PEN[myId]} tune={s.owned[myId]} /></div>
        <div className="h red" style={{ fontSize: 24 }}>vs</div>
        <div className="grow"><PenCard pen={PEN[them]} /></div>
      </div>
      <div className="h" style={{ fontSize: 20, marginTop: 12 }}>Desk</div>
      <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
        {TWISTS.map(([k, n]) => <button key={k} className={`btn ${twist === k ? 'yellow' : ''}`} style={{ fontSize: 14, padding: '2px 10px' }} onClick={() => setTwist(k)}>{n}</button>)}
      </div>
      <div className="h" style={{ fontSize: 20, marginTop: 12 }}>Computer level</div>
      <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
        {['easy', 'medium', 'hard', 'topper'].map((k) => <button key={k} className={`btn ${cpu === k ? 'yellow' : ''}`} style={{ fontSize: 14, padding: '2px 10px' }} onClick={() => setCpu(k)}>{k}</button>)}
      </div>
      <button className="btn solid" style={{ marginTop: 16 }} onClick={() => router.push(`/pen-fight?me=${myId}&them=${them}&twist=${twist}&cpu=${cpu}`)}>Start</button>
    </Shell>
  );
}
