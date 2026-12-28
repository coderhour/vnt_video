import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  Card, Chip, Circ, COL, Dt, Eq, FULL, FigSvg, GK, GRAD, GREEN, GTP, IC, INSET, K, Ln, M, ORANGE, P2, PURPLE, Pulse, RAD, RED, Rt, SLATE, T1, TICK, TP, Ticks, Tx, TRI, XY, ASK, mid, win, wf,
} from './parts';

export const pl = (f: number, s: number, len = 40) => {
  const v = Math.sin(Math.min(1, Math.max(0, (f - s) / len)) * Math.PI);
  return v < 0.002 ? 0 : v; // exactly 0 before and after the pulse (sin(pi) is 1e-16)
};

/** the three circles; glow[i] in 0..1 thickens + tints circle i; w/o = stroke width and opacity */
export const Circles: React.FC<{ m: M; draw?: number[]; w?: number; o?: number; glow?: number[]; tint?: number; k?: XY[]; rad?: number[] }> = ({ m, draw = [1, 1, 1], w = 6, o = 1, glow = [0, 0, 0], tint = 0.2, k: ks = K, rad = RAD }) => (
  <>
    {ks.map((k, i) => <Circ key={i} m={m} c={k} r={rad[i]} color={COL[i]} w={w + 8 * glow[i]} draw={draw[i]} o={o} fill={tint * glow[i]} />)}
  </>
);
const DIRS = [225, -45, 135];
/** radius segment + label outside the circle */
export const RadLab: React.FC<{ m: M; i: number; start: number; end?: number; k?: XY[]; rad?: number[]; col?: string[]; dirs?: number[]; text?: string }> = ({ m, i, start, end, k = K, rad = RAD, col = COL, dirs = DIRS, text }) => {
  const a = (dirs[i] * Math.PI) / 180;
  const e: XY = [k[i][0] + rad[i] * Math.cos(a), k[i][1] + rad[i] * Math.sin(a)];
  return (
    <>
      <Ln m={m} a={k[i]} b={e} color={col[i]} w={5} start={start} end={end} />
      <Tx m={m} p={e} dx={Math.cos(a) * 46} dy={-Math.sin(a) * 46} start={start} end={end} color={col[i]} size={56}>{text ?? String(rad[i])}</Tx>
    </>
  );
};
/** the off-scale figure's radius labels: drawn length GRAD, text RAD */
const GLab: React.FC<{ m: M; i: number; start: number }> = ({ m, i, start }) => <RadLab m={m} i={i} start={start} k={GK} rad={GRAD} text={String(RAD[i])} />;
const Labs: React.FC<{ m: M; start: number }> = ({ m, start }) => <>{[0, 1, 2].map((i) => <GLab key={i} m={m} i={i} start={start} />)}</>;
export const NTS: React.FC<{ x: number; y: number }> = ({ x, y }) => <Chip x={x} y={y} start={-10} color={C.muted} size={48}>not to scale</Chip>;
export const Dots: React.FC<{ m: M; pts?: XY[]; start: number; end?: number; color?: string; r?: number }> = ({ m, pts = TP, start, end, color = PURPLE, r = 12 }) => (
  <>{pts.map((p, i) => <Dt key={i} m={m} p={p} color={color} start={start + i * 4} end={end} r={r} />)}</>
);
export const Pulses: React.FC<{ m: M; pts?: XY[]; start: number; gap?: number; color?: string }> = ({ m, pts = TP, start, gap = 8, color = PURPLE }) => (
  <>{pts.map((p, i) => <Pulse key={i} m={m} p={p} color={color} start={start + i * gap} />)}</>
);

