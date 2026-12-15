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

export const SLUG = '2026-12-14-tunnel-double-paint';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // tunnel rim
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const S3 = 0.866;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of a word in line i (words.json). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === w) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${w}" #${nth} not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- colour helpers ----------
const hx = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hx(a);
  const B = hx(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const sh = (c: string, k: number) => mix(c, '#000000', k);
const c01 = (v: number) => Math.max(0, Math.min(1, v));

// ---------- isometric cube of unit cubes ----------
type G = { n: number; nz?: number; h: number; u: number; cx: number; cy: number };
const NZ = (g: G) => g.nz ?? g.n;
const LO = (g: G) => (g.n - g.h) / 2;
const holeAt = (g: G, x: number, y: number) => g.h > 0 && x >= LO(g) && x < LO(g) + g.h && y >= LO(g) && y < LO(g) + g.h;
/** screen point of box coordinates (a, b, c): a,b along the two ground axes, c up. */
const P = (g: G, a: number, b: number, c: number): [number, number] => [
  g.cx + (a - b) * g.u * S3,
  g.cy + (a + b - g.n) * g.u * 0.5 - (c - NZ(g) / 2) * g.u,
];
const OUTN = (g: G, x: number, y: number, z: number) =>
  (x === 0 || x === g.n - 1 ? 1 : 0) + (y === 0 || y === g.n - 1 ? 1 : 0) + (z === 0 || z === NZ(g) - 1 ? 1 : 0);
/** cell shares a whole face with the hole */
const FNB = (g: G, x: number, y: number) => {
  const l = LO(g);
  const e = l + g.h;
  const inX = x >= l && x < e;
  const inY = y >= l && y < e;
  return (inX && (y === l - 1 || y === e)) || (inY && (x === l - 1 || x === e));
};
/** cell touches the hole only at a corner */
const DIAG = (g: G, x: number, y: number) => {
  const l = LO(g);
  const e = l + g.h;
  return (x === l - 1 || x === e) && (y === l - 1 || y === e);
};

type Fx = { c?: string; out?: string; dash?: boolean; dim?: boolean; faces?: Partial<Record<'top' | 'left' | 'right', string>> };
const BASE = { top: '#f2f2f2', left: '#d9d9d9', right: '#bfbfbf' };
const WALL = { top: '#9a9a9a', left: '#8a8a8a', right: '#777777' };
const TINT = { top: '#bff0de', left: '#a6e6cd', right: '#8fdcc0' };
const WALLT = { top: '#6cc3a4', left: '#5db598', right: '#4fa68a' };

const Cube: React.FC<{
  g: G;
  fx?: (x: number, y: number, z: number) => Fx | undefined;
  tintOut?: number;
  tintIn?: number;
  spread?: number;
  zgap?: number;
  shape?: (x: number, y: number, z: number) => boolean;
  opacity?: number;
}> = ({ g, fx, tintOut = 0, tintIn = 0, spread = 0, zgap = 0, shape, opacity = 1 }) => {
  if (opacity <= 0.001) return null;
  const n = g.n;
  const nz = NZ(g);
  const inC = (x: number, y: number, z: number) => x >= 0 && x < n && y >= 0 && y < n && z >= 0 && z < nz && !holeAt(g, x, y) && (!shape || shape(x, y, z));
  const cells: [number, number, number][] = [];
  for (let z = 0; z < nz; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (inC(x, y, z)) cells.push([x, y, z]);
  cells.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]) || a[2] - b[2]);
  const all = spread > 0.001 || zgap > 0.001;
  const sw = g.u < 30 ? 1 : 1.5;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity }} width={1} height={1}>
      {cells.map(([x, y, z]) => {
        const o = [(x - (n - 1) / 2) * spread, (y - (n - 1) / 2) * spread, z * zgap + (z - (nz - 1) / 2) * spread];
        const V = (a: number, b: number, c: number) => P(g, a + o[0], b + o[1], c + o[2]);
        const poly = (pts: number[][]) => pts.map((p) => V(p[0], p[1], p[2]).join(',')).join(' ');
        const f = fx?.(x, y, z);
        const k = (x + y + z) / Math.max(1, n + n + nz - 3);
        const col = (face: 'top' | 'left' | 'right', wall: boolean) => {
          if (f?.faces?.[face]) return f.faces[face] as string;
          if (f?.c) return face === 'top' ? f.c : face === 'left' ? sh(f.c, 0.12) : sh(f.c, 0.24);
          const tp = wall ? tintIn : tintOut;
          return mix(wall ? WALL[face] : BASE[face], wall ? WALLT[face] : TINT[face], c01((tp - k) * 5));
        };
        const stroke = f?.out ?? '#333333';
        const sww = f?.out ? 4 : sw;
        const da = f?.dash ? '9 7' : undefined;
        const op = f?.dim ? 0.28 : 1;
        const showTop = all || !inC(x, y, z + 1);
        const showR = all || !inC(x + 1, y, z);
        const showL = all || !inC(x, y + 1, z);
        return (
          <g key={`${x}-${y}-${z}`} opacity={op} strokeLinejoin="round">
            {showL && <polygon points={poly([[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]])} fill={col('left', holeAt(g, x, y + 1))} stroke={stroke} strokeWidth={sww} strokeDasharray={da} />}
            {showR && <polygon points={poly([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]])} fill={col('right', holeAt(g, x + 1, y))} stroke={stroke} strokeWidth={sww} strokeDasharray={da} />}
            {showTop && <polygon points={poly([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]])} fill={col('top', false)} stroke={stroke} strokeWidth={sww} strokeDasharray={da} />}
          </g>
        );
      })}
    </svg>
  );
};

