'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSave, updateSave, addNotoriety, addMoney } from '@/lib/save';
import { newGame, play, legal, result, cpuMove, VANISH_CAP, type Diff, type Variant, type P } from './ai';
import { ClassicBoard, UltimateBoard, XO_CSS } from './Board';
import EndDialog from './EndDialog';
import { nextLevel } from '@/lib/levels';

type Outcome = 'w' | 'd' | 'l';
const DIFFS: { id: Diff; label: string }[] = [{ id: 'easy', label: 'Easy' }, { id: 'medium', label: 'Medium' }, { id: 'hard', label: 'Hard' }];
const VARIANTS: { id: Variant; label: string; need: number; rule: string }[] = [
  { id: 'classic', label: 'Classic', need: 0, rule: 'Three in a row. You start every other game.' },
  { id: 'vanish', label: 'Vanish', need: 10, rule: `Only your last 3 marks stay. The faded one goes next. Draw after ${VANISH_CAP} moves.` },
  { id: 'ultimate', label: '9-board', need: 20, rule: 'Your square sends her to that small board. Win 3 small boards in a row.' },
];
const NOTO: Record<Diff, { w: number; d: number }> = { hard: { w: 60, d: 40 }, medium: { w: 25, d: 10 }, easy: { w: 8, d: 0 } };

function reward(diff: Diff, v: Variant, o: Outcome) {
  const noto = o === 'l' ? 0 : Math.round(NOTO[diff][o] * (v === 'classic' ? 1 : 1.5));
  return { noto, cash: o === 'w' ? 10 : o === 'd' ? 5 : 0 };
}
const starter = (n: number): P => (n % 2 ? 'O' : 'X');

// tally marks: four strokes and a slash through for five
function Tally({ n, red }: { n: number; red?: boolean }) {
  if (!n) return <span className="pencil">–</span>;
  const groups = Math.ceil(n / 5), col = red ? 'var(--red)' : 'var(--ink)';
  return (
    <svg width={groups * 26} height={20} viewBox={`0 0 ${groups * 26} 20`} style={{ verticalAlign: 'middle' }}>
      {Array.from({ length: groups }, (_, gi) => {
        const k = Math.min(5, n - gi * 5), x0 = gi * 26 + 2;
        return (
          <g key={gi} stroke={col} strokeWidth={2} strokeLinecap="round">
            {Array.from({ length: Math.min(4, k) }, (_, i) => <line key={i} x1={x0 + i * 5} y1={3 + (i % 2)} x2={x0 + i * 5 + (i % 2 ? 1 : -1)} y2={17} />)}
            {k === 5 && <line x1={x0 - 3} y1={15} x2={x0 + 19} y2={5} />}
          </g>
        );
      })}
    </svg>
  );
}

