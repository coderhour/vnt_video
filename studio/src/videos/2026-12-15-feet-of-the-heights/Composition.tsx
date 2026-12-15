import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-feet-of-the-heights';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coords, y up -> screen px; see verify.py) ----------
type G = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; F: Pt; sl: [Pt, Pt, Pt]; sides: [string, string, string] };
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const dot = (p: Pt, q: Pt) => p[0] * q[0] + p[1] * q[1];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const cen = (...p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const d = sub(b, a);
  const t = dot(sub(p, a), d) / dot(d, d);
  return add(a, mul(d, t));
};

/** m = maths coords of A, B, C (y up); screen X = 200 + u x, Y = 780 - u y. */
const mk = (m: [Pt, Pt, Pt], u: number, sides: [string, string, string], caT: number): G => {
  const s = (p: Pt): Pt => [200 + u * p[0], 780 - u * p[1]];
  const A = s(m[0]), B = s(m[1]), C = s(m[2]);
  const D = foot(A, B, C), E = foot(B, C, A), F = foot(C, A, B);
  const out = (p: Pt, q: Pt, t: number, k: number): Pt => {
    const dir = unit(sub(q, p));
    let n: Pt = [-dir[1], dir[0]];
    const c = cen(A, B, C);
    const mp = lerp(p, q, t);
    if (dot(n, sub(mp, c)) < 0) n = mul(n, -1);
    return add(mp, mul(n, k));
  };
  return { A, B, C, D, E, F, sides, sl: [out(A, B, 0.5, 62), [200 + (C[0] - 200) * 0.82, 822], out(A, C, caT, 56)] };
};
const GM = mk([[5, 12], [0, 0], [14, 0]], 40, ['13', '14', '15'], 0.25);
const GV = mk([[3, 4], [0, 0], [6, 0]], 80, ['5', '6', '5'], 0.7);

const PURPLE = C.violet; // corner A
const GREEN = C.primary; // corner B
const AMB = C.amber; // corner C
const CORNER = [PURPLE, GREEN, AMB];
const SCALE = [33 / 65, 5 / 13, 3 / 5]; // k_A, k_B, k_C
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const Z3: [number, number, number] = [0, 0, 0];
const O3: [number, number, number] = [1, 1, 1];

/** Ghost copy of ABC about vertex k: scale (t1) then flip across the bisector (t2). Valid states only. */
const ghost = (g: G, k: number, t1: number, t2: number): Pt[] => {
  const V = [g.A, g.B, g.C];
  const v = V[k];
  const u = unit(add(unit(sub(V[(k + 1) % 3], v)), unit(sub(V[(k + 2) % 3], v))));
  const n: Pt = [-u[1], u[0]];
  const s = 1 + (SCALE[k] - 1) * t1;
  return V.map((p) => {
    const d = sub(p, v);
    return add(v, add(mul(u, dot(d, u) * s), mul(n, dot(d, n) * s * (1 - 2 * t2))));
  });
};

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Tri: React.FC<{ pts: Pt[]; fill: string; o: number; stroke?: string; sw?: number; dash?: string; so?: number }> = ({ pts, fill, o, stroke, sw = 6, dash, so }) =>
  o <= 0 && !so ? null : (
    <path d={`M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`} fill={fill} fillOpacity={o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} strokeOpacity={so ?? Math.min(1, o * 2.5)} />
  );

const RightMark: React.FC<{ at: Pt; a: Pt; b: Pt; o: number; s?: number; color?: string }> = ({ at: t, a, b, o, s = 24, color = C.ink }) => {
  if (o <= 0) return null;
  const d1 = unit(sub(a, t)), d2 = unit(sub(b, t));
  const p1 = add(t, mul(d1, s)), p3 = add(t, mul(d2, s)), p2 = add(p1, mul(d2, s));
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number }> = ({ v, a, b, r, color, o }) => {
  if (o <= 0) return null;
  const p = add(v, mul(unit(sub(a, v)), r)), q = add(v, mul(unit(sub(b, v)), r));
  const cross = sub(a, v)[0] * sub(b, v)[1] - sub(a, v)[1] * sub(b, v)[0];
  return <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
};

