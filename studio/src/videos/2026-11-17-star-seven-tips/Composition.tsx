import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-17-star-seven-tips';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const GRN_D = '#0a9e68';
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const win = (f: number, a: number, b?: number) => F(f, a, 8) * (b === undefined ? 1 : 1 - F(f, b, 8));
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------------------------------------------------------------- geometry
const CX = 524;
const CY = 462;
const R = 303;
const TS = 0.86;
const T = ([x, y]: Pt): Pt => [CX + (x - 524) * TS, CY + (y - 454) * TS];
const P7: Pt[] = ([[524, 102], [254, 228], [187, 557], [381, 776], [700, 759], [872, 503], [801, 237]] as Pt[]).map(T);
const P8: Pt[] = ([[524, 102], [298, 184], [172, 442], [262, 690], [493, 805], [786, 690], [875, 485], [794, 228]] as Pt[]).map(T);
const TH7 = P7.map((p) => Math.atan2(p[1] - CY, p[0] - CX));

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const walkIdx = (n: number, k: number, j: number) => (j * k) % n;
const polar = (th: number, r: number): Pt => [CX + r * Math.cos(th), CY + r * Math.sin(th)];

/** Circle arc (screen coords) from point i forward (increasing index = counterclockwise on screen) to point j, at radius r. */
const arcPts = (P: Pt[], i: number, j: number, r = R): Pt[] => {
  const th = (q: Pt) => Math.atan2(q[1] - CY, q[0] - CX);
  const n = P.length;
  const a = th(P[i % n]);
  let d = a - th(P[j % n]);
  while (d < 0) d += 2 * Math.PI;
  while (d >= 2 * Math.PI) d -= 2 * Math.PI;
  return range(61).map((s) => polar(a - (d * s) / 60, r));
};
const pathOf = (ps: Pt[], upto = 1) => {
  const n = Math.max(1, Math.round((ps.length - 1) * upto));
  return `M ${ps.slice(0, n + 1).map((p) => p.join(' ')).join(' L ')}`;
};
const wedgePath = (V: Pt, a1: number, a2: number, r: number) => {
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const p1: Pt = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)];
  const p2: Pt = [V[0] + r * Math.cos(a2), V[1] + r * Math.sin(a2)];
  return `M ${V[0]} ${V[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`;
};
const dirAng = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const nb = (n: number, i: number, k: number) => (((i + k) % n) + n) % n;

// ---------------------------------------------------------------- figure pieces
const CircleBase: React.FC<{ o?: number }> = ({ o = 1 }) => <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.line} strokeWidth={5} opacity={o} />;

