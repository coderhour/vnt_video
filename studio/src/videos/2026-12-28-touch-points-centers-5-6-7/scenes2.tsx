import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  CHIME, Card, Chip, Circ, COL, Dt, EqSplit, FigSvg, Fly, GREEN, IC, IR, K, Ln, M, ORANGE, Poly, PURPLE, RED, Reveal, Rt, SLATE, TICK, TP, TexRow, TRI, Tx, VCOL, VIC, VK, VRAD, VT1, VTP, VAR, VZ, XY, lineEnd, mid, wf, win,
} from './parts';
import { Circles, GlowDots, Letters, Pulses, QCard, SideNums, Sides } from './scenes1';

const chime = (t: number) => <Sequence from={t} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>;
const F: XY = [1, 0]; // foot of the height from A
const S6 = Math.sqrt(6);

// ============================================================ sol1-area
export const Area: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const m = TRI;
  const tint = [ORANGE, GREEN, SLATE];
  const sides: [XY, XY, XY][] = [[K[0], K[1], TP[0]], [K[1], K[2], TP[1]], [K[2], K[0], TP[2]]];
  const rOff: [number, number][] = [[0, -44], [40, 0], [32, 32]];
  const h = w(1, 'height');
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={3} o={0.35} />
        <Circ m={m} c={IC} r={IR} color={PURPLE} w={8} />
        <Sides m={m} />
        <Letters m={m} />
        <GlowDots m={m} r={11} />
        {sides.map(([a, b, t], i) => <Poly key={i} m={m} pts={[IC, a, b]} fill={tint[i]} op={0.3} start={w(1, 'triangles', 0, 6 * i)} />)}
        <Dt m={m} p={IC} color={PURPLE} start={w(0, 'center')} r={12} />
        {K.map((k, i) => <Ln key={i} m={m} a={IC} b={k} color={C.ink} w={5} start={[w(0, 'to'), w(0, 'three'), w(0, 'corners')][i]} dur={12} dash="10 8" />)}
        <SideNums m={m} start={w(1, 'side')} />
        {sides.map(([a, b, t], i) => (
          <g key={i}>
            <Ln m={m} a={IC} b={t} color={PURPLE} w={8} start={h + 6 * i} dur={12} />
            <Rt m={m} p={t} d1={[b[0] - a[0], b[1] - a[1]]} d2={[IC[0] - t[0], IC[1] - t[1]]} size={20} start={h + 12 + 6 * i} />
            <Tx m={m} p={mid(IC, t)} dx={rOff[i][0]} dy={rOff[i][1]} start={w(1, 'r') + 4 * i} color={PURPLE} size={56}>r</Tx>
          </g>
        ))}
      </FigSvg>
      <TexRow x={980} y={110} tex="\text{each area} = \dfrac{1}{2} \cdot \text{base} \cdot r" start={w(1, 'height')} end={w(2, 'bases')} size={56} />
      <EqSplit x={980} y={110} parts={[['5 + 6 + 7', w(2, 'bases')], ['= 18', w(2, 'eighteen')]]} />
      <EqSplit x={980} y={215} parts={[['\\text{Area} =', w(2, 'area')], ['\\dfrac{1}{2}', w(2, 'one')], ['\\cdot 18', w(2, 'eighteen', 1)], ['\\cdot r', w(2, 'r')], ['= 9r', w(2, 'nine')]]} lastColor={PURPLE} />
    </>
  );
};

