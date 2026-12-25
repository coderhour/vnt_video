import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-tip-to-touch-triangle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GREEN = C.primary;
export const PURP = C.violet;
export const ORANGE = '#f59e0b';
export const RED = C.red;
export const OK = C.green;
export const GRAY = '#6b7280';
export const BLUE = C.blue;
export const PX = 960; // right panel x
export const NEVER = 1e9;
export const R3 = Math.sqrt(3);

export type V = [number, number];
export type View = { ox: number; oy: number; u: number };
export const FULL: View = { ox: 60, oy: 500, u: 40 };
export const FLIP: View = { ox: 80, oy: 600, u: 32 };
export const ZOOM: View = { ox: 70, oy: 465, u: 48 };
export const VV: View = { ox: 60, oy: 500, u: 56 };
/** Two circles on the centre line, tip P at the origin: radii r, R; centres at x = c, o. */
export type Spec = { r: number; R: number; c: number; o: number };
export const MAIN: Spec = { r: 2, R: 7, c: 4, o: 14 };
export const VAR: Spec = { r: 1, R: 5, c: 2, o: 10 };

export const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const mid = (a: V, b: V): V => lerp(a, b, 0.5);
export const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));

/** Screen points for a pair of circles, from the same formulas as verify.py (tip P, touching points T / U, T1 on the small circle). */
export const geo = (s: Spec, v: View) => {
  const px = (x: number, y: number): V => [v.ox + x * v.u, v.oy - y * v.u];
  const sa = s.R / s.o;
  const ca = Math.sqrt(1 - sa * sa);
  const T = px(s.o * ca * ca, s.o * ca * sa);
  const Uu = px(s.o * ca * ca, -s.o * ca * sa);
  const T1 = px(s.c * ca * ca, s.c * ca * sa);
  const T1b = px(s.c * ca * ca, -s.c * ca * sa);
  const P = px(0, 0);
  const C0 = px(s.c, 0);
  const O = px(s.o, 0);
  return { px, P, C: C0, O, T, U: Uu, T1, T1b, r: s.r * v.u, R: s.R * v.u, u: v.u, ext: 1.238 };
};
export type G = ReturnType<typeof geo>;

const dashProps = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });

export const Seg: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = GRAY, w = 6, dash, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

export const Poly: React.FC<{ pts: V[]; fill?: string; stroke?: string; w?: number; op?: number; p?: number; dx?: number; dy?: number }> = ({ pts, fill = 'none', stroke, w = 8, op = 1, p, dx = 0, dy = 0 }) => {
  if (op <= 0 || (p !== undefined && p <= 0)) return null;
  const d = `M ${pts.map((q) => q.join(' ')).join(' L ')} Z`;
  return <path d={d} fill={fill} stroke={stroke} strokeWidth={stroke ? w : 0} strokeLinejoin="round" opacity={op} transform={`translate(${dx} ${dy})`} {...(p !== undefined ? dashProps(p) : {})} />;
};

