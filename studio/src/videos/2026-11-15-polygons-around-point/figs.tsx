import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { Lbl } from './parts';

export const GRN = C.primary; // the b-gon
export const VIO = C.violet; // the triangle / square
export const AMB = '#f5a524'; // the c-gon
export const GRN_D = '#0a9b67';
export const AMB_D = '#b86e00';
export const GREY = '#9aa0ad';

const rad = (d: number) => (d * Math.PI) / 180;
export const corner = (n: number) => 180 - 360 / n;

/** Regular n-gon with one corner at the origin, first edge leaving at heading `start`, interior on the left. Maths coords (y up). */
export function polyAt(n: number, start: number, s: number): Pt[] {
  const pts: Pt[] = [[0, 0]];
  let x = 0;
  let y = 0;
  let h = start;
  for (let k = 0; k < n - 1; k++) {
    x += s * Math.cos(rad(h));
    y += s * Math.sin(rad(h));
    pts.push([x, y]);
    h += 360 / n;
  }
  return pts;
}

/** Start headings: c-gon centred straight down, then `first`, then the b-gon, going counter-clockwise. */
export const layout = (first: number, _cb: number, cc: number) => {
  const c0 = 270 - cc / 2;
  const t0 = c0 + cc;
  const b0 = t0 + corner(first);
  return { c0, t0, b0 };
};

const toScr = (P: Pt, p: Pt): Pt => [P[0] + p[0], P[1] - p[1]];
const path = (P: Pt, pts: Pt[]) => `M ${pts.map((p) => toScr(P, p).join(' ')).join(' L ')} Z`;
const dir = (h: number, d: number): Pt => [d * Math.cos(rad(h)), d * Math.sin(rad(h))];

/** Arc (maths angles, CCW) around a maths-coord centre mapped through P. */
export const arcPath = (c: Pt, r: number, a0: number, a1: number) => {
  const p = (a: number): Pt => [c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a))];
  const s = p(a0);
  const e = p(a1);
  return `M ${s[0]} ${s[1]} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${e[0]} ${e[1]}`;
};

type FigProps = {
  first: number;
  b: number;
  c: number;
  P: Pt;
  s: number;
  uid: string;
  grow?: [number, number, number]; // triangle/square, b-gon, c-gon growth 0..1
  labelO?: [number, number, number];
  labelSize?: number;
  ld?: number; // label distance from P, in side lengths
  clip?: [number, number, number, number];
  cols?: [string, string, string];
  texts?: [string, string, string];
  arcs?: number;
  dot?: boolean;
  fillO?: number;
  generic?: [number, number]; // corner angles of b and c as plain wedges (no polygon, no numbers)
  o?: number;
};