// ============================================================ sol1-height
export const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const m = TRI;
  const e6 = w(6, 'so');
  const draw = ease(f, w(6, 'and'), 40);
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={3} o={0.3} />
        <Sides m={m} />
        <Letters m={m} />
          <Poly m={m} pts={[K[0], K[1], F]} fill={ORANGE} op={0.25} start={w(1, 'left')} end={w(2, 'right')} />
        <Poly m={m} pts={[K[0], F, K[2]]} fill={SLATE} op={0.25} start={w(2, 'right')} />
        <Ln m={m} a={K[0]} b={F} color={C.ink} w={6} dash="12 10" start={w(0, 'height')} />
        <Dt m={m} p={F} color={C.ink} start={w(0, 'height')} r={10} />
        <Rt m={m} p={F} d1={[0, 1]} d2={[-1, 0]} size={24} start={w(0, 'cuts')} />
        <Tx m={m} p={[1, 2.5]} dx={44} start={w(0, 'h')} size={60}>h</Tx>
        <Tx m={m} p={[3, 0]} dy={54} start={w(0, 'six')} end={w(0, 'd')} size={56}>6</Tx>
        <Tx m={m} p={[0.5, 0]} dy={54} start={w(0, 'd')} size={56}>d</Tx>
        <Tx m={m} p={[3.5, 0]} dy={54} start={w(0, 'six', 1)} size={56}>6 − d</Tx>
        <Circ m={m} c={IC} r={IR} color={PURPLE} w={11} draw={draw} />
        <Ln m={m} a={IC} b={TP[1]} color={PURPLE} w={8} start={w(6, 'and')} />
        <Tx m={m} p={mid(IC, TP[1])} dx={38} start={w(6, 'r', 1)} color={PURPLE} size={56}>r</Tx>
        <SideNums m={m} start={0} only={[0, 2]} />
      </FigSvg>
      <Chip x={980} y={190} start={w(1, 'squared')} end={w(2, 'on')} color={PURPLE} size={52}>Pythagorean theorem</Chip>
      <TexRow x={1580} y={95} tex="25 = 5^2" start={w(1, 'twenty five')} end={w(3, 'set')} color={C.muted} size={56} />
      <TexRow x={1580} y={180} tex="49 = 7^2" start={w(2, 'forty nine')} end={w(3, 'set')} color={C.muted} size={56} />
      <EqSplit x={980} y={95} end={e6} parts={[['h^2 =', w(1, 'h')], ['25 - d^2', w(1, 'twenty five')]]} />
      <EqSplit x={980} y={180} end={e6} parts={[['h^2 =', w(2, 'h')], ['49 - (6 - d)^2', w(2, 'forty nine')]]} />
      <EqSplit x={950} y={265} end={w(3, 'cancel')} parts={[['25 - d^2 = 49 - (36 - 12d + d^2)', w(3, 'set')]]} />
      <EqSplit x={950} y={265} end={e6} parts={[['25 - \\cancel{d^2} = 49 - (36 - 12d + \\cancel{d^2})', w(3, 'cancel')]]} />
      <EqSplit x={980} y={350} end={e6} parts={[['25 = 13 + 12d', w(3, 'cancel', 0, 22)]]} />
      <EqSplit x={980} y={435} end={e6} parts={[['12d', w(3, 'twelve')], ['= 12', w(3, 'twelve', 1)]]} />
      <EqSplit x={1400} y={435} end={e6} parts={[['d =', w(3, 'so')], ['1', w(3, 'one')]]} lastColor={GREEN} />
      <EqSplit x={980} y={520} parts={[['h^2 = 25 - 1', w(4, 'twenty five')], ['= 24', w(4, 'twenty four')], ['= 4 \\cdot 6', w(4, 'so')]]} />
      <EqSplit x={980} y={605} parts={[['h =', w(4, 'h', 1)], ['2\\sqrt6', w(4, 'two')]]} lastColor={ORANGE} />
      <EqSplit x={980} y={690} parts={[['\\text{Area} = \\dfrac{1}{2}', w(5, 'one')], ['\\cdot 6', w(5, 'six')], ['\\cdot 2\\sqrt6', w(5, 'two')], ["= 6\\sqrt6", w(5, "that's")]]} />
      <EqSplit x={980} y={95} parts={[['9r', w(6, 'nine')], ['= 6\\sqrt6', w(6, 'six')]]} />
      <EqSplit x={980} y={180} parts={[['r = \\dfrac{6\\sqrt6}{9}', w(6, 'and')], ['= \\dfrac{2\\sqrt6}{3}', w(6, 'two')]]} lastColor={PURPLE} />
      <Reveal x={980} y={385} w={640} text="B · 2√6/3" size={72} start={w(6, 'answer')} chimeAt={lineEnd(scene, 6) - 12} />
    </>
  );
};

