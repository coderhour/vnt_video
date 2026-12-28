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

export const SLUG = '2026-12-28-bisector-equals-its-piece';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // angle B
const GRN = '#0cc281'; // half of angle A = angle C
const ORG = '#f59e0b'; // AC
const BLU = C.blue;
const OK = C.green;
const RED = C.red;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i. A phrase that is not found throws. */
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

// ---------- small helpers ----------
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const rad = (d: number) => (d * Math.PI) / 180;
const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const T = (s: string, size = 56) => <Tex tex={s} size={size} />;

/** Unit normal of segment p-q pointing away from `ref`. */
const outN = (p: Pt, q: Pt, ref: Pt): Pt => {
  const d = unit(sub(q, p));
  let n: Pt = [-d[1], d[0]];
  const m = mid(p, q);
  if ((m[0] - ref[0]) * n[0] + (m[1] - ref[1]) * n[1] < 0) n = [-n[0], -n[1]];
  return n;
};

// ---------- geometry (maths coordinates, see brief.md / verify.py; screen y is down) ----------
type V = { AB: number; BC: number; BD: number; A: [number, number]; k: number };
const MV: V = { AB: 6, BC: 9, BD: 4, A: [3.375, 4.9608], k: 2.25 }; // F = k * A (BF = 13.5)
const VV: V = { AB: 12, BC: 16, BD: 9, A: [9.7778, 6.957], k: 1 };
type GP = [number, number, number]; // [px per unit, origin x, origin y]
const geo = (v: V, [s, ox, oy]: GP) => {
  const p = (x: number, y: number): Pt => [ox + s * x, oy - s * y];
  return { B: p(0, 0), C: p(v.BC, 0), A: p(v.A[0], v.A[1]), D: p(v.BD, 0), F: p(v.A[0] * v.k, v.A[1] * v.k) };
};
type G = ReturnType<typeof geo>;
const gl = (a: GP, b: GP, t: number): GP => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const GM0: GP = [90, 100, 700]; // main figure, solution 1
const GM2: GP = [48, 220, 740]; // main figure, solution 2 (F fits)
const GV0: GP = [52, 110, 700]; // variant