/** The 12 outer edges of the big cube, one after another (hidden back edges dashed). */
const EDGE_LIST = (g: G): [number[], number[], boolean][] => {
  const n = g.n;
  const H = NZ(g);
  return [
    [[0, 0, H], [n, 0, H], false], [[n, 0, H], [n, n, H], false], [[n, n, H], [0, n, H], false], [[0, n, H], [0, 0, H], false],
    [[n, 0, 0], [n, n, 0], false], [[n, n, 0], [0, n, 0], false],
    [[n, 0, 0], [n, 0, H], false], [[n, n, 0], [n, n, H], false], [[0, n, 0], [0, n, H], false],
    [[0, 0, 0], [n, 0, 0], true], [[0, 0, 0], [0, n, 0], true], [[0, 0, 0], [0, 0, H], true],
  ];
};
const Edges: React.FC<{ g: G; times: number[]; color?: string; end?: number; w?: number }> = ({ g, times, color = VIO, end = INF, w = 13 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - ease(f, end - 7, 7) }} width={1} height={1}>
      {EDGE_LIST(g).map(([a, b, hid], i) => {
        const p = ease(f, times[i], 9);
        if (p <= 0) return null;
        const A = P(g, a[0], a[1], a[2]);
        const B = P(g, b[0], b[1], b[2]);
        return <line key={i} x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p} stroke={color} strokeWidth={hid ? 8 : w} strokeLinecap="round" strokeDasharray={hid ? '2 14' : undefined} />;
      })}
    </svg>
  );
};

/** A pulsing outline of the whole cube. */
const Outline: React.FC<{ g: G; start: number; color?: string }> = ({ g, start, color = VIO }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 40;
  if (t < 0 || t > 1) return null;
  const n = g.n;
  const H = NZ(g);
  const pts = [[0, 0, H], [n, 0, H], [n, 0, 0], [n, n, 0], [0, n, 0], [0, n, H]].map((p) => P(g, p[0], p[1], p[2]).join(',')).join(' ');
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      <polygon points={pts} fill="none" stroke={color} strokeWidth={14} strokeLinejoin="round" opacity={Math.sin(Math.PI * t)} />
    </svg>
  );
};

/** Dashed arrow straight down through the tunnel (top to bottom). */
const DownArrow: React.FC<{ g: G; start: number; dur?: number; end?: number; color?: string }> = ({ g, start, dur = 40, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const A = P(g, g.n / 2, g.n / 2, NZ(g) + 1.6);
  const B = P(g, g.n / 2, g.n / 2, -0.9);
  const y = A[1] + (B[1] - A[1]) * p;
  const yT = P(g, g.n / 2, g.n / 2, NZ(g))[1];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - ease(f, end - 7, 7) }} width={1} height={1}>
      <line x1={A[0]} y1={A[1]} x2={A[0]} y2={Math.min(y, yT)} stroke={color} strokeWidth={10} strokeDasharray="18 14" strokeLinecap="round" />
      {y > yT && <line x1={A[0]} y1={yT} x2={A[0]} y2={y} stroke={color} strokeWidth={10} strokeDasharray="18 14" strokeLinecap="round" opacity={0.3} />}
      {p > 0.97 && <polygon points={`${B[0] - 26},${B[1] - 34} ${B[0] + 26},${B[1] - 34} ${B[0]},${B[1] + 4}`} fill={color} opacity={0.3} />}
    </svg>
  );
};

// ---------- top-down layer map ----------
type MFx = { c?: string; out?: string; dash?: boolean };
const LMap: React.FC<{ x: number; y: number; cell: number; n?: number; h?: number; fx?: (i: number, j: number) => MFx | undefined; base?: string; opacity?: number }> = ({
  x, y, cell, n = 6, h = 2, fx, base = '#eceef4', opacity = 1,
}) => {
  if (opacity <= 0.001) return null;
  const l = (n - h) / 2;
  const cells = [];
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const hole = i >= l && i < l + h && j >= l && j < l + h;
      const f = hole ? undefined : fx?.(i, j);
      cells.push(
        <rect key={`${i}-${j}`} x={i * cell + 1.5} y={j * cell + 1.5} width={cell - 3} height={cell - 3} rx={cell * 0.06} fill={hole ? '#262a36' : f?.c ?? base} stroke={f?.out ?? (hole ? '#262a36' : '#b9bfcf')} strokeWidth={f?.out ? Math.max(4, cell * 0.07) : 2} strokeDasharray={f?.dash ? `${cell * 0.12} ${cell * 0.09}` : undefined} />,
      );
    }
  }
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity }} width={n * cell} height={n * cell}>
      {cells}
    </svg>
  );
};
const ringN = (n: number, i: number, j: number) => i === 0 || j === 0 || i === n - 1 || j === n - 1;
const cornerN = (n: number, i: number, j: number) => (i === 0 || i === n - 1) && (j === 0 || j === n - 1);
const sideId = (n: number, i: number, j: number) => (j === 0 ? 0 : i === n - 1 ? 1 : j === n - 1 ? 2 : 3);
/** hole side of a face-sharing cell: 0 top, 1 right, 2 bottom, 3 left, -1 none (n = 6, h = 2 or general) */
const holeSide = (n: number, h: number, i: number, j: number) => {
  const l = (n - h) / 2;
  const e = l + h;
  if (i >= l && i < e && j === l - 1) return 0;
  if (j >= l && j < e && i === e) return 1;
  if (i >= l && i < e && j === e) return 2;
  if (j >= l && j < e && i === l - 1) return 3;
  return -1;
};
const isDiag = (n: number, h: number, i: number, j: number) => {
  const l = (n - h) / 2;
  const e = l + h;
  return (i === l - 1 || i === e) && (j === l - 1 || j === e);
};

