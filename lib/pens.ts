// The 66 pens. Physical values follow PEN_DATA.md (sourced where possible, class-based otherwise).
// In-game names are fond nods; the real pen that inspired each is kept in `inspired` (not shown as a brand).
import type { Tune } from './save';

export type Look = { body: string; cap: string; capFrac: number; tip: string; stripes?: string; grip?: string; band?: string };
export type PenDef = {
  id: string; name: string; inspired: string; type: string; place: PlaceId | 'boss';
  price: number; rare?: boolean; boss?: boolean;
  mass: number; length: number; radius: number; mu: number; barrel: 'round' | 'hex' | 'tri';
  com: number; clip: 'none' | 'cap'; e: number; look: Look; special?: string;
};
export type PlaceId = 'gate' | 'local' | 'town' | 'city' | 'fair';

export const PLACES: { id: PlaceId; name: string; blurb: string; travel: number; unlockAfter: number }[] = [
  { id: 'gate', name: 'School-gate shop', blurb: 'Use-and-throw pens, pencils, the usual ballpoints.', travel: 0, unlockAfter: 0 },
  { id: 'local', name: 'Neighbourhood stationery', blurb: 'Gel pens, click pens, markers, novelty pens.', travel: 15, unlockAfter: 6 },
  { id: 'town', name: 'Town market book shop', blurb: 'School fountain pens and the arrow-clip classics.', travel: 40, unlockAfter: 12 },
  { id: 'city', name: 'Big-city pen street', blurb: 'Heritage Indian ebonite fountain pens.', travel: 90, unlockAfter: 18 },
  { id: 'fair', name: 'Diwali pen fair', blurb: 'Rare paint jobs, jumbo pens and fair-ground oddities.', travel: 60, unlockAfter: 24 },
];

type T = Omit<PenDef, 'id' | 'name' | 'inspired' | 'place' | 'price' | 'look'>;
const BALL: T = { type: 'Ballpoint', mass: 6.5, length: 14.3, radius: 0.45, mu: 0.30, barrel: 'round', com: 0.05, clip: 'cap', e: 0.55 };
const STICK: T = { type: 'Ballpoint', mass: 5.8, length: 14.7, radius: 0.42, mu: 0.30, barrel: 'hex', com: 0.03, clip: 'none', e: 0.6 };
const GEL: T = { type: 'Gel', mass: 7, length: 14.5, radius: 0.48, mu: 0.32, barrel: 'round', com: 0.04, clip: 'cap', e: 0.5 };
const GRIP: T = { type: 'Ballpoint', mass: 8, length: 14.8, radius: 0.5, mu: 0.45, barrel: 'round', com: 0.02, clip: 'cap', e: 0.4 };
const PENCIL: T = { type: 'Pencil', mass: 4.5, length: 17.5, radius: 0.36, mu: 0.35, barrel: 'hex', com: 0.02, clip: 'none', e: 0.5 };
const MARKER: T = { type: 'Marker', mass: 10, length: 13.5, radius: 0.8, mu: 0.30, barrel: 'round', com: 0.03, clip: 'none', e: 0.45 };
const FOUNT: T = { type: 'Fountain', mass: 14, length: 13.8, radius: 0.6, mu: 0.30, barrel: 'round', com: 0.07, clip: 'cap', e: 0.45 };
const EBON: T = { type: 'Fountain, ebonite', mass: 21, length: 14, radius: 0.7, mu: 0.30, barrel: 'round', com: 0.08, clip: 'cap', e: 0.45 };
const STEEL: T = { type: 'Ballpoint, steel', mass: 15, length: 12.9, radius: 0.48, mu: 0.25, barrel: 'round', com: 0.05, clip: 'cap', e: 0.7 };
const NOV: T = { type: 'Novelty', mass: 9, length: 14, radius: 0.55, mu: 0.32, barrel: 'round', com: 0.08, clip: 'cap', e: 0.5 };

const L = (body: string, cap: string, capFrac = 0.3, tip = '#c9ccd2', extra: Partial<Look> = {}): Look => ({ body, cap, capFrac, tip, ...extra });
const p = (id: string, name: string, inspired: string, place: PlaceId | 'boss', price: number, t: T, look: Look, over: Partial<PenDef> = {}): PenDef =>
  ({ ...t, id, name, inspired, place, price, look, ...over });