const Tag: React.FC<{ p: Pt; text: string; color: string; o: number; size?: number }> = ({ p, text, color, o, size = 40 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={p[0] - text.length * size * 0.31 - 22} y={p[1] - size * 0.8} width={text.length * size * 0.62 + 44} height={size * 1.6} rx={size * 0.8} fill={color} />
      <text x={p[0]} y={p[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );

type FigP = {
  g?: G; tri?: number; corners?: [number, number, number]; def?: number; defGreen?: number; defWhite?: number;
  hs?: [number, number, number]; hl?: [number, number, number]; hdim?: number; feet?: [number, number, number];
  letters?: number; sides?: [number, number, number]; sideSize?: number; children?: React.ReactNode; above?: React.ReactNode;
};
const HC = [0, 1, 2];

/** The main figure. Layers: outline, corners, DEF, heights, feet, letters, side labels, children. */
const Fig: React.FC<FigP> = ({ g = GM, tri = 1, corners = Z3, def = 0, defGreen = 0, defWhite = 0, hs = Z3, hl = Z3, hdim = 0.6, feet = Z3, letters = 1, sides = Z3, sideSize = 52, children, above }) => {
  const { A, B, C: Cc, D, E, F } = g;
  const V = [A, B, Cc];
  const S = [D, E, F];
  const cornerPts: Pt[][] = [[A, F, E], [B, D, F], [Cc, E, D]];
  const markDir: [Pt, Pt][] = [[Cc, A], [Cc, B], [A, Cc]];
  return (
    <>
      <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} />
      {cornerPts.map((t, i) => <Tri key={i} pts={t} fill={CORNER[i]} o={0.4 * corners[i]} stroke={CORNER[i]} />)}
      <Tri pts={[D, E, F]} fill={'#ffffff'} o={defWhite} stroke={C.ink} sw={9} />
      <Tri pts={[D, E, F]} fill={C.muted} o={0.4 * def * (1 - defGreen)} stroke={C.ink} sw={8} so={def > 0 ? 1 : 0} />
      <Tri pts={[D, E, F]} fill={C.green} o={0.5 * defGreen} stroke={C.green} sw={10} />
      {HC.map((j) => <Seg key={j} a={V[j]} b={lerp(V[j], S[j], hs[j])} color={hl[j] > 0 ? C.red : C.ink} w={6 + 6 * hl[j]} o={hs[j] > 0 ? hdim + (1 - hdim) * hl[j] : 0} dash={hl[j] > 0 ? undefined : '14 10'} />)}
      {HC.map((j) => <RightMark key={j} at={S[j]} a={markDir[j][0]} b={markDir[j][1]} o={Math.min(feet[j], hs[j] >= 1 ? 1 : 0)} />)}
      {HC.map((j) => <Dot key={j} p={S[j]} o={feet[j]} />)}
      <Lbl p={off(A, 0, -50)} text="A" o={letters} />
      <Lbl p={off(B, -52, 28)} text="B" o={letters} />
      <Lbl p={off(Cc, 52, 18)} text="C" o={letters} />
      <Lbl p={off(D, 0, 42)} text="D" o={feet[0]} />
      <Lbl p={off(E, 48, -8)} text="E" o={feet[1]} />
      <Lbl p={off(F, -48, 0)} text="F" o={feet[2]} />
      {[0, 1, 2].map((j) => <Lbl key={j} p={g.sl[j]} text={g.sides[j]} size={sideSize} o={sides[j]} />)}
      {above}
      {children}
    </>
  );
};

/** Ghost ABC about corner k. t1 = scale, t2 = flip, o = opacity. Labels show where A, B, C land. */
const Ghost: React.FC<{ g?: G; k: number; t1: number; t2: number; o: number }> = ({ g = GM, k, t1, t2, o }) => {
  if (o <= 0) return null;
  const P = ghost(g, k, t1, t2);
  return (
    <g opacity={o}>
      <Tri pts={P} fill={CORNER[k]} o={0.25} stroke={CORNER[k]} sw={7} dash="16 9" so={1} />
      {[0, 1, 2].filter((j) => j !== k).map((j) => (
        <text key={j} x={P[j][0]} y={P[j][1]} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={34} opacity={1 - t2} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke="#fff" strokeWidth={7}>
          {'ABC'[j]}
        </text>
      ))}
    </g>
  );
};

/** Run a copy animation in frame window [a, b]: scale over the first 45 %, flip over the last 45 %. Ghost fades after landing. */
const Copy: React.FC<{ g?: G; k: number; a: number; b: number; f: number; keep?: boolean }> = ({ g = GM, k, a, b, f, keep }) => {
  const d = b - a;
  const t1 = ease(f, a, d * 0.45);
  const t2 = ease(f, a + d * 0.55, d * 0.45);
  const o = f < a ? 0 : keep ? 1 : 1 - ease(f, b + 6, 14);
  return <Ghost g={g} k={k} t1={t1} t2={t2} o={o} />;
};

/** Little ABC triangle icon (flipped copy idea) at p. */
const Icon: React.FC<{ p: Pt; color: string; o: number; w?: number }> = ({ p, color, o, w = 110 }) => {
  const k = w / 560;
  const pts = [GM.A, GM.B, GM.C].map((q): Pt => [p[0] + (q[0] - 480) * k, p[1] + (q[1] - 540) * k]);
  return <Tri pts={pts} fill={color} o={0.3 * o} stroke={color} sw={5} so={o} />;
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 900, size = 52, color = C.ink, out }) => {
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const T = (s: string, size = 46) => <Tex tex={s} size={size} />;
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

const CHOICES = ['\\dfrac{5774}{38025}', '\\dfrac{198}{845}', '\\dfrac{1}{4}', '\\dfrac{1}{2}', '\\dfrac{647}{845}'];
/** Answer choices in one row. hi = index to mark, in colour `hc`, from frame `hs`. */
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; hc?: string; hs?: number; x?: number }> = ({ y, start, hi, hc = C.green, hs = 0, x = 900 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on > 0 ? hc : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 20px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <span style={{ opacity: 0.7, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cs: [number, number, number] = [ease(f, c(0, 0.12), 12), ease(f, c(0, 0.28), 12), ease(f, c(0, 0.44), 12)];
  const tag = ease(f, c(0, 0.97), 10);
  const rows = [0, 1, 2];
  const r = (j: number) => ease(f, c(1, 0.1 + 0.22 * j), 12);
  // mini figure rows: corner shape of ABC vs the corner triangle
  const cp: Pt[][] = [[GM.A, GM.F, GM.E], [GM.B, GM.D, GM.F], [GM.C, GM.E, GM.D]];
  const fit = (pts: Pt[], cx: number, cy: number, w: number): Pt[] => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const k = w / (Math.max(...xs) - Math.min(...xs));
    const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
    return pts.map((p): Pt => [cx + (p[0] - mx) * k, cy + (p[1] - my) * k]);
  };
  return (
    <>
      <Stage>
        <Fig corners={cs} hs={O3} feet={O3} def={1} letters={1}>
          <Copy k={1} a={c(0, 0.62)} b={c(0, 0.96)} f={f} keep />
        </Fig>
        <Tag p={[135, 560]} text="flipped!" color={GREEN} o={tag} size={46} />
      </Stage>
      {rows.map((j) => (
        <svg key={j} viewBox="0 0 1000 200" style={{ position: 'absolute', left: 920, top: 130 + j * 230, width: 900, height: 180, opacity: r(j) }}>
          <Tri pts={fit([GM.A, GM.B, GM.C], 150, 100, 230)} fill={C.card} o={1} stroke={C.ink} sw={6} />
          <text x={380} y={100} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={C.muted} dominantBaseline="central">shrink + flip</text>
          <text x={690} y={100} fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={C.muted} dominantBaseline="central" textAnchor="middle">=</text>
          <Tri pts={fit(cp[j], 850, 100, 190)} fill={CORNER[j]} o={0.4} stroke={CORNER[j]} sw={6} />
        </svg>
      ))}
    </>
  );
};

const QTEXT = [
  <>Triangle {T('ABC', 44)} has sides {T('13', 44)}, {T('14', 44)} and {T('15', 44)}. {T('D', 44)}, {T('E', 44)}, {T('F', 44)} are the feet of the heights from {T('A', 44)}, {T('B', 44)}, {T('C', 44)}. What fraction of the area of {T('ABC', 44)} is inside triangle {T('DEF', 44)}?</>,
];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sd: [number, number, number] = [ease(f, c(0, 0.45), 10), ease(f, c(0, 0.6), 10), ease(f, c(0, 0.75), 10)];
  const ft: [number, number, number] = [ease(f, c(1, 0.2), 12), ease(f, c(1, 0.45), 12), ease(f, c(1, 0.7), 12)];
  const defp = ease(f, c(2, 0.6), 14);
  return (
    <>
      <Card y={130} start={0} size={44}>{QTEXT[0]}</Card>
      <ChoiceRow y={560} start={40} />
      <Stage>
        <Fig tri={ease(f, 4, 24)} sides={sd} hs={ft} feet={ft} def={defp}>
          <Lbl p={cen(GM.D, GM.E, GM.F)} text="?" color={C.red} size={90} o={defp} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const d = pulse(f, c(0, 0.15), c(0, 0.9));
  const defp = ease(f, c(1, 0.05), 12);
  const cn = ease(f, c(1, 0.4), 12);
  const gl = 1 + 0.5 * pulse(f, c(1, 0.4), c(1, 0.8));
  return (
    <>
      <Card y={170} start={c(0, 0.3)} size={46}>
        <div><b>altitude</b> = height</div>
        <div><b style={{ color: C.red }}>foot</b> = where it lands, at a <b>right angle</b></div>
      </Card>
      <Eq y={640} start={c(1, 0.45)} size={48} color={C.muted} tex={'[ABC]=\\text{area of }ABC'} />
      <Eq y={380} start={c(1, 0.45)} size={56} tex={'[DEF]=[ABC]-'} />
      <Eq y={490} x={960} start={c(1, 0.7)} size={50} tex={`(${cl(PURPLE, '\\text{corner A}')}+${cl(GREEN, '\\text{corner B}')}+${cl(AMB, '\\text{corner C}')})`} />
      <Stage>
        <Fig hs={O3} feet={O3} sides={O3} def={defp} corners={[cn, cn, cn]}>
          {d > 0 && <circle cx={GM.D[0]} cy={GM.D[1]} r={34 + 14 * d} fill="none" stroke={C.red} strokeWidth={7} opacity={d} />}
          <RightMark at={GM.D} a={GM.A} b={GM.C} o={d} s={24 + 14 * d} color={C.red} />
          <path d={`M ${GM.D.join(' ')} L ${GM.E.join(' ')} L ${GM.F.join(' ')} Z`} fill="none" stroke={C.ink} strokeWidth={8 * gl} strokeLinejoin="round" opacity={defp} />
        </Fig>
      </Stage>
    </>
  );
};

const makePause = (g: G, prompt: React.ReactNode, def: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={g} hs={O3} feet={O3} sides={O3} def={1}>
          <Lbl p={cen(g.D, g.E, g.F)} text="?" color={C.red} size={def ? 90 : 70} o={1} />
        </Fig>
      </Stage>
      <Text x={1440} y={120} w={800} size={44} align="center" style={fadeUp(f, 6)}>{prompt}</Text>
      <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, E, F } = GM;
  const afe = ease(f, c(0, 0.2), 14);
  const arc = ease(f, c(0, 0.35), 12);
  const s1 = ease(f, c(2, 0.1), 12) * (1 - ease(f, c(2, 0.5), 10));
  const s2 = ease(f, c(2, 0.5), 12);
  const hB = ease(f, c(2, 0.15), 20);
  const G2 = foot(E, A, B);
  const hE = ease(f, c(2, 0.55), 20);
  return (
    <>
      <Eq y={150} start={c(1, 0.2)} size={56} tex={'\\dfrac{[AFE]}{[ABC]}=\\dfrac{AF}{AB}\\cdot\\dfrac{AE}{AC}'} />
      <Eq y={330} start={c(2, 0.15)} size={48} tex={'[ABC]\\to[ABE]:\\ AC\\to AE'} />
      <Eq y={400} start={c(2, 0.25)} size={42} color={C.red} tex={'\\text{same height from }B'} />
      <Eq y={520} start={c(2, 0.55)} size={48} tex={'[ABE]\\to[AFE]:\\ AB\\to AF'} />
      <Eq y={590} start={c(2, 0.65)} size={42} color={C.red} tex={'\\text{same height from }E'} />
      <Stage>
        <Fig hs={O3} hdim={0.3} feet={O3} sides={[1, 1, 1]} corners={[afe, 0, 0]}>
          <Tri pts={[A, B, E]} fill={C.blue} o={0.2 * s1} />
          <Tri pts={[A, B, E]} fill={C.blue} o={0.2 * s2} />
          <Arc v={A} a={B} b={Cc} r={50} color={C.red} o={arc} />
          <Arc v={A} a={F} b={E} r={86} color={C.red} o={arc} />
          <Seg a={B} b={lerp(B, E, hB)} color={C.red} w={9} o={hB > 0 ? 1 - 0.6 * s2 : 0} />
          <Seg a={E} b={lerp(E, G2, hE)} color={C.red} w={9} dash="14 10" o={hE > 0 ? 1 : 0} />
          <RightMark at={G2} a={E} b={A} o={hE > 0.95 ? 1 : 0} color={C.red} />
          <Dot p={G2} o={hE > 0.95 ? 1 : 0} color={C.red} />
        </Fig>
      </Stage>
    </>
  );
};

const SolD: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D } = GM;
  const tint = ease(f, c(0, 0.3), 14);
  const lab = ease(f, c(3, 0.8), 10);
  return (
    <>
      <Eq y={140} start={c(1, 0.3)} size={50} tex={'BD^2=13^2-h^2'} />
      <Eq y={140} x={1380} start={c(1, 0.6)} size={50} tex={'DC^2=15^2-h^2'} />
      <Eq y={260} start={c(2, 0.3)} size={50} tex={'BD^2-DC^2=13^2-15^2=-56'} />
      <Eq y={400} start={c(3, 0.15)} size={50} tex={'BD+DC=14'} />
      <Eq y={510} start={c(3, 0.4)} size={50} tex={'DC-BD=56\\div14=4'} />
      <Eq y={630} start={c(3, 0.75)} size={56} color={C.green} tex={'BD=5,\\ DC=9'} />
      <Stage>
        <Fig hs={[ease(f, c(0, 0.1), 16), 0, 0]} hl={[ease(f, c(0, 0.1), 12), 0, 0]} feet={[1, 0, 0]} sides={[1, 1, 1]}>
          <Tri pts={[A, B, D]} fill={C.blue} o={0.2 * tint} />
          <Tri pts={[A, D, Cc]} fill={C.red} o={0.14 * tint} />
          <Lbl p={off(A, 34, 120)} text="h" color={C.red} o={ease(f, c(0, 0.5), 10)} />
          <Lbl p={off(mid(GM.B, D), 0, -34)} text="5" color={C.green} o={lab} size={56} />
          <Lbl p={off(mid(D, Cc), 0, -34)} text="9" color={C.green} o={lab} size={56} />
        </Fig>
      </Stage>
    </>
  );
};