// ---------- small building blocks ----------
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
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
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span style={{ whiteSpace: 'nowrap' }}>{children}</span>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const winO = (f: number, from: number, to = INF) => ease(f, from, 10) * (1 - ease(f, to - 8, 8));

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

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const PromptCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[] }> = ({ x, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const mm = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, 0, 8) }}>
      A {mk(mm(0), '6 × 6 × 6')} cube is built from unit cubes. A {mk(mm(1), '2 × 2 square tunnel')} goes straight through its center from the top face to the bottom face, as shown. {mk(mm(2), 'The outside and the inside of the tunnel are painted.')} Then the cubes are pulled apart. How many of the unit cubes have {mk(mm(3), 'exactly two painted faces')}?
    </div>
  );
};
const CH = ['32', '48', '56', '60', '64'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- shared fx ----------
const edgeFx = (g: G) => (x: number, y: number, z: number): Fx | undefined => {
  const o = OUTN(g, x, y, z);
  return o === 2 ? { c: VIO } : o === 3 ? { c: AMB } : undefined;
};
const rimFx = (g: G, top: boolean, bottom = false) => (x: number, y: number, z: number): Fx | undefined => {
  if (!FNB(g, x, y)) return undefined;
  if ((top && z === NZ(g) - 1) || (bottom && z === 0)) return { c: GRN };
  return undefined;
};
const MAIN: G = { n: 6, h: 2, u: 48, cx: 520, cy: 440 };

// =============================================================== intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { n: 6, h: 2, u: 56, cx: 960, cy: 470 };
  const q = wd(scene, 0, 'which');
  const pulse = 1 + 0.12 * Math.sin((f - q) / 4);
  return (
    <>
      <Cube g={g} />
      <Chip x={960} y={50} center start={0} color={VIO} size={52}>Oakley&apos;s challenge</Chip>
      {f >= q && (
        <div style={{ position: 'absolute', left: 960 - 80, top: 160, width: 160, textAlign: 'center', fontSize: 170, fontWeight: 900, color: VIO, opacity: ease(f, q, 8), transform: `scale(${pulse})` }}>?</div>
      )}
      <Chip x={1370} y={420} center start={wd(scene, 0, 'two')} color={GRN} soft size={52}>
        exactly 2<br />painted faces?
      </Chip>
    </>
  );
};

// =============================================================== question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { n: 6, h: 2, u: 56 - 8 * k, cx: 960 - 490 * k, cy: 470 + 10 * k };
  const tOut = wd(scene, 3, 'outside');
  const tIn = wd(scene, 3, 'inside');
  const tEx = wd(scene, 3, 'pulled');
  const bump = ease(f, tEx, 14) * (1 - ease(f, tEx + 36, 26));
  const pulses = [wd(scene, 5, 'thirty-two'), wd(scene, 5, 'forty-eight'), wd(scene, 5, 'fifty-six'), wd(scene, 5, 'sixty'), wd(scene, 5, 'sixty-four')];
  return (
    <>
      <Cube g={g} tintOut={c01((f - tOut) / 40) * 1.3} tintIn={c01((f - tIn) / 40) * 1.3} spread={0.17 * bump} />
      <Outline g={g} start={wd(scene, 1, 'six')} />
      <DownArrow g={g} start={wd(scene, 2, 'straight')} dur={50} end={tOut} />
      <PromptCard x={880} y={140} w={1000} sz={48} m={[wd(scene, 1, 'six'), wd(scene, 2, 'two'), tOut, wd(scene, 4, 'exactly')]} />
      <ChoiceRow x={910} y={700} size={52} pulses={pulses} />
    </>
  );
};

// =============================================================== asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wd(scene, 0, 'outside');
  const tB = wd(scene, 0, 'wall');
  const A: G = { n: 1, nz: 1, h: 0, u: 70, cx: 1560, cy: 700 };
  const B: G = { n: 3, nz: 1, h: 1, u: 40, cx: 1770, cy: 690 };
  return (
    <>
      <PromptCard x={60} y={130} w={1800} sz={48} />
      <ChoiceRow x={80} y={490} size={50} />
      <EqSplit x={80} y={625} size={64} parts={[[W('Paint = a face on the outside,'), wd(scene, 0, 'paint')], [W('or on a tunnel wall'), wd(scene, 0, 'or')]]} />
      <EqSplit x={80} y={735} size={64} parts={[[W('Goal: exactly'), wd(scene, 1, 'exactly')], [W('2'), wd(scene, 1, 'two')], [W('painted faces'), wd(scene, 1, 'faces')], [W('(not 1,'), wd(scene, 1, 'one')], [W('not 3)'), wd(scene, 1, 'three')]]} />
      <Cube g={A} fx={() => ({ faces: { top: '#7fe0bd' } })} opacity={ease(f, tA, 10)} />
      <Cube g={B} tintIn={2} opacity={ease(f, tB, 10)} />
    </>
  );
};

// =============================================================== pause
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Cube g={{ n: 6, h: 2, u: 36, cx: 270, cy: 450 }} tintOut={2} tintIn={2} />
    <PromptCard x={500} y={120} w={900} sz={48} />
    <ChoiceRow x={510} y={735} size={50} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// =============================================================== sol1-edges
