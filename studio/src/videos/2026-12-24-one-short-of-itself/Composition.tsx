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

export const SLUG = '2026-12-24-one-short-of-itself';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const NOW = -10;
const GRN = C.primary; // lands on n - 1
const OK = C.green;
const BLU = C.blue; // too small
const VIO = C.violet; // too big
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

// ---------- word timing (words.json: frame of each spoken word relative to its line) ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` (lowercase token) in line i, plus `off`. Throws if it isn't spoken. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, t] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + t + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX (size px); nodes are text at 0.78 size (48 px at size 62). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 62, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, lineHeight: 1.2,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A card that fades in at `start`, and dims to 0.38 outside [vs, ve). */
const CardBox: React.FC<{ x: number; y: number; w: number; h: number; start: number; vs: number; ve: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, vs, ve, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const inside = Math.max(0, Math.min(1, ease(f, vs, 8) - ease(f, ve, 8)));
  const o = ease(f, start, 8) * (0.38 + 0.62 * inside);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Small boxed number (a list entry). */
const NumTile: React.FC<{ x: number; y: number; start: number; v: string; color?: string; fill?: string; w?: number }> = ({ x, y, start, v, color = C.ink, fill = '#fff', w = 110 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 70, boxSizing: 'border-box', borderRadius: 16, background: fill, border: `4px solid ${color}`, color, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) }}>{v}</div>
  );
};

