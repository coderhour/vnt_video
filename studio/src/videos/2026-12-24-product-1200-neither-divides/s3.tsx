import { type SceneComponent } from '../../lib/Explainer';
import { Blocks, Boxes3, Chip, Eq, GRN, PairChip, RED, Stamp, TrapHead, Tx, VIO, Verdict, XY, mk, x, y } from './kit';

const T = '\\times';

export const Sol2: SceneComponent = ({ scene }) => {
  const { L, w } = mk(scene);
  const l0 = w(1, 'times'); // held into L1 so 10 × y stays 2 s
  const l3 = L(3, 0);
  const l7 = L(7, 0);
  return (
    <>
      {/* L0: numbers = 10 x partner */}
      <Blocks x={160} y={190} items={[['10', GRN]]} start={w(0, 'ten')} end={l0} />
      <Blocks x={290} y={190} items={[['x', VIO]]} start={w(0, 'x')} end={l0} />
      <Eq x={470} y={190} start={w(0, 'x')} end={l0} tex={`10 ${T} ${x}`} size={60} />
      <Blocks x={160} y={300} items={[['10', GRN]]} start={w(0, 'ten', 1)} end={l0} />
      <Blocks x={290} y={300} items={[['y', VIO]]} start={w(0, 'y')} end={l0} />
      <Eq x={470} y={300} start={w(0, 'y')} end={l0} tex={`10 ${T} ${y}`} size={60} />
      {/* L1: multiply */}
      <Eq x={160} y={200} start={l0 + 8} end={l3} tex={`(10 ${T} ${x}) ${T} (10 ${T} ${y})`} size={56} />
      <Eq x={160} y={300} start={w(1, 'ten', 1)} end={l3} tex={`= 10 ${T} 10 ${T} ${XY}`} size={56} />
      <Eq x={160} y={400} start={w(1, 'hundred')} end={l3} tex={`= 100 ${T} ${XY}`} size={56} />
      {/* L2 */}
      <Eq x={160} y={520} end={l3} parts={[[`100 ${T} ${XY}`, w(2, 'hundred')], ['= 1200', w(2, 'thousand')]]} size={56} />
      <Eq x={1250} y={190} start={w(2, 'twelve')} tex={`${XY} = 12`} size={64} box edge={GRN} />
      {/* L3 */}
      <Chip x={160} y={200} start={w(3, 'rule')} size={52} color={VIO} border={VIO}>x and y share no factor above 1</Chip>
      {/* L4 */}
      <PairChip x={160} y={330} text={`1 ${'×'} 12`} start={w(4, 'one')} bad={w(6, 'out')} />
      <PairChip x={520} y={330} text={`2 ${'×'} 6`} start={w(4, 'two')} bad={w(5, 'out')} />
      <PairChip x={880} y={330} text={`3 ${'×'} 4`} start={w(4, 'three')} good={w(7, 'left')} />
      {/* L5 */}
      <Tx x={160} y={450} start={w(5, 'share')} end={l7} size={48} w={1500}>2 and 6 share a 2</Tx>
      <Tx x={160} y={520} start={w(5, 'twenty')} end={l7} size={48} w={1500} color={RED}>so the greatest common factor would be 20</Tx>
      {/* L6 */}
      <Tx x={160} y={620} start={w(6, 'hundred')} end={l7} size={48} w={1500}>1 and 12 give 10 and 120</Tx>
      <Tx x={160} y={700} start={w(6, 'divides')} end={l7} size={48} w={1500} color={RED}>10 divides 120</Tx>
      {/* L7 */}
      <Eq x={160} y={450} start={w(7, 'times')} parts={[[`10 ${T} 3`, w(7, 'times')], ['= 30', w(7, 'thirty')]]} size={60} />
      <Eq x={160} y={540} parts={[[`10 ${T} 4`, w(7, 'thirty')], ['= 40', w(7, 'forty')]]} size={60} />
      {/* L8 */}
      <Chip x={160} y={700} start={w(8, 'huge')} size={54} color={GRN} border={GRN}>Huge product? Skip the list.</Chip>
    </>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const { L, w } = mk(scene);
  // each note is held until the next line's own note starts
  const [l1, l2, l3, l4, l5] = [w(1, 'smaller'), w(2, 'twenty'), w(3, 'least'), w(4, 'partner'), w(5, 'test')].map((n) => n - 10);
  const Y = 340;
  return (
    <>
      <TrapHead x={100} y={170} letter="A" val="12" valStart={w(0, 'twelve')} start={L(0, 0.02)} />
      <TrapHead x={520} y={170} letter="B" val="30" valStart={w(1, 'thirty')} start={L(1, 0.03)} />
      <TrapHead x={940} y={170} letter="D" val="60" valStart={w(2, 'sixty')} start={L(2, 0.03)} />
      <TrapHead x={1360} y={170} letter="E" val="120" valStart={w(3, 'one')} start={L(3, 0.03)} />
      {/* A */}
      <Eq x={160} y={Y} end={l1} parts={[[`${x} ${T} ${y}`, w(0, 'x')], [`= 3 ${T} 4 = 12`, w(0, 'partners')]]} size={60} />
      <Tx x={160} y={450} start={w(0, 'step')} end={l1} size={50} color={RED} w={1200}>a step, not the answer</Tx>
      {/* B */}
      <Chip x={160} y={Y} start={w(1, 'smaller')} end={l2} size={52} border={RED} color={RED}>30 is the smaller number</Chip>
      <Verdict ok x={160} y={470} start={w(1, 'larger')} end={l2} size={50}>40 is the larger number</Verdict>
      {/* D */}
      <Eq x={160} y={Y} end={l3} parts={[[`20 ${T} 60`, w(2, 'twenty')], ['= 1200', w(2, 'product')]]} size={60} />
      <Boxes3 x={160} y={450} start={w(2, 'product')} end={l3} at={[w(2, 'fits'), w(2, 'other'), w(2, 'other')]} ok={[true, false, false]} />
      <Tx x={160} y={590} start={w(2, 'other')} end={l3} size={48} color={RED} w={1500}>greatest common factor 20, and 20 goes into 60</Tx>
      {/* E */}
      <Tx x={160} y={Y} start={w(3, 'least')} end={l4} size={52} w={1500}>least common multiple of 30 and 40: 120</Tx>
      <Tx x={160} y={450} start={w(3, 'not')} end={l4} size={50} color={RED} w={1500}>not one of the two numbers</Tx>
      {/* E again: 10's partner */}
      <Eq x={160} y={Y} start={w(4, 'partner')} end={l5} tex={`10 ${T} 120`} size={60} />
      <Boxes3 x={160} y={450} start={w(4, 'partner')} end={l5} at={[w(4, 'first'), w(4, 'two'), w(4, 'throws')]} ok={[true, true, false]} />
      {/* habit */}
      <Stamp x={160} y={Y - 20} n={0} start={w(5, 'test')} />
      <Stamp x={160} y={Y + 90} n={1} start={w(5, 'pair')} />
      <Stamp x={160} y={Y + 200} n={2} start={w(5, 'every')} />
    </>
  );
};
