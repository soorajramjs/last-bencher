'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useSave, reputation } from '@/lib/save';
import { nextLevel } from '@/lib/levels';
import { PEN, PENS, PLACES } from '@/lib/pens';
import { PenArt } from '@/components/PenArt';
import MaamEye from '@/components/MaamEye';

const LiveDesk = dynamic(() => import('@/components/LiveDesk'), { ssr: false, loading: () => <div style={{ height: 540, background: '#e9dfc6' }} /> });

export default function Home() {
  const s = useSave();
  const router = useRouter();
  const firstRun = !s.onboarded && s.beaten.length === 0;
  const nx = nextLevel(s.beaten);
  const rep = reputation(s.beaten.length);
  const parts = s.parts.tape + s.parts.band + s.parts.coins + s.parts.clip;
  // first run: the live desk fills the whole screen (no empty gap on tall desktop windows)
  const [vh, setVh] = useState(0);
  useEffect(() => { const f = () => setVh(window.innerHeight); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  const heroH = firstRun ? Math.max(560, vh || 560) : 540;

  // cheapest pen you don't own in a shop you've reached
  const reach = PLACES.filter((p) => s.beaten.length >= p.unlockAfter && (p.travel === 0 || s.places.includes(p.id))).map((p) => p.id);
  const nextPen = PENS.filter((p) => reach.includes(p.place as any) && !s.owned[p.id] && p.price > 0).sort((a, b) => a.price - b.price)[0];

  return (
    <div style={{ minHeight: '100dvh', paddingBottom: firstRun ? 0 : 90 }}>
      {/* ---------- the live desk ---------- */}
      <div style={{ position: 'relative', cursor: firstRun ? 'pointer' : undefined }} onClick={() => firstRun && router.push('/start')}>
        <LiveDesk height={heroH} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, padding: '22px 20px 26px', background: 'linear-gradient(#fcf9f0 72%, rgba(252,249,240,0))' }}>
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="h" style={{ fontSize: 48, lineHeight: 0.88 }}>Last<br /><span className="red">Bencher</span></div>
              <div className="scrawl" style={{ fontSize: 20, marginTop: 2 }}>By <a href="https://github.com/soorajramjs" target="_blank" rel="me noopener" onClick={(e) => e.stopPropagation()}>Sooraj Ram</a></div>
            </div>
            <MaamEye />
          </div>
          <div className="h" style={{ fontSize: 22, marginTop: 6 }}><span className="swipe">Relive your last-bench days.</span></div>
        </div>
        {firstRun ? (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '30px 20px 22px', textAlign: 'center', background: 'linear-gradient(rgba(252,249,240,0), #fcf9f0 45%)' }}>
            <div className="h bob" style={{ fontSize: 28 }}>Tap anywhere to play</div>
            <div className="small">Pen fights, hand cricket, X · O and paper toss. No login. No download.</div>
          </div>
        ) : (
          <div className="chips" style={{ position: 'absolute', right: 16, bottom: 52 }}>
            <span className="chipv">₹{s.money}</span><span className="chipv" style={{ background: '#ffe0ef' }}>★{s.notoriety}</span><span className="chipv" style={{ background: '#e4fbd9' }}>⚙{parts}</span>
          </div>
        )}
      </div>

      {!firstRun && (
        <div className="paper" style={{ marginTop: -40, position: 'relative', borderTop: '3px solid var(--ink)', borderRadius: '22px 22px 0 0', boxShadow: '0 -8px 24px rgba(0,0,0,.15)', padding: '14px 16px 20px 60px' }}>
          {/* ---------- what to do next ---------- */}
          {nx ? (
            <div className="hbox" style={{ padding: '10px 12px', background: '#fff' }}>
              <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
                <div style={{ transform: 'rotate(-14deg)', marginTop: 8 }}><PenArt pen={PEN[nx.pen]} width={70} /></div>
                <div className="grow">
                  <div className="small pencil">Next on the Blacklist</div>
                  <div className="h" style={{ fontSize: 22, lineHeight: 1 }}><span className="hl">#{31 - nx.n} {nx.name}</span></div>
                  <div className="tiny">Class {nx.cls} · {nx.style} · “{nx.taunt}”</div>
                </div>
              </div>
              <div style={{ marginTop: 8 }}>
                <div className="row small" style={{ justifyContent: 'space-between' }}><b>Notoriety to unlock</b><span>★{Math.min(s.notoriety, nx.need)} / ★{nx.need}</span></div>
                <div style={{ height: 12, border: '2px solid var(--ink)', borderRadius: 7, overflow: 'hidden', background: '#fff' }}>
                  <div style={{ width: `${nx.need ? Math.min(100, (s.notoriety / nx.need) * 100) : 100}%`, height: '100%', background: 'repeating-linear-gradient(-45deg, var(--hp) 0 6px, #ffb3d6 6px 10px)' }} />
                </div>
              </div>
              {s.notoriety >= nx.need ? (
                <div className="row" style={{ marginTop: 10 }}>
                  <Link href={`/pen-fight?level=${nx.n}`} className="btn solid">Fight {nx.name}</Link>
                  <span className="small">Win → draw a chit for their pen.</span>
                </div>
              ) : (
                <div style={{ marginTop: 8 }}>
                  <div className="small"><b className="red">You need ★{nx.need - s.notoriety} more.</b> Earn ★ here:</div>
                  <ul className="small" style={{ margin: '2px 0 0', paddingLeft: 18, lineHeight: 1.35 }}>
                    <li><b>X · O</b>: a draw on Hard <b>+★40</b>, a win on Medium <b>+★25</b></li>
                    <li><b>Odd or Even</b>: any win <b>+★10</b> (and ₹20+)</li>
                    <li><b>Pen Fight</b>: rematch a beaten name <b>+★10</b></li>
                  </ul>
                  <div className="row" style={{ marginTop: 8, flexWrap: 'wrap' }}>
                    <Link href="/xo" className="btn yellow" style={{ fontSize: 17, padding: '3px 12px' }}>Play X · O</Link>
                    <Link href="/odd-or-even" className="btn" style={{ fontSize: 17, padding: '3px 12px' }}>Odd or Even</Link>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hbox h" style={{ padding: 12, fontSize: 22 }}>Blacklist cleared. You are the School Legend.</div>
          )}

          {/* ---------- money + parts, in plain words ---------- */}
          <div className="chit" style={{ marginTop: 12, transform: 'rotate(-.6deg)' }}>
            <span className="tape" />
            <div className="small" style={{ lineHeight: 1.35 }}>
              <b>₹{s.money} pocket money.</b> {nextPen ? (s.money >= nextPen.price
                ? <>You can buy <b>{nextPen.name}</b> (₹{nextPen.price}) at the shops.</>
                : <>Save ₹{nextPen.price - s.money} more for <b>{nextPen.name}</b>. Win Odd or Even for ₹.</>) : 'Beat more names to unlock bigger shops.'}
              <br /><b>⚙{parts} tuning parts.</b> Tuning a pen costs 1 part + ₹20. Get parts in <b>Paper Toss</b> (100+ points = a part).
            </div>
          </div>

          {/* ---------- the games ---------- */}
          <div className="h" style={{ fontSize: 22, marginTop: 16 }}>— The games —</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 6 }}>
            <Tile href="/blacklist" hl="" title="Pen Fight" sub={`Blacklist · ${s.beaten.length}/30 beaten`} />
            <Tile href="/odd-or-even" hl="g" title="Odd or Even" sub="Hand cricket → ₹ for pens" />
            <Tile href="/xo" hl="p" title="X · O" sub="Beat the Topper → ★ to unlock names" />
            <Tile href="/paper-toss" hl="o" title="Paper Toss" sub="Hit the sleeper → ⚙ to tune pens" />
            <Tile href="/free-play" hl="" title="Free Play" sub="Any pen vs any pen" />
            <Tile href="/showcase" hl="p" title="Pen Showcase" sub="Window-shop all 66 pens" />
          </div>

          {/* ---------- the character arc ---------- */}
          <div className="hbox" style={{ marginTop: 14, padding: '8px 12px', background: '#fffbe6', transform: 'rotate(.5deg)' }}>
            <div className="small"><b>Your reputation:</b> <span className="hl">{rep.title}</span>
              {rep.next && <span className="pencil"> → {rep.next.title} at {rep.next.at} wins</span>}</div>
            <div className="small" style={{ fontStyle: 'italic', marginTop: 2 }}>“{rep.gossip}”, overheard near the water cooler</div>
          </div>
          <div className="row small" style={{ marginTop: 12, flexWrap: 'wrap', gap: 14 }}>
            <Link href="/story" style={{ textDecoration: 'underline' }}>Read Chapter 1</Link>
            <Link href="/science" style={{ textDecoration: 'underline' }}>The Science</Link>
            <Link href="/pencil-box" style={{ textDecoration: 'underline' }}>Pencil box</Link>
            <Link href="/shops" style={{ textDecoration: 'underline' }}>Shops</Link>
          </div>
        </div>
      )}

      {!firstRun && (
        <nav className="tabs">
          <Link href="/" className="on">Home</Link>
          <Link href="/blacklist">Black-<br />list</Link>
          <Link href="/pencil-box">Pencil<br />box</Link>
          <Link href="/shops">Shops</Link>
        </nav>
      )}
    </div>
  );
}

function Tile({ href, hl, title, sub }: { href: string; hl: string; title: string; sub: string }) {
  return (
    <Link href={href} className="hbox" style={{ padding: '10px 10px', background: '#fff', display: 'block' }}>
      <span className="h" style={{ fontSize: 20, lineHeight: 1 }}><span className={`hl ${hl}`}>{title}</span></span>
      <div className="tiny" style={{ marginTop: 4, lineHeight: 1.2 }}>{sub}</div>
    </Link>
  );
}
