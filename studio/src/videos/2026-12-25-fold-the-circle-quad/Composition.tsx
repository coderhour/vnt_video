import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-fold-the-circle-quad';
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
const G = mk(6, 4, 7, 195, 594, 70);
const GV = mk(7, 4, 8, 160, 612, 62);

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
  down?: number; // push the "7"-style DA label down (px)
  under?: React.ReactNode; // painted over the circle, under the sides (triangle tints)
  children?: React.ReactNode;
};
const lblPos = (g: Fig, s: Side, down = 0): Pt => {
  const cen: Pt = [(g.A[0] + g.B[0] + g.C[0] + g.D[0]) / 4, (g.A[1] + g.B[1] + g.C[1] + g.D[1]) / 4];
  const a = g[ENDS[s][0]], b = g[ENDS[s][1]], m = mid(a, b);
  if (s === 'DA') return [m[0], m[1] + 56 + down];
  if (s === 'BD') {
    let n = unit(perp(sub(b, a)));
    if (dot(n, sub(g.A, m)) < 0) n = mul(n, -1);
    return add(m, mul(n, 58));
  }
  return add(m, mul(unit(sub(m, cen)), 54));
};
const Base: React.FC<Props> = ({ g, nums = {}, lo = {}, so = {}, glow = {}, dash = [], vo = 1, bdc = INK, folded = 0, circ = 1, down = 0, under, children }) => {
  const cen: Pt = [(g.A[0] + g.B[0] + g.C[0] + g.D[0]) / 4, (g.A[1] + g.B[1] + g.C[1] + g.D[1]) / 4];
  const nm: Record<Side, string> = { AB: '6', BC: '6', CD: '4', DA: '7', BD: '?', ...nums };
  const sides: Side[] = ['AB', 'BC', 'CD', 'DA', 'BD'];
  const lp = (s: Side): Pt => lblPos(g, s, down);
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
        <Lbl key={k} p={vl(g[k])} text={k} size={54} o={vo} color={INK} />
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
const HF = '1\\dfrac12'; // 1 and a half (panel rows)
const FF = '5\\dfrac12';
const HFs = '1\\tfrac12'; // figure labels (shorter)
const FFs = '5\\tfrac12';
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
const CHT = ['2\\sqrt{13}', '2\\sqrt{15}', '8', '6\\sqrt{2}', '\\sqrt{85}'];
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

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sq = win(f, c(1, 0.1), c(1, 0.8)) * (0.6 + 0.4 * Math.sin(f / 4));
  return (
    <>
      <Stage>
        <Base g={G}>
          <TexL p={[1200, 350]} tex={'\\sqrt{85}\\,?'} color={RED} size={120} o={ease(f, c(0, 0.3), 10) * (1 - 0.4 * ease(f, c(0, 0.7), 10))} />
          <Seg a={[1060, 395]} b={lerp([1060, 395], [1345, 305], ease(f, c(0, 0.7), 12))} color={RED} w={10} o={ease(f, c(0, 0.7), 4)} />
          <RightMark v={G.A} a={G.D} b={G.B} color={RED} dash o={sq} />
          <Lbl p={add(G.A, [78, -86])} text="?" color={RED} size={64} o={sq} />
        </Base>
      </Stage>
    </>
  );
};

