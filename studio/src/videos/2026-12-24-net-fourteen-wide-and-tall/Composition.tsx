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

export const SLUG = '2026-12-24-net-fourteen-wide-and-tall';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const GREY = '#4a4f5c';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * (value.length > 2 ? 0.4 : 0.5), fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- the net (drawn off-scale unless it is the TRU config) ----------
type Cfg = { colW: number; rows: number[]; flapW: number };
const OFF: Cfg = { colW: 216, rows: [162, 72, 162, 72], flapW: 162 };
const OFFV: Cfg = { colW: 216, rows: [180, 54, 180, 54], flapW: 180 };
const TRU: Cfg = { colW: 204, rows: [136, 102, 136, 102], flapW: 136 }; // 34 px per cm
const NX = 100;
const NY = 240;
const EDGE = '#7d869c';
/** [x, y, w, h (net coordinates), colour, from, to?] */
type Fill = [number, number, number, number, string, number, number?];
type Dim = [string, number];
type NetP = {
  x: number; y: number; cfg: Cfg; s?: number; start?: number; lift?: number; glow?: number;
  dims?: { top?: Dim; right?: Dim; six?: Dim };
  rows?: [number, number, number, number]; labels?: boolean; flapW?: number; flapH?: number; flapLab?: boolean; six?: number;
  fills?: Fill[]; end?: number;
};
const Net: React.FC<NetP> = ({ x, y, cfg, s = 1, start = -99, lift, glow, dims = {}, rows, labels = false, flapW, flapH, flapLab = false, six, fills = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const { colW, flapW: fw, rows: rh } = cfg;
  const ry = [0, rh[0], rh[0] + rh[1], rh[0] + rh[1] + rh[2], rh[0] + rh[1] + rh[2] + rh[3]];
  const W = colW + 2 * fw, H = ry[4];
  const lf = lift !== undefined && f >= lift ? 0.5 - 0.5 * Math.cos((f - lift) / 9) : 0;
  const fwv = fw * (1 - 0.2 * lf);
  const g = glow === undefined ? 0 : ease(f, glow, 10) * (1 - ease(f, glow + 45, 20));
  const e = (a: number) => ease(f, a, 8);
  const L = (x1: number, y1: number, x2: number, y2: number, c: string, a: number, w = 10) =>
    f >= a ? <line x1={x1 * s} y1={y1 * s} x2={x2 * s} y2={y2 * s} stroke={c} strokeWidth={w} strokeLinecap="round" opacity={e(a)} /> : null;
  const T = (txt: string, tx: number, ty: number, c: string, a: number, anchor: 'middle' | 'start' = 'middle') =>
    f >= a ? <text x={tx * s} y={ty * s} textAnchor={anchor} dominantBaseline="central" fontSize={56} fontWeight={900} fill={c} opacity={e(a)}>{txt}</text> : null;
  const rc = rows ?? [-99, -99, -99, -99].map(() => INF) as [number, number, number, number];
  const rcol = [VIO, GRN, VIO, GRN];
  const flapX = [fw - fwv, fw + colW]; // left flap swings about its right edge, right flap about its left edge
  const dim = (d: Dim | undefined, k: 'top' | 'right' | 'six') => {
    if (!d || f < d[1]) return null;
    const o = e(d[1]);
    const c = k === 'six' ? GREY : INK;
    if (k === 'top') return <g opacity={o}><line x1={0} y1={-26} x2={W * s} y2={-26} stroke={c} strokeWidth={5} /><line x1={0} y1={-38} x2={0} y2={-14} stroke={c} strokeWidth={5} /><line x1={W * s} y1={-38} x2={W * s} y2={-14} stroke={c} strokeWidth={5} /><text x={(W * s) / 2} y={-46} textAnchor="middle" fontSize={60} fontWeight={900} fill={c}>{d[0]}</text></g>;
    if (k === 'right') return <g opacity={o}><line x1={W * s + 26} y1={0} x2={W * s + 26} y2={H * s} stroke={c} strokeWidth={5} /><line x1={W * s + 14} y1={0} x2={W * s + 38} y2={0} stroke={c} strokeWidth={5} /><line x1={W * s + 14} y1={H * s} x2={W * s + 38} y2={H * s} stroke={c} strokeWidth={5} /><text x={W * s + 50} y={(H * s) / 2} dominantBaseline="central" fontSize={60} fontWeight={900} fill={c}>{d[0]}</text></g>;
    return <g opacity={o}><line x1={fw * s} y1={H * s + 24} x2={(fw + colW) * s} y2={H * s + 24} stroke={c} strokeWidth={5} /><line x1={fw * s} y1={H * s + 12} x2={fw * s} y2={H * s + 36} stroke={c} strokeWidth={5} /><line x1={(fw + colW) * s} y1={H * s + 12} x2={(fw + colW) * s} y2={H * s + 36} stroke={c} strokeWidth={5} /><text x={((fw + colW / 2)) * s} y={H * s + 42} textAnchor="middle" dominantBaseline="hanging" fontSize={60} fontWeight={900} fill={c}>{d[0]}</text></g>;
  };
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: ease(f, start, 8), filter: g > 0.02 ? `drop-shadow(0 0 ${22 * g}px ${VIO})` : undefined }} width={W * s} height={H * s}>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={fw * s} y={ry[i] * s} width={colW * s} height={rh[i] * s} fill="#fff" stroke={EDGE} strokeWidth={4} />)}
      {flapX.map((fx, i) => <rect key={i} x={fx * s} y={ry[1] * s} width={fwv * s} height={rh[1] * s} fill="#f1eeff" stroke={EDGE} strokeWidth={4} />)}
      {fills.map(([a, b, c, d, col, from, to], i) => f >= from && (to === undefined || f < to) ? <rect key={i} x={a * s} y={b * s} width={c * s} height={d * s} fill={col} opacity={0.3 * e(from) * (to === undefined ? 1 : 1 - ease(f, to - 8, 8))} /> : null)}
      {rc.map((a, i) => (
        <g key={i}>
          {L(fw, ry[i], fw, ry[i + 1], rcol[i], a)}
          {L(fw + colW, ry[i], fw + colW, ry[i + 1], rcol[i], a)}
          {labels && f >= a ? T(i % 2 ? 'h' : 'w', fw + colW - 34, (ry[i] + ry[i + 1]) / 2, rcol[i], a + 8) : null}
        </g>
      ))}
      {flapW !== undefined && [0, 1].map((k) => <g key={k}>{L(flapX[k], ry[1], flapX[k] + fwv, ry[1], VIO, flapW)}{L(flapX[k], ry[2], flapX[k] + fwv, ry[2], VIO, flapW)}</g>)}
      {flapH !== undefined && <>{L(0, ry[1], 0, ry[2], GRN, flapH)}{L(W, ry[1], W, ry[2], GRN, flapH)}</>}
      {six !== undefined && [0, 1, 2, 3, 4].map((i) => <g key={i}>{L(fw, ry[i], fw + colW, ry[i], GREY, six, 8)}</g>)}
      {flapLab && flapW !== undefined && T('w', fw / 2, ry[1] - 36, VIO, flapW + 6)}
      {flapLab && flapH !== undefined && T('h', -32, (ry[1] + ry[2]) / 2, GRN, flapH + 6)}
      {dim(dims.top, 'top')}{dim(dims.right, 'right')}{dim(dims.six, 'six')}
    </svg>
  );
};
/** "not drawn to scale" note, in the empty cells left of the column. */
const Tag: React.FC<{ x: number; y: number; start: number; w?: number }> = ({ x, y, start, w }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: 48, fontWeight: 800, lineHeight: 1.15, color: C.muted, border: `4px dashed ${C.muted}`, borderRadius: 18, padding: '6px 14px', opacity: ease(f, start, 10), whiteSpace: w ? 'normal' : 'nowrap' }}>not drawn to scale</div>;
};
const TAG: [number, number] = [440, 752];
const TAGV: [number, number] = [456, 752]; // clear of the variant's wider "10"

