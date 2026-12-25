import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-2a3b-by-33';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

/** Frame near the end of line i (answer chimes go here, after the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');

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
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;
// ---------- the digit strip ----------
const TILE_W = 140, TILE_H = 170, GAP = 10;
const isLetter = (t: string) => /^[A-Z?]$/.test(t);
const Strip: React.FC<{ tiles?: string[]; cx: number; y: number; scale?: number; start?: number; end?: number; over?: Record<number, [string, number, number]>; hot?: [number, number][]; shimmer?: boolean }> = ({
  tiles = ['2', 'A', '3', 'B'], cx, y, scale = 1, start = 0, end = INF, over = {}, hot = [], shimmer = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const W = tiles.length * TILE_W + (tiles.length - 1) * GAP;
  return (
    <div style={{ position: 'absolute', left: cx - (W * scale) / 2, top: y, width: W, height: TILE_H, display: 'flex', gap: GAP, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {tiles.map((t, i) => {
        const o = over[i];
        const shown = o && f >= o[1] && f < o[2] ? o[0] : t;
        const letter = isLetter(t);
        const h = hot.find(([k, s]) => k === i && f >= s);
        const glow = shimmer && letter ? 8 + 10 * Math.sin(f / 6 + i) : 0;
        return (
          <div key={i} style={{ width: TILE_W, height: TILE_H, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900,
            background: letter ? VT : NEU, color: letter ? VIO : C.ink, fontStyle: letter && shown === t ? 'italic' : 'normal',
            border: `6px solid ${h ? AMB : letter ? VIO : '#cfd4e2'}`, boxShadow: letter ? `0 0 ${glow}px ${VIO}` : 'none' }}>
            {shown}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five value chips (no letters: A and B are the hidden digits) ----------
const NUM = T`2\,${A_}\,3\,${B_}`;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      The four-digit number <Tex tex={NUM} size={sz} /> is {mk(m1, 'divisible by 33')}. {mk(m2, 'How many such numbers are there?')}
    </div>
  );
};
const CHOICES = ['1', '2', '3', '4', '6'];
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
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 36px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- digit chips ----------
const DR = 32;
const DChip: React.FC<{ x: number; y: number; d: number | string; start: number; color: string; end?: number; grey?: number; red?: boolean }> = ({ x, y, d, start, color, end = INF, grey = INF, red = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = f >= grey;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 2 * DR, height: 2 * DR, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: red ? '#fff' : g ? '#d5d9e4' : color, border: red ? `5px solid ${RED}` : 'none', color: red ? RED : g ? '#8a92a6' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
      {d}
    </div>
  );
};
/** A row of 0-9 digit chips; `greyBelow` greys the ones under it from `greyAt`. */
const DigitStrip: React.FC<{ x: number; y: number; start: number; color: string; end?: number; greyBelow?: number; greyAt?: number; lit?: number[]; litAt?: number }> = ({ x, y, start, color, end = INF, greyBelow = 0, greyAt = INF, lit, litAt = INF }) => (
  <>
    {Array.from({ length: 10 }, (_, d) => {
      const out = lit && d > 6 && litAt < INF;
      return <DChip key={d} x={x + d * 76} y={y} d={d} start={start + d} color={color} end={end} grey={d < greyBelow ? greyAt : out ? litAt : INF} />;
    })}
  </>
);
const Row: React.FC<{ x: number; y: number; digits: (number | string)[]; start: number; color: string; end?: number; step?: number }> = ({ x, y, digits, start, color, end = INF, step = 5 }) => (
  <>
    {digits.map((d, i) => <DChip key={i} x={x + i * 76} y={y} d={d} start={start + i * step} color={color} end={end} />)}
  </>
);

const NumLine: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; start: number; marks?: [number, number][]; end?: number }> = ({ x0, x1, y, lo, hi, start, marks = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(lo + k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {[lo, hi].map((v) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, start + 14, 8) }}>{v}</div>
      ))}
      {marks.map(([v, s]) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: px(v) - 17, top: y - 17, width: 34, height: 34, borderRadius: '50%', background: OK, transform: `scale(${pop(f, s)})`, boxShadow: '0 4px 12px rgba(33,196,93,0.4)' }} />
          <div style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, color: OK, opacity: ease(f, s, 8) }}>{v}</div>
        </div>
      ))}
    </div>
  );
};

