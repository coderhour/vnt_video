import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-small-ball-between-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const R3 = Math.sqrt(3);
const INF = 1e9;
const BLUE = '#5b7bb8';

// ---------- word timing (words.json) ----------

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = word of the phrase to cue on, `nth` = which occurrence). Throws when absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small SVG / HTML helpers ----------

const Lbl: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number; rot?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, t, color = C.ink, size = 50, o = 1, rot = 0, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(48, size)} textAnchor={anchor} dominantBaseline="middle" transform={rot ? `rotate(${rot} ${p[0]} ${p[1]})` : undefined} paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; p?: number; color: string; w?: number; dash?: string; o?: number }> = ({ a, b, p = 1, color, w = 7, dash, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Ring: React.FC<{ c: Pt; r: number; color: string; o: number }> = ({ c, r, color, o }) =>
  o <= 0 ? null : <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={12} opacity={o} />;

/** Vertical bracket from y1 to y2 at x, label on the left. */
const VBr: React.FC<{ x: number; y1: number; y2: number; t: string; color: string; o: number; size?: number }> = ({ x, y1, y2, t, color, o, size = 50 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${x + 14} ${y1} L ${x} ${y1} L ${x} ${y2} L ${x + 14} ${y2}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Lbl p={[x - 14, (y1 + y2) / 2]} t={t} color={color} size={size} anchor="end" />
    </g>
  );

/** Short cross tick at point p on a line along direction (ux, uy). */
const Tick: React.FC<{ p: Pt; u: Pt; color: string; o: number }> = ({ p, u, color, o }) =>
  o <= 0 ? null : <line x1={p[0] - u[1] * 16} y1={p[1] + u[0] * 16} x2={p[0] + u[1] * 16} y2={p[1] - u[0] * 16} stroke={color} strokeWidth={7} strokeLinecap="round" opacity={o} />;

const RightAngle: React.FC<{ p: Pt; dx: number; dy: number; color: string; o: number }> = ({ p, dx, dy, color, o }) =>
  o <= 0 ? null : <path d={`M ${p[0] + dx * 30} ${p[1]} L ${p[0] + dx * 30} ${p[1] + dy * 30} L ${p[0]} ${p[1] + dy * 30}`} stroke={color} strokeWidth={5} fill="none" opacity={o} />;

const Check: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <svg width={80} height={80} viewBox="0 0 80 80" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) * (1 - ease(f, end, 8)) }}>
      <circle cx={40} cy={40} r={38} fill={C.green} />
      <path d="M20 41 L35 56 L61 26" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** A maths line on the right panel: fades up at `start`, out at `end`. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f >= end + 8) return null;
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 8)) }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in when said (a total shows only when spoken). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end + 8) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end, 8) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const pulse = (f: number, start: number, dur = 30) => (f < start || f > start + dur ? 0 : Math.sin(((f - start) / dur) * Math.PI));

// ---------- the 3D view (oblique, top view rotated): three big balls, small one between ----------

const CA: Pt = [1220, 489];
const CB: Pt = [912, 609];
const CCC: Pt = [748, 462];
const LOW: Pt = [960, 695];
const BIG = 240;
const SMALL = 62; // off scale on purpose: a ruler must not read the answer (verify.py asserts it)

type V = (p: Pt) => Pt;
const view = (s: number, cx: number, cy: number): V => (p) => [cx + (p[0] - 984) * s, cy + (p[1] - 535) * s];

const Grads: React.FC = () => (
  <defs>
    <radialGradient id="bb-big" cx="38%" cy="32%" r="75%">
      <stop offset="0" stopColor="#ffffff" />
      <stop offset="0.55" stopColor="#c9d8f6" />
      <stop offset="1" stopColor="#8fa8e0" />
    </radialGradient>
    <radialGradient id="bb-low" cx="38%" cy="32%" r="75%">
      <stop offset="0" stopColor="#e6fbf2" />
      <stop offset="0.6" stopColor="#4fd9a4" />
      <stop offset="1" stopColor="#0cc281" />
    </radialGradient>
  </defs>
);

const Ball: React.FC<{ c: Pt; r: number; fill: string; stroke: string; o?: number; sw?: number }> = ({ c, r, fill, stroke, o = 1, sw = 5 }) => (
  <circle cx={c[0]} cy={c[1]} r={r} fill={`url(#${fill})`} stroke={stroke} strokeWidth={sw} opacity={o} />
);

/** Draw back to front: C, A, small, B (B is see-through: it covers the whole small ball in this view). */
const Stack3D: React.FC<{ v: V; s: number; hiLow?: number; hiBig?: number; bAlpha?: number; table?: boolean }> = ({ v, s, hiLow = 0, hiBig = 0, bAlpha = 0.5, table = true }) => {
  const lo = v(LOW);
  const sw = Math.max(4, 6 * s);
  return (
    <>
      <Grads />
      {table && <ellipse cx={v([984, 700])[0]} cy={v([984, 700])[1]} rx={540 * s} ry={150 * s} fill="#e6e9f2" />}
      <Ball c={v(CCC)} r={BIG * s} fill="bb-big" stroke={BLUE} sw={sw} />
      <Ball c={v(CA)} r={BIG * s} fill="bb-big" stroke={BLUE} sw={sw} />
      <Ball c={lo} r={SMALL * s * (1 + 0.14 * hiLow)} fill="bb-low" stroke={C.primary} sw={sw} />
      <Ball c={v(CB)} r={BIG * s} fill="bb-big" stroke={BLUE} o={bAlpha} sw={sw} />
      <Ring c={lo} r={SMALL * s + 14 * s} color={C.amber} o={hiLow} />
      <Ring c={v(CA)} r={BIG * s + 10} color={C.amber} o={hiBig} />
    </>
  );
};

// ---------- top view (1 unit = 192 px) ----------

const U = 170;
const TO: Pt = [560, 480];
const TA: Pt = [TO[0] + (2 / R3) * U, 480];
const TB: Pt = [TO[0] - U / R3, 480 - U];
const TC: Pt = [TO[0] - U / R3, 480 + U];
const TM: Pt = [TB[0], 480];
const PANEL_T = 1000;