const Edges1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const t12 = wd(scene, 1, 'twelve');
  const times = Array.from({ length: 12 }, (_, i) => wd(scene, 1, 'cube') + i * 2);
  const tCorner = wd(scene, 2, 'corners');
  const tMid = wd(scene, 3, 'four');
  const col: G = { n: 1, nz: 6, h: 0, u: 58, cx: 1250, cy: 500 };
  const slide = 1 - ease(f, L3, 20);
  const colG = { ...col, cx: col.cx - 250 * slide };
  const colAmb = f >= tCorner;
  const top = P(col, 0.5, 0.5, 5.5);
  const bot = P(col, 0.5, 0.5, 0.5);
  const fx = (x: number, y: number, z: number): Fx | undefined => {
    const o = OUTN(g, x, y, z);
    if (o === 3 && f >= tCorner) return { c: AMB };
    if (o === 2 && f >= tMid) return { c: VIO };
    return undefined;
  };
  // the pulse on one edge at "edge" (line 2)
  const eT = wd(scene, 1, 'edge');
  return (
    <>
      <Cube g={g} tintOut={2} tintIn={2} fx={fx} />
      <Edges g={g} times={times} end={L4} />
      <Edges g={g} times={[eT, 9e8, 9e8, 9e8, 9e8, 9e8, 9e8, 9e8, 9e8, 9e8, 9e8, 9e8]} end={t12} />
      <Label x={1000} y={190} center={false} w={860} size={56} weight={900} color={VIO} start={wd(scene, 0, 'two')} end={L2}>2 painted faces = where 2 painted surfaces meet</Label>
      <Chip x={1100} y={330} start={wd(scene, 1, 'twelve')} end={L3} color={VIO} size={64}>12 edges</Chip>
      {/* L3: one edge column steps out */}
      {f >= L3 && f < L4 + 6 && (
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, L3, 10) * (1 - ease(f, L4 - 2, 8)) }}>
          <Cube g={colG} tintOut={2} tintIn={2} fx={(x, y, z) => (colAmb && (z === 0 || z === 5) ? { c: AMB } : undefined)} />
          <Label x={1420} y={440} center={false} start={wd(scene, 2, 'six')} size={60} weight={900}>6 cubes</Label>
          <Label x={top[0] + 90} y={top[1] - 30} center={false} start={tCorner} size={50} color={AMB}>corner</Label>
          <Label x={bot[0] + 90} y={bot[1] - 30} center={false} start={tCorner + 6} size={50} color={AMB}>corner</Label>
          <Chip x={1330} y={740} start={wd(scene, 2, 'three')} color={AMB} soft size={50}>3 painted faces</Chip>
        </div>
      )}
      {/* L4 */}
      <EqSplit x={1000} y={250} parts={[[T`6 - 2 =`, wd(scene, 3, 'six')], [vc('4'), wd(scene, 3, 'four')]]} />
      <EqSplit x={1000} y={360} parts={[[T`12 \times 4 =`, wd(scene, 3, 'twelve')], [vc('48'), wd(scene, 3, 'forty-eight')]]} />
      <Chip x={1190} y={520} center start={wd(scene, 3, 'forty-eight')} color={VIO} size={80}>48 so far</Chip>
    </>
  );
};