/** A bar segment (a length drawn to scale in px). Label is centred; dashed = a ruler / a missing piece. */
const Seg: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string; fill?: string; dashed?: boolean; size?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, end = INF, color, fill, dashed = false, size = 52, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 14, background: dashed ? 'transparent' : fill ?? `${color}26`, color: C.ink, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 16}px)` }}>
      {children}
    </div>
  );
};

/** A glowing dashed gap: the one unit that is missing. */
const Gap: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = 14 + 10 * Math.sin((f - start) / 6);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px dashed ${GRN}`, borderRadius: 14, background: 'rgba(12,194,129,0.14)', boxShadow: `0 0 ${g}px ${GRN}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- the number board ----------
const R50 = Array.from({ length: 49 }, (_, i) => i + 2);
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
const ODDS = [9, 15, 21, 25, 27, 33, 35, 39, 45, 49];
const SIXES = [6, 12, 18, 24, 30, 36, 42, 48];
const TWOP = [10, 14, 22, 26, 34, 38, 46];
const BIG = [20, 28, 40];
const SMALL = [44, 50];
const PW = [4, 8, 16, 32];
const BX = 60, PX = 181, PY = 95, TW = 150, TH = 80;
type Paint = { ns: number[]; at: number; color: string };
type Lift = { ns: number[]; from: number; to: number };
type Hl = { n: number; from: number; to: number };
const P = (ns: number[], at: number, color: string): Paint => ({ ns, at, color });
const tilePos = (n: number, by: number) => ({ x: BX + ((n - 2) % 10) * PX, y: by + Math.floor((n - 2) / 10) * PY });

const Board: React.FC<{ max?: number; by?: number; appear?: number; paints?: Paint[]; lifts?: Lift[]; hls?: Hl[]; dim?: { from: number; keep: number[] } }> = ({
  max = 50, by = 335, appear = NOW - 100, paints = [], lifts = [], hls = [], dim,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {R50.filter((n) => n <= max).map((n) => {
        const a = ease(f, appear + (n - 2) * 1.2, 8);
        if (a <= 0) return null;
        let col: string | null = null;
        for (const p of paints) if (f >= p.at && p.ns.includes(n)) col = p.color;
        let lift = 0, hl = 0;
        for (const l of lifts) if (l.ns.includes(n)) lift = Math.max(lift, ease(f, l.from, 8) * (1 - ease(f, l.to, 8)));
        for (const h of hls) if (h.n === n) hl = Math.max(hl, ease(f, h.from, 8) * (1 - ease(f, h.to, 8)));
        const dm = dim && !dim.keep.includes(n) ? 1 - 0.68 * ease(f, dim.from, 10) : 1;
        const { x, y } = tilePos(n, by);
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 20, background: col ? `${col}33` : '#fff', border: `5px solid ${hl > 0.3 ? AMB : col ?? '#cfd4e2'}`,
            color: C.ink, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: lift + hl > 0.05 ? 5 : 1,
            opacity: a * dm, transform: `translateY(${-10 * lift - 8 * hl}px) scale(${(0.85 + 0.15 * a) * (1 + 0.16 * lift + 0.1 * hl)})`, boxShadow: lift + hl > 0.05 ? '0 12px 26px rgba(30,40,80,0.22)' : '0 3px 8px rgba(30,40,80,0.06)' }}>
            {n}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const CHOICES = ['3', '4', '5', '6', '15'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 800 }}>{children}</span></Mark>);
const N = (sz: number, t = 'n') => <Tex tex={t} size={sz} />;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      For how many numbers {N(sz)} {mk(m1, 'from 2 to 50')} do the {mk(m2, 'proper divisors')} of {N(sz)} add up to exactly {mk(m3, N(sz, T`n - 1`))}? (Proper divisors are the positive divisors other than the number itself.)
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
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the example n = 14 (bar to scale: 64 px per unit) ----------
type Fig = { n: number; b1: number; b2: number; b3: number; sum: number; needw: number; need: number; out: number };
const U = 64;
const Fig14: React.FC<{ t: Fig; y?: number }> = ({ t, y = 520 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Seg x={60} y={y} w={14 * U} h={80} start={t.n} color={MET} fill="#eef0f6"><Tex tex="n = 14" size={58} /></Seg>
      <Seg x={60} y={y + 100} w={U} h={80} start={t.b1} color={BLU}>1</Seg>
      <Seg x={60 + U} y={y + 100} w={2 * U} h={80} start={t.b2} color={BLU}>2</Seg>
      <Seg x={60 + 3 * U} y={y + 100} w={7 * U} h={80} start={t.b3} color={BLU}>7</Seg>
      {f >= t.need && <div style={{ position: 'absolute', left: 60 + 13 * U - 3, top: y - 20, width: 0, height: 220, borderLeft: `6px dashed ${RED}`, opacity: ease(f, t.need, 8) }} />}
      <EqSplit x={985} y={y} parts={[['1', t.b1], ['{}+ 2', t.b2], ['{}+ 7', t.b3], ['= 10', t.sum]]} />
      <EqSplit x={985} y={y + 100} parts={[[W('need'), t.needw], ['13', t.need]]} color={RED} />
      <Chip x={985} y={y + 200} start={t.out} color={RED} size={54}>14 is out</Chip>
    </>
  );
};

// ---------- intro ----------
const BAR_X = 200, BAR_W = 1520;
const Intro: SceneComponent = ({ scene }) => {
  const q = [690, 420, 190, 100];
  let x = BAR_X;
  const xs = q.map((w) => { const r = x; x += w + 6; return r; });
  return (
    <>
      <Seg x={BAR_X} y={300} w={BAR_W} h={110} start={0} color={MET} fill="#eef0f6" size={64}><Tex tex="n" size={70} /></Seg>
      {q.map((w, i) => (
        <Seg key={i} x={xs[i]} y={440} w={w} h={110} start={wd(scene, 0, 'divisors') + i * 8} color={BLU} size={64}>?</Seg>
      ))}
      <Gap x={x} y={440} w={BAR_X + BAR_W - x} h={110} start={wd(scene, 0, 'one')} />
      <Label x={BAR_X + BAR_W - 100} y={580} start={wd(scene, 0, 'short')} size={60} color={GRN}>one short</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['three', 'four', 'five', 'six', 'fifteen'].map((w) => wd(scene, 4, w));
  return (
    <>
      <QCard y={200} w={1800} sz={52} start={13} m1={wd(scene, 1, 'from')} m2={wd(scene, 2, 'proper')} m3={wd(scene, 3, 'exactly')} />
      <ChoiceRow x={60} y={490} size={54} start={14} pulses={pulses} />
      <Chip x={60} y={620} start={wd(scene, 2, 'those')} color={GRN} soft size={52}>proper divisors = all divisors except n itself</Chip>
      <Chip x={60} y={730} start={wd(scene, 3, 'exactly')} color={VIO} soft size={52}>goal: <Tex tex={T`\text{sum of proper divisors} = n - 1`} size={56} color={VIO} /></Chip>
    </>
  );
};

// ---------- asked / pause ----------
const Asked: SceneComponent = ({ scene }) => {
  const t: Fig = { n: wd(scene, 0, 'fourteen'), b1: wd(scene, 0, 'one'), b2: wd(scene, 0, 'two'), b3: wd(scene, 0, 'seven'), sum: wd(scene, 0, 'ten'), needw: wd(scene, 1, 'need'), need: wd(scene, 1, 'thirteen'), out: wd(scene, 1, 'out') };
  return (
    <>
      <QCard y={135} w={1800} sz={48} start={-20} />
      <ChoiceRow x={60} y={394} size={48} start={-20} />
      <Fig14 t={t} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => {
  const t: Fig = { n: NOW, b1: NOW, b2: NOW, b3: NOW, sum: NOW, needw: NOW, need: NOW, out: NOW };
  return (
    <>
      <QCard y={135} w={1800} sz={48} start={-20} />
      <ChoiceRow x={60} y={394} size={48} start={-20} />
      <Fig14 t={t} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1680px 635px' }}>
        <Countdown scene={scene} seconds={5} x={1680} y={635} tick={TICK} />
      </div>
    </>
  );
};

// ---------- solution 1 ----------
const BASE_ODD = [P(PRIMES.filter((p) => p !== 2), NOW, BLU), P([2], NOW, GRN), P(ODDS, NOW, BLU)];
const Odd: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Board appear={t(0, 'back')}
        paints={[P(PRIMES.filter((p) => p !== 2), t(1, 'only', 1), BLU), P([2], t(1, 'two'), GRN), P(ODDS, t(3, 'rest'), BLU)]}
        lifts={[{ ns: PRIMES, from: t(1, 'primes'), to: t(1, 'works', 0, 20) }, { ns: ODDS, from: t(2, 'odd'), to: t(3, 'comes') }]}
        hls={[{ n: 9, from: t(2, 'nine'), to: t(3, 'rest') }, { n: 15, from: t(2, 'fifteen'), to: L(3) }, { n: 49, from: t(3, 'forty-nine'), to: L(4) }]} />
      <EqSplit x={60} y={140} parts={[[W("prime: total ="), t(1, "prime's")], ['1', t(1, 'one', 0)]]} end={t(2, 'numbers')} />
      <EqSplit x={60} y={215} parts={[['n - 1', t(1, 'minus')], ['= 1,', t(1, 'one', 2)], [T`\text{so } n = 2`, t(1, 'two')]]} lastColor={GRN} end={t(2, 'numbers')} />
      <EqSplit x={60} y={140} parts={[['9 \\to', t(2, 'nine', 0)], ['1', t(2, 'one')], ['{}+ 3', t(2, 'three')], ['= 4', t(2, 'four')]]} />
      <EqSplit x={60} y={215} parts={[['15 \\to', t(2, 'fifteen')], ['9', t(2, 'nine', 1)]]} />
      <EqSplit x={640} y={148} parts={[[W("9's total is"), t(3, 'nine')], [W('4 short'), t(3, 'four')], [W('of 8'), t(3, 'eight')]]} lastColor={RED} />
      <Chip x={1400} y={135} start={t(3, 'rest')} color={BLU} size={56}>too small</Chip>
    </>
  );
};

const HalfBar: React.FC<{ s: number[]; x?: number; y?: number; end?: number; extra?: number }> = ({ s, x = 120, y = 130, end = INF, extra }) => (
  <>
    <Seg x={x} y={y} w={1200} h={70} start={s[0]} end={end} color={MET} fill="#eef0f6"><Tex tex="n" size={60} /></Seg>
    <Seg x={x} y={y + 76} w={600} h={70} start={s[1]} end={end} color={BLU}>half</Seg>
    <Seg x={x + 600} y={y + 76} w={400} h={70} start={s[2]} end={end} color={GRN}>third</Seg>
    <Seg x={x + 1000} y={y + 76} w={200} h={70} start={s[3]} end={end} color={VIO}>sixth</Seg>
    {extra !== undefined && <Seg x={x + 1200} y={y + 76} w={40} h={70} start={extra} end={end} color={RED} size={48}>1</Seg>}
  </>
);

const Even: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Board paints={[...BASE_ODD, P(SIXES, t(1, 'more'), VIO), P(TWOP, t(3, 'so'), BLU)]}
        lifts={[{ ns: SIXES, from: t(0, 'multiple'), to: t(1, 'more') }, { ns: TWOP, from: t(2, 'two'), to: t(3, 'so') }]}
        hls={[{ n: 10, from: t(2, 'ten'), to: L(3) }, { n: 14, from: t(3, 'fourteen'), to: t(3, 'so') }]} />
      <HalfBar s={[t(0, 'multiple'), t(0, 'half'), t(0, 'third'), t(0, 'sixth')]} end={L(2)} />
      <Chip x={1380} y={118} start={t(0, 'all')} end={L(2)} color={GRN} size={50}>adds up to n</Chip>
      <Chip x={1380} y={214} start={t(1, 'more')} end={L(2)} color={VIO} size={54}>too big</Chip>
      <EqSplit x={60} y={140} parts={[['10 \\to', t(2, 'ten')], ['1', t(2, 'one')], ['{}+ 2', t(2, 'two', 1)], ['{}+ 5', t(2, 'five')], ['= 8,', t(2, 'eight')], [W('need'), t(2, 'need')], ['9', t(2, 'nine')]]} lastColor={RED} />
      <Chip x={940} y={130} start={t(2, 'close')} color={AMB} size={54}>so close!</Chip>
      <EqSplit x={60} y={222} parts={[['14', t(3, 'fourteen')], [W('misses by'), t(3, 'misses')], ['3', t(3, 'three')]]} lastColor={RED} />
      <Label x={640} y={228} start={t(3, 'gap')} center={false} size={52} color={AMB}>the gap keeps growing</Label>
    </>
  );
};

const BASE_EVEN = [...BASE_ODD, P(SIXES, NOW, VIO), P(TWOP, NOW, BLU)];
const Powers: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const L = (i: number) => at(scene, i);
  const names = [t(2, 'four'), t(2, 'eight'), t(2, 'sixteen'), t(2, 'thirty-two')];
  const tots = [t(3, 'three'), t(3, 'seven'), t(3, 'fifteen'), t(3, 'thirty-one')];
  const f = useCurrentFrame();
  return (
    <>
      <Board paints={[...BASE_EVEN, P(BIG, t(0, 'all'), VIO), P(SMALL, t(1, 'both'), BLU), P(PW, t(4, 'work'), GRN)]}
        lifts={[
          { ns: [20], from: t(0, 'twenty'), to: t(0, 'twenty-eight') }, { ns: [28], from: t(0, 'twenty-eight'), to: t(0, 'forty') }, { ns: [40], from: t(0, 'forty'), to: t(0, 'all') },
          { ns: [44], from: t(1, 'forty-four'), to: t(1, 'and') }, { ns: [50], from: t(1, 'fifty'), to: t(1, 'both') },
          ...PW.map((n, k) => ({ ns: [n], from: names[k], to: L(3) })),
          ...PW.map((n, k) => ({ ns: [n], from: tots[k], to: tots[k] + 40 })),
        ]}
        dim={{ from: t(4, "that's"), keep: [2, ...PW] }} />
      <EqSplit x={60} y={125} parts={[['20 \\to', t(0, 'twenty')], ['22', t(0, 'twenty-two')]]} end={names[0]} />
      <EqSplit x={520} y={125} parts={[['28 \\to', t(0, 'twenty-eight', 0)], ['28', t(0, 'twenty-eight', 1)]]} end={names[0]} />
      <EqSplit x={980} y={125} parts={[['40 \\to', t(0, 'forty')], ['50', t(0, 'fifty')]]} end={names[0]} />
      <Chip x={1360} y={122} start={t(0, 'too')} end={names[0]} color={VIO} size={54}>too big</Chip>
      <EqSplit x={60} y={222} parts={[['44 \\to', t(1, 'forty-four')], ['40', t(1, 'forty')]]} end={names[0]} />
      <EqSplit x={520} y={222} parts={[['50 \\to', t(1, 'fifty')], ['43', t(1, 'forty-three')]]} end={names[0]} />
      <Chip x={1360} y={219} start={t(1, 'too')} end={names[0]} color={BLU} size={54}>too small</Chip>
      <Seq x={960} y={140} items={[['4', names[0]], ['8', names[1]], ['16', names[2]], ['32', names[3]]]} end={L(3)} />
      <Chip x={960} y={235} center start={t(2, 'powers')} end={L(4)} color={VIO} soft size={54}>powers of 2</Chip>
      <EqSplit x={60} y={140} parts={[['1 + 2', t(3, 'one')], ['\\to 3,', t(3, 'three')], ['{}+ 4', t(3, 'four')], ['\\to 7,', t(3, 'seven')], ['{}+ 8', t(3, 'eight')], ['\\to 15,', t(3, 'fifteen')], ['{}+ 16', t(3, 'sixteen')], ['\\to 31', t(3, 'thirty-one')]]} end={L(5)} />
      <Chip x={960} y={235} center start={t(4, 'one')} end={L(5)} color={GRN} soft size={54}>1 short of the next power of 2</Chip>
      <ChoiceRow x={60} y={140} size={54} start={L(5)} greenAt={t(5, 'c')} />
      <Chip x={1300} y={135} start={t(5, 'five')} color={OK} size={66}>5 numbers</Chip>
      {f >= lineEnd(scene, 5) && <Confetti x={1480} y={260} start={lineEnd(scene, 5)} seed={5} />}
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

/** A run of tokens ("4, 8, 16") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; end?: number }> = ({ x, y, items, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900, color: C.ink, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([v, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{v}{i < items.length - 1 ? ',' : ''}</span>)}
    </div>
  );
};

// ---------- solution 2: add n back ----------
const DX = 140, PW_ = 720, NW = 760; // the bar of the proper divisors (n - 1) and the block n, to scale
const BLK = [1, 2, 4, 8, 16];
const BU = 40, BG = 8, BX0 = 100, BY0 = 330;
const blkX = (k: number) => BX0 + BLK.slice(0, k).reduce((a, b) => a + b * BU + BG, 0);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const L = (i: number) => at(scene, i);
  const names = [t(2, 'one'), t(2, 'two'), t(2, 'four'), t(2, 'eight'), t(2, 'sixteen', 1)];
  const shift = 48 * (ease(f, t(3, 'extra'), 14) - ease(f, t(4, 'away'), 14));
  const exOn = f >= t(3, 'extra') && f < t(4, 'away') + 14;
  const tiles = [['2', t(5, 'two', 1)], ['4', t(5, 'four')], ['8', t(5, 'eight')], ['16', t(5, 'sixteen')], ['32', t(5, 'thirty-two')]];
  return (
    <>
      {/* lines 1-2: the bar n joins its proper divisors */}
      <Seg x={DX + PW_} y={340} w={NW} h={130} start={t(0, 'n')} end={L(2)} color={VIO} size={60}><Tex tex="n" size={70} /></Seg>
      <Seg x={DX} y={340} w={PW_} h={130} start={8} end={L(2)} color={BLU} size={52}>proper divisors</Seg>
      <Seg x={DX} y={190} w={2 * NW} h={90} start={t(1, 'less')} end={L(2)} color={MET} dashed><Tex tex="2n" size={64} /></Seg>
      <Gap x={DX + PW_ + NW} y={340} w={2 * NW - PW_ - NW} h={130} start={t(1, 'less')} end={L(2)} />
      <EqSplit x={DX + 760} y={510} center parts={[['2n - 1', t(1, 'two')]]} lastColor={GRN} end={L(2)} size={80} />
      <Label x={DX + 760} y={620} start={t(1, 'one', 1)} end={L(2)} size={54} color={MET}>one less than double</Label>
      {/* lines 3-5: 16 and its divisors */}
      <Chip x={100} y={165} start={t(2, 'sixteen', 0)} end={t(5, 'works')} color={VIO} size={54}>n = 16</Chip>
      {BLK.map((v, k) => {
        const own = k === 4 ? VIO : BLU;
        return (
          <div key={v} style={{ transform: `translateX(${shift}px)` }}>
            <Seg x={blkX(k)} y={BY0} w={v * BU} h={120} start={names[k]} end={t(5, 'up')} color={own} size={v === 1 ? 48 : 56}>{v}</Seg>
          </div>
        );
      })}
      {[1, 2, 3, 4].map((k) => (
        <Label key={k} x={blkX(k) + (BLK[k] * BU) / 2} y={BY0 - 62} start={t(2, 'each') + 8 * k} end={t(3, 'extra')} size={52} color={GRN}>×2</Label>
      ))}
      {exOn && (
        <div style={{ transform: `translateX(${-(48 - shift)}px)`, opacity: 1 - ease(f, t(4, 'away'), 10), position: 'absolute', inset: 0 }}>
          <Seg x={BX0} y={BY0} w={BU} h={120} start={t(3, 'extra')} color={AMB} size={56}>1</Seg>
        </div>
      )}
      <EqSplit x={100} y={490} parts={[['1 + 1', t(3, 'one', 2)], ['= 2', t(3, 'two')]]} end={L(4)} />
      <EqSplit x={100} y={570} parts={[['2 + 2', t(3, 'two', 1)], ['= 4', t(3, 'four')]]} end={L(4)} />
      <EqSplit x={100} y={650} parts={[[W('keeps doubling'), t(3, 'keeps')], ['\\to 32', t(3, 'thirty-two')]]} end={L(4) + 75} lastColor={GRN} />
      <EqSplit x={100} y={480} parts={[['32 - 1', t(4, 'away')], ['= 31', t(4, 'thirty-one')]]} end={t(5, 'up')} />
      <EqSplit x={100} y={560} parts={[['31 =', t(4, 'less')], ['2 \\times 16 - 1', t(4, 'sixteen')]]} lastColor={GRN} end={t(5, 'up')} />
      {/* line 6: every power of two */}
      <EqSplit x={100} y={190} parts={[[W('all divisors add to'), t(5, 'works')], ['2n - 1', t(5, 'way')]]} lastColor={GRN} end={L(6)} />
      {tiles.map(([v, s], i) => <NumTile key={v} x={100 + i * 160} y={340} start={s as number} v={v as string} w={130} color={GRN} fill="rgba(12,194,129,0.14)" />)}
      <Chip x={980} y={335} start={t(5, 'fifty')} end={L(6)} color={VIO} soft size={52}>up to 50</Chip>
      {/* line 7 */}
      <Chip x={100} y={480} start={t(6, 'spot')} color={GRN} soft size={54}>Solution 2: spot the winners fast</Chip>
      <Chip x={100} y={600} start={t(6, 'sorting')} color={VIO} soft size={54}>Solution 1: nothing sneaks in</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const L = (i: number) => at(scene, i);
  const CY = [135, 355, 575];
  const cw = 1000;
  return (
    <>
      {/* A */}
      <CardBox x={50} y={CY[0]} w={cw} h={200} start={0} vs={0} ve={t(1, 'four')}>
        <Chip x={74} y={CY[0] + 22} start={t(0, 'three')} color={RED} size={54}>A · 3</Chip>
        <EqSplit x={290} y={CY[0] + 26} parts={[[W('stops early'), t(0, 'stops')]]} color={RED} />
        <NumTile x={74} y={CY[0] + 112} start={t(0, 'list')} v="2" w={115} />
        <NumTile x={209} y={CY[0] + 112} start={t(0, 'list')} v="4" w={115} />
        <NumTile x={344} y={CY[0] + 112} start={t(0, 'eight')} v="8" w={115} />
        <NumTile x={479} y={CY[0] + 112} start={t(0, 'sixteen')} v="16" w={115} color={GRN} fill="rgba(12,194,129,0.14)" />
        <NumTile x={614} y={CY[0] + 112} start={t(0, 'thirty-two')} v="32" w={115} color={GRN} fill="rgba(12,194,129,0.14)" />
        <Label x={760} y={CY[0] + 118} start={t(0, 'fit')} center={false} size={52} color={GRN}>fit too</Label>
      </CardBox>
      {/* B */}
      <CardBox x={50} y={CY[1]} w={cw} h={200} start={L(1)} vs={L(1)} ve={t(2, 'six')}>
        <Chip x={74} y={CY[1] + 22} start={t(1, 'four')} color={RED} size={54}>B · 4</Chip>
        <EqSplit x={290} y={CY[1] + 26} parts={[[W('left out'), t(1, 'leaves')], ['32', t(1, 'thirty-two', 0)], [W('(last in range)'), t(1, 'last')]]} color={RED} />
        {[2, 4, 8, 16].map((v, i) => <NumTile key={v} x={74 + i * 135} y={CY[1] + 112} start={t(1, 'leaves')} v={String(v)} w={115} />)}
        <NumTile x={614} y={CY[1] + 112} start={t(1, 'thirty-two', 0)} v="32" w={115} color={RED} fill="rgba(239,67,67,0.12)" />
        <EqSplit x={760} y={CY[1] + 112} parts={[[W('next:'), t(1, 'next')], ['64', t(1, 'sixty-four')]]} />
      </CardBox>
      {/* D */}
      <CardBox x={50} y={CY[2]} w={cw} h={200} start={L(2)} vs={L(2)} ve={t(3, 'what')}>
        <Chip x={74} y={CY[2] + 22} start={t(2, 'six')} color={RED} size={54}>D · 6</Chip>
        <EqSplit x={290} y={CY[2] + 26} parts={[[W('counts'), t(2, 'counts')], ['1', t(2, 'one')], [W('as well'), t(2, 'well')], [W('(its total: 0)'), t(2, 'well', 0, 10)]]} color={RED} />
        <EqSplit x={74} y={CY[2] + 112} parts={[[W('range starts at'), t(2, 'range')], ['2', t(2, 'two')]]} lastColor={GRN} />
      </CardBox>
      {/* E */}
      <CardBox x={1080} y={135} w={800} h={640} start={L(3)} vs={L(3)} ve={INF}>
        <Chip x={1110} y={160} start={t(3, 'fifteen')} color={RED} size={54}>E · 15</Chip>
        <EqSplit x={1110} y={260} parts={[[W('the primes up to'), t(3, 'primes')], ['50', t(3, 'fifty')]]} />
        {[2, 3, 5, 7].map((v, i) => <NumTile key={v} x={1110 + i * 140} y={355} start={t(3, 'primes')} v={String(v)} w={120} />)}
        <NumTile x={1110 + 4 * 140} y={355} start={t(3, 'primes')} v="…" w={80} color="#b8bdcc" />
        <EqSplit x={1110} y={490} parts={[[W("a prime's total ="), t(4, "prime's")], ['1', t(4, 'one', 0)]]} lastColor={GRN} />
        <EqSplit x={1110} y={590} parts={[[W('1 short of n'), t(4, 'one', 1)], [W('only for n ='), t(4, 'only')], ['2', t(4, 'two')]]} lastColor={GRN} />
      </CardBox>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      For how many numbers {N(sz)} {mk(m1, 'from 2 to 40')} do the proper divisors of {N(sz)} add up to {mk(m2, <span>exactly {N(sz)}</span>)}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={160} y={210} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={160} y={330} w={1600} sz={66} m1={wd(scene, 0, 'from')} m2={wd(scene, 0, 'exactly')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard x={60} y={260} w={1290} sz={54} />
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

const V_PR = PRIMES.filter((p) => p <= 40), V_OD = ODDS.filter((p) => p <= 40), V_SIX = SIXES.filter((p) => p > 6 && p <= 40), V_TWOP = TWOP.filter((p) => p <= 40);
const VBY = 400;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 5);
  return (
    <>
      <Board max={40} by={VBY} appear={NOW}
        paints={[P([...V_PR, ...V_OD], t(0, 'small'), BLU), P(PW, t(0, 'land'), BLU), P([6], t(1, 'match'), GRN), P(V_SIX, t(2, 'over'), VIO), P(V_TWOP, t(3, 'short'), BLU), P([20, 40], t(3, 'over'), VIO), P([28], t(3, 'match'), GRN)]}
        lifts={[
          { ns: [6], from: t(1, 'six'), to: L(2) }, { ns: V_SIX, from: t(2, 'bigger'), to: L(3) }, { ns: V_TWOP, from: t(3, 'two'), to: t(3, 'short', 0, 20) },
          { ns: [20], from: t(3, 'twenty'), to: t(3, 'over', 0, 20) }, { ns: [40], from: t(3, 'forty'), to: t(3, 'over', 0, 20) }, { ns: [28], from: t(3, 'twenty-eight'), to: L(4) },
          { ns: [6, 28], from: t(4, 'six'), to: INF },
        ]}
        dim={{ from: t(4, 'so'), keep: [6, 28] }} />
      <Chip x={60} y={130} start={t(0, 'small')} end={t(1, 'two')} color={BLU} size={54}>too small</Chip>
      <Chip x={560} y={130} start={t(0, 'short')} end={t(1, 'two')} color={BLU} soft size={54}>1 short</Chip>
      <EqSplit x={60} y={230} parts={[['1', t(1, 'one')], ['{}+ 2', t(1, 'two')], ['{}+ 3', t(1, 'three')], ['= 6', t(1, 'six', 1)]]} lastColor={GRN} end={t(2, 'half', 0, -20)} />
      <Chip x={600} y={226} start={t(1, 'match')} end={t(2, 'half', 0, -20)} color={GRN} size={54}>match!</Chip>
      <HalfBar x={120} y={222} s={[t(2, 'half') - 20, t(2, 'half'), t(2, 'third'), t(2, 'sixth')]} end={t(3, 'falls')} extra={t(2, 'one')} />
      <Chip x={1400} y={292} start={t(2, 'over')} end={t(3, 'falls')} color={VIO} size={54}>over!</Chip>
      <Chip x={60} y={130} start={t(3, 'falls')} end={L(4)} color={BLU} soft size={54}>falls short</Chip>
      <Chip x={560} y={130} start={t(3, 'over')} end={L(4)} color={VIO} soft size={54}>go over</Chip>
      <EqSplit x={60} y={240} parts={[['28 \\to', t(3, 'twenty-eight', 0)], ['28', t(3, 'twenty-eight', 1)]]} lastColor={GRN} end={t(4, "that's")} />
      <Chip x={400} y={236} start={t(3, 'match')} end={t(4, "that's")} color={GRN} size={54}>match!</Chip>
      <EqSplit x={60} y={140} parts={[['6', t(4, 'six')], [W('and'), t(4, 'and')], ['28', t(4, 'twenty-eight')], [W('match'), t(4, 'match')]]} lastColor={GRN} />
      <Chip x={900} y={205} start={t(5, 'two')} color={OK} size={80}>2 numbers</Chip>
      {f >= end && <Confetti x={1150} y={300} start={end} seed={9} />}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const L = (i: number) => at(scene, i);
  const gr: [string, string, number][] = [['primes', BLU, 0], ['other odds', BLU, 1], ['multiples of 6', VIO, 2], ['2 × prime', BLU, 3]];
  return (
    <>
      <Label x={960} y={122} start={t(0, 'big')} end={L(1)} size={70} weight={900}>The big idea</Label>
      <Seg x={DX + PW_} y={340} w={NW} h={130} start={t(0, 'n')} end={L(1)} color={VIO} size={60}><Tex tex="n" size={70} /></Seg>
      <Seg x={DX} y={340} w={PW_} h={130} start={t(0, 'back')} end={L(1)} color={BLU} size={52}>proper divisors</Seg>
      <Seg x={DX} y={230} w={2 * NW} h={90} start={t(0, 'one')} end={L(1)} color={MET} dashed><Tex tex="2n" size={64} /></Seg>
      <Gap x={DX + PW_ + NW} y={340} w={2 * NW - PW_ - NW} h={130} start={t(0, 'one')} end={L(1)} />
      <EqSplit x={DX + 760} y={510} center parts={[['2n - 1', t(0, 'one')]]} lastColor={GRN} end={L(1)} size={80} />
      <Label x={960} y={140} start={t(1, 'powers')} end={t(2, 'total')} size={64} weight={900} color={VIO}>powers of 2</Label>
      {BLK.map((v, k) => <Seg key={v} x={blkX(k)} y={250} w={v * BU} h={120} start={t(1, 'powers') + 6 * k} end={t(2, 'total')} color={k === 4 ? VIO : BLU} size={56}>{v}</Seg>)}
      {gr.map(([txt, col, k]) => (
        <Chip key={txt} x={[60, 340, 730, 1200][k]} y={470} start={t(1, 'sort') + 10 * k} end={t(2, 'total')} color={col} soft size={54}>{txt}</Chip>
      ))}
      <Chip x={420} y={330} center start={t(2, 'too')} color={VIO} size={66}>too big</Chip>
      <Chip x={960} y={330} center start={t(2, 'too', 1)} color={BLU} size={66}>too small</Chip>
      <Chip x={1480} y={330} center start={t(2, 'or')} color={GRN} size={66}>just right</Chip>
      <SignOff start={at(scene, 2, 0.96)} text="Happy adding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-odd': Odd,
  'sol1-even': Even,
  'sol1-powers': Powers,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a long bar n, "?" blocks under it ending one unit early, the gap glowing. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One', <span key="u" style={{ color: GRN }}>Short!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 0, top: 150, width: 660, height: 120, boxSizing: 'border-box', borderRadius: 24, border: `8px solid ${MET}`, background: '#eef0f6', color: C.ink, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>n</div>
      {[[0, 290], [298, 190], [496, 90]].map(([x, w], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: 300, width: w, height: 120, boxSizing: 'border-box', borderRadius: 24, border: `8px solid ${BLU}`, background: `${BLU}26`, color: C.ink, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      ))}
      <div style={{ position: 'absolute', left: 594, top: 300, width: 66, height: 120, boxSizing: 'border-box', borderRadius: 20, border: `8px dashed ${GRN}`, background: 'rgba(12,194,129,0.2)', boxShadow: `0 0 36px ${GRN}` }} />
    </div>
  </ThumbFrame>
);

export type { Scene };