const PROMPT = (c: (i: number, t?: number) => number) => (
  <>
    In the figure, quadrilateral {T('ABCD')} is inscribed in a circle with <Mark on={c(1, 0.05)}>{T('AB = BC = 6')}</Mark>, <Mark on={c(1, 0.5)}>{T('CD = 4')}</Mark> and{' '}
    <Mark on={c(1, 0.7)}>{T('DA = 7')}</Mark>. What is <Mark on={c(2, 0.1)}>{T('BD')}</Mark>?
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pr = (k: number) => lin(f, c(0, 0.45 + 0.08 * k), c(0, 0.75 + 0.08 * k));
  return (
    <>
      <Card y={120} start={4} size={46}>{PROMPT(c)}</Card>
      <Chs y={470} start={(i) => 14 + i * 5} />
      <Stage>
        <Base g={G} glow={{ AB: win(f, c(1, 0.05), c(1, 0.4)), BC: win(f, c(1, 0.3), c(1, 0.55)), CD: win(f, c(1, 0.45), c(1, 0.7)), DA: win(f, c(1, 0.65), c(2, 0)), BD: win(f, c(2, 0.05), c(3, 0)) }}>
          {[G.A, G.B, G.C, G.D].map((p, k) => (
            <g key={k}>
              <Dot p={p} color={PUR} o={ease(f, c(0, 0.4 + 0.08 * k), 6)} r={14} />
              <Ring p={p} t={pr(k)} color={PUR} />
            </g>
          ))}
        </Base>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const a1 = ease(f, c(0, 0.2), 14);
  const b1 = ease(f, c(1, 0.1), 10);
  return (
    <>
      <Chip x={900} y={150} start={c(0, 0.25)} color={PUR}>triangle {T('ABD', 44)}</Chip>
      <Chip x={900} y={250} start={c(0, 0.55)} color={AMB}>triangle {T('BCD', 44)}</Chip>
      <Card y={400} start={c(1, 0.3)} border={GRN} size={50}>twin sides: {T('AB = BC = 6', 50)}</Card>
      <Stage>
        <Base g={G} under={<><Poly pts={[G.A, G.B, G.D]} fill="rgba(123,97,255,0.16)" o={a1} /><Poly pts={[G.B, G.C, G.D]} fill="rgba(245,159,10,0.2)" o={a1} /></>} glow={{ AB: win(f, c(1, 0.1), c(1, 0.9)), BC: win(f, c(1, 0.1), c(1, 0.9)) }}>
          <Ticks a={G.A} b={G.B} n={2} color={GRN} o={b1} />
          <Ticks a={G.B} b={G.C} n={2} color={GRN} o={b1} />
          <Ring p={G.B} t={lin(f, c(1, 0.45), c(1, 0.75))} color={GRN} />
        </Base>
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 900, top: 100, width: 980, fontSize: 52, fontWeight: 800, ...fadeUp(f, 6) }}>What is {T('BD', 52)}?</div>
      <Chs y={200} start={(i) => 10 + i * 5} size={50} />
      <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
      <Stage>
        <Base g={G} />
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
      <Chip x={900} y={140} start={c(0, 0.3)} color={wc1 === '#9aa1b0' ? '#9aa1b0' : wc1}>{T('\\angle ADB', 48)}</Chip>
      <Chip x={900} y={240} start={c(0, 0.6)} color={wc2 === '#9aa1b0' ? '#9aa1b0' : wc2}>{T('\\angle BDC', 48)}</Chip>
      <Card y={380} start={c(3, 0.1)} size={48}>angle on the circle = ½ × its arc</Card>
      <Eq y={520} start={c(3, 0.62)} size={66} tex={'\\angle ADB = \\angle BDC'} color={ORG} />
      <Stage>
        <Base g={G} under={<><Poly pts={[D, A, B]} fill="rgba(123,97,255,0.13)" o={win(f, c(1, 0.12), c(1, 0.5))} /><Poly pts={[D, B, Cc]} fill="rgba(60,131,246,0.13)" o={win(f, c(1, 0.52), c(2, 0))} /></>} glow={{ AB: win(f, c(1, 0.12), c(1, 0.5)), BC: win(f, c(1, 0.52), c(2, 0)) }}>
          <CArc g={G} a={A} b={B} color={GRN} o={ease(f, c(2, 0.15), 12)} />
          <CArc g={G} a={B} b={Cc} color={GRN} o={ease(f, c(2, 0.25), 12)} />
          <Tag p={[650, 100]} text="equal arcs" bg={GRN} size={42} o={ease(f, c(2, 0.4), 10)} />
          <Wedge v={D} a={A} b={B} r={110} color={wc1} o={ease(f, c(0, 0.3), 8)} />
          <Wedge v={D} a={B} b={Cc} r={110} color={wc2} o={ease(f, c(0, 0.6), 8)} />
          <ArcMark v={D} a={A} b={B} r={134} color={ORG} o={k3} />
          <ArcMark v={D} a={B} b={Cc} r={134} color={ORG} o={k3} />
        </Base>
      </Stage>
    </>
  );
};

