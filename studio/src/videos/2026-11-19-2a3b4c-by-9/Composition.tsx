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

export const SLUG = '2026-11-19-2a3b4c-by-9';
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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

// ---------- the digit strip ----------
const TILE_W = 140, TILE_H = 170, GAP = 10;
const isLetter = (t: string) => /^[A-Z?]$/.test(t);
const Strip: React.FC<{ tiles?: string[]; cx: number; y: number; scale?: number; start?: number; end?: number; over?: Record<number, [string, number, number]>; hot?: [number, number][]; shimmer?: boolean }> = ({
  tiles = ['2', 'A', '3', 'B', '4', 'C'], cx, y, scale = 1, start = 0, end = INF, over = {}, hot = [], shimmer = false,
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

// ---------- question card and the five value chips (no letters: A, B, C are the puzzle's digits) ----------
const NUM = T`2\,${A_}\,3\,${B_}\,4\,${C_}`;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; n?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In the {mk(m1, <>six-digit number <Tex tex={NUM} size={sz} /></>)}, the letters <V>A</V>, <V>B</V> and <V>C</V> are {mk(m2, 'three different digits')}. The number is {mk(m3, 'divisible by 9')}. How many such numbers are there?
    </div>
  );
};
const CHOICES = ['42', '72', '84', '90', '126'];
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
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- digit chips ----------
const DR = 32; // chip radius
const RY = (k: number) => 262 + k * 72;
const DigRow: React.FC<{ x: number; y: number; digits: number[]; starts: number[]; color: string; end?: number; red?: boolean; dim?: number }> = ({ x, y, digits, starts, color, end = INF, red = false, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {digits.map((d, i) => {
        if (f < starts[i]) return null;
        const p = pop(f, starts[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (2 * DR + 10), top: y, width: 2 * DR, height: 2 * DR, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)) * dim,
            background: red ? '#fff' : color, border: red ? `5px solid ${RED}` : 'none', color: red ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
            {d}
          </div>
        );
      })}
    </>
  );
};

const NINE = [[0, 1, 8], [0, 2, 7], [0, 3, 6], [0, 4, 5], [1, 2, 6], [1, 3, 5], [2, 3, 4]];
const EIGHTEEN = [[9, 8, 1], [9, 7, 2], [9, 6, 3], [9, 5, 4], [8, 7, 3], [8, 6, 4], [7, 6, 5]];
const GCOL = [GRN, GRN, GRN, GRN, VIO, VIO, AMB];
/** A whole list of seven digit sets, all there from `start`. */
const StaticCol: React.FC<{ x: number; sets: number[][]; start?: number; end?: number; dim?: number; glowRow?: number }> = ({ x, sets, start = 0, end = INF, dim = 1, glowRow }) => (
  <>
    {sets.map((s, k) => (
      <div key={k}>
        {glowRow === k && <div style={{ position: 'absolute', left: x - 14, top: RY(k) - 8, width: 3 * (2 * DR + 10) + 8, height: 2 * DR + 16, borderRadius: 40, border: `5px solid ${AMB}`, background: 'rgba(245,159,10,0.12)' }} />}
        <DigRow x={x} y={RY(k)} digits={s} starts={[start + k * 2, start + k * 2, start + k * 2]} color={GCOL[k]} end={end} dim={dim} />
      </div>
    ))}
  </>
);
const ColHead: React.FC<{ x: number; total: number; start: number; end?: number }> = ({ x, total, start, end = INF }) => (
  <Eq x={x} y={186} start={start} end={end} tex={T`${A_} + ${B_} + ${C_} = ${total}`} size={60} />
);

