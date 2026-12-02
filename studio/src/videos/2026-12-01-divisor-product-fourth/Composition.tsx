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

export const SLUG = '2026-12-01-divisor-product-fourth';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const FAINT = '#b6bccb';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` of line i (words.json: whisper timestamps snapped to the WAV's pauses). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, fr] of ws) {
    if (t === word) {
      if (seen++ < nth) continue;
      return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.85), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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

/** A group that dims to 40% from `at` (greyed-out card, finished trap card). */
const Dimmer: React.FC<{ at: number; to?: number; children: React.ReactNode }> = ({ at: a, to = 0.4, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - (1 - to) * ease(f, a, 10) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: OK, color: '#fff', borderRadius: 999, padding: '10px 52px', whiteSpace: 'nowrap', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Small round count badge. */
const Dot: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = GRN, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 84, height: 84, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>{children}</div>
  );
};

/** A result number: green chip in a fixed-width slot. */
const Res: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = OK, w = 98, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 64, boxSizing: 'border-box', borderRadius: 999, background: color, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The {mk(m1, 'product of all the positive divisors')} of a number <Tex tex="n" size={sz} /> is {mk(m1, <Tex tex="n^4" size={sz} />)}. How many such numbers <Tex tex="n" size={sz} /> are {mk(m2, 'greater than 1 and less than 100')}?
    </div>
  );
};
const CHOICES = ['5', '6', '10', '11', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const PRODUCT = T`1 \times \cdots \times n = n^4`;

// ---------- divisor row with pairing arcs ----------
const DIVCH = 110, PITCH = 130;
const cxOf = (x0: number, k: number) => x0 + k * PITCH + DIVCH / 2;
const DivRow: React.FC<{ x0: number; y: number; vals: string[]; starts: number[]; colors?: string[]; end?: number }> = ({ x0, y, vals, starts, colors, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {vals.map((v, i) => {
        if (f < starts[i]) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * PITCH, top: y, width: DIVCH, height: DIVCH, borderRadius: '50%', boxSizing: 'border-box', background: colors?.[i] ?? GRN, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
            transform: `scale(${Math.min(1.1, pop(f, starts[i]))})`, opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
            {v}
          </div>
        );
      })}
    </>
  );
};
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; start: number; color: string; label?: string; ls?: number; pulse?: number; end?: number }> = ({ x1, x2, y, h, start, color, label, ls = INF, pulse, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pu = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M ${x1} ${y} A ${(x2 - x1) / 2} ${h} 0 0 1 ${x2} ${y}`} pathLength={1} fill="none" stroke={color} strokeWidth={10 + 8 * pu} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 22)} />
      </svg>
      {label !== undefined && (
        <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 60, top: y - h - 32, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color, background: C.bg, borderRadius: 12, opacity: ease(f, ls, 8), transform: `scale(${1 + 0.15 * pu})` }}>{label}</div>
      )}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (word: string) => wd(scene, 0, word);
  return (
    <>
      <Chip x={960} y={210} center start={w('kiran')} color={VIO} size={64}>Kiran</Chip>
      <EqSplit x={960} y={360} center size={130} parts={[[T`1 \times`, w('every')], [T`\textcolor{#b6bccb}{\cdots}`, w('divisor')], [T`\times n =`, w('number')], [T`n^4`, w('fourth')]]} lastColor={GRN} />
      <Chip x={960} y={620} center soft start={w('multiplies')} color={VIO} size={56}>multiply every divisor</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const pulses = [w(3, 'five'), w(3, 'six'), w(3, 'ten'), w(3, 'eleven'), w(3, 'fifteen')];
  return (
    <>
      <QCard y={170} w={1800} sz={56} m1={w(1, 'product')} m2={w(2, 'greater')} />
      <ChoiceRow x={60} y={560} size={64} pulses={pulses} />
      <Eq x={960} y={730} center start={w(1, 'product')} tex={PRODUCT} size={80} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={335} size={48} />
      <Label x={60} y={425} center={false} size={52} color={GRN} start={w(0, 'divisor')}>divisor: goes into n with no remainder</Label>
      <Chip x={60} y={510} start={w(0, 'six')} color={VIO} size={60}>6</Chip>
      <DivRow x0={260} y={495} vals={['1', '2', '3', '6']} starts={[w(0, 'one'), w(0, 'two'), w(0, 'three'), w(0, 'six', 1)]} />
      <Dot x={830} y={508} start={w(0, 'four')}>4</Dot>
      <Label x={940} y={515} center={false} size={52} color={GRN} start={w(0, 'four')}>divisors</Label>
      <EqSplit x={60} y={645} parts={[[T`1 \times 2 \times 3 \times 6 =`, w(1, 'product')], [T`36`, w(1, 'thirty-six')]]} />
      <EqSplit x={60} y={725} parts={[[T`36 =`, w(1, 'six')], [T`6^2`, w(1, 'squared')]]} />
      <EqSplit x={1020} y={645} parts={[[T`\text{need } n^4`, w(1, 'fourth')]]} lastColor={VIO} />
      <EqSplit x={1020} y={725} parts={[[T`n = 2, \ldots,`, w(1, 'two')], [T`99`, w(1, 'ninety-nine')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={430} size={48} />
    <Eq x={60} y={600} start={0} tex={PRODUCT} size={80} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: pair up the divisors ----------
const Pairs: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const X0 = 140, RYY = 520;
  const vals = ['1', '2', '4', '5', '8', '10', '20', '40'];
  const starts = [w(0, 'one'), w(0, 'two'), w(0, 'four'), w(0, 'five'), w(0, 'eight', 1), w(0, 'ten'), w(0, 'twenty'), w(0, 'forty', 1)];
  const pairs: [number, number, number][] = [[0, 7, 280], [1, 6, 210], [2, 5, 140], [3, 4, 70]];
  const arcStarts = [w(1, 'one'), w(1, 'two'), w(1, 'four'), w(1, 'five')];
  const labStarts = [w(1, 'forty', 1), w(1, 'forty', 2), w(1, 'forty', 2, 4), w(1, 'forty', 2, 8)];
  const pulse = w(2, 'four');
  const colors = [GRN, VIO, AMB, BLU];
  const X5 = 300;
  return (
    <>
      <Win from={0} to={L5}>
        <DivRow x0={X0} y={RYY} vals={vals} starts={starts} end={INF} />
        {pairs.map(([a, b, h], k) => (
          <Arc key={k} x1={cxOf(X0, a)} x2={cxOf(X0, b)} y={RYY} h={h} start={arcStarts[k]} color={colors[k]} label="40" ls={labStarts[k]} pulse={pulse} />
        ))}
        <Win from={0} to={L4}>
          <Eq x={1260} y={460} start={w(0, 'forty')} tex={T`n = 40`} size={72} />
          <Chip x={1260} y={580} start={w(0, 'eight')} color={GRN} size={56}>8 divisors</Chip>
        </Win>
        <EqSplit x={140} y={680} end={L4} parts={[[T`\text{partner} = 40 \div \text{divisor}`, w(2, 'partner')]]} />
        <EqSplit x={140} y={765} end={L4} parts={[[T`40 \times 40 \times 40 \times 40 =`, w(2, 'four')], [T`40^4`, w(2, 'fourth')]]} />
        <Card x={1230} y={160} w={650} h={440} start={L4} color={GRN} />
        <Eq x={1270} y={190} start={w(3, 'each')} tex={T`\text{each pair} \to n`} />
        <Eq x={1270} y={300} start={w(3, 'fourth')} tex={T`n^4`} size={64} />
        <EqSplit x={1270} y={400} parts={[[T`\to 4 \text{ pairs}`, w(3, 'four')]]} />
        <EqSplit x={1270} y={490} parts={[[T`\to 8 \text{ divisors}`, w(3, 'eight')]]} lastColor={GRN} />
      </Win>
      <Win from={L5}>
        <Eq x={1000} y={200} start={w(4, 'forty-nine')} tex={T`n = 49`} size={72} />
        <DivRow x0={X5} y={RYY} vals={['1', '7', '49']} starts={[w(4, 'forty-nine'), w(4, 'seven'), w(4, 'forty-nine', 0, 4)]} colors={[GRN, AMB, GRN]} />
        <Arc x1={cxOf(X5, 0)} x2={cxOf(X5, 2)} y={RYY} h={150} start={w(4, 'forty-nine', 0, 10)} color={GRN} label="49" ls={w(4, 'forty-nine', 0, 30)} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <LoopPath cx={cxOf(X5, 1)} y={RYY} start={w(4, 'with')} />
        </svg>
        <Label x={cxOf(X5, 1)} y={RYY + 135} start={w(4, 'with')} color={RED}>no partner</Label>
        <EqSplit x={1000} y={380} parts={[[W('squares: odd count'), w(4, 'squares')]]} />
        <EqSplit x={1000} y={470} parts={[[W('never'), w(4, 'never')], [T`8`, w(4, 'eight')]]} lastColor={RED} />
      </Win>
    </>
  );
};
const LoopPath: React.FC<{ cx: number; y: number; start: number }> = ({ cx, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <path d={`M ${cx - 26} ${y} C ${cx - 90} ${y - 120}, ${cx + 90} ${y - 120}, ${cx + 26} ${y}`} pathLength={1} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 18)} />;
};

// ---------- solution 1: shapes ----------
const X1 = 690, W1 = 270, X2 = 975, W2 = 400, X3 = 1390, W3 = 490;
const RES_Y = 690;
const resPos = (x: number, k: number) => ({ x: x + (k % 3) * 106, y: RES_Y + Math.floor(k / 3) * 76 });
const HDR = (scene: Scene, x: number, w: number, tex: string, start: number, key: string) => (
  <div key={key}>
    <Card x={x} y={160} w={w} h={92} start={start} color={VIO} />
    <Eq x={x + w / 2} y={170} center start={start + 2} tex={tex} size={60} />
  </div>
);
const Shapes: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const P6 = [w(5, 'three'), w(5, 'five'), w(5, 'seven'), w(5, 'eleven')];
  const R6 = [w(5, 'twenty-four'), w(5, 'forty'), w(5, 'fifty-six'), w(5, 'eighty-eight')];
  const P9 = [w(8, 'five'), w(8, 'seven'), w(8, 'eleven'), w(8, 'thirteen')];
  const R9 = [w(8, 'thirty'), w(8, 'forty-two'), w(8, 'sixty-six'), w(8, 'seventy-eight')];
  const Y0 = 420, PITCH_Y = 74, Y3 = Y0 + 10;
  const p6 = ['3', '5', '7', '11'], r6 = ['24', '40', '56', '88'];
  const p9 = ['5', '7', '11', '13'], r9 = ['30', '42', '66', '78'];
  const L12 = L(11);
  const list2 = [...r6.map((v, k) => [v, L(6) + k * 3] as [string, number]), ['54', w(6, 'fifty-four')] as [string, number]];
  const list3 = [...r9.map((v, k) => [v, L(9) + k * 3] as [string, number]), ['70', w(9, 'seventy')] as [string, number]];
  const gather = ['24', '30', '40', '42', '54', '56', '66', '70', '78', '88'];
  const GX = 400;
  const end12 = lineEnd(scene, 11);
  return (
    <>
      <Win from={0} to={L12}>
        {/* L1: recipe */}
        <Label x={40} y={160} center={false} size={64} color={GRN} start={w(0, 'eight')}>8 divisors</Label>
        <Card x={40} y={250} w={640} h={260} start={w(0, 'recipe')} color={GRN} />
        <EqSplit x={70} y={268} parts={[[W('1.  split n into primes'), w(0, 'split')]]} />
        <EqSplit x={70} y={347} parts={[[W('2.  add 1 to each power'), w(0, 'add')]]} />
        <EqSplit x={70} y={426} parts={[[W('3.  multiply'), w(0, 'multiply')]]} />
        {/* L2: 40 */}
        <EqSplit x={40} y={540} parts={[[T`40 =`, w(1, 'forty')], [T`2^3`, w(1, 'cubed')], [T`\times 5`, w(1, 'five')]]} />
        <EqSplit x={40} y={620} parts={[[T`3 + 1 = 4`, w(1, 'four')]]} />
        <EqSplit x={350} y={620} parts={[[T`1 + 1 = 2`, w(1, 'two', 1)]]} />
        <EqSplit x={40} y={700} parts={[[T`4 \times 2 =`, w(1, 'times', 1)], [T`8`, w(1, 'eight')]]} lastColor={GRN} />
        {/* L3: three shapes */}
        <Dimmer at={w(3, 'too')}>
          {HDR(scene, X1, W1, T`8`, w(2, 'eight', 1), 'h1')}
          <Eq x={X1 + 20} y={265} start={w(3, 'seventh')} tex={T`p^7`} color={VIO} />
        </Dimmer>
        {HDR(scene, X2, W2, T`4 \times 2`, w(2, 'four'), 'h2')}
        {HDR(scene, X3, W3, T`2 \times 2 \times 2`, w(2, 'two', 1), 'h3')}
        {/* L4: 8 alone */}
        <EqSplit x={X1} y={Y0} parts={[[T`2^7 =`, w(3, 'two')], [T`128`, w(3, 'twenty-eight')]]} />
        <Chip x={X1} y={Y0 + 76} soft color={RED} start={w(3, 'too')}>&gt; 99</Chip>
        {/* L5: 4 x 2 */}
        <EqSplit x={X2} y={265} parts={[[T`p^3`, w(4, 'cubed')], [T`\times q`, w(4, 'times', 1)]]} color={VIO} />
        <Eq x={X2} y={335} start={w(4, 'different')} tex={T`q \neq p`} color={C.muted} />
        <EqSplit x={X2} y={Y0} end={L(5)} parts={[[T`2^3 =`, w(4, 'two', 1)], [T`8`, w(4, 'eight')]]} />
        {/* L6: primes for 8 x ? */}
        {p6.map((p, k) => (
          <EqSplit key={k} x={X2} y={Y0 + k * PITCH_Y} end={L(6)} parts={[[T`8 \times ${p} =`, P6[k]], [r6[k], R6[k]]]} lastColor={OK} />
        ))}
        <EqSplit x={X2} y={Y0 + 4 * PITCH_Y} end={L(6)} parts={[[T`8 \times 13`, w(5, 'thirteen')]]} />
        <Chip x={X2 + 250} y={Y0 + 4 * PITCH_Y - 4} soft color={RED} end={L(6)} start={w(5, 'too')}>&gt; 99</Chip>
        {/* L7: 3 cubed, 5 cubed */}
        <EqSplit x={X2} y={Y0} parts={[[T`3^3 =`, w(6, 'three')], [T`27`, w(6, 'twenty-seven')]]} end={L(7)} />
        <EqSplit x={X2} y={Y0 + PITCH_Y} parts={[[T`27 \times 2 =`, w(6, 'times')], [T`54`, w(6, 'fifty-four')]]} end={L(7)} lastColor={OK} />
        <EqSplit x={X2} y={Y0 + 2 * PITCH_Y} parts={[[T`5^3`, w(6, 'five')]]} end={L(7)} />
        <Chip x={X2 + 130} y={Y0 + 2 * PITCH_Y - 4} soft color={RED} end={L(7)} start={w(6, 'too')}>&gt; 99</Chip>
        {list2.map(([v, s], k) => <Res key={v} x={resPos(X2, k).x} y={resPos(X2, k).y} start={s}>{v}</Res>)}
        {/* L8: p q r */}
        <EqSplit x={X3} y={265} parts={[[T`p \times q \times r`, w(7, 'primes')]]} color={VIO} />
        <Label x={X3} y={338} center={false} size={48} color={C.muted} start={w(7, 'different')}>all different</Label>
        <EqSplit x={X3} y={Y3} end={L(8)} parts={[[T`2 \times 3 =`, w(7, 'two', 3)], [T`6`, w(7, 'six')]]} />
        {/* L9 */}
        {p9.map((p, k) => (
          <EqSplit key={k} x={X3} y={Y3 + k * PITCH_Y} end={L(9)} parts={[[T`6 \times ${p} =`, P9[k]], [r9[k], R9[k]]]} lastColor={OK} />
        ))}
        <EqSplit x={X3} y={Y3 + 4 * PITCH_Y} end={L(9)} parts={[[T`6 \times 17`, w(8, 'seventeen')]]} />
        <Chip x={X3 + 260} y={Y3 + 4 * PITCH_Y - 4} soft color={RED} end={L(9)} start={w(8, 'too')}>&gt; 99</Chip>
        {/* L10 */}
        <EqSplit x={X3} y={Y3} parts={[[T`2 \times 5 \times 7 =`, w(9, 'two')], [T`70`, w(9, 'seventy')]]} lastColor={OK} />
        <Label x={X3} y={Y0 + 110} center={false} size={48} color={RED} start={w(9, 'every')}>every other trio</Label>
        <Eq x={X3} y={Y0 + 170} start={w(9, 'one')} tex={T`> 100`} color={RED} />
        {list3.map(([v, s], k) => <Res key={v} x={resPos(X3, k).x} y={resPos(X3, k).y} start={s}>{v}</Res>)}
        {/* L11 */}
        <Dot x={X2 + 325} y={RES_Y + 20} start={w(10, 'five')}>5</Dot>
        <Dot x={X3 + 335} y={RES_Y + 20} start={w(10, 'five', 0, 6)}>5</Dot>
      </Win>
      {/* L12: ten numbers */}
      <Win from={L12}>
        {gather.map((v, k) => <Res key={v} x={GX + k * 128} y={300} w={116} start={L12 + 2 + k * 2}>{v}</Res>)}
        <Badge x={960} y={510} value="10 numbers" start={w(11, 'numbers')} />
        <ChoiceRow x={470} y={680} size={64} greenAt={w(11, 'c')} />
        <Confetti x={960} y={510} start={end12} seed={4} />
      </Win>
      <Chime start={end12} />
    </>
  );
};

// ---------- solution 2: sort by the twos ----------
type Rng = [number, number][];
const TRow: React.FC<{ y: number; tex: string; on: number; lit: Rng; grey?: number }> = ({ y, tex, on, lit, grey = INF }) => {
  const f = useCurrentFrame();
  if (f < on) return null;
  const hot = lit.some(([a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 440, height: 84, boxSizing: 'border-box', borderRadius: 20, background: hot ? 'rgba(245,159,10,0.14)' : '#fff', border: `5px solid ${hot ? AMB : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, on, 8) * (1 - 0.6 * ease(f, grey, 10)) }}>
      <Tex tex={tex} size={56} color={C.ink} />
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = (i: number) => at(scene, i);
  const ROW = [250, 350, 450, 550, 650];
  const cells = [15, 21, 27, 33, 35, 39];
  const dbl = [30, 42, 54, 66, 70, 78];
  const cw = [w(3, 'fifteen'), w(3, 'twenty-one'), w(3, 'twenty-seven'), w(3, 'thirty-three'), w(3, 'thirty-five'), w(3, 'thirty-nine')];
  const dw = [w(4, 'thirty'), w(4, 'forty-two'), w(4, 'fifty-four'), w(4, 'sixty-six'), w(4, 'seventy'), w(4, 'seventy-eight')];
  const ch = [w(6, 'three'), w(6, 'five'), w(6, 'seven'), w(6, 'eleven')];
  const eights = ['3', '5', '7', '11'];
  const XD = 540;
  return (
    <>
      <Eq x={60} y={160} start={w(0, 'sort')} tex={T`n = (\text{power of } 2) \times \text{odd}`} size={56} />
      <TRow y={ROW[0]} tex={T`\text{odd}`} on={w(0, 'odd')} lit={[[w(0, 'odd'), L(1)]]} grey={w(1, 'too')} />
      <TRow y={ROW[1]} tex={T`2 \times \text{odd}`} on={w(2, 'two')} lit={[[w(2, 'two'), L(5)]]} />
      <TRow y={ROW[2]} tex={T`4 \times \text{odd}`} on={w(5, 'four')} lit={[[w(5, 'four'), w(5, 'eight', 1)]]} />
      <TRow y={ROW[3]} tex={T`8 \times \text{odd}`} on={w(5, 'eight', 1)} lit={[[w(5, 'eight', 1), L(7)]]} />
      <TRow y={ROW[4]} tex={T`16 \text{ and up}`} on={w(6, 'sixteen')} lit={[[w(6, 'sixteen'), L(7)]]} />
      {/* L1 */}
      <Win from={0} to={L(1)}>
        <EqSplit x={XD} y={ROW[0] + 14} parts={[[W("n can't be odd"), w(0, 'odd')]]} color={RED} />
      </Win>
      {/* L2 */}
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={XD} y={ROW[0] + 12} parts={[[T`3 \times 5 \times 7 =`, w(1, 'three')], [T`105`, w(1, 'one')]]} />
        <Chip x={XD + 560} y={ROW[0] + 6} soft color={RED} start={w(1, 'too')}>&gt; 99</Chip>
        <EqSplit x={XD} y={ROW[1] + 12} parts={[[W('smallest odd n with'), w(1, 'smallest')], [T`8`, w(1, 'eight')], [W('divisors'), w(1, 'divisors')]]} />
      </Win>
      {/* L3 */}
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={XD} y={ROW[1] + 12} parts={[[W('each odd divisor d'), w(2, 'each')]]} />
        <EqSplit x={XD} y={ROW[1] + 92} parts={[[W('shows up twice:'), w(2, 'shows')], [T`d`, w(2, 'alone')], [W('and'), w(2, 'doubled', 0, -4)], [T`2d`, w(2, 'doubled')]]} />
        <EqSplit x={XD} y={ROW[1] + 172} parts={[[W('count'), w(2, 'doubled', 0, 14)], [T`\times 2`, w(2, 'doubled', 0, 14)]]} lastColor={GRN} />
      </Win>
      {/* L4-L5 */}
      <Win from={L(3)} to={L(5)}>
        <EqSplit x={XD} y={ROW[1] + 12} parts={[[W('odd part:'), w(3, 'odd')], [T`4`, w(3, 'four')], [W('divisors, below'), w(3, 'divisors')], [T`50`, w(3, 'fifty')]]} />
        {cells.map((v, k) => <Res key={v} x={XD + k * 128} y={ROW[1] + 100} w={116} color={VIO} start={cw[k]}>{v}</Res>)}
        <Label x={XD} y={ROW[1] + 185} center={false} size={48} color={GRN} start={w(4, 'doubled')}>doubled</Label>
        {dbl.map((v, k) => <Res key={v} x={XD + k * 128} y={ROW[1] + 255} w={116} start={dw[k]}>{v}</Res>)}
        <Dot x={XD + 790} y={ROW[1] + 245} start={w(4, 'six')}>6</Dot>
      </Win>
      {/* L6 */}
      <Win from={L(5)} to={L(7)}>
        <EqSplit x={XD} y={ROW[2] + 14} parts={[[W('count'), w(5, 'triples')], [T`\times 3`, w(5, 'triples')], [W('never'), w(5, 'never')], [T`8`, w(5, 'never', 0, 4)]]} lastColor={RED} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <EqSplit x={XD} y={ROW[3] + 14} parts={[[W('count'), w(5, 'quadruples')], [T`\times 4`, w(5, 'quadruples')], [W('odd part: 2 divisors'), w(5, 'odd', 2)], [W('prime'), w(5, 'prime')]]} lastColor={GRN} />
      </Win>
      {/* L7 */}
      <Win from={L(6)} to={L(7)}>
        {eights.map((v, k) => <Chip key={v} x={XD + k * 235} y={ROW[3] + 8} start={ch[k]} color={OK} size={50}><Tex tex={T`8 \times ${v}`} size={50} color="#fff" /></Chip>)}
        <Dot x={XD + 1000} y={ROW[3]} start={w(6, 'four')}>4</Dot>
        <EqSplit x={XD} y={ROW[4] + 14} parts={[[T`\times 5,`, w(6, 'five', 1)], [T`\times 6,`, w(6, 'six')], [T`\times 7`, w(6, 'seven', 1)], [W('never'), w(6, 'never')], [T`8`, w(6, 'never', 0, 4)]]} lastColor={RED} />
      </Win>
      {/* L8 */}
      <Win from={L(7)}>
        <EqSplit x={1200} y={290} center size={110} parts={[[T`6 +`, w(7, 'six')], [T`4 =`, w(7, 'four')], [T`10`, w(7, 'ten')]]} lastColor={OK} />
        <Chip x={560} y={500} soft color={VIO} start={w(7, 'pick')} size={52}>every n that works is even: sort by the twos</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TX1 = 50, TX2 = 970, TW = 900, TH = 310, TY1 = 160, TY2 = 510;
const Head: React.FC<{ x: number; y: number; letter: string; val: string; ls: number; vs: number }> = ({ x, y, letter, val, ls, vs }) => (
  <EqSplit x={x} y={y} size={60} parts={[[W(letter), ls], [W('·'), ls], [W(val), vs]]} color={RED} />
);
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = (i: number) => at(scene, i);
  const L5 = L(4);
  const l1 = ['24', '40', '56', '88', '54'];
  const l2 = ['30', '42', '66', '78', '70'];
  return (
    <>
      <Win from={0} to={L5}>
        <Dimmer at={L(1)}>
          <Card x={TX1} y={TY1} w={TW} h={TH} start={0} />
          <Head x={TX1 + 36} y={TY1 + 18} letter="A" val="5" ls={w(0, 'a')} vs={w(0, 'five')} />
          {l1.map((v, k) => <Res key={v} x={TX1 + 40 + k * 112} y={TY1 + 120} color={FAINT} start={w(0, 'only')}>{v}</Res>)}
          {l2.map((v, k) => <Res key={v} x={TX1 + 40 + k * 112} y={TY1 + 200} color={RED} start={w(0, 'three-prime')}>{v}</Res>)}
          <Label x={TX1 + 615} y={TY1 + 210} center={false} size={48} color={RED} start={w(0, 'three-prime')}>5 numbers</Label>
        </Dimmer>
        <Dimmer at={L(2)}>
          <Card x={TX2} y={TY1} w={TW} h={TH} start={L(1)} />
          <Head x={TX2 + 36} y={TY1 + 18} letter="D" val="11" ls={w(1, 'd')} vs={w(1, 'eleven')} />
          <Chip x={TX2 + 40} y={TY1 + 130} start={w(1, 'counted')} color={RED} size={56}>1</Chip>
          <EqSplit x={TX2 + 200} y={TY1 + 130} parts={[[T`1 =`, w(1, 'one', 1)], [T`1^4`, w(1, 'fourth')]]} />
          <Eq x={TX2 + 40} y={TY1 + 215} start={w(1, 'n')} tex={rc(T`n > 1`)} />
        </Dimmer>
        <Dimmer at={L(3)}>
          <Card x={TX1} y={TY2} w={TW} h={TH} start={L(2)} />
          <Head x={TX1 + 36} y={TY2 + 18} letter="B" val="6" ls={w(2, 'b')} vs={w(2, 'six')} />
          <EqSplit x={TX1 + 40} y={TY2 + 120} parts={[[T`2 \times \text{odd}`, w(2, 'two')], [T`\to 6`, w(2, 'numbers')]]} lastColor={RED} />
          <div style={{ position: 'absolute', inset: 0, opacity: 0.4 }}>
            <Eq x={TX1 + 40} y={TY2 + 205} start={w(2, 'after')} tex={T`8 \times \text{odd}`} />
          </div>
          <Label x={TX1 + 400} y={TY2 + 215} center={false} size={48} color={RED} start={w(2, 'after', 0, 6)}>not counted</Label>
        </Dimmer>
        <Dimmer at={L(4)}>
          <Card x={TX2} y={TY2} w={TW} h={TH} start={L(3)} />
          <Head x={TX2 + 36} y={TY2 + 18} letter="E" val="15" ls={w(3, 'e')} vs={w(3, 'fifteen')} />
          <EqSplit x={TX2 + 40} y={TY2 + 100} parts={[[T`\times 2 \text{ each}`, w(3, 'doubled')]]} />
          <EqSplit x={TX2 + 40} y={TY2 + 190} parts={[[W('below'), w(3, 'below')], [T`50,`, w(3, 'fifty')], [T`4`, w(3, 'four')], [W('divisors'), w(3, 'divisors')]]} />
        </Dimmer>
      </Win>
      <Win from={L5}>
        <Label x={960} y={190} size={56} color={RED} start={w(4, 'doubling')}>doubling an even number breaks the rule</Label>
        <Chip x={960} y={320} center soft color={VIO} size={56} start={w(4, 'four')}>6: 4 divisors</Chip>
        <EqSplit x={960} y={440} center parts={[[T`6 \times 2 =`, w(4, 'twelve')], [T`12`, w(4, 'twelve', 0, 4)]]} />
        <Chip x={960} y={560} center soft color={RED} size={56} start={w(4, 'six', 1)}>12: 6 divisors</Chip>
        <Chip x={960} y={680} center color={RED} size={56} start={w(4, 'six', 1, 12)}>not 8</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <EqSplit x={960} y={330} center size={130} parts={[[T`1 \times \cdots \times n =`, w(0, 'multiply')], [T`n^5`, w(0, 'fifth')]]} lastColor={GRN} />
      <EqSplit x={960} y={560} center size={96} parts={[[T`1 < n`, w(1, 'greater')], [T`< 170`, w(1, 'seventy')]]} />
      <Chip x={960} y={730} center soft color={VIO} size={56} start={w(1, 'how')}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Eq x={60} y={330} start={0} tex={T`1 \times \cdots \times n = n^5`} size={100} />
    <Eq x={60} y={520} start={0} tex={T`1 < n < 170`} size={90} />
    <Chip x={60} y={680} soft color={VIO} size={56} start={0}>How many?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const V1 = 60, V1W = 330, V2 = 430, V2W = 520, RB = 480, PY = 70;
  const p3 = ['3', '5', '7'], r3 = ['48', '80', '112'];
  const P = [w(2, 'three'), w(2, 'five'), w(2, 'seven')];
  const R = [w(2, 'forty-eight'), w(2, 'eighty'), w(2, 'twelve')];
  const RX = 1000;
  return (
    <>
      <EqSplit x={60} y={175} size={64} parts={[[T`5 \text{ pairs}`, w(0, 'five')], [T`\to 10 \text{ divisors}`, w(0, 'ten')]]} />
      <Card x={V1} y={290} w={V1W} h={92} start={w(0, 'ten', 1)} color={VIO} />
      <Eq x={V1 + V1W / 2} y={300} center start={w(0, 'ten', 1, 2)} tex={T`10`} size={60} />
      <Card x={V2} y={290} w={V2W} h={92} start={w(0, 'five', 1)} color={VIO} />
      <Eq x={V2 + V2W / 2} y={300} center start={w(0, 'five', 1, 2)} tex={T`5 \times 2`} size={60} />
      <EqSplit x={V1} y={400} parts={[[T`2^9`, w(0, 'ninth')]]} color={RED} />
      <Chip x={V1} y={490} soft color={RED} start={w(0, 'too')}>too big</Chip>
      <EqSplit x={V2} y={400} parts={[[T`p^4`, w(1, 'fourth')], [T`\times q`, w(1, 'times', 1)]]} color={VIO} />
      <Eq x={V2 + 300} y={400} start={w(1, 'different')} tex={T`q \neq p`} color={C.muted} />
      <EqSplit x={V2} y={RB} end={L(2)} parts={[[T`2^4 =`, w(1, 'two', 1)], [T`16`, w(1, 'sixteen')]]} />
      {p3.map((p, k) => (
        <EqSplit key={k} x={V2} y={RB + k * PY} end={L(3)} parts={[[T`16 \times ${p} =`, P[k]], [r3[k], R[k]]]} lastColor={OK} />
      ))}
      <EqSplit x={V2} y={RB + 3 * PY} end={L(3)} parts={[[T`16 \times 11`, w(2, 'eleven')]]} />
      <Chip x={V2 + 300} y={RB + 3 * PY - 4} soft color={RED} end={L(3)} start={w(2, 'too')}>&gt; 169</Chip>
      <EqSplit x={V2} y={RB} parts={[[T`3^4 =`, w(3, 'three')], [T`81`, w(3, 'eighty-one')]]} />
      <EqSplit x={V2} y={RB + PY} parts={[[T`81 \times 2 =`, w(3, 'times')], [T`162`, w(3, 'sixty-two')]]} lastColor={OK} />
      <Chip x={V2} y={RB + 2 * PY} soft color={GRN} start={w(3, 'just')}>just under 170</Chip>
      {['48', '80', '112'].map((v, k) => <Res key={v} x={RX + k * 150} y={460} w={134} start={R[k]}>{v}</Res>)}
      <Res x={RX + 450} y={460} w={134} start={w(3, 'sixty-two')}>162</Res>
      <Badge x={RX + 300} y={320} value="4 numbers" start={end} />
      <Confetti x={RX + 300} y={320} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={190} start={w(0, 'divisors')} end={L2} size={74} weight={900}>Divisors pair up</Label>
      <Chip x={960} y={330} center start={w(0, 'make')} end={L2} color={GRN} size={62}>each pair makes n</Chip>
      <EqSplit x={960} y={500} center size={84} end={L2} parts={[[T`n^4`, w(0, 'fourth')], [T`\to 4 \text{ pairs}`, w(0, 'four')], [T`\to 8 \text{ divisors}`, w(0, 'eight')]]} lastColor={GRN} />
      <Label x={960} y={260} start={w(1, 'pair')} size={74} weight={900} color={GRN}>Pair up the divisors</Label>
      <Chip x={960} y={420} center start={w(1, 'see')} color={VIO} soft size={62}>see what you get</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Happy pairing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': Pairs,
  'sol1-shapes': Shapes,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a generic divisor row with nested pairing arcs and "= n⁴". No answer, no choices.
export const Thumb: React.FC = () => {
  const vals = ['1', 'd', '…', 'n/d', 'n'];
  const S = 104, G = 14;
  const cx = (k: number) => 30 + k * (S + G) + S / 2;
  const Y = 300;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Below 100:', <span key="u" style={{ color: RED }}>Who Fits?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${cx(0)} ${Y} A ${(cx(4) - cx(0)) / 2} 190 0 0 1 ${cx(4)} ${Y}`} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
          <path d={`M ${cx(1)} ${Y} A ${(cx(3) - cx(1)) / 2} 110 0 0 1 ${cx(3)} ${Y}`} fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: cx(2) - 36, top: Y - 190 - 30, width: 72, textAlign: 'center', fontSize: 56, fontWeight: 900, color: GRN, background: C.bg, fontStyle: 'italic' }}>n</div>
        <div style={{ position: 'absolute', left: cx(2) - 36, top: Y - 110 - 30, width: 72, textAlign: 'center', fontSize: 56, fontWeight: 900, color: VIO, background: C.bg, fontStyle: 'italic' }}>n</div>
        {vals.map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: cx(i) - S / 2, top: Y, width: S, height: S, borderRadius: '50%', background: i === 2 ? 'transparent' : [GRN, VIO, 'x', VIO, GRN][i], color: i === 2 ? C.muted : '#fff', fontSize: v.length > 2 ? 40 : 56, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
        ))}
        <div style={{ position: 'absolute', left: 330, top: 440, transform: 'translateX(-50%) rotate(-3deg)', background: AMB, color: '#fff', borderRadius: 999, padding: '4px 48px', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>= n⁴</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void gc;