/** State shared by the scenes that follow the fold: segment labels under AD, P and F. */
const FoldScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const p = lin(f, c(0, 0.4), c(1, 0.85));
  const foldedO = ease(f, c(0, 0.3), 8);
  const land = ease(f, c(1, 0.85), 8);
  const LY = 700;
  const dp = ease(f, c(2, 0.4), 10), pa = ease(f, c(3, 0.3), 10), bp = ease(f, c(4, 0.15), 10);
  const lowStart = ease(f, c(2, 0), 10);
  return (
    <>
      <Card y={120} start={c(0, 0.3)} size={46}>Flip triangle {T('BCD', 46)} over the crease {T('BD', 46)}</Card>
      <Card y={225} start={c(1, 0.5)} size={46} border={ORG}>angles match: {T('DC', 46)} lands on {T('DA', 46)}</Card>
      <Eq y={350} start={c(2, 0.45)} size={56} tex={`${col(AMB, 'DP = 4')}`} />
      <Eq y={450} start={c(3, 0.1)} size={56} tex={`${col(PUR, '7')} - ${col(AMB, '4')} = 3`} />
      <Eq y={560} start={c(4, 0.1)} size={56} tex={`${col(GRN, 'BP')} = ${col(GRN, 'BC = 6')}`} />
      <Card y={680} w={760} start={c(4, 0.55)} size={46} border={GRN}>triangle {T('ABP', 46)} is isosceles</Card>
      <Stage>
        <Base g={g} under={<><Poly pts={[g.A, g.B, g.P]} fill="rgba(12,194,129,0.17)" o={ease(f, c(4, 0.35), 12)} /></>} folded={foldedO} glow={{ DA: win(f, c(1, 0.5), c(2, 0)) }} lo={{ DA: 1 - lowStart }} so={{ BD: 1 }}>
          <FoldLayer g={g} p={p} fill={1 - ease(f, c(4, 0.5), 14)} />
          <Seg a={g.B} b={g.D} color={INK} w={11} dash="14 10" o={foldedO * (1 - land) * 0.0 + (1 - land) * foldedO} />
          {/* wedges that coincide */}
          <Wedge v={g.D} a={g.A} b={g.B} r={96} color={ORG} o={ease(f, c(1, 0.3), 10)} fill={0.3} />
          <ArcMark v={g.D} a={foldC(g, p)} b={g.B} r={122} color={ORG} o={ease(f, c(1, 0.3), 10)} />
          <Ticks a={g.A} b={g.B} n={2} color={GRN} o={bp} />
          <Ticks a={g.B} b={g.P} n={2} color={GRN} o={bp} />
        </Base>
        {/* DP, PA, BP */}
        <Seg a={g.D} b={lerp(g.D, g.P, dp)} color={AMB} w={15} o={dp} />
        <Seg a={g.P} b={lerp(g.P, g.A, pa)} color={PUR} w={15} o={pa} />
        <Seg a={g.B} b={g.P} color={GRN} w={11} o={bp * land} />
        <Dot p={g.P} color={INK} o={ease(f, c(2, 0.15), 8)} r={13} />
        <Lbl p={[g.P[0], g.P[1] + 40]} text="P" o={ease(f, c(2, 0.15), 8)} />
        <Lbl p={[mid(g.D, g.P)[0], LY]} text="4" color={AMB} o={dp} />
        <Lbl p={[mid(g.P, g.A)[0], LY]} text="3" color={PUR} o={pa} />
        <Lbl p={add(mid(g.B, g.P), [48, -6])} text="6" color={GRN} o={bp} />
        <Brace a={g.A} b={g.D} y={755} color={PUR} o={lowStart} />
        <Lbl p={[mid(g.A, g.D)[0], 805]} text="7" color={PUR} o={lowStart} />
      </Stage>
    </>
  );
};

/** After the fold: P, F, h, the 1½ / 4 / 5½ labels. `s` selects scene look. */
const AfterFold: React.FC<{ g: Fig; f: number; fc: (i: number, t?: number) => number; mode: 'height' | 'solve' }> = ({ g, f, fc, mode }) => {
  const LY = 700;
  const bf = mode === 'height' ? ease(f, fc(0, 0.5), 14) : 1;
  const fo = mode === 'height' ? ease(f, fc(0, 0.75), 8) : 1;
  const half = mode === 'height' ? ease(f, fc(1, 0.2), 10) : 1;
  const hb = mode === 'height' ? ease(f, fc(1, 0.6), 10) : 1;
  return (
    <>
      <Poly pts={[g.A, g.B, g.P]} fill="rgba(12,194,129,0.14)" />
      <Seg a={g.D} b={g.P} color={AMB} w={15} />
      <Seg a={g.P} b={g.A} color={PUR} w={15} />
      <Seg a={g.B} b={g.P} color={GRN} w={11} />
      <Seg a={g.B} b={lerp(g.B, g.F, bf)} color={BLU} w={9} />
      <RightMark v={g.F} a={g.A} b={g.B} L={34} color={BLU} o={fo} w={6} />
      <Dot p={g.P} o={1} r={13} />
      <Dot p={g.F} o={fo} r={13} />
      <Lbl p={[g.P[0], g.P[1] + 40]} text="P" />
      <Lbl p={[g.F[0], g.F[1] + 40]} text="F" o={fo} />
      <Lbl p={[mid(g.D, g.P)[0], LY]} text="4" color={AMB} />
      <Ticks a={g.A} b={g.F} n={1} color={PUR} o={half} />
      <Ticks a={g.F} b={g.P} n={1} color={PUR} o={half} />
      <TexL p={[mid(g.A, g.F)[0], LY]} tex={HFs} color={PUR} size={52} o={half} w={160} />
      <TexL p={[mid(g.F, g.P)[0], LY]} tex={HFs} color={PUR} size={52} o={half} w={160} />
      <Brace a={g.F} b={g.D} y={755} color={TEAL} o={hb} />
      <TexL p={[mid(g.F, g.D)[0], 806]} tex={FFs} color={TEAL} size={56} o={hb} w={200} />
    </>
  );
};

