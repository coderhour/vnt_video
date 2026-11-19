import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-circle-through-rectangle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
// Rectangle A(0,0) B(30,0) C(30,25) D(0,25); circle centre O(15,8), radius 17 (checked in verify.py).
// 16 px per unit on both axes, A at (250, 680).
const mk = (ax: number, ay: number, u: number) => (x: number, y: number): Pt => [ax + u * x, ay - u * y];
const P = mk(250, 680, 16);
const PANEL = 980;
const W = 30, H = 25, CX = 15, CY = 8, R = 17;

const VIOLET = C.violet; // r (radii)
const AMBER = C.amber; // 25 - r (centre height)
const GREEN = C.primary; // 15 (sideways distance)
const RED = C.red;

// ---------- drawing helpers ----------

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Straight segment that draws itself from a to b as p goes 0 to 1. */
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: string; p?: number; o?: number }> = ({ a, b, color = C.ink, w = 6, dash, p = 1, o = 1 }) =>
  p <= 0 || o <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 11, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

/** An expanding ring around a point, twice, from frame `start`. */
const Pulse: React.FC<{ p: Pt; start: number; color: string }> = ({ p, start, color }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 56) return null;
  const k = (t % 28) / 28;
  return <circle cx={p[0]} cy={p[1]} r={16 + 34 * k} fill="none" stroke={color} strokeWidth={6} opacity={1 - k} />;
};

/** Right-angle square at `c`, along unit directions d1 and d2 (pixels). */
const RA: React.FC<{ c: Pt; d1: Pt; d2: Pt; color?: string; o?: number; s?: number }> = ({ c, d1, d2, color = C.ink, o = 1, s = 22 }) =>
  o <= 0 ? null : (
    <path d={`M ${c[0] + d1[0] * s} ${c[1] + d1[1] * s} L ${c[0] + (d1[0] + d2[0]) * s} ${c[1] + (d1[1] + d2[1]) * s} L ${c[0] + d2[0] * s} ${c[1] + d2[1] * s}`} stroke={color} strokeWidth={5} fill="none" opacity={o} />
  );

/** Bracket from a to b pushed out by d; label at an absolute point. */
const Br: React.FC<{ a: Pt; b: Pt; d: Pt; color: string; o: number; label?: string; lp?: Pt; size?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ a, b, d, color, o, label, lp, size = 48, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${a[0] + d[0] * 0.4} ${a[1] + d[1] * 0.4} L ${a[0] + d[0]} ${a[1] + d[1]} L ${b[0] + d[0]} ${b[1] + d[1]} L ${b[0] + d[0] * 0.4} ${b[1] + d[1] * 0.4}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {label && lp && <Lbl p={lp} text={label} color={color} size={size} anchor={anchor} />}
    </g>
  );

/** Filled polygon. */
const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={0.17 * o} />;

/** Rectangle + circle + corner letters + side lengths: the bank figure, drawn truthfully (the circle pokes out of the sides). */
const Fig: React.FC<{
  p: (x: number, y: number) => Pt;
  w: number; h: number; cx: number; cy: number; r: number; u: number;
  wLabel: string; hLabel: string;
  circleO?: number; labelsO?: number;
}> = ({ p, w, h, cx, cy, r, u, wLabel, hLabel, circleO = 1, labelsO = 1 }) => {
  const [ax, ay] = p(0, 0);
  const [dx, dy] = p(0, h);
  const [bx] = p(w, 0);
  const o = p(cx, cy);
  return (
    <>
      <rect x={ax} y={dy} width={bx - ax} height={ay - dy} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={o[0]} cy={o[1]} r={r * u} fill={C.blue} fillOpacity={0.07 * circleO} stroke={C.blue} strokeWidth={6} opacity={circleO} />
      <Lbl p={[ax - 36, ay + 34]} text="A" opacity={labelsO} />
      <Lbl p={[bx + 36, ay + 34]} text="B" opacity={labelsO} />
      <Lbl p={[bx + 36, dy - 30]} text="C" opacity={labelsO} />
      <Lbl p={[ax - 36, dy - 30]} text="D" opacity={labelsO} />
      <Lbl p={[ax + (bx - ax) * 0.68, dy - 38]} text={wLabel} opacity={labelsO} />
      <Lbl p={[ax - 82, (ay + dy) / 2 - 80]} text={hLabel} opacity={labelsO} />
    </>
  );
};

/** The standard figure of the main question. */
const Main: React.FC<{ circleO?: number; labelsO?: number }> = ({ circleO, labelsO }) => <Fig p={P} w={W} h={H} cx={CX} cy={CY} r={R} u={16} wLabel="30" hLabel="25" circleO={circleO} labelsO={labelsO} />;

const A = P(0, 0), B = P(W, 0), Cc = P(W, H), D = P(0, H), O = P(CX, CY), T = P(CX, H), M = P(CX, 0), Pt9 = P(CX, -9);

