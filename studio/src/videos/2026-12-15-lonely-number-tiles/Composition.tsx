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

export const SLUG = '2026-12-15-lonely-number-tiles';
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
const NEU = '#e8eaf1';
const LIT = '#d4f4e6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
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

const fr = (n: number | string, d: number | string) => T`\dfrac{${n}}{${d}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- number tiles ----------
type Fr = Record<number, number>;
const tileX = (i: number, n: number, ts: number, gap: number, cx: number) => cx - (n * ts + (n - 1) * gap) / 2 + i * (ts + gap);
const gapOf = (ts: number) => Math.max(6, Math.round(ts * 0.108));

const TileRow: React.FC<{ digits: (number | string)[]; cx: number; y: number; ts: number; start?: number; end?: number; show?: Fr; ring?: Fr; lit?: Fr; red?: Fr; grey?: Fr }> = ({
  digits, cx, y, ts, start = 0, end = INF, show = {}, ring = {}, lit = {}, red = {}, grey = {},
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gap = gapOf(ts);
  const fs = Math.max(48, Math.round(ts * 0.55));
  const n = digits.length;
  return (
    <>
      {digits.map((d, i) => {
        const sh = show[i] ?? start;
        if (f < sh) return null;
        const isRing = ring[i] !== undefined && f >= ring[i];
        const isRed = red[i] !== undefined && f >= red[i];
        const isGrey = grey[i] !== undefined && f >= grey[i];
        const isLit = lit[i] !== undefined && f >= lit[i];
        const bd = isRed ? RED : isRing ? GRN : isGrey ? '#c3c8d6' : isLit ? GRN : '#cfd4e2';
        const bg = isGrey ? '#dfe2ea' : isRed ? '#fde3e3' : isLit || isRing ? LIT : NEU;
        const halo = isRing ? 8 * ease(f, ring[i], 8) : 0;
        const pp = Math.min(1.08, pop(f, sh));
        return (
          <div key={i} style={{ position: 'absolute', left: tileX(i, n, ts, gap, cx), top: y, width: ts, height: ts, boxSizing: 'border-box', borderRadius: Math.round(ts * 0.17), background: bg, border: `${ts >= 100 ? 6 : 5}px solid ${bd}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: isGrey ? MET : isRed ? RED : C.ink,
            opacity: ease(f, sh, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pp})`, boxShadow: halo ? `0 0 0 ${halo}px rgba(12,194,129,0.32)` : 'none' }}>
            {d}
          </div>
        );
      })}
    </>
  );
};

const Bracket: React.FC<{ i: number; j: number; n: number; cx: number; y: number; ts: number; start: number; end?: number; color?: string }> = ({ i, j, n, cx, y, ts, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gap = gapOf(ts);
  const x0 = tileX(i, n, ts, gap, cx) + ts / 2;
  const x1 = tileX(j, n, ts, gap, cx) + ts / 2;
  return <div style={{ position: 'absolute', left: x0, top: y + ts + 8, width: (x1 - x0) * ease(f, start, 10), height: 26, boxSizing: 'border-box', border: `8px solid ${color}`, borderTop: 'none', borderRadius: '0 0 16px 16px', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** Empty "spots" (boxes) in a row. fill[i] = [color, label, frame]; glow[i] = frame. */
const Spots: React.FC<{ x: number; y: number; n: number; ts: number; gap?: number; start?: number; end?: number; fill?: Record<number, [string, string, number]>; glow?: Fr }> = ({
  x, y, n, ts, gap = 10, start = 0, end = INF, fill = {}, glow = {},
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => {
        const fl = fill[i] && f >= fill[i][2] ? fill[i] : null;
        const gl = glow[i] !== undefined && f >= glow[i];
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (ts + gap), top: y, width: ts, height: ts, boxSizing: 'border-box', borderRadius: Math.round(ts * 0.17), background: fl ? fl[0] : gl ? 'rgba(245,159,10,0.18)' : '#fff', border: `5px ${fl || gl ? 'solid' : 'dashed'} ${fl ? '#fff' : gl ? AMB : '#b7bdce'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: '#fff', boxShadow: gl ? `0 0 ${14 + 6 * Math.sin(f / 5)}px ${AMB}` : 'none' }}>
            {fl ? fl[1] : ''}
          </div>
        );
      })}
    </div>
  );
};

