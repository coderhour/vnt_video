import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Badge, Blocks, Burst, Chip, Eq, F, GRN, PairChip, QCard, RED, TICK, Tx, VARIANT_Q, VIO, XY, mk } from './kit';

const T = '\\times';

export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  return <QCard x={140} y={250} w={1640} size={60} hi={[F(f, w(0, 'product'), 18), F(f, w(0, 'greatest'), 18), F(f, w(1, 'neither'), 18)]} start={-30} text={VARIANT_Q} />;
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={140} y={140} w={1640} size={48} start={-30} text={VARIANT_Q} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 660px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={660} tick={TICK} />
    </div>
  </>
);

export const VAnswer: SceneComponent = ({ scene }) => {
  const { L, w, se } = mk(scene);
  const l3 = L(3, 0);
  const reveal = se(4);
  return (
    <>
      <Eq x={160} y={160} parts={[[`5 ${T} 5`, w(0, 'five')], ['= 25', w(0, 'twenty')]]} size={60} />
      <Eq x={160} y={245} parts={[[`450 \\div 25`, w(0, 'four')], ['= 18', w(0, 'eighteen')]]} size={60} />
      <Eq x={160} y={340} start={w(0, 'x')} tex={`${XY} = 18`} size={60} box edge={GRN} />
      <PairChip x={160} y={490} text="1 × 18" start={w(1, 'one')} bad={w(2, 'out', 1)} />
      <PairChip x={520} y={490} text="2 × 9" start={w(1, 'two')} good={w(3, 'left')} />
      <PairChip x={880} y={490} text="3 × 6" start={w(1, 'three')} bad={w(2, 'out')} />
      <Tx x={160} y={610} start={w(2, 'share')} end={l3} size={48} w={1200}>3 and 6 share a 3</Tx>
      <Eq x={160} y={690} end={l3} parts={[['\\text{1 and 18 give 5}', w(2, 'five')], ['\\text{and 90}', w(2, 'ninety')]]} size={56} />
      <Tx x={1080} y={694} start={w(2, 'divides')} end={l3} size={48} w={800} color={RED}>5 divides 90</Tx>
      <Eq x={160} y={610} parts={[[`5 ${T} 2`, w(3, 'times')], ['= 10', w(3, 'ten')]]} size={60} />
      <Eq x={160} y={710} end={w(4, 'forty')} start={w(3, 'larger')} tex={`5 ${T} 9 = {?}`} size={60} />
      <Eq x={160} y={710} start={w(4, 'forty')} tex={`5 ${T} 9 = 45`} size={60} />
      <Burst x={1500} y={640} start={reveal} seed={45} />
      <Badge x={960} y={690} start={reveal}>45</Badge>
    </>
  );
};

export const Recap: SceneComponent = ({ scene }) => {
  const { L, w } = mk(scene);
  return (
    <>
      <Blocks x={160} y={190} w={150} items={[['GCF', GRN]]} start={w(0, 'greatest')} />
      <Blocks x={320} y={190} items={[['x', VIO]]} start={w(0, 'partner')} />
      <Blocks x={160} y={300} w={150} items={[['GCF', GRN]]} start={w(0, 'greatest') + 8} />
      <Blocks x={320} y={300} items={[['y', VIO]]} start={w(0, 'partner') + 8} />
      <Eq x={160} y={440} parts={[['\\text{each number} =', w(0, 'each')], ['\\text{greatest common factor}', w(0, 'greatest')], [`${T} \\text{ partner}`, w(0, 'times')]]} size={56} />
      <Chip x={160} y={560} start={w(1, 'share')} size={52} color={VIO} border={VIO}>partners share no factor above 1</Chip>
      <Chip x={160} y={690} start={w(1, 'no')} size={52} color={GRN} border={GRN}>no partner is 1</Chip>
      <SignOff start={L(2, 0.5)} text="Happy number hunting!" />
    </>
  );
};