const SolEF: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E, F } = GM;
  const phase2 = c(3, 0);
  const hB = ease(f, c(0, 0.05), 16);
  const hC = ease(f, c(3, 0.05), 16);
  const lab1 = ease(f, c(2, 0.85), 10);
  const lab2 = ease(f, c(5, 0.85), 10);
  const side: [number, number, number] = [1 - lab2, 1, 1 - lab1];
  const ca1 = mid(A, E), ca2 = mid(E, Cc);
  const ab1 = mid(A, F), ab2 = mid(F, B);
  const nR: Pt = [0.8, -0.6], nL: Pt = [-0.923, -0.385];
  return (
    <>
      <Eq y={140} start={c(0, 0.3)} size={48} out={phase2} tex={'AE^2-EC^2=13^2-14^2=-27'} />
      <Eq y={260} start={c(1, 0.15)} size={48} out={phase2} tex={'AE+EC=15'} />
      <Eq y={370} start={c(1, 0.5)} size={48} out={phase2} tex={'EC-AE=\\dfrac{27}{15}=\\dfrac{9}{5}'} />
      <Eq y={520} start={c(2, 0.3)} size={52} color={C.green} out={phase2} tex={'AE=\\dfrac{33}{5},\\ EC=\\dfrac{42}{5}'} />
      <Eq y={140} start={c(3, 0.3)} size={48} tex={'AF^2-FB^2=15^2-14^2=29'} />
      <Eq y={260} start={c(4, 0.1)} size={48} tex={'AF+FB=13'} />
      <Eq y={370} start={c(4, 0.5)} size={48} tex={'AF-FB=\\dfrac{29}{13}'} />
      <Eq y={520} start={c(5, 0.3)} size={52} color={C.green} tex={'AF=\\dfrac{99}{13},\\ FB=\\dfrac{70}{13}'} />
      <Stage>
        <Fig hs={[1, hB, hC]} hl={[0, hB * (1 - ease(f, phase2, 8)), hC]} feet={[1, ease(f, c(0, 0.1), 10), ease(f, c(3, 0.1), 10)]} sides={side}>
          <Lbl p={off(mid(GM.B, D), 0, -34)} text="5" color={C.green} size={52} />
          <Lbl p={off(mid(D, Cc), 0, -34)} text="9" color={C.green} size={52} />
          <Lbl p={add(ca1, mul(nR, 62))} text="33/5" color={C.green} size={46} o={lab1} />
          <Lbl p={add(ca2, mul(nR, 62))} text="42/5" color={C.green} size={46} o={lab1} />
          <Lbl p={add(ab1, mul(nL, 78))} text="99/13" color={C.green} size={46} o={lab2} />
          <Lbl p={add(ab2, mul(nL, 78))} text="70/13" color={C.green} size={46} o={lab2} />
        </Fig>
      </Stage>
    </>
  );
};

