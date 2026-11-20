import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { GRN, VIO } from './parts';

export const AMB = C.amber;
export const BLU = C.blue;
export const BG = C.bg;

/** Progress 0..1 between frames a and b. */
export const prog = (f: number, a: number, b: number) => ease(f, a, Math.max(2, b - a));
/** 0 → 1 → 0 bump between a and b. */
export const bump = (f: number, a: number, b: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a))));
export const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- primitives (screen px, drawn inside <Stage>) ----------
export const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, p = 1, o = 1, dash }) => {
  if (p <= 0 || o <= 0.01) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

export const Ring: React.FC<{ c: Pt; r: number; color: string; w?: number; p?: number; o?: number; dash?: string; fill?: string }> = ({ c, r, color, w = 10, p = 1, o = 1, dash, fill }) => {
  if (p <= 0 || o <= 0.01) return null;
  const L = 2 * Math.PI * r;
  return (
    <circle
      cx={c[0]} cy={c[1]} r={r} fill={fill ?? 'none'} stroke={color} strokeWidth={w} opacity={o}
      strokeDasharray={dash ?? (p >= 1 ? undefined : `${L * p} ${L}`)} strokeLinecap="round"
      transform={`rotate(-90 ${c[0]} ${c[1]})`}
    />
  );
};

export const Pt1: React.FC<{ p: Pt; r?: number; color?: string; o?: number; glow?: number }> = ({ p, r = 12, color = C.ink, o = 1, glow = 0 }) => {
  if (o <= 0.01) return null;
  return (
    <g opacity={o}>
      {glow > 0.02 && <circle cx={p[0]} cy={p[1]} r={r + 8 + 26 * glow} fill="none" stroke={AMB} strokeWidth={8} opacity={glow} />}
      <circle cx={p[0]} cy={p[1]} r={r} fill={color} />
    </g>
  );
};

export const LabT: React.FC<{ p: Pt; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; italic?: boolean }> = ({ p, text, color = C.ink, size = 52, anchor = 'middle', o = 1, italic }) => {
  if (o <= 0.01) return null;
  return (
    <text x={p[0]} y={p[1]} fontSize={size} fontWeight={800} fill={color} textAnchor={anchor} opacity={o} fontStyle={italic ? 'italic' : undefined} stroke={BG} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
      {text}
    </text>
  );
};

/** Right-angle square at corner `k`, with arms toward points `a` and `b`. */
export const RightMark: React.FC<{ k: Pt; a: Pt; b: Pt; s?: number; o?: number }> = ({ k, a, b, s = 30, o = 1 }) => {
  if (o <= 0.01) return null;
  const u = (q: Pt): Pt => {
    const d = Math.hypot(q[0] - k[0], q[1] - k[1]) || 1;
    return [((q[0] - k[0]) / d) * s, ((q[1] - k[1]) / d) * s];
  };
  const ua = u(a), ub = u(b);
  return <path d={`M ${k[0] + ua[0]} ${k[1] + ua[1]} l ${ub[0]} ${ub[1]} l ${-ua[0]} ${-ua[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

export const Poly3: React.FC<{ a: Pt; b: Pt; c: Pt; color: string; o?: number }> = ({ a, b, c, color, o = 1 }) =>
  o <= 0.01 ? null : <polygon points={`${a[0]},${a[1]} ${b[0]},${b[1]} ${c[0]},${c[1]}`} fill={color} opacity={o} />;

const Arrowhead: React.FC<{ tip: Pt; dir: 'right' | 'up' }> = ({ tip, dir }) =>
  dir === 'right' ? (
    <polygon points={`${tip[0] + 12},${tip[1]} ${tip[0] - 14},${tip[1] - 13} ${tip[0] - 14},${tip[1] + 13}`} fill={C.ink} />
  ) : (
    <polygon points={`${tip[0]},${tip[1] - 12} ${tip[0] - 13},${tip[1] + 14} ${tip[0] + 13},${tip[1] + 14}`} fill={C.ink} />
  );

// ---------- Figure 1: OFF-SCALE schematic (figure px → screen: (180 + 0.9x, 800 - 0.9y)) ----------
export const m1 = (x: number, y: number): Pt => [180 + 0.9 * x, 800 - 0.9 * y];
export const O1: Pt = [180, 800];
export const P1: Pt = m1(72, 130);
export const CB: Pt = [484.9, 495.1];
export const RB = 304.9;
export const CS: Pt = [238.7, 741.3];
export const RS = 58.7;
export const K1: Pt = [CB[0], P1[1]]; // corner of the right triangle

export const Axes1: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    <line x1={180} y1={800} x2={910} y2={800} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    <line x1={180} y1={800} x2={180} y2={168} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    <Arrowhead tip={[920, 800]} dir="right" />
    <Arrowhead tip={[180, 158]} dir="up" />
    <LabT p={[948, 822]} text="x" italic size={52} />
    <LabT p={[222, 190]} text="y" italic size={52} />
    <LabT p={[142, 842]} text="O" size={50} />
  </g>
);

/** Both circles + P on the schematic. `s`/`b` draw progress, `so` small-circle opacity. */
export const Fig1: React.FC<{ s?: number; b?: number; so?: number; p?: number; glow?: number; label?: number; bigW?: number; axes?: number }> = ({ s = 1, b = 1, so = 1, p = 1, glow = 0, label = 0, bigW = 10, axes = 1 }) => (
  <>
    <Axes1 o={axes} />
    <Ring c={CS} r={RS} color={VIO} p={s} o={so} />
    <Ring c={CB} r={RB} color={GRN} p={b} w={bigW} />
    <Pt1 p={P1} o={p} glow={glow} />
    <LabT p={[P1[0] + 26, P1[1] - 34]} text="(2, 9)" anchor="start" o={label} />
  </>
);

// ---------- Figure 2: TO-SCALE plane (20 px per unit, origin (150, 830)) ----------
export const m2 = (x: number, y: number): Pt => [150 + 20 * x, 830 - 20 * y];
export const P2 = m2(2, 9);
export const SC2 = m2(5, 5);
export const BC2 = m2(17, 17);
export const SR2 = 100;
export const BR2 = 340;
export const KB2: Pt = [BC2[0], P2[1]]; // big triangle corner
export const KS2: Pt = [SC2[0], P2[1]]; // small triangle corner

export const Plane2: React.FC<{ o?: number; xs?: number; ys?: number }> = ({ o = 1, xs = 36, ys = 35 }) => {
  const g: React.ReactNode[] = [];
  for (let i = 1; i <= xs; i++) g.push(<line key={`v${i}`} x1={150 + 20 * i} y1={830} x2={150 + 20 * i} y2={830 - 20 * ys} stroke={C.line} strokeWidth={1.5} opacity={0.55} />);
  for (let j = 1; j <= ys; j++) g.push(<line key={`h${j}`} x1={150} y1={830 - 20 * j} x2={150 + 20 * xs} y2={830 - 20 * j} stroke={C.line} strokeWidth={1.5} opacity={0.55} />);
  return (
    <g opacity={o}>
      {g}
      <line x1={150} y1={830} x2={150 + 20 * xs} y2={830} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <line x1={150} y1={830} x2={150} y2={830 - 20 * ys} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <Arrowhead tip={[150 + 20 * xs + 10, 830]} dir="right" />
      <Arrowhead tip={[150, 830 - 20 * ys - 10]} dir="up" />
      <LabT p={[150 + 20 * xs + 44, 848]} text="x" italic size={52} />
      <LabT p={[186, 830 - 20 * ys + 24]} text="y" italic size={52} />
    </g>
  );
};

/** A tiny scene-timing helper: the current frame, for pure SVG parts. */
export const useF = () => useCurrentFrame();
