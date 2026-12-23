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

export const SLUG = '2026-12-21-three-tunnel-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GRN = C.primary;
const DARK = '#3a3a3a';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of a word (words.json token, hyphens kept) in line i. */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, fr] of ws) {
    if (t === w && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${w}" (#${nth}) not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const key = (x: number, y: number, z: number) => `${x},${y},${z}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
void vc;

// ---------- cube data ----------
const mkHoles = (n: number) => {
  const m = (n - 1) / 2;
  const holes = new Set<string>();
  const solid: [number, number, number][] = [];
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
    if ([x, y, z].filter((v) => v === m).length >= 2) holes.add(key(x, y, z));
    else solid.push([x, y, z]);
  }
  return { holes, solid };
};
const { holes: HOLES5, solid: SOLID5 } = mkHoles(5);
const BLOCK: [number, number, number][] = [];
for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) BLOCK.push([x, y, z]);
/** 3 = center, 2 = face center, 1 = edge middle, 0 = corner. */
const kindOf = (x: number, y: number, z: number) => [x, y, z].filter((v) => v === 1).length;
const isShell5 = (x: number, y: number, z: number) => [x, y, z].some((v) => v === 0 || v === 4);

// ---------- isometric voxel renderer ----------
type Face3 = [string, string, string]; // top, left (+z), right (+x)
type Cell = { x: number; y: number; z: number; m?: string; col?: Face3; op?: number; dx?: number; dy?: number; sw?: number; stroke?: string; glow?: string };
const MODES: Record<string, { c: Face3; st: string; sw: number; dash?: string }> = {
  paint: { c: ['#a894ff', '#7b61ff', '#5f46e0'], st: 'rgba(255,255,255,0.8)', sw: 1.5 },
  wood: { c: ['#fbf0da', '#f3e2c2', '#dfc698'], st: '#6b5a3a', sw: 1.6 },
  green: { c: ['#6fe69c', '#21c45d', '#17a04a'], st: '#0f6b31', sw: 2 },
  hot: { c: ['#ffd98a', '#f59f0a', '#d98400'], st: '#8a5400', sw: 2 },
  faint: { c: ['rgba(123,97,255,0.10)', 'rgba(123,97,255,0.10)', 'rgba(123,97,255,0.10)'], st: 'rgba(123,97,255,0.5)', sw: 1.5 },
  ghost: { c: ['rgba(58,58,58,0.16)', 'rgba(58,58,58,0.16)', 'rgba(58,58,58,0.16)'], st: DARK, sw: 3, dash: '8 6' },
  ghostV: { c: ['rgba(123,97,255,0.12)', 'rgba(123,97,255,0.12)', 'rgba(123,97,255,0.12)'], st: VIO, sw: 5, dash: '8 6' },
  ghostR: { c: ['rgba(239,67,67,0.10)', 'rgba(239,67,67,0.10)', 'rgba(239,67,67,0.10)'], st: RED, sw: 4, dash: '8 6' },
  greenX: { c: ['#6fe69c', '#21c45d', '#17a04a'], st: '#111', sw: 3, dash: '8 6' },
  dark: { c: ['#5a5a5a', '#3a3a3a', '#2b2b2b'], st: '#111', sw: 1.5 },
};
const WALL: Face3 = ['#4d3dac', '#3b2e8a', '#2d2370'];
const mixHex = (a: string, b: string, t: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) * (1 - t) + p(b, i) * t).toString(16).padStart(2, '0')).join('');
};
const shade = (h: string): Face3 => [mixHex(h, '#ffffff', 0.4), h, mixHex(h, '#000000', 0.22)];

type View = 'iso' | 'yaw';
/** 'iso' = classic isometric; 'yaw' = turned 30 degrees so no cube hides the one behind it on the diagonal (exploded blocks). */
const mkP = (n: number, s: number, ox: number, oy: number, gap = 0, view: View = 'iso') => {
  const c = (n + (n - 1) * gap) / 2;
  return (X: number, Y: number, Z: number): [number, number] => {
    const dx = X - c, dy = Y - c, dz = Z - c;
    return view === 'iso' ? [ox + (dx - dz) * 0.866 * s, oy - dy * s + (dx + dz) * 0.5 * s] : [ox + (0.866 * dx - 0.5 * dz) * s, oy + (-0.866 * dy + 0.25 * dx + 0.433 * dz) * s];
  };
};
type PF = ReturnType<typeof mkP>;
const pts = (P: PF, a: number[][]) => a.map(([x, y, z]) => P(x, y, z).map((v) => v.toFixed(1)).join(',')).join(' ');

const Vox: React.FC<{ cells: Cell[]; n: number; s: number; ox: number; oy: number; gap?: number; holes?: Set<string>; W?: number; H?: number; op?: number; mouths?: boolean; view?: View }> = ({
  cells, n, s, ox, oy, gap = 0, holes, W = 1920, H = 1080, op = 1, mouths = false, view = 'iso',
}) => {
  const P = mkP(n, s, ox, oy, gap, view);
  const g = 1 + gap;
  const wt = view === 'iso' ? [1, 1, 1] : [0.433, 0.5, 0.75];
  const ghostish = (c: Cell) => (c.m ?? '').startsWith('ghost');
  const order = (a: Cell, b: Cell) => wt[0] * (a.x - b.x) + wt[1] * (a.y - b.y) + wt[2] * (a.z - b.z);
  // dug-out ghosts are drawn last (x-ray), so the hole is always visible
  const sorted = [...cells.filter((c) => !ghostish(c)).sort(order), ...cells.filter(ghostish).sort(order)];
  return (
    <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      {sorted.map((c) => {
        if (c.op === 0) return null;
        const m = MODES[c.m ?? 'wood'];
        const X = c.x * g, Y = c.y * g, Z = c.z * g;
        const faces = [
          [[X, Y + 1, Z], [X + 1, Y + 1, Z], [X + 1, Y + 1, Z + 1], [X, Y + 1, Z + 1]],
          [[X, Y, Z + 1], [X + 1, Y, Z + 1], [X + 1, Y + 1, Z + 1], [X, Y + 1, Z + 1]],
          [[X + 1, Y, Z], [X + 1, Y, Z + 1], [X + 1, Y + 1, Z + 1], [X + 1, Y + 1, Z]],
        ];
        const nb = [[c.x, c.y + 1, c.z], [c.x, c.y, c.z + 1], [c.x + 1, c.y, c.z]];
        return (
          <g key={`${c.x},${c.y},${c.z}`} opacity={c.op ?? 1} transform={c.dx || c.dy ? `translate(${c.dx ?? 0} ${c.dy ?? 0})` : undefined} style={c.glow ? { filter: `drop-shadow(0 0 9px ${c.glow})` } : undefined}>
            {faces.map((fp, i) => {
              const wall = (c.m ?? 'wood') === 'paint' && holes?.has(key(nb[i][0], nb[i][1], nb[i][2]));
              const fill = c.col ? c.col[i] : wall ? WALL[i] : m.c[i];
              return <polygon key={i} points={pts(P, fp)} fill={fill} stroke={c.stroke ?? m.st} strokeWidth={c.sw ?? m.sw} strokeLinejoin="round" strokeDasharray={m.dash} />;
            })}
          </g>
        );
      })}
      {mouths && (() => {
        const m = (n - 1) / 2;
        const pl = [
          [[m, m, n], [m + 1, m, n], [m + 1, m + 1, n], [m, m + 1, n]],
          [[n, m, m], [n, m, m + 1], [n, m + 1, m + 1], [n, m + 1, m]],
          [[m, n, m], [m, n, m + 1], [m + 1, n, m + 1], [m + 1, n, m]],
        ];
        return pl.map((q, i) => <polygon key={`mo${i}`} points={pts(P, q)} fill="#1b1448" stroke="#0e0a2e" strokeWidth={2} strokeLinejoin="round" />);
      })()}
    </svg>
  );
};