const Disk: React.FC<{ c: Pt; r: number; o?: number }> = ({ c, r, o = 1 }) => <circle cx={c[0]} cy={c[1]} r={r} fill={C.blue} fillOpacity={0.1 * o} stroke={BLUE} strokeWidth={6} strokeOpacity={o} />;

// ---------- side slice (small ball r = 1/3, big ball 1; gap = 2/sqrt(3)) ----------

const GAP = 2 / R3;
const mk = (u: number, x0: number, tb: number) => {
  const L: Pt = [x0, tb - u / 3];
  const K: Pt = [x0 + GAP * u, tb - u / 3];
  const A: Pt = [x0 + GAP * u, tb - u];
  const T: Pt = [L[0] + (A[0] - L[0]) / 4, L[1] + (A[1] - L[1]) / 4]; // touching point, 1/4 of the way from L
  return { u, x0, tb, L, K, A, T, rb: u, rs: u / 3 };
};
type Geo = ReturnType<typeof mk>;
const G1 = mk(300, 420, 800);

const SliceBase: React.FC<{ g: Geo; tableFrom: number; tableTo: number; hiSmall?: number; hiBig?: number; o?: number }> = ({ g, tableFrom, tableTo, hiSmall = 0, hiBig = 0, o = 1 }) => (
  <g opacity={o}>
    <line x1={tableFrom} y1={g.tb} x2={tableTo} y2={g.tb} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    <circle cx={g.A[0]} cy={g.A[1]} r={g.rb} fill={C.blue} fillOpacity={0.12} stroke={BLUE} strokeWidth={6} />
    <circle cx={g.L[0]} cy={g.L[1]} r={g.rs} fill={C.primary} fillOpacity={0.2} stroke={C.primary} strokeWidth={6} />
    <Ring c={g.L} r={g.rs + 8} color={C.amber} o={hiSmall} />
    <Ring c={g.A} r={g.rb + 8} color={C.amber} o={hiBig} />
    <Dot p={g.A} color={C.ink} r={9} />
    <Dot p={g.L} color={C.primary} r={10} />
  </g>
);

const midp = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = view(0.95, 984, 505);
  const hp = pulse(f, wf(scene, 0, 'small ball'), 40);
  return (
    <Stage>
      <Stack3D v={v} s={0.95} hiLow={hp} />
      <Lbl p={v([1075, 690])} t="?" color={C.red} size={120} o={ease(f, wf(scene, 1, 'how small'), 12)} />
    </Stage>
  );
};

