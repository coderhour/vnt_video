import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-cube-center-or-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const RED = C.red;
const OK = C.green;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const INK = C.ink;
const MET = '#8d9ab3';
const REDS = 'rgba(239, 67, 67, 0.38)';
const VIOS = 'rgba(123, 97, 255, 0.20)';
const VIOC = 'rgba(123, 97, 255, 0.34)';
const AMBS = 'rgba(245, 159, 10, 0.30)';
const GRNS = 'rgba(12, 194, 129, 0.22)';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws if absent. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- 3D: yaw -35 deg about z, pitch 22 deg about x (the brief's projection) ----------
type V3 = [number, number, number];
type Cam = { k: number; ox: number; oy: number };
const CAM0: Cam = { k: 96, ox: 520, oy: 660 };
const CAMA: Cam = { k: 48, ox: 700, oy: 788 }; // small cube under the question card (asked, pauses)
const ZOOM: Cam = { k: 108, ox: 300, oy: 690 }; // solution 2
const D2R = Math.PI / 180;
const proj = (p: V3, c: Cam = CAM0): [number, number] => {
  const a = -35 * D2R;
  const b = 22 * D2R;
  const x1 = p[0] * Math.cos(a) - p[1] * Math.sin(a);
  const y1 = p[0] * Math.sin(a) + p[1] * Math.cos(a);
  const Y = y1 * Math.sin(b) + p[2] * Math.cos(b);
  return [c.ox + c.k * x1, c.oy - c.k * Y];
};
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** A camera that puts the cube's center (2,2,2) at screen (cx, cy). */
const camAt = (k: number, cx: number, cy: number): Cam => ({ k, ox: cx - 2.786 * k, oy: cy + 2.037 * k });

const vis = (f: number, s: number, e: number) => ease(f, s, 10) * (1 - ease(f, e - 8, 8));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

type Base = { cam?: Cam; s?: number; e?: number; op?: number };

const Poly: React.FC<Base & { p: V3[]; fill?: string; stroke?: string; sw?: number; dash?: string; off?: V3 }> = ({ p, cam = CAM0, s = -100, e = INF, op = 1, fill = 'none', stroke = 'none', sw = 4, dash, off }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e) * op;
  if (o < 0.003) return null;
  const pts = p.map((q) => proj(off ? add(q, off) : q, cam).join(',')).join(' ');
  return <Svg><polygon points={pts} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} opacity={o} /></Svg>;
};

const Seg: React.FC<Base & { a: V3; b: V3; stroke?: string; sw?: number; dash?: string; off?: V3; grow?: boolean }> = ({ a, b, cam = CAM0, s = -100, e = INF, op = 1, stroke = MET, sw = 5, dash, off, grow = true }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e) * op;
  if (o < 0.003) return null;
  const A = proj(off ? add(a, off) : a, cam);
  const B = proj(off ? add(b, off) : b, cam);
  const g = grow ? ease(f, s, 16) : 1;
  return <Svg><line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * g} y2={A[1] + (B[1] - A[1]) * g} stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={o} /></Svg>;
};

const Dot: React.FC<Base & { p: V3; fill?: string; r?: number }> = ({ p, cam = CAM0, s = -100, e = INF, op = 1, fill = RED, r = 11 }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e) * op;
  if (o < 0.003) return null;
  const A = proj(p, cam);
  return <Svg><circle cx={A[0]} cy={A[1]} r={r * pop(f, s)} fill={fill} stroke="#fff" strokeWidth={3} opacity={o} /></Svg>;
};

const Label: React.FC<{ x: number; y: number; s?: number; e?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, s = -100, e = INF, size = 48, color = INK, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: center ? 'translate(-50%, -50%)' : undefined, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: o, textShadow: '0 0 6px #f6f7fb, 0 0 6px #f6f7fb, 0 0 10px #f6f7fb' }}>{children}</div>
  );
};

/** Label next to a 3D point. */
const Tag: React.FC<Base & { p: V3; dx?: number; dy?: number; size?: number; color?: string; children: React.ReactNode }> = ({ p, cam = CAM0, dx = 0, dy = 0, s = -100, e = INF, size = 48, color = INK, children }) => {
  const A = proj(p, cam);
  return <Label x={A[0] + dx} y={A[1] + dy} s={s} e={e} size={size} color={color}>{children}</Label>;
};

/** A dimension bracket between two 3D points, pushed sideways by d (pixels), with a label. */
const Brk: React.FC<Base & { a: V3; b: V3; d: [number, number]; label: React.ReactNode; color?: string; size?: number; ld?: number }> = ({ a, b, d, label, cam = CAM0, s = -100, e = INF, color = AMB, size = 52, ld = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o < 0.003) return null;
  const A = proj(a, cam);
  const B = proj(b, cam);
  const A2 = [A[0] + d[0], A[1] + d[1]];
  const B2 = [B[0] + d[0], B[1] + d[1]];
  const len = Math.hypot(d[0], d[1]) || 1;
  const mx = (A2[0] + B2[0]) / 2 + (d[0] / len) * 36 + ld;
  const my = (A2[1] + B2[1]) / 2 + (d[1] / len) * 36;
  return (
    <>
      <Svg>
        <g opacity={o} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none">
          <line x1={A[0]} y1={A[1]} x2={A2[0]} y2={A2[1]} />
          <line x1={B[0]} y1={B[1]} x2={B2[0]} y2={B2[1]} />
          <line x1={A2[0]} y1={A2[1]} x2={B2[0]} y2={B2[1]} />
        </g>
      </Svg>
      <Label x={mx} y={my} s={s} e={e} size={size} color={color} weight={900}>{label}</Label>
    </>
  );
};

const Arrow: React.FC<Base & { a: V3; b: V3; stroke?: string; sw?: number }> = ({ a, b, cam = CAM0, s = -100, e = INF, stroke = AMB, sw = 8 }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o < 0.003) return null;
  const A = proj(a, cam);
  const B0 = proj(b, cam);
  const g = ease(f, s, 18);
  const B = [A[0] + (B0[0] - A[0]) * g, A[1] + (B0[1] - A[1]) * g];
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const h = 26;
  const p1 = [B[0] - h * Math.cos(ang - 0.45), B[1] - h * Math.sin(ang - 0.45)];
  const p2 = [B[0] - h * Math.cos(ang + 0.45), B[1] - h * Math.sin(ang + 0.45)];
  return (
    <Svg>
      <g opacity={o} stroke={stroke} strokeWidth={sw} strokeLinecap="round" fill="none">
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} />
        <polyline points={`${p1.join(',')} ${B.join(',')} ${p2.join(',')}`} />
      </g>
    </Svg>
  );
};

