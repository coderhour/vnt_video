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
import WORDS from './words.json';

export const SLUG = '2026-12-28-double-angle-sides-9-and-7';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // angle A
const GRN = '#0cc281'; // the size of angle C
const ORG = '#f59e0b'; // the unknown side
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json); throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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
const MV: V = { AB: 9, BC: 7, C: [9.7778, 6.9567] };
const VV: V = { AB: 16, BC: 9, C: [17.9688, 8.7823] };
// before the pause: the angles are true (B = 2C), the lengths are NOT to scale, so no ruler gives the answer (verify.py)
const MP: V = { AB: 9, BC: 4.8384, C: [10.1186, 4.7073] };
const VP: V = { AB: 16, BC: 11.8784, C: [17.5299, 11.7795] };
const vl = (a: V, b: V, t: number): V => ({ AB: a.AB, BC: a.BC + (b.BC - a.BC) * t, C: [a.C[0] + (b.C[0] - a.C[0]) * t, a.C[1] + (b.C[1] - a.C[1]) * t] });
type GP = [number, number, number]; // [px per unit, origin x, origin y]
const geo = (v: V, [s, ox, oy]: GP) => {
  const p = (x: number, y: number): Pt => [ox + s * x, oy - s * y];
  return { A: p(0, 0), B: p(v.AB, 0), C: p(v.C[0], v.C[1]), D: p((v.C[0] * v.AB) / (v.AB + v.BC), (v.C[1] * v.AB) / (v.AB + v.BC)), F: p(v.AB + v.BC, 0) };
};
type G = ReturnType<typeof geo>;
const gl = (a: GP, b: GP, t: number): GP => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const GMP: GP = [74, 160, 690]; // main figure, before the pause
const GM0: GP = [76, 160, 755]; // main figure, solution 1
const GM2: GP = [52, 120, 700]; // main figure, solution 2 (F fits)
const GV0: GP = [44, 140, 700]; // variant, before the stretch
const GV1: GP = [35, 115, 700]; // variant, after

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
  const gap = (text ?? '').length * size * 0.3 + 18; // the bracket line stops short of its label
  const e = (x: Pt, s: number): [Pt, Pt] => [add(x, mul(n, -s)), add(x, mul(n, s))];
  const [a0, a1] = e(a, 14), [b0, b1] = e(b, 14);
  return (
    <g opacity={o}>
      {text === undefined ? (
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
      ) : (
        <>
          <line x1={a[0]} y1={a[1]} x2={m[0] - d[0] * gap} y2={m[1] - d[1] * gap} stroke={color} strokeWidth={6} strokeLinecap="round" />
          <line x1={m[0] + d[0] * gap} y1={m[1] + d[1] * gap} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
        </>
      )}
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
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1000, size = 56, color = C.ink, out }) => {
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


/** Several parts on one row, each fading in at its own frame (a result shows only when it is said). Strings are KaTeX. */
const Row: React.FC<{ y: number; parts: [string, number][]; x?: number; size?: number; color?: string; out?: number }> = ({ y, parts, x = 1000, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0 || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, opacity: o }}>
      {parts.map(([t, s], i) => (
        <div key={i} style={fadeUp(f, s)}>
          <Tex tex={t} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

const CH = ['8', '11', '12', '14', '16'];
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
  f9: number; f7: number; qAC: number; xAC: number; n12: number; acO: number; frAD: number; frDC: number; frDB: number;
  glAB: number; glAC: number; glAD: number; glDC: number; wC: number; wB1: number; wB2: number; wBw: number; wA: number; outline: number; bLow: number;
}>;
const MainFig: React.FC<{ g: G; p: MF; bo?: number }> = ({ g, p, bo = 185 }) => {
  const { A, B, C: Cc, D } = g;
  const z = (k: keyof MF) => p[k] ?? 0;
  const ub = unit(sub(D, B));
  const nAC = outN(A, Cc, B);
  const nBC = outN(B, Cc, A);
  const mAB = mid(A, B), mBC = mid(B, Cc), mAD = mid(A, D), mDC = mid(D, Cc), mDB = mid(D, B);
  const nDB = outN(D, B, A);
  const bl = (text: string, color: string, size: number, o: number) => <Dim p={A} q={Cc} ref={B} off={bo} text={text} color={color} size={size} o={o} />;
  return (
    <g>
      <Poly pts={[A, B, Cc]} fill={C.card} o={1} />
      <Poly pts={[D, B, Cc]} fill={GRN} o={0.2 * z('shDBC')} />
      <Poly pts={[A, B, D]} fill={PUR} o={0.2 * z('shABD')} />
      <Poly pts={[A, B, Cc]} fill={PUR} o={0.14 * z('shABC')} />
      {/* glows */}
      <Seg a={A} b={B} color={BLU} w={26} o={0.35 * z('glAB')} />
      <Seg a={A} b={Cc} color={BLU} w={26} o={0.35 * z('glAC')} />
      <Seg a={A} b={D} color={BLU} w={26} o={0.35 * z('glAD')} />
      <Seg a={D} b={Cc} color={BLU} w={26} o={0.35 * z('glDC')} />
      <Seg a={A} b={B} color={C.ink} />
      <Seg a={A} b={Cc} color={C.ink} />
      <Seg a={B} b={Cc} color={C.ink} />
      <Seg a={A} b={Cc} color={ORG} w={11} o={z('acO')} />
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
      <Arc v={B} a={D} b={Cc} r={60} color={GRN} o={z('bSplit')} />
      <Arc v={A} b={B} a={Cc} r={64} color={PUR} o={z('aArc')} />
      <Tag p={add(B, mul(ub, 112))} text="2 ×" bg={GRN} o={z('bWhole')} />
      {/* ticks */}
      <Tk a={D} b={B} o={z('tkDB')} />
      <Tk a={D} b={Cc} o={z('tkDC')} />
      {/* side labels: AC on a bracket outside the side */}
      <Lbl p={[mAB[0], mAB[1] + 50]} text="9" o={z('f9')} />
      <Lbl p={add(mBC, mul(nBC, 62))} text="7" o={z('f7')} />
      {bl('?', ORG, 90, z('qAC') * (1 - z('xAC')))}
      {bl('x', ORG, 80, z('xAC') * (1 - z('n12')))}
      {bl('12', OK, 80, z('n12'))}
      <TexL p={add(mAD, mul(nAC, 92))} tex={'\\dfrac{81}{x}'} o={z('frAD')} />
      <TexL p={add(mDC, mul(nAC, 92))} tex={'\\dfrac{63}{x}'} o={z('frDC')} color={GRN} />
      <TexL p={add(add(mDB, mul(nDB, 95)), mul(ub, 55))} tex={'\\dfrac{63}{x}'} o={z('frDB')} color={GRN} />
      {/* points */}
      <Dot p={D} o={z('d')} color={GRN} />
      <Lbl p={add(D, mul(nAC, 52))} text="D" color={GRN} o={z('d')} />
      <Lbl p={add(A, [-46, 24])} text="A" />
      <Lbl p={add(B, [50 - 50 * z('bLow'), 28 + 24 * z('bLow')])} text="B" />
      <Lbl p={add(Cc, [0, -44])} text="C" />
    </g>
  );
};

// ---------- panel triangles (copy and whole, same pose) ----------
const PW: GP = [32, 1495, 690];
const panelW = geo(MV, PW);
const PCA: Pt = [1070, 690];
// ABD in the pose of the whole triangle, 3/4 of its size: A, B (top), D (right)
const panelCopy = (): [Pt, Pt, Pt] => [PCA, add(PCA, mul(sub(panelW.C, panelW.A), 0.75)), add(PCA, mul(sub(panelW.B, panelW.A), 0.75))];
const PanelTri: React.FC<{ pts: [Pt, Pt, Pt]; labels: [string, string, string]; o: number; fill?: string; gl?: [number, number, number]; glc?: [string, string, string]; lc?: string; gi?: 1 | 2 }> = ({ pts, labels, o, fill = C.card, gl: gg = [0, 0, 0], glc = [PUR, GRN, GRN], lc = C.ink, gi = 1 }) => {
  if (o <= 0) return null;
  const cen: Pt = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
  return (
    <g opacity={o}>
      <Poly pts={pts} fill={fill} o={1} />
      {range(3).map((i) => <Seg key={i} a={pts[i]} b={pts[(i + 1) % 3]} color={glc[i]} w={28} o={0.45 * gg[i]} />)}
      {range(3).map((i) => <Seg key={i} a={pts[i]} b={pts[(i + 1) % 3]} color={C.ink} />)}
      {/* the two matching angles: purple A, green at the top (index gi) */}
      <Arc v={pts[0]} a={pts[2]} b={pts[1]} r={44} color={PUR} o={1} w={7} />
      <Arc v={pts[gi]} a={pts[0]} b={pts[3 - gi]} r={34} color={GRN} o={1} w={7} />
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

// ---------- solution 2: stretch ----------
const swingAng = (B: Pt, Cc: Pt) => (Math.atan2(Cc[1] - B[1], Cc[0] - B[0]) * 180) / Math.PI; // BC direction, deg (screen)
const Swing: React.FC<{ B: Pt; Cc: Pt; F: Pt; p: number; color?: string; o?: number }> = ({ B, Cc, F, p, color = BLU, o = 1 }) => {
  const a0 = swingAng(B, Cc);
  const L = F[0] - B[0];
  const a1 = a0 - a0 * p; // sweeps clockwise on screen up to the +x direction
  const e: Pt = [B[0] + L * Math.cos(rad(a1)), B[1] + L * Math.sin(rad(a1))];
  const s0: Pt = [B[0] + L * Math.cos(rad(a0)), B[1] + L * Math.sin(rad(a0))];
  return (
    <g opacity={o}>
      {p > 0.01 && <path d={`M ${s0[0]} ${s0[1]} A ${L} ${L} 0 0 1 ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={5} strokeDasharray="6 14" strokeLinecap="round" opacity={0.7} />}
      <Seg a={B} b={e} color={color} w={11} />
    </g>
  );
};

// ---------- scenes ----------
const mk = (scene: Scene) => ({
  c: (i: number, t = 0) => at(scene, i, t),
  w: (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(scene, i, phrase, skip, off, nth),
});

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { c, w } = mk(scene);
  const g = geo(MP, GMP);
  return (
    <>
      <Eq x={1000} y={400} start={c(1, 0.15)} size={84} tex={'AC = 2 \\times AB\\ ?'} />
      <Stage>
        <MainFig g={g} p={{ cArc: ease(f, 2, 10), bWhole: ease(f, 2, 10), wBw: win(f, w(0, 'angle b'), w(0, 'angle b') + 24), wC: win(f, w(0, 'double angle c', 2), w(0, 'double angle c', 2) + 24), glAC: win(f, w(1, 'a c'), w(1, 'a c') + 24), glAB: win(f, w(1, 'a b'), w(1, 'a b') + 24) }} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { c, w } = mk(scene);
  const g = geo(MP, GMP);
  const bw = w(2, 'angle a b c'), cw = w(2, 'a c b');
  return (
    <>
      <Card y={125} start={-12} size={52}>
        In triangle ABC, <Mark on={bw}>angle ABC is twice angle ACB</Mark>. <Mark on={w(2, 'nine')}>AB = 9</Mark> and <span style={{ whiteSpace: 'nowrap' }}><Mark on={w(2, 'seven')}>BC = 7</Mark></span>. <Mark on={w(3, 'what')}>What is AC?</Mark>
      </Card>
      <ChoiceRow y={540} starts={[-12, -12, -12, -12, -12]} size={56} />
      <Stage>
        <MainFig g={g} p={{ cArc: 1, bWhole: 1, wBw: win(f, bw, bw + 24), wC: win(f, cw, cw + 24), f9: ease(f, w(2, 'nine'), 8), f7: ease(f, w(2, 'seven'), 8), acO: ease(f, w(3, 'a c'), 10), qAC: ease(f, w(3, 'a c'), 10) }} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { c, w } = mk(scene);
  const g = geo(MP, GMP);
  const a1 = w(0, 'sits across'), a2 = w(0, 'sits across', 0, 0, 1);
  return (
    <>
      <Card y={125} start={-30} size={52}>In triangle ABC, angle ABC is twice angle ACB. AB = 9 and <span style={{ whiteSpace: 'nowrap' }}>BC = 7</span>. What is AC?</Card>
      <ChoiceRow y={540} starts={[-30, -30, -30, -30, -30]} size={56} />
      <Stage>
        <MainFig g={g} p={{ cArc: 1, bWhole: 1, f9: 1, f7: 1, acO: 1, qAC: 1, glAC: win(f, w(0, 'side a c'), a1 + 30) + win(f, w(1, 'side a c'), w(1, 'side a c') + 30), glAB: win(f, w(0, 'side a b'), a2 + 40), wBw: win(f, w(1, 'angle b'), w(1, 'angle b') + 30), wC: win(f, w(1, 'angle c'), w(1, 'angle c') + 30) }} />
        <Arw a={add(g.B, [-160, -110])} b={mid(g.A, g.C)} p={ease(f, a1, 40)} color={GRN} o={1 - ease(f, a2 - 6, 10)} />
        <Arw a={add(g.C, [-30, 80])} b={mid(g.A, g.B)} p={ease(f, a2, 40)} color={GRN} o={1 - ease(f, c(1, 0), 10)} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(MP, GMP);
  return (
    <>
      <div style={{ position: 'absolute', left: 1000, top: 92, width: 880, fontSize: 56, fontWeight: 800, ...fadeUp(f, 6) }}>What is AC?</div>
      <ChoiceRow y={182} starts={[10, 14, 18, 22, 26]} size={46} />
      <Countdown scene={scene} seconds={5} x={1440} y={585} tick={TICK} />
      <Stage>
        <MainFig g={g} p={{ cArc: 1, bWhole: 1, f9: 1, f7: 1, acO: 1, qAC: 1 }} />
      </Stage>
    </>
  );
};

const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { c, w } = mk(scene);
  const mo = ease(f, c(0, 0.02), 24); // from the pause figure to the true lengths
  const g = geo(vl(MP, MV, mo), gl(GMP, GM0, mo));
  const cut = ease(f, w(0, 'cut'), 30);
  const split = ease(f, w(0, 'one green on each side'), 12);
  const tkF = w(3, 'equals');
  const tk = ease(f, tkF, 10);
  const [pa, pb, pd] = panelCopy();
  const lift = ease(f, c(6, 0.12), 60);
  const src: [Pt, Pt, Pt] = [g.A, g.B, g.D];
  const cp = [0, 1, 2].map((i) => lerp(src[i], [pa, pb, pd][i], lift)) as [Pt, Pt, Pt];
  const wholeP: [Pt, Pt, Pt] = [panelW.A, panelW.C, panelW.B];
  return (
    <>
      <Eq x={1000} y={150} start={tkF} size={76} tex={'DB = DC'} />
      <Stage>
        <MainFig
          g={g}
          p={{
            cArc: 1, bWhole: 1 - split, bSplit: split, f9: 1, f7: 1, acO: 1, qAC: 1, cut, d: ease(f, w(1, 'call it d', 2), 8),
            shDBC: win(f, c(2, 0.1), c(4, 0.05)), shABD: ease(f, c(4, 0.05), 10) * (1 - ease(f, c(6, 0.1), 15)),
            wB1: win(f, w(2, 'at b'), w(2, 'at b') + 24) + win(f, w(3, 'equal angles'), w(3, 'equal angles') + 24), wC: win(f, w(2, 'at c'), w(2, 'at c') + 24),
            wB2: win(f, w(4, 'at b'), w(4, 'at b') + 24), aArc: ease(f, w(4, 'angle a', 1), 10), wA: win(f, w(4, 'angle a', 1), w(4, 'angle a', 1) + 24) + win(f, w(5, 'same angle'), w(5, 'same angle') + 24),
            outline: win(f, c(5, 0.05), c(5, 0.4)), tkDB: tk, tkDC: tk,
          }}
        />
        {/* L3: arrows from equal angles across to the sides */}
        <Arw a={add(g.C, [-10, 60])} b={mid(g.D, g.B)} p={ease(f, w(3, 'equal angles'), 30)} color={GRN} o={1 - ease(f, c(3, 0.85), 10)} />
        <Arw a={add(g.B, mul(unit(add(unit(sub(g.D, g.B)), unit(sub(g.C, g.B)))), 84))} b={mid(g.D, g.C)} p={ease(f, w(3, 'equal angles') + 12, 30)} color={GRN} o={1 - ease(f, c(3, 0.85), 10)} />
        {/* L6: lift a copy of ABD to the panel */}
        <PanelTri pts={wholeP} labels={['A', 'C', 'B']} o={ease(f, c(6, 0.02), 12)} />
        {lift > 0 && <PanelTri pts={cp} labels={['A', 'B', 'D']} o={1} fill="#efeaff" />}
      </Stage>
    </>
  );
};

const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { c, w } = mk(scene);
  const g = geo(MV, GM0);
  const copy = panelCopy();
  const wholeP: [Pt, Pt, Pt] = [panelW.A, panelW.C, panelW.B];
  const e = (s: number) => ease(f, s, 10);
  const xs = w(1, 'call that x', 2);
  const nine4 = w(4, 'nine over x'), e81 = w(4, 'eighty one over x');
  const nine6 = w(6, 'nine over x'), s63 = w(6, 'sixty three over x');
  const l7 = w(7, 'now');
  const l10 = w(10, 'c is twelve', 2);
  const t10 = w(10, 'twelve');
  const l11 = w(11, 'remember');
  const dcs = w(6, 'd c is');
  return (
    <>
      <Eq y={115} start={w(2, 'nine over x')} out={nine4 - 6} tex={'\\text{copy} = \\dfrac9x \\times \\text{whole}'} />
      <Row y={115} out={w(5, 'side d b') - 6} parts={[['AD = \\dfrac9x \\cdot 9', nine4], ['= \\dfrac{81}{x}', e81]]} />
      <Row y={115} out={l7} parts={[['DB = \\dfrac9x \\cdot 7', nine6], ['= \\dfrac{63}{x}', s63]]} />
      <Eq y={115} start={w(7, 'put')} out={t10 - 6} tex={'\\dfrac{81}{x} + \\dfrac{63}{x} = x'} />
      <Row y={280} out={t10 - 6} parts={[['81 + 63', w(8, 'eighty one plus sixty three')], ['= 144', w(8, 'one hundred forty four')]]} />
      <Eq y={385} start={w(8, 'forty four over x')} out={t10 - 6} tex={'\\dfrac{144}{x} = x'} />
      <Chip x={1000} y={545} start={w(9, 'multiply')} out={t10 - 6} color={GRN} size={48}>× x on both sides</Chip>
      <Eq y={665} start={w(9, 'times')} out={t10 - 6} tex={'144 = x \\cdot x'} />
      <Row y={120} out={l11 - 6} parts={[['12 \\cdot 12', w(10, 'twelve')], ['= 144', w(10, 'one hundred forty four')]]} />
      <Eq y={370} start={l10} color={OK} tex={'AC = 12'} />
      <Badge x={1700} y={440} value="12" start={l10 + 6} />
      <Chip x={1000} y={480} start={w(10, 'choice')} color={OK} size={48}>Choice C</Chip>
      <Chime start={Math.max(0, lineEnd(scene, 10))} />
      <StrikeChip x={1000} y={100} start={l11 + 2} strike={w(11, 'so')}>{T('AC = 2 \\times AB\\ ?', 64)}</StrikeChip>
      <Eq y={250} start={w(11, 'double nine')} color={RED} tex={'2 \\times 9 = 18 \\neq 12'} />
      <Stage>
        <MainFig
          g={g}
          p={{
            cArc: 1, bSplit: 1, cut: 1, aArc: 1, f9: 1, f7: 1, acO: 1, d: 1, tkDB: e(dcs - 20), tkDC: e(dcs), qAC: 1,
            xAC: e(xs), n12: e(l10), frAD: e(e81), frDB: e(s63), frDC: e(dcs),
            glAD: win(f, w(7, 'a d'), w(7, 'a d') + 22), glDC: win(f, w(7, 'd c'), w(7, 'd c') + 22), glAC: win(f, w(7, 'whole side'), w(7, 'whole side') + 30),
          }}
        />
        {/* the pair leaves when the main figure takes over (line 7) */}
        <g opacity={1 - e(l7)}>
          <PanelTri pts={wholeP} labels={['A', 'C', 'B']} o={1} gl={[win(f, c(0, 0.62), c(1, 0)), win(f, w(5, 'b c'), c(6, 0)), win(f, w(3, 'in the whole'), c(4, 0))]} glc={[GRN, GRN, PUR]} />
          <PanelTri pts={copy} labels={['A', 'B', 'D']} o={1} fill="#efeaff" gl={[win(f, c(0, 0.35), c(0, 0.62)), win(f, w(5, 'side d b'), c(6, 0)), win(f, w(3, 'side a d'), c(4, 0))]} glc={[PUR, GRN, PUR]} />
          <SideLbl pts={copy} i={0} text="9" o={e(w(1, 'nine'))} />
          <SideLbl pts={wholeP} i={0} text="x" color={ORG} o={e(xs)} />
          <SideLbl pts={copy} i={2} text="AD" o={e(w(3, 'side a d')) * (1 - e(e81))} color={PUR} />
          <SideLbl pts={copy} i={2} tex={'\\dfrac{81}{x}'} o={e(e81)} off={82} />
          <SideLbl pts={wholeP} i={2} text="9" o={e(w(3, 'nine'))} />
          <SideLbl pts={copy} i={1} off={72} text="DB" o={e(w(5, 'side d b')) * (1 - e(s63))} color={GRN} />
          <SideLbl pts={copy} i={1} tex={'\\dfrac{63}{x}'} o={e(s63)} color={GRN} off={74} />
          <SideLbl pts={wholeP} i={1} text="7" o={e(w(5, 'seven'))} />
        </g>
      </Stage>
    </>
  );
};

const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { c, w } = mk(scene);
  const mv = ease(f, c(1, 0.02), 24);
  const g = geo(MV, gl(GM0, GM2, mv));
  const sw = ease(f, w(1, 'by exactly'), 36);
  const dF = ease(f, w(1, 'new end f', 2), 8);
  const cf = ease(f, w(2, 'so'), 24);
  const grey = ease(f, w(2, 'two equal angles'), 10) * (1 - ease(f, c(5, 0.6), 10));
  const green = ease(f, c(5, 0.6), 10);
  const aCm = unit(add(unit(sub(g.B, g.F)), unit(sub(g.C, g.F))));
  const cm = unit(add(unit(sub(g.B, g.C)), unit(sub(g.F, g.C))));
  const R1 = '\\angle F + \\angle BCF + \\angle CBF = 180^\\circ';
  const R1c = '\\angle F + \\angle BCF + {\\color{#ef4343}\\cancel{\\angle CBF}} = 180^\\circ';
  const R2 = '\\angle ABC + \\angle CBF = 180^\\circ';
  const R2c = '\\angle ABC + {\\color{#ef4343}\\cancel{\\angle CBF}} = 180^\\circ';
  const tk = ease(f, w(1, 'b c', 1) + 10, 8);
  const X = 1000;
  return (
    <>
      <Eq x={X} y={120} start={c(3, 0.3)} size={50} out={c(5, 0.15)} tex={R1} />
      <Eq x={X} y={120} start={c(5, 0.15)} size={50} tex={R1c} />
      <Eq x={X} y={235} start={c(4, 0.3)} size={50} out={c(5, 0.15)} tex={R2} />
      <Eq x={X} y={235} start={c(5, 0.15)} size={50} tex={R2c} />
      <Eq x={X} y={365} start={c(5, 0.55)} size={50} color={OK} tex={'\\angle F + \\angle BCF = \\angle ABC'} />
      <Chip x={X} y={490} start={c(5, 0.75)} color={GRN} size={48}>two greens</Chip>
      <Stage>
        <Poly pts={[g.C, g.B, g.F]} fill={BLU} o={0.12 * cf} />
        <MainFig g={g} bo={110} p={{ bLow: mv, cArc: 1, bWhole: 1 - green, f9: 1, f7: 1, acO: 1, qAC: 1 }} />
        <Seg a={g.B} b={g.C} color={BLU} w={11} o={sw > 0 ? 1 : 0} />
        {sw > 0 && <Swing B={g.B} Cc={g.C} F={g.F} p={sw} />}
        <Tk a={g.B} b={g.C} o={tk} n={2} color={BLU} />
        <Tk a={g.B} b={g.F} o={tk} n={2} color={BLU} />
        <Lbl p={add(mid(g.B, g.F), [0, 56])} text="7" o={tk} />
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

// template triangle (A, B-spot, C-spot) in the panel, same pose for ABC and ACF (ACF is 4/3 of ABC)
const tmpl = (s: number, ox: number, oy = 740): [Pt, Pt, Pt] => {
  const g = geo(MV, [s, ox, oy]);
  return [g.A, g.B, g.C];
};
const SMALL = tmpl(22.5, 1140);
const BIG = tmpl(30, 1505);

const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { c, w } = mk(scene);
  const g = geo(MV, GM2);
  const pull = ease(f, w(1, 'in ours', 0, 10), 50);
  const sm = [g.A, g.B, g.C].map((p, i) => lerp(p, SMALL[i], pull)) as [Pt, Pt, Pt];
  const bg = [g.A, g.C, g.F].map((p, i) => lerp(p, BIG[i], pull)) as [Pt, Pt, Pt];
  const glA = win(f, w(2, 'a c over'), w(2, 'equals')), glF = win(f, w(2, 'a f over'), c(3, 0)); // the two matched pairs of sides
  const l5 = w(5, 'a c times'), l6 = w(6, 'when one');
  const l4 = w(4, 'nine plus seven');
  const l5end = w(5, 'c is twelve', 2);
  return (
    <>
      <Eq y={110} start={w(2, 'a c over')} out={w(3, 'a c times') - 6} tex={'\\dfrac{AC}{AB} = \\dfrac{AF}{AC}'} />
      <Eq y={110} start={w(3, 'a c times')} out={l5 - 6} tex={'AC \\cdot AC = AB \\cdot AF'} />
      <Row y={235} out={l5 - 6} parts={[['AF = 9 + 7', l4], ['= 16', w(4, 'sixteen')]]} />
      <Chip x={1560} y={247} start={w(4, 'but careful')} out={l5 - 6} color={RED} size={48}>not yet!</Chip>
      <Row y={110} out={l6 - 6} parts={[['AC \\cdot AC = 9 \\cdot 16', l5], ['= 144', w(5, 'one hundred forty four')]]} />
      <Eq y={235} start={l5end} out={l6 - 6} color={OK} tex={'AC = 12'} />
      <Eq y={110} start={l6} tex={'AC^2 = AB\\,(AB + BC)'} />
      <Chip x={1000} y={255} start={w(6, 'twice')} color={PUR} size={48}>only if angle B = 2 × C</Chip>
      <div style={{ opacity: 1 - ease(f, l6, 8) }}><Badge x={1740} y={310} value="12" start={l5end + 6} /></div>
      <Chime start={Math.max(0, lineEnd(scene, 5))} />
      <Stage>
        <Poly pts={[g.A, g.C, g.F]} fill={BLU} o={0.12 * win(f, c(0, 0.05), c(0, 0.5)) * 2} />
        <Poly pts={[g.A, g.B, g.C]} fill={PUR} o={0.2 * win(f, c(0, 0.5), c(0, 0.9))} />
        <Poly pts={[g.C, g.B, g.F]} fill={BLU} o={0.12} />
        <MainFig g={g} bo={110} p={{ bLow: 1, cArc: 1, aArc: 1, f9: 1, f7: 1, acO: 1, qAC: 1 - ease(f, l5end, 8), n12: ease(f, l5end, 8) }} />
        <Seg a={g.B} b={g.F} color={BLU} w={11} />
        <Seg a={g.B} b={g.C} color={BLU} w={11} />
        <Seg a={g.C} b={g.F} color={C.ink} w={8} />
        <Dot p={g.F} />
        <Lbl p={add(g.F, [50, 28])} text="F" />
        <Arc v={g.F} a={g.B} b={g.C} r={56} color={GRN} o={1} />
        <Arc v={g.C} a={g.B} b={g.F} r={56} color={GRN} o={1} />
        <Tk a={g.B} b={g.C} o={1} n={2} color={BLU} />
        <Tk a={g.B} b={g.F} o={1} n={2} color={BLU} />
        <Arc v={g.A} b={g.B} a={g.C} r={64} color={PUR} o={1} />
        <Arc v={g.B} a={g.A} b={g.C} r={46} color={GRN} o={1} />
        <Arc v={g.B} a={g.A} b={g.C} r={62} color={GRN} o={1} />
        <Poly pts={[g.A, g.C, g.F]} fill="none" o={win(f, c(0, 0.05), c(0, 0.5))} stroke={BLU} sw={12} />
        <Poly pts={[g.A, g.B, g.C]} fill="none" o={win(f, c(0, 0.5), c(0, 0.95))} stroke={PUR} sw={12} />
        <Wedge v={g.A} b={g.B} a={g.C} r={90} color={PUR} o={0.4 * win(f, w(1, 'share'), w(1, 'share') + 24)} />
        <Wedge v={g.F} a={g.B} b={g.C} r={90} color={GRN} o={0.4 * win(f, w(1, 'at f'), w(1, 'at f') + 24)} />
        <Wedge v={g.C} a={g.A} b={g.B} r={90} color={GRN} o={0.4 * win(f, w(1, 'at c'), w(1, 'at c') + 24)} />
        <Lbl p={add(mid(g.B, g.F), [0, 56])} text="7" />
        {/* the bracket under A-F */}
        <Dim p={g.A} q={g.F} ref={g.C} off={105} text="16" o={ease(f, w(4, 'sixteen'), 10)} />
        {/* panel pair, same pose */}
        <PanelTri pts={sm} labels={['A', 'B', 'C']} o={pull > 0 ? 1 : 0} fill="#efeaff" gi={2} gl={[glA, 0, glF]} glc={[ORG, GRN, BLU]} />
        <PanelTri pts={bg} labels={['A', 'C', 'F']} o={pull > 0 ? 1 : 0} gi={2} gl={[glA, 0, glF]} glc={[ORG, GRN, BLU]} />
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
const RA: React.FC<{ p: Pt; o?: number }> = ({ p, o = 1 }) => <path d={`M ${p[0]} ${p[1] - 22} l 22 0 l 0 22`} fill="none" stroke={C.ink} strokeWidth={5} opacity={o} />;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { c, w } = mk(scene);
  const X0 = 100, X1 = 980, Y0 = 125, Y1 = 480;
  const s = 22;
  // card A: number line 7 8 9, then the main triangle small
  const nl = (v: number): Pt => [X0 + 470 + (v - 7) * 165, Y0 + 165];
  const oNL = ease(f, w(0, 'choice a'), 10) * (1 - ease(f, c(1, 0.05), 10));
  const oFig = ease(f, c(1, 0.05), 10);
  const gA = geo(MV, [22, X0 + 440, Y0 + 245]);
  // card B: right angle at B (legs 9 up, 7 right); line 3 stretches the 7 to 9 (45-45-90)
  const Bb: Pt = [X1 + 540, Y0 + 243];
  const legC = 7 + 2 * ease(f, w(3, 'forty five'), 14);
  const Ab: Pt = [Bb[0], Bb[1] - 9 * s], Cb: Pt = [Bb[0] + legC * s, Bb[1]];
  const oB = ease(f, w(2, 'choice b'), 10);
  // card E: flat triangle
  const ge = (v: number): Pt => [X1 + 400 + v * 22, Y1 + 200];
  const oE = ease(f, w(5, 'squashed'), 10);
  return (
    <>
      <TrapCard x={X0} y={Y0} start={w(0, 'choice a')} title={'A8'} mstart={c(1, 0.6)} />
      <Eq x={X0 + 40} y={Y0 + 100} size={52} start={w(0, 'halfway')} tex={'7 < 8 < 9'} />
      <Eq x={X0 + 40} y={Y0 + 170} size={52} start={w(1, 'a c must')} tex={'AC > 9'} />
      <Eq x={X0 + 40} y={Y0 + 240} size={52} start={w(1, 'eight')} color={RED} tex={'8 < 9'} />
      <TrapCard x={X1} y={Y0} start={w(2, 'choice b')} title={'B11'} mstart={c(3, 0.7)} />
      <Eq x={X1 + 40} y={Y0 + 100} size={52} start={w(2, 'right angle')} tex={'9^2 + 7^2 = 130'} />
      <Eq x={X1 + 40} y={Y0 + 170} size={52} start={w(2, 'about')} tex={'\\sqrt{130} \\approx 11.4'} />
      <Eq x={X1 + 40} y={Y0 + 240} size={52} start={w(3, 'seven')} color={RED} tex={'7 \\neq 9'} />
      <TrapCard x={X0} y={Y1} start={w(4, 'choice d')} title={'D14'} mstart={c(4, 0.85)} />
      <Eq x={X0 + 40} y={Y1 + 110} size={52} start={w(4, 'double')} tex={'14 = 2 \\cdot 7'} />
      <Eq x={X0 + 40} y={Y1 + 205} size={52} start={w(4, 'but')} color={RED} tex={'14 \\cdot 14 = 196 \\neq 144'} />
      <TrapCard x={X1} y={Y1} start={w(5, 'choice e')} title={'E16'} mstart={c(5, 0.85)} />
      <Eq x={X1 + 40} y={Y1 + 110} size={52} start={w(5, 'a b plus')} tex={'9 + 7 = 16'} />
      <Stage>
        {/* A: number line, then the main triangle */}
        <g opacity={oNL}>
          <Seg a={nl(7)} b={nl(9)} color={C.ink} w={7} />
          {[7, 8, 9].map((v) => <Seg key={v} a={[nl(v)[0], nl(v)[1] - 16]} b={[nl(v)[0], nl(v)[1] + 16]} color={C.ink} w={7} />)}
          {[7, 8, 9].map((v) => <Lbl key={v} p={[nl(v)[0], nl(v)[1] + 56]} text={String(v)} size={52} color={v === 8 ? RED : C.ink} />)}
          <Dot p={[nl(8)[0], nl(8)[1]]} color={RED} r={14} />
        </g>
        <g opacity={oFig}>
          <Poly pts={[gA.A, gA.B, gA.C]} fill={C.bg} o={1} stroke={C.ink} sw={6} />
          <Seg a={gA.A} b={gA.C} color={ORG} w={10} />
          <Arc v={gA.C} a={gA.A} b={gA.B} r={26} color={GRN} o={1} w={6} />
          <Arc v={gA.B} a={gA.A} b={gA.C} r={22} color={GRN} o={1} w={6} />
          <Arc v={gA.B} a={gA.A} b={gA.C} r={32} color={GRN} o={1} w={6} />
          <Lbl p={add(gA.A, [-34, 14])} text="A" size={48} />
          <Lbl p={add(gA.B, [36, 22])} text="B" size={48} />
          <Lbl p={add(gA.C, [8, -36])} text="C" size={48} />
          <Lbl p={[mid(gA.A, gA.B)[0], gA.A[1] + 44]} text="9" size={48} color={BLU} />
        </g>
        {/* B: right angle at B */}
        <g opacity={oB}>
          <Poly pts={[Ab, Bb, Cb]} fill={C.bg} o={1} stroke={C.ink} sw={7} />
          <RA p={[Bb[0] + 2, Bb[1] - 2]} />
          <Lbl p={[Ab[0] - 36, Ab[1] - 4]} text="A" size={48} />
          <Lbl p={[Bb[0] - 36, Bb[1] + 14]} text="B" size={48} />
          <Lbl p={[Cb[0] + 38, Cb[1] + 14]} text="C" size={48} />
          <Lbl p={[Ab[0] - 40, (Ab[1] + Bb[1]) / 2]} text="9" size={48} color={BLU} />
          <Lbl p={[(Bb[0] + Cb[0]) / 2, Bb[1] + 46]} text={legC > 8 ? '9' : '7'} size={48} color={legC > 8 ? RED : BLU} />
          <Lbl p={[Cb[0] - 100, Cb[1] - 30]} text="45°" size={48} color={GRN} o={ease(f, w(3, 'forty five'), 8)} />
        </g>
        {/* E: a flat triangle, 9 and 7 end to end */}
        <g opacity={oE}>
          <Seg a={ge(0)} b={ge(9)} color={C.ink} w={8} />
          <Seg a={ge(9)} b={ge(16)} color={ORG} w={8} />
          <Dot p={ge(0)} r={10} /><Dot p={ge(9)} r={10} /><Dot p={ge(16)} r={10} />
          <Lbl p={[ge(0)[0], ge(0)[1] - 50]} text="A" size={48} />
          <Lbl p={[ge(9)[0], ge(9)[1] - 50]} text="B" size={48} />
          <Lbl p={[ge(16)[0], ge(16)[1] - 50]} text="C" size={48} />
          <Lbl p={[(ge(0)[0] + ge(9)[0]) / 2, ge(0)[1] + 46]} text="9" size={48} color={BLU} />
          <Lbl p={[(ge(9)[0] + ge(16)[0]) / 2, ge(0)[1] + 46]} text="7" size={48} color={BLU} />
        </g>
      </Stage>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ g: G; f: number; mode: 'q' | 'a'; sw: number; back: number; cf: number; gr: number; tk: number }> = ({ g, mode, sw, back, cf, gr, tk }) => {
  const q = mode === 'q';
  const p = sw * (1 - back);
  return (
    <g>
      <Poly pts={[g.A, g.B, g.C]} fill={C.card} o={1} />
      <Poly pts={[g.C, g.B, g.F]} fill={ORG} o={0.12 * cf} />
      <Seg a={g.A} b={g.B} color={C.ink} />
      <Seg a={g.B} b={g.C} color={C.ink} />
      <Seg a={g.A} b={g.C} color={C.ink} />
      <Seg a={g.B} b={g.C} color={ORG} w={11} />
      <Seg a={g.B} b={g.F} color={ORG} w={11} o={back > 0 ? 1 : 0} />
      {!q && <Swing B={g.B} Cc={g.C} F={g.F} p={p} color={ORG} />}
      <Seg a={g.C} b={lerp(g.C, g.F, cf)} color={C.ink} />
      <Dot p={g.F} o={sw > 0.95 ? 1 : 0} />
      <Lbl p={add(g.F, [50, 28])} text="F" o={sw > 0.95 ? 1 : 0} />
      <Tk a={g.B} b={g.C} o={tk} n={2} color={ORG} />
      <Tk a={g.B} b={g.F} o={tk} n={2} color={ORG} />
      <Lbl p={add(mid(g.B, g.F), [0, 56])} text="?" color={ORG} size={60} o={tk * (1 - back)} />
      <Arc v={g.C} a={g.A} b={g.B} r={40} color={GRN} o={1} />
      <Arc v={g.B} a={g.A} b={g.C} r={40} color={GRN} o={q ? 1 : 1 - gr} />
      <Arc v={g.B} a={g.A} b={g.C} r={40} color={GRN} o={gr} />
      <Arc v={g.B} a={g.A} b={g.C} r={52} color={GRN} o={gr} />
      <Arc v={g.F} a={g.B} b={g.C} r={44} color={GRN} o={gr} />
      <Arc v={g.C} a={g.B} b={g.F} r={44} color={GRN} o={gr} />
      <Tag p={add(g.B, [-120, -50])} text="2 ×" bg={GRN} size={48} o={q ? 1 : 0} />
      <Lbl p={add(g.A, [-46, 24])} text="A" />
      <Lbl p={add(g.B, [50 - 50 * sw, 28 + 24 * sw])} text="B" />
      <Lbl p={add(g.C, [0, -44])} text="C" />
    </g>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const g = geo(VP, GV0);
  const nBC = outN(g.B, g.C, g.A), nAC = outN(g.A, g.C, g.B);
  const bcs = w(1, 'b c');
  return (
    <>
      <Card y={125} start={4} size={52}>Same kind of triangle, but now <Mark on={w(0, 'sixteen')}>AB = 16</Mark> and <Mark on={w(0, 'twenty')}>AC = 20</Mark>. <Mark on={bcs}>Find BC.</Mark></Card>
      <Stage>
        <VarFig g={g} f={f} mode="q" sw={0} back={0} cf={0} gr={0} tk={0} />
        <Lbl p={[mid(g.A, g.B)[0], g.A[1] + 50]} text="16" o={ease(f, w(0, 'sixteen'), 8)} />
        <Lbl p={add(mid(g.A, g.C), mul(nAC, 60))} text="20" o={ease(f, w(0, 'twenty'), 8)} />
        <Lbl p={add(mid(g.B, g.C), mul(nBC, 62))} text="?" color={ORG} size={90} o={ease(f, bcs, 10)} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(VP, GV0);
  const nBC = outN(g.B, g.C, g.A), nAC = outN(g.A, g.C, g.B);
  return (
    <>
      <Card y={125} start={4} size={52} border={PUR}>AB = 16 and AC = 20. Find BC.</Card>
      <Countdown scene={scene} seconds={5} x={1440} y={640} tick={TICK} />
      <Stage>
        <VarFig g={g} f={f} mode="q" sw={0} back={0} cf={0} gr={0} tk={0} />
        <Lbl p={[mid(g.A, g.B)[0], g.A[1] + 50]} text="16" />
        <Lbl p={add(mid(g.A, g.C), mul(nAC, 60))} text="20" />
        <Lbl p={add(mid(g.B, g.C), mul(nBC, 62))} text="?" color={ORG} size={90} />
      </Stage>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { c, w } = mk(scene);
  const mo = ease(f, c(0, 0.02), 18); // from the pause figure to the true lengths
  const g = geo(vl(VP, VV, mo), gl(GV0, GV1, mo));
  const nBC = outN(g.B, g.C, g.A), nAC = outN(g.A, g.C, g.B);
  const sw = ease(f, w(0, 'past b'), 40);
  const back = ease(f, w(4, 'so b c'), 36);
  const cf = ease(f, w(1, 'the green'), 24);
  const gr = ease(f, w(1, 'angles match'), 10);
  const tk = ease(f, w(0, 'by the length'), 10);
  const s25 = w(3, 'twenty five');
  const nine = w(4, 'is nine');
  const X = 1100;
  return (
    <>
      <Eq x={X} y={100} start={w(1, 'a c times')} tex={'AC \\cdot AC = AB \\cdot AF'} />
      <Row x={X} y={205} parts={[['20', w(2, 'twenty')], ['\\cdot\\;20', w(2, 'times twenty', 1)], ['= 400', w(2, 'four hundred')]]} />
      <Row x={X} y={310} parts={[['400 =', w(2, 'four hundred', 0, 0, 1)], ['16 \\cdot AF', w(2, 'sixteen')]]} />
      <Row x={X} y={415} parts={[['16', w(3, 'sixteen')], ['\\cdot\\;25', s25], ['= 400', w(3, 'four hundred')]]} />
      <Eq x={X} y={520} start={w(3, 'a f is twenty five', 3)} tex={'AF = 25'} />
      <Row x={X} y={625} parts={[['25 - 16', w(4, 'twenty five')], ['= 9', nine]]} />
      <Eq x={X} y={730} start={w(4, 'b c is nine', 3)} color={OK} tex={'BC = 9'} />
      <Badge x={1700} y={730} value="9" start={w(4, 'b c is nine', 3) + 6} />
      <Chime start={Math.max(0, lineEnd(scene, 4))} />
      <Stage>
        <VarFig g={g} f={f} mode="a" sw={sw} back={back} cf={cf} gr={gr} tk={tk} />
        <Lbl p={[mid(g.A, g.B)[0], g.A[1] + 50]} text="16" />
        <Lbl p={add(mid(g.A, g.C), mul(nAC, 60))} text="20" />
        <Lbl p={add(mid(g.B, g.C), mul(nBC, 62))} text="?" color={ORG} size={90} o={1 - ease(f, nine, 8)} />
        <Lbl p={add(mid(g.B, g.C), mul(nBC, 62))} text="9" color={OK} size={80} o={back} />
        <Lbl p={add(mid(g.B, g.F), [0, 56])} text="9" color={OK} size={60} o={ease(f, nine, 8) * (1 - back)} />
        <Dim p={g.A} q={g.F} ref={g.C} off={112} text="25" o={ease(f, s25, 10)} />
      </Stage>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const L = geo(MV, [48, 170, 720]);
  const R = geo(MV, [48, 1000, 720]);
  const t1 = w(0, 'cut'), t2 = w(0, 'stretch');
  const cutP = ease(f, t1, 24), strP = ease(f, t2, 24);
  const tk = ease(f, w(1, 'two equal sides'), 10);
  const pairO = ease(f, w(1, 'same shape'), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 170, top: 120, fontSize: 60, fontWeight: 900, color: GRN, ...fadeUp(f, t1) }}>cut the big angle</div>
      <div style={{ position: 'absolute', left: 1000, top: 120, fontSize: 60, fontWeight: 900, color: BLU, ...fadeUp(f, t2) }}>stretch a side</div>
      <Stage>
        {/* left: the cut */}
        <Poly pts={[L.A, L.B, L.D]} fill={PUR} o={0.2 * pairO} />
        <Poly pts={[L.A, L.B, L.C]} fill="none" o={1} stroke={C.ink} sw={7} />
        <Seg a={L.B} b={lerp(L.B, L.D, cutP)} color={GRN} w={8} />
        <Dot p={L.D} o={cutP > 0.95 ? 1 : 0} color={GRN} />
        <Lbl p={add(L.D, mul(outN(L.A, L.C, L.B), 44))} text="D" color={GRN} size={48} o={cutP > 0.95 ? 1 : 0} />
        <Tk a={L.D} b={L.B} o={tk} />
        <Tk a={L.D} b={L.C} o={tk} />
        <Lbl p={add(L.A, [-40, 20])} text="A" size={48} />
        <Lbl p={add(L.B, [44, 24])} text="B" size={48} />
        <Lbl p={add(L.C, [0, -40])} text="C" size={48} />
        {/* right: the stretch */}
        <Poly pts={[R.C, R.B, R.F]} fill={BLU} o={0.12 * strP} />
        <Poly pts={[R.A, R.B, R.C]} fill={PUR} o={0.2 * pairO} />
        <Poly pts={[R.A, R.B, R.C]} fill="none" o={1} stroke={C.ink} sw={7} />
        <Seg a={R.B} b={lerp(R.B, R.F, strP)} color={BLU} w={10} />
        <Seg a={R.C} b={lerp(R.C, R.F, strP)} color={C.ink} w={7} />
        <Dot p={R.F} o={strP > 0.95 ? 1 : 0} />
        <Lbl p={add(R.F, [44, 24])} text="F" size={48} o={strP > 0.95 ? 1 : 0} />
        <Tk a={R.B} b={R.C} o={tk} n={2} color={BLU} />
        <Tk a={R.B} b={R.F} o={tk} n={2} color={BLU} />
        <Lbl p={add(R.A, [-40, 20])} text="A" size={48} />
        <Lbl p={add(R.B, [0, 46])} text="B" size={48} />
        <Lbl p={add(R.C, [0, -40])} text="C" size={48} />
      </Stage>
      <Chip x={170} y={215} start={w(1, 'two equal sides')} color={GRN} size={48}>two equal sides</Chip>
      <Chip x={1000} y={215} start={w(1, 'same shape')} color={PUR} size={48}>same-shape triangles</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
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

// YouTube thumbnail (`<slug>-thumb`): hook "Double Angle Puzzle", the triangle with 9, 7 and an orange "?" on AC. No answer, no D, no F.
export const Thumb: React.FC = () => {
  const g = geo(MP, [48, 76, 470]);
  const nAC = outN(g.A, g.C, g.B), nBC = outN(g.B, g.C, g.A);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Double Angle', <span style={{ color: RED }}>Puzzle</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <Poly pts={[g.A, g.B, g.C]} fill={C.card} o={1} stroke={C.ink} sw={14} />
        <Seg a={g.A} b={g.C} color={ORG} w={20} />
        <Arc v={g.C} a={g.A} b={g.B} r={52} color={GRN} o={1} w={12} />
        <Arc v={g.B} a={g.A} b={g.C} r={52} color={GRN} o={1} w={12} />
        <Arc v={g.B} a={g.A} b={g.C} r={82} color={GRN} o={1} w={12} />
        <Lbl p={[mid(g.A, g.B)[0], g.A[1] + 56]} text="9" size={84} />
        <Lbl p={add(mid(g.B, g.C), mul(nBC, 56))} text="7" size={84} />
        <Lbl p={add(mid(g.A, g.C), mul(nAC, 70))} text="?" color={ORG} size={150} />
        <Lbl p={add(g.A, [-40, 28])} text="A" size={64} />
        <Lbl p={add(g.B, [10, 56])} text="B" size={64} />
        <Lbl p={add(g.C, [34, -30])} text="C" size={64} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
