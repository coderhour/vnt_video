import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-two-by-three-colors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red; // error red: traps and strikes only, never a square fill
const MET = '#6b7488';
const INK = '#333333';

// puzzle colors (fixed everywhere); the puzzle's red is pinker than the error red
type Col = 'R' | 'B' | 'Y';
const PC: Record<Col, string> = { R: '#e8505b', B: '#3b82f6', Y: '#f5c518' };
const PT: Record<Col, string> = { R: '#fff', B: '#fff', Y: '#333' };

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const p of w.split('-')) if (p) out.push([p, fr]);
  return out;
};
/** Scene-relative frame of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame near the end of line i's audio (answer chimes), for lines whose word timing is a single burst. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Green number tag (circle), optionally struck out. */
const Tag: React.FC<{ x: number; y: number; v: string; start: number; end?: number; strike?: number; color?: string }> = ({ x, y, v, start, end = INF, strike, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 64, height: 64, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: strike !== undefined && f >= strike ? 0.55 : 1 }}>
      {v}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -8, top: 28, width: 80 * ease(f, strike, 10), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-30deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

// ---------- the squares ----------
type Fill = [Col, number, number?];
type CellProps = {
  x: number; y: number; s: number; fills?: Fill[]; q?: number; pulse?: number; ring?: string; ringAt?: number; ringEnd?: number; dim?: number;
  dash?: boolean; label?: React.ReactNode; labelAt?: number; labelColor?: string; labelRedAt?: number; start?: number; end?: number;
};
const Cell: React.FC<CellProps> = ({ x, y, s, fills = [], q, pulse, ring, ringAt = 0, ringEnd = INF, dim = 1, dash = false, label, labelAt = 0, labelColor = C.ink, labelRedAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const act = [...fills].reverse().find(([, a, b = INF]) => f >= a && f < b);
  const bg = act ? PC[act[0]] : '#fff';
  const p = act ? 0.8 + 0.2 * Math.min(1.1, pop(f, act[1])) : 1;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  const fs = Math.max(48, Math.round(s * 0.42));
  const showRing = ring && f >= ringAt && f < ringEnd;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s >= 100 ? 16 : 10, background: bg, border: `${s >= 100 ? 5 : 3}px ${dash ? 'dashed' : 'solid'} ${INK}`,
      boxShadow: `${showRing ? `0 0 0 8px ${ring}, ` : ''}${act && act[0] !== 'Y' ? 'inset 0 0 0 3px rgba(255,255,255,0.75)' : 'none'}`.replace(/, none$/, ''),
      opacity: dim * ease(f, start, 8), transform: `scale(${p * (1 + 0.1 * pl)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: act ? PT[act[0]] : MET }}>
      {act ? act[0] : q !== undefined && f >= q ? '?' : label !== undefined && f >= labelAt ? <span style={{ color: f >= labelRedAt ? RED : labelColor }}>{label}</span> : null}
    </div>
  );
};

/** A rows×cols board; `cell(r, c)` gives each square's props (x, y, s are filled in). */
const Grid: React.FC<{ cx: number; top: number; s: number; cols?: number; rows?: number; gap?: number; cell: (r: number, c: number) => Partial<CellProps> }> = ({ cx, top, s, cols = 3, rows = 2, gap = 8, cell }) => {
  const w = cols * s + (cols - 1) * gap;
  const x0 = cx - w / 2;
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push(<Cell key={`${r}-${c}`} x={x0 + c * (s + gap)} y={top + r * (s + gap)} s={s} {...cell(r, c)} />);
  return <>{out}</>;
};

/** A two-square column (top over bottom) that pops in; optional ring, dashed outline, shake, red ✗, dimming. */
const MCol: React.FC<{ x: number; y: number; s: number; top: Col; bot: Col; start: number; end?: number; ring?: [string, number, number?]; dash?: boolean; shake?: number; cross?: number; dim?: [number, number] }> = ({
  x, y, s, top, bot, start, end = INF, ring, dash, shake, cross, dim,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sh = shake !== undefined && f >= shake && f < shake + 22 ? Math.sin((f - shake) * 1.7) * 12 : 0;
  const dv = dim && f >= dim[0] ? dim[1] : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: 2 * s + 8, opacity: ease(f, start, 8) * dv * (1 - ease(f, end - 7, 7)), transform: `translateX(${sh}px) scale(${Math.min(1.05, pop(f, start))})` }}>
      {ring && f >= ring[1] && (ring[2] === undefined || f < ring[2]) && <div style={{ position: 'absolute', left: -14, top: -14, right: -14, bottom: -14, border: `8px solid ${ring[0]}`, borderRadius: 22, boxSizing: 'border-box' }} />}
      <Cell x={0} y={0} s={s} fills={[[top, -99]]} dash={dash} />
      <Cell x={0} y={s + 8} s={s} fills={[[bot, -99]]} dash={dash} />
      {cross !== undefined && f >= cross && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: s, height: 2 * s + 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: RED, transform: `scale(${Math.min(1.1, pop(f, cross))})`, textShadow: '0 0 6px #fff, 0 0 6px #fff' }}>✗</div>
      )}
    </div>
  );
};

/** A colour swatch, optionally struck out by a red line. */
const Sw: React.FC<{ x: number; y: number; c: Col; start: number; end?: number; s?: number; strike?: number }> = ({ x, y, c, start, end = INF, s = 66, strike }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, opacity: (strike !== undefined && f >= strike ? 0.5 : 1) * (1 - ease(f, end - 7, 7)) }}>
      <Cell x={0} y={0} s={s} fills={[[c, start]]} />
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -6, top: s / 2 - 5, width: (s + 12) * ease(f, strike, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)', transformOrigin: '50% 50%' }} />}
    </div>
  );
};
/** A centred run of swatches. */
const SwRow: React.FC<{ cx: number; y: number; items: [Col, number, number?][]; end?: number; s?: number }> = ({ cx, y, items, end = INF, s = 66 }) => {
  const total = items.length * s + (items.length - 1) * 8;
  return <>{items.map(([c, st, sk], i) => <Sw key={i} x={cx - total / 2 + i * (s + 8)} y={y} c={c} start={st} strike={sk} end={end} s={s} />)}</>;
};

/** A neighbour-must-differ badge. */
const Neq: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 42, top: y - 42, width: 84, height: 84, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }}>≠</div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color?: string }> = ({ x1, y1, x2, y2, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (d: number) => ex + Math.cos(a + d) * 30, hy = (d: number) => ey + Math.sin(a + d) * 30;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g stroke={color} strokeWidth={12} strokeLinecap="round" fill="none" opacity={Math.min(1, p * 2)}>
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        <polyline points={`${hx(Math.PI - 0.5)},${hy(Math.PI - 0.5)} ${ex},${ey} ${hx(Math.PI + 0.5)},${hy(Math.PI + 0.5)}`} />
      </g>
    </svg>
  );
};

// ---------- question card and the five choice chips ----------
const CHOICES = ['36', '48', '54', '72', '96'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A {mk(m1, '2-by-3 rectangle')} is split into {mk(m2, '6 unit squares')}. Each square is colored red, blue or yellow so that any two squares that {mk(m3, 'share a side have different colors')}. How many colorings are there?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - greenAt) / 14)) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- shelves of top rows (solution 2, traps) ----------
const LEFT_ROWS: Col[][] = [['R', 'B', 'R'], ['R', 'Y', 'R'], ['B', 'R', 'B'], ['B', 'Y', 'B'], ['Y', 'R', 'Y'], ['Y', 'B', 'Y']];
const RIGHT_ROWS: Col[][] = [['R', 'B', 'Y'], ['R', 'Y', 'B'], ['B', 'R', 'Y'], ['B', 'Y', 'R'], ['Y', 'R', 'B'], ['Y', 'B', 'R']];
const Shelf: React.FC<{ x: number; y: number; rows: Col[][]; starts: number[]; ring?: [number, number?]; s?: number; end?: number }> = ({ x, y, rows, starts, ring, s = 64, end = INF }) => (
  <>
    {rows.map((row, k) => (
      <div key={k}>
        {row.map((c, j) => (
          <Cell key={j} x={x + j * (s + 4)} y={y + k * (s + 8)} s={s} fills={[[c, starts[k]]]} start={starts[k]} end={end}
            ring={k === 0 && ring ? VIO : undefined} ringAt={ring ? ring[0] : 0} ringEnd={ring && ring[1] !== undefined ? ring[1] : INF} />
        ))}
      </div>
    ))}
  </>
);

// =====================================================================================
// intro
const SNAKE: [number, number, Col][] = [[0, 0, 'R'], [0, 1, 'B'], [0, 2, 'Y'], [1, 2, 'R'], [1, 1, 'Y'], [1, 0, 'B']];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bub = wf(scene, 0, 'ninety six');
  const wrong = wf(scene, 0, 'wrong');
  return (
    <>
      <Grid cx={560} top={256} s={170} cell={(r, c) => {
        const k = SNAKE.findIndex(([a, b]) => a === r && b === c);
        return { fills: [[SNAKE[k][2], 12 + k * 10]] };
      }} />
      <Chip x={1000} y={210} start={4} color={VIO} size={60}>Walt</Chip>
      <div style={{ position: 'absolute', left: 1000, top: 320, opacity: ease(f, bub, 10), transform: `scale(${0.9 + 0.1 * ease(f, bub, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 40, padding: '14px 44px', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>96 colorings!</div>
      {f >= wrong && (
        <div style={{ position: 'absolute', left: 1640, top: 250, fontSize: 190, fontWeight: 900, color: RED, transform: `rotate(-10deg) scale(${Math.min(1.15, pop(f, wrong))})`, textShadow: '0 0 8px #fff, 0 0 8px #fff' }}>✗</div>
      )}
    </>
  );
};

// question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const two = wf(scene, 1, 'six unit squares');
  const pulses = [wf(scene, 3, 'thirty six'), wf(scene, 3, 'forty eight'), wf(scene, 3, 'fifty four'), wf(scene, 3, 'seventy two'), wf(scene, 3, 'ninety six')];
  const cleared = f >= 30;
  const swStarts = [wf(scene, 2, 'red'), wf(scene, 2, 'blue'), wf(scene, 2, 'yellow')];
  return (
    <>
      <Grid cx={560 - 200 * k} top={256 + 14 * k} s={170 - 40 * k} cell={(r, c) => {
        const i = SNAKE.findIndex(([a, b]) => a === r && b === c);
        return { fills: cleared ? [] : [[SNAKE[i][2], -99]], pulse: two + (r * 3 + c) * 3 };
      }} />
      <QCard x={700} y={150} w={1170} m1={wf(scene, 1, 'two by three')} m2={wf(scene, 1, 'six unit squares')} m3={wf(scene, 2, 'share a side')} />
      <ChoiceRow x={700} y={600} size={52} pulses={pulses} />
      {(['R', 'B', 'Y'] as Col[]).map((c, i) => <Sw key={c} x={318 + i * 100} y={600} s={84} c={c} start={swStarts[i]} />)}
    </>
  );
};

// asked
const Asked: SceneComponent = ({ scene }) => {
  const CX = 400, TOP = 330, S = 150;
  const x0 = CX - 233;
  const dia = wf(scene, 1, 'may match');
  return (
    <>
      <Grid cx={CX} top={TOP} s={S} cell={() => ({})} />
      <Neq x={x0 + S + 4} y={TOP + S / 2} start={wf(scene, 0, 'side by side')} />
      <Neq x={x0 + S / 2} y={TOP + S + 4} start={wf(scene, 0, 'stacked')} />
      <Chip x={760} y={340} start={wf(scene, 0, 'side by side')} color={GRN} soft size={52}>Side neighbors: different colors</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <AskedLine x1={x0 + S - 46} y1={TOP + S - 46} x2={x0 + S + 8 + 46} y2={TOP + S + 8 + 46} start={dia} />
      </svg>
      <Chip x={760} y={470} start={wf(scene, 1, 'corner')} color={VIO} soft size={52}>Corner touch: OK</Chip>
      <Label x={400} y={680} start={dia} size={52} color={MET}>may match</Label>
      <Chip x={760} y={600} start={wf(scene, 1, 'all three colors')} color={VIO} soft size={52}>Not all 3 colors needed</Chip>
    </>
  );
};
const AskedLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={MET} strokeWidth={10} strokeDasharray="22 16" strokeLinecap="round" />;
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1300} />
    <ChoiceRow x={60} y={530} size={48} />
    <Grid cx={270} top={640} s={96} cell={() => ({})} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const PAIRS6: [Col, Col][] = [['R', 'B'], ['R', 'Y'], ['B', 'R'], ['B', 'Y'], ['Y', 'R'], ['Y', 'B']];

const Sol1First: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const sweep = [wf(scene, 0, 'left to right'), wf(scene, 0, 'left to right', 1), wf(scene, 0, 'left to right', 2)];
  const SX = 293;
  const colX = (i: number) => SX - 181 + i * 118;
  const t1 = wf(scene, 1, 'can be', 1), t2 = wf(scene, 1, 'the three'), t3 = wf(scene, 1, 'colors') + 4;
  const three = wf(scene, 1, 'any of');
  const f = useCurrentFrame();
  const sixAt = wf(scene, 2, 'six ways', 1);
  const two = wf(scene, 2, 'two choices');
  return (
    <>
      <Grid cx={SX} top={150} s={110} cell={() => ({})} />
      {[0, 1, 2].map((i) => (
        <Label key={i} x={colX(i) + 55} y={392} start={4} size={52} color={MET}>{i + 1}</Label>
      ))}
      {[0, 1, 2].map((i) => {
        const s0 = sweep[i], e0 = i < 2 ? sweep[i + 1] : L1;
        return <Win key={i} from={s0} to={e0}><div style={{ position: 'absolute', left: colX(i) - 8, top: 142, width: 126, height: 244, border: `7px solid ${VIO}`, borderRadius: 18, boxSizing: 'border-box' }} /></Win>;
      })}
      {f >= L1 && <div style={{ position: 'absolute', left: colX(0) - 8, top: 142, width: 126, height: 244, border: `7px solid ${VIO}`, borderRadius: 18, boxSizing: 'border-box', opacity: ease(f, L1, 8) }} />}
      {/* the big first column */}
      <Cell x={615} y={250} s={170} start={L1} fills={[['R', t1, t2], ['B', t2, t3], ['Y', t3, L2], ['R', L2]]} />
      <Cell x={615} y={428} s={170} start={L1} />
      <SwRow cx={955} y={290} s={90} items={[['R', three], ['B', three + 8], ['Y', three + 16]]} end={L2} />
      <Label x={1180} y={290} start={wf(scene, 1, 'the three', 1)} end={L2} size={72} color={GRN} center={false} weight={900}>3</Label>
      <SwRow cx={904} y={468} s={90} items={[['B', two + 4], ['Y', two + 12]]} />
      <Label x={1075} y={468} start={two} size={72} color={GRN} center={false} weight={900}>2</Label>
      <EqSplit x={1250} y={330} size={72} parts={[[T`3 \times 2 =`, wf(scene, 2, 'three times two')], [T`6`, wf(scene, 2, 'six ways')]]} lastColor={OK} />
      {PAIRS6.map(([a, b], i) => <MCol key={i} x={1100 + i * 100} y={640} s={80} top={a} bot={b} start={sixAt + 4 + i * 6} />)}
    </>
  );
};

