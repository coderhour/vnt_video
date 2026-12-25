import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Badge, BlockRow, Brace, Burst, Dots, Eq, F, GRN, LCM, OK, QCard, RED, TICK, Tx, Verdict, VARIANT_Q, g, mk, x, y } from './kit';

const T = '\\times';

export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  return <QCard x={140} y={250} w={1640} size={60} hi={[F(f, w(0, 'forty'), 18), F(f, w(1, 'six'), 18), F(f, w(1, 'what'), 18)]} start={-30} text={VARIANT_Q} />;
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={140} y={130} w={1640} size={52} start={-30} text={VARIANT_Q} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.75)', transformOrigin: '960px 660px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={660} tick={TICK} />
    </div>
  </>
);

export const VAnswer: SceneComponent = ({ scene }) => {
  const { L, w, sg } = mk(scene);
  const l3 = L(3, 0);
  const reveal = sg(6, 0);
  const bs = w(3, 'eight');
  return (
    <>
      <Eq x={160} y={160} end={l3} start={w(0, 'x')} tex={`${x} ${T} ${y} = 6`} size={60} box edge={GRN} />
      {/* 1, 6 */}
      <Eq x={160} y={320} end={l3} start={w(0, 'one')} tex={`${x} = 1, \\; ${y} = 6`} size={60} />
      <Eq x={780} y={320} end={l3} start={w(1, 'one')} tex={`1 + 6 = 7`} size={60} />
      <Eq x={780} y={420} end={l3} start={w(1, 'doesn\'t')} tex={`40 = 7 ${T} 5 + 5`} size={60} color={RED} />
      <Verdict x={1500} y={320} end={l3} start={w(1, 'missed')}>missed</Verdict>
      {/* 2, 3 */}
      <Eq x={160} y={560} end={l3} start={w(0, 'two')} tex={`${x} = 2, \\; ${y} = 3`} size={60} />
      <Eq x={780} y={560} end={l3} start={w(2, 'two')} tex={`2 + 3 = 5`} size={60} />
      <Eq x={780} y={670} end={l3} parts={[[`5 ${T} 8`, w(2, 'five', 1)], ['= 40', w(2, 'forty')]]} size={60} color={OK} />
      <Verdict ok x={1500} y={560} end={l3} start={w(2, 'forty')}>fits</Verdict>
      <Eq x={1300} y={670} end={l3} start={w(2, 'so')} tex={`${g} = 8`} size={60} box edge={GRN} />
      {/* L3: the numbers */}
      <Eq x={160} y={160} start={l3} tex={`${g} = 8`} size={60} />
      <BlockRow x={160} y={285} n={2} label="8" start={bs} step={8} />
      <BlockRow x={160} y={400} n={3} label="8" start={bs + 14} step={8} />
      <Eq x={900} y={285} parts={[[`8 ${T} 2`, w(3, 'two')], ['= 16', w(3, 'sixteen')]]} size={60} />
      <Eq x={900} y={400} parts={[[`8 ${T} 3`, w(3, 'three')], ['= 24', w(3, 'twenty')]]} size={60} />
      {/* L4 */}
      <Eq x={160} y={545} parts={[[LCM, w(4, 'least')], ['= 48', w(4, 'forty')], [`= 6 ${T} 8`, w(4, 'six')]]} size={58} />
      <Verdict ok x={1420} y={545} start={w(4, 'eight', 1)} />
      {/* L5 + L6 */}
      <Eq x={160} y={700} parts={[[`16 ${T} 24 =`, w(5, 'sixteen')], ['384', reveal]]} size={70} box edge={GRN} />
      <Burst x={1300} y={740} start={reveal} seed={384} />
      <Badge x={1000} y={700} start={reveal}>384</Badge>
    </>
  );
};

export const Recap: SceneComponent = ({ scene }) => {
  const { L, w } = mk(scene);
  const bs = L(0, 0.08);
  return (
    <>
      <BlockRow x={160} y={170} n={2} start={bs} step={6} />
      <Dots x={410} y={196} start={bs + 14} />
      <Brace x={480} y={167} start={bs + 18}>x blocks</Brace>
      <BlockRow x={160} y={280} n={4} start={bs + 14} step={6} />
      <Dots x={660} y={306} start={bs + 36} />
      <Brace x={730} y={277} start={bs + 40}>y blocks</Brace>
      <Tx x={160} y={420} start={w(0, 'write')} size={50} weight={800} w={1600}>
        numbers = <span style={{ color: GRN }}>greatest common factor</span> × two numbers sharing no factor bigger than 1
      </Tx>
      <Eq x={160} y={600} parts={[[`${LCM} = ${g} ${T} ${x} ${T} ${y}`, L(1, 0.04)], [`\\;\\to\\; \\text{match the clue}`, w(1, 'match')]]} size={58} />
      <SignOff start={L(2, 0.1)} text="Go find a secret pair!" />
    </>
  );
};