// ---------- an oblique box ----------
const Box3D: React.FC<{ x: number; y: number; U: number; L: number; D: number; H: number; start: number; end?: number; grid?: number; layers?: number; bot?: number; lab?: [number, number, number] }> = ({ x, y, U, L, D, H, start, end = INF, grid, layers, bot, lab }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P = (a: number, b: number, c: number): string => `${x + a * U + b * 0.42 * U},${y - c * U - b * 0.32 * U}`;
  const poly = (pts: [number, number, number][]) => pts.map(([a, b, c]) => P(a, b, c)).join(' ');
  const ln = (p: [number, number, number], q: [number, number, number], k: string | number, col = EDGE, w = 3) => <polyline key={k} points={poly([p, q])} stroke={col} strokeWidth={w} fill="none" />;
  const [ox, oy] = P(L / 2, 0, 0).split(',').map(Number);
  const lb = (txt: string, tx: number, ty: number, a: number, anchor: 'middle' | 'end' | 'start' = 'middle') => f >= a ? <text x={tx} y={ty} textAnchor={anchor} dominantBaseline="central" fontSize={56} fontWeight={900} fill={INK} opacity={ease(f, a, 6)}>{txt}</text> : null;
  const [px, py] = P(L, D / 2, 0).split(',').map(Number);
  const [qx, qy] = P(0, 0, H / 2).split(',').map(Number);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <polygon points={poly([[0, 0, 0], [L, 0, 0], [L, 0, H], [0, 0, H]])} fill="rgba(123,97,255,0.16)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
      <polygon points={poly([[0, 0, H], [L, 0, H], [L, D, H], [0, D, H]])} fill="rgba(123,97,255,0.07)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
      <polygon points={poly([[L, 0, 0], [L, D, 0], [L, D, H], [L, 0, H]])} fill="rgba(123,97,255,0.26)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
      {bot !== undefined && f >= bot && (
        <g opacity={ease(f, bot, 10)}>
          <polygon points={poly([[0, 0, 0], [L, 0, 0], [L, 0, 1], [0, 0, 1]])} fill="rgba(12,194,129,0.45)" />
          <polygon points={poly([[L, 0, 0], [L, D, 0], [L, D, 1], [L, 0, 1]])} fill="rgba(12,194,129,0.55)" />
        </g>
      )}
      {grid !== undefined && f >= grid && (
        <g opacity={ease(f, grid, 10)}>
          {Array.from({ length: L - 1 }, (_, i) => ln([i + 1, 0, H], [i + 1, D, H], `gx${i}`))}
          {Array.from({ length: D - 1 }, (_, i) => ln([0, i + 1, H], [L, i + 1, H], `gy${i}`))}
        </g>
      )}
      {layers !== undefined && f >= layers && (
        <g opacity={ease(f, layers, 10)}>
          {Array.from({ length: H - 1 }, (_, i) => [ln([0, 0, i + 1], [L, 0, i + 1], `lf${i}`, VIO, 4), ln([L, 0, i + 1], [L, D, i + 1], `lr${i}`, VIO, 4)])}
        </g>
      )}
      {lab && lb(String(L), ox, oy + 44, lab[0])}
      {lab && lb(String(D), px + 54, py, lab[1], 'start')}
      {lab && lb(String(H), qx - 26, qy, lab[2], 'end')}
    </svg>
  );
};

