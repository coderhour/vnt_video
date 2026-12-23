import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-different-dice-even-total';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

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

// ---------- dice, tiles, set cards ----------
const par = (n: number) => (n % 2 ? VIO : GRN);
const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.27, 0.27], [0.73, 0.73]],
  3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.27, 0.25], [0.73, 0.25], [0.27, 0.5], [0.73, 0.5], [0.27, 0.75], [0.73, 0.75]],
};
/** A flat die face (white, ink pips) centred on (cx, cy). */
const DieFace: React.FC<{ n: number | '?'; s: number; style?: React.CSSProperties }> = ({ n, s, style }) => (
  <div style={{ position: 'relative', width: s, height: s, boxSizing: 'border-box', background: '#fffdf8', border: `${Math.max(4, s * 0.035)}px solid #b8bfd3`, borderRadius: s * 0.2, boxShadow: '0 8px 22px rgba(30,40,80,0.16)', ...style }}>
    {n === '?' ? (
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.62, fontWeight: 900, color: VIO, fontStyle: 'italic' }}>?</div>
    ) : (
      PIPS[n].map(([px, py], i) => <div key={i} style={{ position: 'absolute', left: px * s - s * 0.085, top: py * s - s * 0.085, width: s * 0.17, height: s * 0.17, borderRadius: '50%', background: '#2b3045' }} />)
    )}
  </div>
);
const DieAt: React.FC<{ cx: number; cy: number; s: number; n: number | '?'; rot?: number; sy?: number; start?: number; end?: number; dx?: number }> = ({ cx, cy, s, n, rot = 0, sy = 1, start = -100, end = INF, dx = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = start < 0 ? 1 : pop(f, start);
  return (
    <div style={{ position: 'absolute', left: cx - s / 2 + dx, top: cy - s / 2, opacity: Math.min(1, p * 2) * (1 - ease(f, end - 7, 7)), transform: `rotate(${rot}deg) scale(${p}, ${p * sy})` }}>
      <DieFace n={n} s={s} />
    </div>
  );
};

const TileBox: React.FC<{ n: number | string; s?: number; color?: string; ghost?: boolean; style?: React.CSSProperties }> = ({ n, s = 80, color, ghost, style }) => {
  const c = color ?? (typeof n === 'number' ? par(n) : MET);
  return (
    <div style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, background: ghost ? 'transparent' : c, border: ghost ? `4px dashed ${MET}` : 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(s * 0.66), fontWeight: 900, flex: 'none', ...style }}>
      {n}
    </div>
  );
};
const Tile: React.FC<{ n: number | string; x: number; y: number; s?: number; start: number; end?: number; color?: string; dim?: number }> = ({ n, x, y, s = 80, start, end = INF, color, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 5) * (1 - ease(f, end - 7, 7)) * dim }}>
      <TileBox n={n} s={s} color={color} />
    </div>
  );
};

const sw = (s = 80) => 3 * s + 16 + 28;
const sh = (s = 80) => s + 28;
/** A set card: a rounded card holding three number tiles, small to big. */
const SetCard: React.FC<{ x: number; y: number; nums: number[]; s?: number; start: number; end?: number; border?: string; dashed?: boolean; hot?: [number, number]; dim?: number; tstart?: number[]; scale?: number }> = ({
  x, y, nums, s = 80, start, end = INF, border = C.line, dashed = false, hot, dim = 1, tstart, scale = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const isHot = hot && f >= hot[0] && f < hot[1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: sw(s), height: sh(s), boxSizing: 'border-box', background: dashed ? 'transparent' : '#fff', border: `5px ${dashed ? 'dashed' : 'solid'} ${isHot ? AMB : border}`, borderRadius: 24, boxShadow: dashed ? 'none' : isHot ? `0 0 26px ${AMB}` : '0 4px 14px rgba(30,40,80,0.08)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transformOrigin: '0 0', transform: `scale(${scale * (0.85 + 0.15 * pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim }}>
      {nums.map((n, i) => (
        <div key={i} style={{ opacity: tstart ? ease(f, tstart[i], 6) : 1, transform: tstart ? `scale(${pop(f, tstart[i])})` : undefined }}>
          <TileBox n={n} s={s} />
        </div>
      ))}
    </div>
  );
};
/** A compact text card (digits coloured odd / even): the strip, fans and roll lists. */
const MW = 156, MH = 72;
const Mini: React.FC<{ x: number; y: number; nums: number[]; start: number; end?: number; border?: string; dim?: number; dashed?: boolean; blank?: boolean }> = ({ x, y, nums, start, end = INF, border = C.line, dim = 1, dashed = false, blank = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: MW, height: MH, boxSizing: 'border-box', background: dashed ? 'transparent' : '#fff', border: `4px ${dashed ? 'dashed' : 'solid'} ${dashed ? MET : border}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14,
      fontSize: 52, fontWeight: 900, boxShadow: dashed ? 'none' : '0 3px 10px rgba(30,40,80,0.08)', transform: `scale(${0.88 + 0.12 * pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim }}>
      {nums.map((n, i) => (blank ? <span key={i} style={{ color: MET }}>·</span> : <span key={i} style={{ color: dashed ? MET : par(n) }}>{n}</span>))}
    </div>
  );
};

/** A rule chip with a tick box: ticked from `tick`, or empty (`bad` = red). */
const BoxChip: React.FC<{ x: number; y: number; start: number; end?: number; tick?: number; bad?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, tick = INF, bad = false, size = 52, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = f >= tick;
  const col = bad ? RED : on ? OK : VIO;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `4px solid ${col}`, borderRadius: 999, padding: '8px 30px 8px 18px', fontSize: size, fontWeight: 900, color: C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <div style={{ width: size * 0.9, height: size * 0.9, boxSizing: 'border-box', border: `5px solid ${col}`, borderRadius: 10, background: on ? OK : '#fff', color: '#fff', fontSize: size * 0.7, lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{on ? '✓' : bad ? '' : ''}</div>
      {children}
    </div>
  );
};
const Late: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 8) }}>{children}</span>;
};
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: RED, lineHeight: 1, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>✗</div>;
};
const PinChip: React.FC<{ start?: number; end?: number }> = ({ start = 0, end = INF }) => (
  <Chip x={1530} y={108} start={start} end={end} color={GRN} soft size={48}>out of 216</Chip>
);

