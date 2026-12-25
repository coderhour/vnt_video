import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-pulley-belt-3-and-9';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (s: Scene, i: number, t = 0) => at(s, i, t);

export const PUR = C.violet, GRN = C.primary, ORG = '#f08a1c', RED = C.red, YEL = 'rgba(250,204,21,0.42)', GREY = '#9aa1b2', BLUE = C.blue;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pulse = (f: number, a: number, d = 22) => ease(f, a, d / 2) * (1 - ease(f, a + d / 2, d / 2));
export const tc = (c: string, s: string) => `{\\color{${c}}${s}}`;

// ------------------------------------------------------------------ geometry (maths units, y up)
export type V = { s: number; ox: number; oy: number };
export type Pt = [number, number];
export const BASE: V = { s: 36, ox: 166, oy: 450 };
export const FLIP: V = { s: 33, ox: 155, oy: 480 };
export const PTP: V = { s: 32, ox: 264, oy: 450 };
export const VAR: V = { s: 21, ox: 124, oy: 450 };
export const pt = (v: V, x: number, y: number): Pt => [v.ox + x * v.s, v.oy - y * v.s];
const R = (d: number) => (d * Math.PI) / 180;
const SQ3 = Math.sqrt(3);

/** Belt geometry for radii 3 and r2, centres d apart (angle of the tangent radius from +x is th). */
export const geo = (r2: number, d: number) => {
  const th = 180 - (Math.acos((r2 - 3) / d) * 180) / Math.PI;
  const c = Math.cos(R(th)), s = Math.sin(R(th));
  const O1: Pt = [0, 0], O2: Pt = [d, 0];
  return { th, O1, O2, r1: 3, r2, d, T1: [3 * c, 3 * s] as Pt, T1b: [3 * c, -3 * s] as Pt, T2: [d + r2 * c, r2 * s] as Pt, T2b: [d + r2 * c, -r2 * s] as Pt };
};
export const G0 = geo(9, 12);
export const GV = geo(15, 24);
export const S0: Pt = [9, 3 * SQ3]; // O2 - S = 6, S - T2 = 3
export const F0: Pt = [6, 6 * SQ3];
export const SV: Pt = [18, 6 * SQ3];

// ------------------------------------------------------------------ SVG primitives (no hooks: the Thumb uses them too)
export const Disc: React.FC<{ v: V; c: Pt; r: number; op?: number }> = ({ v, c, r, op = 1 }) => {
  const [x, y] = pt(v, c[0], c[1]);
  return <circle cx={x} cy={y} r={r * v.s} fill="rgba(110,125,175,0.10)" stroke="#b9bfce" strokeWidth={3} opacity={op} />;
};

export const Seg: React.FC<{ v: V; a: Pt; b: Pt; color: string; w?: number; p?: number; op?: number; dash?: string; cap?: 'butt' | 'round' }> = ({ v, a, b, color, w = 14, p = 1, op = 1, dash, cap = 'butt' }) => {
  if (p <= 0 || op <= 0) return null;
  const [x0, y0] = pt(v, a[0], a[1]);
  const [x1, y1] = pt(v, b[0], b[1]);
  if (dash) return <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} opacity={op} strokeLinecap={cap} />;
  return <line x1={x0} y1={y0} x2={x1} y2={y1} pathLength={1} stroke={color} strokeWidth={w} strokeDasharray={`${p} 2`} opacity={op} strokeLinecap={cap} />;
};

const arcD = (v: V, c: Pt, r: number, a0: number, a1: number) => {
  const [x0, y0] = pt(v, c[0] + r * Math.cos(R(a0)), c[1] + r * Math.sin(R(a0)));
  const [x1, y1] = pt(v, c[0] + r * Math.cos(R(a1)), c[1] + r * Math.sin(R(a1)));
  const rr = r * v.s;
  return `M${x0} ${y0}A${rr} ${rr} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${x1} ${y1}`;
};
/** Arc of the circle (c, r) from angle a0 to a1 (degrees, maths direction); drawn start to end as p goes 0 -> 1. */
export const Arc: React.FC<{ v: V; c: Pt; r: number; a0: number; a1: number; color: string; w?: number; p?: number; op?: number; dash?: string }> = ({ v, c, r, a0, a1, color, w = 14, p = 1, op = 1, dash }) => {
  if (p <= 0 || op <= 0) return null;
  return <path d={arcD(v, c, r, a0, a1)} fill="none" stroke={color} strokeWidth={w} opacity={op} {...(dash ? { strokeDasharray: dash } : { pathLength: 1, strokeDasharray: `${p} 2` })} />;
};

