'use client';
import { useEffect, useState } from 'react';

const STATES = ['writing…', 'writing…', 'checking copies', 'writing…', 'on the phone'];

// Ma'am's eye: blinks, glances around, and turns red as heat rises (pass heat 0–100).
export default function MaamEye({ heat, label = true, size = 46 }: { heat?: number; label?: boolean; size?: number }) {
  const [blink, setBlink] = useState(false);
  const [look, setLook] = useState(0);
  const [st, setSt] = useState(0);
  useEffect(() => {
    const a = setInterval(() => { setBlink(true); setTimeout(() => setBlink(false), 140); }, 3300);
    const b = setInterval(() => { setLook(Math.random() * 10 - 5); setSt((x) => (x + 1 + Math.floor(Math.random() * 2)) % STATES.length); }, 2700);
    return () => { clearInterval(a); clearInterval(b); };
  }, []);
  const hot = heat !== undefined && heat > 70;
  return (
    <div style={{ textAlign: 'center', width: size + 14, fontSize: 12, lineHeight: 1.1 }} aria-hidden>
      <svg width={size} height={size * 0.65} viewBox="0 0 46 30" style={{ display: 'block', margin: '0 auto' }}>
        <path d="M2 15 Q23 -6 44 15 Q23 36 2 15Z" fill={hot ? '#ffe0d8' : '#fff'} stroke="#1d3a9a" strokeWidth="2.4" />
        <circle cx={23 + look} cy="15" r="7" fill="#d23a2f" /><circle cx={23 + look} cy="15" r="3" fill="#1d3a9a" />
        <rect x="0" y="0" width="46" height={blink ? 30 : 0} fill="#fcf9f0" />
      </svg>
      {label && <>Ma&apos;am is<br /><b>{heat !== undefined ? (hot ? 'turning!' : heat > 40 ? 'listening…' : 'writing…') : STATES[st]}</b></>}
    </div>
  );
}
