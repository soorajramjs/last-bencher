// Shared artwork for generated images (app icon, share preview). Uses only what next/og supports.
export function NotebookPens({ w, h, title }: { w: number; h: number; title?: boolean }) {
  const u = Math.min(w, h) / 512; // scale unit
  const lines = [];
  for (let y = 0.3; y < 1; y += 0.16) lines.push(y);
  return (
    <div style={{ width: w, height: h, display: 'flex', position: 'relative', background: '#fcf9f0', overflow: 'hidden' }}>
      {lines.map((y) => (
        <div key={y} style={{ position: 'absolute', left: 0, right: 0, top: h * y, height: Math.max(2, 5 * u), background: '#bfd1ec' }} />
      ))}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: title ? w * 0.06 : w * 0.17, width: Math.max(2, 7 * u), background: '#e38a86' }} />
      {/* blue click pen */}
      <div style={{ position: 'absolute', left: (title ? w * 0.83 : w * 0.5) - 200 * u, top: h * (title ? 0.4 : 0.42), width: 400 * u, height: 44 * u, display: 'flex', transform: 'rotate(-30deg)' }}>
        <div style={{ width: 40 * u, height: 44 * u, background: '#c9ccd2', border: `${9 * u}px solid #1d3a9a`, borderRadius: `${20 * u}px 0 0 ${20 * u}px` }} />
        <div style={{ flex: 1, height: 44 * u, background: '#ffffff', border: `${9 * u}px solid #1d3a9a`, borderLeft: 'none', borderRight: 'none' }} />
        <div style={{ width: 120 * u, height: 54 * u, marginTop: -5 * u, background: '#2f5fe0', border: `${9 * u}px solid #1d3a9a`, borderRadius: 16 * u }} />
      </div>
      {/* red-black striped pencil */}
      <div style={{ position: 'absolute', left: (title ? w * 0.83 : w * 0.5) - 190 * u, top: h * (title ? 0.5 : 0.52), width: 380 * u, height: 38 * u, display: 'flex', flexDirection: 'column', transform: 'rotate(26deg)', border: `${9 * u}px solid #1d3a9a`, background: '#d8283a' }}>
        <div style={{ height: 6 * u, marginTop: 6 * u, background: '#151515' }} />
        <div style={{ height: 6 * u, marginTop: 6 * u, background: '#151515' }} />
      </div>
      {title && (
        <div style={{ position: 'absolute', left: w * 0.1, top: h * 0.14, display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 120 * u, fontWeight: 800, color: '#1d3a9a', lineHeight: 1 }}>Last</div>
          <div style={{ fontSize: 120 * u, fontWeight: 800, color: '#d23a2f', lineHeight: 1 }}>Bencher</div>
          <div style={{ fontSize: 34 * u, color: '#1d3a9a', marginTop: 18 * u, background: '#fff04d', padding: `${4 * u}px ${14 * u}px` }}>
            Pen Fight · Odd or Even · X·O · Paper Toss
          </div>
        </div>
      )}
    </div>
  );
}