const SolCorners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cs: [number, number, number] = [ease(f, c(0, 0.1), 12), ease(f, c(2, 0.1), 12), ease(f, c(4, 0.1), 12)];
  return (
    <>
      <Eq y={110} start={c(0, 0.25)} size={46} tex={`${cl(PURPLE, '\\dfrac{AF}{AB}\\cdot\\dfrac{AE}{AC}=\\dfrac{99}{169}\\cdot\\dfrac{11}{25}')}`} />
      <Eq y={238} start={c(0, 0.65)} size={46} color={C.muted} tex={'\\left(\\dfrac{33}{5}\\div15=\\dfrac{11}{25}\\right)'} />
      <Eq y={110} x={1540} start={c(1, 0.3)} size={50} tex={`${cl(PURPLE, '=\\dfrac{1089}{4225}')}`} />
      <Eq y={385} start={c(2, 0.25)} size={46} tex={`${cl(GREEN, '\\dfrac{BF}{BA}\\cdot\\dfrac{BD}{BC}=\\dfrac{70}{169}\\cdot\\dfrac{5}{14}')}`} />
      <Eq y={385} x={1540} start={c(3, 0.3)} size={50} tex={`${cl(GREEN, '=\\dfrac{25}{169}')}`} />
      <Eq y={560} start={c(4, 0.15)} size={46} tex={`${cl(AMB, '\\dfrac{CD}{CB}\\cdot\\dfrac{CE}{CA}=\\dfrac{9}{\\cancel{14}}\\cdot\\dfrac{\\cancel{14}}{25}=\\dfrac{9}{25}')}`} />
      <Stage>
        <Fig hs={O3} feet={O3} sides={O3} corners={cs} hdim={0.35} />
      </Stage>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const gr = ease(f, c(3, 0.97), 12);
  const df = ease(f, c(3, 0.1), 12);
  return (
    <>
      <Eq y={120} start={c(0, 0.25)} size={44} tex={`${cl(GREEN, '\\dfrac{25}{169}\\cdot\\dfrac{25}{25}=\\dfrac{625}{4225}')}`} />
      <Eq y={120} x={1390} start={c(0, 0.6)} size={44} tex={`${cl(AMB, '\\dfrac{9}{25}\\cdot\\dfrac{169}{169}=\\dfrac{1521}{4225}')}`} />
      <Eq y={260} start={c(1, 0.25)} size={50} tex={`\\dfrac{${cl(PURPLE, '1089')}+${cl(GREEN, '625')}+${cl(AMB, '1521')}}{4225}`} />
      <Eq y={260} x={1400} start={c(2, 0.2)} size={50} tex={'=\\dfrac{3235}{4225}'} />
      <Eq y={402} start={c(2, 0.65)} size={50} tex={'4225-3235=990'} />
      <Eq y={500} start={c(3, 0.1)} size={50} tex={'\\dfrac{990}{4225}'} />
      <Eq y={500} x={1070} start={c(3, 0.3)} size={50} tex={'=\\dfrac{990\\div5}{4225\\div5}'} />
      <Eq y={500} x={1470} start={c(3, 0.68)} size={54} color={C.green} tex={'=\\dfrac{198}{845}'} />
      <Answer x={1790} y={430} value="B" start={c(3, 0.97)} chime={CHIME} />
      <ChoiceRow y={680} start={4} hi={1} hs={c(3, 0.97)} />
      <Stage>
        <Fig hs={O3} feet={O3} sides={O3} corners={O3} hdim={0.35} def={df} defGreen={gr} />
      </Stage>
    </>
  );
};