const QTXT = 'Three circles with radii 3, 4 and 5 are each tangent to the other two from the outside. A fourth circle passes through the three points where they touch. What is the radius of the fourth circle?';
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; text?: string }> = ({ x, y, w, size, text = QTXT }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{text}</div>
);
const CHS = ['\\sqrt{3}', '2', '\\sqrt{5}', '\\sqrt{6}', '2\\sqrt{5}'];
export const Choices: React.FC<{ x: number; y: number; w: number; start: (i: number) => number; size?: number; red?: number[]; hi?: number }> = ({ x, y, w, start, size = 52, red = [], hi = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CHS.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', background: red.includes(i) ? RED : hi === i ? C.green : C.card, color: red.includes(i) || hi === i ? '#fff' : C.ink, borderRadius: 18, padding: '12px 22px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: red.includes(i) || hi === i ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, s = 0) => wf(scene, i, p, s);
  const g = [pl(f, t(0, 'radii three', 1), 36), pl(f, t(0, 'and five', 1), 36), pl(f, t(0, 'four'), 36)];
  return (
    <>
      <FigSvg>
        <Circles m={FULL} glow={g} k={GK} rad={GRAD} />
        <Labs m={FULL} start={-10} />
        <Dots m={FULL} pts={GTP} start={-20} />
      </FigSvg>
      <NTS x={1500} y={150} />
      <Chip x={90} y={400} start={t(0, 'right triangle')} color={ORANGE} size={60}>right triangle?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, s = 0) => wf(scene, i, p, s);
  const g = [pl(f, t(0, 'radii three', 1), 30), pl(f, t(0, 'and five', 1), 30), pl(f, t(0, 'four'), 30)];
  return (
    <>
      <QCard x={60} y={130} w={900} size={48} />
      <FigSvg>
        <Circles m={FULL} glow={g} k={GK} rad={GRAD} />
        <Labs m={FULL} start={-20} />
        <Dots m={FULL} pts={GTP} start={-30} />
        <Pulses m={FULL} pts={GTP} start={t(1, 'the three points', 2)} gap={12} />
      </FigSvg>
      <NTS x={1500} y={150} />
      <Choices x={60} y={640} w={900} start={(i) => i * 5} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, s = 0) => wf(scene, i, p, s);
  const f = useCurrentFrame();
  const c4 = ease(f, at(scene, 1, 0.02), 25);
  return (
    <>
      <FigSvg>
        <Circles m={ASK} draw={[1, 1, c4]} k={GK} rad={GRAD} />
        <GLab m={ASK} i={0} start={-20} />
        <GLab m={ASK} i={1} start={-20} />
        <GLab m={ASK} i={2} start={at(scene, 1, 0.02)} />
        <Dt m={ASK} p={GTP[0]} color={PURPLE} start={t(0, 'touch at')} r={14} />
        <Pulse m={ASK} p={GTP[0]} color={PURPLE} start={t(0, 'exactly one point')} />
        <Dt m={ASK} p={GTP[1]} color={PURPLE} start={t(1, 'three touch points')} r={14} />
        <Dt m={ASK} p={GTP[2]} color={PURPLE} start={t(1, 'three touch points') + 8} r={14} />
        <Pulses m={ASK} pts={GTP} start={t(1, 'three touch points')} gap={8} />
      </FigSvg>
      <NTS x={1080} y={130} />
      <Chip x={1080} y={230} start={t(0, 'exactly one point')} end={at(scene, 1, 0)} color={PURPLE} size={56}>1 touch point</Chip>
      <Card x={1080} y={230} w={780} size={50} start={t(1, 'the circle through')} color={PURPLE}>radius of the circle through all 3 = ?</Card>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={900} size={48} />
    <Choices x={60} y={640} w={900} start={() => 0} />
    <FigSvg>
      <Circles m={T1} k={GK} rad={GRAD} />
      <Labs m={T1} start={-20} />
      <Dots m={T1} pts={GTP} start={-30} r={11} />
    </FigSvg>
    <NTS x={1040} y={620} />
    <Countdown scene={scene} seconds={5} x={1655} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-centers
export const Centers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = TRI;
  const t = (i: number, p: string, s = 0) => wf(scene, i, p, s);
  const flash = (a: number) => pl(f, a, 30);
  const inset = win(f, t(1, 'at a touch point'), at(scene, 3, 0));
  const c0 = t(0, 'connect their centers');
  const fl1 = t(2, 'goes through');
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} o={0.85} />
        {K.map((k, i) => <Dt key={i} m={m} p={k} color={COL[i]} start={c0 + 6 * i} r={13} />)}
        <Ln m={m} a={K[0]} b={K[1]} color={C.ink} w={7} start={c0 + 14} dur={14} />
        <Ln m={m} a={K[0]} b={K[2]} color={C.ink} w={7} start={c0 + 26} dur={14} />
        <Ln m={m} a={K[1]} b={K[2]} color={C.ink} w={7} start={c0 + 38} dur={14} />
        <Dots m={m} start={t(1, 'at a touch point', 3)} r={12} />
        <Ln m={m} a={K[0]} b={K[1]} color={PURPLE} w={7 + 7 * flash(t(2, 'line up'))} start={t(2, 'line up')} op={flash(t(2, 'line up')) > 0 ? 1 : 0} dur={1} />
        <Ln m={m} a={K[0]} b={K[2]} color={PURPLE} w={7 + 7 * flash(fl1)} start={fl1} op={flash(fl1) > 0 ? 1 : 0} dur={1} />
        <Ln m={m} a={K[1]} b={K[2]} color={PURPLE} w={7 + 7 * flash(fl1 + 22)} start={fl1 + 22} op={flash(fl1 + 22) > 0 ? 1 : 0} dur={1} />
        <Tx m={m} p={mid(K[0], K[2])} dx={-48} start={t(3, 'seven')} size={56}>7</Tx>
        <Tx m={m} p={mid(K[0], K[1])} dy={50} start={t(3, 'eight')} size={56}>8</Tx>
        <Tx m={m} p={mid(K[1], K[2])} dx={56} dy={-6} start={t(3, 'nine')} size={56}>9</Tx>
      </FigSvg>
      <Chip x={1060} y={250} start={8} end={at(scene, 1, 0)} color={C.green} size={56}>now drawn to scale</Chip>
      {/* inset: circles 3 and 5 at their touch point */}
      <FigSvg clip="insetclip" o={inset}>
        <Circ m={INSET} c={K[0]} r={3} color={COL[0]} w={6} />
        <Circ m={INSET} c={K[1]} r={5} color={COL[1]} w={6} />
        <Ln m={INSET} a={[3, -3]} b={[3, 3]} color={C.muted} w={6} dash="14 10" start={t(1, 'tangent line')} />
        <Ln m={INSET} a={K[0]} b={TP[0]} color={COL[0]} w={9} start={t(1, 'both radii')} />
        <Ln m={INSET} a={K[1]} b={TP[0]} color={COL[1]} w={9} start={t(1, 'both radii') + 8} />
        <Dt m={INSET} p={K[0]} color={COL[0]} start={t(1, 'both radii')} r={11} />
        <Dt m={INSET} p={K[1]} color={COL[1]} start={t(1, 'both radii') + 8} r={11} />
        <Dt m={INSET} p={TP[0]} color={PURPLE} start={t(1, 'at a touch point', 3)} r={13} />
        <Tx m={INSET} p={mid(K[0], TP[0])} dy={46} start={t(1, 'both radii') + 12} color={COL[0]} size={52}>3</Tx>
        <Tx m={INSET} p={mid(K[1], TP[0])} dy={46} start={t(1, 'both radii') + 18} color={COL[1]} size={52}>5</Tx>
        <Rt m={INSET} p={TP[0]} d1={[-1, 0]} d2={[0, 1]} size={26} start={t(1, 'right angle')} />
        <Rt m={INSET} p={TP[0]} d1={[1, 0]} d2={[0, 1]} size={26} start={t(1, 'right angle') + 10} />
        <Ln m={INSET} a={K[0]} b={K[1]} color={PURPLE} w={7 + 5 * flash(t(2, 'line up'))} start={t(2, 'line up')} op={flash(t(2, 'line up')) > 0 ? 1 : 0} dur={1} />
      </FigSvg>
      <Eq x={1090} y={720} parts={[['90^\\circ + 90^\\circ = 180^\\circ', t(2, 'line up')]]} size={60} end={at(scene, 3, 0)} />
      <Eq x={1060} y={110} parts={[['3 + 4', t(3, 'three plus four')], ['= 7', t(3, 'seven')]]} size={60} />
      <Eq x={1060} y={200} parts={[['3 + 5', t(3, 'three plus five')], ['= 8', t(3, 'eight')]]} size={60} />
      <Eq x={1060} y={290} parts={[['4 + 5', t(3, 'four plus five')], ['= 9', t(3, 'nine')]]} size={60} />
      <Eq x={1060} y={430} parts={[['7^2 + 8^2 = 49 + 64', t(4, 'forty-nine')], ['= 113', t(4, 'one hundred thirteen')]]} size={60} />
      <Eq x={1060} y={520} parts={[['113 \\neq', t(4, 'not eighty-one')], ['81 = 9^2', t(4, 'eighty-one')]]} size={60} />
      <Chip x={1060} y={650} start={t(4, 'no right angle')} color={RED} solid size={56}>no right angle</Chip>
    </>
  );
};

