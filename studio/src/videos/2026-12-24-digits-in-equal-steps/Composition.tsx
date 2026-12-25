import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as Z, Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { Arrow, CHIME, Chip, Label, Mk, NEVER, Pieces, TICK, win } from '../2026-11-15-abcabc-div-88/parts';

export const SLUG = '2026-12-24-digits-in-equal-steps';
const UP = C.primary; // climbing
const DN = C.violet; // falling
const FL = C.amber; // flat
const RED = C.red;
const OK = C.green;
const MINUS = '\u2212';

// ---------- the digit staircase: tile height = digit (0-9 scale) ----------
const Stair: React.FC<{ digits: number[]; x: number; base: number; col: string; start: number; end?: number; s?: number; stag?: number; line?: number; ceil?: boolean; floor?: boolean; strike?: number; ok?: number; steps?: { t: number[]; text: string; color?: string } }> = ({
  digits, x, base, col, start, end, s = 1, stag = 8, line, ceil, floor, strike, ok, steps,
}) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (o <= 0 || f < start - 1) return null;
  const W = 110 * s, G = 40 * s, U = 24 * s, H0 = 70 * s;
  const top = (d: number) => base - H0 - d * U;
  const cx = (i: number) => x + i * (W + G) + W / 2;
  const right = x + 4 * W + 3 * G;
  return (
    <div style={{ opacity: o }}>
      {[ceil ? 9 : -1, floor ? 0 : -1].filter((d) => d >= 0).map((d) => (
        <div key={d}>
          <div style={{ position: 'absolute', left: x - 30, top: top(d) - 2, width: right - x + 60, borderTop: `4px dashed ${C.muted}`, opacity: ease(f, start, 12) }} />
          <div style={{ position: 'absolute', left: x - 90, top: top(d) - 28, width: 50, textAlign: 'right', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, start, 12) }}>{d}</div>
        </div>
      ))}
      {digits.map((d, i) => {
        const t = start + i * stag;
        const p = ease(f, t, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (W + G), top: top(d), width: W, height: base - top(d), boxSizing: 'border-box', borderRadius: 18 * s, background: col, color: '#fff', textAlign: 'center', fontSize: 62 * s, fontWeight: 900, paddingTop: 6 * s, lineHeight: 1.1, opacity: p, transform: `translateY(${(1 - p) * 24}px)`, boxShadow: '0 4px 12px rgba(30,40,80,0.16)' }}>
            {d}
          </div>
        );
      })}
      {line !== undefined && (
        <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
          <polyline points={digits.map((d, i) => `${cx(i)},${top(d) - 14 * s}`).join(' ')} fill="none" stroke={C.ink} strokeWidth={6 * s} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1200" strokeDashoffset={1200 * (1 - ease(f, line, 24))} />
        </svg>
      )}
      {steps && digits.slice(1).map((d, i) => {
        const y1 = top(digits[i]) - 46 * s, y2 = top(d) - 46 * s;
        return (
          <div key={i}>
            <Arrow x1={cx(i) + 10 * s} y1={y1} x2={cx(i + 1) - 10 * s} y2={y2} color={steps.color ?? C.ink} t={steps.t[i]} end={end} sw={7} />
            {steps.text && <Label x={(cx(i) + cx(i + 1)) / 2} y={Math.min(y1, y2) - 70} w={160} align="center" size={48} color={steps.color ?? C.ink} start={steps.t[i] + 6} end={end}>{steps.text}</Label>}
          </div>
        );
      })}
      {strike !== undefined && (
        <div style={{ position: 'absolute', left: x - 6, top: top(digits[0]) + 20 * s, width: W + 12, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-14deg)', opacity: ease(f, strike, 8) }} />
      )}
      {ok !== undefined && <Mk x={cx(digits.length - 1) - 30} y={top(digits[digits.length - 1]) - 74} ok start={ok} size={60} end={end} />}
    </div>
  );
};

