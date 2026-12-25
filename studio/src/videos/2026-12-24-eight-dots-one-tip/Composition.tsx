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

export const SLUG = '2026-12-24-eight-dots-one-tip';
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
/** n points, point 1 on top, numbered counterclockwise on screen. */
const ringPts = (n: number): Pt[] => range(n).map((i) => [CX + R * Math.cos(-Math.PI / 2 - (2 * Math.PI * i) / n), CY + R * Math.sin(-Math.PI / 2 - (2 * Math.PI * i) / n)] as Pt);
const P8: Pt[] = ringPts(8);
const P12: Pt[] = ringPts(12);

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

const labelPos = (i: number, P = P8, extra = 62): Pt => (i === 0 ? [P[0][0] + 70, P[0][1] - 24] : polar(Math.atan2(P[i][1] - CY, P[i][0] - CX), R + extra));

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

const CHOICES = ['30°', '45°', '60°', '90°', '135°'];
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
      {mk(0, 'Eight points are equally spaced around a circle.')} {mk(1, 'Each point is joined to the two points that are three steps away from it, making the star shown.')} {mk(2, 'What is the angle at each tip of the star?')}
    </div>
  );
};
const Say: React.FC<{ scene: Scene; line: number; offset?: number }> = () => null;
void Say;

const ARC_C = '#0a9e68';
const GAP_COL = [AMB, VIO];

/** Crossing of chord a-b with chord c-d. */
const cross = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
  const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den;
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
};

