// Odd or Even: hand cricket rules, the habit-reading CPU and the commentary box.
export type Side = 'you' | 'cpu';
export type Fmt = 'super' | 't5' | 'test';
export type Diff = 'easy' | 'medium' | 'hard';
export type Phase = 'start' | 'call' | 'tpick' | 'tres' | 'ready' | 'live' | 'reveal' | 'review' | 'end';

export const FORMATS: Record<Fmt, { name: string; balls: number; wkts: number; blurb: string }> = {
  super: { name: 'Super Over', balls: 6, wkts: 1, blurb: '6 balls · 1 wicket' },
  t5: { name: 'T5', balls: 30, wkts: 2, blurb: '5 overs · 2 wickets' },
  test: { name: 'Test', balls: 0, wkts: 1, blurb: 'No ball limit · bat till out' },
};
export const DIFFS: Record<Diff, { name: string; p: number; blurb: string }> = {
  easy: { name: 'Easy', p: 0.15, blurb: 'Bowls like the class topper' },
  medium: { name: 'Medium', p: 0.35, blurb: 'Watches your hand' },
  hard: { name: 'Hard', p: 0.55, blurb: 'Reads you like a guide book' },
};

export type Ball = { you: number; cpu: number; runs: number; out: boolean; free?: boolean; pp?: boolean; overturned?: boolean; timeout?: boolean };
export type Inn = { bat: Side; runs: number; wkts: number; balls: number; log: Ball[]; ppLeft: number; ppUsed: boolean; reviewUsed: boolean; freeNext: boolean; cpuRun: number[] };
export type Result = { outcome: 'win' | 'loss' | 'tie'; yourRuns: number; money: number; noto: number; margin: string };
export type Toss = { call: 'odd' | 'even'; you: number; cpu: number; won: boolean; cpuChoice: 'bat' | 'bowl'; choice?: 'bat' | 'bowl' };
export type G = {
  phase: Phase; fmt: Fmt; diff: Diff; call?: 'odd' | 'even'; toss?: Toss;
  inns: Inn[]; cur: number; last?: Ball; pop?: string; popKind?: 'runs' | 'out' | 'safe'; plain?: string; line: string; after?: Phase;
  batHist: number[]; bowlHist: number[]; picks: number[]; key: number; result?: Result;
};

export const rnd = () => 1 + Math.floor(Math.random() * 6);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const clone = (g: G): G => JSON.parse(JSON.stringify(g));
const argmax = (c: number[]) => {
  const best = Math.max(...c.slice(1));
  return pick([1, 2, 3, 4, 5, 6].filter((n) => c[n] === best));
};
const freq = (h: number[]) => { const c = Array(7).fill(0); h.forEach((n) => c[n]++); return argmax(c); };

// Markov guess over the last two picks; falls back to plain frequency.
export function predict(h: number[]): number | null {
  if (!h.length) return null;
  if (h.length >= 3) {
    const a = h[h.length - 2], b = h[h.length - 1];
    const c = Array(7).fill(0); let seen = 0;
    for (let i = 2; i < h.length; i++) if (h[i - 2] === a && h[i - 1] === b) { c[h[i]]++; seen++; }
    if (seen) return argmax(c);
  }
  return freq(h.slice(-12));
}

function cpuPick(role: 'bowl' | 'bat', guess: number | null, diff: Diff) {
  if (guess && Math.random() < DIFFS[diff].p) return role === 'bowl' ? guess : pick([1, 2, 3, 4, 5, 6].filter((n) => n !== guess));
  return rnd();
}

export const ov = (b: number) => `${Math.floor(b / 6)}.${b % 6}`;
export const target = (g: G) => (g.cur === 1 ? g.inns[0].runs + 1 : 0);
const newInn = (bat: Side): Inn => ({ bat, runs: 0, wkts: 0, balls: 0, log: [], ppLeft: 0, ppUsed: false, reviewUsed: false, freeNext: false, cpuRun: [] });

export const newGame = (fmt: Fmt = 'super', diff: Diff = 'medium'): G => ({
  phase: 'start', fmt, diff, inns: [], cur: 0, line: 'Good evening and welcome to the last bench. Toss coming up.',
  batHist: [], bowlHist: [], picks: [], key: 0,
});

