import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import WORDS from './words.json';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-28-sides-8-8-4-9-other-diagonal';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // AB, BC (the twin sides)
const AMB = C.amber; // CD
const PUR = C.violet; // DA
const INK = C.ink;
const ORG = '#f97316'; // matching angles
const BLU = C.blue;
const TEAL = '#14b8a6';
const OK = C.green;
const PNK = '#db2777'; // AC
const PNK2 = '#f472b6'; // EC (lighter pink)
const RED = C.red;

// ---------- geometry (see brief.md; computed from the formulas, y up in math units) ----------
type V = [number, number];
type Fig = { A: Pt; B: Pt; C: Pt; D: Pt; P: Pt; F: Pt; E: Pt; O: Pt; r: number; m: Record<'A' | 'B' | 'C' | 'D' | 'P' | 'F' | 'E', V> };
const mk = (s: number, c: number, d: number, ox: number, oy: number, u: number): Fig => {
  const bd = Math.sqrt(s * s + c * d);
  const Fx = (d - c) / 2;
  const B: V = [Fx, Math.sqrt(s * s - Fx * Fx)];
  const ux = (B[0] - d) / bd, uy = B[1] / bd;
  const Cc: V = [d - 2 * c * ux * ux + c, -2 * c * ux * uy];
  const O: V = [d / 2, (B[0] ** 2 + B[1] ** 2 - d * B[0]) / (2 * B[1])];
  const k = (c * d) / (bd * bd);
  const E: V = [d + k * (B[0] - d), k * B[1]];
  const m = { A: [0, 0] as V, B, C: Cc, D: [d, 0] as V, P: [d - c, 0] as V, F: [Fx, 0] as V, E };
  const S = (p: V): Pt => [ox + u * p[0], oy - u * p[1]];
  return { A: S(m.A), B: S(B), C: S(Cc), D: S(m.D), P: S(m.P), F: S(m.F), E: S(E), O: S(O), r: u * Math.hypot(O[0], O[1]), m };
};
const G = mk(8, 4, 9, 192, 590, 55);
const GV = mk(6, 5, 9, 178, 532, 58);

const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const perp = (p: Pt): Pt => [-p[1], p[0]];
const dot = (p: Pt, q: Pt) => p[0] * q[0] + p[1] * q[1];
const cross = (p: Pt, q: Pt) => p[0] * q[1] - p[1] * q[0];
const pt = (p: Pt) => `${p[0]} ${p[1]}`;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = INK, size = 56, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );

const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number; w?: number }> = ({ p, tex, color = INK, size = 56, o = 1, w = 340 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - w / 2} y={p[1] - 70} width={w} height={140} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 40, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 40;
  const h = size * 1.15 + 16;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const wedgeD = (v: Pt, a: Pt, b: Pt, r: number) => {
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  return `M ${pt(v)} L ${pt(p)} A ${r} ${r} 0 0 ${cross(da, db) > 0 ? 1 : 0} ${pt(q)} Z`;
};
const Wedge: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o?: number; fill?: number }> = ({ v, a, b, r = 90, color, o = 1, fill = 0.35 }) =>
  o <= 0 ? null : <path d={wedgeD(v, a, b, r)} fill={color} fillOpacity={fill} stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
