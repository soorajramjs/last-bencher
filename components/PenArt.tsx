import type { PenDef } from '@/lib/pens';
import type { Tune } from '@/lib/save';

// A pen drawn in ink with marker fills, to scale with its length and thickness.
export function PenArt({ pen, width = 130 }: { pen: PenDef; width?: number }) {
  const lk = pen.look;
  const scale = width / 19;                    // 19 cm = full width
  const L = pen.length * scale, r = Math.max(2.4, pen.radius * scale * 1.15);
  const h = r * 2 + 8, x0 = (width - L) / 2, cy = h / 2;
  const tip = Math.min(1.6, pen.length * 0.1) * scale, cap = L * lk.capFrac;
  const ink = '#1d3a9a';
  return (
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} aria-hidden>
      <path d={`M${x0} ${cy} L${x0 + tip} ${cy - r * 0.85} L${x0 + tip} ${cy + r * 0.85} Z`} fill={lk.tip} stroke={ink} strokeWidth={1.4} strokeLinejoin="round" />
      <rect x={x0 + tip * 0.6} y={cy - r} width={L - tip * 0.6} height={r * 2} rx={r * 0.6} fill={lk.body} stroke={ink} strokeWidth={1.6} />
      {lk.grip && <rect x={x0 + tip * 0.6} y={cy - r} width={L * 0.3} height={r * 2} fill={lk.grip} stroke={ink} strokeWidth={1.2} />}
      {lk.stripes && <><rect x={x0 + tip} y={cy - r * 0.38} width={L - tip} height={r * 0.24} fill={lk.stripes} /><rect x={x0 + tip} y={cy + r * 0.18} width={L - tip} height={r * 0.24} fill={lk.stripes} /></>}
      <rect x={x0 + L - cap} y={cy - r * 1.08} width={cap} height={r * 2.16} rx={r * 0.6} fill={lk.cap} stroke={ink} strokeWidth={1.6} />
      {lk.band && <rect x={x0 + L - cap} y={cy - r * 1.08} width={2.5} height={r * 2.16} fill={lk.band} />}
      {pen.clip === 'cap' && <path d={`M${x0 + L - cap * 0.85} ${cy - r * 1.3} H${x0 + L - 3}`} stroke={ink} strokeWidth={1.6} fill="none" />}
    </svg>
  );
}

export function PenCard({ pen, tune, footer, onClick, selected }: { pen: PenDef; tune?: Tune; footer?: React.ReactNode; onClick?: () => void; selected?: boolean }) {
  const t = tune || { tape: 0, band: 0, coins: 0, clip: 0 };
  const mass = pen.mass + 2 * t.coins, grip = Math.round((pen.mu + 0.05 * t.tape + 0.02 * t.band) * 100);
  const barrel = t.band >= 2 && pen.barrel === 'round' ? 'Banded' : pen.barrel === 'round' ? 'Round' : pen.barrel === 'hex' ? 'Hex' : 'Triangle';
  const lvls = t.tape + t.band + t.coins + t.clip;
  return (
    <div className={`pcard ${pen.rare ? 'rare' : ''} ${pen.boss ? 'boss' : ''}`} onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : undefined, outline: selected ? '4px solid var(--hy)' : undefined }}>
      <div className="top"><b>{pen.name}</b><span className="small">{pen.boss ? 'BOSS' : pen.rare ? 'RARE' : lvls ? `+${lvls}` : ''}</span></div>
      <div className="art"><PenArt pen={pen} width={128} /></div>
      <div className="st">
        <div>Weight<b>{mass.toFixed(1)} g</b></div>
        <div>Length<b>{pen.length} cm</b></div>
        <div>Grip<b>{grip}</b></div>
        <div>Barrel<b>{barrel}</b></div>
        {footer}
      </div>
    </div>
  );
}