const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  return (
    <>
      <Card y={130} start={c(0, 0.3)} size={42}>height from {T('B', 42)}: lands in the middle of {T('AP', 42)}</Card>
      <Eq y={320} start={c(1, 0.1)} size={58} tex={`3 \\div 2 = ${col(PUR, HF)}`} />
      <Eq y={470} start={c(1, 0.6)} size={58} tex={`DF = ${col(AMB, '4')} + ${col(PUR, HF)} = ${col(TEAL, FF)}`} />
      <Stage>
        <Base g={g} folded={1} lo={{ DA: 0 }}>
          <AfterFold g={g} f={f} fc={c} mode="height" />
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
  const ans = ease(f, c(6, 0.58), 8);
  return (
    <>
      <Eq y={80} start={c(1, 0.15)} size={48} tex={`h^2 = 6^2 - \\left(${HF}\\right)^2`} />
      <Eq y={215} start={c(2, 0.15)} size={48} tex={`BD^2 = h^2 + \\left(${FF}\\right)^2`} />
      <Eq y={365} start={c(3, 0.2)} size={48} tex={`BD^2 = 6^2 + \\left(${FF}\\right)^2 - \\left(${HF}\\right)^2`} />
      <Eq y={510} start={c(4, 0.2)} size={48} tex={`\\left(${FF} + ${HF}\\right)\\left(${FF} - ${HF}\\right) = ${col(PUR, '7')} \\times ${col(AMB, '4')}`} />
      <Eq y={655} start={c(5, 0.1)} size={50} tex={`7 \\times 4 = 28`} />
      <Eq y={720} start={c(5, 0.55)} size={50} tex={`BD^2 = 36 + 28 = 64`} />
      <Eq y={780} start={c(6, 0.58)} size={64} tex={`BD = ${col(OK, '8')}`} />
      <Chip x={1330} y={790} start={c(6, 0.62)} color={OK} size={46}>choice C</Chip>
      <Chime start={scene.from * 0 + c(6, 0.92)} />
      <Stage>
        <Base g={g} under={<><Poly pts={[g.B, g.F, g.P]} fill="rgba(60,131,246,0.2)" o={Math.max(small, t0a)} /><Poly pts={[g.B, g.F, g.D]} fill="rgba(123,97,255,0.14)" o={Math.max(big, t0b)} /></>} folded={1} lo={{ DA: 0 }} nums={{ BD: ans > 0.5 ? '8' : '?' }} bdc={ans > 0.5 ? OK : INK}>
          <AfterFold g={g} f={f} fc={c} mode="solve" />
          <Lbl p={add(lerp(g.B, g.F, 0.7), [36, 0])} text="h" color={BLU} size={58} o={ease(f, c(0, 0.2), 8)} />
        </Base>
      </Stage>
    </>
  );
};

const Cross2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const un = lin(f, c(0, 0.0), c(0, 0.45));
  const p = 1 - un;
  const rest = 1 - ease(f, c(0, 0.0), 10);
  const fl = (t: number) => ease(f, c(0, t), 20);
  const ac = lin(f, c(1, 0.45), c(1, 0.8));
  const k7: Pt = lerp([1010, 190], lblPos(g, 'DA'), fl(0.5));
  const k4: Pt = lerp([1100, 190], lblPos(g, 'CD'), fl(0.5));
  const landed = ease(f, c(0, 0.8), 6);
  return (
    <>
      <Eq y={130} start={c(0, 0.2)} size={72} tex={`${col(PUR, '7')} \\times ${col(AMB, '4')}`} out={c(0, 0.5)} />
      <Card y={270} start={c(0, 0.78)} size={46} border={PUR}>{T('7', 46)} is {T('DA', 46)}, and {T('4', 46)} is {T('CD', 46)}</Card>
      <Card y={390} start={c(1, 0.05)} size={46}>draw the other diagonal {T('AC', 46)}; it crosses {T('BD', 46)} at {T('E', 46)}</Card>
      <Stage>
        <Base g={g} folded={un < 1 ? Math.max(0, 1 - un) * 1 : 0} lo={{ DA: landed, BC: 1, CD: landed }} glow={{ DA: win(f, c(0, 0.75), c(1, 0)), CD: win(f, c(0, 0.75), c(1, 0)) }}>
          <FoldLayer g={g} p={p} fill={0} o={rest > 0 ? 1 : 0} />
          <Seg a={g.A} b={lerp(g.A, g.C, ac)} color={'#7a8296'} w={9} o={ac} />
          <Dot p={g.E} color={INK} o={ease(f, c(1, 0.8), 8)} r={13} />
          <Lbl p={add(g.E, [34, -30])} text="E" o={ease(f, c(1, 0.8), 8)} />
        </Base>
        <g opacity={(1 - un) < 1 ? 1 : 0}>
          <Lbl p={k7} text="7" color={PUR} size={72} o={ease(f, c(0, 0.5), 6) * (1 - ease(f, c(0, 0.8), 6))} />
          <Lbl p={k4} text="4" color={AMB} size={72} o={ease(f, c(0, 0.5), 6) * (1 - ease(f, c(0, 0.8), 6))} />
        </g>
      </Stage>
    </>
  );
};