const Sol2B: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, F } = GM;
  const ic = (j: number) => ease(f, c(0, 0.2 + 0.2 * j), 12) * (1 - ease(f, c(1, 0.05), 10));
  const tri2 = ease(f, c(1, 0.2), 14) * (1 - ease(f, c(3, 0.05), 12));
  const arc = ease(f, c(1, 0.5), 12) * (1 - ease(f, c(3, 0.05), 12));
  const cn = ease(f, c(3, 0.96), 10);
  const tag = ease(f, c(3, 0.9), 10);
  return (
    <>
      <Eq y={200} start={c(2, 0.5)} size={56} tex={'\\dfrac{BD}{BA}=\\dfrac{BF}{BC}=\\dfrac{5}{13}'} />
      <Stage>
        <Fig hs={O3} hdim={0.35} feet={O3} sides={O3} corners={[0, cn, 0]}>
          <Tri pts={[A, B, D]} fill={C.blue} o={0.2 * tri2} stroke={C.blue} sw={7} />
          <Tri pts={[Cc, B, F]} fill={C.red} o={0.16 * tri2} stroke={C.red} sw={7} />
          <Arc v={B} a={A} b={Cc} r={60} color={C.ink} o={arc} />
          <Icon p={[160, 660]} color={GREEN} o={ic(1)} />
          <Icon p={[520, 215]} color={PURPLE} o={ic(0)} />
          <Icon p={[840, 660]} color={AMB} o={ic(2)} w={90} />
          <Copy k={1} a={c(3, 0.2)} b={c(3, 0.9)} f={f} keep />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 380, opacity: tag, transform: `translateY(${(1 - tag) * 20}px)` }}>
        <div style={{ display: 'inline-block', background: GREEN, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: 44, fontWeight: 900 }}>flipped copy, scale 5/13</div>
      </div>
    </>
  );
};