// ============================================================ sol2-heron
const NUM_TO: XY[] = [[312, 190], [174, 716], [700, 712]];
export const Heron: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const m = TRI;
  const e4 = w(4, 'heron');
  const vals = ['3', '2', '4'];
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={3} o={0.3} />
        <Circ m={m} c={IC} r={IR} color={PURPLE} w={7} />
        <Sides m={m} />
        <Letters m={m} />
        <GlowDots m={m} r={11} />
        <SideNums m={m} start={0} />
      </FigSvg>
      {vals.map((v, i) => <Fly key={i} from={[NUM_TO[i][0], NUM_TO[i][1] - 40]} to={NUM_TO[i]} start={w(3, 'radii')} color={COL[i]}>{v}</Fly>)}
      <Card x={866} y={100} w={996} size={48} start={w(0, "heron's")} end={e4}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex="\text{Area} = \sqrt{s(s - a)(s - b)(s - c)}" size={56} /></div>
      </Card>
      <Card x={866} y={228} w={996} size={48} start={w(0, 'only')} end={e4}>a, b, c = sides, s = half the perimeter</Card>
      <EqSplit x={980} y={390} end={e4} parts={[['s =', w(1, 'half')], ['18 \\div 2', w(1, 'eighteen')], ['= 9', w(1, 'nine')]]} />
      <EqSplit x={980} y={475} end={e4} parts={[['9 - 6', w(2, 'nine', 1)], ['= 3', w(2, 'three')]]} />
      <EqSplit x={1400} y={475} end={e4} parts={[['9 - 7', w(2, 'two')], ['= 2', w(2, 'two', 1)]]} />
      <EqSplit x={980} y={560} end={e4} parts={[['9 - 5', w(2, 'and')], ['= 4', w(2, 'four')]]} />
      <EqSplit x={980} y={670} end={e4} parts={[['3 + 3 + 2 + 2 + 4 + 4', w(3, 'twice')], ['= 18', w(3, 'twice', 0, 25)]]} />
      <EqSplit x={980} y={755} end={e4} parts={[['3 + 2 + 4', w(3, 'all')], ['= 9', w(3, 'added')]]} />
      <EqSplit x={980} y={100} parts={[['\\text{Area} = \\sqrt{9 \\cdot 3 \\cdot 2 \\cdot 4}', w(4, 'nine')]]} />
      <EqSplit x={980} y={190} parts={[['= \\sqrt{216}', w(5, 'two')], ['= \\sqrt{36 \\cdot 6}', w(5, 'thirty six')], ['= 6\\sqrt6', w(5, "it's")]]} />
      <EqSplit x={980} y={320} parts={[['9r', w(6, 'same')], ['= 6\\sqrt6', w(6, 'same', 0, 20)]]} />
      <EqSplit x={980} y={405} parts={[['r =', w(6, 'r')], ['\\dfrac{2\\sqrt6}{3}', w(6, 'two')]]} lastColor={PURPLE} />
      <Chip x={1360} y={430} start={w(6, 'matches')} color={GREEN} solid size={52}>✓ matches</Chip>
      {chime(lineEnd(scene, 6) - 12)}
      <Chip x={980} y={620} start={w(7, 'pick')} color={PURPLE} solid size={52}>3 sides, no height → Heron</Chip>
    </>
  );
};