const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const m = g.m;
  const big: V[] = [m.B, m.D, m.A];
  const small = alignT([m.B, m.A, m.E], big);
  const focus = ease(f, c(3, 0.25), 14); // fade the main figure's extras
  return (
    <>
      <Card y={600} start={c(3, 0.1)} size={44} out={c(4, 0)}>similar = same shape, different size</Card>
      <Eq y={590} start={c(4, 0.1)} size={54} tex={`\\dfrac{BE}{BA} = \\dfrac{BA}{BD}`} />
      <Eq y={755} start={c(4, 0.55)} size={54} tex={`BE \\times BD = 6 \\times 6 = 36`} />
      <Stage>
        <g opacity={1 - 0.8 * focus}>
          <Base g={g} under={<><Poly pts={[g.B, g.A, g.E]} fill="rgba(60,131,246,0.22)" o={win(f, c(0, 0.05), c(1, 0.3))} /><Poly pts={[g.B, g.D, g.A]} fill="none" stroke={BLU} o={win(f, c(0, 0.2), c(1, 0.3))} /><Poly pts={[g.A, g.B, g.C]} fill="rgba(12,194,129,0.12)" stroke={GRN} o={win(f, c(1, 0.05), c(2, 0))} /></>} glow={{ AB: win(f, c(1, 0.3), c(1, 0.9)) + win(f, c(2, 0.4), c(3, 0)) }}>
            <Seg a={g.A} b={g.C} color="#7a8296" w={9} />
            <Dot p={g.E} r={13} />
            <Lbl p={add(g.E, [34, -30])} text="E" />
            <Wedge v={g.B} a={g.A} b={g.D} r={80} color={BLU} o={ease(f, c(0, 0.35), 8)} fill={0.4} />
            <Ticks a={g.A} b={g.B} n={2} color={GRN} o={ease(f, c(1, 0.2), 8)} />
            <Ticks a={g.B} b={g.C} n={2} color={GRN} o={ease(f, c(1, 0.2), 8)} />
            <Wedge v={g.A} a={g.B} b={g.C} r={70} color={ORG} o={ease(f, c(1, 0.5), 8)} fill={0.4} />
            <Wedge v={g.C} a={g.B} b={g.A} r={70} color={ORG} o={ease(f, c(1, 0.6), 8)} fill={0.4} />
            <Wedge v={g.D} a={g.B} b={g.A} r={90} color={ORG} o={ease(f, c(2, 0.4), 8)} fill={0.4} />
            <CArc g={g} a={g.A} b={g.B} color={GRN} o={ease(f, c(2, 0.2), 10)} />
          </Base>
        </g>
        <g opacity={focus}>
          <Pull pts={small} names={['B', 'A', 'E']} cx={1140} cy={380} s={40} fill="rgba(60,131,246,0.12)" marks={[{ at: 0, color: BLU }, { at: 1, color: ORG }]} />
          <Pull pts={big} names={['B', 'D', 'A']} cx={1590} cy={380} s={40} marks={[{ at: 0, color: BLU }, { at: 1, color: ORG }]} />
          <Lbl p={[1365, 380]} text="↔" size={70} color={C.muted} />
        </g>
      </Stage>
    </>
  );
};

const Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const m = g.m;
  const t2: V[] = [m.D, m.B, m.C];
  const t1 = alignT([m.D, m.A, m.E], t2);
  const focus = ease(f, c(1, 0.4), 14);
  return (
    <>
      <Eq y={590} start={c(2, 0.1)} size={54} tex={`\\dfrac{DE}{DC} = \\dfrac{DA}{DB}`} />
      <Eq y={755} start={c(2, 0.55)} size={54} tex={`DE \\times BD = 7 \\times 4 = 28`} />
      <Stage>
        <g opacity={1 - 0.8 * focus}>
          <Base g={g} under={<><Poly pts={[g.D, g.A, g.E]} fill="rgba(20,184,166,0.2)" o={win(f, c(0, 0.05), c(1, 0.4))} /><Poly pts={[g.D, g.B, g.C]} fill="none" stroke={TEAL} o={win(f, c(0, 0.2), c(1, 0.4))} /></>} glow={{ CD: win(f, c(1, 0.2), c(2, 0)) }}>
            <Seg a={g.A} b={g.C} color="#7a8296" w={9} />
            <Dot p={g.E} r={13} />
            <Lbl p={add(g.E, [34, -30])} text="E" />
            <Wedge v={g.D} a={g.A} b={g.B} r={96} color={ORG} o={ease(f, c(0, 0.45), 8)} fill={0.4} />
            <Wedge v={g.D} a={g.B} b={g.C} r={96} color={ORG} o={ease(f, c(0, 0.6), 8)} fill={0.4} />
            <Wedge v={g.A} a={g.D} b={g.C} r={70} color={TEAL} o={ease(f, c(1, 0.25), 8)} fill={0.4} />
            <Wedge v={g.B} a={g.D} b={g.C} r={70} color={TEAL} o={ease(f, c(1, 0.4), 8)} fill={0.4} />
          </Base>
        </g>
        <g opacity={focus}>
          <Pull pts={t1} names={['D', 'A', 'E']} cx={1140} cy={360} s={44} fill="rgba(20,184,166,0.12)" marks={[{ at: 0, color: ORG }, { at: 1, color: TEAL }]} />
          <Pull pts={t2} names={['D', 'B', 'C']} cx={1590} cy={360} s={44} marks={[{ at: 0, color: ORG }, { at: 1, color: TEAL }]} />
          <Lbl p={[1365, 360]} text="↔" size={70} color={C.muted} />
        </g>
      </Stage>
    </>
  );
};

