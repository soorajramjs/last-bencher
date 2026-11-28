'use client';
// Progress is saved in the phone's browser (localStorage). No login, ever.
import { useSyncExternalStore } from 'react';

export type Parts = { tape: number; band: number; coins: number; clip: number };
export type Tune = { tape: number; band: number; coins: number; clip: number }; // levels 0–3 each

export type Save = {
  v: 1;
  money: number;          // ₹ pocket money (earned mostly in Odd or Even)
  notoriety: number;      // unlocks Blacklist names (earned mostly in X·O)
  parts: Parts;           // tuning parts in hand (earned mostly in Paper Toss)
  owned: Record<string, Tune>;
  equipped: string;
  beaten: number[];       // Blacklist levels beaten (1–30)
  stars: Record<number, number>;
  places: string[];       // shops travelled to / unlocked
  bossDraws: Record<number, boolean>; // pink slip already won for this level
  onboarded: boolean;     // finished the first run (pick pen → Chintu → chit → comic)
  settings: { assist: boolean };
  records: {
    oddEven: { best: number; matches: number; wins: number };
    xo: { w: number; d: number; l: number };
    toss: { best: number; detentions: number };
  };
};

const KEY = 'lastbencher.save.v1';
const blankTune = (): Tune => ({ tape: 0, band: 0, coins: 0, clip: 0 });
export const freshSave = (): Save => ({
  v: 1,
  money: 120,
  notoriety: 0,
  parts: { tape: 0, band: 0, coins: 0, clip: 0 },
  owned: { 'use-and-throw': blankTune() },
  equipped: 'use-and-throw',
  beaten: [],
  stars: {},
  places: ['gate'],
  bossDraws: {},
  onboarded: false,
  settings: { assist: true },
  records: { oddEven: { best: 0, matches: 0, wins: 0 }, xo: { w: 0, d: 0, l: 0 }, toss: { best: 0, detentions: 0 } },
});

const SERVER = freshSave();
let cache: Save | null = null;
const subs = new Set<() => void>();

function load(): Save {
  if (cache) return cache;
  if (typeof window === 'undefined') return SERVER;
  try {
    const raw = window.localStorage.getItem(KEY);
    const base = freshSave();
    cache = raw ? deepMerge(base, JSON.parse(raw)) : base;
  } catch { cache = freshSave(); }
  return cache!;
}
function deepMerge(base: any, saved: any): any {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return saved ?? base;
  const out: any = { ...base };
  for (const k of Object.keys(saved)) {
    out[k] = base && typeof base[k] === 'object' && !Array.isArray(base[k]) && base[k] !== null ? deepMerge(base[k], saved[k]) : saved[k];
  }
  return out;
}

export function getSave(): Save { return load(); }

export function updateSave(fn: (s: Save) => void) {
  const s: Save = JSON.parse(JSON.stringify(load()));
  fn(s);
  cache = s;
  try { window.localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked: keep in memory */ }
  subs.forEach((f) => f());
}

export function useSave(): Save {
  return useSyncExternalStore(
    (cb) => { subs.add(cb); return () => { subs.delete(cb); }; },
    load,
    () => SERVER,
  );
}

// ---- helpers used by every game ----
export const addMoney = (n: number) => updateSave((s) => { s.money = Math.max(0, Math.round(s.money + n)); });
export const addNotoriety = (n: number) => updateSave((s) => { s.notoriety = Math.max(0, Math.round(s.notoriety + n)); });
export const addParts = (p: Partial<Parts>) => updateSave((s) => {
  (Object.keys(p) as (keyof Parts)[]).forEach((k) => { s.parts[k] = Math.max(0, (s.parts[k] || 0) + (p[k] || 0)); });
});
export const givePen = (id: string) => updateSave((s) => { if (!s.owned[id]) s.owned[id] = blankTune(); });
export const resetSave = () => { cache = freshSave(); try { window.localStorage.removeItem(KEY); } catch {} subs.forEach((f) => f()); };

// Reputation: the character arc. Grows with Blacklist wins.
export const REPUTATION = [
  { at: 0, title: 'New Kid', gossip: 'Heard about the new kid in 6B?' },
  { at: 3, title: 'Bench Champ', gossip: "6B's last bench hasn't lost all week." },
  { at: 7, title: 'Class Legend', gossip: 'Even the Monitor talks about the last bencher now.' },
  { at: 13, title: 'Senior Slayer', gossip: 'Class 9 is nervous. Nobody says it out loud.' },
  { at: 22, title: 'School Legend', gossip: 'Even the teachers have heard your name. Twice.' },
];
export function reputation(beaten: number) {
  let i = 0; REPUTATION.forEach((r, k) => { if (beaten >= r.at) i = k; });
  return { ...REPUTATION[i], idx: i, next: REPUTATION[i + 1] || null };
}