/** One pair bracket sliding over the spots, one spot at a time, with ghosts behind and a counter. */
const PairSlide: React.FC<{ x: number; y: number; n: number; ts: number; gap?: number; start: number; step: number; end?: number }> = ({ x, y, n, ts, gap = 10, start, step, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = Math.min(n - 2, Math.floor((f - start) / step));
  const box = (j: number, ghost: boolean) => (
    <div key={j} style={{ position: 'absolute', left: x + j * (ts + gap) - 8, top: y - 8, width: 2 * ts + gap + 16, height: ts + 16, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${VIO}`, opacity: ghost ? 0.2 : 1, background: ghost ? 'transparent' : 'rgba(123,97,255,0.14)' }} />
  );
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: k }, (_, j) => box(j, true))}
      {box(k, false)}
      <div style={{ position: 'absolute', left: x, top: y + ts + 24, fontSize: 56, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>× {k + 1}</div>
    </div>
  );
};

// ---------- question card and the five choices ----------
const CH: [number, number][] = [[154, 45], [56, 9], [94, 15], [296, 45], [304, 45]];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; sz: number; pulses?: number[]; start?: number; end?: number; hi?: [number, number]; greenAt?: number }> = ({
  x, y, sz, pulses = [], start = 0, end = INF, hi, greenAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([n, d], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const bad = hi && hi[0] === i && f >= hi[1];
        const gp = green ? Math.max(1, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : bad ? '#fde3e3' : C.card, color: green ? '#fff' : C.ink,
            border: `5px solid ${green ? OK : bad ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp) * (green ? 1.1 : 1)})` }}>
            <span style={{ color: green ? '#fff' : bad ? RED : VIO, fontWeight: 900 }}>{LET[i]}</span>
            <Tex tex={fr(n, d)} size={sz} color={green ? '#fff' : bad ? RED : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; d?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, d = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, d, 8) }}>
      The numbers {mk(m1, '1 to 10')} are put in a row in {mk(m2, 'random order')}. A number is {mk(m3, 'lonely if no number next to it differs from it by 1')}. What is the {mk(m4, 'expected number')} of lonely numbers?
    </div>
  );
};

const OSW = [2, 4, 6, 8, 10, 1, 3, 5, 7, 9];
const RND = [7, 2, 4, 5, 9, 1, 10, 3, 8, 6];
const ONE10 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = wf(scene, 0, 'is lonely');
  const ring: Fr = {};
  OSW.forEach((_, i) => { ring[i] = s + i * 2; });
  return (
    <>
      <Label x={960} y={250} start={0} size={60} color={VIO}>Benedict's row</Label>
      <TileRow digits={OSW} cx={960} y={380} ts={130} ring={ring} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 12);
  const ring: Fr = {};
  OSW.forEach((_, i) => { ring[i] = 0; });
  const pulses = [wf(scene, 4, 'one hundred fifty-four'), wf(scene, 4, 'fifty-six'), wf(scene, 4, 'ninety-four'), wf(scene, 5, 'two hundred ninety-six'), wf(scene, 5, 'three hundred four')];
  return (
    <>
      <TileRow digits={OSW} cx={960} y={380 - 245 * k} ts={Math.round(130 - 46 * k)} ring={ring} />
      <QCard y={250} w={1800} sz={50} d={10} m1={wf(scene, 1, 'one to ten')} m2={wf(scene, 1, 'random order')} m3={wf(scene, 2, 'lonely')} m4={wf(scene, 3, 'expected number')} />
      <ChoiceRow x={150} y={610} sz={60} pulses={pulses} start={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const seq = sq(scene, 0, 'two four six eight ten one three five seven nine', 'goes');
  const lit: Fr = {};
  seq.forEach((v, i) => { lit[i] = v; });
  const four5 = wf(scene, 1, 'four next to five');
  return (
    <>
      <Chip x={60} y={125} start={0} color={VIO} soft size={48}>Expected number of lonely numbers?</Chip>
      <TileRow digits={OSW} cx={960} y={215} ts={110} lit={lit} />
      <Label x={960} y={338} start={wf(scene, 0, 'no neighbors')} color={MET} size={48}>10 − 1 = 9</Label>
      <Chip x={960} y={425} center start={wf(scene, 0, 'no neighbors', 2)} end={L2} color={GRN} soft size={48}>no neighbors differ by 1</Chip>
      <Label x={960} y={490} start={wf(scene, 1, 'random row')} size={48} color={VIO}>a random row</Label>
      <TileRow digits={RND} cx={960} y={560} ts={110} start={wf(scene, 1, 'random row')} grey={{ 2: wf(scene, 1, 'neither'), 3: wf(scene, 1, 'neither') }} />
      <Bracket i={2} j={3} n={10} cx={960} y={560} ts={110} start={four5 + 14} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={40} y={560} sz={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: plan ----------
const MINI = [
  [3, 7, 1, 9, 5, 2, 8, 4, 10, 6], [6, 1, 8, 3, 10, 4, 9, 2, 7, 5], [9, 5, 2, 10, 7, 1, 4, 8, 3, 6], [4, 8, 6, 1, 3, 9, 10, 5, 2, 7],
  [10, 2, 5, 7, 4, 6, 1, 3, 9, 8], [1, 9, 3, 6, 8, 2, 5, 10, 4, 7], [8, 4, 10, 2, 9, 3, 7, 1, 6, 5],
];
const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const allRows = wf(scene, 0, 'all rows');
  const chanceS = wf(scene, 1, 'find each');
  return (
    <>
      {/* L1 */}
      <Label x={960} y={150} start={wf(scene, 0, 'average')} end={L2} size={56}>the average over all rows</Label>
      <Win from={allRows} to={L2}>
        {MINI.map((row, r) => (
          <div key={r} style={{ position: 'absolute', left: 960 - 280, top: 245 + r * 50, display: 'flex', gap: 6, opacity: ease(f, allRows + r * 4, 8) }}>
            {row.map((v, i) => <div key={i} style={{ width: 50, height: 38, borderRadius: 8, background: [LIT, '#e3defc', '#fde3e3', NEU][(v + r) % 4], border: '3px solid #cfd4e2' }} />)}
          </div>
        ))}
      </Win>
      <Eq x={960} y={620} center start={wf(scene, 0, 'over three')} end={L2} size={84} tex={T`10! = 3{,}628{,}800 \text{ rows}`} />
      <Chip x={960} y={740} center start={wf(scene, 0, 'million')} end={L2} color={VIO} soft size={56}>over 3 million</Chip>
      {/* L2 */}
      <Label x={960} y={250} start={chanceS} size={56}>each number's chance of being lonely</Label>
      {ONE10.map((d, i) => {
        const x0 = 960 - (10 * 90 + 9 * 50) / 2 + i * 140;
        const s = chanceS + 8 + i * 5;
        return (
          <div key={i}>
            <TileRow digits={[d]} cx={x0 + 45} y={365} ts={90} start={s} ring={{ 0: s }} />
            {i < 9 && <Label x={x0 + 115} y={370} start={s + 3} size={64} color={C.ink}>+</Label>}
          </div>
        );
      })}
      <Chip x={960} y={560} center start={wf(scene, 1, 'still works')} color={VIO} soft size={52}>still works when they're linked</Chip>
    </>
  );
};

// ---------- solution 1: the two ends ----------
const Ends: SceneComponent = ({ scene }) => {
  const RX = 1000;
  const SX = 70, SY = 400, TS = 80;
  const chosenEnd = wf(scene, 1, 'nine of them');
  const s1 = wf(scene, 1, 'one', 0, 0); // "for one"
  const s2 = wf(scene, 1, 'and two');
  return (
    <>
      {/* L1: tile 1 and its danger tile 2 */}
      <TileRow digits={[1]} cx={130} y={150} ts={110} start={wf(scene, 0, 'number one')} ring={{ 0: wf(scene, 0, 'number one') }} />
      <TileRow digits={[2]} cx={290} y={150} ts={110} start={wf(scene, 0, 'number two')} red={{ 0: wf(scene, 0, 'number two') }} />
      <Label x={290} y={275} start={wf(scene, 0, 'number two')} size={48} color={RED}>danger</Label>
      {/* L2: spots */}
      <Spots x={SX} y={SY} n={10} ts={TS} start={at(scene, 1)} end={INF}
        fill={{ 2: [GRN, '1', s1], 7: [RED, '2', s2] }} />
      <Eq x={RX} y={115} start={s2 + 4} tex={T`10 \times 9 = 90`} />
      <EqSplit x={RX} y={195} parts={[[T`90 \div 2 =`, s2 + 14], [T`45`, wf(scene, 1, 'forty-five')]]} />
      <PairSlide x={SX} y={SY} n={10} ts={TS} start={chosenEnd} step={5} />
      {/* L3 */}
      <EqSplit x={RX} y={285} parts={[[fr(9, 45) + ' =', wf(scene, 2, 'nine')], [fr(1, 5), wf(scene, 2, 'one over five')]]} lastColor={GRN} />
      {/* L4 */}
      <Chip x={1500} y={490} start={wf(scene, 3, 'number one')} color={GRN} soft size={48}>1 is lonely</Chip>
      <EqSplit x={RX} y={455} parts={[[T`1 - \dfrac15 =`, wf(scene, 3, 'lonely')], [fr(4, 5), wf(scene, 3, 'four over five')]]} lastColor={GRN} />
      <Card x={RX - 30} y={635} w={880} h={195} start={wf(scene, 3, 'ten')} color={GRN} />
      <TileRow digits={[10]} cx={RX + 60} y={680} ts={100} start={wf(scene, 3, 'ten')} ring={{ 0: wf(scene, 3, 'ten') }} />
      <EqSplit x={RX + 150} y={665} parts={[[T`\rightarrow ${fr(4, 5)}`, wf(scene, 3, 'same way')]]} lastColor={GRN} />
      <TileRow digits={[9]} cx={RX + 700} y={680} ts={100} start={wf(scene, 3, 'nine')} red={{ 0: wf(scene, 3, 'nine') }} />
      <Label x={RX + 700} y={785} start={wf(scene, 3, 'danger')} size={48} color={RED}>danger</Label>
    </>
  );
};

// ---------- solution 1: a middle number ----------
const Middle: SceneComponent = ({ scene }) => {
  const L7 = at(scene, 6);
  const colEnd = L7 + 55;
  const LX = 100, RX = 1000;
  const BANK = [1, 2, 3, 4, 6, 7, 8, 9, 10];
  const bankShow: Fr = {};
  const nine = wf(scene, 2, 'other nine');
  BANK.forEach((_, i) => { bankShow[i] = nine + i * 3; });
  const safe = wf(scene, 2, 'seven of them');
  const bankLit: Fr = {};
  BANK.forEach((d, i) => { if (d !== 4 && d !== 6) bankLit[i] = safe; });
  const bankRed: Fr = { 3: nine, 4: nine };
  return (
    <>
      {/* header: tile 5 with its two dangers */}
      <TileRow digits={ONE10} cx={960} y={135} ts={84} ring={{ 4: wf(scene, 0, 'five') }} red={{ 3: wf(scene, 0, 'four and six'), 5: wf(scene, 0, 'four and six', 2) }} />
      <Chip x={1450} y={147} start={wf(scene, 0, 'two dangers')} end={colEnd} color={RED} soft size={48}>2 dangers</Chip>
      <Win from={0} to={colEnd}>
        {/* left: at an end */}
        <Label x={LX} y={250} center={false} start={wf(scene, 1, 'first case')} size={52} color={GRN}>5 at an end</Label>
        <Spots x={LX} y={330} n={10} ts={64} gap={8} start={wf(scene, 1, 'first case')} glow={{ 0: wf(scene, 1, 'two spots'), 9: wf(scene, 1, 'two spots') }} />
        <EqSplit x={LX} y={415} parts={[[fr(2, 10) + ' =', wf(scene, 1, 'two spots')], [fr(1, 5), wf(scene, 1, 'one over five')]]} lastColor={GRN} />
        <TileRow digits={[5, '?']} cx={LX + 80} y={565} ts={72} start={wf(scene, 2, 'five has one neighbor')} ring={{ 0: 0 }} />
        <EqSplit x={LX + 330} y={545} parts={[[fr(7, 9), wf(scene, 2, 'seven over nine')]]} lastColor={GRN} />
        <TileRow digits={BANK} cx={LX + 358} y={710} ts={72} show={bankShow} red={bankRed} lit={bankLit} />
        {/* right: inside */}
        <Label x={RX} y={250} center={false} start={wf(scene, 3, 'second case')} size={52} color={VIO}>5 inside</Label>
        <TileRow digits={['?', 5, '?']} cx={RX + 120} y={320} ts={72} start={wf(scene, 3, 'lands inside')} ring={{ 1: 0 }} />
        <EqSplit x={RX} y={400} parts={[[fr(4, 5), wf(scene, 3, 'four over five')]]} lastColor={VIO} />
        <EqSplit x={RX + 190} y={415} parts={[[T`9 \times 8 \div 2 =`, wf(scene, 4, 'pair from')], [T`36`, wf(scene, 4, 'thirty-six')]]} />
        <EqSplit x={RX + 190} y={545} parts={[[T`7 \times 6 \div 2 =`, wf(scene, 5, 'both must')], [T`21`, wf(scene, 5, 'twenty-one')]]} />
        <EqSplit x={RX + 190} y={640} parts={[[fr(21, 36) + ' =', wf(scene, 5, 'twenty-one over', 0, 0)], [fr(7, 12), wf(scene, 5, 'seven over twelve')]]} lastColor={VIO} />
      </Win>
      {/* L7-L8: the tree */}
      <Win from={L7 + 50} to={INF}>
        <TileRow digits={[5]} cx={150} y={440} ts={110} start={L7 + 50} ring={{ 0: 0 }} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={230} y1={470} x2={600} y2={330} stroke={MET} strokeWidth={6} strokeLinecap="round" />
          <line x1={230} y1={530} x2={600} y2={690} stroke={MET} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <Label x={100} y={205} center={false} start={wf(scene, 6, 'one over five')} size={48} color={GRN}>at an end</Label>
        <Eq x={290} y={265} start={wf(scene, 6, 'one over five')} tex={fr(1, 5)} color={GRN} />
        <Label x={290} y={775} center={false} start={wf(scene, 6, 'four over five')} size={48} color={VIO}>inside</Label>
        <Eq x={290} y={610} start={wf(scene, 6, 'four over five')} tex={fr(4, 5)} color={VIO} />
        <Eq x={640} y={290} start={wf(scene, 6, 'seven over nine')} tex={fr(7, 9)} color={GRN} />
        <Eq x={640} y={640} start={wf(scene, 6, 'seven over twelve')} tex={fr(7, 12)} color={VIO} />
      </Win>
      <EqSplit x={RX + 100} y={270} parts={[[T`${fr(1, 5)} \times ${fr(7, 9)} =`, wf(scene, 6, 'times')], [fr(7, 45), wf(scene, 7, 'seven over forty-five')]]} lastColor={GRN} />
      <EqSplit x={RX + 100} y={440} parts={[[T`${fr(4, 5)} \times ${fr(7, 12)} =`, wf(scene, 6, 'times', 0, 0, 1)], [fr(21, 45), wf(scene, 7, 'twenty-one over forty-five')]]} lastColor={VIO} />
      <EqSplit x={RX + 20} y={640} size={56} parts={[[T`${fr(7, 45)} + ${fr(21, 45)} =`, wf(scene, 7, 'plus')], [fr(28, 45), wf(scene, 7, 'twenty-eight')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: the total ----------
const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const TS = 110, GP = 30, CX = 960;
  const px = (i: number) => tileX(i, 10, TS, GP, CX) + TS / 2;
  const s1 = wf(scene, 0, 'share');
  const s2 = wf(scene, 0, 'four over five');
  return (
    <>
      <TileRow digits={ONE10} cx={CX} y={115} ts={TS} />
      {ONE10.map((_, i) => {
        const ends = i === 0 || i === 9;
        return <Eq key={i} x={px(i)} y={235} center start={ends ? s2 : s1 + i * 3} end={L3} tex={ends ? fr(4, 5) : fr(28, 45)} size={56} color={ends ? GRN : VIO} />;
      })}
      <EqSplit x={CX} y={420} center end={L3} parts={[[T`${fr(4, 5)} \times 2`, wf(scene, 0, 'twice')], [T`+`, wf(scene, 0, 'plus')], [T`${fr(28, 45)} \times 8`, wf(scene, 0, 'eight')]]} />
      <EqSplit x={150} y={620} end={L3} parts={[[T`${fr(4, 5)} \times 2 =`, wf(scene, 1, 'seventy-two') - 20], [fr(72, 45), wf(scene, 1, 'seventy-two')]]} />
      <EqSplit x={1000} y={620} end={L3} parts={[[T`${fr(28, 45)} \times 8 =`, wf(scene, 1, 'plus') + 4], [fr(224, 45), wf(scene, 1, 'two hundred twenty-four')]]} />
      <Win from={L3} to={INF}>
        <Eq x={960} y={285} center start={L3 + 2} tex={fr(296, 45)} size={120} color={OK} />
      </Win>
      <ChoiceRow x={150} y={675} sz={56} start={L3} greenAt={end} />
      <Confetti x={1560} y={430} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: add the dangers, fix the double count ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const c1 = { x: 800, y: 500 }, c2 = { x: 1120, y: 500 }, R = 300;
  const leftOn = wf(scene, 0, 'four'), rightOn = wf(scene, 0, 'six');
  const lens = wf(scene, 1, 'counts');
  const r1 = sq(scene, 1, 'four five six');
  const r2 = sq(scene, 1, 'six five four', 'or');
  const show1: Fr = { 0: r1[0], 1: r1[1], 2: r1[2] };
  const show2: Fr = { 0: r2[0], 1: r2[1], 2: r2[2] };
  return (
    <>
      <Win from={0} to={L3}>
        <TileRow digits={[5]} cx={960} y={105} ts={90} start={wf(scene, 0, 'five')} ring={{ 0: 0 }} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <defs>
            <clipPath id="cl"><circle cx={c1.x} cy={c1.y} r={R} /></clipPath>
          </defs>
          <circle cx={c1.x} cy={c1.y} r={R} fill="rgba(239,67,67,0.10)" stroke={RED} strokeWidth={6} opacity={ease(f, leftOn, 14)} />
          <circle cx={c2.x} cy={c2.y} r={R} fill="rgba(123,97,255,0.12)" stroke={VIO} strokeWidth={6} opacity={ease(f, rightOn, 14)} />
          <circle cx={c2.x} cy={c2.y} r={R} fill="rgba(245,159,10,0.38)" clipPath="url(#cl)" opacity={ease(f, lens, 12)} />
        </svg>
        <Label x={640} y={410} start={leftOn} size={48} color={RED}>next to 4</Label>
        <Label x={1280} y={410} start={rightOn} size={48} color={VIO}>next to 6</Label>
        <Eq x={640} y={500} center start={wf(scene, 0, 'one')} tex={fr(1, 5)} color={RED} />
        <Eq x={1280} y={500} center start={wf(scene, 0, 'one')} tex={fr(1, 5)} color={VIO} />
        <TileRow digits={[4, 5, 6]} cx={960} y={440} ts={80} show={show1} start={r1[0]} />
        <TileRow digits={[6, 5, 4]} cx={960} y={560} ts={80} show={show2} start={r2[0]} />
      </Win>
      {/* L3 */}
      <Win from={L3} to={L5}>
        <TileRow digits={[5]} cx={200} y={150} ts={90} start={L3} ring={{ 0: 0 }} />
        <EqSplit x={400} y={170} parts={[[W('5 inside:'), wf(scene, 2, 'inside')], [fr(4, 5), wf(scene, 2, 'four over five')]]} lastColor={VIO} />
        <EqSplit x={400} y={340} parts={[[W('neighbors exactly 4 and 6:'), wf(scene, 2, 'exactly four')], [fr(1, 36), wf(scene, 2, 'one pair')]]} lastColor={VIO} />
        <EqSplit x={400} y={540} end={L5} parts={[[T`${fr(4, 5)} \times ${fr(1, 36)} =`, wf(scene, 3, 'four over five times')], [fr(1, 45), wf(scene, 3, 'is one')]]} lastColor={AMB} />
        <Chip x={1200} y={555} start={wf(scene, 3, 'is one')} color={AMB} soft size={48}>both at once</Chip>
      </Win>
      {/* L5 */}
      <Win from={L5} to={L7}>
        <EqSplit x={200} y={220} parts={[[fr(1, 5), wf(scene, 4, 'chance one over five', 1)], [T`+ ${fr(1, 5)}`, wf(scene, 4, 'plus')], [T`- ${fr(1, 45)}`, wf(scene, 4, 'minus')]]} end={L7} />
        <EqSplit x={200} y={400} parts={[[T`= ${fr(17, 45)}`, wf(scene, 4, 'seventeen')]]} lastColor={RED} end={L7} />
        <Chip x={720} y={440} start={wf(scene, 4, 'seventeen')} color={RED} soft size={48}>not lonely</Chip>
        <EqSplit x={200} y={600} end={L7} parts={[[T`${fr('45 - 17', 45)} =`, wf(scene, 5, 'forty-five minus')], [fr(28, 45), wf(scene, 5, 'twenty-eight')]]} lastColor={OK} />
        <Card x={960} y={540} w={780} h={190} start={wf(scene, 5, 'matches')} color={OK} />
        <Label x={1000} y={590} center={false} start={wf(scene, 5, 'matches')} size={48} color={C.muted}>Solution 1 said</Label>
        <Eq x={1460} y={550} start={wf(scene, 5, 'matches')} tex={fr(28, 45)} color={OK} size={64} />
        <Chip x={1350} y={752} center start={wf(scene, 5, 'matches')} color={OK} size={52}>matches!</Chip>
      </Win>
      {/* L7 */}
      <Card x={300} y={230} w={1320} h={280} start={L7} color={VIO} />
      <Label x={960} y={290} start={wf(scene, 6, 'pick this')} size={60} weight={900}>Add the dangers,</Label>
      <Label x={960} y={400} start={wf(scene, 6, 'then fix')} size={60} weight={900} color={VIO}>then fix the double count.</Label>
    </>
  );
};
const W = (t: string) => <span>{t}</span>;

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const TS = 96;
  const cut = wf(scene, 1, 'but one and ten');
  const LB = wf(scene, 1, 'fifty-six');
  return (
    <>
      <Card x={60} y={150} w={1800} h={520} start={0} />
      <ChoiceRow x={150} y={695} sz={52} hi={[0, 0]} end={LB} />
      <ChoiceRow x={150} y={695} sz={52} hi={[1, LB]} start={LB} end={L2} />
      <ChoiceRow x={150} y={695} sz={52} hi={[2, L2]} start={L2} end={L3} />
      <ChoiceRow x={150} y={695} sz={52} hi={[4, L3]} start={L3} />
      {/* A */}
      <Eq x={130} y={185} start={wf(scene, 0, 'one hundred fifty-four')} end={LB} tex={fr(154, 45)} color={RED} size={72} />
      <Label x={420} y={205} center={false} start={wf(scene, 0, 'counts')} end={LB} size={52} color={RED}>counts the NOT lonely</Label>
      <EqSplit x={130} y={400} end={LB} parts={[[T`${fr(154, 45)} +`, wf(scene, 0, 'plus')], [fr(296, 45), wf(scene, 0, 'our answer')], [T`= 10`, wf(scene, 0, 'ten')]]} lastColor={RED} />
      {/* B */}
      <Win from={LB} to={L2}>
        <Eq x={130} y={185} start={wf(scene, 1, 'fifty-six')} tex={fr(56, 9)} color={RED} size={72} />
        {ONE10.map((d, i) => {
          const x0 = tileX(i, 10, TS, 40, 960);
          const s = wf(scene, 1, 'two dangers') + i * 2;
          return (
            <div key={d}>
              <TileRow digits={[d]} cx={x0 + TS / 2} y={340} ts={TS} start={wf(scene, 1, 'ten numbers')} />
              {[0, 1].map((side) => {
                const outer = (i === 0 && side === 0) || (i === 9 && side === 1);
                const c = cut + (i === 0 ? 0 : 14);
                const sx = side === 0 ? x0 - 26 : x0 + TS + 6;
                return (
                  <div key={side}>
                    <div style={{ position: 'absolute', left: sx, top: 340 + TS / 2 - 10, width: 20, height: 20, borderRadius: '50%', background: RED, opacity: ease(f, s, 8) * (outer && f >= c ? 0.2 : 1) }} />
                    {outer && <Strike x={sx - 8} y={340 + TS / 2 - 5} w={36} start={c} />}
                  </div>
                );
              })}
            </div>
          );
        })}
        <Label x={960} y={500} start={cut} size={52} color={RED}>1 and 10 have only one danger</Label>
      </Win>
      {/* C */}
      <Win from={L2} to={L3}>
        <Eq x={130} y={185} start={wf(scene, 2, 'ninety-four')} tex={fr(94, 15)} color={RED} size={72} />
        <TileRow digits={[5]} cx={560} y={200} ts={90} start={wf(scene, 2, 'five')} ring={{ 0: 0 }} />
        <Chip x={650} y={212} start={wf(scene, 2, 'five')} color={GRN} soft size={48}>at an end</Chip>
        <Strike x={645} y={242} w={290} start={wf(scene, 2, 'at an end')} />
        <Chip x={1010} y={212} start={wf(scene, 2, 'five')} color={VIO} soft size={48}>inside</Chip>
        {[2, 3, 4, 5, 6, 7, 8, 9].map((d, i) => {
          const s = wf(scene, 2, 'seven over twelve') + i * 4;
          const x0 = tileX(i, 8, 140, 14, 960);
          return (
            <div key={d}>
              <TileRow digits={[d]} cx={x0 + 70} y={420} ts={90} start={s - 4} />
              <Eq x={x0 + 70} y={515} center start={s} tex={fr(7, 12)} size={56} color={RED} />
            </div>
          );
        })}
      </Win>
      {/* E */}
      <Win from={L3} to={L4}>
        <Eq x={130} y={185} start={wf(scene, 3, 'three hundred four')} tex={fr(304, 45)} color={RED} size={72} />
        <EqSplit x={130} y={400} parts={[[W('1 next to 2:'), wf(scene, 3, 'says')], [fr(1, 9), wf(scene, 3, 'one over nine', 1)]]} lastColor={RED} size={72} />
      </Win>
      <Win from={L4} to={INF}>
        <Label x={440} y={180} start={wf(scene, 4, 'only true')} size={52} color={C.muted}>at an end</Label>
        <TileRow digits={[1, '?']} cx={440} y={270} ts={110} start={wf(scene, 4, 'only true')} ring={{ 0: 0 }} />
        <Eq x={440} y={430} center start={wf(scene, 4, 'at an end')} tex={fr(1, 9)} color={MET} />
        <Label x={440} y={610} start={wf(scene, 4, 'at an end')} size={48} color={MET}>true here</Label>
        <Label x={1330} y={180} start={wf(scene, 4, 'inside')} size={52} color={VIO}>inside</Label>
        <TileRow digits={['?', 1, '?']} cx={1330} y={270} ts={110} start={wf(scene, 4, 'inside')} ring={{ 1: 0 }} />
        <Eq x={1180} y={430} center start={wf(scene, 4, 'two over nine')} tex={fr(2, 9)} color={VIO} />
        <Eq x={1560} y={430} center start={wf(scene, 4, 'one over five')} tex={fr(1, 5)} color={OK} size={72} />
        <Label x={1560} y={610} start={wf(scene, 4, 'one over five')} size={48} color={OK}>overall</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const SIX = [3, 6, 1, 4, 2, 5];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, "what's");
  return (
    <>
      <Chip x={60} y={125} start={0} color={GRN} size={52}>Your turn!</Chip>
      <TileRow digits={SIX} cx={960} y={260} ts={130} start={wf(scene, 0, 'shuffle')} />
      <div style={{ position: 'absolute', left: 260, top: 500, width: 1400, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', fontSize: 50, fontWeight: 700, lineHeight: 1.35, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, q, 10) }}>
        Numbers 1 to 6 in a random row. Expected number of lonely numbers?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={52}>Your turn!</Chip>
    <TileRow digits={SIX} cx={640} y={240} ts={100} start={0} />
    <div style={{ position: 'absolute', left: 60, top: 400, width: 1140, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', fontSize: 50, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Numbers 1 to 6 in a random row. Expected number of lonely numbers?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const SX = 100, SY = 330;
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L2}>
        <Spots x={SX} y={SY} n={6} ts={84} start={0} end={L2} />
        <PairSlide x={SX} y={SY} n={6} ts={84} start={w(0, 'five over fifteen')} step={8} end={L2} />
        <EqSplit x={1000} y={150} parts={[[T`\binom{6}{2} =`, w(0, 'chance')], [T`15`, w(0, 'fifteen')]]} />
        <EqSplit x={1000} y={260} parts={[[fr(5, 15) + ' =', w(0, 'five over fifteen')], [fr(1, 3), w(0, 'one over three')]]} lastColor={GRN} />
        <EqSplit x={1000} y={430} parts={[[T`1 - ${fr(1, 3)} =`, w(0, 'so one and six')], [fr(2, 3), w(0, 'two over three')]]} lastColor={OK} />
        <TileRow digits={[1, 6]} cx={1150} y={620} ts={110} start={w(0, 'so one and six')} ring={{ 0: 0, 1: 0 }} />
      </Win>
      {/* L2-L3 */}
      <Win from={L2} to={L4}>
        <TileRow digits={[2, 3, 4, 5]} cx={960} y={125} ts={84} start={L2} ring={{ 0: w(1, 'two through five'), 1: w(1, 'two through five', 1), 2: w(1, 'two through five', 2), 3: w(1, 'two through five', 2) }} />
        <Label x={100} y={275} center={false} start={w(1, 'at an end')} size={48} color={GRN}>end</Label>
        <EqSplit x={270} y={255} parts={[[fr(1, 3) + T` \times`, w(1, 'one over three')], [fr(3, 5) + ' =', w(1, 'three of five')], [fr(1, 5), w(1, 'one over five')]]} lastColor={GRN} />
        <Label x={100} y={445} center={false} start={w(2, 'inside')} size={48} color={VIO}>inside</Label>
        <EqSplit x={270} y={425} parts={[[fr(2, 3) + T` \times`, w(2, 'two over three')], [fr(3, 10) + ' =', w(2, 'of ten')], [fr(1, 5), w(2, 'one over five')]]} lastColor={VIO} />
        <EqSplit x={270} y={605} parts={[[fr(1, 5) + ' + ' + fr(1, 5) + ' =', w(2, 'again')], [fr(2, 5), w(2, 'two over five')]]} lastColor={OK} />
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        <EqSplit x={300} y={160} parts={[[fr(2, 3) + ' + ' + fr(2, 3) + ' =', w(3, 'four over three') - 25], [fr(4, 3), w(3, 'four over three')]]} lastColor={GRN} />
        <TileRow digits={[1, 6]} cx={1450} y={170} ts={90} start={w(3, 'four over three') - 25} ring={{ 0: 0, 1: 0 }} />
        <EqSplit x={300} y={330} parts={[[fr(4, 3) + ' =', w(3, 'four over three')], [fr(20, 15), w(3, 'twenty over fifteen')]]} lastColor={GRN} />
        <EqSplit x={300} y={500} parts={[[fr(2, 5) + T` \times 4 =`, w(3, 'four times two')], [fr(24, 15), w(3, 'twenty-four over fifteen')]]} lastColor={VIO} />
      </Win>
      {/* L5 */}
      <Eq x={960} y={250} center start={L5 + 2} tex={fr(44, 15)} size={170} color={OK} />
      <Confetti x={1500} y={420} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const chStart = wf(scene, 0, 'chance');
  return (
    <>
      <Win from={0} to={L2 + 20}>
        <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, boxSizing: 'border-box', background: C.card, border: `5px solid ${VIO}`, borderRadius: 28, padding: '14px 40px', fontSize: 50, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <span style={{ color: VIO, fontWeight: 900 }}>Expected count</span> = add each item's own chance (they can depend on each other). Split by <b>end</b> or <b>inside</b> when the neighbors change.
        </div>
        <TileRow digits={ONE10} cx={960} y={430} ts={90} start={wf(scene, 0, 'add up')} />
        {ONE10.map((_, i) => {
          const ends = i === 0 || i === 9;
          return <Eq key={i} x={tileX(i, 10, 90, 36, 960) + 45} y={545} center start={chStart + i * 3} tex={ends ? fr(4, 5) : fr(28, 45)} size={56} color={ends ? GRN : VIO} />;
        })}
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Lay out number cards tonight. Talk soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-plan': Plan,
  'sol1-ends': Ends,
  'sol1-middle': Middle,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a shuffled row of ten tiles with one touching pair. No fraction, no choices, no answer.
export const Thumb: React.FC = () => {
  const ts = 112;
  const mini = (arr: number[], base: number, rings: number[], bracket?: [number, number]) => (
    <div style={{ position: 'relative', width: 5 * ts + 4 * 10, height: ts + 40 }}>
      {arr.map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: i * (ts + 10), top: 0, width: ts, height: ts, boxSizing: 'border-box', borderRadius: 20, background: rings.includes(base + i) ? LIT : NEU, border: `7px solid ${rings.includes(base + i) ? GRN : '#cfd4e2'}`,
          boxShadow: rings.includes(base + i) ? '0 0 0 9px rgba(12,194,129,0.3)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900 }}>{d}</div>
      ))}
      {bracket && <div style={{ position: 'absolute', left: bracket[0] * (ts + 10) + ts / 2, top: ts + 10, width: (bracket[1] - bracket[0]) * (ts + 10), height: 28, boxSizing: 'border-box', border: `9px solid ${RED}`, borderTop: 'none', borderRadius: '0 0 18px 18px' }} />}
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Alone in', <span key="u" style={{ color: RED }}>the Row?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'center' }}>
        {mini(RND.slice(0, 5), 0, [0], [2, 3])}
        {mini(RND.slice(5), 5, [7, 9])}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
