import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Circles, Dots, NTS, PCS, pl, Pulses, QCard, RadLab } from './scenes1';
import {
  Card, CHIME, Chip, Circ, COL, Dt, Eq, FigSvg, GREEN, GVK, GVRAD, GVTP, IC, K, Ln, M, ORANGE, PURPLE, Poly, RED, Reveal, Rt, S7, SLATE, TICK, TP, Ticks, Tx, TRI, VAR, VCOL, VK, VRAD, VT2, VTP, VZ, XY, lineEnd, mid, wf,
} from './parts';

const F0: XY = [2, 0]; // foot of the height from circle 4's center onto the bottom side (NOT the touch point (3, 0))
const SIDES: [XY, XY][] = [[K[0], K[1]], [K[0], K[2]], [K[1], K[2]]];
const MIDS: [XY, number, number, string][] = [[mid(K[0], K[2]), -48, 0, '7'], [mid(K[0], K[1]), 0, 50, '8'], [mid(K[1], K[2]), 56, -6, '9']];
const vec = (p: XY, q: XY): XY => [q[0] - p[0], q[1] - p[1]];
const ink = (m: M) => SIDES.map(([a, b], i) => <Ln key={i} m={m} a={a} b={b} color={C.ink} w={6} start={0} dur={1} />);
const sideLabels = (m: M, start = 0) => MIDS.map(([p, dx, dy, s]) => <Tx key={s} m={m} p={p} dx={dx} dy={dy} start={start} size={56}>{s}</Tx>);
const Pinned: React.FC = () => <Eq x={1060} y={745} parts={[['\\text{Area} = 12r', 0]]} size={60} />;

// ============================================================ sol1-area
export const Area: SceneComponent = ({ scene }) => {
  const m = TRI;
  const t = (i: number, p: string, s = 0, nth = 0) => wf(scene, i, p, s, 0, nth);
  const tint = [GREEN, ORANGE, SLATE];
  const feet: XY[] = [TP[0], TP[1], TP[2]];
  const hs = t(1, 'height r');
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={3} o={0.4} />
        <Circ m={m} c={IC} r={IC[1]} color={PURPLE} w={8} />
        {ink(m)}
        <Dots m={m} start={0} r={11} />
        {sideLabels(m)}
        <Dt m={m} p={IC} color={PURPLE} start={t(0, 'center')} r={11} />
        {K.map((k, i) => <Ln key={i} m={m} a={IC} b={k} color={C.ink} w={5} start={t(0, 'three corners') + 12 * i} dur={12} dash="10 8" />)}
        {SIDES.map(([a, b], i) => <Poly key={i} m={m} pts={[IC, a, b]} fill={tint[i === 0 ? 0 : i === 1 ? 2 : 1]} op={0.3} start={t(1, 'three thin triangles') + 14 * i} />)}
        {feet.map((p, i) => <Ln key={i} m={m} a={IC} b={p} color={PURPLE} w={7} start={hs + 10 * i} dur={12} />)}
        {feet.map((p, i) => <Rt key={i} m={m} p={p} d1={vec(SIDES[i][0], SIDES[i][1])} d2={vec(p, IC)} size={20} start={hs + 12 + 10 * i} />)}
        <Tx m={m} p={mid(IC, TP[0])} dx={34} start={t(1, 'height r', 1)} color={PURPLE} size={56}>r</Tx>
      </FigSvg>
      <Eq x={1060} y={110} parts={[7, 8, 9].map((b, i): [string, number] => [`${i ? '+' : ''} \\dfrac{1}{2}\\cdot ${b}r`, hs + 10 * i])} size={56} />
      <Eq x={1060} y={280} parts={[['7 + 8 + 9', t(2, 'bases add up')], ['= 24', t(2, 'twenty-four')]]} size={60} />
      <Eq x={1060} y={390} parts={[['\\text{Area} = \\dfrac{1}{2}', t(2, 'one half')], ['\\cdot 24', t(2, 'times twenty-four')], ['\\cdot r', t(2, 'times r')]]} size={56} />
      <Eq x={1060} y={745} parts={[['\\text{Area} = 12r', t(2, 'twelve r')]]} size={60} />
    </>
  );
};

