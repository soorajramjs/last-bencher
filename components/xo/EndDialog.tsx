'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import type { Diff, Variant } from './ai';

export type Outcome = 'w' | 'd' | 'l';
type Props = {
  o: Outcome; resigned?: boolean; noto: number; cash: number; diff: Diff; variant: Variant;
  rival: { n: number; name: string } | null; // next Blacklist rival the player can now afford
  onAgain: () => void; onChange: () => void; onClose: () => void;
};

function explain(o: Outcome, diff: Diff, v: Variant, resigned?: boolean) {
  if (o === 'w') return diff === 'hard' ? 'You beat her on Hard. That almost never happens.' : v === 'ultimate' ? 'Three small boards in a row. Well played.' : 'Three in a row. You outsmarted the Topper.';
  if (o === 'l') return resigned ? 'You gave up, so it counts as a loss.' : v === 'ultimate' ? 'She took three small boards in a row first.' : 'She got three in a row first.';
  const base = v === 'vanish' ? '30 moves and nobody got three in a row.' : v === 'ultimate' ? 'Nobody won three small boards in a row.' : 'Nobody got three in a row.';
  return base + (diff === 'hard' ? ' On Hard, a draw is a good result.' : ' Try again to win it.');
}

export default function EndDialog({ o, resigned, noto, cash, diff, variant, rival, onAgain, onChange, onClose }: Props) {
  const again = useRef<HTMLButtonElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    again.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  const head = o === 'w' ? 'YOU WIN!' : o === 'l' ? 'THE TOPPER WINS' : "IT'S A DRAW";
  const gains = [noto ? `+★${noto} notoriety` : '', cash ? `+₹${cash}` : ''].filter(Boolean).join(' · ');

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'rgba(20,28,60,.42)', display: 'flex', overflowY: 'auto', padding: 16 }}>
      <div role="dialog" aria-modal="true" aria-labelledby="xo-end-h" className="chit xo-pop"
        style={{ width: '100%', maxWidth: 340, border: '2.4px solid var(--ink)', borderRadius: '255px 16px 225px 14px / 14px 225px 16px 255px', padding: '22px 18px 16px', margin: 'auto', textAlign: 'center', transform: 'rotate(-.8deg)' }}>
        <div className="tape" />
        <div id="xo-end-h" className="h" style={{ fontSize: 36, lineHeight: 1.05, color: o === 'l' ? 'var(--red)' : 'var(--ink)' }}>
          <span className={o === 'w' ? 'hl g' : o === 'd' ? 'hl' : ''}>{head}</span>
        </div>
        <div style={{ fontSize: 16, lineHeight: 1.3, marginTop: 8 }}>{explain(o, diff, variant, resigned)}</div>
        <div className="h" style={{ fontSize: 28, marginTop: 10 }}>{gains || <span className="pencil" style={{ fontSize: 20 }}>No reward this time</span>}</div>
        <div className="small pencil" style={{ marginTop: 2 }}>Notoriety unlocks the next name on the Pen Fight Blacklist.</div>
        {rival && (
          <div style={{ marginTop: 10, fontSize: 16 }}>
            <span className="hl p">You can now challenge #{31 - rival.n} {rival.name} in Pen Fight!</span>
            <div style={{ marginTop: 6 }}><Link href="/blacklist" className="btn yellow" style={{ fontSize: 17, padding: '2px 14px' }}>Go to the Blacklist</Link></div>
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
          <button ref={again} className="btn solid" onClick={onAgain} style={{ fontSize: 22 }}>Play again</button>
          <button className="btn" onClick={onChange} style={{ fontSize: 18 }}>Change difficulty</button>
        </div>
        <Link href="/" className="small" style={{ display: 'inline-block', marginTop: 10, textDecoration: 'underline' }}>Back to index</Link>
      </div>
    </div>
  );
}