/** A maths line on the right panel (cross-fade by passing `opacity`). */
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 52, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; accent?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, o = 1, accent, children, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 26, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', borderLeft: accent ? `14px solid ${accent}` : undefined, opacity: o, ...style }}>{children}</div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = at(scene, 0, 0.2);
  const x = at(scene, 0, 0.55);
  const bl = P(7.5, 0); // label spot
  return (
    <>
      <Stage>
        <Main />
        {/* red bracket on A -> M, just above AB, with the "15?" chip */}
        <Br a={[A[0], A[1] - 10]} b={[M[0], M[1] - 10]} d={[0, -30]} color={RED} o={ease(f, chip, 10)} />
        <Pulse p={A} start={at(scene, 0, 0.72)} color={GREEN} />
        <Pulse p={B} start={at(scene, 0, 0.72)} color={GREEN} />
        <Pulse p={T} start={at(scene, 0, 0.86)} color={VIOLET} />
        <Dot p={A} color={GREEN} o={ease(f, at(scene, 0, 0.72), 8)} r={14} />
        <Dot p={B} color={GREEN} o={ease(f, at(scene, 0, 0.72), 8)} r={14} />
        <Dot p={T} color={VIOLET} o={ease(f, at(scene, 0, 0.86), 8)} r={14} />
        <XMark at={[bl[0] + 205, A[1] - 110]} size={48} opacity={ease(f, x, 8)} />
      </Stage>
      <div style={{ position: 'absolute', left: bl[0] - 72, top: A[1] - 150, background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900, ...fadeUp(f, chip, 10) }}>15?</div>
      <Text x={PANEL} y={250} w={900} size={56} weight={900} style={{ whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.6)) }}>
        A circle through <span style={{ color: GREEN }}>two corners</span>,
      </Text>
      <Text x={PANEL} y={335} w={900} size={56} weight={900} style={{ whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.66)) }}>
        touching the <span style={{ color: VIOLET }}>top side</span>.
      </Text>
      <Pill x={PANEL} y={470} color={VIOLET} style={{ fontSize: 56, ...fadeUp(f, at(scene, 0, 0.8)) }}>How big is it?</Pill>
    </>
  );
};