// ---- toss ----
export function doToss(g: G, you: number): G {
  const s = clone(g);
  const cpu = rnd(); const sum = you + cpu;
  const won = (sum % 2 === 0 ? 'even' : 'odd') === s.call;
  s.toss = { call: s.call, you, cpu, won, cpuChoice: Math.random() < 0.5 ? 'bat' : 'bowl' };
  s.phase = 'tres';
  s.line = won ? `${you} + ${cpu} = ${sum}. You called it. Bat or bowl, captain?` : `${you} + ${cpu} = ${sum}. Toss gone. CPU chooses to ${s.toss.cpuChoice} first.`;
  return s;
}
export function startMatch(g: G, youBat: boolean): G {
  const s = clone(g);
  s.inns = [newInn(youBat ? 'you' : 'cpu')]; s.cur = 0; s.last = undefined; s.pop = undefined; s.plain = undefined; s.result = undefined;
  s.phase = 'live'; s.key++;
  s.line = youBat ? 'You walk out to bat. Pick fast, the shot clock is ticking.' : 'Ball in hand. Bowl the number it will not see coming.';
  return s;
}

// ---- commentary ----
const L = {
  you: {
    1: ['Just a single. Strike rotated like a sensible boy.', 'One run. Mummy would approve.'],
    2: ['Two runs, pushed into the gap.', 'Quick two. Good running between the benches.'],
    3: ['Three! The fielder at the window was sleeping.', 'Three runs, placed past the duster.'],
    4: ['FOUR! Straight past the monitor\'s desk.', 'Four runs. Shot hai, boss.'],
    5: ['Five! Not in any coaching manual, but who cares.', 'Five runs. Proper gully shot.'],
    6: ['SIX! Out of the classroom, into the corridor!', 'Thumb up, ball gone. Maximum!'],
  } as Record<number, string[]>,
  cpu: ['CPU takes {n}. Bowl something smarter.', '{n} more for the computer. It is reading you, yaar.', 'The machine knocks {n}. Field placement, anyone?', 'Easy {n} for the CPU. Bowler needs a plan.'],
  youOut: ['OUT! Same number. Bowler knew it all along.', 'Gone! Walk back slowly, everyone is watching.', 'Caught out! Fingers matched, game over for this batter.'],
  pattern: ['Gone to {n} again. The bowler had spotted the pattern.', '{n} one time too many. The CPU was waiting for it.'],
  cpuOut: ['OUT! You read the computer like a guide book.', 'Got him! The CPU walks back to the pavilion.', 'Wicket! Same fingers, and the machine is done.'],
  free: ['Same number, but it is a free hit. Bach gaya!'],
  freeOn: ['CPU bowled {n} three times in a row. FREE HIT next ball!'],
  pp: ['Powerplay on! Next over, every run counts double.'],
  overturned: ['Third umpire says NOT OUT. Lucky escape, boss.', 'Replay shows a finger bent. NOT OUT!'],
  upheld: ['Review lost. Out is out. Bag pack karo.', 'Umpire\'s call stays. Back to the bench.'],
  timeout: ['Shot clock gone! The hand just flapped out a {n}.'],
  inningsYou: ['Innings over. Now bowl tight and defend {t}.'],
  inningsCpu: ['Innings over. Target {t}. Time to chase.'],
};
const say = (a: string[], n?: number) => pick(a).replace('{n}', String(n ?? ''));

// ---- one ball ----
export function playBall(g: G, n: number, timeout = false): G {
  const s = clone(g);
  const I = s.inns[s.cur]; const youBat = I.bat === 'you';
  const hist = youBat ? s.batHist : s.bowlHist;
  const guess = predict(hist);
  const cpu = cpuPick(youBat ? 'bowl' : 'bat', guess, s.diff);
  hist.push(n); if (hist.length > 30) hist.shift();
  s.picks.push(n);

  const batN = youBat ? n : cpu, bowlN = youBat ? cpu : n;
  const free = I.freeNext; I.freeNext = false;
  const pp = I.ppLeft > 0; if (pp) I.ppLeft--;
  const same = batN === bowlN;
  const out = same && !free;
  const runs = out ? 0 : batN * (pp ? 2 : 1);
  const ball: Ball = { you: n, cpu, runs, out, free, pp, timeout };
  I.balls++; I.runs += runs; I.log.push(ball);
  s.last = ball; s.key++;

  if (out) {
    s.pop = 'OUT!'; s.popKind = 'out';
    s.line = youBat ? (guess === n ? say(L.pattern, n) : say(L.youOut)) : say(L.cpuOut);
  } else {
    s.pop = `+${runs} RUN${runs === 1 ? '' : 'S'}${pp ? ' ×2' : ''}`; s.popKind = same ? 'safe' : 'runs';
    s.line = same ? say(L.free) : youBat ? say(L.you[batN]) : say(L.cpu, runs);
  }
  s.plain = out ? (youBat ? `OUT! Same number (${n})` : `You got the CPU out! Same number (${n})`)
    : same ? `Same number (${n}), but free hit: not out. ${youBat ? 'You' : 'CPU'} scored ${runs}`
    : youBat ? `You scored ${runs}${pp ? ' (doubled)' : ''}` : `CPU scored ${runs}`;
  if (timeout) { s.line = say(L.timeout, n) + ' ' + s.line; s.plain = `Too slow, random ${n}. ` + s.plain; }

  // free hit: the CPU bowler repeats one number three balls running
  if (youBat) {
    I.cpuRun = [...I.cpuRun, cpu].slice(-3);
    if (I.cpuRun.length === 3 && I.cpuRun.every((x) => x === cpu)) { I.freeNext = true; I.cpuRun = []; s.line += ' ' + say(L.freeOn, cpu); }
  }

  if (out) {
    if (youBat && !I.reviewUsed) { s.phase = 'review'; s.pop = 'OUT?'; return s; }
    I.wkts++;
  }
  return settle(s);
}