/** Boxes (w × h × d unit cubes) with unit grid lines. */
type Box = { x: number; y: number; z: number; w: number; h: number; d: number; col: Face3; op?: number; ghost?: boolean };
const Boxes: React.FC<{ boxes: Box[]; n: number; s: number; ox: number; oy: number }> = ({ boxes, n, s, ox, oy }) => {
  const P = mkP(n, s, ox, oy);
  const sorted = [...boxes].sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z));
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {sorted.map((b, k) => {
        const { x, y, z, w, h, d } = b;
        const faces: number[][][] = [
          [[x, y + h, z], [x + w, y + h, z], [x + w, y + h, z + d], [x, y + h, z + d]],
          [[x, y, z + d], [x + w, y, z + d], [x + w, y + h, z + d], [x, y + h, z + d]],
          [[x + w, y, z], [x + w, y, z + d], [x + w, y + h, z + d], [x + w, y + h, z]],
        ];
        const line = (a: number[], c: number[], i: number) => {
          const [x1, y1] = P(a[0], a[1], a[2]);
          const [x2, y2] = P(c[0], c[1], c[2]);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.7)" strokeWidth={1.5} />;
        };
        const grid: React.ReactNode[] = [];
        for (let k2 = 1; k2 < w; k2++) { grid.push(line([x + k2, y + h, z], [x + k2, y + h, z + d], grid.length)); grid.push(line([x + k2, y, z + d], [x + k2, y + h, z + d], grid.length)); }
        for (let k2 = 1; k2 < d; k2++) { grid.push(line([x, y + h, z + k2], [x + w, y + h, z + k2], grid.length)); grid.push(line([x + w, y, z + k2], [x + w, y + h, z + k2], grid.length)); }
        for (let k2 = 1; k2 < h; k2++) { grid.push(line([x, y + k2, z + d], [x + w, y + k2, z + d], grid.length)); grid.push(line([x + w, y + k2, z], [x + w, y + k2, z + d], grid.length)); }
        return (
          <g key={k} opacity={b.op ?? 1}>
            {faces.map((fp, i) => <polygon key={i} points={pts(P, fp)} fill={b.col[i]} stroke={b.ghost ? '#111' : '#0f6b31'} strokeWidth={b.ghost ? 3 : 2} strokeDasharray={b.ghost ? '8 6' : undefined} strokeLinejoin="round" />)}
            {grid}
          </g>
        );
      })}
    </svg>
  );
};

/** Faint see-through cube with its unit grid (positions are read off it). */
const Wire: React.FC<{ n: number; s: number; ox: number; oy: number; op?: number }> = ({ n, s, ox, oy, op = 1 }) => {
  const P = mkP(n, s, ox, oy);
  const L = (a: number[], b: number[], i: string, dash?: string) => {
    const [x1, y1] = P(a[0], a[1], a[2]);
    const [x2, y2] = P(b[0], b[1], b[2]);
    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c3c9d9" strokeWidth={dash ? 3 : 1.6} strokeDasharray={dash} />;
  };
  const g: React.ReactNode[] = [];
  for (let k = 0; k <= n; k++) {
    g.push(L([k, n, 0], [k, n, n], `t1${k}`), L([0, n, k], [n, n, k], `t2${k}`));
    g.push(L([k, 0, n], [k, n, n], `l1${k}`), L([0, k, n], [n, k, n], `l2${k}`));
    g.push(L([n, 0, k], [n, n, k], `r1${k}`), L([n, k, 0], [n, k, n], `r2${k}`));
  }
  g.push(L([0, 0, 0], [n, 0, 0], 'b1', '9 7'), L([0, 0, 0], [0, n, 0], 'b2', '9 7'), L([0, 0, 0], [0, 0, n], 'b3', '9 7'));
  const fp = [[[0, n, 0], [n, n, 0], [n, n, n], [0, n, n]], [[0, 0, n], [n, 0, n], [n, n, n], [0, n, n]], [[n, 0, 0], [n, 0, n], [n, n, n], [n, n, 0]]];
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      {fp.map((p, i) => <polygon key={i} points={pts(P, p)} fill="rgba(255,255,255,0.55)" />)}
      {g}
    </svg>
  );
};

type RStyle = 'plain' | 'vio' | 'dark' | 'green' | 'red';
const RCOL: Record<RStyle, [string, string, string]> = {
  plain: ['#ffffff', '#cfd4e2', C.ink],
  vio: [VIO, VIO, '#ffffff'],
  dark: [DARK, DARK, '#ffffff'],
  green: [OK, OK, '#ffffff'],
  red: [RED, RED, '#ffffff'],
};
type Ring = { axis: 0 | 1 | 2; v: number; start: number; end?: number; color?: string };
/** Position rulers 1..n along the three visible bottom/left edges (x: bottom-left, z: bottom-right, y: left). */
const Rulers: React.FC<{ n: number; s: number; ox: number; oy: number; show: (v: number) => number; style: (v: number, f: number) => RStyle; strike?: (v: number) => number; rings?: Ring[]; end?: number }> = ({
  n, s, ox, oy, show, style, strike, rings = [], end = INF,
}) => {
  const f = useCurrentFrame();
  const P = mkP(n, s, ox, oy);
  const pos = (axis: number, i: number): [number, number] => {
    if (axis === 0) { const [a, b] = P(i + 0.5, 0, n); return [a - s * 0.36, b + s * 0.62]; }
    if (axis === 2) { const [a, b] = P(n, 0, i + 0.5); return [a + s * 0.36, b + s * 0.62]; }
    const [a, b] = P(0, i + 0.5, n);
    return [a - s * 0.75, b];
  };
  const D = Math.min(s - 2, 54);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {[0, 1, 2].map((axis) =>
        Array.from({ length: n }, (_, i) => {
          const v = i + 1;
          const st = show(v);
          if (f < st) return null;
          const [cx, cy] = pos(axis, i);
          const [bg, bd, fg] = RCOL[style(v, f)];
          const sc = Math.min(1, pop(f, st));
          const sk = strike ? ease(f, strike(v), 12) : 0;
          return (
            <g key={`${axis}${v}`} transform={`translate(${cx} ${cy}) scale(${sc})`}>
              <circle r={D / 2} fill={bg} stroke={bd} strokeWidth={3} />
              <text y={2} fontSize={48} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={fg}>{v}</text>
              {sk > 0 && <line x1={-D / 2 - 2} y1={D / 2 + 2} x2={-D / 2 - 2 + (D + 4) * sk} y2={D / 2 + 2 - (D + 4) * sk} stroke={RED} strokeWidth={7} strokeLinecap="round" />}
            </g>
          );
        }),
      )}
      {rings.map((r, k) => {
        if (f < r.start || f >= (r.end ?? INF)) return null;
        const [cx, cy] = pos(r.axis, r.v - 1);
        return <circle key={k} cx={cx} cy={cy} r={D / 2 + 6} fill="none" stroke={r.color ?? AMB} strokeWidth={6} opacity={ease(f, r.start, 8)} />;
      })}
    </svg>
  );
};

