'use client';
import Link from 'next/link';
import Shell from '@/components/Shell';
import { useSave } from '@/lib/save';
import { nextLevel } from '@/lib/levels';

export default function Home() {
  const s = useSave();
  const nx = nextLevel(s.beaten);
  const stars = Object.values(s.stars).reduce((a, b) => a + b, 0);
  const r = s.records;
  return (
    <Shell>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="h" style={{ fontSize: 46, lineHeight: 0.9 }}>Last<br /><span className="red">Bencher</span></div>
          <div className="scrawl" style={{ fontSize: 20, marginTop: 2 }}>By Sooraj Ram</div>
        </div>
        <div className="small" style={{ textAlign: 'right', lineHeight: 1.2, marginTop: 6 }}>
          Date <b className="scrawl" style={{ fontSize: 20 }}>{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit' })}</b><br />
          Stars <b className="scrawl red" style={{ fontSize: 20 }}>{stars}</b> / 90
        </div>
      </div>
      <svg width="200" height="12" style={{ display: 'block', margin: '2px 0 8px' }}><path d="M2 8 C40 2 80 12 120 5 S180 3 197 7" fill="none" stroke="#d23a2f" strokeWidth="3" strokeLinecap="round" /></svg>

      <div className="h" style={{ fontSize: 22, letterSpacing: 3, textAlign: 'center' }}>— INDEX —</div>
      <table className="ix" style={{ marginTop: 4 }}>
        <tbody>
          <tr className="h" style={{ fontSize: 15 }}><td style={{ width: 30 }}>No.</td><td>Topic</td><td style={{ width: 84 }}>Remarks</td></tr>
          <Row n={1} href="/blacklist" hl="" title="Pen Fight" sub={nx ? `Blacklist #${31 - nx.n} next · ${nx.name}` : 'Blacklist cleared!'} remark={s.beaten.length ? `${s.beaten.length}/30 beaten` : 'Start here'} />
          <Row n={2} href="/odd-or-even" hl="g" title="Odd or Even" sub={`Hand cricket · best ${r.oddEven.best}`} remark={r.oddEven.wins ? `${r.oddEven.wins} wins` : 'Earn ₹'} />
          <Row n={3} href="/xo" hl="p" title="X · O" sub="vs the Topper" remark={`${r.xo.w}W ${r.xo.d}D`} />
          <Row n={4} href="/paper-toss" hl="o" title="Paper Toss" sub={`Backbencher Strike · best ${r.toss.best}`} remark={r.toss.detentions ? 'See me' : 'Earn parts'} />
          <Row n={5} href="/free-play" hl="" title="Free Play" sub="Any pen vs any pen" remark="Test drive" />
        </tbody>
      </table>

      <div className="hbox" style={{ marginTop: 18, padding: '10px 12px', transform: 'rotate(-.6deg)', position: 'relative' }}>
        <span className="tape" />
        <div className="h" style={{ fontSize: 19, lineHeight: 1.1 }}>How the side games make your <span className="hl">Pen Fight</span> stronger</div>
        <div style={{ fontSize: 15, lineHeight: 1.3, marginTop: 6 }}>
          <div><span className="hl g"><b>Odd or Even</b></span> → <b>₹ pocket money</b> to buy pens and travel to better shops</div>
          <div><span className="hl p"><b>X · O</b></span> → <b>★ notoriety</b> to unlock the next Blacklist name</div>
          <div><span className="hl o"><b>Paper Toss</b></span> → <b>⚙ tuning parts</b> (tape, rubber bands, coins, clips) for the Pen Hospital</div>
        </div>
        <div className="scrawl red" style={{ fontSize: 19, marginTop: 4, lineHeight: 1 }}>Better pen + better tuning + next rival = climb the Blacklist.</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 18 }}>
        <Link href="/showcase" className="hbox" style={{ padding: '10px 12px', transform: 'rotate(1deg)', background: '#fff' }}>
          <div className="h" style={{ fontSize: 20, lineHeight: 1.05 }}><span className="hl p">Pen Showcase</span></div>
          <div className="small" style={{ lineHeight: 1.2, marginTop: 4 }}>Window-shop all 66 pens. Swipe for speed, range, spin and stability.</div>
          <div className="scrawl red" style={{ fontSize: 17, marginTop: 4 }}>no buying, just staring →</div>
        </Link>
        <Link href="/science" className="hbox" style={{ padding: '10px 12px', transform: 'rotate(-1deg)', background: '#fff' }}>
          <div className="h" style={{ fontSize: 20, lineHeight: 1.05 }}><span className="hl g">The Science</span></div>
          <div className="small" style={{ lineHeight: 1.2, marginTop: 4 }}>The physics practical record: friction, rolling, spin, the fan. With references.</div>
          <div className="scrawl red" style={{ fontSize: 17, marginTop: 4 }}>8 experiments →</div>
        </Link>
      </div>
    </Shell>
  );
}

function Row({ n, href, hl, title, sub, remark }: { n: number; href: string; hl: string; title: string; sub: string; remark: string }) {
  return (
    <tr>
      <td>{n}</td>
      <td><Link href={href} style={{ display: 'block' }}>
        <span className="h" style={{ fontSize: 22 }}><span className={`hl ${hl}`}>{title}</span></span><br />
        <span className="small">{sub}</span></Link></td>
      <td className="scrawl red" style={{ fontSize: 18 }}>{remark}</td>
    </tr>
  );
}