const AddUp: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const sl = lin(f, c(0, 0.3), c(0, 0.85));
  const off = (1 - sl) * 30;
  const d = unit(sub(g.D, g.B));
  let n = unit(perp(d));
  if (dot(n, sub(g.A, g.B)) > 0) n = mul(n, -1);
  const sh = mul(n, 40);
  const be = [add(sub(g.B, mul(d, off * 1.4)), sh), add(sub(g.E, mul(d, off * 1.4)), sh)] as [Pt, Pt];
  const de = [add(add(g.E, mul(d, off * 1.4)), sh), add(add(g.D, mul(d, off * 1.4)), sh)] as [Pt, Pt];
  const sh0 = ease(f, c(0, 0.15), 10);
  const ans = ease(f, c(1, 0.7), 8);
  return (
    <>
      <Eq y={110} start={c(0, 0.0)} size={54} out={c(2, 0)} tex={`BE \\times BD = ${col(BLU, '36')}`} />
      <Eq y={200} start={c(0, 0.12)} size={54} out={c(2, 0)} tex={`DE \\times BD = ${col(TEAL, '28')}`} />
      <Eq y={310} start={c(1, 0.05)} size={54} out={c(2, 0)} tex={`BD \\times BD = 36 + 28`} />
      <Eq y={400} start={c(1, 0.4)} size={54} out={c(2, 0)} tex={`BD \\times BD = 64`} />
      <Eq y={495} start={c(1, 0.7)} size={72} out={c(2, 0)} tex={`BD = ${col(OK, '8')}`} />
      <Chip x={1330} y={515} start={c(1, 0.75)} color={OK} size={46} out={c(2, 0)}>choice C</Chip>
      <Chime start={c(1, 0.94)} />
      <Card y={200} start={c(2, 0.1)} w={980} size={48} border={BLU}>Similar triangles: when you spot the matching angles</Card>
      <Card y={400} start={c(2, 0.6)} w={980} size={48} border={ORG}>Fold: when you like Pythagoras</Card>
      <Stage>
        <Base g={g} lo={{ BD: 1 }} nums={{ BD: ans > 0.5 ? '8' : '?' }} bdc={ans > 0.5 ? OK : INK}>
          <Seg a={g.A} b={g.C} color="#7a8296" w={7} o={0.5} />
          <Dot p={g.E} r={13} />
          <Lbl p={add(g.E, [-4, 46])} text="E" />
          <Seg a={be[0]} b={be[1]} color={BLU} w={16} o={sh0} />
          <Seg a={de[0]} b={de[1]} color={TEAL} w={16} o={sh0} />
          <Lbl p={lerp(be[0], be[1], 0.72)} text="BE" color={BLU} size={38} o={sh0} />
          <Lbl p={lerp(de[0], de[1], 0.5)} text="DE" color={TEAL} size={38} o={sh0} />
        </Base>
      </Stage>
    </>
  );
};

const TrapsRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const sA = ease(f, c(0, 0.6), 8), sC = ease(f, c(1, 0.6), 8);
  return (
    <>
      <StrikeCard x={900} y={120} start={c(0, 0.05)} strike={c(3, 0.3)} size={48}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 20 }}>E{T(`6^2 + 7^2 = 85,\\ \\sqrt{85}`, 50)}</span>
      </StrikeCard>
      <StrikeCard x={900} y={255} start={c(1, 0.05)} strike={c(3, 0.45)} size={48}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 20 }}>A{T(`6^2 + 4^2 = 52,\\ \\sqrt{52} = 2\\sqrt{13}`, 50)}</span>
      </StrikeCard>
      <Eq y={420} start={c(2, 0.12)} size={62} tex={`\\angle A + \\angle C = 180^\\circ`} />
      <Eq y={520} start={c(2, 0.6)} size={52} tex={`90^\\circ \\text{ at } A \\Rightarrow 90^\\circ \\text{ at } C`} />
      <Card y={600} start={c(2, 0.8)} size={38}>their two arcs make the whole circle; each angle is half its arc</Card>
      <Eq y={760} start={c(3, 0.2)} size={56} tex={`\\sqrt{85} \\neq \\sqrt{52}`} color={RED} />
      <Stage>
        <Base g={g}>
          <RightMark v={g.A} a={g.D} b={g.B} o={sA * (1 - 0.0)} dash />
          <SvgX p={add(g.A, [26, -26])} s={50} o={ease(f, c(0, 0.9), 8)} />
          <RightMark v={g.C} a={g.B} b={g.D} o={sC} dash />
          <SvgX p={add(g.C, [-26, 30])} s={50} o={ease(f, c(1, 0.9), 8)} />
        </Base>
      </Stage>
    </>
  );
};