// ---------- the question, the choices ----------
const QText: React.FC<{ x: number; y: number; w: number; sz: number; children: React.ReactNode }> = ({ x, y, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>{children}</div>
  );
};
const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: [number, number, number, number] }> = ({ x, y, w, sz, m = [INF, INF, INF, INF] }) => (
  <QText x={x} y={y} w={w} sz={sz}>
    The net shown folds into a box. The whole net is {mk(m[0], '14 cm wide')} and {mk(m[1], '14 cm tall')}, and {mk(m[2], 'the long column is 6 cm wide')}. What is {mk(m[3], 'the volume of the box')} in cubic centimeters?
  </QText>
);
const QCardV: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => (
  <QText x={x} y={y} w={w} sz={sz}>A net with the same layout is 20 cm wide and 16 cm tall, and its column is 10 cm wide. What is the volume of this box?</QText>
);
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['48', '60', '72', '84', '96'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; pulses?: number[]; lit?: number }> = ({ x, y, w = 1040, size = 48, pulses = [], lit = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, opacity: f < lit ? 0.4 : 1, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{LET[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};
const CardX = 820;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tFold = wf(scene, 0, 'fold');
  const tBox = wf(scene, 0, 'box');
  const tHow = wf(scene, 0, 'how');
  return (
    <>
      <Net x={NX} y={NY} cfg={OFF} lift={14} />
      {f >= tFold && <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, tFold, 10) }} width={1920} height={1080}><path d="M 760 520 L 960 520" stroke={GRN} strokeWidth={12} strokeLinecap="round" /><polygon points="990,520 955,490 955,550" fill={GRN} /></svg>}
      <Box3D x={1080} y={640} U={130} L={3} D={2.25} H={1} start={tBox} />
      <Label x={1330} y={105} start={tHow} size={120} weight={900} color={VIO}>how much?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const pulses = ['forty eight', 'sixty', 'seventy two', 'eighty four', 'ninety six'].map((w) => wf(scene, 4, w));
  const t14 = wf(scene, 2, 'fourteen');
  const t14b = wf(scene, 2, 'fourteen', 0, 0, 1);
  const t6 = wf(scene, 2, 'six');
  const tv = wf(scene, 3, 'volume');
  return (
    <>
      <Net x={NX} y={NY} cfg={OFF} glow={wf(scene, 1, 'net')} dims={{ top: ['14', t14], right: ['14', t14b], six: ['6', t6] }} />
      <QCard x={CardX} y={150} w={1040} sz={48} m={[t14, t14b, t6, tv]} />
      <ChoiceRow x={CardX} y={555} lit={L4} pulses={pulses} />
      <Box3D x={950} y={820} U={64} L={3} D={2.25} H={1} start={tv} />
      <Tag x={TAG[0]} y={TAG[1]} start={t6} />
      <Label x={1240} y={735} center={false} start={tv} size={64} weight={900} color={VIO}>volume?</Label>
    </>
  );
};

