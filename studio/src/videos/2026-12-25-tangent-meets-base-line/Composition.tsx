import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-tangent-meets-base-line';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // tangent PA
const BLUE = '#3b82f6'; // the angle called "blue"
const ORG = '#f59e0b'; // the half angles called "orange"
const GRN = '#0cc281'; // shared angle at P
const RED = '#ef4343';
const OK = '#21c45d';
const PX = 990;

// ---------- geometry: exact, from verify.py build() (maths units, y up, P at the origin) ----------
const build = (c: number, a: number, b: number) => {
  const x = (c * c + a * a - b * b) / (2 * a);
  const ay = Math.sqrt(c * c - x * x);
  const ox = a / 2;
  const oy = (c * c - 2 * x * ox) / (2 * ay);
  const px = x + (ay * (ay - oy)) / (x - ox);
  return { A: [x - px, ay] as Pt, B: [-px, 0] as Pt, C: [a - px, 0] as Pt, O: [ox - px, oy] as Pt, r: Math.hypot(x - ox, ay - oy) };
};
type View = { s: number; ox: number; oy: number };
type G = { P: Pt; A: Pt; B: Pt; C: Pt; O: Pt; D: Pt; H: Pt; r: number; pa: number; ext: number };
const mk = (c: number, a: number, b: number, v: View, ext: number): G => {
  const u = build(c, a, b);
  const m = (p: Pt): Pt => [v.ox + v.s * p[0], v.oy - v.s * p[1]];
  const pa = Math.hypot(u.A[0], u.A[1]);
  return { P: m([0, 0]), A: m(u.A), B: m(u.B), C: m(u.C), O: m(u.O), D: m([pa, 0]), H: m([u.A[0], 0]), r: v.s * u.r, pa, ext };
};
const MAIN = mk(6, 7, 8, { s: 52, ox: 60, oy: 560 }, 1.17);
const VAR = mk(5, 9, 10, { s: 56, ox: 100, oy: 560 }, 1.15);

// ---------- small vector helpers ----------
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const add = (p: Pt, u: Pt, k: number): Pt => [p[0] + u[0] * k, p[1] + u[1] * k];
const proj = (p: Pt, a: Pt, b: Pt): Pt => {
  const u = unit(a, b);
  const t = (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1];
  return add(a, u, t);
};
const bearing = (v: Pt, p: Pt) => Math.atan2(p[1] - v[1], p[0] - v[0]);
const angleAt = (v: Pt, p: Pt, q: Pt) => {
  let d = bearing(v, q) - bearing(v, p);
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return Math.abs(d);
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const pts = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');

// ---------- drawing helpers (inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; t?: number }> = ({ a, b, color, w = 8, o = 1, dash, t = 1 }) => {
  if (o <= 0 || t <= 0) return null;
  const e = lerp(a, b, t);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Glow: React.FC<{ a: Pt; b: Pt; color: string; o: number }> = ({ a, b, color, o }) => (o <= 0 ? null : <Seg a={a} b={b} color={color} w={26} o={0.4 * o} />);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; scale?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, scale = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size * scale} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke="#fff" strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);
const Shade: React.FC<{ ps: Pt[]; color: string; o: number; line?: boolean; dash?: string }> = ({ ps, color, o, line, dash }) =>
  o <= 0 ? null : (
    <polygon points={pts(ps)} fill={line ? 'none' : color} fillOpacity={line ? 0 : 1} stroke={line ? color : 'none'} strokeWidth={7} strokeLinejoin="round" strokeDasharray={dash} opacity={o} />
  );