/** The "polygons around a point" picture used in every scene: a triangle (or square), a b-gon and a c-gon sharing the point P and one side length s. */
export const PolyFig: React.FC<FigProps> = ({
  first, b, c, P, s, uid, grow = [1, 1, 1], labelO = [1, 1, 1], labelSize = 56, ld = 0.62, clip = [0, 0, 1920, 860],
  cols = [VIO, GRN, AMB], texts, arcs = 0, dot = true, fillO = 0.2, generic, o = 1,
}) => {
  const cb = generic ? generic[0] : corner(b);
  const cc = generic ? generic[1] : corner(c);
  const { c0, t0, b0 } = layout(first, cb, cc);
  const lcol = [VIO, GRN_D, AMB_D];
  const tx = texts ?? [String(first), String(b), String(c)];
  const sw = s < 100 ? 4 : 5;
  const R = s * 1.6;
  const wedge = (a0: number, ang: number, g: number, color: string) => {
    if (g <= 0) return null;
    const r = R * g;
    const p0 = toScr(P, dir(a0, r));
    const p1 = toScr(P, dir(a0 + ang, r));
    return (
      <path
        d={`M ${P[0]} ${P[1]} L ${p0.join(' ')} A ${r} ${r} 0 ${ang > 180 ? 1 : 0} 0 ${p1.join(' ')} Z`}
        fill={color}
        fillOpacity={0.14}
        stroke={color}
        strokeWidth={sw}
        strokeDasharray="14 12"
        strokeLinejoin="round"
      />
    );
  };
  const poly = (n: number, start: number, g: number, color: string) =>
    g <= 0 ? null : (
      <g>
        <path d={path(P, polyAt(n, start, s * g))} fill={color} fillOpacity={fillO} />
        <path d={path(P, polyAt(n, start, s * g))} fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="round" />
      </g>
    );
  const parts: [number, number, number][] = [
    [first, t0, corner(first)],
    [b, b0, cb],
    [c, c0, cc],
  ];
  const ar = s * 0.3;
  return (
    <g opacity={o}>
      <defs>
        <clipPath id={uid}>
          <rect x={clip[0]} y={clip[1]} width={clip[2]} height={clip[3]} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid})`}>
        {generic ? wedge(c0, cc, grow[2], cols[2]) : poly(c, c0, grow[2], cols[2])}
        {generic ? wedge(b0, cb, grow[1], cols[1]) : poly(b, b0, grow[1], cols[1])}
        {poly(first, t0, grow[0], cols[0])}
        {arcs > 0 &&
          parts.map((pt, i) => (
            <path key={i} d={arcPath(P, ar, pt[1], pt[1] + pt[2])} fill="none" stroke={cols[i]} strokeWidth={9} strokeLinecap="round" opacity={arcs} />
          ))}
      </g>
      {parts.map((pt, i) => {
        const g = grow[i];
        if (g <= 0 || labelO[i] <= 0 || tx[i] === '') return null;
        const p = toScr(P, dir(pt[1] + pt[2] / 2, ld * s));
        return <Lbl key={i} p={p} text={tx[i]} color={generic && i > 0 ? GREY : lcol[i]} size={labelSize} o={labelO[i] * o} />;
      })}
      {dot && <circle cx={P[0]} cy={P[1]} r={s < 100 ? 7 : 10} fill={C.ink} />}
    </g>
  );
};

/** A small white tile showing one (first, b, c) fit, auto-centred; no numbers inside. */
export const MiniFig: React.FC<{ first: number; b: number; c: number; x: number; y: number; w: number; h: number; s: number; title: string; o?: number; uid: string; grow?: number }> = ({
  first, b, c, x, y, w, h, s, title, o = 1, uid, grow = 1,
}) => {
  const { t0, b0 } = layout(first, corner(b), corner(c));
  const pts = [...polyAt(first, t0, s), ...polyAt(b, b0, s)];
  const minx = Math.min(...pts.map((p) => p[0]));
  const maxx = Math.max(...pts.map((p) => p[0]));
  const maxy = Math.max(...pts.map((p) => p[1]));
  const P: Pt = [x + w / 2 - (minx + maxx) / 2, y + 66 + maxy];
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={h} rx={22} fill="#fff" stroke={C.line} strokeWidth={3} />
      <PolyFig first={first} b={b} c={c} P={P} s={s} uid={uid} clip={[x + 2, y + 2, w - 4, h - 4]} grow={[grow, grow, grow]} labelO={[0, 0, 0]} />
      <text x={x + 24} y={y + 44} fontFamily={NUNITO} fontWeight={900} fontSize={42} fill={C.ink}>
        {title}
      </text>
    </g>
  );
};

/** Full-turn pie with a shaded slice of `deg` degrees. */
export const Pie: React.FC<{ c: Pt; r: number; deg: number; p: number; color: string; o?: number }> = ({ c, r, deg, p, color, o = 1 }) => {
  if (o <= 0) return null;
  const a = deg * p;
  const s: Pt = [c[0] + r, c[1]];
  const e: Pt = [c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a))];
  return (
    <g opacity={o}>
      <circle cx={c[0]} cy={c[1]} r={r} fill="#fff" stroke={C.line} strokeWidth={8} />
      {a > 0.5 && <path d={`M ${c[0]} ${c[1]} L ${s[0]} ${s[1]} A ${r} ${r} 0 ${a > 180 ? 1 : 0} 0 ${e[0]} ${e[1]} Z`} fill={color} fillOpacity={0.55} stroke={color} strokeWidth={6} strokeLinejoin="round" />}
    </g>
  );
};

/** Pinned key fact box, top right. */
export const KeyFact: React.FC<{ start: number; x?: number; y?: number; tex?: string }> = ({ start, x = 900, y = 112, tex = '\\dfrac{1}{b}+\\dfrac{1}{c}=\\dfrac{1}{6}' }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, padding: '10px 40px', background: '#fff', borderRadius: 26, border: `6px solid ${C.primary}`, boxShadow: '0 8px 26px rgba(12,194,129,0.22)', opacity: p, transform: `scale(${0.9 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={72} />
    </div>
  );
};

const T = (s: string) => <Tex tex={s} size={46} />;

/** The question text. `variant` swaps in the square version. */
export const QuestionCard: React.FC<{ x: number; y: number; w: number; start: number; variant?: boolean; hl?: number; size?: number }> = ({ x, y, w, start, variant, hl, size = 46 }) => {
  const f = useCurrentFrame();
  const M = (on: number | undefined, ch: React.ReactNode) => (on === undefined ? <>{ch}</> : <Mark on={on}>{ch}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 700, lineHeight: 1.55, ...fadeUp(f, start, 14) }}>
      {variant ? (
        <>
          A square, a regular polygon with {M(hl, T('b'))} sides and a regular polygon with {M(hl, T('c'))} sides fit together around a point, with no gaps and no overlaps, and <span style={{ whiteSpace: 'nowrap' }}>{M(hl, T('b<c'))}.</span> How many pairs {T('(b,\\,c)')} are possible?
        </>
      ) : (
        <>
          An equilateral triangle, a regular polygon with {M(hl, T('b'))} sides and a regular polygon with {M(hl, T('c'))} sides fit together around a point, with no gaps and no overlaps, and <span style={{ whiteSpace: 'nowrap' }}>{M(hl, T('b<c'))}.</span> How many pairs {T('(b,\\,c)')} are possible?
        </>
      )}
    </div>
  );
};

/** Answer badge pill (the letter and the value), pops in at `start`. */
export const Badge: React.FC<{ x: number; y: number; start: number; text: string; size?: number }> = ({ x, y, start, text, size = 92 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '14px 54px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${0.6 + 0.4 * p})`, opacity: p, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

export const Cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
