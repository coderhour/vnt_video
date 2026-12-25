import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-circle-bite-kite';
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
export type Spec = { R: number; r: number; d: number };
export const MAIN: Spec = { R: Math.sqrt(3), r: 1, d: 2 };
export const VAR: Spec = { R: 2, r: 2, d: 2 * Math.SQRT2 };
export type View = { ox: number; oy: number; U: number };
export const FULL: View = { ox: 380, oy: 510, U: 160 };
export const ZOOM: View = { ox: 130, oy: 510, U: 260 };
export const VVIEW: View = { ox: 320, oy: 510, U: 110 };
export const mixView = (a: View, b: View, t: number): View => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, U: a.U + (b.U - a.U) * t });
export const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));

/** All the figure's points and arc paths for one pair of circles, from the same formulas as verify.py. */
export const geo = (s: Spec, v: View) => {
  const px = (x: number, y: number): V => [v.ox + x * v.U, v.oy - y * v.U];
  const X = (s.d * s.d + s.R * s.R - s.r * s.r) / (2 * s.d);
  const Y = Math.sqrt(s.R * s.R - X * X);
  const A = px(0, 0), B = px(s.d, 0), P = px(X, Y), Q = px(X, -Y);
  const R = s.R * v.U, r = s.r * v.U;
  const m = (p: V) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  const arc = (rad: number, large: number, sweep: number, to: V) => `A ${rad.toFixed(2)} ${rad.toFixed(2)} 0 ${large} ${sweep} ${m(to)}`;
  return {
    px, A, B, P, Q, R, r, U: v.U, X, Y,
    region: `M ${m(P)} ${arc(R, 1, 0, Q)} ${arc(r, 0, 1, P)} Z`,
    lens: `M ${m(P)} ${arc(R, 0, 1, Q)} ${arc(r, 0, 1, P)} Z`,
    bigSl: `M ${m(A)} L ${m(P)} ${arc(R, 0, 1, Q)} Z`,
    smSl: `M ${m(B)} L ${m(P)} ${arc(r, 0, 0, Q)} Z`,
    kite: `M ${m(A)} L ${m(P)} L ${m(B)} L ${m(Q)} Z`,
    pointy: `M ${m(A)} L ${m(P)} ${arc(r, 0, 0, Q)} Z`,
    big300: `M ${m(A)} L ${m(P)} ${arc(R, 1, 0, Q)} Z`,
    outside: `M ${m(P)} ${arc(r, 1, 1, Q)} ${arc(R, 0, 0, P)} Z`,
  };
};
export type G = ReturnType<typeof geo>;

// screen-space unit vectors for the bank-style radii drawn AWAY from the crossing points
export const AWAY_A: V = [-0.5, -0.866025];
export const AWAY_B: V = [0.6, -0.8];

export type LP = {
  regionOp?: number; trace?: number; lensOp?: number; lensColor?: string; lensDy?: number; outOp?: number;
  bigSlOp?: number; smSlOp?: number; bigDx?: number; smDx?: number; big300Op?: number; pointyOp?: number; pointyColor?: string;
  kiteP?: number; kiteFill?: number; kiteGap?: number; circOp?: number; bigGlow?: number; smGlow?: number;
  awayA?: number; awayB?: number; dashAB?: number; ab?: number; toP?: number; toQ?: number; triOp?: number; dots?: number;
};
const pos = (n?: number) => (n ?? 0) > 0;
const dashProps = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });

export const Seg: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = GRAY, w = 6, dash, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