// ============================================================ traps
const CC: XY = [3, (19 * S6) / 24];
const CR = (35 * S6) / 24;
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = TRI;
  const n = (i: number) => at(scene, i, 0);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const end = (i: number) => n(i + 1) - 2;
  const dWin = win(f, w(0, 'circle'), end(0));
  const aWin = win(f, w(1, 'whole'), end(1));
  const cWin = win(f, w(2, 'forgot'), end(2));
  const eWin = win(f, w(3, 'height'));
  const tag = (i: number, t: string) => <Chip x={980} y={110} start={n(i)} end={i < 3 ? end(i) : undefined} color={RED} solid size={64}>{t}</Chip>;
  const red = (i: number, a: number, t: string) => <Card x={980} y={240} w={880} size={48} start={a} end={i < 3 ? end(i) : undefined} color={RED}>{t}</Card>;
  const plain = (i: number, a: number, t: React.ReactNode, y = 440) => <Card x={980} y={y} w={880} size={48} start={a} end={i < 3 ? end(i) : undefined}>{t}</Card>;
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={3} o={0.3} />
        <Circ m={m} c={IC} r={IR} color={PURPLE} w={7} />
        <Letters m={m} />
        <GlowDots m={m} r={10} />
        <g opacity={1 - aWin}><Sides m={m} w={5} /></g>
        <g opacity={aWin}><Sides m={m} w={12} color={RED} /></g>
        <g opacity={dWin}>
          <Circ m={m} c={CC} r={CR} color={RED} w={7} dash="16 12" />
          {K.map((k, i) => <Dt key={i} m={m} p={k} color={RED} start={w(0, 'circle')} end={end(0)} r={13} />)}
        </g>
        <g opacity={cWin}>
          <Ln m={m} a={K[1]} b={K[2]} color={RED} w={12} start={w(2, 'forgot')} end={end(2)} />
          <Ln m={m} a={K[0]} b={F} color={RED} w={7} dash="12 10" start={w(2, 'forgot')} end={end(2)} />
        </g>
        <g opacity={eWin}>
          <Ln m={m} a={K[0]} b={F} color={RED} w={9} dash="12 10" start={w(3, 'height')} />
          <Tx m={m} p={[1, 2.5]} dx={44} color={RED} start={w(3, 'height')} size={60}>h</Tx>
          <Ln m={m} a={IC} b={TP[1]} color={PURPLE} w={9} start={w(3, 'our')} />
          <Tx m={m} p={mid(IC, TP[1])} dx={38} color={PURPLE} start={w(3, 'our')} size={56}>r</Tx>
        </g>
      </FigSvg>
      {tag(0, 'D · 35√6/24')}
      {red(0, w(0, 'circle'), 'circle through the three CENTERS')}
      {plain(0, w(0, 'wrong'), 'wrong points: ours goes through the touch points')}
      <TexRow x={980} y={640} tex="\text{radius} = \dfrac{5 \cdot 6 \cdot 7}{4 \cdot 6\sqrt6} = \dfrac{35\sqrt6}{24}" start={w(0, 'centers')} end={end(0)} size={56} />
      {tag(1, 'A · √6/3')}
      {red(1, w(1, 'divided'), '6√6 ÷ 18: the whole perimeter')}
      {plain(1, w(1, 'half'), <>r = area ÷ half the perimeter<br />= 6√6 ÷ 9</>)}
      <TexRow x={980} y={640} tex="\dfrac{6\sqrt6}{18} = \dfrac{\sqrt6}{3}" start={w(1, 'whole')} end={end(1)} size={56} />
      {tag(2, 'C · 4√6/3')}
      {red(2, w(2, 'forgot'), 'area = 6 · 2√6 = 12√6: no one half')}
      {plain(2, w(2, "triangle's"), 'area = ½ · 6 · 2√6 = 6√6')}
      <TexRow x={980} y={600} tex="\dfrac{12\sqrt6}{9} = \dfrac{4\sqrt6}{3}" start={w(2, 'one')} end={end(2)} size={56} />
      {tag(3, 'E · 2√6')}
      {red(3, w(3, 'height'), '2√6 is the height h')}
      {plain(3, w(3, "that's"), 'three times as long as our r', 400)}
      <TexRow x={980} y={600} tex="3 \cdot \dfrac{2\sqrt6}{3} = 2\sqrt6" start={w(3, 'three')} size={56} />
    </>
  );
};