// ---------- asked ----------
const NETA = { x: NX, y: NY, cfg: OFF };
const Asked: SceneComponent = ({ scene }) => {
  const tSix = wf(scene, 0, 'six');
  const tl = wf(scene, 0, 'length'), tw = wf(scene, 0, 'width'), th = wf(scene, 0, 'height');
  const q = wf(scene, 1, 'two');
  return (
    <>
      <Net {...NETA} dims={{ top: ['14', -99], right: ['14', -99], six: ['6', -99] }} />
      <Tag x={TAG[0]} y={TAG[1]} start={-99} />
      <QCard x={CardX} y={150} w={1040} sz={48} />
      <ChoiceRow x={CardX} y={555} />
      <EqSplit x={CardX} y={650} size={56} end={tSix - 6} parts={[[T`\text{volume} =`, wf(scene, 0, 'volume')], [T`\text{length}`, tl], [T`\times\ \text{width}`, tw], [T`\times\ \text{height}`, th]]} />
      <EqSplit x={CardX} y={650} size={64} parts={[[T`\text{volume} = 6`, tSix], [T`\times\ ?`, q], [T`\times\ ?`, q + 12]]} />
    </>
  );
};

const PAUSEQ = { x: 60, y: 150, w: 840, sz: 48 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard {...PAUSEQ} />
    <ChoiceRow x={60} y={620} w={840} />
    <Net x={930} y={310} cfg={OFF} s={0.6} dims={{ top: ['14', -99], right: ['14', -99], six: ['6', -99] }} />
    <Tag x={930} y={700} start={0} />
    <Countdown scene={scene} seconds={5} x={1630} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const RX = 940;
const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [w1, h1, w2, h2] = sq(scene, 1, 'w h w h', 'call');
  const tWrap = wf(scene, 0, 'wrap'), tAround = wf(scene, 0, 'around'), tBox = wf(scene, 0, 'box'), tBelt = wf(scene, 0, 'belt');
  const tClose = wf(scene, 2, 'close'), tEachW = wf(scene, 2, 'each w', 1);
  const bx = 1120, by = 400, bw = 270, bh = 120;
  const side = (x1: number, y1: number, x2: number, y2: number, a: number, c: string, wd: number) => f >= a ? <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={wd} strokeLinecap="round" opacity={ease(f, a, 8)} /> : null;
  const lab = (t: string, x: number, y: number, a: number, c: string) => <Label x={x} y={y} start={a} size={60} color={c} weight={900}>{t}</Label>;
  return (
    <>
      <Net {...NETA} rows={[w1, h1, w2, h2]} labels flapW={tEachW} flapH={wf(scene, 2, 'by h', 1)} flapLab dims={{ top: ['14', -99], right: ['14', -99], six: ['6', -99] }} />
      <Tag x={TAG[0]} y={TAG[1]} start={-99} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f >= tClose && <rect x={bx} y={by} width={bw} height={bh} fill="rgba(123,97,255,0.16)" opacity={ease(f, tClose, 10)} />}
        {side(bx, by, bx + bw, by, tWrap, EDGE, 8)}
        {side(bx + bw, by, bx + bw, by + bh, tAround, EDGE, 8)}
        {side(bx + bw, by + bh, bx, by + bh, tBox, EDGE, 8)}
        {side(bx, by + bh, bx, by, tBelt, EDGE, 8)}
        {side(bx, by, bx + bw, by, w1, VIO, 12)}
        {side(bx + bw, by, bx + bw, by + bh, h1, GRN, 12)}
        {side(bx + bw, by + bh, bx, by + bh, w2, VIO, 12)}
        {side(bx, by + bh, bx, by, h2, GRN, 12)}
      </svg>
      <Label x={bx + bw / 2} y={by - 175} start={tBelt} size={56} color={INK}>the belt, seen end-on</Label>
      {lab('w', bx + bw / 2, by - 78, w1, VIO)}
      {lab('h', bx + bw + 56, by + bh / 2 - 36, h1, GRN)}
      {lab('w', bx + bw / 2, by + bh + 8, w2, VIO)}
      {lab('h', bx - 56, by + bh / 2 - 36, h2, GRN)}
      <EqSplit x={bx + bw / 2} y={by + bh / 2 - 38} center size={60} parts={[[T`w \times h`, wf(scene, 2, 'h', 0, 0, 0)]]} />
      <Label x={bx + bw / 2} y={by + 210} start={tClose} size={56} color={VIO}>a flap closes each end</Label>
      <Label x={bx + bw / 2} y={by + 300} start={wf(scene, 2, 'sticks')} size={56} color={INK}>and sticks out by w</Label>
    </>
  );
};