// ---------- svg atoms ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number }> = ({ a, b, color, w = 8, o = 1 }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 54, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number }> = ({ p, tex, color = C.ink, size = 56, o = 1 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - 170} y={p[1] - 70} width={340} height={140} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 48, o = 1 }) => {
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
const Tk: React.FC<{ a: Pt; b: Pt; o: number; n?: number; color?: string }> = ({ a, b, o, n = 1, color = BLU }) => {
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
  const e = (x: Pt, s: number): [Pt, Pt] => [add(x, mul(n, -s)), add(x, mul(n, s))];
  const [a0, a1] = e(a, 14), [b0, b1] = e(b, 14);
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <line x1={a0[0]} y1={a0[1]} x2={a1[0]} y2={a1[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <line x1={b0[0]} y1={b0[1]} x2={b1[0]} y2={b1[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
      {text !== undefined && <Lbl p={m} text={text} color={color} size={size} />}
      {tex !== undefined && <rect x={m[0] - 40} y={m[1] - size * 1.3} width={80} height={size * 2.6} rx={16} fill={C.bg} />}
      {tex !== undefined && <TexL p={m} tex={tex} color={color} size={size} />}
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

/** A small angle icon with `n` green arcs (a green angle, or two of them). */
const AngIcon: React.FC<{ n: number }> = ({ n }) => (
  <svg width={110} height={90} viewBox="0 0 110 90">
    <path d="M 8 80 L 102 80 M 8 80 L 80 18" stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none" />
    {range(n).map((i) => {
      const r = 36 + i * 15;
      return <path key={i} d={`M ${8 + r} 80 A ${r} ${r} 0 0 0 ${8 + r * Math.cos(rad(40))} ${80 - r * Math.sin(rad(40))}`} stroke={GRN} strokeWidth={9} strokeLinecap="round" fill="none" />;
    })}
  </svg>
);
const EqIcon: React.FC<{ y: number; tex: string; n: number; start: number; x?: number; out?: number }> = ({ y, tex, n, start, x = 1000, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, ...s, opacity: o }}>
      <Tex tex={tex} size={60} />
      <AngIcon n={n} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 1000, y, w = 880, start, out, border, children, size = 48 }) => {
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

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 48 }) => {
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

const CH = ['\\dfrac{24}{5}', '\\dfrac{27}{4}', '\\dfrac{15}{2}', '\\dfrac{17}{2}', '\\dfrac{27}{2}'];
/** The five choices: fade in at `show`, each lights up on its spoken word (`hl`), choice C turns green at `ok`. */
const ChoiceRow: React.FC<{ y: number; show: number; hl?: number[]; ok?: number; x?: number; size?: number; w?: number }> = ({ y, show, hl, ok, x = 1000, size = 50, w = 880 }) => {
  const f = useCurrentFrame();
  const okP = ok === undefined ? 0 : ease(f, ok, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, ...fadeUp(f, show, 10) }}>
      {CH.map((c, i) => {
        const h = hl ? win(f, hl[i], hl[i] + 40) : 0;
        const good = i === 2 ? okP : 0;
        return (
          <div key={i} style={{ background: good > 0.5 ? OK : C.card, color: good > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '14px 20px', fontSize: size, fontWeight: 800, boxShadow: `0 0 0 ${6 * h}px ${BLU}, 0 4px 14px rgba(30,40,80,0.07)`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={good > 0.5 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; tex: string; start: number }> = ({ x, y, tex, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <Tex tex={tex} size={tex.length > 3 ? 60 : 110} color="#fff" />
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
  shADC: number; shABD: number; shABC: number; outline: number; outlineP: number;
  glAB: number; glAC: number; glBC: number; glBD: number; glDC: number; glAD: number;
  wA1: number; wA2: number; wC: number; wB: number; wAw: number;
  aArc: number; cArc: number; bArc: number; tk: number; acO: number;
  l6: number; l9: number; l4: number; l5dc: number; l5ad: number; q: number; ans: number; dq: number; dpulse: number;
}>;
const MainFig: React.FC<{ g: G; p: MF; noD?: boolean }> = ({ g, p, noD }) => {
  const { A, B, C: Cc, D } = g;
  const z = (k: keyof MF) => p[k] ?? 0;
  const nAB = outN(A, B, Cc), nAC = outN(A, Cc, B), nAD = outN(A, D, B);
  const qp = add(mid(A, Cc), mul(nAC, 62));
  return (
    <g>
      <Poly pts={[A, B, Cc]} fill={C.card} o={1} />
      {!noD && <Poly pts={[A, D, Cc]} fill={BLU} o={0.2 * z('shADC')} />}
      {!noD && <Poly pts={[A, B, D]} fill={PUR} o={0.2 * z('shABD')} />}
      <Poly pts={[A, B, Cc]} fill={PUR} o={0.14 * z('shABC')} />
      {/* glows */}
      <Seg a={A} b={B} color={BLU} w={26} o={0.35 * z('glAB')} />
      <Seg a={A} b={Cc} color={BLU} w={26} o={0.35 * z('glAC')} />
      <Seg a={B} b={Cc} color={BLU} w={26} o={0.35 * z('glBC')} />
      <Seg a={B} b={D} color={BLU} w={26} o={0.35 * z('glBD')} />
      <Seg a={D} b={Cc} color={BLU} w={26} o={0.35 * z('glDC')} />
      <Seg a={A} b={D} color={BLU} w={26} o={0.35 * z('glAD')} />
      <Seg a={A} b={B} color={C.ink} />
      <Seg a={A} b={Cc} color={C.ink} />
      <Seg a={B} b={Cc} color={C.ink} />
      {!noD && <Seg a={A} b={D} color={C.ink} w={7} />}
      <Seg a={A} b={Cc} color={ORG} w={11} o={z('acO')} />
      {z('outline') > 0 && <Poly pts={[A, B, Cc]} fill="none" o={z('outline')} stroke={BLU} sw={16} />}
      {z('outlineP') > 0 && <Poly pts={[A, B, Cc]} fill="none" o={z('outlineP')} stroke={PUR} sw={16} />}
      {/* pulses */}
      {!noD && <Wedge v={A} a={B} b={D} r={104} color={GRN} o={0.4 * z('wA1')} />}
      {!noD && <Wedge v={A} a={D} b={Cc} r={104} color={GRN} o={0.4 * z('wA2')} />}
      <Wedge v={A} a={B} b={Cc} r={104} color={GRN} o={0.4 * z('wAw')} />
      <Wedge v={Cc} a={A} b={B} r={96} color={GRN} o={0.4 * z('wC')} />
      <Wedge v={B} a={A} b={Cc} r={96} color={PUR} o={0.4 * z('wB')} />
      {/* angle marks */}
      {!noD && <Arc v={A} a={B} b={D} r={70} color={GRN} o={z('aArc')} />}
      {!noD && <Arc v={A} a={D} b={Cc} r={70} color={GRN} o={z('aArc')} />}
      <Arc v={Cc} a={A} b={B} r={56} color={GRN} o={z('cArc')} />
      <Arc v={B} a={A} b={Cc} r={62} color={PUR} o={z('bArc')} />
      {/* ticks AD = DC */}
      {!noD && <Tk a={A} b={D} o={z('tk')} />}
      {!noD && <Tk a={D} b={Cc} o={z('tk')} />}
      {/* the foot of the cut */}
      {!noD && <Dot p={D} />}
      {!noD && z('dpulse') > 0 && <circle cx={D[0]} cy={D[1]} r={34} fill="none" stroke={BLU} strokeWidth={10} opacity={0.7 * z('dpulse')} />}
      {!noD && <Lbl p={add(D, [0, 54])} text="D" />}
      <Lbl p={add(A, [-44, -26])} text="A" />
      <Lbl p={add(B, [-48, 34])} text="B" />
      <Lbl p={add(Cc, [50, 34])} text="C" />
      {/* lengths */}
      <Lbl p={add(mid(A, B), mul(nAB, 62))} text="6" o={z('l6')} />
      <Dim p={B} q={Cc} ref={A} off={Math.max(68, (Cc[0] - B[0]) * 0.14)} text="9" o={z('l9')} />
      {!noD && <Lbl p={add(mid(B, D), [0, 54])} text="4" o={z('l4')} />}
      {!noD && <Lbl p={add(mid(D, Cc), [0, 54])} text="5" o={z('l5dc')} />}
      {!noD && <Lbl p={add(mid(A, D), mul(nAD, 58))} text="5" o={z('l5ad')} />}
      <Lbl p={qp} text="?" color={ORG} size={90} o={z('q')} />
      <TexL p={add(mid(A, Cc), mul(nAC, 88))} tex={'\\dfrac{15}{2}'} color={OK} o={z('ans')} />
      {!noD && <Lbl p={add(D, [36, -66])} text="?" color={BLU} size={80} o={z('dq')} />}
    </g>
  );
};

// ---------- panel triangles (copy and whole, same pose) ----------
/** The copy (B, A, D) and the whole triangle (B, C, A) in the same pose: copy = r times the whole, r = AB / BC. */
const pose = (v: V, s: number, oxC: number, oxW: number, oy: number) => {
  const r = v.AB / v.BC;
  const px = (ox: number, x: number, y: number): Pt => [ox + s * x, oy - s * y];
  return {
    copy: [px(oxC, 0, 0), px(oxC, r * v.BC, 0), px(oxC, r * v.A[0], r * v.A[1])] as [Pt, Pt, Pt],
    whole: [px(oxW, 0, 0), px(oxW, v.BC, 0), px(oxW, v.A[0], v.A[1])] as [Pt, Pt, Pt],
  };
};
const PM = pose(MV, 38, 1065, 1455, 735);
const PV = pose(VV, 20, 1075, 1485, 785);

const PanelTri: React.FC<{ pts: [Pt, Pt, Pt]; labels: [string, string, string]; o: number; fill?: string; gl?: [number, number, number]; glc?: [string, string, string]; lc?: string }> = ({ pts, labels, o, fill = C.card, gl: gg = [0, 0, 0], glc = [PUR, GRN, BLU], lc = C.ink }) => {
  if (o <= 0) return null;
  const cen: Pt = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
  return (
    <g opacity={o}>
      <Poly pts={pts} fill={fill} o={1} />
      {range(3).map((i) => <Seg key={`g${i}`} a={pts[i]} b={pts[(i + 1) % 3]} color={glc[i]} w={28} o={0.45 * gg[i]} />)}
      {range(3).map((i) => <Seg key={`s${i}`} a={pts[i]} b={pts[(i + 1) % 3]} color={C.ink} />)}
      {range(3).map((i) => <Lbl key={`l${i}`} p={add(pts[i], mul(unit(sub(pts[i], cen)), 50))} text={labels[i]} color={lc} />)}
    </g>
  );
};
/** A label beside side i of a panel triangle (away from the middle). */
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
  const w = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const g = geo(MV, GM0);
  return (
    <>
      <Eq x={1000} y={400} start={w(1, 'half')} size={84} tex={'BD = DC\\ ?'} />
      <Stage>
        <MainFig
          g={g}
          p={{
            wA1: win(f, w(0, 'cuts'), w(0, 'cuts') + 24), wA2: win(f, w(0, 'half') - 6, w(0, 'half') + 24),
            glBD: win(f, w(1, 'side'), w(1, 'c')), glDC: win(f, w(1, 'c'), w(1, 'too')), dq: ease(f, w(1, 'half'), 8),
          }}
        />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const g = geo(MV, GM0);
  const hl = [w(4, 'twenty', 0, 0, 0), w(4, 'twenty', 0, 0, 1), w(4, 'fifteen'), w(4, 'seventeen'), w(4, 'twenty', 0, 0, 2)];
  return (
    <>
      <Card y={125} start={4} size={52}>
        In triangle ABC, <span style={{ whiteSpace: 'nowrap' }}><Mark on={w(2, 'side')}>AB = 6</Mark></span> and <span style={{ whiteSpace: 'nowrap' }}><Mark on={w(2, 'side', 0, 0, 1)}>BC = 9</Mark></span>. The <Mark on={w(3, 'line')}>bisector of angle A</Mark> meets BC at D, and <span style={{ whiteSpace: 'nowrap' }}><Mark on={w(3, 'and a d equals')}>AD = DC</Mark></span>. <Mark on={w(4, 'what')}>What is AC?</Mark>
      </Card>
      <ChoiceRow y={515} show={120} hl={hl} size={56} />
      <Stage>
        <MainFig
          g={g}
          p={{
            wA1: win(f, w(3, 'cuts'), w(3, 'half') + 10), wA2: win(f, w(3, 'cuts') + 6, w(3, 'half') + 16),
            dpulse: win(f, w(3, 'at d'), w(3, 'at d') + 26), tk: ease(f, w(3, 'equals'), 10),
            l6: ease(f, w(2, 'six'), 8), l9: ease(f, w(2, 'nine'), 8), acO: ease(f, w(4, 'what'), 10), q: ease(f, w(4, 'what'), 10),
          }}
        />
      </Stage>
    </>
  );
};

const QCARD = 'In triangle ABC, AB = 6 and BC = 9. The bisector of angle A meets BC at D, and AD = DC. What is AC?';

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const g = geo(MV, GM0);
  return (
    <>
      <Card y={92} start={4} size={48}>{QCARD}</Card>
      <ChoiceRow y={340} show={8} size={48} />
      <Chip x={1000} y={530} start={w(1, 'middle')} color={BLU}>D = the middle of BC?</Chip>
      <Chip x={1000} y={625} start={w(1, 'nobody')} color={C.muted}>not given</Chip>
      <Stage>
        <MainFig
          g={g}
          p={{
            tk: 1, l6: 1, l9: 1, acO: 1, q: 1,
            aArc: ease(f, w(0, 'green'), 10), wA1: win(f, w(0, 'green'), w(0, 'green') + 24), wA2: win(f, w(0, 'green') + 8, w(0, 'green') + 32),
            glAC: win(f, w(0, 'want'), w(0, 'c') + 6), dpulse: win(f, w(1, 'is'), w(1, 'is') + 40) + win(f, w(1, 'middle'), w(1, 'middle') + 30),
          }}
        />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const g = geo(MV, GM0);
  return (
    <>
      <Card y={92} start={4} size={48}>{QCARD}</Card>
      <ChoiceRow y={335} show={8} size={48} w={400} />
      <Countdown scene={scene} seconds={5} x={1615} y={595} tick={TICK} />
      <Stage>
        <MainFig g={g} p={{ aArc: 1, tk: 1, l6: 1, l9: 1, acO: 1, q: 1 }} />
      </Stage>
    </>
  );
};

const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const g = geo(MV, GM0);
  const lift = ease(f, w(5, 'so'), 60);
  const src: [Pt, Pt, Pt] = [g.B, g.A, g.D];
  const cp = [0, 1, 2].map((i) => lerp(src[i], PM.copy[i], lift)) as [Pt, Pt, Pt];
  const pulse = (a: number, d = 26) => win(f, a, a + d);
  return (
    <>
      <EqIcon y={140} start={w(2, 'green')} n={1} tex={'\\angle C ='} />
      <EqIcon y={260} start={w(2, 'two')} n={1} tex={'\\angle A = 2 \\times'} />
      <Stage>
        <MainFig
          g={g}
          p={{
            aArc: 1, l6: 1, l9: 1, acO: 1, q: 1, tk: 1,
            shADC: ease(f, w(0, 'triangle'), 10) * (1 - ease(f, w(3, 'triangle'), 10)),
            glAD: pulse(w(0, 'a d', 0, 0, 1)) + pulse(w(0, 'are')), glDC: pulse(w(0, 'd c', 0, 0, 1)) + pulse(w(0, 'are')),
            cArc: ease(f, w(1, 'matches'), 10), wC: pulse(w(1, 'matches')) + pulse(w(2, 'green')) + pulse(w(4, 'at c')),
            wAw: pulse(w(2, 'whole')),
            shABD: ease(f, w(3, 'triangle'), 10) * (1 - ease(f, w(5, 'so'), 15)),
            wA1: pulse(w(3, 'green')) + pulse(w(5, 'matching')), wA2: 0,
            bArc: ease(f, w(3, 'angle b'), 10), wB: pulse(w(3, 'angle b')) + pulse(w(4, 'angle b')),
            outline: win(f, w(4, 'whole'), w(4, 'whole') + 60), outlineP: 0,
          }}
        />
        {/* L1: arrows from the equal sides across to the equal angles */}
        <Arw a={add(mid(g.A, g.D), [20, 40])} b={add(g.C, [-90, -26])} p={ease(f, w(1, 'sit'), 36)} color={BLU} o={1 - ease(f, w(1, 'so'), 10)} />
        <Arw a={add(mid(g.D, g.C), [0, -50])} b={add(g.A, [18, 92])} p={ease(f, w(1, 'across'), 36)} color={BLU} o={1 - ease(f, w(1, 'so'), 10)} />
        {/* L5: lift a copy of ABD to the panel */}
        <PanelTri pts={PM.whole} labels={['B', 'C', 'A']} o={ease(f, at(scene, 5, 0.02), 12)} lc={C.muted} />
        {lift > 0 && <PanelTri pts={cp} labels={['B', 'A', 'D']} o={1} fill="#efeaff" lc={GRN} />}
      </Stage>
    </>
  );
};

const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const g = geo(MV, GM0);
  const e = (a: number) => ease(f, a, 10);
  const ans = w(9, 'fifteen', 0, 0, 1);
  return (
    <>
      <Eq y={100} start={w(2, 'two')} out={w(3, 'side')} tex={'\\dfrac69 = \\dfrac23'} />
      <Chip x={1000} y={262} start={w(2, 'every')} out={w(3, 'side')} color={GRN}>copy = 2/3 of the whole</Chip>
      <Eq y={100} start={w(4, 'four')} out={w(5, 'the')} tex={'BD = \\dfrac23 \\cdot 6 = 4'} />
      <Eq y={80} start={w(5, 'nine')} out={w(6, 'and')} tex={'DC = 9 - 4'} />
      <Eq y={200} start={w(5, 'five')} out={w(6, 'and')} tex={'DC = 5'} />
      <Chip x={1000} y={340} start={w(5, 'not')} out={w(7, 'last')} color={RED}>4 and 5: not the middle</Chip>
      <Eq y={100} start={w(6, 'five')} out={w(8, 'so')} tex={'AD = DC = 5'} />
      <Eq y={100} start={w(8, 'five')} tex={'\\dfrac23 \\cdot AC = 5'} />
      <Chip x={1000} y={262} start={w(8, 'multiply')} out={w(9, 'two')} color={GRN}>× 3 on both sides</Chip>
      <Eq y={260} start={w(9, 'fifteen')} tex={'2 \\cdot AC = 15'} />
      <Eq y={375} start={ans} color={OK} tex={'AC = \\dfrac{15}{2}'} />
      <Badge x={1700} y={330} tex={'\\dfrac{15}{2}'} start={ans + 6} />
      <Chip x={1290} y={372} start={w(9, 'choice')} color={OK}>Choice C</Chip>
      <Chime start={Math.max(0, lineEnd(scene, 9))} />
      <Stage>
        <MainFig
          g={g}
          p={{
            aArc: 1, cArc: 1, bArc: 1, tk: 1, l6: 1, l9: 1, acO: 1, q: 1 - e(ans), ans: e(ans),
            l4: e(w(4, 'four', 0, 0, 1)), l5dc: e(w(5, 'five')), l5ad: e(w(6, 'five')),
            glDC: win(f, w(5, 'd c'), w(5, 'd c') + 30), glAD: win(f, w(6, 'a d'), w(6, 'a d') + 30),
            glBD: win(f, w(4, 'so'), w(4, 'so') + 30),
          }}
        />
        <PanelTri pts={PM.whole} labels={['B', 'C', 'A']} o={1} gl={[win(f, w(0, 'to'), w(1, 'in')), win(f, w(7, 'spot'), w(8, 'so')), win(f, w(3, 'that'), w(4, 'two'))]} glc={[PUR, ORG, GRN]} />
        <PanelTri pts={PM.copy} labels={['B', 'A', 'D']} o={1} fill="#efeaff" lc={GRN} gl={[win(f, w(0, 'sides'), w(1, 'in')), win(f, w(7, 'sits'), w(8, 'so')), win(f, w(3, 'side'), w(4, 'two'))]} glc={[PUR, ORG, GRN]} />
        <SideLbl pts={PM.copy} i={0} text="6" o={e(w(1, 'six'))} />
        <SideLbl pts={PM.whole} i={0} text="9" o={e(w(1, 'nine'))} />
        <SideLbl pts={PM.copy} i={2} text="BD" off={76} o={e(w(3, 'side')) * (1 - e(w(4, 'four')))} color={GRN} />
        <SideLbl pts={PM.copy} i={2} text="4" o={e(w(4, 'four'))} color={GRN} />
        <SideLbl pts={PM.whole} i={2} text="6" o={e(w(3, 'six'))} />
        <SideLbl pts={PM.copy} i={1} text="5" o={e(w(6, 'five'))} color={ORG} />
        <SideLbl pts={PM.whole} i={1} text="?" o={e(w(7, 'is a c')) * (1 - e(ans))} color={ORG} />
        <SideLbl pts={PM.whole} i={1} tex={'\\dfrac{15}{2}'} o={e(ans)} color={OK} off={88} />
      </Stage>
    </>
  );
};

// ---------- solution 2: stretch ----------
/** AC swings about A (arc trail) until it lies along B-A-F; p = 0..1 of the way. */
const Swing: React.FC<{ A: Pt; Cc: Pt; F: Pt; p: number }> = ({ A, Cc, F, p }) => {
  const ang = (q: Pt) => (Math.atan2(q[1] - A[1], q[0] - A[0]) * 180) / Math.PI;
  const L = Math.hypot(Cc[0] - A[0], Cc[1] - A[1]);
  const a0 = ang(Cc);
  let d = ang(F) - a0;
  while (d > 180) d -= 360;
  while (d <= -180) d += 360;
  const a1 = a0 + d * p;
  const at1: Pt = [A[0] + L * Math.cos(rad(a1)), A[1] + L * Math.sin(rad(a1))];
  const s0: Pt = [A[0] + L * Math.cos(rad(a0)), A[1] + L * Math.sin(rad(a0))];
  return (
    <g>
      {p > 0.01 && <path d={`M ${s0[0]} ${s0[1]} A ${L} ${L} 0 0 ${d > 0 ? 1 : 0} ${at1[0]} ${at1[1]}`} fill="none" stroke={ORG} strokeWidth={5} strokeDasharray="6 14" strokeLinecap="round" opacity={0.7} />}
      <Seg a={A} b={at1} color={ORG} w={11} />
    </g>
  );
};

const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const mv = ease(f, at(scene, 1, 0.02), 24);
  const g = geo(MV, gl(GM0, GM2, mv));
  const sw = ease(f, w(1, 'by'), 36);
  const dF = ease(f, w(1, 'f'), 8);
  const cf = ease(f, w(2, 'triangle'), 24);
  const grey = ease(f, w(2, 'angles'), 10) * (1 - ease(f, w(5, 'each'), 10));
  const green = ease(f, w(5, 'each'), 10);
  const aFm = unit(add(unit(sub(g.B, g.F)), unit(sub(g.C, g.F))));
  const cm = unit(add(unit(sub(g.A, g.C)), unit(sub(g.F, g.C))));
  const R1 = '\\begin{array}{l}\\angle F + \\angle ACF + \\angle CAF \\\\ \\quad = 180^\\circ\\end{array}';
  const R1c = '\\begin{array}{l}\\angle F + \\angle ACF + {\\color{#ef4343}\\cancel{\\angle CAF}} \\\\ \\quad = 180^\\circ\\end{array}';
  const R2 = '\\begin{array}{l}\\angle BAC + \\angle CAF \\\\ \\quad = 180^\\circ\\end{array}';
  const R2c = '\\begin{array}{l}\\angle BAC + {\\color{#ef4343}\\cancel{\\angle CAF}} \\\\ \\quad = 180^\\circ\\end{array}';
  return (
    <>
      <EqIcon y={120} start={w(0, 'two')} n={2} tex={'\\angle A ='} out={w(3, 'how')} />
      <Eq y={100} start={w(3, 'together')} out={w(5, 'so')} x={972} tex={R1} />
      <Eq y={100} start={w(5, 'so')} x={972} tex={R1c} />
      <Eq y={260} start={w(4, 'angle')} out={w(5, 'so')} x={972} tex={R2} />
      <Eq y={260} start={w(5, 'so')} x={972} tex={R2c} />
      <Eq y={420} start={w(5, 'add')} color={OK} tex={'\\angle F + \\angle ACF = \\angle BAC'} />
      <Chip x={1000} y={530} start={w(5, 'greens')} color={GRN}>two greens</Chip>
      <Stage>
        <Poly pts={[g.A, g.C, g.F]} fill={ORG} o={0.15 * cf} />
        <MainFig g={g} noD p={{ aArc: 0, cArc: 1, l6: 1, l9: 1, acO: 1, q: 1 }} />
        {/* the two greens of angle A (the cut is gone) */}
        <Arc v={g.A} a={g.B} b={add(g.A, mul(unit(add(unit(sub(g.B, g.A)), unit(sub(g.C, g.A)))), 100))} r={70} color={GRN} o={1} />
        <Arc v={g.A} a={add(g.A, mul(unit(add(unit(sub(g.B, g.A)), unit(sub(g.C, g.A)))), 100))} b={g.C} r={70} color={GRN} o={1} />
        {/* the swung copy of AC */}
        {sw > 0 && <Swing A={g.A} Cc={g.C} F={g.F} p={sw} />}
        <Tk a={g.A} b={g.C} o={ease(f, w(1, 'call'), 8)} n={2} color={ORG} />
        <Tk a={g.A} b={g.F} o={ease(f, w(1, 'call'), 8)} n={2} color={ORG} />
        <Seg a={g.C} b={lerp(g.C, g.F, cf)} color={C.ink} w={8} />
        <Dot p={g.F} o={dF} />
        <Lbl p={add(g.F, [48, -30])} text="F" o={dF} />
        {/* the straight line B-A-F glows */}
        <Seg a={g.B} b={g.F} color={BLU} w={26} o={0.35 * win(f, w(4, 'straight'), w(4, 'straight') + 50)} />
        {/* grey equal angles at F and at C (angle ACF), green after the sum */}
        <Arc v={g.F} a={g.A} b={g.C} r={56} color={C.muted} o={grey} />
        <Arc v={g.C} a={g.A} b={g.F} r={56} color={C.muted} o={grey} />
        <Arc v={g.F} a={g.A} b={g.C} r={56} color={GRN} o={green} />
        <Arc v={g.C} a={g.A} b={g.F} r={56} color={GRN} o={green} />
        <Lbl p={add(g.F, mul(aFm, 104))} text="?" color={C.muted} size={54} o={grey} />
        <Lbl p={add(g.C, mul(cm, 104))} text="?" color={C.muted} size={54} o={grey} />
        <Poly pts={[g.A, g.C, g.F]} fill="none" o={0.9 * win(f, w(3, 'together'), w(3, 'together') + 70)} stroke={BLU} sw={10} />
      </Stage>
    </>
  );
};

// the small and the big triangle in the same pose: B at the left, then (A or C) on the base, then (C or F) on top
const SB: GP = [36, 1060, 760];
const BX = 1450;
const SMALL: [Pt, Pt, Pt] = [
  [SB[1], SB[2]],
  [SB[1] + SB[0] * 6, SB[2]],
  [SB[1] + SB[0] * 5.0625, SB[2] - SB[0] * 7.4412],
];
const BIG: [Pt, Pt, Pt] = [
  [BX, SB[2]],
  [BX + SB[0] * 9, SB[2]],
  [BX + SB[0] * 7.59375, SB[2] - SB[0] * 11.1618],
];

const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const g = geo(MV, GM2);
  const pull = ease(f, w(1, 'ours'), 50);
  const sm = [g.B, g.A, g.C].map((p, i) => lerp(p, SMALL[i], pull)) as [Pt, Pt, Pt];
  const bg = [g.B, g.C, g.F].map((p, i) => lerp(p, BIG[i], pull)) as [Pt, Pt, Pt];
  const back = ease(f, w(6, 'so'), 40);
  const keepF = 1 - ease(f, w(6, 'so'), 10);
  const afp = lerp(add(lerp(g.A, g.F, 0.3), mul(outN(g.A, g.F, g.C), -74)), add(mid(g.A, g.C), mul(outN(g.A, g.C, g.B), 84)), back);
  const [t0, t1, t2, t3] = [w(2, 'b c'), w(2, 'a b'), w(2, 'b f'), w(2, 'b c', 0, 0, 1)];
  const half = unit(add(unit(sub(g.B, g.A)), unit(sub(g.C, g.A))));
  const mk = add(g.A, mul(half, 100));
  const fifteen = w(5, 'fifteen');
  return (
    <>
      <Eq y={100} start={w(2, 'so')} out={w(3, 'cross')} tex={'\\dfrac{BC}{AB} = \\dfrac{BF}{BC}'} />
      <Eq y={100} start={w(3, 'cross')} out={w(4, 'divide')} tex={'BC \\cdot BC = AB \\cdot BF'} />
      <Eq y={215} start={w(3, 'eighty')} out={w(4, 'divide')} tex={'81 = 6 \\cdot BF'} />
      <Eq y={92} start={w(4, 'divide')} out={w(5, 'b')} tex={'BF = \\dfrac{81}{6}'} />
      <Eq y={254} start={w(4, 'twenty')} out={w(5, 'b')} tex={'BF = \\dfrac{27}{2}'} />
      <Chip x={1400} y={285} start={w(4, 'careful')} out={w(5, 'b')} color={RED}>not yet!</Chip>
      <Eq y={92} start={w(5, 'take')} out={w(7, 'when')} tex={'AF = \\dfrac{27}{2} - \\dfrac{12}{2}'} />
      <Eq y={254} start={fifteen} out={w(7, 'when')} tex={'AF = \\dfrac{15}{2}'} />
      <Eq y={100} start={w(7, 'when')} tex={'BC^2 = AB\\,(AB + AC)'} />
      <Chip x={1000} y={197} start={w(7, 'twice')} color={PUR} size={48}>only when ∠A = 2 × ∠C</Chip>
      <div style={{ opacity: 1 - ease(f, at(scene, 7, 0), 8) }}><Badge x={1575} y={235} tex={'\\dfrac{15}{2}'} start={w(6, 'fifteen')} /></div>
      <Chime start={Math.max(0, lineEnd(scene, 6))} />
      <Stage>
        <Poly pts={[g.B, g.C, g.F]} fill={BLU} o={0.12 * win(f, w(0, 'big'), w(0, 'our')) * 2} />
        <Poly pts={[g.A, g.B, g.C]} fill={PUR} o={0.2 * win(f, w(0, 'our'), at(scene, 1, 0.1))} />
        <g opacity={keepF}>
          <Poly pts={[g.A, g.C, g.F]} fill={ORG} o={0.12} />
        </g>
        <MainFig g={g} noD p={{ cArc: 1, l6: 1, l9: 1, acO: 1, q: 1 - ease(f, w(6, 'so'), 8) }} />
        <g opacity={keepF}>
          <Seg a={g.A} b={g.F} color={ORG} w={11} />
          <Seg a={g.C} b={g.F} color={C.ink} w={8} />
          <Dot p={g.F} />
          <Lbl p={add(g.F, [48, -30])} text="F" />
          <Arc v={g.F} a={g.A} b={g.C} r={56} color={GRN} o={1} />
          <Arc v={g.C} a={g.A} b={g.F} r={56} color={GRN} o={1} />
          <Tk a={g.A} b={g.C} o={1} n={2} color={ORG} />
          <Tk a={g.A} b={g.F} o={1} n={2} color={ORG} />
        </g>
        {back > 0 && back < 1 && <Swing A={g.A} Cc={g.C} F={g.F} p={1 - back} />}
        <Arc v={g.A} a={g.B} b={mk} r={70} color={GRN} o={1} />
        <Arc v={g.A} a={mk} b={g.C} r={70} color={GRN} o={1} />
        <Arc v={g.B} a={g.A} b={g.C} r={62} color={PUR} o={1} />
        <Poly pts={[g.B, g.C, g.F]} fill="none" o={win(f, w(0, 'big'), w(0, 'our'))} stroke={BLU} sw={12} />
        <Poly pts={[g.A, g.B, g.C]} fill="none" o={win(f, w(0, 'our'), at(scene, 1, 0.1))} stroke={PUR} sw={12} />
        <Wedge v={g.B} a={g.A} b={g.C} r={96} color={PUR} o={0.4 * win(f, w(1, 'share'), w(1, 'share') + 26)} />
        <Wedge v={g.F} a={g.A} b={g.C} r={96} color={GRN} o={0.4 * win(f, w(1, 'f'), w(1, 'f') + 26) * keepF} />
        <Wedge v={g.C} a={g.A} b={g.B} r={96} color={GRN} o={0.4 * win(f, w(1, 'at c'), w(1, 'at c') + 26)} />
        {/* the bracket along B-A-F */}
        <Dim p={g.B} q={g.F} ref={g.C} off={105} tex={'\\dfrac{27}{2}'} o={ease(f, w(4, 'twenty'), 10) * keepF} t={0.6} />
        <TexL p={afp} size={48} tex={'\\dfrac{15}{2}'} color={OK} o={ease(f, fifteen, 10)} />
        {/* panel pair, same pose */}
        <PanelTri pts={sm} labels={['B', 'A', 'C']} o={pull > 0 ? 1 : 0} fill="#efeaff" gl={[win(f, t1, t1 + 28), 0, win(f, t0, t0 + 28)]} />
        <PanelTri pts={bg} labels={['B', 'C', 'F']} o={pull > 0 ? 1 : 0} gl={[win(f, t3, t3 + 28), 0, win(f, t2, t2 + 28)]} />
        <SideLbl pts={SMALL} i={2} text="9" o={ease(f, t0, 10)} />
        <SideLbl pts={SMALL} i={0} text="6" off={42} o={ease(f, t1, 10)} />
        <SideLbl pts={BIG} i={2} text="BF" off={68} o={ease(f, t2, 10)} />
        <SideLbl pts={BIG} i={0} text="9" off={42} o={ease(f, t3, 10)} />
      </Stage>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; h?: number; start: number; title: string; mstart: number }> = ({ x, y, h = 354, start, title, mstart }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const m = ease(f, mstart, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 840, height: h, boxSizing: 'border-box', background: C.card, border: `7px solid ${RED}`, borderRadius: 28, padding: '4px 30px', ...s }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: RED, display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 14, padding: '0 20px' }}>{title[0]}</span>
        <Tex tex={title.slice(1)} size={50} color={RED} />
      </div>
      <svg width={64} height={64} viewBox="0 0 20 20" style={{ position: 'absolute', right: 26, top: 20, opacity: m }}><path d="M3 3L17 17M17 3L3 17" stroke={RED} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const X0 = 100, X1 = 980, Y0 = 120, Y1 = 484;
  // E sketch: the stretched figure
  const ge = geo(MV, [22, X0 + 480, Y0 + 288]);
  // B sketch: a bar B-A-F with A at the middle
  const bx = X1 + 480, bw = 250, by = Y0 + 200;
  const oE = ease(f, w(0, 'b'), 10), oB = ease(f, w(1, 'half'), 10);
  return (
    <>
      <TrapCard x={X0} y={Y0} start={at(scene, 0, 0.02)} title={'E27/2'} mstart={w(0, 'take')} />
      <Eq x={X0 + 40} y={Y0 + 98} size={48} start={w(0, 'twenty')} tex={'BF = \\dfrac{27}{2}'} />
      <Eq x={X0 + 40} y={Y0 + 221} size={48} start={w(0, 'six')} tex={'\\dfrac{27}{2} - 6 = \\dfrac{15}{2}'} />
      <TrapCard x={X1} y={Y0} start={at(scene, 1, 0.02)} title={'B27/4'} mstart={w(2, 'six')} />
      <Eq x={X1 + 40} y={Y0 + 98} size={48} start={w(1, 'half')} tex={'\\dfrac{27}{2} \\div 2 = \\dfrac{27}{4}'} />
      <Eq x={X1 + 40} y={Y0 + 221} size={48} start={w(2, 'and')} color={RED} tex={'AB = \\dfrac{27}{4} \\neq 6'} />
      <TrapCard x={X0} y={Y1} start={at(scene, 3, 0.02)} title={'A24/5'} mstart={w(5, 'too')} />
      <Eq x={X0 + 270} y={Y1 + 50} size={48} start={w(4, 'five')} out={w(4, 'a c')} tex={'\\dfrac{AD}{BD} = \\dfrac54'} />
      <Eq x={X0 + 270} y={Y1 + 50} size={48} start={w(4, 'a c')} tex={'\\dfrac{AD}{BD} = \\dfrac{AC}{AB} = \\dfrac54'} />
      <Eq x={X0 + 40} y={Y1 + 205} size={48} start={w(5, 'twenty')} color={RED} tex={'6 \\cdot \\dfrac45 = \\dfrac{24}{5}'} />
      <Chip x={X0 + 440} y={Y1 + 228} start={w(5, 'short')} color={RED}>too short!</Chip>
      <TrapCard x={X1} y={Y1} start={at(scene, 6, 0.02)} title={'D17/2'} mstart={w(6, 'not')} />
      <Eq x={X1 + 40} y={Y1 + 98} size={48} start={w(6, 'fourteen')} tex={'BF = 6 + \\dfrac{17}{2} = 14.5'} />
      <Eq x={X1 + 40} y={Y1 + 246} size={48} start={w(6, 'eighty')} color={RED} tex={'6 \\times 14.5 = 87 \\neq 81'} />
      <Stage>
        {/* E sketch */}
        <g opacity={oE}>
          <Poly pts={[ge.B, ge.C, ge.A]} fill={C.bg} o={1} stroke={C.ink} sw={6} />
          <Seg a={ge.A} b={ge.F} color={ORG} w={9} />
          <Seg a={ge.C} b={ge.F} color={C.ink} w={6} />
          <Lbl p={add(ge.A, [-34, 4])} text="A" size={48} />
          <Lbl p={add(ge.B, [-30, 26])} text="B" size={48} />
          <Lbl p={add(ge.C, [34, 20])} text="C" size={48} />
          <Lbl p={add(ge.F, [40, 0])} text="F" size={48} />
        </g>
        {/* B sketch: A in the middle of B-F, "what if?" */}
        <g opacity={oB}>
          <Seg a={[bx, by]} b={[bx + bw, by]} color={ORG} w={9} />
          <Dot p={[bx, by]} r={9} /><Dot p={[bx + bw / 2, by]} r={9} /><Dot p={[bx + bw, by]} r={9} />
          <Lbl p={[bx, by + 40]} text="B" size={48} />
          <Lbl p={[bx + bw / 2, by + 40]} text="A" size={48} />
          <Lbl p={[bx + bw, by + 40]} text="F" size={48} />
          <Tag p={[bx + bw / 2, by + 100]} text="what if?" bg={C.muted} />
          <TexL p={[bx + bw / 4, by - 80]} size={48} tex={'\\dfrac{27}{4}'} o={ease(f, w(2, 'twenty'), 8)} />
          <TexL p={[bx + (3 * bw) / 4, by - 80]} size={48} tex={'\\dfrac{27}{4}'} o={ease(f, w(2, 'twenty'), 8)} />
        </g>
      </Stage>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ g: G; p: MF }> = ({ g, p }) => (
  <MainFig g={g} p={{ aArc: 1, tk: 1, ...p }} />
);
const labelsV = (g: G) => ({
  qAB: add(mid(g.A, g.B), mul(outN(g.A, g.B, g.C), 62)),
  bd: add(mid(g.B, g.D), [0, 54]),
  dc: add(mid(g.D, g.C), [0, 54]),
});

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const g = geo(VV, GV0);
  const L = labelsV(g);
  return (
    <>
      <Card y={125} start={4} size={52}>
        Again, <Mark on={w(0, 'a d cuts')}>AD cuts angle A in half</Mark>, and <Mark on={w(0, 'a d equals')}>AD = DC</Mark>. Now <Mark on={w(1, 'b d')}>BD = 9</Mark> and <Mark on={w(1, 'd c')}>DC = 7</Mark>. <Mark on={w(1, 'the')}>Find AB.</Mark>
      </Card>
      <Stage>
        <VarFig g={g} p={{}} />
        <Lbl p={L.bd} text="9" o={ease(f, w(1, 'nine'), 8)} />
        <Lbl p={L.dc} text="7" o={ease(f, w(1, 'seven'), 8)} />
        <Seg a={g.A} b={g.B} color={ORG} w={11} o={ease(f, w(1, 'a b'), 10)} />
        <Lbl p={L.qAB} text="?" color={ORG} size={90} o={ease(f, w(1, 'a b'), 10)} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const g = geo(VV, GV0);
  const L = labelsV(g);
  return (
    <>
      <Card y={125} start={4} size={52} border={PUR}>AD cuts angle A in half and <span style={{ whiteSpace: 'nowrap' }}>AD = DC.</span> BD = 9 and DC = 7. Find AB.</Card>
      <Countdown scene={scene} seconds={5} x={1440} y={665} tick={TICK} />
      <Stage>
        <VarFig g={g} p={{}} />
        <Lbl p={L.bd} text="9" />
        <Lbl p={L.dc} text="7" />
        <Seg a={g.A} b={g.B} color={ORG} w={11} />
        <Lbl p={L.qAB} text="?" color={ORG} size={90} />
      </Stage>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const g = geo(VV, GV0);
  const L = labelsV(g);
  const e = (a: number) => ease(f, a, 10);
  const fin = w(3, 'twelve', 0, 0, 2);
  const pulse = (a: number, d = 26) => win(f, a, a + d);
  return (
    <>
      <Eq y={95} start={w(1, 'so')} out={w(1, 'cross')} tex={'\\dfrac{AB}{BC} = \\dfrac{BD}{AB}'} />
      <Eq y={95} start={w(1, 'cross')} tex={'AB \\cdot AB = BD \\cdot BC'} />
      <Eq y={187} start={w(2, 'sixteen')} tex={'BC = 9 + 7 = 16'} />
      <Eq y={279} start={w(2, 'one')} tex={'9 \\cdot 16 = 144'} />
      <Eq y={371} start={w(3, 'twelve')} tex={'12 \\cdot 12 = 144'} />
      <Eq y={463} start={fin} color={OK} tex={'AB = 12'} />
      <Badge x={1700} y={330} tex={'12'} start={fin + 6} />
      <Chime start={Math.max(0, lineEnd(scene, 3))} />
      <Stage>
        <VarFig g={g} p={{ cArc: e(w(0, 'copy')) }} />
        <Seg a={g.A} b={g.B} color={ORG} w={11} />
        <Lbl p={L.qAB} text="?" color={ORG} size={90} o={1 - e(fin)} />
        <Lbl p={L.qAB} text="12" color={OK} size={70} o={e(fin)} />
        <Lbl p={L.bd} text="9" />
        <Lbl p={L.dc} text="7" />
        <Dim p={g.B} q={g.C} ref={g.A} off={116} text="16" o={e(w(2, 'sixteen'))} />
        <PanelTri pts={PV.whole} labels={['B', 'C', 'A']} o={e(w(0, 'small'))} gl={[pulse(w(0, 'b c')), 0, pulse(w(0, 'a b', 0, 0, 1))]} glc={[PUR, GRN, GRN]} />
        <PanelTri pts={PV.copy} labels={['B', 'A', 'D']} o={e(w(0, 'small'))} fill="#efeaff" lc={GRN} gl={[pulse(w(0, 'a b')), 0, pulse(w(0, 'b d'))]} glc={[PUR, GRN, GRN]} />
      </Stage>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const L = geo(MV, [36, 250, 755]);
  const R = geo(MV, [36, 1100, 755]);
  const cutP = ease(f, w(0, 'cut'), 24), strP = ease(f, w(0, 'stretch'), 24);
  const tk = ease(f, w(1, 'two'), 10);
  const pairO = ease(f, w(1, 'two', 0, 0, 1), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 250, top: 120, fontSize: 60, fontWeight: 900, color: GRN, ...fadeUp(f, w(0, 'cut')) }}>cut the big angle</div>
      <div style={{ position: 'absolute', left: 1000, top: 120, fontSize: 60, fontWeight: 900, color: ORG, ...fadeUp(f, w(0, 'stretch')) }}>stretch a side</div>
      <Stage>
        {/* left: the cut */}
        <Poly pts={[L.B, L.A, L.D]} fill={PUR} o={0.2 * pairO} />
        <Poly pts={[L.A, L.B, L.C]} fill="none" o={1} stroke={C.ink} sw={7} />
        <Seg a={L.A} b={lerp(L.A, L.D, cutP)} color={GRN} w={8} />
        <Dot p={L.D} o={cutP > 0.95 ? 1 : 0} color={GRN} />
        <Lbl p={add(L.D, [0, 50])} text="D" color={GRN} size={48} o={cutP > 0.95 ? 1 : 0} />
        <Tk a={L.A} b={L.D} o={tk} />
        <Tk a={L.D} b={L.C} o={tk} />
        <Lbl p={add(L.A, [-40, -24])} text="A" size={48} />
        <Lbl p={add(L.B, [-44, 30])} text="B" size={48} />
        <Lbl p={add(L.C, [44, 30])} text="C" size={48} />
        {/* right: the stretch */}
        <Poly pts={[R.A, R.C, R.F]} fill={ORG} o={0.12 * strP} />
        <Poly pts={[R.A, R.B, R.C]} fill={PUR} o={0.2 * pairO} />
        <Poly pts={[R.A, R.B, R.C]} fill="none" o={1} stroke={C.ink} sw={7} />
        <Seg a={R.A} b={lerp(R.A, R.F, strP)} color={ORG} w={10} />
        <Seg a={R.C} b={lerp(R.C, R.F, strP)} color={C.ink} w={7} />
        <Dot p={R.F} o={strP > 0.95 ? 1 : 0} />
        <Lbl p={add(R.F, [44, -24])} text="F" size={48} o={strP > 0.95 ? 1 : 0} />
        <Tk a={R.A} b={R.C} o={tk} n={2} color={ORG} />
        <Tk a={R.A} b={R.F} o={tk} n={2} color={ORG} />
        <Lbl p={add(R.A, [-40, -24])} text="A" size={48} />
        <Lbl p={add(R.B, [-44, 30])} text="B" size={48} />
        <Lbl p={add(R.C, [44, 30])} text="C" size={48} />
      </Stage>
      <Chip x={250} y={215} start={w(1, 'two')} color={GRN} size={48}>two equal sides</Chip>
      <Chip x={1000} y={215} start={w(1, 'two', 0, 0, 1)} color={PUR} size={48}>same-shape triangles</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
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

// YouTube thumbnail (`<slug>-thumb`): hook "How Long Is AC?", the triangle with 6, 9, the cut AD with equal ticks, an orange "?" on AC. No answer, no F, no green arc.
export const Thumb: React.FC = () => {
  const g = geo(MV, [56, 64, 420]);
  const nAB = outN(g.A, g.B, g.C), nAC = outN(g.A, g.C, g.B);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Long', <span key="x">Is <span style={{ color: RED }}>AC?</span></span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <Poly pts={[g.A, g.B, g.C]} fill={C.card} o={1} stroke={C.ink} sw={14} />
        <Seg a={g.A} b={g.D} color={C.ink} w={10} />
        <Seg a={g.A} b={g.C} color={ORG} w={20} />
        <Tk a={g.A} b={g.D} o={1} />
        <Tk a={g.D} b={g.C} o={1} />
        <Lbl p={add(mid(g.A, g.B), mul(nAB, 56))} text="6" size={84} />
        <Dim p={g.B} q={g.C} ref={g.A} off={90} text="9" size={84} o={1} />
        <Lbl p={add(mid(g.A, g.C), mul(nAC, 66))} text="?" color={ORG} size={150} />
        <Lbl p={add(g.A, [-46, -24])} text="A" size={64} />
        <Lbl p={add(g.B, [-40, 34])} text="B" size={64} />
        <Lbl p={add(g.C, [46, 34])} text="C" size={64} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
