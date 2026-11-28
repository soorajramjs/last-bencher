'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSave } from '@/lib/save';

type Props = {
  children: React.ReactNode;
  back?: string;            // link for the "←" in the top bar (omit on Home)
  title?: string;
  tabs?: boolean;           // show the bottom tabs (default true)
  paper?: boolean;          // ruled notebook background (default true)
  wide?: boolean;           // no left margin padding
  style?: React.CSSProperties;
};

// Shared page frame: top bar with wallet, notebook paper, bottom tabs.
export default function Shell({ children, back, title, tabs = true, paper = true, wide, style }: Props) {
  const s = useSave();
  const path = usePathname();
  const parts = s.parts.tape + s.parts.band + s.parts.coins + s.parts.clip;
  return (
    <div className={paper ? 'paper' : ''} style={{ minHeight: '100dvh', ...style }}>
      <div className="topbar">
        {back ? <Link href={back} className="back h">← {title || 'Back'}</Link> : <span className="h" style={{ fontSize: 18 }}>{title || ''}</span>}
        <div className="chips">
          <span className="chipv" title="Pocket money">₹{s.money}</span>
          <span className="chipv" title="Notoriety" style={{ background: '#ffe0ef' }}>★{s.notoriety}</span>
          <span className="chipv" title="Tuning parts" style={{ background: '#e4fbd9' }}>⚙{parts}</span>
        </div>
      </div>
      <div className={`page ${wide ? 'wide' : ''}`}>{children}</div>
      {tabs && (
        <nav className="tabs">
          <Link href="/" className={path === '/' ? 'on' : ''}>Index</Link>
          <Link href="/blacklist" className={path?.startsWith('/blacklist') ? 'on' : ''}>Black-<br />list</Link>
          <Link href="/pencil-box" className={path?.startsWith('/pencil-box') ? 'on' : ''}>Pencil<br />box</Link>
          <Link href="/shops" className={path?.startsWith('/shops') ? 'on' : ''}>Shops</Link>
        </nav>
      )}
    </div>
  );
}