/** The three hop marks of a 3-step jump from point i going forward (+1) or back (-1), outside the circle. */
const Hops: React.FC<{ i: number; dir: 1 | -1; starts: number[]; o: number }> = ({ i, dir, starts, o }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {range(3).map((h) => {
        const a = nb(8, i, dir * h);
        const b = nb(8, i, dir * (h + 1));
        const seg = dir === 1 ? arcPts(P8, a, b, R + 22) : arcPts(P8, b, a, R + 22);
        return <path key={h} d={pathOf(seg)} fill="none" stroke={GAP_COL[h % 2]} strokeWidth={14} strokeLinecap="butt" opacity={F(f, starts[h], 8) * o} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- scenes
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = scene.lines[0].frames;
  const draw = Math.max(0, Math.min(8, ((f - 22) / (n - 40)) * 8));
  const glint = F(f, Math.round(n * 0.78), 10);
  const pulse = 0.5 + 0.5 * Math.sin(Math.max(0, f - n * 0.78) / 5);
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P8} k={3} draw={draw} />
        <Dots P={P8} start={(i) => 2 + i * 2} />
        <Wedge P={P8} k={3} i={0} r={70} o={0.55 * glint * (0.7 + 0.3 * pulse)} />
        <SvgText p={[P8[0][0] + 78, P8[0][1] + 6]} text="?" size={84} color={GRN_D} o={glint} />
      </Stage>
      <Tx x={1440} y={410} start={Math.round(n * 0.3)} size={60} weight={900} w={800} align="center" color={GRN_D}>
        Eight dots, one star
      </Tx>
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hlp = F(f, at(scene, 1, 0.1), 6) * (1 - F(f, at(scene, 1, 0.9), 8));
  const l2 = F(f, at(scene, 2, 0.1), 8) * (1 - F(f, at(scene, 3, 0), 8));
  const l3 = F(f, at(scene, 3, 0.2), 8) * (1 - F(f, at(scene, 4, 0), 8));
  const hs = [0.2, 0.4, 0.6].map((t) => at(scene, 2, t));
  const hs2 = [0.55, 0.7, 0.85].map((t) => at(scene, 2, t));
  return (
    <>
      <Stage>
        <CircleBase />
        {range(8).map((i) => <Wedge key={i} P={P8} k={3} i={i} o={0.3 + 0.35 * l3} />)}
        <Chords P={P8} k={3} />
        <Seg a={P8[0]} b={P8[3]} color={GRN} w={12} o={l2} />
        <Seg a={P8[0]} b={P8[5]} color={GRN} w={12} o={l2} />
        <Hops i={0} dir={1} starts={hs} o={l2} />
        <Hops i={0} dir={-1} starts={hs2} o={l2} />
        <Dots P={P8} hi={hlp} />
      </Stage>
      <QuestionCard x={990} y={140} w={890} start={4} hl={[at(scene, 1, 0.05), at(scene, 2, 0.1), at(scene, 3, 0.1)]} />
      <ChoiceChips x={990} y={620} w={890} start={8} hlAt={(i) => at(scene, 4, 0.2 + i * 0.13)} />
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = F(f, at(scene, 0, 0.25), 12);
  const all = F(f, at(scene, 1, 0), 14);
  const hop = (i: number) => F(f, at(scene, 1, 0.1 + i * 0.09), 8);
  const cur = Math.max(0, Math.min(7, Math.floor((f - at(scene, 1, 0.1)) / (scene.lines[1].frames * 0.09))));
  return (
    <>
      <Stage>
        <CircleBase />
        {range(8).map((i) => (
          <Wedge key={i} P={P8} k={3} i={i} o={i === 0 ? 0.35 + 0.35 * a0 : 0.55 * hop(i)} r={i === 0 ? 46 + 22 * a0 * (1 - all) : 46} />
        ))}
        <Chords P={P8} k={3} />
        <Dots P={P8} />
        {a0 > 0 && <circle cx={P8[0][0]} cy={P8[0][1]} r={60} fill="none" stroke={GRN} strokeWidth={7} opacity={a0 * (1 - all)} />}
        {all > 0 && <circle cx={P8[cur][0]} cy={P8[cur][1]} r={60} fill="none" stroke={GRN} strokeWidth={7} opacity={all * (f < at(scene, 1, 0.1 + 7 * 0.09) + 20 ? 1 : 0)} />}
      </Stage>
      <Tx x={1030} y={230} start={at(scene, 0, 0.3)} end={at(scene, 1, 0)} size={54} weight={900}>
        A <span style={{ color: GRN_D }}>tip</span> is a point of the star. Its angle is the corner between the two lines there.
      </Tx>
      <Tx x={1030} y={230} start={at(scene, 1, 0.2)} size={54} weight={900}>
        All 8 tips match: we need one.
      </Tx>
      <Eq x={1030} y={460} start={at(scene, 1, 0.55)} tex={`\\text{angle at a tip} = \\,?`} size={56} box />
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <CircleBase />
      {range(8).map((i) => <Wedge key={i} P={P8} k={3} i={i} o={0.35} />)}
      <Chords P={P8} k={3} />
      <Dots P={P8} />
    </Stage>
    <Tx x={1440} y={120} start={4} size={52} weight={800} w={820} align="center">
      What is the angle at each tip?
    </Tx>
    <Countdown scene={scene} seconds={5} x={1440} y={610} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- solution 1
export const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arc = arcPts(P8, 3, 5);
  const arcO = F(f, at(scene, 2, 0.3), 14);
  const gap = (g: number) => F(f, at(scene, 4, 0.1 + g * 0.2), 10);
  const lines = F(f, at(scene, 1, 0.3), 12);
  const mini = F(f, at(scene, 7, 0.05), 12) * (1 - F(f, at(scene, 9, 0), 10));
  const ans = at(scene, 9, 1);
  const chipAt = at(scene, 9, 0.7);
  const mc: Pt = [1700, 560];
  const mr = 100;
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P8} k={3} o={0.3} />
        <Wedge P={P8} k={3} i={0} o={0.5 * lines} />
        <Seg a={P8[0]} b={P8[3]} color={GRN} w={11} o={lines} />
        <Seg a={P8[0]} b={P8[5]} color={GRN} w={11} o={lines} />
        {arcO > 0 && <path d={pathOf(arc, arcO)} fill="none" stroke={AMB} strokeWidth={20} strokeLinecap="round" opacity={0.9} />}
        {range(2).map((g) => <path key={g} d={pathOf(arcPts(P8, 3 + g, 4 + g))} fill="none" stroke={GAP_COL[g]} strokeWidth={30} opacity={gap(g) * 0.9} />)}
        <Dots P={P8} />
        {range(8).map((i) => {
          const s = pop(f, at(scene, 0, 0.08 + i * 0.09));
          return <SvgText key={i} p={labelPos(i)} text={String(i + 1)} size={54} o={Math.min(1, s)} />;
        })}
        <SvgText p={polar(rad(60), R + 62)} text="arc" size={58} color={ARC_C} o={F(f, at(scene, 3, 0.1), 12)} />
        {mini > 0 && (
          <g opacity={mini}>
            <circle cx={mc[0]} cy={mc[1]} r={mr} fill="#fff" stroke={C.line} strokeWidth={6} />
            <path d={`M ${mc[0] - mr} ${mc[1]} A ${mr} ${mr} 0 0 0 ${mc[0] + mr} ${mc[1]}`} fill="none" stroke={AMB} strokeWidth={16} />
            <Seg a={[mc[0], mc[1] - mr]} b={[mc[0] - mr, mc[1]]} color={C.ink} w={8} />
            <Seg a={[mc[0], mc[1] - mr]} b={[mc[0] + mr, mc[1]]} color={C.ink} w={8} />
            <SvgText p={[mc[0], mc[1] + mr + 52]} text="180°" size={52} color={ARC_C} />
            <SvgText p={[mc[0], mc[1] - mr - 48]} text="90°" size={52} color={GRN_D} o={F(f, at(scene, 7, 0.6), 10)} />
          </g>
        )}
      </Stage>
      <Eq x={1000} y={170} start={at(scene, 3, 0.45)} end={at(scene, 4, 0.5)} tex={`\\text{whole circle} = 360^\\circ`} size={54} box />
      <Eq x={1000} y={170} start={at(scene, 4, 0.55)} tex={`\\dfrac{2}{8} = \\dfrac{1}{4}`} size={60} />
      <Eq x={1000} y={320} start={at(scene, 5, 0.3)} tex={`360^\\circ \\div 4 = 90^\\circ`} size={56} />
      <Eq x={1000} y={430} start={at(scene, 6, 0.4)} tex={`\\text{tip} = \\dfrac{1}{2} \\times \\text{arc}`} size={56} color={GRN_D} />
      <Eq x={1000} y={590} start={at(scene, 8, 0.3)} end={at(scene, 9, 0.3)} tex={`90^\\circ \\div 2 =`} size={64} />
      <Eq x={1000} y={590} start={at(scene, 9, 0.35)} tex={`90^\\circ \\div 2 = 45^\\circ`} size={64} color={GRN_D} />
      <Confetti x={1710} y={500} start={ans} seed={5} />
      <Answer x={1710} y={500} value="45" start={ans} chime={CHIME} />
      <ChoiceChips x={1000} y={800} w={880} start={at(scene, 9, 0.4)} win={1} winAt={chipAt} />
    </>
  );
};

// ---------------------------------------------------------------- solution 2
const ORDER = [1, 4, 7, 2, 5, 8, 3, 6, 1];
const CROSS: Pt = cross(P8[0], P8[3], P8[7], P8[2]);

export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w0 = at(scene, 0, 0.45);
  const w1 = at(scene, 0, 0.98);
  const walk = Math.max(0, Math.min(8, ((f - w0) / (w1 - w0)) * 8));
  const ant = antAt(P8, 3, walk);
  const antO = F(f, w0 - 4, 6) * (1 - F(f, at(scene, 1, 0), 8));
  const ordLit = (j: number) => (f >= w0 && walk >= j - 0.02 ? 1 : 0);
  const crossO = F(f, at(scene, 1, 0.1), 10) * (1 - F(f, at(scene, 2, 0.0), 8));
  const turnO = F(f, at(scene, 1, 0.55), 10) * (1 - F(f, at(scene, 3, 0.0), 8));
  const gapO = (g: number) => F(f, at(scene, 2, 0.1 + g * 0.12), 8) * (1 - F(f, at(scene, 3, 0), 8));
  const spinT = F(f, at(scene, 2, 0.05), Math.round(scene.lines[2].frames * 0.45));
  const spinO = F(f, at(scene, 2, 0.02), 6) * (1 - F(f, at(scene, 3, 0), 8));
  const lapT = Math.max(0, Math.min(3, ((f - at(scene, 3, 0.45)) / (at(scene, 3, 0.95) - at(scene, 3, 0.45))) * 3));
  const lapShow = F(f, at(scene, 3, 0.4), 10);
  const d0 = at(scene, 4, 0.1);
  const d1 = at(scene, 4, 0.7);
  const spin = Math.max(0, Math.min(1, (f - d0) / (d1 - d0)));
  const dialA = -90 - 1080 * (spin * spin * (3 - 2 * spin));
  const lapFrac = lapT >= 3 ? 0.9999 : lapT % 1;
  const lapN = lapT >= 3 ? 3 : Math.floor(lapT) + (lapT % 1 > 0 || lapT === 0 ? 1 : 0);
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P8} k={3} o={0.28} />
        <Chords P={P8} k={3} draw={walk} color={GRN} w={10} o={f >= w0 ? 1 : 0} />
        <Dots P={P8} />
        {range(8).map((i) => {
          const lp = labelPos(i);
          const p: Pt = i === 3 ? [lp[0] - 75 * turnO, lp[1] + 10 * turnO] : lp;
          return <SvgText key={i} p={p} text={String(i + 1)} size={54} o={Math.min(1, pop(f, at(scene, 0, 0.05 + i * 0.05)))} />;
        })}
        {crossO > 0 && (
          <g opacity={crossO}>
            <circle cx={CROSS[0]} cy={CROSS[1]} r={26} fill="none" stroke={GRN_D} strokeWidth={6} />
            <Ant p={CROSS} ang={dirAng(P8[0], P8[3])} s={0.9} />
          </g>
        )}
        {turnO > 0 && (
          <g opacity={turnO}>
            <TurnWedge P={P8} k={3} i={3} r={80} o={0.55} />
            <Seg a={P8[3]} b={[P8[3][0] + (P8[3][0] - P8[0][0]) * 0.18, P8[3][1] + (P8[3][1] - P8[0][1]) * 0.18]} color={VIO} w={6} dash="12 10" />
          </g>
        )}
        {range(3).map((g) => <path key={g} d={pathOf(arcPts(P8, g, g + 1, R + 22))} fill="none" stroke={GAP_COL[g % 2]} strokeWidth={14} opacity={gapO(g)} />)}
        {spinO > 0 && (
          <g opacity={spinO} transform={`rotate(${-135 * spinT} ${CX} ${CY})`}>
            <Seg a={P8[0]} b={P8[3]} color={AMB} w={14} />
          </g>
        )}
        <Ant p={ant.p} ang={ant.ang} o={antO} />
        {lapShow > 0 && (
          <g opacity={lapShow}>
            <circle cx={CX} cy={CY} r={70} fill="none" stroke={C.line} strokeWidth={14} />
            {lapT > 0 && (
              <path d={`M ${CX} ${CY - 70} A 70 70 0 ${lapFrac > 0.5 ? 1 : 0} 0 ${CX - 70 * Math.sin(rad(360 * lapFrac))} ${CY - 70 * Math.cos(rad(360 * lapFrac))}`} fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" />
            )}
            <text x={CX} y={CY + 3} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={64} textAnchor="middle" dominantBaseline="central">
              {lapT > 0 ? lapN : ''}
            </text>
          </g>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 170, display: 'flex', alignItems: 'center', gap: 10, fontSize: 56, fontWeight: 900, opacity: F(f, w0 - 6, 10) }}>
        {ORDER.map((n, j) => (
          <span key={j} style={{ display: 'contents' }}>
            {j > 0 && <span style={{ fontSize: 40, color: C.muted }}>→</span>}
            <span style={{ color: ordLit(j) ? GRN_D : C.muted }}>{n}</span>
          </span>
        ))}
      </div>
      <Tx x={1000} y={300} start={at(scene, 1, 0.1)} end={at(scene, 2, 0)} size={52} weight={800}>
        At a crossing: <span style={{ color: GRN_D }}>straight on</span>.
      </Tx>
      <Tx x={1000} y={400} start={at(scene, 1, 0.5)} end={at(scene, 2, 0)} size={52} weight={800}>
        At a tip: turn <span style={{ color: VIO }}>left</span>.
      </Tx>
      <Tx x={1000} y={300} start={at(scene, 2, 0.3)} end={at(scene, 3, 0)} size={52} weight={800}>
        Each turn = <span style={{ color: AMB }}>3 gaps</span>
      </Tx>
      <Eq x={1000} y={300} start={at(scene, 3, 0.1)} end={at(scene, 4, 0)} tex={`8 \\times 3 = 24 \\text{ gaps}`} />
      <Tx x={1000} y={430} start={at(scene, 3, 0.45)} end={at(scene, 4, 0)} size={50} weight={800}>
        = <span style={{ color: GRN_D }}>3 laps</span> around the middle
      </Tx>
      {F(f, d0 - 10, 10) > 0 && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: F(f, d0 - 10, 10) }}>
          <circle cx={1150} cy={420} r={110} fill="#fff" stroke={C.line} strokeWidth={8} />
          <g transform={`translate(1150 420) rotate(${dialA})`}>
            <line x1={0} y1={0} x2={88} y2={0} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
            <path d="M 104 0 L 78 -17 L 78 17 Z" fill={VIO} />
          </g>
          <circle cx={1150} cy={420} r={10} fill={VIO} />
        </svg>
      )}
      <Eq x={1000} y={600} start={at(scene, 4, 0.7)} tex={`3 \\times 360^\\circ = 1080^\\circ`} size={64} color={GRN_D} />
    </>
  );
};

