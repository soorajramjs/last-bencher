'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import PinkSlip from '@/components/pen-fight/PinkSlip';
import { PenArt } from '@/components/PenArt';
import { updateSave } from '@/lib/save';
import { PEN, tunedDef } from '@/lib/pens';
import type { MatchResult } from '@/components/pen-fight/PenFightGame';

const PenFightGame = dynamic(() => import('@/components/pen-fight/PenFightGame'), { ssr: false });

// First run: pick the pen you remember → beat Chintu (one round, gentle) → guaranteed chit → Chapter 1 comic.
const CHOICES = [
  { id: '045', memory: 'Lost one every week. There was always another in the pencil box.', play: 'The classic all-rounder' },
  { id: 'gripper', memory: 'The rubber grip you chewed through every single exam.', play: 'Sticky grip: rarely slides off' },
  { id: 'addgel', memory: 'The gel pen that made your handwriting look neat for one whole week.', play: 'Grippy, stops near the edge' },
  { id: 'beta', memory: "Dad's pen. You borrowed it for the exam and never gave it back.", play: 'Heavier: hard to push off' },
];

export default function Start() {
  const router = useRouter();
  const [step, setStep] = useState<'pick' | 'match' | 'chit'>('pick');
  const [pen, setPen] = useState('045');
  const [key, setKey] = useState(0);
  const [flicks, setFlicks] = useState(0);

  const choose = (id: string) => {
    setPen(id);
    updateSave((d) => { d.owned[id] = d.owned[id] || { tape: 0, band: 0, coins: 0, clip: 0 }; d.equipped = id; });
    setStep('match');
  };
  const done = (r: MatchResult) => {
    if (!r.won) { setKey((k) => k + 1); return; } // lost the first one: just go again
    setFlicks(r.flicks);
    updateSave((d) => { if (!d.beaten.includes(1)) d.beaten.push(1); d.stars[1] = Math.max(d.stars[1] || 0, 2); d.money += 30; d.notoriety += 20; });
    setStep('chit');
  };

  if (step === 'pick') return (
    <div className="paper" style={{ minHeight: '100dvh', padding: '28px 16px 30px 60px' }}>
      <div className="h" style={{ fontSize: 32, lineHeight: 1 }}>Which pen was always<br />in your pencil box?</div>
      <div className="small" style={{ marginTop: 6 }}>Pick the one you remember. It&apos;s your first fighter.</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 11, marginTop: 14 }}>
        {CHOICES.map((c) => (
          <button key={c.id} onClick={() => choose(c.id)} className="pcard" style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', textAlign: 'left', cursor: 'pointer' }}>
            <div style={{ flex: 'none', transform: 'rotate(-12deg)' }}><PenArt pen={PEN[c.id]} width={100} /></div>
            <div>
              <div className="h" style={{ fontSize: 22, lineHeight: 1 }}>{PEN[c.id].name}</div>
              <div className="small" style={{ lineHeight: 1.2, marginTop: 2 }}>“{c.memory}”</div>
              <div className="tiny pencil" style={{ marginTop: 2 }}>{c.play} · {PEN[c.id].mass} g</div>
            </div>
          </button>
        ))}
      </div>
      <div className="tiny pencil" style={{ marginTop: 14 }}>You can collect all 66 later: shops, pink slips, the Diwali pen fair.</div>
    </div>
  );

  if (step === 'match') return (
    <div className="paper" style={{ minHeight: '100dvh', paddingTop: 8 }}>
      <div className="chit yellow small" style={{ margin: '4px 12px 8px', transform: 'rotate(-1deg)' }}>
        <b>Day 1, Class 6B.</b> Chintu says nobody beats him. Drag back from your glowing pen and let go. The dotted line shows where it&apos;ll go.
      </div>
      <PenFightGame key={key} me={tunedDef(PEN[pen])} them={tunedDef(PEN.pinpoint)} meName={PEN[pen].name} themName="Chintu"
        twist="plain" cpu="easy" cpuPower={0.55} bestOf={1} W={50} H={90} onEnd={done} />
    </div>
  );

  return (
    <div className="paper" style={{ minHeight: '100dvh' }}>
      <div className="small" style={{ textAlign: 'center', paddingTop: 16 }}>You knocked Chintu&apos;s pen off in <b>{flicks}</b> flick{flicks === 1 ? '' : 's'}. +₹30 · +★20</div>
      <PinkSlip penId="pinpoint" lvl={1} rig onDone={() => { updateSave((d) => { d.bossDraws[1] = true; d.onboarded = true; }); router.push('/story'); }} />
    </div>
  );
}
