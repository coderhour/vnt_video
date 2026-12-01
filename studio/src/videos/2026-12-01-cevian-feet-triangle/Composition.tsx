import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-cevian-feet-triangle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (screen px = 120 + 3x, 60 + 3y of the bank figure; see verify.py) ----------
const A0: Pt = [390, 150];
const B0: Pt = [150, 750];
const C0: Pt = [930, 750];
const meet = (p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt => {
  const [x1, y1] = p1, [x2, y2] = p2, [x3, y3] = p3, [x4, y4] = p4;
  const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d;
  return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
};
type G = { A: Pt; B: Pt; C: Pt; P: Pt; D: Pt; E: Pt; F: Pt };
/** Areas PAB : PBC : PCA = a : b : c. P has barycentric weights (b, c, a) on A, B, C. */
const mk = (a: number, b: number, c: number): G => {
  const s = a + b + c;
  const P: Pt = [(b * A0[0] + c * B0[0] + a * C0[0]) / s, (b * A0[1] + c * B0[1] + a * C0[1]) / s];
  return { A: A0, B: B0, C: C0, P, D: meet(A0, P, B0, C0), E: meet(B0, P, C0, A0), F: meet(C0, P, A0, B0) };
};
const GM = mk(2, 3, 4);
const GV = mk(1, 2, 3);
const GC = mk(1, 1, 1); // centroid: D, E, F are midpoints

const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const cen = (...p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + t * dx, a[1] + t * dy];
};
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];