const ArcMark: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o?: number; w?: number }> = ({ v, a, b, r, color, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  return <path d={`M ${pt(p)} A ${r} ${r} 0 0 ${cross(da, db) > 0 ? 1 : 0} ${pt(q)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
/** The short arc of circle (center O, radius r) from p to q. */
const CArc: React.FC<{ g: Fig; a: Pt; b: Pt; color: string; w?: number; o?: number }> = ({ g, a, b, color, w = 15, o = 1 }) =>
  o <= 0 ? null : <path d={`M ${pt(a)} A ${g.r} ${g.r} 0 0 ${cross(sub(a, g.O), sub(b, g.O)) > 0 ? 1 : 0} ${pt(b)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
const Ticks: React.FC<{ a: Pt; b: Pt; n?: number; color?: string; o?: number }> = ({ a, b, n = 1, color = INK, o = 1 }) => {
  if (o <= 0) return null;
  const m = mid(a, b), d = unit(sub(b, a)), nn = perp(d);
  return (
    <g opacity={o}>
      {range(n).map((i) => {
        const c0 = add(m, mul(d, (i - (n - 1) / 2) * 16));
        return <Seg key={i} a={add(c0, mul(nn, 17))} b={sub(c0, mul(nn, 17))} color={color} w={7} />;
      })}
    </g>
  );
};
/** A square corner mark at v; legs run along v->a and the perpendicular on b's side. */
const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; L?: number; color?: string; o?: number; dash?: boolean; w?: number }> = ({ v, a, b, L = 54, color = RED, o = 1, dash, w = 8 }) => {
  if (o <= 0) return null;
  const d1 = unit(sub(a, v));
  let d2 = perp(d1);
  if (dot(d2, sub(b, v)) < 0) d2 = mul(d2, -1);
  const p1 = add(v, mul(d1, L)), p2 = add(p1, mul(d2, L)), p3 = add(v, mul(d2, L));
  return <path d={`M ${pt(p1)} L ${pt(p2)} L ${pt(p3)}`} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash ? '12 9' : undefined} opacity={o} />;
};
const Poly: React.FC<{ pts: Pt[]; fill: string; o?: number; stroke?: string; sw?: number; dash?: string }> = ({ pts, fill, o = 1, stroke, sw = 7, dash }) =>
  o <= 0 ? null : <path d={`M ${pts.map(pt).join(' L ')} Z`} fill={fill} opacity={o} stroke={stroke} strokeWidth={stroke ? sw : 0} strokeDasharray={dash} strokeLinejoin="round" />;
const Ring: React.FC<{ p: Pt; t: number; color: string }> = ({ p, t, color }) =>
  t <= 0 || t >= 1 ? null : <circle cx={p[0]} cy={p[1]} r={20 + 40 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;
const Dot: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p, color = INK, o = 1, r = 11 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Brace: React.FC<{ a: Pt; b: Pt; y: number; color: string; o?: number }> = ({ a, b, y, color, o = 1 }) =>
  o <= 0 ? null : (
    <path d={`M ${a[0]} ${y - 22} L ${a[0]} ${y} L ${b[0]} ${y} L ${b[0]} ${y - 22}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
  );

// ---------- the figure ----------
type Side = 'AB' | 'BC' | 'CD' | 'DA' | 'BD';
const SC: Record<Side, string> = { AB: GRN, BC: GRN, CD: AMB, DA: PUR, BD: INK };
const ENDS: Record<Side, [keyof Fig['m'], keyof Fig['m']]> = { AB: ['A', 'B'], BC: ['B', 'C'], CD: ['C', 'D'], DA: ['D', 'A'], BD: ['B', 'D'] };
type Props = {
  g: Fig;
  nums?: Partial<Record<Side, string>>; // side labels
  lo?: Partial<Record<Side, number>>; // label opacity
  so?: Partial<Record<Side, number>>; // line opacity
  glow?: Partial<Record<Side, number>>;
  dash?: Side[];
  vo?: number; // vertex letters
  bdc?: string;
  folded?: number; // 0..1: BC / CD become the dashed ghost
  circ?: number;
  bdSide?: number; // 1: BD's label on A's side, -1: on C's side
  down?: number; // push the "7"-style DA label down (px)
  under?: React.ReactNode; // painted over the circle, under the sides (triangle tints)
  children?: React.ReactNode;
};
const lblPos = (g: Fig, s: Side, down = 0, bdSide = 1): Pt => {
  const cen: Pt = [(g.A[0] + g.B[0] + g.C[0] + g.D[0]) / 4, (g.A[1] + g.B[1] + g.C[1] + g.D[1]) / 4];
  const a = g[ENDS[s][0]], b = g[ENDS[s][1]], m = mid(a, b);
  if (s === 'DA') return [m[0], m[1] + 56 + down];
  if (s === 'BD') {
    let n = unit(perp(sub(b, a)));
    if (dot(n, sub(g.A, m)) * bdSide < 0) n = mul(n, -1);
    return add(m, mul(n, 58));
  }
  return add(m, mul(unit(sub(m, cen)), 54));
};
const Base: React.FC<Props> = ({ g, nums = {}, lo = {}, so = {}, glow = {}, dash = [], vo = 1, bdc = INK, folded = 0, circ = 1, down = 0, bdSide = 1, under, children }) => {
  const cen: Pt = [(g.A[0] + g.B[0] + g.C[0] + g.D[0]) / 4, (g.A[1] + g.B[1] + g.C[1] + g.D[1]) / 4];
  const nm: Record<Side, string> = { AB: '8', BC: '8', CD: '4', DA: '9', BD: '?', ...nums };
  const sides: Side[] = ['AB', 'BC', 'CD', 'DA', 'BD'];
  const lp = (s: Side): Pt => lblPos(g, s, down, bdSide);
  const fo = (s: Side) => (s === 'BC' || s === 'CD' ? 1 - 0.65 * folded : 1);
  const vl = (p: Pt): Pt => add(p, mul(unit(sub(p, cen)), 56));
  return (
    <g>
      <circle cx={g.O[0]} cy={g.O[1]} r={g.r} fill={C.card} stroke="#c9cdd8" strokeWidth={6} opacity={circ} />
      {under}
      {sides.map((s) => (
        <Seg key={`g${s}`} a={g[ENDS[s][0]]} b={g[ENDS[s][1]]} color={SC[s]} w={30} o={0.4 * (glow[s] ?? 0)} />
      ))}
      {sides.map((s) => (
        <Seg key={s} a={g[ENDS[s][0]]} b={g[ENDS[s][1]]} color={s === 'BD' ? bdc : SC[s]} w={s === 'BD' ? 11 : 9} o={(so[s] ?? 1) * fo(s)} dash={dash.includes(s) || ((s === 'BC' || s === 'CD') && folded > 0) ? '16 11' : undefined} />
      ))}
      {children}
      {sides.map((s) => (
        <Lbl key={`l${s}`} p={lp(s)} text={nm[s]} color={s === 'BD' ? (bdc === INK ? INK : bdc) : SC[s]} size={s === 'BD' ? 64 : 58} o={(lo[s] ?? 1) * fo(s)} />
      ))}
      {(['A', 'B', 'C', 'D'] as const).map((k) => (
        <Lbl key={k} p={k === 'B' ? add(g.B, [-66, -12]) : vl(g[k])} text={k} size={54} o={vo} color={INK} />
      ))}
    </g>
  );
};

/** BCD folded over BD: the distance from BD goes 1 -> -1. p = 0 original, p = 1 flat on DA. */
const foldC = (g: Fig, p: number): Pt => {
  const d = unit(sub(g.D, g.B));
  const pr = add(g.B, mul(d, dot(sub(g.C, g.B), d)));
  return add(pr, mul(sub(g.C, pr), Math.cos(Math.PI * p)));
};
const FoldLayer: React.FC<{ g: Fig; p: number; fill?: number; o?: number }> = ({ g, p, fill = 1, o = 1 }) => {
  const Ct = foldC(g, p);
  return (
    <g opacity={o}>
      <Poly pts={[g.B, Ct, g.D]} fill="rgba(245,159,10,0.22)" o={fill} />
      <Seg a={g.B} b={Ct} color={GRN} w={9} />
      <Seg a={Ct} b={g.D} color={AMB} w={9} />
      <Seg a={g.B} b={g.D} color={INK} w={11} />
    </g>
  );
};

// ---------- panel pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 900, size = 52, color = INK, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 900, y, w = 980, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};
const StrikeCard: React.FC<{ x: number; y: number; w?: number; start: number; strike: number; children: React.ReactNode; size?: number }> = ({ x, y, w = 980, start, strike, children, size = 50 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const p = ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', border: `7px solid ${RED}`, background: C.card, borderRadius: 28, padding: '10px 30px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', ...s }}>
      {children}
      {p > 0 && <div style={{ position: 'absolute', left: -12, top: '50%', height: 10, width: `calc(${p * 100}% + 24px)`, marginTop: -5, background: RED, borderRadius: 5, transform: 'rotate(-2deg)', transformOrigin: 'left center' }} />}
    </div>
  );
};
const T = (s: string, size = 44) => <Tex tex={s} size={size} />;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const HF = '2\\dfrac12'; // 2 and a half
const FF = '6\\dfrac12';
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const CHT = ['\\dfrac{26}{5}', '\\dfrac{48}{5}', '\\dfrac{52}{5}', '\\dfrac{56}{5}', '\\dfrac{104}{5}'];
const Chs: React.FC<{ x?: number; y: number; start: (i: number) => number; hi?: number; hs?: number; size?: number; w?: number }> = ({ x = 900, y, start, hi, hs = 0, size = 54, w = 980 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {CHT.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : INK, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={on > 0 ? '#fff' : INK} />
          </div>
        );
      })}
    </div>
  );
};
const Cross: React.FC<{ s?: number; color?: string }> = ({ s = 56, color = RED }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={color} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const SvgX: React.FC<{ p: Pt; s?: number; o?: number }> = ({ p, s = 60, o = 1 }) => (
  <>
    <Seg a={[p[0] - s / 2, p[1] - s / 2]} b={[p[0] + s / 2, p[1] + s / 2]} color={RED} w={12} o={o} />
    <Seg a={[p[0] + s / 2, p[1] - s / 2]} b={[p[0] - s / 2, p[1] + s / 2]} color={RED} w={12} o={o} />
  </>
);

// ---------- pulled-out similar triangles ----------
const cm = (a: V, b: V): V => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: V, b: V): V => {
  const d = b[0] ** 2 + b[1] ** 2;
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
};
const crs = (a: V, b: V, c: V) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** Turn (or mirror, when the two triangles are oriented oppositely) triangle `t` so that its side p0p1 lies along q0q1, same size. */
const alignT = (t: V[], q: V[]): V[] => {
  const [p0, p1] = t, [q0, q1] = q;
  const refl = crs(t[0], t[1], t[2]) * crs(q[0], q[1], q[2]) < 0;
  const base: V = [p1[0] - p0[0], p1[1] - p0[1]];
  const dl = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]);
  const rot: V = [(q1[0] - q0[0]) / dl, (q1[1] - q0[1]) / dl];
  const bl = Math.hypot(...base);
  return t.map((z) => {
    let w = cdiv([z[0] - p0[0], z[1] - p0[1]], base);
    if (refl) w = [w[0], -w[1]];
    const s = cm(rot, w);
    return [q0[0] + s[0] * bl, q0[1] + s[1] * bl] as V;
  });
};
type PullProps = { pts: V[]; names: string[]; cx: number; cy: number; s?: number; o?: number; fill?: string; marks?: { at: number; color: string; r?: number; o?: number }[] };
const Pull: React.FC<PullProps> = ({ pts, names, cx, cy, s = 38, o = 1, fill, marks = [] }) => {
  const bx = (Math.min(...pts.map((p) => p[0])) + Math.max(...pts.map((p) => p[0]))) / 2;
  const by = (Math.min(...pts.map((p) => p[1])) + Math.max(...pts.map((p) => p[1]))) / 2;
  const P: Pt[] = pts.map((p) => [cx + s * (p[0] - bx), cy - s * (p[1] - by)]);
  const cen: Pt = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
  return (
    <g opacity={o}>
      <Poly pts={P} fill={fill ?? 'rgba(255,255,255,0.0)'} stroke={INK} sw={7} />
      {marks.map((m, i) => <Wedge key={i} v={P[m.at]} a={P[(m.at + 1) % 3]} b={P[(m.at + 2) % 3]} r={m.r ?? 48} color={m.color} o={m.o ?? 1} fill={0.5} />)}
      {P.map((p, i) => <Lbl key={i} p={add(p, mul(unit(sub(p, cen)), 44))} text={names[i]} size={48} />)}
    </g>
  );
};


// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene frame of a spoken phrase in line i (throws when it is not there). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

/** One KaTeX row built in pieces: each piece joins the row at its own frame (a result shows only once it is spoken). */
const EqS: React.FC<{ y: number; parts: [string, number][]; x?: number; size?: number; color?: string; out?: number }> = ({ y, parts, x = 880, size = 56, color = INK, out }) => {
  const f = useCurrentFrame();
  const shown = parts.filter((p) => f >= p[1]);
  if (!shown.length) return null;
  const s = fadeUp(f, parts[0][1]);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={shown.map((p) => p[0]).join(' ')} size={size} color={color} />
    </div>
  );
};

// ---------- AC (pink) and the pulled-out right triangles ----------
const acLabelPos = (g: Fig): Pt => {
  const m = lerp(g.A, g.C, g === GV ? 0.5 : 0.6); // clear of BD in both figures
  let n = unit(perp(sub(g.C, g.A)));
  if (dot(n, sub(g.D, m)) < 0) n = mul(n, -1);
  return add(m, mul(n, 68));
};
const AcLine: React.FC<{ g: Fig; o?: number; dash?: boolean; p?: number; w?: number; label?: string; lc?: string; lo?: number; glow?: number }> = ({ g, o = 1, dash, p = 1, w = 10, label = '?', lc = PNK, lo, glow = 0 }) => (
  <>
    <Seg a={g.A} b={g.C} color={PNK} w={32} o={0.4 * glow} />
    <Seg a={g.A} b={lerp(g.A, g.C, p)} color={PNK} w={w} o={o} dash={dash ? '14 10' : undefined} />
    <Lbl p={acLabelPos(g)} text={label} color={lc} size={label.length > 1 ? 56 : 64} o={lo ?? o} />
  </>
);
/** Right triangle drawn to scale: left corner (orange angle), right corner (square mark), top. */
const TriPull: React.FC<{ names: [string, string, string]; w: number; h: number; hyp: string; base: string; cx: number; cy: number; s?: number; o?: number; fill?: string; hc?: string }> = ({ names, w, h, hyp, base, cx, cy, s = 36, o = 1, fill, hc = GRN }) => {
  if (o <= 0) return null;
  const L: Pt = [cx - (s * w) / 2, cy + (s * h) / 2], R: Pt = [cx + (s * w) / 2, cy + (s * h) / 2], Tp: Pt = [R[0], cy - (s * h) / 2];
  const cen: Pt = [(L[0] + R[0] + Tp[0]) / 3, (L[1] + R[1] + Tp[1]) / 3];
  const nm = (p: Pt, t: string) => <Lbl p={add(p, mul(unit(sub(p, cen)), 44))} text={t} size={48} />;
  const hp = mid(L, Tp);
  return (
    <g opacity={o}>
      <Poly pts={[L, R, Tp]} fill={fill ?? 'rgba(255,255,255,0)'} stroke={INK} sw={7} />
      <Wedge v={L} a={R} b={Tp} r={52} color={ORG} fill={0.5} />
      <RightMark v={R} a={L} b={Tp} L={30} color={BLU} w={6} />
      {nm(L, names[0])}
      {nm(R, names[1])}
      {nm(Tp, names[2])}
      <Lbl p={add(hp, [-44, -24])} text={hyp} size={56} color={hc} />
      <TexL p={[mid(L, R)[0], L[1] + 96]} tex={base} size={56} w={420} />
    </g>
  );
};

// ---------- scenes ----------
const NOBD = { so: { BD: 0 }, lo: { BD: 0 } };
const CIRC_LEN = (g: Fig) => 2 * Math.PI * g.r;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [wf(scene, 0, 'eight'), wf(scene, 0, 'eight', 1), wf(scene, 0, 'four'), wf(scene, 0, 'nine')];
  const pulse = (a: number) => win(f, a, a + 22);
  const cir = lin(f, wf(scene, 0, 'circle'), wf(scene, 0, 'circle', 0, 40));
  const acp = lin(f, wf(scene, 0, 'from a to c'), wf(scene, 0, 'from a to c', 0, 24));
  return (
    <>
      <Card x={880} y={100} w={1000} start={184} size={48}>{PROMPT([1e6, 1e6, 1e6, 1e6])}</Card>
      <Chs x={880} w={1000} y={470} start={(i) => 192 + i * 5} size={50} />
    <Stage>
      <Base g={G} {...NOBD} glow={{ AB: pulse(t[0]), BC: pulse(t[1]), CD: pulse(t[2]), DA: pulse(t[3]) }}>
        <circle cx={G.O[0]} cy={G.O[1]} r={G.r} fill="none" stroke="#5b6478" strokeWidth={8} strokeLinecap="round" strokeDasharray={`${CIRC_LEN(G) * cir} ${CIRC_LEN(G)}`} transform={`rotate(-90 ${G.O[0]} ${G.O[1]})`} opacity={cir > 0 ? 1 : 0} />
        <AcLine g={G} dash p={acp} o={acp > 0 ? 0.8 : 0} lo={ease(f, wf(scene, 0, 'from a to c', 0, 20), 8)} />
      </Base>
    </Stage>
    </>
  );
};

const PROMPT = (m: number[]) => (
  <>
    In the figure, quadrilateral {T('ABCD')} is inscribed in a circle with <Mark on={m[0]}>{T('AB = BC = 8')}</Mark>, <Mark on={m[1]}>{T('CD = 4')}</Mark> and{' '}
    <Mark on={m[2]}>{T('DA = 9')}</Mark>. What is <Mark on={m[3]}>{T('AC')}</Mark>?
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = [wf(scene, 0, 'four corners'), wf(scene, 0, 'a b c d')];
  const s1 = [wf(scene, 1, 'a b'), wf(scene, 1, 'b c'), wf(scene, 1, 'c d'), wf(scene, 1, 'd a')];
  const s2 = wf(scene, 2, 'a c');
  const pr = (i: number) => lin(f, k[0] + 6 * i, k[0] + 30 + 6 * i);
  return (
    <>
      <Card x={880} y={100} w={1000} start={-30} size={48}>{PROMPT([s1[0], s1[2], s1[3], s2])}</Card>
      <Chs x={880} w={1000} y={470} start={() => -30} size={50} />
      <Stage>
        <Base g={G} {...NOBD} glow={{ AB: win(f, s1[0], s1[0] + 24), BC: win(f, s1[1], s1[1] + 24), CD: win(f, s1[2], s1[2] + 24), DA: win(f, s1[3], s1[3] + 24) }}>
          {[G.A, G.B, G.C, G.D].map((p, i) => (
            <g key={i}>
              <Dot p={p} color={PUR} o={ease(f, k[0] + 6 * i, 6)} r={14} />
              <Ring p={p} t={pr(i)} color={PUR} />
            </g>
          ))}
          <AcLine g={G} dash o={0.8} glow={win(f, s2, s2 + 40)} />
        </Base>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = wf(scene, 0, 'a c'), b0 = wf(scene, 0, 'b d');
  const tw = wf(scene, 1, 'twins'), bb = wf(scene, 1, 'meeting at b');
  const bdp = lin(f, b0, b0 + 22);
  const b1 = ease(f, tw, 10);
  return (
    <>
      <Card x={880} y={106} w={1000} start={4} size={48}>
        {T('AB = BC = 8')}, {T('CD = 4')}, {T('DA = 9')}. What is {T('AC')}?
      </Card>
      <Chs x={880} w={1000} y={300} start={() => 6} size={50} />
      <Chip x={880} y={480} start={a0} color={PNK} size={48}>diagonal {T('AC', 48)}</Chip>
      <Chip x={1280} y={480} start={b0} color={INK} size={48}>diagonal {T('BD', 48)}</Chip>
      <Card x={880} y={630} w={1000} start={tw} border={GRN} size={50}>twin sides: {T('AB = BC = 8', 50)}</Card>
      <Stage>
        <Base g={G} so={{ BD: 0 }} lo={{ BD: bdp }} glow={{ AB: win(f, tw, tw + 50), BC: win(f, tw, tw + 50) }}>
          <AcLine g={G} dash o={0.8} glow={win(f, a0, a0 + 30)} />
          <Seg a={G.B} b={lerp(G.B, G.D, bdp)} color={INK} w={11} o={bdp} />
          <Ticks a={G.A} b={G.B} n={2} color={GRN} o={b1} />
          <Ticks a={G.B} b={G.C} n={2} color={GRN} o={b1} />
          <Ring p={G.B} t={lin(f, bb, bb + 30)} color={GRN} />
        </Base>
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 880, top: 100, width: 1000, fontSize: 48, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, 6) }}>
        {T('AB = BC = 8', 48)}, {T('CD = 4', 48)}, {T('DA = 9', 48)}. What is {T('AC', 48)}?
      </div>
      <Chs x={880} w={1000} y={245} start={(i) => 10 + i * 5} size={50} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1390px 838px' }}>
        <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
      </div>
      <Stage>
        <Base g={G} {...NOBD}>
          <AcLine g={G} dash o={0.8} />
        </Base>
      </Stage>
    </>
  );
};

const Angles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D } = G;
  const k1 = ease(f, c(1, 0.1), 8), k2 = ease(f, c(1, 0.5), 8), k3 = ease(f, c(3, 0.1), 10);
  const mix = (grey: string, a: string, b: number) => (b > 0.5 ? a : grey);
  const wc1 = mix('#9aa1b0', k3 > 0.5 ? ORG : PUR, k1);
  const wc2 = mix('#9aa1b0', k3 > 0.5 ? ORG : BLU, k2);
  return (
    <>
      <Chip x={880} y={140} start={c(0, 0.3)} color={wc1} size={48}>{T('\\angle ADB', 56)}</Chip>
      <Chip x={880} y={250} start={c(0, 0.6)} color={wc2} size={48}>{T('\\angle BDC', 56)}</Chip>
      <Card x={880} y={400} start={c(3, 0.1)} size={50}>angle on the circle = ½ × its arc</Card>
      <Eq x={880} y={540} start={c(3, 0.62)} size={66} tex={'\\angle ADB = \\angle BDC'} color={ORG} />
      <Stage>
        <Base g={G} under={<><Poly pts={[D, A, B]} fill="rgba(123,97,255,0.13)" o={win(f, c(1, 0.12), c(1, 0.5))} /><Poly pts={[D, B, Cc]} fill="rgba(60,131,246,0.13)" o={win(f, c(1, 0.52), c(2, 0))} /></>} glow={{ AB: win(f, c(1, 0.12), c(1, 0.5)), BC: win(f, c(1, 0.52), c(2, 0)) }}>
          <CArc g={G} a={A} b={B} color={GRN} o={ease(f, c(2, 0.15), 12)} />
          <CArc g={G} a={B} b={Cc} color={GRN} o={ease(f, c(2, 0.25), 12)} />
          <Tag p={[650, 100]} text="equal arcs" bg={GRN} size={48} o={ease(f, c(2, 0.4), 10)} />
          <Wedge v={D} a={A} b={B} r={110} color={wc1} o={ease(f, c(0, 0.3), 8)} />
          <Wedge v={D} a={B} b={Cc} r={110} color={wc2} o={ease(f, c(0, 0.6), 8)} />
          <ArcMark v={D} a={A} b={B} r={134} color={ORG} o={k3} />
          <ArcMark v={D} a={B} b={Cc} r={134} color={ORG} o={k3} />
        </Base>
      </Stage>
    </>
  );
};

/** The fold: BCD flips over BD until DC lies on DA. Segment labels then sit in a row under AD. */
const FoldScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const p = lin(f, c(0, 0.4), c(1, 0.85));
  const foldedO = ease(f, c(0, 0.3), 8);
  const land = ease(f, c(1, 0.85), 8);
  const LY = 700;
  const t4 = wf(scene, 2, 'lands four'), tP = wf(scene, 2, 'call that spot'), t5 = wf(scene, 3, 'so five'), tb = wf(scene, 4, 'folded side'), t8 = wf(scene, 4, 'still eight');
  const dp = ease(f, t4 - 6, 10), pa = ease(f, t5, 10), bp = ease(f, tb, 10);
  const lowStart = ease(f, c(2, 0), 10);
  return (
    <>
      <Card x={880} y={110} w={1000} start={c(0, 0.3)} size={48}>Flip triangle {T('BCD', 48)} over the crease {T('BD', 48)}</Card>
      <Card x={880} y={225} w={1000} start={c(1, 0.5)} size={48} border={ORG}>angles match: {T('DC', 48)} lands on {T('DA', 48)}</Card>
      <EqS y={360} parts={[[`${col(AMB, 'DP')} =`, t4 - 6], [col(AMB, '4'), t4 + 6]]} />
      <EqS y={455} parts={[[`${col(PUR, '9')} - ${col(AMB, '4')}`, wf(scene, 3, 'nine')], ['= 5', t5 + 4]]} />
      <EqS y={550} parts={[[`${col(GRN, 'BP')} = ${col(GRN, 'BC')}`, tb], ['= 8', t8]]} />
      <Card x={880} y={680} w={1000} start={wf(scene, 4, 'triangle')} size={48} border={GRN}>triangle {T('ABP', 48)} is isosceles</Card>
      <Stage>
        <Base g={g} under={<><Poly pts={[g.A, g.B, g.P]} fill="rgba(12,194,129,0.17)" o={ease(f, wf(scene, 4, 'triangle'), 12)} /></>} folded={foldedO} glow={{ DA: win(f, c(1, 0.5), c(2, 0)) }} lo={{ DA: 1 - lowStart }}>
          <FoldLayer g={g} p={p} fill={1 - ease(f, c(4, 0.5), 14)} />
          <Seg a={g.B} b={g.D} color={INK} w={11} dash="14 10" o={foldedO * (1 - land)} />
          <Wedge v={g.D} a={g.A} b={g.B} r={96} color={ORG} o={ease(f, c(1, 0.3), 10)} fill={0.3} />
          <ArcMark v={g.D} a={foldC(g, p)} b={g.B} r={122} color={ORG} o={ease(f, c(1, 0.3), 10)} />
          <Ticks a={g.A} b={g.B} n={2} color={GRN} o={bp} />
          <Ticks a={g.B} b={g.P} n={2} color={GRN} o={bp} />
        </Base>
        <Seg a={g.D} b={lerp(g.D, g.P, dp)} color={AMB} w={15} o={dp} />
        <Seg a={g.P} b={lerp(g.P, g.A, pa)} color={PUR} w={15} o={pa} />
        <Seg a={g.B} b={g.P} color={GRN} w={11} o={bp * land} />
        <Dot p={g.P} color={INK} o={ease(f, tP, 8)} r={13} />
        <Lbl p={[g.P[0], g.P[1] + 40]} text="P" o={ease(f, tP, 8)} />
        <Lbl p={[mid(g.D, g.P)[0], LY]} text="4" color={AMB} o={dp} />
        <Lbl p={[mid(g.P, g.A)[0], LY]} text="5" color={PUR} o={pa} />
        <Lbl p={add(mid(g.B, g.P), [-56, 26])} text="8" color={GRN} o={ease(f, t8, 10)} />
        <Brace a={g.A} b={g.D} y={755} color={PUR} o={lowStart} />
        <Lbl p={[mid(g.A, g.D)[0], 805]} text="9" color={PUR} o={lowStart} />
      </Stage>
    </>
  );
};

/** After the fold: P, F, h and the 2½ / 4 / 6½ labels. Frames say when each piece is spoken. */
const AfterFold: React.FC<{ g: Fig; bf: number; fo: number; half: number; hb: number; o?: number }> = ({ g, bf, fo, half, hb, o = 1 }) => {
  const f = useCurrentFrame();
  const LY = 692;
  const e = (t: number, n = 14) => ease(f, t, n);
  return (
    <g opacity={o}>
      <Poly pts={[g.A, g.B, g.P]} fill="rgba(12,194,129,0.14)" />
      <Seg a={g.D} b={g.P} color={AMB} w={15} />
      <Seg a={g.P} b={g.A} color={PUR} w={15} />
      <Seg a={g.B} b={g.P} color={GRN} w={11} />
      <Seg a={g.B} b={lerp(g.B, g.F, e(bf))} color={BLU} w={9} />
      <RightMark v={g.F} a={g.A} b={g.B} L={34} color={BLU} o={e(fo, 8)} w={6} />
      <Ticks a={g.A} b={g.B} n={2} color={GRN} />
      <Ticks a={g.B} b={g.P} n={2} color={GRN} />
      <Dot p={g.P} o={1} r={13} />
      <Dot p={g.F} o={e(fo, 8)} r={13} />
      <Lbl p={[g.P[0], g.P[1] + 40]} text="P" />
      <Lbl p={[g.F[0], g.F[1] + 40]} text="F" o={e(fo, 8)} />
      <Lbl p={[mid(g.D, g.P)[0], LY]} text="4" color={AMB} />
      <Ticks a={g.A} b={g.F} n={1} color={PUR} o={e(half, 10)} />
      <Ticks a={g.F} b={g.P} n={1} color={PUR} o={e(half, 10)} />
      <TexL p={[mid(g.A, g.F)[0], LY]} tex={HF} color={PUR} size={50} o={e(half, 10)} w={160} />
      <TexL p={[mid(g.F, g.P)[0], LY]} tex={HF} color={PUR} size={50} o={e(half, 10)} w={160} />
      <Brace a={g.F} b={g.D} y={776} color={TEAL} o={e(hb, 10)} />
      <TexL p={[g.D[0] + 72, 756]} tex={FF} color={TEAL} size={50} o={e(hb, 10)} w={200} />
    </g>
  );
};

const Height: SceneComponent = ({ scene }) => {
  const g = G;
  const bf = wf(scene, 0, 'drop a height'), fo = wf(scene, 0, 'call that f');
  const half = wf(scene, 1, 'two and a half'), hb = wf(scene, 1, 'six and a half');
  return (
    <>
      <Card x={880} y={120} w={1000} start={bf} size={48}>height from {T('B', 48)}: lands in the middle of {T('AP', 48)}</Card>
      <EqS y={330} parts={[['5 \\div 2', wf(scene, 1, 'half of five')], [`= ${col(PUR, HF)}`, half]]} />
      <EqS y={480} parts={[[`DF = ${col(AMB, '4')}`, wf(scene, 1, 'd to f')], [`+ ${col(PUR, HF)}`, wf(scene, 1, 'plus two')], [`= ${col(TEAL, FF)}`, hb]]} />
      <Stage>
        <Base g={g} folded={1} lo={{ DA: 0 }}>
          <AfterFold g={g} bf={bf + 6} fo={fo} half={half} hb={hb} />
        </Base>
      </Stage>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const small = win(f, c(1, 0.05), c(2, 0));
  const big = win(f, c(2, 0.05), c(3, 0));
  const t0a = win(f, c(0, 0.45), c(0, 0.7)), t0b = win(f, c(0, 0.7), c(1, 0));
  const tTen = wf(scene, 6, 'ten');
  const un = ease(f, wf(scene, 6, 'but'), 24);
  const ac = lin(f, wf(scene, 6, 'a c'), wf(scene, 6, 'a c', 0, 22));
  const ten = ease(f, tTen, 8);
  return (
    <>
      <Eq x={880} y={90} start={c(1, 0.15)} size={56} out={c(3, 0.1)} tex={`h^2 = 8^2 - \\left(${HF}\\right)^2`} />
      <Eq x={880} y={280} start={c(2, 0.15)} size={56} out={c(3, 0.1)} tex={`BD^2 = h^2 + \\left(${FF}\\right)^2`} />
      <Eq x={880} y={115} start={c(3, 0.3)} size={56} out={c(6, 0)} tex={`BD^2 = 8^2 + \\left(${FF}\\right)^2 - \\left(${HF}\\right)^2`} />
      <EqS y={305} out={c(6, 0)} parts={[[`\\left(${FF} + ${HF}\\right)\\left(${FF} - ${HF}\\right)`, c(4, 0.1)], [`= ${col(PUR, '9')}`, wf(scene, 4, 'nine')], [`\\times ${col(AMB, '4')}`, wf(scene, 4, 'four')]]} />
      <EqS y={490} out={c(6, 0)} parts={[['9 \\times 4', wf(scene, 5, 'nine times')], ['= 36', wf(scene, 5, 'thirty six')]]} />
      <EqS y={590} out={c(6, 0)} parts={[['BD^2 = 64', wf(scene, 5, 'sixty four')], ['+ 36', wf(scene, 5, 'sixty four plus', 0, 20)], ['= 100', wf(scene, 5, 'one hundred')]]} />
      <EqS y={190} x={880} size={72} parts={[['BD = 10', tTen]]} />
      <Card x={880} y={380} w={1000} start={wf(scene, 6, 'question wants')} size={50} border={PNK}>the question wants {T('AC', 50)}</Card>
      <Stage>
        <Base g={g} under={<><Poly pts={[g.B, g.F, g.P]} fill="rgba(60,131,246,0.2)" o={Math.max(small, t0a) * (1 - un)} /><Poly pts={[g.B, g.F, g.D]} fill="rgba(123,97,255,0.14)" o={Math.max(big, t0b) * (1 - un)} /></>} folded={1 - un} lo={{ DA: un }} nums={{ BD: ten > 0.5 ? '10' : '?' }}>
          <FoldLayer g={g} p={1 - un} fill={0} o={un > 0 && un < 1 ? 1 : 0} />
          <AfterFold g={g} bf={1} fo={1} half={1} hb={1} o={1 - un} />
          <Lbl p={add(lerp(g.B, g.F, 0.7), [36, 0])} text="h" color={BLU} size={58} o={ease(f, c(0, 0.2), 8) * (1 - un)} />
          <AcLine g={g} p={ac} o={ac > 0 ? 1 : 0} lo={ease(f, wf(scene, 6, 'a c', 0, 20), 8)} />
        </Base>
      </Stage>
    </>
  );
};

const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G;
  const M = mid(g.A, g.C);
  const Fp = g.F;
  const tTri = wf(scene, 0, 'triangle'), tEq = wf(scene, 0, 'match'), tCD = wf(scene, 1, 'both look'), tM = wf(scene, 2, 'call that spot m');
  const tSim = wf(scene, 3, 'triangles'), tShare = wf(scene, 3, 'share that angle'), tRight = wf(scene, 3, 'right angle');
  const t5 = wf(scene, 5, 'fifty two'), tTw = wf(scene, 6, 'twice'), t104 = wf(scene, 6, "it's"), t52 = wf(scene, 6, 'fifty two'), tC = wf(scene, 6, 'choice c');
  const e = (t: number, n = 8) => ease(f, t, n);
  const pull = e(tSim + 20, 14);
  const gone = e(wf(scene, 5, 'eight times') - 4, 10);
  const ans = e(t52, 8);
  const UP = (1 - gone) * pull;
  return (
    <>
      <EqS y={140} out={tSim} color={ORG} parts={[['\\angle BAC = \\angle BCA', tEq + 24]]} />
      <EqS y={250} out={tSim} color={ORG} parts={[['\\angle BCA = \\angle BDA', tCD + 30]]} />
      <EqS y={360} out={tSim} color={PNK} parts={[['AM = MC', tM + 14]]} />
      <EqS y={600} out={wf(scene, 5, 'eight times') - 4} parts={[['\\dfrac{AM}{AB} = \\dfrac{DF}{DB}', wf(scene, 4, 'a m over')], ['\\Rightarrow \\dfrac{AM}{8} = \\dfrac{6\\dfrac12}{10}', wf(scene, 4, 'six and a half')]]} />
      <EqS y={90} parts={[['AM = \\dfrac{8 \\times 6\\dfrac12}{10}', wf(scene, 5, 'eight times')], ['= \\dfrac{52}{10}', t5]]} />
      <EqS y={340} parts={[['AC = 2 \\times \\dfrac{52}{10}', tTw], ['= \\dfrac{104}{10}', t104], [`= ${col(OK, '\\dfrac{52}{5}')}`, t52]]} />
      <Chip x={880} y={600} start={tC} color={OK} size={50}>choice C</Chip>
      <Chime start={lineEnd(scene, 6)} />
      <Stage>
        <g opacity={UP}>
          <TriPull names={['A', 'M', 'B']} w={5.2} h={Math.sqrt(64 - 5.2 * 5.2)} hyp="8" base="AM = {?}" cx={1130} cy={284} s={30} fill="rgba(12,194,129,0.14)" />
          <TriPull names={['D', 'F', 'B']} w={6.5} h={Math.sqrt(100 - 6.5 * 6.5)} hyp="10" hc={INK} base="6\dfrac12" cx={1600} cy={284} s={30} fill="rgba(123,97,255,0.12)" />
          <Lbl p={[1365, 284]} text="↔" size={70} color={C.muted} />
        </g>
        <Base g={g} nums={{ BD: '10' }} bdSide={-1} under={<><Poly pts={[g.A, g.B, g.C]} fill="rgba(12,194,129,0.1)" stroke={GRN} o={win(f, tTri, wf(scene, 1, 'the angle'))} /><Poly pts={[g.B, g.A, M]} fill="rgba(12,194,129,0.2)" o={e(tShare) * (1 - e(wf(scene, 4, 'a m over'), 10))} /><Poly pts={[g.B, Fp, g.D]} fill="rgba(123,97,255,0.18)" o={e(tShare) * (1 - e(wf(scene, 4, 'a m over'), 10))} /></>} glow={{ AB: win(f, tCD, tCD + 50) }}>
          <AcLine g={g} label={ans > 0.5 ? '52/5' : '?'} lc={ans > 0.5 ? OK : PNK} />
          <Ticks a={g.A} b={g.B} n={2} color={GRN} o={e(tEq)} />
          <Ticks a={g.B} b={g.C} n={2} color={GRN} o={e(tEq)} />
          <Wedge v={g.A} a={g.B} b={g.C} r={70} color={ORG} o={e(tEq + 12)} fill={0.4} />
          <Wedge v={g.C} a={g.B} b={g.A} r={70} color={ORG} o={e(tEq + 24)} fill={0.4} />
          <Wedge v={g.D} a={g.A} b={g.B} r={96} color={ORG} o={e(tCD + 30)} fill={0.4} />
          <CArc g={g} a={g.A} b={g.B} color={GRN} w={13} o={win(f, tCD, tCD + 60)} />
          <Seg a={g.B} b={lerp(g.B, M, e(tM - 20, 12))} color={BLU} w={9} o={e(tM - 20, 6)} />
          <RightMark v={M} a={g.C} b={g.B} L={34} color={BLU} w={6} o={e(tM)} />
          <Dot p={M} o={e(tM)} r={13} />
          <Lbl p={add(M, [-42, 40])} text="M" o={e(tM)} />
          <Ticks a={g.A} b={M} n={1} color={PNK} o={e(tM + 14)} />
          <Ticks a={M} b={g.C} n={1} color={PNK} o={e(tM + 14)} />
          <Seg a={g.B} b={Fp} color={BLU} w={6} dash="8 8" o={0.45 * e(tRight)} />
          <Dot p={Fp} r={11} o={0.5 * e(tRight)} />
          <Lbl p={[Fp[0], Fp[1] + 40]} text="F" o={0.5 * e(tRight)} />
        </Base>
      </Stage>
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G;
  const t0 = wf(scene, 0, "ptolemy's"), tp = wf(scene, 0, 'four points');
  const tm = wf(scene, 1, 'multiply'), tOpp = wf(scene, 1, 'opposite sides'), tDiag = wf(scene, 1, 'diagonal times');
  const t3 = wf(scene, 3, 'fifty two');
  const ans = ease(f, t3, 8);
  const R = `${col(PNK, 'AC')} \\cdot ${col(INK, 'BD')} = ${col(GRN, 'AB')} \\cdot ${col(AMB, 'CD')} + ${col(GRN, 'BC')} \\cdot ${col(PUR, 'DA')}`;
  return (
    <>
      <Card x={880} y={108} w={1000} start={t0} size={60} border={PNK}>Ptolemy’s theorem</Card>
      <EqS y={255} parts={[[R, tm]]} />
      <EqS y={370} parts={[['AC \\times 10', wf(scene, 2, 'a c times')], ['= 8 \\times 4', wf(scene, 2, 'eight times four')], ['+ 8 \\times 9', wf(scene, 2, 'plus eight')]]} />
      <EqS y={480} parts={[['= 32', wf(scene, 3, 'thirty two')], ['+ 72', wf(scene, 3, 'plus seventy two', 0)], ['= 104', wf(scene, 3, 'one hundred four')]]} />
      <EqS y={600} parts={[['AC = \\dfrac{104}{10}', wf(scene, 3, 'divide')], [`= ${col(OK, '\\dfrac{52}{5}')}`, t3]]} />
      <Chime start={lineEnd(scene, 3)} />
      <Stage>
        <Base g={g} nums={{ BD: '10' }} bdSide={-1} glow={{ AB: win(f, tOpp, tOpp + 40), CD: win(f, tOpp, tOpp + 40), BC: win(f, tOpp + 40, tOpp + 80), DA: win(f, tOpp + 40, tOpp + 80), BD: win(f, tDiag, tDiag + 40) }}>
          <AcLine g={g} glow={win(f, tDiag + 20, tDiag + 60)} label={ans > 0.5 ? '52/5' : '?'} lc={ans > 0.5 ? OK : PNK} />
          {[g.A, g.B, g.C, g.D].map((p, k) => (
            <Ring key={k} p={p} t={lin(f, tp + 5 * k, tp + 30 + 5 * k)} color={PUR} />
          ))}
        </Base>
      </Stage>
    </>
  );
};

const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G;
  const m = g.m;
  const e = (t: number, n = 8) => ease(f, t, n);
  const tE = wf(scene, 0, 'cross at e');
  const tDAE = wf(scene, 1, 'triangle d a e'), tTeal = wf(scene, 2, 'angle at a');
  const tSim2 = wf(scene, 2, 'similar again'), tEq3 = wf(scene, 3, 'a e over'), t72 = wf(scene, 3, 'seventy two');
  const tDCE = wf(scene, 4, 'd c e'), tBlue = wf(scene, 4, 'the same way'), t32 = wf(scene, 4, 'thirty two');
  const tAdd = wf(scene, 5, 'add the pieces');
  const tPill = wf(scene, 6, 'pick');
  const o4 = e(tBlue);
  const pairA = win(f, tSim2, tDCE - 6);
  const pairB = e(tDCE + 20, 14) * (1 - e(tAdd - 4, 8));
  const t2: V[] = [m.D, m.B, m.C];
  const t1 = alignT([m.D, m.A, m.E], t2);
  const u2: V[] = [m.D, m.B, m.A];
  const u1 = alignT([m.D, m.C, m.E], u2);
  const aeL = lerp(g.A, g.E, 0.5);
  const R = `${col(TEAL, 'BC \\cdot DA')} + ${col(BLU, 'AB \\cdot CD')}`;
  return (
    <>
      <Card x={880} y={100} w={1000} start={4} out={tSim2 - 10} size={48}>True for ANY four points in order on a circle. Here we check our shape.</Card>
      <EqS y={490} out={tDCE - 6} parts={[['\\dfrac{AE}{BC} = \\dfrac{DA}{DB}', tEq3]]} />
      <EqS y={690} out={tDCE - 6} parts={[['AE \\times BD = 8 \\times 9', wf(scene, 3, 'so a e')], [`= ${col(TEAL, '72')}`, t72]]} />
      <EqS y={490} parts={[['\\dfrac{CE}{AB} = \\dfrac{CD}{DB}', wf(scene, 4, 'the same way')]]} out={tAdd - 4} />
      <EqS y={690} parts={[['CE \\times BD = 8 \\times 4', wf(scene, 4, 'c e times')], [`= ${col(BLU, '32')}`, t32]]} out={tAdd - 4} />
      <EqS y={160} parts={[[`AC \\cdot BD = ${R}`, tAdd + 24]]} />
      <EqS y={280} parts={[[`AC \\times BD = ${col(TEAL, '72')} + ${col(BLU, '32')}`, tAdd]]} />
      <Card x={880} y={430} w={1000} start={tPill} size={48} border={PNK}>4 points on a circle + sides + one diagonal → Ptolemy</Card>
      <Stage>
        <g opacity={pairA}>
          <Pull pts={t1} names={['D', 'A', 'E']} cx={1140} cy={300} s={26} fill="rgba(20,184,166,0.12)" marks={[{ at: 0, color: ORG }, { at: 1, color: TEAL }]} />
          <Pull pts={t2} names={['D', 'B', 'C']} cx={1600} cy={300} s={26} marks={[{ at: 0, color: ORG }, { at: 1, color: TEAL }]} />
          <Lbl p={[1370, 300]} text="↔" size={70} color={C.muted} />
        </g>
        <g opacity={pairB}>
          <Pull pts={u1} names={['D', 'C', 'E']} cx={1140} cy={300} s={26} fill="rgba(60,131,246,0.14)" marks={[{ at: 0, color: ORG }, { at: 1, color: BLU }]} />
          <Pull pts={u2} names={['D', 'B', 'A']} cx={1600} cy={300} s={26} marks={[{ at: 0, color: ORG }, { at: 1, color: BLU }]} />
          <Lbl p={[1370, 300]} text="↔" size={70} color={C.muted} />
        </g>
        <Base g={g} nums={{ BD: '10' }} bdSide={-1} under={<><Poly pts={[g.D, g.A, g.E]} fill="rgba(20,184,166,0.2)" o={win(f, tDAE, tDCE - 6)} /><Poly pts={[g.D, g.B, g.C]} fill="none" stroke={TEAL} o={win(f, tDAE + 10, tDCE - 6)} /><Poly pts={[g.D, g.C, g.E]} fill="rgba(60,131,246,0.2)" o={win(f, tDCE, tAdd - 4)} /><Poly pts={[g.D, g.B, g.A]} fill="none" stroke={BLU} o={win(f, tDCE + 10, tAdd - 4)} /></>}>
          <Seg a={g.A} b={g.E} color={PNK} w={11} />
          <Seg a={g.E} b={g.C} color={PNK2} w={11} />
          <Seg a={g.A} b={g.E} color={TEAL} w={24} o={0.45 * Math.max(win(f, t72, t72 + 60), win(f, tAdd, tAdd + 150))} />
          <Seg a={g.E} b={g.C} color={BLU} w={24} o={0.45 * Math.max(win(f, t32, t32 + 60), win(f, tAdd, tAdd + 150))} />
          <Dot p={g.E} r={13} o={e(tE)} />
          <Lbl p={add(g.E, [-72, -20])} text="E" o={e(tE)} />
          <Lbl p={add(aeL, [-6, 44])} text="AE" size={48} color={PNK} o={e(tE + 20)} />
          <Wedge v={g.D} a={g.A} b={g.B} r={96} color={ORG} o={e(tDAE + 6)} fill={0.4} />
          <Wedge v={g.D} a={g.B} b={g.C} r={96} color={ORG} o={e(tDAE + 14)} fill={0.4} />
          <Wedge v={g.A} a={g.D} b={g.C} r={70} color={TEAL} o={e(tTeal) * (1 - o4)} fill={0.4} />
          <Wedge v={g.B} a={g.D} b={g.C} r={70} color={TEAL} o={e(tTeal + 12) * (1 - o4)} fill={0.4} />
          <Wedge v={g.C} a={g.D} b={g.A} r={70} color={BLU} o={o4 * (1 - e(tAdd, 8))} fill={0.4} />
          <Wedge v={g.B} a={g.D} b={g.A} r={70} color={BLU} o={o4 * (1 - e(tAdd, 8))} fill={0.4} />
          <Lbl p={add(lerp(g.E, g.C, 0.42), [8, 50])} text="CE" size={48} color={PNK2} o={e(tE + 20)} />
        </Base>
      </Stage>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; strike: number; out: number; h?: number; children: React.ReactNode }> = ({ y, start, strike, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const p = ease(f, strike, 14);
  const o = (s.opacity as number) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 880, top: y, width: 'max-content', boxSizing: 'border-box', border: `7px solid ${RED}`, background: C.card, borderRadius: 28, padding: '10px 26px', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18, fontSize: 52, fontWeight: 900, transform: s.transform, opacity: o }}>
      {children}
      {p > 0 && <div style={{ position: 'absolute', left: -12, top: '50%', height: 10, width: `calc(${p * 100}% + 24px)`, marginTop: -5, background: RED, borderRadius: 5, transform: 'rotate(-2deg)', transformOrigin: 'left center' }} />}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G;
  const M = mid(g.A, g.C);
  const s = (i: number) => scene.lines[i].from;
  const eN = (i: number) => scene.lines[i].from + scene.lines[i].frames;
  const r = (x: string) => `\\textcolor{#ef4343}{${x}}`;
  const tA = wf(scene, 0, 'a m'), tHalf = wf(scene, 0, 'half');
  const tRd = wf(scene, 1, 'rounded'), tUp = wf(scene, 2, 'rounded');
  const tKeep = wf(scene, 2, 'keep'), tE5 = wf(scene, 3, 'divided by five'), tE10 = wf(scene, 3, 'not by ten');
  const braceN = f < tUp ? '6' : '7';
  const o1 = s(1) - 6, o2 = s(2) - 6, o3 = s(3) - 6;
  return (
    <>
      <TrapCard y={110} start={s(0) + 4} strike={tHalf + 24} out={o1}>
        <span>A</span>
        <Tex tex={'AC = \\dfrac{26}{5}'} size={56} />
      </TrapCard>
      <EqS y={310} parts={[['AM = \\dfrac{52}{10} = \\dfrac{26}{5}', tA]]} out={o1} />
      <Eq x={880} y={470} start={tHalf} size={56} color={RED} tex={'\\text{only half of } AC'} out={o1} />
      <TrapCard y={110} start={s(1) + 4} strike={tRd + 24} out={o2}>
        <span>B</span>
        <Tex tex={'AC = \\dfrac{48}{5}'} size={56} />
      </TrapCard>
      <EqS y={310} parts={[[`DF = 4 + ${r('2')} = 6`, tRd]]} out={o2} />
      <EqS y={430} parts={[['2 \\times \\dfrac{8 \\times 6}{10} = \\dfrac{96}{10} = \\dfrac{48}{5}', tRd + 20]]} out={o2} />
      <TrapCard y={110} start={s(2) + 4} strike={tUp + 24} out={o3}>
        <span>D</span>
        <Tex tex={'AC = \\dfrac{56}{5}'} size={56} />
      </TrapCard>
      <EqS y={310} parts={[[`DF = 4 + ${r('3')} = 7`, tUp]]} out={o3} />
      <EqS y={430} parts={[['2 \\times \\dfrac{8 \\times 7}{10} = \\dfrac{112}{10} = \\dfrac{56}{5}', tUp + 20]]} out={o3} />
      <Eq x={880} y={600} start={tKeep} size={64} color={OK} tex={'\\text{keep the half: } 2\\dfrac12'} out={o3} />
      <TrapCard y={110} start={s(3) + 4} strike={tE10 + 10} out={eN(3) + 1000}>
        <span>E</span>
        <Tex tex={'AC = \\dfrac{104}{5}'} size={56} />
      </TrapCard>
      <EqS y={310} parts={[[`104 \\div ${r('5')}`, tE5]]} />
      <EqS y={310} x={1330} parts={[['104 \\div 10', tE10]]} color={OK} />
      <Card x={880} y={480} w={1000} start={tE10 + 20} size={50}>{T('A \\to B \\to C', 50)} is only {T('8 + 8 = 16', 50)}, and {T('\\dfrac{104}{5}', 50)} is more than 20</Card>
      <Stage>
        <Base g={g} nums={{ BD: '10' }} bdSide={-1}>
          <AcLine g={g} label="" />
          <Seg a={g.A} b={M} color={PNK} w={22} o={win(f, tA, s(1))} />
          <Dot p={M} o={win(f, tA, s(1))} r={13} />
          <Lbl p={add(M, [-42, 40])} text="M" o={win(f, tA, s(1))} />
          <Dot p={g.F} o={Math.max(win(f, tRd, o2), win(f, tUp, o3))} r={13} />
          <Lbl p={[g.F[0], g.F[1] + 40]} text="F" o={Math.max(win(f, tRd, o2), win(f, tUp, o3))} />
          <Brace a={g.F} b={g.D} y={755} color={RED} o={Math.max(win(f, tRd, o2), win(f, tUp, o3))} />
          <Lbl p={[mid(g.F, g.D)[0], 806]} text={braceN} color={RED} o={Math.max(win(f, tRd, o2), win(f, tUp, o3))} />
        </Base>
      </Stage>
    </>
  );
};

const VFig: React.FC<{ nums?: Partial<Record<Side, string>>; lo?: Partial<Record<Side, number>>; so?: Partial<Record<Side, number>>; folded?: number; under?: React.ReactNode; children?: React.ReactNode }> = ({ nums, lo, so, folded, under, children }) => (
  <Base g={GV} under={under} nums={{ AB: '6', BC: '6', CD: '5', DA: '9', BD: '?', ...nums }} lo={{ BD: 0, ...lo }} so={{ BD: 0, ...so }} folded={folded}>
    {children}
  </Base>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = [wf(scene, 0, 'a b'), wf(scene, 1, 'c d'), wf(scene, 1, 'd a'), wf(scene, 1, 'a c')];
  return (
    <>
      <Card x={880} y={110} w={1000} start={5} size={48}>
        {T('ABCD')} is inscribed in a circle. <span style={{ whiteSpace: 'nowrap' }}><Mark on={w[0]}>{T('AB = BC = 6')}</Mark></span>, <span style={{ whiteSpace: 'nowrap' }}><Mark on={w[1]}>{T('CD = 5')}</Mark></span>, <span style={{ whiteSpace: 'nowrap' }}><Mark on={w[2]}>{T('DA = 9')}</Mark></span>. What is{' '}
        <Mark on={w[3]}>{T('AC')}</Mark>?
      </Card>
      <Stage>
        <VFig lo={{ AB: ease(f, w[0], 8), BC: ease(f, w[0] + 12, 8), CD: ease(f, w[1], 8), DA: ease(f, w[2], 8) }}>
          <AcLine g={GV} dash o={0.8} lo={ease(f, w[3], 8)} />
        </VFig>
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 880, top: 110, width: 1000, fontSize: 50, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, 6) }}>
        {T('AB = BC = 6', 50)}, {T('CD = 5', 50)}, {T('DA = 9', 50)}. What is {T('AC', 50)}?
      </div>
      <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
      <Stage>
        <VFig>
          <AcLine g={GV} dash o={0.8} />
        </VFig>
      </Stage>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = GV;
  const e = (t: number, n = 8) => ease(f, t, n);
  const un = e(wf(scene, 3, 'now ptolemy'), 24);
  const p = lin(f, c(0, 0.2), c(0, 0.85)) * (1 - un);
  const fo = e(c(0, 0.15), 8) * (1 - un);
  const LY = 706;
  const tF = wf(scene, 1, 'half of that');
  const fF = e(tF, 10);
  const hh = e(wf(scene, 2, 'then h'), 10);
  const t9 = wf(scene, 2, 'b d is nine');
  const ans = e(t9, 8);
  const ac = lin(f, wf(scene, 3, 'now ptolemy'), wf(scene, 3, 'now ptolemy', 0, 24));
  const tL = e(wf(scene, 0, 'five from d'), 8);
  const outAt = wf(scene, 3, 'now ptolemy') - 4;
  const keep = (1 - un);
  return (
    <>
      <EqS y={95} out={outAt} parts={[[`${col(PUR, '9')} - ${col(AMB, '5')}`, wf(scene, 0, 'five from d')], ['= 4', wf(scene, 0, 'so four')]]} />
      <EqS y={190} out={outAt} parts={[['4 \\div 2', tF], ['= 2', wf(scene, 1, 'is two', 0)]]} />
      <EqS y={285} out={outAt} parts={[[`DF = ${col(AMB, '5')}`, wf(scene, 1, 'from d to f')], ['+ 2', wf(scene, 1, 'plus', 0)], [`= ${col(TEAL, '7')}`, wf(scene, 1, 'seven')]]} />
      <EqS y={380} out={outAt} parts={[['h^2 = 6^2 - 2^2', wf(scene, 2, 'then h')], ['= 36 - 4', wf(scene, 2, 'thirty six')], ['= 32', wf(scene, 2, 'thirty two')]]} />
      <EqS y={475} out={outAt} parts={[['BD^2 = 32 + 7^2', wf(scene, 2, 'add seven')], ['= 32 + 49', wf(scene, 2, 'add seven', 0, 30)], ['= 81', wf(scene, 2, 'eighty one')]]} />
      <EqS y={575} x={880} size={64} out={outAt} parts={[['BD = 9', t9]]} />
      <EqS y={100} x={880} size={64} parts={[['BD = 9', outAt + 4]]} />
      <EqS y={240} parts={[[`AC \\times 9 = 6 \\times 5 + 6 \\times 9`, wf(scene, 3, 'a c times')]]} />
      <EqS y={350} parts={[['= 30 + 54', wf(scene, 3, "that's eighty four", 0, -40)], ['= 84', wf(scene, 3, 'eighty four')]]} />
      <EqS y={470} parts={[['AC = \\dfrac{84}{9}', wf(scene, 4, 'divide')], [`= ${col(OK, '\\dfrac{28}{3}')}`, wf(scene, 4, 'twenty eight')]]} />
      <Chime start={lineEnd(scene, 4)} />
      <Stage>
        <VFig under={<Poly pts={[g.B, g.F, g.P]} fill="rgba(60,131,246,0.2)" o={win(f, c(2, 0.05), c(3, 0))} />} folded={fo} lo={{ DA: un }} so={{ BD: 1 }}>
          <FoldLayer g={g} p={p} fill={(1 - e(c(1, 0), 10)) * keep} o={fo > 0 || un < 1 ? 1 : 0} />
          <g opacity={keep}>
            <Seg a={g.B} b={g.P} color={GRN} w={11} o={e(c(0, 0.9), 8)} />
            <Seg a={g.D} b={g.P} color={AMB} w={15} o={e(c(0, 0.9), 8)} />
            <Seg a={g.P} b={g.A} color={PUR} w={15} o={e(c(0, 0.9), 8)} />
            <Dot p={g.P} r={13} o={e(c(0, 0.9), 8)} />
            <Lbl p={[g.P[0], g.P[1] + 40]} text="P" o={e(c(0, 0.9), 8)} />
            <Lbl p={[mid(g.D, g.P)[0], LY]} text="5" color={AMB} o={tL} />
            <Lbl p={[mid(g.P, g.A)[0], LY]} text="4" color={PUR} o={tL * (1 - fF)} />
            <Seg a={g.B} b={lerp(g.B, g.F, fF)} color={BLU} w={9} o={fF} />
            <RightMark v={g.F} a={g.A} b={g.B} L={34} color={BLU} o={fF} w={6} />
            <Dot p={g.F} r={13} o={fF} />
            <Lbl p={[g.F[0], g.F[1] + 40]} text="F" o={fF} />
            <Lbl p={add(lerp(g.B, g.F, 0.7), [40, 0])} text="h" color={BLU} size={58} o={hh} />
            <Ticks a={g.A} b={g.B} n={2} color={GRN} o={hh} />
            <Ticks a={g.B} b={g.P} n={2} color={GRN} o={hh} />
            <Lbl p={[mid(g.A, g.F)[0], LY]} text="2" color={PUR} o={fF} />
            <Lbl p={[mid(g.F, g.P)[0], LY]} text="2" color={PUR} o={fF} />
            <Brace a={g.A} b={g.D} y={750} color={PUR} o={e(c(0, 0.15), 8) * (1 - e(tF, 8))} />
            <Lbl p={[mid(g.A, g.D)[0], 795]} text="9" color={PUR} o={e(c(0, 0.15), 8) * (1 - e(tF, 8))} />
            <Brace a={g.F} b={g.D} y={750} color={TEAL} o={e(wf(scene, 1, 'seven'), 10)} />
            <Lbl p={[mid(g.F, g.D)[0], 795]} text="7" color={TEAL} o={e(wf(scene, 1, 'seven'), 10)} />
          </g>
          <Lbl p={add(lerp(g.B, g.D, 0.75), [38, -46])} text="9" size={64} o={ans} />
          <AcLine g={g} p={ac} o={ac > 0 ? 1 : 0} lo={ac >= 1 ? ease(f, wf(scene, 3, 'now ptolemy', 0, 20), 8) : 0} label={e(wf(scene, 4, 'twenty eight'), 8) > 0.5 ? '28/3' : '?'} lc={e(wf(scene, 4, 'twenty eight'), 8) > 0.5 ? OK : PNK} />
        </VFig>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const tBD = wf(scene, 1, 'one diagonal'), tAC = wf(scene, 1, "ptolemy's");
  const loop = (() => {
    const t = lin(f, c(0, 0.45), c(0, 0.95));
    return t < 0.5 ? t * 2 : 2 - t * 2;
  })();
  return (
    <>
      <Card x={880} y={110} w={1000} start={c(0, 0.05)} size={50} border={GRN}>equal sides {T('AB = BC', 50)} → equal angles at {T('D', 50)} → fold</Card>
      <Card x={880} y={330} w={1000} start={tBD} size={50} border={INK}>find one diagonal first: {T('BD', 50)}</Card>
      <Card x={880} y={460} w={1000} start={tAC} size={50} border={PNK}>Ptolemy gives the other: {T('AC', 50)}</Card>
      <Eq x={880} y={620} start={tAC + 20} size={56} tex={`${col(PNK, 'AC')} \\cdot ${col(INK, 'BD')} = AB \\cdot CD + BC \\cdot DA`} />
      <Stage>
        <Base g={g} nums={{ BD: '10' }} bdSide={-1} so={{ BD: ease(f, tBD, 8) }} lo={{ BD: ease(f, tBD, 8) }} glow={{ AB: win(f, c(0, 0.1), c(0, 0.9)), BC: win(f, c(0, 0.1), c(0, 0.9)), BD: win(f, tBD, tBD + 40) }}>
          <FoldLayer g={g} p={loop} fill={ease(f, c(0, 0.4), 10) * (1 - ease(f, c(0, 0.95), 8))} o={ease(f, c(0, 0.4), 10) * (1 - ease(f, c(0, 0.95), 8))} />
          <Wedge v={g.D} a={g.A} b={g.B} r={96} color={ORG} o={ease(f, c(0, 0.25), 10) * (1 - ease(f, tBD, 8))} fill={0.3} />
          <Wedge v={g.D} a={g.B} b={g.C} r={96} color={ORG} o={ease(f, c(0, 0.25), 10) * (1 - ease(f, tBD, 8))} fill={0.3} />
          <AcLine g={g} o={ease(f, tAC, 8)} glow={win(f, tAC, tAC + 40)} label="" />
        </Base>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-angles': Angles,
  'sol1-fold': FoldScene,
  'sol1-height': Height,
  'sol1-solve': Solve,
  'sol1-match': Match,
  'sol2-rule': Rule,
  'sol2-why': Why,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "How Far Across?", the circle and quadrilateral with 8, 8, 4, 9 and AC as "?". No BD, no fold, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Far', <span key="a" style={{ color: RED }}>Across?</span>]}>
    <svg viewBox="100 110 720 640" style={{ width: '100%', height: '100%' }}>
      <Base g={G} {...NOBD}>
        <AcLine g={G} w={14} />
      </Base>
    </svg>
  </ThumbFrame>
);
