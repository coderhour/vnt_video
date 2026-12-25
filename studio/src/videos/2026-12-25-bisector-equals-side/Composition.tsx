import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-bisector-equals-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // "purple" angles
const ORG = '#f59e0b'; // "orange" angles
const BLU = C.blue;
const TEAL = '#14b8c9';
const OK = C.green;
const RED = C.red;

// ---------- geometry (screen px, y down; see brief.md and verify.py) ----------
type G = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; labs: [string, string, string] };
const G1: G = { A: [290, 199], B: [140, 780], C: [840, 780], D: [440, 780], E: [702.5, 634.8], labs: ['12', '16', '12'] };
const G2: G = { A: [240, 188], B: [140, 780], C: [565, 780], D: [340, 780], E: [529, 714], labs: ['24', '27', '24'] };

const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const win = pulse;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
/** Mid-point of pq pushed off the side away from r. */
const side = (p: Pt, q: Pt, r: Pt, off: number): Pt => {
  const d = unit(sub(q, p));
  let n: Pt = [-d[1], d[0]];
  const m = mid(p, q);
  if ((r[0] - m[0]) * n[0] + (r[1] - m[1]) * n[1] > 0) n = mul(n, -1);
  return add(m, mul(n, off));
};
/** Reflection parameter: B' = foot + s (B - foot) about line AD (s = 1 original, -1 folded). */
const fold = (g: G, s: number): Pt => {
  const d = unit(sub(g.D, g.A));
  const v = sub(g.B, g.A);
  const foot = add(g.A, mul(d, v[0] * d[0] + v[1] * d[1]));
  return add(foot, mul(sub(g.B, foot), s));
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 54, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 54, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 40;
  const h = size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o?: number }> = ({ v, a, b, r, color, o = 1 }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  const cross = da[0] * db[1] - da[1] * db[0];
  return <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={o} />;
};

