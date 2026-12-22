import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as atS, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Badge, Bag, Card, Chime, L, Lbl, PURPLE, Svg, TICK, TexRow, tG } from './parts';

// ============================================================ variant
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} size={size} start={start}>
    A bag has 3 red, 3 white and 3 blue marbles. Draw 3 without replacement. What is the expected number of different colors?
  </Card>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, L(scene, 0, 0.3), 14);
  return (
    <>
      <VCard x={90} y={125} w={1040} size={50} start={L(scene, 0, 0.05)} />
      <Svg><Bag cx={1500} cy={440} sc={0.9} nine op={o} /></Svg>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={110} y={110} w={1180} size={44} start={-999} />
    <Svg><Bag cx={520} cy={620} sc={0.55} nine /></Svg>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const fade = ease(f, a(0, 0.3), 14);
  return (
    <>
      <Svg>
        <Bag cx={430} cy={420} sc={0.85} nine st={(i) => ({ op: 'RWBBRWWBR'[i] === 'R' ? 1 - 0.78 * fade : 1 })} />
      </Svg>
      <Lbl x={430} y={620} w={500} align="center" size={52} color={PURPLE} start={a(0, 0.4)}>6 non-reds</Lbl>
      <TexRow x={860} y={100} tex={'\\dfrac{\\binom{6}{3}}{\\binom{9}{3}} = \\dfrac{20}{84} = \\dfrac{5}{21}'} size={64} start={a(1, 0.15)} />
      <TexRow x={860} y={310} tex={'1 - \\dfrac{5}{21} = \\dfrac{16}{21}'} size={64} start={a(2, 0.15)} />
      <TexRow x={860} y={530} tex={`3 \\times \\dfrac{16}{21} = ${tG('\\dfrac{16}{7}')}`} size={84} start={a(3, 0.3)} />
      <Chime at={scene.lines[3].from + scene.lines[3].frames - 14} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const xs = [640, 960, 1280];
  return (
    <>
      <TexRow x={960} y={130} w={1800} tex={'E[\\text{count}] = \\text{sum of the yes-chances}'} size={72} start={a(0, 0.1)} />
      <Svg>
        {(['R', 'W', 'B'] as const).map((c, k) => <Badge key={c} x={xs[k]} y={380} c={c} val={1} op={ease(f, a(0, 0.35 + k * 0.1), 10)} />)}
      </Svg>
      <TexRow x={960} y={520} w={1500} tex={`P(\\text{yes}) = 1 - P(\\text{no})`} size={84} start={a(1, 0.2)} />
      <Lbl x={960} y={680} w={1400} align="center" size={46} color={C.muted} start={a(1, 0.5)}>when yes is hard to count, count the no</Lbl>
      <SignOff start={atS(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
