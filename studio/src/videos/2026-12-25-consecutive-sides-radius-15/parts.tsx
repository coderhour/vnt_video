import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-consecutive-sides-radius-15';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;

// fixed colours: circle/radii green, height purple, p orange, q blue; red only for traps
export const CIRC = C.primary, HT = C.violet, PP = C.amber, QQ = C.blue;

export type Pt = [number, number];
export type Shape = { A: Pt; B: Pt; C: Pt; I: Pt; r: number };
export const MAIN: Shape = { A: [0, 0], B: [14, 0], C: [5, 12], I: [6, 4], r: 4 };
export const REAL: Shape = { A: [0, 0], B: [52, 0], C: [24, 45], I: [25, 15], r: 15 };
export const VAR: Shape = { A: [0, 0], B: [28, 0], C: [10, 24], I: [12, 8], r: 8 };

const foot = (p: Pt, q: Pt, i: Pt): Pt => {
  const dx = q[0] - p[0], dy = q[1] - p[1];
  const t = ((i[0] - p[0]) * dx + (i[1] - p[1]) * dy) / (dx * dx + dy * dy);
  return [p[0] + t * dx, p[1] + t * dy];
};

/** Maths coordinates (y up) -> pixels. Sides are indexed [short AC, middle AB, long BC] everywhere. */
export const makeGeo = (sh: Shape, ox: number, oy: number, s: number) => {
  const P = (p: Pt): Pt => [ox + p[0] * s, oy - p[1] * s];
  const ends: [Pt, Pt][] = [[sh.A, sh.C], [sh.A, sh.B], [sh.B, sh.C]];
  const T = ends.map(([p, q]) => foot(p, q, sh.I));
  const H: Pt = [sh.C[0], 0];
  return { sh, s, P, ends, T, H, I: P(sh.I), r: sh.r * s, A: P(sh.A), B: P(sh.B), C: P(sh.C) };
};
export type Geo = ReturnType<typeof makeGeo>;

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w = 900, align = 'left' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 800, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; children: React.ReactNode; h?: number }> = ({ x, y, w, h, start, end, border, bg = '#fff', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const CHOICES = ['135', '147', '150', '153', '156'];
/** The five choices; each fades in at show(i). */
export const Choices5: React.FC<{ x: number; y: number; w?: number; size?: number; show: (i: number) => number; light?: (i: number) => number }> = ({ x, y, w = 900, size = 56, show, light = () => NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const lit = ease(f, light(i), 8);
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${1 + 0.06 * lit})`, background: '#fff', border: `5px solid ${lit > 0 ? C.violet : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', fontSize: size, fontWeight: 900 }}>
            <span style={{ color: lit > 0 ? C.violet : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; variant?: boolean }> = ({ x, y, w, size = 48, variant }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {variant ? (
      <>The side lengths of a triangle are three consecutive <b>even</b> integers, and its inscribed circle has radius <Tex tex="8" size={size + 4} />. What is its perimeter?</>
    ) : (
      <>The side lengths of a triangle are three consecutive integers, and its inscribed circle has radius <Tex tex="15" size={size + 4} />. What is its perimeter?</>
    )}
  </div>
);

export const NotToSize: React.FC<{ start?: number; left?: boolean; end?: number }> = ({ start = 0, left, end }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: left ? 66 : 660, top: left ? 108 : 52, width: left ? 420 : 600, textAlign: left ? 'left' : 'center', fontSize: 34, fontWeight: 700, color: C.muted, opacity: ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10)) }}>figure not to size</div>;
};

/** Right-angle mark at point t (pixels): side direction toward `a`, radius/height direction toward `b`. */
export const RightMark: React.FC<{ t: Pt; a: Pt; b: Pt; k?: number; o?: number }> = ({ t, a, b, k = 24, o = 1 }) => {
  if (o <= 0) return null;
  const u = (p: Pt): Pt => { const d = Math.hypot(p[0] - t[0], p[1] - t[1]) || 1; return [(p[0] - t[0]) / d, (p[1] - t[1]) / d]; };
  const ua = u(a), ub = u(b);
  const p1: Pt = [t[0] + ua[0] * k, t[1] + ua[1] * k], p3: Pt = [t[0] + ub[0] * k, t[1] + ub[1] * k];
  const p2: Pt = [p1[0] + ub[0] * k, p1[1] + ub[1] * k];
  return <path d={`M ${p1.join(' ')} L ${p2.join(' ')} L ${p3.join(' ')}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

export const Seg: React.FC<{ p: Pt; q: Pt; prog?: number; color: string; w?: number; dash?: string; o?: number }> = ({ p, q, prog = 1, color, w = 6, dash, o = 1 }) =>
  prog <= 0 || o <= 0 ? null : <line x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * prog} y2={p[1] + (q[1] - p[1]) * prog} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;

/** Side label outside the triangle (away from the incentre). side: 0 short AC, 1 middle AB, 2 long BC. */
export const SideLab: React.FC<{ g: Geo; side: number; text: string; o?: number; color?: string; fs?: number }> = ({ g, side, text, o = 1, color = C.ink, fs = 52 }) => {
  if (o <= 0) return null;
  const [p, q] = g.ends[side];
  const a = g.P(p), b = g.P(q);
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  let nx = -(b[1] - a[1]), ny = b[0] - a[0];
  const n = Math.hypot(nx, ny); nx /= n; ny /= n;
  if ((mx - g.I[0]) * nx + (my - g.I[1]) * ny < 0) { nx = -nx; ny = -ny; }
  const hw = text.length * fs * 0.3 + 14;
  const x = mx + nx * (22 + hw * Math.abs(nx)), y = my + ny * (22 + fs * 0.55 * Math.abs(ny)) + fs * 0.35;
  return <text x={x} y={y} textAnchor="middle" fontSize={fs} fontWeight={900} fill={color} opacity={o}>{text}</text>;
};

export const TINTS = [C.amber, C.blue, '#e879b9'];

export type FigProps = {
  sh: Shape; ox: number; oy: number; s: number; lw?: number; o?: number;
  circ?: number; fill?: number; tint?: [number, number, number]; glow?: [number, number, number];
  rad?: [number, number, number]; vtx?: number; hgt?: number; hdash?: boolean; rt?: number; rtH?: number; base?: number;
  children?: (g: Geo) => React.ReactNode;
};
export const Fig: React.FC<FigProps> = ({ sh, ox, oy, s, lw = 8, o = 1, circ = 0, fill = 0, tint, glow, rad, vtx = 0, hgt = 0, hdash, rt = 0, rtH = 0, base = 0, children }) => {
  const g = makeGeo(sh, ox, oy, s);
  const tri = `M ${g.A.join(' ')} L ${g.B.join(' ')} L ${g.C.join(' ')} Z`;
  const verts = [g.A, g.B, g.C];
  const sideOf: [Pt, Pt][] = [[g.A, g.C], [g.A, g.B], [g.B, g.C]];
  const Hp = g.P(g.H);
  return (
    <g opacity={o}>
      {tint && sideOf.map(([p, q], k) => (tint[k] > 0 ? <polygon key={k} points={`${g.I.join(',')} ${p.join(',')} ${q.join(',')}`} fill={TINTS[k]} opacity={tint[k]} /> : null))}
      <path d={tri} fill="none" stroke={C.ink} strokeWidth={lw} strokeLinejoin="round" />
      {glow && sideOf.map(([p, q], k) => (glow[k] > 0 ? <Seg key={k} p={p} q={q} color={C.violet} w={lw + 10} o={glow[k]} /> : null))}
      {base > 0 && <Seg p={g.A} q={g.B} prog={base} color={C.ink} w={lw + 8} />}
      {circ > 0 && <circle cx={g.I[0]} cy={g.I[1]} r={g.r} fill={fill > 0 ? CIRC : 'none'} fillOpacity={fill} stroke={CIRC} strokeWidth={lw - 1} opacity={circ} />}
      {vtx > 0 && verts.map((v, k) => <Seg key={k} p={g.I} q={v} prog={vtx} color={C.ink} w={4} dash="10 8" />)}
      {rad && g.T.map((t, k) => <Seg key={k} p={g.I} q={g.P(t)} prog={rad[k]} color={CIRC} w={7} />)}
      {rt > 0 && g.T.map((t, k) => <RightMark key={k} t={g.P(t)} a={sideOf[k][0]} b={g.I} o={rt} />)}
      {hgt > 0 && <Seg p={g.C} q={Hp} prog={hgt} color={HT} w={8} dash={hdash ? '16 12' : undefined} />}
      {rtH > 0 && <RightMark t={Hp} a={g.B} b={g.C} k={26} o={rtH} />}
      {children?.(g)}
    </g>
  );
};