const Poly: React.FC<{ pts: Pt[]; fill?: string; stroke?: string; w?: number; o?: number; dash?: string }> = ({ pts, fill = 'none', stroke = 'none', w = 8, o = 1, dash }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={fill} stroke={stroke} strokeWidth={w} strokeLinejoin="round" opacity={o} strokeDasharray={dash} />;

/** Right-angle mark at v between directions to a and b. */
const RA: React.FC<{ v: Pt; a: Pt; b: Pt; s?: number; o?: number }> = ({ v, a, b, s = 30, o = 1 }) => {
  if (o <= 0) return null;
  const da = mul(unit(sub(a, v)), s), db = mul(unit(sub(b, v)), s);
  return <path d={`M ${v[0] + da[0]} ${v[1] + da[1]} L ${v[0] + da[0] + db[0]} ${v[1] + da[1] + db[1]} L ${v[0] + db[0]} ${v[1] + db[1]}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={o} />;
};

/** n small slashes across the middle of pq. */
const Ticks: React.FC<{ p: Pt; q: Pt; n?: number; color?: string; o?: number }> = ({ p, q, n = 1, color = RED, o = 1 }) => {
  if (o <= 0) return null;
  const d = unit(sub(q, p));
  const nn: Pt = [-d[1], d[0]];
  const m = mid(p, q);
  return (
    <g opacity={o}>
      {range(n).map((i) => {
        const c = add(m, mul(d, (i - (n - 1) / 2) * 16));
        return <Seg key={i} a={add(c, mul(nn, 17))} b={add(c, mul(nn, -17))} color={color} w={7} />;
      })}
    </g>
  );
};

const Brk: React.FC<{ x0: number; x1: number; y: number; o?: number; color?: string }> = ({ x0, x1, y, o = 1, color = C.ink }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round">
      <line x1={x0} y1={y} x2={x1} y2={y} />
      <line x1={x0} y1={y - 14} x2={x0} y2={y + 14} />
      <line x1={x1} y1={y - 14} x2={x1} y2={y + 14} />
    </g>
  );

// ---------- panel pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 960, size = 52, color = C.ink, out }) => {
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

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 960, y, w = 900, start, out, border, children, size = 44 }) => {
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

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 42 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const CH = ['12', '13', '14', '15', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; hi?: number; green?: number; size?: number }> = ({ x, y, start, hi = -1, green = -1, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CH.map((c, i) => {
        const g = i === green;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 5, 10), background: g ? OK : i === hi ? C.violetSoft : C.card, color: g ? '#fff' : C.ink, border: i === hi ? `5px solid ${PUR}` : '5px solid transparent', borderRadius: 18, padding: '4px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- the triangle ----------
type FigO = { tint?: [number, number]; ad?: number; lab?: [number, number, number]; dn?: number; mn?: number; bc?: string; e?: number; ghost?: number };
const Fig: React.FC<{ g: G; o?: FigO; children?: React.ReactNode }> = ({ g, o = {}, children }) => {
  const { A, B, C: Cc, D } = g;
  const t = o.tint ?? [0, 0];
  const lab = o.lab ?? [1, 1, 1];
  const z = lblOf(g);
  return (
    <g transform={ftOf(g)}>
      <Poly pts={[A, B, D]} fill={TEAL} o={0.22 * t[0]} />
      <Poly pts={[A, D, Cc]} fill={BLU} o={0.2 * t[1]} />
      <Poly pts={[A, B, Cc]} stroke={C.ink} w={8} />
      <Seg a={A} b={D} color={o.bc ?? C.ink} w={8} o={o.ad ?? 1} />
      {children}
      <Lbl p={side(A, B, Cc, 62)} text={g.labs[0]} size={z} o={lab[0]} />
      <Lbl p={side(A, Cc, B, 52)} text={g.labs[1]} size={z} o={lab[1]} />
      <Lbl p={side(A, D, B, g === G2 ? 48 : 58)} text={g.labs[2]} size={z} o={lab[2] * (o.ad ?? 1)} />
      <Lbl p={add(A, [0, -50])} text="A" size={z} />
      <Lbl p={add(B, [-48, 14])} text="B" size={z} />
      <Lbl p={add(Cc, [48, 14])} text="C" size={z} />
      <Lbl p={add(D, [0, 76])} text="D" size={z} o={o.dn ?? 1} />
      <Lbl p={[A[0], 856]} text="M" size={z} o={o.mn ?? 0} />
    </g>
  );
};

/** The two equal halves of angle A: two arcs at different radii, each with one tick. */
const AngA: React.FC<{ g: G; o?: number; grow?: number }> = ({ g, o = 1, grow = 0 }) => (
  <>
    {([[g.B, 92], [g.C, 114]] as [Pt, number][]).map(([p, r0]) => {
      const r = r0 + grow;
      const m = unit(add(unit(sub(p, g.A)), unit(sub(g.D, g.A))));
      return (
        <g key={r0}>
          <Arc v={g.A} a={p} b={g.D} r={r} color={BLU} o={o} />
          <Seg a={add(g.A, mul(m, r - 15))} b={add(g.A, mul(m, r + 15))} color={BLU} w={7} o={o} />
        </g>
      );
    })}
  </>
);

const QBr: React.FC<{ g: G; o?: number; text?: string; color?: string }> = ({ g, o = 1, text = '?', color = RED }) => (
  <g transform={ftOf(g)}>
    <Brk x0={g.B[0]} x1={g.C[0]} y={812} o={o} color={color} />
    <Lbl p={[(g.C[0] + g.D[0]) / 2 + 40, 858]} text={text} color={color} size={60} o={o} />
  </g>
);

const FT = 'translate(490 150) scale(0.9) translate(-490 -150)';
const FT2 = 'translate(490 150) scale(0.8) translate(-490 -150)';
const ftOf = (g: G) => (g === G2 ? FT2 : FT);
const lblOf = (g: G) => (g === G2 ? 60 : 54); // at least 48 px after the figure's scale
const QTEXT = 'In triangle ABC, AB = 12 and AC = 16. The bisector of angle A meets BC at D, and AD = 12. What is BC?';

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pl = pulse(f, c(0, 0.3), c(0, 0.7));
  const gl = pulse(f, c(1, 0.15), c(1, 0.8));
  return (
    <Stage>
      <Fig g={G1} o={{ dn: 0, ad: 1 }}>
        <Seg a={G1.B} b={G1.C} color={RED} w={8 + 10 * pl} o={pl} />
        <Seg a={G1.A} b={G1.D} color={BLU} w={8 + 10 * gl} o={gl} />
      </Fig>
      <QBr g={G1} o={ease(f, c(0, 0.25), 12)} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const k = f >= c(2, 0.4) ? Math.min(4, Math.floor(lin(f, c(2, 0.4), c(2, 0.97)) * 5)) : -1;
  return (
    <>
      <Card y={110} start={4} size={46}>
        In triangle ABC, <Mark on={c(0, 0.25)}>AB = 12</Mark> and <Mark on={c(0, 0.65)}>AC = 16</Mark>. The <Mark on={c(1, 0.2)}>bisector of angle A</Mark> meets BC at D, and{' '}
        <Mark on={c(1, 0.7)}>AD = 12</Mark>. <Mark on={c(2, 0.05)}>What is BC?</Mark>
      </Card>
      <ChoiceRow x={960} y={470} start={c(2, 0.1)} hi={k} size={50} />
      <Stage>
        <Fig g={G1} o={{ lab: [ease(f, c(0, 0.2), 8), ease(f, c(0, 0.6), 8), ease(f, c(1, 0.6), 8)], ad: ease(f, c(1, 0.05), 12), dn: ease(f, c(1, 0.1), 8) }}>
          <Seg a={G1.A} b={G1.B} color={BLU} w={14} o={pulse(f, c(0, 0.15), c(0, 0.5))} />
          <Seg a={G1.A} b={G1.C} color={BLU} w={14} o={pulse(f, c(0, 0.55), c(0, 0.95))} />
          <AngA g={G1} o={ease(f, c(1, 0.3), 10)} />
          <Seg a={G1.B} b={G1.C} color={RED} w={12} o={pulse(f, c(2, 0.05), c(2, 0.3))} />
        </Fig>
        <QBr g={G1} o={ease(f, c(2, 0.05), 10)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pa = pulse(f, c(1, 0.45), c(1, 0.8));
  return (
    <>
      <Chip x={960} y={170} start={c(1, 0.5)} color={BLU} size={50}>equal angles</Chip>
      <Chip x={960} y={300} start={c(2, 0.15)} color={PUR} size={50}>BD = DC ?</Chip>
      <div style={{ position: 'absolute', left: 1000, top: 385, fontSize: 44, fontWeight: 800, color: C.muted, ...fadeUp(f, c(2, 0.4)) }}>not promised</div>
      <Chip x={960} y={470} start={c(3, 0.55)} color={RED} size={50}>AB = AD = 12</Chip>
      <Stage>
        <Fig g={G1}>
          <AngA g={G1} grow={24 * pa} />
          <Ticks p={G1.A} q={G1.B} o={ease(f, c(3, 0.5), 8)} />
          <Ticks p={G1.A} q={G1.D} o={ease(f, c(3, 0.5), 8)} />
        </Fig>
        <QBr g={G1} o={1} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 110, width: 900, textAlign: 'center', fontSize: 50, fontWeight: 800, ...fadeUp(f, 6) }}>What is BC?</div>
      <ChoiceRow x={980} y={230} start={10} size={50} />
      <Countdown scene={scene} seconds={5} x={1410} y={580} tick={TICK} />
      <Stage>
        <Fig g={G1}><AngA g={G1} /></Fig>
        <QBr g={G1} />
      </Stage>
    </>
  );
};

const FOOT = 525; // D to AB and AC: AD cos(half angle) = 10.5 units from A
const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D } = G1;
  const F1 = add(A, mul(unit(sub(B, A)), FOOT)), F2 = add(A, mul(unit(sub(Cc, A)), FOOT));
  const perp = ease(f, c(1, 0.08), 12) * (1 - ease(f, c(3, 0), 10));
  const flash = pulse(f, c(1, 0.5), c(1, 0.9));
  const vert = ease(f, c(3, 0.1), 12) * (1 - ease(f, c(3, 0.9), 10));
  const bases = ease(f, c(3, 0.4), 10);
  const tint = ease(f, c(0, 0.2), 12);
  return (
    <>
      <Eq y={120} start={c(0, 0.5)} size={54} tex={`\\text{area } ${col(TEAL, 'ABD')} : \\text{area } ${col(BLU, 'ADC')}`} />
      <Eq y={230} start={c(2, 0.1)} size={52} tex={'\\dfrac{1}{2}\\cdot 12\\cdot h \\;:\\; \\dfrac{1}{2}\\cdot 16\\cdot h'} />
      <Eq y={370} start={c(2, 0.55)} size={56} tex={'=12:16=3:4'} />
      <Eq y={520} start={c(4, 0.2)} size={64} tex={'BD:DC=3:4'} />
      <Stage>
        <Fig g={G1} o={{ tint: [tint, tint], mn: 0, bc: flash > 0.2 ? PUR : C.ink }}>
          <g opacity={perp}>
            <Seg a={D} b={F1} color={C.ink} w={6} dash="12 8" />
            <Seg a={D} b={F2} color={C.ink} w={6} dash="12 8" />
            <RA v={F1} a={A} b={D} s={28} />
            <RA v={F2} a={A} b={D} s={28} />
            <Tag p={lerp(D, F1, 0.62)} text="h" bg={TEAL} />
            <Tag p={mid(D, F2)} text="h" bg={BLU} />
          </g>
          <Seg a={A} b={[A[0], 780]} color={C.ink} w={6} dash="12 8" o={vert} />
          <Tag p={[290, 690]} text="height" bg={C.ink} o={vert} />
          <Seg a={B} b={D} color={TEAL} w={16} o={bases} />
          <Seg a={D} b={Cc} color={BLU} w={16} o={bases} />
        </Fig>
      </Stage>
    </>
  );
};

const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, C: Cc } = G1;
  const M: Pt = [A[0], 780];
  const h1 = ease(f, c(1, 0.3), 14);
  const sh = ease(f, c(2, 0.3), 10);
  return (
    <>
      <Chip x={960} y={130} start={c(0, 0.45)} color={TEAL} size={50}>isosceles</Chip>
      <Eq y={280} start={c(2, 0.65)} size={60} tex={'BD=6k'} />
      <Eq y={400} start={c(3, 0.55)} size={60} tex={'3:4=6:8'} />
      <Stage>
        <Fig g={G1} o={{ tint: [ease(f, c(0, 0.3), 12), 0], mn: h1, bc: C.ink }}>
          <Ticks p={A} q={B} o={ease(f, c(0, 0.25), 8)} />
          <Ticks p={A} q={D} o={ease(f, c(0, 0.25), 8)} />
          <Seg a={A} b={[A[0], A[1] + (780 - A[1]) * h1]} color={C.ink} w={7} dash="12 8" />
          <RA v={M} a={A} b={D} s={28} o={h1} />
          <Ticks p={B} q={M} n={2} color={ORG} o={h1} />
          <Ticks p={M} q={D} n={2} color={ORG} o={h1} />
          <Lbl p={[215, 735]} text="3k" color={PUR} o={sh} />
          <Lbl p={[365, 735]} text="3k" color={PUR} o={sh} />
          <Lbl p={[640, 735]} text="8k" color={BLU} o={ease(f, c(3, 0.7), 10)} />
        </Fig>
      </Stage>
    </>
  );
};

const Pythag: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, C: Cc } = G1;
  const M: Pt = [A[0], 780];
  const w1 = win(f, c(0, 0.15), c(0, 0.55)), w2 = win(f, c(0, 0.55), c(0, 0.97));
  return (
    <>
      <Eq y={110} start={c(1, 0.5)} size={48} tex={'H^2=12^2-(3k)^2=144-9k^2'} />
      <Eq y={195} start={c(2, 0.55)} size={48} tex={'3k+8k=11k'} />
      <Eq y={280} start={c(3, 0.55)} size={48} tex={'H^2=16^2-(11k)^2=256-121k^2'} />
      <Eq y={390} start={c(4, 0.3)} size={50} tex={'144-9k^2=256-121k^2'} color={PUR} />
      <Eq y={480} start={c(5, 0.15)} size={48} tex={'121k^2-9k^2=256-144'} />
      <Eq y={565} start={c(5, 0.6)} size={52} tex={'112k^2=112'} />
      <Eq y={665} start={c(6, 0.1)} size={52} tex={'k^2=1'} />
      <Eq y={745} start={c(6, 0.5)} size={52} tex={'k=1'} color={OK} />
      <Chip x={1180} y={750} start={c(6, 0.62)} color={C.muted} size={48}>k &gt; 0</Chip>
      <Stage>
        <Fig g={G1} o={{ mn: 1, bc: C.ink }}>
          <Poly pts={[A, B, M]} stroke={TEAL} w={14} o={w1} />
          <Poly pts={[A, M, Cc]} stroke={BLU} w={14} o={w2} />
          <Seg a={A} b={M} color={C.ink} w={7} dash="12 8" />
          <RA v={M} a={A} b={D} s={28} />
          <Lbl p={[250, 480]} text="H" color={PUR} o={ease(f, c(0, 0.2), 8)} />
          <Lbl p={[215, 735]} text="3k" color={PUR} />
          <Lbl p={[365, 735]} text="3k" color={PUR} />
          <Lbl p={[640, 735]} text="8k" color={BLU} />
          <Brk x0={M[0]} x1={Cc[0]} y={812} o={ease(f, c(2, 0.3), 12)} color={PUR} />
        </Fig>
      </Stage>
    </>
  );
};

const SAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, c(0, 0.05), 10), b = ease(f, c(0, 0.2), 10), s = ease(f, c(0, 0.75), 10);
  const h = 1 - ease(f, 0, 10);
  return (
    <>
      <Eq y={150} start={c(0, 0.05)} size={60} tex={'BD=6\\cdot1=6'} />
      <Eq y={250} start={c(0, 0.2)} size={60} tex={'DC=8\\cdot1=8'} />
      <Eq y={350} start={c(0, 0.45)} size={64} tex={'6+8'} />
      <Eq y={350} start={c(0, 0.75)} size={64} tex={'\\phantom{6+8}=14'} />
      <Chip x={960} y={500} start={c(0, 0.75)} color={OK} size={70}>14 · C</Chip>
      <Confetti x={1230} y={550} start={c(0, 0.78)} seed={7} />
      <Stage>
        <Fig g={G1} o={{ mn: h, bc: C.ink }}>
          <Seg a={G1.A} b={[G1.A[0], 780]} color={C.ink} w={7} dash="12 8" o={h} />
          <RA v={[G1.A[0], 780]} a={G1.A} b={G1.D} s={28} o={h} />
          <Lbl p={[290, 735]} text="6" color={PUR} size={56} o={a} />
          <Lbl p={[640, 735]} text="8" color={BLU} size={56} o={b} />
        </Fig>
        <g transform={FT}>
          <Brk x0={G1.B[0]} x1={G1.C[0]} y={812} color={OK} />
          <Lbl p={[640, 858]} text="14" color={OK} size={64} o={s} />
        </g>
      </Stage>
      <Chime start={at(scene, 0, 1)} />
    </>
  );
};

const Fold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, C: Cc, E } = G1;
  const s = 1 - 2 * ease(f, c(0, 0.45), 36);
  const Bp = fold(G1, s);
  const arcs = pulse(f, c(1, 0.35), c(1, 0.9));
  const e = ease(f, c(2, 0.1), 8);
  return (
    <>
      <Eq y={160} start={c(2, 0.55)} size={60} tex={'16-12=4'} />
      <Stage>
        <Fig g={G1} o={{ dn: 1, lab: [1, 1, 1] }}>
          <Poly pts={[A, B, D]} stroke={C.muted} w={5} dash="10 8" o={0.6} />
          <Poly pts={[A, Bp, D]} fill={TEAL} stroke={TEAL} w={8} o={f >= c(0, 0.4) ? 0.4 : 0} />
          <AngA g={G1} o={ease(f, c(1, 0.2), 10)} />
          <Arc v={A} a={D} b={Cc} r={134} color={BLU} o={arcs} />
          <Arc v={A} a={D} b={Bp} r={134} color={TEAL} o={arcs} />
          <Seg a={A} b={E} color={TEAL} w={14} o={pulse(f, c(1, 0.4), c(1, 0.95))} />
          <Lbl p={add(E, [28, -44])} text="E" color={TEAL} o={e} />
          <Tag p={[600, 350]} text="AE = 12" bg={TEAL} o={e} />
          <Seg a={E} b={Cc} color={ORG} w={14} o={e} />
          <Tag p={[912, 680]} text="EC = 4" bg={ORG} o={ease(f, c(2, 0.45), 8)} />
        </Fig>
      </Stage>
    </>
  );
};

const FoldBase: React.FC<{ g: G; o?: FigO; children?: React.ReactNode }> = ({ g, o, children }) => (
  <Fig g={g} o={{ dn: 1, ...o }}>
    <Poly pts={[g.A, g.E, g.D]} stroke={TEAL} w={5} dash="10 8" o={0.7} />
    <Lbl p={add(g.E, [28, -44])} text="E" color={TEAL} />
    {children}
  </Fig>
);

const Angles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, C: Cc, E } = G1;
  const ring = lin(f, c(1, 0.1), c(1, 0.6));
  const rp = lerp(B, E, ring);
  return (
    <>
      <Eq y={150} start={c(2, 0.5)} size={56} tex={`${col(PUR, '\\text{purple}')}+${col(ORG, '\\text{orange}')}=180^\\circ`} />
      <Eq y={260} start={c(3, 0.2)} size={56} tex={`${col(PUR, '\\text{purple}')}+${col(ORG, '\\text{orange}')}=180^\\circ`} />
      <Eq y={370} start={c(3, 0.6)} size={60} tex={`${col(ORG, '\\text{orange}')}=${col(ORG, '\\text{orange}')}`} />
      <Stage>
        <FoldBase g={G1}>
          <Ticks p={A} q={B} o={ease(f, c(0, 0.2), 8)} />
          <Ticks p={A} q={D} o={ease(f, c(0, 0.2), 8)} />
          <Arc v={B} a={A} b={D} r={74} color={PUR} o={ease(f, c(0, 0.5), 10)} />
          <Arc v={D} a={A} b={B} r={74} color={PUR} o={ease(f, c(0, 0.7), 10)} />
          {ring > 0 && ring < 1 && <circle cx={rp[0]} cy={rp[1]} r={26} fill="none" stroke={PUR} strokeWidth={8} />}
          <Arc v={E} a={A} b={D} r={66} color={PUR} o={ease(f, c(1, 0.6), 10)} />
          <Arc v={D} a={A} b={Cc} r={110} color={ORG} o={ease(f, c(2, 0.3), 10)} />
          <Arc v={E} a={D} b={Cc} r={96} color={ORG} o={ease(f, c(3, 0.15), 10)} />
        </FoldBase>
      </Stage>
    </>
  );
};

// triangle ADC in the panel (its vertices at the same shape as the figure), `k` = scale, `c0` = where C goes
const PT: React.FC<{ g: G; k: number; c0: Pt; names: [string, string, string]; o?: number; hot?: [number, number, number]; children?: React.ReactNode }> = ({ g, k, c0, names, o = 1, hot = [0, 0, 0], children }) => {
  const P = [g.A, g.D, g.C].map((p) => add(c0, mul(sub(p, g.C), k)));
  const cen: Pt = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
  return (
    <g opacity={o}>
      <Poly pts={P} fill={C.card} stroke={C.ink} w={7} />
      {P.map((p, i) => (hot[i] ? <circle key={i} cx={p[0]} cy={p[1]} r={20} fill={ORG} opacity={0.5} /> : null))}
      {P.map((p, i) => <Lbl key={i} p={add(p, mul(unit(sub(p, cen)), 44))} text={names[i]} size={48} />)}
      {children}
    </g>
  );
};

const Similar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, D, C: Cc, E } = G1;
  const KB = 0.6, KS = 0.3;
  const CB: Pt = [1815, 730], CS: Pt = [1400, 730];
  const bigP = [A, D, Cc].map((p) => add(CB, mul(sub(p, Cc), KB)));
  const smP = [A, D, Cc].map((p) => add(CS, mul(sub(p, Cc), KS)));
  const l0s = pulse(f, c(0, 0.1), c(0, 0.5)), l0b = pulse(f, c(0, 0.5), c(0, 0.95));
  const arcs = ease(f, c(1, 0.1), 10), arcC = ease(f, c(1, 0.5), 10);
  const xs = ease(f, c(2, 0.5), 8), xl = ease(f, c(2, 0.7), 8);
  const e4 = ease(f, c(3, 0.45), 8), ex = ease(f, c(3, 0.7), 8);
  const dc = win(f, c(2, 0.2), c(2, 0.97));
  return (
    <>
      <Chip x={960} y={120} start={c(1, 0.6)} color={BLU} size={44}>2 equal angles → same shape</Chip>
      <Eq y={225} start={c(4, 0.2)} size={60} tex={'\\dfrac{4}{x}=\\dfrac{x}{16}'} />
      <Eq y={400} start={c(4, 0.5)} size={52} tex={'x^2=4\\cdot16=64'} />
      <Eq y={510} start={c(4, 0.8)} size={60} tex={'x=8'} color={OK} />
      <Stage>
        <FoldBase g={G1} o={{ tint: [0, 0] }}>
          <Poly pts={[D, E, Cc]} fill={ORG} o={0.25 * (l0s + (f > c(0, 0.5) ? 0.3 : 0))} />
          <Poly pts={[A, D, Cc]} fill={BLU} o={0.25 * l0b} />
          <Arc v={D} a={A} b={Cc} r={110} color={ORG} o={arcs} />
          <Arc v={E} a={D} b={Cc} r={96} color={ORG} o={arcs} />
          <Arc v={Cc} a={A} b={D} r={90} color={TEAL} o={arcC} />
          <Tag p={[640, 735]} text="x" bg={PUR} o={ease(f, c(2, 0.2), 8)} />
        </FoldBase>
        {/* the two triangles in the panel */}
        <PT g={G1} k={KB} c0={CB} names={['A', 'D', 'C']}>
          <Arc v={bigP[1]} a={bigP[0]} b={bigP[2]} r={50} color={ORG} o={arcs} />
          <Arc v={bigP[2]} a={bigP[0]} b={bigP[1]} r={50} color={TEAL} o={arcC} />
          <Tag p={mid(bigP[0], bigP[2])} text="16" bg={PUR} size={48} o={xl} />
          <Tag p={add(mid(bigP[1], bigP[2]), [0, 28])} text="x" bg={ORG} size={48} o={ex} />
        </PT>
        <PT g={G1} k={KS} c0={CS} names={['D', 'E', 'C']}>
          <Arc v={smP[1]} a={smP[0]} b={smP[2]} r={34} color={ORG} o={arcs} />
          <Arc v={smP[2]} a={smP[0]} b={smP[1]} r={34} color={TEAL} o={arcC} />
          <Tag p={mid(smP[0], smP[2])} text="x" bg={PUR} size={48} o={xs} />
          <Tag p={add(mid(smP[1], smP[2]), [0, 28])} text="4" bg={ORG} size={48} o={e4} />
        </PT>
        <Lbl p={[CS[0] - 20, 520]} text="small" color={C.muted} size={40} />
        <Lbl p={[CB[0] - 100, 360]} text="big" color={C.muted} size={40} />
      </Stage>
    </>
  );
};

const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, C: Cc } = G1;
  const s = -1 + 2 * ease(f, c(1, 0.45), 40);
  const Bp = fold(G1, s);
  const prod1 = f >= c(3, 0.45) ? PUR : C.ink;
  const prod2 = f >= c(3, 0.75) ? ORG : C.ink;
  return (
    <>
      <Eq y={110} start={c(0, 0.3)} size={54} out={c(3, 0)} tex={'8=\\dfrac{1}{2}\\cdot16'} />
      <Eq y={255} start={c(1, 0.2)} size={54} out={c(3, 0)} tex={'DE=\\dfrac{1}{2}\\cdot12=6'} />
      <Eq y={395} start={c(2, 0.2)} size={58} out={c(3, 0)} tex={'BC=6+8=14'} color={OK} />
      <Chip x={960} y={110} start={c(3, 0.05)} color={PUR} size={42}>bisector length formula</Chip>
      <Eq y={200} start={c(3, 0.2)} size={52} tex={`AD^2=${col(prod1, 'AB\\cdot AC')}-${col(prod2, 'BD\\cdot DC')}`} />
      <Eq y={300} start={c(4, 0.2)} size={52} tex={'12\\cdot16-6\\cdot8=192-48'} />
      <Eq y={385} start={c(4, 0.5)} size={52} tex={'=144=12^2'} />
      <Card y={490} start={c(5, 0.15)} size={44} border={TEAL}>bisector = a side → <b>fold</b></Card>
      <Card y={615} start={c(5, 0.55)} size={44} border={BLU}>any bisector → <b>ratio</b></Card>
      <Stage>
        <FoldBase g={G1}>
          <Poly pts={[A, Bp, D]} fill={TEAL} stroke={TEAL} w={7} o={0.35} />
          <Lbl p={[365, 740]} text="6" color={PUR} o={ease(f, c(1, 0.8), 8)} />
          <Lbl p={[640, 740]} text="8" color={BLU} o={ease(f, c(0, 0.1), 8)} />
        </FoldBase>
        <g transform={FT}>
          <Brk x0={B[0]} x1={Cc[0]} y={812} color={OK} o={ease(f, c(2, 0.3), 10)} />
          <Lbl p={[640, 858]} text="14" color={OK} size={60} o={ease(f, c(2, 0.6), 10)} />
        </g>
      </Stage>
    </>
  );
};

// hinge: A fixed, AB = 12 and AC = 16 turned by equal half angles t on both sides of a vertical bisector
const tFor = (bc: number) => (Math.acos((400 - bc * bc) / 384) * 90) / Math.PI; // degrees
const rad = (d: number) => (d * Math.PI) / 180;
const T13 = tFor(13), T14 = tFor(14), T15 = tFor(15);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const mainO = 1 - ease(f, c(2, 0), 10);
  const hO = ease(f, c(2, 0.02), 10);
  let t = T13;
  if (f < c(3, 0)) t = lerp([T13, 0], [T15, 0], lin(f, c(2, 0.2), c(2, 0.97)))[0];
  else {
    const q = (a: number, b: number) => ease(f, c(3, a), Math.max(2, Math.round((c(3, b) - c(3, a)))));
    t = T15 + (T13 - T15) * q(0, 0.12);
    t += (T15 - T13) * q(0.3, 0.45);
    t += (T14 - T15) * q(0.62, 0.8);
  }
  const s = 40;
  const HA: Pt = [420, 190];
  const cos = Math.cos(rad(t)), sin = Math.sin(rad(t));
  const HB = add(HA, [-12 * s * sin, 12 * s * cos]), HC = add(HA, [16 * s * sin, 16 * s * cos]);
  const ad = (384 / 28) * cos;
  const HD = add(HA, [0, ad * s]);
  const bc = Math.sqrt(400 - 384 * Math.cos(rad(2 * t)));
  const atT = (a: number) => Math.abs(t - a) < 0.15;
  const at13 = f >= c(3, 0.12) && f < c(3, 0.3), at15 = f >= c(3, 0.45) && f < c(3, 0.62), at14 = f >= c(3, 0.8);
  const gx = 960, gs = 38;
  const { D } = G1;
  return (
    <>
      <ChoiceRow x={420} y={22} start={2} green={2} size={52} />
      <Card y={150} w={760} start={c(0, 0.3)} out={c(1, 0)} border={RED} size={50}><b style={{ color: RED }}>A</b>: 6 + 6 = 12 ✗</Card>
      <Card y={150} w={760} start={c(1, 0.05)} out={c(2, 0)} border={RED} size={50}><b style={{ color: RED }}>E</b>: 8 + 8 = 16 ✗</Card>
      <Chip x={1010} y={290} start={c(1, 0.65)} out={c(2, 0)} color={PUR} size={50}>6 ≠ 8</Chip>
      <Eq y={665} start={c(4, 0.1)} size={64} tex={'(12+16)\\div2=14'} />
      <Chip x={1630} y={660} start={c(4, 0.55)} color={ORG} size={56}>luck!</Chip>
      <Stage>
        <g opacity={mainO}>
          <Fig g={G1} o={{}}>
            <Seg a={G1.A} b={[490, 780]} color={RED} w={8} dash="12 8" o={ease(f, c(0, 0.4), 10)} />
            <circle cx={490} cy={780} r={16} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, c(0, 0.4), 10)} />
            <AngA g={G1} o={ease(f, c(1, 0.4), 10)} />
            <Lbl p={[315, 735]} text="6" color={PUR} o={ease(f, c(1, 0.65), 10)} />
            <Lbl p={[660, 735]} text="8" color={BLU} o={ease(f, c(1, 0.65), 10)} />
          </Fig>
        </g>
        <g opacity={hO}>
          <Poly pts={[HA, HB, HC]} stroke={C.ink} w={8} />
          <Seg a={HA} b={HD} color={BLU} w={8} dash="12 8" />
          <circle cx={HA[0]} cy={HA[1]} r={12} fill={C.ink} />
          <Lbl p={add(HA, [0, -48])} text="A" />
          <Lbl p={add(HB, [-44, 12])} text="B" />
          <Lbl p={add(HC, [44, 12])} text="C" />
          <Lbl p={add(mid(HA, HB), [-50, -6])} text="12" size={52} />
          <Lbl p={add(mid(HA, HC), [56, -20])} text="16" size={52} />
          <Lbl p={add(HD, [-6, 44])} text="D" />
        </g>
        {/* gauges */}
        <g opacity={hO}>
          <Lbl p={[gx + 30, 300]} text="BC" size={52} />
          <rect x={gx + 90} y={274} width={bc * gs} height={52} rx={12} fill={RED} />
          <Lbl p={[gx + 30, 420]} text="AD" size={52} />
          <rect x={gx + 90} y={394} width={ad * gs} height={52} rx={12} fill={BLU} />
          <Seg a={[gx + 90 + 12 * gs, 372]} b={[gx + 90 + 12 * gs, 468]} color={C.ink} w={7} />
          <Lbl p={[gx + 90 + 12 * gs, 500]} text="12" size={48} />
        </g>
        <Tag p={[gx + 520, 575]} text="BC = 13 · AD > 12" bg={RED} size={48} o={at13 ? 1 : 0} />
        <Tag p={[gx + 520, 575]} text="BC = 15 · AD < 12" bg={RED} size={48} o={at15 ? 1 : 0} />
        <Tag p={[gx + 520, 575]} text="BC = 14 · AD = 12 ✓" bg={OK} size={48} o={at14 ? 1 : 0} />
      </Stage>
    </>
  );
};

const VQ = 'In triangle ABC, AB = 24 and AC = 27. The bisector of angle A meets BC at D, and AD = 24. What is BC?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={150} start={4} size={46} border={PUR}>
        In triangle ABC, <Mark on={c(0, 0.3)}>AB = 24</Mark> and <Mark on={c(0, 0.5)}>AC = 27</Mark>. The bisector of angle A meets BC at D, and{' '}
        <Mark on={c(0, 0.7)}>AD = 24</Mark>. <Mark on={c(0, 0.85)}>What is BC?</Mark>
      </Card>
      <Stage>
        <Fig g={G2} o={{ lab: [ease(f, c(0, 0.3), 8), ease(f, c(0, 0.5), 8), ease(f, c(0, 0.7), 8)] }}><AngA g={G2} /></Fig>
        <QBr g={G2} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  return (
    <>
      <Card y={110} start={4} size={42} border={PUR}>{VQ}</Card>
      <Countdown scene={scene} seconds={5} x={1410} y={580} tick={TICK} />
      <Stage>
        <Fig g={G2}><AngA g={G2} /></Fig>
        <QBr g={G2} />
      </Stage>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, D, C: Cc, E } = G2;
  const s = 1 - 2 * ease(f, c(0, 0.2), 36);
  const Bp = fold(G2, s);
  // inset: triangle DEC enlarged
  const CI: Pt = [1820, 430], K = 2;
  const I = [D, E, Cc].map((p) => add(CI, mul(sub(p, Cc), K)));
  const io = ease(f, c(0, 0.5), 12);
  return (
    <>
      <Eq y={100} start={c(1, 0.1)} size={56} tex={'\\dfrac{3}{x}=\\dfrac{x}{27}'} />
      <Eq y={250} start={c(1, 0.45)} size={54} tex={'x^2=81'} />
      <Eq y={340} start={c(1, 0.75)} size={54} tex={'x=DC=9'} color={BLU} />
      <Eq y={434} start={c(2, 0.15)} size={50} tex={'9=\\dfrac{1}{3}\\cdot27'} />
      <Eq y={568} start={c(2, 0.5)} size={50} tex={'BD=DE=\\dfrac{1}{3}\\cdot24=8'} />
      <Eq y={708} start={c(3, 0.1)} size={58} tex={'8+9'} color={OK} />
      <Eq y={708} start={c(3, 0.45)} size={58} tex={'\\phantom{8+9}=17'} color={OK} />
      <Chip x={1310} y={708} start={c(3, 0.6)} color={C.muted} size={48}>(24 + 27) ÷ 2 = 25.5 ✗</Chip>
      <Stage>
        <Fig g={G2} o={{ dn: 1 }}>
          <Poly pts={[A, G2.B, D]} stroke={C.muted} w={5} dash="10 8" o={0.6} />
          <Poly pts={[A, Bp, D]} fill={TEAL} stroke={TEAL} w={7} o={f >= c(0, 0.2) ? 0.35 : 0} />
          <Seg a={E} b={Cc} color={ORG} w={14} o={ease(f, c(0, 0.75), 8)} />
          <Lbl p={add(E, [30, -44])} text="E" color={TEAL} size={60} o={ease(f, c(0, 0.55), 8)} />
          <Tag p={[515, 335]} text="AE = 24" bg={TEAL} size={60} o={ease(f, c(0, 0.5), 8)} />
          <Tag p={[745, 685]} text="EC = 3" bg={ORG} size={60} o={ease(f, c(0, 0.75), 8)} />
          <Lbl p={[452, 735]} text="x" color={BLU} size={60} o={ease(f, c(1, 0.3), 8)} />
        </Fig>
        <g opacity={io}>
          <Poly pts={I} fill={C.card} stroke={C.ink} w={7} />
          <Lbl p={add(I[0], [-30, 40])} text="D" />
          <Lbl p={add(I[1], [-30, -40])} text="E" color={TEAL} />
          <Lbl p={add(I[2], [40, 30])} text="C" />
          <Tag p={add(mid(I[1], I[2]), [40, -40])} text="3" bg={ORG} size={48} />
          <Tag p={add(mid(I[0], I[2]), [0, 56])} text="x" bg={BLU} size={48} />
        </g>
      </Stage>
      <Chime start={c(3, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, C: Cc } = G1;
  const s = 1 - 2 * ease(f, c(1, 0.55), 30);
  const Bp = fold(G1, s);
  const base = ease(f, c(0, 0.4), 12) * (1 - ease(f, c(1, 0), 10));
  return (
    <>
      <Eq y={200} start={c(0, 0.35)} size={64} tex={`${col(TEAL, 'BD')}:${col(BLU, 'DC')}=${col(TEAL, 'AB')}:${col(BLU, 'AC')}`} />
      <Card y={380} start={c(1, 0.2)} size={46} border={TEAL}>AB = AD → isosceles, <b>or fold!</b></Card>
      <Stage>
        <Fig g={G1} o={{ dn: 1 }}>
          <Seg a={B} b={D} color={TEAL} w={16} o={base} />
          <Seg a={D} b={Cc} color={BLU} w={16} o={base} />
          <Seg a={A} b={B} color={TEAL} w={14} o={base} />
          <Seg a={A} b={Cc} color={BLU} w={14} o={base} />
          <Ticks p={A} q={B} o={ease(f, c(1, 0.2), 8)} />
          <Ticks p={A} q={D} o={ease(f, c(1, 0.2), 8)} />
          <Poly pts={[A, Bp, D]} fill={TEAL} stroke={TEAL} w={7} o={f >= c(1, 0.55) ? 0.35 : 0} />
        </Fig>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-ratio': Ratio,
  'sol1-height': Height,
  'sol1-pythag': Pythag,
  'sol1-answer': SAnswer,
  'sol2-fold': Fold,
  'sol2-angles': Angles,
  'sol2-similar': Similar,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  'variant-q': Variant,
  try2: Pause2,
  'variant-a': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "No Number / Here?", the triangle with the bisector, equal arcs, 12 / 16 / 12 and a "?" under BC. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['No Number', <span key="h" style={{ color: RED }}>Here?</span>]}>
    <svg viewBox="60 110 860 840" style={{ width: '100%', height: '100%' }}>
      <Fig g={G1} o={{ dn: 0 }}>
        <AngA g={G1} />
      </Fig>
      <QBr g={G1} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