/** Two blocks of tiles (2A and 3B) with an animated gap; mini = small tiles on one line. */
const Blocks: React.FC<{ cx: number; y: number; start: number; splitAt: number; scale?: number; end?: number; plus?: boolean }> = ({ cx, y, start, splitAt, scale = 1, end = INF, plus = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gap = 10 + (plus ? 150 : 70) * ease(f, splitAt, 18);
  const tiles = [['2', 'A'], ['3', 'B']];
  const w = 4 * TILE_W + 2 * GAP + gap;
  return (
    <div style={{ position: 'absolute', left: cx - (w * scale) / 2, top: y, display: 'flex', gap: 0, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {tiles.map((blk, bi) => (
        <div key={bi} style={{ display: 'flex', gap: GAP, marginLeft: bi ? gap : 0, position: 'relative' }}>
          {blk.map((t, i) => {
            const letter = isLetter(t);
            return (
              <div key={i} style={{ width: TILE_W, height: TILE_H, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900, background: letter ? VT : NEU, color: letter ? VIO : C.ink, fontStyle: letter ? 'italic' : 'normal', border: `6px solid ${letter ? VIO : '#cfd4e2'}` }}>{t}</div>
            );
          })}
          {plus && bi === 0 && <div style={{ position: 'absolute', left: 2 * TILE_W + GAP + gap / 2 - 30, top: 20, fontSize: 100, fontWeight: 900, color: C.muted, opacity: ease(f, splitAt + 10, 8) }}>+</div>}
        </div>
      ))}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; size?: number; start: number; children: React.ReactNode }> = ({ x, y, size = 100, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10), transform: `scale(${0.9 + 0.1 * ease(f, start, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>{children}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Strip tiles={['2', '?', '3', '?']} cx={960} y={300} shimmer />
    <Chip x={960} y={580} center start={at(scene, 0, 0.55)} color={VIO} size={56}>2 digits hiding</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, at(scene, 1, 0.1), 26);
  const flip = at(scene, 1, 0.55);
  const pulses = [0.1, 0.3, 0.5, 0.7, 0.95].map((t) => at(scene, 3, t));
  return (
    <>
      <Strip tiles={['2', '?', '3', '?']} cx={960 + 560 * k} y={320 - 190 * k} scale={1 - 0.45 * k} over={{ 1: ['A', flip, INF], 3: ['B', flip + 8, INF] }} />
      <QCard y={300} w={1800} sz={50} start={at(scene, 1, 0.1)} m1={at(scene, 2, 0.35)} m2={at(scene, 2, 0.6)} />
      <ChoiceRow x={120} y={640} size={60} start={at(scene, 1, 0.3)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = at(scene, 0, 0.2), s1 = at(scene, 1, 0.1);
  const bar = ease(f, s1, 30);
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <Label x={100} y={400} center={false} size={48} color={VIO} start={s0}>A is a digit</Label>
      <DigitStrip x={470} y={392} start={s0} color={VIO} />
      <Label x={100} y={500} center={false} size={48} color={VIO} start={s0 + 24}>B is a digit</Label>
      <DigitStrip x={470} y={492} start={s0 + 24} color={VIO} />
      <Chip x={1290} y={440} start={at(scene, 0, 0.75)} color={VIO} soft size={46}>same is allowed</Chip>
      {f >= s1 && (
        <div style={{ position: 'absolute', left: 100, top: 660, width: 1100 * bar, height: 90, borderRadius: 18, overflow: 'hidden', display: 'flex', border: `5px solid ${GRN}`, opacity: ease(f, s1, 8) }}>
          {[0, 1, 2, 3, 4].map((k) => (
            <div key={k} style={{ flex: '0 0 20%', height: '100%', background: k % 2 ? 'rgba(12,194,129,0.28)' : 'rgba(12,194,129,0.14)', borderRight: k < 4 ? `4px solid ${GRN}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: GRN }}>33</div>
          ))}
        </div>
      )}
      <Label x={1260} y={672} center={false} size={44} color={C.muted} start={at(scene, 1, 0.6)}>nothing left over</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={170} />
    <ChoiceRow x={60} y={510} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the test for eleven ----------