// ============================================================ sol1-height
export const Height: SceneComponent = ({ scene }) => {
  const m = TRI;
  const t = (i: number, p: string, s = 0, nth = 0) => wf(scene, i, p, s, 0, nth);
  const end4 = at(scene, 5, 0);
  const k2 = t(4, 'k is two', 2);
  const h3 = t(5, 'three root five');
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={3} o={0.3} />
        {ink(m)}
        {sideLabels(m)}
        <Poly m={m} pts={[K[0], F0, K[2]]} fill={GREEN} op={0.3} start={t(2, 'triangle on the left')} />
        <Poly m={m} pts={[F0, K[1], K[2]]} fill={SLATE} op={0.3} start={t(3, 'the one on the right')} />
        <Ln m={m} a={K[2]} b={F0} color={C.ink} w={7} dash="12 10" start={t(0, 'draw the height')} />
        <Dt m={m} p={F0} color={C.ink} start={t(0, 'draw the height') + 12} r={10} />
        <Rt m={m} p={F0} d1={[1, 0]} d2={[0, 1]} size={26} start={t(0, 'draw the height') + 16} />
        <Tx m={m} p={mid(K[2], F0)} dx={40} start={t(0, 'height h', 1)} end={h3} size={56}>h</Tx>
        <Tx m={m} p={mid(K[2], F0)} dx={64} start={h3} color={PURPLE} size={56}>3√5</Tx>
        <Tx m={m} p={mid(K[0], F0)} dy={-46} start={t(1, 'piece k', 1)} end={k2} size={56}>k</Tx>
        <Tx m={m} p={mid(F0, K[1])} dy={-46} start={t(1, 'eight minus k', 2)} end={k2} size={56}>8 − k</Tx>
        <Tx m={m} p={mid(K[0], F0)} dy={-46} start={k2} color={GREEN} size={56}>2</Tx>
        <Tx m={m} p={mid(F0, K[1])} dy={-46} start={k2 + 6} color={SLATE} size={56}>6</Tx>
      </FigSvg>
      <Eq x={1060} y={110} parts={[['h^2 =', t(2, 'h squared')], ['49', t(2, 'forty-nine')], ['- k^2', t(2, 'minus k')]]} size={60} />
      <Eq x={1060} y={200} parts={[['h^2 =', t(3, 'h squared')], ['81', t(3, 'eighty-one')], ['- (8 - k)^2', t(3, 'minus the right piece')]]} size={60} />
      <Eq x={1060} y={300} parts={[['49 - k^2 = 81 - (8 - k)^2', t(4, 'set them equal')]]} size={56} end={end4} />
      <Eq x={1060} y={380} parts={[['49 \\cancel{- k^2}= 81 - 64 + 16k \\cancel{- k^2}', t(4, 'k squared cancels')]]} size={56} end={end4} />
      <Eq x={1060} y={455} parts={[['49 = 17 + 16k', t(4, 'cancels') + 12]]} size={56} end={end4} />
      <Eq x={1060} y={530} parts={[['16k', t(4, 'sixteen k')], ['= 32', t(4, 'thirty-two')]]} size={60} end={end4} />
      <Eq x={1060} y={630} parts={[['k =', k2 - 12], ['2', k2, GREEN]]} size={64} />
      <Eq x={1060} y={300} parts={[['h^2 =', t(5, 'h squared')], ['49', t(5, 'forty-nine')], ['- 4', t(5, 'minus four')], ['= 45', t(5, 'forty-five')]]} size={60} />
      <Eq x={1060} y={390} parts={[['h = \\sqrt{45} = \\sqrt{9}\\cdot\\sqrt{5}', t(5, 'so h is')]]} size={56} />
      <Eq x={1060} y={490} parts={[['h = 3\\sqrt{5}', h3]]} size={64} color={PURPLE} />
      <Pinned />
    </>
  );
};

