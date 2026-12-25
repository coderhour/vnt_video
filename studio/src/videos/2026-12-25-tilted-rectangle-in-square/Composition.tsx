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

export const SLUG = '2026-12-25-tilted-rectangle-in-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // big triangles
const GRN = '#0cc281'; // small triangles
const ORG = '#f59e0b'; // equal angles
const AMB = '#fde7a8'; // rectangle fill
const OK = C.green;
const RED = C.red;
const INK = C.ink;

// ---------- geometry (screen px, y down). Exact corners from brief.md / verify.py ----------
const mk = (n: number, e: number, u: number) => {
  const P = (x: number, y: number): Pt => [160 + u * x, 780 - u * y];
  return { n, e, u, P, A: P(0, n), B: P(n, n), C: P(n, 0), D: P(0, 0), E: P(e, n), F: P(n, e), G: P(n - e, 0), H: P(0, n - e) };
};
type Geo = ReturnType<typeof mk>;
const G9 = mk(9, 3, 60);
const G20 = mk(20, 5, 27);

const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const rad = (d: number) => (d * Math.PI) / 180;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const path = (pts: Pt[]) => `M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`;

// ---------- svg pieces ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = INK, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number }> = ({ p, tex, color = INK, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - 170} y={p[1] - 70} width={340} height={140} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 40, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.58 + 40;
  const h = size * 1.3;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.2} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 15, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={4} />);

/** n small tick marks across segment ab at its middle. */
const Ticks: React.FC<{ a: Pt; b: Pt; n: number; color: string; o?: number }> = ({ a, b, n, color, o = 1 }) => {
  if (o <= 0) return null;
  const d = unit(sub(b, a));
  const nrm: Pt = [-d[1], d[0]];
  const m = mid(a, b);
  return (
    <g opacity={o}>
      {range(n).map((i) => {
        const c = add(m, mul(d, (i - (n - 1) / 2) * 16));
        const p = add(c, mul(nrm, 16)), q = sub(c, mul(nrm, 16));
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={7} strokeLinecap="round" />;
      })}
    </g>
  );
};

const rightAngle = (v: Pt, a: Pt, b: Pt, s = 34): string => {
  const da = mul(unit(sub(a, v)), s), db = mul(unit(sub(b, v)), s);
  const p = add(v, da), q = add(v, db), r = add(add(v, da), db);
  return `M ${p[0]} ${p[1]} L ${r[0]} ${r[1]} L ${q[0]} ${q[1]}`;
};
const RA: React.FC<{ v: Pt; a: Pt; b: Pt; o?: number; color?: string; s?: number }> = ({ v, a, b, o = 1, color = INK, s = 34 }) =>
  o <= 0 ? null : <path d={rightAngle(v, a, b, s)} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="miter" opacity={o} />;

const arcPath = (c: Pt, r: number, a0: number, d: number) => {
  const p: Pt = [c[0] + r * Math.cos(rad(a0)), c[1] + r * Math.sin(rad(a0))];
  const q: Pt = [c[0] + r * Math.cos(rad(a0 + d)), c[1] + r * Math.sin(rad(a0 + d))];
  return `M ${p[0]} ${p[1]} A ${r} ${r} 0 ${Math.abs(d) > 180 ? 1 : 0} ${d > 0 ? 1 : 0} ${q[0]} ${q[1]}`;
};
const wedge = (c: Pt, r: number, a0: number, d: number) => {
  const p: Pt = [c[0] + r * Math.cos(rad(a0)), c[1] + r * Math.sin(rad(a0))];
  const q: Pt = [c[0] + r * Math.cos(rad(a0 + d)), c[1] + r * Math.sin(rad(a0 + d))];
  return `M ${c[0]} ${c[1]} L ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${q[0]} ${q[1]} Z`;
};
const ang = (from: Pt, to: Pt) => (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
/** Signed turn (deg, shortest) from direction a0 to a1. */
const dturn = (a0: number, a1: number) => ((((a1 - a0) % 360) + 540) % 360) - 180;

// ---------- html pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 920, size = 52, color = INK, out }) => {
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

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 920, y, w = 940, start, out, border, children, size = 44 }) => {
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

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 42 }) => {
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

const Cross: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = RED }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={color} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const Tick: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);

/** A status card with a mark on the right: `X` red cross, `V` green tick. */
const MarkCard: React.FC<{ x?: number; y: number; start: number; mark: 'X' | 'V'; children: React.ReactNode; size?: number; w?: number; out?: number }> = ({ x = 920, y, start, mark, children, size = 56, w, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const col = mark === 'X' ? RED : OK;
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', border: `7px solid ${col}`, background: C.card, color: INK, borderRadius: 28, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, transform: s.transform, opacity: o }}>
      <span>{children}</span>
      {mark === 'X' ? <Cross s={size * 0.9} /> : <Tick s={size * 0.9} />}
    </div>
  );
};