const Q_CHOICES = ['\\dfrac{2\\sqrt{3}-3}{3}', '\\dfrac{1}{4}', '\\dfrac{1}{3}', '\\dfrac{1}{2}', '\\dfrac{2}{3}'];
const choiceItems = Q_CHOICES.map((c) => <Tex key={c} tex={c} size={56} />);
const NOTE = 'figure not to scale';

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.7;
  const v = view(s, 1484, 480);
  const lo = v(LOW);
  const cs = [wf(scene, 5, 'choice'), wf(scene, 6, 'one over four'), wf(scene, 6, 'one over three'), wf(scene, 6, 'one over two'), wf(scene, 6, 'two over three')];
  const touch: Pt[] = [midp(CA, CCC), midp(CA, CB), midp(CB, CCC)].map(v);
  const fl = wf(scene, 2, 'touches');
  return (
    <>
      <div style={{ position: 'absolute', left: 70, top: 150, width: 1010, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        Three balls of <Mark on={wf(scene, 1, 'radius one')}>radius 1</Mark> rest on a flat table, each touching the other two. A <Mark on={wf(scene, 3, 'small ball')}>smaller ball</Mark> also rests on the table and touches all three of them. What is{' '}
        <Mark on={wf(scene, 4, 'radius')}>the radius of the smaller ball</Mark>?
      </div>
      <Choices x={70} y={610} items={Q_CHOICES.map((c, i) => <Tex key={c} tex={c} size={56} color={f >= cs[i] ? C.violet : C.ink} />)} start={() => -20} />
      <Stage>
        <Stack3D v={v} s={s} hiLow={ease(f, wf(scene, 3, 'small ball'), 10) * fadeTo(f, at(scene, 4), 0, 10)} />
        <Lbl p={[v(CA)[0], v(CA)[1] - 90]} t="radius 1" size={50} o={ease(f, wf(scene, 1, 'radius one'), 12)} />
        {touch.map((p, i) => (
          <Ring key={i} c={p} r={36} color={C.amber} o={pulse(f, fl + i * 10, 34)} />
        ))}
        <Lbl p={[lo[0], lo[1] + 100]} t="radius = ?" color={C.red} size={50} o={ease(f, wf(scene, 4, 'radius'), 12)} />
        <Lbl p={[1484, 775]} t={NOTE} color={C.muted} />
      </Stage>
    </>
  );
};

/** The whole question, always on screen (asked, pause). */
const PromptCard: React.FC = () => (
  <div style={{ position: 'absolute', left: 70, top: 150, width: 1010, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    Three balls of radius 1 rest on a flat table, each touching the other two. A smaller ball also rests on the table and touches all three of them. What is the radius of the smaller ball?
  </div>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fig = fadeTo(f, wf(scene, 1, 'when two balls'), 0, 14);
  const o2 = ease(f, wf(scene, 1, 'when two balls'), 14);
  const chip = (y: number, color: string, start: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 1120, top: y, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '16px 34px', fontSize: 48, fontWeight: 800, boxShadow: '0 6px 20px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{children}</div>
  );
  const tb = 800;
  const bc: Pt = [1330, tb - 170];
  const sc: Pt = [1660, tb - 80];
  const c1: Pt = [1385, 570];
  const c2: Pt = [c1[0] + 130 + 65, 570]; // the two circles touch
  return (
    <>
      <PromptCard />
      <Choices x={70} y={610} items={choiceItems} start={() => -20} />
      {chip(140, C.violet, wf(scene, 0, 'every ball'), <>height of center = <span style={{ color: C.violet }}>its radius</span></>)}
      {chip(270, C.green, wf(scene, 1, 'our tool'), <>touching: <span style={{ color: C.green }}>sum of radii</span></>)}
      <Stage>
        <g opacity={fig}>
          <line x1={1130} y1={tb} x2={1850} y2={tb} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <circle cx={bc[0]} cy={bc[1]} r={170} fill={C.blue} fillOpacity={0.14} stroke={BLUE} strokeWidth={7} />
          <circle cx={sc[0]} cy={sc[1]} r={80} fill={C.primary} fillOpacity={0.2} stroke={C.primary} strokeWidth={7} />
          <Seg a={[bc[0], tb]} b={bc} p={ease(f, wf(scene, 0, 'each center'), 16)} color={C.violet} w={9} />
          <Seg a={[sc[0], tb]} b={sc} p={ease(f, wf(scene, 0, 'each center') + 8, 16)} color={C.violet} w={9} />
          <Dot p={bc} color={C.ink} r={10} />
          <Dot p={sc} color={C.ink} r={10} />
          <Lbl p={[bc[0] + 50, bc[1] + 85]} t="R" color={C.violet} size={60} o={ease(f, wf(scene, 0, 'one radius'), 10)} />
          <Lbl p={[sc[0] + 34, sc[1] + 34]} t="r" color={C.violet} size={60} o={ease(f, wf(scene, 0, 'one radius') + 6, 10)} />
        </g>
        <g opacity={o2}>
          <circle cx={c1[0]} cy={c1[1]} r={130} fill={C.blue} fillOpacity={0.14} stroke={BLUE} strokeWidth={7} />
          <circle cx={c2[0]} cy={c2[1]} r={65} fill={C.primary} fillOpacity={0.2} stroke={C.primary} strokeWidth={7} />
          <Seg a={c1} b={c2} p={ease(f, wf(scene, 1, 'centers'), 16)} color={C.red} w={8} dash="22 14" />
          <Dot p={c1} color={C.ink} r={11} />
          <Dot p={c2} color={C.ink} r={11} />
          <Lbl p={[c1[0] + 60, c1[1] - 44]} t="R" color={BLUE} size={60} o={ease(f, wf(scene, 1, 'radii'), 10)} />
          <Lbl p={[c2[0] - 20, c2[1] - 34]} t="r" color={C.primary} size={60} o={ease(f, wf(scene, 1, 'radii'), 10)} />
          <Lbl p={[(c1[0] + c2[0]) / 2, 750]} t="R + r" color={C.red} size={64} o={ease(f, wf(scene, 1, 'added'), 12)} />
        </g>
      </Stage>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const s = 0.28;
  return (
    <>
      <PromptCard />
      <Choices x={70} y={610} items={choiceItems} start={() => -20} />
      <Stage>
        <Stack3D v={view(s, 1500, 196)} s={s} />
        <Lbl p={[1500, 315]} t={NOTE} color={C.muted} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1500} y={602} tick={TICK} />
    </>
  );
};

// ----- Solution 1, part 1: the top view -----

const SolTop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const top = ease(f, L(0, 'look'), 16);
  const v3 = view(0.7, 560, 470);
  const aoThird: Pt = [TA[0] - (TA[0] - TM[0]) / 3, 480];
  const nrm: Pt = [0.5 * 58, -0.866 * 58];
  const ab0: Pt = [TB[0] + (TA[0] - TB[0]) * 0.16 + nrm[0], TB[1] + (TA[1] - TB[1]) * 0.16 + nrm[1]];
  const dir: Pt = [-1, 0];
  const t8 = L(8, 'four over nine', 0, 1);
  return (
    <>
      <Stage>
        <g opacity={1 - top}>
          <Stack3D v={v3} s={0.7} />
        </g>
        <g opacity={top}>
          {[TA, TB, TC].map((p, i) => (
            <Disk key={i} c={p} r={U} />
          ))}
          {[TA, TB, TC].map((p, i) => (
            <Dot key={i} p={p} color={C.amber} r={13} o={ease(f, L(1, 'all three') + i * 8, 8)} />
          ))}
          <Lbl p={[TA[0] + 40, TA[1] - 34]} t="A" color={C.amber} o={ease(f, L(1, 'all three'), 8)} />
          <Lbl p={[TB[0] - 40, TB[1] - 34]} t="B" color={C.amber} o={ease(f, L(1, 'all three') + 8, 8)} />
          <Lbl p={[TC[0] - 40, TC[1] + 34]} t="C" color={C.amber} o={ease(f, L(1, 'all three') + 16, 8)} />
          {/* L2: AB = 1 + 1 = 2 */}
          <Seg a={TA} b={TB} p={ease(f, L(2, 'two big'), 16)} color={C.amber} w={11} o={fadeTo(f, at(scene, 3, 0.1), 0.5)} />
          <Lbl p={ab0} t="1 + 1" color={C.amber} rot={30} anchor="start" o={ease(f, L(2, 'one plus one'), 10) * fadeTo(f, L(2, 'which is two'), 0, 6)} />
          <Lbl p={ab0} t="1 + 1 = 2" color={C.amber} rot={30} anchor="start" o={ease(f, L(2, 'which is two'), 10)} />
          {/* L3: the triangle */}
          <path d={`M ${TA.join(' ')} L ${TB.join(' ')} L ${TC.join(' ')} Z`} fill={C.violet} fillOpacity={0.12 * ease(f, L(3, 'equilateral'), 16)} stroke={C.violet} strokeWidth={9} strokeLinejoin="round" strokeDasharray="1" pathLength={1} strokeDashoffset={1 - ease(f, L(3, 'equilateral'), 20)} />
          <Lbl p={[TB[0] - 58, 480]} t="side 2" color={C.violet} rot={-90} o={ease(f, L(3, 'side two'), 10)} />
          {/* L4: the small ball is over the middle */}
          <Dot p={TO} color={C.primary} r={17} o={ease(f, L(4, 'in the middle'), 8)} />
          <Lbl p={[TO[0], TO[1] - 44]} t="O" color={C.primary} o={ease(f, L(4, 'in the middle'), 8)} />
          {/* L5: the height AM */}
          <Seg a={TA} b={TM} p={ease(f, L(5, 'height'), 18)} color={C.red} w={8} dash="20 12" />
          <Dot p={TM} color={C.red} r={11} o={ease(f, L(5, 'height'), 8)} />
          <Lbl p={[TM[0] + 4, TM[1] + 46]} t="M" color={C.red} o={ease(f, L(5, 'height'), 8)} />
          <RightAngle p={TM} dx={1} dy={-1} color={C.red} o={ease(f, L(5, 'height') + 10, 8)} />
          <Lbl p={[midp(TA, TO)[0], 536]} t="AO = ?" color={C.red} o={ease(f, L(5, 'how far'), 10) * fadeTo(f, L(7, 'two thirds'), 0, 8)} />
          {/* L6: BM = 1 */}
          <Seg a={TB} b={TM} p={ease(f, L(6, 'one squared'), 14)} color={C.violet} w={9} />
          <Lbl p={[TM[0] + 34, 395]} t="1" color={C.violet} o={ease(f, L(6, 'one squared'), 10)} />
          {/* L7: AO is 2/3 of AM */}
          <Seg a={TA} b={TO} p={ease(f, L(7, 'two thirds'), 14)} color={C.green} w={12} />
          <Tick p={aoThird} u={dir} color={C.green} o={ease(f, L(7, 'the way'), 8)} />
          <Tick p={TO} u={dir} color={C.green} o={ease(f, L(7, 'the way') + 6, 8)} />
          <Lbl p={[midp(TA, TO)[0], 536]} t="AO" color={C.green} o={ease(f, L(7, 'two thirds') + 6, 10)} />
        </g>
      </Stage>
      <Pill x={PANEL_T} y={125} color={C.amber} style={{ ...fadeUp(f, L(1, 'one above')), fontSize: 48 }}>all centers at height 1</Pill>
      <Pill x={PANEL_T} y={225} color={C.primary} style={{ ...fadeUp(f, L(4, 'in the middle')), fontSize: 48 }}>small ball: center over O</Pill>
      <EqSplit x={PANEL_T} y={340} parts={[['AM^2 = 2^2 - 1^2', L(6, 'two squared')], ['= 4 - 1', L(6, 'four minus')], ['= 3', L(6, 'which is three', 2)]]} />
      <Eq x={PANEL_T} y={440} start={L(7, 'two thirds')} tex="AO = \dfrac{2}{3}\, AM" color={C.green} />
      <Eq x={PANEL_T + 440} y={440} start={L(8, 'square')} tex="\left(\dfrac{2}{3}\right)^2 = \dfrac{4}{9}" />
      <EqSplit x={PANEL_T} y={655} parts={[['AO^2 = \\dfrac{4}{9} \\times 3', L(8, 'of three')], ['= \\dfrac{4}{3}', L(8, 'is four over three', 1)]]} lastColor={C.green} />
      <Boxed x={PANEL_T - 20} y={635} w={590} h={185} start={t8 + 60} />
    </>
  );
};

// ----- Solution 1, part 2: the side slice -----

const SolSide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const mini = ease(f, L(0, 'slice'), 14) * fadeTo(f, L(1, 'call'), 0, 12);
  const sl = ease(f, L(1, 'call'), 14);
  const P0 = 1120;
  const tR = L(8, 'one over three');
  const done = lineEnd(scene, 8);
  const rowsOut = L(9, 'its square') - 8;
  const mu = 130;
  const mO: Pt = [560, 470];
  const mA: Pt = [mO[0] + (2 / R3) * mu, 470];
  const mB: Pt = [mO[0] - mu / R3, 470 - mu];
  const mC: Pt = [mO[0] - mu / R3, 470 + mu];
  const midLA = midp(g.L, g.A);
  const midKA = midp(g.K, g.A);
  return (
    <>
      <Stage>
        {/* L0: small top view with the cut line A-O */}
        <g opacity={mini}>
          {[mA, mB, mC].map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={mu} fill={C.blue} fillOpacity={0.1} stroke={BLUE} strokeWidth={6} />
          ))}
          <Seg a={[mA[0] + 120, 470]} b={[230, 470]} p={ease(f, L(0, 'slice'), 18)} color={C.amber} w={11} />
          <Dot p={mO} color={C.primary} r={13} />
          <Lbl p={[mA[0], 540]} t="cut" color={C.amber} o={ease(f, L(0, 'one big'), 10)} />
        </g>
        <g opacity={sl}>
          <SliceBase g={g} tableFrom={140} tableTo={1090} hiSmall={pulse(f, L(1, 'small radius'), 30)} />
          {/* L1: r */}
          <Seg a={g.L} b={[g.L[0] - g.rs, g.L[1]]} p={ease(f, L(1, 'radius r', 1), 8)} color={C.primary} w={8} />
          <Lbl p={[g.L[0] - g.rs / 2, g.L[1] - 36]} t="r" color={C.primary} size={56} o={ease(f, L(1, 'radius r', 1), 8)} />
          <VBr x={300} y1={g.tb} y2={g.L[1]} t="r" color={C.primary} o={ease(f, L(1, 'is r above', 1), 10)} />
          {/* L2: the up-down gap 1 - r */}
          <VBr x={200} y1={g.tb} y2={g.A[1]} t="1" color={C.ink} o={ease(f, L(2, 'one above'), 10)} />
          <Seg a={g.K} b={g.A} p={ease(f, L(2, 'up down'), 14)} color={C.amber} w={9} />
          <Lbl p={[g.K[0] + 36, midKA[1]]} t="1 − r" color={C.amber} anchor="start" o={ease(f, L(2, 'one minus r'), 10) * fadeTo(f, L(10, 'legs'), 0, 8)} />
          <Lbl p={[g.K[0] + 36, midKA[1]]} t="2/3" color={C.amber} anchor="start" o={ease(f, L(10, 'legs'), 10)} />
          <Dot p={g.K} color={C.ink} r={8} o={ease(f, L(2, 'up down'), 8)} />
          {/* L3: the side-to-side gap */}
          <Seg a={g.L} b={g.K} p={ease(f, L(3, 'side to side'), 16)} color={C.violet} w={9} />
          <Lbl p={[midp(g.L, g.K)[0] + 20, g.L[1] + 52]} t="gap" color={C.violet} o={ease(f, L(3, 'gap'), 10)} />
          {/* L4: the slanted distance through the touching point */}
          <Seg a={g.L} b={g.A} p={ease(f, L(4, 'slanted'), 16)} color={C.red} w={9} />
          <Dot p={g.T} color={C.red} r={12} o={ease(f, L(4, 'balls touch'), 8)} />
          <Lbl p={[midLA[0] - 28, midLA[1] - 46]} t="1 + r" color={C.red} rot={-30} o={ease(f, L(4, 'one plus r'), 10) * fadeTo(f, L(9, 'four over three'), 0, 8)} />
          <Lbl p={[midLA[0] - 20, midLA[1] - 54]} t="1 + 1/3 = 4/3" color={C.red} rot={-30} o={ease(f, L(9, 'four over three'), 10)} />
        </g>
      </Stage>
      <Eq x={P0} y={150} start={L(3, 'four over three')} end={L(5, 'pythagoras')} tex="\text{gap}^2 = \dfrac{4}{3}" color={C.violet} />
      <EqSplit x={P0} y={140} end={rowsOut} parts={[['(1 + r)^2', L(5, 'one plus r')], ['= (1 - r)^2', L(5, 'equals')], ['{}+ \\dfrac{4}{3}', L(5, 'plus four')]]} />
      <Eq x={P0} y={270} start={L(6, 'expand')} end={L(6, 'cancel')} tex="1 + 2r + r^2" />
      <Eq x={P0} y={340} start={L(6, 'expand')} end={L(6, 'cancel')} tex="= 1 - 2r + r^2 + \dfrac{4}{3}" />
      <Eq x={P0} y={270} start={L(6, 'cancel')} end={rowsOut} tex="\cancel{1} + 2r + \cancel{r^2}" />
      <Eq x={P0} y={340} start={L(6, 'cancel')} end={rowsOut} tex="= \cancel{1} - 2r + \cancel{r^2} + \dfrac{4}{3}" />
      <Eq x={P0} y={480} start={L(7, 'two r')} end={rowsOut} tex="2r = \dfrac{4}{3} - 2r" />
      <Eq x={P0} y={645} start={L(7, 'so four r')} end={rowsOut} tex="4r = \dfrac{4}{3}" />
      <Eq x={P0 + 250} y={620} start={tR} end={rowsOut} tex="r = \dfrac{1}{3}" color={C.green} size={72} />
      <Answer x={1755} y={580} value="C" chime={CHIME} start={done} />
      <Confetti x={1755} y={580} start={done} seed={11} />
      {/* L9-L10: the check */}
      <Eq x={P0} y={125} start={L(9, 'its square')} tex="\dfrac{4^2}{3^2} = \dfrac{16}{9}" />
      <EqSplit x={P0} y={300} parts={[['\\text{gap}^2 = \\dfrac{4}{3}', L(10, 'legs')], ['= \\dfrac{12}{9}', L(10, 'twelve over nine')]]} />
      <EqSplit x={P0} y={470} parts={[['\\dfrac{2^2}{3^2}', L(10, 'and four')], ['= \\dfrac{4}{9}', L(10, 'and four over nine', 1)]]} />
      <EqSplit x={P0} y={645} parts={[['\\dfrac{12}{9} + \\dfrac{4}{9}', L(10, 'they add')], ['= \\dfrac{16}{9}', L(10, 'sixteen over nine')]]} lastColor={C.green} />
      <Check x={1530} y={680} start={lineEnd(scene, 10)} />
    </>
  );
};