export const RightMark: React.FC<{ at: V; to1: V; to2: V; size?: number; op?: number; color?: string }> = ({ at: p, to1, to2, size = 28, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const u = (t: V): V => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [(t[0] - p[0]) / d, (t[1] - p[1]) / d]; };
  const a = u(to1), b = u(to2);
  return <path d={`M ${p[0] + a[0] * size} ${p[1] + a[1] * size} L ${p[0] + (a[0] + b[0]) * size} ${p[1] + (a[1] + b[1]) * size} L ${p[0] + b[0] * size} ${p[1] + b[1] * size}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};

export const Ticks: React.FC<{ a: V; b: V; n?: number; color?: string; op: number }> = ({ a, b, n = 1, color = C.ink, op }) => {
  if (op <= 0) return null;
  const m = mid(a, b);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: V = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const nr: V = [-u[1], u[0]];
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const c: V = [m[0] + u[0] * (i - (n - 1) / 2) * 14, m[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nr[0] * 14} y1={c[1] - nr[1] * 14} x2={c[0] + nr[0] * 14} y2={c[1] + nr[1] * 14} />;
      })}
    </g>
  );
};

/** Circular arc (screen) round `c` from screen angle a0 to a1 (degrees, y down, so +angle = clockwise). */
export const ArcAt: React.FC<{ c: V; r: number; a0: number; a1: number; color: string; w?: number; op?: number }> = ({ c, r, a0, a1, color, w = 8, op = 1 }) => {
  if (op <= 0) return null;
  const p = (a: number) => `${c[0] + r * Math.cos((a * Math.PI) / 180)} ${c[1] + r * Math.sin((a * Math.PI) / 180)}`;
  return <path d={`M ${p(a0)} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${p(a1)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} />;
};

export const Dot: React.FC<{ at: V; r?: number; color?: string; op?: number }> = ({ at: p, r = 11, color = C.ink, op = 1 }) =>
  op <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={op} />;

export type FigProps = {
  s?: Spec; v: View;
  circ?: number; sm?: number; tl?: number; fill?: number; fillColor?: string; outline?: number;
  pt?: number; pu?: number; tu?: number; // glow of PT, PU (orange) and TU (purple)
  clip?: [number, number, number, number];
  svg?: (g: G) => React.ReactNode; html?: (g: G) => React.ReactNode;
};

/** The figure: both circles, both tangent lines, triangle PTU. Everything else comes in through `svg` / `html`. */
export const Fig: React.FC<FigProps> = ({ s = MAIN, v, circ = 1, sm, tl = 1, fill = 0, fillColor = 'rgba(12,194,129,0.20)', outline = 0, pt = 0, pu = 0, tu = 0, clip = [0, 105, 1920, 755], svg, html }) => {
  const g = geo(s, v);
  const { P, T, U, C: Cc, O } = g;
  const E1: V = [P[0] + (T[0] - P[0]) * g.ext, P[1] + (T[1] - P[1]) * g.ext];
  const E2: V = [P[0] + (U[0] - P[0]) * g.ext, P[1] + (U[1] - P[1]) * g.ext];
  const smOp = (sm ?? 1) * circ;
  return (
    <>
      <Stage>
        <defs><clipPath id="figclip"><rect x={clip[0]} y={clip[1]} width={clip[2]} height={clip[3]} /></clipPath></defs>
        <g clipPath="url(#figclip)">
          <Poly pts={[P, T, U]} fill={fillColor} op={fill} />
          <circle cx={Cc[0]} cy={Cc[1]} r={g.r} fill="none" stroke={PURP} strokeWidth={7} opacity={smOp} />
          <circle cx={O[0]} cy={O[1]} r={g.R} fill="none" stroke={GREEN} strokeWidth={7} opacity={circ} />
          <Seg a={P} b={E1} p={tl} color={GRAY} w={5} />
          <Seg a={P} b={E2} p={tl} color={GRAY} w={5} />
          <Poly pts={[P, T, U]} stroke={GREEN} w={8} p={outline} />
          <Seg a={P} b={T} p={pt} color={ORANGE} w={8 + 10 * pt} op={pt} />
          <Seg a={P} b={U} p={pu} color={ORANGE} w={8 + 10 * pu} op={pu} />
          <Seg a={T} b={U} p={tu} color={PURP} w={8 + 10 * tu} op={tu} />
          {svg?.(g)}
        </g>
      </Stage>
      {html?.(g)}
    </>
  );
};

// ---------- text pieces ----------

export const Lbl: React.FC<{ x: number; y: number; tex: string; op?: number; size?: number; color?: string; halo?: boolean }> = ({ x, y, tex, op = 1, size = 52, color = C.ink, halo = true }) => {
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap', ...(halo && { background: 'rgba(255,255,255,0.88)', borderRadius: 14, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** P / T / U labels, only the three names the question uses. */
export const PTU: React.FC<{ g: G; op?: number[] }> = ({ g, op = [1, 1, 1] }) => (
  <>
    <Lbl x={g.P[0] - 6} y={g.P[1] - 58} tex="P" op={op[0]} />
    <Lbl x={g.T[0] + 12} y={g.T[1] - 52} tex="T" op={op[1]} />
    <Lbl x={g.U[0] + 12} y={g.U[1] + 52} tex="U" op={op[2]} />
  </>
);

/** Maths row in the right panel. */
export const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = NEVER, x = PX, size = 52, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Rounded chip in the right panel. */
export const Chip: React.FC<{ x?: number; y: number; start: number; end?: number; color?: string; bg?: string; w?: number; children: React.ReactNode }> = ({ x = PX, y, start, end = NEVER, color = C.line, bg = C.card, w, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...(w ? { width: w } : {}), boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '10px 28px', background: bg, border: `5px solid ${color}`, borderRadius: 24, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...s, opacity: o }}>
      {children}
    </div>
  );
};

/** Small tag on the figure ("1 piece", "2 pieces"). */
export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color = C.ink, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.92)', border: `4px solid ${color}`, borderRadius: 999, padding: '2px 22px', fontSize: size, fontWeight: 900, color }}>
      {children}
    </div>
  );
};