const Sol2AC: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E, F } = GM;
  const tc = ease(f, c(0, 0.1), 12) * (1 - ease(f, c(0, 0.45), 10));
  const cC = ease(f, c(0, 0.96), 10);
  const cA = ease(f, c(2, 0.96), 10);
  return (
    <>
      <Eq y={150} start={c(0, 0.25)} size={52} tex={'\\dfrac{CD}{CA}=\\dfrac{9}{15}=\\dfrac{3}{5}'} />
      <Eq y={330} start={c(1, 0.25)} size={52} tex={'EC=14\\cdot\\dfrac{3}{5}=\\dfrac{42}{5}'} />
      <Eq y={490} start={c(2, 0.2)} size={52} tex={'AE=15-\\dfrac{42}{5}=\\dfrac{33}{5}'} />
      <Eq y={640} start={c(2, 0.55)} size={52} color={C.green} tex={'\\dfrac{AE}{AB}=\\dfrac{33}{65}'} />
      <Stage>
        <Fig hs={O3} hdim={0.35} feet={O3} sides={O3} corners={[cA, 1, cC]}>
          <Tri pts={[Cc, D, A]} fill={AMB} o={0.25 * tc} />
          <Copy k={2} a={c(0, 0.5)} b={c(0, 0.95)} f={f} />
          <Copy k={0} a={c(2, 0.45)} b={c(2, 0.95)} f={f} />
        </Fig>
      </Stage>
    </>
  );
};