const GREEN = C.primary; // corner A
const VIO = C.violet; // corner B
const AMB = C.amber; // corner C
const CORNER = [GREEN, VIO, AMB];
const PT = ['#3c83f6', '#d946ef', '#14b8a6']; // PAB, PBC, PCA
const GREY = '#8a91a0';
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Tri: React.FC<{ pts: Pt[]; fill: string; o: number; stroke?: string; sw?: number; dx?: number; dy?: number }> = ({ pts, fill, o, stroke, sw = 6, dx = 0, dy = 0 }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => `${p[0] + dx} ${p[1] + dy}`).join(' L ')} Z`} fill={fill} fillOpacity={o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeOpacity={Math.min(1, o * 2.5)} />;

const Chip: React.FC<{ p: Pt; text: string; color?: string; o?: number; r?: number; size?: number }> = ({ p, text, color = C.ink, o = 1, r = 36, size = 50 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1]} r={r} fill="#fff" stroke={color} strokeWidth={6} />
      <text x={p[0]} y={p[1] + 2} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len, uy = (q[1] - p[1]) / len;
  const [mx, my] = mid(p, q);
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 16;
        return <line key={i} x1={mx + ux * c - uy * 20} y1={my + uy * c + ux * 20} x2={mx + ux * c + uy * 20} y2={my + uy * c - ux * 20} />;
      })}
    </g>
  );
};

const RightMark: React.FC<{ at: Pt; a: Pt; b: Pt; o: number; s?: number }> = ({ at: t, a, b, o, s = 22 }) => {
  if (o <= 0) return null;
  const n = (p: Pt, q: Pt): Pt => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const d1 = n(t, a), d2 = n(t, b);
  const p1: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const p2: Pt = [p1[0] + d2[0] * s, p1[1] + d2[1] * s];
  const p3: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Dashed height from `from` to the foot on line ab, with a right-angle mark. */
const Height: React.FC<{ from: Pt; a: Pt; b: Pt; o: number; color?: string }> = ({ from, a, b, o, color = C.ink }) => {
  const ft = foot(from, a, b);
  const p = lerp(from, ft, o);
  return (
    <>
      <Seg a={from} b={p} color={color} w={6} dash="14 10" o={o > 0 ? 1 : 0} />
      <RightMark at={ft} a={from} b={Math.abs(a[0] - ft[0]) + Math.abs(a[1] - ft[1]) > 1 ? a : b} o={o > 0.95 ? 1 : 0} />
    </>
  );
};

type FigP = {
  g?: G; tri?: number; lines?: [number, number, number]; lineO?: number; hl?: [number, number, number];
  tints?: [number, number, number]; chips?: [string, string, string]; chipO?: [number, number, number];
  def?: number; defGreen?: number; corners?: [number, number, number]; slide?: number;
  letters?: number; dLabels?: number; pDot?: number; children?: React.ReactNode;
};
const Z3: [number, number, number] = [0, 0, 0];
const O3: [number, number, number] = [1, 1, 1];

/** The main figure. Layers draw in order: P-triangle tints, corners, DEF, cevians, dots, letters, chips, children. */
const Fig: React.FC<FigP> = ({ g = GM, tri = 1, lines = O3, lineO = 1, hl = Z3, tints = Z3, chips, chipO = O3, def = 0, defGreen = 0, corners = Z3, slide = 0, letters = 1, dLabels = 1, pDot = 1, children }) => {
  const { A, B, C: Cc, P, D, E, F } = g;
  const V = [A, B, Cc];
  const S = [D, E, F];
  const dc = cen(D, E, F);
  const cornerPts: Pt[][] = [[A, F, E], [B, D, F], [Cc, E, D]];
  const ptri: Pt[][] = [[A, B, P], [B, Cc, P], [Cc, A, P]];
  const lt = (j: number) => lerp(V[j], S[j], lines[j]);
  return (
    <>
      <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} />
      {ptri.map((t, i) => <Tri key={i} pts={t} fill={PT[i]} o={0.32 * tints[i]} />)}
      {cornerPts.map((t, i) => {
        const c = cen(...t);
        const dir: Pt = [c[0] - dc[0], c[1] - dc[1]];
        const l = Math.hypot(dir[0], dir[1]);
        return <Tri key={i} pts={t} fill={CORNER[i]} o={0.4 * corners[i]} stroke={CORNER[i]} dx={(dir[0] / l) * 46 * slide} dy={(dir[1] / l) * 46 * slide} />;
      })}
      <Tri pts={[D, E, F]} fill={GREY} o={0.4 * def * (1 - defGreen)} stroke={GREY} sw={7} />
      <Tri pts={[D, E, F]} fill={C.green} o={0.5 * defGreen} stroke={C.green} sw={9} />
      {[0, 1, 2].map((j) => <Seg key={j} a={V[j]} b={lt(j)} color={hl[j] > 0 ? C.red : C.ink} w={6 + 8 * hl[j]} o={lineO} />)}
      <Dot p={P} o={pDot * (lines[0] > 0 ? 1 : 1)} />
      {[0, 1, 2].map((j) => lines[j] >= 1 && <Dot key={j} p={S[j]} r={9} o={dLabels} />)}
      <Lbl p={off(A, -52, 0)} text="A" o={letters} />
      <Lbl p={off(B, -46, 40)} text="B" o={letters} />
      <Lbl p={off(Cc, 50, 10)} text="C" o={letters} />
      <Lbl p={off(P, 44, -4)} text="P" o={pDot} />
      <Lbl p={off(D, 0, 56)} text="D" o={dLabels * (lines[0] >= 1 ? 1 : 0)} />
      <Lbl p={off(E, 44, -22)} text="E" o={dLabels * (lines[1] >= 1 ? 1 : 0)} />
      <Lbl p={off(F, -44, 0)} text="F" o={dLabels * (lines[2] >= 1 ? 1 : 0)} />
      {chips && ptri.map((t, i) => <Chip key={i} p={cen(...t)} text={chips[i]} color={PT[i]} o={chipO[i]} />)}
      {children}
    </>
  );
};

const Ratios: React.FC<{ g?: G; o: [number, number, number]; tx: [string, string, string] }> = ({ g = GM, o, tx }) => (
  <>
    <Lbl p={[g.D[0] + 215, 818]} text={`BD : DC = ${tx[0]}`} color={VIO} size={48} o={o[0]} />
    <g opacity={o[1]}>
      <Lbl p={off(g.E, 190, 20)} text="CE : EA" color={AMB} size={48} />
      <Lbl p={off(g.E, 190, 72)} text={tx[1]} color={AMB} size={56} />
    </g>
    <g opacity={o[2]}>
      <Lbl p={off(g.F, -150, -80)} text="AF : FB" color={GREEN} size={48} />
      <Lbl p={off(g.F, -150, -28)} text={tx[2]} color={GREEN} size={56} />
    </g>
  </>
);
const R_MAIN: [string, string, string] = ['1 : 2', '3 : 2', '4 : 3'];
const R_VAR: [string, string, string] = ['1 : 3', '2 : 1', '3 : 2'];

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1000, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 1000, y, w = 880, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '24px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const T = (s: string, size = 46) => <Tex tex={s} size={size} />;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, at(scene, 0, 0.5));
  return (
    <>
      <Stage>
        <Fig chips={['2', '3', '4']} def={1} />
        <Lbl p={[640, 818]} text="BD : DC" color={C.red} size={48} o={ease(f, at(scene, 0, 0.5), 10)} />
        <g opacity={ease(f, at(scene, 0, 0.55), 10)} stroke={C.red} strokeWidth={8} strokeLinecap="round" fill="none">
          <path d="M780 806 L860 806 M840 790 L860 806 L840 822" />
          <path d="M860 834 L780 834 M800 818 L780 834 L800 850" />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1080, top: 240, width: 640, textAlign: 'center', background: C.card, border: `10px solid ${C.red}`, borderRadius: 40, padding: '30px 20px', boxShadow: '0 12px 40px rgba(239,67,67,0.18)', ...s }}>
        <div style={{ fontSize: 230, fontWeight: 900, color: C.red, lineHeight: 1 }}>20?</div>
      </div>
    </>
  );
};

const CH = ['14', '15', '16', '18', '20'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lp = (j: number) => ease(f, at(scene, 2, 0.05 + 0.27 * j), 22);
  const lines: [number, number, number] = [lp(0), lp(1), lp(2)];
  const pr = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.9));
  const tn = ease(f, at(scene, 1, 0.25), 14);
  const ch = ease(f, at(scene, 1, 0.55), 10);
  const defp = ease(f, at(scene, 3, 0.65), 12);
  return (
    <>
      <Card y={140} start={0} size={42}>
        Point {T('P', 44)} is inside triangle {T('ABC', 44)}. The areas of {T('PAB', 44)}, {T('PBC', 44)} and {T('PCA', 44)} are in the{' '}
        <Mark on={at(scene, 1, 0.45)}>ratio {T('2:3:4', 44)}</Mark>. Lines {T('AP', 44)}, {T('BP', 44)}, {T('CP', 44)} meet the opposite sides at {T('D', 44)}, {T('E', 44)}, {T('F', 44)}. If{' '}
        <Mark on={at(scene, 3, 0.45)}>{T('[ABC]=70', 44)}</Mark>, what is <Mark on={at(scene, 3, 0.75)}>{T('[DEF]', 44)}</Mark>?
      </Card>
      <Choices x={1000} y={640} start={(i) => 30 + i * 8} items={CH} />
      <Pill x={1060} y={730} color={C.violet} style={fadeUp(f, at(scene, 3, 0.4))}>Area 70</Pill>
      <Stage>
        <Fig tri={ease(f, 6, 26)} lines={lines} tints={[tn, tn, tn]} chips={['2', '3', '4']} chipO={[ch, ch, ch]} def={defp} pDot={ease(f, 20, 6)}>
          {pr > 0 && <circle cx={GM.P[0]} cy={GM.P[1]} r={26 + 12 * pr} fill="none" stroke={C.red} strokeWidth={7} opacity={pr} />}
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <Pill x={1000} y={200} color={C.primary} style={fadeUp(f, at(scene, 0, 0.25))}>parts 2 : 3 : 4</Pill>
      <Pill x={1000} y={320} color={C.violet} style={fadeUp(f, at(scene, 0, 0.6))}>total 70</Pill>
      <div style={{ position: 'absolute', left: 1000, top: 470, ...fadeUp(f, at(scene, 1, 0.2)) }}>
        <Tex tex={'\\text{Find } [DEF]'} size={72} color={C.green} />
      </div>
      <Stage>
        <Fig chips={['2', '3', '4']} def={0.4 + 0.6 * glow} defGreen={0.0}>
          {glow > 0 && <path d={`M ${GM.D.join(' ')} L ${GM.E.join(' ')} L ${GM.F.join(' ')} Z`} fill="none" stroke={C.green} strokeWidth={6 + 8 * pulse(f, at(scene, 1, 0.2), at(scene, 1, 0.8))} opacity={glow} />}
        </Fig>
      </Stage>
    </>
  );
};

const makePause = (prompt: React.ReactNode, g: G, chips: [string, string, string], ratios?: [string, string, string]): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={g} chips={chips} def={1} />
        {ratios && <Ratios g={g} o={O3} tx={ratios} />}
      </Stage>
      <Text x={1440} y={110} w={800} size={50} align="center" style={fadeUp(f, 6)}>{prompt}</Text>
      <Countdown scene={scene} seconds={5} x={1440} y={590} tick={TICK} />
    </>
  );
};

const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cn = ease(f, at(scene, 0, 0.2), 14);
  const sl = ease(f, at(scene, 0, 0.35), 14) * (1 - ease(f, at(scene, 0, 0.8), 14));
  const q = ease(f, at(scene, 2, 0.3), 10);
  const g = GM;
  return (
    <>
      <Eq y={240} start={at(scene, 1, 0.2)} size={56} tex={'[DEF]=70-\\text{(the 3 corners)}'} />
      <Eq y={350} start={at(scene, 1, 0.55)} size={50} tex={`\\text{corners}=${cl(GREEN, '\\text{A}')}+${cl(VIO, '\\text{B}')}+${cl(AMB, '\\text{C}')}`} />
      <Stage>
        <Fig chips={['2', '3', '4']} chipO={[0.0, 0, 0]} corners={[cn, cn, cn]} slide={sl} def={1}>
          <Lbl p={off(g.D, 62, 56)} text="?" color={C.red} o={q} />
          <Lbl p={off(g.E, 90, -22)} text="?" color={C.red} o={q} />
          <Lbl p={off(g.F, -92, 0)} text="?" color={C.red} o={q} />
        </Fig>
      </Stage>
    </>
  );
};

const Lemma: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GM;
  const { A, B, C: Cc, P, D } = g;
  const c = (i: number, t = 0) => at(scene, i, t);
  const abd = ease(f, c(0, 0.25), 14);
  const hA = ease(f, c(0, 0.5), 20);
  const small = ease(f, c(2, 0.25), 14) * (1 - ease(f, c(3, 0.3), 14));
  const hP = ease(f, c(2, 0.5), 20);
  const rest = ease(f, c(3, 0.3), 14);
  const ticks = ease(f, c(5, 0.5), 10);
  return (
    <>
      <Eq y={170} start={c(1, 0.3)} size={50} tex={'[ABD]:[ACD]=BD:DC'} />
      <Eq y={270} start={c(2, 0.5)} size={50} tex={'[PBD]:[PCD]=BD:DC'} />
      <Eq y={400} start={c(3, 0.35)} size={50} tex={'[ABD]-[PBD]=[PAB]'} />
      <Eq y={490} start={c(3, 0.6)} size={50} tex={'[ACD]-[PCD]=[PCA]'} />
      <Eq y={620} start={c(5, 0.35)} size={56} color={C.green} tex={'BD:DC=2:4=1:2'} />
      <Stage>
        <Fig lines={[1, 0, 0]} lineO={1} dLabels={1} pDot={ease(f, 0, 4)}>
          <Tri pts={[A, B, D]} fill={VIO} o={0.28 * abd} />
          <Tri pts={[A, Cc, D]} fill={AMB} o={0.28 * abd} />
          <Tri pts={[P, B, D]} fill={VIO} o={0.55 * small} />
          <Tri pts={[P, Cc, D]} fill={AMB} o={0.55 * small} />
          <Tri pts={[A, B, P]} fill={PT[0]} o={0.45 * rest} />
          <Tri pts={[Cc, A, P]} fill={PT[2]} o={0.45 * rest} />
          <Height from={A} a={B} b={Cc} o={hA} />
          <Height from={P} a={B} b={Cc} o={hP} color={C.red} />
          <Lbl p={off(A, -34, 110)} text="h" color={C.ink} o={hA} />
          <Chip p={cen(A, B, P)} text="2" color={PT[0]} o={ease(f, c(4, 0.4), 10)} />
          <Chip p={cen(Cc, A, P)} text="4" color={PT[2]} o={ease(f, c(4, 0.7), 10)} />
          <Ticks p={B} q={D} n={1} color={C.green} o={ticks} />
          <Ticks p={D} q={Cc} n={2} color={C.green} o={ticks} />
        </Fig>
      </Stage>
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const s1 = ease(f, c(1, 0.1), 12) * (1 - ease(f, c(2, 0.05), 12));
  const s2 = ease(f, c(2, 0.1), 12);
  const t0 = ease(f, c(0, 0.3), 12) * (1 - ease(f, c(1, 0.05), 10)) * 0.8;
  const tints: [number, number, number] = [Math.max(t0, s1), Math.max(t0, s1, s2), Math.max(t0, s2)];
  const chipO: [number, number, number] = [1, 1, 1];
  return (
    <>
      <Card y={150} start={c(0, 0.15)} size={44}>Each line splits its side like the <b>two areas</b> on either side of it.</Card>
      <Eq y={400} start={c(0, 0.8)} size={48} tex={'BD:DC=[PAB]:[PCA]=1:2'} color={C.ink} />
      <Eq y={510} start={c(1, 0.45)} size={48} tex={'CE:EA=[PBC]:[PAB]=3:2'} />
      <Eq y={620} start={c(2, 0.45)} size={48} tex={'AF:FB=[PCA]:[PBC]=4:3'} />
      <Stage>
        <Fig chips={['2', '3', '4']} chipO={chipO} tints={tints} hl={[0, s1, s2]}>
          <Ratios o={[1, ease(f, c(1, 0.5), 10), ease(f, c(2, 0.5), 10)]} tx={R_MAIN} />
        </Fig>
      </Stage>
    </>
  );
};

const CornerA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, E, F } = GM;
  const afe = ease(f, c(0, 0.3), 14);
  const abe = ease(f, c(1, 0.35), 14);
  const hB = ease(f, c(2, 0.2), 20);
  const hE = ease(f, c(4, 0.15), 20);
  return (
    <>
      <Eq y={170} start={c(1, 0.6)} size={54} tex={'AE=\\dfrac{2}{5}\\,AC'} />
      <Eq y={300} start={c(2, 0.7)} size={54} tex={'[ABE]=\\dfrac{2}{5}\\times70=28'} />
      <Eq y={430} start={c(3, 0.5)} size={54} tex={'AF=\\dfrac{4}{7}\\,AB'} />
      <Eq y={570} start={c(4, 0.7)} size={56} color={C.green} tex={'[AFE]=\\dfrac{4}{7}\\times28=16'} />
      <Stage>
        <Fig lineO={0.55} chipO={Z3}>
          <Tri pts={[A, B, E]} fill={VIO} o={0.2 * abe} />
          <Tri pts={[A, F, E]} fill={GREEN} o={0.5 * afe} stroke={GREEN} />
          <Ratios o={[1, 1, 1]} tx={R_MAIN} />
          <Height from={B} a={A} b={Cc} o={hB} color={C.primary} />
          <Height from={E} a={A} b={B} o={hE} color={C.red} />
          <Chip p={cen(A, F, E)} text="16" color={GREEN} o={ease(f, c(4, 0.85), 10)} />
        </Fig>
      </Stage>
    </>
  );
};

const Others: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E, F } = GM;
  const cb = ease(f, c(0, 0.2), 14);
  const cc = ease(f, c(2, 0.15), 14);
  return (
    <>
      <Eq y={170} start={c(0, 0.5)} size={50} tex={'BF=\\dfrac{3}{7}\\,BA,\\ BD=\\dfrac{1}{3}\\,BC'} />
      <Eq y={310} start={c(1, 0.4)} size={54} color={C.green} tex={'[BDF]=\\dfrac{3}{7}\\times\\dfrac{1}{3}\\times70=10'} />
      <Eq y={470} start={c(2, 0.3)} size={50} tex={'CD=\\dfrac{2}{3}\\,CB,\\ CE=\\dfrac{3}{5}\\,CA'} />
      <Eq y={610} start={c(2, 0.75)} size={54} color={C.green} tex={'[CED]=\\dfrac{2}{3}\\times\\dfrac{3}{5}\\times70=28'} />
      <Stage>
        <Fig lineO={0.55} corners={[1, cb, cc]} chipO={Z3}>
          <Ratios o={[1, 1, 1]} tx={R_MAIN} />
          <Chip p={cen(A, F, E)} text="16" color={GREEN} />
          <Chip p={cen(B, D, F)} text="10" color={VIO} o={ease(f, c(1, 0.6), 10)} />
          <Chip p={cen(Cc, E, D)} text="28" color={AMB} o={ease(f, c(2, 0.8), 10)} />
        </Fig>
      </Stage>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E, F } = GM;
  const gr = ease(f, c(1, 0.97), 12);
  return (
    <>
      <Eq y={200} start={c(0, 0.5)} size={58} tex={`${cl(GREEN, '16')}+${cl(VIO, '10')}+${cl(AMB, '28')}=54`} />
      <Eq y={330} start={c(1, 0.5)} size={62} color={C.green} tex={'70-54=16'} />
      <Pill x={1000} y={640} color={C.green} style={{ ...fadeUp(f, c(1, 0.97)), fontSize: 52 }}>Choice C</Pill>
      <Answer x={1620} y={450} value="16" start={c(1, 0.97)} chime={CHIME} />
      <Stage>
        <Fig lineO={0.55} corners={[1, 1, 1]} def={1} defGreen={gr} chipO={Z3}>
          <Ratios o={[1, 1, 1]} tx={R_MAIN} />
          <Chip p={cen(A, F, E)} text="16" color={GREEN} />
          <Chip p={cen(B, D, F)} text="10" color={VIO} />
          <Chip p={cen(Cc, E, D)} text="28" color={AMB} />
          <Chip p={off(cen(D, E, F), 8, 100)} text="16" color={C.green} o={gr} />
        </Fig>
      </Stage>
    </>
  );
};

const Fractions: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const bx = ease(f, c(4, 0.15), 10) > 0.5;
  const b = (n: string) => (bx ? `{\\color{#ef4343}\\mathbf{${n}}}` : n);
  return (
    <>
      <Eq y={170} start={c(0, 0.4)} size={52} tex={'\\text{each corner} = \\text{a fraction of } 70'} color={C.muted} />
      <Eq y={250} start={c(1, 0.5)} size={52} tex={`${cl(GREEN, 'A')}:\\ \\dfrac{4}{${b('7')}}\\times\\dfrac{2}{${b('5')}}`} />
      <Eq y={400} start={c(2, 0.5)} size={52} tex={`${cl(VIO, 'B')}:\\ \\dfrac{3}{${b('7')}}\\times\\dfrac{2}{${b('6')}}`} />
      <Eq y={550} start={c(3, 0.5)} size={52} tex={`${cl(AMB, 'C')}:\\ \\dfrac{4}{${b('6')}}\\times\\dfrac{3}{${b('5')}}`} />
      <Eq x={1040} y={700} start={c(4, 0.4)} size={46} tex={'5=2+3,\\ 6=2+4,\\ 7=3+4'} color={C.violet} />
      <Stage>
        <Fig lineO={0.6} chips={['2', '3', '4']} corners={[0.8, 0.8, 0.8]} def={1} />
      </Stage>
    </>
  );
};

const Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const o3 = c(3, 0.05);
  const pop2 = 1 + 0.08 * pulse(f, c(2, 0.5), c(2, 0.8));
  return (
    <>
      <Eq y={190} start={c(0, 0.55)} out={o3} size={54} tex={`${cl(GREEN, '\\dfrac{48}{210}')},\\ ${cl(VIO, '\\dfrac{30}{210}')},\\ ${cl(AMB, '\\dfrac{84}{210}')}`} />
      <Eq y={335} start={c(1, 0.2)} out={o3} size={52} tex={'48+30+84=162'} />
      <Eq y={410} start={c(1, 0.6)} out={o3} size={52} tex={'210-162=48'} />
      <div style={{ position: 'absolute', left: 1000, top: 490, opacity: 1 - ease(f, o3, 8), transform: `scale(${pop2})`, transformOrigin: 'left center' }}>
        <Eq y={0} x={0} start={c(2, 0.5)} size={56} color={C.green} tex={'48=2\\times2\\times3\\times4'} />
      </div>
      <Card y={170} start={o3 + 6} size={40}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={'\\dfrac{[DEF]}{[ABC]}=\\dfrac{2xyz}{(x+y)(y+z)(z+x)}'} size={50} /></div>
        <div style={{ marginTop: 8 }}>{T('x,\\ y,\\ z=2,\\ 3,\\ 4', 50)}</div>
      </Card>
      <Pill x={1000} y={560} color={C.violet} style={fadeUp(f, c(4, 0.3))}>works for any point inside</Pill>
      <Eq x={1040} y={660} start={c(5, 0.5)} size={56} color={C.green} tex={'\\dfrac{48}{210}\\times70=16'} />
      <Stage>
        <Fig lineO={0.6} chips={['2', '3', '4']} def={1} defGreen={ease(f, c(5, 0.7), 10)} />
      </Stage>
    </>
  );
};

