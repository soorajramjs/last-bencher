'use client';
import { useState } from 'react';

// A torn notebook chit to share a win. Uses the phone's share sheet when available, else WhatsApp / copy link.
export default function ShareWin({ rival, flicks, myPen, challenge }: { rival: string; flicks: number; myPen: string; challenge: string }) {
  const [copied, setCopied] = useState(false);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const url = `${origin}${challenge}`;
  const text = `Knocked ${rival}'s pen off the desk in ${flicks} flicks on Last Bencher (with my ${myPen}). Your turn, beat that:`;
  const share = async () => {
    const nav: any = navigator;
    if (nav.share) { try { await nav.share({ title: 'Last Bencher', text, url }); return; } catch { /* cancelled */ } }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener');
  };
  const copy = async () => { try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {} };
  return (
    <div style={{ marginTop: 14, background: '#fff', padding: '14px 16px', textAlign: 'center',
      clipPath: 'polygon(0 3%,6% 0,20% 3%,36% 0,52% 3%,70% 0,86% 3%,100% 0,100% 97%,90% 100%,72% 97%,55% 100%,38% 97%,20% 100%,4% 97%,0 100%)' }}>
      <div className="tiny pencil" style={{ letterSpacing: 2 }}>LAST BENCHER · RESULT CHIT</div>
      <div className="h" style={{ fontSize: 24, lineHeight: 1.1, marginTop: 4 }}>Knocked {rival}&apos;s pen off in <span className="red">{flicks}</span> flicks.</div>
      <div className="small">My pen: <b>{myPen}</b></div>
      <div className="scrawl red" style={{ fontSize: 21 }}>Challenge a friend: same desk, same pens. Can they do it in fewer?</div>
      <div className="row" style={{ justifyContent: 'center', marginTop: 8, flexWrap: 'wrap' }}>
        <button className="btn solid" onClick={share}>Share / challenge</button>
        <button className="btn" onClick={copy}>{copied ? 'Copied!' : 'Copy link'}</button>
      </div>
    </div>
  );
}