// ---------- the question card and the A-E choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(m1, 'Three fair six-sided dice')} are rolled. What is the probability that the three numbers are {mk(m2, 'all different')} and their {mk(m3, 'sum is even')}?
    </div>
  );
};
const FR = ['\\dfrac{1}{6}', '\\dfrac{1}{4}', '\\dfrac{5}{18}', '\\dfrac{1}{3}', '\\dfrac{5}{9}'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number; end?: number }> = ({ x, y, size, pulses = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {FR.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ fontSize: size * 0.92, fontWeight: 900, color: VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- data ----------
const PAIRS = [[1, 3], [1, 5], [3, 5]];
const EV = [2, 4, 6];
const cell = (r: number, c: number) => [...PAIRS[c], EV[r]].sort((a, b) => a - b);
const ALL10: number[][] = [[2, 4, 6], ...[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => cell(r, c)))];
const ORDERS = [[2, 4, 6], [2, 6, 4], [4, 2, 6], [4, 6, 2], [6, 2, 4], [6, 4, 2]];

// ---------- intro + question ----------
const DX = [660, 960, 1260];
const Dice3: React.FC<{ k: number; roll?: number; vals?: (number | '?')[]; dy?: number }> = ({ k, roll = 1, vals = [1, 4, 5] }) => {
  const rots = [-9, 4, -6];
  return (
    <>
      {DX.map((x0, i) => {
        const cx = x0 + (132 + 102 * i - x0) * k;
        const cy = 440 + (170 - 440) * k;
        const s = 250 + (84 - 250) * k;
        return <DieAt key={i} cx={cx} cy={cy} s={s} n={vals[i]} rot={rots[i] * (1 - k) + (1 - roll) * -260} dx={(1 - roll) * -420} />;
      })}
    </>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const roll = ease(f, 0, 30);
  return (
    <>
      <Dice3 k={0} roll={roll} />
      <Chip x={960} y={170} center start={-100} color={VIO} soft size={56}>Carmen's bonus roll</Chip>
      <BoxChip x={650} y={700} center start={wf(scene, 0, 'different')}>all different</BoxChip>
      <BoxChip x={1280} y={700} center start={wf(scene, 0, 'even')}>even total</BoxChip>
    </>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'one over six'), wf(scene, 3, 'one over four'), wf(scene, 3, 'five over eighteen'), wf(scene, 3, 'one over three'), wf(scene, 3, 'five over nine')];
  return (
    <>
      <Dice3 k={k} />
      <Chip x={960} y={170} center start={-100} end={16} color={VIO} soft size={56}>Carmen's bonus roll</Chip>
      <BoxChip x={650} y={700} center start={-100} end={16}>all different</BoxChip>
      <BoxChip x={1280} y={700} center start={-100} end={16}>even total</BoxChip>
      <QCard y={290} w={1800} sz={50} start={20} m1={wf(scene, 1, 'three fair')} m2={wf(scene, 2, 'all different')} m3={wf(scene, 2, 'sum is even')} />
      <ChoiceRow x={120} y={540} size={56} start={26} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const RuleCard: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 840, height: 130, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap',
      transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const [s1, s2, s3] = sq(scene, 1, 'six six six');
  const [two] = sq(scene, 1, 'two', 'six ways');
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={320} size={56} />
      <RuleCard x={90} y={510} start={wf(scene, 0, 'no number')}>Rule 1: no repeats</RuleCard>
      <RuleCard x={990} y={510} start={wf(scene, 0, 'the total')}>Rule 2: even total</RuleCard>
      <EqSplit x={90} y={675} size={68} parts={[['6', s1], ['\\times 6', s2], ['\\times 6', s3], ['= 216', two]]} lastColor={GRN} />
      <Label x={800} y={693} center={false} start={wf(scene, 1, 'equally')} size={56} color={C.muted}>equally likely rolls</Label>
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1180} sz={48} y={140} />
    <ChoiceRow x={60} y={450} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: list the sets ----------
const GX = [900, 1200, 1500];
const GY = [392, 512, 632];
const Sets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const A_END = L2 + 10;
  // phase A: the parity meter
  const slotsAt = wf(scene, 0, 'total');
  const drop3 = wf(scene, 0, 'odd');
  const flip1 = wf(scene, 0, 'flips');
  const drop5 = wf(scene, 0, 'odd', 0, 0, 1);
  const flip2 = wf(scene, 0, 'even', 0, 0, 1);
  const drop2 = wf(scene, 1, 'numbers');
  const odd = f >= flip1 && f < flip2;
  const SLX = [420, 600, 780];
  const slot = (i: number, n: number | null, at0: number) => (
    <div key={i}>
      <div style={{ position: 'absolute', left: SLX[i], top: 350, width: 130, height: 130, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 26, opacity: ease(f, slotsAt, 10) * (1 - ease(f, A_END - 7, 7)) }} />
      {n !== null && <Tile n={n} x={SLX[i] + 5} y={355} s={120} start={at0} end={A_END} />}
    </div>
  );
  const z0 = wf(scene, 1, 'zero');
  const gridStart = at(scene, 5) + 22;
  return (
    <>
      {f < A_END && (
        <>
          <EqSplit x={960} y={230} center size={64} end={A_END} parts={[[<span key="a" style={{ color: VIO }}>odd</span>, wf(scene, 0, 'odd')], [<span key="b">flips the total</span>, flip1]]} />
          {slot(0, 3, drop3)}
          {slot(1, 5, drop5)}
          {slot(2, 2, drop2)}
          <div style={{ position: 'absolute', left: 1040, top: 372, opacity: ease(f, slotsAt, 10) * (1 - ease(f, A_END - 7, 7)), background: '#fff', border: `5px solid ${odd ? VIO : GRN}`, borderRadius: 999, padding: '6px 38px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
            total: <span style={{ color: odd ? VIO : GRN }}>{odd ? 'odd' : 'even'}</span>
          </div>
          <Label x={1200} y={490} start={wf(scene, 1, 'change')} end={A_END} size={52} color={GRN} weight={900}>even: no change</Label>
          <Label x={645} y={500} start={wf(scene, 1, 'three')} end={A_END} size={52} color={C.muted}>3 dice</Label>
          <EqSplit x={960} y={620} center size={72} end={A_END} parts={[['0 \\text{ odd}', z0], ['\\text{ or }', wf(scene, 1, 'or')], ['2 \\text{ odd}', wf(scene, 1, 'two')]]} />
        </>
      )}
      <PinChip />
      {/* header kept from line 3 on */}
      <Label x={960} y={118} start={L2} size={56} weight={900} color={C.ink}>even total = 0 odd or 2 odd</Label>
      {/* left column: the all-even set */}
      <Label x={252} y={300} start={wf(scene, 2, 'zero')} size={52} weight={900} color={GRN}>0 odd</Label>
      <SetCard x={110} y={392} nums={[2, 4, 6]} start={wf(scene, 2, 'two')} tstart={sq(scene, 2, 'two four six', "that's")} border={GRN} />
      <Chip x={110} y={535} start={wf(scene, 2, 'one set')} color={GRN} soft size={52}>1 set</Chip>
      {/* right: the pairs of odd numbers */}
      <EqSplit x={1342} y={192} center size={62} parts={[[<span key="p" style={{ color: VIO, fontWeight: 900 }}>2 odd</span>, wf(scene, 3, 'two odd')], [<span key="q" style={{ fontWeight: 900 }}>: 3 ways</span>, wf(scene, 3, 'three ways')]]} />
      {PAIRS.map((p, c) => {
        const st = [wf(scene, 3, 'three'), wf(scene, 3, 'five'), wf(scene, 3, "that's")][c];
        const x = GX[c] + 142 - 98;
        return <PairCard key={c} x={x} y={262} nums={p} start={st} />;
      })}
      {EV.map((e, r) => (
        <Tile key={r} n={e} x={760} y={GY[r] + 12} s={84} start={wf(scene, 4, ['two', 'four', 'six'][r])} />
      ))}
      <Chip x={760} y={758} start={wf(scene, 4, 'three more')} color={GRN} soft size={48}>3 choices</Chip>
      {EV.map((_, r) => PAIRS.map((__, c) => {
        const st = gridStart + 12 * r + 4 * c;
        const n = cell(r, c);
        const isA = r === 0 && c === 0;
        const isB = r === 2 && c === 2;
        const hot: [number, number] | undefined = isA ? [wf(scene, 5, 'one two three'), wf(scene, 5, 'one two three') + 62] : isB ? [wf(scene, 5, 'three five six'), INF] : undefined;
        return <SetCard key={`${r}${c}`} x={GX[c]} y={GY[r]} nums={n} start={st} hot={hot} border={VIO} />;
      }))}
      <EqSplit x={110} y={640} size={64} parts={[['3', at(scene, 5)], ['\\times 3', wf(scene, 5, 'three', 0, 0, 1)], ['= 9', wf(scene, 5, 'nine')]]} lastColor={VIO} />
      <EqSplit x={110} y={735} size={64} parts={[['1', at(scene, 6)], ['+ 9', wf(scene, 6, 'nine')], ['= 10', wf(scene, 6, 'ten')]]} lastColor={OK} />
      <Chip x={500} y={733} start={wf(scene, 6, 'ten')} color={OK} size={52}>10 sets</Chip>
    </>
  );
};
const PairCard: React.FC<{ x: number; y: number; nums: number[]; start: number }> = ({ x, y, nums, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 196, height: 108, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {nums.map((n, i) => <TileBox key={i} n={n} s={80} />)}
    </div>
  );
};

// ---------- solution 1: orders ----------
const Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const lift = wf(scene, 0, 'set');
  const lp = ease(f, lift, 24);
  const SX = [500, 780, 1060];
  const cxs = SX.map((x) => x + 65);
  const rowX = (cx: number, n: number) => cx - (n * 80 + (n - 1) * 8) / 2;
  const t1 = wf(scene, 1, 'first');
  const n3 = wf(scene, 1, 'three');
  const t2 = wf(scene, 1, 'next');
  const n2 = wf(scene, 1, 'two', 0, 0, 1);
  const t3 = wf(scene, 1, 'last');
  const n1 = wf(scene, 1, 'one');
  const fill3 = n1 + 6;
  const slotEnd = L3;
  const choose = (cx: number, vals: number[], st: number, dimAt: number) =>
    vals.map((v, i) => <Tile key={`${cx}${v}`} n={v} x={rowX(cx, vals.length) + i * 88} y={372} s={80} start={st + 3 * i} end={slotEnd} dim={1 - 0.75 * ease(f, dimAt, 8)} />);
  const labs = ['1st', '2nd', '3rd'];
  const lst = [t1, t2, t3];
  const cnt = [n3, n2, n1];
  const fills = [t2, t3, fill3];
  const fillN = [2, 4, 6];
  const [fan0] = sq(scene, 2, 'one');
  const fanT = [0, 1, 2, 3, 4, 5].map((i) => fan0 + 4 * i);
  const eachAt = wf(scene, 2, 'each');
  const six = wf(scene, 2, 'six');
  return (
    <>
      <PinChip />
      <div style={{ position: 'absolute', left: 760, top: 108, display: 'flex', gap: 14, opacity: ease(f, at(scene, 4, 0.7), 8) }}>
        {'ABCDE'.split('').map((l, i) => {
          const win = i === 2 && f >= wf(scene, 5, 'eighteen');
          return <div key={l} style={{ width: 96, height: 76, boxSizing: 'border-box', borderRadius: 18, background: win ? OK : '#fff', color: win ? '#fff' : C.ink, border: `4px solid ${win ? OK : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', transform: win ? `scale(${Math.min(1.12, pop(f, wf(scene, 5, 'eighteen')))})` : undefined }}>{l}{win ? '✓' : ''}</div>;
        })}
      </div>
      {/* the strip of ten set cards */}
      {ALL10.map((n, i) => (
        <Mini key={i} x={117 + i * 170} y={205} nums={n} start={2 + i * 2} dim={i === 0 ? 1 - 0.7 * ease(f, lift, 10) : 1} border={i === 0 ? GRN : VIO} />
      ))}
      {ALL10.map((_, i) => (
        <Chip key={i} x={117 + i * 170 + 78} y={280} center start={eachAt + 2 * i} color={VIO} size={48}>×6</Chip>
      ))}
      {/* the 2 4 6 card lifts out */}
      <SetCard x={117 + (110 - 117) * lp} y={205 + (500 - 205) * lp} nums={[2, 4, 6]} start={lift} end={L3} scale={0.55 + 0.45 * lp} border={GRN} />
      {/* three die slots */}
      {SX.map((x, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x, top: 515, width: 130, height: 130, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 26, opacity: ease(f, lst[i], 8) * (1 - ease(f, slotEnd - 7, 7)) }} />
          <Label x={cxs[i]} y={452} start={lst[i]} end={slotEnd} size={48} color={C.muted}>{labs[i]}</Label>
          <Chip x={cxs[i]} y={662} center start={cnt[i]} end={slotEnd} color={VIO} soft size={52}>{[3, 2, 1][i]}</Chip>
          <Tile n={fillN[i]} x={x + 5} y={520} s={120} start={fills[i]} end={slotEnd} />
        </div>
      ))}
      {choose(cxs[0], [2, 4, 6], t1, t2)}
      {choose(cxs[1], [4, 6], t2, t3)}
      {choose(cxs[2], [6], t3, fill3)}
      {/* the fan of six orders */}
      <EqSplit x={1330} y={355} size={60} end={L3} parts={[['3', at(scene, 2)], ['\\times 2', wf(scene, 2, 'two')], ['\\times 1', wf(scene, 2, 'one')], ['= 6', six]]} lastColor={VIO} />
      {ORDERS.map((o, i) => (
        <Mini key={i} x={1330 + (i % 3) * 176} y={450 + Math.floor(i / 3) * 90} nums={o} start={fanT[i]} end={L3} />
      ))}
      <Chip x={1330} y={645} start={six} end={L3} color={VIO} size={72}>×6 orders</Chip>
      {/* the arithmetic */}
      <EqSplit x={480} y={372} size={64} parts={[['10', at(scene, 3)], ['\\times 6', wf(scene, 3, 'six')], ['= 60', wf(scene, 3, 'sixty')]]} lastColor={VIO} />
      <Eq x={480} y={470} start={wf(scene, 3, 'two hundred')} tex={'\\dfrac{60}{216}'} size={68} />
      <EqSplit x={480} y={665} size={64} parts={[['\\dfrac{60 \\div 12}{216 \\div 12}', wf(scene, 4, 'twelve')], ['= \\dfrac{5}{18}', wf(scene, 5, 'five', 0, 4)]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: flip every die ----------
/** An isometric cube: top face, left face and right face with pips (a real die). */
const Cube: React.FC<{ cx: number; cy: number; s: number; faces: [number, number, number]; start: number; end?: number }> = ({ cx, cy, s, faces, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = s * 0.866, b = s * 0.5;
  const [top, left, right] = faces;
  const face = (n: number, m: string, shade: string, key: string) => (
    <g key={key} transform={m}>
      <rect x={0} y={0} width={100} height={100} rx={12} fill={shade} stroke="#b8bfd3" strokeWidth={3.5} />
      {PIPS[n].map(([px, py], i) => <circle key={i} cx={px * 100} cy={py * 100} r={9} fill="#2b3045" />)}
    </g>
  );
  const k = 1 / 100;
  return (
    <svg width={s * 2.2} height={s * 2.2} viewBox={`${-s * 1.1} ${-s * 1.1} ${s * 2.2} ${s * 2.2}`} style={{ position: 'absolute', left: cx - s * 1.1, top: cy - s * 1.1, transform: `scale(${pop(f, start)})`, overflow: 'visible', filter: 'drop-shadow(0 10px 18px rgba(30,40,80,0.22))' }}>
      {face(top, `matrix(${a * k} ${b * k} ${-a * k} ${b * k} 0 ${-s / 2 - b})`, '#ffffff', 't')}
      {face(left, `matrix(${a * k} ${b * k} 0 ${s * k} ${-a} ${-s / 2})`, '#eef0f7', 'l')}
      {face(right, `matrix(${a * k} ${-b * k} 0 ${s * k} 0 ${-s / 2 + b})`, '#dfe3ef', 'r')}
    </svg>
  );
};
const PairChip: React.FC<{ x: number; y: number; a: number; b: number; start: number; end?: number }> = ({ x, y, a, b, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `4px solid ${C.line}`, borderRadius: 26, padding: '10px 26px', fontSize: 60, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <TileBox n={a} s={84} /> + <TileBox n={b} s={84} />
    </div>
  );
};
const Arrow: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 60, fontWeight: 900, color: C.muted, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>→</div>;
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  // L1 / L2: the cube and the three pairs
  // L3: three dice flip
  const dx = [330, 620, 910];
  const old = [2, 3, 5], nw = [5, 4, 2];
  const diceAt = L(2) + 44;
  const flipAt = wf(scene, 2, 'each') - 8;
  const cEnd = L(2) + 50;
  const dEnd = L(4) + 2;
  const dieFlip = (i: number) => {
    const t = Math.min(1, Math.max(0, (f - (flipAt + 4 * i)) / 26));
    const sy = Math.max(0.04, Math.abs(Math.cos(Math.PI * t)));
    return { n: t < 0.5 ? old[i] : nw[i], sy };
  };
  const newAt = [wf(scene, 3, 'odd', 0, 0, 1), wf(scene, 3, 'even'), wf(scene, 3, 'even') + 4];
  const rolls: [number[], number[]][] = [[[2, 3, 5], [5, 4, 2]], [[1, 3, 6], [6, 4, 1]], [[2, 4, 6], [5, 3, 1]], [[1, 2, 3], [6, 5, 4]]];
  const pairAt = wf(scene, 6, 'even');
  const sameAt = wf(scene, 6, 'same');
  const l5End = L(7) + 34;
  return (
    <>
      {/* L1 */}
      <Cube cx={500} cy={500} s={230} faces={[3, 2, 1]} start={wf(scene, 0, 'real')} end={cEnd} />
      <EqSplit x={900} y={250} size={64} end={cEnd} parts={[[<span key="a">opposite faces</span>, wf(scene, 0, 'opposite')], [<span key="b">add to</span>, wf(scene, 0, 'add')], [<span key="c" style={{ color: VIO }}>7</span>, wf(scene, 0, 'seven')]]} />
      <PairChip x={1000} y={380} a={1} b={6} start={wf(scene, 1, 'six')} end={cEnd} />
      <PairChip x={1000} y={510} a={2} b={5} start={wf(scene, 1, 'five')} end={cEnd} />
      <PairChip x={1000} y={640} a={3} b={4} start={wf(scene, 1, 'four')} end={cEnd} />
      {/* L3: the flip */}
      {dx.map((x, i) => {
        const { n, sy } = dieFlip(i);
        return <DieAt key={i} cx={x} cy={440} s={190} n={n} sy={sy} start={diceAt + 5 * i} end={dEnd} />;
      })}
      <EqSplit x={1120} y={330} size={64} end={dEnd} parts={[['\\text{new} =', wf(scene, 2, 'new')], ['7', wf(scene, 2, 'seven')], ['- \\text{old}', wf(scene, 2, 'minus')]]} />
      {/* L4: the tiles recolour */}
      {dx.map((x, i) => (
        <div key={i}>
          <Tile n={old[i]} x={x - 114} y={600} s={84} start={wf(scene, 3, 'odd') + 3 * i} end={dEnd} />
          <Arrow x={x - 30} y={606} start={newAt[i]} end={dEnd} />
          <Tile n={nw[i]} x={x + 30} y={600} s={84} start={newAt[i]} end={dEnd} />
        </div>
      ))}
      <Label x={1120} y={450} center={false} start={wf(scene, 3, 'even')} end={dEnd} size={60} weight={900} color={VIO}>odd ↔ even</Label>
      <Label x={1120} y={550} center={false} start={wf(scene, 3, 'different', 0, 0, 0)} end={dEnd} size={52} weight={900}>different stays different</Label>
      {/* L5-L6: 21 minus the old total */}
      <Eq x={960} y={180} center start={wf(scene, 4, 'sevens')} end={L(6) + 70} tex={'7 + 7 + 7 = 21'} size={64} />
      <EqSplit x={960} y={290} center size={64} end={L(6) + 70} parts={[['\\text{new total}', wf(scene, 4, 'new')], ['= 21 -', wf(scene, 4, 'twenty-one', 0, 0, 1)], ['\\text{old total}', wf(scene, 4, 'old')]]} />
      <Chip x={960} y={440} center start={wf(scene, 5, 'since')} end={L(6) + 70} color={VIO} soft size={60}>21 is odd</Chip>
      <EqSplit x={960} y={570} center size={72} end={L(6) + 70} parts={[[<span key="e" style={{ color: GRN, fontWeight: 900 }}>even total</span>, wf(scene, 5, 'even')], [<span key="t" style={{ color: C.muted, fontWeight: 900 }}>→</span>, wf(scene, 5, 'turn')], [<span key="o" style={{ color: VIO, fontWeight: 900 }}>odd total</span>, wf(scene, 5, 'odd', 0, 0, 1)]]} />
      {/* L6: pairs of rolls */}
      <Label x={558} y={225} start={pairAt} end={l5End} size={56} weight={900} color={GRN}>even total</Label>
      <Label x={1362} y={225} start={wf(scene, 6, 'odd')} end={l5End} size={56} weight={900} color={VIO}>odd total</Label>
      <Win from={pairAt} to={l5End}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {rolls.map((_, i) => <line key={i} x1={480 + MW} y1={330 + i * 100 + MH / 2} x2={1284} y2={330 + i * 100 + MH / 2} stroke={MET} strokeWidth={4} opacity={0.5 * ease(f, pairAt + 6 + 9 * i, 8)} />)}
        </svg>
      </Win>
      {rolls.map(([a, b], i) => (
        <div key={i}>
          <Mini x={480} y={330 + i * 100} nums={a} start={pairAt + 6 + 9 * i} end={l5End} />
          <Mini x={1284} y={330 + i * 100} nums={b} start={pairAt + 10 + 9 * i} end={l5End} />
        </div>
      ))}
      <Chip x={960} y={470} center start={sameAt} end={l5End} color={OK} size={80}>=</Chip>
      <Label x={960} y={745} start={sameAt} end={l5End} size={60} weight={900} color={OK}>same size</Label>
      {/* L7-L8: counting */}
      <EqSplit x={960} y={250} center size={72} end={L(9) + 4} parts={[['6', wf(scene, 7, 'six')], ['\\times 5', wf(scene, 7, 'five')], ['\\times 4', wf(scene, 7, 'four')], ['= 120', wf(scene, 7, 'one hundred')]]} />
      <EqSplit x={960} y={380} center size={72} end={L(9) + 4} parts={[['120 \\div 2', wf(scene, 7, 'half')], ['= 60', wf(scene, 7, 'sixty')]]} lastColor={VIO} />
      <EqSplit x={800} y={530} center size={68} parts={[['\\dfrac{60}{216}', wf(scene, 8, 'two hundred')], ['= \\dfrac{5}{18}', wf(scene, 8, 'five')]]} lastColor={OK} />
      <Chip x={1230} y={575} start={wf(scene, 8, 'again')} color={OK} soft size={56}>again</Chip>
      {/* L9 */}
      <Label x={960} y={240} start={wf(scene, 9, 'when')} size={56} weight={900} color={C.muted}>Pick it when:</Label>
      <Win from={wf(scene, 9, 'simple') - 6}>
        <div style={{ position: 'absolute', left: 250, top: 320, width: 1420, height: 130, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>a flip swaps the two groups</div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; end?: number; letter: string; mark: number }> = ({ x, y, start, end = INF, letter, mark }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={x} y={y} w={860} h={330} start={start} end={end} />
      <Chip x={x + 36} y={y + 28} start={start} end={end} color={RED} size={56}>{letter}</Chip>
      <Cross x={x + 740} y={y + 24} start={mark} end={end} />
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const eEnd = L(4) + 4;
  const bEnd = L(4) + 45;
  const mini9 = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => cell(r, c)));
  const grid = wf(scene, 3, 'get');
  const fAt = wf(scene, 3, 'forgot');
  const [t2, t4, t6] = [wf(scene, 3, 'two'), wf(scene, 3, 'four'), wf(scene, 3, 'six')];
  const eq = wf(scene, 0, 'two hundred');
  return (
    <>
      {/* E */}
      <TrapCard x={80} y={150} start={wf(scene, 0, 'choice')} end={eEnd} letter="E" mark={eq} />
      <EqSplit x={130} y={275} size={64} end={eEnd} parts={[['\\dfrac{5}{9}', wf(scene, 0, 'five')], ['= \\dfrac{120}{216}', eq]]} lastColor={RED} />
      <BoxChip x={100} y={510} start={wf(scene, 1, 'all-different')} tick={wf(scene, 1, 'all-different') + 6} end={eEnd} size={52}>all different</BoxChip>
      <BoxChip x={100} y={610} start={wf(scene, 1, 'even')} end={eEnd} bad size={48}>even total: never checked</BoxChip>
      {/* B */}
      <TrapCard x={980} y={150} start={wf(scene, 2, 'choice')} end={bEnd} letter="B" mark={wf(scene, 2, 'two hundred')} />
      <EqSplit x={1030} y={275} size={64} end={bEnd} parts={[['\\dfrac{1}{4}', wf(scene, 2, 'one over four')], ['= \\dfrac{54}{216}', wf(scene, 2, 'two hundred')]]} lastColor={RED} />
      {mini9.map((n, i) => (
        <Mini key={i} x={1000 + (i % 3) * 170} y={520 + Math.floor(i / 3) * 86} nums={n} start={grid + 3 * i} end={bEnd} border={VIO} />
      ))}
      <Mini x={1540} y={606} nums={[]} start={wf(scene, 3, 'all-even')} end={bEnd} dashed />
      {[2, 4, 6].map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: 1540 + 20 + i * 44, top: 606, width: 44, height: MH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: MET, opacity: ease(useCurrentFrame(), [t2, t4, t6][i], 6) * (1 - ease(useCurrentFrame(), bEnd - 7, 7)) }}>{n}</div>
      ))}
      <EqSplit x={1000} y={778} size={62} end={bEnd} parts={[[<span key="f" style={{ color: RED, fontWeight: 900 }}>forgot</span>, fAt], [<span key="a" style={{ color: GRN, fontWeight: 900 }}>2</span>, t2], [<span key="b" style={{ color: GRN, fontWeight: 900 }}>4</span>, t4], [<span key="c" style={{ color: GRN, fontWeight: 900 }}>6</span>, t6]]} />
      {/* A and D */}
      <Card x={80} y={150} w={860} h={230} start={wf(scene, 4, 'choice')} />
      <Chip x={110} y={190} start={wf(scene, 4, 'choice')} color={RED} size={56}>A</Chip>
      <EqSplit x={230} y={190} size={60} parts={[['\\dfrac{1}{6}', wf(scene, 4, 'choice')], ['= \\dfrac{36}{216}', wf(scene, 4, 'rolls')]]} lastColor={RED} />
      <Chip x={640} y={250} start={wf(scene, 4, 'six sets')} color={RED} soft size={52}>6 sets</Chip>
      <Card x={80} y={410} w={860} h={230} start={wf(scene, 4, 'choice', 0, 0, 1)} />
      <Chip x={110} y={450} start={wf(scene, 4, 'choice', 0, 0, 1)} color={RED} size={56}>D</Chip>
      <EqSplit x={230} y={450} size={60} parts={[['\\dfrac{1}{3}', wf(scene, 4, 'choice', 0, 0, 1)], ['= \\dfrac{72}{216}', wf(scene, 4, 'rolls', 0, 0, 1)]]} lastColor={RED} />
      <Chip x={640} y={510} start={wf(scene, 4, 'twelve sets')} color={RED} soft size={52}>12 sets</Chip>
      <Cross x={820} y={165} start={wf(scene, 5, 'neither')} size={80} />
      <Cross x={820} y={425} start={wf(scene, 5, 'neither') + 8} size={80} />
      <Chip x={1280} y={330} center start={wf(scene, 5, 'ten')} color={OK} size={84}>10 sets</Chip>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ scene: Scene; two?: boolean }> = ({ scene, two }) => {
  const f = useCurrentFrame();
  const c1 = two ? -100 : wf(scene, 0, 'all different');
  const m = two ? -100 : wf(scene, 1, 'multiple');
  const t3 = two ? -100 : wf(scene, 1, 'three');
  void f;
  return (
    <>
      {[0, 1, 2].map((i) => <DieAt key={i} cx={235 + i * 230} cy={290} s={190} n="?" rot={[-6, 4, -3][i]} start={two ? -100 : 4 + 6 * i} />)}
      <Label x={110} y={430} center={false} start={two ? -100 : wf(scene, 0, 'carmen')} size={60} weight={900} color={VIO}>Carmen's new rule:</Label>
      <BoxChip x={110} y={520} start={c1} size={56}>all different</BoxChip>
      <Chip x={110} y={640} start={m} color={VIO} soft size={56}>
        total a multiple of <Late at={t3}>3</Late>
      </Chip>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VarCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard scene={scene} two />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer: three shelves ----------
const SH_Y = [290, 430, 570];
const SHELF: number[][] = [[3, 6], [1, 4], [2, 5]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const panelEnd = L(4) + 14;
  const shelfEnd = L(6) + 10;
  const tileAt = [
    [wf(scene, 1, 'three'), wf(scene, 1, 'six')],
    [wf(scene, 1, 'one'), wf(scene, 1, 'four')],
    [wf(scene, 1, 'two'), wf(scene, 1, 'five')],
  ];
  const labAt = [wf(scene, 1, 'zero'), wf(scene, 1, 'leave', 0, 0, 1) + 13, wf(scene, 1, 'two', 0, 0, 1)];
  const picks: [number, number][] = [[0, 0], [1, 1], [2, 0]];
  const rAt = wf(scene, 4, 'each');
  const redEnd = panelEnd;
  return (
    <>
      <EqSplit x={960} y={180} center size={64} end={L(2)} parts={[['\\text{remainder after } \\div', wf(scene, 0, 'remainder')], ['3', wf(scene, 0, 'three')]]} />
      {SH_Y.map((y, r) => (
        <div key={r}>
          <Win from={tileAt[r][0] - 2} to={shelfEnd}>
            <div style={{ position: 'absolute', left: 160, top: y, width: 960, height: 120, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 28, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }} />
          </Win>
          <EqSplit x={190} y={y + 24} size={62} end={shelfEnd} parts={[[<span key="a" style={{ fontWeight: 900 }}>remainder</span>, tileAt[r][0]], [<span key="b" style={{ fontWeight: 900, color: VIO }}>{r}</span>, labAt[r]]]} />
          {SHELF[r].map((n, k) => <Tile key={k} n={n} x={700 + k * 120} y={y + 15} s={90} start={tileAt[r][k]} end={shelfEnd} />)}
          <Chip x={930} y={y + 22} start={wf(scene, 5, 'two', 0, 0, 0) + 5 * r} end={shelfEnd} color={VIO} soft size={52}>2</Chip>
        </div>
      ))}
      {/* line 3: all three from one group */}
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <Win from={wf(scene, 2, 'all')} to={panelEnd}>
            <div style={{ position: 'absolute', left: 1240 + i * 130, top: 235, width: 110, height: 110, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 22 }} />
          </Win>
          {i < 2 && <Tile n={SHELF[0][i]} x={1245 + i * 130} y={240} s={100} start={wf(scene, 2, 'one group') + 3 * i} end={panelEnd} />}
        </div>
      ))}
      <Cross x={1495} y={252} start={wf(scene, 2, 'impossible')} end={panelEnd} size={80} />
      <EqSplit x={1240} y={355} size={62} end={panelEnd} parts={[[<span key="a" style={{ color: RED, fontWeight: 900 }}>only</span>, wf(scene, 2, 'only')], [<span key="b" style={{ color: RED, fontWeight: 900 }}>2</span>, wf(scene, 2, 'two')], [<span key="c" style={{ color: RED, fontWeight: 900 }}>faces</span>, wf(scene, 2, 'faces')]]} />
      {/* line 4: two from one group + one from another */}
      <Tile n={3} x={1240} y={470} s={84} start={wf(scene, 3, 'two from')} end={panelEnd} />
      <Tile n={6} x={1334} y={470} s={84} start={wf(scene, 3, 'two from') + 4} end={panelEnd} />
      <Label x={1440} y={478} center={false} start={wf(scene, 3, 'one from')} end={panelEnd} size={56}>+</Label>
      <Tile n={1} x={1490} y={470} s={84} start={wf(scene, 3, 'one from')} end={panelEnd} />
      <Cross x={1620} y={470} start={wf(scene, 3, 'leave')} end={panelEnd} size={80} />
      <Chip x={1240} y={578} start={wf(scene, 3, 'remainder')} end={panelEnd} color={RED} soft size={52}>leftover</Chip>
      <Chip x={1240} y={470} start={rAt} end={L(5) + 14} color={OK} size={52}>one from each</Chip>
      <Eq x={1240} y={590} start={wf(scene, 4, 'zero')} end={L(5) + 14} tex={T`${gc('0 + 1 + 2 = 3')}`} size={60} />
      <Eq x={1240} y={668} start={wf(scene, 3, 'zero')} end={redEnd} tex={T`${rc('0 + 0 + 1 = 1')}`} size={60} />
      {picks.map(([r, k], i) => {
        const st = rAt + 8 * i;
        const e = shelfEnd;
        if (f < st || f >= e) return null;
        return <div key={i} style={{ position: 'absolute', left: 700 + k * 120 - 11, top: SH_Y[r] + 15 - 11, width: 112, height: 112, boxSizing: 'border-box', border: `7px solid ${OK}`, borderRadius: 30, transform: `scale(${pop(f, st)})`, opacity: 1 - ease(f, e - 7, 7) }} />;
      })}
      {/* line 5: 2 x 2 x 2 */}
      <EqSplit x={1180} y={265} size={68} parts={[['2', wf(scene, 5, 'two', 0, 0, 1)], ['\\times 2', wf(scene, 5, 'two', 0, 0, 2)], ['\\times 2', wf(scene, 5, 'two', 0, 0, 3)], ['= 8', wf(scene, 5, 'eight')]]} lastColor={OK} />
      <Chip x={1180} y={400} start={wf(scene, 5, 'eight sets')} color={OK} size={64}>8 sets</Chip>
      {/* line 6: x 6 orders */}
      <EqSplit x={200} y={250} size={68} end={INF} parts={[['8 \\times 6', wf(scene, 6, 'six')], ['= 48', wf(scene, 6, 'forty-eight')]]} lastColor={VIO} />
      <Eq x={200} y={380} start={wf(scene, 6, 'rolls')} tex={'\\dfrac{48}{216}'} size={68} />
      <EqSplit x={200} y={590} size={64} parts={[['\\dfrac{48 \\div 24}{216 \\div 24}', wf(scene, 6, 'twenty-four')], ['= \\dfrac{2}{9}', wf(scene, 7, 'two') + 2]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Step: React.FC<{ y: number; start: number; end: number; num: string; children: React.ReactNode; icon: React.ReactNode }> = ({ y, start, end, num, children, icon }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 190, top: y, width: 1540, height: 190, boxSizing: 'border-box', background: '#fff', border: `5px solid ${num === '1' ? GRN : VIO}`, borderRadius: 32, display: 'flex', alignItems: 'center', gap: 36, padding: '0 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      <div style={{ width: 360, display: 'flex', justifyContent: 'center' }}>{icon}</div>
      <span><span style={{ color: num === '1' ? GRN : VIO }}>{num}.</span> {children}</span>
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const end = at(scene, 1) + 10;
  return (
    <>
      <Step y={190} num="1" start={wf(scene, 0, 'list')} end={end} icon={<div style={{ display: 'flex', gap: 8 }}><TileBox n={1} s={80} /><TileBox n={3} s={80} /><TileBox n={4} s={80} /></div>}>
        list the sets that pass every rule
      </Step>
      <Step y={440} num="2" start={wf(scene, 0, 'count')} end={end} icon={<div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900 }}>×6</div>}>
        × each set's orders
      </Step>
      <SignOff start={at(scene, 1, 0.1)} text="At game night, invent a bonus rule and list its sets. Happy puzzling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sets': Sets,
  'sol1-orders': Orders,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): three dice and the two unticked rules. No answer, no choices.
const ThumbChip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `5px solid ${VIO}`, borderRadius: 999, padding: '8px 34px 8px 20px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.14)' }}>
    <div style={{ width: 50, height: 50, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 10 }} />
    {children}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Earn the', <span key="u" style={{ color: VIO }}>Bonus?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 46 }}>
      <div style={{ display: 'flex', gap: 22 }}>
        {[1, 4, 5].map((n, i) => <DieFace key={i} n={n} s={196} style={{ transform: `rotate(${[-8, 4, -5][i]}deg)` }} />)}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
        <ThumbChip>all different</ThumbChip>
        <ThumbChip>even total</ThumbChip>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void Confetti;
void Badge;
void V;
void W;
void Strike;
void sq;
void INF;