export const Sol2Tip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V: Pt = [1400, 650];
  const th6 = 0;
  const thN = rad(45);
  const ext = Math.PI;
  const len = 210;
  const end = (a: number, l = len): Pt => [V[0] + l * Math.cos(a), V[1] + l * Math.sin(a)];
  const L = (a: number, b: number, r: number): Pt => {
    let d = b - a;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d <= -Math.PI) d += 2 * Math.PI;
    const m = a + d / 2;
    return [V[0] + r * Math.cos(m), V[1] + r * Math.sin(m)];
  };
  const sch = F(f, at(scene, 0, 0.3), 14);
  const l1 = F(f, at(scene, 1, 0.15), 12);
  const l2 = F(f, at(scene, 2, 0.15), 12);
  const ans = at(scene, 5, 1);
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P8} k={3} o={0.3} />
        <Wedge P={P8} k={3} i={0} o={0.5} />
        <Dots P={P8} />
        <circle cx={P8[0][0]} cy={P8[0][1]} r={40} fill="none" stroke={GRN} strokeWidth={6} opacity={sch} />
        {sch > 0 && (
          <g opacity={sch}>
            <path d={wedgePath(V, th6, thN, 120)} fill={GRN} fillOpacity={0.4} stroke={GRN} strokeWidth={4} opacity={l2} />
            <path d={wedgePath(V, ext, thN, 150)} fill={VIO} fillOpacity={0.35} stroke={VIO} strokeWidth={4} opacity={l2} />
            <Seg a={V} b={end(th6)} color={C.ink} w={10} />
            <Seg a={V} b={end(thN)} color={C.ink} w={10} o={f >= at(scene, 2, 0) ? 1 : 0} />
            <Seg a={V} b={end(ext)} color={VIO} w={8} dash="16 14" />
            <circle cx={V[0]} cy={V[1]} r={12} fill={C.ink} />
            <Ant p={end(th6, 170)} ang={ext} s={0.9} />
            {l1 > 0 && <path d={wedgePath(V, th6, ext, 80).replace('Z', '')} fill="none" stroke={C.ink} strokeWidth={5} opacity={l1 * (1 - l2)} />}
            <SvgText p={L(th6, ext, 112)} text="180°" size={56} o={l1 * (1 - l2)} color={C.ink} />
            <SvgText p={L(th6, thN, 78)} text="tip" size={44} color={GRN_D} o={l2} />
            <SvgText p={L(ext, thN, 100)} text="turn" size={48} color={VIO} o={l2} />
          </g>
        )}
      </Stage>
      <Eq x={1000} y={170} start={at(scene, 2, 0.5)} tex={`\\text{tip} + \\text{turn} = 180^\\circ`} />
      <Eq x={1000} y={260} start={at(scene, 3, 0.2)} tex={`8 \\times 180^\\circ = 1440^\\circ`} size={54} />
      <Eq x={1000} y={350} start={at(scene, 4, 0.3)} tex={`1440^\\circ - 1080^\\circ = 360^\\circ`} size={54} />
      <Eq x={1000} y={450} start={at(scene, 5, 0.25)} tex={`360^\\circ \\div 8 = 45^\\circ`} size={64} color={GRN_D} />
      <Confetti x={1750} y={570} start={ans} seed={7} />
      <Answer x={1750} y={570} value="45" start={ans} chime={CHIME} />
      <Tx x={1000} y={565} start={at(scene, 6, 0.3)} size={40} weight={800}>
        Need the total? Use the walk.
      </Tx>
    </>
  );
};

