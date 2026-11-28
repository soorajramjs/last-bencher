'use client';
import { useMemo, useState } from 'react';
import { PenArt } from '@/components/PenArt';
import { PEN } from '@/lib/pens';
import { updateSave } from '@/lib/save';

type Prize = { kind: 'pen' | 'money' | 'parts' | 'notoriety' | 'lucky'; label: string; apply: () => void };

// NFS-style pink slip: 5 folded chits, one hides the boss's pen. The other four flip after your pick.
export default function PinkSlip({ penId, lvl = 6, rig = false, onDone }: { penId: string; lvl?: number; rig?: boolean; onDone: (gotPen: boolean) => void }) {
  const cash = 30 + lvl * 8, noto = 40 + lvl * 6, parts = lvl >= 12 ? 2 : 1;
  const pen = PEN[penId];
  const prizes = useMemo<Prize[]>(() => {
    const list: Prize[] = [
      { kind: 'pen', label: `${pen.name}!`, apply: () => updateSave((s) => { s.owned[penId] = { tape: 0, band: 0, coins: 0, clip: 0 }; }) },
      { kind: 'money', label: `₹${cash}`, apply: () => updateSave((s) => { s.money += cash; }) },
      { kind: 'parts', label: `Tape grip ×${parts}`, apply: () => updateSave((s) => { s.parts.tape += parts; }) },
      { kind: 'notoriety', label: `★${noto} notoriety`, apply: () => updateSave((s) => { s.notoriety += noto; }) },
      { kind: 'lucky', label: 'Coins ×1 + clip ×1', apply: () => updateSave((s) => { s.parts.coins += 1; s.parts.clip += 1; }) },
    ];
    return list.sort(() => Math.random() - 0.5);
  }, [pen.name, penId, cash, noto, parts]);
  const [pick, setPick] = useState<number | null>(null);

  const choose = (i: number) => {
    if (pick !== null) return;
    if (rig) { const k = prizes.findIndex((x) => x.kind === 'pen'); if (k !== i) { const t = prizes[i]; prizes[i] = prizes[k]; prizes[k] = t; } } // first run: always lucky
    setPick(i); prizes[i].apply();
  };
  const got = pick !== null && prizes[pick].kind === 'pen';

  return (
    <div style={{ padding: '10px 16px 90px', textAlign: 'center' }}>
      <div className="h red" style={{ fontSize: 34, lineHeight: 1, transform: 'rotate(-2deg)' }}>Crossed off the Blacklist!</div>
      <div style={{ fontSize: 17, marginTop: 4 }}>Pick a chit. One of them is <span className="hl">{pen.name}</span>.</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 18 }}>
        {prizes.map((p, i) => {
          const open = pick !== null;
          const mine = pick === i;
          return (
            <button key={i} onClick={() => choose(i)} style={{
              height: 110, border: '2.4px solid var(--ink)', borderRadius: 6, background: open ? (mine ? '#fff69a' : '#fff') : '#fff',
              transform: `rotate(${[-6, 3, 7, -3, 5][i]}deg) ${mine ? 'scale(1.08)' : ''}`, transition: 'transform .3s, background .3s',
              opacity: open && !mine ? 0.75 : 1, position: 'relative', overflow: 'hidden', gridColumn: i === 3 ? '1 / span 1' : undefined,
            }}>
              {!open ? (
                <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0 L50 45 L100 0" fill="none" stroke="#1d3a9a" strokeWidth="2.4" /></svg>
              ) : (
                <div style={{ padding: 6 }}>
                  {p.kind === 'pen' ? <><div className="h red" style={{ fontSize: 17 }}>PINK SLIP!</div><PenArt pen={pen} width={90} /><div className="tiny">{pen.name}</div></>
                    : <div className="h" style={{ fontSize: 17, marginTop: 26 }}>{p.label}</div>}
                </div>
              )}
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <div style={{ marginTop: 22 }}>
          <div className="chit yellow" style={{ display: 'inline-block', transform: 'rotate(-1deg)' }}>
            {got ? <>You won <b>{pen.name}</b>! It&apos;s in your pencil box.</> : <>You got <b>{prizes[pick].label}</b>. The pen was in another chit. Rematch them for a new draw.</>}
          </div>
          <div style={{ marginTop: 14 }}><button className="btn solid" onClick={() => onDone(got)}>Continue</button></div>
        </div>
      )}
    </div>
  );
}
