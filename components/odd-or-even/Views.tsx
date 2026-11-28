'use client';
// Toss, match, innings break and result screens. Plain-language status first, commentary second.
import Link from 'next/link';
import Hand from './Hand';
import { G, Ball, Inn, FORMATS, DIFFS, newGame, doToss, startMatch, review, powerplay, target, ov } from './engine';

export type VP = { g: G; setG: (g: G) => void };
export const NUMS = [1, 2, 3, 4, 5, 6];
const HOW_BAT = 'Pick 1 to 6. Different from the CPU: you score your number. Same number: you are OUT.';
const HOW_BOWL = 'Pick 1 to 6. Same number as the CPU: the CPU is OUT. Different: the CPU scores its number.';
const runsWord = (n: number) => `${n} run${n === 1 ? '' : 's'}`;
const ballsWord = (n: number) => `${n} ball${n === 1 ? '' : 's'}`;

export function TossView({ g, setG }: VP) {
  const t = g.toss;
  const shown = g.phase === 'tres';
  const decided = shown && (!t.won || !!t.choice);
  const youBat = t ? (t.won ? t.choice === 'bat' : t.cpuChoice === 'bowl') : false;
  return (
    <>
      <div className="oe-duel">
        <HandBadge n={shown ? t.you : 0} who="you" />
        <span className="vs">vs</span>
        <HandBadge n={shown ? t.cpu : 0} who="cpu" />
      </div>

      {g.phase === 'call' && (
        <>
          <div className="oe-res">Toss: call odd or even</div>
          <div className="oe-row">
            {(['odd', 'even'] as const).map((c) => (
              <button key={c} className="oe-btn oe-w" style={{ fontSize: 24, padding: '14px 0' }}
                onClick={() => setG({ ...g, call: c, phase: 'tpick', line: `${c === 'odd' ? 'Odd' : 'Even'} it is. Show your fingers.` })}>{c}</button>
            ))}
          </div>
        </>
      )}
      {g.phase === 'tpick' && (
        <>
          <div className="oe-res">You called {g.call.toUpperCase()}. Now show 1 to 6 fingers.</div>
          <div className="oe-nums">{NUMS.map((n) => <NumBtn key={n} n={n} on={false} disabled={false} act={(v) => setG(doToss(g, v))} />)}</div>
        </>
      )}
      {shown && (
        <div className="oe-panel oe-bigcard">
          <div className="hd">{t.you} + {t.cpu} = {t.you + t.cpu} · {(t.you + t.cpu) % 2 ? 'odd' : 'even'} · you called {t.call}</div>
          <div className="body">
            <div className="oe-head" style={{ fontSize: 32 }}>{t.won ? 'You won the toss!' : 'CPU won the toss.'}</div>
            {t.won && !t.choice && (
              <>
                <p>Do you want to bat first or bowl first?</p>
                <div className="oe-row">
                  <button className="oe-btn oe-g" style={{ padding: '14px 0' }} onClick={() => setG({ ...g, toss: { ...t, choice: 'bat' }, line: 'The captain chooses to bat.' })}>Bat first</button>
                  <button className="oe-btn oe-n" style={{ padding: '14px 0' }} onClick={() => setG({ ...g, toss: { ...t, choice: 'bowl' }, line: 'The captain chooses to bowl.' })}>Bowl first</button>
                </div>
              </>
            )}
            {decided && (
              <>
                <p style={{ fontSize: 21, fontWeight: 700 }}>{youBat ? 'You bat first.' : (t.won ? 'You bowl first. CPU bats.' : 'CPU bats first, you bowl.')}</p>
                <p className="oe-hint">{youBat ? HOW_BAT : HOW_BOWL} You get 1.5 seconds per ball.</p>
                <button className="oe-btn oe-g" style={{ width: '100%', fontSize: 24, padding: '16px 0', marginTop: 6 }} onClick={() => setG(startMatch(g, youBat))}>Start the match</button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function thisOver(I: Inn): (Ball | null)[] {
  const start = I.balls === 0 ? 0 : Math.floor((I.balls - 1) / 6) * 6;
  const b: (Ball | null)[] = I.log.slice(start, start + 6);
  while (b.length < 6) b.push(null);
  return b;
}

// a hand with a big numeral badge under it, so nobody has to count fingers
export function HandBadge({ n, who, size = 84 }: { n: number; who: 'you' | 'cpu'; size?: number }) {
  return (
    <div className="oe-hb">
      <Hand n={n} size={size} mirror={who === 'cpu'} skin={who === 'cpu' ? '#e6ac7c' : '#d79b6b'} />
      <div className={`badge ${who}`}>{n || '?'}</div>
      <div className="who">{who === 'you' ? 'You' : 'CPU'}</div>
    </div>
  );
}

function Status({ g, I, youBat }: { g: G; I: Inn; youBat: boolean }) {
  const need = target(g) - I.runs;
  const f = FORMATS[g.fmt];
  const left = f.balls ? f.balls - I.balls : 0;
  let sit: string;
  if (g.cur === 0) sit = youBat ? 'Set a target for the CPU.' : 'CPU bats first. Get it out cheaply.';
  else if (need <= 0) sit = youBat ? 'Target reached!' : 'CPU has reached the target.';
  else sit = `${youBat ? 'You need' : 'CPU needs'} ${runsWord(need)}${f.balls ? ` from ${ballsWord(left)}` : ''}${youBat ? '' : '. Stop them!'}`;
  return (
    <div className={`oe-status ${youBat ? 'bat' : 'bowl'}`}>
      <div className="big">{youBat ? 'You are batting' : 'You are bowling'}</div>
      <div className="sit">{sit}</div>
    </div>
  );
}

function Score({ g }: { g: G }) {
  const f = FORMATS[g.fmt];
  const cur = g.inns[g.cur];
  const row = (side: 'you' | 'cpu') => {
    const inn = g.inns.find((i) => i.bat === side);
    const batting = cur?.bat === side && g.phase !== 'ready';
    const played = inn && (inn.balls || batting);
    return (
      <div className={`tr ${side} ${batting ? 'on' : ''}`}>
        <span className="nm">{side === 'you' ? 'You' : 'CPU'}</span>
        <span className="rs">{played ? inn.runs : ''}</span>
        <span className="bl">{played ? `${inn.balls}${f.balls ? ` of ${f.balls}` : ''} balls${inn.wkts ? ` · ${inn.wkts} out` : ''}` : 'yet to bat'}</span>
        {batting && (
          <span className="dots">{thisOver(inn).map((b, i) => (
            <i key={i} className={!b ? '' : b.out ? 'w' : 'r'}>{b ? (b.out ? 'W' : b.runs) : ''}</i>
          ))}</span>
        )}
      </div>
    );
  };
  return (
    <div className="oe-score">
      <div className="hd"><span>{f.name}</span>{g.cur === 1 && <span>Target {target(g)}</span>}</div>
      {row('you')}{row('cpu')}
    </div>
  );
}

function NumBtn({ n, on, disabled, act }: { n: number; on: boolean; disabled: boolean; act: (n: number) => void }) {
  return (
    <button className={`oe-btn oe-num ${on ? 'oe-g' : 'oe-w'}`} disabled={disabled} aria-label={String(n)}
      onPointerDown={(e) => { e.preventDefault(); act(n); }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(n); } }}>
      <span className="v">{n}</span>
      <Hand n={n} size={17} mini />
    </button>
  );
}

export function Match({ g, I, youBat, act, setG }: VP & { I: Inn; youBat: boolean; act: (n: number) => void }) {
  const last = g.phase === 'reveal' || g.phase === 'review' ? g.last : undefined;
  const tone = !last ? '' : g.popKind === 'out' ? (youBat ? 'bad' : 'good') : g.popKind === 'safe' ? 'good' : youBat ? 'good' : '';
  const hint = I.balls < 2 ? (youBat ? 'Pick a number. Same as CPU = you are out.' : 'Pick a number. Same as CPU = CPU is out.') : 'Pick your number!';
  const showPP = youBat && !I.ppUsed && (g.phase === 'live' || g.phase === 'reveal');

  return (
    <>
      <Status g={g} I={I} youBat={youBat} />
      <Score g={g} />
      <div className="oe-duel">
        <HandBadge n={last?.you || 0} who="you" />
        <span className="vs">vs</span>
        <HandBadge n={last?.cpu || 0} who="cpu" />
      </div>
      <div key={last ? g.key : 'wait'} className={`oe-res ${tone} ${last ? 'pop' : 'wait'}`}>
        {last && g.plain ? g.plain : g.phase === 'live' ? hint : '\u00a0'}
      </div>

      {g.phase === 'review' ? (
        <div className="oe-row">
          <button className="oe-btn oe-g" style={{ padding: '14px 0' }} onClick={() => setG(review(g, true))}>Review it (50/50)</button>
          <button className="oe-btn oe-w" style={{ padding: '14px 0' }} onClick={() => setG(review(g, false))}>Accept out</button>
        </div>
      ) : (
        <>
          <div className="oe-clock"><i key={g.key} className={g.phase === 'live' ? 'run' : 'idle'} /></div>
          <div className="oe-nums">
            {NUMS.map((n) => <NumBtn key={n} n={n} on={!!last && last.you === n} disabled={g.phase !== 'live'} act={act} />)}
          </div>
        </>
      )}

      {(showPP || I.ppLeft > 0 || I.freeNext) && (
        <div className="oe-twists">
          {showPP && <button className="oe-btn oe-w" onClick={() => setG(powerplay(g))}>Powerplay: double runs for 6 balls</button>}
          {I.ppLeft > 0 && <span className="oe-tag oe-g">Double runs · {ballsWord(I.ppLeft)} left</span>}
          {I.freeNext && <span className="oe-tag oe-g blink">Free hit: you can&apos;t be out</span>}
        </div>
      )}
    </>
  );
}

export function Break({ g, setG }: VP) {
  const first = g.inns[0];
  const youChase = g.inns[1].bat === 'you';
  const tgt = first.runs + 1;
  const f = FORMATS[g.fmt];
  return (
    <div className="oe-panel oe-bigcard" style={{ marginTop: 8 }}>
      <div className="hd">Innings over</div>
      <div className="body">
        <div className="oe-head" style={{ fontSize: 32 }}>{first.bat === 'you' ? `You scored ${first.runs}.` : `CPU scored ${first.runs}.`}</div>
        <p style={{ fontSize: 22, fontWeight: 700, margin: '6px 0' }}>
          {youChase ? `You need ${tgt} to win.` : `CPU needs ${tgt} to win. Stop them!`}
        </p>
        <p className="oe-hint">{f.balls ? `${ballsWord(f.balls)}, ` : 'No ball limit, '}{f.wkts} wicket{f.wkts > 1 ? 's' : ''}. {youChase ? HOW_BAT : HOW_BOWL}</p>
        <Score g={g} />
        <button className="oe-btn oe-g" style={{ width: '100%', fontSize: 24, padding: '16px 0', marginTop: 12 }}
          onClick={() => setG({ ...g, phase: 'live', key: g.key + 1 })}>{youChase ? 'Start the chase' : 'Start bowling'}</button>
      </div>
    </div>
  );
}

export function End({ g, setG }: VP) {
  const r = g.result!;
  const head = r.outcome === 'win' ? 'You win' : r.outcome === 'loss' ? 'CPU wins' : 'Tie';
  const again = (phase: 'call' | 'start') => {
    const s = newGame(g.fmt, g.diff);
    setG({ ...s, phase, line: phase === 'call' ? 'Rematch! Captains back in the middle. Odd or even?' : s.line });
  };
  return (
    <>
      <div className={`oe-final ${r.outcome}`}>
        <div className="oe-head">{head}</div>
        <div className="mg">{r.margin}</div>
      </div>
      <div className="oe-reward">
        <div><b>+₹{r.money}</b> pocket money{r.noto ? <> · <b>+{r.noto}</b> notoriety</> : null}</div>
        <div style={{ fontSize: 15 }}>Your innings: {r.yourRuns} runs. Pocket money buys and tunes pens for Pen Fight.</div>
      </div>
      <div className="oe-panel">
        <div className="hd">Scorecard · {FORMATS[g.fmt].name} · {DIFFS[g.diff].name}</div>
        <table className="oe-tbl"><tbody>
          {(['you', 'cpu'] as const).map((side) => {
            const I = g.inns.find((x) => x.bat === side);
            return (
              <tr key={side}>
                <td><b>{side === 'you' ? 'You' : 'CPU'}</b>
                  <div className="oe-log">{I.log.map((b, j) => <b key={j} className={b.out ? 'w' : b.free || b.pp ? 'f' : ''}>{b.out ? 'W' : b.runs}</b>)}</div>
                </td>
                <td><b style={{ fontSize: 20 }}>{I.runs}/{I.wkts}</b><br /><span style={{ fontSize: 13 }}>{ov(I.balls)} ov</span></td>
              </tr>
            );
          })}
        </tbody></table>
      </div>
      <div className="oe-row">
        <button className="oe-btn oe-g" style={{ padding: '12px 0' }} onClick={() => again('call')}>Rematch</button>
        <button className="oe-btn oe-w" style={{ padding: '12px 0' }} onClick={() => again('start')}>Change format</button>
      </div>
      <div className="oe-row">
        <Link href="/" className="oe-btn oe-n" style={{ textAlign: 'center', padding: '10px 0' }}>Back to the index</Link>
      </div>
    </>
  );
}
