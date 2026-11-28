// Physics numbers for a pen, computed with the same constants the game engine uses.
import type { PenDef } from './pens';

export const G = 981;            // cm/s²
export const FINGER_SPEED = 220; // cm/s, a full-power flick
export const FINGER_MASS = 12;   // g, effective mass of the flicking finger
export const FINGER_E = 0.5;     // finger–pen bounce

export type PenStats = {
  launch: number;     // cm/s, pen speed after a full centre flick
  range: number;      // cm, straight slide on a plain desk at full power
  half: number;       // cm, slide at half power
  spin: number;       // rev/s if flicked sideways at the very end
  stability: number;  // N-ish "hard to push" index: weight × grip
  inertia: number;    // g·cm², I = mL²/12
  roll: string;       // how it behaves when hit side-on
  momentum: number;   // g·cm/s at full flick
};

export function penStats(p: PenDef): PenStats {
  const m = p.mass, L = p.length, I = (m * L * L) / 12;
  const jCentre = ((1 + FINGER_E) * FINGER_SPEED) / (1 / FINGER_MASS + 1 / m);
  const launch = jCentre / m;
  const range = (launch * launch) / (2 * p.mu * G);
  const rEnd = L / 2;
  const jEnd = ((1 + FINGER_E) * FINGER_SPEED) / (1 / FINGER_MASS + 1 / m + (rEnd * rEnd) / I);
  const spin = (jEnd * rEnd) / I / (2 * Math.PI);
  const roll = p.barrel === 'round' ? (p.clip === 'cap' ? 'Rolls, then swings round its clip' : 'Rolls away easily') : p.barrel === 'hex' ? 'Barely rolls (flat sides)' : 'Never rolls (triangle grip)';
  return { launch, range, half: range / 4, spin, stability: m * p.mu, inertia: I, roll, momentum: jCentre };
}

// 0–100 bars for the showcase, scaled against the whole catalogue's realistic spread.
export function bars(s: PenStats, p: PenDef) {
  const clamp = (v: number) => Math.max(4, Math.min(100, Math.round(v)));
  return [
    { k: 'Speed', v: clamp((s.launch / 280) * 100), note: `${s.launch.toFixed(0)} cm/s` },
    { k: 'Range', v: clamp((s.range / 110) * 100), note: `${s.range.toFixed(0)} cm` },
    { k: 'Stability', v: clamp((s.stability / 11) * 100), note: `${p.mass} g × ${p.mu.toFixed(2)}` },
    { k: 'Spin', v: clamp((s.spin / 6) * 100), note: `${s.spin.toFixed(1)} rev/s` },
    { k: 'Bounce', v: clamp((p.e / 0.75) * 100), note: `e = ${p.e.toFixed(2)}` },
  ];
}