// =============================================================== sol1-tunnel
const Tunnel1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { n: 6, h: 2, u: 30, cx: 1560, cy: 300 };
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const t2 = wd(scene, 1, 'two');
  const tSide = [t2, t2 + 12, t2 + 24, t2 + 36];
  const tRim = wd(scene, 2, 'eight');
  const tBot = wd(scene, 2, 'bottom');
  const tDiag = wd(scene, 3, 'four');
  const mapFx = (i: number, j: number): MFx | undefined => {
    const s = holeSide(6, 2, i, j);
    if (s >= 0 && f >= tSide[s]) return { c: GRN };
    if (isDiag(6, 2, i, j) && f >= tDiag) return { out: RED, dash: true };
    return undefined;
  };
  const CELL = 100;
  const MX = 130;
  const MY = 150;
  // tick marks on the shared side of the hole
  const l = 2;
  const e = 4;
  const ticks = [
    [MX + l * CELL, MY + l * CELL, MX + e * CELL, MY + l * CELL],
    [MX + e * CELL, MY + l * CELL, MX + e * CELL, MY + e * CELL],
    [MX + l * CELL, MY + e * CELL, MX + e * CELL, MY + e * CELL],
    [MX + l * CELL, MY + l * CELL, MX + l * CELL, MY + e * CELL],
  ];
  const diagG: G = { n: 2, nz: 1, h: 0, u: 90, cx: 1030, cy: 430 };
  const tCtc = wd(scene, 3, 'meet');
  const tEdge = wd(scene, 3, 'edge');
  const sh1 = P(diagG, 1, 1, 0);
  const sh2 = P(diagG, 1, 1, 1);
  const hl = P(diagG, 0.5, 1.5, 1);
  return (
    <>
      <LMap x={MX} y={MY} cell={CELL} fx={mapFx} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {ticks.map((t, i) => (f >= tSide[i] ? <line key={i} x1={t[0]} y1={t[1]} x2={t[2]} y2={t[3]} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={ease(f, tSide[i], 8)} /> : null))}
      </svg>
      <Label x={MX + 3 * CELL} y={MY + 3 * CELL - 38} start={wd(scene, 0, 'two', 0, -2)} end={L3} size={56} weight={900} color="#fff">2 × 2</Label>
      {/* L2 labels */}
      <Label x={790} y={190} center={false} start={wd(scene, 1, 'eight')} end={L3} size={60} weight={900} color={GRN}>8 cubes</Label>
      <Label x={790} y={270} center={false} start={t2} end={L3} size={52}>2 on each side</Label>
      <Label x={790} y={345} center={false} start={wd(scene, 1, 'four')} end={L3} size={52}>4 sides</Label>
      {/* small iso cube for orientation */}
      <Cube g={g} tintOut={2} tintIn={2} fx={(x, y, z) => (f >= tRim && z === 5 && FNB(g, x, y) ? { c: GRN } : undefined)} />
      <EqSplit x={1560} y={470} center size={64} parts={[[W('top + wall'), wd(scene, 2, 'painted')], [W('= 2 faces'), wd(scene, 2, 'two')]]} end={L4} />
      <Label x={1090} y={620} start={tBot} end={L4} size={52} color={GRN}>bottom layer</Label>
      <LMap x={1428} y={560} cell={44} opacity={winO(f, tBot, L4)} fx={(i, j) => (holeSide(6, 2, i, j) >= 0 ? { c: GRN } : undefined)} />
      {/* L4: corners touch only along an edge */}
      <Label x={790} y={190} center={false} start={wd(scene, 3, 'cubes')} end={at(scene, 4)} size={56} weight={900} color={RED}>4 corner cubes</Label>
      <Win from={tCtc} to={INF}>
        <Cube g={diagG} tintOut={2} tintIn={2} shape={(x, y) => x === 1 && y === 0} fx={() => ({ c: GRN })} />
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
          {[[[0, 2, 0], [1, 2, 0], [1, 2, 1], [0, 2, 1]], [[1, 1, 0], [1, 2, 0], [1, 2, 1], [1, 1, 1]], [[0, 1, 1], [1, 1, 1], [1, 2, 1], [0, 2, 1]]].map((q, i) => (
            <polygon key={i} points={q.map((v) => P(diagG, v[0], v[1], v[2]).join(',')).join(' ')} fill="#2a2f3a" fillOpacity={0.35} stroke="#555b6b" strokeWidth={4} strokeDasharray="9 7" strokeLinejoin="round" />
          ))}
          {f >= tEdge && <line x1={sh1[0]} y1={sh1[1]} x2={sh2[0]} y2={sh2[1]} stroke={RED} strokeWidth={14} strokeLinecap="round" />}
        </svg>
        <Label x={hl[0]} y={hl[1] - 105} size={50} weight={900} color={C.muted} start={tCtc}>hole</Label>
      </Win>
      <Label x={1030} y={620} start={wd(scene, 4, 'edge')} size={52} color={RED}>edge only</Label>
      <Label x={1030} y={690} start={wd(scene, 4, 'one')} size={52} color={RED}>→ 1 painted face (top)</Label>
    </>
  );
};

// =============================================================== sol1-total
const Total1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 1);
  const tE = wd(scene, 1, 'e');
  const g: G = { n: 6, h: 2, u: 30, cx: 330, cy: 380 };
  const t48 = wd(scene, 0, 'forty-eight');
  const t8a = wd(scene, 0, 'eight');
  const t8b = wd(scene, 0, 'eight', 1);
  return (
    <>
      <Cube g={g} tintOut={2} tintIn={2} fx={(x, y, z) => {
        const o = OUTN(g, x, y, z);
        if (o === 2 && f >= t48) return { c: VIO };
        if (o === 3 && f >= t48) return { c: AMB };
        if (f >= t8a && z === 5 && FNB(g, x, y)) return { c: GRN };
        return undefined;
      }} />
      <EqSplit x={960} y={300} center size={110} parts={[[vc('48'), t48], [T`+ ${gc('8')}`, t8a], [T`+ ${gc('8')}`, t8b], [T`= ?`, wd(scene, 0, 'makes')]]} end={at(scene, 1)} />
      <EqSplit x={960} y={300} center size={110} parts={[[T`${vc('48')} + ${gc('8')} + ${gc('8')} =`, at(scene, 1)], [T`64`, wd(scene, 1, 'sixty-four')]]} lastColor={OK} />
      <ChoiceRow x={490} y={600} size={60} start={at(scene, 1)} greenAt={tE} />
      <Confetti x={1560} y={450} start={tE} seed={5} />
      <Badge x={1560} y={450} value="64" start={tE} />
      <Chime start={end} />
    </>
  );
};