const Chords: React.FC<{ P: Pt[]; k: number; draw?: number; color?: string; w?: number; o?: number }> = ({ P, k, draw, color = C.ink, w = 6, o = 1 }) => {
  const n = P.length;
  const d = draw ?? n;
  return (
    <g opacity={o}>
      {range(n).map((j) => {
        const p = Math.max(0, Math.min(1, d - j));
        if (p <= 0) return null;
        const a = P[walkIdx(n, k, j)];
        const b = lerp(a, P[walkIdx(n, k, j + 1)], p);
        return <line key={j} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 9, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Dots: React.FC<{ P: Pt[]; r?: number; start?: (i: number) => number; color?: string; hi?: number }> = ({ P, r = 11, start, color = C.ink, hi = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {P.map((p, i) => {
        const s = start ? pop(f, start(i)) : 1;
        return s > 0 ? <circle key={i} cx={p[0]} cy={p[1]} r={(r + hi * 7) * s} fill={hi > 0.3 ? GRN : color} /> : null;
      })}
    </g>
  );
};

const Wedge: React.FC<{ P: Pt[]; k: number; i: number; r?: number; color?: string; o?: number; stroke?: boolean }> = ({ P, k, i, r = 46, color = GRN, o = 0.45, stroke = true }) => {
  if (o <= 0) return null;
  const n = P.length;
  const V = P[i];
  const d = wedgePath(V, dirAng(V, P[nb(n, i, -k)]), dirAng(V, P[nb(n, i, k)]), r);
  return <path d={d} fill={color} fillOpacity={o} stroke={stroke ? color : 'none'} strokeWidth={3} strokeOpacity={Math.min(1, o * 2)} strokeLinejoin="round" />;
};

/** Turn wedge at point i (walking forward): between the way the ant was heading and the way it goes next. */
const TurnWedge: React.FC<{ P: Pt[]; k: number; i: number; r?: number; o?: number }> = ({ P, k, i, r = 56, o = 0.5 }) => {
  if (o <= 0) return null;
  const n = P.length;
  const V = P[i];
  const A = P[nb(n, i, -k)];
  const d = wedgePath(V, dirAng(A, V), dirAng(V, P[nb(n, i, k)]), r);
  return <path d={d} fill={VIO} fillOpacity={o} stroke={VIO} strokeWidth={3} strokeOpacity={Math.min(1, o * 2)} strokeLinejoin="round" />;
};

const SvgText: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; weight?: number }> = ({ p, text, color = C.ink, size = 52, o = 1, weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const labelPos = (i: number, P = P7, extra = 62): Pt => (i === 0 ? [P[0][0] + 70, P[0][1] - 24] : polar(Math.atan2(P[i][1] - CY, P[i][0] - CX), R + extra));

const Ant: React.FC<{ p: Pt; ang: number; o?: number; s?: number }> = ({ p, ang, o = 1, s = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${deg(ang)}) scale(${s})`} opacity={o}>
      <circle r={22} fill={AMB} stroke="#fff" strokeWidth={5} />
      <path d="M 32 0 L 12 -13 L 12 13 Z" fill={AMB} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
    </g>
  );

/** Ant position and heading after s chords of the walk. */
const antAt = (P: Pt[], k: number, s: number): { p: Pt; ang: number } => {
  const n = P.length;
  const j = Math.min(n - 1, Math.max(0, Math.floor(s)));
  const a = P[walkIdx(n, k, j)];
  const b = P[walkIdx(n, k, j + 1)];
  return { p: lerp(a, b, Math.max(0, Math.min(1, s - j))), ang: dirAng(a, b) };
};

// ---------------------------------------------------------------- right-panel pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x, y, start, end, size = 50, color = C.ink, weight = 800, w = 860, align = 'left', children,
}) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; strike?: number; box?: boolean }> = ({
  x, y, start, end, tex, size = 56, color = C.ink, strike, box,
}) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  const sp = strike === undefined ? 0 : F(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }) }}>
      <Tex tex={tex} size={size} color={color} />
      {sp > 0 && <div style={{ position: 'absolute', left: -10, top: '50%', width: `calc(${sp * 100}% + 20px)`, height: 10, marginTop: -5, borderRadius: 5, background: RED, opacity: 0.9 }} />}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; letter: string; value: string; color: string }> = ({ x, y, start, end, letter, value, color }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.9 + 0.1 * o})`, transformOrigin: 'left center', background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {letter} · {value}
    </div>
  );
};

const CHOICES = ['180°', '360°', '540°', '720°', '900°'];
/** Answer choices as chips. `hlAt(i)` = frame where chip i is read aloud; `win` = index lit green from frame `winAt`. */
const ChoiceChips: React.FC<{ x: number; y: number; w: number; start: number; hlAt?: (i: number) => number; win?: number; winAt?: number; items?: string[]; size?: number }> = ({
  x, y, w, start, hlAt, win: wi, winAt = 0, items = CHOICES, size = 48,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {items.map((c, i) => {
        const w2 = wi === i ? F(f, winAt, 10) : 0;
        const read = hlAt ? 1 - F(f, hlAt(i) + 30, 10) : 0;
        const hl = Math.max(w2, hlAt ? F(f, hlAt(i), 6) * read : 0);
        const dim = wi !== undefined && wi !== i ? F(f, winAt, 10) * 0.55 : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 5, 10), opacity: F(f, start + i * 5, 10) * (1 - dim), background: wi === i && w2 > 0.5 ? C.green : C.card, color: wi === i && w2 > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 20px', fontSize: size, fontWeight: 800, boxShadow: `0 4px 14px rgba(30,40,80,0.07), 0 0 0 ${hl * 6}px ${wi === i && w2 > 0.5 ? C.green : GRN}` }}>
            <span style={{ color: wi === i && w2 > 0.5 ? '#fff' : C.muted, fontSize: 40, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QuestionCard: React.FC<{ x: number; y: number; w: number; start: number; hl?: number[]; size?: number }> = ({ x, y, w, start, hl = [], size = 46 }) => {
  const f = useCurrentFrame();
  const mk = (i: number, text: string) => (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${F(f, hl[i] ?? 1e9, 16) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' }}>{text}</span>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '28px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {mk(0, 'Seven points are placed unevenly around a circle.')} {mk(1, 'Each point is joined to the two points that are two steps away from it, making the star shown.')} {mk(2, 'What is the sum of the seven tip angles?')}
    </div>
  );
};

const Say: React.FC<{ scene: Scene; line: number; offset?: number }> = () => null;
void Say;

// ---------------------------------------------------------------- scenes
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = Math.max(0, Math.min(1, (f - 6) / (scene.lines[0].frames - 18)));
  const A = [8, -7, 9, -8, 7, -9, 8];
  const M = [1, 2, 1, 2, 3, 1, 2];
  const P = P7.map((_, i) => polar(TH7[i] + rad(A[i] * Math.sin(M[i] * Math.PI * u)), R));
  return (
    <>
      <Stage>
        <CircleBase />
        {range(7).map((i) => <Wedge key={i} P={P} k={2} i={i} />)}
        <Chords P={P} k={2} />
        <Dots P={P} />
      </Stage>
      <Tx x={1440} y={410} start={at(scene, 0, 0.45)} size={56} weight={900} w={900} align="center" color={GRN_D}>
        Tips added up: always the same
      </Tx>
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hlp = F(f, at(scene, 1, 0.1), 6) * (1 - F(f, at(scene, 1, 0.9), 8));
  const l2 = F(f, at(scene, 2, 0.35), 8) * (1 - F(f, at(scene, 3, 0), 8));
  const l3 = F(f, at(scene, 3, 0.2), 8) * (1 - F(f, at(scene, 4, 0), 8));
  return (
    <>
      <Stage>
        <CircleBase />
        {range(7).map((i) => <Wedge key={i} P={P7} k={2} i={i} o={0.3 + 0.35 * l3} />)}
        <Chords P={P7} k={2} />
        <Seg a={P7[0]} b={P7[2]} color={GRN} w={12} o={l2} />
        <Seg a={P7[0]} b={P7[5]} color={GRN} w={12} o={l2} />
        <Dots P={P7} hi={hlp} />
      </Stage>
      <QuestionCard x={990} y={140} w={890} start={4} hl={[at(scene, 1, 0.05), at(scene, 2, 0.1), at(scene, 3, 0.1)]} />
      <ChoiceChips x={990} y={600} w={890} start={8} hlAt={(i) => at(scene, 4, 0.28 + i * 0.12)} />
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = F(f, at(scene, 0, 0.25), 12);
  const all = F(f, at(scene, 1, 0), 14);
  return (
    <>
      <Stage>
        <CircleBase />
        {range(7).map((i) => <Wedge key={i} P={P7} k={2} i={i} o={i === 0 ? 0.35 + 0.35 * a0 : 0.4 * all} r={i === 0 ? 46 + 22 * a0 * (1 - all) : 46} />)}
        <Chords P={P7} k={2} />
        <Dots P={P7} />
        {a0 > 0 && <circle cx={P7[0][0]} cy={P7[0][1]} r={60} fill="none" stroke={GRN} strokeWidth={7} opacity={a0 * (1 - all)} />}
      </Stage>
      <Tx x={1030} y={230} start={at(scene, 0, 0.3)} end={at(scene, 1, 0)} size={54} weight={900}>
        A <span style={{ color: GRN_D }}>tip</span> is a sharp point of the star. Its angle is the narrow corner there.
      </Tx>
      <Tx x={1030} y={230} start={at(scene, 1, 0.2)} size={54} weight={900}>
        Different sizes, but we want their total.
      </Tx>
      <Eq x={1030} y={460} start={at(scene, 1, 0.55)} tex={`\\text{all the tips added up} = \\,?`} size={56} box />
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <CircleBase />
      {range(7).map((i) => <Wedge key={i} P={P7} k={2} i={i} o={0.35} />)}
      <Chords P={P7} k={2} />
      <Dots P={P7} />
    </Stage>
    <Tx x={1440} y={120} start={4} size={52} weight={800} w={820} align="center">
      What is the sum of the seven tip angles?
    </Tx>
    <Countdown scene={scene} seconds={5} x={1440} y={610} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- solution 1
const ORDER = [1, 3, 5, 7, 2, 4, 6, 1];
const CROSS: Pt = (() => {
  // crossing of chord 1-3 (index 0-2) with chord 7-2 (index 6-1)
  const [p1, p2, p3, p4] = [P7[0], P7[2], P7[6], P7[1]];
  const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
  const t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
  return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
})();

export const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L1: ant walks one lap of seven chords
  const w0 = at(scene, 1, 0.12);
  const w1 = at(scene, 1, 0.92);
  const walk = Math.max(0, Math.min(7, ((f - w0) / (w1 - w0)) * 7));
  const walkOn = f >= w0 ? 1 : 0;
  const ant = antAt(P7, 2, walk);
  const antO = F(f, w0 - 4, 6) * (1 - F(f, at(scene, 2, 0.0), 8) * 0) * (1 - F(f, at(scene, 3, 0.05), 8));
  // L3: pips + hop marker
  const h0 = at(scene, 3, 0.1);
  const h1 = at(scene, 3, 0.8);
  const hop = Math.max(0, Math.min(7, ((f - h0) / (h1 - h0)) * 7));
  const ant3 = antAt(P7, 2, hop);
  const on3 = F(f, h0 - 4, 6) * (1 - F(f, at(scene, 4, 0.0), 8));
  // L4: laps counter around the middle
  const lapT = Math.max(0, Math.min(2, (f - at(scene, 4, 0.45)) / ((at(scene, 4, 0.95) - at(scene, 4, 0.45)) / 2)));
  // L5: heading dial spins twice
  const d0 = at(scene, 5, 0.1);
  const d1 = at(scene, 5, 0.62);
  const spin = Math.max(0, Math.min(1, (f - d0) / (d1 - d0)));
  const dialA = -90 + 720 * (spin * spin * (3 - 2 * spin));
  const hop2 = (i: number) => Math.min(1, Math.max(0, hop - i / 1));
  void hop2;
  const trace = f < at(scene, 3, 0) ? walk : 7;
  const turnO = F(f, at(scene, 2, 0.55), 10) * (1 - F(f, at(scene, 3, 0.0), 8));
  const crossO = F(f, at(scene, 2, 0.15), 10) * (1 - F(f, at(scene, 3, 0.0), 8));
  const ordLit = (j: number) => walkOn && walk >= j - 0.02 ? 1 : 0; // number j of ORDER lit when ant reaches it
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P7} k={2} o={0.28} />
        <Chords P={P7} k={2} draw={trace} color={GRN} w={10} o={f >= w0 ? 1 : 0} />
        <Dots P={P7} />
        {range(7).map((i) => {
          const lp = labelPos(i);
          return <SvgText key={i} p={lp} text={String(i + 1)} size={54} o={pop(f, at(scene, 0, 0.08 + i * 0.1)) > 0 ? Math.min(1, pop(f, at(scene, 0, 0.08 + i * 0.1))) : 0} />;
        })}
        {/* L2: straight on at a crossing, left turn at a tip */}
        {crossO > 0 && (
          <g opacity={crossO}>
            <circle cx={CROSS[0]} cy={CROSS[1]} r={26} fill="none" stroke={GRN_D} strokeWidth={6} />
            <Ant p={CROSS} ang={dirAng(P7[0], P7[2])} s={0.9} />
          </g>
        )}
        {turnO > 0 && (
          <g opacity={turnO}>
            <TurnWedge P={P7} k={2} i={2} r={80} o={0.55} />
            <Seg a={P7[2]} b={[P7[2][0] + (P7[2][0] - P7[0][0]) * 0.18, P7[2][1] + (P7[2][1] - P7[0][1]) * 0.18]} color={VIO} w={6} dash="12 10" />
          </g>
        )}
        <Ant p={ant.p} ang={ant.ang} o={antO} />
        <Ant p={ant3.p} ang={ant3.ang} o={on3} />
        {/* L4: laps in the middle */}
        {F(f, at(scene, 4, 0.4), 10) > 0 && (
          <g opacity={F(f, at(scene, 4, 0.4), 10)}>
            <circle cx={CX} cy={CY} r={70} fill="none" stroke={C.line} strokeWidth={14} />
            <path d={`M ${CX} ${CY - 70} A 70 70 0 ${lapT % 1 > 0.5 || lapT >= 1 ? 1 : 0} 1 ${CX + 70 * Math.sin(rad(360 * (lapT >= 2 ? 0.9999 : lapT % 1)))} ${CY - 70 * Math.cos(rad(360 * (lapT >= 2 ? 0.9999 : lapT % 1)))}`} fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" opacity={lapT > 0 ? 1 : 0} />
            <text x={CX} y={CY + 3} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={64} textAnchor="middle" dominantBaseline="central">
              {lapT >= 2 ? 2 : lapT > 0 ? 1 : ''}
            </text>
          </g>
        )}
      </Stage>
      {/* walk order row */}
      <div style={{ position: 'absolute', left: 1000, top: 170, display: 'flex', alignItems: 'center', gap: 12, fontSize: 60, fontWeight: 900, opacity: F(f, w0 - 6, 10) }}>
        {ORDER.map((n, j) => (
          <span key={j} style={{ display: 'contents' }}>
            {j > 0 && <span style={{ fontSize: 44, color: C.muted }}>→</span>}
            <span style={{ color: ordLit(j) ? GRN_D : C.muted, transform: `scale(${1 + 0.0 * ordLit(j)})` }}>{n}</span>
          </span>
        ))}
      </div>
      <Tx x={1000} y={300} start={at(scene, 2, 0.12)} end={at(scene, 3, 0)} size={52} weight={800}>
        At a crossing: <span style={{ color: GRN_D }}>straight on</span>.
      </Tx>
      <Tx x={1000} y={400} start={at(scene, 2, 0.5)} end={at(scene, 3, 0)} size={52} weight={800}>
        At a tip: turn <span style={{ color: VIO }}>left</span>.
      </Tx>
      {/* L3 pips and row */}
      <Eq x={1000} y={300} start={at(scene, 3, 0.55)} end={at(scene, 5, 0)} tex={`7 \\times 2 = 14`} />
      {F(f, at(scene, 3, 0.1), 8) > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 430, display: 'flex', gap: 14, opacity: F(f, at(scene, 3, 0.1), 8) * (1 - F(f, at(scene, 5, 0), 10)) }}>
          {range(14).map((i) => (
            <div key={i} style={{ width: 38, height: 38, borderRadius: '50%', background: hop * 2 >= i + 1 ? GRN : C.line }} />
          ))}
        </div>
      )}
      <Eq x={1000} y={540} start={at(scene, 4, 0.1)} end={at(scene, 5, 0)} tex={`14 = 2 \\times 7`} />
      <Tx x={1000} y={650} start={at(scene, 4, 0.5)} end={at(scene, 5, 0)} size={50} weight={800}>
        <span style={{ color: GRN_D }}>2</span> laps around the middle
      </Tx>
      {/* L5 dial */}
      {F(f, at(scene, 5, 0.0), 10) > 0 && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: F(f, at(scene, 5, 0.0), 10) }}>
          <circle cx={1150} cy={420} r={110} fill="#fff" stroke={C.line} strokeWidth={8} />
          <g transform={`translate(1150 420) rotate(${dialA})`}>
            <line x1={0} y1={0} x2={88} y2={0} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
            <path d="M 104 0 L 78 -17 L 78 17 Z" fill={VIO} />
          </g>
          <circle cx={1150} cy={420} r={10} fill={VIO} />
        </svg>
      )}
      <Eq x={1000} y={600} start={at(scene, 5, 0.62)} tex={`2 \\times 360^\\circ = 720^\\circ`} size={64} color={GRN_D} />
    </>
  );
};

export const Sol1Tip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V: Pt = [1340, 590];
  const th6 = dirAng(P7[0], P7[5]);
  const th3 = dirAng(P7[0], P7[2]);
  // tip angle (true) and which side the second ray is on
  let tip0 = th3 - th6;
  while (tip0 > Math.PI) tip0 -= 2 * Math.PI;
  while (tip0 < -Math.PI) tip0 += 2 * Math.PI;
  const sgn = tip0 > 0 ? 1 : -1;
  const bump = F(f, at(scene, 3, 0.35), 18) * (1 - F(f, at(scene, 3, 0.7), 18));
  const tip = Math.abs(tip0) + rad(40) * bump;
  const thN = th6 + sgn * tip;
  const ext = th6 + Math.PI;
  const len = 290;
  const end = (a: number, l = len): Pt => [V[0] + l * Math.cos(a), V[1] + l * Math.sin(a)];
  const sch = F(f, at(scene, 0, 0.3), 14) * (1 - F(f, at(scene, 4, 0.0), 10));
  const L = (a: number, b: number, r: number): Pt => {
    // label point at the bisector of angles a, b
    let d = b - a;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d <= -Math.PI) d += 2 * Math.PI;
    const m = a + d / 2;
    return [V[0] + r * Math.cos(m), V[1] + r * Math.sin(m)];
  };
  const l1 = F(f, at(scene, 1, 0.15), 12);
  const l2 = F(f, at(scene, 2, 0.15), 12);
  const allTurns = F(f, at(scene, 4, 0.05), 14);
  const ans = at(scene, 6, 0.78);
  const ant = antAt(P7, 2, 6.999);
  void ant;
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P7} k={2} o={0.3} />
        <Wedge P={P7} k={2} i={0} o={0.5} />
        <Dots P={P7} />
        <circle cx={P7[0][0]} cy={P7[0][1]} r={58} fill="none" stroke={GRN} strokeWidth={6} opacity={sch} />
        {range(7).map((i) => <TurnWedge key={i} P={P7} k={2} i={i} o={0.5 * allTurns} />)}
        {sch > 0 && (
          <g opacity={sch}>
            {/* tip wedge and turn wedge */}
            <path d={wedgePath(V, th6, thN, 120)} fill={GRN} fillOpacity={0.4} stroke={GRN} strokeWidth={4} opacity={l2} />
            <path d={wedgePath(V, ext, thN, 150)} fill={VIO} fillOpacity={0.35} stroke={VIO} strokeWidth={4} opacity={l2} />
            <Seg a={V} b={end(th6)} color={C.ink} w={10} />
            <Seg a={V} b={end(thN)} color={C.ink} w={10} o={f >= at(scene, 2, 0) ? 1 : 0} />
            <Seg a={V} b={end(ext, 250)} color={VIO} w={8} dash="16 14" />
            <circle cx={V[0]} cy={V[1]} r={12} fill={C.ink} />
            <Ant p={end(th6, 170)} ang={ext} s={0.9} />
            {l1 > 0 && (
              <path d={wedgePath(V, th6, ext, 80).replace('Z', '')} fill="none" stroke={C.ink} strokeWidth={5} opacity={l1 * (1 - l2)} />
            )}
            <SvgText p={L(th6, ext, 110)} text="180°" size={56} o={l1 * (1 - l2)} color={C.ink} />
            <SvgText p={L(th6, thN, 78)} text="tip" size={48} color={GRN_D} o={l2} />
            <SvgText p={L(ext, thN, 100)} text="turn" size={48} color={VIO} o={l2} />
          </g>
        )}
      </Stage>
      <Eq x={1000} y={170} start={at(scene, 3, 0.1)} tex={`\\text{turn} = 180^\\circ - \\text{tip}`} />
      <Eq x={1000} y={255} start={at(scene, 4, 0.08)} tex={`(180^\\circ - \\text{tip 1}) + \\dots + (180^\\circ - \\text{tip 7}) = 720^\\circ`} size={35} />
      <Eq x={1000} y={345} start={at(scene, 4, 0.5)} tex={`7 \\times 180^\\circ - ${cl(GRN_D, '\\text{(all 7 tips)}')} = 720^\\circ`} size={52} />
      <Eq x={1000} y={440} start={at(scene, 5, 0.12)} tex={`7 \\times 180^\\circ = 1260^\\circ`} size={52} />
      <Eq x={1000} y={530} start={at(scene, 5, 0.55)} tex={`1260^\\circ - 720^\\circ`} size={52} />
      <Eq x={1000} y={640} start={at(scene, 6, 0.55)} tex={`= 540^\\circ`} size={72} color={GRN_D} />
      <Confetti x={1710} y={570} start={ans} seed={5} />
      <Answer x={1710} y={570} value="540" start={ans} chime={CHIME} />
      <ChoiceChips x={1000} y={770} w={880} start={at(scene, 6, 0.7)} win={2} winAt={ans} />
    </>
  );
};

// ---------------------------------------------------------------- solution 2
const ARC_C = '#0a9e68';
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = F(f, at(scene, 0, 0.35), 20);
  const l3 = F(f, at(scene, 3, 0.05), 12);
  const l4 = F(f, at(scene, 4, 0.0), 12);
  const arc = arcPts(P7, 2, 5);
  const mid = arc[30];
  const mini = l3 * (1 - l4);
  const mc: Pt = [1450, 640];
  const mr = 125;
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P7} k={2} o={0.3} />
        <Wedge P={P7} k={2} i={0} o={0.5} />
        <Seg a={P7[0]} b={P7[2]} color={GRN} w={11} o={a0} />
        <Seg a={P7[0]} b={P7[5]} color={GRN} w={11} o={a0} />
        <path d={pathOf(arc, a0)} fill="none" stroke={ARC_C} strokeWidth={20} strokeLinecap="round" opacity={0.9} />
        <Dots P={P7} />
        {range(7).map((i) => <SvgText key={i} p={labelPos(i)} text={String(i + 1)} size={54} o={i === 0 || [2, 3, 4, 5].includes(i) ? l4 : 0} />)}
        <SvgText p={polar(rad(38), R + 58)} text="arc" size={58} color={ARC_C} o={F(f, at(scene, 1, 0.1), 12) * (1 - l4)} />
        {/* gap ticks on the arc, 3 -> 4 -> 5 -> 6 */}
        {l4 > 0 && [2, 3, 4].map((i) => {
          const g = arcPts(P7, i, i + 1);
          return <path key={i} d={pathOf(g)} fill="none" stroke={[AMB, VIO, AMB][i - 2]} strokeWidth={26} strokeLinecap="butt" opacity={l4 * 0.9} />;
        })}
        {/* side figure: corner on a circle opening onto a half circle */}
        {mini > 0 && (
          <g opacity={mini}>
            <circle cx={mc[0]} cy={mc[1]} r={mr} fill="#fff" stroke={C.line} strokeWidth={6} />
            <path d={`M ${mc[0] - mr} ${mc[1]} A ${mr} ${mr} 0 0 0 ${mc[0] + mr} ${mc[1]}`} fill="none" stroke={ARC_C} strokeWidth={16} />
            <Seg a={[mc[0], mc[1] - mr]} b={[mc[0] - mr, mc[1]]} color={C.ink} w={8} />
            <Seg a={[mc[0], mc[1] - mr]} b={[mc[0] + mr, mc[1]]} color={C.ink} w={8} />
            <path d={`M ${mc[0] - 22} ${mc[1] - mr + 22} L ${mc[0]} ${mc[1] - mr + 44} L ${mc[0] + 22} ${mc[1] - mr + 22}`} fill="none" stroke={C.ink} strokeWidth={5} />
            <SvgText p={[mc[0], mc[1] + mr + 52]} text="180°" size={52} color={ARC_C} />
            <SvgText p={[mc[0], mc[1] - mr - 48]} text="90°" size={52} color={GRN_D} />
          </g>
        )}
      </Stage>
      <Eq x={1000} y={170} start={at(scene, 1, 0.45)} end={at(scene, 4, 0.0)} tex={`\\text{whole circle} = 360^\\circ`} size={54} box />
      <Tx x={1000} y={300} start={at(scene, 2, 0.2)} end={at(scene, 4, 0.0)} size={50} weight={800}>
        Corner on the circle: <span style={{ color: GRN_D }}>angle = half of its arc</span>
      </Tx>
      <Tx x={1000} y={200} start={at(scene, 4, 0.15)} size={54} weight={900}>
        Tip 1's arc runs from 3 to 6:
      </Tx>
      <Eq x={1000} y={300} start={at(scene, 4, 0.55)} tex={`3 \\text{ gaps}`} size={72} color={GRN_D} />
    </>
  );
};