// ============================================================ sol1-finish
export const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = TRI;
  const t = (i: number, p: string, s = 0, nth = 0) => wf(scene, i, p, s, 0, nth);
  const r5 = t(1, 'root five', 0, 1);
  const g = t(2, 'all three circles');
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={4} o={0.55} tint={0} glow={[pl(f, g, 40), pl(f, g + 18, 40), pl(f, g + 36, 40)]} />
        {ink(m)}
        {sideLabels(m)}
        <Ln m={m} a={K[2]} b={F0} color={C.ink} w={7} dash="12 10" start={0} dur={1} />
        <Tx m={m} p={mid(K[2], F0)} dx={64} start={0} color={PURPLE} size={56}>3√5</Tx>
        <Circ m={m} c={IC} r={IC[1]} color={PURPLE} w={10} draw={ease(f, r5, 30)} />
        <Dots m={m} start={r5} r={11} />
      </FigSvg>
      <Eq x={1060} y={110} parts={[['\\text{Area} = \\dfrac{1}{2}', t(0, 'one half')], ['\\cdot 8', t(0, 'times eight')], ['\\cdot 3\\sqrt{5}', t(0, 'three root five')], ['= 12\\sqrt{5}', t(0, 'twelve root five')]]} size={56} />
      <Eq x={1060} y={270} parts={[['12r =', t(1, 'twelve r')], ['12\\sqrt{5}', t(1, 'twelve root five')]]} size={60} />
      <Eq x={1060} y={350} parts={[['r =', t(1, 'r is')], ['\\sqrt{5}', r5]]} size={64} />
      <Reveal x={1060} y={445} w={400} text="C · √5" size={72} start={t(1, 'answer is c', 2)} chimeAt={lineEnd(scene, 1) - 12} />
      <Eq x={1060} y={575} parts={[['\\sqrt{4} < \\sqrt{5} < \\sqrt{9}', t(2, 'root five is between')]]} size={56} />
      <Eq x={1060} y={655} parts={[['2 < \\sqrt{5} < 3', t(2, 'between two and three')]]} size={60} />
      <Pinned />
    </>
  );
};