// ---------- the cube [0,4]^3 and its pieces ----------
const N = 4;
const CENTER: V3 = [2, 2, 2];
const O: V3 = [0, 0, 0];
const FLY: V3 = [1.2, 0.6, 2.4];
const CORNERS: V3[] = [];
for (const x of [0, N]) for (const y of [0, N]) for (const z of [0, N]) CORNERS.push([x, y, z]);
const FACEC: V3[] = [[0, 2, 2], [4, 2, 2], [2, 0, 2], [2, 4, 2], [2, 2, 0], [2, 2, 4]];

/** The cube as a room: visible faces front (y=0), right (x=4), top (z=4); hidden edges dashed. */
const CubeFig: React.FC<Base & { dim?: number }> = ({ cam = CAM0, s = -100, e = INF, op = 1, dim = 1 }) => {
  const q = (x: number, y: number, z: number): V3 => [x, y, z];
  const n = N;
  const faces: V3[][] = [
    [q(0, 0, 0), q(n, 0, 0), q(n, 0, n), q(0, 0, n)],
    [q(n, 0, 0), q(n, n, 0), q(n, n, n), q(n, 0, n)],
    [q(0, 0, n), q(n, 0, n), q(n, n, n), q(0, n, n)],
  ];
  const solid: [V3, V3][] = [
    [q(0, 0, 0), q(n, 0, 0)], [q(n, 0, 0), q(n, 0, n)], [q(n, 0, n), q(0, 0, n)], [q(0, 0, n), q(0, 0, 0)],
    [q(n, 0, 0), q(n, n, 0)], [q(n, n, 0), q(n, n, n)], [q(n, n, n), q(n, 0, n)], [q(n, n, n), q(0, n, n)], [q(0, n, n), q(0, 0, n)],
  ];
  const hidden: [V3, V3][] = [[q(0, n, 0), q(n, n, 0)], [q(0, n, 0), q(0, 0, 0)], [q(0, n, 0), q(0, n, n)]];
  const o = op * dim;
  return (
    <>
      {faces.map((p, i) => <Poly key={i} p={p} cam={cam} s={s} e={e} op={o} fill="rgba(60, 131, 246, 0.07)" />)}
      {hidden.map(([a, b], i) => <Seg key={`h${i}`} a={a} b={b} cam={cam} s={s} e={e} op={o} grow={false} stroke={MET} sw={4} dash="4 11" />)}
      {solid.map(([a, b], i) => <Seg key={`s${i}`} a={a} b={b} cam={cam} s={s} e={e} op={o} grow={false} stroke={MET} sw={5} />)}
    </>
  );
};

/** A cube of edge `size` at origin o (the three faces turned to the viewer), moved by `off`. */
const SubCube: React.FC<Base & { o: V3; size?: number; off?: V3; fill?: string; stroke?: string; sw?: number }> = ({ o, size = 2, off = [0, 0, 0], fill = 'rgba(60, 131, 246, 0.10)', stroke = MET, sw = 4, cam = CAM0, s = -100, e = INF, op = 1 }) => {
  const a = add(o, off);
  const b = add(a, [size, size, size]);
  const q = (x: number, y: number, z: number): V3 => [x, y, z];
  const faces: V3[][] = [
    [q(a[0], a[1], a[2]), q(b[0], a[1], a[2]), q(b[0], a[1], b[2]), q(a[0], a[1], b[2])],
    [q(b[0], a[1], a[2]), q(b[0], b[1], a[2]), q(b[0], b[1], b[2]), q(b[0], a[1], b[2])],
    [q(a[0], a[1], b[2]), q(b[0], a[1], b[2]), q(b[0], b[1], b[2]), q(a[0], b[1], b[2])],
  ];
  const edges: [V3, V3][] = [];
  for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) edges.push([q(a[0], y, z), q(b[0], y, z)]);
  for (const x of [a[0], b[0]]) for (const z of [a[2], b[2]]) edges.push([q(x, a[1], z), q(x, b[1], z)]);
  for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) edges.push([q(x, y, a[2]), q(x, y, b[2])]);
  return (
    <>
      {faces.map((p, i) => <Poly key={i} p={p} cam={cam} s={s} e={e} op={op} fill={fill} />)}
      {edges.map(([p, r], i) => <Seg key={`e${i}`} a={p} b={r} cam={cam} s={s} e={e} op={op} grow={false} stroke={stroke} sw={sw} />)}
    </>
  );
};
const SUBS: V3[] = [];
for (const x of [0, 2]) for (const y of [0, 2]) for (const z of [0, 2]) SUBS.push([x, y, z]);
const sgn = (o: V3): V3 => [o[0] === 0 ? -1 : 1, o[1] === 0 ? -1 : 1, o[2] === 0 ? -1 : 1];
/** The halfway cut of a small cube: hexagon through the middle, between the big corner and the big center. */
const HEX: V3[] = [[0, 1, 2], [0, 2, 1], [1, 2, 0], [2, 1, 0], [2, 0, 1], [1, 0, 2]];
const hexOf = (o: V3): V3[] => HEX.map((h) => [o[0] === 0 ? h[0] : 4 - h[0], o[1] === 0 ? h[1] : 4 - h[1], o[2] === 0 ? h[2] : 4 - h[2]] as V3);

// the diamond: |x-2|+|y-2|+|z-2| <= 3
const TIPS: V3[] = [[-1, 2, 2], [5, 2, 2], [2, -1, 2], [2, 5, 2], [2, 2, -1], [2, 2, 5]];
const TIPSA: V3[] = [[0, 2, 2], [4, 2, 2], [2, 0, 2], [2, 4, 2], [2, 2, 0], [2, 2, 4]]; // trap A: tips at the face centers
const OEDGES: [number, number][] = [];
for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (i >> 1 !== j >> 1) OEDGES.push([i, j]);
const Octa: React.FC<Base & { tips?: V3[]; stroke?: string; fill?: string; sw?: number }> = ({ tips = TIPS, cam = CAM0, s = -100, e = INF, op = 1, stroke = VIO, fill = 'rgba(123, 97, 255, 0.05)', sw = 4 }) => (
  <>
    {[0, 1].flatMap((i) => [2, 3].flatMap((j) => [4, 5].map((k) => <Poly key={`${i}${j}${k}`} p={[tips[i], tips[j], tips[k]]} cam={cam} s={s} e={e} op={op} fill={fill} />)))}
    {OEDGES.map(([i, j]) => <Seg key={`${i}-${j}`} a={tips[i]} b={tips[j]} cam={cam} s={s} e={e} op={op} stroke={stroke} sw={sw} grow={false} />)}
  </>
);
const MIDSQ: V3[] = [TIPS[0], TIPS[2], TIPS[1], TIPS[3]];