export const PENS: PenDef[] = [
  // ---------- School-gate shop ----------
  p('use-and-throw', 'Use-and-Throw', 'Transparent use-and-throw', 'gate', 0, STICK, L('#e6f0ff', '#2f5fe0', 0.22)),
  p('045', '045 Fine', 'Reynolds 045 Fine Carbure', 'gate', 30, BALL, L('#ffffff', '#2f5fe0', 0.32), { special: 'Click Boost' }),
  p('trimax', 'Tri-Max', 'Reynolds Trimax', 'gate', 40, { ...BALL, mu: 0.36, mass: 7 }, L('#ffffff', '#1d2f7a', 0.3, '#c9ccd2', { grip: '#7da2ff' })),
  p('racer', 'Racer Gel', 'Reynolds Racer', 'gate', 35, GEL, L('#dfe9ff', '#2f5fe0', 0.3)),
  p('jetter', 'Jet Click', 'Reynolds Jetter', 'gate', 45, { ...BALL, mass: 8, com: 0.06 }, L('#2f5fe0', '#ffffff', 0.25)),
  p('gripper', 'Grip King', 'Cello Gripper', 'gate', 40, GRIP, L('#2b4fb8', '#1d2f7a', 0.3, '#c9ccd2', { grip: '#333' })),
  p('pinpoint', 'Pinpoint', 'Cello Pinpoint', 'gate', 20, { ...STICK, mass: 5, barrel: 'round' }, L('#f4f4f4', '#1d2f7a', 0.25)),
  p('butterflow', 'Butterflo', 'Cello Butterflow', 'gate', 35, { ...BALL, mu: 0.33 }, L('#ffffff', '#4a90e2', 0.3, '#c9ccd2', { grip: '#9cc4ff' })),
  p('maxriter', 'Max Writer', 'Cello Maxriter', 'gate', 25, { ...STICK, barrel: 'round' }, L('#ffffff', '#1d3a9a', 0.28)),
  p('pentonic', 'Pento', 'Linc Pentonic', 'gate', 30, { ...BALL, mass: 6.8 }, L('#151515', '#151515', 0.28, '#c9ccd2')),
  p('glycer', 'Glyzer', 'Linc Glycer', 'gate', 30, { ...GEL, mu: 0.38 }, L('#e9f6ff', '#1d3a9a', 0.3, '#c9ccd2', { grip: '#8fc7ff' })),
  p('megatop', 'Mega Topper', 'Montex Mega Top', 'gate', 25, BALL, L('#ffffff', '#d23a2f', 0.3)),
  p('rotomac', 'Roto-Matic', 'Rotomac ball pen', 'gate', 25, BALL, L('#ffffff', '#1d2f7a', 0.3)),
  p('writometer', 'Writo-Meter', 'Flair Writometer', 'gate', 35, { ...BALL, length: 15.2 }, L('#ffffff', '#2f5fe0', 0.3)),
  p('addgel', 'Add-Jel', 'Add Gel', 'gate', 35, { ...GEL, mu: 0.4 }, L('#f2f2f2', '#151515', 0.3, '#c9ccd2', { grip: '#555' })),
  p('octane', 'Class Octane', 'Classmate Octane', 'gate', 35, GEL, L('#1d1d1d', '#2f5fe0', 0.3)),
  p('lexi5', 'Lexi Five', 'Lexi 5', 'gate', 20, { ...STICK, mass: 5 }, L('#ffffff', '#d23a2f', 0.12)),
  p('natraj', '621 HB', 'Natraj 621 HB', 'gate', 10, PENCIL, L('#d8283a', '#151515', 0.03, '#f1cf9f', { stripes: '#151515' })),
  p('platinum', 'Platina', 'Apsara Platinum', 'gate', 12, PENCIL, L('#2b2b2b', '#c0c0c0', 0.04, '#f1cf9f', { stripes: '#9a9a9a' })),
  p('absolute', 'Absolute', 'Apsara Absolute', 'gate', 12, PENCIL, L('#1d3a9a', '#151515', 0.04, '#f1cf9f', { stripes: '#ffd23a' })),
  p('y1', 'Y-One', 'Doms Y1+', 'gate', 12, PENCIL, L('#2a2a2a', '#d23a2f', 0.04, '#f1cf9f', { stripes: '#d23a2f' })),
  p('groove', 'Groovy', 'Doms Groove', 'gate', 15, { ...PENCIL, barrel: 'tri', mu: 0.4 }, L('#ff8c1a', '#151515', 0.04, '#f1cf9f')),
  p('stub', 'Stubby', 'Half-used pencil stub', 'gate', 5, { ...PENCIL, mass: 2, length: 7.5 }, L('#ffd23a', '#ff8cc3', 0.12, '#f1cf9f')),
  p('eraser-top', 'Rubber-Top', 'Pencil with eraser top', 'gate', 15, { ...PENCIL, mass: 5, com: 0.12 }, L('#ffd23a', '#ff8cc3', 0.08, '#f1cf9f')),

  // ---------- Neighbourhood stationery ----------
  p('technotip', 'Techno Tip', 'Cello Technotip', 'local', 45, BALL, L('#ffffff', '#00897b', 0.3)),
  p('finegrip', 'Fine Grip', 'Cello Finegrip', 'local', 45, { ...GRIP, mass: 7.2, mu: 0.42 }, L('#ffffff', '#1d3a9a', 0.3, '#c9ccd2', { grip: '#1d3a9a' })),
  p('hauserxo', 'Hauz XO', 'Hauser XO', 'local', 50, { ...BALL, mass: 7.5 }, L('#ffffff', '#151515', 0.3, '#c9ccd2', { grip: '#151515' })),
  p('carbonix', 'Carbo-X', 'Flair Carbonix', 'local', 45, BALL, L('#ffffff', '#2f5fe0', 0.3)),
  p('liquiflo', 'Liquiflow', 'Classmate Liquiflo', 'local', 55, { ...GEL, mass: 9 }, L('#1d1d1d', '#9aa0a8', 0.3)),
  p('domsgel', 'Dom Gel', 'Doms gel pen', 'local', 45, GEL, L('#ffffff', '#6b2fb3', 0.3)),
  p('fourcolour', '4-Colour Click', '4-colour click pen', 'local', 70, { ...BALL, mass: 11, radius: 0.65, com: 0.04 }, L('#ffffff', '#d23a2f', 0.18, '#c9ccd2', { stripes: '#2f5fe0' }), { special: 'Colour Switch' }),
  p('glitter', 'Glitter Gel', 'Scented / glitter gel pen', 'local', 40, { ...GEL, mass: 5.5 }, L('#ff8cc3', '#ff8cc3', 0.3)),
  p('pompom', 'Pom-Pom Pen', 'School-fair pom-pom pen', 'local', 60, { ...NOV, mass: 7, com: 0.2 }, L('#ff8cc3', '#fff04d', 0.2)),
  p('torch', 'Torch Pen', 'Pen with a torch', 'local', 80, { ...NOV, mass: 12 }, L('#2b2b2b', '#c0c0c0', 0.25)),
  p('combo', 'Pen-cil Combo', 'Ball pen + pencil combo', 'local', 70, { ...NOV, mass: 11 }, L('#1d3a9a', '#d23a2f', 0.25)),
  p('calcpen', 'Calc Pen', 'Calculator pen', 'local', 90, { ...NOV, mass: 13, barrel: 'tri' }, L('#2b2b2b', '#9df27a', 0.35)),
  p('sketch', 'Sketch Pen', 'Camlin sketch pen', 'local', 15, { ...STICK, mass: 4, radius: 0.45, barrel: 'round' }, L('#2fb35a', '#2fb35a', 0.3)),
  p('highlighter', 'Lux Glow', 'Luxor highlighter', 'local', 40, { ...MARKER, mass: 9, radius: 0.7, barrel: 'tri' }, L('#fff04d', '#fff04d', 0.3, '#ffe14d')),
  p('boardmarker', 'Board Marker', 'Luxor whiteboard marker', 'local', 55, MARKER, L('#ffffff', '#2f5fe0', 0.3, '#2f5fe0')),
  p('permanent', 'Perma Marker', 'Camlin permanent marker', 'local', 50, { ...MARKER, mass: 11 }, L('#151515', '#151515', 0.3, '#151515')),
  p('klick', 'Klick Pencil', 'Camlin Klick mechanical pencil', 'local', 50, { ...STICK, mass: 7, barrel: 'hex' }, L('#1d3a9a', '#c0c0c0', 0.12)),
  p('redpen', "Teacher's Red", "Teacher's red pen", 'local', 120, { ...BALL, mass: 7 }, L('#ffffff', '#d23a2f', 0.32), { rare: true, special: 'Correction' }),

  // ---------- Town market ----------
  p('schoolfp', 'School Fountain', 'Camlin school fountain pen', 'town', 90, { ...FOUNT, mass: 11 }, L('#2f5fe0', '#2f5fe0', 0.4, '#e8c36a')),
  p('wality', 'Wally', 'Wality fountain pen', 'town', 140, FOUNT, L('#1d1d1d', '#1d1d1d', 0.42, '#e8c36a', { band: '#c0c0c0' })),
  p('airmail', 'Air Mail', 'Airmail fountain pen', 'town', 140, FOUNT, L('#7a1f1f', '#7a1f1f', 0.42, '#e8c36a', { band: '#e8c36a' })),
  p('beta', 'Arrow Beta', 'Parker Beta', 'town', 110, { ...BALL, mass: 8 }, L('#1d3a9a', '#c0c0c0', 0.3, '#9aa0a8')),
  p('vector', 'Arrow Vector', 'Parker Vector', 'town', 180, { ...BALL, mass: 10, radius: 0.4, mu: 0.28 }, L('#1d2f7a', '#c9ccd2', 0.35, '#9aa0a8')),
  p('frontier', 'Arrow Frontier', 'Parker Frontier', 'town', 260, { ...STEEL, mass: 17 }, L('#b9bfc7', '#b9bfc7', 0.35, '#9aa0a8')),
  p('jotter', 'Arrow Jotter', 'Parker Jotter (classic click)', 'town', 240, STEEL, L('#b9bfc7', '#e2e5e9', 0.28, '#9aa0a8'), { special: 'Steel Slide' }),
  p('chainpen', 'Bank Chain Pen', 'Bank-counter pen on a chain', 'town', 100, { ...BALL, mass: 9, com: -0.1 }, L('#ffffff', '#151515', 0.25)),
  p('prizepen', 'Prize-Day Pen', 'Prize-day gift-box pen', 'town', 220, { ...STEEL, mass: 18, mu: 0.27 }, L('#c9a000', '#c9a000', 0.35, '#9aa0a8')),

  // ---------- Big-city pen street ----------
  p('ratnam', 'Rajahmundry Royal', 'Ratnam (Rajahmundry)', 'city', 420, { ...EBON, mass: 23 }, L('#2e2a28', '#2e2a28', 0.42, '#e8c36a', { band: '#e8c36a' }), { rare: true }),
  p('guider', 'Godavari Guide', 'Guider (Rajahmundry)', 'city', 380, EBON, L('#3a2418', '#3a2418', 0.42, '#e8c36a', { band: '#e8c36a' })),
  p('gama', 'Parrys Classic', 'Gama (Chennai)', 'city', 300, { ...EBON, mass: 18 }, L('#1d3a9a', '#151515', 0.42, '#e8c36a', { band: '#e8c36a' })),
  p('asa', 'Mylapore Nib', 'ASA (Chennai)', 'city', 320, { ...EBON, mass: 19 }, L('#5a2a8a', '#5a2a8a', 0.42, '#e8c36a', { band: '#c0c0c0' })),
  p('ranga', 'Tamil Ebony', 'Ranga (Tamil Nadu)', 'city', 400, { ...EBON, mass: 24 }, L('#1f3d2b', '#1f3d2b', 0.42, '#e8c36a', { band: '#e8c36a' })),
  p('kanwrite', 'Kanpur Writer', 'Kanwrite (Kanpur)', 'city', 340, EBON, L('#2b2b2b', '#2b2b2b', 0.42, '#e8c36a', { band: '#c0c0c0' })),
  p('deccan', 'Deccan Classic', 'Deccan (Hyderabad)', 'city', 330, { ...EBON, mass: 20 }, L('#6b1f1f', '#6b1f1f', 0.42, '#e8c36a', { band: '#e8c36a' })),
  p('eyedropper', 'Eyedropper', 'Eyedropper ebonite pen', 'city', 360, { ...EBON, mass: 25, radius: 0.78 }, L('#3a2a20', '#3a2a20', 0.42, '#e8c36a')),
  p('jumbo', 'Jumbo Ebonite', 'Oversized ebonite "jumbo" pen', 'fair', 600, { ...EBON, mass: 32, radius: 0.9, length: 15 }, L('#2a1a10', '#2a1a10', 0.42, '#e8c36a', { band: '#e8c36a' }), { rare: true }),

  // ---------- Boss pens (pink slip only) ----------
  p('boss-monitor', "Monitor's Click", 'Class Monitor', 'boss', 0, { ...STEEL, mass: 14, mu: 0.3 }, L('#1d3a9a', '#e2e5e9', 0.3, '#9aa0a8'), { boss: true }),
  p('boss-captain', "Captain's Dart", 'Sports Captain', 'boss', 0, { ...GEL, mass: 5, mu: 0.27 }, L('#d23a2f', '#151515', 0.3), { boss: true }),
  p('boss-topper', "Topper's Nib", 'The Topper', 'boss', 0, { ...FOUNT, mass: 16, com: 0, mu: 0.33 }, L('#ffffff', '#1d3a9a', 0.42, '#e8c36a', { band: '#e8c36a' }), { boss: true }),
  p('boss-headboy', "Head Boy's Pen", 'Head Boy', 'boss', 0, { ...EBON, mass: 22 }, L('#151515', '#c0c0c0', 0.42, '#e8c36a', { band: '#c0c0c0' }), { boss: true }),
  p('boss-principal', "The Legend's Pen", "A gold-nib ebonite handed down three batches", 'boss', 0, { ...EBON, mass: 34, radius: 0.85, length: 14.8 }, L('#1a1a1a', '#1a1a1a', 0.44, '#ffd23a', { band: '#ffd23a' }), { boss: true }),
  p('golden-topper', 'Golden Topper', 'Earned with 90 stars', 'boss', 0, { ...FOUNT, mass: 18, mu: 0.34, com: 0.02 }, L('#e8c36a', '#e8c36a', 0.42, '#ffd23a'), { boss: true, rare: true }),
];