const PROMPT = (
  scene: Scene,
  f: number,
) => (
  <Card x={PANEL - 20} y={190} w={900} h={420} style={fadeUp(f, 0)}>
    <div style={{ padding: '36px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.5 }}>
      Rectangle ABCD has <Mark on={at(scene, 2, 0.3)}>AB = 30 and AD = 25</Mark>. A circle{' '}
      <Mark on={at(scene, 3, 0.2)}>passes through A and B</Mark> and{' '}
      <Mark on={at(scene, 3, 0.55)}>touches side DC at exactly one point</Mark>. What is the{' '}
      <Mark on={at(scene, 4, 0.2)}>radius of the circle</Mark>?
    </div>
  </Card>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Main circleO={ease(f, 4, 14)} />
      </Stage>
      <Pill x={PANEL} y={110} color={VIOLET} style={fadeUp(f, at(scene, 1, 0.2))}>AMC 8-style</Pill>
      {PROMPT(scene, f)}
      <Choices x={PANEL - 20} y={680} items={[8, 15, 17, 25, 30]} start={(i) => at(scene, 5, 0.12 + i * 0.13)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = at(scene, 0, 0.45);
  const a1 = at(scene, 1, 0.2);
  return (
    <>
      <Stage>
        <Main />
        <Pulse p={A} start={a0} color={GREEN} />
        <Pulse p={B} start={a0} color={GREEN} />
        <Dot p={A} color={GREEN} r={15} o={ease(f, a0, 8)} />
        <Dot p={B} color={GREEN} r={15} o={ease(f, a0, 8)} />
        <Pulse p={T} start={a1} color={VIOLET} />
        <Dot p={T} color={VIOLET} r={15} o={ease(f, a1, 8)} />
        <Lbl p={[T[0] - 120, T[1] - 36]} text="touches D C" color={VIOLET} size={40} opacity={ease(f, a1, 10)} />
      </Stage>
      <Check x={PANEL} y={250} start={at(scene, 0, 0.5)}>Goes through A and B</Check>
      <Check x={PANEL} y={360} start={at(scene, 1, 0.3)}>Touches D C at one point</Check>
      <Pill x={PANEL} y={500} color={VIOLET} style={{ fontSize: 56, ...fadeUp(f, at(scene, 1, 0.7)) }}>radius = ?</Pill>
    </>
  );
};

const makePause = (seconds: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Main />
      </Stage>
      <Text x={PANEL} y={120} w={880} size={44} weight={600} style={fadeUp(f, 6)}>
        {scene.id === 'try1'
          ? 'Rectangle ABCD: AB = 30, AD = 25. A circle passes through A and B and touches DC. Radius?'
          : 'New rectangle: AB = 24, AD = 18. Same circle idea. Radius?'}
      </Text>
      <Countdown scene={scene} seconds={seconds} x={1420} y={590} tick={TICK} />
    </>
  );
};

// ---- Solution 1 ----

/** The persistent "centre found" layer shared by sol1-center and sol1-solve. */
const Sol1Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = at(scene, 0, 0.3);
  const rs = at(scene, 1, 0.2);
  const dashed = at(scene, 1, 0.55);
  const brk15 = at(scene, 2, 0.4);
  const rT = at(scene, 3, 0.35);
  const same = at(scene, 4, 0.2);
  const lab = at(scene, 5, 0.5);
  const brk = at(scene, 6, 0.25);
  const pulseLine = ease(f, same, 8) * (1 - ease(f, same + 40, 8));
  return (
    <>
      <Stage>
        <Main />
        {/* l1: the centre, a question mark */}
        <Dot p={O} color={VIOLET} r={14} o={ease(f, c0, 8)} />
        <Lbl p={[O[0] + 120, O[1] - 4]} text="center?" color={VIOLET} size={44} opacity={ease(f, c0, 10) * (1 - ease(f, at(scene, 5, 0.3), 8))} />
        {/* l2: equal radii to A and B, and the middle line */}
        <Seg a={O} b={A} color={VIOLET} p={ease(f, rs, 14)} />
        <Seg a={O} b={B} color={VIOLET} p={ease(f, rs, 14)} />
        {[A, B].map((q, i) => {
          const m: Pt = [(O[0] + q[0]) / 2, (O[1] + q[1]) / 2];
          const n: Pt = [-(q[1] - O[1]), q[0] - O[0]];
          const len = Math.hypot(n[0], n[1]);
          return <line key={i} x1={m[0] - (n[0] / len) * 16} y1={m[1] - (n[1] / len) * 16} x2={m[0] + (n[0] / len) * 16} y2={m[1] + (n[1] / len) * 16} stroke={VIOLET} strokeWidth={6} strokeLinecap="round" opacity={ease(f, rs + 12, 8)} />;
        })}
        <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" p={ease(f, dashed, 16)} />
        {/* l3: A -> M is 15, sideways */}
        <Br a={[A[0], A[1] + 6]} b={[M[0], M[1] + 6]} d={[0, 30]} color={GREEN} o={ease(f, brk15, 10)} label="15" lp={[(A[0] + M[0]) / 2, A[1] + 80]} />
        {/* l4: the radius to the touching point is perpendicular to DC */}
        <Seg a={O} b={T} color={VIOLET} p={ease(f, rT, 14)} />
        <RA c={T} d1={[1, 0]} d2={[0, 1]} color={C.ink} o={ease(f, rT + 12, 8)} />
        {/* l5: T is on the same line */}
        <Seg a={T} b={M} color={VIOLET} w={11} o={pulseLine * 0.55} />
        <Dot p={T} color={VIOLET} r={14} o={ease(f, rT, 8)} />
        <Pulse p={T} start={same} color={VIOLET} />
        {/* l6: O -> T is r */}
        <Lbl p={[O[0] + 40, (O[1] + T[1]) / 2]} text="r" color={VIOLET} size={54} opacity={ease(f, lab, 10)} />
        {/* l7: 25 = r + (25 - r) */}
        <Br a={[Cc[0] + 50, T[1]]} b={[Cc[0] + 50, O[1]]} d={[10, 0]} color={VIOLET} o={ease(f, brk, 10)} label="r" lp={[Cc[0] + 96, (T[1] + O[1]) / 2]} anchor="start" />
        <Br a={[Cc[0] + 50, O[1]]} b={[Cc[0] + 50, B[1]]} d={[10, 0]} color={AMBER} o={ease(f, brk + 14, 10)} label="25 − r" lp={[Cc[0] + 96, (O[1] + B[1]) / 2]} anchor="start" size={44} />
      </Stage>
      <Eq y={230} start={brk15} tex="\text{sideways from A} = 15" color={GREEN} size={48} />
      <Eq y={330} start={lab} tex="\text{below } DC = r" color={VIOLET} size={48} />
      <Eq y={430} start={brk + 14} tex="\text{center height} = 25 - r" color={AMBER} size={52} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const oa = at(scene, 0, 0.3);
  const tri = at(scene, 1, 0.1);
  const r2 = at(scene, 2, 0.45);
  const rowA = at(scene, 3, 0.35);
  const rowB = at(scene, 4, 0.5);
  const cancel = at(scene, 5, 0.3);
  const fifty = at(scene, 5, 0.65);
  const div = at(scene, 6, 0.1);
  const reveal = at(scene, 6, 0.66);
  const chip = at(scene, 6, 0.93);
  const eight = at(scene, 7, 0.1);
  const check = at(scene, 7, 0.45);
  const y0 = 150, dy = 92;
  const one = (k: number) => y0 + dy * k;
  return (
    <>
      <Stage>
        <Main />
        <Dot p={O} color={VIOLET} r={14} />
        <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" />
        <Seg a={O} b={T} color={VIOLET} />
        {/* l1: radius O -> A */}
        <Seg a={O} b={A} color={VIOLET} w={9} p={ease(f, oa, 14)} />
        <Shade pts={[O, M, A]} color={AMBER} o={ease(f, tri, 14)} />
        <Seg a={O} b={M} color={AMBER} w={9} p={ease(f, tri, 14)} />
        <Seg a={M} b={A} color={GREEN} w={9} p={ease(f, tri, 14)} />
        <RA c={M} d1={[-1, 0]} d2={[0, -1]} o={ease(f, tri + 10, 8)} />
        <Lbl p={[(O[0] + A[0]) / 2 - 36, (O[1] + A[1]) / 2 - 40]} text="r" color={VIOLET} size={54} opacity={ease(f, oa + 8, 10)} />
        <Lbl p={[(M[0] + A[0]) / 2, A[1] + 44]} text="15" color={GREEN} size={52} opacity={ease(f, tri, 10)} />
        <Lbl p={[M[0] + 64, (O[1] + M[1]) / 2]} text="25 − r" color={AMBER} size={46} opacity={ease(f, tri, 10) * (1 - ease(f, eight, 8))} anchor="start" />
        <Lbl p={[M[0] + 64, (O[1] + M[1]) / 2]} text="8" color={AMBER} size={52} opacity={ease(f, eight, 8)} anchor="start" />
        {/* right-hand split from the previous scene, kept quiet */}
        <Br a={[Cc[0] + 50, T[1]]} b={[Cc[0] + 50, O[1]]} d={[10, 0]} color={VIOLET} o={0.6} label="r" lp={[Cc[0] + 96, (T[1] + O[1]) / 2]} anchor="start" />
        <Br a={[Cc[0] + 50, O[1]]} b={[Cc[0] + 50, B[1]]} d={[10, 0]} color={AMBER} o={0.6} label={f >= eight ? '8' : '25 − r'} lp={[Cc[0] + 96, (O[1] + B[1]) / 2 + 30]} anchor="start" size={40} />
      </Stage>
      <Eq y={one(0)} start={r2} tex="r^2 = 15^2 + (25 - r)^2" />
      <Eq y={one(1)} start={rowA} tex="15^2 = 225" color={GREEN} />
      <Eq y={one(2)} start={rowB} tex="(25 - r)^2 = 625 - 50r + r^2" color={AMBER} />
      <Eq y={one(3)} start={at(scene, 5, 0.02)} tex="r^2 = 225 + 625 - 50r + r^2" opacity={1 - ease(f, cancel, 8)} />
      <Eq y={one(3)} start={cancel} tex="\cancel{r^2} = 225 + 625 - 50r + \cancel{r^2}" opacity={ease(f, cancel, 8)} />
      <Eq y={one(4)} start={fifty} tex="50r = 850" />
      <Eq y={one(5)} start={div} tex="r = 850 \div 50" opacity={1 - ease(f, reveal, 6)} />
      <Eq y={one(5)} start={reveal} tex="r = 850 \div 50 = 17" color={C.green} opacity={ease(f, reveal, 6)} />
      <Eq y={one(6)} start={check} tex="8^2 + 15^2 = 17^2\ \checkmark" size={52} color={C.green} />
      <Answer x={1700} y={640} value="17" start={chip} chime={CHIME} />
      <Pill x={1590} y={775} color={C.green} style={{ ...fadeUp(f, chip + 6), fontSize: 38 }}>Choice C</Pill>
      <Confetti x={1700} y={640} start={chip} seed={5} />
    </>
  );
};

// ---- Solution 2 ----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hop1 = at(scene, 1, 0.45);
  const hop2 = at(scene, 1, 0.75);
  const g15 = at(scene, 2, 0.1);
  const g17 = at(scene, 3, 0.1);
  const icons = at(scene, 4, 0.1);
  const tip = at(scene, 5, 0.1);
  // the centre dot steps (no tween): 5 above AB, then 10 above AB; line 3 holds 10, line 4 holds 8
  const h = f < hop1 ? 5 : f < hop2 ? 12 : f < g17 ? 10 : 8;
  const Q = P(CX, f >= at(scene, 1, 0.3) ? h : -100);
  const showDot = f >= at(scene, 1, 0.3) && f < at(scene, 5, 0);
  const col = [PANEL, PANEL + 160, PANEL + 570];
  const rowY = [380, 470];
  const triA = ease(f, g17 + 12, 14);
  return (
    <>
      <Stage>
        <Main circleO={0.35} />
        <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" />
        {showDot && <Seg a={Q} b={A} color={RED === '' ? C.ink : f >= g17 ? GREEN : C.muted} w={7} dash={f >= g17 ? undefined : '12 10'} />}
        {showDot && f >= g17 && <Shade pts={[Q, M, A]} color={GREEN} o={triA} />}
        {showDot && <Dot p={Q} color={f >= g17 ? C.green : VIOLET} r={15} />}
        {showDot && f < g15 && <Lbl p={[Q[0] + 130, Q[1]]} text="center" color={VIOLET} size={42} />}
        {showDot && f >= g15 && f < g17 && <Lbl p={[(Q[0] + A[0]) / 2 - 30, (Q[1] + A[1]) / 2 - 30]} text="≈ 18" color={RED} size={44} />}
        {showDot && f >= g17 && (
          <>
            <Lbl p={[(Q[0] + A[0]) / 2 - 36, (Q[1] + A[1]) / 2 - 36]} text="17" color={C.green} size={48} />
            <Lbl p={[M[0] + 44, (Q[1] + M[1]) / 2]} text="8" color={AMBER} size={46} anchor="start" />
            <Lbl p={[(A[0] + M[0]) / 2, A[1] + 44]} text="15" color={GREEN} size={46} />
          </>
        )}
      </Stage>
      {/* table */}
      <Card x={PANEL - 30} y={150} w={880} h={420} o={ease(f, 0, 12)} />
      <div style={{ position: 'absolute', left: col[0], top: 245, fontSize: 36, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.5)) }}>
        <span style={{ display: 'inline-block', width: 160 }}>guess r</span>
        <span style={{ display: 'inline-block', width: 410 }}>center height</span>
        <span>distance to A</span>
      </div>
      <Eq y={168} x={col[0]} start={at(scene, 1, 0.1)} tex="\text{center height} = 25 - r" size={44} color={AMBER} />
      <Eq y={rowY[0] - 30} x={col[0]} start={g15} tex="15" size={54} />
      <Eq y={rowY[0] - 30} x={col[1]} start={g15} tex="25 - 15 = 10" size={54} color={AMBER} />
      <Eq y={rowY[0] - 30} x={col[2]} start={g15 + 20} tex="\approx 18\ \times" size={54} color={RED} />
      <Eq y={rowY[1] - 10} x={col[0]} start={g17} tex="17" size={54} />
      <Eq y={rowY[1] - 10} x={col[1]} start={g17} tex="25 - 17 = 8" size={54} color={AMBER} />
      <Eq y={rowY[1] - 10} x={col[2]} start={g17 + 20} tex="17\ \checkmark" size={54} color={C.green} />
      {/* triples */}
      <Stage>
        <g opacity={ease(f, icons, 12) * (1 - ease(f, tip, 8))}>
          <path d="M 1010 760 L 1154 760 L 1010 652 Z" fill={C.muted} fillOpacity={0.14} stroke={C.muted} strokeWidth={6} strokeLinejoin="round" />
          <Lbl p={[1082, 802]} text="4" color={C.muted} />
          <Lbl p={[974, 706]} text="3" color={C.muted} />
          <Lbl p={[1112, 672]} text="5" color={C.muted} />
        </g>
        <g opacity={ease(f, icons + 10, 12) * (1 - ease(f, tip, 8))}>
          <path d="M 1380 760 L 1530 760 L 1380 680 Z" fill={C.green} fillOpacity={0.14} stroke={C.green} strokeWidth={6} strokeLinejoin="round" />
          <Lbl p={[1455, 802]} text="15" color={C.green} />
          <Lbl p={[1344, 720]} text="8" color={C.green} />
          <Lbl p={[1480, 680]} text="17" color={C.green} />
        </g>
      </Stage>
      <Card x={PANEL - 30} y={620} w={880} h={150} o={ease(f, tip, 10)} accent={C.primary}>
        <div style={{ padding: '26px 40px', fontSize: 46, fontWeight: 800 }}>Whole-number choices: <span style={{ color: C.primary }}>test them</span></div>
      </Card>
    </>
  );
};