const Sol2Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const out4 = c(4, 0);
  const gr = ease(f, c(3, 0.5), 12);
  const flash = pulse(f, c(3, 0.0), c(3, 0.4));
  return (
    <>
      <Card y={130} start={c(0, 0.3)} size={54} border={C.violet}><b>area</b> × <b>scale</b><sup>2</sup></Card>
      <Eq y={288} start={c(1, 0.45)} size={48} tex={`${cl(PURPLE, '\\dfrac{33}{65}')}\\quad${cl(GREEN, '\\dfrac{25}{65}=\\dfrac{5}{13}')}\\quad${cl(AMB, '\\dfrac{39}{65}=\\dfrac{3}{5}')}`} />
      <Eq y={420} start={c(2, 0.5)} size={48} tex={`${cl(PURPLE, '\\dfrac{1089}{4225}')}\\quad${cl(GREEN, '\\dfrac{625}{4225}')}\\quad${cl(AMB, '\\dfrac{1521}{4225}')}`} />
      <div style={{ position: 'absolute', left: 1440, top: 570, opacity: ease(f, c(3, 0.0), 8) * (1 - ease(f, c(4, 0.1), 8)), transform: `scale(${1 + 0.15 * flash})` }}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: 42, fontWeight: 900 }}>same numbers!</div>
      </div>
      <Eq y={412} x={1440} start={c(3, 0.55)} out={out4} size={56} color={C.green} tex={'=\\dfrac{198}{845}'} />
      <Card y={550} start={c(4, 0.25)} size={40}>
        <div><b style={{ color: PURPLE }}>Cut corners:</b> works for any points on the sides</div>
        <div><b style={{ color: GREEN }}>Shrunk copies:</b> faster for feet of heights</div>
      </Card>
      <ChoiceRow y={700} start={4} hi={1} hs={c(3, 0.55)} />
      <Stage>
        <Fig hs={O3} hdim={0.35} feet={O3} sides={O3} corners={[1, 1, 1]} def={0.6} defGreen={gr} />
      </Stage>
    </>
  );
};