export function review(g: G, take: boolean): G {
  const s = clone(g);
  const I = s.inns[s.cur]; const b = I.log[I.log.length - 1];
  if (take) I.reviewUsed = true;
  if (take && Math.random() < 0.5) {
    b.out = false; b.overturned = true; s.last = b;
    s.pop = 'NOT OUT'; s.popKind = 'safe'; s.line = say(L.overturned); s.plain = 'NOT OUT on review! You survive.';
  } else {
    I.wkts++; s.pop = 'OUT!'; s.popKind = 'out';
    if (take) s.line = say(L.upheld);
    s.plain = take ? 'Review lost. You are OUT.' : 'You are OUT.';
  }
  s.key++;
  return settle(s);
}

export function powerplay(g: G): G {
  const s = clone(g); const I = s.inns[s.cur];
  if (I.bat !== 'you' || I.ppUsed) return g;
  I.ppUsed = true; I.ppLeft = 6; s.line = say(L.pp);
  return s;
}

function settle(s: G): G {
  const I = s.inns[s.cur]; const f = FORMATS[s.fmt];
  const chased = s.cur === 1 && I.runs >= target(s);
  const done = I.wkts >= f.wkts || (f.balls > 0 && I.balls >= f.balls) || chased;
  s.phase = 'reveal';
  if (!done) { s.after = 'live'; return s; }
  if (s.cur === 0) {
    s.after = 'ready';
    s.line += ' ' + say(I.bat === 'you' ? L.inningsYou : L.inningsCpu).replace('{t}', String(I.runs + 1));
    return s;
  }
  s.after = 'end';
  s.result = result(s);
  return s;
}

// called when the reveal pause ends
export function advance(g: G): G {
  const s = clone(g);
  if (s.after === 'ready' && s.cur === 0) {
    s.inns.push(newInn(s.inns[0].bat === 'you' ? 'cpu' : 'you')); s.cur = 1;
    s.last = undefined; s.pop = undefined; s.plain = undefined;
  }
  s.phase = s.after || 'live'; s.after = undefined;
  return s;
}

function result(s: G): Result {
  const you = s.inns.find((i) => i.bat === 'you')!, cpu = s.inns.find((i) => i.bat === 'cpu')!;
  const chase = s.inns[1], f = FORMATS[s.fmt];
  const outcome = you.runs > cpu.runs ? 'win' : you.runs < cpu.runs ? 'loss' : 'tie';
  let margin = 'Scores level. Nobody buys the samosas.';
  if (outcome !== 'tie') {
    const chaserWon = chase.runs > s.inns[0].runs;
    const who = (chaserWon ? chase.bat : s.inns[0].bat) === 'you' ? 'You' : 'CPU';
    if (chaserWon) {
      const left = f.wkts - chase.wkts;
      margin = `${who} won by ${left} wicket${left === 1 ? '' : 's'}` + (f.balls ? ` with ${f.balls - chase.balls} ball${f.balls - chase.balls === 1 ? '' : 's'} to spare` : '');
    } else {
      const d = s.inns[0].runs - chase.runs;
      margin = `${who} won by ${d} run${d === 1 ? '' : 's'}`;
    }
  }
  const r = you.runs;
  return { outcome, yourRuns: r, margin, money: outcome === 'win' ? 20 + Math.floor(r / 2) : 5 + Math.floor(r / 4), noto: outcome === 'win' ? 10 : 0 };
}

export function favourite(picks: number[]) {
  if (picks.length < 4) return null;
  const c = Array(7).fill(0); picks.forEach((n) => c[n]++);
  const n = c.indexOf(Math.max(...c.slice(1)), 1);
  return { n, pct: Math.round((c[n] / picks.length) * 100) };
}