const Sol1Next: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const nxt = wf(scene, 0, 'next column');
  const red = wf(scene, 1, 'red'), blue = wf(scene, 1, 'blue');
  const p1 = wf(scene, 5, 'blue over red'), p2 = wf(scene, 5, 'blue over yellow'), p3 = wf(scene, 5, 'yellow over red');
  const yy = wf(scene, 4, 'yellow over yellow');
  const cand = wf(scene, 4, 'two times two');
  const CAND: [Col, Col][] = [['B', 'R'], ['B', 'Y'], ['Y', 'R'], ['Y', 'Y']];
  return (
    <>
      {/* column 1 */}
      <Cell x={435} y={250} s={170} fills={[['R', red]]} />
      <Cell x={435} y={428} s={170} fills={[['B', blue]]} />
      {/* column 2 */}
      <Cell x={675} y={250} s={170} q={nxt} ring={VIO} ringAt={nxt} ringEnd={L2} fills={[['B', p1, p2], ['B', p2, p3], ['Y', p3]]} />
      <Cell x={675} y={428} s={170} q={nxt} ring={VIO} ringAt={nxt} ringEnd={L2} fills={[['R', p1, p2], ['Y', p2, p3], ['R', p3]]} />
      {/* the six first columns (L0), fading when column 1 becomes red over blue */}
      {PAIRS6.map(([a, b], i) => <MCol key={i} x={1000 + i * 120} y={270} s={80} top={a} bot={b} start={4 + i * 4} end={red + 6} ring={i === 0 ? [VIO, L1] : undefined} />)}
      {/* swatches for column 2 */}
      <SwRow cx={1004} y={290} items={[['R', wf(scene, 2, 'next to red', 2), wf(scene, 2, 'so')], ['B', wf(scene, 2, 'blue')], ['Y', wf(scene, 2, 'yellow')]]} end={L4} s={90} />
      <SwRow cx={1004} y={468} items={[['B', wf(scene, 3, 'blue'), wf(scene, 3, 'so')], ['R', wf(scene, 3, 'red')], ['Y', wf(scene, 3, 'yellow')]]} end={L4} s={90} />
      {/* four candidate columns */}
      {CAND.map(([a, b], i) => (
        <MCol key={i} x={1000 + i * 170} y={270} s={100} top={a} bot={b} start={cand + i * 8}
          shake={i === 3 ? yy : undefined} cross={i === 3 ? wf(scene, 4, 'breaks') : undefined}
          dim={i === 3 ? [wf(scene, 4, 'breaks') + 14, 0.45] : undefined}
          ring={i < 3 ? [OK, [p1, p2, p3][i]] : undefined} />
      ))}
      <EqSplit x={1000} y={540} size={72} parts={[[T`2 \times 2 =`, cand], [T`4`, wf(scene, 4, 'four')]]} end={L5} />
      <Chip x={1000} y={640} start={wf(scene, 5, 'three')} color={OK} size={72}>3 fit</Chip>
    </>
  );
};