export const Sol2Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = arcPts(P7, 3, 4);
  const tips: { i: number; from: number; to: number; r: number; color: string; name: string }[] = [
    { i: 6, from: 1, to: 4, r: R + 12, color: VIO, name: 'tip 7' },
    { i: 0, from: 2, to: 5, r: R + 25, color: GRN, name: 'tip 1' },
    { i: 1, from: 3, to: 6, r: R + 38, color: AMB, name: 'tip 2' },
  ];
  const t0 = (j: number) => at(scene, 0, 0.3 + j * 0.2);
  const x3 = F(f, at(scene, 1, 0.2), 12);
  const r3 = (j: number) => F(f, at(scene, 2, 0.45 + j * 0.15), 12);
  const l4 = F(f, at(scene, 4, 0), 12);
  const ans = at(scene, 3, 0.88);
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P7} k={2} o={0.25} />
        <Dots P={P7} />
        {range(7).map((i) => <SvgText key={i} p={labelPos(i, P7, 84)} text={String(i + 1)} size={54} />)}
        {tips.map((t, j) => (
          <path key={j} d={pathOf(arcPts(P7, t.from, t.to, t.r), F(f, t0(j), 16))} fill="none" stroke={t.color} strokeWidth={10} strokeLinecap="round" opacity={0.95 * (1 - l4 * 0.8)} />
        ))}
        <path d={pathOf(g)} fill="none" stroke={AMB} strokeWidth={26} opacity={F(f, at(scene, 0, 0.0), 10) * (1 - x3 * 0.2)} />
        {range(7).map((i) => {
          const a = arcPts(P7, i, i + 1, R - 46);
          const m = a[30];
          return x3 > 0 ? (
            <g key={i} opacity={x3}>
              <rect x={m[0] - 40} y={m[1] - 24} width={80} height={48} rx={24} fill="#fff" stroke={C.line} strokeWidth={3} />
              <text x={m[0]} y={m[1] + 2} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={38} textAnchor="middle" dominantBaseline="central">×3</text>
            </g>
          ) : null;
        })}
      </Stage>
      {tips.map((t, j) => (
        <Tx key={j} x={1000} y={170 + j * 80} start={t0(j)} end={at(scene, 2, 0.1)} size={52} weight={900} color={t.color === GRN ? GRN_D : t.color}>
          ● {t.name}
        </Tx>
      ))}
      <Tx x={1000} y={450} start={at(scene, 1, 0.1)} end={at(scene, 2, 0.1)} size={52} weight={800} w={880}>
        <span style={{ color: AMB }}>●</span> every gap: 3 tips open onto it
      </Tx>
      {/* L2: circle drawn three times */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {range(3).map((j) => (
          <circle key={j} cx={1130 + j * 190} cy={330} r={80} fill="none" stroke={[VIO, GRN, AMB][j]} strokeWidth={16} opacity={r3(j) * (1 - l4)} />
        ))}
      </svg>
      <Eq x={1000} y={450} start={at(scene, 2, 0.7)} end={at(scene, 4, 0)} tex={`3 \\times 360^\\circ = 1080^\\circ`} />
      <Eq x={1000} y={570} start={at(scene, 3, 0.4)} end={at(scene, 4, 0)} tex={`\\text{all tips} = \\dfrac{1080^\\circ}{2} = 540^\\circ`} size={56} color={GRN_D} />
      <ChoiceChips x={1000} y={730} w={880} start={at(scene, 3, 0.5)} win={2} winAt={ans} />
      <Sequence from={ans} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Tx x={1000} y={200} start={at(scene, 4, 0.2)} size={54} weight={900} w={880}>
        Need <span style={{ color: GRN_D }}>ONE</span> tip's angle? Use the circle.
      </Tx>
      <Tx x={1000} y={380} start={at(scene, 4, 0.5)} size={54} weight={900} w={880} color={VIO}>
        The walk only gives the total.
      </Tx>
    </>
  );
};