// ---------------------------------------------------------------- traps
const Gaps: React.FC<{ o: number; r?: number }> = ({ o, r = R + 22 }) => (
  <g opacity={o}>
    {range(8).map((i) => <path key={i} d={pathOf(arcPts(P8, i, i + 1, r))} fill="none" stroke={GAP_COL[i % 2]} strokeWidth={16} />)}
  </g>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arc = arcPts(P8, 3, 5);
  const long = arcPts(P8, 5, 3);
  const a0 = F(f, at(scene, 0, 0.05), 12);
  const l1 = F(f, at(scene, 1, 0.1), 14) * (1 - F(f, at(scene, 1, 0.65), 10));
  const pul = F(f, at(scene, 1, 0.7), 10) * (1 - F(f, at(scene, 2, 0), 10));
  const gaps = F(f, at(scene, 3, 0.05), 14) * (1 - F(f, at(scene, 4, 0.0), 10) * 0.6);
  const ruler = (v: number) => 1020 + v * 5.2;
  const rO = F(f, at(scene, 3, 0.3), 12);
  const btw = F(f, at(scene, 4, 0.1), 12);
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P8} k={3} o={0.35} />
        <Seg a={P8[0]} b={P8[3]} color={GRN} w={8} o={0.6} />
        <Seg a={P8[0]} b={P8[5]} color={GRN} w={8} o={0.6} />
        <path d={pathOf(arc)} fill="none" stroke={AMB} strokeWidth={18} strokeLinecap="round" opacity={a0 * (1 - l1) * (1 - F(f, at(scene, 2, 0), 10)) * 0.9 + pul * (0.5 + 0.5 * Math.sin(f / 4)) * 0.9} />
        <path d={pathOf(long)} fill="none" stroke={RED} strokeWidth={18} strokeLinecap="round" opacity={l1 * 0.9} />
        <SvgText p={polar(rad(60), R + 62)} text="90°" size={54} color={ARC_C} o={a0 * (1 - F(f, at(scene, 1, 0), 10))} />
        <SvgText p={polar(rad(-100), R + 62)} text="wrong arc" size={50} color={RED} o={l1} />
        <Dots P={P8} />
        <Gaps o={gaps} />
      </Stage>
      {/* D */}
      <Chip x={1000} y={170} start={at(scene, 0, 0.1)} end={at(scene, 1, 0)} letter="D" value="90°" color={RED} />
      <Eq x={1000} y={290} start={at(scene, 0, 0.3)} end={at(scene, 1, 0)} tex={`\\text{arc} = 90^\\circ \\;\\checkmark`} />
      <Eq x={1000} y={410} start={at(scene, 0, 0.55)} end={at(scene, 1, 0)} tex={`\\text{tip} = 90^\\circ`} strike={at(scene, 0, 0.75)} />
      <Tx x={1000} y={530} start={at(scene, 0, 0.8)} end={at(scene, 1, 0)} size={54} weight={900} color={RED}>
        The tip is half!
      </Tx>
      {/* E */}
      <Chip x={1000} y={170} start={at(scene, 1, 0.1)} end={at(scene, 2, 0)} letter="E" value="135°" color={RED} />
      <Tx x={1000} y={290} start={at(scene, 1, 0.3)} end={at(scene, 2, 0)} size={50} weight={800} color={RED}>
        long arc: 6 × 45° = 270°
      </Tx>
      <Tx x={1000} y={400} start={at(scene, 1, 0.65)} end={at(scene, 2, 0)} size={50} weight={800} color={AMB}>
        270° ÷ 2 = 135°
      </Tx>
      <Tx x={1000} y={510} start={at(scene, 1, 0.8)} end={at(scene, 2, 0)} size={50} weight={800} color={AMB}>
        We need this arc instead
      </Tx>
      {/* A and C */}
      <Chip x={1000} y={170} start={at(scene, 2, 0.1)} end={at(scene, 3, 0)} letter="A" value="30°" color={RED} />
      <Chip x={1300} y={170} start={at(scene, 2, 0.4)} end={at(scene, 3, 0)} letter="C" value="60°" color={RED} />
      <Eq x={1000} y={290} start={at(scene, 2, 0.35)} end={at(scene, 3, 0)} tex={`30^\\circ \\;\\Rightarrow\\; \\text{arc } 60^\\circ`} size={52} />
      <Eq x={1000} y={400} start={at(scene, 2, 0.65)} end={at(scene, 3, 0)} tex={`60^\\circ \\;\\Rightarrow\\; \\text{arc } 120^\\circ`} size={52} />
      {/* ruler of gaps */}
      <Tx x={1000} y={170} start={at(scene, 3, 0.1)} size={54} weight={900}>
        Each gap: 360° ÷ 8 = <span style={{ color: GRN_D }}>45°</span>
      </Tx>
      {rO > 0 && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: rO }}>
          <line x1={ruler(0)} y1={520} x2={ruler(150)} y2={520} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
          {[45, 90, 135].map((v) => (
            <g key={v}>
              <line x1={ruler(v)} y1={495} x2={ruler(v)} y2={545} stroke={C.ink} strokeWidth={8} />
              <text x={ruler(v)} y={455} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle">{v}°</text>
            </g>
          ))}
          {[60, 120].map((v) => (
            <g key={v} opacity={btw}>
              <circle cx={ruler(v)} cy={520} r={16} fill={RED} />
              <text x={ruler(v)} y={600} fill={RED} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle">{v}°</text>
            </g>
          ))}
        </svg>
      )}
      <Tx x={1000} y={680} start={at(scene, 4, 0.3)} size={50} weight={900} color={RED}>
        A and C are not tips of this star.
      </Tx>
    </>
  );
};