// ---- Solution 3 ----

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const diam = at(scene, 0, 0.45);
  const mLab = at(scene, 1, 0.4);
  const rule = at(scene, 2, 0.35);
  const tris = at(scene, 3, 0.2);
  const arcs = at(scene, 3, 0.55);
  const note = at(scene, 3, 0.8);
  const lbls = at(scene, 4, 0.2);
  const nine = at(scene, 5, 0.75);
  const rows5 = at(scene, 5, 0.3);
  const rowD = at(scene, 6, 0.25);
  const rowR = at(scene, 6, 0.7);
  const tip = at(scene, 7, 0.1);
  const out = 1 - ease(f, tip - 4, 8);
  const arcTB = `M ${T[0]} ${T[1]} A ${R * 16} ${R * 16} 0 0 1 ${B[0]} ${B[1]}`;
  const angA = Math.atan2(-25, 15); // direction A -> T on screen
  const rad = 62;
  const aEnd: Pt = [A[0] + rad * Math.cos(angA), A[1] + rad * Math.sin(angA)];
  const angP = Math.atan2(-9, 15); // direction P -> B on screen
  const pEnd: Pt = [Pt9[0] + rad * Math.cos(angP), Pt9[1] + rad * Math.sin(angP)];
  return (
    <>
      <Stage>
        <Main />
        <Seg a={T} b={Pt9} color={VIOLET} w={7} dash="14 12" p={ease(f, diam, 24)} />
        <Dot p={T} color={VIOLET} r={13} o={ease(f, diam, 8)} />
        <Dot p={Pt9} color={VIOLET} r={13} o={ease(f, rule, 8)} />
        <Dot p={M} color={C.ink} r={13} o={ease(f, mLab, 8)} />
        <Lbl p={[M[0] + 34, M[1] - 30]} text="M" opacity={ease(f, mLab, 10)} />
        <Lbl p={[T[0], T[1] - 38]} text="T" opacity={ease(f, rule, 10)} />
        <Lbl p={[Pt9[0] + 30, Pt9[1] + 2]} text="P" opacity={ease(f, rule, 10)} anchor="start" />
        <Lbl p={[T[0] + 28, T[1] + 120]} text="diameter" color={VIOLET} size={38} opacity={ease(f, diam + 6, 10) * (1 - ease(f, tris - 6, 8))} anchor="start" />
        {/* l4: two similar right triangles */}
        <Shade pts={[A, M, T]} color={VIOLET} o={ease(f, tris, 14)} />
        <Shade pts={[Pt9, M, B]} color={VIOLET} o={ease(f, tris, 14)} />
        <Seg a={A} b={T} color={VIOLET} w={6} p={ease(f, tris, 14)} />
        <Seg a={Pt9} b={B} color={VIOLET} w={6} p={ease(f, tris, 14)} />
        <RA c={M} d1={[-1, 0]} d2={[0, -1]} o={ease(f, tris + 10, 8)} />
        <RA c={M} d1={[1, 0]} d2={[0, 1]} o={ease(f, tris + 10, 8)} />
        <path d={arcTB} fill="none" stroke={AMBER} strokeWidth={14} strokeLinecap="round" opacity={ease(f, arcs, 14)} />
        <path d={`M ${A[0] + rad} ${A[1]} A ${rad} ${rad} 0 0 0 ${aEnd[0]} ${aEnd[1]}`} fill="none" stroke={AMBER} strokeWidth={7} opacity={ease(f, arcs + 10, 10)} />
        <path d={`M ${Pt9[0]} ${Pt9[1] - rad} A ${rad} ${rad} 0 0 1 ${pEnd[0]} ${pEnd[1]}`} fill="none" stroke={AMBER} strokeWidth={7} opacity={ease(f, arcs + 10, 10)} />
        {/* l5: the four lengths */}
        <Lbl p={[(A[0] + M[0]) / 2, A[1] + 44]} text="15" color={GREEN} size={50} opacity={ease(f, lbls, 10)} />
        <Lbl p={[(M[0] + B[0]) / 2, A[1] + 44]} text="15" color={GREEN} size={50} opacity={ease(f, lbls, 10)} />
        <Lbl p={[M[0] + 28, (T[1] + M[1]) / 2]} text="25" color={AMBER} size={50} opacity={ease(f, lbls + 8, 10)} anchor="start" />
        <Lbl p={[M[0] - 26, (M[1] + Pt9[1]) / 2 + 18]} text="?" color={RED} size={54} opacity={ease(f, lbls + 16, 10) * (1 - ease(f, nine, 6))} anchor="end" />
        <Lbl p={[M[0] - 26, (M[1] + Pt9[1]) / 2 + 18]} text="9" color={C.green} size={54} opacity={ease(f, nine, 6)} anchor="end" />
      </Stage>
      <div style={{ opacity: out }}>
        <Card x={PANEL - 30} y={150} w={880} h={190} o={ease(f, rule, 12)}>
          <div style={{ padding: '18px 40px 0', fontSize: 38, fontWeight: 800, color: VIOLET }}>Crossing chords rule</div>
          <div style={{ padding: '2px 40px' }}>
            <Tex tex="AM \cdot MB = TM \cdot MP" size={56} />
          </div>
        </Card>
        <Eq y={365} start={note} tex="\dfrac{AM}{MP} = \dfrac{TM}{MB}" size={50} color={C.muted} />
        <Eq y={500} start={rows5} tex="15 \times 15 = 225" color={GREEN} />
        <Eq y={580} start={at(scene, 5, 0.55)} tex="225 \div 25 = 9" color={C.green} />
        <Eq y={680} start={rowD} tex="\text{diameter} = 25 + 9 = 34" />
        <Eq y={765} start={rowR} tex="r = 34 \div 2 = 17\ \checkmark" color={C.green} />
      </div>
      <Card x={PANEL - 30} y={290} w={880} h={230} o={ease(f, tip, 10)} accent={C.primary}>
        <div style={{ padding: '32px 40px', fontSize: 50, fontWeight: 800, lineHeight: 1.35 }}>
          A chord crosses a diameter: <span style={{ color: C.primary }}>multiply the pieces</span>
        </div>
      </Card>
    </>
  );
};