export const RightMark: React.FC<{ at: V; to1: V; to2: V; size?: number; op?: number; color?: string }> = ({ at: p, to1, to2, size = 30, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const u = (t: V): V => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [(t[0] - p[0]) / d, (t[1] - p[1]) / d]; };
  const a = u(to1), b = u(to2);
  return <path d={`M ${p[0] + a[0] * size} ${p[1] + a[1] * size} L ${p[0] + (a[0] + b[0]) * size} ${p[1] + (a[1] + b[1]) * size} L ${p[0] + b[0] * size} ${p[1] + b[1] * size}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};

export const Ticks: React.FC<{ a: V; b: V; n?: number; color?: string; op: number }> = ({ a, b, n = 1, color = C.ink, op }) => {
  if (op <= 0) return null;
  const m = lerp(a, b, 0.5);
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

const Layers: React.FC<{ g: G; L: LP }> = ({ g, L }) => {
  const { A, B, P, Q } = g;
  const tri = (a: V, b: V, c: V) => `M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')} Z`;
  const gap = L.kiteGap ?? 0;
  return (
    <>
      {pos(L.regionOp) && <path d={g.region} fill="rgba(245,158,11,0.30)" opacity={L.regionOp} />}
      {pos(L.outOp) && <path d={g.outside} fill="rgba(239,67,67,0.40)" opacity={L.outOp} />}
      {pos(L.big300Op) && <path d={g.big300} fill="rgba(12,194,129,0.40)" opacity={L.big300Op} />}
      {pos(L.pointyOp) && <path d={g.pointy} fill={L.pointyColor ?? 'rgba(249,115,22,0.62)'} opacity={L.pointyOp} />}
      {pos(L.lensOp) && <path d={g.lens} fill={L.lensColor ?? 'rgba(249,115,22,0.62)'} opacity={L.lensOp} transform={`translate(0 ${L.lensDy ?? 0})`} />}
      {pos(L.bigSlOp) && <path d={g.bigSl} fill="rgba(12,194,129,0.62)" opacity={L.bigSlOp} transform={`translate(${L.bigDx ?? 0} 0)`} />}
      {pos(L.smSlOp) && <path d={g.smSl} fill="rgba(123,97,255,0.62)" opacity={L.smSlOp} transform={`translate(${L.smDx ?? 0} 0)`} />}
      {pos(L.triOp) && gap === 0 && <path d={tri(A, P, B)} fill="rgba(51,51,51,0.09)" opacity={L.triOp} />}
      {pos(L.kiteFill) && gap === 0 && <path d={g.kite} fill="rgba(51,51,51,0.10)" opacity={L.kiteFill} />}
      {pos(L.kiteFill) && gap > 0 && (
        <>
          <path d={tri(A, P, B)} fill="rgba(51,51,51,0.10)" opacity={L.kiteFill} transform={`translate(0 ${-gap})`} />
          <path d={tri(A, Q, B)} fill="rgba(51,51,51,0.10)" opacity={L.kiteFill} transform={`translate(0 ${gap})`} />
        </>
      )}
      {(L.circOp ?? 1) > 0 && (
        <>
          <circle cx={A[0]} cy={A[1]} r={g.R} fill="none" stroke={GREEN} strokeWidth={7 + 5 * (L.bigGlow ?? 0)} opacity={L.circOp ?? 1} />
          <circle cx={B[0]} cy={B[1]} r={g.r} fill="none" stroke={PURP} strokeWidth={7 + 5 * (L.smGlow ?? 0)} opacity={L.circOp ?? 1} />
        </>
      )}
      {pos(L.kiteP) && gap === 0 && <path d={g.kite} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" {...dashProps(L.kiteP!)} />}
      {pos(L.kiteP) && gap > 0 && (
        <>
          <path d={tri(A, P, B)} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" transform={`translate(0 ${-gap})`} />
          <path d={tri(A, Q, B)} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" transform={`translate(0 ${gap})`} />
        </>
      )}
      {pos(L.trace) && <path d={g.region} fill="none" stroke="#d97706" strokeWidth={9} strokeLinejoin="round" {...dashProps(L.trace!)} />}
      <Seg a={A} b={[A[0] + AWAY_A[0] * g.R, A[1] + AWAY_A[1] * g.R]} p={L.awayA ?? 0} color={GREEN} w={9} />
      <Seg a={B} b={[B[0] + AWAY_B[0] * g.r, B[1] + AWAY_B[1] * g.r]} p={L.awayB ?? 0} color={PURP} w={9} />
      <Seg a={A} b={B} p={L.dashAB ?? 0} color={GRAY} w={6} dash="14 12" />
      <Seg a={A} b={B} p={L.ab ?? 0} color={C.ink} w={7} />
      <Seg a={A} b={P} p={L.toP ?? 0} color={GREEN} w={9} />
      <Seg a={B} b={P} p={L.toP ?? 0} color={PURP} w={9} />
      <Seg a={A} b={Q} p={L.toQ ?? 0} color={GREEN} w={9} />
      <Seg a={B} b={Q} p={L.toQ ?? 0} color={PURP} w={9} />
      {pos(L.dots) && (
        <g opacity={L.dots}>
          <circle cx={A[0]} cy={A[1]} r={11} fill={GREEN} stroke="#fff" strokeWidth={3} />
          <circle cx={B[0]} cy={B[1]} r={11} fill={PURP} stroke="#fff" strokeWidth={3} />
        </g>
      )}
    </>
  );
};

/** The figure for any pair of circles: `L` picks the layers, `svg` adds shapes, `html` adds labels (both get the geometry). */
export const Fig: React.FC<{ s?: Spec; v: View; L?: LP; svg?: (g: G) => React.ReactNode; html?: (g: G) => React.ReactNode }> = ({ s = MAIN, v, L = {}, svg, html }) => {
  const g = geo(s, v);
  return (
    <>
      <Stage>
        <defs>
          <clipPath id="figclip"><rect x={40} y={225} width={880} height={570} /></clipPath>
        </defs>
        <g clipPath="url(#figclip)">
          <Layers g={g} L={L} />
          {svg?.(g)}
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

export const AnsChip: React.FC<{ x: number; y: number; start: number; chime: number; tex: string; letter?: string }> = ({ x, y, start, chime, tex, letter = 'E' }) => {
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

/** Pinned "area = 3π − lens" row at the top of the panel, with a small picture: big disk minus lens. */
export const Pinned: React.FC<{ start: number; end?: number }> = ({ start, end = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  const g = geo(MAIN, { ox: 1600, oy: 178, U: 38 });
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: PX - 20, top: 100, width: 810, height: 150, borderRadius: 26, background: C.card, border: `5px solid ${AMBER}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: PX + 10, top: 128, whiteSpace: 'nowrap' }}><Tex tex={'\\text{area}=3\\pi-\\text{lens}'} size={58} /></div>
      <Stage>
        <path d={g.region} fill="rgba(245,158,11,0.40)" />
        <path d={g.lens} fill="rgba(249,115,22,0.75)" />
        <circle cx={g.A[0]} cy={g.A[1]} r={g.R} fill="none" stroke={GREEN} strokeWidth={4} />
        <circle cx={g.B[0]} cy={g.B[1]} r={g.r} fill="none" stroke={PURP} strokeWidth={4} />
      </Stage>
    </div>
  );
};

/** A circle cut into n equal slices with the first one lit. */
export const MiniCut: React.FC<{ cx: number; cy: number; r: number; n: number; color: string; start: number; end?: number }> = ({ cx, cy, r, n, color, start, end = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  const pt = (a: number) => `${cx + r * Math.sin(a)} ${cy - r * Math.cos(a)}`;
  const a1 = (2 * Math.PI) / n;
  return (
    <Stage>
      <g opacity={o}>
        <circle cx={cx} cy={cy} r={r} fill={C.card} stroke={C.ink} strokeWidth={5} />
        <path d={`M ${cx} ${cy} L ${pt(0)} A ${r} ${r} 0 0 1 ${pt(a1)} Z`} fill={color} opacity={0.75} />
        {Array.from({ length: n }, (_, i) => <line key={i} x1={cx} y1={cy} x2={cx + r * Math.sin(i * a1)} y2={cy - r * Math.cos(i * a1)} stroke={C.ink} strokeWidth={4} />)}
      </g>
    </Stage>
  );
};

export const GF = geo(MAIN, FULL);
export const GZ = geo(MAIN, ZOOM);