// =============================================================== sol2
const SIDE_COL = VIO;
const layerFx = (kind: 'top' | 'mid', f: number, t: { sides: number[]; corner: number; hole: number; cor2: number }) => (i: number, j: number): MFx | undefined => {
  const n = 6;
  if (kind === 'top') {
    if (ringN(n, i, j) && !cornerN(n, i, j) && f >= t.sides[sideId(n, i, j)]) return { c: SIDE_COL };
    if (cornerN(n, i, j) && f >= t.corner) return { c: AMB };
    if (holeSide(n, 2, i, j) >= 0 && f >= t.hole) return { c: GRN };
    return { c: '#cfeee2' };
  }
  if (cornerN(n, i, j) && f >= t.cor2) return { c: VIO };
  if (holeSide(n, 2, i, j) >= 0) return { c: '#eceef4', out: GRN };
  return undefined;
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const g: G = { n: 6, h: 2, u: 42, cx: 960, cy: 520 };
  const tSlice = wd(scene, 0, 'slice');
  const tStack = wd(scene, 0, 'stack');
  const tCr = wd(scene, 0, 'crackers');
  const CELL = 100;
  const MX = 130;
  const MY = 150;
  const none = { sides: [INF, INF, INF, INF], corner: INF, hole: INF, cor2: INF };
  const t3 = {
    sides: [wd(scene, 2, 'four'), wd(scene, 2, 'four', 1), wd(scene, 2, 'four', 1, 10), wd(scene, 2, 'four', 1, 20)],
    corner: wd(scene, 2, 'corners'),
    hole: INF,
    cor2: INF,
  };
  const t4 = { ...t3, hole: wd(scene, 3, 'eight') };
  const rowFx = (z: number, plain = false) => (a: number, b: number) => plain ? { c: '#cfeee2' } : layerFx(z === 0 || z === 5 ? 'top' : 'mid', 1e9, { sides: [0, 0, 0, 0], corner: 0, hole: 0, cor2: 0 })(a, b);
  const t6Row = wd(scene, 5, 'four', 1);
  const t7Row = wd(scene, 6, 'twenty-four');
  const smallRow = (start: number, end: number, y: number, x0: number, step: number, cell: number, hi: boolean, plain = false) => (
    <>
      {[0, 1, 2, 3, 4, 5].map((z) => (
        <LMap key={z} x={x0 + z * step} y={y} cell={cell} fx={rowFx(z, plain)} opacity={winO(f, start + z * 3, end) * (hi && (z === 0 || z === 5) ? 0.3 : 1)} />
      ))}
    </>
  );
  return (
    <>
      {/* L1 */}
      <Cube g={g} tintOut={2} tintIn={2} zgap={0.7 * ease(f, tSlice, 40)} opacity={1 - ease(f, tStack, 14)} />
      <Label x={1360} y={440} center={false} size={64} weight={900} start={wd(scene, 0, 'six')} end={tCr}>6 layers</Label>
      {smallRow(tStack, L(1), 420, 120, 290, 36, false, true)}
      {/* L2-L4 top layer */}
      <LMap x={MX} y={MY} cell={CELL} fx={layerFx('top', f, f < L(2) ? none : f < L(3) ? t3 : t4)} opacity={winO(f, L(1), L(4))} />
      <Label x={800} y={190} center={false} start={wd(scene, 1, 'painted')} end={L(2)} size={54} color={OK} weight={900}>every cube: top painted ✓</Label>
      <Chip x={800} y={330} start={wd(scene, 1, 'one')} end={L(2)} color={VIO} size={58}>need exactly 1 more</Chip>
      <Label x={800} y={190} center={false} start={L(2)} end={L(4)} size={54} color={C.muted} weight={900}>top layer</Label>
      <EqSplit x={800} y={300} size={72} parts={[[T`4 \times 4 =`, wd(scene, 2, 'sides')], [vc('16'), wd(scene, 2, 'sixteen')]]} end={L(4)} />
      <EqSplit x={800} y={420} size={72} parts={[[T`16 +`, wd(scene, 3, 'sixteen')], [gc('8') + ' =', wd(scene, 3, 'eight', 1)], [T`24`, wd(scene, 3, 'twenty-four')]]} end={L(4)} lastColor={OK} />
      <Label x={1544} y={290} start={wd(scene, 3, 'bottom')} end={L(4)} size={52} color={C.muted} weight={900}>bottom layer</Label>
      <LMap x={1400} y={360} cell={48} opacity={winO(f, wd(scene, 3, 'bottom'), L(4))} fx={layerFx('top', 1e9, { sides: [0, 0, 0, 0], corner: 0, hole: 0, cor2: 0 })} />
      <Label x={1544} y={670} start={wd(scene, 3, 'matches')} end={L(4)} size={80} color={OK} weight={900}>24</Label>
      {/* L5-L6 middle layer */}
      <LMap x={MX} y={MY} cell={CELL} fx={layerFx('mid', f, { ...none, cor2: wd(scene, 5, 'corner') })} opacity={winO(f, L(4), L(6))} />
      <Chip x={800} y={190} start={wd(scene, 4, 'top')} end={L(5)} color={C.muted} soft size={50}>top face hidden</Chip>
      <Chip x={800} y={290} start={wd(scene, 4, 'bottom')} end={L(5)} color={C.muted} soft size={50}>bottom face hidden</Chip>
      <Label x={800} y={410} center={false} start={wd(scene, 4, 'tunnel')} end={L(5)} size={54} color={GRN} weight={900}>tunnel wall only</Label>
      <Label x={800} y={190} center={false} start={wd(scene, 5, 'two')} end={L(6)} size={54} color={VIO} weight={900}>2 outside faces</Label>
      <EqSplit x={800} y={290} size={72} parts={[[T`4 \times 4 =`, wd(scene, 5, 'middle')], [vc('16'), wd(scene, 5, 'sixteen')]]} end={L(6)} />
      {smallRow(t6Row, L(6), 620, 830, 170, 26, true)}
      {/* L7: the three counts */}
      <EqSplit x={960} y={260} center size={100} parts={[[T`${vc('24')} +`, wd(scene, 6, 'twenty-four')], [T`${vc('24')} +`, wd(scene, 6, 'twenty-four', 1)], [vc('16'), wd(scene, 6, 'sixteen')], [T`= 64`, wd(scene, 6, 'sixty-four')]]} end={L(7)} lastColor={OK} />
      {smallRow(t7Row, L(7), 500, 90, 290, 40, false)}
      {/* L8 */}
      <Card x={300} y={230} w={1320} h={470} start={L(7)} color={VIO} />
      <Label x={960} y={270} start={L(7) + 10} size={62} weight={900}>When to use it</Label>
      <Label x={960} y={380} start={wd(scene, 7, 'solid')} size={56} weight={900} color={VIO}>a solid shape that is easy</Label>
      <Label x={960} y={480} start={wd(scene, 7, 'one')} size={56} weight={900} color={VIO}>to draw one flat layer</Label>
      <Label x={960} y={580} start={wd(scene, 7, 'at')} size={56} weight={900} color={VIO}>at a time</Label>
    </>
  );
};