// ============================================================ sol2 (Heron)
export const Heron: SceneComponent = ({ scene }) => {
  const m = TRI;
  const t = (i: number, p: string, s = 0, nth = 0) => wf(scene, i, p, s, 0, nth);
  const e3 = at(scene, 3, 0), e5 = at(scene, 5, 0);
  const cs = [t(1, 'is three', 1), t(1, 'plus five', 1), t(1, 'plus four', 1)]; // spoken time per circle index (3, 5, 4)
  const nt = [1, 3, 2];
  const flash = (a: number, i: number) => (
    <Ln key={i} m={m} a={SIDES[i][0]} b={SIDES[i][1]} color={C.ink} w={12} start={a} end={a + 40} dur={6} />
  );
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={3} o={0.2} />
        {ink(m)}
        {sideLabels(m)}
        {PCS.map(([a, b, ci], i) => <Ln key={i} m={m} a={a} b={b} color={COL[ci]} w={11} start={cs[ci] + (i % 2) * 6} dur={10} />)}
        {PCS.map(([a, b, ci, dx, dy], i) => <Tx key={i} m={m} p={mid(a, b)} dx={-dx} dy={-dy} start={cs[ci] + (i % 2) * 6} size={52} color={COL[ci]}>{String([3, 5, 4][ci])}</Tx>)}
        {PCS.map(([a, b, ci], i) => <Ticks key={i} m={m} a={a} b={b} n={nt[ci]} color={COL[ci]} start={cs[ci] + 8} />)}
        <Dots m={m} start={0} r={10} />
        {/* the side taken away: 7 (left), 8 (bottom), 9 (right) */}
        {flash(t(2, 'get five', 1), 1)}
        {flash(t(2, 'four'), 0)}
        {flash(t(2, 'and three', 1), 2)}
      </FigSvg>
      <Chip x={1060} y={110} start={t(0, "heron's formula")} color={PURPLE} solid size={64}>Heron&apos;s formula</Chip>
      <Eq x={1060} y={235} parts={[['\\dfrac{1}{2}(7 + 8 + 9)', t(1, 'half the perimeter')], ['= 3', t(1, 'is three', 1)], ['+ 4', t(1, 'plus four')], ['+ 5', t(1, 'plus five')]]} size={56} end={e3} />
      <Eq x={1060} y={385} parts={[['= 12', t(1, 'twelve')]]} size={64} end={e3} />
      <Eq x={1060} y={490} parts={[['12 - 7', t(2, 'take each side')], ['= 5', t(2, 'get five', 1), SLATE]]} size={60} end={e3} />
      <Eq x={1060} y={575} parts={[['12 - 8', t(2, 'take each side') + 14], ['= 4', t(2, 'four'), ORANGE]]} size={60} end={e3} />
      <Eq x={1060} y={660} parts={[['12 - 9', t(2, 'take each side') + 28], ['= 3', t(2, 'and three', 1), GREEN]]} size={60} end={e3} />
      <Eq x={1060} y={240} parts={[['12', t(3, 'twelve')], ['\\cdot 5', t(3, 'five')], ['\\cdot 4', t(3, 'four')], ['\\cdot 3', t(3, 'and three', 1)]]} size={60} end={e5} />
      <Eq x={1060} y={330} parts={[['\\text{Area} = \\sqrt{12\\cdot 5\\cdot 4\\cdot 3}', t(3, 'square root')]]} size={56} end={e5} />
      <Eq x={1060} y={430} parts={[['= \\sqrt{720}', t(4, 'seven hundred twenty')], ['= \\sqrt{144}\\cdot\\sqrt{5}', t(4, 'which is')]]} size={56} end={e5} />
      <Eq x={1060} y={520} parts={[['= 12\\sqrt{5}', t(4, 'twelve root five')]]} size={60} end={e5} />
      <Chip x={1060} y={625} start={t(4, 'same area')} color={C.green} solid size={52} end={e5}>✓ same area</Chip>
      <Eq x={1060} y={240} parts={[['12r =', t(5, 'twelve r')], ['12\\sqrt{5}', t(5, 'twelve root five')]]} size={60} />
      <Eq x={1060} y={330} parts={[['r =', t(5, 'r is')], ['\\sqrt{5}', t(5, 'root five', 0, 1)]]} size={64} color={C.green} />
      <Sequence from={lineEnd(scene, 5) - 14} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Card x={1060} y={460} w={820} size={48} start={t(6, 'pick this way')} color={PURPLE}>3 sides, no right angle → Heron</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const m = TRI;
  const t = (i: number, p: string, s = 0, nth = 0) => wf(scene, i, p, s, 0, nth);
  const e = (i: number) => at(scene, i, 0) - 2;
  const D1: XY = [IC[0] - IC[1], IC[1]], D2: XY = [IC[0] + IC[1], IC[1]];
  const tag = (s: number, en: number | undefined, text: string) => <Chip x={1060} y={110} start={s} end={en} color={RED} solid size={64}>{text}</Chip>;
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={3} o={0.3} />
        <Circ m={m} c={IC} r={IC[1]} color={PURPLE} w={7} />
        {ink(m)}
        {sideLabels(m)}
        <Dots m={m} start={0} r={10} />
        {/* E: the diameter */}
        <Ln m={m} a={D1} b={D2} color={RED} w={12} start={t(0, 'the diameter')} end={e(1)} />
        <Tx m={m} p={IC} dy={-50} color={RED} start={t(0, 'the diameter') + 8} end={e(1)} size={56}>2√5</Tx>
        {/* B: the right piece 6 used as a height */}
        <Ln m={m} a={F0} b={K[1]} color={RED} w={12} start={t(2, 'six')} end={e(3)} />
        <Tx m={m} p={mid(F0, K[1])} dy={-46} color={RED} start={t(2, 'six')} end={e(3)} size={56}>6</Tx>
        <Tx m={m} p={mid(K[0], F0)} dy={-46} color={GREEN} start={t(2, 'right piece')} end={e(3)} size={56}>2</Tx>
        {/* A and D: the real height */}
        <Ln m={m} a={K[2]} b={F0} color={C.ink} w={7} dash="12 10" start={t(3, 'four h')} />
        <Tx m={m} p={mid(K[2], F0)} dx={40} start={t(3, 'four h')} size={56}>h</Tx>
      </FigSvg>
      {tag(0, e(2), 'E · 2√5')}
      <Card x={1060} y={230} w={820} size={48} start={t(0, 'the diameter')} end={e(2)} color={RED}>2√5 is the diameter</Card>
      <Card x={1060} y={360} w={820} size={48} start={t(1, 'forgot')} end={e(2)} color={RED}>forgot the ½ in the area</Card>
      <Eq x={1060} y={490} parts={[['8 \\cdot 3\\sqrt{5} = 24\\sqrt{5}', t(1, 'forgot')]]} size={56} end={e(2)} />
      <Eq x={1060} y={580} parts={[['24\\sqrt{5} \\div 12 = 2\\sqrt{5}', t(1, "triangle's area")]]} size={56} end={e(2)} />
      {tag(at(scene, 2, 0), e(3), 'B · 2')}
      <Card x={1060} y={230} w={820} size={48} start={t(2, 'choice b')} end={e(3)} color={RED}>the height is not the piece 6</Card>
      <Eq x={1060} y={370} parts={[['\\dfrac{1}{2}\\cdot 8\\cdot 6 = 24', t(2, 'six')]]} size={60} end={e(3)} />
      <Eq x={1060} y={560} parts={[['24 \\div 12 = 2', t(2, 'as the height')]]} size={60} end={e(3)} />
      {tag(at(scene, 3, 0), undefined, 'A · D')}
      <Eq x={1060} y={230} parts={[['\\text{Area} = 4h', t(3, 'four h')], ['= 12r', t(3, 'twelve r')]]} size={60} />
      <Eq x={1060} y={320} parts={[['h = 3r', t(3, 'three times r')], ['\\ \\to\\ h^2 = 9r^2', at(scene, 4, 0) - 6]]} size={60} />
      <Eq x={1060} y={450} parts={[['A:\\ r = \\sqrt{3}', t(4, 'root three')], ['\\to h^2 = 27', t(4, 'twenty-seven')]]} size={60} color={RED} />
      <Eq x={1060} y={550} parts={[['D:\\ r = \\sqrt{6}', t(4, 'root six')], ['\\to h^2 = 54', t(4, 'fifty-four')]]} size={60} color={RED} />
      <Eq x={1060} y={670} parts={[['\\text{real } h^2 = 45', t(4, "but it's forty-five")]]} size={64} color={C.green} />
    </>
  );
};