export const PEN = Object.fromEntries(PENS.map((x) => [x.id, x])) as Record<string, PenDef>;

// Tuning changes the real physics (see the design note).
export function tunedDef(pen: PenDef, tune?: Tune) {
  const t = tune || { tape: 0, band: 0, coins: 0, clip: 0 };
  const def: any = JSON.parse(JSON.stringify(pen));
  def.mu = +(pen.mu + 0.05 * t.tape + 0.02 * t.band).toFixed(3);           // tape grip / rubber band: more friction
  def.mass = +(pen.mass + 2 * t.coins).toFixed(2);                          // coins inside: heavier
  def.com = +(pen.com + 0.02 * t.coins).toFixed(3);
  if (t.band >= 2 && def.barrel === 'round') def.barrel = 'hex';            // band stops rolling
  if (t.clip >= 1) def.clip = 'cap';                                        // clip drags, stops sideways roll
  def.e = Math.max(0.2, pen.e - 0.05 * t.band);
  return def;
}

export const TUNING: { key: keyof Tune; name: string; what: string }[] = [
  { key: 'tape', name: 'Tape grip', what: 'More grip: stops sooner near the edge' },
  { key: 'band', name: 'Rubber band', what: 'Grip + soaks hits; level 2 stops rolling' },
  { key: 'coins', name: 'Coins inside', what: '+2 g each: harder to push, your flicks go shorter' },
  { key: 'clip', name: 'Clip', what: 'Clip drags: a rolling pen swings round instead of rolling off' },
];
export const tuneCost = (lvl: number) => ({ parts: lvl + 1, money: 20 * (lvl + 1) });