export const Wedge: React.FC<{ v: V; c: Pt; r: number; a0: number; a1: number; fill: string; op?: number }> = ({ v, c, r, a0, a1, fill, op = 1 }) => {
  if (op <= 0) return null;
  const [cx, cy] = pt(v, c[0], c[1]);
  return <path d={`M${cx} ${cy}L${arcD(v, c, r, a0, a1).slice(1).replace('A', 'A')}Z`} fill={fill} opacity={op} />;
};

export const Poly: React.FC<{ v: V; pts: Pt[]; fill: string; op?: number; stroke?: string; w?: number }> = ({ v, pts, fill, op = 1, stroke, w = 4 }) =>
  op <= 0 ? null : <polygon points={pts.map((p) => pt(v, p[0], p[1]).join(',')).join(' ')} fill={fill} opacity={op} stroke={stroke} strokeWidth={stroke ? w : 0} strokeLinejoin="round" />;

export const Dot: React.FC<{ v: V; at: Pt; r?: number; color?: string; op?: number; scale?: number }> = ({ v, at: a, r = 8, color = C.ink, op = 1, scale = 1 }) => {
  const [x, y] = pt(v, a[0], a[1]);
  return op <= 0 ? null : <circle cx={x} cy={y} r={r * scale} fill={color} opacity={op} />;
};