const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const [ux, uy] = unit(p, q);
  const [mx, my] = mid(p, q);
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 20} y1={cy + ux * 20} x2={cx + uy * 20} y2={cy - ux * 20} />;
      })}
    </g>
  );
};
/** Arc points for an angle at v from bearing a1 sweeping d (radians). */
const arcPts = (v: Pt, a1: number, d: number, r: number) => {
  const s: Pt = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const e: Pt = [v[0] + r * Math.cos(a1 + d), v[1] + r * Math.sin(a1 + d)];
  return { s, e, sweep: d > 0 ? 1 : 0 };
};
const sweepOf = (v: Pt, p: Pt, q: Pt) => {
  let d = bearing(v, q) - bearing(v, p);
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};
/** Angle arc at v between the directions to p and q (the short way). */
const Arc: React.FC<{ v: Pt; p: Pt; q: Pt; r: number; color: string; o: number; w?: number; frac?: number }> = ({ v, p, q, r, color, o, w = 8, frac = 1 }) => {
  if (o <= 0) return null;
  const d = sweepOf(v, p, q) * frac;
  const { s, e, sweep } = arcPts(v, bearing(v, p), d, r);
  return <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 0 ${sweep} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
/** Filled wedge at v between p and q. */
const Wedge: React.FC<{ v: Pt; p: Pt; q: Pt; r: number; color: string; o: number }> = ({ v, p, q, r, color, o }) => {
  if (o <= 0) return null;
  const d = sweepOf(v, p, q);
  const { s, e, sweep } = arcPts(v, bearing(v, p), d, r);
  return <path d={`M ${v[0]} ${v[1]} L ${s[0]} ${s[1]} A ${r} ${r} 0 0 ${sweep} ${e[0]} ${e[1]} Z`} fill={color} fillOpacity={0.4} stroke={color} strokeWidth={4} strokeLinejoin="round" opacity={o} />;
};
/** Square corner at v between directions to p and q (not forced to be 90°); dashed variant for a "does not fit" corner. */
const Corner: React.FC<{ v: Pt; p: Pt; q: Pt; size?: number; o: number; color?: string; dash?: string }> = ({ v, p, q, size = 44, o, color = C.ink, dash }) => {
  if (o <= 0) return null;
  const up = unit(v, p);
  const uq = unit(v, q);
  const a = add(v, up, size);
  const b = add(v, uq, size);
  const c: Pt = [a[0] + uq[0] * size, a[1] + uq[1] * size];
  return <polyline points={pts([a, c, b])} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" strokeDasharray={dash} opacity={o} />;
};
/** Point at bearing `a` from v, `len` away. */
const ray = (v: Pt, a: number, len = 100): Pt => [v[0] + len * Math.cos(a), v[1] + len * Math.sin(a)];

// ---------- the figure ----------
type FigOpts = {
  g: G;
  circ?: number; // draw fraction of the circle
  letters?: number;
  sides?: [number, number, number]; // opacity of AB, BC, CA numbers
  sideTxt?: [string, string, string];
  sideBig?: [number, number, number]; // scale bumps
  under?: React.ReactNode;
  children?: React.ReactNode;
  dim?: number; // fade the triangle ABC outline
  showD?: number;
  oDot?: number;
  tanW?: number;
  size?: number;
};
const outward = (p: Pt, q: Pt, inside: Pt, d: number): Pt => {
  const m = mid(p, q);
  const u = unit(p, q);
  let n: Pt = [-u[1], u[0]];
  if (n[0] * (inside[0] - m[0]) + n[1] * (inside[1] - m[1]) > 0) n = [-n[0], -n[1]];
  return add(m, n, d);
};
const Fig: React.FC<FigOpts> = ({ g, circ = 1, letters = 1, sides = [1, 1, 1], sideTxt = ['6', '7', '8'], sideBig = [0, 0, 0], under, children, showD = 0, oDot = 0, tanW = 10, size = 48 }) => {
  const { P, A, B, C: Cc, O, r, D } = g;
  const cen: Pt = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3];
  const tEnd = add(P, unit(P, A), Math.hypot(A[0] - P[0], A[1] - P[1]) * g.ext);
  const lEnd: Pt = [Cc[0] + 52, Cc[1]];
  const circLen = 2 * Math.PI * r;
  const sp: [Pt, Pt, Pt] = [outward(A, B, cen, 46), [mid(B, Cc)[0] + 16, B[1] - 46], outward(A, Cc, cen, 46)];
  return (
    <>
      {under}
      <circle cx={O[0]} cy={O[1]} r={r} fill="#fff" fillOpacity={0.55 * circ} stroke="#7d8493" strokeWidth={7} strokeDasharray={circLen} strokeDashoffset={circLen * (1 - circ)} transform={`rotate(-90 ${O[0]} ${O[1]})`} />
      <Seg a={P} b={B} color="#8a91a0" w={6} dash="4 12" />
      <Seg a={B} b={lEnd} color={C.ink} w={7} />
      <Seg a={P} b={tEnd} color={PUR} w={tanW} />
      <polygon points={pts([A, B, Cc])} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      {children}
      <Dot p={A} r={11} />
      <Dot p={B} r={11} />
      <Dot p={Cc} r={11} />
      <Dot p={P} r={11} color={PUR} />
      <Dot p={O} r={9} color="#7d8493" o={oDot} />
      <Lbl p={[P[0] - 14, P[1] + 52]} text="P" size={size} color={PUR} o={letters} />
      <Lbl p={[A[0] - 40, A[1] - 40]} text="A" size={size} o={letters} />
      <Lbl p={[B[0], B[1] + 54]} text="B" size={size} o={letters} />
      <Lbl p={[Cc[0] + 8, Cc[1] + 54]} text="C" size={size} o={letters} />
      <Lbl p={[D[0], D[1] + 54]} text="D" size={size} o={showD} />
      {sides.map((o, i) => (
        <Lbl key={i} p={sp[i]} text={sideTxt[i]} o={o} scale={1 + 0.35 * sideBig[i]} color={sideBig[i] > 0.05 ? PUR : C.ink} />
      ))}
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, out }) => {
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
const Note: React.FC<{ y: number; start: number; out?: number; x?: number; color?: string; children: React.ReactNode; size?: number; w?: number }> = ({ y, start, out, x = PX, color = C.muted, children, size = 48, w = 880 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...fadeUp(f, start), opacity: o }}>
      {children}
    </Text>
  );
};
const Chip: React.FC<{ y: number; start: number; out?: number; color: string; children: React.ReactNode; size?: number; x?: number }> = ({ y, start, out, color, children, size = 48, x = PX }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <Pill x={x} y={y} color={color} style={{ opacity: o, fontSize: size, transform: `translateY(${(1 - o) * 18}px)`, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};
const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; color?: string }> = ({ x, y, w, h, start, out, color = OK }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) * o }} />;
};
const Big: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.red, size = 120, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap' }}>{children}</div>;
};