/** The tip of the diamond poking out through the face of axis a, side sg (+1 / -1): apex 1 past the face, base the 2x2 diamond on the face. */
const tipPyr = (a: number, sg: number): V3[] => {
  const mk = (t: number, u: number, v: number): V3 => {
    const r: number[] = [2, 2, 2];
    r[a] = t;
    r[(a + 1) % 3] = u;
    r[(a + 2) % 3] = v;
    return r as V3;
  };
  const plane = 2 + 2 * sg;
  return [mk(2 + 3 * sg, 2, 2), mk(plane, 3, 2), mk(plane, 2, 3), mk(plane, 1, 2), mk(plane, 2, 1)];
};
const TipPyr: React.FC<Base & { a: number; sg: number; fill?: string; stroke?: string }> = ({ a, sg, cam = CAM0, s = -100, e = INF, op = 1, fill = REDS, stroke = RED }) => {
  const p = tipPyr(a, sg);
  return (
    <>
      {[1, 2, 3, 4].map((i) => <Poly key={i} p={[p[0], p[i], p[(i % 4) + 1]]} cam={cam} s={s} e={e} op={op} fill={fill} stroke={stroke} sw={3} />)}
    </>
  );
};
const TIPS6: [number, number][] = [[0, -1], [0, 1], [1, -1], [1, 1], [2, -1], [2, 1]];