// ---- Traps ----

const TRAPS = [
  { k: 'B', v: '15', text: 'half of A B: sideways, not the radius', color: RED },
  { k: 'A', v: '8', text: 'the center’s height: a leg', color: RED },
  { k: 'D', v: '25', text: 'the whole height: 17 + 8', color: RED },
  { k: 'E', v: '30', text: 'all of A B: center only ≈ 16 from A', color: RED },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [at(scene, 1, 0.1), at(scene, 3, 0.1), at(scene, 4, 0.1), at(scene, 5, 0.1)];
  const sB = at(scene, 1, 0.1);
  const sB2 = at(scene, 2, 0.1);
  const arrow = at(scene, 2, 0.7);
  const sA = at(scene, 3, 0.2);
  const sD = at(scene, 4, 0.25);
  const sE = at(scene, 5, 0.2);
  const habit = at(scene, 6, 0.15);
  const mid = P(CX, 15); // top of the radius-15 circle around M
  const showB = f >= sB && f < sA;
  const showB2 = f >= sB2 && f < sA;
  const showA = f >= sA && f < sD;
  const showD = f >= sD && f < sE;
  const showE = f >= sE && f < habit;
  const E: Pt = P(CX, -5);
  return (
    <>
      <Stage>
        <Main circleO={0.45} />
        <Dot p={O} color={VIOLET} r={12} o={0.6} />
        {/* B 15: sideways */}
        <Br a={[A[0], A[1] - 10]} b={[M[0], M[1] - 10]} d={[0, -30]} color={RED} o={showB ? ease(f, sB, 10) : 0} label="15" lp={[(A[0] + M[0]) / 2, A[1] - 84]} />
        {showB2 && (
          <>
            <path d={`M ${A[0]} ${A[1]} A 240 240 0 0 1 ${B[0]} ${B[1]}`} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="16 12" opacity={ease(f, sB2, 14)} />
            <Dot p={M} color={C.ink} r={12} o={ease(f, sB2, 8)} />
            <Lbl p={[M[0] + 34, M[1] - 30]} text="M" opacity={ease(f, sB2, 10)} />
            <Dot p={mid} color={RED} r={12} o={ease(f, sB2 + 10, 8)} />
            <Lbl p={[mid[0] + 56, mid[1] - 26]} text="15" color={RED} size={46} opacity={ease(f, sB2 + 12, 8)} anchor="start" />
            <Seg a={[mid[0], mid[1] - 18]} b={[T[0], T[1] + 30]} color={RED} w={8} p={ease(f, arrow, 14)} />
            <path d={`M ${T[0] - 18} ${T[1] + 46} L ${T[0]} ${T[1] + 24} L ${T[0] + 18} ${T[1] + 46}`} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={ease(f, arrow + 10, 6)} />
          </>
        )}
        {/* A 8: the short leg */}
        {showA && (
          <>
            <Seg a={O} b={M} color={RED} w={11} p={ease(f, sA, 10)} />
            <Lbl p={[M[0] + 52, (O[1] + M[1]) / 2]} text="8" color={RED} size={54} opacity={ease(f, sA, 10)} anchor="start" />
          </>
        )}
        {/* D 25: 17 + 8 */}
        {showD && (
          <>
            <Br a={[Cc[0] + 50, T[1]]} b={[Cc[0] + 50, O[1]]} d={[10, 0]} color={VIOLET} o={ease(f, sD, 10)} label="17" lp={[Cc[0] + 96, (T[1] + O[1]) / 2]} anchor="start" />
            <Br a={[Cc[0] + 50, O[1]]} b={[Cc[0] + 50, B[1]]} d={[10, 0]} color={AMBER} o={ease(f, sD + 12, 10)} label="8" lp={[Cc[0] + 96, (O[1] + B[1]) / 2 + 24]} anchor="start" />
          </>
        )}
        {/* E 30: a centre 5 below AB would be only about 16 from A */}
        {showE && (
          <>
            <Seg a={E} b={A} color={RED} w={8} dash="14 10" p={ease(f, sE, 12)} />
            <Dot p={E} color={RED} r={15} o={ease(f, sE, 8)} />
            <Lbl p={[(E[0] + A[0]) / 2 - 20, (E[1] + A[1]) / 2 + 40]} text="≈ 16" color={RED} size={48} opacity={ease(f, sE + 10, 8)} />
          </>
        )}
      </Stage>
      {TRAPS.map((c, i) => (
        <Card key={c.k} x={PANEL - 30} y={140 + i * 118} w={880} h={102} o={ease(f, t[i], 10)} accent={RED}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', height: '100%', whiteSpace: 'nowrap' }}>
            <div style={{ background: RED, color: '#fff', borderRadius: 16, padding: '4px 20px', fontSize: 44, fontWeight: 900 }}>
              {c.k} {c.v}
            </div>
            <div style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.15, whiteSpace: 'normal' }}>{c.text}</div>
          </div>
        </Card>
      ))}
      <Card x={PANEL - 30} y={650} w={880} h={125} o={ease(f, habit, 12)} accent={C.primary}>
        <div style={{ padding: '22px 36px', fontSize: 44, fontWeight: 800, lineHeight: 1.25 }}>
          Does it go from the <span style={{ color: VIOLET }}>center</span> to the <span style={{ color: C.blue }}>circle</span>?
        </div>
      </Card>
    </>
  );
};