// ----- Solution 2: the shortcut R, r -----

const G2 = mk(220, 260, 780);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G2;
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const o = ease(f, L(0, 'shortcut'), 14);
  const midLA = midp(g.L, g.A);
  const X = 800;
  const off4 = L(4, 'test');
  return (
    <>
      <Stage>
        <g opacity={o}>
          <SliceBase g={g} tableFrom={100} tableTo={780} />
          <Seg a={g.A} b={[g.A[0] + g.rb, g.A[1]]} p={ease(f, L(1, 'big r'), 10)} color={BLUE} w={8} />
          <Lbl p={[g.A[0] + g.rb / 2, g.A[1] - 42]} t="R" color={BLUE} size={60} o={ease(f, L(1, 'big r'), 10)} />
          <Seg a={g.L} b={[g.L[0] - g.rs, g.L[1]]} p={ease(f, L(1, 'small r'), 10)} color={C.primary} w={8} />
          <Lbl p={[g.L[0] - g.rs / 2 + 6, g.L[1] - 32]} t="r" color={C.primary} size={60} o={ease(f, L(1, 'small r'), 10)} />
          <Seg a={g.L} b={g.A} p={ease(f, L(1, 'slanted'), 16)} color={C.red} w={9} />
          <Lbl p={[midLA[0] - 22, midLA[1] - 42]} t="R + r" color={C.red} rot={-30} o={ease(f, L(1, 'big r plus'), 10)} />
          <Seg a={g.K} b={g.A} p={ease(f, L(2, 'up down'), 14)} color={C.amber} w={9} />
          <Lbl p={[g.K[0] + 30, midp(g.K, g.A)[1] + 20]} t="R − r" color={C.amber} anchor="start" o={ease(f, L(2, 'big r minus'), 10)} />
          <Seg a={g.L} b={g.K} p={ease(f, L(2, 'square both'), 14)} color={C.violet} w={9} />
          <Lbl p={[midp(g.L, g.K)[0] + 10, g.L[1] + 36]} t="gap" color={C.violet} size={48} o={ease(f, L(2, 'square both'), 10)} />
        </g>
      </Stage>
      <Eq x={X} y={150} start={L(2, 'square both')} end={off4} tex="\text{gap}^2 = (R + r)^2 - (R - r)^2" />
      <Eq x={X} y={240} start={L(3, 'almost')} end={L(3, 'cancels')} tex="= (R^2 + 2Rr + r^2)" />
      <Eq x={X} y={320} start={L(3, 'almost')} end={L(3, 'cancels')} tex="\quad - (R^2 - 2Rr + r^2)" />
      <Eq x={X} y={240} start={L(3, 'cancels')} end={off4} tex="= (\cancel{R^2} + 2Rr + \cancel{r^2})" />
      <Eq x={X} y={320} start={L(3, 'cancels')} end={off4} tex="\quad - (\cancel{R^2} - 2Rr + \cancel{r^2})" />
      <Eq x={X} y={425} start={L(3, 'four times')} tex="\text{gap}^2 = 4Rr" color={C.green} size={64} />
      <Boxed x={X - 20} y={412} w={440} h={105} start={L(3, 'four times') + 12} />
      <EqSplit x={X} y={550} end={L(5, 'now')} parts={[['4 \\times 1 \\times 1', L(4, 'four times')], ['= 4', L(4, 'is four')], ['= 2^2', L(4, 'gap is two', 2)]]} />
      <Check x={X + 570} y={552} start={L(4, 'yes')} end={L(5, 'now')} />
      <EqSplit x={X} y={550} parts={[['4 \\times 1 \\times r', L(5, 'four times')], ['= \\dfrac{4}{3}', L(5, 'four over three')]]} />
      <Eq x={X + 560} y={550} start={L(5, 'is one over three', 1)} tex="r = \dfrac{1}{3}" color={C.green} />
      <Pill x={X} y={720} color={C.violet} style={{ ...fadeUp(f, L(5, 'four over three')), fontSize: 48, opacity: ease(f, L(5, 'four over three'), 10) * fadeTo(f, at(scene, 6), 0, 8) }}>the 4/3 came from the top view</Pill>
      <Pill x={X} y={720} color={C.primary} style={{ ...fadeUp(f, L(6, 'when touching')), fontSize: 48 }}>touching balls, same table</Pill>
    </>
  );
};