// ---------------------------------------------------------------- variant
const Wedge12: React.FC<{ o: number }> = ({ o }) => <>{range(12).map((i) => <Wedge key={i} P={P12} k={5} i={i} o={o} r={34} />)}</>;

export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = Math.max(0, Math.min(12, ((f - at(scene, 1, 0.1)) / (at(scene, 1, 0.6) - at(scene, 1, 0.1))) * 12));
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P12} k={5} draw={draw} />
        <Dots P={P12} r={10} start={(i) => at(scene, 0, 0.1 + i * 0.05)} />
      </Stage>
      <Tx x={1000} y={230} start={at(scene, 0, 0.5)} size={60} weight={900} w={880}>
        <span style={{ color: GRN_D }}>12</span> points around a circle
      </Tx>
      <Tx x={1000} y={360} start={at(scene, 1, 0.1)} size={60} weight={900} w={880}>
        joined <span style={{ color: VIO }}>5</span> steps away
      </Tx>
      <Eq x={1000} y={500} start={at(scene, 1, 0.65)} tex={`\\text{angle at each tip} = \\,?`} size={56} box />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <CircleBase />
      <Wedge12 o={0.3} />
      <Chords P={P12} k={5} />
      <Dots P={P12} r={10} />
    </Stage>
    <Tx x={1440} y={120} start={4} size={52} weight={800} w={820} align="center">
      12 points, joined 5 steps away. Angle at each tip?
    </Tx>
    <Countdown scene={scene} seconds={5} x={1440} y={610} tick={TICK} />
  </>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arc = arcPts(P12, 5, 7);
  const l0 = F(f, at(scene, 0, 0.45), 12);
  const l1 = F(f, at(scene, 1, 0.05), 14);
  const ans = at(scene, 3, 1);
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P12} k={5} o={0.3} />
        <Wedge P={P12} k={5} i={0} r={46} o={0.5 * l0} />
        <Seg a={P12[0]} b={P12[5]} color={GRN} w={11} o={l0} />
        <Seg a={P12[0]} b={P12[7]} color={GRN} w={11} o={l0} />
        {l1 > 0 && <path d={pathOf(arc, l1)} fill="none" stroke={AMB} strokeWidth={20} strokeLinecap="round" />}
        <Dots P={P12} r={10} />
        {range(12).map((i) => <SvgText key={i} p={labelPos(i, P12, 58)} text={String(i + 1)} size={50} o={Math.min(1, pop(f, at(scene, 0, 0.04 + i * 0.03)))} />)}
      </Stage>
      <Eq x={1000} y={170} start={at(scene, 1, 0.5)} tex={`360^\\circ \\div 12 = 30^\\circ`} size={58} />
      <Eq x={1000} y={290} start={at(scene, 2, 0.15)} tex={`2 \\times 30^\\circ = 60^\\circ`} size={58} />
      <Eq x={1000} y={410} start={at(scene, 2, 0.5)} end={at(scene, 3, 0.3)} tex={`60^\\circ \\div 2 =`} size={64} />
      <Eq x={1000} y={410} start={at(scene, 3, 0.35)} tex={`60^\\circ \\div 2 = 30^\\circ`} size={64} color={GRN_D} />
      <Confetti x={1740} y={560} start={ans} seed={9} />
      <Answer x={1740} y={560} value="30" start={ans} chime={CHIME} />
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
        <Chords P={P8} k={3} o={0.35} />
        {range(8).map((i) => <Wedge key={i} P={P8} k={3} i={i} o={0.5} />)}
        <Dots P={P8} />
      </Stage>
      <Eq x={1000} y={220} start={at(scene, 0, 0.35)} tex={`\\text{tip} = \\dfrac{1}{2} \\times \\text{arc}`} size={60} box />
      <Tx x={1000} y={450} start={at(scene, 1, 0.2)} size={54} weight={900}>
        <span style={{ color: AMB }}>count gaps</span> → <span style={{ color: VIO }}>degrees</span> → <span style={{ color: GRN_D }}>half</span>
      </Tx>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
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
  sol2: Sol2,
  'sol2-tip': Sol2Tip,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 8-point star, one tip green with "?°", no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How</span>, <span key="b" style={{ color: C.red }}>Pointy?</span>]}>
    <svg viewBox="140 80 770 770" style={{ width: '100%', height: '100%' }}>
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.line} strokeWidth={6} />
      <Wedge P={P8} k={3} i={0} r={110} o={0.75} />
      <Chords P={P8} k={3} w={9} />
      <Dots P={P8} r={14} />
      <SvgText p={[CX, 330]} text="?°" size={120} color={GRN_D} />
    </svg>
  </ThumbFrame>
);
void fadeUp;