const Arrow2: React.FC<{ a: [number, number]; b: [number, number]; start: number; end?: number; color?: string; w?: number; dash?: string }> = ({ a, b, start, end = INF, color = AMB, w = 9, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const ex = lerp(a[0], b[0], p), ey = lerp(a[1], b[1], p);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hl = 30;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={a[0]} y1={a[1]} x2={ex} y2={ey} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      {p > 0.5 && <polygon points={`${ex},${ey} ${ex - hl * Math.cos(ang - 0.45)},${ey - hl * Math.sin(ang - 0.45)} ${ex - hl * Math.cos(ang + 0.45)},${ey - hl * Math.sin(ang + 0.45)}`} fill={color} />}
    </svg>
  );
};

/** A tinted parallelogram (a tunnel mouth, a face) with a soft pulse. */
const Poly: React.FC<{ P: PF; pts3: number[][]; start: number; end?: number; color?: string; pulse?: boolean }> = ({ P, pts3, start, end = INF, color = AMB, pulse = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 8, 8)) * (pulse ? 0.55 + 0.25 * Math.sin((f - start) / 4) : 0.6);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <polygon points={pts(P, pts3)} fill={color} opacity={o} stroke={color} strokeWidth={5} />
    </svg>
  );
};

const Pips: React.FC<{ x: number; y: number; starts: number[]; color: string; perRow?: number; end?: number }> = ({ x, y, starts, color, perRow = 6, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {starts.map((st, i) => {
        if (f < st) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % perRow) * 50, top: y + Math.floor(i / perRow) * 50, width: 38, height: 38, borderRadius: '50%', background: color, transform: `scale(${Math.min(1, pop(f, st))})`, boxShadow: '0 3px 8px rgba(30,40,80,0.25)' }} />
        );
      })}
    </>
  );
};