const Sol1Always: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const swap = wf(scene, 0, 'any other');
  const fits: [Col, Col][] = [['Y', 'B'], ['Y', 'R'], ['R', 'B']];
  const opt: [Col, Col][] = [['R', 'B'], ['R', 'Y'], ['Y', 'B']];
  const three = wf(scene, 1, 'three more');
  return (
    <>
      <Win from={0} to={L1}>
        <Cell x={435} y={250} s={170} fills={[['R', -99, swap], ['B', swap]]} />
        <Cell x={435} y={428} s={170} fills={[['B', -99, swap], ['Y', swap]]} />
        {fits.map(([a, b], i) => <MCol key={i} x={800 + i * 170} y={270} s={100} top={a} bot={b} start={wf(scene, 0, 'and only') + i * 8} />)}
        <Chip x={800} y={540} start={wf(scene, 0, 'three')} color={OK} size={72}>always 3</Chip>
      </Win>
      <Win from={L1} to={INF}>
        <Grid cx={600} top={230} s={150} cell={(r, c) => {
          if (c === 0) return { fills: [[r === 0 ? 'R' : 'B', -99]] };
          if (c === 1) return { fills: [[r === 0 ? 'B' : 'R', L1 + 4]] };
          return { ring: VIO, ringAt: wf(scene, 1, 'third column') };
        }} />
        <Label x={758} y={150} start={three} size={72} color={GRN} weight={900}>3</Label>
        {opt.map(([a, b], i) => <MCol key={i} x={1000 + i * 170} y={270} s={100} top={a} bot={b} start={three + 4 + i * 8} />)}
      </Win>
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = [wf(scene, 0, 'six'), wf(scene, 0, 'times three'), wf(scene, 0, 'times three', 0, 0, 1)];
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const lab = ['6', '× 3', '× 3'];
  return (
    <>
      <ChoiceRow x={480} y={130} size={52} greenAt={L2 + 2} />
      <Grid cx={960} top={250} s={170} cell={(r, c) => ({ fills: [[r === 0 ? (['R', 'B', 'R'] as Col[])[c] : (['B', 'R', 'Y'] as Col[])[c], -99]] })} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 782 + i * 178 - 80, top: 640, width: 160, height: 92, boxSizing: 'border-box', border: `5px solid ${GRN}`, borderRadius: 20, background: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, cols[i], 8), transform: `scale(${Math.min(1.1, pop(f, cols[i]))})` }}>{lab[i]}</div>
      ))}
      <Eq x={1290} y={625} start={L2 + 2} tex={T`= 54`} size={110} color={OK} />
      <Confetti x={1650} y={420} start={L2 + 2} seed={7} />
      <Badge x={1650} y={420} value="54" start={L2 + 2} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const HX = 380, HT = 200, HC = 130;
