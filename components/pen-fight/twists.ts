// Desk twists per class (later rounds mix things up). Units: cm.
export const OB: Record<string, any> = {
  eraser:    { name: 'eraser',    mass: 12,  length: 3.4, radius: 1.1, mu: 0.7, barrel: 'flat', com: 0, clip: 'none', e: 0.3, kind: 'eraser' },
  sharpener: { name: 'sharpener', mass: 25,  length: 1.6, radius: 1.2, mu: 0.5, barrel: 'flat', com: 0, clip: 'none', e: 0.5, kind: 'sharpener' },
  ruler:     { name: 'ruler',     mass: 999, length: 26,  radius: 0.5, mu: 0.5, barrel: 'flat', com: 0, clip: 'none', e: 0.5, fixed: true, kind: 'ruler' },
  book:      { name: 'book',      mass: 999, length: 12,  radius: 4.5, mu: 0.5, barrel: 'flat', com: 0, clip: 'none', e: 0.35, fixed: true, kind: 'book' },
};

export type Twist = { bodies: { def: any; x: number; y: number; a: number }[]; zones: any[]; wind: { x: number; y: number }; label: string };

export function twistSetup(key: string, W: number, H: number): Twist {
  const T: Twist = { bodies: [], zones: [], wind: { x: 0, y: 0 }, label: 'Plain desk' };
  const ob = (k: string, x: number, y: number, a: number) => T.bodies.push({ def: { id: k + T.bodies.length, ...OB[k] }, x, y, a });
  if (key === 'c6') { T.label = 'Eraser + sharpener on the desk (both can be pushed)';
    ob('eraser', W * 0.32, H * 0.46, 0.4); ob('sharpener', W * 0.68, H * 0.58, 0); }
  if (key === 'c7') { T.label = 'Ink spill (slippery) + compass dents (sticky)';
    T.zones.push({ type: 'slip', shape: 'circle', x: W * 0.62, y: H * 0.42, r: 7 }, { type: 'slip', shape: 'circle', x: W * 0.7, y: H * 0.47, r: 4.5 });
    T.zones.push({ type: 'sticky', shape: 'circle', x: W * 0.3, y: H * 0.6, r: 5 }); }
  if (key === 'c8') { const d = Math.random() < 0.5 ? 1 : -1; T.wind = { x: 260 * d, y: 0 };
    T.label = `Ceiling fan blowing ${d > 0 ? 'right →' : '← left'}: moving pens drift`; ob('eraser', W * 0.5, H * 0.5, 0.2); }
  if (key === 'c9') { T.label = 'Ruler wall + open geometry box (fall in = out)';
    ob('ruler', W * 0.42, H * 0.5, 0.12); T.zones.push({ type: 'hole', shape: 'rect', x: W * 0.62, y: H * 0.3, w: 9, h: 16 }); }
  if (key === 'c10') { const d = Math.random() < 0.5 ? 1 : -1; T.wind = { x: 160 * d, y: 0 };
    T.label = 'Farewell clutter: books, ink spill, fan, eraser';
    ob('book', W * 0.25, H * 0.4, 0.3); ob('book', W * 0.76, H * 0.62, -0.25);
    T.zones.push({ type: 'slip', shape: 'circle', x: W * 0.55, y: H * 0.33, r: 6 }); ob('eraser', W * 0.45, H * 0.62, 1); }
  return T;
}