const Across: SceneComponent = ({ scene }) => {
  const [tf1, tf2] = [wf(scene, 0, 'flap'), wf(scene, 0, 'flap', 0, 0, 1)];
  const tCol = wf(scene, 0, 'column');
  const tw1 = wf(scene, 0, 'w');
  const band: Fill[] = [[0, 162, 162, 72, VIO, tf1], [162, 162, 216, 72, GREY, tCol], [378, 162, 162, 72, VIO, tf2]];
  return (
    <>
      <Net {...NETA} rows={[-99, -99, -99, -99]} labels flapW={-99} flapH={-99} flapLab fills={band} dims={{ top: ['14', -99], right: ['14', -99], six: ['6', -99] }} />
      <Tag x={TAG[0]} y={TAG[1]} start={-99} />
      <EqSplit x={RX} y={300} size={64} parts={[[T`w`, tw1], [T`+\ 6`, wf(scene, 0, 'plus')], [T`+\ w`, wf(scene, 0, 'plus', 0, 0, 1)], [T`=\ 14`, wf(scene, 0, 'fourteen')]]} />
      <EqSplit x={RX} y={420} size={64} parts={[[T`14 - 6`, wf(scene, 1, 'six')], [T`=\ 8`, wf(scene, 1, 'eight')]]} />
      <EqSplit x={RX} y={540} size={64} parts={[[T`2w`, wf(scene, 1, 'two')], [T`=\ 8`, wf(scene, 1, 'eight')]]} />
      <EqSplit x={RX} y={660} size={72} lastColor={OK} parts={[[T`w =`, wf(scene, 1, 'w')], [T`4`, wf(scene, 1, 'four')]]} />
    </>
  );
};