// ============================================================ variant
const VQ = 'Three circles touch each other from the outside. Their centers are 8, 10 and 12 apart. What is the radius of the circle through the three touch points?';
const VCirc: React.FC<{ m: M; w?: number; o?: number }> = ({ m, w = 6, o = 1 }) => (
  <>{VK.map((k, i) => <Circ key={i} m={m} c={k} r={VRAD[i]} color={VCOL[i]} w={w} o={o} />)}</>
);
export const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  return (
    <>
      <QCard x={40} y={120} w={960} text={VQ} />
      <FigSvg>
        <VCirc m={VAR} />
        <GlowDots m={VAR} pts={VTP} r={11} />
        <Pulses m={VAR} pts={VTP} start={w(1, 'touch')} />
      </FigSvg>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={120} w={940} text={VQ} />
    <FigSvg>
      <VCirc m={VT1} />
      <GlowDots m={VT1} pts={VTP} r={8} />
    </FigSvg>
    <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VFLY_TO: XY[] = [[735, 703], [228, 235], [142, 700]];
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const m = VZ;
  const [P, Q, R] = VK;
  const e2 = w(2, 'now');
  const vals = ['7', '5', '3'];
  const fcol = [VCOL[1], VCOL[2], VCOL[0]];
  return (
    <>
      <FigSvg clip="triclip">
        <VCirc m={m} w={3} o={0.35} />
        <Ln m={m} a={P} b={Q} color={C.ink} w={7} start={0} dur={1} />
        <Ln m={m} a={P} b={R} color={C.ink} w={7} start={0} dur={1} />
        <Ln m={m} a={Q} b={R} color={C.ink} w={7} start={0} dur={1} />
        <Tx m={m} p={mid(P, R)} dx={-52} start={0} size={56}>8</Tx>
        <Tx m={m} p={mid(P, Q)} dy={54} start={0} size={56}>10</Tx>
        <Tx m={m} p={mid(Q, R)} dx={66} dy={-18} start={0} size={56}>12</Tx>
        <Circ m={m} c={VIC} r={Math.sqrt(7)} color={PURPLE} w={10} draw={ease(f, w(4, 'and'), 40)} />
        {VTP.map((p, i) => <Dt key={i} m={m} p={p} color={PURPLE} start={w(4, 'and') + 4 * i} r={12} />)}
        <Ln m={m} a={VIC} b={VTP[0]} color={PURPLE} w={8} start={w(4, 'and', 0, 30)} />
        <Tx m={m} p={mid(VIC, VTP[0])} dx={34} start={w(4, 'and', 0, 34)} color={PURPLE} size={56}>r</Tx>
      </FigSvg>
      {vals.map((v, i) => <Fly key={i} from={[VFLY_TO[i][0], VFLY_TO[i][1] - 40]} to={VFLY_TO[i]} start={w(1, ['seven', 'five', 'three'][i])} color={fcol[i]}>{v}</Fly>)}
      <EqSplit x={980} y={95} end={e2} parts={[['8 + 10 + 12', w(0, 'perimeter')], ['= 30', w(0, 'thirty')]]} />
      <EqSplit x={980} y={180} end={e2} parts={[['30 \\div 2', w(0, 'half')], ['= 15', w(0, 'fifteen')]]} />
      <EqSplit x={980} y={265} end={e2} parts={[['\\text{Area} = 15r', w(0, 'fifteen', 1)]]} />
      <EqSplit x={980} y={365} end={e2} parts={[['15 - 8', w(1, 'fifteen')], ['= 7', w(1, 'seven')]]} />
      <EqSplit x={980} y={450} end={e2} parts={[['15 - 10', w(1, 'seven')], ['= 5', w(1, 'five')]]} />
      <EqSplit x={980} y={535} end={e2} parts={[['15 - 12', w(1, 'five')], ['= 3', w(1, 'three')]]} />
      <EqSplit x={980} y={95} parts={[['\\text{Area} =', w(2, 'heron')], ['\\sqrt{15 \\cdot 7 \\cdot 5 \\cdot 3}', w(2, 'seven')]]} />
      <EqSplit x={980} y={180} parts={[['7 \\cdot 5 \\cdot 3', w(2, 'three')], ['= 105', w(2, 'is')], ['= 15 \\cdot 7', w(2, 'fifteen')]]} />
      <EqSplit x={980} y={265} parts={[['\\text{Area} = \\sqrt{15 \\cdot 15 \\cdot 7}', w(3, 'fifteen')], ['= 15\\sqrt7', w(3, "that's")]]} />
      <EqSplit x={980} y={400} parts={[['15r', w(4, 'fifteen')], ['= 15\\sqrt7', w(4, 'root')]]} />
      <EqSplit x={980} y={485} parts={[['r = \\sqrt7', w(4, 'root', 1)]]} lastColor={GREEN} />
      {chime(lineEnd(scene, 4) - 12)}
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const m = TRI;
  const o1 = 1 - ease(f, w(2, 'happy'), 12);
  return (
    <>
      <FigSvg clip="triclip" o={o1}>
        <Circles m={m} w={4} o={0.7} />
        <Sides m={m} start={w(0, 'connect')} w={7} />
        <Letters m={m} />
        <GlowDots m={m} start={w(0, 'touch', 1)} r={12} />
        <Circ m={m} c={IC} r={IR} color={PURPLE} w={11} draw={ease(f, w(1, 'circle', 0, 0), 40)} />
      </FigSvg>
      <Chip x={980} y={300} start={w(0, 'connect')} end={w(2, 'happy')} color={C.muted} size={54}>connect the centers</Chip>
      <Chip x={960} y={440} start={w(1, 'inscribed')} end={w(2, 'happy')} color={PURPLE} solid size={54}>new circle = inscribed circle</Chip>
      <EqSplit x={980} y={580} end={w(2, 'happy')} parts={[['r = \\text{Area} \\div \\text{half the perimeter}', w(1, 'inscribed', 0, 20)]]} />
      <SignOff start={w(2, 'happy')} text="Happy solving!" />
    </>
  );
};