// =============================================================== traps
const TrapCard: React.FC<{ x: number; y: number; start: number; act: [number, number]; head: string; headAt: number; children: React.ReactNode }> = ({ x, y, start, act, head, headAt, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const on = ease(f, act[0], 10) * (1 - ease(f, act[1] - 6, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (0.42 + 0.58 * on) }}>
      <Chip x={290} y={14} start={headAt} color={RED} size={60}>{head}</Chip>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const ig: G = { n: 6, h: 2, u: 24, cx: 150, cy: 175 };
  const out2 = (c: string, z0?: (z: number) => boolean) => (x: number, y: number, z: number): Fx | undefined => (OUTN(ig, x, y, z) === 2 && (!z0 || z0(z)) ? { c } : undefined);
  const colG: G = { n: 1, nz: 6, h: 0, u: 30, cx: 150, cy: 175 };
  const tB2 = wd(scene, 1, 'meet');
  const tC1 = wd(scene, 2, 'only');
  const tC2 = wd(scene, 3, 'bottom');
  const tD2 = wd(scene, 5, 'corner');
  const tA1 = wd(scene, 6, 'standing');
  const tA2 = wd(scene, 7, 'top', 0);
  const standing = (x: number, y: number, z: number) => (x === 0 || x === 5) && (y === 0 || y === 5) && z > 0 && z < 5;
  return (
    <>
      {/* B 48 */}
      <TrapCard x={60} y={135} start={wd(scene, 0, 'forty-eight')} act={[0, L(2)]} head="B  48" headAt={wd(scene, 0, 'forty-eight')}>
        <Cube g={ig} tintOut={2} tintIn={2} fx={(x, y, z) => (f >= tB2 && z === 5 && FNB(ig, x, y) ? { c: GRN } : out2(VIO)(x, y, z))} />
        <EqSplit x={290} y={110} size={64} parts={[[T`12 \times 4 =`, wd(scene, 0, 'twelve')], [vc('48'), wd(scene, 0, 'four')]]} />
        <Label x={290} y={215} center={false} w={560} start={wd(scene, 1, 'tunnel')} size={52} color={GRN}>forgot these</Label>
      </TrapCard>
      {/* C 56 */}
      <TrapCard x={990} y={135} start={wd(scene, 2, 'fifty-six')} act={[L(2), L(4)]} head="C  56" headAt={wd(scene, 2, 'fifty-six')}>
        <Cube g={ig} tintOut={2} tintIn={2} fx={(x, y, z) => (z === 5 && FNB(ig, x, y) && f >= tC1 ? { c: GRN } : out2(VIO)(x, y, z))} />
        <EqSplit x={290} y={100} size={60} parts={[[T`${vc('48')} +`, wd(scene, 2, 'forty-eight')], [T`${gc('8')} =`, wd(scene, 2, 'eight')], [T`56`, wd(scene, 2, 'eight', 0, 10)]]} />
        <LMap x={700} y={30} cell={26} fx={(i, j) => (holeSide(6, 2, i, j) >= 0 ? { c: GRN } : undefined)} opacity={ease(f, tC2, 10)} />
        <Label x={290} y={195} center={false} w={560} start={wd(scene, 3, 'both')} size={50} color={RED}>open at BOTH ends</Label>
        <Label x={290} y={250} center={false} start={wd(scene, 3, 'eight')} size={60} color={GRN} weight={900}>+ 8</Label>
      </TrapCard>
      {/* D 60 */}
      <TrapCard x={60} y={490} start={wd(scene, 4, 'sixty')} act={[L(4), L(6)]} head="D  60" headAt={wd(scene, 4, 'sixty')}>
        <Cube g={colG} tintOut={2} tintIn={2} fx={(x, y, z) => (z === 5 ? { c: '#ffffff', out: RED, dash: true, dim: true } : z === 0 && f >= tD2 ? { c: AMB } : { c: VIO })} />
        <EqSplit x={290} y={100} size={64} parts={[[T`12 \times 5 =`, wd(scene, 5, 'twelve')], [T`60`, wd(scene, 5, 'sixty')]]} />
        <Strike x={280} y={140} w={400} start={wd(scene, 5, 'but')} />
        <Label x={290} y={215} center={false} w={560} start={tD2} size={50} color={AMB}>this end is a corner too</Label>
      </TrapCard>
      {/* A 32 */}
      <TrapCard x={990} y={490} start={wd(scene, 6, 'thirty-two')} act={[L(6), INF]} head="A  32" headAt={wd(scene, 6, 'thirty-two')}>
        <Cube g={ig} tintOut={2} tintIn={2} fx={(x, y, z) => {
          if (f >= tA1 && standing(x, y, z)) return { c: VIO };
          if (f >= tA1 && FNB(ig, x, y) && z === 5) return { c: GRN };
          if (f >= tA2 && OUTN(ig, x, y, z) === 2 && (z === 0 || z === 5)) return { out: RED, dash: true };
          return undefined;
        }} />
        <EqSplit x={290} y={98} size={60} parts={[[T`4 \times 4 =`, wd(scene, 7, 'four')], [vc('16'), wd(scene, 7, 'sixteen')]]} />
        <EqSplit x={290} y={172} size={60} parts={[[T`${vc('16')} +`, wd(scene, 7, 'plus')], [gc('16') + ' =', wd(scene, 7, 'sixteen', 1)], [T`32`, wd(scene, 7, 'tunnel')]]} />
        <Label x={290} y={255} center={false} start={tA2} size={50} color={RED}>top + bottom: left out</Label>
      </TrapCard>
    </>
  );
};

// =============================================================== variant
const VG: G = { n: 8, h: 4, u: 40, cx: 480, cy: 470 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const tp = wd(scene, 1, 'painted');
  const para = (s: number) => ({ opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 12)) * 14}px)` });
  return (
    <>
      <Chip x={880} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Cube g={VG} tintOut={c01((f - tp) / 50) * 1.3} tintIn={c01((f - tp - 30) / 50) * 1.3} />
      <DownArrow g={VG} start={wd(scene, 1, 'top')} dur={40} />
      <div style={{ position: 'absolute', left: 880, top: 250, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>
        <div style={para(wd(scene, 0, 'eight'))}>An {mk(wd(scene, 0, 'eight'), '8 × 8 × 8')} cube has a {mk(wd(scene, 0, 'four'), '4 × 4 tunnel')} through its center.</div>
        <div style={{ marginTop: 12, ...para(L2) }}>The tunnel runs top to bottom, and everything is painted, outside and in.</div>
        <div style={{ marginTop: 12, ...para(L3) }}>How many unit cubes have {mk(wd(scene, 2, 'exactly'), 'exactly 2 painted faces')}?</div>
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={500} y={130} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Cube g={{ n: 8, h: 4, u: 28, cx: 270, cy: 470 }} tintOut={2} tintIn={2} />
    <div style={{ position: 'absolute', left: 500, top: 240, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>
      An 8 × 8 × 8 cube has a 4 × 4 tunnel through its center, top to bottom. Everything is painted, outside and in. How many unit cubes have exactly 2 painted faces?
    </div>
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// =============================================================== variant-answer
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 3);
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const tSides = [t(1, 'four', 1), t(1, 'four', 1, 12), t(1, 'four', 1, 24), t(1, 'four', 1, 36)];
  const CELL = 56;
  return (
    <>
      <Cube g={VG} tintOut={2} tintIn={2} fx={edgeFx(VG)} opacity={1 - ease(f, L2 - 6, 8)} />
      <EqSplit x={880} y={240} parts={[[T`8 - 2 =`, t(0, 'eight')], [vc('6'), t(0, 'six')]]} />
      <EqSplit x={880} y={340} parts={[[T`12 \times 6 =`, t(0, 'twelve')], [vc('72'), t(0, 'seventy-two')]]} />
      <LMap x={150} y={190} cell={CELL} n={8} h={4} base="#eceef4" opacity={ease(f, L2, 10)} fx={(i, j) => {
        const s = holeSide(8, 4, i, j);
        return s >= 0 && f >= tSides[s] ? { c: GRN } : undefined;
      }} />
      <EqSplit x={880} y={470} parts={[[T`4 \times 4 =`, t(1, 'times')], [gc('16'), t(1, 'sixteen')]]} />
      <EqSplit x={880} y={590} size={76} center={false} parts={[[T`${gc('16')} + ${gc('16')} + ${vc('72')} =`, t(2, 'sixteen')], [T`?`, t(2, 'makes')]]} end={at(scene, 3)} />
      <EqSplit x={880} y={590} size={76} parts={[[T`16 + 16 + 72 =`, at(scene, 3)], [T`104`, t(3, 'hundred')]]} lastColor={OK} />
      <Confetti x={1640} y={400} start={end} seed={9} />
      <Badge x={1640} y={400} value="104" start={t(3, 'hundred')} />
      <Chime start={end} />
    </>
  );
};

// =============================================================== recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const g: G = { n: 6, h: 2, u: 48, cx: 500, cy: 440 };
  const tEdge = wd(scene, 1, 'edges');
  const tRim = wd(scene, 1, 'rims');
  return (
    <>
      <Card x={160} y={230} w={1600} h={200} start={0} end={L2} color={VIO} />
      <Label x={960} y={292} w={1520} start={wd(scene, 0, 'two')} end={L2} size={60} weight={900}>2 painted faces = where 2 painted surfaces meet</Label>
      <Win from={L2} to={INF}>
        <Cube g={g} tintOut={2} tintIn={2} fx={(x, y, z) => {
          if (f >= tRim && FNB(g, x, y) && (z === 5)) return { c: GRN };
          if (f >= tEdge) return edgeFx(g)(x, y, z);
          return undefined;
        }} />
        <Label x={960} y={250} center={false} w={880} start={wd(scene, 1, 'outer')} size={60} weight={900} color={VIO}>outer edges</Label>
        <Label x={960} y={340} center={false} w={880} start={tRim} size={60} weight={900} color={GRN}>+ tunnel rims</Label>
        <Label x={960} y={430} center={false} w={880} start={wd(scene, 1, 'top', 0)} size={56} weight={800} color={C.muted}>(top and bottom)</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-edges': Edges1,
  'sol1-tunnel': Tunnel1,
  'sol1-total': Total1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the painted cube with its tunnel opening and a dashed arrow. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { n: 6, h: 2, u: 46, cx: 350, cy: 330 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Spot Every', <span key="a" style={{ color: RED }}>Double</span>, <span key="b" style={{ color: RED }}>Coat?</span>]}>
      <div style={{ position: 'relative', width: 700, height: 640 }}>
        <Cube g={g} tintOut={2} tintIn={2} />
        <DownArrow g={g} start={-100} dur={1} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
