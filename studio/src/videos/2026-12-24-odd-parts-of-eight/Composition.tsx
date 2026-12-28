import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-odd-parts-of-eight';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';
/** Piece colour by size; even blocks (the loose 2, the wrong 2 + 6) are grey. */
const COL: Record<number, string> = { 1: GRN, 3: VIO, 5: AMB, 7: C.blue };
/** Number of ways for totals 0..11 (checked in verify.py). */
const WAYS = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` of line i (words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  let c = 0;
  for (const [t, f] of WS(s, i)) {
    if (t === word && c++ === nth) return s.lines[i].from + f;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; gap?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, gap = 14, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A pill whose text arrives in pieces (a number shows only when said). */
const Tag: React.FC<{ x: number; y: number; parts: [string, number][]; color: string; soft?: boolean; size?: number; end?: number; center?: boolean }> = ({
  x, y, parts, color, soft = true, size = 52, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = parts[0][1];
  if (f < s0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, s0)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, s0, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'pre',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: i === 0 ? 1 : ease(f, s, 6) }}>{t}</span>)}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 900, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Highlight that keeps the card's own weight, so nothing looks thinner or shifts when it lights up. */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const card = (x: number, y: number, w: number, sz: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 });

// ---------- strips of unit squares ----------
/** One piece, k squares long. Odd pieces show their squares; the number sits on the middle one. */
const Piece: React.FC<{ x: number; y: number; c: number; k: number; o?: number; lit?: boolean; start?: number }> = ({ x, y, c, k, o = 1, lit = false, start = -50 }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 8) * o;
  if (a <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x + 2, top: y + 2 - (1 - ease(f, start, 8)) * 20, width: k * c - 4, height: c - 4, boxSizing: 'border-box', borderRadius: c * 0.16, background: COL[k] ?? MET, opacity: a, boxShadow: lit ? `0 0 0 6px #fff, 0 0 0 12px ${COL[k] ?? MET}` : undefined }}>
      {k % 2 === 1 && Array.from({ length: k - 1 }, (_, i) => <div key={i} style={{ position: 'absolute', left: (i + 1) * c - 3, top: '14%', height: '72%', width: 2, background: 'rgba(255,255,255,0.55)' }} />)}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: Math.max(48, c * 0.6), lineHeight: 1, fontWeight: 900 }}>{k}</div>
    </div>
  );
};
/** A sum as a strip of pieces, end to end. `starts` = frame per piece (or one frame for all). */
const Sum: React.FC<{ x: number; y: number; c: number; ks: number[]; starts?: number | number[]; litLast?: boolean }> = ({ x, y, c, ks, starts = -50, litLast = false }) => (
  <>
    {ks.map((k, i) => (
      <Piece key={i} x={x + ks.slice(0, i).reduce((a, b) => a + b, 0) * c} y={y} c={c} k={k} start={typeof starts === 'number' ? starts : starts[i]} lit={litLast && i === ks.length - 1} />
    ))}
  </>
);
/** Uncut squares; `dashed` = only an outline of where squares would be. */
const Cells: React.FC<{ x: number; y: number; c: number; n: number; start?: number; dashed?: boolean; color?: string; fill?: string }> = ({ x, y, c, n, start = -50, dashed = false, color = MET, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', opacity: ease(f, start, 10) }}>
      {Array.from({ length: n }, (_, i) => <div key={i} style={{ width: c, height: c, boxSizing: 'border-box', border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: c * 0.12, background: dashed ? 'transparent' : fill }} />)}
    </div>
  );
};
const Loose: React.FC<{ x: number; y: number; c: number; gap: number; starts?: number[] }> = ({ x, y, c, gap, starts = [] }) => (
  <>{[1, 3, 5, 7].map((k, i) => <Piece key={k} x={x + [0, 1, 4, 9][i] * c + i * gap} y={y} c={c} k={k} start={starts[i]} />)}</>
);

const Big: React.FC<{ color?: string; size?: number; children: React.ReactNode }> = ({ color = C.ink, size = 72, children }) => (
  <span style={{ fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.1 }}>{children}</span>
);