// ---------- a row of digit tiles (letters violet, '' = empty slot) with optional equal arrows ----------
const TW = 120, TH = 130;
const Row: React.FC<{ x: number; y: number; digits: string[]; start: number; end?: number; show?: number[]; pitch?: number; tw?: number; th?: number; lit?: number[]; size?: number; bad?: number; arrows?: { t: number[]; lt?: number[]; texts?: string[]; color: string }; mark?: number }> = ({
  x, y, digits, start, end, show, pitch = 230, tw = TW, th = TH, lit = [], size = 80, bad, arrows, mark,
}) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      {digits.map((d, i) => {
        const t = show ? show[i] : start;
        const p = ease(f, t, 10);
        const isL = /[a-z]/.test(d);
        const empty = d === '';
        const on = lit.includes(i);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, width: tw, height: th, boxSizing: 'border-box', borderRadius: 24, background: empty ? '#fff' : C.card, border: `${on ? 8 : 5}px ${empty ? 'dashed' : 'solid'} ${on ? C.violet : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: isL ? C.violet : C.ink, opacity: p, transform: `scale(${0.9 + 0.1 * p})`, boxShadow: '0 4px 12px rgba(30,40,80,0.10)' }}>
            {d}
          </div>
        );
      })}
      {bad !== undefined && <div style={{ position: 'absolute', left: x - 8, top: y + th / 2 - 5, width: tw + 16, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-12deg)', opacity: ease(f, bad, 8) }} />}
      {arrows && digits.slice(1).map((_, i) => (
        <div key={i}>
          <Arrow x1={x + i * pitch + tw + 12} y1={y + th / 2 + 14} x2={x + (i + 1) * pitch - 12} y2={y + th / 2 + 14} color={arrows.color} t={arrows.t[i]} end={end} sw={8} />
          {arrows.texts && <Label x={x + i * pitch + tw + (pitch - tw) / 2} y={y + th / 2 - 52} w={pitch - tw} align="center" size={48} color={arrows.color} start={arrows.lt ? arrows.lt[i] : arrows.t[i] + 6} end={end}>{arrows.texts[i]}</Label>}
        </div>
      ))}
      {mark !== undefined && <Mk x={x + (digits.length - 1) * pitch + tw + 24} y={y + th / 2 - 28} ok start={mark} size={56} end={end} />}
    </div>
  );
};

// ---------- question card, choices, tables ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number; three?: boolean }> = ({ x, y, w, size, hl = NEVER, three = false }) => {
  const f = useCurrentFrame();
  const o = ease(f, -20, 10);
  const seq = hl >= NEVER ? <span>arithmetic sequence</span> : <Mark on={hl}>arithmetic sequence</Mark>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 38px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      How many {three ? 'three' : 'four'}-digit numbers have digits that form an {seq}{three ? '?' : ' from left to right? (For example, 1357 and 5555 count.)'}
    </div>
  );
};
const CHOICES = [21, 24, 30, 33, 36];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number }> = ({ x, y, show }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 10);
        return (
          <div key={c} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 20, padding: '8px 24px', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 40, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

type TRow = { cells: [string, string, string]; t: [number, number, number]; bad?: boolean };
/** step / first digit / how many: cells fade in at their own frames. */
const Table: React.FC<{ x: number; y: number; head: [string, string, string]; start: number; end?: number; rows: TRow[]; cx?: [number, number, number]; size?: number; rh?: number }> = ({
  x, y, head, start, end, rows, cx = [90, 400, 710], size = 54, rh = 92,
}) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (o <= 0) return null;
  const cell = (txt: string, c: number, yy: number, t: number, color: string, sz: number, bold = 900) => (
    <div key={`${c}-${yy}`} style={{ position: 'absolute', left: x + cx[c] - 170, top: yy, width: 340, textAlign: 'center', whiteSpace: 'nowrap', fontSize: sz, fontWeight: bold, color, opacity: ease(f, t, 10), transform: `translateY(${(1 - ease(f, t, 10)) * 12}px)` }}>{txt}</div>
  );
  return (
    <div style={{ opacity: o }}>
      {head.map((h, c) => cell(h, c, y, start, C.muted, 40, 800))}
      <div style={{ position: 'absolute', left: x - 20, top: y + 58, width: cx[2] + 190, borderTop: `4px solid ${C.line}`, opacity: ease(f, start, 10) }} />
      {rows.map((r, i) => r.cells.map((txt, c) => cell(txt, c, y + 76 + i * rh, r.t[c], r.bad && c > 0 ? RED : c === 2 ? DN : C.ink, size)))}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end: number }> = ({ x, y, w, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const EmptyBox: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, boxSizing: 'border-box', borderRadius: '50%', border: `8px dashed ${C.muted}`, opacity: o }} />;
};

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Stair digits={[1, 3, 5, 7]} x={680} base={800} col={UP} start={-40} stag={0} steps={{ t: [Z(scene, 0, 0.3), Z(scene, 0, 0.45), Z(scene, 0, 0.6)], text: '+2', color: C.ink }} />
  </>
);

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ opacity: ease(f, Z(scene, 0, 0), 14) }}>
        <QCard x={150} y={130} w={1620} size={52} hl={Z(scene, 1, 0.75)} />
      </div>
      <Row x={280} y={500} digits={['1', '3', '5', '7']} start={Z(scene, 2, 0.1) - 5} pitch={130} tw={104} th={118} size={68} mark={Z(scene, 2, 0.25)} />
      <Row x={1100} y={500} digits={['5', '5', '5', '5']} start={Z(scene, 2, 0.65)} pitch={130} tw={104} th={118} size={68} mark={Z(scene, 2, 0.8)} />
      <ChoiceRow x={420} y={730} show={(i) => Z(scene, 3, 0.1 + 0.15 * i)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const X = 220;
  const ar = (l: number, a: number) => [Z(scene, l, a), Z(scene, l, a + 0.1), Z(scene, l, a + 0.2)];
  return (
    <>
      <Label x={960} y={80} w={1200} align="center" size={60} start={Z(scene, 0, 0.1)} end={Z(scene, 1, 0)}>same step every time</Label>
      <Row x={X} y={190} digits={['1', '3', '5', '7']} start={Z(scene, 0, 0.1)} arrows={{ t: ar(0, 0.35), lt: ar(1, 0.15), color: UP, texts: ['+2', '+2', '+2'] }} />
      <Row x={X} y={400} digits={['5', '5', '5', '5']} start={Z(scene, 1, 0.5)} arrows={{ t: ar(1, 0.6), color: FL, texts: ['0', '0', '0'] }} />
      <Row x={X} y={610} digits={['8', '7', '6', '5']} start={Z(scene, 2, 0.1)} arrows={{ t: ar(2, 0.12), color: DN, texts: [MINUS + '1', MINUS + '1', MINUS + '1'] }} />
      <Row x={1500} y={610} digits={['0']} start={Z(scene, 2, 0.6)} bad={Z(scene, 2, 0.75)} />
      <Label x={1560} y={760} w={500} align="center" size={44} color={RED} start={Z(scene, 2, 0.8)}>{"can't lead with 0"}</Label>
    </>
  );
};

// ============================================================ try1 / try2
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={130} w={1110} size={44} />
    <Row x={150} y={500} digits={['', '', '', '']} start={-30} pitch={140} tw={110} th={120} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={130} w={1110} size={48} three />
    <Row x={150} y={430} digits={['', '', '']} start={-30} pitch={140} tw={110} th={120} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-up
const SX = 200, SB = 760;
const Sol1Up: SceneComponent = ({ scene }) => {
  const q = (l: number, a: number) => Z(scene, l, a);
  const rows: TRow[] = [
    { cells: ['0', '1 to 9', '9'], t: [q(0, 0.5), q(1, 0.1), q(1, 0.8)] },
    { cells: ['+1', '1 to 6', '6'], t: [q(3, 0.05), q(3, 0.6), q(3, 0.85)] },
    { cells: ['+2', '1, 2, 3', '3'], t: [q(4, 0.05), q(4, 0.6), q(4, 0.85)] },
    { cells: ['+3', '0 \u2717', '0'], t: [q(5, 0.05), q(5, 0.55), q(5, 0.8)], bad: true },
  ];
  return (
    <>
      <Table x={1000} y={150} head={['step', 'first digit', 'how many']} start={q(0, 0.3)} rows={rows} />
      <Stair digits={[4, 4, 4, 4]} x={SX} base={SB} col={FL} start={q(0, 0.4)} end={q(1, 0.95)} />
      <Label x={SX + 280} y={SB + 16} w={500} align="center" size={44} color={FL} start={q(0, 0.6)} end={q(1, 0.95)}>step 0</Label>
      <Chip x={SX + 100} y={300} start={q(1, 0.15)} end={q(2, 0)} color={FL} size={52}>1111</Chip>
      <Chip x={SX + 320} y={300} start={q(1, 0.5)} end={q(2, 0)} color={FL} size={52}>9999</Chip>
      <Stair digits={[3, 5, 7, 9]} x={SX} base={SB} col={UP} start={q(2, 0.2)} end={q(3, 0.1)} ceil />
      <Label x={SX + 280} y={SB + 16} w={600} align="center" size={44} color={C.muted} start={q(2, 0.6)} end={q(3, 0.1)}>{"can't pass 9"}</Label>
      <Stair digits={[1, 2, 3, 4]} x={SX} base={SB} col={UP} start={q(3, 0.2)} end={q(3, 0.6)} />
      <Stair digits={[6, 7, 8, 9]} x={SX} base={SB} col={UP} start={q(3, 0.62)} end={q(4, 0)} ceil />
      <Stair digits={[1, 3, 5, 7]} x={SX} base={SB} col={UP} start={q(4, 0.1)} end={q(4, 0.4)} />
      <Stair digits={[2, 4, 6, 8]} x={SX} base={SB} col={UP} start={q(4, 0.42)} end={q(4, 0.7)} />
      <Stair digits={[3, 5, 7, 9]} x={SX} base={SB} col={UP} start={q(4, 0.72)} end={q(5, 0)} ceil />
      <Stair digits={[0, 3, 6, 9]} x={SX} base={SB} col={UP} start={q(5, 0.1)} end={q(6, 0)} ceil strike={q(5, 0.5)} />
      <Pieces x={1000} y={680} size={74} pieces={[{ tex: '6 + 3 = 9', t: q(6, 0.3), box: UP }]} />
      <Chip x={SX + 120} y={SB - 520} start={q(6, 0.5)} color={UP} size={60} solid>climb 9</Chip>
    </>
  );
};

// ============================================================ sol1-down
const Sol1Down: SceneComponent = ({ scene }) => {
  const q = (l: number, a: number) => Z(scene, l, a);
  const rows: TRow[] = [
    { cells: [MINUS + '1', '3 to 9', '7'], t: [q(1, 0.05), q(1, 0.4), q(1, 0.6)] },
    { cells: [MINUS + '2', '6 to 9', '4'], t: [q(2, 0.05), q(2, 0.25), q(2, 0.4)] },
    { cells: [MINUS + '3', '9', '1'], t: [q(2, 0.55), q(2, 0.7), q(2, 0.9)] },
    { cells: [MINUS + '4', '12 \u2717', ''], t: [q(3, 0.05), q(3, 0.15), q(3, 0.2)], bad: true },
  ];
  return (
    <>
      <Table x={1000} y={150} head={['step', 'first digit', 'how many']} start={q(1, 0)} end={q(4, 0)} rows={rows} />
      <Stair digits={[6, 4, 2, 0]} x={SX} base={SB} col={DN} start={q(0, 0.15)} end={q(1, 0)} floor line={q(0, 0.3)} ok={q(0, 0.6)} />
      <Stair digits={[3, 2, 1, 0]} x={SX} base={SB} col={DN} start={q(1, 0.4)} end={q(2, 0)} floor />
      <Stair digits={[6, 4, 2, 0]} x={SX} base={SB} col={DN} start={q(2, 0.1)} end={q(2, 0.5)} floor />
      <Stair digits={[9, 6, 3, 0]} x={SX} base={SB} col={DN} start={q(2, 0.55)} end={q(3, 0)} floor />
      <Strike x={1000 + 310} y={150 + 76 + 3 * 92 + 38} w={190} start={q(3, 0.25)} end={q(4, 0)} />
      <Pieces x={1000} y={680} size={74} pieces={[{ tex: '7 + 4 + 1 = 12', t: q(3, 0.55), box: DN }]} end={q(4, 0)} />
      <Chip x={SX + 120} y={SB - 520} start={q(3, 0.8)} end={q(4, 0)} color={DN} size={60} solid>fall 12</Chip>
      <Pieces x={200} y={250} size={92} pieces={[{ tex: '9 + 9 + 12 =', t: q(4, 0.55) }]} />
      <Chip x={200} y={480} start={q(4, 0.05)} color={FL} size={56}>flat 9</Chip>
      <Chip x={470} y={480} start={q(4, 0.25)} color={UP} size={56}>climb 9</Chip>
      <Chip x={790} y={480} start={q(4, 0.42)} color={DN} size={56}>fall 12</Chip>
      <EmptyBox x={1500} y={380} start={q(4, 0.75)} end={q(5, 0.55)} />
      <Answer x={1500} y={380} value="30" start={Math.min(q(5, 0.55), q(5, 1) - 20)} chime={CHIME} />
      <Label x={1500} y={540} w={400} align="center" size={56} color={OK} start={q(5, 0.6)}>choice C</Label>
    </>
  );
};

// ============================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const q = (l: number, a: number) => Z(scene, l, a);
  const T = (n: number) => [q(1, n), q(1, n + 0.15), q(1, n + 0.3)];
  const cx: [number, number, number] = [130, 560, 960];
  const rows: TRow[] = [
    { cells: ['1', '1, 4, 7', '3'], t: [q(3, 0.15), q(3, 0.4), q(3, 0.75)] },
    { cells: ['2, 4, 5, 7, 8', '1, 4, 7 or 2, 5, 8', '3 each'], t: [q(4, 0.05), q(4, 0.3), q(4, 0.6)] },
    { cells: ['3, 6, 9', '0, 3, 6, 9', '4 each'], t: [q(5, 0.15), q(5, 0.4), q(5, 0.75)] },
  ];
  return (
    <>
      <Row x={555} y={150} digits={['a', '', '', 'b']} start={q(0, 0.1)} end={q(2, 0)} lit={[0, 3]} />
      <Row x={555} y={150} digits={['a', '', '', 'b']} start={q(1, 0)} end={q(2, 0)} lit={[0, 3]} arrows={{ t: T(0.3), color: DN }} />
      <Label x={960} y={330} w={1000} align="center" size={56} color={DN} start={q(1, 0.7)} end={q(3, 0)}>gap = 3 steps</Label>
      <Row x={555} y={150} digits={['1', '3', '5', '7']} start={q(2, 0)} show={[q(2, 0), q(2, 0.55), q(2, 0.75), q(2, 0)]} lit={[0, 3]} />
      <Table x={170} y={400} head={['first digit', 'last digit', 'choices']} start={q(3, 0)} rows={rows} cx={cx} size={50} />
      <Pieces x={1420} y={462} size={56} pieces={[{ tex: '6 \\times 3 = 18', t: q(6, 0.1) }]} />
      <Pieces x={1420} y={554} size={56} pieces={[{ tex: '3 \\times 4 = 12', t: q(6, 0.4) }]} />
      <Pieces x={1420} y={710} size={60} pieces={[{ tex: '18 + 12 = 30', t: q(6, 0.7), box: OK }]} />
    </>
  );
};

// ============================================================ traps
const CW = 420, CY = 150, CH = 600;
const cardX = (i: number) => 110 + i * 440;
const TCard: React.FC<{ i: number; letter: string; num: string; start: number; end?: number; children: React.ReactNode }> = ({ i, letter, num, start, end, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 10) : win(f, start, end);
  if (o <= 0) return null;
  return (
    <>
    <div style={{ position: 'absolute', left: cardX(i), top: CY, width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, textAlign: 'center' }}>
      <div style={{ fontSize: 80, fontWeight: 900, color: RED, marginTop: 24 }}><span style={{ color: C.muted, fontSize: 52, marginRight: 14 }}>{letter}</span>{num}</div>
    </div>
    {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (l: number, a: number) => Z(scene, l, a);
  const flash = f >= q(3, 0.25);
  const zero = (s: string) => (
    <div style={{ fontSize: 60, fontWeight: 900, letterSpacing: 4, margin: '10px 0' }}>
      <span style={{ color: flash ? RED : C.ink, transform: flash ? `scale(${1 + 0.25 * Math.sin(Math.min(1, (f - q(3, 0.25)) / 20) * Math.PI)})` : undefined, display: 'inline-block' }}>0</span>
      <span>{s.slice(1)}</span>
    </div>
  );
  return (
    <>
      <TCard i={0} letter="A" num="21" start={q(0, 0.1)}>
        <Row x={cardX(0) + 70} y={CY + 170} digits={['5', '5', '5', '5']} start={q(0, 0.3)} pitch={64} tw={56} th={74} size={48} />
        <Label x={cardX(0) + CW / 2} y={CY + 280} w={360} align="center" size={44} color={FL} start={q(0, 0.4)}>step 0 left out</Label>
        <Pieces x={cardX(0) + CW / 2} w={CW} y={CY + 400} size={56} pieces={[{ tex: '30 - 9 = 21', t: q(0, 0.7) }]} />
      </TCard>
      <TCard i={1} letter="B" num="24" start={q(1, 0.1)}>
        <Label x={cardX(1) + CW / 2} y={CY + 190} w={360} align="center" size={46} start={q(1, 0.3)}>too few</Label>
        <Pieces x={cardX(1) + CW / 2} w={CW} y={CY + 290} size={56} pieces={[{ tex: '9 + 12 + 6', t: q(1, 0.55) }]} />
        <Pieces x={cardX(1) + CW / 2} w={CW} y={CY + 380} size={56} pieces={[{ tex: '= 27', t: q(1, 0.7) }]} />
      </TCard>
      <TCard i={2} letter="D" num="33" start={q(2, 0.1)}>
        <div style={{ position: 'absolute', left: cardX(2), width: CW, textAlign: 'center', top: CY + 150, opacity: ease(f, q(2, 0.4), 10) }}>{zero('0123')}{zero('0246')}{zero('0369')}</div>
        <Pieces x={cardX(2) + CW / 2} w={CW} y={CY + 450} size={56} pieces={[{ tex: '30 + 3 = 33', t: q(2, 0.85) }]} />
      </TCard>
      <Label x={cardX(2) + CW / 2} y={CY + CH + 24} w={460} align="center" size={46} color={RED} start={q(3, 0.5)}>{"can't start with 0"}</Label>
      <TCard i={3} letter="E" num="36" start={q(4, 0.1)}>
        <Label x={cardX(3) + CW / 2} y={CY + 190} w={360} align="center" size={44} start={q(4, 0.3)}>4 choices each</Label>
        <Pieces x={cardX(3) + CW / 2} w={CW} y={CY + 330} size={64} pieces={[{ tex: '9 \\times 4 = 36', t: q(4, 0.6) }]} />
      </TCard>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  void scene;
  return (
    <>
      <QCard x={150} y={140} w={1620} size={60} three />
      <Row x={560} y={480} digits={['', '', '']} start={-30} pitch={260} tw={140} th={150} />
    </>
  );
};

// ============================================================ variant-answer
const VariantAnswer: SceneComponent = ({ scene }) => {
  const q = (l: number, a: number) => Z(scene, l, a);
  return (
    <>
      <Row x={560} y={90} digits={['a', '', 'b']} start={-20} pitch={260} tw={140} th={150} lit={[0, 2]} arrows={{ t: [q(0, 0.35), q(0, 0.45)], color: DN }} />
      <Label x={890} y={285} w={1000} align="center" size={56} color={DN} start={q(0, 0.7)}>gap is even</Label>
      <Chip x={620} y={380} start={q(1, 0.1)} color={UP} size={54}>odd {'\u2026'} odd</Chip>
      <Chip x={1060} y={380} start={q(1, 0.55)} color={DN} size={54}>even {'\u2026'} even</Chip>
      <Pieces x={560} y={500} size={70} pieces={[{ tex: '5 \\times 5 = 25', t: q(2, 0.55) }]} />
      <Pieces x={1060} y={500} size={70} pieces={[{ tex: '4 \\times 5 = 20', t: q(3, 0.5) }]} />
      <Row x={1060} y={620} digits={['0']} start={q(3, 0.15)} bad={q(3, 0.3)} pitch={100} tw={80} th={90} size={56} />
      <Label x={1170} y={645} w={500} size={44} color={RED} start={q(3, 0.3)}>{"0 can't be first"}</Label>
      <Pieces x={560} y={730} size={74} pieces={[{ tex: '25 + 20 =', t: q(4, 0.4) }]} />
      <EmptyBox x={1700} y={770} start={q(4, 0.6)} end={q(5, 0.4)} />
      <Answer x={1700} y={770} value="45" start={Math.min(q(5, 0.4), q(5, 1) - 20)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (l: number, a: number) => Z(scene, l, a);
  const e0 = q(1, 0);
  const plate = ease(f, q(1, 0.05), 12);
  return (
    <>
      <Stair digits={[4, 4, 4, 4]} x={120} base={520} col={FL} start={q(0, 0.1)} end={e0} s={0.8} />
      <Stair digits={[1, 3, 5, 7]} x={680} base={520} col={UP} start={q(0, 0.25)} end={e0} s={0.8} />
      <Stair digits={[8, 6, 4, 2]} x={1240} base={520} col={DN} start={q(0, 0.4)} end={e0} s={0.8} />
      <Label x={344} y={545} w={400} align="center" size={46} color={FL} start={q(0, 0.15)} end={e0}>flat</Label>
      <Label x={904} y={545} w={400} align="center" size={46} color={UP} start={q(0, 0.3)} end={e0}>climb</Label>
      <Label x={1464} y={545} w={400} align="center" size={46} color={DN} start={q(0, 0.45)} end={e0}>fall</Label>
      <Row x={555} y={660} digits={['a', '', '', 'b']} start={q(0, 0.6)} end={e0} lit={[0, 3]} />
      <div style={{ position: 'absolute', left: 640, top: 330, width: 640, height: 220, boxSizing: 'border-box', borderRadius: 26, background: '#f4f6fb', border: '10px solid #b9bfd0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, letterSpacing: 14, color: C.ink, opacity: plate, transform: `scale(${0.92 + 0.08 * plate})` }}>2468</div>
      <SignOff start={q(1, 0.6)} text="Catch you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-up': Sol1Up,
  'sol1-down': Sol1Down,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the climbing staircase of tiles 1 3 5 7. No count, no table, never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same Jump', <span key="b" style={{ color: C.red }}>Every Time</span>]}>
    <div style={{ position: 'relative', width: 680, height: 600 }}>
      <Stair digits={[1, 3, 5, 7]} x={50} base={560} col={UP} start={-60} stag={0} s={1.1} />
    </div>
  </ThumbFrame>
);
void pop;