// ---------------------------------------------------------------- traps
const Hept: React.FC<{ o: number }> = ({ o }) => <polygon points={P7.map((p) => p.join(',')).join(' ')} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 12" opacity={o} strokeLinejoin="round" />;

const HeptTurn: React.FC<{ i: number; o: number }> = ({ i, o }) => {
  if (o <= 0) return null;
  const V = P7[i];
  const d = wedgePath(V, dirAng(P7[nb(7, i, -1)], V), dirAng(V, P7[nb(7, i, 1)]), 50);
  return <path d={d} fill={VIO} fillOpacity={o} stroke={VIO} strokeWidth={3} strokeOpacity={Math.min(1, o * 2)} strokeLinejoin="round" />;
};

const MiniStar: React.FC<{ c: Pt; r: number; o: number }> = ({ c, r, o }) => {
  const pts: Pt[] = range(5).map((i) => [c[0] + r * Math.sin(rad(72 * i)), c[1] - r * Math.cos(rad(72 * i))]);
  return (
    <g opacity={o}>
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={C.line} strokeWidth={5} />
      <Chords P={pts} k={2} w={7} />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={C.ink} />)}
    </g>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const turns = F(f, at(scene, 0, 0.1), 14) * (1 - F(f, at(scene, 1, 0.0), 10));
  const hept2 = F(f, at(scene, 2, 0.25), 14) * (1 - F(f, at(scene, 3, 0.0), 10));
  const hept5 = F(f, at(scene, 5, 0.0), 14);
  const star5 = F(f, at(scene, 3, 0.2), 14) * (1 - F(f, at(scene, 5, 0.0), 10));
  const figO = 1 - star5;
  return (
    <>
      <Stage>
        <g opacity={figO}>
          <CircleBase />
          <Chords P={P7} k={2} o={0.35} />
          {range(7).map((i) => <TurnWedge key={i} P={P7} k={2} i={i} o={0.55 * turns} />)}
          {range(7).map((i) => <HeptTurn key={i} i={i} o={0.6 * hept5} />)}
          <Dots P={P7} />
          <Hept o={Math.max(hept2, hept5)} />
        </g>
        <MiniStar c={[CX, CY]} r={250} o={star5} />
      </Stage>
      {/* D */}
      <Chip x={1000} y={170} start={at(scene, 0, 0.1)} end={at(scene, 1, 0)} letter="D" value="720°" color={RED} />
      <Eq x={1000} y={290} start={at(scene, 0, 0.35)} end={at(scene, 1, 0)} tex={`${cl(VIO, '\\text{turns}')} = 720^\\circ`} />
      <Eq x={1000} y={410} start={at(scene, 0, 0.6)} end={at(scene, 1, 0)} tex={`\\text{tips} = 720^\\circ`} strike={at(scene, 0, 0.8)} />
      {/* E */}
      <Chip x={1000} y={170} start={at(scene, 1, 0.1)} end={at(scene, 3, 0)} letter="E" value="900°" color={RED} />
      <Eq x={1000} y={290} start={at(scene, 1, 0.3)} end={at(scene, 3, 0)} tex={`1260^\\circ - 360^\\circ = 900^\\circ`} strike={at(scene, 1, 0.8)} />
      <Tx x={1000} y={375} start={at(scene, 1, 0.55)} end={at(scene, 3, 0)} size={44} weight={800} color={RED}>
        only 1 turn taken away
      </Tx>
      <Eq x={1000} y={440} start={at(scene, 2, 0.15)} end={at(scene, 3, 0)} tex={`(7 - 2) \\times 180^\\circ = 900^\\circ`} />
      <Eq x={1000} y={540} start={at(scene, 2, 0.5)} end={at(scene, 3, 0)} tex={`\\text{tips} = 900^\\circ`} strike={at(scene, 2, 0.8)} />
      <Tx x={1000} y={660} start={at(scene, 2, 0.6)} end={at(scene, 3, 0)} size={50} weight={900} color={RED}>
        A star isn't a seven-sided shape.
      </Tx>
      {/* A */}
      <Chip x={1000} y={170} start={at(scene, 3, 0.15)} end={at(scene, 5, 0)} letter="A" value="180°" color={RED} />
      <Tx x={1000} y={290} start={at(scene, 3, 0.5)} end={at(scene, 5, 0)} size={52} weight={900} w={860} color={C.ink}>
        five-pointed star
      </Tx>
      <Eq x={1000} y={400} start={at(scene, 4, 0.2)} end={at(scene, 5, 0)} tex={`5 \\times 180^\\circ - 720^\\circ = 180^\\circ`} size={52} />
      {/* B */}
      <Chip x={1000} y={170} start={at(scene, 5, 0.1)} letter="B" value="360°" color={RED} />
      <Eq x={1000} y={290} start={at(scene, 5, 0.3)} tex={`\\text{7-sided shape's turns} = 360^\\circ`} size={50} />
      <Eq x={1000} y={400} start={at(scene, 5, 0.55)} tex={`\\text{tips} = 360^\\circ`} strike={at(scene, 5, 0.85)} />
      <Tx x={1000} y={540} start={at(scene, 5, 0.9)} size={54} weight={900} color={RED}>
        But we want tips!
      </Tx>
    </>
  );
};