/** Right-angle square at `a`, between unit directions u and w (maths coords). */
export const Square: React.FC<{ v: V; at: Pt; u: Pt; w: Pt; size?: number; op?: number; color?: string }> = ({ v, at: a, u, w, size = 18, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const [x, y] = pt(v, a[0], a[1]);
  const q = (k: number, m: number): string => `${x + (u[0] * k + w[0] * m) * size},${y - (u[1] * k + w[1] * m) * size}`;
  return <polyline points={`${q(1, 0)} ${q(1, 1)} ${q(0, 1)}`} fill="none" stroke={color} strokeWidth={4} opacity={op} />;
};

/** Double chevron ">>" at a point, pointing along `ang` degrees: the "parallel" mark. */
export const Chev: React.FC<{ v: V; at: Pt; ang: number; color?: string; op?: number }> = ({ v, at: a, ang, color = C.ink, op = 1 }) => {
  if (op <= 0) return null;
  const [x, y] = pt(v, a[0], a[1]);
  return (
    <g transform={`translate(${x} ${y}) rotate(${-ang})`} opacity={op} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M-14 -11 L-2 0 L-14 11" />
      <path d="M2 -11 L14 0 L2 11" />
    </g>
  );
};

/** Text or maths label centred on a maths point (+ px offset), with a white halo; any size. */
export const ML: React.FC<{ v: V; x: number; y: number; tex?: string; children?: React.ReactNode; color?: string; size?: number; op?: number; scale?: number; dx?: number; dy?: number; bg?: boolean }> = ({ v, x, y, tex, children, color = C.ink, size = 52, op = 1, scale = 1, dx = 0, dy = 0, bg }) => {
  if (op <= 0) return null;
  const [px, py] = pt(v, x, y);
  return (
    <foreignObject x={px + dx - 300} y={py + dy - 60} width={600} height={120} style={{ overflow: 'visible' }}>
      <div style={{ width: 600, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800, color, opacity: op, transform: `scale(${scale})`, whiteSpace: 'nowrap', textShadow: '0 0 5px #fff, 0 0 5px #fff, 0 0 9px #fff, 0 0 9px #fff' }}>
        <span style={bg ? { background: '#fff', borderRadius: 14, padding: '0 12px', boxShadow: '0 3px 12px rgba(30,40,80,0.12)' } : undefined}>{tex ? <Tex tex={tex} size={size} color={color} /> : children}</span>
      </div>
    </foreignObject>
  );
};

// ------------------------------------------------------------------ belt and pulleys
export type Part = { p?: number; op?: number; color?: string; w?: number; dash?: string };
export const Belt: React.FC<{ v: V; g?: ReturnType<typeof geo>; w?: number; top?: Part; bot?: Part; big?: Part; small?: Part }> = ({ v, g = G0, w = 14, top = {}, bot = {}, big = {}, small = {} }) => {
  const k = (x: Part, c: string) => ({ color: x.color ?? c, w: x.w ?? w, p: x.p ?? 1, op: x.op ?? 1, dash: x.dash });
  return (
    <g strokeLinecap="butt">
      <Seg v={v} a={g.T1} b={g.T2} {...k(top, PUR)} />
      <Arc v={v} c={g.O2} r={g.r2} a0={g.th} a1={-g.th} {...k(big, GRN)} />
      <Seg v={v} a={g.T2b} b={g.T1b} {...k(bot, PUR)} />
      <Arc v={v} c={g.O1} r={3} a0={360 - g.th} a1={g.th} {...k(small, ORG)} />
    </g>
  );
};
export const Pulleys: React.FC<{ v: V; g?: ReturnType<typeof geo>; line?: number; touch?: boolean }> = ({ v, g = G0, line = 1 }) => (
  <g>
    <Disc v={v} c={g.O1} r={3} />
    <Disc v={v} c={g.O2} r={g.r2} />
    <Seg v={v} a={g.O1} b={g.O2} color={C.ink} w={4} dash="14 10" op={0.55 * line} />
    <Dot v={v} at={g.O1} r={7} />
    <Dot v={v} at={g.O2} r={7} />
  </g>
);

// ------------------------------------------------------------------ HTML helpers for the right panel
export const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode; scale?: number }> = ({ x, y, start, end, color = C.ink, size = 48, w = 880, align = 'left', weight = 800, children, scale = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px) scale(${scale})`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end, border, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '20px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: border ? `6px solid ${border}` : undefined, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>{children}</div>;
};

/** Pinned result row (bottom of the right panel). `i` = 0, 1, 2. */
export const PIN_Y = [590, 670, 750];
export const Pin: React.FC<{ i: number; label: string; tex: string; color: string; start: number; hot?: number }> = ({ i, label, tex, color, start, hot = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1000, top: PIN_Y[i], opacity: o, transform: `scale(${1 + 0.06 * hot})`, transformOrigin: 'left center', background: '#fff', borderLeft: `12px solid ${color}`, borderRadius: 18, padding: '0 24px', lineHeight: 1.1, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 44, fontWeight: 800, color }}>{label}</span>
      <Tex tex={tex} size={48} />
    </div>
  );
};

export const Badge: React.FC<{ v: V; x: number; y: number; n: number; color: string; op: number }> = ({ v, x, y, n, color, op }) => {
  if (op <= 0) return null;
  const [px, py] = pt(v, x, y);
  return (
    <g opacity={op}>
      <circle cx={px} cy={py} r={34} fill={color} />
      <text x={px} y={py + 2} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">{n}</text>
    </g>
  );
};

export const CHOICES = ['12\\sqrt3+10\\pi', '6\\sqrt3+14\\pi', '12\\sqrt3+12\\pi', '24+12\\pi', '12\\sqrt3+14\\pi'];
/** Answer choices as a 2-column grid: A B / C D / E. */
export const ChoiceGrid: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; row?: number; hl?: number; cols?: number }> = ({ x, y, start, size = 44, row = 92, hl = -1, cols = 2 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const o = ease(f, start(i), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * 450, top: y + Math.floor(i / cols) * row, width: 420, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: i === hl ? 'rgba(33,196,93,0.2)' : '#fff', borderRadius: 18, padding: '8px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size - 10, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </>
  );
};