const hxy = (r: number, c: number) => ({ x: HX - 203 + c * (HC + 8), y: HT + r * (HC + 8) });
const LSX = 760, RSX = 1360, SY = 300;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number) => at(scene, i);
  const a2 = a(2), a3 = a(3), a4 = a(4), a5 = a(5), a6 = a(6), a7 = a(7), a8 = a(8), a9 = a(9), a10 = a(10);
  const s3 = [wf(scene, 3, 'red blue red'), wf(scene, 3, 'red blue red', 1), wf(scene, 3, 'red blue red', 2)];
  const s6 = [wf(scene, 6, 'red blue yellow'), wf(scene, 6, 'red blue yellow', 1), wf(scene, 6, 'red blue yellow', 2)];
  const m4 = wf(scene, 4, "it's red", 1), m5 = wf(scene, 5, "it's yellow", 1), m7 = wf(scene, 7, "it's red", 1), m8 = wf(scene, 8, "it's yellow", 1);
  const b5 = wf(scene, 5, 'must be blue', 2), b7 = wf(scene, 7, 'must be blue', 2), b8 = wf(scene, 8, 'must be blue', 2);
  const sixL = wf(scene, 2, 'six use two'), sixR = wf(scene, 2, 'six use all');
  const lStarts = LEFT_ROWS.map((_, k) => sixL + k * 6);
  const rStarts = RIGHT_ROWS.map((_, k) => sixR + k * 6);
  const t5 = wf(scene, 9, 'times five', 1), t4 = wf(scene, 9, 'six times four', 2);
  const hero = (r: number, c: number): Partial<CellProps> => {
    if (r === 0) {
      const fills: Fill[] = c === 0 ? [['R', s3[0]]] : c === 1 ? [['B', s3[1]]] : [['R', s3[2], s6[2]], ['Y', s6[2]]];
      return { fills, ring: VIO, ringAt: f < a2 ? 0 : INF, ringEnd: a2 };
    }
    if (c === 1) return { fills: [['R', m4, a5], ['Y', m5, a6], ['R', m7, a8], ['Y', m8]], q: f < a3 ? 0 : undefined, dim: f < a3 ? 0.45 : 1 };
    if (c === 0) return { fills: [['B', b5, a6], ['B', b8]], q: f < a3 ? 0 : undefined, dim: f < a3 ? 0.45 : 1 };
    return { fills: [['B', b5, a6], ['B', b7, a8]], q: f < a3 ? 0 : undefined, dim: f < a3 ? 0.45 : 1 };
  };
  const mid = HX, left = hxy(1, 0).x + HC / 2, right = hxy(1, 2).x + HC / 2, SWY = hxy(1, 0).y + HC + 22;
  const SLOTA = 610, SLOTB = 700;
  return (
    <>
      <Win from={0} to={a10}>
        <Win from={0} to={a9}>
          <Grid cx={HX} top={HT} s={HC} cell={hero} />
          {/* L1 counts above the top row */}
          <Label x={hxy(0, 0).x + HC / 2} y={132} start={wf(scene, 1, 'three')} end={a2} size={60} color={GRN} weight={900}>3</Label>
          <Label x={hxy(0, 1).x + HC / 2} y={132} start={wf(scene, 1, 'then two', 1)} end={a2} size={60} color={GRN} weight={900}>2</Label>
          <Label x={hxy(0, 2).x + HC / 2} y={132} start={wf(scene, 1, 'then two', 1, 0, 1)} end={a2} size={60} color={GRN} weight={900}>2</Label>
          <EqSplit x={700} y={250} end={a2} parts={[[T`3`, wf(scene, 1, 'three')], [T`\times 2`, wf(scene, 1, 'then two', 1)], [T`\times 2 =`, wf(scene, 1, 'then two', 1, 0, 1)], [T`12`, wf(scene, 1, 'twelve')]]} lastColor={OK} />
          {/* L3 bottom middle options */}
          <SwRow cx={mid} y={SWY} end={a4 + 10} items={[['B', wf(scene, 3, 'bottom middle'), wf(scene, 3, 'square') + 6], ['R', wf(scene, 3, 'is red', 1)], ['Y', wf(scene, 3, 'or yellow', 1)]]} />
          {/* L4 corners */}
          <SwRow cx={left} y={SWY} end={a5} items={[['B', wf(scene, 4, 'blue or yellow')], ['Y', wf(scene, 4, 'blue or yellow', 2)]]} />
          <SwRow cx={right} y={SWY} end={a5} items={[['B', wf(scene, 4, 'blue or yellow')], ['Y', wf(scene, 4, 'blue or yellow', 2)]]} />
          <EqSplit x={150} y={SLOTA} end={a6} parts={[[T`2 \times 2 =`, wf(scene, 4, 'two times two')], [T`4`, wf(scene, 4, 'four')]]} />
          <EqSplit x={150} y={SLOTB} end={a6} parts={[[T`4 + 1 =`, wf(scene, 5, 'one more')], [T`5`, wf(scene, 5, 'five')]]} lastColor={OK} />
          {/* L6 bottom middle options under red, blue, yellow */}
          <SwRow cx={mid} y={SWY} end={a7 + 10} items={[['B', wf(scene, 6, 'bottom middle'), wf(scene, 6, 'again') + 4], ['R', wf(scene, 6, 'again red', 1)], ['Y', wf(scene, 6, 'or yellow', 1)]]} />
          {/* L7 */}
          <SwRow cx={left} y={SWY} end={a8} items={[['B', wf(scene, 7, 'blue or yellow')], ['Y', wf(scene, 7, 'blue or yellow', 2)]]} />
          <Eq x={150} y={SLOTA} start={wf(scene, 7, "that's two", 1)} end={a8} tex={T`2`} size={80} color={OK} />
          {/* L8 */}
          <SwRow cx={right} y={SWY} end={a9} items={[['R', wf(scene, 8, 'red or blue')], ['B', wf(scene, 8, 'red or blue', 2)]]} />
          <EqSplit x={150} y={SLOTA} parts={[[T`2 + 2 =`, wf(scene, 8, 'two more')], [T`4`, wf(scene, 8, 'so four', 1)]]} lastColor={OK} end={a9} />
        </Win>
        {/* shelves */}
        <EqSplit x={LSX} y={218} size={64} parts={[[W('6 use'), sixL], [W('2 colors'), wf(scene, 2, 'two colors')]]} end={a10} />
        <EqSplit x={RSX} y={218} size={64} parts={[[W('6 use'), sixR], [W('3 colors'), wf(scene, 2, 'all three', 1)]]} end={a10} />
        <Shelf x={LSX} y={SY} rows={LEFT_ROWS} starts={lStarts} ring={[wf(scene, 2, 'red blue red')]} />
        <Shelf x={RSX} y={SY} rows={RIGHT_ROWS} starts={rStarts} ring={[wf(scene, 2, 'red blue yellow')]} />
        <Tag x={LSX + 216} y={SY} v="5" start={wf(scene, 5, 'five')} />
        <Tag x={RSX + 216} y={SY} v="4" start={wf(scene, 8, 'so four', 1)} />
        {LEFT_ROWS.slice(1).map((_, k) => <Tag key={k} x={LSX + 216} y={SY + (k + 1) * 72} v="5" start={t5 + k * 4} />)}
        {RIGHT_ROWS.slice(1).map((_, k) => <Tag key={k} x={RSX + 216} y={SY + (k + 1) * 72} v="4" start={t4 + k * 4} />)}
        {/* L9: totals */}
        <EqSplit x={110} y={230} size={72} parts={[[T`6 \times 5 =`, wf(scene, 9, 'times five')], [T`30`, wf(scene, 9, 'thirty')]]} end={a10} />
        <EqSplit x={110} y={340} size={72} parts={[[T`6 \times 4 =`, wf(scene, 9, 'six times four')], [T`24`, wf(scene, 9, 'twenty four')]]} end={a10} />
        <EqSplit x={110} y={450} size={72} parts={[[T`30 + 24 =`, wf(scene, 9, 'together')], [T`54`, wf(scene, 9, 'fifty four')]]} lastColor={OK} end={a10} />
      </Win>
      {/* L10 */}
      <Card x={170} y={280} w={740} h={260} start={wf(scene, 10, 'columns first')} color={GRN} />
      <Label x={540} y={320} start={wf(scene, 10, 'columns first')} size={60} weight={900}>Columns first</Label>
      <Chip x={540} y={420} center start={wf(scene, 10, 'faster')} color={OK} size={56}>faster</Chip>
      <Card x={1010} y={280} w={740} h={260} start={wf(scene, 10, 'as a check')} color={VIO} />
      <Label x={1380} y={320} start={wf(scene, 10, 'as a check')} size={60} weight={900}>Top row first</Label>
      <Chip x={1380} y={420} center start={wf(scene, 10, 'as a check', 2)} color={VIO} size={56}>check</Chip>
    </>
  );
};