const TX = [735, 885, 1035, 1185]; // tile centres of a 4-tile Strip at cx 960
const Eleven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const arc = (a: number, b: number, y: number, up: boolean, start: number, color: string) => {
    const p = ease(f, start, 18);
    const d = up ? `M ${a} ${y} C ${a} ${y - 90}, ${b} ${y - 90}, ${b} ${y}` : `M ${a} ${y} C ${a} ${y + 90}, ${b} ${y + 90}, ${b} ${y}`;
    return <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
  };
  return (
    <>
      <Win from={0} to={L(1)}>
        <Eq x={960} y={180} center start={L(0, 0.35)} tex={T`33 = 3 \times 11`} size={84} />
        <Card x={260} y={360} w={640} h={200} start={L(0, 0.6)} color={VIO} />
        <Label x={580} y={420} size={60} weight={900} color={VIO} start={L(0, 0.62)}>test for 3</Label>
        <Card x={1020} y={360} w={640} h={200} start={L(0, 0.8)} color={GRN} />
        <Label x={1340} y={420} size={60} weight={900} color={GRN} start={L(0, 0.82)}>test for 11</Label>
      </Win>
      <Strip cx={960} y={380} start={L(1)} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f >= L(1, 0.35) && arc(TX[0], TX[2], 372, true, L(1, 0.35), AMB)}
        {f >= L(1, 0.65) && arc(TX[1], TX[3], 558, false, L(1, 0.65), GRN)}
      </svg>
      <Label x={960} y={130} size={52} weight={900} color={C.muted} start={L(2, 0.25)} end={L(3)}>the two sums differ by 0, 11, 22, …</Label>
      <Eq x={960} y={205} center start={L(3, 0.2)} tex={T`2 + 3 = 5`} size={64} color={AMB} />
      <Eq x={960} y={632} center start={L(3, 0.65)} tex={T`${A_} + ${B_}`} size={64} color={GRN} />
      <Label x={100} y={742} center={false} size={50} start={L(4, 0.05)}>A + B can be</Label>
      <Chip x={620} y={730} start={L(4, 0.3)} color={GRN} soft size={56}>5</Chip>
      <Chip x={820} y={730} start={L(4, 0.55)} color={GRN} size={56}>16</Chip>
      <Chip x={1040} y={730} start={L(4, 0.8)} color={GRN} soft size={56}>27</Chip>
      <Eq x={1300} y={600} start={L(5, 0.12)} tex={T`5 - 11 < 0`} size={56} color={RED} />
      <Eq x={1300} y={716} start={L(5, 0.55)} tex={T`9 + 9 = 18`} size={56} />
      <Strike x={1025} y={778} w={160} start={L(5, 0.85)} />
    </>
  );
};

