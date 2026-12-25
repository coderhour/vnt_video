import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-touching-circles-right-angle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GREEN = C.primary;
export const PURP = C.violet;
export const AMBER = '#f59e0b';
export const ORANGE = '#f97316';
export const RED = C.red;
export const OK = C.green;
export const GRAY = '#6b7280';
export const PX = 980; // right panel x
export const NEVER = 1e9;

export type V = [number, number];
export type Spec = { r: number; s: number };
export const MAIN: Spec = { r: 2, s: 8 };
export const VAR: Spec = { r: 1, s: 9 };
export type View = { ox: number; oy: number; U: number };
export type Rect = { x: number; y: number; w: number; h: number };
export const CLIP_L: Rect = { x: 40, y: 120, w: 900, h: 730 };
export const CLIP_R: Rect = { x: 980, y: 120, w: 900, h: 730 };
export const CLIP_ALL: Rect = { x: 0, y: 110, w: 1920, h: 750 };
// maths plane (y up): ZOOM x -2.6..10, y -1..9; FULL x -2.6..16.6, y -1..16.2
export const ZOOM: View = { ox: 222, oy: 770, U: 70 };
export const FULLL: View = { ox: 190, oy: 800, U: 40 };
export const FULLR: View = { ox: 1160, oy: 765, U: 40 };
export const VFULL: View = { ox: 186, oy: 770, U: 36 };
export const VZOOM: View = { ox: 200, oy: 780, U: 66 }; // x -1.6..8, y -0.8..9.6 (variant solution)

export const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));
export const mixView = (a: View, b: View, t: number): View => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, U: a.U + (b.U - a.U) * t });

/** Two circles that touch the line y = 0: radii r, s; A (0,0), B (d,0); all points from the same formulas as verify.py. */
export const geom = (sp: Spec, v: View) => {
  const { r, s } = sp;
  const d = 2 * Math.sqrt(r * s);
  const kx = (r * d) / (r + s), ky = (2 * r * s) / (r + s);
  const px = (x: number, y: number): V => [v.ox + x * v.U, v.oy - y * v.U];
  const pt = {
    A: px(0, 0), B: px(d, 0), P: px(0, r), Q: px(d, s), K: px(kx, ky), R: px(d, r), M: px(d / 2, 0),
    H: px(kx, 0), S: px(kx, r), N: px(kx / 2, ky / 2),
  };
  return { px, pt, d, kx, ky, r, s, U: v.U, rr: r * v.U, ss: s * v.U };
};
export type G = ReturnType<typeof geom>;
export const GZ = geom(MAIN, ZOOM);
export const GFL = geom(MAIN, FULLL);
export const GFR = geom(MAIN, FULLR);
export const GVZ = geom(VAR, VZOOM);

const dashProps = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
const pos = (n?: number) => (n ?? 0) > 0;

export const Seg: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = GRAY, w = 6, dash, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

export const Poly: React.FC<{ pts: V[]; fill?: string; stroke?: string; w?: number; op?: number; p?: number }> = ({ pts, fill = 'none', stroke, w = 8, op = 1, p }) => {
  if (op <= 0) return null;
  const d = `M ${pts.map((q) => q.join(' ')).join(' L ')} Z`;
  return <path d={d} fill={fill} stroke={stroke} strokeWidth={stroke ? w : 0} strokeLinejoin="round" strokeLinecap="round" opacity={op} {...(p != null && stroke ? dashProps(p) : {})} />;
};

export const Dot: React.FC<{ p: V; color?: string; r?: number; op?: number }> = ({ p, color = C.ink, r = 11, op = 1 }) =>
  op > 0 ? <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={op} /> : null;

/** A pulsing ring round a point. */
export const Ring: React.FC<{ p: V; k: number; color?: string; r?: number }> = ({ p, k, color = AMBER, r = 30 }) =>
  k > 0 ? <circle cx={p[0]} cy={p[1]} r={r + 10 * k} fill="none" stroke={color} strokeWidth={8} opacity={k} /> : null;