// ---- Variant ----

const VU = 20;
const PV = mk(250, 640, VU);
const VA = PV(0, 0), VB = PV(24, 0), VM = PV(12, 0), VO = PV(12, 5), VT = PV(12, 18), VC = PV(24, 18);

const VFig: React.FC<{ circleO?: number }> = ({ circleO }) => <Fig p={PV} w={24} h={18} cx={12} cy={5} r={13} u={VU} wLabel="24" hLabel="18" circleO={circleO} />;

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <VFig circleO={ease(f, 10, 16)} />
      </Stage>
      <Card x={PANEL - 30} y={190} w={880} h={380} style={fadeUp(f, at(scene, 1, 0.05))}>
        <div style={{ padding: '36px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.5 }}>
          <Mark on={at(scene, 0, 0.45)}>AB = 24, AD = 18</Mark>. A circle passes through A and B and touches DC. <Mark on={at(scene, 1, 0.6)}>Radius = ?</Mark>
        </div>
      </Card>
    </>
  );
};

const Try2 = ((): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <VFig />
      </Stage>
      <Text x={PANEL} y={120} w={880} size={44} weight={600} style={fadeUp(f, 6)}>
        New rectangle: AB = 24, AD = 18. A circle passes through A and B and touches DC. Radius?
      </Text>
      <Countdown scene={scene} seconds={5} x={1420} y={590} tick={TICK} />
    </>
  );
})();

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const half = at(scene, 0, 0.2);
  const split = at(scene, 0, 0.6);
  const r1 = at(scene, 1, 0.12);
  const r2 = at(scene, 2, 0.02);
  const cancel = at(scene, 2, 0.3);
  const r3 = at(scene, 2, 0.55);
  const div = at(scene, 3, 0.1);
  const reveal = at(scene, 3, 0.66);
  const chip = at(scene, 3, 0.93);
  const five = at(scene, 4, 0.1);
  const check = at(scene, 4, 0.4);
  const vx = VC[0] + 50;
  const centreY = VO[1];
  return (
    <>
      <Stage>
        <VFig />
        <Seg a={VT} b={VM} color={C.muted} w={5} dash="14 12" />
        <Dot p={VO} color={VIOLET} r={13} />
        <Seg a={VO} b={VA} color={VIOLET} o={ease(f, half, 10)} w={7} />
        <Seg a={VO} b={VT} color={VIOLET} o={ease(f, split, 10)} w={7} />
        <Br a={[VA[0], VA[1] - 30]} b={[VM[0], VM[1] - 30]} d={[0, -2]} color={GREEN} o={ease(f, half, 10)} label="12" lp={[(VA[0] + VM[0]) / 2, VA[1] - 84]} />
        <Br a={[vx, VT[1]]} b={[vx, centreY]} d={[10, 0]} color={VIOLET} o={ease(f, split, 10)} label="r" lp={[vx + 46, (VT[1] + centreY) / 2]} anchor="start" />
        <Br a={[vx, centreY]} b={[vx, VB[1]]} d={[10, 0]} color={AMBER} o={ease(f, split + 12, 10)} label={f >= five ? '5' : '18 − r'} lp={[vx + 46, (centreY + VB[1]) / 2]} anchor="start" size={42} />
        <Shade pts={[VO, VM, VA]} color={AMBER} o={ease(f, five, 14)} />
        <RA c={VM} d1={[-1, 0]} d2={[0, -1]} o={ease(f, five, 8)} />
        <Lbl p={[VM[0] + 40, (VO[1] + VM[1]) / 2]} text="5" color={AMBER} size={50} opacity={ease(f, five, 10)} anchor="start" />
      </Stage>
      <Eq y={170} start={r1} tex="r^2 = 12^2 + (18 - r)^2" />
      <Eq y={262} start={r2} tex="r^2 = 144 + 324 - 36r + r^2" opacity={1 - ease(f, cancel, 8)} />
      <Eq y={262} start={cancel} tex="\cancel{r^2} = 144 + 324 - 36r + \cancel{r^2}" opacity={ease(f, cancel, 8)} />
      <Eq y={354} start={r3} tex="36r = 144 + 324 = 468" />
      <Eq y={446} start={div} tex="r = 468 \div 36" opacity={1 - ease(f, reveal, 6)} />
      <Eq y={446} start={reveal} tex="r = 468 \div 36 = 13" color={C.green} opacity={ease(f, reveal, 6)} />
      <Eq y={560} start={check} tex="5^2 + 12^2 = 13^2\ \checkmark" size={50} color={C.green} />
      <Answer x={1700} y={720} value="13" start={chip} chime={CHIME} />
      <Confetti x={1700} y={720} start={chip} seed={7} />
    </>
  );
};