const midTri: Pt[] = [[480, 780], [580, 540], [300, 540]];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const mtri = ease(f, c(0, 0.5), 20) * (1 - ease(f, c(2, 0.0), 10));
  const m7 = ease(f, c(1, 0.2), 12) * (1 - ease(f, c(2, 0.0), 10));
  const e = ease(f, c(2, 0.3), 12) * (1 - ease(f, c(4, 0), 10));
  const swap = ease(f, c(4, 0.4), 12);
  const hiIdx = f < c(2, 0) ? 2 : f < c(3, 0) ? 4 : f < c(4, 0) ? 3 : 0;
  const hsAt = [c(0, 0.1), c(2, 0.1), c(3, 0.1), c(4, 0.1)][[2, 4, 3, 0].indexOf(hiIdx)];
  return (
    <>
      <Card y={150} start={c(0, 0.3)} out={c(2, 0)} border={C.red} size={48}>
        <b style={{ color: C.red }}>Choice C</b>: {T('\\dfrac14', 52)} = the triangle joining the <b>midpoints</b>
        <div style={{ marginTop: 8 }}>feet {T('\\ne', 40)} midpoints</div>
      </Card>
      <Card y={150} start={c(2, 0.2)} out={c(3, 0)} border={C.red} size={44}>
        <b style={{ color: C.red }}>Choice E</b>: all three corners, <b>outside DEF</b>
        <div>{T('\\dfrac{1089+625+1521}{4225}=\\dfrac{3235}{4225}=\\dfrac{647}{845}', 46)}</div>
      </Card>
      <Card y={150} start={c(3, 0.2)} out={c(4, 0)} border={C.red} size={44}>
        <b style={{ color: C.red }}>Choice D</b>: {T('\\dfrac{3235}{4225}>\\dfrac12', 52)}
        <div>the corners alone cover more than half</div>
      </Card>
      <Card y={105} start={c(4, 0.2)} border={C.red} size={44}>
        <b style={{ color: C.red }}>Choice A</b>: swap {T('BD', 40)} and {T('DC', 40)}
        <div style={{ opacity: ease(f, c(5, 0.15), 12), marginTop: 14 }}>{T('\\dfrac{33}{65},\\ \\dfrac{9}{13},\\ \\dfrac{5}{15}=\\dfrac13', 48)}</div>
        <div style={{ opacity: ease(f, c(5, 0.55), 12), marginTop: 14 }}>{T('1-\\left(\\dfrac{33}{65}\\right)^2-\\left(\\dfrac{9}{13}\\right)^2-\\left(\\dfrac13\\right)^2', 48)}</div>
        <div style={{ opacity: ease(f, c(5, 0.75), 12), marginTop: 6 }}>{T('=\\dfrac{5774}{38025}', 52)}</div>
      </Card>
      <ChoiceRow y={690} start={0} hi={hiIdx} hc={C.red} hs={hsAt} />
      <Stage>
        <Fig hs={O3} hdim={0.3} feet={O3} sides={O3} corners={[e, e, e]} def={0.5}>
          <Tri pts={midTri} fill="none" o={0} stroke={C.red} sw={7} dash="16 10" so={mtri} />
          <Dot p={[480, 780]} color={C.red} r={13} o={m7} />
          <Lbl p={[480, 826]} text="7" color={C.red} o={m7} />
          <Lbl p={off(mid(GM.B, GM.D), 0, -34)} text="5" color={C.green} o={ease(f, c(1, 0.25), 10) * (1 - ease(f, c(2, 0), 10))} size={56} />
          <Lbl p={off(mid(GM.B, GM.D), 0, -34)} text="9" color={C.red} o={swap} size={56} />
          <Lbl p={off(mid(GM.D, GM.C), 0, -34)} text="5" color={C.red} o={swap} size={56} />
        </Fig>
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const q = ease(f, c(1, 0.6), 12);
  return (
    <>
      <Card y={170} start={0} size={50}>
        {T('AB=AC=5', 52)}, {T('BC=6', 52)}. {T('D', 50)}, {T('E', 50)}, {T('F', 50)} are the feet of the heights. What fraction of {T('[ABC]', 50)} is {T('[DEF]', 50)}?
      </Card>
      <Stage>
        <Fig g={GV} tri={ease(f, 4, 24)} hs={[1, 1, 1]} feet={[ease(f, 40, 10), ease(f, 50, 10), ease(f, 60, 10)]} sides={O3} def={ease(f, c(1, 0.4), 12)}>
          <Lbl p={cen(GV.D, GV.E, GV.F)} text="?" color={C.red} size={70} o={q} />
        </Fig>
      </Stage>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E, F } = GV;
  const t0 = ease(f, c(0, 0.2), 14);
  const cBC = ease(f, c(1, 0.3), 12);
  const cA = ease(f, c(3, 0.3), 12);
  const gr = ease(f, c(5, 0.97), 12);
  return (
    <>
      <Pill x={900} y={95} color={C.violet} style={{ ...fadeUp(f, c(0, 0.3)), fontSize: 46 }}>3 · 4 · 5 triangle</Pill>
      <Eq y={200} start={c(1, 0.3)} size={50} tex={`k_B=k_C=${cl(GREEN, '\\dfrac35')}`} />
      <Eq y={330} start={c(2, 0.2)} size={46} tex={'EC=6\\cdot\\dfrac35=\\dfrac{18}{5}'} />
      <Eq y={330} x={1400} start={c(2, 0.6)} size={46} tex={'AE=5-\\dfrac{18}{5}=\\dfrac75'} />
      <Eq y={450} start={c(3, 0.15)} size={50} tex={`k_A=${cl(PURPLE, '\\dfrac{7}{25}')}`} />
      <Eq y={450} x={1300} start={c(3, 0.55)} size={48} tex={`${cl(PURPLE, '\\dfrac{7}{25}')},\\ ${cl(GREEN, '\\dfrac{15}{25}')},\\ ${cl(AMB, '\\dfrac{15}{25}')}`} />
      <Eq y={575} start={c(4, 0.3)} size={50} tex={'49+225+225=499'} />
      <Eq y={670} start={c(5, 0.25)} size={52} color={C.green} tex={'\\dfrac{625-499}{625}=\\dfrac{126}{625}'} />
      <Answer x={1730} y={700} value="✓" start={c(5, 0.97)} chime={CHIME} />
      <Stage>
        <Fig g={GV} hs={O3} hdim={0.35} feet={O3} sides={O3} corners={[cA, cBC, cBC]} def={0.5} defGreen={gr}>
          <Tri pts={[A, B, D]} fill={C.blue} o={0.2 * t0} />
          <Lbl p={mid(B, D)} text="3" color={C.blue} o={t0} size={52} />
          <Lbl p={mid(D, Cc)} text="3" color={C.blue} o={t0} size={52} />
        </Fig>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cs: [number, number, number] = [ease(f, c(0, 0.2), 12), ease(f, c(0, 0.4), 12), ease(f, c(0, 0.6), 12)];
  const ic = ease(f, c(0, 0.7), 12);
  return (
    <>
      <Eq y={250} start={c(1, 0.2)} size={58} tex={'[DEF]=[ABC]\\times'} />
      <Eq y={370} x={960} start={c(1, 0.4)} size={58} tex={'\\left(1-k_A^2-k_B^2-k_C^2\\right)'} />
      <Eq y={520} start={c(1, 0.65)} size={46} color={C.muted} tex={'k=\\text{scale of each corner}'} />
      <Stage>
        <Fig hs={O3} hdim={0.35} feet={O3} corners={cs} def={0.6}>
          <Icon p={[160, 660]} color={GREEN} o={ic} />
          <Icon p={[520, 215]} color={PURPLE} o={ic} />
          <Icon p={[840, 660]} color={AMB} o={ic} w={90} />
        </Fig>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(GM, <>Find the fraction of {T('[ABC]', 46)} inside {T('DEF', 46)}!</>, true),
  'sol1-rule': Rule,
  'sol1-d': SolD,
  'sol1-ef': SolEF,
  'sol1-corners': SolCorners,
  'sol1-total': SolTotal,
  'sol2-b': Sol2B,
  'sol2-ac': Sol2AC,
  'sol2-sum': Sol2Sum,
  traps: Traps,
  variant: Variant,
  try2: makePause(GV, <>{T('AB=AC=5', 44)}, {T('BC=6', 44)}.<br />Find {T('[DEF]', 44)} with shrunk copies!</>, false),
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook + the figure with its three corners and DEF, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['3 Tiny', <span style={{ color: C.red }}>Copies?</span>]}>
    <svg viewBox="130 220 720 680" style={{ width: '100%', height: '100%' }}>
      <Fig hs={O3} hdim={0.7} feet={O3} letters={0} corners={[1, 1, 1]} defWhite={1} sides={O3} sideSize={60}>
        <Lbl p={cen(GM.D, GM.E, GM.F)} text="?" color={C.red} size={120} />
      </Fig>
    </svg>
  </ThumbFrame>
);

export type { Scene };