const Down: SceneComponent = ({ scene }) => {
  const [a, b, c, d] = sq(scene, 0, 'w h w h', 'down');
  const rowF = (i: number, from: number): Fill => [162, [0, 162, 234, 396][i], 216, [162, 72, 162, 72][i], i % 2 ? GRN : VIO, from];
  return (
    <>
      <Net {...NETA} rows={[-99, -99, -99, -99]} labels flapW={-99} flapH={-99} flapLab fills={[rowF(0, a), rowF(1, b), rowF(2, c), rowF(3, d)]} dims={{ top: ['14', -99], right: ['14', -99], six: ['6', -99] }} />
      <Tag x={TAG[0]} y={TAG[1]} start={-99} />
      <EqSplit x={RX} y={270} size={64} parts={[[T`w`, a], [T`+\ h`, b], [T`+\ w`, c], [T`+\ h`, d], [T`=\ 14`, wf(scene, 0, 'fourteen')]]} />
      <EqSplit x={RX} y={375} size={64} parts={[[T`w + h`, wf(scene, 0, 'make')], [T`=\ \dfrac{14}{2}`, wf(scene, 0, 'half')], [T`=\ 7`, wf(scene, 0, 'seven')]]} />
      <EqSplit x={RX} y={545} size={64} parts={[[T`w =`, 0], [T`4`, 0]]} />
      <EqSplit x={RX} y={640} size={64} parts={[[T`4 + h = 7`, wf(scene, 1, 'h')]]} />
      <EqSplit x={RX} y={735} size={72} lastColor={OK} parts={[[T`h =`, wf(scene, 1, 'h')], [T`3`, wf(scene, 1, 'three')]]} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const tBox = wf(scene, 0, 'up');
  const t6 = wf(scene, 0, 'six'), t4 = wf(scene, 0, 'four'), t3 = wf(scene, 0, 'three');
  const s6 = wf(scene, 1, 'six'), s4 = wf(scene, 1, 'four'), s24 = wf(scene, 1, 'twenty four');
  const s3 = wf(scene, 1, 'three');
  const t72 = wf(scene, 2, 'seventy two');
  return (
    <>
      <Net x={NX} y={300} cfg={TRU} rows={[-99, -99, -99, -99]} flapW={-99} flapH={-99} six={-99} />
      <Box3D x={760} y={640} U={64} L={6} D={4} H={3} start={tBox} lab={[t6, t4, t3]} bot={wf(scene, 1, 'bottom')} grid={s6} layers={s3} />
      <EqSplit x={1340} y={330} size={64} parts={[[T`6`, s6], [T`\times\ 4`, s4], [T`=\ 24`, s24]]} />
      <EqSplit x={1340} y={430} size={64} lastColor={OK} parts={[[T`24 \times 3 =`, s3], [T`72`, t72]]} />
      <Chip x={1580} y={525} center start={wf(scene, 2, 'choice')} color={OK} size={56}>Choice C ✓</Chip>
      <Badge x={1580} y={740} value="72" start={t72} size={220} />
      <Confetti x={1580} y={740} start={t72} seed={4} />
      <Chime start={lineEnd(scene, 2)} />
      <Chip x={800} y={190} start={0} end={at(scene, 1)} color={INK} soft size={50}>w = 4</Chip>
      <Chip x={1010} y={190} start={0} end={at(scene, 1)} color={INK} soft size={50}>h = 3</Chip>
    </>
  );
};

// ---------- solution 2: test the choices ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 6);
  const yR = (i: number) => 335 + i * 100;
  const XL = 940, XH = 1100, XC = 1220, XM = 1826;
  const cols = (i: number, h: Part, parts: Part[], mark: [boolean, number]) => (
    <>
      <EqSplit x={XH} y={yR(i)} size={72} parts={[[h[0], h[1]]]} />
      <EqSplit x={XC} y={yR(i)} size={72} parts={parts} />
      <Label x={XM} y={yR(i) + 4} center={false} start={mark[1]} size={60} color={mark[0] ? OK : RED} weight={900}>{mark[0] ? '✓' : '✗'}</Label>
    </>
  );
  const lab = (i: number, v: string, a: number) => <EqSplit x={XL} y={yR(i)} size={72} parts={[[W(v), a]]} />;
  const [a1, a2, a3, a4] = sq(scene, 2, 'four two four two', 'then');
  const b1 = wf(scene, 3, 'fours'), b2 = wf(scene, 3, 'sixteen');
  const s5 = sq(scene, 5, 'four three four three', 'then');
  return (
    <>
      <Net {...NETA} rows={[-99, -99, -99, -99]} labels flapW={-99} flapH={-99} flapLab dims={{ top: ['14', -99], right: ['14', -99], six: ['6', -99] }} />
      <Tag x={TAG[0]} y={TAG[1]} start={-99} />
      <Chip x={880} y={150} start={wf(scene, 0, 'four')} end={L6} color={INK} soft size={50}>w = 4</Chip>
      <Chip x={1120} y={150} start={wf(scene, 1, 'twenty four')} end={L6} color={INK} soft size={50}>layer 24</Chip>
      <Chip x={1420} y={150} start={wf(scene, 1, 'twenty four', 0, 0, 1)} end={L6} color={INK} soft size={50}>volume = 24 × h</Chip>
      <Chip x={880} y={150} start={wf(scene, 6, 'choices')} color={VIO} soft size={50}>choices + one missing edge</Chip>
      <Label x={XL - 20} y={262} center={false} start={wf(scene, 0, 'test')} size={48} color={C.muted}>choice</Label>
      <Label x={XH} y={262} center={false} start={wf(scene, 0, 'test')} size={48} color={C.muted}>h</Label>
      <Label x={XC} y={262} center={false} start={wf(scene, 0, 'test')} size={48} color={C.muted}>column height</Label>
      <Win from={wf(scene, 5, 'one', 0, 0, 0)} to={INF}><div style={{ position: 'absolute', left: XL - 20, top: yR(2) - 10, width: 960, height: 90, borderRadius: 20, background: 'rgba(33,196,93,0.16)' }} /></Win>
      {lab(0, '48', wf(scene, 2, 'forty eight'))}
      {cols(0, [W('2'), wf(scene, 2, 'two')], [[W('4'), a1], [W('+ 2'), a2], [W('+ 4'), a3], [W('+ 2'), a4], [W('= 12'), wf(scene, 2, 'twelve')]], [false, wf(scene, 2, 'tall')])}
      {lab(4, '96', wf(scene, 3, 'ninety six'))}
      {cols(4, [W('4'), wf(scene, 3, 'four')], [[W('4 + 4 + 4 + 4'), b1], [W('= 16'), b2]], [false, wf(scene, 3, 'too')])}
      {lab(1, '60', wf(scene, 4, 'sixty'))}
      {cols(1, [W('2½'), wf(scene, 4, 'half')], [[W('4 + 2½ + 4 + 2½'), wf(scene, 4, 'so')], [W('= 13'), wf(scene, 4, 'thirteen')]], [false, wf(scene, 4, 'tall')])}
      {lab(3, '84', wf(scene, 4, 'eighty four'))}
      {cols(3, [W('3½'), wf(scene, 4, 'half', 0, 0, 1)], [[W('4 + 3½ + 4 + 3½'), wf(scene, 4, 'so', 0, 0, 1)], [W('= 15'), wf(scene, 4, 'fifteen')]], [false, wf(scene, 4, 'tall', 0, 0, 1)])}
      {lab(2, '72', wf(scene, 5, 'seventy two'))}
      {cols(2, [W('3'), wf(scene, 5, 'three')], [[W('4'), s5[0]], [W('+ 3'), s5[1]], [W('+ 4'), s5[2]], [W('+ 3'), s5[3]], [W('= 14'), wf(scene, 5, 'fourteen')]], [true, wf(scene, 5, 'one')])}
    </>
  );
};