// ============================================================ variant
const VQ = 'Three circles with radii 3, 5 and 7 are each tangent to the other two from the outside. What is the radius of the circle through the three touch points?';
const VDIRS = [225, -45, 135];
const VLabs: React.FC<{ m: M; start: number }> = ({ m, start }) => (
  <>{[0, 1, 2].map((i) => <RadLab key={i} m={m} i={i} start={start} k={GVK} rad={GVRAD} col={VCOL} dirs={VDIRS} text={String(VRAD[i])} />)}</>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, s = 0) => wf(scene, i, p, s);
  const g = [pl(f, t(0, 'radii three', 1), 30), pl(f, t(0, 'seven', 0), 30), pl(f, t(0, 'five and seven'), 30)];
  return (
    <>
      <QCard x={60} y={130} w={900} size={48} text={VQ} />
      <FigSvg>
        {GVK.map((k, i) => <Circ key={i} m={VAR} c={k} r={GVRAD[i]} color={VCOL[i]} w={6 + 8 * g[i]} fill={0.2 * g[i]} />)}
        <VLabs m={VAR} start={0} />
        <Dots m={VAR} pts={GVTP} start={0} r={11} />
        <Pulses m={VAR} pts={GVTP} start={t(1, 'three touch points', 1)} gap={10} />
      </FigSvg>
      <NTS x={1500} y={150} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={780} size={48} text={VQ} />
    <FigSvg>
      {GVK.map((k, i) => <Circ key={i} m={VT2} c={k} r={GVRAD[i]} color={VCOL[i]} w={6} />)}
      <VLabs m={VT2} start={0} />
      <Dots m={VT2} pts={GVTP} start={0} r={10} />
    </FigSvg>
    <NTS x={960} y={700} />
    <Countdown scene={scene} seconds={5} x={1655} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = VZ;
  const t = (i: number, p: string, s = 0, nth = 0) => wf(scene, i, p, s, 0, nth);
  const A = VK[0], B = VK[1], Cc = VK[2];
  const VI: XY = [3, S7];
  const F: XY = [1, 0];
  const e2 = at(scene, 2, 0), e3 = at(scene, 3, 0), e5 = at(scene, 5, 0), e6 = at(scene, 6, 0);
  const nc = t(1, 'so the area');
  return (
    <>
      <FigSvg clip="varclip">
        {VK.map((k, i) => <Circ key={i} m={m} c={k} r={VRAD[i]} color={VCOL[i]} w={3} o={0.35} />)}
        <Ln m={m} a={A} b={B} color={C.ink} w={7} start={t(0, 'the sides')} />
        <Ln m={m} a={A} b={Cc} color={C.ink} w={7} start={t(0, 'the sides') + 8} />
        <Ln m={m} a={B} b={Cc} color={C.ink} w={7} start={t(0, 'the sides') + 16} />
        {VK.map((k, i) => <Dt key={i} m={m} p={k} color={VCOL[i]} start={t(0, 'connect the centers')} r={11} />)}
        <Dots m={m} pts={VTP} start={0} r={11} />
        <Tx m={m} p={mid(A, Cc)} dx={-48} start={t(0, 'eight')} size={56}>8</Tx>
        <Tx m={m} p={mid(A, B)} dy={50} start={t(0, 'ten')} size={56}>10</Tx>
        <Tx m={m} p={mid(B, Cc)} dx={66} dy={-14} start={t(0, 'twelve')} size={56}>12</Tx>
        <Circ m={m} c={VI} r={S7} color={PURPLE} w={9} draw={ease(f, nc, 40)} />
        <Ln m={m} a={VI} b={[3, 0]} color={PURPLE} w={8} start={nc + 20} />
        <Tx m={m} p={[3, S7 / 2]} dx={34} start={nc + 24} color={PURPLE} size={56}>r</Tx>
        <Ln m={m} a={Cc} b={F} color={C.muted} w={7} dash="12 10" start={t(6, 'onto the side')} />
        <Dt m={m} p={F} color={C.ink} start={t(6, 'onto the side')} r={10} />
        <Rt m={m} p={F} d1={[1, 0]} d2={[0, 1]} size={26} start={t(6, 'onto the side') + 10} />
        <Tx m={m} p={mid(A, F)} dy={-46} start={t(6, 'onto the side') + 14} size={52}>1</Tx>
        <Tx m={m} p={mid(F, B)} dy={-46} start={t(6, 'onto the side') + 18} size={52}>9</Tx>
        <Tx m={m} p={mid(F, Cc)} dx={44} start={t(6, 'three root seven')} size={52}>h</Tx>
      </FigSvg>
      <Eq x={1060} y={110} parts={[['3 + 5', t(0, 'eight')], ['= 8', t(0, 'eight')]]} size={60} end={e2} />
      <Eq x={1060} y={190} parts={[['3 + 7', t(0, 'ten')], ['= 10', t(0, 'ten')]]} size={60} end={e2} />
      <Eq x={1060} y={270} parts={[['5 + 7', t(0, 'twelve')], ['= 12', t(0, 'twelve')]]} size={60} end={e2} />
      <Eq x={1060} y={370} parts={[['\\dfrac{30}{2}', t(1, 'half the perimeter')], ['= 3', t(1, 'is three', 1)], ['+ 5', t(1, 'plus five', 1)], ['+ 7', t(1, 'plus seven', 1)], ['= 15', t(1, 'fifteen')]]} size={56} end={e2} />
      <Eq x={1060} y={540} parts={[['\\text{Area} = 15r', t(1, 'fifteen r')]]} size={60} end={e5} />
      <Eq x={1060} y={110} parts={[['15 - 8', t(2, 'take each side')], ['= 7', t(2, 'we get seven', 2)]]} size={60} end={e3} />
      <Eq x={1060} y={190} parts={[['15 - 10', t(2, 'take each side') + 14], ['= 5', t(2, 'five')]]} size={60} end={e3} />
      <Eq x={1060} y={270} parts={[['15 - 12', t(2, 'take each side') + 28], ['= 3', t(2, 'and three', 1)]]} size={60} end={e3} />
      <Eq x={1060} y={110} parts={[['\\text{Area} = \\sqrt{15\\cdot 7\\cdot 5\\cdot 3}', t(3, 'fifteen times')]]} size={56} end={e6} />
      <Eq x={1060} y={200} parts={[['= \\sqrt{15\\cdot 15\\cdot 7}', t(4, 'another fifteen')]]} size={56} end={e6} />
      <Eq x={1060} y={290} parts={[['= 15\\sqrt{7}', t(4, 'fifteen root seven')]]} size={60} end={e6} />
      <Eq x={1060} y={400} parts={[['15r =', t(5, 'fifteen r')], ['15\\sqrt{7}', t(5, 'fifteen root seven')]]} size={60} end={e6} />
      <Reveal x={1060} y={500} w={360} text="r = √7" size={72} start={t(5, 'root seven', 1, 1)} chimeAt={lineEnd(scene, 5) - 12} />
      <Eq x={1060} y={110} parts={[['64 - k^2 = 144 - (10 - k)^2', t(6, 'onto the side')]]} size={56} />
      <Eq x={1060} y={195} parts={[['k = 1,\\ \\ h^2 = 64 - 1 = 63', t(6, 'onto the side') + 16]]} size={56} />
      <Eq x={1060} y={280} parts={[['h = 3\\sqrt{7}', t(6, 'three root seven')]]} size={60} />
      <Eq x={1060} y={370} parts={[['(10\\cdot 3\\sqrt{7}) \\div 2 = 15\\sqrt{7}', t(6, 'same area')]]} size={56} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = TRI;
  const t = (i: number, p: string, s = 0, nth = 0) => wf(scene, i, p, s, 0, nth);
  const o1 = 1 - ease(f, at(scene, 2, 0.02), 12);
  return (
    <>
      <FigSvg clip="triclip" o={o1}>
        <Circles m={m} w={4} o={0.7} />
        {SIDES.map(([a, b], i) => <Ln key={i} m={m} a={a} b={b} color={C.ink} w={7} start={t(0, 'connect the centers') + 8 * i} />)}
        {K.map((k, i) => <Dt key={i} m={m} p={k} color={COL[i]} start={t(0, 'connect the centers')} r={12} />)}
        <Dots m={m} start={t(0, 'touch points')} r={12} />
        <Circ m={m} c={IC} r={IC[1]} color={PURPLE} w={10} draw={ease(f, t(1, 'inscribed circle'), 40)} />
      </FigSvg>
      <Chip x={1060} y={300} start={t(0, 'connect the centers')} color={C.muted} size={54} end={at(scene, 2, 0)}>connect the centers</Chip>
      <Card x={1060} y={420} w={820} size={48} start={t(1, 'inscribed circle')} color={PURPLE} end={at(scene, 2, 0)}>new circle = inscribed circle</Card>
      <Eq x={1060} y={600} parts={[['r = \\dfrac{\\text{Area}}{\\text{half the perimeter}}', t(1, 'area over half')]]} size={56} end={at(scene, 2, 0)} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

void ORANGE;
