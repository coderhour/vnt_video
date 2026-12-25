import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-garden-two-paths-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths plane, y up; see verify.py and brief.md) ----------
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const len = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const cen = (ps: Pt[]): Pt => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
/** Foot of the perpendicular from p to line a-b. */
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const d = unit(sub(b, a));
  return add(a, mul(d, (p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]));
};
/** Unit normal of side a-c pointing out to the right/up. */
const nOut = (a: Pt, c: Pt): Pt => { const d = unit(sub(c, a)); return [d[1], -d[0]]; };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

const geo = (ab: number, bc: number, ca: number) => {
  const x = (ab * ab + bc * bc - ca * ca) / (2 * bc);
  const A: Pt = [x, Math.sqrt(ab * ab - x * x)], B: Pt = [0, 0], Cc: Pt = [bc, 0];
  const I: Pt = [(bc * A[0] + ca * B[0] + ab * Cc[0]) / (ab + bc + ca), (bc * A[1] + ca * B[1] + ab * Cc[1]) / (ab + bc + ca)];
  const D: Pt = [(bc * ab) / (ab + ca), 0];
  const E = lerp(Cc, A, bc / (bc + ab));
  return { A, B, C: Cc, D, E, I };
};
type Geo = ReturnType<typeof geo>;
const GM = geo(4, 5, 6);
const GV = geo(15, 10, 15);
type View = (p: Pt) => Pt;
const mkV = (ox: number, oy: number, s: number): View => (p) => [ox + s * p[0], oy - s * p[1]];
const VM = mkV(130, 740, 145);
const VV = mkV(230, 750, 42);

const GREEN = C.primary;
const PURP = C.violet;
const ORG = C.amber;
const BROWN = '#8b5e34';
const TINT = [C.amber, C.blue, '#ff6fa8']; // AIB, BIC, CIA
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const sc = (g: Geo, v: View) => ({ A: v(g.A), B: v(g.B), C: v(g.C), D: v(g.D), E: v(g.E), I: v(g.I) });

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number; cap?: 'round' | 'butt' }> = ({ a, b, color, w = 8, o = 1, dash, p = 1, cap = 'round' }) =>
  o <= 0 || p <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={lerp(a, b, p)[0]} y2={lerp(a, b, p)[1]} stroke={color} strokeWidth={w} strokeLinecap={cap} opacity={o} strokeDasharray={dash} />
  );

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Tri: React.FC<{ pts: Pt[]; fill: string; o: number; stroke?: string; sw?: number; so?: number; dx?: number; dy?: number }> = ({ pts, fill, o, stroke, sw = 6, so, dx = 0, dy = 0 }) =>
  o <= 0 && !so ? null : (
    <path d={`M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`} transform={`translate(${dx} ${dy})`} fill={fill} fillOpacity={o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeOpacity={so ?? 0} />
  );

const RightMark: React.FC<{ at: Pt; a: Pt; b: Pt; o: number; s?: number; color?: string }> = ({ at: t, a, b, o, s = 22, color = C.ink }) => {
  if (o <= 0) return null;
  const d1 = unit(sub(a, t)), d2 = unit(sub(b, t));
  const p1 = add(t, mul(d1, s)), p3 = add(t, mul(d2, s)), p2 = add(p1, mul(d2, s));
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

const Tick: React.FC<{ a: Pt; b: Pt; o: number; n?: number; at?: number; color?: string }> = ({ a, b, o, n = 1, at: t = 0.5, color = C.ink }) => {
  if (o <= 0) return null;
  const d = unit(sub(b, a));
  const nrm: Pt = [-d[1], d[0]];
  const m = lerp(a, b, t);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const c0 = add(m, mul(d, (i - (n - 1) / 2) * 14));
        const p = add(c0, mul(nrm, 15)), q = add(c0, mul(nrm, -15));
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o} />;
      })}
    </>
  );
};

/** Marks across a side, at k/n of the way from a to b (k = 0..n). */
const Marks: React.FC<{ a: Pt; b: Pt; n: number; o: number; color?: (k: number) => string; from?: number; to?: number; half?: number }> = ({ a, b, n, o, color = () => C.ink, from = 0, to = n, half = 14 }) => {
  if (o <= 0) return null;
  const d = unit(sub(b, a));
  const nrm: Pt = [-d[1], d[0]];
  return (
    <>
      {Array.from({ length: to - from + 1 }, (_, i) => {
        const k = from + i;
        const m = lerp(a, b, k / n);
        const p = add(m, mul(nrm, half)), q = add(m, mul(nrm, -half));
        return <line key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color(k)} strokeWidth={6} strokeLinecap="round" opacity={o} />;
      })}
    </>
  );
};

/** Arc at vertex v between rays toward a and b. */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number; w?: number }> = ({ v, a, b, r, color, o, w = 7 }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  const cross = da[0] * db[1] - da[1] * db[0];
  return <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};

type Op4 = { ai: number; id: number; bi: number; ie: number };
const FULL: Op4 = { ai: 1, id: 1, bi: 1, ie: 1 };
type FigP = {
  g?: Geo; v?: View; s?: number; tri?: number; garden?: number; pa?: number; pb?: number; po?: Op4; pw?: { ai: number; bi: number };
  dO?: number; eO?: number; iO?: number; lab?: number; side?: [number, number, number]; sideT?: [string, string, string]; split?: number; dIn?: number;
  arcs?: [number, number]; arcW?: [number, number]; corner?: number; cornerS?: number; qmark?: number; ninths?: number; figO?: number; brk?: number;
  sideSize?: number; iOff?: Pt; children?: React.ReactNode; over?: React.ReactNode;
};