// ---------- the table: total -> ways ----------
type Hi = [n: number, start: number, end: number, color: string];
const Table: React.FC<{ x?: number; y?: number; h?: number; from?: number; to: number; start?: number; shown?: Record<number, number>; vals?: Record<number, number>; hi?: Hi[] }> = ({
  x = 1390, y = 150, h = 76, from = 1, to, start = -50, shown = {}, vals = {}, hi = [],
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 470, opacity: ease(f, start, 10), fontSize: 52, fontWeight: 900, textAlign: 'center' }}>
      <div style={{ display: 'flex', height: 66, fontSize: 48, color: MET, lineHeight: '62px' }}><div style={{ flex: 1 }}>total</div><div style={{ flex: 1 }}>ways</div></div>
      {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((n) => {
        const on = hi.find(([m, s, e]) => m === n && f >= s && f < e);
        const col = on ? on[3] : undefined;
        return (
          <div key={n} style={{ display: 'flex', height: h - 6, marginBottom: 6, lineHeight: `${h - 14}px`, boxSizing: 'border-box', borderRadius: 16, background: col ? `${col}2e` : '#fff', border: `4px solid ${col ?? C.line}`, opacity: ease(f, shown[n] ?? -50, 8) }}>
            <div style={{ flex: 1, color: C.ink }}>{n}</div>
            <div style={{ flex: 1, color: col === RED ? RED : GRN, opacity: ease(f, vals[n] ?? -50, 8) }}>{WAYS[n]}</div>
          </div>
        );
      })}
    </div>
  );
};

