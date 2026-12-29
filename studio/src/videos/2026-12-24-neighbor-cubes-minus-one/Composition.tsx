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

export const SLUG = '2026-12-24-neighbor-cubes-minus-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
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

const SUP = (t: string) => <span>{t}<span style={{ fontSize: '0.68em', position: 'relative', top: '-0.42em', lineHeight: 0 }}>3</span></span>;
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
const Hop: React.FC<{ x1: number; x2: number; y: number; H: number; start: number; color: string; dur?: number; label?: string; lstart?: number }> = ({ x1, x2, y, H, start, color, dur = 14, label, lstart }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const mx = (x1 + x2) / 2;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${x1} ${y} Q ${mx} ${y - H} ${x2} ${y}`} pathLength={1} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
        {p > 0.92 && <polygon points={`${x2},${y + 2} ${x2 - 13},${y - 20} ${x2 + 13},${y - 20}`} fill={color} />}
      </svg>
      {label && lstart !== undefined && (
        <Label x={mx} y={y - H / 2 - 66} start={lstart} size={52} color={color}>{label}</Label>
      )}
    </>
  );
};

const MET = '#8d9ab3';
const NEU = '#cfd8ea';
const SLATE = '#5b6b8c';
const AMB = C.amber;
const CAN = (s: string) => T`\cancel{${s}}`;

// ---------- isometric cube made of boxes (off-scale: edge 8 blocks, one-block shell) ----------
type Box = [number, number, number, number, number, number]; // x0 x1 y0 y1 z0 z1 (x right-down, y left-down, z up)
type V3 = [number, number, number];
type Pc = { k: string; b: Box; col: string; d?: V3; off?: [number, number]; op?: number; grid?: boolean; z?: number; dash?: boolean };
const SH = 0.866;
const pj = (cx: number, cy: number, u: number, x: number, y: number, z: number): [number, number] => [cx + (x - y) * SH * u, cy + ((x + y) / 2 - z) * u];
const ps = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');
const key = (p: Pc) => {
  if (p.z !== undefined) return p.z;
  const [a0, a1, b0, b1, c0, c1] = p.b;
  const [dx, dy, dz] = p.d ?? [0, 0, 0];
  return a0 + a1 + b0 + b1 + c0 + c1 + 2 * (dx + dy + dz);
};
const BoxSvg: React.FC<{ p: Pc; cx: number; cy: number; u: number }> = ({ p, cx, cy, u }) => {
  const [a0, a1, b0, b1, c0, c1] = p.b;
  const [dx, dy, dz] = p.d ?? [0, 0, 0];
  const [x0, x1, y0, y1, z0, z1] = [a0 + dx, a1 + dx, b0 + dy, b1 + dy, c0 + dz, c1 + dz];
  const ox = cx + (p.off?.[0] ?? 0), oy = cy + (p.off?.[1] ?? 0);
  const P = (x: number, y: number, z: number) => pj(ox, oy, u, x, y, z);
  const top = [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)];
  const left = [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)];
  const right = [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)];
  const gl: [[number, number], [number, number]][] = [];
  if (p.grid) {
    for (let i = a0 + 1; i < a1; i++) gl.push([P(i + dx, y0, z1), P(i + dx, y1, z1)], [P(i + dx, y1, z0), P(i + dx, y1, z1)]);
    for (let j = b0 + 1; j < b1; j++) gl.push([P(x0, j + dy, z1), P(x1, j + dy, z1)], [P(x1, j + dy, z0), P(x1, j + dy, z1)]);
    for (let k = c0 + 1; k < c1; k++) gl.push([P(x0, y1, k + dz), P(x1, y1, k + dz)], [P(x1, y0, k + dz), P(x1, y1, k + dz)]);
  }
  const st = { stroke: '#fff', strokeWidth: 2.5, strokeLinejoin: 'round' as const };
  return (
    <g opacity={p.op ?? 1} strokeDasharray={p.dash ? '10 8' : undefined}>
      <polygon points={ps(left)} fill={p.col} {...st} />
      <polygon points={ps(left)} fill="#000" opacity={0.13} />
      <polygon points={ps(right)} fill={p.col} {...st} />
      <polygon points={ps(right)} fill="#000" opacity={0.26} />
      <polygon points={ps(top)} fill={p.col} {...st} />
      {gl.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#fff" strokeOpacity={0.6} strokeWidth={1.5} />)}
    </g>
  );
};
const Cube: React.FC<{ pcs: Pc[]; cx: number; cy: number; u: number }> = ({ pcs, cx, cy, u }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
    {[...pcs].sort((p, q) => key(p) - key(q)).map((p) => <BoxSvg key={p.k} p={p} cx={cx} cy={cy} u={u} />)}
  </svg>
);
/** The three one-block slabs of the shell (top, front, side), exploded by s blocks. */
const slabs = (s: number, cols: [string, string, string], op = 1): Pc[] => [
  { k: 'top', b: [0, 8, 0, 8, 7, 8], col: cols[0], d: [0, 0, s], grid: true, op },
  { k: 'left', b: [0, 8, 7, 8, 0, 7], col: cols[1], d: [0, s, 0], grid: true, op },
  { k: 'right', b: [7, 8, 0, 7, 0, 7], col: cols[2], d: [s, 0, 0], grid: true, op },
];
/** The seven pieces of the shell: 3 squares, 3 rods, 1 corner block. Squares move d blocks along their own axis; k (0 to 1) takes
 *  the rods and corner from riding on a slab (k = 0, same as slabs(d)) to exactly between their squares (k = 1). */
const pieces = (d: number, k: number, c: { sq: [string, string, string]; rod: string; corner: string }, op = 1): Pc[] => {
  const m = d * k;
  return [
    { k: 'top', b: [0, 7, 0, 7, 7, 8], col: c.sq[0], d: [0, 0, d], grid: true, op },
    { k: 'rodx', b: [0, 7, 7, 8, 7, 8], col: c.rod, d: [0, m, d], grid: true, op },
    { k: 'rody', b: [7, 8, 0, 7, 7, 8], col: c.rod, d: [m, 0, d], grid: true, op },
    { k: 'corner', b: [7, 8, 7, 8, 7, 8], col: c.corner, d: [m, m, d], op },
    { k: 'left', b: [0, 7, 7, 8, 0, 7], col: c.sq[1], d: [0, d, 0], grid: true, op },
    { k: 'rodz', b: [7, 8, 7, 8, 0, 7], col: c.rod, d: [m, d, 0], grid: true, op },
    { k: 'right', b: [7, 8, 0, 7, 0, 7], col: c.sq[2], d: [d, 0, 0], grid: true, op },
  ];
};
const WIRE: [V3, V3][] = [[[0, 0, 0], [8, 0, 0]], [[0, 0, 0], [0, 8, 0]], [[0, 0, 0], [0, 0, 8]], [[8, 0, 0], [8, 8, 0]], [[0, 8, 0], [8, 8, 0]], [[0, 0, 8], [8, 0, 8]], [[0, 0, 8], [0, 8, 8]], [[8, 0, 8], [8, 8, 8]], [[0, 8, 8], [8, 8, 8]], [[8, 0, 0], [8, 0, 8]], [[0, 8, 0], [0, 8, 8]], [[8, 8, 0], [8, 8, 8]]];
const Wire: React.FC<{ cx: number; cy: number; u: number }> = ({ cx, cy, u }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    {WIRE.map(([a, b], i) => {
      const A = pj(cx, cy, u, ...a), B = pj(cx, cy, u, ...b);
      return <line key={i} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={MET} strokeWidth={3.5} strokeDasharray="12 9" />;
    })}
  </svg>
);

// ---------- flat rectangles (a square with its rod), also off-scale ----------
const RectU: React.FC<{ x: number; y: number; s: number; col: string; gap?: number; rodCol?: string; rod?: boolean; ghost?: boolean; op?: number }> = ({ x, y, s, col, gap = 0, rodCol, rod = true, ghost = false, op = 1 }) => {
  const q = 7 * s;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      <div style={{ position: 'absolute', left: x, top: y, width: q, height: q, boxSizing: 'border-box', borderRadius: 10, background: ghost ? 'transparent' : col, border: ghost ? `5px dashed ${RED}` : 'none' }} />
      {rod && <div style={{ position: 'absolute', left: x + q + gap, top: y, width: s, height: q, boxSizing: 'border-box', borderRadius: 8, background: ghost ? 'transparent' : (rodCol ?? col), border: ghost ? `5px dashed ${RED}` : 'none', borderLeft: !ghost && gap === 0 ? '3px solid #fff' : undefined }} />}
    </div>
  );
};
const NTS: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => (
  <Label x={x} y={y} start={start} end={end} center={false} size={48} color={MET} weight={700}>not drawn to scale</Label>
);

// ---------- rows of colour-coded terms ----------
type TP = { t: string; s: number; col?: string; cs?: number; c2?: string; strike?: number };
const Terms: React.FC<{ x: number; y: number; parts: TP[]; size?: number; end?: number }> = ({ x, y, parts, size = 64, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0].s || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => {
        const col = p.cs !== undefined && f >= p.cs ? p.c2 : p.col ?? INK;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: ease(f, p.s, 8), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, fontWeight: 800 }}>
            <Tex tex={p.t} size={size} color={col} />
            {p.strike !== undefined && f >= p.strike && <span style={{ position: 'absolute', left: -6, top: '52%', height: 7, width: `${ease(f, p.strike, 10) * 108}%`, background: RED, borderRadius: 4 }} />}
          </span>
        );
      })}
    </div>
  );
};
const Swap: React.FC<{ a: string; b: string; at: number; size: number }> = ({ a, b, at: t, size }) => {
  const f = useCurrentFrame();
  return <Tex tex={f >= t ? b : a} size={size} />;
};

// ---------- the question card ----------
const Frac: React.FC<{ num: string; den: string; sz: number; tn?: number; td?: number; mn?: number; md?: number }> = ({ num, den, sz, tn = 0, td = 0, mn = INF, md = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', textAlign: 'center' }}>
      <div style={{ opacity: ease(f, tn, 8) }}>{mk(mn, <Tex tex={num} size={sz} />)}</div>
      <div style={{ height: 7, background: INK, borderRadius: 4, margin: '6px 0', opacity: ease(f, tn, 8) }} />
      <div style={{ opacity: ease(f, td, 8), minHeight: sz * 1.2 }}>{mk(md, <Tex tex={den} size={sz} />)}</div>
    </div>
  );
};
const MAIN_N = T`2025^3 - 2024^3 - 1`;
const MAIN_D = T`2025 \times 2024`;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; num?: string; den?: string; tn?: number; td?: number; tq?: number; mn?: number; md?: number }> = ({
  x = 60, y = 190, w, sz, num = MAIN_N, den = MAIN_D, tn = 0, td = 0, tq = 0, mn = INF, md = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36, whiteSpace: 'nowrap', fontSize: Math.max(48, sz * 0.9), fontWeight: 800, ...fadeUp(f, 0, 8) }}>
      <span>What is</span>
      <Frac num={num} den={den} sz={sz} tn={tn} td={td} mn={mn} md={md} />
      <span style={{ opacity: ease(f, tq, 8) }}>?</span>
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['1', '2', '3', '2024', '2025'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = 4, tB = wf(scene, 0, 'cubes'), tM1 = wf(scene, 0, 'minus'), tOne = wf(scene, 0, 'one'), tBar = wf(scene, 0, 'tame'), tQ = wf(scene, 0, 'fraction');
  const big = (k: string, m: number): Pc[] => [{ k, b: [0, m, 0, m, 0, m], col: NEU, grid: true }];
  const fade = (t: number) => ({ opacity: ease(f, t, 8), transform: `scale(${0.9 + 0.1 * Math.min(1, pop(f, t))})`, transformOrigin: '50% 50%' });
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, ...fade(tA) }}><Cube pcs={big('a', 8)} cx={430} cy={360} u={18} /></div>
      <div style={{ position: 'absolute', inset: 0, ...fade(tB - 6) }}><Cube pcs={big('b', 7)} cx={980} cy={360} u={18} /></div>
      <div style={{ position: 'absolute', inset: 0, ...fade(tOne) }}><Cube pcs={[{ k: 'c', b: [0, 1, 0, 1, 0, 1], col: RED }]} cx={1450} cy={360} u={44} /></div>
      <Label x={430} y={520} start={tA + 6} size={76} weight={900}>{SUP('2025')}</Label>
      <Label x={980} y={520} start={tB} size={76} weight={900}>{SUP('2024')}</Label>
      <Label x={1450} y={520} start={tOne} size={76} weight={900}>1</Label>
      <Label x={705} y={290} start={tM1 - 20} size={120} weight={900}>−</Label>
      <Label x={1215} y={290} start={tM1} size={120} weight={900}>−</Label>
      <div style={{ position: 'absolute', left: 160, top: 618, width: 1600 * ease(f, tBar, 16), height: 12, borderRadius: 6, background: INK }} />
      <Label x={960} y={650} start={tQ} size={130} weight={900} color={VIO}>?</Label>
      <NTS x={1240} y={690} start={tB} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'one'), wf(scene, 4, 'two'), wf(scene, 4, 'three'), wf(scene, 4, 'two thousand twenty four'), wf(scene, 4, 'two thousand twenty five')];
  return (
    <>
      <QCard y={190} w={1800} sz={80} mn={wf(scene, 1, 'top')} md={wf(scene, 2, 'bottom')} tq={wf(scene, 3, 'equal')} />
      <ChoiceRow x={388} y={620} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const x1 = 700, x2 = 1220, y = 720;
  const tN = wf(scene, 1, 'neighbors');
  return (
    <>
      <QCard y={155} w={1800} sz={72} />
      <ChoiceRow x={60} y={470} size={48} />
      <EqSplit x={960} y={600} center end={L2} size={76} parts={[[T`2025^3`, 0], [T`{}> 8 \text{ billion}`, wf(scene, 0, 'eight')]]} />
      <NumLine x1={x1} x2={x2} y={y} start={wf(scene, 1, 'numbers')} tn={tN} tHop={wf(scene, 1, 'one')} />
    </>
  );
};
const NumLine: React.FC<{ x1: number; x2: number; y: number; start: number; tn: number; tHop: number }> = ({ x1, x2, y, start, tn, tHop }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <line x1={x1 - 120} y1={y} x2={x2 + 120} y2={y} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <line x1={x1} y1={y - 22} x2={x1} y2={y + 22} stroke={INK} strokeWidth={8} />
        <line x1={x2} y1={y - 22} x2={x2} y2={y + 22} stroke={INK} strokeWidth={8} />
      </svg>
      <Label x={x1} y={y + 34} start={tn} size={60} color={GRN}>2024</Label>
      <Label x={x2} y={y + 34} start={tn + 6} size={60} color={VIO}>2025</Label>
      <Hop x1={x1} x2={x2} y={y - 6} H={100} start={tHop} color={INK} label="+1" lstart={tHop + 6} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={72} />
    <ChoiceRow x={60} y={510} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: peel the cube ----------
const Peel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const cx = 520, cy = 500, u = 28;
  const tCorner = wf(scene, 1, 'corner');
  const slide = ease(f, wf(scene, 1, 'take'), 36);
  const s = 1.8 * ease(f, L[2] + 30, 24);
  const k = ease(f, L[3] + 10, 25);
  const tTop = wf(scene, 2, 'top'), tFront = wf(scene, 2, 'front'), tSide = wf(scene, 2, 'side');
  const tRod = wf(scene, 4, 'rod'), tSingle = wf(scene, 5, 'single'), tMinus = wf(scene, 5, 'minus');
  const cT = f >= tTop ? GRN : NEU, cF = f >= tFront ? VIO : NEU, cS = f >= tSide ? AMB : NEU;
  const sq: [string, string, string] = f >= L[3] ? [GRN, VIO, AMB] : [cT, cF, cS];
  const base: Pc[] = f < L[3]
    ? slabs(s, sq)
    : pieces(s + k, k, { sq, rod: f >= tRod ? SLATE : NEU, corner: f >= tSingle ? RED : NEU }).map((p) => (p.k === 'corner' ? { ...p, off: [480 * ease(f, tMinus, 26), 0] as [number, number] } : p));
  const inner: Pc = { k: 'inner', b: [0, 7, 0, 7, 0, 7], col: VIO, grid: true, z: 999, off: [500 * slide, -60 * slide], op: f < tCorner ? 0 : ease(f, tCorner, 10) * 0.6 * (1 - ease(f, L[2], 16)) };
  return (
    <>
      <Cube pcs={[...base, inner]} cx={cx} cy={cy} u={u} />
      <NTS x={1100} y={770} start={10} />
      <Label x={690} y={690} start={wf(scene, 0, 'two thousand twenty five')} end={L[1]} size={64} color={VIO} weight={900}>2025</Label>
      <Label x={1020} y={670} start={wf(scene, 1, 'two thousand twenty four')} end={L[2] + 16} size={64} color={VIO} weight={900}>2024</Label>
      <Label x={775} y={250} center={false} start={tTop} end={L[4]} size={56} color={GRN} weight={900}>top</Label>
      <Label x={80} y={470} center={false} start={tFront} end={L[4]} size={56} color={VIO} weight={900}>front</Label>
      <Label x={810} y={560} center={false} start={tSide} end={L[4]} size={56} color={AMB} weight={900}>side</Label>
      <Label x={1250} y={330} start={wf(scene, 2, 'one')} end={L[3]} size={68} weight={900}>1 block thick</Label>
      <EqSplit x={1000} y={330} end={L[4]} parts={[[T`2024`, wf(scene, 3, 'two thousand twenty four')], [T`{}\times{}`, wf(scene, 3, 'by')], [T`2024`, wf(scene, 3, 'two thousand twenty four', 0, 0, 1)]]} size={76} />
      <Label x={1000} y={450} center={false} start={wf(scene, 3, 'square')} end={L[4]} size={56} color={MET}>a flat square</Label>
      <EqSplit x={1000} y={330} end={L[5]} parts={[[W('rod:\u00a0'), tRod], [W('2024 long'), wf(scene, 4, 'two thousand twenty four')]]} size={76} color={SLATE} />
      <Label x={1160} y={440} start={tMinus + 4} size={110} color={RED} weight={900}>− 1</Label>
    </>
  );
};

// ---------- solution 1: match the denominator ----------
const COLS = [GRN, VIO, AMB];
const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const s = 34, pitch = 430, x0 = 70, y0 = 270;
  const sl1 = ease(f, wf(scene, 0, 'along'), 40);
  const sl2 = ease(f, wf(scene, 2, 'rod'), 40);
  const names = ['top', 'front', 'side'].map((w) => wf(scene, 3, w));
  return (
    <>
      {[0, 1, 2].map((k) => {
        const p = k === 0 ? sl1 : sl2;
        const gap = 60 * (1 - p);
        return <RectU key={k} x={x0 + k * pitch} y={y0} s={s} col={COLS[k]} gap={gap} rodCol={p >= 1 ? COLS[k] : SLATE} />;
      })}
      {names.map((t, k) => <Label key={k} x={x0 + k * pitch + 136} y={190} start={t} size={60} color={COLS[k]} weight={900}>{['top', 'front', 'side'][k]}</Label>)}
      <EqSplit x={70} y={540} size={68} parts={[[T`2024 \times 2025`, wf(scene, 0, 'two thousand twenty four')], [T`{}={}`, wf(scene, 1, 'exactly')], [T`2025 \times 2024`, wf(scene, 1, 'bottom')]]} />
      <Label x={70} y={645} center={false} start={wf(scene, 1, 'bottom')} end={L[3]} size={56} color={GRN}>the bottom of the fraction</Label>
      <Label x={1520} y={330} start={wf(scene, 3, 'equal')} end={L[4]} size={130} weight={900}>= ?</Label>
      <Badge x={1520} y={400} value="3" start={L[4]} />
      <Confetti x={1520} y={400} start={L[4]} seed={3} />
      <ChoiceRow x={70} y={690} size={60} start={L[4]} greenAt={wf(scene, 4, 'choice c', 1)} />
      <NTS x={1240} y={570} start={wf(scene, 0, 'rod')} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: use a letter ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => at(scene, i));
  const e = 1.5 * ease(f, wf(scene, 2, 'those'), 24);
  const tail = L[6] + 14;
  const cols = { sq: [GRN, GRN, GRN] as [string, string, string], rod: VIO, corner: AMB };
  const small: Pc[] = [
    { k: 'inner', b: [0, 7, 0, 7, 0, 7], col: SLATE, grid: true, z: -9, off: [-330 * ease(f, wf(scene, 2, 'inner'), 20), 0] },
    ...pieces(e, 1, cols),
  ];
  const col = [SLATE, GRN, VIO, AMB];
  const cs = [wf(scene, 2, 'inner cube'), wf(scene, 2, 'squares'), wf(scene, 2, 'rods'), wf(scene, 2, 'block')];
  const chip = (i: number, x: number, y: number, label: string, tex: string) => (
    <Chip key={i} x={x} y={y} start={cs[i]} end={L[3]} color={col[i]} soft size={52}>
      <span>{label}</span><Tex tex={tex} size={56} color={col[i]} />
    </Chip>
  );
  return (
    <>
      <Win to={tail}>
        <div style={{ position: 'absolute', left: 1190, top: 170, whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac{${MAIN_N}}{${MAIN_D}}`} size={60} /></div>
      </Win>
      <Terms x={60} y={190} end={tail} parts={[{ t: T`n = 2024`, s: wf(scene, 0, 'n') }, { t: T`\quad n + 1 = 2025`, s: wf(scene, 0, 'plus') }]} />
      <Terms x={60} y={290} end={tail} parts={[
        { t: T`(n+1)^3 ={}`, s: L[1] },
        { t: T`n^3`, s: wf(scene, 1, 'cubed'), cs: cs[0], c2: SLATE, strike: wf(scene, 3, 'cubed') },
        { t: T`{}+ 3n^2`, s: wf(scene, 1, 'squared'), cs: cs[1], c2: GRN },
        { t: T`{}+ 3n`, s: wf(scene, 1, 'three', 0, 0, 1), cs: cs[2], c2: VIO },
        { t: T`{}+ 1`, s: wf(scene, 1, 'one'), cs: cs[3], c2: AMB, strike: wf(scene, 3, 'one') },
      ]} />
      <Win from={L[2]} to={L[3]}>
        <Cube pcs={small} cx={570} cy={625} u={22} />
        {chip(0, 900, 470, 'inner cube ', 'n^3')}
        {chip(1, 1400, 470, 'squares ', '3n^2')}
        {chip(2, 900, 640, 'rods ', '3n')}
        {chip(3, 1400, 640, 'block ', '1')}
      </Win>
      <Terms x={60} y={390} end={tail} parts={[
        { t: T`(n+1)^3`, s: L[3] },
        { t: T`{}- n^3`, s: wf(scene, 3, 'cubed') },
        { t: T`{}- 1`, s: wf(scene, 3, 'one') },
        { t: T`{}= 3n^2`, s: wf(scene, 3, 'squared') },
        { t: T`{}+ 3n`, s: wf(scene, 3, 'three', 0, 0, 1) },
      ]} />
      <Terms x={60} y={480} end={tail} parts={[
        { t: T`3n^2 + 3n ={}`, s: L[4] },
        { t: T`3n`, s: wf(scene, 4, 'three', 0, 0, 1) },
        { t: T`(n+1)`, s: wf(scene, 4, 'neighbor') },
      ]} />
      <EqSplit x={60} y={580} end={tail} size={72} parts={[
        [<Swap key="g" a={T`\dfrac{3n\,(n+1)}{n\,(n+1)}`} b={T`\dfrac{3\,${CAN('n')}\,${CAN('(n+1)')}}{${CAN('n')}\,${CAN('(n+1)')}}`} at={wf(scene, 5, 'cancel')} size={72} />, wf(scene, 5, 'bottom')],
        [T`{}= 3`, wf(scene, 5, 'three')],
      ]} />
      <Terms x={60} y={190} end={INF} parts={[{ t: T`n = 2,\quad n + 1 = 3`, s: wf(scene, 6, 'two') }]} />
      <Terms x={60} y={300} parts={[
        { t: T`3^3 - 2^3 - 1`, s: wf(scene, 6, 'three') },
        { t: T`{}= 27`, s: wf(scene, 6, 'twenty seven') },
        { t: T`{}- 8`, s: wf(scene, 6, 'eight') },
        { t: T`{}- 1`, s: wf(scene, 6, 'one') },
        { t: T`{}= 18`, s: wf(scene, 6, 'eighteen') },
      ]} />
      <Terms x={60} y={410} parts={[
        { t: T`2`, s: wf(scene, 7, 'two') },
        { t: T`{}\times 3`, s: wf(scene, 7, 'three') },
        { t: T`{}= 6`, s: wf(scene, 7, 'six') },
      ]} />
      <Terms x={60} y={520} parts={[
        { t: T`18`, s: wf(scene, 7, 'eighteen') },
        { t: T`{}\div 6`, s: wf(scene, 7, 'six', 0, 0, 1) },
        { t: T`{}= 3`, s: wf(scene, 7, 'three', 0, 0, 1) },
      ]} />
      <Label x={60} y={660} center={false} start={wf(scene, 8, 'when')} end={INF} size={56}>Pick it when:</Label>
      <Chip x={440} y={650} start={wf(scene, 8, 'huge')} color={VIO} soft size={52}>numbers are huge</Chip>
      <Chip x={1010} y={650} start={wf(scene, 8, 'sit')} color={GRN} soft size={52}>they sit side by side</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, e: number) => (
    <Chip x={90} y={190} start={a} end={e} color={RED} size={56}>{l} {v} ✗</Chip>
  );
  const cx = 560, cy = 530, u = 25;
  const f = useCurrentFrame();
  const t2 = wf(scene, 2, 'two thousand twenty four');
  const tl = Array.from({ length: 7 }, (_, k) => t2 + k * 12);
  const stack: Pc[] = Array.from({ length: 7 }, (_, k) => ({ k: `l${k}`, b: [0, 8, 0, 7, k, k + 1] as Box, col: GRN, grid: true, op: ease(f, tl[k], 8) }));
  const extra: Pc = { k: 'l7', b: [0, 8, 0, 7, 7, 8], col: RED, grid: true, op: ease(f, wf(scene, 3, 'more'), 8) };
  const sx = 1500;
  const shell: Pc[] = slabs(1.5, [AMB, AMB, AMB], ease(f, wf(scene, 3, 'shell'), 10));
  return (
    <>
      {hdr('A', '1', wf(scene, 0, 'one'), L[1])}
      {hdr('B', '2', wf(scene, 1, 'two'), L[2])}
      {hdr('D', '2024', wf(scene, 2, 'd'), L[4])}
      <Chip x={470} y={190} start={wf(scene, 2, 'e')} end={L[4]} color={RED} size={56}>E 2025 ✗</Chip>
      <Chip x={90} y={190} start={L[4]} color={RED} size={56}>without − 1 ✗</Chip>
      {/* A: one rectangle */}
      <Win from={0} to={L[1]}>
        <RectU x={700} y={330} s={30} col={GRN} />
        <Label x={820} y={600} start={wf(scene, 0, 'only')} size={60} color={RED}>just one rectangle</Label>
        <NTS x={60} y={770} start={4} />
      </Win>
      {/* B: two rectangles + a ghost */}
      <Win from={L[1]} to={L[2]}>
        <RectU x={420} y={330} s={30} col={GRN} />
        <RectU x={760} y={330} s={30} col={VIO} />
        <RectU x={1100} y={330} s={30} col={AMB} ghost op={ease(f, wf(scene, 1, 'missed'), 10)} />
        <Label x={1220} y={600} start={wf(scene, 1, 'missed')} size={60} color={RED}>a side missed</Label>
        <NTS x={60} y={770} start={L[1]} />
      </Win>
      {/* D, E: the stack nearly fills the cube, the shell is thin */}
      <Win from={L[2]} to={L[4]}>
        <Wire cx={cx} cy={cy} u={u} />
        <Cube pcs={[...stack, ...(f >= wf(scene, 3, 'more') ? [extra] : [])]} cx={cx} cy={cy} u={u} />
        <Label x={1030} y={450} start={t2} end={L[3]} size={60} color={RED}>2024 rectangles</Label>
        <Label x={1030} y={450} start={L[3]} size={60} color={RED}>2025 rectangles</Label>
        <Cube pcs={shell} cx={sx} cy={cy} u={u} />
        <Label x={sx} y={190} start={wf(scene, 3, 'shell')} size={56} color={MET}>our shell</Label>
        <Label x={sx} y={765} start={wf(scene, 3, 'one block thick')} size={60} color={RED}>1 block thick</Label>
        <NTS x={60} y={770} start={L[2]} />
      </Win>
      {/* the corner block */}
      <Win from={L[4]} to={INF}>
        {[0, 1, 2].map((k) => <RectU key={k} x={120 + k * 370} y={330} s={30} col={COLS[k]} />)}
        <div style={{ position: 'absolute', left: 1318, top: 330, width: 30, height: 30, borderRadius: 6, background: RED, opacity: ease(f, wf(scene, 4, 'extra'), 8) }} />
        <Label x={1333} y={375} start={wf(scene, 4, 'extra')} size={52} color={RED}>extra block</Label>
        <Label x={960} y={600} start={wf(scene, 4, 'whole')} size={72} color={RED}>not a whole number</Label>
        <NTS x={60} y={770} start={L[4]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const V_N = T`41^3 - 40^3 - 1`;
const V_D = T`41`;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard x={120} y={270} w={1680} sz={84} num={V_N} den={V_D} tn={wf(scene, 0, 'top')} td={wf(scene, 1, 'only')} tq={wf(scene, 1, 'equal')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={270} w={1240} sz={76} num={V_N} den={V_D} />
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const tr = wf(scene, 0, 'three');
  return (
    <>
      {[0, 1, 2].map((k) => <RectU key={k} x={100 + k * 270} y={190} s={20} col={COLS[k]} op={ease(f, tr + k * 8, 8)} />)}
      <NTS x={830} y={230} start={tr} />
      <div style={{ position: 'absolute', left: 1330, top: 170, whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac{${V_N}}{${V_D}}`} size={64} /></div>
      <EqSplit x={100} y={370} end={L[1]} size={68} parts={[[T`40`, wf(scene, 0, 'forty')], [T`{}\times{}`, wf(scene, 0, 'by')], [T`41`, wf(scene, 0, 'one')]]} />
      <EqSplit x={100} y={370} size={68} parts={[[T`3`, wf(scene, 1, 'three')], [T`{}\times 40`, wf(scene, 1, 'forty')], [T`{}\times 41`, wf(scene, 1, 'one')]]} end={INF} />
      <EqSplit x={100} y={520} size={72} parts={[
        [<Swap key="v" a={T`\dfrac{3 \times 40 \times 41}{41}`} b={T`\dfrac{3 \times 40 \times ${CAN('41')}}{${CAN('41')}}`} at={wf(scene, 2, 'cancels')} size={72} />, wf(scene, 2, 'forty', 0, 0, 0)],
        [T`{}= 3`, wf(scene, 2, 'three')],
        [T`{}\times 40`, wf(scene, 2, 'forty', 0, 0, 1)],
        [T`{}= 120`, L[3]],
      ]} />
      <Badge x={1560} y={560} value="120" start={L[3]} size={260} />
      <Confetti x={1560} y={560} start={L[3]} seed={7} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2].map((i) => at(scene, i));
  const cx = 620, cy = 520, u = 26;
  const tC = wf(scene, 1, 'cancel');
  const s = 1.8 * ease(f, tC, 24);
  const k = ease(f, wf(scene, 1, 'only'), 25);
  const col = { sq: [GRN, VIO, AMB] as [string, string, string], rod: SLATE, corner: RED };
  const inner: Pc = { k: 'inner', b: [0, 7, 0, 7, 0, 7], col: VIO, grid: true, z: 999, op: f < L[1] ? 0 : 0.6 * ease(f, L[1], 10) * (1 - ease(f, tC, 16)) };
  return (
    <>
      <Win from={0} to={L[1]}>
        <Chip x={700} y={380} center start={wf(scene, 0, 'n')} color={GRN} size={110}>n</Chip>
        <Chip x={1200} y={380} center start={wf(scene, 0, 'plus') - 24} color={VIO} size={110}>n + 1</Chip>
        <Label x={700} y={240} start={4} size={84} weight={900}>2024</Label>
        <Label x={1200} y={240} start={4} size={84} weight={900}>2025</Label>
        <Label x={950} y={610} start={wf(scene, 0, 'neighbors')} size={72} weight={900}>neighbors</Label>
      </Win>
      <Win from={L[1]} to={INF}>
        <Cube pcs={[...pieces(s + k, k, col).map((p) => (p.k === 'corner' ? { ...p, op: 1 - k } : p)), inner]} cx={cx} cy={cy} u={u} />
        <Chip x={1450} y={500} center start={wf(scene, 1, 'small')} color={GRN} size={64}>a few small pieces</Chip>
        <NTS x={1240} y={770} start={L[1]} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-peel': Peel,
  'sol1-match': Match,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bare fraction with two giant cubed numbers. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Too Big', <span key="u" style={{ color: RED }}>to Cube?</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <Tex tex={T`2025^3 - 2024^3`} size={78} />
      <Tex tex={T`{}- 1`} size={92} />
      <div style={{ width: 620, height: 12, borderRadius: 6, background: INK, margin: '14px 0' }} />
      <Tex tex={T`2025 \times 2024`} size={78} />
    </div>
  </ThumbFrame>
);

export type { Scene };
