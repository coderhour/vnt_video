import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Badge, BlockRow, Brace, Burst, Dots, Eq, F, GRN, LCM, QCard, TICK, Tx, Verdict, VARIANT_Q, g, mk, x, y } from './kit';

const T = '\\times';

export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  return <QCard x={140} y={250} w={1640} size={60} hi={[F(f, w(0, 'seventy', 0, 0.45), 18)]} start={-30} text={VARIANT_Q} />;
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={140} y={130} w={1640} size={46} start={-30} text={VARIANT_Q} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 620px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={620} tick={TICK} />
    </div>
  </>
);

export const VAnswer: SceneComponent = ({ scene }) => {
  const { L, w, sg, se } = mk(scene);
  const l3 = L(3, 0);
  const reveal = se(6);
  const bs = w(3, 'ten', 0, 0.5);
  return (
    <>
      <Eq x={160} y={170} end={l3} start={L(0, 0.05)} tex={`${x} ${T} ${y} ${T} (${x} + ${y}) = 70`} size={56} box edge={GRN} />
      {/* x = 1 */}
      <Eq x={160} y={300} end={l3} start={w(1, 'one', 0, 0.1)} tex={`${x} = 1 \\quad ${y} ${T} (${y} + 1) = 70`} size={50} />
      <Eq x={1000} y={300} end={l3} start={w(1, 'seven', 0, 0.1)} tex={`7 ${T} 8 = 56`} size={46} />
      <Eq x={1000} y={362} end={l3} start={w(1, 'eight', 1, 0.5)} tex={`8 ${T} 9 = 72`} size={46} />
      <Verdict x={1560} y={314} end={l3} start={w(1, 'missed', 0, 0.9)}>missed</Verdict>
      {/* x = 2 */}
      <Eq x={160} y={460} end={l3} start={w(2, 'two', 0, 0.12)} tex={`${x} = 2 \\quad ${y} ${T} (${y} + 2) = 35`} size={50} />
      <Eq x={1000} y={460} end={l3} start={w(2, 'five', 0, 0.45)} tex={`5 ${T} 7 = 35`} size={46} color="#21c45d" />
      <Verdict x={1560} y={474} end={l3} ok start={w(2, 'five', 0, 0.45)} />
      <Eq x={1000} y={522} end={l3} start={w(2, 'five', 1, 0.9)} tex={`${y} = 5`} size={50} />
      <Eq x={160} y={585} end={l3} start={w(2, 'five', 1, 0.9) + 20} tex={`${x} \\ge 3: \\; 3 ${T} 4 ${T} 7 = 84 > 70 \\; \\times`} size={44} color="#e5484d" />
      {/* L3: the numbers */}
      <Eq x={160} y={170} parts={[[`${g} = 2 ${T} 5`, w(3, 'then', 0, 0.1)], ['= 10', bs]]} size={56} />
      <BlockRow x={160} y={290} n={2} label="10" start={bs} step={8} />
      <BlockRow x={160} y={400} n={5} label="10" start={bs + 14} step={8} />
      <Eq x={900} y={282} start={w(3, 'twenty', 0, 0.5)} tex={`10 ${T} 2 = 20`} size={56} />
      <Eq x={900} y={392} start={w(3, 'fifty', 0, 0.75)} tex={`10 ${T} 5 = 50`} size={56} />
      <Eq x={160} y={520} start={w(3, 'add', 0, 0.8)} tex={'20 + 50 = 70'} size={56} />
      <Verdict x={640} y={522} ok start={w(3, 'add', 0, 0.9)} />
      {/* L4 + L5 */}
      <Eq x={160} y={640} start={w(4, 'least', 0, 0.2)} tex={`${LCM} = 10 ${T} 2 ${T} 5`} size={54} />
      <Eq x={160} y={735} parts={[[`= 10 ${T} 10`, w(5, 'ten', 0, 0.2)], ['= 100', sg(6, -1)]]} size={64} box edge={GRN} />
      <Burst x={1500} y={770} start={reveal} seed={100} />
      <Badge x={1180} y={730} start={reveal}>100</Badge>
    </>
  );
};

export const Recap: SceneComponent = ({ scene }) => {
  const { L, w } = mk(scene);
  const bs = L(0, 0.08);
  return (
    <>
      <BlockRow x={160} y={250} n={2} start={bs} step={6} />
      <Dots x={410} y={276} start={bs + 14} />
      <Brace x={480} y={256} start={bs + 18}>x blocks</Brace>
      <BlockRow x={160} y={360} n={4} start={bs + 14} step={6} />
      <Dots x={660} y={386} start={bs + 36} />
      <Brace x={730} y={366} start={bs + 40}>y blocks</Brace>
      <Tx x={160} y={490} start={w(0, 'write', 0, 0.05)} size={46} weight={800} w={1600}>
        numbers = <span style={{ color: GRN }}>greatest common factor</span> × two numbers sharing no factor bigger than 1
      </Tx>
      <Eq x={160} y={680} parts={[[`${LCM} = ${g} ${T} ${x} ${T} ${y}`, L(1, 0.04)], [`= ${g} ${T} ${g}`, w(1, 'match', 0, 0.6)]]} size={54} />
      <SignOff start={L(2, 0.1)} text="Go find a secret pair!" />
    </>
  );
};