const Check2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = GC;
  const { A, B, C: Cc, D, E, F } = g;
  const cor = ease(f, c(1, 0.25), 14);
  return (
    <>
      <Eq y={190} start={c(0, 0.5)} size={54} tex={'\\dfrac{2\\cdot1\\cdot1\\cdot1}{2\\cdot2\\cdot2}=\\dfrac{2}{8}=\\dfrac{1}{4}'} />
      <Card y={380} start={c(1, 0.35)} size={44}>The midpoint triangle: <b>4 equal copies</b> of the same small triangle.</Card>
      <Check x={1000} y={600} start={c(2, 0.5)}>Pick it to check, or when time is short</Check>
      <Stage>
        <Fig g={g} chips={['1', '1', '1']} chipO={[1 - cor, 1 - cor, 1 - cor]} lineO={0.7} def={cor} corners={[cor * 0.6, cor * 0.6, cor * 0.6]} pDot={1} />
      </Stage>
    </>
  );
};

const TrapCard: React.FC<{ y?: number; start: number; out?: number; title: string; children: React.ReactNode }> = ({ y = 150, start, out, title, children }) => (
  <Card y={y} start={start} out={out} border={C.red} size={44}>
    <div style={{ color: C.red, fontSize: 50, fontWeight: 900, marginBottom: 8 }}>{title}</div>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = GM;
  const { A, B, C: Cc, D, E, F, P } = g;
  const e = ease(f, c(0, 0.3), 10) * (1 - ease(f, c(3, 0.05), 10));
  const fix = ease(f, c(2, 0.3), 12) * (1 - ease(f, c(3, 0.05), 10));
  const mids = ease(f, c(4, 0.3), 12) * (1 - ease(f, c(5, 0.05), 10));
  const midPts = [mid(B, Cc), mid(Cc, A), mid(A, B)];
  return (
    <>
      <TrapCard start={c(0, 0.2)} out={c(3, 0.05)} title="Choice E: 20">
        <div>{T('BD:DC\\ \\text{flipped to}\\ 2:1', 46)}</div>
      </TrapCard>
      <Eq y={380} start={c(1, 0.3)} out={c(3, 0.05)} size={52} color={C.red} tex={'16+20+14=50'} />
      <Eq y={470} start={c(1, 0.7)} out={c(3, 0.05)} size={56} color={C.red} tex={'70-50=20\\ \\times'} />
      <div style={{ opacity: 1 - ease(f, c(3, 0.05), 10) }}><Check x={1000} y={610} start={c(2, 0.5)}>[PAB] = 2 is on B's side: BD is short</Check></div>
      <TrapCard start={c(3, 0.3)} out={c(5, 0.05)} title="Choice D: 18">
        <div>{T('70\\div4=17.5\\approx18', 50)}</div>
      </TrapCard>
      <Card y={380} start={c(4, 0.3)} out={c(5, 0.05)} size={44}>Areas 2, 3, 4 are not equal, so D, E, F are <b>not midpoints</b>.</Card>
      <TrapCard start={c(5, 0.2)} title="Choices A and B: 14, 15">
        <div>{T('70-56=14', 52)}</div>
        <div>{T('70-55=15', 52)}</div>
        <div style={{ color: C.green }}>{T('\\text{but the corners are } 54', 46)}</div>
      </TrapCard>
      <Stage>
        <Fig chips={['2', '3', '4']} def={1} lineO={0.7}>
          <Seg a={B} b={D} color={C.green} w={16} o={fix} />
          <Tri pts={[A, B, P]} fill={PT[0]} o={0.35 * fix} />
          {midPts.map((m, i) => <circle key={i} cx={m[0]} cy={m[1]} r={15} fill="#fff" stroke={C.red} strokeWidth={6} opacity={mids} />)}
          <Lbl p={off(mid(B, Cc), 0, 56)} text="mid" color={C.red} size={44} o={mids} />
        </Fig>
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={920} w={960} y={170} start={c(0, 0.4)} size={46}>Same setup, but now<br /><span style={{ whiteSpace: 'nowrap' }}><Mark on={c(0, 0.7)}>{T('[PAB]:[PBC]:[PCA]=1:2:3', 48)}</Mark></span></Card>
      <Pill x={1000} y={400} color={C.violet} style={fadeUp(f, c(1, 0.2))}>Area 60</Pill>
      <Eq y={520} start={c(1, 0.6)} size={72} color={C.green} tex={'[DEF]=\\ ?'} />
      <Stage>
        <Fig g={GV} chips={['1', '2', '3']} def={1} />
      </Stage>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, D, E, F } = GV;
  const cn = ease(f, c(1, 0.3), 14);
  const gr = ease(f, c(2, 0.93), 12);
  return (
    <>
      <Eq y={85} start={c(1, 0.3)} size={48} tex={`${cl(GREEN, '\\dfrac{3}{5}\\cdot\\dfrac{1}{3}\\cdot60=12')}`} />
      <Eq y={210} start={c(1, 0.45)} size={48} tex={`${cl(VIO, '\\dfrac{2}{5}\\cdot\\dfrac{1}{4}\\cdot60=6')}`} />
      <Eq y={335} start={c(1, 0.6)} size={48} tex={`${cl(AMB, '\\dfrac{3}{4}\\cdot\\dfrac{2}{3}\\cdot60=30')}`} />
      <Eq y={470} start={c(1, 0.8)} size={54} tex={`${cl(GREEN, '12')}+${cl(VIO, '6')}+${cl(AMB, '30')}=48`} />
      <Eq x={1500} y={470} start={c(2, 0.45)} size={54} color={C.green} tex={'60-48=12'} />
      <Answer x={1680} y={215} value="12" start={c(2, 0.93)} chime={CHIME} />
      <Eq x={1040} y={590} start={c(3, 0.3)} size={50} tex={'\\dfrac{2\\cdot1\\cdot2\\cdot3}{3\\cdot5\\cdot4}=\\dfrac{12}{60}=\\dfrac{1}{5}'} />
      <Eq x={1040} y={725} start={c(3, 0.8)} size={54} color={C.green} tex={'\\dfrac{1}{5}\\times60=12'} />
      <Stage>
        <Fig g={GV} lineO={0.6} corners={[cn, cn, cn]} def={1} defGreen={gr} chipO={Z3}>
          <Ratios g={GV} o={[ease(f, c(0, 0.25), 10), ease(f, c(0, 0.5), 10), ease(f, c(0, 0.75), 10)]} tx={R_VAR} />
          <Chip p={cen(A, F, E)} text="12" color={GREEN} o={cn} />
          <Chip p={cen(B, D, F)} text="6" color={VIO} o={cn} />
          <Chip p={cen(Cc, E, D)} text="30" color={AMB} o={cn} />
          <Chip p={cen(D, E, F)} text="12" color={C.green} o={gr} />
        </Fig>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const steps = ['area ratios', 'side ratios', 'subtract the corners'];
  return (
    <>
      <Card y={250} start={c(0, 0.2)} size={46}>
        <div style={{ color: C.primary, fontWeight: 900, marginBottom: 12 }}>Key idea</div>
        {steps.map((s, i) => (
          <div key={s} style={{ opacity: ease(f, c(0, 0.25 + i * 0.25), 10), marginTop: 6 }}>
            {i > 0 && <span style={{ color: C.violet }}>↓ </span>}{s}
          </div>
        ))}
      </Card>
      <Stage>
        <Fig chips={['2', '3', '4']} def={1} defGreen={1} lineO={0.6} />
      </Stage>
      <SignOff start={c(1, 0.1)} text="Now go solve the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Area 70, parts 2 : 3 : 4. Find [DEF]!', GM, ['2', '3', '4']),
  'sol1-plan': Plan,
  'sol1-lemma': Lemma,
  'sol1-rule': Rule,
  'sol1-cornerA': CornerA,
  'sol1-others': Others,
  'sol1-answer': Answer1,
  'sol2-fractions': Fractions,
  'sol2-pattern': Pattern,
  'sol2-check': Check2,
  traps: Traps,
  variant: Variant,
  try2: makePause('Parts 1 : 2 : 3, area 60. Find [DEF]!', GV, ['1', '2', '3']),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the figure with the three lines through P, no answer.
export const Thumb: React.FC = () => {
  const g = GM;
  const dc = cen(g.D, g.E, g.F);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: C.red }}>20?</span>]}>
      <svg viewBox="140 110 880 720" style={{ width: '100%', height: '100%' }}>
        <Fig chips={['2', '3', '4']} def={1} letters={1} dLabels={0} pDot={0} lineO={1}>
          <Lbl p={off(dc, 8, 50)} text="?" color={C.red} size={110} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