const TrapsOther: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  return (
    <>
      <StrikeCard x={900} y={120} start={c(0, 0.05)} strike={c(0, 0.85)} size={48}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 20 }}>D{T(`6^2 + 6^2 = 72,\\ \\sqrt{72} = 6\\sqrt{2}`, 50)}</span>
      </StrikeCard>
      <StrikeCard x={900} y={260} start={c(1, 0.05)} strike={c(1, 0.85)} size={48}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 20 }}>B{T(`36 + 6 \\times 4 = 60,\\ \\sqrt{60} = 2\\sqrt{15}`, 46)}</span>
      </StrikeCard>
      <Eq y={420} start={c(1, 0.55)} size={54} tex={`36 + ${col(PUR, '7')} \\times ${col(AMB, '4')} = 64`} />
      <Stage>
        <Base g={g}>
          <Seg a={g.A} b={g.C} color={RED} w={9} dash="14 10" o={win(f, c(0, 0.5), c(1, 0))} />
          <Tag p={[330, 556]} text="AC" bg={RED} size={36} o={win(f, c(0, 0.55), c(1, 0))} />
          <RightMark v={g.B} a={g.C} b={g.A} o={ease(f, c(0, 0.5), 8)} dash />
          <SvgX p={add(g.B, [34, 30])} s={46} o={ease(f, c(0, 0.85), 8)} />
        </Base>
      </Stage>
    </>
  );
};

