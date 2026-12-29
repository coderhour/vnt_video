import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Badge, Burst, D, Eq, F, GRN, QCard, RED, Split, T, TICK, Tx, Verdict, g, mk, x, y, type Seg } from './kit';

const vq = (a: number, b: number, c: number, d: number, e: number, both: number, what: number): Seg[] => [
  ['Two positive integers have ', -1, a],
  ['product 720', 0, b],
  [' and ', -1, c],
  ['least common multiple', 1, d],
  [' 120', 1, e],
  ['. Both are less than 100.', -1, both],
  [' What is their sum?', -1, what],
];
const FULL: Seg[] = vq(-30, -30, -30, -30, -30, -30, -30).map(([t, k]) => [t, k] as Seg);

export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  return (
    <QCard x={140} y={230} w={1640} size={54} start={-30} hi={[F(f, w(0, 'seven') + 10, 18), F(f, w(0, 'one') + 6, 18)]}
      text={vq(w(0, 'two'), w(0, 'seven'), w(0, 'and'), w(0, 'lcm'), w(0, 'one'), w(1, 'both'), w(1, 'what'))} />
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={140} y={145} w={1640} size={48} start={-30} text={FULL} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 620px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={620} tick={TICK} />
    </div>
  </>
);

const cx = (i: number) => 160 + i * 250;

export const VAnswer: SceneComponent = ({ scene }) => {
  const { L, w, se } = mk(scene);
  const l4 = L(4, 0);
  const reveal = se(5);
  return (
    <>
      <Eq x={160} y={148} parts={[['720 \\div 120', w(0, 'seven')], ['= 6', w(0, 'six', 0)]]} size={56} />
      <Eq x={1000} y={138} box edge={GRN} start={w(0, 'g')} tex={`${g} = 6`} size={56} />
      <Eq x={160} y={280} parts={[['120 \\div 6', w(1, 'one')], ['= 20', w(1, 'twenty')]]} size={56} />
      <Eq x={1000} y={270} box edge={GRN} start={w(1, 'x')} parts={[[`${x} ${D} ${y} =`, w(1, 'x')], ['20', w(1, 'twenty')]]} size={56} />
      <Split x={cx(0)} y={410} a={1} b={20} start={w(2, 'one')} bad={w(3, 'out')} />
      <Split x={cx(1)} y={410} a={2} b={10} start={w(2, 'two', 0)} bad={w(2, 'out')} />
      <Split x={cx(2)} y={410} a={4} b={5} start={w(2, 'four')} good={w(4, 'four')} />
      <Tx x={cx(1)} y={517} start={w(2, 'share')} w={240} size={48} weight={900} color={RED}>share 2</Tx>
      <Eq x={160} y={595} end={l4} parts={[['6', w(3, 'six')], ['\\text{ and }', w(3, 'and', 1)], ['120', w(3, 'one', 1)]]} size={56} gap={14} />
      <Verdict x={640} y={590} start={w(3, 'not')} end={l4} size={48}>not under 100</Verdict>
      <Eq x={160} y={595} parts={[[`6 ${T} 4 =`, w(4, 'four')], ['24', w(4, 'twenty-four')]]} size={56} />
      <Eq x={760} y={595} parts={[[`6 ${T} 5 =`, w(4, 'five')], ['30', w(4, 'thirty')]]} size={56} />
      <Eq x={160} y={700} box edge={GRN} start={w(4, 'sum')} parts={[['24 + 30 =', w(4, 'sum')], ['?', w(4, 'sum')]]} size={64} />
      <Burst x={950} y={760} start={reveal} seed={54} />
      <Badge x={760} y={705} start={reveal}>54</Badge>
    </>
  );
};

export const Recap: SceneComponent = ({ scene }) => {
  const { L, w } = mk(scene);
  return (
    <>
      <Eq x={160} y={230} box edge={GRN} parts={[[`\\text{GCF} \\;${T}`, w(0, 'gcf')], ['\\text{LCM}', w(0, 'lcm')], ['= \\text{product}', w(0, 'equals')]]} size={72} />
      <Eq x={160} y={430} box edge={GRN} parts={[['\\text{product} \\;\\div', w(1, 'product')], ['\\text{LCM}', w(1, 'lcm')], ['= \\text{GCF}', w(1, 'gcf')]]} size={72} />
      <SignOff start={L(2, 0.1)} text="See you next time!" />
    </>
  );
};