// ---------- text building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => {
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 16}px)` }} />;
};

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

const Check: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 24, top: y - 24, width: 48, height: 48, borderRadius: '50%', background: OK, color: '#fff', border: '3px solid #fff', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1, transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.3)' }}>✓</div>
  );
};

/** Highlight window on a phrase of the question card. */
const Hi: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = INF, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 14));
  return <span style={{ background: `rgba(12,194,129,${0.22 * o})`, borderRadius: 8, padding: '0 4px', fontWeight: o > 0.3 ? 800 : 700 }}>{children}</span>;
};

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; start?: number; hi?: [number, number][] }> = ({ x, y, w, start = 0, hi = [] }) => {
  const f = useCurrentFrame();
  const H = (i: number, t: React.ReactNode) => (hi[i] ? <Hi a={hi[i][0]} b={hi[i][1]}>{t}</Hi> : <span>{t}</span>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      A {H(0, '5\u00a0×\u00a05\u00a0×\u00a05')} cube is built from unit cubes. {H(1, 'Three 1\u00a0×\u00a01 square tunnels')} go straight through its center: {H(2, 'front to back, left to right and top to bottom')}. {H(3, 'The outside and the insides of the tunnels are painted')}. Then the cubes are pulled apart. {H(4, 'How many unit cubes have no paint?')}
    </div>
  );
};
const CHOICES5 = ['8', '12', '15', '20', '27'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; start?: number }> = ({ x, y, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES5.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// geometry shared by the 5-cube scenes
const CUBE5_CELLS = (m: (x: number, y: number, z: number) => Partial<Cell>): Cell[] => SOLID5.map(([x, y, z]) => ({ x, y, z, m: 'paint', ...m(x, y, z) }));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = wd(scene, 0, 'tunnels');
  const nt = wd(scene, 0, 'twenty');
  const q = wd(scene, 0, 'snag');
  return (
    <>
      <Vox n={5} s={60} ox={960} oy={480} cells={CUBE5_CELLS(() => ({}))} holes={HOLES5} mouths />
      <Chip x={380} y={470} center start={tw} color={VIO} soft size={56}>3 tunnels</Chip>
      <div style={{ position: 'absolute', left: 1320, top: 360, width: 480, boxSizing: 'border-box', background: '#fffdf2', border: `4px solid ${C.line}`, borderRadius: 18, padding: '22px 30px 24px', transform: `rotate(-3deg) scale(${Math.min(1, pop(f, nt))})`, opacity: ease(f, nt, 6), boxShadow: '0 8px 24px rgba(30,40,80,0.14)', display: 'flex', alignItems: 'center', gap: 22, fontWeight: 800, fontSize: 56 }}>
        <span style={{ color: C.muted }}>Vivian:</span>
        <span style={{ position: 'relative', fontSize: 100, lineHeight: 1, padding: '6px 22px', color: C.ink }}>
          20
          <svg width={170} height={130} style={{ position: 'absolute', left: -6, top: -10 }}>
            <ellipse cx={85} cy={65} rx={76} ry={52} fill="none" stroke={RED} strokeWidth={7} strokeDasharray={420} strokeDashoffset={420 * (1 - ease(f, nt + 8, 14))} />
          </svg>
        </span>
      </div>
      <div style={{ position: 'absolute', left: 1480, top: 560, fontSize: 170, fontWeight: 900, color: RED, opacity: ease(f, q, 8), transform: `scale(${1 + (f >= q ? 0.12 * Math.sin((f - q) / 4) : 0)})` }}>?</div>
    </>
  );
};

// ---------- question ----------
const mouths = (P: PF) => ({
  front: [[2, 2, 5], [3, 2, 5], [3, 3, 5], [2, 3, 5]],
  right: [[5, 2, 2], [5, 2, 3], [5, 3, 3], [5, 3, 2]],
  top: [[2, 5, 2], [2, 5, 3], [3, 5, 3], [3, 5, 2]],
  P,
});
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 8, 26);
  const s = lerp(60, 50, k), ox = lerp(960, 340, k), oy = lerp(480, 470, k);
  const P = mkP(5, s, ox, oy);
  const M = mouths(P);
  const L = (i: number) => at(scene, i);
  const hi: [number, number][] = [
    [wd(scene, 1, 'five'), L(2)],
    [wd(scene, 2, 'three'), L(3)],
    [wd(scene, 3, 'front'), L(4)],
    [wd(scene, 4, 'outside'), L(5)],
    [wd(scene, 5, 'how'), INF],
  ];
  const fives = [wd(scene, 1, 'five', 0), wd(scene, 1, 'five', 1), wd(scene, 1, 'five', 2)];
  // edge-label spots: bottom-left (x), bottom-right (z), left vertical (y)
  const e0 = P(2.5, 0, 5), e1 = P(5, 0, 2.5), e2 = P(0, 2.5, 5);
  const sweep = ease(f, wd(scene, 4, 'painted', 0, -40), 40);
  const pulses = [wd(scene, 5, 'eight'), wd(scene, 5, 'twelve'), wd(scene, 5, 'fifteen'), wd(scene, 5, 'twenty'), wd(scene, 5, 'twenty-seven')];
  const arrows = [
    { a: P(2.5, 2.5, 6.5), b: P(2.5, 2.5, 1.3), st: wd(scene, 3, 'front'), poly: M.front },
    { a: P(0.3, 2.5, 2.5), b: P(5.9, 2.5, 2.5), st: wd(scene, 3, 'left'), poly: M.right },
    { a: P(2.5, 6.5, 2.5), b: P(2.5, 1.3, 2.5), st: wd(scene, 3, 'top'), poly: M.top },
  ];
  const hexPts = pts(P, [[0, 5, 0], [5, 5, 0], [5, 0, 0], [5, 0, 5], [0, 0, 5], [0, 5, 5]]);
  const paintAt = wd(scene, 4, 'painted');
  return (
    <>
      <Vox n={5} s={s} ox={ox} oy={oy} cells={CUBE5_CELLS(() => ({}))} holes={HOLES5} mouths />
      <QCard x={640} y={165} w={1220} hi={hi} start={14} />
      <ChoiceRow x={640} y={690} pulses={pulses} start={18} />
      {fives.map((st, i) => {
        const e = [e0, e1, e2][i];
        const off = [[-6, 62], [60, 40], [-64, 0]][i];
        return <Label key={i} x={e[0] + off[0]} y={e[1] + off[1] - 30} start={st} end={L(2)} size={56} color={VIO}>5</Label>;
      })}
      {arrows.map((a, i) => (
        <span key={i}>
          <Poly P={P} pts3={a.poly} start={a.st} end={i < 2 ? arrows[i + 1].st + 40 : L(4)} />
          <Arrow2 a={a.a} b={a.b} start={a.st} end={i < 2 ? arrows[i + 1].st + 40 : L(4)} dash="2 16" />
        </span>
      ))}
      {sweep > 0 && sweep < 1 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs><clipPath id="hexQ"><polygon points={hexPts} /></clipPath></defs>
          <g clipPath="url(#hexQ)"><rect x={ox - 330 + sweep * 660} y={oy - 330} width={90} height={660} fill="rgba(255,255,255,0.6)" transform={`rotate(18 ${ox} ${oy})`} /></g>
        </svg>
      )}
      <Poly P={P} pts3={M.front} start={paintAt + 4} end={L(5)} color={VIO} />
      <Poly P={P} pts3={M.right} start={paintAt + 8} end={L(5)} color={VIO} />
      <Poly P={P} pts3={M.top} start={paintAt + 12} end={L(5)} color={VIO} />
    </>
  );
};

// ---------- asked ----------
const SINGLE = (col: Face3, stroke = '#6b5a3a'): Cell[] => [{ x: 0, y: 0, z: 0, col, stroke, sw: 3 }];
const WOODC: Face3 = MODES.wood.c;
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const out = wd(scene, 0, 'outside');
  const wall = wd(scene, 0, 'tunnel');
  const none = wd(scene, 1, 'none');
  const six = wd(scene, 1, 'six');
  return (
    <>
      <Vox n={5} s={50} ox={340} oy={470} holes={HOLES5} mouths cells={CUBE5_CELLS((x, y, z) => ((x === 4 && y === 4 && z === 1) || (x === 1 && y === 2 && z === 4) ? { m: 'hot' } : {}))} />
      <Win from={out} to={L2}>
        <Vox n={1} s={110} ox={1050} oy={400} cells={SINGLE(['#a894ff', WOODC[1], WOODC[2]])} />
      </Win>
      <Label x={1050} y={560} start={out} end={L2} size={56} color={VIO}>outside</Label>
      <Win from={wall} to={L2}>
        <Vox n={1} s={110} ox={1530} oy={400} cells={SINGLE([WOODC[0], WOODC[1], '#5f46e0'])} />
      </Win>
      <Label x={1530} y={560} start={wall} end={L2} size={56} color={VIO}>tunnel wall</Label>
      <Win from={none} to={INF}>
        <Vox n={1} s={120} ox={1250} oy={400} cells={SINGLE(WOODC)} />
      </Win>
      <Chip x={1250} y={600} center start={six} color={OK} size={56}>no paint on any of 6 faces</Chip>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Vox n={5} s={32} ox={240} oy={460} holes={HOLES5} mouths cells={CUBE5_CELLS(() => ({}))} />
    <QCard x={430} y={160} w={1010} />
    <ChoiceRow x={430} y={752} start={0} />
    <Countdown scene={scene} seconds={5} x={1670} y={560} tick={TICK} />
  </>
);

// ---------- sol1: the hidden 3 x 3 x 3 block ----------
const KIND_COL = ['#8d9ab3', '#e0539a', '#f59f0a', '#3c83f6']; // index = kindOf (0 corner .. 3 center)
const BS = 70, BOX = 600, BOY = 490, BG = 1.0;
const BP = mkP(3, BS, BOX, BOY, BG, 'yaw');
const bc = (x: number, y: number, z: number): [number, number] => BP(x * (1 + BG) + 0.5, y * (1 + BG) + 0.5, z * (1 + BG) + 0.5);
const isFaceC = (x: number, y: number, z: number) => kindOf(x, y, z) === 2;
const isEdgeM = (x: number, y: number, z: number) => kindOf(x, y, z) === 1;
const isCorner = (x: number, y: number, z: number) => kindOf(x, y, z) === 0;
const isHole3 = (x: number, y: number, z: number) => kindOf(x, y, z) >= 2;
const BLOCKV = (m: (x: number, y: number, z: number) => Partial<Cell>, ox = BOX, oy = BOY, s = BS, gap = BG): React.ReactNode => (
  <Vox view="yaw" n={3} s={s} ox={ox} oy={oy} gap={gap} cells={BLOCK.map(([x, y, z]) => ({ x, y, z, m: 'wood', ...m(x, y, z) }))} />
);
// the 12 edge middles in a fixed order, the first being (2,2,1)
const EDGES = BLOCK.filter(([x, y, z]) => kindOf(x, y, z) === 1).sort((a, b) => (a[0] === 2 && a[1] === 2 && a[2] === 1 ? -1 : b[0] === 2 && b[1] === 2 && b[2] === 1 ? 1 : (b[0] + b[1] + b[2]) - (a[0] + a[1] + a[2])));
const FACES = BLOCK.filter(([x, y, z]) => kindOf(x, y, z) === 2).sort((a, b) => (b[0] + b[1] + b[2]) - (a[0] + a[1] + a[2]));

const SolPeel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const peel = wd(scene, 0, 'peel');
  const shellOp = 1 - 0.88 * ease(f, peel, 40);
  const g = BG * ease(f, L1 + 14, 28);
  const kinds = [wd(scene, 2, 'center'), wd(scene, 2, 'centers'), wd(scene, 2, 'middles'), wd(scene, 2, 'corners')]; // center, faces, edges, corners
  const kStart = (k: number) => [kinds[0], kinds[1] - 6, kinds[2] - 6, kinds[3] - 2][k];
  const names = ['center', 'face centers', 'edge middles', 'corners'];
  const colOf = [3, 2, 1, 0];
  return (
    <>
      {f < L1 && (
        <Vox view="yaw" n={5} s={BS} ox={BOX} oy={BOY} holes={HOLES5} cells={CUBE5_CELLS((x, y, z) => (isShell5(x, y, z) ? { op: shellOp } : { m: 'wood' }))} />
      )}
      {f >= L1 && f < L1 + 12 && (
        <Vox view="yaw" n={5} s={BS} ox={BOX} oy={BOY} holes={HOLES5} op={0.15 * (1 - ease(f, L1, 12))} cells={SOLID5.filter(([x, y, z]) => isShell5(x, y, z)).map(([x, y, z]) => ({ x, y, z, m: 'paint' }))} />
      )}
      {f >= L1 && (
        <Vox view="yaw" n={3} s={BS} ox={BOX} oy={BOY} gap={g} cells={BLOCK.map(([x, y, z]) => {
          const kk = kindOf(x, y, z);
          const idx = [3, 2, 1, 0].indexOf(kk);
          const on = f >= kStart(idx) && f >= L2;
          const fade = kk === 0 ? 1 : 1 - 0.78 * ease(f, kinds[3] + 6, 16);
          return on ? { x, y, z, col: shade(KIND_COL[kk]), op: fade } : { x, y, z, m: 'wood', op: fade };
        })} />
      )}
      <Chip x={1080} y={210} start={wd(scene, 1, 'twenty-seven')} color={VIO} size={60}>27 cubes</Chip>
      {names.map((nm, k) => (
        <Chip key={k} x={1080} y={330 + k * 100} start={kStart(k)} color={KIND_COL[colOf[k]]} size={52}>{nm}</Chip>
      ))}
    </>
  );
};

const LineSet: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => {
  const mid = 1 * (1 + BG) + 0.5;
  const ext = [-0.45, 3 + 2 * BG + 0.45];
  const lines: [[number, number], [number, number]][] = [
    [BP(mid, mid, ext[0]), BP(mid, mid, ext[1])],
    [BP(ext[0], mid, mid), BP(ext[1], mid, mid)],
    [BP(mid, ext[0], mid), BP(mid, ext[1], mid)],
  ];
  return (
    <>
      {lines.map((l, i) => <Arrow2 key={i} a={l[0]} b={l[1]} start={start + i * 6} end={end} color={AMB} w={7} dash="3 14" />)}
    </>
  );
};

const SolDig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const dug = wd(scene, 0, 'dug');
  const six = wd(scene, 1, 'six');
  const faceT = FACES.map((_, k) => wd(scene, 1, 'centers') + 12 + k * 13);
  void f;
  return (
    <>
      {BLOCKV((x, y, z) => {
        if (kindOf(x, y, z) === 3) return f >= dug ? { m: 'ghost' } : {};
        if (kindOf(x, y, z) === 2) {
          const k = FACES.findIndex(([a, b, c]) => a === x && b === y && c === z);
          return f >= faceT[k] ? { m: 'ghost' } : {};
        }
        return {};
      })}
      <LineSet start={wd(scene, 0, 'cross')} end={L2} />
      <Chip x={1080} y={230} start={dug} color={DARK} size={52}>center: dug out</Chip>
      <Chip x={1080} y={330} start={six} color={DARK} size={52}>6 face centers: dug out</Chip>
      <Pips x={1080} y={430} starts={faceT} color={DARK} />
      <EqSplit x={1080} y={560} size={72} parts={[[T`1`, wd(scene, 2, 'one')], [T`+`, wd(scene, 2, 'plus')], [T`6`, wd(scene, 2, 'six')], [T`=\;7`, wd(scene, 2, 'seven')]]} lastColor={OK} />
      <Label x={1080} y={680} center={false} start={wd(scene, 2, 'seven')} size={52} color={C.muted}>dug out of the block</Label>
      <span style={{ display: 'none' }}>{L1}</span>
    </>
  );
};

const SolEdges: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const hiAt = wd(scene, 0, 'this');
  const first = wd(scene, 1, 'paint', 0, -6);
  const rest = EDGES.map((_, k) => (k === 0 ? first : wd(scene, 1, 'same') + 2 + (k - 1) * 6));
  const twelve = wd(scene, 1, 'twelve');
  const viol = (x: number, y: number, z: number) => { const k = EDGES.findIndex(([a, b, c]) => a === x && b === y && c === z); return k >= 0 && f >= rest[k]; };
  const A = bc(2, 2, 1), N1 = bc(2, 1, 1), N2 = bc(1, 2, 1);
  const toward = (a: [number, number], b: [number, number], t: number): [number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  return (
    <>
      {BLOCKV((x, y, z) => {
        if (isHole3(x, y, z)) return { m: 'ghost' };
        if (isEdgeM(x, y, z)) {
          if (viol(x, y, z)) return { m: 'paint' };
          if (x === 2 && y === 2 && z === 1 && f >= hiAt) return { m: 'hot', sw: 5, stroke: '#8a5400' };
        }
        return {};
      })}
      <Arrow2 a={toward(A, N1, 0.3)} b={toward(A, N1, 0.78)} start={wd(scene, 0, 'between')} end={L1} />
      <Arrow2 a={toward(A, N2, 0.3)} b={toward(A, N2, 0.78)} start={wd(scene, 0, 'between', 0, 8)} end={L1} />
      <Chip x={1080} y={230} start={wd(scene, 0, 'holes')} color={DARK} size={52} end={L1}>both are holes</Chip>
      <Chip x={1080} y={230} start={first + 4} color={VIO} size={52}>walls paint it</Chip>
      <Pips x={1080} y={340} starts={rest.map((r) => r + 2)} color={VIO} />
      <Chip x={1080} y={470} start={twelve} color={VIO} soft size={60}>12 edge middles</Chip>
    </>
  );
};

const SolReveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eight = wd(scene, 1, 'eight');
  const end1 = lineEnd(scene, 1);
  const L2 = at(scene, 2);
  const arm = (dx: number, dy: number, dz: number) => ({ x: 1 + dx, y: 1 + dy, z: 1 + dz });
  const ARMS = [arm(1, 0, 0), arm(0, 1, 0), arm(0, 0, 1), arm(-1, 0, 0), arm(0, -1, 0), arm(0, 0, -1)];
  const MS = 52, MX = 1480, MY = 580, MG = 0.9;
  const MP = mkP(3, MS, MX, MY, MG, 'yaw');
  const armC = (a: { x: number; y: number; z: number }): [number, number] => MP(a.x * (1 + MG) + 0.5, a.y * (1 + MG) + 0.5, a.z * (1 + MG) + 0.5);
  const showMini = wd(scene, 2, 'touch');
  const chk = [wd(scene, 2, 'middles', 0, 4), wd(scene, 2, 'middles', 0, 14), wd(scene, 2, 'middles', 0, 24), wd(scene, 2, 'outer', 0, 4), wd(scene, 2, 'outer', 0, 14), wd(scene, 2, 'outer', 0, 24)];
  return (
    <>
      {BLOCKV((x, y, z) => {
        if (isHole3(x, y, z)) return { m: 'ghost' };
        if (isEdgeM(x, y, z)) return { m: 'paint' };
        if (isCorner(x, y, z) && f >= eight) return { m: 'green', glow: OK, sw: 3 };
        return {};
      })}
      <EqSplit x={960} y={190} size={64} parts={[[T`27`, wd(scene, 0, 'twenty-seven')], [T`-\;7`, wd(scene, 0, 'seven')], [T`-\;12`, wd(scene, 0, 'twelve')], [T`=\;8`, eight]]} lastColor={OK} />
      <Chip x={1630} y={190} start={wd(scene, 1, 'a')} color={OK} size={52}>A  8 ✓</Chip>
      <Pips x={1630} y={290} starts={Array.from({ length: 8 }, (_, k) => eight + 2 + k * 3)} color={OK} perRow={4} />
      <Win from={showMini} to={INF}>
        <Vox view="yaw" n={3} s={MS} ox={MX} oy={MY} gap={MG} cells={[
          { x: 1, y: 1, z: 1, m: 'green', glow: OK, sw: 3 },
          ...ARMS.slice(0, 3).map((a) => ({ ...a, m: 'paint' })),
          ...ARMS.slice(3).map((a) => ({ ...a, m: 'faint' })),
        ]} />
        {ARMS.map((a, i) => {
          const [cx, cy] = armC(a);
          return <Check key={i} x={cx + 26} y={cy - 24} start={chk[i]} />;
        })}
        <Chip x={880} y={340} start={wd(scene, 2, 'edge')} color={VIO} size={48}>edge middles</Chip>
        <Chip x={880} y={440} start={wd(scene, 2, 'outer')} color={VIO} soft size={48}>outer cubes</Chip>
        <Chip x={880} y={560} start={wd(scene, 2, 'tunnel')} color={OK} size={48}>no tunnel!</Chip>
      </Win>
      <Chime start={end1} />
      <span style={{ display: 'none' }}>{L2}</span>
    </>
  );
};

// ---------- sol2: where can a bare cube sit? ----------
const ThreeX: React.FC<{ at: number }> = ({ at: t }) => {
  const f = useCurrentFrame();
  const fade = ease(f, t + 14, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-block', opacity: 1 - fade, maxWidth: (1 - fade) * 90, overflow: fade > 0 ? 'hidden' : 'visible', marginRight: -14 * fade }}>
      <Tex tex="3," size={60} color={C.ink} />
      <span style={{ position: 'absolute', left: -4, top: 28, width: 62 * ease(f, t, 10), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />
    </span>
  );
};
const S2 = { n: 5, s: 56, ox: 540, oy: 490 };
const S2P = mkP(5, 56, 540, 490);
const cube = (x: number, y: number, z: number, m: string, extra: Partial<Cell> = {}): Cell => ({ x: x - 1, y: y - 1, z: z - 1, m, ...extra });
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const t1 = wd(scene, 0, 'one'), t5 = wd(scene, 0, 'five');
  const show = (v: number) => Math.round(lerp(t1, t5, (v - 1) / 4));
  const outer1 = wd(scene, 1, 'one'), outer5 = wd(scene, 1, 'five');
  const three = wd(scene, 2, 'three');
  const style = (v: number, ff: number): RStyle => {
    if ((v === 1 && ff >= outer1) || (v === 5 && ff >= outer5)) return 'vio';
    if (v === 3 && ff >= three) return 'dark';
    if (ff >= wd(scene, 5, 'two') && v === 2) return 'green';
    if (ff >= wd(scene, 5, 'four') && v === 4) return 'green';
    return 'plain';
  };
  const strike = (v: number) => (v === 3 ? wd(scene, 5, 'three') : INF);
  const rings: Ring[] = [
    { axis: 0, v: 3, start: three, end: L(3), color: DARK }, { axis: 1, v: 3, start: wd(scene, 2, 'two'), end: L(3), color: DARK }, { axis: 2, v: 2, start: wd(scene, 2, 'directions'), end: L(3), color: DARK },
    { axis: 0, v: 3, start: wd(scene, 3, 'three'), end: L(5) }, { axis: 1, v: 2, start: wd(scene, 3, 'two'), end: L(5) }, { axis: 2, v: 4, start: wd(scene, 3, 'four'), end: L(5) },
  ];
  const bare = [2, 4].flatMap((y) => [2, 4].flatMap((x) => [2, 4].map((z) => [x, y, z])));
  const bareT = bare.map((_, k) => wd(scene, 6, 'two', 1) + k * 6);
  const cells: Cell[] = [];
  if (f >= three && f < L(3)) cells.push(cube(3, 3, 2, 'dark', { sw: 3 }));
  if (f >= wd(scene, 3, 'three') && f < L(4)) cells.push(cube(3, 2, 4, 'hot', { sw: 3 }));
  if (f >= L(4) && f < L(5)) {
    cells.push(cube(3, 2, 4, f >= wd(scene, 4, 'gets') ? 'paint' : 'hot', { sw: 3 }));
    if (f >= wd(scene, 4, 'three')) cells.push(cube(3, 3, 4, 'dark', { sw: 3 }));
  }
  const lift = 46 * ease(f, bareT[4] - 6, 14); // the top layer lifts so the hidden (2,2,2) cube shows
  bare.forEach(([x, y, z], k) => {
    if (f < bareT[k]) return;
    const ghost = x === 4 && y === 4 && z === 4;
    cells.push(cube(x, y, z, ghost ? 'greenX' : 'green', { sw: 3, dy: y === 4 ? -lift : lift, ...(ghost ? { op: 0.6 } : {}) }));
  });
  const stepA = S2P(2.5, 1.5, 3.5), stepB = S2P(2.5, 2.5, 3.5);
  return (
    <>
      <Wire n={5} s={56} ox={S2.ox} oy={S2.oy} />
      <Rulers n={5} s={56} ox={S2.ox} oy={S2.oy} show={show} style={style} strike={strike} rings={rings} />
      <Vox n={5} s={56} ox={S2.ox} oy={S2.oy} cells={cells} />
      <Arrow2 a={[stepA[0] + 40, stepA[1] - 6]} b={[stepB[0] + 40, stepB[1] + 14]} start={wd(scene, 4, 'to', 0)} end={L(5)} />
      {/* L2 */}
      <EqSplit x={1000} y={210} size={60} end={L(2)} parts={[[<span key="a">outside:</span>, wd(scene, 1, 'outside')], [T`1, 5`, wd(scene, 1, 'outside', 0, 8)]]} />
      <EqSplit x={1000} y={310} size={60} parts={[[<span key="b">bare:</span>, wd(scene, 1, 'bare')], [T`2,`, wd(scene, 1, 'two')], [<ThreeX key="x3" at={at(scene, 5, 0.1)} />, wd(scene, 1, 'three')], [T`4`, wd(scene, 1, 'four')]]} />
      {/* L3: a tunnel cube */}
      <Chip x={1000} y={440} start={wd(scene, 2, 'two')} end={L(5)} color={DARK} size={52}>tunnel: a 3 in two directions</Chip>
      <EqSplit x={1000} y={560} size={68} end={L(3)} parts={[[T`(3,`, three], [T`3,`, wd(scene, 2, 'two')], [T`2)`, wd(scene, 2, 'directions')]]} />
      {/* L4-5: a cube with just one 3 */}
      <EqSplit x={1000} y={560} size={68} end={L(5)} parts={[
        [T`(3,`, wd(scene, 3, 'three')], [T`2,`, wd(scene, 3, 'two')], [T`4)`, wd(scene, 3, 'four')],
        [T`\to`, wd(scene, 4, 'to')], [T`(3,\ 3,\ 4)`, wd(scene, 4, 'three')],
      ]} />
      <Label x={1000} y={660} center={false} start={wd(scene, 4, 'gets')} end={L(5)} size={52} color={VIO}>that cube gets tunnel paint</Label>
      {/* L6 */}
      <Chip x={1000} y={440} start={wd(scene, 6, 'choices', 0, -4)} end={L(7)} color={OK} soft size={52}>2 choices</Chip>
      <Chip x={1330} y={440} start={wd(scene, 6, 'three')} end={L(7)} color={VIO} soft size={52}>3 times</Chip>
      <EqSplit x={1000} y={570} size={72} parts={[[T`2`, wd(scene, 6, 'two', 1)], [T`\times\;2`, wd(scene, 6, 'two', 2)], [T`\times\;2`, wd(scene, 6, 'two', 3)], [T`=\;8`, wd(scene, 6, 'eight')]]} lastColor={OK} />
      <Pips x={1620} y={560} starts={bareT} color={OK} perRow={4} end={L(7)} />
      <Chip x={1000} y={720} start={wd(scene, 7, 'big')} color={VIO} size={48}>Big block? Number the positions.</Chip>
    </>
  );
};

// ---------- traps ----------
const TX = 1480, TY = 470, TS = 52;
const TrapCard: React.FC<{ y: number; start: number; letter: string; val: string; strikeAt: number; end?: number; children?: React.ReactNode }> = ({ y, start, letter, val, strikeAt, children }) => (
  <>
    <Card x={70} y={y} w={1000} h={136} start={start} />
    <Chip x={110} y={y + 33} start={start + 2} color={RED} soft size={56}>{letter} {val}</Chip>
    <Strike x={100} y={y + 66} w={220} start={strikeAt} />
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const ghostT = FACES.map((_, k) => wd(scene, 0, 'dug-out') + k * 3);
  const touch = wd(scene, 1, 'touch');
  const edgeT = EDGES.map((_, k) => touch + k * 3);
  const forgot = wd(scene, 4, 'forgot');
  const ignores = wd(scene, 5, 'ignores');
  const cellsFn = (x: number, y: number, z: number): Partial<Cell> => {
    const hole = isHole3(x, y, z);
    if (f >= ignores) return {};
    if (hole) {
      if (f >= forgot) return { m: 'ghostR', op: 1 };
      const idx = kindOf(x, y, z) === 3 ? 0 : FACES.findIndex(([a, b, c]) => a === x && b === y && c === z) + 1;
      const t = idx === 0 ? ghostT[0] - 3 : ghostT[idx - 1];
      if (f < t) return {};
      return f >= wd(scene, 0, 'walls') ? { m: 'ghostV' } : { m: 'ghost' };
    }
    if (isEdgeM(x, y, z)) {
      const k = EDGES.findIndex(([a, b, c]) => a === x && b === y && c === z);
      if (f >= edgeT[k]) return { m: 'paint' };
    }
    return {};
  };
  return (
    <>
      {BLOCKV(cellsFn, TX, TY, TS)}
      <TrapCard y={170} start={wd(scene, 0, 'twenty')} letter="D" val="20" strikeAt={wd(scene, 1, 'bare')}>
        <EqSplit x={340} y={200} size={60} parts={[[T`=\;27`, wd(scene, 0, 'twenty-seven')], [T`-\;7`, wd(scene, 0, 'seven')]]} />
      </TrapCard>
      <TrapCard y={330} start={wd(scene, 2, 'twelve')} letter="B" val="12" strikeAt={wd(scene, 2, 'bare')}>
        <Label x={340} y={368} center={false} size={50} start={wd(scene, 2, 'counts')} color={C.ink}>the painted edge middles</Label>
      </TrapCard>
      <TrapCard y={490} start={wd(scene, 3, 'fifteen')} letter="C" val="15" strikeAt={wd(scene, 4, 'dug')}>
        <EqSplit x={340} y={520} size={60} parts={[[T`=\;27`, wd(scene, 3, 'twenty-seven')], [T`-\;12`, wd(scene, 3, 'twelve')]]} />
      </TrapCard>
      <TrapCard y={650} start={wd(scene, 5, 'twenty-seven')} letter="E" val="27" strikeAt={wd(scene, 5, 'block')}>
        <Label x={340} y={688} center={false} size={50} start={wd(scene, 5, 'completely')} color={C.ink}>the tunnels ignored</Label>
      </TrapCard>
      <Label x={TX} y={712} start={wd(scene, 0, 'seven')} end={L(1)} size={52} color={DARK}>7 dug out</Label>
      <Label x={TX} y={712} start={wd(scene, 1, 'twelve')} end={L(2)} size={52} color={VIO}>12 edge middles</Label>
      <Label x={TX} y={712} start={wd(scene, 4, 'seven')} end={L(5)} size={52} color={RED}>still counted!</Label>
      <Label x={TX} y={712} start={wd(scene, 5, 'hidden')} size={52} color={C.ink}>the whole block</Label>
    </>
  );
};

// ---------- variant ----------
const V7 = mkHoles(7);
const VQ = 'A 7\u00a0×\u00a07\u00a0×\u00a07 cube of unit cubes has the same three 1\u00a0×\u00a01 tunnels through its center. The outside and the tunnels are painted. How many unit cubes have no paint?';
const VCard: React.FC<{ hi?: number }> = ({ hi = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 720, top: 230, width: 1140, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {VQ.slice(0, VQ.indexOf('How many'))}
      <Hi a={hi}>How many unit cubes have no paint?</Hi>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Vox n={7} s={44} ox={380} oy={480} holes={V7.holes} mouths cells={V7.solid.map(([x, y, z]) => ({ x, y, z, m: 'paint' }))} />
    <VCard hi={wd(scene, 1, 'how')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Vox n={7} s={30} ox={250} oy={470} holes={V7.holes} mouths cells={V7.solid.map(([x, y, z]) => ({ x, y, z, m: 'paint' }))} />
    <div style={{ position: 'absolute', left: 440, top: 190, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.4 }}>{VQ}</div>
    <Countdown scene={scene} seconds={5} x={1670} y={560} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const A7 = { n: 7, s: 50, ox: 560, oy: 440 };
const A7P = mkP(7, 50, 560, 440);
const VA = 'ab';
void VA;
const GRC: Face3 = ['rgba(111,230,156,0.78)', 'rgba(33,196,93,0.72)', 'rgba(23,160,74,0.72)'];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const t1 = wd(scene, 0, 'one'), t7 = wd(scene, 0, 'seven');
  const show = (v: number) => Math.round(lerp(t1, t7, (v - 1) / 6));
  const skip1 = wd(scene, 0, 'one', 1), skip7 = wd(scene, 0, 'seven', 1);
  const four = wd(scene, 1, 'four');
  const gT: Record<number, number> = { 2: wd(scene, 2, 'two'), 3: wd(scene, 2, 'three'), 5: wd(scene, 2, 'five'), 6: wd(scene, 2, 'six') };
  const r3 = wd(scene, 3, 'three'), r5 = wd(scene, 3, 'five');
  const style = (v: number, ff: number): RStyle => {
    if ((v === 1 && ff >= skip1) || (v === 7 && ff >= skip7)) return 'vio';
    if (v === 4 && ff >= four) return 'dark';
    if (v === 3 && ff >= r3) return 'red';
    if (v === 5 && ff >= r5) return 'red';
    if (gT[v] !== undefined && ff >= gT[v]) return 'green';
    return 'plain';
  };
  const rings: Ring[] = [
    { axis: 0, v: 4, start: wd(scene, 3, 'four'), end: L(4) }, { axis: 1, v: 2, start: wd(scene, 3, 'other'), end: L(4) }, { axis: 2, v: 6, start: wd(scene, 3, 'other', 0, 6), end: L(4) },
  ];
  // eight 2x2x2 corner blocks: positions {2,3} or {5,6} per direction (coords 1..2 and 4..5)
  const blockT = wd(scene, 2, 'four');
  const boxes: Box[] = [];
  [1, 4].forEach((x) => [1, 4].forEach((y) => [1, 4].forEach((z) => boxes.push({ x, y, z, w: 2, h: 2, d: 2, col: GRC, op: 0, ghost: x === 4 && y === 4 && z === 4 }))));
  const placed = boxes.map((b, k) => ({ ...b, op: (f >= blockT + k * 9 ? 1 : 0) * (f >= L(3) ? 0.3 : 1) * (b.ghost ? 0.45 : 1) }));
  const visBoxes = placed.filter((b) => (b.op ?? 0) > 0);
  const cells: Cell[] = [];
  if (f >= wd(scene, 3, 'four') && f < L(4)) cells.push({ x: 3, y: 1, z: 5, m: 'hot', sw: 3 });
  // the 12 slab cubes: positions (4, {2,6}, {2,6}) etc.
  const slabs: number[][][] = [
    [2, 6].flatMap((y) => [2, 6].map((z) => [4, y, z])),
    [2, 6].flatMap((x) => [2, 6].map((z) => [x, 4, z])),
    [2, 6].flatMap((x) => [2, 6].map((y) => [x, y, 4])),
  ];
  const slabT = [wd(scene, 4, 'in'), wd(scene, 4, 'three'), wd(scene, 4, 'directions')];
  slabs.forEach((sl, i) => sl.forEach(([x, y, z], k) => { if (f >= slabT[i] + k * 3) cells.push(cube(x, y, z, 'green', { sw: 3 })); }));
  const end = lineEnd(scene, 6);
  return (
    <>
      <Wire n={7} s={A7.s} ox={A7.ox} oy={A7.oy} />
      <Rulers n={7} s={A7.s} ox={A7.ox} oy={A7.oy} show={show} style={style} rings={rings} />
      <Boxes boxes={visBoxes} n={7} s={A7.s} ox={A7.ox} oy={A7.oy} />
      <Vox n={7} s={A7.s} ox={A7.ox} oy={A7.oy} cells={cells} />
      <Chip x={1040} y={175} start={wd(scene, 1, 'two')} color={DARK} size={52} end={L(2)}>tunnel: a 4 in two directions</Chip>
      <EqSplit x={1040} y={190} size={60} parts={[[<span key="a">each way:</span>, wd(scene, 2, 'leaves')], [T`2,`, gT[2]], [T`3,`, gT[3]], [T`5,`, gT[5]], [T`6`, gT[6]]]} />
      <EqSplit x={1040} y={290} size={68} parts={[[T`4`, wd(scene, 2, 'four')], [T`\times\;4`, wd(scene, 2, 'four', 1)], [T`\times\;4`, wd(scene, 2, 'four', 2)], [T`=\;64`, wd(scene, 2, 'sixty-four')]]} />
      <EqSplit x={1040} y={410} size={64} parts={[[T`2`, wd(scene, 4, 'two')], [T`\times\;2`, wd(scene, 4, 'two', 1)], [T`=\;4`, wd(scene, 4, 'four')]]} />
      <Chip x={1500} y={410} start={wd(scene, 4, 'three')} color={VIO} soft size={52}>3 directions</Chip>
      <EqSplit x={1040} y={520} size={64} parts={[[T`4 \times 3`, wd(scene, 4, 'that\'s')], [T`=\;12`, wd(scene, 4, 'twelve')]]} />
      <EqSplit x={1040} y={650} size={72} parts={[[T`64`, wd(scene, 5, 'sixty-four')], [T`+`, wd(scene, 5, 'plus')], [T`12`, wd(scene, 5, 'twelve')], [T`=\;76`, wd(scene, 6, 'seventy-six')]]} lastColor={OK} />
      <Confetti x={1560} y={690} start={end} seed={21} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Card x={230} y={250} w={1460} h={300} start={wd(scene, 0, 'big')} end={L2 + 30} color={VIO} />
      <Label x={960} y={300} start={wd(scene, 0, 'dig')} end={L2 + 30} size={72} weight={900} color={VIO}>Dig out what the tunnels take.</Label>
      <Label x={960} y={440} start={wd(scene, 0, 'cross')} end={L2 + 30} size={64} weight={900} w={1300}>Cross off every cube beside a tunnel wall.</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Have fun digging!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-peel': SolPeel,
  'sol1-dig': SolDig,
  'sol1-edges': SolEdges,
  'sol1-reveal': SolReveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the drilled cube with three dark tunnel mouths. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Vivian', 'Circled', <span key="u" style={{ color: RED }}>20?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      <Vox n={5} s={64} ox={330} oy={335} W={660} H={660} holes={HOLES5} mouths cells={CUBE5_CELLS(() => ({}))} />
    </div>
  </ThumbFrame>
);

export type { Scene };