// ---------- solution 1: the test for three ----------
const Three: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={960} y={170} center start={L(0, 0.55)} tex={T`2 + ${A_} + 3 + ${B_}`} size={76} />
      <Label x={560} y={330} size={50} color={C.muted} start={L(1, 0.05)}>A + B = 5</Label>
      <Chip x={560} y={420} center start={L(1, 0.05)} color={GRN} soft size={56} end={INF}>5</Chip>
      <Eq x={560} y={520} center start={L(1, 0.55)} tex={T`5 + 5 = 10`} size={60} />
      <Chip x={560} y={650} center start={L(1, 0.8)} color={RED} soft size={50}>✗ not a multiple of 3</Chip>
      <Label x={1340} y={330} size={50} color={C.muted} start={L(2, 0.05)}>A + B = 16</Label>
      <Chip x={1340} y={420} center start={L(2, 0.05)} color={GRN} size={56}>16</Chip>
      <Eq x={1340} y={520} center start={L(2, 0.35)} tex={T`5 + 16 = 21 = 3 \times 7`} size={56} />
      <Chip x={1340} y={650} center start={L(2, 0.85)} color={OK} size={64}>✓ passes</Chip>
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 2);
  const f = useCurrentFrame();
  const pairs: [number, number][] = [[7, 9], [8, 8], [9, 7]];
  const nums = [['7', '9'], ['8', '8'], ['9', '7']];
  return (
    <>
      <Eq x={960} y={150} center start={0} tex={T`${A_} + ${B_} = 16`} size={76} />
      <Label x={380} y={282} size={48} color={VIO} start={L(0, 0.35)}>A</Label>
      <DigitStrip x={470} y={270} start={L(0, 0.3)} color={VIO} greyBelow={7} greyAt={L(0, 0.75)} />
      <Win from={L(1)} to={L(3)}>
        {pairs.map((p, k) => (
          <div key={k}>
            <Row x={620} y={380 + k * 90} digits={[p[0], p[1]]} start={L(1, 0.15 + k * 0.3)} color={VIO} step={0} />
            <Label x={780} y={392 + k * 90} center={false} size={48} color={C.muted} start={L(1, 0.15 + k * 0.3)}>A = {p[0]}, B = {p[1]}</Label>
          </div>
        ))}
      </Win>
      <Win from={L(3)} to={INF}>
        {nums.map((n, k) => (
          <Eq key={k} x={760} y={350 + k * 110} center start={L(3, 0.35 + k * 0.2)} tex={T`2\,${vc(n[0])}\,3\,${vc(n[1])}`} size={92} />
        ))}
      </Win>
      <ChoiceRow x={190} y={720} size={60} start={L(2)} greenAt={end} />
      {f >= L(2) && <Confetti x={1560} y={460} start={end} seed={5} />}
      <Badge x={1560} y={460} value="3" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={L(1)}>
        <Eq x={960} y={230} center start={L(0, 0.15)} tex={T`100 = 99 + 1`} size={84} />
        <Eq x={960} y={400} center start={L(0, 0.55)} tex={T`99 = 3 \times 33`} size={84} />
      </Win>
      <Blocks cx={960} y={300} start={L(1)} splitAt={L(1, 0.5)} end={L(3)} />
      <Eq x={960} y={150} center start={L(1)} end={L(3)} tex={T`100 = 99 + \textcolor{#f59f0a}{1}`} size={60} />
      <Label x={1430} y={160} size={48} weight={900} color={AMB} start={L(1, 0.4)} end={L(2)}>1 left over</Label>
      <Label x={960} y={500} size={56} weight={900} color={C.muted} start={L(1, 0.7)} end={L(2)}>two blocks</Label>
      <Label x={775} y={485} size={48} weight={900} color={VIO} start={L(2, 0.05)} end={L(3)}>2A hundreds leave 2A</Label>
      {f >= L(2) && f < L(3) && <Blocks cx={960} y={600} start={L(2, 0.65)} splitAt={L(2, 0.7)} scale={0.6} plus end={L(3)} />}
      <Chip x={960} y={470} center start={L(3, 0.75)} end={L(4)} color={VIO} soft size={50}>must be a multiple of 33</Chip>
      <Eq x={960} y={320} center start={L(3, 0.1)} end={L(4)} tex={T`20 + ${A_} + 30 + ${B_} = 50 + ${A_} + ${B_}`} size={66} />
      <Win from={L(4)} to={L(5)}>
        <Eq x={960} y={200} center start={L(4)} tex={T`50 + ${A_} + ${B_}`} size={70} />
        <NumLine x0={300} x1={1620} y={460} lo={50} hi={68} start={L(4, 0.2)} marks={[[66, L(4, 0.75)]]} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Eq x={960} y={250} center start={L(5, 0.1)} tex={T`50 + ${A_} + ${B_} = 66`} size={76} />
        <Eq x={960} y={420} center start={L(5, 0.3)} tex={T`${A_} + ${B_} = 16`} size={84} color={GRN} />
      </Win>
      <Win from={L(6)} to={INF}>
        <Label x={960} y={220} size={60} weight={900} start={L(6, 0.15)}>Pick this one when you divide by</Label>
        <Chip x={560} y={400} center start={L(6, 0.6)} color={VIO} size={80}>11</Chip>
        <Chip x={960} y={400} center start={L(6, 0.73)} color={VIO} size={80}>33</Chip>
        <Chip x={1360} y={400} center start={L(6, 0.86)} color={VIO} size={80}>99</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const pairs = ['05', '14', '23', '32', '41', '50'];
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('6', L(0, 0.1), L(2))}
      {hdr('2', L(2, 0.05), L(3))}
      {hdr('1', L(3, 0.05), L(4))}
      {hdr('4', L(4, 0.05), INF)}
      {/* 6 */}
      <Eq x={150} y={330} start={L(0, 0.6)} end={L(2)} tex={T`${A_} + ${B_} = 5`} size={72} />
      {pairs.map((p, i) => (
        <Chip key={p} x={150 + i * 180} y={470} start={L(1, 0.05 + i * 0.07)} end={L(2)} color={VIO} soft size={50}>{p}</Chip>
      ))}
      <Chip x={150} y={600} start={L(1, 0.65)} end={L(2)} color={OK} soft size={50}>11: pass</Chip>
      <Chip x={640} y={600} start={L(1, 0.8)} end={L(2)} color={RED} soft size={50}>3: fail</Chip>
      {/* 2 */}
      <Row x={170} y={330} digits={[7, 9]} start={L(2, 0.15)} end={L(3)} color={VIO} step={6} />
      <Row x={170} y={430} digits={[9, 7]} start={L(2, 0.25)} end={L(3)} color={VIO} step={6} />
      <Label x={360} y={382} center={false} size={44} color={C.muted} start={L(2, 0.3)} end={L(3)}>only different digits: 2</Label>
      <Row x={170} y={560} digits={[8, 8]} start={L(2, 0.6)} end={L(3)} color={GRN} step={6} />
      <Chip x={360} y={552} start={L(2, 0.75)} end={L(3)} color={OK} size={50}>✓ allowed</Chip>
      {/* 1 */}
      <Row x={170} y={340} digits={[8, 8]} start={L(3, 0.45)} end={L(4)} color={GRN} step={6} />
      <Chip x={360} y={332} start={L(3, 0.45)} end={L(4)} color={AMB} soft size={46}>found, then stopped</Chip>
      <Row x={170} y={460} digits={[7, 9]} start={L(3, 0.6)} end={L(4)} color={VIO} step={6} />
      <Row x={170} y={560} digits={[9, 7]} start={L(3, 0.7)} end={L(4)} color={VIO} step={6} />
      <Label x={360} y={470} center={false} size={44} color={C.muted} start={L(3, 0.8)} end={L(4)}>still there</Label>
      {/* 4 */}
      <Row x={170} y={340} digits={[6]} start={L(4, 0.45)} color={GRN} />
      <Chip x={290} y={332} start={L(4, 0.6)} color={RED} soft size={50}>10</Chip>
      <Strike x={280} y={370} w={140} start={L(4, 0.85)} />
      <Label x={470} y={344} center={false} size={44} color={RED} start={L(4, 0.85)}>not a digit</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Strip tiles={['5', 'A', '1', 'B']} cx={780} y={330} />
    <Pill x={1150} y={375} size={70} start={at(scene, 0, 0.7)}>divisible by 33</Pill>
    <Chip x={960} y={600} center start={at(scene, 1, 0.1)} color={GRN} size={54}>How many?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Strip tiles={['5', 'A', '1', 'B']} cx={520} y={330} scale={0.9} />
    <Pill x={840} y={385} start={0} size={52}>divisible by 33</Pill>
    <div style={{ position: 'absolute', left: 60, top: 560, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', fontSize: 48, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <Tex tex={T`5${A_}1${B_}`} size={48} /> is divisible by 33. How many such numbers are there?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 3);
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={L(1)}>
        <Eq x={960} y={250} center start={L(0, 0.55)} tex={T`50 + ${A_} + 10 + ${B_} = 60 + ${A_} + ${B_}`} size={66} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Eq x={960} y={190} center start={L(1)} tex={T`60 + ${A_} + ${B_}`} size={70} />
        <NumLine x0={300} x1={1620} y={430} lo={60} hi={78} start={L(1, 0.1)} marks={[[66, L(1, 0.5)]]} />
        <Eq x={960} y={600} center start={L(1, 0.85)} tex={T`${A_} + ${B_} = 6`} size={76} color={GRN} />
      </Win>
      <Win from={L(2)} to={INF}>
        <Eq x={160} y={170} start={L(2)} tex={T`${A_} + ${B_} = 6`} size={64} />
        <Label x={140} y={322} center={false} size={50} color={VIO} start={L(2, 0.05)}>A</Label>
        <Label x={140} y={452} center={false} size={50} color={VIO} start={L(2, 0.45)}>B</Label>
        <DigitStrip x={250} y={310} start={L(2, 0.05)} color={VIO} lit={[]} litAt={L(2, 0.3)} />
        <Row x={250} y={440} digits={[6, 5, 4, 3, 2, 1, 0]} start={L(2, 0.45)} color={GRN} step={8} />
      </Win>
      {f >= end && <Confetti x={1600} y={560} start={end} seed={9} />}
      <Badge x={1600} y={560} value="7" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={at(scene, 0, 0.45)} end={L2} size={74} weight={900}>33: pass 3 and pass 11</Label>
      <Label x={960} y={380} start={at(scene, 0, 0.8)} end={L2} size={60} weight={800} color={C.muted}>two tests, one number</Label>
      <Label x={960} y={260} start={L2 + 6} end={L3 + 400} size={74} weight={900} color={GRN}>Clues first</Label>
      <Label x={960} y={370} start={at(scene, 1, 0.6)} end={L3 + 400} size={60} weight={800}>then count the pairs</Label>
      <SignOff start={at(scene, 2, 0.6)} text="Keep on puzzling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-eleven': Eleven,
  'sol1-three': Three,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): tiles with "?" gaps and a divides-by tag. No digits in the gaps, no counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's", <span key="u" style={{ color: RED }}>Hiding Here?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
      <div style={{ display: 'flex', gap: 10 }}>
        {['2', '?', '3', '?'].map((t, i) => {
          const letter = isLetter(t);
          return (
            <div key={i} style={{ width: 130, height: 180, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, background: letter ? VT : NEU, color: letter ? VIO : C.ink, border: `6px solid ${letter ? VIO : '#cfd4e2'}` }}>{t}</div>
          );
        })}
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)', whiteSpace: 'nowrap' }}>divides by 33</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
