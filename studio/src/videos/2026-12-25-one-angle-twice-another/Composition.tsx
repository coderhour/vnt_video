import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-one-angle-twice-another';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // angle A
const GRN = '#0cc281'; // the size of angle C
const ORG = '#f59e0b'; // BC
const BLU = C.blue;
const OK = C.green;
const RED = C.red;

// ---------- small helpers ----------
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const rad = (d: number) => (d * Math.PI) / 180;
const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const T = (s: string, size = 52) => <Tex tex={s} size={size} />;

/** Unit normal of segment p-q pointing away from `ref`. */
const outN = (p: Pt, q: Pt, ref: Pt): Pt => {
  const d = unit(sub(q, p));
  let n: Pt = [-d[1], d[0]];
  const m = mid(p, q);
  if ((m[0] - ref[0]) * n[0] + (m[1] - ref[1]) * n[1] < 0) n = [-n[0], -n[1]];
  return n;
};

// ---------- geometry (maths coordinates, see brief.md / verify.py; screen y is down) ----------
type V = { AB: number; BC: number; C: [number, number] };
const MV: V = { AB: 4, BC: 5, C: [3.375, 4.9608] };
const VV: V = { AB: 9, BC: 16, C: [2.7778, 14.7405] };
type GP = [number, number, number]; // [px per unit, origin x, origin y]
const geo = (v: V, [s, ox, oy]: GP) => {
  const p = (x: number, y: number): Pt => [ox + s * x, oy - s * y];
  return { A: p(0, 0), B: p(v.AB, 0), C: p(v.C[0], v.C[1]), D: p(v.C[0] * (4 / 9), v.C[1] * (4 / 9)), F: p(v.AB + v.BC, 0) };
};
type G = ReturnType<typeof geo>;
const gl = (a: GP, b: GP, t: number): GP => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const GM0: GP = [105, 290, 760]; // main figure, solution 1
const GM2: GP = [90, 190, 740]; // main figure, solution 2 (F fits)
const GV0: GP = [38, 240, 770]; // variant, before the stretch
const GV1: GP = [32, 120, 730]; // variant, after

// ---------- svg atoms ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 54, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number }> = ({ p, tex, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - 170} y={p[1] - 70} width={340} height={140} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 44, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.58 + 40;
  const h = size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const arcPts = (v: Pt, a: Pt, b: Pt, r: number) => {
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  return { p: add(v, mul(da, r)), q: add(v, mul(db, r)), cross: da[0] * db[1] - da[1] * db[0] };
};
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number; w?: number }> = ({ v, a, b, r, color, o, w = 9 }) => {
  if (o <= 0) return null;
  const { p, q, cross } = arcPts(v, a, b, r);
  return <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
const Wedge: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number }> = ({ v, a, b, r, color, o }) => {
  if (o <= 0) return null;
  const { p, q, cross } = arcPts(v, a, b, r);
  return <path d={`M ${v[0]} ${v[1]} L ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]} Z`} fill={color} opacity={o} />;
};
const Poly: React.FC<{ pts: Pt[]; fill: string; o: number; stroke?: string; sw?: number }> = ({ pts, fill, o, stroke, sw = 8 }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`} fill={fill} opacity={o} stroke={stroke} strokeWidth={stroke ? sw : 0} strokeLinejoin="round" />;
const Dot: React.FC<{ p: Pt; o?: number; color?: string; r?: number }> = ({ p, o = 1, color = C.ink, r = 12 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

/** Equal-length tick marks across the middle of a segment. */
const Tk: React.FC<{ a: Pt; b: Pt; o: number; n?: number; color?: string }> = ({ a, b, o, n = 1, color = GRN }) => {
  if (o <= 0) return null;
  const d = unit(sub(b, a));
  const nn: Pt = [-d[1], d[0]];
  const m = mid(a, b);
  return (
    <g opacity={o}>
      {range(n).map((i) => {
        const c0 = add(m, mul(d, (i - (n - 1) / 2) * 16));
        return <line key={i} x1={c0[0] - nn[0] * 20} y1={c0[1] - nn[1] * 20} x2={c0[0] + nn[0] * 20} y2={c0[1] + nn[1] * 20} stroke={color} strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** A dimension bracket parallel to p-q, `off` px away from `ref`'s side, with a label on it, `t` of the way along. */
const Dim: React.FC<{ p: Pt; q: Pt; ref: Pt; off: number; text?: string; tex?: string; o: number; color?: string; size?: number; t?: number }> = ({ p, q, ref, off, text, tex, o, color = C.ink, size = 54, t = 0.5 }) => {
  if (o <= 0) return null;
  const n = outN(p, q, ref);
  const a = add(p, mul(n, off)), b = add(q, mul(n, off));
  const m = lerp(a, b, t);
  const d = unit(sub(b, a));
  const e = (x: Pt, s: number): [Pt, Pt] => [add(x, mul(n, -s)), add(x, mul(n, s))];
  const [a0, a1] = e(a, 14), [b0, b1] = e(b, 14);
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <line x1={a0[0]} y1={a0[1]} x2={a1[0]} y2={a1[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <line x1={b0[0]} y1={b0[1]} x2={b1[0]} y2={b1[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
      {text !== undefined && <Lbl p={m} text={text} color={color} size={size} />}
      {tex !== undefined && <TexL p={add(m, mul(d, 0))} tex={tex} color={color} size={size} />}
    </g>
  );
};

/** Arrow from a to b, drawn progressively. */
const Arw: React.FC<{ a: Pt; b: Pt; p: number; color: string; o?: number }> = ({ a, b, p, color, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const e = lerp(a, b, p);
  const d = unit(sub(b, a));
  const n: Pt = [-d[1], d[0]];
  const h1 = add(sub(e, mul(d, 32)), mul(n, 16)), h2 = sub(sub(e, mul(d, 32)), mul(n, 16));
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0] - d[0] * 14} y2={e[1] - d[1] * 14} stroke={color} strokeWidth={9} strokeLinecap="round" strokeDasharray="2 16" />
      <path d={`M ${e[0]} ${e[1]} L ${h1[0]} ${h1[1]} L ${h2[0]} ${h2[1]} Z`} fill={color} />
    </g>
  );
};

// ---------- html atoms ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1000, size = 54, color = C.ink, out }) => {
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

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 1000, y, w = 880, start, out, border, children, size = 46 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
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
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const StrikeChip: React.FC<{ x: number; y: number; start: number; strike: number; children: React.ReactNode }> = ({ x, y, start, strike, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const p = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${RED}`, background: C.card, borderRadius: 28, padding: '6px 34px', whiteSpace: 'nowrap', ...s }}>
      {children}
      <div style={{ position: 'absolute', left: -10, top: '50%', height: 10, width: `calc(${p * 100}% + 20px)`, marginTop: -5, background: RED, borderRadius: 5, transform: 'rotate(-3deg)', transformOrigin: 'left center' }} />
    </div>
  );
};