// ---------------------------------------------------------------- variant
const Wedge8: React.FC<{ o: number }> = ({ o }) => <>{range(8).map((i) => <Wedge key={i} P={P8} k={3} i={i} o={o} r={40} />)}</>;

export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = Math.max(0, Math.min(8, ((f - at(scene, 1, 0.1)) / (at(scene, 1, 0.55) - at(scene, 1, 0.1))) * 8));
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P8} k={3} draw={draw} />
        <Dots P={P8} start={(i) => at(scene, 0, 0.15 + i * 0.07)} />
      </Stage>
      <Tx x={1000} y={230} start={at(scene, 0, 0.5)} size={60} weight={900} w={880}>
        <span style={{ color: GRN_D }}>8</span> points around a circle
      </Tx>
      <Tx x={1000} y={360} start={at(scene, 1, 0.1)} size={60} weight={900} w={880}>
        joined <span style={{ color: VIO }}>3</span> steps away
      </Tx>
      <Eq x={1000} y={500} start={at(scene, 1, 0.65)} tex={`\\text{sum of the 8 tip angles} = \\,?`} size={56} box />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <CircleBase />
      <Wedge8 o={0.3} />
      <Chords P={P8} k={3} />
      <Dots P={P8} />
    </Stage>
    <Tx x={1440} y={120} start={4} size={52} weight={800} w={820} align="center">
      Sum of the 8 tip angles?
    </Tx>
    <Countdown scene={scene} seconds={5} x={1440} y={610} tick={TICK} />
  </>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fadeOld = at(scene, 5, 0);
  const ans = at(scene, 4, 0.85);
  const gaps = F(f, at(scene, 5, 0.5), 14);
  const arc = arcPts(P8, 3, 5);
  const l5 = F(f, at(scene, 5, 0.05), 12);
  // ant walks the 8-star in L0..L1
  const w0 = at(scene, 0, 0.2);
  const w1 = at(scene, 1, 0.9);
  const walk = Math.max(0, Math.min(8, ((f - w0) / (w1 - w0)) * 8));
  const ant = antAt(P8, 3, walk);
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P8} k={3} o={0.3} />
        <Chords P={P8} k={3} draw={walk} color={GRN} w={10} o={f >= w0 ? 1 - l5 : 0} />
        <g opacity={l5}>
          <Wedge P={P8} k={3} i={0} r={46} o={0.5} />
          <Seg a={P8[0]} b={P8[3]} color={GRN} w={11} />
          <Seg a={P8[0]} b={P8[5]} color={GRN} w={11} />
          <path d={pathOf(arc, gaps)} fill="none" stroke={ARC_C} strokeWidth={20} strokeLinecap="round" />
        </g>
        <Dots P={P8} />
        {l5 > 0 && [0, 3, 4, 5].map((i) => <SvgText key={i} p={labelPos(i, P8)} text={String(i + 1)} size={54} o={l5} />)}
        <Ant p={ant.p} ang={ant.ang} o={F(f, w0 - 4, 6) * (1 - F(f, at(scene, 2, 0), 8))} />
      </Stage>
      <Eq x={1000} y={170} start={at(scene, 0, 0.5)} end={fadeOld} tex={`8 \\times 3`} />
      <Eq x={1000} y={280} start={at(scene, 1, 0.1)} end={fadeOld} tex={`8 \\times 3 = 24 = 3 \\times 8`} size={54} />
      <Tx x={1000} y={380} start={at(scene, 1, 0.6)} end={fadeOld} size={50} weight={800}>
        <span style={{ color: GRN_D }}>3</span> laps
      </Tx>
      <Eq x={1000} y={470} start={at(scene, 2, 0.3)} end={fadeOld} tex={`3 \\times 360^\\circ = 1080^\\circ`} size={54} />
      <Eq x={1000} y={580} start={at(scene, 3, 0.3)} end={fadeOld} tex={`8 \\times 180^\\circ = 1440^\\circ`} size={54} />
      <Eq x={1000} y={690} start={at(scene, 4, 0.25)} end={fadeOld} tex={`1440^\\circ - 1080^\\circ = 360^\\circ`} size={54} color={GRN_D} />
      <Confetti x={1740} y={560} start={ans} seed={9} />
      {f < fadeOld + 6 && <Answer x={1740} y={560} value="360" start={ans} chime={CHIME} />}
      <Tx x={1000} y={200} start={at(scene, 5, 0.3)} size={54} weight={900}>
        Its arc covers <span style={{ color: ARC_C }}>2</span> gaps
      </Tx>
      <Eq x={1000} y={320} start={at(scene, 6, 0.1)} tex={`\\text{arcs cover the circle twice} = 720^\\circ`} size={50} />
      <Eq x={1000} y={440} start={at(scene, 6, 0.55)} tex={`\\text{half} = 360^\\circ`} size={64} color={GRN_D} />
    </>
  );
};