// ---- Recap ----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 3));
  const p = mk(1250, 640, 14);
  const o = p(CX, CY), t = p(CX, H), a = p(0, 0), m = p(CX, 0);
  const rows = [
    { n: '1', t: 'Find the center first', s: at(scene, 0, 0.1) },
    { n: '2', t: 'Middle line, one radius below the side it touches', s: at(scene, 1, 0.1) },
    { n: '3', t: 'Right triangle to a corner', s: at(scene, 2, 0.1) },
  ];
  return (
    <>
      <Card x={110} y={170} w={900} h={500} o={ease(f, 0, 14) * out}>
        <div style={{ position: 'absolute', left: 50, top: 36, fontSize: 40, fontWeight: 900, color: C.primary }}>The big idea</div>
        {rows.map((r, i) => (
          <div key={r.n} style={{ position: 'absolute', left: 50, top: 110 + i * 150, width: 800, display: 'flex', gap: 22, fontSize: 46, fontWeight: 800, lineHeight: 1.25, ...fadeUp(f, r.s) }}>
            <div style={{ flex: 'none', width: 62, height: 62, borderRadius: '50%', background: C.primary, color: '#fff', textAlign: 'center', lineHeight: '62px', fontSize: 40 }}>{r.n}</div>
            <div>{r.t}</div>
          </div>
        ))}
      </Card>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.3), 14) * out}>
          <Fig p={p} w={W} h={H} cx={CX} cy={CY} r={R} u={14} wLabel="" hLabel="" labelsO={0} />
          <Seg a={t} b={m} color={C.muted} w={5} dash="14 12" o={ease(f, at(scene, 1, 0.3), 10)} />
          <Dot p={o} color={VIOLET} r={13} o={ease(f, at(scene, 0, 0.5), 8)} />
          <Seg a={o} b={t} color={VIOLET} w={7} p={ease(f, at(scene, 1, 0.4), 14)} />
          <Seg a={o} b={a} color={VIOLET} w={7} p={ease(f, at(scene, 2, 0.3), 14)} />
          <Seg a={o} b={m} color={AMBER} w={7} p={ease(f, at(scene, 2, 0.4), 14)} />
          <Seg a={m} b={a} color={GREEN} w={7} p={ease(f, at(scene, 2, 0.5), 14)} />
        </g>
      </Stage>
      <SignOff start={at(scene, 3, 0.1)} text="Look straight down!" />
      <Confetti x={960} y={380} start={at(scene, 3, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5),
  'sol1-center': Sol1Center,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the rectangle and circle, the radius drawn but unknown. No 17, no 8.
export const Thumb: React.FC = () => {
  const p = mk(120, 455, 15);
  const o = p(CX, CY), a = p(0, 0);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ color: C.red }}>Think</span>, <span key="b" style={{ color: C.red }}>it&rsquo;s 15?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <Fig p={p} w={W} h={H} cx={CX} cy={CY} r={R} u={15} wLabel="30" hLabel="25" />
        <Seg a={o} b={a} color={VIOLET} w={10} />
        <Dot p={o} color={VIOLET} r={14} />
        <Lbl p={[a[0] + 90, a[1] - 150]} text="r = ?" color={VIOLET} size={64} />
      </svg>
    </ThumbFrame>
  );
};