const CH = ['18', '24', '27', '36', '54'];
/** Choice chips; `lit[i]` = frame when chip i lights (neutral purple, never the answer colour). */
const ChoiceRow: React.FC<{ y: number; start: number; lit?: number[]; x?: number; size?: number }> = ({ y, start, lit = [], x = 920, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CH.map((c, i) => {
        const on = lit[i] === undefined ? 0 : ease(f, lit[i], 10);
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on > 0.5 ? PUR : C.card, color: on > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A round answer badge that pops at `start`; the chime is separate so it can sit at the end of the line. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 130 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const T = (s: string, size = 44) => <Tex tex={s} size={size} />;

// ---------- the figure ----------
const tris = (g: Geo): [Pt[], Pt[], Pt[], Pt[]] => [[g.A, g.E, g.H], [g.E, g.B, g.F], [g.F, g.C, g.G], [g.G, g.D, g.H]];
const TCOL = [GRN, PUR, GRN, PUR];
const rectPts = (g: Geo): Pt[] => [g.E, g.F, g.G, g.H];

type SideKey = 'AE' | 'EB' | 'BF' | 'FC' | 'CG' | 'GD' | 'DH' | 'HA';
const sidePos = (g: Geo, k: SideKey): Pt => {
  const top = g.A[1] - 44, bot = g.D[1] + 38, lef = g.A[0] - 65, rig = g.B[0] + 58;
  switch (k) {
    case 'AE': return [(g.A[0] + g.E[0]) / 2, top];
    case 'EB': return [(g.E[0] + g.B[0]) / 2, top];
    case 'BF': return [rig, (g.B[1] + g.F[1]) / 2];
    case 'FC': return [rig, (g.F[1] + g.C[1]) / 2];
    case 'CG': return [(g.C[0] + g.G[0]) / 2, bot];
    case 'GD': return [(g.G[0] + g.D[0]) / 2, bot];
    case 'DH': return [lef, (g.D[1] + g.H[1]) / 2];
    default: return [lef, (g.H[1] + g.A[1]) / 2];
  }
};
const sideEnds = (g: Geo, k: SideKey): [Pt, Pt] => {
  const m: Record<SideKey, [Pt, Pt]> = { AE: [g.A, g.E], EB: [g.E, g.B], BF: [g.B, g.F], FC: [g.F, g.C], CG: [g.C, g.G], GD: [g.G, g.D], DH: [g.D, g.H], HA: [g.H, g.A] };
  return m[k];
};
const ALL: SideKey[] = ['AE', 'EB', 'BF', 'FC', 'CG', 'GD', 'DH', 'HA'];

/** A label on one side of the square: `start` fades it in, `out` fades it out. */
const SL: React.FC<{ g: Geo; k: SideKey; tex: string; start: number; out?: number; color?: string; size?: number }> = ({ g, k, tex, start, out, color = INK, size = 52 }) => {
  const f = useCurrentFrame();
  return <TexL p={sidePos(g, k)} tex={tex} color={color} size={size} o={win(f, start, out)} />;
};

const BOARD = (g: Geo) => path([g.A, g.B, g.C, g.D]);

/** The square, the tilted rectangle and (optional) corner triangles, letters and labels. */
const Fig: React.FC<{
  g?: Geo;
  sq?: number; // square outline drawn 0..1
  rd?: number; // rectangle outline drawn 0..1
  rf?: number; // rectangle fill opacity
  tint?: number[]; // opacity of the four corner triangles A, B, C, D
  letters?: number[]; // opacity of E, F, G, H
  corners?: 'big' | 'small' | 'none';
  nine?: number;
  nineText?: string;
  nineGlow?: number;
  nineY?: number;
  children?: React.ReactNode;
}> = ({ g = G9, sq = 1, rd = 1, rf = 1, tint = [0, 0, 0, 0], letters = [1, 1, 1, 1], corners = 'big', nine = 1, nineText = '9', nineGlow = 0, nineY, children }) => {
  const T4 = tris(g);
  const cs = corners === 'big' ? 48 : 34;
  const co = corners === 'big' ? 48 : 34;
  return (
    <g>
      <path d={BOARD(g)} fill={C.card} stroke={INK} strokeWidth={9} strokeLinejoin="round" pathLength={1} strokeDasharray={sq >= 1 ? undefined : 1} strokeDashoffset={sq >= 1 ? undefined : 1 - sq} />
      {T4.map((t, i) => (tint[i] > 0 ? <path key={i} d={path(t)} fill={TCOL[i]} opacity={0.38 * tint[i]} /> : null))}
      <path d={path(rectPts(g))} fill={AMB} opacity={rf} />
      {rd > 0 && <path d={path(rectPts(g))} fill="none" stroke="#5b4513" strokeWidth={9} strokeLinejoin="round" pathLength={1} strokeDasharray={rd >= 1 ? undefined : 1} strokeDashoffset={rd >= 1 ? undefined : 1 - rd} />}
      {children}
      {corners !== 'none' && (
        <>
          <Lbl p={add(g.A, [-co, -co * 0.8])} text="A" size={cs} color={C.muted} />
          <Lbl p={add(g.B, [co, -co * 0.8])} text="B" size={cs} color={C.muted} />
          <Lbl p={add(g.C, [co, co * 0.8])} text="C" size={cs} color={C.muted} />
          <Lbl p={add(g.D, [-co, co * 0.8])} text="D" size={cs} color={C.muted} />
        </>
      )}
      <Lbl p={add(g.E, [0, -44])} text="E" size={52} color={PUR} o={letters[0]} />
      <Lbl p={add(g.F, [50, 0])} text="F" size={52} color={PUR} o={letters[1]} />
      <Lbl p={add(g.G, [0, 42])} text="G" size={52} color={PUR} o={letters[2]} />
      <Lbl p={add(g.H, [-50, 0])} text="H" size={52} color={PUR} o={letters[3]} />
      {nineGlow > 0 && <Seg a={g.A} b={g.D} color={ORG} w={20} o={0.55 * nineGlow} />}
      <Lbl p={[85, nineY ?? (g.A[1] + g.D[1]) / 2]} text={nineText} size={64} color={nineGlow > 0 ? ORG : INK} o={nine} />
    </g>
  );
};

const L1 = [1, 1, 1, 1];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const stampO = win(f, c(0, 0.1), c(1, 0.1));
  const sc = 1 - 0.55 * ease(f, c(1, 0), 14);
  const strike = ease(f, c(0, 0.5), 10);
  const pl = pulse(f, c(1, 0.3), c(1, 0.7));
  const g = G9;
  return (
    <Stage>
      <Fig letters={[0, 0, 0, 0]} rf={0.75 + 0.25 * pl} />
      {pl > 0 && <path d={path(rectPts(g))} fill="none" stroke={ORG} strokeWidth={16} opacity={pl} strokeLinejoin="round" />}
      <g opacity={stampO} transform={`translate(1240 ${450 - 260 * (1 - sc)}) scale(${sc})`}>
        <rect x={-210} y={-120} width={420} height={240} rx={44} fill={C.card} stroke={RED} strokeWidth={14} />
        <text x={0} y={0} fill={RED} fontFamily={NUNITO} fontWeight={900} fontSize={170} textAnchor="middle" dominantBaseline="central">18?</text>
        <line x1={-250} y1={70} x2={-250 + 500 * strike} y2={-70 * strike + 70 * (1 - strike)} stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} />
      </g>
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G9;
  const sqP = lin(f, 4, c(0, 0.45));
  const lets = range(4).map((i) => ease(f, c(0, 0.5 + 0.1 * i), 8));
  const rdP = lin(f, c(0, 0.88), c(1, 0.15));
  const gl = pulse(f, c(1, 0.05), c(1, 0.3));
  const efG = pulse(f, c(1, 0.4), c(1, 0.6));
  const fgG = pulse(f, c(1, 0.62), c(1, 0.9));
  return (
    <>
      <Card x={920} y={100} w={960} start={4} size={44}>
        Rectangle EFGH has one vertex on each side of square ABCD, which has side length <Mark on={c(1, 0.1)}>9</Mark>. The rectangle <Mark on={c(1, 0.3)}>is not a square</Mark>, and{' '}
        <Mark on={c(1, 0.5)}>EF = 2·FG</Mark>. <Mark on={c(2, 0.2)}>What is the area of rectangle EFGH?</Mark>
      </Card>
      <Chip x={920} y={430} start={c(1, 0.3)} color={PUR} size={40}>not a square</Chip>
      <Chip x={1250} y={430} start={c(1, 0.62)} color={PUR} size={40}>EF = 2 · FG</Chip>
      <Chip x={920} y={510} start={c(2, 0.3)} color={GRN} size={44}>Area = ?</Chip>
      <ChoiceRow x={920} y={640} start={c(3, 0)} size={56} lit={[c(3, 0.15), c(3, 0.45), c(3, 0.8), c(4, 0.1), c(4, 0.6)]} />
      <Stage>
        <Fig sq={sqP} rd={rdP} rf={ease(f, c(1, 0.05), 12) * 0 + ease(f, c(2, 0.0), 14) * (0.7 + 0.3 * pulse(f, c(2, 0.1), c(2, 0.5)))} letters={lets} nineGlow={gl} nine={ease(f, c(0, 0.3), 10)}>
          {efG > 0 && <Seg a={g.E} b={g.F} color={ORG} w={20} o={efG} />}
          {fgG > 0 && <Seg a={g.F} b={g.G} color={ORG} w={20} o={fgG} />}
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G9;
  const q = (p: Pt, o: number, s = 76) => <Lbl p={p} text="?" color={ORG} size={s} o={o} />;
  const qo = ease(f, c(1, 0.1), 10);
  const arcA = ang(g.E, g.B), arcB = ang(g.E, g.F);
  return (
    <>
      <Chip x={940} y={190} start={c(0, 0.25)} color={PUR} size={50}>side 9</Chip>
      <Chip x={940} y={300} start={c(0, 0.6)} color={PUR} size={50}>EF = 2 · FG</Chip>
      <Chip x={940} y={470} start={c(1, 0.55)} color={GRN} size={56}>Area = ?</Chip>
      <Stage>
        <Fig nineGlow={win(f, c(0, 0.2), c(0, 0.5))} />
        {q(add(mid(g.E, g.F), [48, -48]), qo)}
        {q(add(mid(g.F, g.G), [52, 32]), qo)}
        <path d={arcPath(g.E, 70, arcA, dturn(arcA, arcB))} fill="none" stroke={ORG} strokeWidth={9} opacity={qo} />
        {q(add(g.E, [108, 80]), qo, 56)}
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 920, top: 110, width: 940, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>What is the area of the rectangle?</div>
      <ChoiceRow y={230} start={10} x={990} size={52} />
      <Countdown scene={scene} seconds={5} x={1390} y={585} tick={TICK} />
      <Stage>
        <Fig />
      </Stage>
    </>
  );
};

// A little panel triangle with its right angle at the top right; legs go left (lx) and down (ly).
const PTri = (t: Pt, lx: number, ly: number): Pt[] => [t, [t[0] - lx, t[1]], [t[0], t[1] + ly]];

const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G9;
  const T4 = tris(g);
  const tintO = [0, 1, 2, 3].map((i) => ease(f, c(0, 0.15 + 0.15 * i), 12));
  // inset at F'
  const Fp: Pt = [1450, 590];
  const al = 28;
  const dUp = -90, dDn = 90, dFE = 180 + al, dFG = 90 + al; // screen angles (deg, clockwise from +x)
  const ray = (a: number, len: number): Pt => [Fp[0] + len * Math.cos(rad(a)), Fp[1] + len * Math.sin(rad(a))];
  const insetO = win(f, c(1, 0.02), c(3, 0.0));
  const r1 = ease(f, c(1, 0.25), 12), r2 = ease(f, c(1, 0.5), 12), r3 = ease(f, c(1, 0.75), 12);
  const vEl = ray(dFE, 260), vG = ray(dFG, 130);
  // L3: the green triangle (F, C, G) lifts, turns 90 deg ccw about C and sits beside the purple copy
  const mv = ease(f, c(3, 0.4), 36);
  const Bp: Pt = [1560, 330]; // purple copy: right angle here, legs 360 (left) and 360 (down)
  const Gp: Pt = [1840, 330];
  const gOrig = T4[2];
  const gT: Pt = [Gp[0] - g.C[0], Gp[1] - g.C[1]];
  const pOrig = ease(f, c(3, 0.3), 14);
  const orO = ease(f, c(3, 0.0), 14);
  const efGl = ease(f, c(4, 0.1), 12);
  return (
    <>
      <Eq y={110} start={c(2, 0.12)} tex={'\\angle BFE+\\angle GFC=90^\\circ'} size={52} />
      <Eq y={200} start={c(2, 0.6)} tex={'\\angle BFE+\\angle BEF=90^\\circ'} size={52} />
      <Eq y={750} start={c(4, 0.45)} tex={'EF=2\\cdot FG'} size={56} color={ORG} />
      <Chip x={1660} y={620} start={c(4, 0.65)} color={ORG} size={42}>×2</Chip>
      <Stage>
        <Fig corners="small" tint={tintO} letters={L1}>
          {orO > 0 && (
            <g opacity={orO}>
              <path d={wedge(g.F, 56, ang(g.F, g.C), dturn(ang(g.F, g.C), ang(g.F, g.G)))} fill={ORG} opacity={0.85} />
              <path d={wedge(g.E, 56, ang(g.E, g.B), dturn(ang(g.E, g.B), ang(g.E, g.F)))} fill={ORG} opacity={0.85} />
              <RA v={g.B} a={g.E} b={g.F} s={30} />
              <RA v={g.C} a={g.F} b={g.G} s={30} />
            </g>
          )}
          {efGl > 0 && (
            <>
              <Seg a={g.E} b={g.F} color={ORG} w={20} o={efGl} />
              <Seg a={g.F} b={g.G} color={ORG} w={20} o={efGl} />
            </>
          )}
          {mv > 0 && <path d={path(gOrig)} fill={GRN} opacity={0.14} />}
        </Fig>
        {/* L1-L2: the straight side and the three angles at F */}
        <g opacity={insetO}>
          <Seg a={ray(dUp, 170)} b={ray(dDn, 150)} color={INK} w={10} />
          <Seg a={Fp} b={vEl} color={PUR} w={10} />
          <Seg a={Fp} b={vG} color={GRN} w={10} />
          <Dot p={Fp} color={INK} r={12} />
          <Lbl p={ray(dUp, 222)} text="B" color={C.muted} />
          <Lbl p={ray(dDn, 202)} text="C" color={C.muted} />
          <Lbl p={add(vEl, [-42, -14])} text="E" color={PUR} />
          <Lbl p={add(vG, [-38, 22])} text="G" color={PUR} />
          <Lbl p={add(Fp, [64, 0])} text="F" color={PUR} />
          <Lbl p={ray(dUp + 0, 0)} text="" />
          <path d={arcPath(Fp, 95, dUp, dturn(dUp, dFE))} fill="none" stroke={PUR} strokeWidth={11} opacity={r1} />
          <path d={rightAngle(Fp, vEl, vG, 46)} fill="none" stroke={INK} strokeWidth={7} opacity={r2} />
          <Lbl p={ray((dFE + dFG) / 2, 150)} text="90°" color={INK} size={44} o={r2} />
          <path d={arcPath(Fp, 95, dFG, dturn(dFG, dDn))} fill="none" stroke={GRN} strokeWidth={11} opacity={r3} />
          <Lbl p={add(Fp, [150, 20])} text="180°" color={C.muted} size={44} o={ease(f, c(1, 0.15), 10)} />
        </g>
        {/* L3: the lifted green triangle beside a purple copy */}
        {mv > 0 && (
          <g transform={`translate(${gT[0] * mv} ${gT[1] * mv}) rotate(${-90 * mv} ${g.C[0]} ${g.C[1]})`}>
            <path d={path(gOrig)} fill={GRN} opacity={0.65} stroke={GRN} strokeWidth={4} />
          </g>
        )}
        {pOrig > 0 && (
          <g opacity={pOrig}>
            <path d={path(PTri(Bp, 360, 360))} fill={PUR} opacity={0.45} />
            <path d={rightAngle(Bp, [Bp[0] - 100, Bp[1]], [Bp[0], Bp[1] + 100], 34)} fill="none" stroke={INK} strokeWidth={6} />
            <path d={wedge([Bp[0] - 360, Bp[1]], 60, 0, 45)} fill={ORG} opacity={0.9 * orO} />
          </g>
        )}
        {mv > 0.95 && (
          <g>
            <path d={rightAngle(Gp, [Gp[0] - 100, Gp[1]], [Gp[0], Gp[1] + 100], 30)} fill="none" stroke={INK} strokeWidth={6} />
            <path d={wedge([Gp[0] - 180, Gp[1]], 40, 0, 45)} fill={ORG} opacity={0.9} />
          </g>
        )}
      </Stage>
    </>
  );
};

const Legs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G9;
  const sg = (a: Pt, b: Pt, col: string, o: number) => <Seg a={a} b={b} color={col} w={20} o={o} />;
  const pFC = pulse(f, c(0, 0.45), c(0, 0.6)), pCG = pulse(f, c(0, 0.5), c(0, 0.65));
  const pBigs = pulse(f, c(0, 0.78), c(0, 0.95));
  const pEF = pulse(f, c(1, 0.05), c(1, 0.25)), pFG = pulse(f, c(1, 0.12), c(1, 0.32));
  const topG = pulse(f, c(2, 0.1), c(2, 0.45)), rightG = pulse(f, c(2, 0.5), c(2, 0.9));
  const strike = ease(f, c(4, 0.25), 12);
  const xy = pop(f, c(4, 0.6));
  const sweep = ease(f, c(4, 0.65), 20);
  // L5: the box around a 2:1 rectangle at tilt a (maths from the brief)
  const a = rad(25 + 20 * ease(f, c(5, 0.12), Math.round(scene.lines[5].frames * 0.65)));
  const w = 140;
  const bw = w * (2 * Math.cos(a) + Math.sin(a)), bh = w * (2 * Math.sin(a) + Math.cos(a));
  const X0 = 1180, Y0 = 170;
  const bp = (x: number, y: number): Pt => [X0 + x, Y0 + y];
  const insetE = bp(w * Math.sin(a), 0), insetF = bp(bw, 2 * w * Math.sin(a)), insetG = bp(2 * w * Math.cos(a), bh), insetH = bp(0, w * Math.cos(a));
  const square = Math.abs(bw - bh) < 0.01;
  const insetO = win(f, c(5, 0.0), c(6, 0.0));
  const r7 = ease(f, c(7, 0.1), 12);
  const lblOut = c(7, 0.1);
  const sL = (k: SideKey, t1: string, t2: string, s: number, col = INK) => (
    <>
      <SL g={g} k={k} tex={t1} start={s} out={lblOut} color={col} />
      <SL g={g} k={k} tex={t2} start={lblOut + 4} color={col} />
    </>
  );
  void r7;
  return (
    <>
      <Eq y={130} start={c(2, 0.25)} out={c(5, 0)} tex={'\\text{top}=y+2x'} />
      <Eq y={235} start={c(2, 0.65)} out={c(5, 0)} tex={'\\text{right}=x+2y'} />
      <Eq y={360} start={c(3, 0.45)} out={c(4, 0.25)} tex={'y+2x=x+2y'} size={56} />
      <Eq y={360} start={c(4, 0.25)} out={c(5, 0)} tex={'\\cancel{y}+\\cancel{x}+x=\\cancel{x}+\\cancel{y}+y'} size={56} />
      <div style={{ position: 'absolute', left: 920, top: 470, transform: `scale(${xy})`, transformOrigin: 'left center', opacity: xy > 0 ? 1 - ease(f, c(5, 0), 8) : 0 }}>
        <span style={{ display: 'inline-block', background: `linear-gradient(${C.primarySoft}, ${C.primarySoft}) no-repeat`, backgroundSize: `${sweep * 100}% 100%`, borderRadius: 16, padding: '4px 20px' }}>
          <Tex tex={'x=y'} size={96} color={OK} />
        </span>
      </div>
      {/* L5 inset status */}
      <div style={{ position: 'absolute', left: 1180, top: 540, opacity: insetO }}>
        {square ? (
          <Chip x={0} y={0} start={0} color={OK} size={44}>square! <Tick s={40} color="#fff" /></Chip>
        ) : (
          <Chip x={0} y={0} start={0} color={RED} size={44}>box: not a square <Cross s={40} color="#fff" /></Chip>
        )}
      </div>
      {/* L6 */}
      <Eq y={150} start={c(6, 0.15)} tex={'\\text{top}=3x=9'} size={60} />
      <Eq y={260} start={c(6, 0.5)} tex={'x=3'} size={64} color={OK} />
      <Eq y={370} start={c(6, 0.7)} tex={'y=3'} size={64} color={OK} />
      <Stage>
        <Fig corners={f >= c(0, 0) ? 'small' : 'big'} nine={1} letters={L1}>
          {sg(g.F, g.C, GRN, pFC * 0.8)}
          {sg(g.C, g.G, GRN, pCG * 0.8)}
          {sg(g.E, g.B, PUR, pBigs * 0.7)}
          {sg(g.B, g.F, PUR, pBigs * 0.7)}
          {sg(g.G, g.D, PUR, pEF * 0.7)}
          {sg(g.D, g.H, PUR, pEF * 0.7)}
          {sg(g.H, g.A, GRN, pFG * 0.8)}
          {sg(g.A, g.E, GRN, pFG * 0.8)}
          {sg(g.E, g.F, ORG, pEF)}
          {sg(g.G, g.H, ORG, pEF)}
          {sg(g.F, g.G, ORG, pFG)}
          {sg(g.H, g.E, ORG, pFG)}
          {topG > 0 && <Seg a={g.A} b={g.B} color={ORG} w={18} o={topG} />}
          {rightG > 0 && <Seg a={g.B} b={g.C} color={ORG} w={18} o={rightG} />}
        </Fig>
        {sL('FC', 'x', '3', c(0, 0.2), GRN)}
        {sL('CG', 'y', '3', c(0, 0.3), GRN)}
        {sL('EB', '2x', '6', c(0, 0.6), PUR)}
        {sL('BF', '2y', '6', c(0, 0.7), PUR)}
        {sL('GD', '2x', '6', c(1, 0.4), PUR)}
        {sL('DH', '2y', '6', c(1, 0.55), PUR)}
        {sL('HA', 'x', '3', c(1, 0.7), GRN)}
        {sL('AE', 'y', '3', c(1, 0.85), GRN)}
        {/* strikes: one x and one y on both sides of the equation are shown in the row; glow the matching pieces on the figure */}
        {strike > 0 && (
          <g opacity={strike * (1 - ease(f, c(5, 0), 8))}>
            <Seg a={g.F} b={g.C} color={ORG} w={14} />
            <Seg a={g.C} b={g.G} color={ORG} w={14} />
            <Seg a={g.H} b={g.A} color={ORG} w={14} />
            <Seg a={g.A} b={g.E} color={ORG} w={14} />
          </g>
        )}
        {/* L5: box around the rectangle */}
        <g opacity={insetO}>
          <rect x={X0} y={Y0} width={bw} height={bh} fill={C.card} stroke={square ? OK : RED} strokeWidth={8} />
          <path d={path([insetE, insetF, insetG, insetH])} fill={AMB} stroke="#5b4513" strokeWidth={6} strokeLinejoin="round" />
          <Lbl p={add(bp(bw, bh), [0, 0])} text="" />
        </g>
      </Stage>
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G9;
  const T4 = tris(g);
  const m1 = ease(f, c(1, 0.12), 30), m2 = ease(f, c(2, 0.12), 30);
  // green square at (960..1140, 230..410), purple at (1260..1620, 230..590)
  const GS: Pt = [960, 230], PS: Pt = [1260, 230];
  const sg = 3 * g.u, sp = 6 * g.u;
  const tr = (i: number, target: Pt, m: number): string => {
    // translate so the triangle's bounding-box top-left lands on `target`
    const bb = T4[i].reduce<Pt>((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1])], [1e9, 1e9]);
    return `translate(${(target[0] - bb[0]) * m} ${(target[1] - bb[1]) * m})`;
  };
  const piece = (i: number, target: Pt, m: number) => (
    <g key={i}>
      {m > 0 && <path d={path(T4[i])} fill={TCOL[i]} opacity={0.14} />}
      <path d={path(T4[i])} fill={TCOL[i]} opacity={0.6} transform={tr(i, target, m)} stroke={C.card} strokeWidth={3} />
    </g>
  );
  const note = ease(f, c(3, 0.7), 14);
  return (
    <>
      <Eq x={920} y={90} start={c(0, 0.3)} tex={'9\\times9=81'} size={52} />
      <Eq x={960} y={420} start={c(1, 0.65)} tex={'3\\times3=9'} size={52} color={GRN} />
      <Eq x={1260} y={610} start={c(2, 0.65)} tex={'\\text{big}\\ \\ 6\\times6=36'} size={52} color={PUR} />
      <Eq x={920} y={700} start={c(3, 0.15)} tex={'\\text{rectangle}=81-9-36'} size={56} />
      <Eq x={1665} y={700} start={c(3, 0.65)} tex={'=36'} size={56} color={OK} />
      <Badge x={1760} y={400} value="D · 36" start={c(3, 0.8)} size={64} />
      <Chime start={c(3, 0.97)} />
      <div style={{ position: 'absolute', left: 920, top: 790, fontSize: 34, fontWeight: 700, color: C.muted, opacity: note }}>Two 36s? Only because EF is exactly twice FG.</div>
      <Stage>
        <Fig corners="small" tint={[0.5, 0.5, 0.5, 0.5]} letters={L1}>
          {piece(0, GS, m1)}
          {piece(2, [GS[0], GS[1]], m1)}
          {piece(1, PS, m2)}
          {piece(3, PS, m2)}
        </Fig>
        <rect x={GS[0]} y={GS[1]} width={sg} height={sg} fill="none" stroke={GRN} strokeWidth={5} opacity={m1} />
        <rect x={PS[0]} y={PS[1]} width={sp} height={sp} fill="none" stroke={PUR} strokeWidth={5} opacity={m2} />
      </Stage>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G9;
  const M = g.P(4.5, 4.5);
  const L = [g.A[0] - 20, M[1]] as Pt, Rr = [g.B[0] + 20, M[1]] as Pt;
  const Tp = [M[0], g.A[1] - 20] as Pt, Bt = [M[0], g.D[1] + 20] as Pt;
  const sharePulse = pulse(f, c(3, 0.15), c(3, 0.6));
    const dia1 = lin(f, c(1, 0.1), c(1, 0.4)), dia2 = lin(f, c(2, 0.1), c(2, 0.4));
  const hl1 = ease(f, c(1, 0.4), 10), hl2 = ease(f, c(2, 0.4), 10);
  const halfFlash = pulse(f, c(4, 0.1), c(4, 0.5));
  const circ = lin(f, c(4, 0.3), c(4, 0.7));
  const R = Math.hypot(g.E[0] - M[0], g.E[1] - M[1]);
  const tk = ease(f, c(4, 0.65), 12);
  const out5 = c(6, 0);
  const inL5 = f >= c(5, 0) && f < out5;
  const alt: Pt[] = [g.P(6, 9), g.P(9, 3), g.P(3, 0), g.P(0, 6)];
  const qt = ease(f, c(5, 0.35), 20);
  const a2 = (v: Pt) => v;
  void a2;
  const eqLen = (o: number) => (
    <>
      {[[g.E, g.B], [g.B, g.F], [g.A, g.E], [g.H, g.A], [g.F, g.C], [g.C, g.G], [g.G, g.D], [g.D, g.H]].map((s, i) => (
        <Seg key={i} a={s[0] as Pt} b={s[1] as Pt} color={i < 2 ? PUR : i < 4 ? GRN : i < 6 ? GRN : PUR} w={16} o={o * 0.0} />
      ))}
    </>
  );
  void eqLen;
  // L6 corner glows: B, A, C, D in turn
  const cg = [0.1, 0.32, 0.54, 0.76].map((t) => pulse(f, c(6, t), c(6, t + 0.2)));
  const tkO = ease(f, c(6, 0.15), 12);
  const lblO = ease(f, c(7, 0.55), 12);
  // grid L8
  const gl = ease(f, c(8, 0.05), 24);
  const cells: { i: number; j: number }[] = [];
  const order: [number, number][] = [[1, 1], [1, 2], [2, 1], [1, 0], [0, 1], [2, 0], [0, 2]];
  order.forEach(([i, j]) => cells.push({ i, j }));
  const cellO = (k: number) => ease(f, c(8, 0.3 + 0.1 * k), 10);
  const halves = order.slice(1).reduce((n, _, k) => n + (cellO(k + 1) > 0.5 ? 1 : 0), 0);
  const whole = cellO(0) > 0.5 ? 1 : 0;
  const pairs: [number, number][] = [[1, 2], [3, 4], [5, 6]];
  const pc = [PUR, GRN, ORG];
  const pairO = (k: number) => ease(f, c(9, 0.08 + 0.12 * k), 10);
  const cellPath = (i: number, j: number) => path([g.P(3 * i, 3 * j), g.P(3 * i + 3, 3 * j), g.P(3 * i + 3, 3 * j + 3), g.P(3 * i, 3 * j + 3)]);
  const gridOut = 1 - ease(f, c(10, 0.0), 12);
  return (
    <>
      <Chip x={920} y={140} start={c(0, 0.2)} out={c(4, 0.9)} color={PUR} size={52}>Start from the center</Chip>
      <Chip x={920} y={250} start={c(3, 0.35)} color={GRN} size={48} out={c(4, 0.9)}>same center</Chip>
      <Chip x={920} y={140} start={c(6, 0.2)} color={PUR} size={48} out={c(7, 0.0)}>equal legs at every corner</Chip>
      <Chip x={1400} y={250} start={c(7, 0.0)} color={ORG} size={48} out={c(8, 0)}>×2</Chip>
      <Eq y={380} x={920} start={c(4, 0.35)} out={c(5, 0)} tex={'\\text{equal diagonals}\\to\\text{equal halves}'} size={40} color={ORG} />
      <Eq y={470} x={920} start={c(4, 0.7)} out={c(5, 0)} tex={'\\text{center is }4.5\\text{ from each side}'} size={40} color={ORG} />
      <Eq y={560} x={920} start={c(4, 0.85)} out={c(5, 0)} tex={'\\to\\text{matching right triangles}'} size={40} color={ORG} />
      <Eq y={360} x={920} start={c(7, 0.5)} out={c(8, 0)} tex={'6+3=9'} size={64} />
      {inL5 && <MarkCard y={160} start={c(5, 0.55)} mark="X" size={50}>square: not allowed</MarkCard>}
      <Eq y={150} x={920} start={c(8, 0.3)} out={c(9, 0)} tex={`${whole}\\ \\text{whole}+${halves}\\ \\text{halves}`} size={56} />
      <Eq y={150} x={920} start={c(9, 0.1)} out={c(10, 0)} tex={'1+3=4\\ \\text{boxes}'} size={56} />
      <Eq y={260} x={920} start={c(9, 0.55)} out={c(10, 0)} tex={'4\\times9=36'} size={64} color={OK} />
      <Chime start={c(9, 0.95)} />
      <Card x={920} y={170} w={900} start={c(10, 0.25)} border={PUR} size={42}>Any tilt? → label <i>x</i> and <i>y</i></Card>
      <Card x={920} y={330} w={900} start={c(10, 0.5)} border={GRN} size={42}>Neat grid? → count boxes</Card>
      <Stage>
        {!inL5 && (
          <Fig corners="small" letters={L1} rf={0.85}>
            {/* diagonals and center */}
            <Seg a={g.E} b={g.G} color={PUR} w={8} p={dia1} o={f < c(7, 0) ? 1 : 0} />
            <Seg a={g.F} b={g.H} color={GRN} w={8} p={dia2} o={f < c(7, 0) ? 1 : 0} />
            {f >= c(1, 0.05) && f < c(7, 0) && <Seg a={L} b={Rr} color={PUR} w={5} dash="14 10" o={0.9} />}
            {f >= c(2, 0.05) && f < c(7, 0) && <Seg a={Tp} b={Bt} color={GRN} w={5} dash="14 10" o={0.9} />}
            {hl1 > 0 && f < c(7, 0) && <Dot p={M} color={PUR} r={13 + 7 * sharePulse} o={hl1} />}
            {hl2 > 0 && f < c(7, 0) && <Dot p={M} color={GRN} r={13 + 7 * sharePulse} o={hl2} />}
            {f >= c(0, 0.5) && f < c(1, 0.1) && <Lbl p={M} text="?" color={PUR} size={72} o={ease(f, c(0, 0.5), 8)} />}
            {halfFlash > 0 && (
              <>
                {[g.E, g.F, g.G, g.H].map((p, i) => <Seg key={i} a={M} b={p} color={ORG} w={14} o={halfFlash} />)}
              </>
            )}
            {circ > 0 && f < c(5, 0) && <circle cx={M[0]} cy={M[1]} r={R} fill="none" stroke={ORG} strokeWidth={4} strokeDasharray={`${circ * 2 * Math.PI * R} 99999`} transform={`rotate(-90 ${M[0]} ${M[1]})`} />}
            {tk > 0 && f < c(5, 0) && (
              <>
                <Seg a={M} b={[M[0], g.A[1]]} color={C.muted} w={7} dash="10 8" o={tk} />
                <Seg a={M} b={[g.B[0], M[1]]} color={C.muted} w={7} dash="10 8" o={tk} />
                <Dot p={[M[0], g.A[1]]} color={ORG} r={11} o={tk} />
                <Dot p={[g.B[0], M[1]]} color={ORG} r={11} o={tk} />
                <Seg a={g.E} b={[M[0], g.A[1]]} color={ORG} w={13} o={tk} />
                <Seg a={g.F} b={[g.B[0], M[1]]} color={ORG} w={13} o={tk} />
                <Ticks a={g.E} b={[M[0], g.A[1]]} n={1} color={INK} o={tk} />
                <Ticks a={g.F} b={[g.B[0], M[1]]} n={1} color={INK} o={tk} />
              </>
            )}
            {/* L6: equal legs at each corner */}
            {f >= c(6, 0) && f < c(8, 0.2) && (
              <>
                {[[g.E, g.B, g.B, g.F, 1], [g.A, g.E, g.H, g.A, 2], [g.F, g.C, g.C, g.G, 3], [g.G, g.D, g.D, g.H, 4]].map((s, i) => {
                  const col = i === 0 || i === 3 ? PUR : GRN;
                  const o = ease(f, c(6, [0.1, 0.32, 0.54, 0.76][i]), 10);
                  return (
                    <g key={i}>
                      <Seg a={s[0] as Pt} b={s[1] as Pt} color={col} w={16 + 10 * cg[i]} o={o * 0.8} />
                      <Seg a={s[2] as Pt} b={s[3] as Pt} color={col} w={16 + 10 * cg[i]} o={o * 0.8} />
                      <Ticks a={s[0] as Pt} b={s[1] as Pt} n={i === 0 || i === 3 ? 2 : 1} color={INK} o={o * tkO} />
                      <Ticks a={s[2] as Pt} b={s[3] as Pt} n={i === 0 || i === 3 ? 2 : 1} color={INK} o={o * tkO} />
                    </g>
                  );
                })}
              </>
            )}
            {/* grid L8 */}
            {gl > 0 && (
              <g opacity={gridOut}>
                {[1, 2].map((k) => (
                  <g key={k}>
                    <Seg a={g.P(3 * k, 0)} b={g.P(3 * k, 9)} color={INK} w={4} p={gl} o={0.6} />
                    <Seg a={g.P(0, 3 * k)} b={g.P(9, 3 * k)} color={INK} w={4} p={gl} o={0.6} />
                  </g>
                ))}
                <defs>
                  <clipPath id="rclip"><path d={path(rectPts(g))} /></clipPath>
                </defs>
                <g clipPath="url(#rclip)">
                  {cells.map(({ i, j }, k) => {
                    const half = k > 0;
                    let col = ORG;
                    if (f >= c(9, 0.08)) {
                      const pi = pairs.findIndex((p) => p[0] === k || p[1] === k);
                      if (pi >= 0) col = pc[pi];
                    }
                    const pk = pairs.findIndex((p) => p[0] === k || p[1] === k);
                    const o = half && f >= c(9, 0.08) && pk >= 0 ? 0.35 + 0.55 * pairO(pk) : 0.55;
                    return <path key={k} d={cellPath(i, j)} fill={half ? col : GRN} opacity={cellO(k) * o} />;
                  })}
                </g>
                <Lbl p={[M[0], M[1]]} text={whole ? '1' : ''} color="#fff" size={64} o={cellO(0)} />
              </g>
            )}
            {/* equal-leg labels L7 */}
            <g opacity={lblO}>
              <TexL p={sidePos(g, 'EB')} tex="6" color={PUR} />
              <TexL p={sidePos(g, 'BF')} tex="6" color={PUR} />
              <TexL p={sidePos(g, 'GD')} tex="6" color={PUR} />
              <TexL p={sidePos(g, 'DH')} tex="6" color={PUR} />
              <TexL p={sidePos(g, 'FC')} tex="3" color={GRN} />
              <TexL p={sidePos(g, 'CG')} tex="3" color={GRN} />
              <TexL p={sidePos(g, 'HA')} tex="3" color={GRN} />
              <TexL p={sidePos(g, 'AE')} tex="3" color={GRN} />
            </g>
          </Fig>
        )}
        {inL5 && (
          <g>
            <path d={BOARD(g)} fill={C.card} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <path d={path(alt)} fill={AMB} stroke="#5b4513" strokeWidth={9} strokeLinejoin="round" />
            <Seg a={[M[0], g.A[1]]} b={[M[0], g.D[1]]} color={PUR} w={5} dash="14 10" o={0.9} />
            <Seg a={[g.A[0], M[1]]} b={[g.B[0], M[1]]} color={GRN} w={5} dash="14 10" o={0.9} />
            <Dot p={[M[0], g.A[1]]} color={ORG} r={11} />
            <Dot p={[g.B[0], M[1]]} color={ORG} r={11} />
            <Seg a={alt[0]} b={[M[0], g.A[1]]} color={ORG} w={13} />
            <Seg a={alt[1]} b={[g.B[0], M[1]]} color={ORG} w={13} />
            <Lbl p={add(g.A, [-34, -27])} text="A" size={34} color={C.muted} />
            <Lbl p={add(g.B, [34, -27])} text="B" size={34} color={C.muted} />
            <Lbl p={add(g.C, [34, 27])} text="C" size={34} color={C.muted} />
            <Lbl p={add(g.D, [-34, 27])} text="D" size={34} color={C.muted} />
            <Dot p={M} color={ORG} r={13} />
            {[0, 1, 2, 3].map((i) => (
              <Lbl key={i} p={add(alt[i], i === 0 ? [0, -44] : i === 1 ? [50, 0] : i === 2 ? [0, 42] : [-50, 0])} text={'EFGH'[i]} color={PUR} size={52} />
            ))}
            <Lbl p={[85, 510]} text="9" size={64} />
            {/* quarter-turn arrows around the center */}
            {range(4).map((i) => {
              const a0 = -60 + 90 * i;
              return <path key={i} d={arcPath(M, 52, a0, 60 * qt)} fill="none" stroke={ORG} strokeWidth={8} strokeLinecap="round" opacity={qt} />;
            })}
          </g>
        )}
      </Stage>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G9;
  const o0 = win(f, c(0, 0.15), c(1, 0.0));
  const fgG = ease(f, c(1, 0.1), 10) * (1 - ease(f, c(2, 0), 8)) + ease(f, c(3, 0.1), 10) * (1 - ease(f, c(4, 0), 8));
  const efG = ease(f, c(1, 0.3), 10) * (1 - ease(f, c(2, 0), 8)) + ease(f, c(3, 0.1), 10) * (1 - ease(f, c(4, 0), 8));
  const c27 = win(f, c(2, 0.1), c(4, 0)), c54 = win(f, c(2, 0.55), c(4, 0));
  const split = ease(f, c(4, 0.35), 16) * (1 - ease(f, c(6, 0), 8));
  const m1 = g.P(6, 6), m2 = g.P(3, 3);
  return (
    <>
      <MarkCard y={150} start={c(0, 0.2)} out={c(1, 0)} mark="X" size={64}>{T('3\\times6=18', 64)}</MarkCard>
      <Eq y={130} start={c(1, 0.1)} out={c(2, 0)} tex={'FG=\\sqrt{3^2+3^2}=3\\sqrt{2}'} size={52} />
      <Eq y={230} start={c(1, 0.35)} out={c(2, 0)} tex={'EF=6\\sqrt{2}'} size={52} />
      <Eq y={330} start={c(1, 0.6)} out={c(2, 0)} tex={'3\\sqrt{2}\\times6\\sqrt{2}=36'} size={56} color={OK} />
      <MarkCard y={440} start={c(1, 0.8)} out={c(2, 0)} mark="V" size={52}>area 36</MarkCard>
      <MarkCard y={130} start={c(2, 0.15)} out={c(4, 0)} mark="X" size={60}>{T('9\\times3=27', 60)}</MarkCard>
      <MarkCard y={260} start={c(2, 0.6)} out={c(4, 0)} mark="X" size={60}>{T('9\\times6=54', 60)}</MarkCard>
      <Chip x={920} y={410} start={c(3, 0.3)} color={OK} size={44} out={c(4, 0)}>use the rectangle's sides EF and FG</Chip>
      <Eq y={160} start={c(4, 0.45)} tex={'24\\div2=12\\ ?'} size={60} />
      <Eq y={290} start={c(5, 0.4)} tex={'FG^2=3^2+3^2=18\\neq12'} size={56} color={RED} />
      <MarkCard y={420} start={c(5, 0.8)} mark="X" size={52}>B is too small</MarkCard>
      <Stage>
        <Fig corners="small" letters={L1} nine={0.0}>
          {fgG > 0 && <Seg a={g.F} b={g.G} color={OK} w={22} o={Math.min(1, fgG)} />}
          {efG > 0 && <Seg a={g.E} b={g.F} color={OK} w={22} o={Math.min(1, efG)} />}
          {split > 0 && (
            <>
              <path d={path([g.E, m1, m2, g.H])} fill={PUR} opacity={0.22 * split} />
              <path d={path([m1, g.F, g.G, m2])} fill={GRN} opacity={0.22 * split} />
              <Seg a={m1} b={m2} color={INK} w={8} p={split} dash="14 10" />
            </>
          )}
          <g opacity={0}><Lbl p={[0, 0]} text="" /></g>
        </Fig>
        <Lbl p={[85, 510]} text="9" size={64} o={ease(f, c(2, 0.1), 8) * (1 - ease(f, c(3, 0.0), 8))} color={RED} />
        <Seg a={g.A} b={g.D} color={RED} w={16} o={0.7 * (c27 > c54 ? c27 : Math.max(c27, c54))} />
        {o0 > 0 && (
          <>
            <Seg a={g.F} b={g.C} color={RED} w={22} o={o0} />
            <Seg a={g.E} b={g.B} color={RED} w={22} o={o0} />
          </>
        )}
        {c27 > 0 && <Seg a={g.F} b={g.C} color={RED} w={22} o={c27} />}
        {c54 > 0 && <Seg a={g.E} b={g.B} color={RED} w={22} o={c54} />}
        <TexL p={sidePos(g, 'FC')} tex="3" color={GRN} o={win(f, c(0, 0.0), c(6, 0))} />
        <TexL p={sidePos(g, 'CG')} tex="3" color={GRN} o={win(f, c(0, 0.0), c(6, 0))} />
        <TexL p={sidePos(g, 'HA')} tex="3" color={GRN} o={win(f, c(0, 0.0), c(6, 0))} />
        <TexL p={sidePos(g, 'AE')} tex="3" color={GRN} o={win(f, c(0, 0.0), c(6, 0))} />
        <TexL p={sidePos(g, 'EB')} tex="6" color={PUR} o={win(f, c(0, 0.0), c(6, 0))} />
        <TexL p={sidePos(g, 'BF')} tex="6" color={PUR} o={win(f, c(0, 0.0), c(6, 0))} />
        <TexL p={sidePos(g, 'GD')} tex="6" color={PUR} o={win(f, c(0, 0.0), c(6, 0))} />
        <TexL p={sidePos(g, 'DH')} tex="6" color={PUR} o={win(f, c(0, 0.0), c(6, 0))} />
      </Stage>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G20;
  return (
    <>
      <Chip x={940} y={190} start={c(0, 0.3)} color={PUR} size={50}>side 20</Chip>
      <Chip x={940} y={300} start={c(0, 0.65)} color={PUR} size={54}>EF = <span style={{ fontSize: 76 }}>3</span> · FG</Chip>
      <Chip x={940} y={450} start={c(1, 0.2)} color={GRN} size={56}>Area = ?</Chip>
      <Stage>
        <Fig g={g} nineText="20" nineY={455} nine={ease(f, 4, 10)} corners="small" />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G20;
  return (
    <>
      <div style={{ position: 'absolute', left: 920, top: 110, width: 940, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>
        Square side 20, EF = 3 · FG. What is the area?
      </div>
      <Countdown scene={scene} seconds={5} x={1390} y={640} tick={TICK} />
      <Stage>
        <Fig g={g} nineText="20" nineY={455} corners="small" />
      </Stage>
    </>
  );
};

/** How much of box (i, j) of a k x k grid (step s) lies inside the rectangle: 0, 0.5 or 1 (sampled). */
const cover = (g: Geo, i: number, j: number, s: number) => {
  const P = rectPts({ ...g });
  const unitPts: Pt[] = P.map((p) => [(p[0] - 160) / g.u, (780 - p[1]) / g.u]);
  const inside = (x: number, y: number) => {
    let c = 0;
    for (let k = 0; k < 4; k++) {
      const a = unitPts[k], b = unitPts[(k + 1) % 4];
      const cr = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
      c += cr >= 0 ? 1 : -1;
    }
    return Math.abs(c) === 4;
  };
  let n = 0;
  const m = 12;
  for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) if (inside(s * (i + (a + 0.5) / m), s * (j + (b + 0.5) / m))) n++;
  return n / (m * m);
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G20;
  const s2 = c(2, 0.3);
  const lab = (k: SideKey, a: string, b: string, start: number, col: string) => (
    <>
      <SL g={g} k={k} tex={a} start={start} out={s2} color={col} />
      <SL g={g} k={k} tex={b} start={s2 + 4} color={col} />
    </>
  );
  const cells: { i: number; j: number; h: boolean }[] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const v = cover(g, i, j, 5);
    if (v > 0.9) cells.push({ i, j, h: false });
    else if (v > 0.3) cells.push({ i, j, h: true });
  }
  cells.sort((a, b) => Number(a.h) - Number(b.h));
  const gl = ease(f, c(4, 0.05), 24);
  const cellO = (k: number) => ease(f, c(4, 0.3 + 0.045 * k), 8);
  const cellPath = (i: number, j: number) => path([g.P(5 * i, 5 * j), g.P(5 * i + 5, 5 * j), g.P(5 * i + 5, 5 * j + 5), g.P(5 * i, 5 * j + 5)]);
  const nh = cells.filter((x, k) => x.h && cellO(k) > 0.5).length, nw = cells.filter((x, k) => !x.h && cellO(k) > 0.5).length;
  const fe = pulse(f, c(0, 0.5), c(0, 0.9));
  void fe;
  return (
    <>
      <Eq y={120} start={c(0, 0.6)} out={c(2, 0)} tex={'\\text{top}=y+3x'} />
      <Eq y={225} start={c(1, 0.1)} out={c(2, 0)} tex={'\\text{right}=x+3y'} />
      <Eq y={330} start={c(1, 0.35)} out={c(2, 0)} tex={'y+3x=x+3y'} />
      <Eq y={430} start={c(1, 0.6)} out={c(2, 0)} tex={'2x=2y'} />
      <Eq y={530} start={c(1, 0.8)} out={c(2, 0)} tex={'x=y'} color={OK} size={64} />
      <Eq y={120} start={c(2, 0.15)} out={c(3, 0)} x={920} tex={'4x=20'} size={56} />
      <Eq y={225} start={c(2, 0.5)} out={c(3, 0)} tex={'x=5'} size={64} color={OK} />
      <Eq x={920} y={110} start={c(3, 0.1)} out={c(4, 0)} tex={'20\\times20=400'} size={50} />
      <Eq x={920} y={200} start={c(3, 0.3)} out={c(4, 0)} tex={'5\\times5=25'} size={50} color={GRN} />
      <Eq x={920} y={290} start={c(3, 0.5)} out={c(4, 0)} tex={'15\\times15=225'} size={50} color={PUR} />
      <Eq x={920} y={400} start={c(3, 0.7)} out={c(4, 0)} tex={'400-25-225=150'} size={56} />
      <Badge x={1620} y={620} value="150" start={c(3, 0.85)} size={96} />
      <Chime start={c(3, 0.97)} />
      <Eq x={920} y={400} start={c(4, 0.5)} out={c(5, 0)} tex={`${nw}\\ \\text{whole}+${nh}\\ \\text{halves}=6\\ \\text{boxes}`} size={50} />
      <Eq x={920} y={520} start={c(4, 0.8)} out={c(5, 0)} tex={'6\\times25=150'} size={64} color={OK} />
      <Stage>
        <Fig g={g} nineText="20" nineY={455} corners="small" letters={L1}>
          {lab('FC', 'x', '5', c(0, 0.2), GRN)}
          {lab('CG', 'y', '5', c(0, 0.3), GRN)}
          {lab('HA', 'x', '5', c(0, 0.35), GRN)}
          {lab('AE', 'y', '5', c(0, 0.4), GRN)}
          {lab('EB', '3x', '15', c(0, 0.5), PUR)}
          {lab('BF', '3y', '15', c(0, 0.6), PUR)}
          {lab('GD', '3x', '15', c(0, 0.7), PUR)}
          {lab('DH', '3y', '15', c(0, 0.8), PUR)}
          {gl > 0 && (
            <g opacity={ease(f, c(4, 0.0), 10)}>
              {[1, 2, 3].map((k) => (
                <g key={k}>
                  <Seg a={g.P(5 * k, 0)} b={g.P(5 * k, 20)} color={INK} w={4} p={gl} o={0.6} />
                  <Seg a={g.P(0, 5 * k)} b={g.P(20, 5 * k)} color={INK} w={4} p={gl} o={0.6} />
                </g>
              ))}
              <defs>
                <clipPath id="vclip"><path d={path(rectPts(g))} /></clipPath>
              </defs>
              <g clipPath="url(#vclip)">
                {cells.map(({ i, j, h }, k) => <path key={k} d={cellPath(i, j)} fill={h ? ORG : GRN} opacity={0.6 * cellO(k)} />)}
              </g>
            </g>
          )}
        </Fig>
      </Stage>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G9;
  const lit = [0.1, 0.3, 0.5, 0.7].map((t) => pulse(f, c(0, t), c(0, t + 0.2)));
  const fade = 1 - ease(f, c(1, 0.6), 20);
  const tint = lit.map((l) => l * 1 + (f >= c(1, 0) ? 0.5 * fade * (1 - l) : 0));
  const lo = ease(f, c(1, 0.1), 10);
  const lf = 1 - ease(f, c(1, 0.65), 14);
  return (
    <>
      <Eq x={960} y={340} start={c(1, 0.4)} tex={'\\text{top}=\\text{right}'} size={72} />
      <Stage>
        <Fig corners="small" tint={tint.map((t, i) => (f >= c(1, 0) ? Math.max(t, 0) : lit[i]))} letters={L1} rf={0.75}>
          <g opacity={lo * lf}>
            <TexL p={sidePos(g, 'FC')} tex="x" color={GRN} />
            <TexL p={sidePos(g, 'CG')} tex="y" color={GRN} />
            <TexL p={sidePos(g, 'EB')} tex="2x" color={PUR} />
            <TexL p={sidePos(g, 'BF')} tex="2y" color={PUR} />
          </g>
        </Fig>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-match': Match,
  'sol1-legs': Legs,
  'sol1-area': Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): "Only one fits!", the square with the tilted rectangle, a big 9 and a red "?". No letters, no answer, no helper lines.
export const Thumb: React.FC = () => {
  const u = 58;
  const P = (x: number, y: number): Pt => [u * x, u * (9 - y)];
  const sq = [P(0, 9), P(9, 9), P(9, 0), P(0, 0)];
  const rc = [P(3, 9), P(9, 3), P(6, 0), P(0, 6)];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Only one', <span key="f" style={{ color: RED }}>fits!</span>]}>
      <svg viewBox="-100 -30 640 580" style={{ width: '100%', height: '100%' }}>
        <path d={path(sq)} fill={C.card} stroke={INK} strokeWidth={16} strokeLinejoin="round" />
        <path d={path(rc)} fill={AMB} stroke="#5b4513" strokeWidth={16} strokeLinejoin="round" />
        <Lbl p={[-50, 261]} text="9" size={96} />
        <Lbl p={[261, 261]} text="?" color={RED} size={170} />
      </svg>
    </ThumbFrame>
  );
};