// the kept solid: 24 vertices (one coordinate 0 or 4, one 2, one 1 or 3), drawn as its outline
const keptVerts = (): V3[] => {
  const out: V3[] = [];
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
    if (a === b) continue;
    const c = 3 - a - b;
    for (const fa of [0, 4]) for (const fc of [1, 3]) {
      const r: number[] = [0, 0, 0];
      r[a] = fa;
      r[b] = 2;
      r[c] = fc;
      out.push(r as V3);
    }
  }
  return out;
};
const hull = (pts: [number, number][]) => {
  const p = [...pts].sort((u, v) => u[0] - v[0] || u[1] - v[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up: [number, number][] = [];
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};
const HullPoly: React.FC<Base & { p: V3[]; fill: string; stroke?: string; sw?: number }> = ({ p, cam = CAM0, s = -100, e = INF, op = 1, fill, stroke = 'none', sw = 5 }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e) * op;
  if (o < 0.003) return null;
  return <Svg><polygon points={hull(p.map((v) => proj(v, cam))).map((q) => q.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={o} /></Svg>;
};
/** Direction to the viewer: a face or edge is drawn on the kept solid only if it is turned this way. */
const VIEW: V3 = [0.53, -0.76, 0.375];
const Kept: React.FC<Base> = (b) => (
  <>
    <HullPoly {...b} p={keptVerts()} fill={GRNS} stroke={C.primary} />
    {OEDGES.filter(([i, j]) => {
      const [a, c] = [i >> 1, j >> 1];
      return (i % 2 ? 1 : -1) * VIEW[a] + (j % 2 ? 1 : -1) * VIEW[c] + Math.abs(VIEW[3 - a - c]) > 0;
    }).map(([i, j]) => <Seg key={`${i}-${j}`} {...b} a={mix(TIPS[i], TIPS[j], 1 / 3)} b={mix(TIPS[i], TIPS[j], 2 / 3)} stroke={C.primary} sw={4} grow={false} />)}
    {TIPS6.filter(([a, sg]) => sg * VIEW[a] > 0).map(([a, sg]) => <Poly key={`${a}${sg}`} {...b} p={tipPyr(a, sg).slice(1)} fill="rgba(12, 194, 129, 0.35)" stroke={C.primary} sw={4} />)}
  </>
);
const cutFace = (c: V3, k: number): V3[] => {
  const d = [c[0] > 0 ? -1 : 1, c[1] > 0 ? -1 : 1, c[2] > 0 ? -1 : 1];
  return [[c[0] + k * d[0], c[1], c[2]], [c[0], c[1] + k * d[1], c[2]], [c[0], c[1], c[2] + k * d[2]]];
};

// ---------- text building blocks ----------
const RX = 1160;
const SY = (i: number) => 150 + 135 * i;

const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x = RX, y, start, end = INF, tex, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

/** One row of KaTeX parts on a baseline; each part fades in at its own frame (a number shows only when it is said). */
const EqSplit: React.FC<{ x?: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x = RX, y, parts, size = 56, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={i ? `{}${t}` : t} size={Math.max(56, size)} color={col} />
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }} />;
};

const Counter: React.FC<{ x: number; y: number; starts: number[]; color?: string }> = ({ x, y, starts, color = RED }) => {
  const f = useCurrentFrame();
  const n = starts.filter((s) => f >= s).length;
  if (n === 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 130, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{'×'}{n}</div>;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

// ---------- the question card ----------
const QTEXT = "A point is chosen at random inside a cube. What is the probability that the point is closer to the center of the cube than to every one of the cube's 8 corners?";
const VTEXT = "Your turn! A point is chosen at random inside a cube. What is the probability that it is closer to the center of the cube than to all 6 face centers?";
const CHOICES = ['\\dfrac16', '\\dfrac38', '\\dfrac12', '\\dfrac{9}{16}', '\\dfrac23'];

const QCard: React.FC<{ x: number; y: number; w: number; start: number; text?: string }> = ({ x, y, w, start, text = QTEXT }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 28px', boxShadow: '0 4px 18px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, start, 12) }}>
      {text}
    </div>
  );
};
const ChoiceChip: React.FC<{ i: number; x: number; y: number; w: number; start: number; pulseAt?: number }> = ({ i, x, y, w, start, pulseAt }) => {
  const f = useCurrentFrame();
  const pl = pulseAt === undefined ? 0 : ease(f, pulseAt, 6) * (1 - ease(f, pulseAt + 36, 12));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 156, boxSizing: 'border-box', background: C.card, borderRadius: 18, padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * pl})`, ...fadeUp(f, start, 10) }}>
      <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={56} />
    </div>
  );
};
/** Question card + choices in the right-hand panel (big cube on the left). */
const QPanel: React.FC<{ start: number; pulse?: number[] }> = ({ start, pulse }) => (
  <>
    <QCard x={1112} y={104} w={764} start={start} />
    {CHOICES.map((_, i) => <ChoiceChip key={i} i={i} x={1112 + (i % 3) * 258} y={i < 3 ? 516 : 680} w={248} start={start + 6 + 3 * i} pulseAt={pulse?.[i]} />)}
  </>
);
/** Question card + choices across the top (small cube below), for the asked and pause scenes. */
const QStrip: React.FC<{ text?: string; choices?: boolean }> = ({ text, choices = true }) => (
  <>
    <QCard x={60} y={122} w={1320} start={2} text={text} />
    {choices && CHOICES.map((_, i) => <ChoiceChip key={i} i={i} x={60 + i * 236} y={360} w={222} start={8 + 3 * i} />)}
  </>
);

const chime = (s: Scene, i: number) => lineEnd(s, i);
const PUL = (f: number, s: number) => ease(f, s, 6) * (1 - ease(f, s + 20, 10));

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const c0 = W(0, 'center');
  const k0 = W(0, 'corner');
  return (
    <>
      <CubeFig />
      <Seg a={FLY} b={CENTER} s={c0} stroke={OK} sw={6} dash="14 10" />
      <Dot p={CENTER} fill={OK} s={c0} r={16} />
      <Seg a={FLY} b={[0, 0, 4]} s={k0} stroke={RED} sw={6} dash="14 10" />
      <Dot p={[0, 0, 4]} fill={RED} s={k0} r={15} />
      <Dot p={FLY} fill={AMB} s={W(0, 'stops')} r={14} />
      <QPanel start={W(0, 'nearer')} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const c0 = W(1, 'center');
  const k0 = W(1, 'corners');
  const pulse = [W(2, 'choice a', 1), W(2, 'b'), W(2, 'c'), W(3, 'd'), W(3, 'e')];
  return (
    <>
      <CubeFig />
      <Seg a={FLY} b={CENTER} s={c0} stroke={OK} sw={5} dash="12 9" />
      <Dot p={CENTER} fill={OK} s={c0} r={13} />
      {CORNERS.map((c, i) => (
        <span key={i}>
          <Seg a={FLY} b={c} s={k0 + 5 * i} stroke={RED} sw={4} dash="12 9" />
          <Dot p={c} fill={RED} s={k0 + 5 * i} r={11} />
        </span>
      ))}
      <Dot p={FLY} fill={INK} r={13} />
      <QPanel start={-60} pulse={pulse} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const EX: V3 = [0.5, 0.5, 0.5];
  const e8 = W(0, 'eight');
  const lose = W(0, 'lose');
  const out = W(0, 'is out', 1);
  return (
    <>
      <QStrip />
      <CubeFig cam={CAMA} />
      <Dot p={CENTER} cam={CAMA} fill={OK} s={W(0, 'center')} r={11} />
      {CORNERS.map((c, i) => <Dot key={i} p={c} cam={CAMA} fill={RED} s={e8 + 3 * i} r={9} />)}
      <Dot p={EX} cam={CAMA} fill={INK} s={lose} e={out + 6} r={11} />
      <Dot p={EX} cam={CAMA} fill={MET} s={out} r={11} />
      <Dot p={O} cam={CAMA} fill={RED} s={W(0, 'corner', 0, 0, 0)} e={W(0, 'and')} r={22} />
      <Tag p={EX} cam={CAMA} dx={-100} dy={-8} color={RED} size={56} s={out}>out</Tag>
      <EqSplit x={1090} y={620} parts={[['P={}', W(1, 'probability')], [T`\dfrac{\text{where center wins}}{\text{whole cube}}`, W(1, 'part')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QStrip />
    <CubeFig cam={CAMA} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

const AXN: [string, V3, number, number][] = [['x', [4, 0, 0], 40, 14], ['y', [0, 4, 0], 44, 46], ['z', [0, 0, 4], -46, -6]];

const Sol1Cut: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const P: V3 = [1.5, 1, 0.7];
  const L2 = at(scene, 2, 0);
  const L5 = at(scene, 5, 0);
  const L6 = at(scene, 6, 0);
  const E3 = W(4, 'center'); // the rows of lines 3 and 4 stay readable for 2 s
  const E4 = W(5, 'four');
  return (
    <>
      <CubeFig />
      <Brk a={O} b={[4, 0, 0]} d={[0, 46]} label="4" s={W(0, 'four')} e={at(scene, 1, 0)} />
      <Dot p={O} fill={INK} s={W(1, 'zero')} r={12} />
      <Tag p={O} dx={-125} dy={-6} s={W(1, 'zero')} e={L6}>(0, 0, 0)</Tag>
      <Dot p={CENTER} fill={OK} s={W(1, 'center')} r={13} />
      <Tag p={CENTER} dx={146} dy={-34} s={W(1, 'two')} e={L6} color={OK}>(2, 2, 2)</Tag>
      {AXN.map(([n, p, dx, dy], i) => <Tag key={n} p={p} dx={dx} dy={dy} s={W(2, n === 'x' ? 'x' : n === 'y' ? 'y' : 'z') + 0 * i} e={L6} color={BLU}>{n}</Tag>)}
      <Dot p={P} fill={AMB} s={W(2, 'point')} r={12} e={L5} />
      <Tag p={P} dx={30} dy={54} s={W(2, 'point')} e={L5} color={AMB}>(x, y, z)</Tag>
      <Seg a={P} b={O} s={W(2, 'corner')} stroke={RED} sw={5} dash="12 9" e={L5} />
      <Seg a={P} b={CENTER} s={W(2, 'center')} stroke={OK} sw={5} dash="12 9" e={L5} />
      <Chip x={RX} y={140} start={W(2, 'corner')} end={E3} color={RED} size={48}>corner</Chip>
      <Eq y={225} start={W(2, 'to the corner', 2)} end={E3} tex={T`x^2+y^2+z^2`} />
      <Chip x={RX} y={350} start={W(2, 'center')} end={E3} color={OK} size={48}>center</Chip>
      <Eq y={435} start={W(2, 'center', 0, 6)} end={E3} tex={T`(x-2)^2+(y-2)^2`} />
      <Eq y={510} start={W(2, 'center', 0, 6)} end={E3} tex={T`\;+(z-2)^2`} />
      <EqSplit y={650} end={E3} parts={[[T`(x-2)^2`, W(3, 'like x', 1)], [T`=x^2`, W(3, 'x squared')], [T`-4x`, W(3, 'four x', 0)], [T`+4`, W(3, 'plus four', 1)]]} />
      <EqSplit y={170} end={E4} parts={[[T`\text{center}={}`, W(4, 'center')], [T`x^2+y^2+z^2`, W(4, 'corner')]]} />
      <EqSplit y={300} end={E4} parts={[[T`-4(x+y+z)`, W(4, 'minus')]]} />
      <EqSplit y={430} end={E4} parts={[[T`+12`, W(4, 'plus')]]} />
      <Eq y={570} start={W(4, 'twelve')} end={E4} tex={T`4+4+4=12`} color={AMB} />
      <Chip x={RX} y={140} start={E4} color={OK} size={48}>center wins</Chip>
      <EqSplit y={250} parts={[[T`4(x+y+z)`, E4], [T`>12`, W(5, 'more')]]} />
      <EqSplit y={400} parts={[[T`x+y+z`, W(5, 'sum', 0, 0, 1)], [T`>3`, W(5, 'three')]]} />
      <Poly p={cutFace(O, 3)} s={W(6, 'flat')} fill={REDS} stroke={RED} sw={5} />
      {([[3, 0, 0], [0, 3, 0], [0, 0, 3]] as V3[]).map((b, i) => (
        <span key={i}>
          <Seg a={O} b={b} s={W(6, 'three units') + 6 * i} stroke={RED} sw={11} />
          <Tag p={mix(O, b, 0.5)} dx={[-10, -28, -36][i]} dy={[44, -32, 0][i]} size={56} s={W(6, 'three units') + 6 * i} color={RED}>3</Tag>
        </span>
      ))}
      <Chip x={RX} y={540} start={W(6, 'flat')} color={RED} size={48}>flat cut</Chip>
      <Eq y={650} start={W(6, 'cut')} tex={T`x+y+z=3`} size={70} />
    </>
  );
};

const Sol1Diamond: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L5 = at(scene, 5, 0);
  const s0 = W(0, 'same');
  const cuts = CORNERS.slice(1).map((_, i) => s0 + 12 * i);
  return (
    <>
      <CubeFig dim={0.8} />
      <Poly p={cutFace(O, 3)} e={at(scene, 2, 0)} fill={VIOC} stroke={VIO} sw={3} />
      {CORNERS.slice(1).map((c, i) => <Poly key={i} p={cutFace(c, 3)} s={cuts[i]} e={at(scene, 2, 0)} fill={VIOC} stroke={VIO} sw={3} />)}
      <Win from={s0 - 10} to={at(scene, 1, 0)}>
        <Counter x={RX + 20} y={SY(0)} starts={[s0 - 10, ...cuts]} />
      </Win>
      <Octa s={W(1, 'diamond')} />
      <Label x={RX} y={170} s={W(1, 'octahedron')} e={at(scene, 2, 0)} size={64} color={VIO} center={false}>octahedron</Label>
      <Kept s={W(2, 'inside')} />
      <Label x={RX} y={150} s={W(2, 'keep')} e={at(scene, 3, 0)} size={52} w={700} center={false} color={C.primary}>Keep what is inside the cube AND inside the diamond</Label>
      <Poly p={[[0, 0, 0], [0, 4, 0], [0, 4, 4], [0, 0, 4]]} s={W(3, 'face')} e={L5} fill={AMBS} stroke={AMB} sw={4} />
      <Dot p={CENTER} fill={INK} s={W(3, 'two')} e={L5} r={12} />
      <Tag p={CENTER} dx={100} dy={44} s={W(3, 'two')} e={L5}>(2, 2, 2)</Tag>
      <Arrow a={CENTER} b={[0, 2, 2]} s={W(3, 'straight')} e={L5} />
      <Tag p={[0, 2, 4]} dx={-70} dy={-40} s={W(3, 'where')} e={L5} color={AMB}>x = 0</Tag>
      <EqSplit y={SY(2)} end={L5} parts={[[T`x+2+2=3`, W(4, 'x')]]} />
      <EqSplit y={SY(2) + 85} end={L5} parts={[[T`x=-1`, W(4, 'minus')]]} />
      <Dot p={TIPS[0]} s={W(4, 'minus')} e={L5} />
      <Brk a={[0, 2, 2]} b={TIPS[0]} d={[0, 56]} label="1" s={W(4, 'one past')} e={L5} />
      <Brk a={CENTER} b={TIPS[0]} d={[0, 56]} label="3" s={W(5, 'three')} color={RED} />
      <Eq y={SY(2)} start={W(5, 'three')} tex={T`2+1=3`} />
      <Poly p={MIDSQ} s={W(5, 'two square')} fill={AMBS} stroke={AMB} sw={5} />
      <Chip x={RX} y={SY(3) + 40} start={W(5, 'back')} color={VIO}>2 pyramids, back to back</Chip>
    </>
  );
};

const Sol1Trim: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number, t = 0.0) => at(scene, i, t);
  const t2 = W(2, 'tips');
  const tipStarts = TIPS6.map((_, i) => t2 + i * 11);
  const BT = TIPS[0];
  const ctr0: V3 = [0, 2, 2];
  const cut = W(5, 'minus') + 24; // the red tips go, the kept solid stays
  const E4 = W(5, 'four');
  return (
    <>
      <CubeFig dim={0.8} />
      <Octa e={cut} />
      <Poly p={MIDSQ} s={W(0, 'shared')} e={L(2)} fill={AMBS} stroke={AMB} sw={5} />
      <Seg a={TIPS[0]} b={TIPS[1]} s={W(0, 'diagonals')} e={L(2)} stroke={AMB} sw={7} />
      <Seg a={TIPS[2]} b={TIPS[3]} s={W(0, 'diagonals', 0, 8)} e={L(2)} stroke={AMB} sw={7} />
      <Tag p={[0.5, 2, 2]} dx={0} dy={46} s={W(0, 'six')} e={L(2)} color={AMB}>6</Tag>
      <Tag p={[2, 4.5, 2]} dx={12} dy={64} s={W(0, 'six', 0, 10)} e={L(2)} color={AMB}>6</Tag>
      {TIPS6.map(([a, sg], i) => <TipPyr key={i} a={a} sg={sg} s={tipStarts[i]} e={cut} />)}
      <Win from={t2} to={L(3)}>
        <Counter x={RX + 20} y={540} starts={tipStarts} />
      </Win>
      <Brk a={ctr0} b={BT} d={[0, 56]} label="1" s={W(2, 'one')} e={L(3)} color={RED} />
      <Win from={W(3, 'third')} to={W(4, 'so')}>
        <Brk a={CENTER} b={BT} d={[0, 56]} label="3" s={W(3, 'third')} color={AMB} />
        <Poly p={[[0, 3, 2], [0, 2, 3], [0, 1, 2], [0, 2, 1]]} s={W(3, 'so its')} fill="rgba(239,67,67,0.45)" stroke={RED} sw={5} />
        <Seg a={[0, 1, 2]} b={[0, 3, 2]} s={W(3, 'diagonals')} stroke={INK} sw={6} />
        <Seg a={[0, 2, 1]} b={[0, 2, 3]} s={W(3, 'diagonals', 0, 6)} stroke={INK} sw={6} />
        <Tag p={[0, 2, 3]} dx={6} dy={-50} s={W(3, 'two')} color={INK}>2</Tag>
        <Tag p={[0, 3, 2]} dx={50} dy={10} s={W(3, 'two', 0, 6)} color={INK}>2</Tag>
      </Win>
      <EqSplit y={105} end={E4} parts={[[T`\dfrac{6\cdot6}{2}`, W(0, 'six times six')], [T`=18`, W(0, 'eighteen')]]} />
      <EqSplit y={285} end={E4} parts={[[T`2\cdot{}`, W(1, 'two times')], [T`\dfrac13`, W(1, 'one')], [T`\cdot18`, W(1, 'eighteen')], [T`\cdot3`, W(1, 'three')], [T`=36`, W(1, 'thirty six')]]} />
      <EqSplit y={465} end={E4} parts={[[T`\dfrac{2\cdot2}{2}`, W(4, 'area')], [T`=2`, W(4, 'two')]]} />
      <EqSplit y={645} end={E4} parts={[[T`\dfrac13`, W(4, 'one third', 0, 0, 0)], [T`\cdot2`, W(4, 'of two')], [T`\cdot1`, W(4, 'times')], [T`=\dfrac23`, W(4, 'two over three')]]} />
      <EqSplit y={105} parts={[[T`6\cdot\dfrac23`, E4], [T`=4`, E4 + 10]]} />
      <Kept s={W(5, 'keep')} />
      <EqSplit y={290} parts={[[T`36`, W(5, 'thirty six')], [T`-4`, W(5, 'minus')], [T`=32`, W(5, 'thirty two')]]} />
      <EqSplit y={395} parts={[[T`4\cdot4`, W(6, 'four times four')], [T`\cdot4`, W(6, 'times', 0, 0, 1)], [T`=64`, W(6, 'sixty four')]]} />
      <EqSplit y={510} end={lineEnd(scene, 7)} parts={[[T`\dfrac{32}{64}=\;?`, W(7, 'thirty two')]]} />
      <EqSplit y={510} color={OK} parts={[[T`\dfrac{32}{64}=\dfrac12`, lineEnd(scene, 7)]]} />
      <Answer x={1740} y={700} value="C" start={chime(scene, 7)} chime={CHIME} />
    </>
  );
};

const Sol2Split: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const cam = ZOOM;
  const into = W(1, 'into');
  const settle = L(2);
  const P: V3 = [1.0, 1.2, 1.0];
  const grey = W(3, 'eight');
  const others: V3[] = CORNERS.slice(1);
  const dirs: [V3, V3, V3] = [[-0.9, 0, 0], [0, -0.9, 0], [0, 0, -0.9]];
  const arrows = [W(4, 'left'), W(4, 'front'), W(4, 'up')];
  return (
    <>
      <CubeFig cam={cam} e={into + 12} />
      <Eq x={RX} y={150} start={W(0, 'one over two')} end={L(1)} tex={T`\dfrac12`} size={110} color={OK} />
      <Chip x={RX + 190} y={170} start={W(0, 'suspicious')} end={L(1)} color={RED} soft size={64}>why?</Chip>
      {[0, 1, 2].map((a) => {
        const pts: V3[][] = [
          [[2, 0, 0], [2, 4, 0], [2, 4, 4], [2, 0, 4]],
          [[0, 2, 0], [4, 2, 0], [4, 2, 4], [0, 2, 4]],
          [[0, 0, 2], [4, 0, 2], [4, 4, 2], [0, 4, 2]],
        ];
        return <Poly key={a} p={pts[a]} cam={cam} s={W(1, 'slice') + 10 * a} e={into + 20} fill={AMBS} stroke={AMB} sw={4} />;
      })}
      {SUBS.map((o, i) => {
        const k = ease(f, into, 36) - (i === 0 ? ease(f, settle, 24) : 0);
        const d = sgn(o);
        const off: V3 = [d[0] * 0.2 * k, d[1] * 0.2 * k, d[2] * 0.2 * k];
        return <SubCube key={i} o={o} off={off} cam={cam} s={into - 10} e={i === 0 ? INF : settle + 12}
          fill={i === 0 ? 'rgba(12, 194, 129, 0.12)' : 'rgba(60, 131, 246, 0.10)'} stroke={i === 0 ? OK : MET} sw={i === 0 ? 6 : 4} />;
      })}
      <EqSplit y={SY(1)} end={L(2)} parts={[[T`2`, W(1, 'two', 0, 0, 0)], [T`\times2`, W(1, 'two', 0, 0, 1)], [T`\times2`, W(1, 'two', 0, 0, 2)]]} />
      <CubeFig cam={cam} dim={0.6} s={L(2)} />
      <Dot p={CENTER} cam={cam} fill={OK} s={W(2, 'center')} r={15} />
      <Tag p={CENTER} cam={cam} dx={150} dy={-30} s={W(2, 'center')} color={OK}>center</Tag>
      <Dot p={O} cam={cam} fill={RED} s={W(2, 'corner')} r={15} />
      <Tag p={O} cam={cam} dx={-84} dy={36} s={W(2, 'corner')} color={RED}>corner</Tag>
      <Dot p={P} cam={cam} fill={INK} s={W(3, 'point')} r={12} />
      {others.map((c, i) => <Dot key={i} p={c} cam={cam} fill={RED} s={W(3, 'all')} e={grey + 14} r={11} />)}
      {others.map((c, i) => <Dot key={`g${i}`} p={c} cam={cam} fill={MET} s={grey + 6} r={10} />)}
      {dirs.map((d, i) => <Arrow key={i} a={P} b={add(P, d)} cam={cam} s={arrows[i]} stroke={[BLU, VIO, AMB][i]} sw={8} />)}
      <Chip x={RX} y={SY(3)} start={W(5, 'center')} color={VIO}>center vs this corner</Chip>
    </>
  );
};

const Sol2Flip: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const cam = ZOOM;
  const M: V3 = [1, 1, 1];
  const A: V3 = [0.5, 1, 0.25];
  const B: V3 = [1.5, 1, 1.75];
  const tick = (a: V3, b: V3, s: number) => { // equal marks on both halves
    const m = mix(a, b, 0.5);
    return <Seg a={add(m, [0, -0.12, 0])} b={add(m, [0, 0.12, 0])} cam={cam} s={s} stroke={AMB} sw={8} grow={false} e={L(1)} />;
  };
  const sw = ease(f, W(1, 'center'), 40);
  const gp = mix(CENTER, O, sw);
  const rp = mix(O, CENTER, sw);
  return (
    <>
      <CubeFig cam={cam} dim={0.6} />
      <SubCube o={O} cam={cam} fill="rgba(12, 194, 129, 0.12)" stroke={INK} sw={7} />
      <Dot p={M} cam={cam} fill={INK} s={W(0, 'middle')} r={12} e={L(1)} />
      <Dot p={A} cam={cam} fill={AMB} s={W(0, 'flip')} r={13} e={L(1)} />
      <Seg a={A} b={B} cam={cam} s={W(0, 'through')} stroke={AMB} sw={6} dash="12 9" e={L(1)} />
      {tick(A, M, W(0, 'same'))}
      {tick(M, B, W(0, 'same', 0, 8))}
      <Dot p={B} cam={cam} fill={AMB} s={W(0, 'other')} r={13} e={L(1)} />
      <Dot p={gp} cam={cam} fill={OK} e={L(2)} r={15} />
      <Dot p={rp} cam={cam} fill={RED} e={L(2)} r={15} />
      <Dot p={CENTER} cam={cam} fill={OK} s={L(2)} r={15} />
      <Dot p={O} cam={cam} fill={RED} s={L(2)} r={15} />
      <HullPoly p={[O, [2, 0, 0], [0, 2, 0], [0, 0, 2], ...HEX]} cam={cam} s={W(2, 'equal')} fill="rgba(239, 67, 67, 0.30)" />
      <HullPoly p={[CENTER, [0, 2, 2], [2, 0, 2], [2, 2, 0], ...HEX]} cam={cam} s={W(2, 'equal')} fill="rgba(33, 196, 93, 0.35)" />
      <Poly p={HEX} cam={cam} s={W(2, 'equal')} fill="rgba(245, 159, 10, 0.40)" stroke={AMB} sw={7} />
      <Tag p={CENTER} cam={cam} dx={100} dy={0} s={W(2, 'one over two')} color={OK}><Tex tex={T`\dfrac12`} size={64} color={OK} /></Tag>
      <Tag p={O} cam={cam} dx={-60} dy={-10} s={W(2, 'one over two', 0, 10)} color={RED}><Tex tex={T`\dfrac12`} size={64} color={RED} /></Tag>
      {SUBS.slice(1).map((o, i) => <Poly key={i} p={hexOf(o)} cam={cam} s={W(2, 'every') + 5 * i} fill="rgba(245, 159, 10, 0.07)" stroke={AMB} sw={3} op={0.55} />)}
      <Label x={RX} y={160} s={W(2, 'equal')} e={L(3)} size={52} w={700} center={false}><span style={{ color: OK }}>green</span> part = <span style={{ color: RED }}>red</span> part</Label>
      <Chip x={RX} y={SY(3)} start={W(3, 'matching')} color={VIO}><div style={{ lineHeight: 1.25 }}>matching pieces:<br />solve one</div></Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number, t = 0.0) => at(scene, i, t);
  /** Card header: the wrong choice as a pill, a short caption, and a strike through the pill once its line ends. */
  const head = (x: number, y: number, pill: string, cap: string, s: number, struck: number, pw: number) => (
    <>
      <Chip x={x} y={y} start={s} color={RED} soft size={48}>{pill}</Chip>
      <Strike x={x + 8} y={y + 38} w={pw} start={struck} />
      <Label x={x + pw + 44} y={y + 15} s={s + 4} center={false} size={48}>{cap}</Label>
    </>
  );
  const dCam = camAt(26, 160, 312);
  const aCam = camAt(36, 830, 690);
  return (
    <>
      {/* D */}
      <Card x={60} y={124} w={890} h={276} start={L(0, 0.02)} />
      {head(90, 138, 'D: 9/16', 'tips left on', W(0, 'd'), lineEnd(scene, 0), 220)}
      <Octa cam={dCam} s={W(0, 'tips')} />
      {TIPS6.map(([a, sg], i) => <TipPyr key={i} a={a} sg={sg} cam={dCam} s={W(0, 'tips')} />)}
      <EqSplit x={290} y={236} parts={[[T`\dfrac{36}{64}`, W(0, 'thirty six')], [T`=\dfrac{9}{16}`, lineEnd(scene, 0)]]} />
      {/* B */}
      <Card x={986} y={124} w={890} h={420} start={L(1, 0.02)} />
      {head(1016, 138, 'B: 3/8', 'forgot the one third', W(1, 'b'), lineEnd(scene, 2), 188)}
      <EqSplit x={1026} y={226} parts={[[T`\text{one tip}=2\cdot1`, W(1, 'forgot')]]} color={RED} />
      <EqSplit x={1026} y={298} parts={[[T`6\cdot2=12,`, W(2, 'twelve')], [T`\quad36-12=24`, W(2, 'twenty four')]]} />
      <EqSplit x={1026} y={388} parts={[[T`\dfrac{24}{64}`, W(2, 'sixty four')], [T`=\dfrac38`, lineEnd(scene, 2)]]} />
      {/* A */}
      <Card x={60} y={416} w={890} h={422} start={L(3, 0.02)} />
      {head(90, 430, 'A: 1/6', 'smaller diamond', W(3, 'a'), lineEnd(scene, 4), 188)}
      <CubeFig cam={aCam} dim={0.6} s={W(3, 'tips')} />
      <Octa tips={TIPSA} cam={aCam} s={W(3, 'tips')} stroke={RED} />
      <EqSplit x={100} y={528} parts={[[T`2\cdot\dfrac13\cdot\dfrac{4\cdot4}{2}\cdot2`, W(4, 'volume')], [T`=\dfrac{32}{3}`, W(4, 'thirty two')]]} />
      <EqSplit x={100} y={680} parts={[[T`\dfrac{32}{3}\div64=\dfrac16`, W(4, 'that')]]} />
      {/* E */}
      <Card x={986} y={560} w={890} h={278} start={L(5, 0.02)} />
      {head(1016, 574, 'E: 2/3', 'each corner wins 1/3', W(5, 'e'), lineEnd(scene, 5), 188)}
      <Eq x={1026} y={674} start={W(5, 'third', 0, 8)} tex={T`1-\dfrac13=\dfrac23`} />
      <Label x={1380} y={720} s={lineEnd(scene, 5) - 10} center={false} color={OK} size={48}>it really wins 1/2</Label>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  return (
    <>
      <CubeFig />
      <Dot p={CENTER} fill={OK} s={W(0, 'cube')} r={14} />
      {FACEC.map((c, i) => <Dot key={i} p={c} fill={RED} s={W(1, 'six') + 6 * i} r={13} />)}
      <QCard x={1112} y={150} w={764} start={4} text={VTEXT} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QStrip text={VTEXT} choices={false} />
    <CubeFig cam={CAMA} />
    <Dot p={CENTER} cam={CAMA} fill={OK} r={11} />
    {FACEC.map((c, i) => <Dot key={i} p={c} cam={CAMA} fill={RED} r={9} />)}
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

const VAns: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number) => at(scene, i, 0);
  const planes: V3[][] = [
    [[1, 0, 0], [1, 4, 0], [1, 4, 4], [1, 0, 4]], [[3, 0, 0], [3, 4, 0], [3, 4, 4], [3, 0, 4]],
    [[0, 1, 0], [4, 1, 0], [4, 1, 4], [0, 1, 4]], [[0, 3, 0], [4, 3, 0], [4, 3, 4], [0, 3, 4]],
    [[0, 0, 1], [4, 0, 1], [4, 4, 1], [0, 4, 1]], [[0, 0, 3], [4, 0, 3], [4, 4, 3], [0, 4, 3]],
  ];
  return (
    <>
      <CubeFig />
      <Brk a={O} b={[4, 0, 0]} d={[0, -46]} label="4" s={W(0, 'four')} e={L(1)} />
      <Dot p={CENTER} fill={OK} r={14} />
      <Dot p={[4, 2, 2]} fill={RED} s={W(0, "face's")} e={L(2)} r={13} />
      <Brk a={CENTER} b={[4, 2, 2]} d={[0, 56]} label="2" s={W(0, 'two', 0, 0, 0)} e={L(1)} color={RED} />
      <Poly p={planes[1]} s={W(1, 'cut')} e={L(2)} fill={AMBS} stroke={AMB} sw={5} />
      <Brk a={CENTER} b={[3, 2, 2]} d={[0, 56]} label="1" s={W(1, 'one unit')} e={L(2)} color={AMB} />
      {planes.map((p, i) => <Poly key={i} p={p} s={W(2, 'six') + 8 * i} fill="rgba(245, 159, 10, 0.12)" stroke={AMB} sw={3} />)}
      <SubCube o={[1, 1, 1]} cam={CAM0} s={W(2, 'box')} fill="rgba(12, 194, 129, 0.22)" stroke={OK} sw={7} />
      <EqSplit y={SY(0)} parts={[[T`1+1`, W(2, 'one plus one')], [T`=2`, W(2, 'two')]]} />
      <EqSplit y={SY(0) + 105} parts={[[T`2^3`, W(3, 'volume')], [T`=8`, W(3, 'eight')]]} />
      <EqSplit y={SY(1) + 100} color={OK} parts={[[T`\dfrac{8}{64}`, W(3, 'sixty four')], [T`=\dfrac18`, lineEnd(scene, 3)]]} />
      <Answer x={1700} y={640} value="1/8" start={chime(scene, 3)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number, t = 0.0) => at(scene, i, t);
  const A: V3 = [0.3, 2, 2];
  const B: V3 = [3.7, 2, 2];
  const lit = W(1, 'one piece');
  const all = W(1, 'all');
  return (
    <>
      <CubeFig />
      <Dot p={A} fill={RED} s={W(0, 'one point')} e={L(1)} r={14} />
      <Dot p={B} fill={OK} s={W(0, 'another')} e={L(1)} r={14} />
      <Seg a={A} b={B} s={W(0, 'another', 0, 6)} e={L(1)} stroke={INK} sw={5} />
      <Poly p={[[2, 0, 0], [2, 4, 0], [2, 4, 4], [2, 0, 4]]} s={W(0, 'flat')} e={L(1)} fill={AMBS} stroke={AMB} sw={6} />
      {SUBS.map((o, i) => <SubCube key={i} o={o} s={W(1, 'matching')} />)}
      <SubCube o={O} s={lit} fill="rgba(12, 194, 129, 0.40)" stroke={OK} sw={7} />
      {SUBS.slice(1).map((o, i) => <SubCube key={`l${i}`} o={o} s={all - 14 + 2 * i} fill="rgba(12, 194, 129, 0.40)" stroke={OK} sw={7} />)}
      <SignOff start={L(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cut': Sol1Cut,
  'sol1-diamond': Sol1Diamond,
  'sol1-trim': Sol1Trim,
  'sol2-split': Sol2Split,
  'sol2-flip': Sol2Flip,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube room with the green center, the red corners and the fly with two dashed lines. No cut, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Where’s', 'the', <span key="u" style={{ color: RED }}>Fly?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(-440px, -146px)', transformOrigin: '0 0' }}>
        <CubeFig />
        {CORNERS.map((c, i) => <Dot key={i} p={c} fill={RED} r={16} />)}
        <Seg a={FLY} b={CENTER} stroke={OK} sw={7} dash="14 10" grow={false} />
        <Seg a={FLY} b={[0, 0, 4]} stroke={RED} sw={7} dash="14 10" grow={false} />
        <Dot p={CENTER} fill={OK} r={20} />
        <Dot p={FLY} fill={AMB} r={18} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