// ----- Traps -----

const TRAPS: { c: string; tex: string; note: string; line: number; cue: string }[] = [
  { c: 'A', tex: '\\dfrac{2}{\\sqrt{3}} - 1 = \\dfrac{2\\sqrt{3}-3}{3}', note: 'flat coins, not balls', line: 0, cue: 'flat coins' },
  { c: 'B', tex: '4r = 1^2 \\to r = \\dfrac{1}{4}', note: 'gap 1: two big balls', line: 2, cue: 'one over four' },
  { c: 'D', tex: '4r = 2 \\to r = \\dfrac{1}{2}', note: 'gap √2: four big balls', line: 4, cue: 'one over two' },
  { c: 'E', tex: '2 \\times \\dfrac{1}{3} = \\dfrac{2}{3}', note: 'width, not radius', line: 5, cue: 'two over three' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const starts = [0, 2, 4, 5].map((i) => at(scene, i, 0));
  const act = (k: number) => ease(f, starts[k], 10) * (k < 3 ? fadeTo(f, starts[k + 1], 0, 10) : 1);
  const fig = (a: number, b: number) => ease(f, a, 10) * fadeTo(f, b, 0, 10);
  const slice = fig(at(scene, 1, 0), at(scene, 2, 0));
  const cm: Pt = TO;
  const q = (d: number): Pt => [cm[0] + d * U, cm[1]];
  return (
    <>
      <Stage>
        {/* A, L0: top view with a flat coin */}
        <g opacity={fig(starts[0], at(scene, 1, 0))}>
          {[TA, TB, TC].map((p, i) => (
            <Disk key={i} c={p} r={U} />
          ))}
          <circle cx={TO[0]} cy={TO[1]} r={(2 / R3 - 1) * U} fill={C.amber} fillOpacity={0.5} stroke={C.amber} strokeWidth={6} opacity={ease(f, L(0, 'tiny coin'), 10)} />
          <Lbl p={[TO[0], TO[1] + 68]} t="coin" color={C.amber} o={ease(f, L(0, 'tiny coin'), 10)} />
        </g>
        {/* A, L1: the slice, the touching point is below the middle */}
        <g opacity={slice}>
          <SliceBase g={g} tableFrom={80} tableTo={1090} />
          <Seg a={[250, g.T[1]]} b={g.T} color={C.red} w={4} dash="10 8" o={0.8} />
          <Seg a={[130, g.A[1]]} b={g.A} color={C.red} w={4} dash="10 8" o={0.8} />
          <Dot p={g.T} color={C.red} r={12} />
          <VBr x={250} y1={g.tb} y2={g.T[1]} t="1/2" color={C.red} o={ease(f, L(1, 'below'), 10)} />
          <VBr x={130} y1={g.tb} y2={g.A[1]} t="1" color={C.ink} o={ease(f, L(1, 'below'), 10)} />
        </g>
        {/* B, L2-L3: only two big balls */}
        <g opacity={fig(starts[1], starts[2])}>
          <Disk c={q(-1)} r={U} />
          <Disk c={q(1)} r={U} />
          <Dot p={q(-1)} color={C.ink} r={10} />
          <Dot p={q(1)} color={C.ink} r={10} />
          <Seg a={q(-1)} b={cm} p={ease(f, L(3, 'halfway'), 14)} color={C.red} w={9} />
          <Seg a={q(1)} b={cm} p={ease(f, L(3, 'halfway'), 14)} color={C.red} w={9} />
          <Dot p={cm} color={C.primary} r={16} o={ease(f, L(3, 'halfway'), 8)} />
          <Lbl p={[q(-0.5)[0], 420]} t="1" color={C.red} o={ease(f, L(3, 'halfway') + 6, 10)} />
          <Lbl p={[q(0.5)[0], 420]} t="1" color={C.red} o={ease(f, L(3, 'halfway') + 6, 10)} />
        </g>
        {/* D, L4: four big balls in a square */}
        <g opacity={fig(starts[2], starts[3])}>
          {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Disk key={`${a}${b}`} c={[cm[0] + a * U, cm[1] + b * U]} r={U} />))}
          <Seg a={cm} b={[cm[0] - U, cm[1] - U]} p={ease(f, L(4, 'root two'), 14)} color={C.red} w={9} />
          <Dot p={cm} color={C.primary} r={16} />
          <Lbl p={[cm[0] - U / 2 + 40, cm[1] - U / 2 - 40]} t="√2" color={C.red} rot={45} o={ease(f, L(4, 'root two'), 10)} />
        </g>
        {/* E, L5: the width */}
        <g opacity={ease(f, starts[3], 10)}>
          <circle cx={cm[0]} cy={cm[1]} r={150} fill={C.primary} fillOpacity={0.2} stroke={C.primary} strokeWidth={7} />
          <Seg a={[cm[0] - 150, cm[1]]} b={[cm[0] + 150, cm[1]]} p={ease(f, L(5, 'whole width'), 14)} color={C.red} w={9} />
          <Lbl p={[cm[0], cm[1] - 210]} t="width 2/3" color={C.red} o={ease(f, L(5, 'whole width'), 10)} />
          <Seg a={cm} b={[cm[0] + 150, cm[1]]} p={ease(f, L(5, 'radius'), 10)} color={C.green} w={13} />
          <Dot p={cm} color={C.ink} r={9} />
          <Lbl p={[cm[0], cm[1] + 210]} t="radius 1/3" color={C.green} o={ease(f, L(5, 'radius'), 10)} />
        </g>
      </Stage>
      {TRAPS.map((t, i) => (
        <div key={t.c} style={{ position: 'absolute', left: 1080, top: 200, width: 780, height: 370, boxSizing: 'border-box', borderRadius: 30, background: C.card, border: `6px solid ${C.red}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', opacity: act(i), transform: `translateY(${(1 - act(i)) * 16}px)` }}>
          <div style={{ position: 'absolute', left: 32, top: 22, fontSize: 64, fontWeight: 900, color: C.red }}>{t.c}</div>
          <div style={{ position: 'absolute', left: 120, top: 38, fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, starts[i] + 6, 10) }}>{t.note}</div>
          <div style={{ position: 'absolute', left: 40, top: 150, opacity: ease(f, L(t.line, t.cue), 10) }}>
            <Tex tex={t.tex} size={58} color={C.red} />
          </div>
          <div style={{ position: 'absolute', right: 26, top: 24, opacity: ease(f, starts[i] + 12, 8) }}>
            <svg width={68} height={68} viewBox="0 0 64 64"><circle cx={32} cy={32} r={32} fill={C.red} /><path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" /></svg>
          </div>
        </div>
      ))}
    </>
  );
};

// ----- Variant -----

const VU = 28;
const VS: Pt = [500, 648];
const VBG: Pt = [836, 508];
const VK: Pt = [836, 648];
const VTB = 760;

type VG = { S: Pt; B: Pt; r: number; R: number };
const V_TRUE: VG = { S: VS, B: VBG, r: 4 * VU, R: 9 * VU };
/** Before the answer: touching balls, drawn off scale on purpose (verify.py asserts no ruler reads 12). */
const V_OFF: VG = { S: [470, VTB - 150], B: [470 + 2 * Math.sqrt(230 * 150), VTB - 230], r: 150, R: 230 };

const VariantFig: React.FC<{ g?: VG; marks?: React.ReactNode }> = ({ g = V_TRUE, marks }) => (
  <g>
    <line x1={280} y1={VTB} x2={1100} y2={VTB} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    <circle cx={g.B[0]} cy={g.B[1]} r={g.R} fill={C.blue} fillOpacity={0.12} stroke={BLUE} strokeWidth={6} />
    <circle cx={g.S[0]} cy={g.S[1]} r={g.r} fill={C.primary} fillOpacity={0.2} stroke={C.primary} strokeWidth={6} />
    <Dot p={g.B} color={C.ink} r={9} />
    <Dot p={g.S} color={C.primary} r={10} />
    {marks}
  </g>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const hit = pulse(f, L(1, 'how far'), 40);
  const q = ease(f, L(1, 'two points'), 12);
  return (
    <>
      <Stage>
        <VariantFig
          g={V_OFF}
          marks={
            <>
              <Lbl p={[V_OFF.B[0] + 40, V_OFF.B[1] - 40]} t="radius 9" color={BLUE} size={52} o={ease(f, L(0, 'nine'), 12)} />
              <Lbl p={[V_OFF.S[0] - 60, V_OFF.S[1] - 185]} t="radius 4" color={C.primary} size={52} o={ease(f, L(0, 'four'), 12)} />
              <Dot p={[V_OFF.S[0], VTB]} color={C.red} r={14 + 8 * hit} o={q} />
              <Dot p={[V_OFF.B[0], VTB]} color={C.red} r={14 + 8 * hit} o={q} />
              <path d={`M ${V_OFF.S[0]} ${VTB + 36} L ${V_OFF.S[0]} ${VTB + 52} L ${V_OFF.B[0]} ${VTB + 52} L ${V_OFF.B[0]} ${VTB + 36}`} stroke={C.red} strokeWidth={6} fill="none" strokeLinecap="round" opacity={q} />
              <Lbl p={[(V_OFF.S[0] + V_OFF.B[0]) / 2, VTB + 52]} t="?" color={C.red} size={90} o={q} />
              <Lbl p={[400, 300]} t={NOTE} color={C.muted} />
            </>
          }
        />
      </Stage>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={80} y={140} w={1700} size={50} weight={800} color={C.red} style={fadeUp(f, 0)}>
        How far apart are the two table points? (radii 9 and 4)
      </Text>
      <Stage>
        <VariantFig
          g={V_OFF}
          marks={
            <>
              <Lbl p={[V_OFF.B[0] + 40, V_OFF.B[1] - 40]} t="9" color={BLUE} size={56} />
              <Lbl p={[V_OFF.S[0] - 8, V_OFF.S[1] - 40]} t="4" color={C.primary} size={56} />
              <Dot p={[V_OFF.S[0], VTB]} color={C.red} r={14} />
              <Dot p={[V_OFF.B[0], VTB]} color={C.red} r={14} />
              <path d={`M ${V_OFF.S[0]} ${VTB + 36} L ${V_OFF.S[0]} ${VTB + 52} L ${V_OFF.B[0]} ${VTB + 52} L ${V_OFF.B[0]} ${VTB + 36}`} stroke={C.red} strokeWidth={6} fill="none" strokeLinecap="round" />
              <Lbl p={[(V_OFF.S[0] + V_OFF.B[0]) / 2, VTB + 52]} t="?" color={C.red} size={90} />
              <Lbl p={[400, 300]} t={NOTE} color={C.muted} />
            </>
          }
        />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
    </>
  );
};

// ----- Variant answer -----

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const P0 = 1130;
  const done = lineEnd(scene, 5);
  const ls = L(3, 'thirteen squared');
  return (
    <>
      <Stage>
        <VariantFig
          marks={
            <>
              <Seg a={VS} b={[VS[0], VTB]} p={ease(f, L(0, 'each center'), 14)} color={C.ink} w={5} dash="10 8" />
              <Seg a={VBG} b={[VBG[0], VTB]} p={ease(f, L(0, 'each center') + 6, 14)} color={C.ink} w={5} dash="10 8" />
              <Dot p={[VS[0], VTB]} color={C.red} r={13} o={ease(f, L(0, 'each center'), 8)} />
              <Dot p={[VBG[0], VTB]} color={C.red} r={13} o={ease(f, L(0, 'each center'), 8)} />
              <Seg a={VS} b={VK} p={ease(f, L(0, 'side to side'), 16)} color={C.violet} w={9} />
              <Dot p={VK} color={C.ink} r={8} o={ease(f, L(0, 'side to side'), 8)} />
              <Lbl p={[(VS[0] + VK[0]) / 2, VS[1] + 50]} t="gap" color={C.violet} o={ease(f, L(0, 'side to side'), 10) * fadeTo(f, ls, 0, 8)} />
              <Lbl p={[(VS[0] + VK[0]) / 2, VS[1] + 50]} t="?" color={C.violet} size={80} o={ease(f, ls, 10) * fadeTo(f, L(5, 'twelve'), 0, 8)} />
              <Lbl p={[(VS[0] + VK[0]) / 2, VS[1] + 50]} t="12" color={C.green} size={64} o={ease(f, L(5, 'twelve'), 10)} />
              <Seg a={VS} b={VBG} p={ease(f, L(1, 'slanted'), 16)} color={C.red} w={9} />
              <Lbl p={[midp(VS, VBG)[0] - 8, midp(VS, VBG)[1] - 42]} t="9 + 4 = 13" color={C.red} rot={-23} o={ease(f, L(1, 'nine plus four'), 10)} />
              <Seg a={VK} b={VBG} p={ease(f, L(2, 'up down'), 14)} color={C.amber} w={9} />
              <Lbl p={[VK[0] + 26, midp(VK, VBG)[1]]} t="9 − 4 = 5" color={C.amber} anchor="start" o={ease(f, L(2, 'nine minus four'), 10)} />
            </>
          }
        />
      </Stage>
      <EqSplit x={P0} y={170} parts={[['13^2 - 5^2', ls], ['= 169 - 25', L(3, 'one hundred sixty nine')]]} />
      <EqSplit x={P0} y={265} parts={[['= 144', L(3, 'that\'s one hundred', 1)]]} />
      <EqSplit x={P0} y={400} parts={[['4 \\times 9 \\times 4', L(4, 'four times nine')], ['= 144', L(4, 'also one hundred', 1)]]} />
      <EqSplit x={P0} y={540} parts={[['12 \\times 12 = 144', L(5, 'twelve times')]]} />
      <Eq x={P0} y={700} start={L(5, 'twelve apart', 0)} tex="\text{gap} = 12" color={C.green} size={80} />
      <Sequence from={done} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2));
  const L = (i: number, p: string) => wf(scene, i, p);
  const c1: Pt = [380, 560];
  const a: Pt = [1320, 440];
  const b: Pt = [1320, 640];
  const c: Pt = [1640, 640];
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1680, height: 640, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 60, top: 40, fontSize: 48, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 60, top: 120, width: 700, fontSize: 52, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, L(0, 'touching')) }}>
          Touching balls: centers are the two radii apart.
        </div>
        <div style={{ position: 'absolute', left: 900, top: 120, width: 700, fontSize: 52, fontWeight: 900, lineHeight: 1.2, color: C.violet, ...fadeUp(f, L(1, 'look')) }}>
          Side view, right triangle, Pythagoras.
        </div>
      </div>
      <Stage>
        <g opacity={cardOut}>
          <g opacity={ease(f, L(0, 'centers'), 14)}>
            <circle cx={c1[0]} cy={c1[1]} r={120} fill={C.blue} fillOpacity={0.14} stroke={BLUE} strokeWidth={7} />
            <circle cx={c1[0] + 180} cy={c1[1]} r={60} fill={C.primary} fillOpacity={0.2} stroke={C.primary} strokeWidth={7} />
            <Seg a={c1} b={[c1[0] + 180, c1[1]]} color={C.red} w={8} dash="20 12" />
            <Dot p={c1} color={C.ink} r={10} />
            <Dot p={[c1[0] + 180, c1[1]]} color={C.ink} r={10} />
            <Lbl p={[c1[0] + 90, c1[1] + 160]} t="R + r" color={C.red} size={60} />
          </g>
          <g opacity={ease(f, L(1, 'side'), 14)}>
            <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')} Z`} fill={C.violet} fillOpacity={0.16} stroke={C.violet} strokeWidth={7} strokeLinejoin="round" />
            <Seg a={a} b={c} color={C.red} w={9} />
            <Lbl p={[1520, 500]} t="R + r" color={C.red} size={52} rot={32} />
            <Lbl p={[1296, 540]} t="R − r" color={C.violet} size={52} anchor="end" />
            <Lbl p={[1480, 700]} t="gap" color={C.violet} size={52} />
          </g>
        </g>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-top': SolTop,
  'sol1-side': SolSide,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, 1280x720): the three big balls and the small one, a red "?" on it. No value, no captions.
export const Thumb: React.FC = () => {
  const s = 0.7;
  const v = view(s, 340, 335);
  const lo = v(LOW);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Guess', 'the', <span key="x" style={{ color: C.red }}>Radius</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Stack3D v={v} s={s} hiLow={1} bAlpha={0.35} table={false} />
        <Lbl p={lo} t="?" color={C.red} size={110} />
      </svg>
    </ThumbFrame>
  );
};
