import { interpolateColors } from 'remotion';
import { ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { line, type P, poly, range } from './graphs';
export { line, poly, range };

// Colours: x purple, y amber, main graph blue, second graph dark, what we read off green (accent), wrong red.
export const AMB = '#f59e0b';
export const AMB_T = '#fce1b5';
export const GRN = '#0cc281';
export const GRN_T = '#d0f2e5';
export const BLU = '#3b82f6';
export const BLU_T = '#dbe7fd';
export const PUR = '#7b61ff';
export type { P } from './graphs';
/** Maths coordinates (y up) to screen. */
export const map = (ox: number, oy: number, k: number) => (p: P): P => [ox + k * p[0], oy - k * p[1]];
export const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const mean = (pts: P[]): P => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
export const mix = (p: number, a: string, b: string) => interpolateColors(p, [0, 1], [a, b]);
/** 1 from frame a to frame b, with short fades. */
export const span = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
/** 0 → 1 → 0 bump of `d` frames from t (a pulse). */
export const pulse = (f: number, t: number, d = 24) => (f <= t || f >= t + d ? 0 : Math.sin((Math.PI * (f - t)) / d));

export const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Stage>
    <defs>
      {([['hatch', '#8a91a0'], ['hatchR', C.red]] as const).map(([id, c]) => (
        <pattern key={id} id={id} width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={6} height={18} fill={c} fillOpacity={0.6} />
        </pattern>
      ))}
    </defs>
    {children}
  </Stage>
);

export const T: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number; w?: number; halo?: string; up?: boolean; children: React.ReactNode }> = ({ x, y, s = 50, c = C.ink, o = 1, w = 900, halo = C.bg, up, children }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} opacity={o} textAnchor="middle" dominantBaseline="central" stroke={halo} strokeWidth={8} strokeLinejoin="round" transform={up ? `rotate(-90 ${x} ${y})` : undefined} style={{ paintOrder: 'stroke' }}>{children}</text>
  );