const VFig: React.FC<{ f: number; nums?: Partial<Record<Side, string>>; lo?: Partial<Record<Side, number>>; bdc?: string; children?: React.ReactNode; folded?: number; under?: React.ReactNode }> = ({ nums, lo, bdc, children, folded, under }) => (
  <Base g={GV} under={under} nums={{ AB: '7', BC: '7', CD: '4', DA: '8', BD: '?', ...nums }} lo={lo} bdc={bdc} folded={folded}>
    {children}
  </Base>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={130} start={5} size={46}>
        {T('ABCD')} is inscribed in a circle. <span style={{ whiteSpace: 'nowrap' }}><Mark on={c(0, 0.6)}>{T('AB = BC = 7')}</Mark></span>, <span style={{ whiteSpace: 'nowrap' }}><Mark on={c(1, 0.1)}>{T('CD = 4')}</Mark></span>, <span style={{ whiteSpace: 'nowrap' }}><Mark on={c(1, 0.25)}>{T('DA = 8')}</Mark></span>. What is{' '}
        <Mark on={c(1, 0.65)}>{T('BD')}</Mark>?
      </Card>
      <Stage>
        <VFig f={f} lo={{ AB: ease(f, c(0, 0.6), 8), BC: ease(f, c(0, 0.7), 8), CD: ease(f, c(1, 0.12), 8), DA: ease(f, c(1, 0.25), 8), BD: ease(f, c(1, 0.65), 8) }} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 900, top: 110, width: 980, fontSize: 50, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, 6) }}>
        {T('AB = BC = 7', 50)}, {T('CD = 4', 50)}, {T('DA = 8', 50)}. What is {T('BD', 50)}?
      </div>
      <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
      <Stage>
        <VFig f={f} />
      </Stage>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = GV;
  const p = lin(f, c(0, 0.2), c(0, 0.85));
  const fo = ease(f, c(0, 0.15), 8);
  const LY = 706;
  const fF = ease(f, c(1, 0.1), 10);
  const hh = ease(f, c(2, 0.1), 10);
  const ans = ease(f, c(3, 0.6), 8);
  return (
    <>
      <Eq y={115} start={c(0, 0.6)} size={52} tex={`${col(PUR, '8')} - ${col(AMB, '4')} = 4`} />
      <Eq y={215} start={c(1, 0.1)} size={52} tex={`4 \\div 2 = 2`} />
      <Eq y={305} start={c(1, 0.5)} size={52} tex={`DF = ${col(AMB, '4')} + 2 = ${col(TEAL, '6')}`} />
      <Eq y={420} start={c(2, 0.15)} size={52} tex={`h^2 = 7^2 - 2^2 = 49 - 4 = 45`} />
      <Eq y={530} start={c(3, 0.1)} size={52} tex={`BD^2 = 45 + 36 = 81`} />
      <Eq y={635} start={c(3, 0.62)} size={72} tex={`BD = ${col(OK, '9')}`} />
      <Eq y={760} start={c(3, 0.75)} size={50} tex={`7^2 + 8 \\times 4 = 81 \\;\\checkmark`} color={C.muted} />
      <Chime start={c(3, 0.93)} />
      <Stage>
        <VFig f={f} under={<><Poly pts={[g.B, g.F, g.P]} fill="rgba(60,131,246,0.2)" o={win(f, c(2, 0.05), c(3, 0))} /></>} folded={fo} lo={{ DA: 0 }} nums={{ BD: ans > 0.5 ? '9' : '?' }} bdc={ans > 0.5 ? OK : INK}>
          <FoldLayer g={g} p={p} fill={1 - ease(f, c(1, 0), 10)} />
          <Seg a={g.B} b={g.P} color={GRN} w={11} o={ease(f, c(0, 0.9), 8)} />
          <Seg a={g.D} b={g.P} color={AMB} w={15} o={ease(f, c(0, 0.9), 8)} />
          <Seg a={g.P} b={g.A} color={PUR} w={15} o={ease(f, c(0, 0.9), 8)} />
          <Dot p={g.P} r={13} o={ease(f, c(0, 0.9), 8)} />
          <Lbl p={[g.P[0], g.P[1] + 40]} text="P" o={ease(f, c(0, 0.9), 8)} />
          <Lbl p={[mid(g.D, g.P)[0], LY]} text="4" color={AMB} o={ease(f, c(0, 0.9), 8)} />
          <Lbl p={[mid(g.P, g.A)[0], LY]} text="4" color={PUR} o={ease(f, c(0, 0.9), 8) * (1 - fF)} />
          <Seg a={g.B} b={lerp(g.B, g.F, fF)} color={BLU} w={9} o={fF} />
          <Dot p={g.F} r={13} o={fF} />
          <Lbl p={[g.F[0], g.F[1] + 40]} text="F" o={fF} />
          <Lbl p={add(lerp(g.B, g.F, 0.7), [40, 0])} text="h" color={BLU} size={58} o={hh} />
          <Ticks a={g.A} b={g.B} n={2} color={GRN} o={hh} />
          <Ticks a={g.B} b={g.P} n={2} color={GRN} o={hh} />
          <Lbl p={[mid(g.A, g.F)[0], LY]} text="2" color={PUR} o={fF} />
          <Lbl p={[mid(g.F, g.P)[0], LY]} text="2" color={PUR} o={fF} />
          <Brace a={g.A} b={g.D} y={750} color={PUR} o={ease(f, c(0, 0.15), 8) * (1 - ease(f, c(1, 0.5), 8))} />
          <Lbl p={[mid(g.A, g.D)[0], 795]} text="8" color={PUR} o={ease(f, c(0, 0.15), 8) * (1 - ease(f, c(1, 0.5), 8))} />
          <Brace a={g.F} b={g.D} y={750} color={TEAL} o={ease(f, c(1, 0.55), 10)} />
          <Lbl p={[mid(g.F, g.D)[0], 795]} text="6" color={TEAL} o={ease(f, c(1, 0.55), 10)} />
        </VFig>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const loop = (() => {
    const t = lin(f, c(0, 0.45), c(0, 0.95));
    return t < 0.5 ? t * 2 : 2 - t * 2;
  })();
  return (
    <>
      <Card y={130} start={c(1, 0.05)} size={54} border={PUR}>{T('BD^2 = AB^2 + DA \\times CD', 58)}</Card>
      <Card y={270} start={c(1, 0.4)} size={40}>only when {T('AB = BC', 40)} and all four corners are on a circle</Card>
      <Eq y={420} start={c(1, 0.7)} size={60} tex={`64 = 36 + 28`} color={C.muted} />
            <Stage>
        <Base g={g} folded={0} glow={{ AB: win(f, c(0, 0.1), c(0, 0.9)), BC: win(f, c(0, 0.1), c(0, 0.9)) }}>
          <FoldLayer g={g} p={loop} fill={ease(f, c(0, 0.4), 10) * (1 - ease(f, c(0, 0.95), 8))} o={ease(f, c(0, 0.4), 10) * (1 - ease(f, c(0, 0.95), 8))} />
          <Wedge v={g.D} a={g.A} b={g.B} r={96} color={ORG} o={ease(f, c(0, 0.25), 10)} fill={0.3} />
          <Wedge v={g.D} a={g.B} b={g.C} r={96} color={ORG} o={ease(f, c(0, 0.25), 10)} fill={0.3} />
          <RightMark v={g.A} a={g.D} b={g.B} dash o={win(f, c(2, 0.1), c(3, 0))} />
          <SvgX p={add(g.A, [26, -26])} s={50} o={ease(f, c(2, 0.45), 8)} />
        </Base>
      </Stage>
      <SignOff start={at(scene, 3, 0.1)} text="You have got this!" />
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
  'sol2-cross': Cross2,
  'sol2-first': First,
  'sol2-second': Second,
  'sol2-add': AddUp,
  'traps-right': TrapsRight,
  'traps-other': TrapsOther,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Diagonal = ?", the circle and quadrilateral with 6, 6, 4, 7 and BD as "?". No fold, no AC, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Diagonal', <>= <span style={{ color: RED }}>?</span></>]}>
    <svg viewBox="100 110 680 640" style={{ width: '100%', height: '100%' }}>
      <Base g={G} vo={1} />
    </svg>
  </ThumbFrame>
);