// ---------- number line ----------
const NumLine: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; start: number; ends: [number, number]; marks?: [number, number][]; end?: number }> = ({ x0, x1, y, lo, hi, start, ends, marks = [], end = INF }) => {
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
      {[lo, hi].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, ends[i], 8) }}>{v}</div>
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipAt = wf(scene, 0, 'divisible by');
  return (
    <>
      <Strip cx={800} y={300} shimmer />
      <div style={{ position: 'absolute', left: 1290, top: 322, opacity: ease(f, chipAt, 10), transform: `scale(${0.9 + 0.1 * ease(f, chipAt, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 9 ?</div>
      <Chip x={800} y={580} center start={wf(scene, 0, 'guess first')} color={VIO} size={56}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'forty two'), wf(scene, 3, 'seventy two'), wf(scene, 3, 'eighty four'), wf(scene, 3, 'ninety'), wf(scene, 3, 'one hundred twenty six')];
  return (
    <>
      <Strip cx={800 + 160 * k} y={300 - 150 * k} scale={1 - 0.28 * k} />
      <QCard y={312} w={1800} sz={50} m1={wf(scene, 1, 'six digit number')} m2={wf(scene, 2, 'three different digits')} m3={wf(scene, 2, 'divisible by nine')} />
      <ChoiceRow x={120} y={640} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const zero = wf(scene, 1, 'zero is allowed');
  return (
    <>
      <QCard w={1800} sz={40} y={150} />
      <ChoiceRow x={60} y={318} size={40} />
      <Chip x={100} y={450} start={wf(scene, 0, 'test for nine')} color={GRN} soft size={48}>Test for 9: add all the digits</Chip>
      <Chip x={100} y={545} start={wf(scene, 0, 'total must be')} color={GRN} soft size={48}>the total must be a multiple of 9</Chip>
      <Chip x={1000} y={450} start={wf(scene, 1, 'no repeats')} color={VIO} soft size={48}>different: no repeats</Chip>
      <Chip x={1000} y={545} start={zero} color={VIO} soft size={48}>zero is allowed</Chip>
      <Strip cx={1440} y={640} scale={0.6} start={zero + 4} over={{ 1: ['0', zero + 6, zero + 80] }} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={170} />
    <ChoiceRow x={60} y={510} size={44} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: totals ----------
const Totals: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const l2 = (p: string, sk = 0) => wf(scene, 1, p, sk);
  return (
    <>
      <Strip cx={960} y={135} scale={0.6} hot={[[0, wf(scene, 0, 'two three and four')], [2, wf(scene, 0, 'two three and four', 1)], [4, wf(scene, 0, 'two three and four', 3)]]} />
      {/* L1 */}
      <EqSplit x={100} y={290} parts={[[T`2 + 3 + 4 =`, wf(scene, 0, 'two three and four')], [T`9`, wf(scene, 0, 'up to nine', 2)]]} lastColor={GRN} />
      <EqSplit x={100} y={375} parts={[[T`9 + ${A_} + ${B_} + ${C_}`, wf(scene, 0, 'the letters add')]]} />
      {/* L2 */}
      <EqSplit x={100} y={500} parts={[[W('smallest:'), l2('smallest')], [T`0 + 1 + 2 =`, l2('zero plus one plus two')], [T`3`, l2('plus two three', 2)]]} />
      <EqSplit x={100} y={590} parts={[[W('biggest:'), l2('the biggest')], [T`9 + 8 + 7 =`, l2('biggest is nine', 2)], [T`24`, l2('seven twenty four', 1)]]} />
      {/* L3 */}
      <EqSplit x={960} y={290} parts={[[T`9 + 3 =`, wf(scene, 2, 'from nine plus three', 1)], [T`12`, wf(scene, 2, 'three twelve', 1)]]} />
      <EqSplit x={960} y={375} parts={[[T`9 + 24 =`, wf(scene, 2, 'to nine plus twenty four', 1)], [T`33`, wf(scene, 2, 'thirty three')]]} />
      <NumLine x0={1000} x1={1840} y={525} lo={12} hi={33} start={wf(scene, 2, 'twelve')} ends={[wf(scene, 2, 'twelve'), wf(scene, 2, 'thirty three')]}
        marks={[[18, wf(scene, 3, 'are eighteen', 1)], [27, wf(scene, 3, 'twenty seven')]]} />
      {/* L4 */}
      <EqSplit x={1180} y={615} center parts={[[T`18 - 9 =`, wf(scene, 3, 'take away')], [T`9`, wf(scene, 3, 'add to nine', 2)]]} />
      <EqSplit x={1650} y={615} center parts={[[T`27 - 9 =`, wf(scene, 3, 'take away', 0, 6)], [T`18`, wf(scene, 3, 'or eighteen', 1)]]} />
      <Chip x={1180} y={705} center start={wf(scene, 3, 'add to nine', 2, 8)} color={GRN} soft size={50}><Tex tex={T`${A_} + ${B_} + ${C_} = 9`} size={50} color={GRN} /></Chip>
      <Chip x={1650} y={705} center start={wf(scene, 3, 'or eighteen', 1, 6)} color={GRN} size={50}><Tex tex={T`A + B + C = 18`} size={50} color="#fff" /></Chip>
    </>
  );
};

// ---------- solution 1: sets that add to 9 ----------
const Nine: SceneComponent = ({ scene }) => {
  const s1 = sq(scene, 1, 'zero one eight zero two seven zero three six zero four five');
  const s2 = sq(scene, 2, 'one two six one three five', 'bigger than');
  const s3 = sq(scene, 3, 'two three four', 'only');
  const f = useCurrentFrame();
  const cnt = [wf(scene, 4, 'four plus two plus one'), wf(scene, 4, 'four plus two plus one', 2), wf(scene, 4, 'four plus two plus one', 4)];
  return (
    <>
      <Strip cx={1520} y={125} scale={0.5} />
      <ColHead x={100} total={9} start={wf(scene, 0, 'list for nine', 2)} />
      <Label x={440} y={RY(0) + 8} center={false} size={36} color={GRN} start={wf(scene, 0, 'start with zero')}>start with 0: other two add to 9</Label>
      {NINE.slice(0, 4).map((s, k) => <DigRow key={k} x={100} y={RY(k)} digits={s} starts={s1.slice(k * 3, k * 3 + 3)} color={GRN} />)}
      <Label x={440} y={RY(4) + 2} center={false} w={560} size={36} color={VIO} start={wf(scene, 2, 'start with one')}>start with 1: other two add to 8, both bigger than 1</Label>
      {NINE.slice(4, 6).map((s, k) => <DigRow key={k} x={100} y={RY(4 + k)} digits={s} starts={s2.slice(k * 3, k * 3 + 3)} color={VIO} />)}
      <Label x={440} y={RY(6) + 8} center={false} size={36} color={AMB} start={wf(scene, 3, 'start with two')}>start with 2</Label>
      <DigRow x={100} y={RY(6)} digits={NINE[6]} starts={s3} color={AMB} />
      <Card x={1130} y={RY(0) - 10} w={720} h={190} start={wf(scene, 3, 'starting with')} end={at(scene, 4)} color={RED} />
      <EqSplit x={1170} y={RY(0)} end={at(scene, 4)} parts={[[T`3 + 4 + 5 =`, wf(scene, 3, 'even three four five')], [rc('12'), wf(scene, 3, 'twelve')]]} />
      <Label x={1170} y={RY(0) + 92} center={false} size={42} color={RED} start={wf(scene, 3, 'too big')} end={at(scene, 4)}>12 &gt; 9, too big</Label>
      {[0, 1, 2].map((g) => {
        const rows = [[0, 3], [4, 5], [6, 6]][g];
        const cy = (RY(rows[0]) + RY(rows[1]) + 2 * DR) / 2 - 40;
        return (
          <div key={g} style={{ position: 'absolute', left: 1040, top: cy, width: 80, height: 80, borderRadius: '50%', background: [GRN, VIO, AMB][g], color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, cnt[g])})` }}>{[4, 2, 1][g]}</div>
        );
      })}
      <EqSplit x={1170} y={RY(4) + 20} size={76} parts={[[T`4 + 2 + 1 =`, wf(scene, 4, "that's")], [T`7`, wf(scene, 4, 'seven')], [W('sets'), wf(scene, 4, 'seven sets', 1)]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: sets that add to 18 ----------
const Eighteen: SceneComponent = ({ scene }) => {
  const e0 = sq(scene, 0, 'nine eight one nine seven two', 'add to nine');
  const e1 = sq(scene, 1, 'nine six three nine five four');
  const e2 = sq(scene, 1, 'eight seven three eight six four', 'then biggest digit eight');
  const e3 = sq(scene, 2, 'seven six five', 'only');
  const X = 1000;
  return (
    <>
      <ColHead x={100} total={9} start={0} />
      <StaticCol x={100} sets={NINE} dim={0.9} />
      <ColHead x={X} total={18} start={wf(scene, 0, 'now eighteen')} />
      <Label x={X + 270} y={RY(0) + 8} center={false} size={36} color={GRN} start={wf(scene, 0, 'biggest digit')}>biggest 9: other two add to 9</Label>
      {EIGHTEEN.slice(0, 2).map((s, k) => <DigRow key={k} x={X} y={RY(k)} digits={s} starts={e0.slice(k * 3, k * 3 + 3)} color={GRN} />)}
      {EIGHTEEN.slice(2, 4).map((s, k) => <DigRow key={k} x={X} y={RY(2 + k)} digits={s} starts={e1.slice(k * 3, k * 3 + 3)} color={GRN} />)}
      <Label x={X + 270} y={RY(4) + 8} center={false} size={36} color={VIO} start={wf(scene, 1, 'then biggest')}>biggest 8</Label>
      {EIGHTEEN.slice(4, 6).map((s, k) => <DigRow key={k} x={X} y={RY(4 + k)} digits={s} starts={e2.slice(k * 3, k * 3 + 3)} color={VIO} />)}
      <Label x={X + 270} y={RY(6) + 8} center={false} size={36} color={AMB} start={wf(scene, 2, 'biggest digit seven')}>biggest 7</Label>
      <DigRow x={X} y={RY(6)} digits={EIGHTEEN[6]} starts={e3} color={AMB} />
      {/* L3: stop at six */}
      <Card x={430} y={600} w={520} h={190} start={wf(scene, 2, 'with biggest digit six')} color={RED} />
      <EqSplit x={470} y={612} parts={[[T`6 + 5 + 4 =`, wf(scene, 2, 'six six five four', 1)], [rc('15'), wf(scene, 2, 'fifteen')]]} />
      <Label x={470} y={706} center={false} size={40} color={RED} start={wf(scene, 2, 'so we stop')}>15 &lt; 18, too small</Label>
      {/* L4 */}
      <Chip x={X + 640} y={188} start={wf(scene, 3, 'seven sets')} color={GRN} soft size={44}>7 sets</Chip>
      <EqSplit x={420} y={400} size={64} parts={[[T`7 + 7 =`, wf(scene, 3, 'seven plus seven')], [T`14`, wf(scene, 3, 'fourteen')], [W('sets'), wf(scene, 3, 'fourteen sets', 1)]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: orders ----------
const Orders: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  const orders = ['018', '081', '108', '180', '801', '810'];
  const ot = wf(scene, 1, 'three spots');
  const cs = [wf(scene, 1, 'three spots'), wf(scene, 1, 'two for the next'), wf(scene, 1, 'one for the last')];
  const tx = (i: number) => 960 - (6 * TILE_W + 5 * GAP) * 0.35 + (150 * (1 + 2 * i) + 70) * 0.7;
  return (
    <>
      <Strip cx={960} y={150} scale={0.7} />
      {/* L1: the set 0, 1, 8 */}
      <Win from={0} to={L3}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 960 - 150 + i * 110, top: 372, width: 90, height: 90, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, [wf(scene, 0, 'zero one eight'), wf(scene, 0, 'zero one eight', 1), wf(scene, 0, 'zero one eight', 2)][i])})` }}>{[0, 1, 8][i]}</div>
        ))}
        {/* L2: how many choices for each spot (under the tiles A, B, C) */}
        {[3, 2, 1].map((n, i) => (
          <div key={i} style={{ position: 'absolute', left: tx(i) - 45, top: 278, width: 90, height: 70, textAlign: 'center', fontSize: 60, fontWeight: 900, color: GRN, opacity: ease(f, cs[i], 8) }}>{n}</div>
        ))}
        {orders.map((o, i) => (
          <div key={o} style={{ position: 'absolute', left: 960 - 3 * 220 + i * 220 + 10, top: 530, width: 190, height: 84, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `5px solid ${VIO}`, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, ot + 40 + i * 12, 8), transform: `scale(${Math.min(1, pop(f, ot + 40 + i * 12))})` }}>{o}</div>
        ))}
        <EqSplit x={960} y={655} center size={76} parts={[[T`3 \times 2 \times 1 =`, wf(scene, 1, 'three times two')], [T`6`, wf(scene, 1, 'is six')]]} lastColor={GRN} />
      </Win>
      {/* L3 */}
      <EqSplit x={960} y={330} center size={110} parts={[[T`14 \times 6 =`, wf(scene, 2, 'fourteen sets')], [T`84`, wf(scene, 3, 'eighty four')]]} lastColor={OK} />
      <ChoiceRow x={190} y={680} size={60} start={L3} greenAt={end} />
      <Confetti x={1560} y={470} start={end} seed={5} />
      <Badge x={1560} y={470} value="84" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the mirror trick ----------
const Flip: React.FC<{ x: number; y: number; from: string; to: string; start: number; flipAt: number; color: string; toColor: string }> = ({ x, y, from, to, start, flipAt, color, toColor }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, flipAt, 16);
  const back = p > 0.5;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 90, height: 90, borderRadius: '50%', background: back ? toColor : color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, start))}) rotateY(${p * 180}deg)`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
      <span style={{ transform: back ? 'rotateY(180deg)' : 'none' }}>{back ? to : from}</span>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const cols = (
    <>
      <ColHead x={100} total={9} start={0} />
      <ColHead x={1000} total={18} start={0} />
    </>
  );
  const f = useCurrentFrame();
  const flipAt = [wf(scene, 1, 'nine eight one'), wf(scene, 1, 'nine eight one', 1), wf(scene, 1, 'nine eight one', 2)];
  const zeroAt = wf(scene, 1, 'zero one eight');
  return (
    <>
      {/* L1-L2 */}
      <Win from={0} to={L3}>
        {cols}
        <StaticCol x={100} sets={NINE} glowRow={f >= L2 ? 0 : undefined} />
        <StaticCol x={1000} sets={EIGHTEEN} glowRow={f >= L2 ? 0 : undefined} />
        <Eq x={440} y={RY(0) + 4} start={wf(scene, 0, 'swap every digit')} tex={T`\text{digit} \rightarrow 9 - \text{digit}`} size={54} />
        {[0, 1, 2].map((i) => (
          <Flip key={i} x={470 + i * 110} y={RY(2)} from={['0', '1', '8'][i]} to={['9', '8', '1'][i]} start={wf(scene, 1, 'zero one eight', i)} flipAt={flipAt[i]} color={VIO} toColor={GRN} />
        ))}
        <EqSplit x={440} y={RY(3) + 10} size={54} parts={[[T`0 + 1 + 8 =`, zeroAt + 10], [T`9`, wf(scene, 1, 'from nine')]]} />
        <EqSplit x={440} y={RY(4) + 10} size={54} parts={[[T`9 + 8 + 1 =`, flipAt[2] + 18], [T`18`, wf(scene, 1, 'eighteen')]]} lastColor={GRN} />
      </Win>
      {/* L3: why it works */}
      <EqSplit x={960} y={380} center size={64} parts={[[T`(9 - ${A_}) + (9 - ${B_}) + (9 - ${C_})`, wf(scene, 2, 'taken away')], [T`= 27`, wf(scene, 2, 'twenty seven')], [T`-\,9`, wf(scene, 2, 'minus')], [T`= 18`, wf(scene, 2, 'leaves')]]} end={L4} />
      {/* L4: the pairs */}
      <Win from={L4} to={L5}>
        {cols}
        <StaticCol x={100} sets={NINE} />
        <StaticCol x={1000} sets={EIGHTEEN} />
        <Label x={690} y={108} size={44} color={MET} start={wf(scene, 3, 'different digits')} end={wf(scene, 3, 'swapping twice')}>different digits stay different</Label>
        <Label x={690} y={108} size={44} color={MET} start={wf(scene, 3, 'swapping twice')}>swap twice → back to the start</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {NINE.map((_, k) => {
            const p = ease(f, wf(scene, 3, 'pair up') + k * 5, 10);
            const y = RY(k) + DR;
            return (
              <g key={k} opacity={p} stroke={GCOL[k]} strokeWidth={6} fill={GCOL[k]}>
                <line x1={430} y1={y} x2={430 + 520 * p} y2={y} />
                <polygon points={`420,${y} 446,${y - 13} 446,${y + 13}`} />
                <polygon points={`${430 + 520 * p + 10},${y} ${430 + 520 * p - 16},${y - 13} ${430 + 520 * p - 16},${y + 13}`} />
              </g>
            );
          })}
        </svg>
      </Win>
      {/* L5: when to pick it */}
      <Card x={300} y={230} w={1320} h={470} start={L5} color={VIO} />
      <Label x={960} y={270} start={L5 + 10} size={62} weight={900}>Pick this one when</Label>
      <Label x={960} y={380} start={wf(scene, 4, 'three digits')} size={60} weight={900} color={VIO}>there are 3 different digits</Label>
      <Label x={960} y={480} start={wf(scene, 4, 'two totals')} size={60} weight={900} color={VIO}>and the two totals add to 27</Label>
      <Label x={960} y={580} start={wf(scene, 4, 'like nine')} size={52} color={C.muted}>like 9 and 18</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const hdr = (val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>
  );
  const zeroA = wf(scene, 6, 'but zero');
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('42', wf(scene, 0, 'forty two'), L2)}
      {hdr('126', wf(scene, 2, 'one hundred twenty six'), L4)}
      {hdr('90', wf(scene, 4, 'ninety'), L6)}
      {hdr('72', wf(scene, 6, 'seventy two'), INF)}
      {/* 42 */}
      <EqSplit x={150} y={310} end={L2} parts={[[T`7 \text{ sets} \times 6 \text{ orders}`, wf(scene, 0, 'seven sets')], [T`= 42`, wf(scene, 0, 'six orders')]]} />
      <Chip x={150} y={460} start={wf(scene, 1, 'eighteen counts')} end={L2} color={AMB} size={50}>forgotten: the 18 sets</Chip>
      <EqSplit x={150} y={580} end={L2} parts={[[T`9 + 18 =`, wf(scene, 1, 'nine plus eighteen')], [T`27`, wf(scene, 1, 'twenty seven')]]} lastColor={OK} />
      <Label x={640} y={600} center={false} size={44} color={C.muted} start={wf(scene, 1, 'multiple of nine')} end={L2}>a multiple of 9</Label>
      {/* 126 */}
      <Chip x={150} y={310} start={wf(scene, 2, 'one more total')} end={L4} color={AMB} soft size={50}>one more total: 27</Chip>
      <EqSplit x={150} y={450} end={L4} parts={[[T`42 \times 3 = 126`, wf(scene, 2, 'forty two', 0, 0, 1)]]} />
      <Strike x={140} y={487} w={520} start={wf(scene, 3, 'out of reach')} end={L4} />
      <EqSplit x={150} y={590} end={L4} parts={[[W('max:'), wf(scene, 3, 'top out')], [T`9 + 8 + 7 =`, wf(scene, 3, 'nine plus eight plus seven')], [T`24`, wf(scene, 3, 'seven twenty four', 1)]]} />
      <Label x={880} y={595} center={false} size={44} color={RED} start={wf(scene, 3, 'out of reach')} end={L4}>27 is out of reach</Label>
      {/* 90 */}
      <EqSplit x={150} y={300} end={L6} parts={[[T`10 \times 9 = 90`, wf(scene, 4, 'ten choices')]]} />
      <Strike x={140} y={337} w={520} start={wf(scene, 5, 'no number')} end={L6} />
      <Chip x={150} y={410} start={wf(scene, 4, 'ten choices')} end={L5} color={VIO} soft size={46}>A: 10 choices</Chip>
      <Chip x={560} y={410} start={wf(scene, 4, 'nine for b')} end={L5} color={VIO} soft size={46}>B: 9</Chip>
      <Chip x={760} y={410} start={wf(scene, 4, 'forced')} end={L5} color={VIO} soft size={46}>C: forced</Chip>
      <EqSplit x={150} y={410} end={L6} parts={[[T`${A_} = 1 \quad ${B_} = 4`, wf(scene, 5, 'say a is one')]]} />
      <EqSplit x={150} y={510} end={L6} parts={[[T`1 + 4 + ${rc('4')} = 9`, wf(scene, 5, 'for nine')]]} />
      <Label x={660} y={525} center={false} size={42} color={RED} start={wf(scene, 5, 'a repeat')} end={L6}>repeat</Label>
      <EqSplit x={150} y={620} end={L6} parts={[[T`1 + 4 + ${rc('13')} = 18`, wf(scene, 5, 'for eighteen')]]} />
      <Label x={760} y={635} center={false} size={42} color={RED} start={wf(scene, 5, 'thirteen')} end={L6}>not a digit</Label>
      {/* 72 */}
      <EqSplit x={150} y={310} parts={[[T`9 \times 8 = 72`, wf(scene, 6, 'nine times eight')]]} />
      <Label x={150} y={400} center={false} size={44} color={RED} start={wf(scene, 6, 'zero kept out')}>no 0 in A or B</Label>
      <Strike x={140} y={347} w={420} start={zeroA + 10} />
      <Chip x={150} y={500} start={zeroA} color={OK} size={50}>0 is allowed</Chip>
      <Strip cx={1250} y={380} scale={0.55} start={zeroA + 8} over={{ 1: ['0', 0, INF] }} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 1, 'divisible by');
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Strip tiles={['7', 'A', '5', 'B']} cx={800} y={330} />
      <Chip x={800} y={560} center start={wf(scene, 0, 'two different digits')} color={VIO} soft size={54}>2 different digits</Chip>
      <div style={{ position: 'absolute', left: 1210, top: 350, opacity: ease(f, q, 10), transform: `scale(${0.9 + 0.1 * ease(f, q, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 9 ?</div>
      <Chip x={1380} y={560} center start={wf(scene, 1, 'how many')} color={GRN} size={54}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Strip tiles={['7', 'A', '5', 'B']} cx={640} y={330} scale={0.9} />
    <div style={{ position: 'absolute', left: 1000, top: 360, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 30px', fontSize: 80, fontWeight: 900 }}>÷ 9 ?</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 2), L5 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const RX = 960;
  return (
    <>
      {/* L1-L3 */}
      <Win from={0} to={L4}>
        <EqSplit x={100} y={290} parts={[[T`7 + 5 =`, w(0, 'seven plus five')], [T`12`, w(0, 'is twelve', 1)]]} />
        <EqSplit x={100} y={380} parts={[[W('smallest:'), w(0, 'at least')], [T`0 + 1 =`, w(0, 'zero plus one')], [T`1`, w(0, 'plus one one', 2)]]} />
        <EqSplit x={100} y={470} parts={[[W('biggest:'), w(0, 'at most')], [T`9 + 8 =`, w(0, 'nine plus eight')], [T`17`, w(0, 'seventeen')]]} />
        <EqSplit x={RX} y={290} parts={[[T`12 + 1 =`, w(1, 'thirteen', 0, -12)], [T`13`, w(1, 'thirteen')]]} />
        <EqSplit x={RX} y={380} parts={[[T`12 + 17 =`, w(1, 'twenty nine', 0, -12)], [T`29`, w(1, 'twenty nine')]]} />
        <NumLine x0={1000} x1={1840} y={540} lo={13} hi={29} start={w(1, 'the total runs')} ends={[w(1, 'thirteen'), w(1, 'twenty nine')]}
          marks={[[18, w(1, 'only eighteen', 1)], [27, w(1, 'twenty seven')]]} />
        <EqSplit x={1170} y={625} center parts={[[T`18 - 12 =`, w(1, 'take away')], [T`6`, w(1, 'add to six', 2)]]} />
        <EqSplit x={1650} y={625} center parts={[[T`27 - 12 =`, w(1, 'take away', 0, 6)], [T`15`, w(1, 'or fifteen', 1)]]} />
        <Chip x={1170} y={715} center start={w(1, 'add to six', 2, 6)} color={GRN} soft size={50}><Tex tex={T`${A_} + ${B_} = 6`} size={50} color={GRN} /></Chip>
        <Chip x={1650} y={715} center start={w(1, 'or fifteen', 1, 4)} color={GRN} size={50}><Tex tex={T`A + B = 15`} size={50} color="#fff" /></Chip>
      </Win>
      {/* L4-L5 */}
      <Win from={L4} to={INF}>
        <EqSplit x={160} y={200} parts={[[T`${A_} + ${B_} = 6`, L4 + 2]]} />
        {[[0, 6], [1, 5], [2, 4]].map((s, k) => (
          <DigRow key={k} x={170} y={300 + k * 90} digits={s} starts={sq(scene, 2, 'zero six one five two four', 'six').slice(k * 2, k * 2 + 2)} color={GRN} />
        ))}
        <DigRow x={170} y={570} digits={[3, 3]} starts={sq(scene, 2, 'three three', 'four')} color={GRN} red />
        <Strike x={160} y={595} w={160} start={wf(scene, 2, 'a repeat')} />
        <Label x={350} y={582} center={false} size={42} color={RED} start={wf(scene, 2, 'a repeat')}>repeat</Label>
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={200} parts={[[T`${A_} + ${B_} = 15`, L5 + 2]]} />
        {[[6, 9], [7, 8]].map((s, k) => (
          <DigRow key={k} x={970} y={300 + k * 90} digits={s} starts={sq(scene, 3, 'six nine seven eight', 'fifteen').slice(k * 2, k * 2 + 2)} color={VIO} />
        ))}
        <EqSplit x={960} y={520} parts={[[T`3 + 2 =`, w(3, 'three plus two')], [T`5`, w(3, 'is five')], [W('pairs'), w(3, 'pairs')]]} />
        <EqSplit x={960} y={620} size={72} parts={[[T`5 \times 2 =`, w(3, 'two orders')], [T`10`, w(4, 'ten')]]} lastColor={OK} />
        <Confetti x={1600} y={420} start={end} seed={9} />
        <Badge x={1600} y={420} value="10" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'find every')} end={L2} size={74} weight={900}>Find EVERY multiple of 9</Label>
      <Label x={960} y={350} start={wf(scene, 0, 'digit total')} end={L2} size={60} weight={800} color={C.muted}>the digit total can reach</Label>
      <Chip x={960} y={500} center start={wf(scene, 0, 'each one')} end={L2} color={GRN} size={62}>each one is a target</Chip>
      <Label x={960} y={260} start={wf(scene, 1, 'list the digit')} end={L3 + 400} size={74} weight={900} color={GRN}>List the digit sets</Label>
      <Label x={960} y={370} start={wf(scene, 1, 'for each total')} end={L3 + 400} size={60} weight={800}>for each total</Label>
      <Chip x={960} y={510} center start={wf(scene, 1, 'multiply')} end={L3 + 400} color={VIO} soft size={62}>× the number of orders</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy digit hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-totals': Totals,
  'sol1-nine': Nine,
  'sol1-eighteen': Eighteen,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the digit strip with "?" marks. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['3 Hidden', <span key="u" style={{ color: RED }}>Digits?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {['2', 'A', '3', 'B', '4', 'C'].map((t, i) => {
          const letter = isLetter(t);
          return (
            <div key={i} style={{ position: 'relative', width: 90, height: 130, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, background: letter ? VT : NEU, color: letter ? VIO : C.ink, fontStyle: letter ? 'italic' : 'normal', border: `6px solid ${letter ? VIO : '#cfd4e2'}` }}>
              {t}
            </div>
          );
        })}
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 9 ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