// ---------- traps ----------
const TCARDS: [string, string, number][] = [['E', '96', 0], ['D', '72', 2], ['B', '48', 4], ['A', '36', 5]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number) => at(scene, i);
  const a1 = a(1), a2 = a(2), a3 = a(3), a4 = a(4), a5 = a(5);
  const BX = 167, BT = 230, S = 150;
  const bc = (r: number, c: number) => ({ x: BX + c * (S + 8) + S / 2, y: BT + r * (S + 8) + S / 2 });
  const two0 = wf(scene, 0, 'two choices');
  const tw = wf(scene, 1, 'two different');
  const lab = (r: number, c: number): Partial<CellProps> => {
    const k = SNAKE.findIndex(([x, y]) => x === r && y === c);
    if (k === 0) return { label: '3', labelAt: wf(scene, 1, 'three times two') };
    return { label: '2', labelAt: two0 + (k - 1) * 6, labelRedAt: k === 4 ? tw : INF };
  };
  const cardStarts = TCARDS.map(([, , i]) => (i === 0 ? 0 : a(i)));
  const shelfS = (n: number) => Array.from({ length: n }, () => wf(scene, 4, 'every top row'));
  const tagsL = wf(scene, 4, 'acted like'), tagsR = wf(scene, 4, 'red blue yellow');
  const yy3 = wf(scene, 3, 'yellow over yellow');
  const sk = wf(scene, 5, 'six then');
  const th = wf(scene, 5, 'then three'), tw2 = wf(scene, 5, 'then two');
  const L = (t: number) => ({ opacity: ease(f, t, 8) });
  return (
    <>
      {/* right column: the wrong choices as they are named */}
      {TCARDS.map(([l, v], i) => (
        <Chip key={l} x={1180} y={150 + i * 125} start={cardStarts[i]} color={RED} soft size={64}>
          <span style={{ color: VIO }}>{l}</span> {v}
        </Chip>
      ))}
      <div style={{ position: 'absolute', left: 1180, top: 700, fontSize: 56, fontWeight: 900, color: C.muted, padding: '8px 28px', border: `4px dashed ${C.line}`, borderRadius: 999, whiteSpace: 'nowrap', ...L(0) }}>C 54 <span style={{ color: OK }}>✓</span></div>
      {/* 96 */}
      <Win from={0} to={a2}>
        <Grid cx={BX + 233} top={BT} s={S} cell={lab} />
        <Arrow x1={bc(0, 1).x} y1={bc(0, 1).y + 40} x2={bc(1, 1).x} y2={bc(1, 1).y - 22} start={wf(scene, 1, 'touching')} />
        <Arrow x1={bc(1, 2).x - 30} y1={bc(1, 2).y} x2={bc(1, 1).x + 34} y2={bc(1, 1).y} start={wf(scene, 1, 'touching') + 8} />
        <Chip x={720} y={260} start={wf(scene, 0, 'walt')} color={VIO} size={60}>Walt</Chip>
        <Eq x={150} y={600} start={wf(scene, 1, 'three times two')} end={wf(scene, 1, 'fifth')} tex={T`3 \times 2`} size={80} />
        <Eq x={150} y={600} start={wf(scene, 1, 'fifth')} end={wf(scene, 1, 'ninety six')} tex={T`3 \times 2^{5}`} size={80} />
        <Eq x={150} y={600} start={wf(scene, 1, 'ninety six')} tex={T`3 \times 2^{5} = 96`} size={80} />
      </Win>
      {/* 72 */}
      <Win from={a2} to={a4}>
        <EqSplit x={100} y={230} size={80} parts={[[T`6`, wf(scene, 2, 'six times three times four')], [T`\times 3`, wf(scene, 2, 'six times three times four', 2)], [T`\times 4`, wf(scene, 2, 'six times three times four', 4)], [T`= 72`, wf(scene, 2, 'six times three times four', 4, 10)]]} />
        {([['B', 'R'], ['B', 'Y'], ['Y', 'R'], ['Y', 'Y']] as [Col, Col][]).map(([p, q], i) => (
          <MCol key={i} x={100 + i * 170} y={380} s={100} top={p} bot={q} start={wf(scene, 3, 'last column')} dash={i === 3} ring={i === 3 ? [RED, yy3] : undefined} />
        ))}
        <Label x={610} y={640} start={wf(scene, 3, 'skipped')} size={56} color={RED} weight={900}>skipped check</Label>
      </Win>
      {/* 48 */}
      <Win from={a4} to={a5}>
        <EqSplit x={100} y={140} size={80} parts={[[T`12`, wf(scene, 4, 'twelve times four')], [T`\times 4`, wf(scene, 4, 'twelve times four', 2)]]} />
        <Label x={100} y={246} start={wf(scene, 4, 'every top row')} center={false} size={48} color={MET}>2 colors</Label>
        <Label x={600} y={246} start={wf(scene, 4, 'every top row')} center={false} size={48} color={MET}>3 colors</Label>
        <Shelf x={100} y={300} rows={LEFT_ROWS} starts={shelfS(6)} />
        <Shelf x={600} y={300} rows={RIGHT_ROWS} starts={shelfS(6)} />
        <Tag x={330} y={300} v="5" start={wf(scene, 4, 'every top row')} strike={wf(scene, 4, 'acted like', 1)} />
        {LEFT_ROWS.map((_, k) => <Tag key={k} x={410} y={300 + k * 72} v="4" start={tagsL + k * 2} />)}
        {RIGHT_ROWS.map((_, k) => <Tag key={k} x={880} y={300 + k * 72} v="4" start={tagsR + k * 2} />)}
      </Win>
      {/* 36 */}
      <Win from={a5} to={INF}>
        <div style={{ position: 'absolute', left: 100, top: 300, display: 'flex', alignItems: 'baseline', gap: 26, whiteSpace: 'nowrap' }}>
          <span style={{ opacity: ease(f, sk, 8) }}><Tex tex={T`6`} size={170} /></span>
          <span style={{ opacity: ease(f, th, 8) }}><Tex tex={T`\times 3`} size={110} /></span>
          <span style={{ opacity: ease(f, tw2, 8) }}><Tex tex={T`\times 2`} size={64} /></span>
        </div>
        <Label x={100} y={520} start={wf(scene, 5, 'shrank')} center={false} size={56} color={MET}>the choices shrank</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swS = wf(scene, 0, 'same');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Label x={60} y={250} center={false} start={wf(scene, 0, 'same rule')} size={56}>Same rule. How many colorings?</Label>
      <Grid cx={500} top={400} s={130} cols={4} cell={() => ({})} />
      <Label x={500} y={325} start={wf(scene, 0, 'two by four')} size={52} color={VIO}>2 by 4 board</Label>
      {(['R', 'B', 'Y'] as Col[]).map((c, i) => <Sw key={c} x={330 + i * 100} y={710} s={84} c={c} start={swS + i * 6} />)}
      <div style={{ position: 'absolute', left: 1050, top: 400, opacity: ease(f, wf(scene, 1, 'how many'), 10), transform: `scale(${0.9 + 0.1 * ease(f, wf(scene, 1, 'how many'), 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>How many?</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={60} y={250} center={false} start={0} size={56}>Same rule. How many colorings?</Label>
    <Grid cx={500} top={400} s={130} cols={4} cell={() => ({})} />
    <Label x={500} y={325} start={0} size={52} color={VIO}>2 by 4 board</Label>
    {(['R', 'B', 'Y'] as Col[]).map((c, i) => <Sw key={c} x={330 + i * 100} y={710} s={84} c={c} start={0} />)}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const t1 = wf(scene, 0, 'six ways'), t2 = wf(scene, 0, 'three new'), t3 = wf(scene, 0, 'new columns', 1), t4 = wf(scene, 0, 'in three', 1);
  const ct = [t1, t2, t3, t4];
  const lab = ['6', '× 3', '× 3', '× 3'];
  const X0 = 700 - 272;
  const topC: Col[] = ['R', 'B', 'R', 'B'], botC: Col[] = ['B', 'R', 'B', 'R'];
  const r1 = wf(scene, 1, 'six times three', 0), r2 = wf(scene, 1, 'times three', 1, 0), r3 = wf(scene, 1, 'times three', 1, 0, 1), r4 = wf(scene, 1, 'times three', 1, 0, 2);
  const end = lineEnd(scene, 2);
  return (
    <>
      <Grid cx={700} top={200} s={130} cols={4} cell={(r, c) => ({ fills: [[r === 0 ? topC[c] : botC[c], ct[c]]] })} />
      {lab.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: X0 + i * 138, top: 500, width: 130, height: 90, boxSizing: 'border-box', border: `5px solid ${GRN}`, borderRadius: 20, background: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, ct[i], 8), transform: `scale(${Math.min(1.1, pop(f, ct[i]))})` }}>{t}</div>
      ))}
      <EqSplit x={350} y={640} size={80} parts={[[T`6`, r1], [T`\times 3`, r2], [T`\times 3`, r3], [T`\times 3`, r4]]} end={INF} />
      <Eq x={840} y={640} start={L3 + 2} tex={T`= 162`} size={110} color={OK} />
      <Confetti x={1560} y={330} start={L3 + 2} seed={11} />
      <Badge x={1560} y={330} value="162" start={L3 + 2} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const slot = [wf(scene, 0, 'build one column'), wf(scene, 0, 'a time'), wf(scene, 0, 'each new')];
  const cols: [Col, Col][] = [['R', 'B'], ['B', 'R'], ['R', 'Y']];
  return (
    <>
      <Win from={0} to={L3}>
        <Card x={160} y={150} w={1600} h={250} start={slot[0]} color={GRN} />
        <Label x={960} y={180} start={slot[0]} size={64} weight={900}>Build one column at a time.</Label>
        <Label x={960} y={290} start={wf(scene, 0, 'count')} size={56} weight={800} color={VIO}>Count how each new column fits the last.</Label>
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <Cell x={220 + i * 220} y={470} s={100} start={slot[0]} ring={VIO} ringAt={i === 0 ? slot[0] : slot[i]} ringEnd={i < 2 ? slot[i + 1] : L2} />
            <Cell x={220 + i * 220} y={578} s={100} start={slot[0]} />
            {f >= slot[i] && <MCol x={220 + i * 220} y={470} s={100} top={cols[i][0]} bot={cols[i][1]} start={slot[i]} />}
          </div>
        ))}
      </Win>
      <Label x={900} y={470} w={900} center={false} start={wf(scene, 1, 'never changes')} end={L3} size={56} weight={900} color={GRN}>Same count every step, so multiply</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy coloring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-first': Sol1First,
  'sol1-next': Sol1Next,
  'sol1-always': Sol1Always,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 2×3 board, partly colored, with "?" squares. No answer, no choices.
export const Thumb: React.FC = () => {
  const top: Col[] = ['R', 'B', 'Y'];
  const s = 190;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Is It', <span key="u" style={{ color: RED }}>96?</span>]}>
      <div style={{ position: 'relative', width: 3 * s + 20, height: 2 * s + 10 }}>
        {[0, 1, 2].map((c) => (
          <div key={`t${c}`} style={{ position: 'absolute', left: c * (s + 10), top: 0, width: s, height: s, boxSizing: 'border-box', background: PC[top[c]], border: `7px solid ${INK}`, borderRadius: 22, color: PT[top[c]], fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: top[c] === 'Y' ? 'none' : 'inset 0 0 0 4px rgba(255,255,255,0.75)' }}>{top[c]}</div>
        ))}
        {[0, 1, 2].map((c) => (
          <div key={`b${c}`} style={{ position: 'absolute', left: c * (s + 10), top: s + 10, width: s, height: s, boxSizing: 'border-box', background: c === 0 ? PC.B : '#fff', border: `7px solid ${INK}`, borderRadius: 22, color: c === 0 ? '#fff' : MET, fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: c === 0 ? 'inset 0 0 0 4px rgba(255,255,255,0.75)' : 'none' }}>{c === 0 ? 'B' : '?'}</div>
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