// ---------------------------------------------------------------- recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P7} k={2} o={0.35} />
        {range(7).map((i) => <TurnWedge key={i} P={P7} k={2} i={i} o={0.5} />)}
        <Dots P={P7} />
      </Stage>
      <Eq x={1000} y={220} start={at(scene, 0, 0.35)} tex={`\\text{turn} = 180^\\circ - \\text{tip}`} size={58} box />
      <Eq x={1000} y={400} start={at(scene, 1, 0.25)} tex={`\\text{tips} = 180^\\circ \\times \\text{(number of tips)}`} size={52} />
      <Eq x={1000} y={510} start={at(scene, 1, 0.45)} tex={`\\qquad - \\, 360^\\circ \\times \\text{(laps)}`} size={52} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy star-gazing!" />
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

// ---------------------------------------------------------------- registration
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-tip': Sol1Tip,
  sol2: Sol2,
  'sol2-add': Sol2Add,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bank star with its seven tips filled, no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<span key="a">7 tips,</span>, <span key="b" style={{ color: VIO }}>one total?</span>]}
  >
    <svg viewBox="90 40 870 860" style={{ width: '100%', height: '100%' }}>
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.line} strokeWidth={6} />
      {range(7).map((i) => <Wedge key={i} P={P7} k={2} i={i} r={62} o={0.55} />)}
      <Chords P={P7} k={2} w={9} />
      <Dots P={P7} r={14} />
    </svg>
  </ThumbFrame>
);
void fadeUp;