/** "8 numbers  1": one case of solution 2 with its count. */
const NumCard: React.FC<{ x: number; y: number; w?: number; n: number; val?: number; start: number; vAt?: number; color?: string; litAt?: number }> = ({ x, y, w = 420, n, val, start, vAt = INF, color = VIO, litAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${color}`, background: f >= litAt ? C.primarySoft : '#fff', padding: '0 28px', display: 'flex', alignItems: 'center', justifyContent: val === undefined ? 'center' : 'space-between', fontWeight: 900, fontSize: 50, color, whiteSpace: 'nowrap', opacity: ease(f, start, 8) }}>
      <span>{n} numbers</span>
      {val !== undefined && <span style={{ fontSize: 68, color: color === RED ? RED : GRN, opacity: ease(f, vAt, 8) }}>{val}</span>}
    </div>
  );
};

// ---------- question cards and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (k: number) => m[k] ?? INF;
  return (
    <div style={{ ...card(x, y, w, sz), ...fadeUp(f, 0, 8) }}>
      In how many ways can {mk(g(0), '8')} be written as a sum of {mk(g(1), 'odd positive whole numbers')}, where {mk(g(2), 'order matters')}? For example, {mk(g(3), '1 + 7')} and {mk(g(4), '7 + 1')} are different.
    </div>
  );
};
const QCardV: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (k: number) => m[k] ?? INF;
  return (
    <div style={{ ...card(x, y, w, sz), ...fadeUp(f, 0, 8) }}>
      In how many ways can {mk(g(0), '11')} be written as a sum of {mk(g(1), 'odd positive whole numbers')}, where {mk(g(2), 'order matters')}? ({mk(g(3), '11 by itself')} counts as one way.)
    </div>
  );
};
const CHOICES = ['8', '13', '16', '21', '34'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; center?: boolean }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
        {CHOICES.map((c, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
          const green = i === 3 && f >= greenAt;
          return (
            <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.08, pop(f, greenAt)) : 1)})` }}>
              <span style={{ fontSize: 48, color: green ? '#fff' : MET, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- the two moves on the last number ----------
/** Left: the last 1 comes off (p 0→1). Right: a 2 comes off the last 5, leaving 3 (q 0→1). Both strips start at total 8. */
const Moves: React.FC<{ x1: number; x2: number; y: number; c: number; p: number; q: number; s1?: number; s2?: number; lit1?: number; lit2?: number }> = ({ x1, x2, y, c, p, q, s1 = -50, s2 = -50, lit1 = INF, lit2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sum x={x1} y={y} c={c} ks={[3, 1, 3]} starts={s1} />
      {p > 0 && <Cells x={x1 + 7 * c} y={y} c={c} n={1} dashed />}
      <Piece x={x1 + 7 * c} y={y + p * c * 1.25} c={c} k={1} o={1 - 0.65 * p} start={s1} lit={f >= lit1 && p === 0} />
      <Sum x={x2} y={y} c={c} ks={[1, 1, 1]} starts={s2} />
      {q > 0 && <Cells x={x2 + 6 * c} y={y} c={c} n={2} dashed />}
      <Piece x={x2 + 3 * c} y={y} c={c} k={q > 0 ? 3 : 5} start={s2} lit={f >= lit2} />
      {q > 0 && <Piece x={x2 + 6 * c} y={y + q * c * 1.25} c={c} k={2} o={1 - 0.65 * q} />}
    </>
  );
};

type W = (i: number, word: string, nth?: number) => number;
const cues = (scene: Scene): [W, (i: number) => number] => [(i, word, nth = 0) => wd(scene, i, word, nth), (i) => at(scene, i)];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const [w] = cues(scene);
  return (
    <>
      <Label x={960} y={150} start={0} size={100}>8</Label>
      <Cells x={480} y={290} c={120} n={8} start={0} />
      <Loose x={325} y={510} c={70} gap={50} starts={[0, 5, 10, 15].map((d) => w(0, 'odd') + d)} />
      <Label x={960} y={630} start={w(0, 'how')} size={140} color={VIO}>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const [w] = cues(scene);
  return (
    <>
      <QCard y={135} w={1800} sz={62} m={[w(1, 'eight'), w(1, 'odd'), w(2, 'order'), w(2, 'one'), w(2, 'seven', 1)]} />
      <Win to={w(2, 'one')}><Cells x={616} y={530} c={86} n={8} /></Win>
      <Sum x={150} y={530} c={86} ks={[1, 7]} starts={[w(2, 'one'), w(2, 'seven')]} />
      <Label x={960} y={515} start={w(2, 'different')} size={96} color={VIO}>≠</Label>
      <Sum x={1082} y={530} c={86} ks={[7, 1]} starts={[w(2, 'seven', 1), w(2, 'one', 1)]} />
      <ChoiceRow x={960} y={700} center size={68} pulses={['eight', 'thirteen', 'sixteen', 'twenty-one', 'thirty-four'].map((s) => w(3, s))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [w] = cues(scene);
  return (
    <>
      <QCard y={125} w={1800} sz={50} />
      <Loose x={150} y={392} c={64} gap={36} starts={[w(0, 'ones'), w(0, 'threes'), w(0, 'fives'), w(0, 'sevens')]} />
      <Tag x={1350} y={382} parts={[['repeats are OK', w(0, 'same')]]} color={VIO} size={52} />
      <Sum x={150} y={485} c={72} ks={[3, 5]} starts={[w(1, 'three'), w(1, 'five')]} />
      <Label x={780} y={475} start={w(1, 'works')} size={72} color={OK}>✓</Label>
      <Sum x={1000} y={485} c={72} ks={[2, 6]} starts={[w(1, 'two'), w(1, 'six')]} />
      <Label x={1630} y={475} start={w(1, "doesn't")} size={72} color={RED}>✗</Label>
      <Label x={1755} y={485} start={w(1, 'even')} size={56} color={RED}>even</Label>
      <Tag x={960} y={585} center parts={[['new order', w(2, 'new')], [' = new way', w(2, 'new', 1)]]} color={VIO} soft={false} size={56} />
      <ChoiceRow x={960} y={705} center size={60} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={54} y={150} />
    <Cells x={60} y={550} c={100} n={8} />
    <ChoiceRow x={60} y={710} size={60} />
    <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: small totals ----------
const Small: SceneComponent = ({ scene }) => {
  const [w, L] = cues(scene);
  const c = 80, x0 = 230;
  const y1 = 300, y3 = 460, y4 = 640;
  return (
    <>
      <Tag x={100} y={160} parts={[['Start small', w(0, 'smaller')]]} color={VIO} soft={false} size={56} />
      <Win from={0} to={L(1)}><Cells x={230} y={400} c={110} n={8} /><Label x={150} y={410} start={0} size={80}>8</Label></Win>
      <Label x={150} y={y1} start={w(1, 'one')} size={68}>1:</Label>
      <Sum x={x0} y={y1} c={c} ks={[1]} starts={w(1, 'one', 1)} />
      <Label x={620} y={y1} start={w(1, 'two')} size={68}>2:</Label>
      <Sum x={700} y={y1} c={c} ks={[1, 1]} starts={[w(1, 'one', 2), w(1, 'one', 3)]} />
      <Label x={150} y={y3} start={w(2, 'three')} size={68}>3:</Label>
      <Sum x={x0} y={y3} c={c} ks={[3]} starts={w(2, 'three', 1)} />
      <Cells x={x0 + 3 * c} y={y3} c={c} n={2} dashed start={w(3, 'grow')} color={VIO} />
      <Label x={x0 + 5 * c + 45} y={y3} start={w(3, 'longer')} size={60} color={VIO}>…</Label>
      <Sum x={800} y={y3} c={c} ks={[1, 1, 1]} starts={[0, 1, 2].map((k) => w(2, 'one', k))} />
      <Label x={150} y={y4} start={w(4, 'four')} size={68}>4:</Label>
      <Sum x={x0} y={y4} c={c} ks={[1, 3]} starts={[w(4, 'one'), w(4, 'three')]} />
      <Sum x={x0 + 370} y={y4} c={c} ks={[3, 1]} starts={[w(4, 'three', 1), w(4, 'one', 1)]} />
      <Sum x={x0 + 740} y={y4} c={c} ks={[1, 1, 1, 1]} starts={w(4, 'all')} />
      <Table to={4} start={L(1)} shown={{ 1: w(1, 'one'), 2: w(1, 'two'), 3: w(2, 'three'), 4: w(4, 'four') }} vals={{ 1: w(1, 'one', 4), 2: w(1, 'one', 4), 3: w(2, 'two'), 4: w(4, 'three', 2) }} />
    </>
  );
};

// ---------- solution 1: look at the last number ----------
const Last: SceneComponent = ({ scene }) => {
  const [w, L] = cues(scene);
  const f = useCurrentFrame();
  const p = ease(f, w(1, 'take'), 18) - ease(f, w(3, 'put'), 18) + ease(f, L(4), 18);
  const q = ease(f, w(2, 'shrink'), 18) - ease(f, w(3, 'grow'), 18) + ease(f, L(4), 18);
  const back = L(3), again = L(4);
  return (
    <>
      <Card x={60} y={150} w={640} h={375} start={0} color={GRN} />
      <Card x={720} y={150} w={640} h={375} start={0} color={AMB} />
      <Label x={380} y={165} start={w(0, 'one')} color={GRN}>last number: 1</Label>
      <Label x={1040} y={165} start={w(0, 'three')} color={AMB}>last: 3 or more</Label>
      <Moves x1={100} x2={760} y={260} c={70} p={p} q={q} s1={w(0, 'sort')} s2={w(0, 'sort')} lit1={w(0, 'one')} lit2={w(0, 'three')} />
      <Tag x={90} y={428} parts={[['total − 1', w(1, 'one', 1)]]} color={GRN} size={52} end={w(3, 'put')} />
      <Tag x={750} y={428} parts={[['total − 2', w(2, 'two', 1)]]} color={AMB} size={52} end={w(3, 'grow')} />
      <Tag x={90} y={428} parts={[['put it back', w(3, 'put')]]} color={GRN} size={52} end={again} />
      <Tag x={750} y={428} parts={[['grow it by 2', w(3, 'grow')]]} color={AMB} size={52} end={again} />
      <Tag x={90} y={428} parts={[['total − 1', again + 10]]} color={GRN} size={52} />
      <Tag x={750} y={428} parts={[['total − 2', again + 10]]} color={AMB} size={52} />
      <Tag x={710} y={590} center parts={[['the rest: still odd', w(1, 'still')]]} color={VIO} size={56} end={L(2)} />
      <Tag x={710} y={590} center parts={[['5 − 2 = 3', w(2, 'shrink')], [': still odd', w(2, 'still')]]} color={VIO} size={56} end={back} />
      <Tag x={710} y={590} center parts={[['nothing is missed', w(3, 'nothing')]]} color={VIO} soft={false} size={56} end={again} />
      <Card x={60} y={540} w={1300} h={150} start={w(4, 'count')} color={VIO} />
      <Label x={710} y={545} start={w(4, 'count')}>ways = the 2 counts before, added</Label>
      <Label x={710} y={614} start={w(4, 'count')} size={50} color={VIO}>from total 3 on</Label>
      <Parts x={710} y={708} center size={76} parts={[[T`1`, w(5, 'one', 1)], [T`+`, w(5, 'plus')], [T`2`, w(5, 'two', 1)], [T`=`, w(5, 'is')], [T`3`, w(5, 'three')], [<Big key="k" color={OK}>✓</Big>, w(5, 'matches')]]} />
      <Table to={4} hi={[[4, w(5, 'four'), INF, GRN], [2, w(5, 'one'), INF, VIO], [3, w(5, 'two'), INF, VIO]]} />
    </>
  );
};

// ---------- solution 1: run it ----------
const EqRow: React.FC<{ y: number; n: number; t: number[] }> = ({ y, n, t }) => (
  <Parts x={100} y={y} size={84} gap={22} lastColor={GRN} parts={[
    [<Big key="l" color={MET} size={60}>total {n}:</Big>, t[0]],
    [T`${WAYS[n - 2]}`, t[1]], [T`+`, t[2] - 6], [T`${WAYS[n - 1]}`, t[2]], [T`=`, t[3]], [T`${WAYS[n]}`, t[4]],
  ]} />
);
const Run: SceneComponent = ({ scene }) => {
  const [w, L] = cues(scene);
  const next6 = w(0, 'for', 1), next8 = w(1, 'and');
  const tw = L(2);
  return (
    <>
      <EqRow y={165} n={5} t={[w(0, 'five'), w(0, 'two'), w(0, 'three'), w(0, 'is'), w(0, 'five', 1)]} />
      <EqRow y={295} n={6} t={[w(0, 'six'), w(0, 'three', 1), w(0, 'five', 2), w(0, 'is', 1), w(0, 'eight')]} />
      <EqRow y={425} n={7} t={[w(1, 'seven'), w(1, 'five'), w(1, 'eight'), w(1, 'is'), w(1, 'thirteen')]} />
      <EqRow y={555} n={8} t={[w(1, 'eight', 1), w(1, 'eight', 2), w(1, 'thirteen', 1), w(1, 'makes'), tw]} />
      <Tag x={950} y={562} parts={[['21 ways!', tw]]} color={OK} soft={false} size={72} />
      <ChoiceRow x={100} y={715} size={60} greenAt={w(2, 'choice')} />
      <Table to={8} shown={{ 5: w(0, 'five'), 6: w(0, 'six'), 7: w(1, 'seven'), 8: w(1, 'eight', 1) }} vals={{ 5: w(0, 'five', 1), 6: w(0, 'eight'), 7: w(1, 'thirteen'), 8: tw }} hi={[
        [3, w(0, 'two'), next6, VIO], [4, w(0, 'three'), next6, VIO],
        [4, w(0, 'three', 1), L(1), VIO], [5, w(0, 'five', 2), L(1), VIO],
        [5, w(1, 'five'), next8, VIO], [6, w(1, 'eight'), next8, VIO],
        [6, w(1, 'eight', 2), INF, VIO], [7, w(1, 'thirteen', 1), INF, VIO], [8, tw, INF, OK],
      ]} />
      <Confetti x={1110} y={620} start={tw} seed={5} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2: how many numbers? ----------
const HowMany: SceneComponent = ({ scene }) => {
  const [w] = cues(scene);
  const f = useCurrentFrame();
  const join = 90 * (1 - ease(f, w(0, 'make'), 20)); // the two leftover squares meet
  const s = 76, x0 = 120, y0 = 262;
  const dots: [number, number, string, number][] = [
    [0, 0, VIO, 0], [0, 1, VIO, 0], [1, 0, VIO, 0],
    [1, 1, AMB, 1], [2, 0, AMB, 1], [2, 1, AMB, 1], [3, 0, AMB, 1], [3, 1, AMB, 1],
  ];
  const c = 90, slot = 320, ry = 595;
  const drop = ease(f, w(2, 'hand'), 26), done = drop >= 1;
  return (
    <>
      <Tag x={100} y={140} parts={[['Sort by how many numbers', w(0, 'sort')]]} color={VIO} soft={false} size={56} />
      {dots.map(([cx, cy, col, g], i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + cx * s + g * join, top: y0 + cy * s, width: s - 8, height: s - 8, borderRadius: 14, background: col, opacity: ease(f, w(0, 'two') + g * 10, 8) }} />
      ))}
      <Parts x={620} y={300} gap={22} parts={[
        [<Big key="a" color={VIO}>odd</Big>, w(0, 'two')], [<Big key="p">+</Big>, w(0, 'two') + 10], [<Big key="b" color={AMB}>odd</Big>, w(0, 'two') + 10],
        [<Big key="e">=</Big>, w(0, 'make')], [<Big key="v" color={GRN}>even</Big>, w(0, 'even')],
      ]} />
      <Tag x={1430} y={295} parts={[['8 is even', w(0, 'eight')]]} color={GRN} size={56} />
      {[2, 4, 6, 8].map((n, i) => <NumCard key={n} x={60 + i * 460} y={445} n={n} start={w(1, ['two', 'four', 'six', 'eight'][i])} />)}
      {[0, 1, 2, 3].map((i) => <Piece key={i} x={120 + i * slot} y={ry} c={c} k={i === 3 && done ? 3 : 1} start={w(2, 'one') + i * 5} lit={i === 3 && done} />)}
      {!done && <Piece x={1400 + (120 + 3 * slot + c - 1400) * drop} y={ry - Math.sin(Math.PI * drop) * 30} c={c} k={2} start={w(2, 'then')} />}
      <Piece x={1620} y={ry} c={c} k={2} start={w(2, 'then')} />
      <Tag x={120 + 3 * slot + 1.5 * c} y={706} center parts={[['1 + 2 = 3', w(2, 'each')], [': still odd', w(2, 'stays')]]} color={VIO} size={52} />
    </>
  );
};

const spot = (n: number, big: number[], v: number) => Array.from({ length: n }, (_, i) => (big.includes(i) ? v : 1));
const Cases: SceneComponent = ({ scene }) => {
  const [w, L] = cues(scene);
  const nums = (i: number) => w(i, 'numbers');
  const tl = [[8, 1, nums(0), w(0, 'one'), w(6, 'one')], [6, 6, nums(1), w(1, 'six', 3), w(6, 'six')], [4, 10, nums(2), w(4, 'ten'), w(6, 'ten')], [2, 4, nums(5), w(5, 'four'), w(6, 'four')]];
  const go = w(1, 'go');
  return (
    <>
      {tl.map(([n, v, s, a, lit], i) => <NumCard key={n} x={1430} w={440} y={180 + i * 135} n={n} val={v} start={s} vAt={a} litAt={lit} />)}
      <Win from={0} to={L(1)}>
        <Sum x={100} y={330} c={150} ks={spot(8, [], 1)} starts={Array.from({ length: 8 }, (_, i) => w(0, 'all') + i * 4)} />
        <Tag x={100} y={560} parts={[['nothing left', w(0, 'nothing')]]} color={VIO} size={56} />
      </Win>
      <Win from={L(1)} to={w(1, 'can')}>
        <Sum x={100} y={330} c={120} ks={spot(6, [], 1)} starts={Array.from({ length: 6 }, (_, i) => w(1, 'ones') - 8 + i * 3)} />
        <Piece x={940} y={330} c={120} k={2} start={w(1, 'single')} />
      </Win>
      <Win from={w(1, 'can')} to={L(2)}>
        {[0, 1, 2, 3, 4, 5].map((i) => <Sum key={i} x={100 + (i % 2) * 640} y={230 + Math.floor(i / 2) * 150} c={74} ks={spot(6, [i], 3)} starts={go + i * 9} />)}
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Sum x={100} y={330} c={120} ks={spot(4, [], 1)} starts={Array.from({ length: 4 }, (_, i) => w(2, 'ones') - 8 + i * 3)} />
        <Piece x={720} y={330} c={120} k={2} start={w(2, 'pair')} />
        <Piece x={1000} y={330} c={120} k={2} start={w(2, 'pair') + 8} />
      </Win>
      <Win from={L(3)} to={w(4, 'different')}>
        <Label x={100} y={170} center={false} start={w(3, 'same')} color={AMB}>both twos on the same number</Label>
        {[0, 1, 2, 3].map((i) => <Sum key={i} x={100 + (i % 2) * 640} y={290 + Math.floor(i / 2) * 140} c={74} ks={spot(4, [i], 5)} starts={L(3) + 14 + i * 10} />)}
        <Tag x={100} y={600} parts={[['4 ways', w(3, 'four')]]} color={AMB} soft={false} size={60} />
      </Win>
      <Win from={w(4, 'different')} to={w(5, 'one')}>
        <Label x={100} y={160} center={false} start={w(4, 'different')} color={VIO}>the twos on 2 different numbers</Label>
        {[[[0, 1], [0, 2], [0, 3]], [[1, 2], [1, 3]], [[2, 3]]].map((row, r) => row.map((pr, k) => (
          <Sum key={`${r}${k}`} x={60 + k * 455} y={265 + r * 100} c={54} ks={spot(4, pr, 3)} starts={w(4, ['three', 'two', 'one'][r], r === 1 ? 1 : 0) + k * 7} />
        )))}
        <Parts x={100} y={580} size={76} gap={18} lastColor={VIO} parts={[[T`3`, w(4, 'three')], [T`+\;2`, w(4, 'two', 1)], [T`+\;1`, w(4, 'one')], [T`=`, w(4, 'six') - 6], [T`6`, w(4, 'six')]]} />
        <Parts x={100} y={700} size={76} gap={18} lastColor={GRN} parts={[[<Big key="s" color={AMB} size={56}>4 (same)</Big>, w(4, 'six')], [T`+`, w(4, 'more')], [<Big key="d" color={VIO} size={56}>6 (different)</Big>, w(4, 'more')], [T`=`, w(4, 'so')], [T`10`, w(4, 'ten')]]} />
      </Win>
      <Win from={w(5, 'one')} to={L(6)}>
        {([[1, 7, 'one', 0, 'seven', 0], [3, 5, 'three', 0, 'five', 0], [5, 3, 'five', 1, 'three', 1], [7, 1, 'seven', 1, 'one', 1]] as [number, number, string, number, string, number][]).map(([a, b, wa, na, wb, nb], i) => (
          <Sum key={i} x={100 + (i % 2) * 660} y={280 + Math.floor(i / 2) * 170} c={76} ks={[a, b]} starts={[w(5, wa, na), w(5, wb, nb)]} />
        ))}
      </Win>
      <Win from={L(6)} to={w(7, 'small')}>
        <Parts x={100} y={330} size={110} gap={20} lastColor={OK} parts={[[T`1`, w(6, 'one')], [T`+\;6`, w(6, 'six')], [T`+\;10`, w(6, 'ten')], [T`+\;4`, w(6, 'four')], [T`=`, w(6, 'twenty-one') - 8], [T`21`, w(6, 'twenty-one')]]} />
        <ChoiceRow x={100} y={600} size={60} start={L(6)} greenAt={w(6, 'twenty-one')} />
      </Win>
      <Win from={w(7, 'small')}>
        <Tag x={100} y={200} parts={[['When to use it', w(7, 'small')]]} color={VIO} soft={false} size={56} />
        <Tag x={100} y={360} parts={[['small total', w(7, 'small')], [': sort by how many', w(7, 'total')]]} color={VIO} size={60} />
        <Tag x={100} y={520} parts={[['big total', w(7, 'big')], [': run the pattern', w(7, 'run')]]} color={GRN} size={60} />
      </Win>
    </>
  );
};

// ---------- common traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const [w, L] = cues(scene);
  const f = useCurrentFrame();
  const starts = [w(0, 'eight'), w(1, 'thirteen'), w(2, 'sixteen'), w(4, 'thirty-four')];
  const act = [[0, L(1)], [L(1), L(2)], [L(2), L(4)], [L(4), INF]];
  const soft = 'rgba(239, 67, 67, 0.16)';
  const need = <Label x={110} y={690} center={false} start={0} size={56} color={GRN}>We need a total of 8.</Label>;
  return (
    <>
      {['A 8', 'B 13', 'C 16', 'E 34'].map((v, i) => {
        if (f < starts[i]) return null;
        const on = f >= act[i][0] && f < act[i][1];
        return <div key={v} style={{ position: 'absolute', left: 60 + i * 225, top: 150, background: on ? RED : '#fff', color: on ? '#fff' : RED, border: `4px solid ${RED}`, borderRadius: 999, padding: '2px 34px', fontSize: 56, fontWeight: 900, opacity: (on ? 1 : 0.4) * ease(f, starts[i], 8) }}>{v}</div>;
      })}
      <Card x={60} y={265} w={1280} h={560} start={0} />
      <Win from={0} to={L(1)}>
        <Tag x={110} y={310} parts={[['stopped 2 steps early', w(0, 'stopped')]]} color={RED} size={60} />
        <Cells x={110} y={450} c={110} n={6} start={w(0, 'stopped')} color={RED} fill={soft} />
        <Cells x={770} y={450} c={110} n={2} dashed start={w(0, 'two')} />
        <Label x={110} y={595} center={false} start={w(0, 'count')} color={RED}>total 6: 8 ways</Label>
        {need}
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Tag x={110} y={310} parts={[['stopped 1 step early', w(1, 'stops')]]} color={RED} size={60} />
        <Cells x={110} y={450} c={110} n={7} start={w(1, 'stops')} color={RED} fill={soft} />
        <Cells x={880} y={450} c={110} n={1} dashed start={w(1, 'one')} />
        <Label x={110} y={595} center={false} start={w(1, 'count')} color={RED}>total 7: 13 ways</Label>
        {need}
      </Win>
      <Win from={L(2)} to={L(4)}>
        <NumCard x={110} y={300} w={560} n={4} val={10} start={w(2, 'sixteen')} vAt={w(2, 'ten')} />
        <NumCard x={730} y={300} w={560} n={6} val={6} start={w(2, 'sixteen')} vAt={w(2, 'six', 1)} />
        <Parts x={700} y={430} center size={84} parts={[[T`10`, w(2, 'ten')], [T`+`, w(2, 'plus')], [T`6`, w(2, 'six', 1)], [T`= 16`, w(2, 'six', 1) + 8]]} />
        <NumCard x={110} y={570} w={560} n={8} val={1} start={w(3, 'all')} vAt={w(3, 'all')} color={RED} />
        <NumCard x={730} y={570} w={560} n={2} val={4} start={w(3, 'two')} vAt={w(3, 'two')} color={RED} />
        <Label x={390} y={710} start={w(3, 'ones')} color={RED}>missed</Label>
        <Label x={1010} y={710} start={w(3, 'numbers')} color={RED}>missed</Label>
      </Win>
      <Win from={L(4)}>
        <Tag x={110} y={310} parts={[['one step too far', w(4, 'one')]]} color={RED} size={60} />
        <Cells x={110} y={450} c={110} n={8} start={w(4, 'one')} />
        <Cells x={990} y={450} c={110} n={1} start={w(4, 'far')} color={RED} fill={soft} />
        <Label x={110} y={595} center={false} start={w(4, 'count')} color={RED}>total 9: 34 ways</Label>
        {need}
      </Win>
      <Table h={68} to={9} shown={{ 9: w(4, "that's") }} vals={{ 9: w(4, 'count') }} hi={[[6, w(0, "that's"), L(1), RED], [7, w(1, "that's"), L(2), RED], [9, w(4, "that's"), INF, RED]]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const [w] = cues(scene);
  return (
    <>
      <Tag x={160} y={150} parts={[['Your turn!', w(0, 'your')]]} color={VIO} soft={false} size={56} />
      <QCardV x={160} y={265} w={1600} sz={62} m={[w(0, 'eleven'), w(0, 'odd'), w(0, 'order'), w(1, 'eleven')]} />
      <Cells x={355} y={660} c={110} n={11} start={w(0, 'eleven')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCardV w={1260} sz={56} y={170} />
    <Cells x={60} y={640} c={110} n={11} />
    <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const [w, L] = cues(scene);
  const a = w(3, 'eighty-nine');
  return (
    <>
      <EqRow y={190} n={9} t={[w(0, 'nine'), w(0, 'thirteen'), w(0, 'twenty-one'), w(0, 'is'), w(0, 'thirty-four')]} />
      <EqRow y={330} n={10} t={[w(1, 'ten'), w(1, 'twenty-one'), w(1, 'thirty-four'), w(1, 'is'), w(1, 'fifty-five')]} />
      <EqRow y={470} n={11} t={[w(2, 'eleven'), w(2, 'thirty-four'), w(2, 'fifty-five'), w(2, 'makes'), a]} />
      <Tag x={680} y={650} center parts={[['89 ways!', a]]} color={OK} soft={false} size={96} />
      <Table h={100} from={7} to={11} shown={{ 9: w(0, 'nine'), 10: w(1, 'ten'), 11: w(2, 'eleven') }} vals={{ 9: w(0, 'thirty-four'), 10: w(1, 'fifty-five'), 11: a }} hi={[
        [7, w(0, 'thirteen'), L(1), VIO], [8, w(0, 'twenty-one'), L(1), VIO], [8, w(1, 'twenty-one'), L(2), VIO], [9, w(1, 'thirty-four'), L(2), VIO],
        [9, w(2, 'thirty-four'), INF, VIO], [10, w(2, 'fifty-five'), INF, VIO], [11, a, INF, OK],
      ]} />
      <Confetti x={680} y={710} start={a} seed={9} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const [w, L] = cues(scene);
  const f = useCurrentFrame();
  const have = w(2, 'have') - 6;
  return (
    <>
      <Win from={0} to={L(1)}>
        <Label x={960} y={170} start={w(0, 'big')} size={68}>Look at the last number</Label>
        <Moves x1={140} x2={1060} y={330} c={90} p={ease(f, w(0, 'take'), 18)} q={ease(f, w(0, 'shrink'), 18)} lit1={w(0, 'last')} lit2={w(0, 'last')} />
        <Tag x={500} y={590} center parts={[['take it off', w(0, 'take')]]} color={GRN} size={60} />
        <Tag x={1420} y={590} center parts={[['shrink it by 2', w(0, 'shrink')]]} color={AMB} size={60} />
        <Tag x={960} y={720} center parts={[['a smaller puzzle', w(0, 'smaller')]]} color={VIO} soft={false} size={60} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Table x={725} to={8} hi={[1, 2, 3, 4, 5, 6, 7, 8].map((n): Hi => [n, w(1, 'small') + (n - 1) * 10, INF, n === 8 ? OK : VIO])} />
      </Win>
      <Win from={L(2)} to={have + 2}>
        <Label x={960} y={200} start={w(2, 'six')} size={120}>6 = <span style={{ color: VIO }}>?</span></Label>
        <Cells x={600} y={400} c={120} n={6} start={w(2, 'six')} />
        <Tag x={960} y={600} center parts={[['find all 8 ways', w(2, 'all')]]} color={VIO} size={60} />
      </Win>
      <SignOff start={have} text="Have fun!" />
      <Label x={960} y={690} start={have + 8} size={72} color={VIO}>6 = ?</Label>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-small': Small,
  'sol1-last': Last,
  'sol1-run': Run,
  'sol2-how-many': HowMany,
  'sol2-cases': Cases,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): an uncut strip of 8 squares over the loose odd pieces. No count, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['1 + 7 or', <span key="u" style={{ color: RED }}>7 + 1?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, width: 640, top: -10, textAlign: 'center', fontSize: 170, lineHeight: 1, fontWeight: 900, color: VIO }}>?</div>
      <Cells x={0} y={180} c={80} n={8} />
      <Piece x={0} y={330} c={80} k={1} />
      <Piece x={120} y={330} c={80} k={3} />
      <Piece x={0} y={440} c={80} k={5} />
      <Piece x={0} y={550} c={80} k={7} />
    </div>
  </ThumbFrame>
);