export default function XOGame() {
  const s = useSave();
  const rec = s.records.xo;
  const played = rec.w + rec.d;
  const [diff, setDiff] = useState<Diff>('medium');
  const [variant, setVariant] = useState<Variant>('classic');
  const [gameNo, setGameNo] = useState(0);
  const [g, setG] = useState(() => newGame('classic', 'X'));
  const [outcome, setOutcome] = useState<{ o: Outcome; noto: number; cash: number; resigned?: boolean } | null>(null);
  const [tally, setTally] = useState({ w: 0, d: 0, l: 0 });
  const [dialog, setDialog] = useState(false);
  const [flash, setFlash] = useState(false);   // "Draw!" stamped on the board before the dialog
  const [paused, setPaused] = useState(false); // after "Change difficulty": the Topper waits for Start
  const settled = useRef(-1);
  const timer = useRef<ReturnType<typeof setTimeout>>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const res = useMemo(() => result(g), [g]);
  const moves = useMemo(() => (res || outcome ? [] : legal(g)), [g, res, outcome]);
  const myTurn = !outcome && !res && g.turn === 'X';
  const inPlay = g.moves > 0 && !outcome;

  function settle(o: Outcome, resigned = false) {
    if (settled.current === gameNo) return;
    settled.current = gameNo;
    const pay = reward(diff, variant, o);
    updateSave((sv) => { sv.records.xo[o] += 1; });
    if (pay.noto) addNotoriety(pay.noto);
    if (pay.cash) addMoney(pay.cash);
    setTally((t) => ({ ...t, [o]: t[o] + 1 }));
    setOutcome({ o, ...pay, resigned });
    // let the last mark / red cross-out land first; a draw gets a stamp on the board
    if (o === 'd') setFlash(true);
    timer.current = setTimeout(() => { setFlash(false); setDialog(true); }, resigned ? 150 : o === 'd' ? 1200 : 750);
  }

  // the Topper thinks, then writes
  useEffect(() => {
    if (res || outcome || paused || g.turn !== 'O') return;
    const t = setTimeout(() => setG((cur) => (cur === g ? play(g, cpuMove(g, diff)) : cur)), 450 + Math.random() * 300);
    return () => clearTimeout(t);
  }, [g, res, outcome, diff, paused]);

  useEffect(() => {
    if (res && !outcome) settle(res.winner === 'X' ? 'w' : res.winner === 'O' ? 'l' : 'd');
  }, [res]); // eslint-disable-line react-hooks/exhaustive-deps

  function restart(v: Variant, next: number) {
    setG(newGame(v, starter(next)));
    setOutcome(null);
    setDialog(false); setFlash(false);
    if (timer.current) clearTimeout(timer.current);
  }
  const nextGame = (pause = false) => { const n = gameNo + 1; setGameNo(n); setPaused(pause); restart(variant, n); };
  const pickCell = (i: number) => { if (myTurn && moves.includes(i)) { setPaused(false); setG(play(g, i)); } };
  const nx = nextLevel(s.beaten);
  const rival = nx && s.notoriety >= nx.need ? { n: nx.n, name: nx.name } : null;
  const canPick = (i: number) => myTurn && moves.includes(i);
  const activeBoards = myTurn && variant === 'ultimate' ? [...new Set(moves.map((m) => Math.floor(m / 9)))] : [];
  const stake = (o: Outcome) => reward(diff, variant, o);
  const vInfo = VARIANTS.find((v) => v.id === variant)!;

  const status = outcome
    ? outcome.resigned ? 'You gave up. The Topper smirks.' : outcome.o === 'w' ? 'You beat the Topper!' : outcome.o === 'd' ? 'Draw! She underlines it twice.' : 'The Topper wins. Again.'
    : paused && g.moves === 0 ? (g.turn === 'X' ? 'Pick a difficulty, then make your move.' : 'Pick a difficulty, then tap Start.')
    : myTurn ? (g.moves === 0 ? 'You start. You are X.' : variant === 'ultimate' && g.next === -1 ? 'Your turn: any open board.' : 'Your turn.')
      : 'The Topper is thinking…';

  return (
    <div style={{ position: 'relative' }}>
      <style>{XO_CSS}</style>
      <div className="pencil tiny" style={{ display: 'flex', justifyContent: 'space-between', letterSpacing: 1 }}>
        <span>MATHS · ROUGH WORK</span><span>PAGE NO. <b>24</b></span>
      </div>
      <div className="h" style={{ fontSize: 30, lineHeight: 1.1, marginTop: 2 }}><span className="hl p">X · O</span> vs the Topper</div>

      <div className="row" style={{ gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
        {DIFFS.map((d) => (
          <button key={d.id} className="btn" disabled={inPlay && diff !== d.id} onClick={() => { if (!inPlay) { setDiff(d.id); restart(variant, gameNo); } }}
            style={{ fontSize: 16, padding: '0 10px', background: diff === d.id ? 'var(--hy)' : '#fff' }}>{d.label}</button>
        ))}
      </div>

      <div style={{ marginTop: 8, fontSize: 16 }}>
        You <b>{rec.w}</b> · Draws <b>{rec.d}</b> · Topper <b className="red">{rec.l}</b>{' '}
        {diff === 'hard' && variant === 'classic' && <span className="pencil small">(she never loses)</span>}
      </div>
      <div className="small" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 2 }}>
        <span className="pencil">This period:</span>
        <span>W <Tally n={tally.w} /></span><span>D <Tally n={tally.d} /></span><span>L <Tally n={tally.l} red /></span>
      </div>

      <div className="scrawl" style={{ fontSize: 22, marginTop: 6, minHeight: 28, color: outcome?.o === 'l' ? 'var(--red)' : 'var(--ink)' }}>{status}</div>

      {/* the board, over leftover maths rough work */}
      <div style={{ position: 'relative', marginTop: 4, ...(variant === 'ultimate' ? { marginLeft: -40 } : {}) }}>
        <div className="scrawl" aria-hidden style={{ position: 'absolute', left: variant === 'ultimate' ? 44 : 4, top: -6, fontSize: 19, color: 'var(--pencil)', opacity: 0.42, lineHeight: 1.1, pointerEvents: 'none' }}>
          x² + 5x + 6 = 0<br />(x+2)(x+3)
        </div>
        <div className="scrawl" aria-hidden style={{ position: 'absolute', right: 2, bottom: -4, fontSize: 18, color: 'var(--pencil)', opacity: 0.4, pointerEvents: 'none', transform: 'rotate(-4deg)' }}>
          <s>∴ x = 2, 3</s> x = −2, −3
        </div>
        <div style={{ padding: '14px 4px' }}>
          {variant === 'ultimate'
            ? <UltimateBoard g={g} res={res} onPick={pickCell} canPick={canPick} active={activeBoards} />
            : <ClassicBoard g={g} res={res} onPick={pickCell} canPick={canPick} />}
        </div>
        {flash && <div className="scrawl xo-stamp" aria-hidden style={{ position: 'absolute', left: '50%', top: '50%', fontSize: 64, color: 'var(--red)', background: 'rgba(252,249,240,.85)', padding: '0 18px', border: '3px solid var(--red)', borderRadius: '14px 22px 12px 26px', pointerEvents: 'none', whiteSpace: 'nowrap' }}>Draw!</div>}
      </div>

      {outcome && dialog && (
        <EndDialog o={outcome.o} resigned={outcome.resigned} noto={outcome.noto} cash={outcome.cash} diff={diff} variant={variant} rival={rival}
          onAgain={() => nextGame()} onChange={() => nextGame(true)} onClose={() => setDialog(false)} />
      )}
      {paused && g.moves === 0 && g.turn === 'O' ? (
        <div style={{ textAlign: 'center' }}><button className="btn solid" onClick={() => setPaused(false)}>Start (she goes first)</button></div>
      ) : outcome ? (
        <div className="row" style={{ justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn solid" onClick={() => nextGame()}>Play again</button>
          {!dialog && !flash && <button className="btn" style={{ fontSize: 16 }} onClick={() => setDialog(true)}>Result</button>}
        </div>
      ) : inPlay ? (
        <div style={{ textAlign: 'right' }}><button className="btn" style={{ fontSize: 15, padding: '0 10px' }} onClick={() => settle('l', true)}>Give up</button></div>
      ) : null}

      <div className="row" style={{ gap: 6, marginTop: 12 }}>
        {VARIANTS.map((v) => {
          const locked = played < v.need;
          return (
            <button key={v.id} className="btn" disabled={locked || (inPlay && variant !== v.id)}
              onClick={() => { if (!locked && !inPlay) { setVariant(v.id); restart(v.id, gameNo); } }}
              style={{ flex: 1, minWidth: 0, fontSize: 16, padding: '2px 4px', flexDirection: 'column', gap: 0, lineHeight: 1.1, background: variant === v.id ? 'var(--hy)' : '#fff', borderStyle: locked ? 'dashed' : 'solid' }}>
              {v.label}
              {locked && <span className="tiny" style={{ fontFamily: 'var(--font-hand)' }}>{played}/{v.need} W+D</span>}
            </button>
          );
        })}
      </div>
      <div className="pencil small" style={{ marginTop: 4 }}>{vInfo.rule}</div>

      <div className="chit yellow" style={{ marginTop: 12, transform: 'rotate(-1deg)', fontSize: 15, lineHeight: 1.25 }}>
        {diff === 'hard' ? <>Hold a draw on Hard: <b>+{stake('d').noto} notoriety</b>. Beat her: <b>+{stake('w').noto}</b> (rare).</>
          : diff === 'medium' ? <>Beat Medium: <b>+{stake('w').noto} notoriety</b>. Draw: <b>+{stake('d').noto}</b>.</>
            : <>Beat Easy: <b>+{stake('w').noto} notoriety</b>. Try Hard for the big ones.</>}
        {' '}Win <b>₹10</b>, draw <b>₹5</b>.{variant !== 'classic' && <> Variant bonus <b>+50%</b> included.</>}
      </div>
      {played < 20 && <div className="pencil tiny" style={{ marginTop: 6 }}>Wins and draws so far: {played}. Vanish opens at 10, 9-board at 20.</div>}
    </div>
  );
}
