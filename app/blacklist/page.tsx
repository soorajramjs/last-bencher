'use client';
import Link from 'next/link';
import Shell from '@/components/Shell';
import { PenCard } from '@/components/PenArt';
import { useSave } from '@/lib/save';
import { LEVELS, nextLevel } from '@/lib/levels';
import { PEN } from '@/lib/pens';

export default function Blacklist() {
  const s = useSave();
  const nx = nextLevel(s.beaten);
  return (
    <Shell back="/" title="Index">
      <div className="h red" style={{ fontSize: 38, lineHeight: 1, transform: 'rotate(-2deg)' }}>THE BLACKLIST</div>
      <div className="small pencil">30 names, written on the last page. Beat them all, up to the Last Bench Legend.</div>

      {nx && (
        <div className="row" style={{ marginTop: 12, alignItems: 'flex-start', gap: 12 }}>
          <div style={{ width: 150, flex: 'none', transform: 'rotate(3deg)' }}><PenCard pen={PEN[nx.pen]} /></div>
          <div className="grow">
            <div className="h" style={{ fontSize: 24, lineHeight: 1 }}>#{31 - nx.n} {nx.name}</div>
            <div className="small">Class {nx.cls} · {nx.style}{nx.boss ? ' · BOSS' : ''} · win → 5-chit draw for their pen</div>
            <div className="chit yellow small" style={{ marginTop: 6, transform: 'rotate(-2deg)' }}>“{nx.taunt}”</div>
            <div className="small" style={{ marginTop: 6 }}>Needs <b>★{nx.need}</b> notoriety · you have <b className={s.notoriety >= nx.need ? '' : 'red'}>★{s.notoriety}</b></div>
            {s.notoriety >= nx.need
              ? <Link className="btn solid" style={{ marginTop: 8 }} href={`/pen-fight?level=${nx.n}`}>Challenge</Link>
              : <div className="small" style={{ marginTop: 6, lineHeight: 1.3 }}><b className="red">Need ★{nx.need - s.notoriety} more.</b> X · O: Hard draw +★40, Medium win +★25 · Odd or Even win +★10 · rematch a beaten name +★10.
                  <div className="row" style={{ marginTop: 6 }}><Link className="btn yellow" style={{ fontSize: 16, padding: '2px 10px' }} href="/xo">Play X · O</Link><Link className="btn" style={{ fontSize: 16, padding: '2px 10px' }} href="/odd-or-even">Odd or Even</Link></div></div>}
          </div>
        </div>
      )}

      <div style={{ fontSize: 17, lineHeight: '30px', marginTop: 16 }}>
        {[...LEVELS].reverse().map((l) => {
          const done = s.beaten.includes(l.n), isNext = nx?.n === l.n, known = done || isNext || l.n <= (nx?.n || 31) + 1 || l.boss;
          return (
            <div key={l.n} className={done ? 'pencil' : ''} style={{ background: isNext ? 'var(--hy)' : undefined, margin: '0 -6px', padding: '0 6px' }}>
              {done ? <s>#{31 - l.n} {l.name} · {PEN[l.pen].name}</s> : known ? <span className={l.boss ? 'h red' : ''}>#{31 - l.n} {l.name}{known ? ` · ${PEN[l.pen].name}` : ''}</span> : <span className="pencil">#{31 - l.n} ???</span>}
              {done && <span className="red"> ✓ {'★'.repeat(s.stars[l.n] || 0)}</span>}
              {done && <Link href={`/pen-fight?level=${l.n}`} className="small" style={{ marginLeft: 8, textDecoration: 'underline' }}>rematch</Link>}
            </div>
          );
        })}
      </div>
    </Shell>
  );
}