// ---------- traps (true-scale net on the left) ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, b: number, e: number) => (
    <>
      <Chip x={750} y={170} start={a} end={e} color={RED} size={56}>{l}</Chip>
      <Chip x={880} y={170} start={b} end={e} color={RED} size={56}>{v}</Chip>
    </>
  );
  const q = (i: number, p: string, nth = 0, skip = 0, off = 0) => wf(scene, i, p, skip, off, nth);
  const d6 = q(1, 'six'), d14 = q(1, 'fourteen');
  const a6 = q(3, 'six'), a8 = q(3, 'eight');
  const b6 = q(5, 'six'), b5 = q(5, 'five'), b2 = q(5, 'two', 0), b5b = q(5, 'five', 1), b2b = q(5, 'two', 1);
  const c5 = q(6, 'five');
  const eE = q(1, 'eighty four'), eA = q(5, 'sixty'); // a finished card stays up until the next number is said
  const fills: Fill[] = [
    [136, 0, 204, 476, VIO, q(1, 'flat'), L[2]],
    [0, 136, 136, 102, VIO, q(3, 'left'), eA],
    [340, 136, 136, 102, VIO, q(3, 'left'), eA],
    [0, 136, 136, 102, VIO, L[6] + 4],
    [136, 136, 204, 102, GREY, L[6] + 4],
    [340, 136, 136, 102, VIO, L[6] + 4],
  ];
  return (
    <>
      <Net x={NX} y={270} cfg={TRU} rows={[-99, -99, -99, -99]} labels={false} flapW={-99} flapH={-99} six={-99} fills={fills} />
      <Card x={700} y={150} w={1160} h={655} start={0} />
      {/* E 96 */}
      {hdr('E', '96', q(0, 'choice e'), q(0, 'ninety six'), eE)}
      <EqSplit x={760} y={300} size={64} end={eE} parts={[[T`h =`, q(0, 'h')], [T`4`, q(0, 'four')]]} />
      <EqSplit x={760} y={410} size={64} end={eE} parts={[[T`4 + 4 + 4 + 4`, q(0, 'net')], [T`=\ 16`, q(0, 'sixteen')]]} />
      <Label x={760} y={530} center={false} start={q(0, 'tall')} end={eE} size={60} color={RED}>taller than 14</Label>
      {/* D 84 */}
      {hdr('D', '84', eE, eE, L[3])}
      <EqSplit x={760} y={300} size={64} end={L[3]} parts={[[T`6`, d6], [T`\times\ 14`, d14], [T`=\ 84`, d14 + 12]]} />
      <Label x={760} y={410} center={false} start={q(1, 'area')} end={L[3]} size={56} color={INK}>area of the flat column</Label>
      <Label x={760} y={540} center={false} start={q(2, 'area')} end={L[3]} size={60} color={INK}>Area: a flat shape</Label>
      <Label x={760} y={650} center={false} start={q(2, 'volume')} end={L[3]} size={60} color={INK}>Volume: all three edges</Label>
      <Win from={q(2, 'flat')} to={L[3]}><div style={{ position: 'absolute', left: 1500, top: 545, width: 240, height: 60, borderRadius: 8, background: 'rgba(123,97,255,0.2)', border: `5px solid ${VIO}` }} /></Win>
      <Box3D x={1560} y={760} U={50} L={3} D={2} H={2} start={q(2, 'volume')} end={L[3]} />
      {/* A 48 */}
      {hdr('A', '48', q(3, 'choice a'), q(3, 'forty eight'), eA)}
      <EqSplit x={760} y={300} size={64} end={eA} parts={[[T`6`, a6], [T`\times\ 8`, a8], [T`=\ 48`, a8 + 14]]} />
      <EqSplit x={760} y={410} size={64} end={eA} parts={[[T`14 - 6 = 8`, q(3, 'left')]]} />
      <EqSplit x={760} y={540} size={64} end={eA} parts={[[T`8`, q(4, 'eight')], [T`=\ 4 + 4`, q(4, 'flaps')]]} />
      <EqSplit x={760} y={650} size={64} end={eA} color={RED} parts={[[T`h =\ ?`, q(4, 'and')]]} />
      {/* B 60 */}
      {hdr('B', '60', eA, eA, INF)}
      <EqSplit x={760} y={300} size={64} parts={[[T`6`, b6], [T`\times\ 5`, b5], [T`\times\ 2`, b2], [T`=\ 60`, b2 + 14]]} />
      <EqSplit x={760} y={400} size={64} parts={[[T`5`, b5b], [T`+\ 2`, b2b], [T`=\ 7`, q(5, 'seven')]]} />
      <EqSplit x={760} y={500} size={64} parts={[[T`5 + 2 + 5 + 2 = 14`, q(5, 'fourteen')]]} />
      <Dot x={1500} y={535} value="✓" start={q(5, 'tall')} color={OK} size={100} />
      <EqSplit x={760} y={640} size={64} parts={[[T`5`, c5], [T`+\ 6`, q(6, 'plus')], [T`+\ 5`, q(6, 'plus', 1)], [T`=\ 16`, q(6, 'sixteen')]]} />
      <Dot x={1330} y={675} value="✗" start={q(6, 'too')} color={RED} size={100} />
      <Label x={1420} y={645} center={false} start={q(6, 'wide')} size={60} color={RED}>too wide</Label>
    </>
  );
};