/** The main figure. Paths are drawn in four pieces (AI, ID, BI, IE) so each can be dimmed alone. Layers come in as children. */
const Fig: React.FC<FigP> = ({
  g = GM, v = VM, s = 145, tri = 1, garden = 0, pa = 0, pb = 0, po = FULL, pw = { ai: 0, bi: 0 }, dO = 0, eO = 0, iO = 0, lab = 0, side = [0, 0, 0], sideT = ['4', '5', '6'], split = 0, dIn = 0,
  arcs = [0, 0], arcW = [7, 7], corner = 0, cornerS = 0, qmark = 0, ninths = 0, figO = 1, brk, sideSize = 52, iOff = [-52, -6], children, over,
}) => {
  const { A, B, C: Cc, D, E, I } = sc(g, v);
  const k = Math.max(0.6, s / 145);
  const tA = len(A, I) / len(A, D), tB = len(B, I) / len(B, E);
  const pw0 = 8;
  const dC = unit(sub(Cc, A));
  const nCA: Pt = [dC[1], -dC[0]];
  const posAB: Pt = off(lerp(A, B, 0.5), -58, 0);
  const posCA = add(lerp(A, Cc, 0.2), mul(nCA, 52));
  const by = B[1] + 82;
  const brkO = brk ?? side[1];
  const cornerPts = [Cc, D, I, E];
  const cc = cen(cornerPts);
  const roses: [number, number, number, number][] = [[0.5, 0.2, 0.1, 0.2], [0.3, 0.1, 0.1, 0.5], [0.3, 0.4, 0.2, 0.1], [0.4, 0.25, 0.25, 0.1], [0.55, 0.1, 0.05, 0.3]];
  return (
    <>
      <g opacity={figO}>
        {garden > 0 && <Tri pts={[A, B, Cc]} fill="#c9e8b0" o={garden} />}
        {garden > 0 && [[A, D], [B, E]].map(([p, q], i) => (
          <g key={i} opacity={garden}>
            <Seg a={p} b={q} color="#b78d52" w={46} cap="butt" />
            <Seg a={p} b={q} color="#ecd9ae" w={36} cap="butt" />
          </g>
        ))}
        <Tri pts={cornerPts} fill={GREEN} o={0.3 * corner} stroke={GREEN} sw={10} so={cornerS} />
        {garden > 0 && corner > 0 && roses.map((w, i) => {
          const p: Pt = [w[0] * Cc[0] + w[1] * D[0] + w[2] * I[0] + w[3] * E[0], w[0] * Cc[1] + w[1] * D[1] + w[2] * I[1] + w[3] * E[1]];
          return <circle key={i} cx={p[0]} cy={p[1]} r={13} fill="#e8466f" opacity={garden * Math.min(1, corner * 2)} />;
        })}
        <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} />
        {/* plain paths */}
        <Seg a={A} b={I} color={BROWN} w={pw0 + pw.ai} o={po.ai} p={clamp01(pa / tA)} />
        <Seg a={I} b={D} color={BROWN} w={pw0} o={po.id} p={clamp01((pa - tA) / (1 - tA))} />
        <Seg a={B} b={I} color={BROWN} w={pw0 + pw.bi} o={po.bi} p={clamp01(pb / tB)} />
        <Seg a={I} b={E} color={BROWN} w={pw0} o={po.ie} p={clamp01((pb - tB) / (1 - tB))} />
        <Marks a={Cc} b={A} n={9} o={ninths} half={16} color={(i) => (i <= 5 ? PURP : ORG)} />
      </g>
      {ninths > 0 && <Seg a={Cc} b={lerp(Cc, A, 5 / 9)} color={PURP} w={11} o={ninths * figO} cap="butt" />}
      {ninths > 0 && <Seg a={lerp(Cc, A, 5 / 9)} b={A} color={ORG} w={11} o={ninths * figO} cap="butt" />}
      <Arc v={A} a={B} b={D} r={66 * k} color={ORG} o={arcs[0] * figO} w={arcW[0]} />
      <Arc v={A} a={D} b={Cc} r={66 * k} color={ORG} o={arcs[0] * figO} w={arcW[0]} />
      <Arc v={B} a={A} b={E} r={84 * k} color={C.blue} o={arcs[1] * figO} w={arcW[1]} />
      <Arc v={B} a={E} b={Cc} r={84 * k} color={C.blue} o={arcs[1] * figO} w={arcW[1]} />
      <Dot p={D} o={dO * figO} />
      <Dot p={E} o={eO * figO} />
      <Dot p={I} o={iO * figO} />
      <g opacity={figO}>
        <Lbl p={split > 0 || dIn > 0 ? off(D, 32, -36) : off(D, 0, 48)} text="D" o={dO} />
        <Lbl p={off(E, 36, -30)} text="E" o={eO} />
        <Lbl p={off(I, iOff[0], iOff[1])} text="I" o={iO} />
        <Lbl p={off(A, -56, 12)} text="A" color={C.muted} size={46} o={lab} />
        <Lbl p={off(B, -42, 0)} text="B" color={C.muted} size={46} o={lab} />
        <Lbl p={off(Cc, 42, 0)} text="C" color={C.muted} size={46} o={lab} />
      </g>
      <Lbl p={posAB} text={sideT[0]} o={side[0]} size={sideSize} />
      <Lbl p={posCA} text={sideT[2]} o={side[2]} size={sideSize} />
      {brkO > 0 && (
        <g opacity={brkO}>
          <line x1={B[0]} y1={by} x2={Cc[0]} y2={by} stroke={C.ink} strokeWidth={5} />
          <line x1={B[0]} y1={by - 12} x2={B[0]} y2={by + 12} stroke={C.ink} strokeWidth={5} />
          <line x1={Cc[0]} y1={by - 12} x2={Cc[0]} y2={by + 12} stroke={C.ink} strokeWidth={5} />
        </g>
      )}
      <Lbl p={[mid(B, Cc)[0] + (split > 0 ? 90 : 0), by]} text={sideT[1]} o={brkO} size={sideSize} />
      {split > 0 && <Lbl p={[mid(B, D)[0], by - 38]} text="2" o={split} />}
      {split > 0 && <Lbl p={[mid(D, Cc)[0], by - 38]} text="3" o={split} />}
      {qmark > 0 && <Lbl p={cc} text="?" color="#fff" size={90} o={qmark} />}
      {children}
      {over}
    </>
  );
};

