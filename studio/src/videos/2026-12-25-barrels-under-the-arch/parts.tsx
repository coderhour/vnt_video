import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-barrels-under-the-arch';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export type Pt = [number, number];

/** Fade in at `a`, out at `b` (optional). */
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---- three views (units, y up -> px). View 1 = whole disk, View 2 = arch zoom, View 3 = variant
export const U = (x: number, y: number): Pt => [440 + 14 * x, 480 - 14 * y];
export const V = (x: number, y: number): Pt => [480 + 18 * x, 720 - 18 * y];
export const W = (x: number, y: number): Pt => [440 + 44 * x, 480 - 44 * y];
export const PLUM = '#7b61ff';
export const STONE = '#b8b0a2';

const halo = `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 10px ${C.bg}, 0 0 10px ${C.bg}`;

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, textShadow: halo }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' | 'right' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w = 900, align = 'left' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return (
    <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', textShadow: halo }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- SVG primitives (pixel coordinates)
export const Sg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: boolean; o?: number; prog?: number }> = ({ a, b, color = C.ink, w = 6, dash, o = 1, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * prog} y2={a[1] + (b[1] - a[1]) * prog} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 16' : undefined} opacity={o} />;
};
export const Dt: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 11, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r * (0.5 + 0.5 * Math.min(1, o))} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
export const Cr: React.FC<{ c: Pt; r: number; color?: string; w?: number; fill?: string; o?: number; dash?: boolean }> = ({ c, r, color = C.primary, w = 7, fill = C.primarySoft, o = 1, dash }) =>
  o <= 0 ? null : <circle cx={c[0]} cy={c[1]} r={r} fill={fill} stroke={color} strokeWidth={w} opacity={o} strokeDasharray={dash ? '14 12' : undefined} />;
/** Right-angle mark at corner `v`, along unit directions d1, d2 (screen px). */
export const RA: React.FC<{ v: Pt; d1: Pt; d2: Pt; s?: number; o?: number; color?: string }> = ({ v, d1, d2, s = 26, o = 1, color = C.ink }) =>
  o <= 0 ? null : <polyline points={`${v[0] + d1[0] * s},${v[1] + d1[1] * s} ${v[0] + (d1[0] + d2[0]) * s},${v[1] + (d1[1] + d2[1]) * s} ${v[0] + d2[0] * s},${v[1] + d2[1] * s}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
/** Expanding ring: a pulse on a point. */
export const Pulse: React.FC<{ p: Pt; start: number; color?: string; r?: number }> = ({ p, start, color = C.amber, r = 30 }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 30;
  if (t < 0 || t > 1.2) return null;
  const k = Math.min(1, t);
  return <circle cx={p[0]} cy={p[1]} r={r * (0.4 + 1.1 * k)} fill="none" stroke={color} strokeWidth={8} opacity={1 - k * 0.85} />;
};
export const Tk: React.FC<{ a: Pt; b: Pt; o?: number; n?: number }> = ({ a, b, o = 1, n = 1 }) => {
  // equal-length tick(s) across the middle of segment a-b
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Pt = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const nrm: Pt = [-u[1], u[0]];
  return (
    <g opacity={o} stroke={C.ink} strokeWidth={5} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c: Pt = [m[0] + u[0] * (i - (n - 1) / 2) * 14, m[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nrm[0] * 14} y1={c[1] - nrm[1] * 14} x2={c[0] + nrm[0] * 14} y2={c[1] + nrm[1] * 14} />;
      })}
    </g>
  );
};

/** The big circle in View 2, clipped (faded) below y = 800 px so nothing is drawn under the captions. */
export const BigV: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    <defs>
      <linearGradient id="fadeV" gradientUnits="userSpaceOnUse" x1={0} y1={730} x2={0} y2={810}>
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#000" />
      </linearGradient>
      <mask id="maskV" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
        <rect x={0} y={0} width={1920} height={1080} fill="url(#fadeV)" />
      </mask>
    </defs>
    <circle cx={480} cy={720} r={450} fill="none" stroke={C.ink} strokeWidth={6} mask="url(#maskV)" />
  </g>
);
/** Chord A-B in View 2. */
export const ChordV: React.FC<{ o?: number }> = ({ o = 1 }) => <Sg a={V(-24, 7)} b={V(24, 7)} w={11} o={o} />;
/** Small circles (View 2), radius r units, centres (±8, 15) when r = 8. */
export const PairV: React.FC<{ o?: number; fill?: boolean; w?: number }> = ({ o = 1, fill = true, w = 7 }) => (
  <>
    <Cr c={V(8, 15)} r={144} o={o} fill={fill ? C.primarySoft : 'none'} w={w} />
    <Cr c={V(-8, 15)} r={144} o={o} fill={fill ? C.primarySoft : 'none'} w={w} />
  </>
);

// ---------------------------------------------------------------- choices row (plain numbers)
export const CH = ['8', '9', '12', '14', '16'];
export const ChoiceRow: React.FC<{ x: number; y: number; show?: number; light?: (i: number) => number; cross?: (i: number) => number; green?: number }> = ({ x, y, show = 0, light = () => NEVER, cross = () => NEVER, green = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: ease(f, show, 10) }}>
      {CH.map((c, i) => {
        const lit = ease(f, light(i), 8);
        const cr = ease(f, cross(i), 10);
        const g = i === 0 ? ease(f, green, 10) : 0;
        const col = g > 0 ? C.green : C.violet;
        return (
          <div key={i} style={{ position: 'relative', opacity: 1 - 0.55 * cr, transform: `scale(${1 + 0.06 * Math.max(lit, g)})`, background: g > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${lit > 0 || g > 0 ? col : C.line}`, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 52, fontWeight: 900, color: C.ink }}>
            <span style={{ color: lit > 0 || g > 0 ? col : C.muted, fontSize: 36 }}>{'ABCDE'[i]}</span>
            {c}
            {cr > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 7, borderRadius: 4, background: C.muted, transform: `scaleX(${cr}) rotate(-8deg)`, transformOrigin: 'left' }} />}
          </div>
        );
      })}
    </div>
  );
};

/** Marked text span: highlight sweeps in from `on`. */
export const interp = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), clamp);
