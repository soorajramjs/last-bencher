'use client';
import { useState } from 'react';
import Shell from '@/components/Shell';
import { PenCard } from '@/components/PenArt';
import { useSave, updateSave } from '@/lib/save';
import { PEN, PENS, TUNING, tuneCost } from '@/lib/pens';

export default function PencilBox() {
  const s = useSave();
  const owned = PENS.filter((p) => s.owned[p.id]);
  const [sel, setSel] = useState<string | null>(null);
  const cur = sel && s.owned[sel] ? sel : s.equipped;
  const pen = PEN[cur], tune = s.owned[cur];

  const upgrade = (k: keyof typeof tune) => {
    const lvl = tune[k]; if (lvl >= 3) return;
    const c = tuneCost(lvl);
    if (s.parts[k] < c.parts || s.money < c.money) return;
    updateSave((d) => { d.parts[k] -= c.parts; d.money -= c.money; d.owned[cur][k] = lvl + 1; });
  };

  return (
    <Shell back="/" title="Index">
      <div className="h" style={{ fontSize: 32 }}>My <span className="hl">pencil box</span></div>
      <div className="small pencil">{owned.length} / 66 pens. Tap a pen to see it; equip it for Pen Fight; tune it at the Pen Hospital.</div>

      <div className="row" style={{ alignItems: 'flex-start', marginTop: 12, gap: 12 }}>
        <div style={{ width: 160, flex: 'none' }}><PenCard pen={pen} tune={tune} /></div>
        <div className="grow small" style={{ lineHeight: 1.3 }}>
          <div className="h" style={{ fontSize: 20 }}>{pen.name}</div>
          <div className="pencil">{pen.type}{pen.special ? ` · special: ${pen.special}` : ''}</div>
          <div style={{ marginTop: 6 }}>{cur === s.equipped ? <span className="hl g">Equipped for Pen Fight</span>
            : <button className="btn solid" onClick={() => updateSave((d) => { d.equipped = cur; })}>Equip</button>}</div>
        </div>
      </div>

      <div className="hbox" style={{ marginTop: 14, padding: '8px 12px' }}>
        <div className="h" style={{ fontSize: 20 }}>Pen Hospital: tuning</div>
        <div className="tiny pencil">Each level costs tuning parts (from Paper Toss) + a little ₹.</div>
        {TUNING.map((t) => {
          const lvl = tune[t.key], c = tuneCost(lvl), can = lvl < 3 && s.parts[t.key] >= c.parts && s.money >= c.money;
          return (
            <div key={t.key} className="row" style={{ marginTop: 8, alignItems: 'center' }}>
              <div className="grow">
                <b>{t.name}</b> <span className="red">{'●'.repeat(lvl)}{'○'.repeat(3 - lvl)}</span>
                <div className="tiny">{t.what}</div>
                <div className="tiny pencil">You have {s.parts[t.key]} {t.name.toLowerCase()}</div>
              </div>
              <button className={`btn ${can ? 'yellow' : 'off'}`} style={{ fontSize: 15, padding: '2px 10px' }} disabled={!can} onClick={() => upgrade(t.key)}>
                {lvl >= 3 ? 'Max' : `${c.parts} part${c.parts > 1 ? 's' : ''} + ₹${c.money}`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="h" style={{ fontSize: 22, marginTop: 16 }}>All my pens</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12, marginTop: 6 }}>
        {owned.map((p) => <PenCard key={p.id} pen={p} tune={s.owned[p.id]} selected={p.id === cur} onClick={() => setSel(p.id)} />)}
      </div>
    </Shell>
  );
}