// ---------- panel helpers ----------
const fo = (f: number, out?: number) => (out === undefined ? 1 : 1 - ease(f, out, 10));
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 980, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * fo(f, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 980, y, w = 900, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * fo(f, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Note: React.FC<{ x?: number; y: number; start: number; out?: number; children: React.ReactNode; size?: number; color?: string }> = ({ x = 980, y, start, out, children, size = 40, color = C.muted }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * fo(f, out);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', ...s, opacity: o }}>{children}</div>;
};

/** KaTeX centred on a screen point (labels on the figure). */
const TexAt: React.FC<{ p: Pt; tex: string; size?: number; color?: string; o?: number }> = ({ p, tex, size = 50, color = C.ink, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap', background: 'rgba(246,247,251,0.88)', borderRadius: 12, padding: '0 8px' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const T = (s: string, size = 44) => <Tex tex={s} size={size} />;
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['\\dfrac{17}{45}', '\\dfrac{2}{5}', '\\dfrac{19}{45}', '\\dfrac{4}{9}', '\\dfrac{7}{15}'];
/** Answer choices, wrapped; starts[i] = frame choice i pops. hi = index marked in colour hc from frame hs. */
const ChoiceRow: React.FC<{ y: number; starts: number[]; hi?: number; hc?: string; hs?: number; x?: number; size?: number }> = ({ y, starts, hi, hc = C.green, hs = 0, x = 980, size = 46 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: on > 0 ? hc : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={on > 0 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};
const staticStarts = (s: number) => [s, s + 3, s + 6, s + 9, s + 12];

const PROMPT = (
  <>
    In triangle {T('ABC', 40)}, {T('AB=4', 40)}, {T('BC=5', 40)} and {T('CA=6', 40)}. The bisector of {T('\\angle A', 40)} meets {T('BC', 40)} at {T('D', 40)}. The bisector of {T('\\angle B', 40)} meets {T('CA', 40)} at {T('E', 40)}. They cross at {T('I', 40)}.
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, E } = sc(GM, VM);
  const sweep = (a: Pt, b: Pt, st: number) => {
    const s = ease(f, st, 40);
    if (s <= 0 || s >= 1) return null;
    return <Seg a={lerp(a, b, clamp01(s * 1.25 - 0.25))} b={lerp(a, b, clamp01(s * 1.25))} color="#ffffff" w={30} o={0.9} />;
  };
  const co = ease(f, c(1, 0.1), 14);
  return (
    <Stage>
      <Fig garden={1} tri={1} side={[0, 0, 0]} corner={co} cornerS={co * (0.7 + 0.3 * pulse(f, c(1, 0.45), c(1, 0.8)))} qmark={ease(f, c(1, 0.35), 12)}>
        {sweep(A, D, c(0, 0.05))}
        {sweep(B, E, c(0, 0.35))}
      </Fig>
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 12) => ease(f, c(i, t), d);
  return (
    <>
      <Card y={105} start={0} size={40}>
        <div>{PROMPT}</div>
        <div style={{ marginTop: 8 }}>What fraction of the area of triangle {T('ABC', 40)} is quadrilateral {T('CDIE', 40)}?</div>
      </Card>
      <ChoiceRow y={560} starts={[c(3, 0.08), c(3, 0.42), c(3, 0.72), c(4, 0.1), c(4, 0.55)]} />
      <Stage>
        <Fig
          garden={1 - ease(f, 0, 36)} tri={1} pa={e(1, 0.3, 22)} pb={e(1, 0.75, 22)} lab={ease(f, 6, 14)}
          side={[e(0, 0.35), e(0, 0.6), e(0, 0.85)]} arcs={[e(1, 0.08, 14), e(1, 0.55, 14)]}
          dO={e(1, 0.4, 8)} eO={e(1, 0.88, 8)} iO={e(2, 0.1, 8)} corner={e(2, 0.6, 16)} cornerS={e(2, 0.6, 16)}
        />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pa = pulse(f, c(0, 0.45), c(0, 0.62));
  const pb = pulse(f, c(0, 0.72), c(0, 0.92));
  const cp = pulse(f, c(1, 0.2), c(1, 0.7));
  return (
    <>
      <Eq y={330} start={c(1, 0.45)} tex={'\\dfrac{\\text{area } CDIE}{\\text{area } ABC}=\\,?'} size={60} />
      <Stage>
        <Fig tri={1} pa={1} pb={1} lab={1} side={[1, 1, 1]} arcs={[1, 1]} arcW={[7 + 9 * pa, 7 + 9 * pb]} dO={1} eO={1} iO={1} corner={1} cornerS={0.6 + 0.4 * cp} />
      </Stage>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Card y={90} start={4} size={42}>
      <div>What fraction of triangle {T('ABC', 42)} is quadrilateral {T('CDIE', 42)}?</div>
    </Card>
    <ChoiceRow y={275} starts={staticStarts(8)} />
    <Stage>
      <Fig tri={1} pa={1} pb={1} lab={1} side={[1, 1, 1]} arcs={[1, 1]} dO={1} eO={1} iO={1} corner={1} cornerS={1} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1430} y={660} tick={TICK} />
  </>
);

const DIM: Op4 = { ai: 0.2, id: 0.2, bi: 0.2, ie: 0.2 };

const Share: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 12) => ease(f, c(i, t), d);
  const P = sc(GM, VM);
  const { A, B, C: Cc, D, E, I } = P;
  const fAB = foot(I, A, B), fBC = foot(I, B, Cc), fCA = foot(I, Cc, A);
  const d1 = e(2, 0.25, 16), d2 = e(2, 0.5, 16), d3 = e(3, 0.2, 16);
  const dropOut = 1 - 0.75 * e(7, 0, 10) - 0.25 * e(8, 0, 12);
  const dim = e(2, 0, 10); // paths and D, E go quiet while drops show
  const back = e(8, 0, 14);
  const pm = (x: number): Op4 => ({ ai: 1 - 0.8 * x, id: 1 - 0.8 * x, bi: 1 - 0.8 * x, ie: 1 - 0.8 * x });
  const idie = Math.max(dim * (1 - back), 0);
  const po: Op4 = f >= c(5, 0)
    ? { ai: 1, bi: 1, id: 1 - 0.8 * (1 - back), ie: 1 - 0.8 * (1 - back) }
    : pm(dim);
  const strong = e(5, 0.1, 14) * (1 - back);
  const tri5 = e(5, 0.35, 16) * (1 - e(7, 0, 12)) * (1 - back);
  const slow = (x: number, w: number) => x * w;
  void slow;
  // L1 sketch: an angle, its bisector, a dot sliding along it (equal drops by construction)
  const V0: Pt = [1010, 330], th = (23 * Math.PI) / 180;
  const u1: Pt = [Math.cos(th), -Math.sin(th)], u2: Pt = [Math.cos(th), Math.sin(th)];
  const sk = e(1, 0.1, 14) * (1 - e(2, 0, 10));
  const sd = 340 + 120 * Math.sin((f - c(1, 0)) / 16);
  const dot: Pt = [V0[0] + sd, V0[1]];
  const f1 = add(V0, mul(u1, sd * Math.cos(th))), f2 = add(V0, mul(u2, sd * Math.cos(th)));
  // L7: 15 unit slivers around the edge
  const marks: Pt[] = [];
  const sides: [Pt, Pt, number][] = [[A, B, 4], [B, Cc, 5], [Cc, A, 6]];
  sides.forEach(([p, q, n]) => { for (let k = 0; k < n; k++) marks.push(lerp(p, q, k / n)); });
  const sl = e(7, 0.1, 14) * (1 - e(8, 0, 10));
  const n = Math.floor(15 * ease(f, c(7, 0.3), Math.round((c(7, 1) - c(7, 0)) * 0.55)) + 0.0001);
  const nShow = Math.min(15, Math.max(0, n));
  const sliverOn = ease(f, c(7, 0.3), 4);
  const pieces = e(8, 0.3, 16);
  return (
    <>
      <Eq y={95} start={c(6, 0.15)} out={c(8, 0.1)} size={50} tex={`${cl(TINT[0], '\\text{AIB}')}=\\dfrac12\\cdot4\\cdot r`} />
      <Eq y={250} start={c(6, 0.4)} out={c(8, 0.1)} size={50} tex={`${cl(TINT[1], '\\text{BIC}')}=\\dfrac12\\cdot5\\cdot r`} />
      <Eq y={405} start={c(6, 0.65)} out={c(8, 0.1)} size={50} tex={`${cl(TINT[2], '\\text{CIA}')}=\\dfrac12\\cdot6\\cdot r`} />
      <Eq y={565} start={c(6, 0.85)} out={c(8, 0.1)} size={60} tex={'4:5:6'} color={C.violet} />
      <Eq y={675} start={c(7, 0.15)} out={c(8, 0.1)} size={56} tex={'4+5+6=15'} />
      {nShow > 0 && (
        <div style={{ position: 'absolute', left: 1640, top: 330, width: 200, height: 200, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: sl }}>{nShow}</div>
      )}
      <Eq y={105} start={c(9, 0.1)} size={54} tex={'\\text{share}=\\dfrac{DC+CE}{15}'} color={C.ink} />
      <Stage>
        {/* L1 sketch */}
        {sk > 0 && (
          <g opacity={sk}>
            <Seg a={V0} b={add(V0, mul(u1, 520))} color={C.ink} w={8} />
            <Seg a={V0} b={add(V0, mul(u2, 520))} color={C.ink} w={8} />
            <Seg a={V0} b={add(V0, [640, 0])} color={BROWN} w={8} dash="4 0" />
            <Seg a={dot} b={f1} color={ORG} w={7} dash="14 9" />
            <Seg a={dot} b={f2} color={ORG} w={7} dash="14 9" />
            <RightMark at={f1} a={dot} b={add(V0, mul(u1, 520))} o={1} />
            <RightMark at={f2} a={dot} b={add(V0, mul(u2, 520))} o={1} />
            <Tick a={dot} b={f1} o={1} />
            <Tick a={dot} b={f2} o={1} />
            <Dot p={dot} color={C.ink} r={13} />
            <Lbl p={[1250, 640]} text="equal distances" color={ORG} size={46} o={e(1, 0.6)} />
          </g>
        )}
        <Fig
          tri={1} pa={1} pb={1} lab={1} side={[1, 1, 1]} arcs={[0, 0]} dO={1 - 0.8 * (dim * (1 - back))} eO={1 - 0.8 * (dim * (1 - back))} iO={1} iOff={[8, -56]} corner={0} figO={1} po={po} pw={{ ai: 5 * strong, bi: 5 * strong }}
          dIn={0}
        >
          <Tri pts={[A, I, B]} fill={TINT[0]} o={0.2 * tri5} />
          <Tri pts={[B, I, Cc]} fill={TINT[1]} o={0.2 * tri5} />
          <Tri pts={[Cc, I, A]} fill={TINT[2]} o={0.2 * tri5} />
          {/* a pulse on I at L0 */}
          <circle cx={I[0]} cy={I[1]} r={20 + 22 * pulse(f, c(0, 0.15), c(0, 0.6))} fill="none" stroke={GREEN} strokeWidth={7} opacity={pulse(f, c(0, 0.15), c(0, 0.6))} />
          {/* drops from I */}
          <g opacity={dropOut}>
            <Seg a={I} b={fAB} color={ORG} w={7} dash="14 9" p={d1} />
            <Seg a={I} b={fCA} color={ORG} w={7} dash="14 9" p={d1} />
            <Seg a={I} b={fBC} color={ORG} w={7} dash="14 9" p={d3} />
            <RightMark at={fAB} a={I} b={A} o={d1 > 0.9 ? 1 : 0} s={18} />
            <RightMark at={fCA} a={I} b={A} o={d1 > 0.9 ? 1 : 0} s={18} />
            <RightMark at={fBC} a={I} b={Cc} o={d3 > 0.9 ? 1 : 0} s={18} />
            <Tick a={I} b={fAB} o={d1 > 0.9 ? 1 : 0} />
            <Tick a={I} b={fCA} o={d1 > 0.9 ? 1 : 0} />
            <Tick a={I} b={fBC} o={d3 > 0.9 ? 1 : 0} />
            <Lbl p={off(mid(I, fAB), 0, -34)} text="r" color={ORG} o={e(4, 0.1)} />
            <Lbl p={off(mid(I, fBC), 30, 0)} text="r" color={ORG} o={e(4, 0.4)} />
            <Lbl p={off(mid(I, fCA), 10, -36)} text="r" color={ORG} o={e(4, 0.7)} />
          </g>
          {/* IC */}
          <Seg a={I} b={Cc} color={BROWN} w={9} p={e(5, 0.15, 16) } o={1} />
          {/* slivers */}
          {sl > 0 && (
            <g opacity={sl}>
              {marks.map((m, k) => {
                const nx = marks[(k + 1) % 15];
                return <Tri key={k} pts={[I, m, nx]} fill={k < nShow ? (k % 2 ? C.violet : GREEN) : C.violet} o={k < nShow && sliverOn > 0 ? 0.32 : 0} />;
              })}
              {marks.map((m, k) => <Seg key={k} a={I} b={m} color={C.ink} w={2.5} o={0.6} />)}
              {marks.map((m, k) => <Dot key={k} p={m} r={6} color={C.ink} />)}
            </g>
          )}
          {/* L8: the two rose pieces */}
          <Tri pts={[D, I, Cc]} fill={GREEN} o={0.4 * pieces} stroke={GREEN} sw={5} so={pieces} />
          <Tri pts={[Cc, I, E]} fill={PURP} o={0.4 * pieces} stroke={PURP} sw={5} so={pieces} />
          <Seg a={D} b={Cc} color={GREEN} w={14} p={e(8, 0.5, 14)} o={1} />
          <Seg a={Cc} b={E} color={PURP} w={14} p={e(8, 0.7, 14)} o={1} />
          {e(9, 0.15) > 0 && <Lbl p={off(mid(D, Cc), 0, -46)} text="DC = ?" color={GREEN} size={46} o={e(9, 0.15)} />}
        </Fig>
        <foreignObject x={0} y={0} width={1920} height={1080}>
          <div style={{ position: 'relative', width: 1920, height: 1080 }}>
            <TexAt p={add(mid(Cc, E), mul(nOut(A, Cc), 95))} tex={'CE=\\,?'} size={48} color={PURP} o={e(9, 0.45)} />
          </div>
        </foreignObject>
      </Stage>
    </>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 12) => ease(f, c(i, t), d);
  const { A, B, C: Cc, D, E, I } = sc(GM, VM);
  const dAB = foot(D, A, B), dCA = foot(D, Cc, A);
  const hFoot: Pt = [A[0], B[1]];
  const adOnly = (i0: number) => 1 - e(i0, 0, 12);
  const showB = e(5, 0, 14);
  const po: Op4 = { ai: 1, id: 1, bi: 0.2 + 0.8 * showB, ie: 0.2 + 0.8 * showB };
  const poAD: Op4 = { ai: 1 - 0.8 * showB, id: 1 - 0.8 * showB, bi: po.bi, ie: po.ie };
  const d1 = e(1, 0.3, 16) * (1 - e(3, 0, 10));
  const h = e(3, 0.1, 18);
  const split = e(4, 0.3, 12);
  const bc5 = (k: number) => (k <= 2 ? GREEN : C.blue);
  const nine = e(6, 0.2, 16);
  const hi5 = e(7, 0.1, 14);
  return (
    <>
      <Eq y={95} start={4} size={50} tex={'\\text{share}=\\dfrac{DC+CE}{15}'} />
      <Eq y={250} start={c(2, 0.25)} out={c(5, 0)} size={52} tex={'\\dfrac{\\text{area } ABD}{\\text{area } ADC}=\\dfrac{4}{6}'} />
      <Eq y={415} start={c(3, 0.3)} out={c(5, 0)} size={52} tex={'\\dfrac{BD}{DC}=\\dfrac{4}{6}'} />
      <Eq x={1400} y={415} start={c(4, 0.25)} out={c(5, 0)} size={52} tex={'=\\dfrac{2}{3}'} />
      <Eq y={255} start={c(5, 0.25)} size={52} tex={`\\dfrac{${cl(PURP, 'CE')}}{${cl(ORG, 'EA')}}=\\dfrac{${cl(PURP, 'BC')}}{${cl(ORG, 'BA')}}=\\dfrac{5}{4}`} />
      <Eq y={415} start={c(6, 0.35)} size={52} tex={'6\\div9=\\dfrac{6}{9}=\\dfrac{2}{3}'} />
      <Eq y={555} start={c(7, 0.3)} size={52} tex={'5\\times\\dfrac{2}{3}=\\dfrac{10}{3}'} color={PURP} />
      <Stage>
        <Fig tri={1} pa={1} pb={1} lab={1} side={[1, 1, 1]} dO={1} eO={e(5, 0, 10)} iO={0.4 + 0.6 * e(5, 0, 10)} po={f >= c(5, 0) ? poAD : { ai: 1, id: 1, bi: 0.15, ie: 0.15 }} split={split} brk={1}
          ninths={nine * (1 - 0)} pw={{ ai: 0, bi: 4 * showB }}>
          {/* L0: ABD and ADC tinted */}
          <Tri pts={[A, B, D]} fill={C.blue} o={0.22 * e(0, 0.3, 14) * adOnly(5)} />
          <Tri pts={[A, D, Cc]} fill="#ff6fa8" o={0.22 * e(0, 0.5, 14) * adOnly(5)} />
          {/* L1: orange drops from D */}
          <Seg a={D} b={dAB} color={ORG} w={7} dash="14 9" p={e(1, 0.2, 16)} o={1 - e(3, 0, 10)} />
          <Seg a={D} b={dCA} color={ORG} w={7} dash="14 9" p={e(1, 0.2, 16)} o={1 - e(3, 0, 10)} />
          <RightMark at={dAB} a={D} b={A} o={d1 > 0.1 && e(1, 0.5) > 0.9 ? 1 : 0} s={18} />
          <RightMark at={dCA} a={D} b={A} o={d1 > 0.1 && e(1, 0.5) > 0.9 ? 1 : 0} s={18} />
          <Tick a={D} b={dAB} o={e(1, 0.6) > 0.9 && d1 > 0.1 ? 1 : 0} />
          <Tick a={D} b={dCA} o={e(1, 0.6) > 0.9 && d1 > 0.1 ? 1 : 0} />
          {/* L2: bases glow */}
          <Seg a={A} b={B} color={C.blue} w={15} o={pulse(f, c(2, 0.1), c(2, 0.7)) * 0.9} cap="butt" />
          <Seg a={A} b={Cc} color="#ff6fa8" w={15} o={pulse(f, c(2, 0.3), c(2, 0.9)) * 0.9} cap="butt" />
          {/* L3: height from A */}
          <Seg a={A} b={hFoot} color={C.red} w={6} dash="12 8" p={h} o={1 - e(5, 0, 10)} />
          <RightMark at={hFoot} a={A} b={Cc} o={h > 0.95 ? 1 - e(5, 0, 10) : 0} s={20} />
          {/* L4: BC in 5 unit parts */}
          <Marks a={B} b={Cc} n={5} o={split} color={bc5} half={16} />
          <Seg a={B} b={D} color={GREEN} w={11} o={split} cap="butt" />
          <Seg a={D} b={Cc} color={C.blue} w={11} o={split} cap="butt" />
          {/* L5: BC and BA glow */}
          <Seg a={B} b={Cc} color={PURP} w={14} o={pulse(f, c(5, 0.3), c(5, 0.8)) * 0.8} cap="butt" />
          <Seg a={B} b={A} color={ORG} w={14} o={pulse(f, c(5, 0.5), c(5, 0.95)) * 0.8} cap="butt" />
          {/* L7: CE glows */}
          <Seg a={Cc} b={E} color={PURP} w={16} o={hi5 * 0.9} cap="butt" />
        </Fig>
        <foreignObject x={0} y={0} width={1920} height={1080}>
          <div style={{ position: 'relative', width: 1920, height: 1080 }}>
            <TexAt p={add(mid(Cc, E), mul(nOut(A, Cc), 95))} tex={'\\dfrac{10}{3}'} size={52} color={PURP} o={e(7, 0.55)} />
          </div>
        </foreignObject>
      </Stage>
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 12) => ease(f, c(i, t), d);
  const { A, B, C: Cc, D, E, I } = sc(GM, VM);
  const ans = c(2, 0.97);
  return (
    <>
      <Eq y={95} start={2} size={50} tex={'\\text{share}=\\dfrac{DC+CE}{15}'} />
      <Eq y={240} start={c(0, 0.2)} size={52} tex={'3+\\dfrac{10}{3}=\\dfrac{9}{3}+\\dfrac{10}{3}=\\dfrac{19}{3}'} />
      <Eq y={385} start={c(1, 0.2)} size={52} tex={'\\dfrac{19/3}{15}=\\dfrac{19}{3}\\div15'} />
      <Eq y={530} start={c(2, 0.2)} size={52} tex={'=\\dfrac{19}{3\\times15}=\\dfrac{19}{45}'} color={GREEN} />
      <ChoiceRow y={715} starts={staticStarts(c(2, 0.1))} hi={2} hs={ans - 2} />
      <Answer x={760} y={260} value="✓" start={ans} chime={CHIME} />
      <Stage>
        <Fig tri={1} pa={1} pb={1} lab={1} side={[1, 1, 1]} dO={1} eO={1} iO={1} po={{ ai: 0.4, id: 0.4, bi: 0.4, ie: 0.4 }} split={1} brk={1}>
          <Tri pts={[D, I, Cc]} fill={GREEN} o={0.4} stroke={GREEN} sw={5} so={1} />
          <Tri pts={[Cc, I, E]} fill={PURP} o={0.4} stroke={PURP} sw={5} so={1} />
          <Seg a={I} b={Cc} color={BROWN} w={6} o={0.5} />
          <Seg a={D} b={Cc} color={GREEN} w={14} cap="butt" />
          <Seg a={Cc} b={E} color={PURP} w={14} cap="butt" />
        </Fig>
        <foreignObject x={0} y={0} width={1920} height={1080}>
          <div style={{ position: 'relative', width: 1920, height: 1080 }}>
            <TexAt p={add(mid(Cc, E), mul(nOut(A, Cc), 95))} tex={'\\dfrac{10}{3}'} size={52} color={PURP} o={e(0, 0.1)} />
          </div>
        </foreignObject>
      </Stage>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 12) => ease(f, c(i, t), d);
  const { A, B, C: Cc, D, E, I } = sc(GM, VM);
  const hB = foot(B, Cc, A);
  const hD = foot(B, A, D);
  const iso = e(4, 0, 14) * (1 - e(8, 0, 14));
  const bce = e(0, 0.1, 22);
  const slide = e(8, 0.1, 22);
  const thirds = e(5, 0.45, 14);
  const gone = e(9, 0, 10);
  const fade = 1 - gone;
  return (
    <>
      <Eq y={90} start={c(1, 0.45)} out={c(9, 0)} size={50} tex={'\\text{CDIE}=\\text{BCE}-\\text{BID}'} />
      <Eq y={190} start={c(2, 0.3)} out={c(4, 0)} size={50} tex={'\\dfrac{CE}{CA}=\\dfrac{5}{9}'} />
      <Eq x={1560} y={205} start={c(2, 0.7)} out={c(9, 0)} size={50} tex={'\\text{BCE}=\\dfrac{5}{9}'} />
      <Eq y={350} start={c(3, 0.2)} out={c(4, 0)} size={50} tex={'\\dfrac{BD}{BC}=\\dfrac{2}{5}'} />
      <Eq x={1560} y={365} start={c(3, 0.6)} out={c(9, 0)} size={50} tex={'\\text{ABD}=\\dfrac{2}{5}'} />
      <Note x={1560} y={500} start={c(3, 0.8)} out={c(4, 0)} size={34}>same height from A</Note>
      <Eq y={190} start={c(5, 0.2)} out={c(6, 0)} size={50} tex={'\\dfrac{AI}{ID}=\\dfrac{4}{2}'} />
      <Eq y={350} start={c(5, 0.65)} out={c(6, 0)} size={50} tex={'ID=\\dfrac{1}{3}AD'} />
      <Eq y={430} start={c(6, 0.35)} out={c(9, 0)} size={50} tex={'\\text{BID}=\\dfrac{1}{3}\\times\\dfrac{2}{5}=\\dfrac{2}{15}'} />
      <Eq y={585} start={c(7, 0.15)} out={c(9, 0)} size={50} tex={'\\dfrac{5}{9}=\\dfrac{25}{45}'} />
      <Eq x={1450} y={585} start={c(7, 0.55)} out={c(9, 0)} size={50} tex={'\\dfrac{2}{15}=\\dfrac{6}{45}'} />
      <Eq y={735} start={c(8, 0.25)} out={c(9, 0)} size={52} color={GREEN} tex={'\\dfrac{25}{45}-\\dfrac{6}{45}=\\dfrac{19}{45}'} />
      <Answer x={790} y={250} value="✓" start={c(8, 0.97)} chime={CHIME} />
      <Card y={120} start={c(9, 0.15)} size={44} border={GREEN}><b>Bisectors</b>: share by the edge</Card>
      <Card y={330} start={c(9, 0.55)} size={44} border={PURP}><b>Know how the lines cut</b> the sides and each other: big minus small</Card>
      <Stage>
        <Fig tri={1} pa={1} pb={1} lab={1} side={[1, 1, 1]} dO={1} eO={1} iO={1} po={FULL} split={1} brk={1} corner={1} cornerS={1} ninths={0.5} figO={1 - 0.85 * iso}>
          {/* L0: triangle BCE */}
          <Tri pts={[B, Cc, E]} fill="none" o={0} stroke={C.ink} sw={9} so={bce * fade * (1 - iso)} />
          {/* L1: BID in orange */}
          <Tri pts={[B, I, D]} fill={ORG} o={(0.5 - 0.15 * slide) * e(1, 0.2, 14) * fade} stroke={ORG} sw={5} so={e(1, 0.2, 14) * fade} dx={-80 * slide} dy={-70 * slide} />
          {/* L2: height from B */}
          <Seg a={B} b={hB} color={C.red} w={6} dash="12 8" p={e(2, 0.1, 18)} o={1 - e(3, 0, 10)} />
          <RightMark at={hB} a={B} b={A} o={e(2, 0.1, 18) > 0.95 ? 1 - e(3, 0, 10) : 0} s={20} />
          {/* L3: ABD */}
          <Tri pts={[A, B, D]} fill={C.blue} o={0.25 * e(3, 0.2, 14) * (1 - e(8, 0, 14))} />
          {/* L4+: ABD isolated */}
          {iso > 0 && <Tri pts={[A, B, D]} fill="none" o={0} stroke={C.ink} sw={9} so={iso * fade} />}
          {iso > 0 && <Seg a={A} b={D} color={BROWN} w={9} o={iso * fade} />}
          {iso > 0 && <Seg a={B} b={I} color={BROWN} w={9} o={iso * fade} />}
          {iso > 0 && <Dot p={I} o={iso * fade} />}
          <Arc v={B} a={A} b={I} r={84} color={C.blue} o={pulse(f, c(4, 0.2), c(5, 0)) + e(5, 0, 6) * 0.0} w={11} />
          <Arc v={B} a={I} b={D} r={84} color={C.blue} o={pulse(f, c(4, 0.2), c(5, 0))} w={11} />
          {/* L5 */}
          <Seg a={B} b={A} color={ORG} w={14} o={pulse(f, c(5, 0.1), c(5, 0.5)) * 0.9} cap="butt" />
          <Seg a={B} b={D} color={PURP} w={14} o={pulse(f, c(5, 0.25), c(5, 0.6)) * 0.9} cap="butt" />
          {thirds > 0 && <Marks a={A} b={D} n={3} o={thirds * (1 - e(6, 0.6, 10))} half={18} />}
          {thirds > 0 && <Seg a={A} b={I} color={ORG} w={13} o={thirds * (1 - e(6, 0.6, 10)) * 0.9} cap="butt" />}
          {thirds > 0 && <Seg a={I} b={D} color={PURP} w={13} o={thirds * (1 - e(6, 0.6, 10)) * 0.9} cap="butt" />}
          {/* L6: BID inside ABD, base ID, height from B to line AD */}
          <Seg a={B} b={hD} color={C.red} w={6} dash="12 8" p={e(6, 0.2, 16)} o={(1 - e(7, 0, 10)) * (1 - slide)} />
          <RightMark at={hD} a={B} b={A} o={e(6, 0.2, 16) > 0.95 ? (1 - e(7, 0, 10)) : 0} s={20} />
        </Fig>
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 12) => ease(f, c(i, t), d);
  const { A, B, C: Cc, D, E, I } = sc(GM, VM);
  const cornerB = e(2, 0.4, 12) * (1 - e(3, 0, 8));
  const cornerD = e(3, 0.4, 12) * (1 - e(4, 0, 8));
  return (
    <>
      <Card y={95} start={c(0, 0.4)} out={c(2, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice A</b>
        <div style={{ marginTop: 6 }}>{T('CE=\\dfrac{4}{9}\\cdot6=\\dfrac{8}{3}', 46)}</div>
        <div style={{ marginTop: 6, opacity: e(0, 0.8) }}>{T('\\left(3+\\dfrac{8}{3}\\right)\\div15=\\dfrac{17}{45}', 46)}</div>
      </Card>
      <Card y={95} start={c(2, 0.3)} out={c(3, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice B</b>: triangle {T('CIA', 42)} alone
        <div style={{ marginTop: 6 }}>{T('\\dfrac{6}{15}=\\dfrac{2}{5}', 46)}</div>
      </Card>
      <Card y={95} start={c(3, 0.3)} out={c(4, 0)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice D</b>: triangle {T('ABE', 42)}
        <div style={{ marginTop: 6 }}>{T('\\dfrac{AE}{AC}=\\dfrac{4}{9}', 46)}</div>
      </Card>
      <Card y={95} start={c(4, 0.3)} border={C.red} size={42}>
        <b style={{ color: C.red }}>Choice E</b>: if {T('EA=2', 42)}
        <div style={{ marginTop: 6 }}>{T('CE=6-2=4', 46)}</div>
        <div style={{ marginTop: 6, opacity: e(4, 0.55) }}>{T('3+4=7,\\quad\\dfrac{7}{15}', 46)}</div>
      </Card>
      <Stage>
        <Fig tri={1} pa={1} pb={1} lab={1} side={[1, 1, 1]} dO={1} eO={1} iO={1} corner={0.6} cornerS={0}>
          <Seg a={B} b={Cc} color={PURP} w={15} o={pulse(f, c(1, 0.05), c(1, 0.4)) * 0.85} cap="butt" />
          <Seg a={Cc} b={E} color={PURP} w={15} o={pulse(f, c(1, 0.05), c(1, 0.4)) * 0.85} cap="butt" />
          <Seg a={B} b={A} color={ORG} w={15} o={pulse(f, c(1, 0.5), c(1, 0.9)) * 0.85} cap="butt" />
          <Seg a={E} b={A} color={ORG} w={15} o={pulse(f, c(1, 0.5), c(1, 0.9)) * 0.85} cap="butt" />
          <Tri pts={[Cc, I, A]} fill={C.red} o={0.35 * cornerB} stroke={C.red} sw={6} so={cornerB} />
          <Tri pts={[A, B, E]} fill={C.red} o={0.35 * cornerD} stroke={C.red} sw={6} so={cornerD} />
        </Fig>
      </Stage>
    </>
  );
};

const VARQ = (
  <>
    {T('AB=15', 42)}, {T('BC=10', 42)}, {T('CA=15', 42)}. The bisectors of {T('\\angle A', 42)} and {T('\\angle B', 42)} cross at {T('I', 42)}. What fraction of the triangle is {T('CDIE', 42)}?
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 12) => ease(f, c(i, t), d);
  return (
    <>
      <Card y={110} start={0} size={44}>{VARQ}</Card>
      <Eq y={420} start={c(1, 0.8)} size={56} tex={'\\text{fraction}=\\,?'} />
      <Stage>
        <Fig g={GV} v={VV} s={42} dIn={1} sideT={['15', '10', '15']} tri={ease(f, 4, 24)} lab={e(0, 0.1)} side={[e(0, 0.3), e(0, 0.55), e(0, 0.8)]}
          arcs={[e(1, 0.05, 14), e(1, 0.3, 14)]} pa={e(1, 0.2, 20)} pb={e(1, 0.4, 20)} dO={e(1, 0.45, 8)} eO={e(1, 0.55, 8)} iO={e(1, 0.6, 8)} corner={e(1, 0.7, 14)} cornerS={e(1, 0.7, 14)} />
      </Stage>
    </>
  );
};

const VarPause: SceneComponent = ({ scene }) => (
  <>
    <Card y={110} start={0} size={44}>{VARQ}</Card>
    <Stage>
      <Fig g={GV} v={VV} s={42} dIn={1} sideT={['15', '10', '15']} lab={1} side={[1, 1, 1]} arcs={[1, 1]} pa={1} pb={1} dO={1} eO={1} iO={1} corner={1} cornerS={1} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1440} y={680} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 12) => ease(f, c(i, t), d);
  const { A, B, C: Cc, D, E, I } = sc(GV, VV);
  const ans = c(4, 0.97);
  return (
    <>
      <Eq y={110} start={c(0, 0.15)} size={52} tex={'15+10+15=40'} />
      <Eq y={225} start={c(1, 0.2)} size={52} tex={'15:15'} />
      <Eq x={1250} y={225} start={c(1, 0.65)} size={52} tex={'DC=5'} color={GREEN} />
      <Eq y={345} start={c(2, 0.25)} size={52} tex={'\\dfrac{CE}{EA}=\\dfrac{10}{15}=\\dfrac{2}{3}'} />
      <Eq y={490} start={c(3, 0.25)} size={52} tex={'15\\div5=3'} />
      <Eq x={1420} y={490} start={c(3, 0.6)} size={52} tex={'2\\times3=6'} color={PURP} />
      <Eq y={640} start={c(4, 0.3)} size={56} tex={'\\dfrac{5+6}{40}=\\dfrac{11}{40}'} color={GREEN} />
      <Answer x={800} y={260} value="✓" start={ans} chime={CHIME} />
      <Stage>
        <Fig g={GV} v={VV} s={42} sideT={['15', '10', '15']} lab={1} side={[1, 1, 1]} arcs={[1, 1]} pa={1} pb={1} dO={1} eO={1} iO={1} corner={1} cornerS={1} dIn={1}>
          <Tick a={A} b={B} o={e(1, 0.15) * (1 - e(3, 0, 10))} />
          <Tick a={Cc} b={A} o={e(1, 0.15) * (1 - e(3, 0, 10))} at={0.7} />
          <Tick a={B} b={D} o={e(1, 0.6)} n={2} />
          <Tick a={D} b={Cc} o={e(1, 0.6)} n={2} />
          <Seg a={D} b={Cc} color={GREEN} w={12} o={e(1, 0.65)} cap="butt" />
          <Marks a={Cc} b={A} n={5} o={e(3, 0.1)} color={(k) => (k <= 2 ? PURP : ORG)} half={14} />
          <Seg a={Cc} b={E} color={PURP} w={12} o={e(3, 0.55)} cap="butt" />
        </Fig>
        <foreignObject x={0} y={0} width={1920} height={1080}>
          <div style={{ position: 'relative', width: 1920, height: 1080 }}>
            <TexAt p={add(mid(Cc, E), mul(nOut(A, Cc), 125))} tex={'CE=6'} size={50} color={PURP} o={e(3, 0.7)} />
          </div>
        </foreignObject>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 12) => ease(f, c(i, t), d);
  const { A, B, C: Cc, D, E, I } = sc(GM, VM);
  const fAB = foot(I, A, B), fBC = foot(I, B, Cc), fCA = foot(I, Cc, A);
  const d = e(0, 0.2, 18) * (1 - e(1, 0, 10));
  const two = e(1, 0.1, 14);
  return (
    <>
      <Eq y={230} start={c(1, 0.4)} size={58} tex={'\\text{share}=\\dfrac{\\text{edge}}{\\text{perimeter}}'} />
      <Stage>
        <Fig tri={1} pa={1} pb={1} lab={1} side={[1, 1, 1]} dO={1} eO={1} iO={1} po={DIM} brk={1} iOff={[8, -56]}>
          <g opacity={d}>
            <Seg a={I} b={fAB} color={ORG} w={7} dash="14 9" />
            <Seg a={I} b={fBC} color={ORG} w={7} dash="14 9" />
            <Seg a={I} b={fCA} color={ORG} w={7} dash="14 9" />
            <RightMark at={fAB} a={I} b={A} o={1} s={18} />
            <RightMark at={fBC} a={I} b={Cc} o={1} s={18} />
            <RightMark at={fCA} a={I} b={A} o={1} s={18} />
            <Tick a={I} b={fAB} o={1} />
            <Tick a={I} b={fBC} o={1} />
            <Tick a={I} b={fCA} o={1} />
          </g>
          <Tri pts={[D, I, Cc]} fill={GREEN} o={0.4 * two} stroke={GREEN} sw={5} so={two} />
          <Tri pts={[Cc, I, E]} fill={PURP} o={0.4 * two} stroke={PURP} sw={5} so={two} />
          <Seg a={I} b={Cc} color={BROWN} w={6} o={two * 0.6} />
          <Seg a={D} b={Cc} color={GREEN} w={14} o={pulse(f, c(1, 0.2), c(1, 0.9))} cap="butt" />
          <Seg a={Cc} b={E} color={PURP} w={14} o={pulse(f, c(1, 0.3), c(1, 0.95))} cap="butt" />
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
  try1: Pause,
  'sol1-share': Share,
  'sol1-split': Split,
  'sol1-finish': Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: VarPause,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook + the figure with 4, 5, 6, both bisectors with equal arcs, the corner solid green with a "?". No letters, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How much', <span style={{ color: C.red }}>is shaded?</span>]}>
    <svg viewBox="0 0 760 700" style={{ width: '100%', height: '100%' }}>
      <Fig g={GM} v={mkV(70, 560, 120)} s={120} tri={1} pa={1} pb={1} arcs={[1, 1]} arcW={[11, 11]} corner={1.6} cornerS={1} qmark={1} side={[1, 1, 1]} sideSize={66} lab={0} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