export const RightMark: React.FC<{ at: V; to1: V; to2: V; size?: number; op?: number; color?: string }> = ({ at: p, to1, to2, size = 30, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const u = (t: V): V => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [(t[0] - p[0]) / d, (t[1] - p[1]) / d]; };
  const a = u(to1), b = u(to2);
  return <path d={`M ${p[0] + a[0] * size} ${p[1] + a[1] * size} L ${p[0] + (a[0] + b[0]) * size} ${p[1] + (a[1] + b[1]) * size} L ${p[0] + b[0] * size} ${p[1] + b[1] * size}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};

export const Ticks: React.FC<{ a: V; b: V; n?: number; color?: string; op: number; at?: number }> = ({ a, b, n = 1, color = C.ink, op, at = 0.5 }) => {
  if (op <= 0) return null;
  const m = lerp(a, b, at);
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

/** Two small chevrons along a line = "parallel" arrows. */
export const Par: React.FC<{ a: V; b: V; color?: string; op: number; at?: number }> = ({ a, b, color = ORANGE, op, at = 0.5 }) => {
  if (op <= 0) return null;
  const m = lerp(a, b, at);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: V = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const n: V = [-u[1], u[0]];
  const chev = (o: number) => {
    const c: V = [m[0] + u[0] * o, m[1] + u[1] * o];
    return `M ${c[0] - u[0] * 14 + n[0] * 14} ${c[1] - u[1] * 14 + n[1] * 14} L ${c[0] + u[0] * 4} ${c[1] + u[1] * 4} L ${c[0] - u[0] * 14 - n[0] * 14} ${c[1] - u[1] * 14 - n[1] * 14}`;
  };
  return <path d={`${chev(-10)} ${chev(10)}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={op} />;
};

/** Circular arc (screen) round `c` from screen angle a0 to a1 (degrees, y down, so +angle = clockwise). */
export const ArcAt: React.FC<{ c: V; r: number; a0: number; a1: number; color: string; w?: number; op?: number }> = ({ c, r, a0, a1, color, w = 8, op = 1 }) => {
  if (op <= 0) return null;
  const p = (a: number) => `${c[0] + r * Math.cos((a * Math.PI) / 180)} ${c[1] + r * Math.sin((a * Math.PI) / 180)}`;
  return <path d={`M ${p(a0)} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${p(a1)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} />;
};

export type LP = { line?: number; circ?: number; tri?: number; triP?: number; dots?: number; abGlow?: number; circFade?: number };

/** The figure's base layers for any pair of circles (the tangent line, both circles, triangle AKB, A B K dots); `svg` adds shapes, `html` adds labels. */
export const Fig: React.FC<{ s?: Spec; v: View; id: string; clip?: Rect; L?: LP; svg?: (g: G) => React.ReactNode; html?: (g: G) => React.ReactNode }> = ({ s = MAIN, v, id, clip = CLIP_L, L = {}, svg, html }) => {
  const g = geom(s, v);
  const { A, B, K, P, Q } = g.pt;
  const cid = `figclip-${id}`;
  const lineOp = L.line ?? 1, circOp = L.circ ?? 1;
  return (
    <>
      <Stage>
        <defs><clipPath id={cid}><rect x={clip.x} y={clip.y} width={clip.w} height={clip.h} /></clipPath></defs>
        <g clipPath={`url(#${cid})`}>
          {pos(L.tri) && <Poly pts={[A, K, B]} fill={`rgba(12,194,129,${0.28 * (L.tri ?? 0)})`} />}
          {pos(L.circ ?? 1) && (
            <>
              <circle cx={P[0]} cy={P[1]} r={g.rr} fill="rgba(51,51,51,0.035)" stroke="#4b5563" strokeWidth={6} opacity={circOp} />
              <circle cx={Q[0]} cy={Q[1]} r={g.ss} fill="rgba(51,51,51,0.035)" stroke="#4b5563" strokeWidth={6} opacity={circOp} />
            </>
          )}
          <Seg a={g.px(-30, 0)} b={g.px(60, 0)} p={1} color={C.ink} w={6} op={lineOp} />
          {pos(L.triP) && <Poly pts={[A, K, B]} stroke={GREEN} w={9} p={L.triP} />}
          <Seg a={A} b={B} p={pos(L.abGlow) ? 1 : 0} color={GREEN} w={8 + 10 * (L.abGlow ?? 0)} />
          {svg?.(g)}
          <Dot p={A} color={GREEN} op={L.dots ?? 1} />
          <Dot p={B} color={GREEN} op={L.dots ?? 1} />
          <Dot p={K} color={ORANGE} op={L.dots ?? 1} />
        </g>
      </Stage>
      {html?.(g)}
    </>
  );
};

// ---------- small building blocks ----------

export const Lbl: React.FC<{ x: number; y: number; tex: string; op?: number; size?: number; color?: string; halo?: boolean }> = ({ x, y, tex, op = 1, size = 52, color = C.ink, halo = true }) => {
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap', ...(halo && { background: 'rgba(255,255,255,0.88)', borderRadius: 14, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const OFF: Record<string, V> = { A: [-36, 40], B: [36, 40], K: [-40, -34], P: [-46, 0], Q: [38, -36], R: [44, 8], M: [0, 44], H: [0, 44], S: [-44, 0], N: [26, 30] };
/** A point's letter, placed by its fixed offset. */
export const PL: React.FC<{ g: G; p: keyof G['pt']; op?: number; color?: string; size?: number; off?: V }> = ({ g, p, op = 1, color = C.ink, size = 54, off = OFF[p] }) => (
  <Lbl x={g.pt[p][0] + off[0]} y={g.pt[p][1] + off[1]} tex={String(p)} op={op} color={color} size={size} />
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

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color = C.ink, size = 46, w, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, lineHeight: 1.25, ...s, opacity: o }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; w?: number; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color, w, bg = C.card, size = 52, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: bg, border: `6px solid ${color}`, borderRadius: 30, padding: '12px 30px', fontSize: size, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...s, opacity: o }}>{children}</div>
  );
};

export const AnsChip: React.FC<{ x: number; y: number; start: number; chime: number; tex: string; letter?: string }> = ({ x, y, start, chime, tex, letter = 'C' }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 36, padding: '8px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: s, transform: `scale(${0.85 + 0.15 * s})`, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          {letter && <span style={{ fontSize: 84, fontWeight: 900 }}>{letter}</span>}
          <Tex tex={tex} size={80} color="#fff" />
        </div>
      )}
    </>
  );
};