/** The first part p of a polyline (by length). */
export const upto = (pts: P[], p: number): P[] => {
  const len = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]));
  let left = len.reduce((a, b) => a + b, 0) * p;
  const out: P[] = [pts[0]];
  for (let i = 0; i < len.length && left > 0; i++) {
    out.push(lerp(pts[i], pts[i + 1], Math.min(1, left / len[i])));
    left -= len[i];
  }
  return out;
};
export const Draw: React.FC<{ pts: P[]; p: number; c?: string; w?: number; dash?: boolean; o?: number }> = ({ pts, p, c = C.ink, w = 6, dash, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <path d={line(upto(pts, p))} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? '16 13' : undefined} opacity={o} />;

/** Right-angle mark at v between the directions to a and b. */
export const Corner: React.FC<{ v: P; a: P; b: P; s?: number; c?: string; o?: number; w?: number }> = ({ v, a, b, s = 26, c = C.ink, o = 1, w = 5 }) => {
  const u = (q: P): P => { const l = Math.hypot(q[0] - v[0], q[1] - v[1]); return [((q[0] - v[0]) / l) * s, ((q[1] - v[1]) / l) * s]; };
  const [p, q] = [u(a), u(b)];
  return o <= 0 ? null : <path d={line([[v[0] + p[0], v[1] + p[1]], [v[0] + p[0] + q[0], v[1] + p[1] + q[1]], [v[0] + q[0], v[1] + q[1]]])} fill="none" stroke={c} strokeWidth={w} opacity={o} />;
};
/** Straight arrow a → b (`both` = double). */
export const Arrow: React.FC<{ a: P; b: P; c?: string; w?: number; o?: number; both?: boolean; h?: number }> = ({ a, b, c = C.ink, w = 6, o = 1, both, h = 18 }) => {
  if (o <= 0 || Math.hypot(b[0] - a[0], b[1] - a[1]) < 1) return null;
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = (q: P, dir: number): P[] => [[q[0] - h * Math.cos(dir + 0.6), q[1] - h * Math.sin(dir + 0.6)], q, [q[0] - h * Math.cos(dir - 0.6), q[1] - h * Math.sin(dir - 0.6)]];
  return (
    <g opacity={o} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <path d={line([a, b])} />
      <path d={line(head(b, an))} />
      {both && <path d={line(head(a, an + Math.PI))} />}
    </g>
  );
};

export const Pill: React.FC<{ x: number; y: number; w?: number; t: React.ReactNode; color: string; o?: number; size?: number; solid?: boolean }> = ({ x, y, w, t, color, o = 1, size = 50, solid = true }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', opacity: o, background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '0 28px', fontSize: size, fontWeight: 900, lineHeight: 1.3 }}>{t}</div>
  );

/** Grid, axes (x purple, y amber) and tick numbers on the map (ox, oy, u). `lab` = the numbers' step, 0 for none. */
export const Axes: React.FC<{ ox: number; oy: number; u: number; x: P; y: P; lab?: number; o?: number; size?: number; skip?: number[]; skipY?: number[]; names?: boolean; grid?: boolean }> = ({ ox, oy, u, x, y, lab = 1, o = 1, size = 34, skip = [], skipY = skip, names = true, grid = true }) => {
  const m = map(ox, oy, u);
  const ints = ([a, b]: P) => range(Math.floor(b) - Math.ceil(a) + 1).map((i) => Math.ceil(a) + i);
  const nums = (r: P) => (lab ? ints(r).filter((v) => v !== 0 && v % lab === 0 && v < r[1] - 0.2) : []);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {grid && ints(x).map((v) => <path key={`x${v}`} d={line([m([v, y[0]]), m([v, y[1]])])} stroke="#d9dde7" strokeWidth={1.5} />)}
      {grid && ints(y).map((v) => <path key={`y${v}`} d={line([m([x[0], v]), m([x[1], v])])} stroke="#d9dde7" strokeWidth={1.5} />)}
      <Arrow a={m([x[0], 0])} b={m([x[1], 0])} c={PUR} w={4} h={14} />
      <Arrow a={m([0, y[0]])} b={m([0, y[1]])} c={AMB} w={4} h={14} />
      {nums(x).filter((v) => !skip.includes(v)).map((v) => <T key={v} x={m([v, 0])[0]} y={oy + size * 1.1} s={size} c={PUR} w={800}>{`${v}`.replace('-', '−')}</T>)}
      {nums(y).filter((v) => !skipY.includes(v)).map((v) => <T key={v} x={ox - size * (v < 0 ? 1.5 : 1.35)} y={m([0, v])[1]} s={size} c={AMB} w={800}>{`${v}`.replace('-', '−')}</T>)}
      {names && <T x={m([x[1], 0])[0] + size * 0.7} y={oy} s={size * 1.2} c={PUR}><tspan fontStyle="italic">x</tspan></T>}
      {names && <T x={ox + size * 0.9} y={m([0, y[1]])[1] + 4} s={size * 1.2} c={AMB}><tspan fontStyle="italic">y</tspan></T>}
    </g>
  );
};

/** Everything inside is cut at the rectangle (x, y, w, h). */
export const Win: React.FC<{ id: string; x: number; y: number; w: number; h: number; card?: boolean; o?: number; children: React.ReactNode }> = ({ id, x, y, w, h, card, o = 1, children }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={card ? 24 : 0} /></clipPath>
      {card && <rect x={x} y={y} width={w} height={h} rx={24} fill="#fff" />}
      <g clipPath={`url(#${id})`}>{children}</g>
      {card && <rect x={x} y={y} width={w} height={h} rx={24} fill="none" stroke={C.line} strokeWidth={4} />}
    </g>
  );

/** A dot that pops in (scale p). */
export const Dot: React.FC<{ at: P; p?: number; c?: string; r?: number; o?: number }> = ({ at, p = 1, c = GRN, r = 14, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <circle cx={at[0]} cy={at[1]} r={r * p} fill={c} stroke="#fff" strokeWidth={4} opacity={o} />;

/** Magnifying glass around (x, y). */
export const Lens: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} fill="none" stroke={C.ink} strokeLinecap="round">
      <circle cx={x} cy={y} r={r} strokeWidth={r * 0.09} />
      <path d={line([[x + r * 0.76, y + r * 0.76], [x + r * 1.4, y + r * 1.4]])} strokeWidth={r * 0.2} />
    </g>
  );