// ============================================================ sol1-incircle
const SCH: M = { ox: 1480, oy: 395, s: 50 };
const SA: XY = [0, 0], SB: XY = [7, 0], SC: XY = [2, 5];
const sd = (p: XY, q: XY) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const sa = sd(SB, SC), sb = sd(SA, SC), sc = sd(SA, SB);
const SI: XY = [(sa * SA[0] + sb * SB[0] + sc * SC[0]) / (sa + sb + sc), (sa * SA[1] + sb * SB[1] + sc * SC[1]) / (sa + sb + sc)];
const foot = (p: XY, q: XY, x: XY): XY => {
  const d = [q[0] - p[0], q[1] - p[1]];
  const k = ((x[0] - p[0]) * d[0] + (x[1] - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2);
  return [p[0] + d[0] * k, p[1] + d[1] * k];
};
const FAB = foot(SA, SB, SI), FAC = foot(SA, SC, SI), FBC = foot(SB, SC, SI);
const BLUE = '#3c83f6';

/** main-triangle pieces: [corner, touch point, circle index, label dx, label dy] */
export const PCS: [XY, XY, number, number, number][] = [
  [K[0], TP[0], 0, 0, 46], [K[0], TP[1], 0, -44, 0], [K[1], TP[0], 1, 0, 46], [K[1], TP[2], 1, 44, -36], [K[2], TP[1], 2, -52, 0], [K[2], TP[2], 2, 44, -36],
];

export const Incircle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = TRI;
  const t = (i: number, p: string, s = 0, nth = 0) => wf(scene, i, p, s, 0, nth);
  const thin = ease(f, 0, 20);
  const sch = win(f, t(2, 'inscribed'), t(5, 'so the same'));
  const rowEnd = t(5, 'so the same');
  const cs = [t(1, 'three and three'), t(1, 'five and five'), t(1, 'four and four')]; // spoken time per circle index
  const nt = [1, 3, 2]; // ticks per circle index (radius 3 -> 1, 5 -> 3, 4 -> 2)
  const out = (p: XY, q: XY): [number, number] => {
    const dx = q[0] - p[0], dy = -(q[1] - p[1]);
    const l = Math.hypot(dx, dy);
    return [(-dx / l) * 44, (-dy / l) * 44];
  };
  const letter = (a: XY, b: XY, ci: number, lab: string, s: number, ls: number, ticks: number) => {
    const o = out(SI, mid(a, b));
    return (
      <g key={lab + s + ci + a[0]}>
        <Ln m={SCH} a={a} b={b} color={COL[ci]} w={9} start={s} />
        <Ticks m={SCH} a={a} b={b} n={ticks} color={COL[ci]} start={s + 6} />
        <Tx m={SCH} p={mid(a, b)} dx={-o[0]} dy={-o[1]} start={ls} color={COL[ci]} size={52}>{lab}</Tx>
      </g>
    );
  };
  const ps = t(2, 'makes equal pieces');
  const lx = t(3, 'pieces x', 1), ly = t(3, 'y and z'), lz = t(3, 'and z', 1);
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={6 - 3 * thin} o={1 - 0.55 * thin} />
        {K.map((k, i) => <Dt key={i} m={m} p={k} color={COL[i]} start={0} r={11} />)}
        <Ln m={m} a={K[0]} b={K[1]} color={C.ink} w={6} start={0} dur={1} />
        <Ln m={m} a={K[0]} b={K[2]} color={C.ink} w={6} start={0} dur={1} />
        <Ln m={m} a={K[1]} b={K[2]} color={C.ink} w={6} start={0} dur={1} />
        <Dots m={m} start={0} r={12} />
        {PCS.map(([a, b, ci], i) => <Ln key={i} m={m} a={a} b={b} color={COL[ci]} w={10} start={t(0, 'two nearest') + 12 * i} dur={12} />)}
        {PCS.map(([a, b, ci, dx, dy], i) => (
          <Tx key={i} m={m} p={mid(a, b)} dx={dx} dy={dy} start={cs[ci] + (i % 2) * 6} size={52} color={COL[ci]}>{String(RAD[ci])}</Tx>
        ))}
        {PCS.filter((_, i) => i % 2 === 0).map(([a, b, ci], i) => <Ticks key={i} m={m} a={a} b={b} n={nt[ci]} color={COL[ci]} start={cs[ci] + 8} />)}
        {PCS.filter((_, i) => i % 2 === 1).map(([a, b, ci], i) => <Ticks key={i} m={m} a={a} b={b} n={nt[ci]} color={COL[ci]} start={cs[ci] + 14} />)}
        <Circ m={m} c={IC} r={IC[1]} color={PURPLE} w={10} draw={ease(f, t(5, 'the same three points'), 40)} />
        <Pulses m={m} start={t(5, 'three points', 1)} gap={6} />
      </FigSvg>
      <Card x={1060} y={250} w={820} size={48} start={t(0, 'one radius')} end={at(scene, 2, 0)} color={PURPLE}>corner to touch point = radius</Card>
      {/* schematic triangle (not to scale) */}
      <FigSvg clip="figclip" o={sch}>
        <polygon points={[SA, SB, SC].map((p) => P2(SCH, p).join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <Circ m={SCH} c={SI} r={SI[1]} color={BLUE} w={6} draw={ease(f, t(2, 'inscribed'), 25)} />
        {[FAB, FAC, FBC].map((p, i) => <Dt key={i} m={SCH} p={p} color={PURPLE} start={ps + 4 * i} r={10} />)}
        {letter(SA, FAB, 0, 'x', ps + 6, lx, 1)}
        {letter(SA, FAC, 0, 'x', ps + 10, lx + 4, 1)}
        {letter(SC, FAC, 2, 'y', ps + 18, ly, 2)}
        {letter(SC, FBC, 2, 'y', ps + 22, ly + 4, 2)}
        {letter(SB, FAB, 1, 'z', ps + 30, lz, 3)}
        {letter(SB, FBC, 1, 'z', ps + 34, lz + 4, 3)}
      </FigSvg>
      <Card x={1060} y={500} w={820} size={48} start={t(2, 'tangents')} end={at(scene, 3, 0)} color={PURPLE}>tangents from a corner: equal</Card>
      <Card x={1060} y={630} w={820} size={48} start={t(2, 'inscribed')} end={at(scene, 3, 0)}>inscribed = touches all 3 sides</Card>
      <Chip x={1060} y={250} start={t(2, 'inscribed')} end={at(scene, 3, 0)} color={C.muted} size={48}>not to scale</Chip>
      <Eq x={1060} y={110} parts={[['x + y', t(3, 'x plus y')], ['= 7', t(3, 'seven')]]} size={60} end={rowEnd} />
      <Eq x={1060} y={200} parts={[['x + z', t(3, 'x plus z')], ['= 8', t(3, 'eight')]]} size={60} end={rowEnd} />
      <Eq x={1060} y={290} parts={[['y + z', t(3, 'y plus z')], ['= 9', t(3, 'nine')]]} size={60} end={rowEnd} />
      <Eq x={1060} y={490} parts={[['(x + y) + (x + z) - (y + z)', t(4, 'add the first two')]]} size={56} end={rowEnd} />
      <Eq x={1060} y={565} parts={[['= 7 + 8 - 9', t(4, 'take away the third')]]} size={56} end={rowEnd} />
      <Eq x={1060} y={640} parts={[['2x', t(4, 'two x')], ['= 6', t(4, 'six')]]} size={60} end={rowEnd} />
      <Eq x={1060} y={725} parts={[['x = 3', t(4, 'x is three')], [',\\ y = 4', t(4, 'y is four')], [',\\ z = 5', t(4, 'z is five')]]} size={60} end={rowEnd} />
      <Card x={1060} y={420} w={820} size={48} start={t(5, 'inscribed circle')} color={PURPLE}>new circle = inscribed circle</Card>
    </>
  );
};

void SLATE; void GREEN;