const CH = ['2\\sqrt5', '\\dfrac92', '5', '2\\sqrt{13}', '9'];
const ChoiceRow: React.FC<{ y: number; starts: number[]; x?: number; size?: number; w?: number }> = ({ y, starts, x = 1000, size = 50, w = 880 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: C.card, borderRadius: 18, padding: '4px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
          <span style={{ opacity: 0.6, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the main triangle ----------
type MF = Partial<{
  cArc: number; bWhole: number; bSplit: number; aArc: number; cut: number; d: number;
  shDBC: number; shABD: number; shABC: number; tkDB: number; tkDC: number;
  f4: number; f6: number; q: number; five: number; fr83: number; fr103c: number; fr103b: number;
  glAB: number; glAC: number; glBC: number; wC: number; wB1: number; wB2: number; wBw: number; wA: number; outline: number; bcO: number;
}>;
const MainFig: React.FC<{ g: G; p: MF }> = ({ g, p }) => {
  const { A, B, C: Cc, D } = g;
  const z = (k: keyof MF) => p[k] ?? 0;
  const ub = unit(sub(D, B));
  const nAC = outN(A, Cc, B);
  const nBC = outN(B, Cc, A);
  const mAB = mid(A, B), mAC = mid(A, Cc), mBC = mid(B, Cc), mAD = mid(A, D), mDC = mid(D, Cc), mDB = mid(D, B);
  const nDB = outN(D, B, A);
  return (
    <g>
      <Poly pts={[D, B, Cc]} fill={GRN} o={0.2 * z('shDBC')} />
      <Poly pts={[A, B, D]} fill={PUR} o={0.2 * z('shABD')} />
      <Poly pts={[A, B, Cc]} fill={PUR} o={0.14 * z('shABC')} />
      <Poly pts={[A, B, Cc]} fill={C.card} o={1 - 0.0} />
      <Poly pts={[D, B, Cc]} fill={GRN} o={0.2 * z('shDBC')} />
      <Poly pts={[A, B, D]} fill={PUR} o={0.2 * z('shABD')} />
      <Poly pts={[A, B, Cc]} fill={PUR} o={0.14 * z('shABC')} />
      {/* glows */}
      <Seg a={A} b={B} color={BLU} w={26} o={0.35 * z('glAB')} />
      <Seg a={A} b={Cc} color={BLU} w={26} o={0.35 * z('glAC')} />
      <Seg a={B} b={Cc} color={ORG} w={26} o={0.35 * z('glBC')} />
      <Seg a={A} b={B} color={C.ink} />
      <Seg a={A} b={Cc} color={C.ink} />
      <Seg a={B} b={Cc} color={C.ink} />
      <Seg a={B} b={Cc} color={ORG} w={11} o={z('bcO')} />
      {z('outline') > 0 && <Poly pts={[A, B, Cc]} fill="none" o={z('outline')} stroke={BLU} sw={16} />}
      {/* the cut */}
      <Seg a={B} b={lerp(B, D, z('cut'))} color={GRN} w={8} o={z('cut') > 0 ? 1 : 0} />
      {/* pulses */}
      <Wedge v={Cc} a={A} b={B} r={74} color={GRN} o={0.4 * z('wC')} />
      <Wedge v={B} a={D} b={Cc} r={74} color={GRN} o={0.4 * z('wB1')} />
      <Wedge v={B} a={A} b={D} r={74} color={GRN} o={0.4 * z('wB2')} />
      <Wedge v={B} a={A} b={Cc} r={74} color={GRN} o={0.4 * z('wBw')} />
      <Wedge v={A} b={B} a={Cc} r={96} color={PUR} o={0.4 * z('wA')} />
      {/* angle marks */}
      <Arc v={Cc} a={A} b={B} r={46} color={GRN} o={z('cArc')} />
      <Arc v={B} a={A} b={Cc} r={46} color={GRN} o={z('bWhole')} />
      <Arc v={B} a={A} b={D} r={46} color={GRN} o={z('bSplit')} />
      <Arc v={B} a={D} b={Cc} r={46} color={GRN} o={z('bSplit')} />
      <Arc v={A} b={B} a={Cc} r={64} color={PUR} o={z('aArc')} />
      <Tag p={add(B, mul(ub, 112))} text="2 ×" bg={GRN} o={z('bWhole')} />
      {/* ticks */}
      <Tk a={D} b={B} o={z('tkDB')} />
      <Tk a={D} b={Cc} o={z('tkDC')} />
      {/* side labels */}
      <Lbl p={[mAB[0], mAB[1] + 50]} text="4" o={z('f4')} />
      <Dim p={A} q={Cc} ref={B} off={140} text="6" o={z('f6')} />
      <Lbl p={add(mBC, mul(nBC, 62))} text="?" color={ORG} size={90} o={z('q')} />
      <Lbl p={add(mBC, mul(nBC, 62))} text="5" color={OK} size={90} o={z('five')} />
      <TexL p={add(mAD, mul(nAC, 62))} tex={'\\dfrac83'} o={z('fr83')} />
      <TexL p={add(mDC, mul(nAC, 66))} tex={'\\dfrac{10}{3}'} o={z('fr103c')} color={GRN} />
      <TexL p={add(add(mDB, mul(nDB, 95)), mul(ub, 55))} tex={'\\dfrac{10}{3}'} o={z('fr103b')} color={GRN} />
      {/* points */}
      <Dot p={D} o={z('d')} color={GRN} />
      <Lbl p={add(D, mul(nAC, 52))} text="D" color={GRN} o={z('d')} />
      <Lbl p={add(A, [-46, 24])} text="A" />
      <Lbl p={add(B, [50, 28])} text="B" />
      <Lbl p={add(Cc, [0, -44])} text="C" />
    </g>
  );
};

// ---------- panel triangles (copy and whole, same pose) ----------
const PW: GP = [70, 1500, 695];
const panelW = geo(MV, PW);
const PCA: Pt = [1080, 695];
const panelCopy = (): [Pt, Pt, Pt] => [PCA, add(PCA, mul(sub(panelW.C, panelW.A), 2 / 3)), add(PCA, mul(sub(panelW.B, panelW.A), 2 / 3))]; // A, B(top), D(right)
const PanelTri: React.FC<{ pts: [Pt, Pt, Pt]; labels: [string, string, string]; o: number; fill?: string; gl?: [number, number, number]; glc?: [string, string, string]; lc?: string }> = ({ pts, labels, o, fill = C.card, gl: gg = [0, 0, 0], glc = [PUR, GRN, GRN], lc = C.ink }) => {
  if (o <= 0) return null;
  const cen: Pt = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
  return (
    <g opacity={o}>
      <Poly pts={pts} fill={fill} o={1} />
      {range(3).map((i) => <Seg key={i} a={pts[i]} b={pts[(i + 1) % 3]} color={glc[i]} w={28} o={0.45 * gg[i]} />)}
      {range(3).map((i) => <Seg key={i} a={pts[i]} b={pts[(i + 1) % 3]} color={C.ink} />)}
      {range(3).map((i) => <Lbl key={i} p={add(pts[i], mul(unit(sub(pts[i], cen)), 50))} text={labels[i]} color={lc} />)}
    </g>
  );
};
/** A label beside side i-j of a panel triangle (away from the middle). */
const SideLbl: React.FC<{ pts: [Pt, Pt, Pt]; i: number; text?: string; tex?: string; o: number; color?: string; off?: number }> = ({ pts, i, text, tex, o, color = C.ink, off = 56 }) => {
  if (o <= 0) return null;
  const a = pts[i], b = pts[(i + 1) % 3];
  const cen: Pt = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
  const p = add(mid(a, b), mul(outN(a, b, cen), off));
  return text !== undefined ? <Lbl p={p} text={text} color={color} o={o} size={60} /> : <TexL p={p} tex={tex ?? ''} color={color} o={o} />;
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = geo(MV, GM0);
  return (
    <>
      <Eq x={1000} y={400} start={c(1, 0.15)} size={84} tex={'AC = 2 \\times AB\\ ?'} />
      <Stage>
        <MainFig g={g} p={{ cArc: ease(f, 2, 10), bWhole: ease(f, 2, 10), wBw: win(f, c(0, 0.05), c(0, 0.45)), wC: win(f, c(0, 0.6), c(0, 1)), glAC: win(f, c(1, 0.08), c(1, 0.35)), glAB: win(f, c(1, 0.42), c(1, 0.7)) }} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = geo(MV, GM0);
  return (
    <>
      <Card y={125} start={4} size={52}>
        In triangle ABC, <Mark on={c(2, 0.02)}>angle ABC is twice angle ACB</Mark>. <Mark on={c(2, 0.5)}>AB = 4</Mark> and <span style={{ whiteSpace: 'nowrap' }}><Mark on={c(2, 0.78)}>AC = 6</Mark></span>. <Mark on={c(3, 0.03)}>What is BC?</Mark>
      </Card>
      <ChoiceRow y={540} starts={[c(3, 0.3), c(3, 0.44), c(3, 0.58), c(3, 0.7), c(3, 0.9)]} size={56} />
      <Stage>
        <MainFig g={g} p={{ cArc: 1, bWhole: 1, wBw: win(f, c(2, 0.1), c(2, 0.3)), wC: win(f, c(2, 0.3), c(2, 0.5)), f4: ease(f, c(2, 0.66), 8), f6: ease(f, c(2, 0.92), 8), bcO: ease(f, c(3, 0.03), 10), q: ease(f, c(3, 0.03), 10) }} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = geo(MV, GM0);
  const aC = lerp(g.C, mid(g.A, g.B), 0.1);
  return (
    <>
      <StrikeChip x={1000} y={170} start={c(1, 0.05)} strike={c(1, 0.4)}>{T('AC = 2 \\times AB\\ ?', 64)}</StrikeChip>
      <Eq x={1000} y={360} start={c(1, 0.25)} size={84} color={RED} tex={'6 \\neq 2 \\times 4'} />
      <Stage>
        <MainFig g={g} p={{ cArc: 1, bWhole: 1, f4: 1, f6: 1, bcO: 1, q: 1, wBw: win(f, c(2, 0.25), c(2, 0.5)), wC: win(f, c(2, 0.05), c(2, 0.3)), glBC: win(f, c(2, 0.6), c(2, 0.9)), glAB: win(f, c(0, 0.3), c(0, 0.5)), glAC: win(f, c(0, 0.75), c(0, 0.95)) }} />
        <Arw a={add(g.C, [10, 70])} b={lerp(g.A, g.B, 0.5)} p={ease(f, c(0, 0.1), 40)} color={GRN} o={1 - ease(f, c(0, 0.58), 10)} />
        <Arw a={add(g.B, [-175, -130])} b={mid(g.A, g.C)} p={ease(f, c(0, 0.55), 40)} color={PUR} o={1 - ease(f, c(1, 0), 10)} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(MV, GM0);
  return (
    <>
      <div style={{ position: 'absolute', left: 1000, top: 92, width: 880, fontSize: 56, fontWeight: 800, ...fadeUp(f, 6) }}>What is BC?</div>
      <ChoiceRow y={182} starts={[10, 14, 18, 22, 26]} size={46} />
      <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
      <Stage>
        <MainFig g={g} p={{ cArc: 1, bWhole: 1, f4: 1, f6: 1, bcO: 1, q: 1 }} />
      </Stage>
    </>
  );
};

const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = geo(MV, GM0);
  const cut = ease(f, c(0, 0.3), 30);
  const split = ease(f, c(0, 0.62), 12);
  const tk = ease(f, c(3, 0.55), 10);
  const [pa, pb, pd] = panelCopy();
  const lift = ease(f, c(6, 0.12), 60);
  const src: [Pt, Pt, Pt] = [g.A, g.B, g.D];
  const cp = [0, 1, 2].map((i) => lerp(src[i], [pa, pb, pd][i], lift)) as [Pt, Pt, Pt];
  const wholeP: [Pt, Pt, Pt] = [panelW.A, panelW.C, panelW.B];
  return (
    <>
      <Eq x={1000} y={150} start={c(3, 0.55)} size={76} tex={'DB = DC'} />
      <Stage>
        <MainFig
          g={g}
          p={{
            cArc: 1, bWhole: 1 - split, bSplit: split, f4: 1, f6: 1, bcO: 1, q: 1, cut, d: ease(f, c(1, 0.3), 8),
            shDBC: win(f, c(2, 0.1), c(4, 0.05)) * 1, shABD: ease(f, c(4, 0.05), 10) * (1 - ease(f, c(6, 0.1), 15)),
            wB1: win(f, c(2, 0.45), c(2, 0.7)) + win(f, c(3, 0.2), c(3, 0.45)), wC: win(f, c(2, 0.7), c(2, 0.95)),
            wB2: win(f, c(4, 0.3), c(4, 0.55)), aArc: ease(f, c(4, 0.35), 10), wA: win(f, c(4, 0.6), c(4, 0.85)) + win(f, c(5, 0.55), c(5, 0.85)),
            outline: win(f, c(5, 0.05), c(5, 0.4)), tkDB: tk, tkDC: tk,
          }}
        />
        {/* L3: arrows from equal angles across to the sides */}
        <Arw a={add(g.C, [-10, 60])} b={mid(g.D, g.B)} p={ease(f, c(3, 0.15), 30)} color={GRN} o={1 - ease(f, c(3, 0.85), 10)} />
        <Arw a={add(g.B, [-50, -40])} b={mid(g.D, g.C)} p={ease(f, c(3, 0.3), 30)} color={GRN} o={1 - ease(f, c(3, 0.85), 10)} />
        {/* L6: lift a copy of ABD to the panel */}
        <PanelTri pts={wholeP} labels={['A', 'C', 'B']} o={ease(f, c(6, 0.02), 12)} lc={C.muted} />
        {lift > 0 && <PanelTri pts={cp} labels={['A', 'B', 'D']} o={1} fill="#efeaff" lc={GRN} />}
      </Stage>
    </>
  );
};

const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = geo(MV, GM0);
  const copy = panelCopy();
  const wholeP: [Pt, Pt, Pt] = [panelW.A, panelW.C, panelW.B];
  const e = (i: number, t = 0) => ease(f, c(i, t), 10);
  return (
    <>
      <Eq y={100} start={c(2, 0.2)} out={c(4, 0.1)} tex={'\\dfrac46 = \\dfrac23'} />
      <Chip x={1000} y={270} start={c(2, 0.6)} out={c(4, 0.1)} color={GRN} size={42}>copy = 2/3 of the whole</Chip>
      <Eq y={100} start={c(4, 0.25)} out={c(5, 0.05)} tex={'AD = \\dfrac23 \\cdot 4 = \\dfrac83'} />
      <Eq y={80} start={c(5, 0.4)} out={c(6, 0.05)} tex={'DC = 6 - \\dfrac83'} />
      <Eq y={240} start={c(5, 0.62)} out={c(6, 0.05)} tex={'= \\dfrac{18}{3} - \\dfrac83 = \\dfrac{10}{3}'} />
      <Eq y={100} start={c(6, 0.3)} out={c(8, 0.1)} tex={'DB = \\dfrac{10}{3}'} />
      <Eq y={100} start={c(8, 0.15)} tex={'\\dfrac23 \\cdot BC = \\dfrac{10}{3}'} />
      <Chip x={1000} y={260} start={c(8, 0.6)} out={c(9, 0.05)} color={GRN}>× 3 on both sides</Chip>
      <Eq y={250} start={c(9, 0.08)} tex={'2 \\cdot BC = 10'} />
      <Eq x={1000} y={335} start={c(9, 0.5)} color={OK} tex={'BC = 5'} />
      <Badge x={1480} y={220} value="5" start={c(9, 0.62)} />
      <Chip x={1330} y={345} start={c(9, 0.75)} color={OK}>Choice C</Chip>
      <Chime start={Math.max(0, c(9, 0.95))} />
      <Stage>
        <MainFig
          g={g}
          p={{
            cArc: 1, bSplit: 1, cut: 1, aArc: 1, f4: 1, f6: 1, bcO: 1, d: 1, tkDB: ease(f, c(6, 0.3), 10), tkDC: ease(f, c(5, 0.62), 10),
            q: 1 - e(9, 0.3), five: e(9, 0.4), fr83: e(4, 0.4), fr103c: e(5, 0.7), fr103b: e(6, 0.45),
            glBC: win(f, c(7, 0.5), c(7, 0.9)),
          }}
        />
        <PanelTri pts={wholeP} labels={['A', 'C', 'B']} o={1} gl={[win(f, c(0, 0.45), c(1, 0)), 0, win(f, c(3, 0.3), c(4, 0))]} glc={[PUR, GRN, PUR]} />
        <PanelTri pts={copy} labels={['A', 'B', 'D']} o={1} fill="#efeaff" lc={GRN} gl={[win(f, c(0, 0.25), c(1, 0)), win(f, c(7, 0.4), c(8, 0)), win(f, c(3, 0.3), c(4, 0))]} glc={[PUR, GRN, PUR]} />
        {/* glows: AC in the whole (side 0 = A-C), A-C in the copy (side 0) */}
        <SideLbl pts={copy} i={0} text="4" o={e(1, 0.1)} />
        <SideLbl pts={wholeP} i={0} text="6" o={e(1, 0.55)} />
        <SideLbl pts={copy} i={2} text="AD" o={e(3, 0.2) * (1 - e(4, 0.4))} color={PUR} />
        <SideLbl pts={copy} i={2} tex={'\\dfrac83'} o={e(4, 0.4)} off={76} />
        <SideLbl pts={wholeP} i={2} text="4" o={e(3, 0.55)} />
        <SideLbl pts={copy} i={1} tex={'\\dfrac{10}{3}'} o={e(7, 0.1)} color={GRN} />
        <SideLbl pts={wholeP} i={1} text="?" o={e(7, 0.55) * (1 - e(9, 0.3))} color={ORG} />
        <SideLbl pts={wholeP} i={1} text="5" o={e(9, 0.4)} color={OK} />
      </Stage>
    </>
  );
};

// ---------- solution 2: stretch ----------
const swingAng = (B: Pt, Cc: Pt) => (Math.atan2(Cc[1] - B[1], Cc[0] - B[0]) * 180) / Math.PI; // BC direction, deg (screen)
const Swing: React.FC<{ B: Pt; Cc: Pt; F: Pt; p: number; color?: string; o?: number }> = ({ B, Cc, F, p, color = ORG, o = 1 }) => {
  const a0 = swingAng(B, Cc);
  const L = F[0] - B[0];
  const d = -a0 * p; // sweeps clockwise on screen up to the +x direction
  const a1 = a0 + d;
  const e: Pt = [B[0] + L * Math.cos(rad(a1)), B[1] + L * Math.sin(rad(a1))];
  const s0: Pt = [B[0] + L * Math.cos(rad(a0)), B[1] + L * Math.sin(rad(a0))];
  return (
    <g opacity={o}>
      {p > 0.01 && <path d={`M ${s0[0]} ${s0[1]} A ${L} ${L} 0 0 1 ${e[0]} ${e[1]}`} fill="none" stroke={ORG} strokeWidth={5} strokeDasharray="6 14" strokeLinecap="round" opacity={0.7} />}
      <Seg a={B} b={e} color={color} w={11} />
    </g>
  );
};

const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const mv = ease(f, c(1, 0.02), 24);
  const g = geo(MV, gl(GM0, GM2, mv));
  const sw = ease(f, c(1, 0.3), 36);
  const dF = ease(f, c(1, 0.78), 8);
  const cf = ease(f, c(2, 0.15), 24);
  const grey = ease(f, c(2, 0.45), 10) * (1 - ease(f, c(5, 0.6), 10));
  const green = ease(f, c(5, 0.6), 10);
  const aF = arcPts(g.F, g.B, g.C, 56), aCm = unit(add(unit(sub(g.B, g.F)), unit(sub(g.C, g.F))));
  const cm = unit(add(unit(sub(g.B, g.C)), unit(sub(g.F, g.C))));
  const cancel = ease(f, c(5, 0.15), 12);
  const R1 = '\\angle F + \\angle BCF + \\angle CBF = 180^\\circ';
  const R1c = '\\angle F + \\angle BCF + {\\color{#ef4343}\\cancel{\\angle CBF}} = 180^\\circ';
  const R2 = '\\angle ABC + \\angle CBF = 180^\\circ';
  const R2c = '\\angle ABC + {\\color{#ef4343}\\cancel{\\angle CBF}} = 180^\\circ';
  void aF;
  return (
    <>
      <Eq y={120} start={c(3, 0.3)} size={50} out={c(5, 0.15)} tex={R1} />
      <Eq y={120} start={c(5, 0.15)} size={50} tex={R1c} />
      <Eq y={235} start={c(4, 0.3)} size={50} out={c(5, 0.15)} tex={R2} />
      <Eq y={235} start={c(5, 0.15)} size={50} tex={R2c} />
      <Eq y={365} start={c(5, 0.55)} size={50} color={OK} tex={'\\angle F + \\angle BCF = \\angle ABC'} />
      <Chip x={1000} y={490} start={c(5, 0.75)} color={GRN}>two greens</Chip>
      <Stage>
        <Poly pts={[g.C, g.B, g.F]} fill={ORG} o={0.15 * cf * (1 - ease(f, c(5, 0.5), 10) * 0.0)} />
        <MainFig g={g} p={{ cArc: 1, bWhole: 1 - green, f4: 1, f6: 1, bcO: 1, q: 1, tkDB: 0 }} />
        {/* the swung copy of BC */}
        {sw > 0 && <Swing B={g.B} Cc={g.C} F={g.F} p={sw} />}
        <Tk a={g.B} b={g.C} o={ease(f, c(1, 0.85), 8)} n={2} color={ORG} />
        <Tk a={g.B} b={g.F} o={ease(f, c(1, 0.85), 8)} n={2} color={ORG} />
        <Seg a={g.C} b={lerp(g.C, g.F, cf)} color={C.ink} w={8} />
        <Dot p={g.F} o={dF} />
        <Lbl p={add(g.F, [50, 28])} text="F" o={dF} />
        {/* straight line A-B-F glows */}
        <Seg a={g.A} b={g.F} color={BLU} w={26} o={0.35 * win(f, c(4, 0.4), c(4, 0.9))} />
        {/* grey equal angles at F and C (BCF), green after the sum */}
        <Arc v={g.F} a={g.B} b={g.C} r={56} color={C.muted} o={grey} />
        <Arc v={g.C} a={g.B} b={g.F} r={56} color={C.muted} o={grey} />
        <Arc v={g.F} a={g.B} b={g.C} r={56} color={GRN} o={green} />
        <Arc v={g.C} a={g.B} b={g.F} r={56} color={GRN} o={green} />
        <Arc v={g.B} a={g.A} b={g.C} r={46} color={GRN} o={green} />
        <Arc v={g.B} a={g.A} b={g.C} r={62} color={GRN} o={green} />
        <Lbl p={add(g.F, mul(aCm, 100))} text="?" color={C.muted} size={54} o={grey} />
        <Lbl p={add(g.C, mul(cm, 100))} text="?" color={C.muted} size={54} o={grey} />
        <Poly pts={[g.C, g.B, g.F]} fill="none" o={0.9 * win(f, c(3, 0.2), c(3, 0.85))} stroke={BLU} sw={10} />
      </Stage>
    </>
  );
};

// template triangle (A, B-spot, C-spot) in the panel, same pose for ABC and ACF
const tmpl = (s: number, ox: number, oy = 740): [Pt, Pt, Pt] => {
  const g = geo(MV, [s, ox, oy]);
  return [g.A, g.B, g.C];
};
const SMALL = tmpl(50, 1165);
const BIG = tmpl(75, 1540);

const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = geo(MV, GM2);
  const pull = ease(f, c(1, 0.55), 50);
  const sm = [g.A, g.B, g.C].map((p, i) => lerp(p, SMALL[i], pull)) as [Pt, Pt, Pt];
  const bg = [g.A, g.C, g.F].map((p, i) => lerp(p, BIG[i], pull)) as [Pt, Pt, Pt];
  const back = ease(f, c(6, 0.15), 40);
  const keepF = 1 - ease(f, c(6, 0.05), 10);
  const n5 = lerp(add(lerp(g.B, g.F, 0.3), [0, -54]), add(mid(g.B, g.C), mul(outN(g.B, g.C, g.A), 62)), back);
  const nBC = outN(g.B, g.C, g.A);
  const aCm = unit(add(unit(sub(g.B, g.F)), unit(sub(g.C, g.F))));
  void nBC; void aCm;
  return (
    <>
      <Eq y={110} start={c(2, 0.3)} out={c(3, 0.05)} tex={'\\dfrac{AC}{AB} = \\dfrac{AF}{AC}'} />
      <Eq y={110} start={c(3, 0.15)} out={c(5, 0.05)} tex={'AC \\cdot AC = AB \\cdot AF'} />
      <Eq y={225} start={c(3, 0.55)} out={c(5, 0.05)} tex={'36 = 4 \\cdot AF'} />
      <Eq y={300} start={c(4, 0.35)} out={c(5, 0.05)} color={RED} tex={'AF = 9'} />
      <Chip x={1270} y={312} start={c(4, 0.6)} out={c(5, 0.05)} color={RED}>not yet!</Chip>
      <Eq y={110} start={c(5, 0.35)} out={c(7, 0.05)} tex={'9 - 4 = 5'} />
      <Eq y={110} start={c(7, 0.2)} tex={'AC^2 = AB\\,(AB + BC)'} />
      <Chip x={1000} y={245} start={c(7, 0.45)} color={PUR} size={40}>only when angle B = 2 × angle C</Chip>
      <div style={{ opacity: 1 - ease(f, c(7, 0), 8) }}><Badge x={1640} y={215} value="5" start={c(6, 0.72)} /></div>
      <Chime start={Math.max(0, c(7, 0) - 14)} />
      <Stage>
        <Poly pts={[g.A, g.C, g.F]} fill={BLU} o={0.12 * win(f, c(0, 0.05), c(0, 0.5)) * 2} />
        <Poly pts={[g.A, g.B, g.C]} fill={PUR} o={0.2 * win(f, c(0, 0.5), c(0, 0.9))} />
        <g opacity={keepF}>
          <Poly pts={[g.C, g.B, g.F]} fill={ORG} o={0.12} />
        </g>
        <MainFig g={g} p={{ cArc: 1, aArc: 1, f4: 1, f6: 1, bcO: 1, q: 1 - ease(f, c(6, 0.4), 8), five: ease(f, c(6, 0.4), 8) * 0 }} />
        <g opacity={keepF}>
          <Seg a={g.B} b={g.F} color={ORG} w={11} />
          <Seg a={g.C} b={g.F} color={C.ink} w={8} />
          <Dot p={g.F} />
          <Lbl p={add(g.F, [50, 28])} text="F" />
          <Arc v={g.F} a={g.B} b={g.C} r={56} color={GRN} o={1} />
          <Arc v={g.C} a={g.B} b={g.F} r={56} color={GRN} o={1} />
          <Tk a={g.B} b={g.C} o={1} n={2} color={ORG} />
          <Tk a={g.B} b={g.F} o={1} n={2} color={ORG} />
        </g>
        {back > 0 && back < 1 && <Swing B={g.B} Cc={g.C} F={g.F} p={1 - back} />}
        <Arc v={g.A} b={g.B} a={g.C} r={64} color={PUR} o={1} />
        <Arc v={g.B} a={g.A} b={g.C} r={46} color={GRN} o={1} />
        <Arc v={g.B} a={g.A} b={g.C} r={62} color={GRN} o={1} />
        <Poly pts={[g.A, g.C, g.F]} fill="none" o={win(f, c(0, 0.05), c(0, 0.5))} stroke={BLU} sw={12} />
        <Poly pts={[g.A, g.B, g.C]} fill="none" o={win(f, c(0, 0.5), c(0, 0.95))} stroke={PUR} sw={12} />
        <Wedge v={g.A} b={g.B} a={g.C} r={90} color={PUR} o={0.4 * win(f, c(1, 0.2), c(1, 0.4))} />
        <Wedge v={g.F} a={g.B} b={g.C} r={90} color={GRN} o={0.4 * win(f, c(1, 0.4), c(1, 0.6)) * keepF} />
        <Wedge v={g.C} a={g.A} b={g.B} r={90} color={GRN} o={0.4 * win(f, c(1, 0.6), c(1, 0.8))} />
        {/* the bracket under A-F */}
        <Dim p={g.A} q={g.F} ref={g.C} off={105} t={0.62} text="9" o={ease(f, c(4, 0.2), 10) * keepF} />
        <Lbl p={add(mid(g.A, g.B), [0, 50])} text="4" />
        <Lbl p={n5} text="5" color={OK} size={70} o={ease(f, c(5, 0.55), 10) * (1 - back) + ease(f, c(6, 0.4), 8) * 0 + back * ease(f, c(5, 0.55), 10)} />
        {/* panel pair, same pose */}
        <PanelTri pts={sm} labels={['A', 'B', 'C']} o={pull > 0 ? 1 : 0} fill="#efeaff" />
        <PanelTri pts={bg} labels={['A', 'C', 'F']} o={pull > 0 ? 0.0 + 1 : 0} />
      </Stage>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; h?: number; start: number; title: string; mstart: number }> = ({ x, y, h = 335, start, title, mstart }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const m = ease(f, mstart, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 840, height: h, boxSizing: 'border-box', background: C.card, border: `7px solid ${RED}`, borderRadius: 28, padding: '10px 30px', ...s }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: RED, display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 14, padding: '0 20px' }}>{title[0]}</span>
        <Tex tex={title.slice(1)} size={56} color={RED} />
      </div>
      <svg width={64} height={64} viewBox="0 0 20 20" style={{ position: 'absolute', right: 26, top: 20, opacity: m }}><path d="M3 3L17 17M17 3L3 17" stroke={RED} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
    </div>
  );
};
const RA: React.FC<{ p: Pt; o?: number }> = ({ p, o = 1 }) => <path d={`M ${p[0]} ${p[1]} l 22 0 l 0 -22`} fill="none" stroke={C.ink} strokeWidth={5} opacity={o} />;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X0 = 100, X1 = 980, Y0 = 125, Y1 = 480;
  // A sketch: B right angle at the bottom left, legs 4 and 4
  const sA = 50;
  const Bs: Pt = [X0 + 560, Y0 + 252];
  const As: Pt = [Bs[0], Bs[1] - 4 * sA], Cs: Pt = [Bs[0] + 4 * sA, Bs[1]];
  // D sketch: right angle at A, AB = 4 going up, 30-60-90
  const sD = 36;
  const Ad: Pt = [X1 + 518, Y0 + 245], Bd: Pt = [Ad[0], Ad[1] - 4 * sD], Cd: Pt = [Ad[0] + 4 * Math.sqrt(3) * sD, Ad[1]];
  // E sketch: stretched figure
  const sE = 28;
  const ge = geo(MV, [sE, X0 + 440, Y1 + 215]);
  const o45 = ease(f, c(1, 0.2), 8);
  const oA = ease(f, c(1, 0.1), 10), oD = ease(f, c(3, 0.1), 10), oE = ease(f, c(4, 0.35), 10);
  return (
    <>
      <TrapCard x={X0} y={Y0} start={c(0, 0.05)} title={'A2\\sqrt5'} mstart={c(1, 0.6)} />
      <Eq x={X0 + 40} y={Y0 + 100} size={52} start={c(0, 0.35)} tex={'6^2 - 4^2 = 20'} />
      <Eq x={X0 + 40} y={Y0 + 215} size={52} start={c(1, 0.5)} color={RED} tex={'2\\sqrt5 \\neq 4'} />
      <TrapCard x={X1} y={Y0} start={c(2, 0.05)} title={'D2\\sqrt{13}'} mstart={c(3, 0.6)} />
      <Eq x={X1 + 40} y={Y0 + 100} size={52} start={c(2, 0.35)} tex={'6^2 + 4^2 = 52'} />
      <Eq x={X1 + 40} y={Y0 + 175} size={52} start={c(3, 0.45)} tex={'BC = 2 \\cdot 4 = 8'} />
      <Eq x={X1 + 40} y={Y0 + 250} size={52} start={c(3, 0.7)} color={RED} tex={'2\\sqrt{13} \\neq 8'} />
      <TrapCard x={X0} y={Y1} start={c(4, 0.05)} title={'E9'} mstart={c(4, 0.8)} />
      <Eq x={X0 + 40} y={Y1 + 105} size={52} start={c(4, 0.3)} tex={'AF = 9'} />
      <Eq x={X0 + 40} y={Y1 + 215} size={52} start={c(4, 0.65)} color={RED} tex={'9 - 4 = 5'} />
      <TrapCard x={X1} y={Y1} start={c(5, 0.05)} title={'B9/2'} mstart={c(5, 0.8)} />
      <Eq x={X1 + 40} y={Y1 + 130} size={52} start={c(5, 0.15)} tex={'AF = 4 + 4\\tfrac12 = 8\\tfrac12'} />
      <Eq x={X1 + 40} y={Y1 + 235} size={52} start={c(5, 0.55)} color={RED} tex={'4 \\times 8\\tfrac12 = 34 \\neq 36'} />
      <Stage>
        {/* A sketch */}
        <g opacity={oA}>
          <Poly pts={[As, Bs, Cs]} fill={C.bg} o={1} stroke={C.ink} sw={7} />
          <RA p={[Bs[0] + 2, Bs[1] - 2]} />
          <Lbl p={[As[0] - 38, As[1] + 4]} text="A" size={48} />
          <Lbl p={[Bs[0] - 38, Bs[1] + 12]} text="B" size={48} />
          <Lbl p={[Cs[0] + 38, Cs[1] + 12]} text="C" size={48} />
          <Lbl p={[As[0] + 50, As[1] + 122]} text="45°" size={48} color={GRN} o={o45} />
          <Lbl p={[Cs[0] - 95, Cs[1] - 26]} text="45°" size={48} color={GRN} o={o45} />
          <Lbl p={[As[0] - 40, (As[1] + Bs[1]) / 2]} text="4" size={50} color={BLU} />
          <Lbl p={[(Bs[0] + Cs[0]) / 2, Bs[1] + 42]} text="4" size={50} color={BLU} />
        </g>
        {/* D sketch */}
        <g opacity={oD}>
          <Poly pts={[Ad, Bd, Cd]} fill={C.bg} o={1} stroke={C.ink} sw={7} />
          <RA p={[Ad[0] + 2, Ad[1] - 2]} />
          <Lbl p={[Ad[0] - 38, Ad[1] + 12]} text="A" size={48} />
          <Lbl p={[Bd[0] - 38, Bd[1] + 4]} text="B" size={48} />
          <Lbl p={[Cd[0] + 34, Cd[1] + 12]} text="C" size={48} />
          <Lbl p={[Cd[0] - 128, Cd[1] - 27]} text="30°" size={48} color={GRN} o={ease(f, c(3, 0.15), 8)} />
          <Lbl p={[Bd[0] + 50, Bd[1] + 78]} text="60°" size={48} color={GRN} o={ease(f, c(3, 0.24), 8)} />
          <Lbl p={[Ad[0] - 38, (Ad[1] + Bd[1]) / 2]} text="4" size={50} color={BLU} />
          <Lbl p={[(Bd[0] + Cd[0]) / 2 + 22, (Bd[1] + Cd[1]) / 2 - 38]} text="8" size={50} color={ORG} o={ease(f, c(3, 0.45), 8)} />
        </g>
        {/* E sketch */}
        <g opacity={oE}>
          <Poly pts={[ge.A, ge.B, ge.C]} fill={C.bg} o={1} stroke={C.ink} sw={6} />
          <Seg a={ge.B} b={ge.F} color={ORG} w={9} />
          <Seg a={ge.C} b={ge.F} color={C.ink} w={6} />
          <Lbl p={add(ge.A, [-34, 20])} text="A" size={48} />
          <Lbl p={add(ge.B, [8, 40])} text="B" size={48} />
          <Lbl p={add(ge.C, [0, -36])} text="C" size={48} />
          <Lbl p={add(ge.F, [34, 20])} text="F" size={48} />
          <Dim p={ge.A} q={ge.F} ref={ge.C} off={84} t={0.62} text="9" size={48} o={1} color={RED} />
        </g>
      </Stage>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ g: G; f: number; c: (i: number, t?: number) => number; mode: 'q' | 'a' }> = ({ g, f, c, mode }) => {
  const nBC = outN(g.B, g.C, g.A), nAC = outN(g.A, g.C, g.B);
  const ub = unit(sub(lerp(g.A, g.C, 0.3), g.B)); // roughly the bisector region (only used for the chip)
  void ub;
  const bis = unit(add(unit(sub(g.A, g.B)), unit(sub(g.C, g.B))));
  const q = mode === 'q';
  const swing = q ? 0 : ease(f, c(0, 0.15), 40);
  const aF = unit(add(unit(sub(g.B, g.F)), unit(sub(g.C, g.F))));
  const cm = unit(add(unit(sub(g.B, g.C)), unit(sub(g.F, g.C))));
  const cf = q ? 0 : ease(f, c(1, 0.1), 24);
  const gr = q ? 0 : ease(f, c(1, 0.4), 10);
  return (
    <g>
      <Poly pts={[g.A, g.B, g.C]} fill={C.card} o={1} />
      <Poly pts={[g.C, g.B, g.F]} fill={ORG} o={0.12 * cf} />
      <Seg a={g.A} b={g.B} color={C.ink} />
      <Seg a={g.B} b={g.C} color={C.ink} />
      <Seg a={g.A} b={g.C} color={C.ink} />
      <Seg a={g.A} b={g.C} color={ORG} w={11} o={ease(f, c(1, 0.0) * 0 + (q ? c(1, 0.05) : 0), 10) * (q ? 1 : 0) + (q ? 0 : 1)} />
      {!q && <Swing B={g.B} Cc={g.C} F={g.F} p={swing} color={C.ink} />}
      <Seg a={g.C} b={lerp(g.C, g.F, cf)} color={C.ink} />
      <Dot p={g.F} o={swing > 0.95 ? 1 : 0} />
      <Lbl p={add(g.F, [50, 28])} text="F" o={swing > 0.95 ? 1 : 0} />
      <Arc v={g.C} a={g.A} b={g.B} r={40} color={GRN} o={1} />
      <Arc v={g.B} a={g.A} b={g.C} r={40} color={GRN} o={q ? 1 : 1 - gr} />
      <Arc v={g.B} a={g.A} b={g.C} r={40} color={GRN} o={gr} />
      <Arc v={g.B} a={g.A} b={g.C} r={52} color={GRN} o={gr} />
      <Arc v={g.F} a={g.B} b={g.C} r={44} color={GRN} o={gr} />
      <Arc v={g.C} a={g.B} b={g.F} r={44} color={GRN} o={gr} />
      <Tag p={add(g.B, [-120, -50])} text="2 ×" bg={GRN} size={40} o={q ? 1 : 0} />
      <Lbl p={add(g.A, [-46, 24])} text="A" />
      <Lbl p={add(g.B, [50, 28])} text="B" />
      <Lbl p={add(g.C, [0, -44])} text="C" />
      {void aF}{void cm}{void nBC}{void nAC}
    </g>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = geo(VV, GV0);
  const nBC = outN(g.B, g.C, g.A), nAC = outN(g.A, g.C, g.B);
  return (
    <>
      <Card y={125} start={4} size={52}>Same kind of triangle, but now <Mark on={c(0, 0.3)}>AB = 9</Mark> and <Mark on={c(0, 0.75)}>BC = 16</Mark>. <Mark on={c(1, 0.3)}>Find AC.</Mark></Card>
      <Stage>
        <VarFig g={g} f={f} c={c} mode="q" />
        <Lbl p={[mid(g.A, g.B)[0], g.A[1] + 50]} text="9" o={ease(f, c(0, 0.5), 8)} />
        <Lbl p={add(mid(g.B, g.C), mul(nBC, 60))} text="16" o={ease(f, c(0, 0.9), 8)} />
        <Lbl p={add(mid(g.A, g.C), mul(nAC, 60))} text="?" color={ORG} size={90} o={ease(f, c(1, 0.2), 10)} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(VV, GV0);
  const nBC = outN(g.B, g.C, g.A), nAC = outN(g.A, g.C, g.B);
  return (
    <>
      <Card y={125} start={4} size={52} border={PUR}>AB = 9 and BC = 16. Find AC.</Card>
      <Countdown scene={scene} seconds={5} x={1440} y={640} tick={TICK} />
      <Stage>
        <VarFig g={g} f={f} c={() => 0} mode="q" />
        <Lbl p={[mid(g.A, g.B)[0], g.A[1] + 50]} text="9" />
        <Lbl p={add(mid(g.B, g.C), mul(nBC, 60))} text="16" />
        <Lbl p={add(mid(g.A, g.C), mul(nAC, 60))} text="?" color={ORG} size={90} />
      </Stage>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = geo(VV, gl(GV0, GV1, ease(f, c(0, 0.02), 24)));
  const nBC = outN(g.B, g.C, g.A), nAC = outN(g.A, g.C, g.B);
  const sw = ease(f, c(0, 0.15), 40);
  return (
    <>
      <Eq y={130} start={c(0, 0.6)} tex={'9 + 16 = 25'} />
      <Eq y={250} start={c(1, 0.55)} tex={'AC \\cdot AC = AB \\cdot AF'} />
      <Eq y={370} start={c(2, 0.15)} tex={'AC^2 = 9 \\cdot 25 = 225'} />
      <Eq y={490} start={c(3, 0.1)} tex={'15 \\cdot 15 = 225'} />
      <Eq y={610} start={c(3, 0.55)} color={OK} tex={'AC = 15'} />
      <Badge x={1640} y={690} value="15" start={c(3, 0.7)} />
      <Chime start={Math.max(0, c(3, 0.95))} />
      <Stage>
        <VarFig g={g} f={f} c={c} mode="a" />
        <Lbl p={[mid(g.A, g.B)[0], g.A[1] + 50]} text="9" />
        <Lbl p={add(mid(g.B, g.C), mul(nBC, 60))} text="16" o={1 - sw} />
        <Lbl p={add(mid(g.B, g.F), [0, 50])} text="16" o={sw} />
        <Lbl p={add(mid(g.A, g.C), mul(nAC, 60))} text="?" color={ORG} size={90} o={1 - ease(f, c(3, 0.55), 8)} />
        <Lbl p={add(mid(g.A, g.C), mul(nAC, 60))} text="15" color={OK} size={70} o={ease(f, c(3, 0.6), 8)} />
        <Dim p={g.A} q={g.F} ref={g.C} off={88} text="25" o={ease(f, c(0, 0.75), 10)} />
      </Stage>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const L = geo(MV, [62, 250, 720]);
  const R = geo(MV, [62, 1000, 720]);
  const cutP = ease(f, c(0, 0.3), 24), strP = ease(f, c(0, 0.65), 24);
  const tk = ease(f, c(1, 0.2), 10);
  const pairO = ease(f, c(1, 0.6), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 250, top: 120, fontSize: 60, fontWeight: 900, color: GRN, ...fadeUp(f, c(0, 0.3)) }}>cut the big angle</div>
      <div style={{ position: 'absolute', left: 1000, top: 120, fontSize: 60, fontWeight: 900, color: ORG, ...fadeUp(f, c(0, 0.65)) }}>stretch a side</div>
      <Stage>
        {/* left: the cut */}
        <Poly pts={[L.A, L.B, L.D]} fill={PUR} o={0.2 * pairO} />
        <Poly pts={[L.A, L.B, L.C]} fill={C.card} o={0.0} />
        <Poly pts={[L.A, L.B, L.C]} fill="none" o={1} stroke={C.ink} sw={7} />
        <Seg a={L.B} b={lerp(L.B, L.D, cutP)} color={GRN} w={8} />
        <Dot p={L.D} o={cutP > 0.95 ? 1 : 0} color={GRN} />
        <Lbl p={add(L.D, mul(outN(L.A, L.C, L.B), 44))} text="D" color={GRN} size={46} o={cutP > 0.95 ? 1 : 0} />
        <Tk a={L.D} b={L.B} o={tk} />
        <Tk a={L.D} b={L.C} o={tk} />
        <Lbl p={add(L.A, [-40, 20])} text="A" size={46} />
        <Lbl p={add(L.B, [44, 24])} text="B" size={46} />
        <Lbl p={add(L.C, [0, -40])} text="C" size={46} />
        {/* right: the stretch */}
        <Poly pts={[R.C, R.B, R.F]} fill={ORG} o={0.12 * strP} />
        <Poly pts={[R.A, R.B, R.C]} fill={PUR} o={0.2 * pairO} />
        <Poly pts={[R.A, R.B, R.C]} fill="none" o={1} stroke={C.ink} sw={7} />
        <Seg a={R.B} b={lerp(R.B, R.F, strP)} color={ORG} w={10} />
        <Seg a={R.C} b={lerp(R.C, R.F, strP)} color={C.ink} w={7} />
        <Dot p={R.F} o={strP > 0.95 ? 1 : 0} />
        <Lbl p={add(R.F, [44, 24])} text="F" size={46} o={strP > 0.95 ? 1 : 0} />
        <Tk a={R.B} b={R.C} o={tk} n={2} color={ORG} />
        <Tk a={R.B} b={R.F} o={tk} n={2} color={ORG} />
        <Lbl p={add(R.A, [-40, 20])} text="A" size={46} />
        <Lbl p={add(R.B, [44, 24])} text="B" size={46} />
        <Lbl p={add(R.C, [0, -40])} text="C" size={46} />
      </Stage>
      <Chip x={250} y={215} start={c(1, 0.7)} color={GRN} size={40}>two equal sides</Chip>
      <Chip x={1000} y={215} start={c(1, 0.7)} color={PUR} size={40}>same-shape triangles</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-cut': Cut,
  'sol1-scale': Scale,
  'sol2-build': Build,
  'sol2-match': Match,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Find / BC?", the triangle with 4, 6, an orange "?" on BC. No answer, no D, no F.
export const Thumb: React.FC = () => {
  const g = geo(MV, [95, 130, 540]);
  const n6 = outN(g.A, g.C, g.B), nBC = outN(g.B, g.C, g.A);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Find', <span style={{ color: RED }}>BC?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <Poly pts={[g.A, g.B, g.C]} fill={C.card} o={1} stroke={C.ink} sw={14} />
        <Seg a={g.B} b={g.C} color={ORG} w={20} />
        <Arc v={g.C} a={g.A} b={g.B} r={52} color={GRN} o={1} w={12} />
        <Arc v={g.B} a={g.A} b={g.C} r={52} color={GRN} o={1} w={12} />
        <Arc v={g.B} a={g.A} b={g.C} r={82} color={GRN} o={1} w={12} />
        <Lbl p={[mid(g.A, g.B)[0], g.A[1] + 56]} text="4" size={84} />
        <Lbl p={add(mid(g.A, g.C), mul(n6, 58))} text="6" size={84} />
        <Lbl p={add(mid(g.B, g.C), mul(nBC, 66))} text="?" color={ORG} size={150} />
        <Lbl p={add(g.A, [-46, 28])} text="A" size={64} />
        <Lbl p={add(g.B, [48, 28])} text="B" size={64} />
        <Lbl p={add(g.C, [56, -10])} text="C" size={64} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
