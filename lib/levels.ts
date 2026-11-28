// The Blacklist: 30 rivals, Class 6 to Class 10. Level 6 of each class is a boss with a pink-slip draw.
export type Level = {
  n: number; cls: number; name: string; style: string; pen: string; cpu: 'easy' | 'medium' | 'hard' | 'topper';
  twist: 'plain' | 'c6' | 'c7' | 'c8' | 'c9' | 'c10'; need: number; reward: number; taunt: string; boss?: string;
};

export const LEVELS: Level[] = [
  { n: 1, cls: 6, name: 'Chintu', style: 'Clueless', pen: 'pinpoint', cpu: 'easy', twist: 'plain', need: 0, reward: 30, taunt: 'First day? Same.' },
  { n: 2, cls: 6, name: 'Pinky', style: 'Wild', pen: 'glitter', cpu: 'easy', twist: 'plain', need: 40, reward: 35, taunt: 'Glitter never loses.' },
  { n: 3, cls: 6, name: 'The Twins', style: 'Sneaky', pen: 'natraj', cpu: 'easy', twist: 'c6', need: 90, reward: 40, taunt: 'Our pencil never rolls off. Try.' },
  { n: 4, cls: 6, name: 'Raghu', style: 'Bully', pen: 'gripper', cpu: 'medium', twist: 'c6', need: 150, reward: 45, taunt: 'Grip King, baby.' },
  { n: 5, cls: 6, name: 'Lab boy', style: 'Sneaky', pen: 'pentonic', cpu: 'medium', twist: 'plain', need: 220, reward: 50, taunt: 'I measured this desk.' },
  { n: 6, cls: 6, name: 'Class Monitor', style: 'Boss', pen: 'boss-monitor', cpu: 'medium', twist: 'c6', need: 300, reward: 120, taunt: "I'm writing your name on the board.", boss: 'boss-monitor' },
  { n: 7, cls: 7, name: 'Sonu', style: 'Wild', pen: 'technotip', cpu: 'medium', twist: 'c7', need: 380, reward: 60, taunt: 'Ink everywhere. My fault.' },
  { n: 8, cls: 7, name: 'Meera', style: 'Precise', pen: 'octane', cpu: 'medium', twist: 'c7', need: 460, reward: 60, taunt: 'Measure twice, flick once.' },
  { n: 9, cls: 7, name: 'Bunty', style: 'Bully', pen: 'boardmarker', cpu: 'medium', twist: 'c7', need: 550, reward: 65, taunt: 'Marker beats pen.' },
  { n: 10, cls: 7, name: 'Drawing-class Divya', style: 'Trickster', pen: 'highlighter', cpu: 'medium', twist: 'c7', need: 650, reward: 70, taunt: 'Stay inside the lines.' },
  { n: 11, cls: 7, name: 'Faizal', style: 'Sneaky', pen: 'klick', cpu: 'hard', twist: 'c7', need: 750, reward: 75, taunt: 'Click. Gone.' },
  { n: 12, cls: 7, name: 'Sports Captain', style: 'Boss', pen: 'boss-captain', cpu: 'hard', twist: 'c7', need: 860, reward: 200, taunt: 'Laps for the loser.', boss: 'boss-captain' },
  { n: 13, cls: 8, name: 'Neha', style: 'Precise', pen: 'schoolfp', cpu: 'hard', twist: 'c8', need: 980, reward: 80, taunt: 'Fountain pens are for winners.' },
  { n: 14, cls: 8, name: 'Kittu', style: 'Wild', pen: 'pompom', cpu: 'hard', twist: 'c8', need: 1100, reward: 85, taunt: 'The pom-pom is lucky.' },
  { n: 15, cls: 8, name: 'Rahul', style: 'Bully', pen: 'beta', cpu: 'hard', twist: 'c8', need: 1230, reward: 90, taunt: "Dad's pen. Don't scratch it." },
  { n: 16, cls: 8, name: 'Anjali', style: 'Trickster', pen: 'fourcolour', cpu: 'hard', twist: 'c8', need: 1370, reward: 95, taunt: 'Four colours, four tricks.' },
  { n: 17, cls: 8, name: 'Vicky', style: 'Sneaky', pen: 'chainpen', cpu: 'hard', twist: 'c8', need: 1520, reward: 100, taunt: 'Stole it from the bank. Kidding.' },
  { n: 18, cls: 8, name: 'The Topper', style: 'Boss', pen: 'boss-topper', cpu: 'topper', twist: 'c8', need: 1680, reward: 300, taunt: 'I already know your next flick.', boss: 'boss-topper' },
  { n: 19, cls: 9, name: 'Exchange student', style: 'Precise', pen: 'vector', cpu: 'hard', twist: 'c9', need: 1850, reward: 110, taunt: 'Is this a sport here?' },
  { n: 20, cls: 9, name: 'Section rival', style: 'Bully', pen: 'frontier', cpu: 'hard', twist: 'c9', need: 2030, reward: 115, taunt: '9B owns this corridor.' },
  { n: 21, cls: 9, name: 'Tuition gang', style: 'Trickster', pen: 'wality', cpu: 'hard', twist: 'c9', need: 2220, reward: 120, taunt: 'Sir taught us this move.' },
  { n: 22, cls: 9, name: 'Lab partner', style: 'Sneaky', pen: 'airmail', cpu: 'topper', twist: 'c9', need: 2420, reward: 125, taunt: 'Careful near the geometry box.' },
  { n: 23, cls: 9, name: 'Senior', style: 'Precise', pen: 'jotter', cpu: 'topper', twist: 'c9', need: 2630, reward: 130, taunt: 'I won this desk in 2019.' },
  { n: 24, cls: 9, name: 'Head Boy', style: 'Boss', pen: 'boss-headboy', cpu: 'topper', twist: 'c9', need: 2850, reward: 400, taunt: 'Badge says I win.', boss: 'boss-headboy' },
  { n: 25, cls: 10, name: 'School champion', style: 'Wild', pen: 'prizepen', cpu: 'topper', twist: 'c10', need: 3080, reward: 140, taunt: 'Three trophies. Count them.' },
  { n: 26, cls: 10, name: 'Board-exam ghost', style: 'Precise', pen: 'gama', cpu: 'topper', twist: 'c10', need: 3320, reward: 150, taunt: 'One round. No second chance.' },
  { n: 27, cls: 10, name: 'Farewell DJ', style: 'Trickster', pen: 'kanwrite', cpu: 'topper', twist: 'c10', need: 3570, reward: 160, taunt: 'Last song, last flick.' },
  { n: 28, cls: 10, name: 'Library monitor', style: 'Sneaky', pen: 'guider', cpu: 'topper', twist: 'c10', need: 3830, reward: 170, taunt: 'Shhh. Soft flicks only.' },
  { n: 29, cls: 10, name: 'School Captain', style: 'Bully', pen: 'ranga', cpu: 'topper', twist: 'c10', need: 4100, reward: 180, taunt: 'Captain three years running. Do the maths.' },
  { n: 30, cls: 10, name: 'The Last Bench Legend', style: 'Boss', pen: 'boss-principal', cpu: 'topper', twist: 'c10', need: 4400, reward: 600, taunt: "Nobody's beaten me since Class 6.", boss: 'boss-principal' },
];

export const level = (n: number) => LEVELS.find((l) => l.n === n)!;
export const nextLevel = (beaten: number[]) => LEVELS.find((l) => !beaten.includes(l.n)) || null;