// ---------- variant ----------
const NETV = { x: NX, y: NY, cfg: OFFV };
const Variant: SceneComponent = ({ scene }) => {
  const t20 = wf(scene, 0, 'twenty'), t16 = wf(scene, 0, 'sixteen'), t10 = wf(scene, 1, 'ten');
  return (
    <>
      <Net {...NETV} dims={{ top: ['20', t20], right: ['16', t16], six: ['10', t10] }} />
      <Tag x={TAGV[0]} y={TAGV[1]} start={0} />
      <Chip x={880} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Label x={880} y={300} center={false} start={t20} size={64} weight={900}>20 cm wide</Label>
      <Label x={880} y={400} center={false} start={t16} size={64} weight={900}>16 cm tall</Label>
      <Label x={880} y={500} center={false} start={t10} size={64} weight={900}>column: 10 cm wide</Label>
      <Label x={880} y={640} center={false} start={wf(scene, 1, 'volume')} size={76} weight={900} color={VIO}>volume = ?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCardV {...PAUSEQ} />
    <Net x={930} y={310} cfg={OFFV} s={0.6} dims={{ top: ['20', -99], right: ['16', -99], six: ['10', -99] }} />
    <Tag x={930} y={700} start={0} />
    <Countdown scene={scene} seconds={5} x={1630} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const q = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const t72 = q(3, 'one hundred fifty');
  const ten2 = q(2, 'ten', 1), five2 = q(2, 'five', 1);
  return (
    <>
      <Net {...NETV} rows={[-99, -99, -99, -99]} labels flapW={-99} flapH={-99} flapLab dims={{ top: ['20', -99], right: ['16', -99], six: ['10', -99] }} />
      <Tag x={TAGV[0]} y={TAGV[1]} start={-99} />
      <EqSplit x={RX} y={180} size={64} end={L2} parts={[[T`w`, q(0, 'w')], [T`+\ 10`, q(0, 'plus')], [T`+\ w`, q(0, 'plus', 1)], [T`=\ 20`, q(0, 'twenty')]]} />
      <EqSplit x={RX} y={265} size={64} end={L2} parts={[[T`2w`, q(0, 'two')], [T`=\ 10`, q(0, 'ten', 1)]]} />
      <EqSplit x={RX} y={350} size={64} end={L2} lastColor={OK} parts={[[T`w =`, q(0, 'w', 2)], [T`5`, q(0, 'five')]]} />
      <EqSplit x={RX} y={445} size={64} end={L2} parts={[[T`w + h`, q(1, 'make')], [T`=\ \dfrac{16}{2}`, q(1, 'half')], [T`=\ 8`, q(1, 'eight')]]} />
      <EqSplit x={RX} y={615} size={64} end={L2} parts={[[T`5 + h = 8`, q(1, 'h', 1)]]} />
      <EqSplit x={RX} y={715} size={72} end={L2} lastColor={OK} parts={[[T`h =`, q(1, 'h', 1)], [T`3`, q(1, 'three')]]} />
      <Chip x={1000} y={190} start={L2} end={q(2, 'layer')} color={INK} soft size={50}>w = 5</Chip>
      <Chip x={1210} y={190} start={L2} end={q(2, 'layer')} color={INK} soft size={50}>h = 3</Chip>
      <Box3D x={960} y={560} U={48} L={10} D={5} H={3} start={q(2, 'box')} lab={[q(2, 'ten'), q(2, 'five'), q(2, 'three')]} bot={q(2, 'layer')} grid={ten2} layers={q(2, 'layers')} />
      <EqSplit x={960} y={650} size={64} parts={[[T`10`, ten2], [T`\times\ 5`, five2], [T`=\ 50`, q(2, 'fifty')]]} />
      <EqSplit x={960} y={750} size={64} lastColor={OK} parts={[[T`50 \times 3 =`, q(2, 'three', 1)], [T`150`, t72]]} />
      <Badge x={1700} y={730} value="150" start={t72} size={240} />
      <Confetti x={1700} y={730} start={t72} seed={7} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Net {...NETA} rows={[-99, -99, -99, -99]} labels flapW={-99} flapH={-99} flapLab dims={{ top: ['14', -99], right: ['14', -99], six: ['6', -99] }} />
    <Tag x={TAG[0]} y={TAG[1]} start={-99} />
    <Label x={RX} y={190} center={false} w={960} start={wf(scene, 0, 'net\'s')} size={56}>A net's width and height are sums of box edges.</Label>
    <EqSplit x={RX} y={400} size={64} parts={[[T`\text{across: } w + 6 + w`, wf(scene, 0, 'across')]]} />
    <EqSplit x={RX} y={520} size={64} parts={[[T`\text{down: } w + h + w + h`, wf(scene, 0, 'down')]]} />
    <SignOff start={wf(scene, 1, 'happy', 0, -14)} text="Happy folding!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-names': Names,
  'sol1-across': Across,
  'sol1-down': Down,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale net with its 14, 14 and 6. No w, h, box or answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fold It', <span key="u" style={{ color: RED }}>Up</span>]}>
    <div style={{ position: 'relative', width: 700, height: 640 }}>
      <Net x={30} y={110} cfg={OFF} s={0.85} dims={{ top: ['14', -99], right: ['14', -99], six: ['6', -99] }} />
    </div>
  </ThumbFrame>
);

export type { Scene };