/** Five choice chips; `lit` is the lit index (by frame), `glow` pulses. */
const CHOICES = ['9', '10', '12', '14', '16'];
const Chips: React.FC<{ x: number; y: number; start?: (i: number) => number; glow?: number[]; right?: number; wrongOut?: number }> = ({ x, y, start, glow = [], right, wrongOut }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const g = glow[i] ?? 0;
        const rt = i === 2 && right !== undefined ? ease(f, right, 8) : 0;
        return (
          <div key={i} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), background: rt > 0 ? OK : C.card, color: rt > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 18px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${g > 0.05 ? PUR : 'transparent'}`, transform: `scale(${1 + 0.07 * g + 0.05 * rt})`, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: 34 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const T = (s: string) => <Tex tex={s} size={40} />;

const Fx: React.FC<{ at: number; x: number; y: number; seed: number }> = ({ at: a, x, y, seed }) => (
  <>
    <Confetti x={x} y={y} start={a} seed={seed} />
    <Sequence from={a} durationInFrames={60} layout="none">
      <Audio src={CHIME} volume={0.3} />
    </Sequence>
  </>
);
const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  const s = 1 + 0.12 * Math.sin(Math.min(1, (f - start) / 16) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * s})`, background: OK, color: '#fff', borderRadius: 999, padding: '14px 48px', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

/** A bar of blocks (equal, or `ws` units wide), left-aligned at x0; from litAt, blocks >= litFrom are highlighted and the rest dim. */
const Bar: React.FC<{ y: number; n: number; start: number; label: string; labelColor?: string; color: string; bw?: number; x0?: number; litFrom?: number; litAt?: number; out?: number; tags?: string[]; ws?: number[] }> = ({
  y, n, start, label, labelColor, color, bw = 48, x0 = 1070, litFrom = 99, litAt = 0, out, tags, ws,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const lit = ease(f, litAt, 10);
  return (
    <div style={{ position: 'absolute', left: 0, top: y, opacity: o }}>
      <div style={{ position: 'absolute', left: PX, top: -4, fontSize: 48, fontWeight: 900, color: labelColor ?? color }}>{label}</div>
      {Array.from({ length: n }, (_, i) => {
        const isLit = i >= litFrom;
        const dim = !isLit && litFrom < 99 ? lit : 0;
        const left = ws ? ws.slice(0, i).reduce((a, b) => a + b, 0) : i;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + left * bw, top: 0, width: (ws ? ws[i] : 1) * bw - 4, height: 60 - (tags ? 0 : 8) }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 8, background: color, opacity: 1 - 0.7 * dim, border: isLit && lit > 0.5 ? `4px solid ${RED}` : '4px solid transparent', boxSizing: 'border-box' }} />
            {tags && tags[i] ? <div style={{ position: 'absolute', inset: 0, textAlign: 'center', color: dim > 0.5 ? C.ink : '#fff', fontSize: 48, lineHeight: '60px', fontWeight: 900 }}>{tags[i]}</div> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scene pieces ----------
/** Bracket under the line from P to C, `dy` below it. */
const SpanPC: React.FC<{ g: G; dy?: number; color?: string; w?: number; o?: number }> = ({ g, dy = 94, color = C.ink, w = 6, o = 1 }) => (
  <path d={`M ${g.P[0] + 18} ${g.P[1] + dy - 12} V ${g.P[1] + dy} H ${g.C[0]} V ${g.P[1] + dy - 12}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);
/** The triangle PAB (fill) and PCA (outline + fill) with their marks. */
const Small: React.FC<{ g: G; o: number }> = ({ g, o }) => <Shade ps={[g.P, g.A, g.B]} color="#bfe9d4" o={0.8 * o} />;
const Big3: React.FC<{ g: G; o: number; line?: boolean }> = ({ g, o, line }) => <Shade ps={[g.P, g.C, g.A]} color={line ? BLUE : '#cfe0fb'} o={(line ? 1 : 0.55) * o} line={line} />;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const p68 = pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.7));
  const chip = ease(f, at(scene, 0, 0.45), 10);
  const cross = ease(f, at(scene, 1, 0.1), 8);
  const sq = ease(f, at(scene, 1, 0.3), 10) * (1 - ease(f, at(scene, 1, 0.8), 12));
  return (
    <>
      <Stage>
        <Fig g={g} circ={ease(f, 3, 24)} sides={[1, 1, 1]} sideBig={[p68, 0, p68]}>
          <Corner v={g.A} p={g.B} q={g.C} size={66} o={sq} color={RED} dash="10 8" />
        </Fig>
      </Stage>
      <Note y={140} start={at(scene, 0, 0.2)} color={C.ink} size={60}>Sides 6 and 8</Note>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: PX + 60, top: 330, transform: `scale(${0.6 + 0.4 * chip})`, opacity: chip, background: C.card, border: `8px solid ${cross > 0.5 ? RED : PUR}`, borderRadius: 40, padding: '10px 70px', fontSize: 150, fontWeight: 900, color: cross > 0.5 ? RED : PUR, boxShadow: '0 10px 30px rgba(30,40,80,0.1)' }}>
          10?
        </div>
      )}
      <Big x={PX + 450} y={290} start={at(scene, 1, 0.1)} size={170}>✗</Big>
      <Note y={580} start={at(scene, 1, 0.3)} color={C.ink} size={52}>No right angle at A</Note>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l = (i: number, t = 0) => at(scene, i, t);
  const read = (a: number, b: number) => pulse(f, l(0, a), l(0, b));
  const s6 = read(0.12, 0.32);
  const s7 = read(0.45, 0.65);
  const s8 = read(0.65, 0.9);
  const circ = pulse(f, l(1, 0.05), l(1, 0.4));
  const tg = pulse(f, l(1, 0.4), l(1, 0.65));
  const ext = pulse(f, l(1, 0.65), l(2, 0));
  const pa = pulse(f, l(2, 0.05), l(3, 0));
  const slot = (i: number) => pulse(f, l(3, 0.04 + i * 0.19), l(3, 0.04 + (i + 1) * 0.19));
  return (
    <>
      <div style={{ position: 'absolute', left: PX, top: 105, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 36px', fontSize: 40, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 6) }}>
        Triangle {T('ABC')} has {T('AB = 6')}, {T('BC = 7')} and {T('CA = 8')}. The line tangent to its circumcircle at {T('A')} meets line {T('BC')} at {T('P')}. What is {T('PA')}?
      </div>
      <Chips x={PX} y={475} start={() => 2} glow={[0, 1, 2, 3, 4].map(slot)} />
      <Stage>
        <Fig g={g} sideBig={[s6, s7, s8]}>
          <Glow a={g.A} b={g.B} color={PUR} o={s6} />
          <Glow a={g.B} b={g.C} color={PUR} o={s7} />
          <Glow a={g.A} b={g.C} color={PUR} o={s8} />
          <circle cx={g.O[0]} cy={g.O[1]} r={g.r} fill="none" stroke={BLUE} strokeWidth={22} opacity={0.35 * circ} />
          <Glow a={g.P} b={add(g.A, unit(g.P, g.A), 60)} color={PUR} o={tg} />
          <Glow a={g.P} b={g.C} color={GRN} o={ext} />
          <Glow a={g.P} b={g.A} color={PUR} o={pa} />
          <Ring p={g.A} color={PUR} o={tg} />
          <Ring p={g.P} color={PUR} o={ext} />
        </Fig>
      </Stage>
      {pa > 0.05 && (
        <div style={{ position: 'absolute', left: 280, top: 300, fontSize: 64, fontWeight: 900, color: PUR, opacity: pa, textShadow: '0 0 10px #fff, 0 0 10px #fff' }}>?</div>
      )}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l = (i: number, t = 0) => at(scene, i, t);
  const trace = ease(f, l(0, 0.05), 70);
  const dots = pulse(f, l(0, 0.5), l(0, 0.85));
  const tg = pulse(f, l(1, 0.35), l(1, 0.9));
  const ex = pulse(f, l(2, 0.15), l(2, 0.8));
  return (
    <>
      <Stage>
        <Fig g={g} circ={trace} sideBig={[0, 0, 0]}>
          <Ring p={g.A} color={BLUE} o={dots} />
          <Ring p={g.B} color={BLUE} o={dots} />
          <Ring p={g.C} color={BLUE} o={dots} />
          <Ring p={g.A} color={PUR} o={tg} r={36} />
          <Glow a={g.P} b={add(g.A, unit(g.P, g.A), 60)} color={PUR} o={tg} />
          <Glow a={g.P} b={g.B} color={GRN} o={ex} />
        </Fig>
      </Stage>
      <Note y={120} start={l(0, 0.1)} color={BLUE} size={52}>The circle goes through A, B, C</Note>
      <Note y={250} start={l(1, 0.1)} color={PUR} size={52}>The tangent touches it at A only</Note>
      <Note y={380} start={l(2, 0.1)} color={GRN} size={52}>Extend B C past B to P</Note>
      <Chip y={520} start={l(2, 0.6)} color={PUR} size={64}>PA = ?</Chip>
    </>
  );
};

const Pause: (g: G, prompt: string, hint: string | null) => SceneComponent = (g, prompt, hint) => ({ scene }) => {
  const f = useCurrentFrame();
  const isVar = g === VAR;
  return (
    <>
      <Stage>
        <Fig g={g} sideTxt={isVar ? ['5', '9', '10'] : ['6', '7', '8']} />
      </Stage>
      <Text x={1440} y={96} w={860} size={56} weight={900} align="center" color={PUR} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1440} y={440} tick={TICK} />
      {hint ? (
        <Chip x={1290} y={690} start={30} color={ORG} size={52}>
          hint: 5 : 10
        </Chip>
      ) : (
        <Chips x={PX} y={690} />
      )}
    </>
  );
};

const SolAngle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l = (i: number, t = 0) => at(scene, i, t);
  const o0 = ease(f, l(0, 0.45), 12);
  const o1 = ease(f, l(1, 0.1), 16);
  const arcAB = ease(f, l(1, 0.4), 14);
  const wedge = ease(f, l(1, 0.65), 14);
  const o2 = ease(f, l(2, 0.1), 12);
  const o3 = ease(f, l(3, 0.45), 12);
  const o4 = ease(f, l(4, 0.4), 14);
  const pu = o4 * (1 + 0) * Math.max(0, Math.sin(((f - l(4, 0.55)) / 24) * Math.PI));
  const m = mid(g.A, g.B);
  const toMid = unit(g.O, m);
  const h: Pt = add(g.O, toMid, 100);
  return (
    <>
      <Stage>
        <Fig g={g} oDot={o1} sides={[1, 1, 1]} sideBig={[0, 0, 0]}>
          <Arc v={g.C} p={g.B} q={g.A} r={70} color={BLUE} o={o0} w={11} />
          <Seg a={g.O} b={g.A} color="#7d8493" w={7} t={o1} />
          <Seg a={g.O} b={g.B} color="#7d8493" w={7} t={o1} />
          <path d={`M ${g.A[0]} ${g.A[1]} A ${g.r} ${g.r} 0 0 0 ${g.B[0]} ${g.B[1]}`} fill="none" stroke={BLUE} strokeWidth={16} strokeLinecap="round" opacity={arcAB * 0.7} />
          <Wedge v={g.O} p={g.A} q={h} r={78} color={BLUE} o={wedge} />
          <Wedge v={g.O} p={h} q={g.B} r={78} color={BLUE} o={wedge} />
          <Ticks p={g.O} q={g.A} n={1} color="#7d8493" o={o2} />
          <Ticks p={g.O} q={g.B} n={1} color="#7d8493" o={o2} />
          <Arc v={g.A} p={g.O} q={g.B} r={60} color={GRN} o={o2} w={9} />
          <Arc v={g.B} p={g.A} q={g.O} r={60} color={GRN} o={o2} w={9} />
          <Corner v={g.A} p={g.P} q={g.O} size={42} o={o3} color={C.ink} />
          <Wedge v={g.A} p={g.P} q={g.B} r={86} color={BLUE} o={o4} />
          <Wedge v={g.C} p={g.B} q={g.A} r={86} color={BLUE} o={o4 * (1 + 0) } />
        </Fig>
      </Stage>
      <Note y={110} start={l(0, 0.4)} color={BLUE} size={52}>Paint the angle at C blue</Note>
      <Eq y={210} start={l(1, 0.65)} size={64} tex={`${cl(BLUE, '2 \\times \\text{blue}')}`} />
      <Eq y={300} start={l(2, 0.35)} size={56} tex={`180^\\circ - 2 \\times ${cl(BLUE, '\\text{blue}')}`} />
      <Eq y={395} start={l(2, 0.6)} size={56} tex={`\\div\\, 2 \\;=\\; ${cl(GRN, `90^\\circ - \\text{blue}`)}`} />
      <Eq y={510} start={l(3, 0.5)} size={56} tex={`\\angle PAO = 90^\\circ`} />
      <Eq y={625} start={l(4, 0.25)} size={56} color={C.ink} tex={`90^\\circ - (90^\\circ - ${cl(BLUE, '\\text{blue}')}) = ${cl(BLUE, '\\text{blue}')}`} />
      {pu > 0.01 && <div style={{ position: 'absolute', left: PX - 12, top: 610, width: 900, height: 100, border: `5px solid ${BLUE}`, borderRadius: 20, opacity: pu * 0.8 }} />}
    </>
  );
};

const SolSimilar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l = (i: number, t = 0) => at(scene, i, t);
  const sm = ease(f, l(0, 0.1), 14);
  const bg = ease(f, l(0, 0.5), 16);
  const arcB = pulse(f, l(1, 0.1), l(1, 0.45));
  const arcG = ease(f, l(1, 0.4), 12);
  // flip over the bisector at P and grow by 4/3, landing on PCA
  const fl = ease(f, l(1, 0.5), Math.round(scene.lines[1].frames * 0.45));
  const flipOn = fl > 0.001 && fl < 0.999;
  const bis = unit(g.P, lerp(add(g.P, unit(g.P, g.A), 1), add(g.P, unit(g.P, g.C), 1), 0.5));
  const tf = (q: Pt): Pt => {
    const rel: Pt = [q[0] - g.P[0], q[1] - g.P[1]];
    const along = rel[0] * bis[0] + rel[1] * bis[1];
    const perp: Pt = [rel[0] - along * bis[0], rel[1] - along * bis[1]];
    const k = 1 + (4 / 3 - 1) * fl;
    const c = Math.cos(Math.PI * fl);
    return [g.P[0] + k * (along * bis[0] + c * perp[0]), g.P[1] + k * (along * bis[1] + c * perp[1])];
  };
  const s6 = pulse(f, l(2, 0.15), l(2, 0.55));
  const s8 = pulse(f, l(2, 0.45), l(2, 0.9));
  return (
    <>
      <Stage>
        <Fig g={g} sideBig={[s6, 0, s8]} under={<><Small g={g} o={sm} /><Big3 g={g} o={bg} /></>}>
          <Shade ps={[g.P, g.C, g.A]} color={BLUE} o={bg} line />
          <Arc v={g.C} p={g.B} q={g.A} r={70} color={BLUE} o={1} w={11} />
          <Arc v={g.A} p={g.P} q={g.B} r={70} color={BLUE} o={1} w={11} />
          <Arc v={g.P} p={g.A} q={g.C} r={110} color={GRN} o={arcG} w={11} />
          {flipOn && <Shade ps={[g.P, tf(g.A), tf(g.B)]} color={ORG} o={0.45} />}
          {flipOn && <Shade ps={[g.P, tf(g.A), tf(g.B)]} color={ORG} o={1} line />}
          <Ring p={g.C} color={BLUE} o={arcB} />
          <Ring p={g.A} color={BLUE} o={arcB} r={40} />
        </Fig>
      </Stage>
      <Note y={110} start={l(0, 0.2)} color={C.ink} size={52}>Small P A B, big P C A</Note>
      <Note y={200} start={l(1, 0.2)} color={BLUE} size={52}>Two blue angles + shared angle P</Note>
      <Note y={290} start={l(1, 0.65)} color={ORG} size={52}>Same shape, so similar</Note>
      <Eq y={420} start={l(3, 0.1)} size={72} tex={`\\dfrac{6}{8} = \\dfrac{3}{4}`} />
      <Eq y={580} start={l(3, 0.5)} size={56} tex={`\\text{small side} = \\dfrac{3}{4} \\times \\text{big partner}`} />
    </>
  );
};

const SolParts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l = (i: number, t = 0) => at(scene, i, t);
  const hl = (i: number, a = 0.05, b = 0.9) => pulse(f, l(i, a), l(i, b));
  const pa1 = hl(0, 0.1, 0.5);
  const pc1 = hl(0, 0.5, 0.95);
  const pb2 = hl(2, 0.1, 0.5);
  const pa2 = hl(2, 0.5, 0.95);
  const pa3 = hl(3, 0.45, 0.95);
  const sh = ease(f, l(0, 0), 10);
  const out8 = l(8, 0);
  const len12 = ease(f, l(7, 0.88), 10);
  const len916 = ease(f, l(9, 0.2), 10);
  const lit = l(6, 0.2);
  const up = ease(f, l(7, 0), 14); // the bars slide up into the space of the fraction rows
  return (
    <>
      <Stage>
        <Fig g={g} sides={[1, 1, 1]} under={<><Small g={g} o={0.9 * sh} /><Big3 g={g} o={sh * 0.9} /><Shade ps={[g.P, g.C, g.A]} color={BLUE} o={sh} line /></>}>
          <Glow a={g.P} b={g.A} color={PUR} o={pa1 + pa2 + pa3} />
          <Glow a={g.P} b={g.C} color={RED} o={pc1} />
          <Glow a={g.P} b={g.B} color={RED} o={pb2} />
          <Corner v={g.A} p={g.P} q={g.B} size={0.001} o={0} />
          <Arc v={g.A} p={g.P} q={g.B} r={70} color={BLUE} o={1} w={10} />
          <Arc v={g.C} p={g.B} q={g.A} r={70} color={BLUE} o={1} w={10} />
          <Lbl p={[g.P[0] + 250, g.P[1] - 190]} text="12" o={len12} color={PUR} size={56} />
          <SpanPC g={g} o={len916} />
          <Lbl p={[mid(g.P, g.B)[0], g.P[1] - 46]} text="9" o={len916} />
          <Lbl p={[mid(g.P, g.C)[0], g.P[1] + 142]} text="16" o={len916} />
        </Fig>
      </Stage>
      <Eq y={85} start={l(1, 0.25)} size={56} out={l(7, 0)} tex={`${cl(PUR, 'PA')} = \\dfrac{3}{4} \\times PC`} />
      <Eq y={255} start={l(3, 0.25)} size={56} out={l(7, 0)} tex={`PB = \\dfrac{3}{4} \\times ${cl(PUR, 'PA')}`} />
      <Eq y={470} start={l(4, 0.6)} size={52} out={l(6, 0.1)} tex={`16 = 4 \\times 4`} />
      <div style={{ position: 'absolute', left: 0, top: -260 * up }}>
        <Bar y={410} n={16} start={l(4, 0.1)} label="PC" color={BLUE} litFrom={9} litAt={lit} out={out8} />
        <Bar y={545} n={12} start={l(5, 0.1)} label="PA" color={PUR} out={out8} />
        <Note y={538} start={l(5, 0.2)} x={1665} out={out8} w={230}>¾ of 16</Note>
        <Bar y={612} n={9} start={l(5, 0.45)} label="PB" color={C.muted} out={out8} />
        <Note y={605} start={l(5, 0.6)} x={1521} out={out8} w={320}>¾ of 12</Note>
      </div>
      <Eq y={700} start={l(6, 0.2)} size={50} out={l(7, 0)} tex={`16 - 9 = 7 \\text{ parts} = BC = 7`} />
      <Eq y={480} start={l(7, 0.1)} size={64} out={out8} tex={`1 \\text{ part} = 1`} />
      <Eq y={600} start={l(7, 0.88)} size={72} out={out8} color={C.ink} tex={`${cl(PUR, 'PA')} = 12`} />
      <Badge x={1690} y={730} start={l(7, 1)} text="C · 12" />
      <Fx at={l(7, 1)} x={1700} y={630} seed={5} />
      <Eq y={110} start={l(8, 0.3)} size={64} tex={`PA^2 = PB \\times PC`} />
      <Eq y={260} start={l(9, 0.2)} size={64} tex={`12^2 = 144 = 9 \\times 16`} />
      <Big x={1700} y={225} start={l(9, 0.85)} color={OK} size={100}>✓</Big>
    </>
  );
};

const SolCut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l = (i: number, t = 0) => at(scene, i, t);
  const cut = ease(f, l(1, 0.1), 22);
  const arcs = ease(f, l(1, 0.5), 12);
  const perp = ease(f, l(2, 0.1), 18);
  const fAB = proj(g.D, g.A, g.B);
  const fAC = proj(g.D, g.A, g.C);
  const hgt = ease(f, l(3, 0.5), 16);
  const nums = ease(f, l(4, 0.05), 10);
  const sevenOut = 1 - ease(f, l(2, 0), 10);
  const land = ease(f, l(4, 0.35), 14);
  return (
    <>
      <Stage>
        <Fig g={g} showD={ease(f, l(1, 0.3), 8)} sides={[1, sevenOut, 1]} sideBig={[0, 0, 0]}>
          <Arc v={g.C} p={g.B} q={g.A} r={70} color={BLUE} o={0.9} w={9} />
          <Seg a={g.A} b={g.D} color={ORG} w={8} t={cut} />
          <Arc v={g.A} p={g.B} q={g.D} r={64} color={ORG} o={arcs} w={9} />
          <Arc v={g.A} p={g.B} q={g.D} r={78} color={ORG} o={arcs} w={9} />
          <Arc v={g.A} p={g.D} q={g.C} r={64} color={ORG} o={arcs} w={9} />
          <Arc v={g.A} p={g.D} q={g.C} r={78} color={ORG} o={arcs} w={9} />
          <Seg a={g.D} b={fAB} color={ORG} w={6} o={1 - hgt} dash="10 8" t={perp} />
          <Seg a={g.D} b={fAC} color={ORG} w={6} o={1 - hgt} dash="10 8" t={perp} />
          <Ticks p={g.D} q={fAB} n={1} color={ORG} o={perp * (1 - hgt)} />
          <Ticks p={g.D} q={fAC} n={1} color={ORG} o={perp * (1 - hgt)} />
          <Seg a={g.A} b={g.H} color={C.ink} w={6} dash="10 8" t={hgt} />
          <Corner v={g.H} p={g.A} q={g.D} size={30} o={hgt} />
          <Lbl p={[mid(g.B, g.D)[0] - 6, g.P[1] + 100]} text="3" o={nums * land} color={ORG} />
          <Lbl p={[mid(g.D, g.C)[0], g.P[1] + 100]} text="4" o={nums * land} color={ORG} />
        </Fig>
      </Stage>
      <Chip y={90} start={4} color={PUR} size={44}>PB = ¾ × PA</Chip>
      <Chip y={175} start={l(0, 0.3)} color={ORG} size={52}>Cut the angle in half</Chip>
      <Eq y={290} start={l(2, 0.55)} size={50} tex={`\\tfrac{1}{2} \\times 6 \\times h \\;:\\; \\tfrac{1}{2} \\times 8 \\times h = 6 : 8`} />
      <Eq y={420} start={l(3, 0.55)} size={58} tex={`BD : DC = 6 : 8 = 3 : 4`} />
      <Eq y={545} start={l(4, 0.1)} size={58} tex={`BD + DC = 7`} />
      <Eq y={650} start={l(4, 0.5)} size={60} tex={`BD = ${cl(ORG, '3')}, \\quad DC = ${cl(ORG, '4')}`} />
    </>
  );
};

const SolEqual: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l = (i: number, t = 0) => at(scene, i, t);
  const blue = angleAt(g.C, g.B, g.A);
  const orange = angleAt(g.A, g.D, g.C);
  const o0 = ease(f, l(0, 0.1), 14);
  const o1 = ease(f, l(1, 0.1), 12);
  const flashA = pulse(f, l(1, 0.05), l(1, 0.35));
  const mv = ease(f, l(1, 0.4), 18);
  const tk = ease(f, l(2, 0.2), 10);
  const bar3 = l(3, 0.15);
  // arcs at D: blue then orange sweeping from D->P toward D->A
  const sg = Math.sign(sweepOf(g.D, g.P, g.A));
  const a0 = bearing(g.D, g.P);
  const midD = ray(g.D, a0 + sg * blue, 100);
  const out4 = l(4, 0);
  const pdOut = l(4, 0);
  return (
    <>
      <Stage>
        <Fig g={g} showD={1} sides={[1, 0, 1]} under={<><Shade ps={[g.P, g.A, g.D]} color={PUR} o={0.18 * o0} /><Shade ps={[g.A, g.D, g.C]} color={ORG} o={0.3 * flashA} /></>}>
          <Seg a={g.A} b={g.D} color={ORG} w={7} />
          <Shade ps={[g.P, g.A, g.D]} color={PUR} o={o0} line />
          <Arc v={g.C} p={g.B} q={g.A} r={70} color={BLUE} o={(1 - mv) * o1} w={10} />
          <Arc v={g.A} p={g.D} q={g.C} r={64} color={ORG} o={(1 - mv) * o1} w={9} />
          <Arc v={g.A} p={g.D} q={g.C} r={78} color={ORG} o={(1 - mv) * o1} w={9} />
          <Arc v={g.A} p={g.P} q={g.B} r={70} color={BLUE} o={o0} w={10} />
          <Arc v={g.A} p={g.B} q={g.D} r={64} color={ORG} o={o0} w={9} />
          <Arc v={g.A} p={g.B} q={g.D} r={78} color={ORG} o={o0} w={9} />
          <Arc v={g.D} p={g.P} q={midD} r={84} color={BLUE} o={mv} w={10} />
          <Arc v={g.D} p={midD} q={g.A} r={70} color={ORG} o={mv} w={9} />
          <Arc v={g.D} p={midD} q={g.A} r={84} color={ORG} o={mv} w={9} />
          <Ticks p={g.P} q={g.A} n={2} color={PUR} o={tk} />
          <Ticks p={g.P} q={g.D} n={2} color={PUR} o={tk} />
          <Glow a={g.P} b={g.D} color={PUR} o={pulse(f, l(3, 0.05), l(3, 0.5))} />
        </Fig>
      </Stage>
      <Eq y={100} start={l(0, 0.5)} out={l(6, 0)} size={52} tex={`\\angle PAD = ${cl(BLUE, '\\text{blue}')} + ${cl(ORG, '\\text{orange}')}`} />
      <Eq y={215} start={l(1, 0.55)} out={l(6, 0)} size={52} tex={`\\angle PDA = ${cl(BLUE, '\\text{blue}')} + ${cl(ORG, '\\text{orange}')}`} />
      <Note y={310} start={l(1, 0.65)} out={l(6, 0)} size={40} color={C.muted}>outside angle = the two far angles</Note>
      <Eq y={380} start={l(2, 0.45)} out={l(6, 0)} size={68} color={PUR} tex={`PA = PD`} />
      <Bar y={500} n={2} ws={[3, 1]} bw={200} x0={1090} start={bar3} label="PD" color={PUR} out={out4} tags={['PB', '3']} />
      <Eq y={605} start={l(3, 0.5)} size={56} out={pdOut} tex={`PB = PA - 3`} />
      <Bar y={500} n={4} bw={200} x0={1090} start={l(4, 0.15)} label="PA" color={PUR} litFrom={3} litAt={l(4, 0.5)} tags={f >= l(5, 0.1) ? ['3', '3', '3', '3'] : ['', '', '', '3']} out={l(6, 0)} />
      <div style={{ position: 'absolute', left: 1090, top: 572, width: 596, height: 18, border: `6px solid ${C.ink}`, borderTop: 'none', boxSizing: 'border-box', opacity: ease(f, l(4, 0.3), 10) * (1 - ease(f, l(5, 0), 10)) }} />
      <Eq y={605} x={1180} start={l(4, 0.3)} size={56} out={l(5, 0)} tex={`PB = 3 \\text{ quarters}`} />
      <Eq y={640} start={l(5, 0.3)} size={76} out={l(6, 0)} tex={`PA = 4 \\times 3 = 12 \\;${cl(OK, '\\checkmark')}`} />
      <Fx at={l(5, 1)} x={1780} y={700} seed={7} />
      <Eq y={110} start={l(6, 0.15)} size={52} color={PUR} tex={`\\text{Way 1: parts} \\;(\\text{similar triangles})`} />
      <Eq y={225} start={l(6, 0.3)} size={52} color={ORG} tex={`\\text{Way 2: angle cut} \\;(\\text{nice 3 and 4})`} />
    </>
  );
};

const TrapCard: React.FC<{ y: number; head: string; start: number; out: number; children: React.ReactNode; color?: string }> = ({ y, head, start, out, children, color = RED }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', border: `6px solid ${color}`, boxShadow: '0 8px 30px rgba(239,67,67,0.12)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ fontSize: 44, fontWeight: 900, color, marginBottom: 8 }}>{head}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l = (i: number, t = 0) => at(scene, i, t);
  const pb = pulse(f, l(0, 0.1), l(0, 0.9));
  const pc = pulse(f, l(1, 0.1), l(1, 0.9));
  const cross3 = ease(f, l(3, 0.5), 10);
  const bcPulse = pulse(f, l(3, 0.05), l(3, 0.5));
  const sc = 22;
  const tri = (x: number, y: number) => (
    <svg width={300} height={230} viewBox="0 0 300 230" style={{ display: 'block' }}>
      <polygon points={`${x},${y} ${x},${y - 6 * sc} ${x + 8 * sc},${y}`} fill="#eef2fb" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <polyline points={`${x + 20},${y} ${x + 20},${y - 20} ${x},${y - 20}`} fill="none" stroke={C.ink} strokeWidth={4} />
      <text x={x - 24} y={y - 3 * sc} fontSize={40} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>6</text>
      <text x={x + 4 * sc} y={y + 26} fontSize={40} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>8</text>
      <text x={x + 4 * sc + 26} y={y - 3 * sc - 8} fontSize={40} fontWeight={900} fill={RED} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>10</text>
    </svg>
  );
  return (
    <>
      <Stage>
        <Fig g={g} sides={[1, 1, 1]} sideBig={[0, bcPulse, 0]}>
          <Glow a={g.P} b={g.B} color={RED} o={pb} />
          <SpanPC g={g} color={pc > 0.05 ? RED : C.ink} w={6 + 4 * pc} />
          <Lbl p={[mid(g.P, g.B)[0], g.P[1] - 46]} text="9" color={pb > 0.05 ? RED : C.ink} />
          <Lbl p={[g.P[0] + 250, g.P[1] - 190]} text="12" color={PUR} size={56} />
          <Lbl p={[mid(g.P, g.C)[0], g.P[1] + 142]} text="16" color={pc > 0.05 ? RED : C.ink} />
        </Fig>
      </Stage>
      <TrapCard y={110} head="Choice A: 9" start={l(0, 0.2)} out={l(1, 0.02)}>
        <Tex tex={`PB = 9`} size={64} color={RED} />
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: 4 }}>a real length, but it stops at B</div>
      </TrapCard>
      <TrapCard y={110} head="Choice E: 16" start={l(1, 0.2)} out={l(2, 0)}>
        <Tex tex={`PC = 16`} size={64} color={RED} />
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: 4 }}>it runs all the way to C</div>
      </TrapCard>
      <TrapCard y={110} head="Choice B: 10" start={l(2, 0.2)} out={l(4, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          {tri(60, 170)}
          <div>
            <Tex tex={`6^2 + 8^2 = 10^2`} size={50} />
            <div style={{ marginTop: 14, opacity: ease(f, l(3, 0.15), 10) }}>
              <Tex tex={`BC = ${cl(RED, '10')}?`} size={52} />
              <span style={{ fontSize: 60, fontWeight: 900, color: RED, opacity: cross3, marginLeft: 12 }}>✗</span>
            </div>
            <div style={{ marginTop: 4, opacity: ease(f, l(3, 0.3), 10) }}>
              <Tex tex={`BC = 7`} size={52} />
            </div>
          </div>
        </div>
      </TrapCard>
      <TrapCard y={110} head="Choice D: 14" start={l(4, 0.2)} out={l(5, 0)}>
        <Tex tex={`6 + 8 = 14`} size={64} color={RED} />
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: 4, opacity: ease(f, l(4, 0.6), 10) }}>adding sides finds nothing here</div>
      </TrapCard>
      <TrapCard y={110} head="Test them both" start={l(5, 0.2)} out={9999} color={OK}>
        <Tex tex={`PB = \\tfrac{3}{4} PA \\;\\text{and}\\; PA - PB = 3`} size={46} />
        <div style={{ marginTop: 8 }}><Tex tex={`PA \\div 4 = 3`} size={64} color={OK} /></div>
        <div style={{ marginTop: 8, opacity: ease(f, l(6, 0.35), 10) }}><Tex tex={`10 \\div 4 = 2\\tfrac{1}{2} \\;${cl(RED, '\\times')}`} size={54} /></div>
        <div style={{ marginTop: 4, opacity: ease(f, l(6, 0.7), 10) }}><Tex tex={`14 \\div 4 = 3\\tfrac{1}{2} \\;${cl(RED, '\\times')}`} size={54} /></div>
        <div style={{ marginTop: 4, opacity: 0.55 * ease(f, l(6, 0.95), 10) }}><Tex tex={`12 \\div 4 = 3 \\;${cl(OK, '\\checkmark')}`} size={54} /></div>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = (a: number, b: number) => pulse(f, l(0, a), l(0, b));
  const s5 = p(0.35, 0.55);
  const s9 = p(0.55, 0.78);
  const s10 = p(0.78, 1);
  const tg = pulse(f, l(1, 0.1), l(1, 0.9));
  return (
    <>
      <Stage>
        <Fig g={g} sideTxt={['5', '9', '10']} sides={[ease(f, l(0, 0.35), 8), ease(f, l(0, 0.55), 8), ease(f, l(0, 0.78), 8)]} sideBig={[s5, s9, s10]}>
          <Glow a={g.P} b={add(g.A, unit(g.P, g.A), 50)} color={PUR} o={tg} />
          <Ring p={g.P} color={PUR} o={tg} />
        </Fig>
      </Stage>
      <Note y={110} start={l(0, 0.3)} color={C.ink} size={56}>A B = 5, B C = 9, C A = 10</Note>
      <Chip y={260} start={l(1, 0.3)} color={PUR} size={72}>PA = ?</Chip>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const l = (i: number, t = 0) => at(scene, i, t);
  const lit = l(2, 0.15);
  const len6 = ease(f, l(3, 0.92), 10);
  const len312 = ease(f, l(4, 0.3), 10);
  const bwv = 100;
  return (
    <>
      <Stage>
        <Fig g={g} sideTxt={['5', '9', '10']}>
          <Lbl p={[g.P[0] + 40, g.P[1] - 170]} text="6" o={len6} color={PUR} size={56} />
          <Lbl p={[mid(g.P, g.B)[0], g.P[1] - 46]} text="3" o={len312} />
          <SpanPC g={g} dy={180} o={len312} />
          <Lbl p={[mid(g.P, g.C)[0], g.P[1] + 226]} text="12" o={len312} />
        </Fig>
      </Stage>
      <Eq y={80} start={l(0, 0.1)} out={l(3, 0)} size={64} tex={`\\dfrac{5}{10} = \\dfrac{1}{2}`} />
      <Eq y={270} start={l(0, 0.45)} out={l(3, 0)} size={52} tex={`PA = \\dfrac{1}{2} PC, \\;\\; PB = \\dfrac{1}{2} PA`} />
      <Bar y={425} n={4} bw={bwv} x0={1110} start={l(1, 0.1)} label="PC" color={BLUE} litFrom={1} litAt={lit} out={l(3, 0)} />
      <Bar y={500} n={2} bw={bwv} x0={1110} start={l(1, 0.4)} label="PA" color={PUR} out={l(4, 0)} />
      <Bar y={575} n={1} bw={bwv} x0={1110} start={l(1, 0.7)} label="PB" color={C.muted} out={l(3, 0)} />
      <Eq y={640} start={l(2, 0.2)} size={52} out={l(3, 0)} tex={`4 - 1 = 3 \\text{ parts} = 9`} />
      <Eq y={730} start={l(2, 0.6)} size={60} out={l(4, 0)} tex={`1 \\text{ part} = 3`} />
      <Eq y={110} start={l(3, 0.2)} size={80} tex={`${cl(PUR, 'PA')} = 2 \\times 3`} />
      <Eq y={110} start={l(3, 0.92)} size={80} tex={`\\phantom{PA = 2 \\times 3} = 6`} />
      <Badge x={1700} y={300} start={l(3, 1)} text="6" />
      <Fx at={l(3, 1)} x={1700} y={300} seed={11} />
      <Eq y={420} start={l(4, 0.3)} size={64} tex={`3 \\times 12 = 36 = 6^2`} />
      <Big x={1560} y={400} start={l(4, 0.8)} color={OK} size={100}>✓</Big>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, l(0, 0.2), 14);
  const b = ease(f, l(0, 0.55), 14);
  const pa = pulse(f, l(1, 0.4), l(1, 0.9));
  return (
    <>
      <Stage>
        <Fig g={g} under={<><Small g={g} o={a} /><Big3 g={g} o={b} /></>}>
          <Shade ps={[g.P, g.C, g.A]} color={BLUE} o={b} line />
          <Glow a={g.P} b={g.A} color={PUR} o={pa} />
        </Fig>
      </Stage>
      <Note y={110} start={l(0, 0.2)} color={GRN} size={52}>Small triangle, big triangle</Note>
      <Eq y={260} start={l(1, 0.15)} size={76} tex={`PB \\xrightarrow{\\times \\frac{4}{3}} ${cl(PUR, 'PA')} \\xrightarrow{\\times \\frac{4}{3}} PC`} />
      <Note y={450} start={l(1, 0.6)} color={C.ink} size={48}>P A works in both triangles</Note>
      <SignOff start={l(2, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={l(2, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(MAIN, 'PA = ?', null),
  'sol1-angle': SolAngle,
  'sol1-similar': SolSimilar,
  'sol1-parts': SolParts,
  'sol2-cut': SolCut,
  'sol2-equal': SolEqual,
  traps: Traps,
  variant: Variant,
  try2: Pause(VAR, 'PA = ?', 'hint'),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "One touch: PA = ?" + main figure. Triangle green, purple tangent, line P to C. No marks, no answer.
export const Thumb: React.FC = () => {
  const g = MAIN;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['One touch:', <span style={{ color: RED }}>PA = ?</span>]}>
      <svg viewBox="20 190 960 520" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} sides={[1, 1, 1]} sideTxt={['6', '7', '8']} size={64} tanW={16} under={<Shade ps={[g.A, g.B, g.C]} color="#bfe9d4" o={0.9} />}>
          <Seg a={g.P} b={g.C} color={C.ink} w={8} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
