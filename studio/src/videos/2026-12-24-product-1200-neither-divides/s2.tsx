import { type SceneComponent } from '../../lib/Explainer';
import { Badge, Boxes3, Burst, Chip, Eq, GRN, MUT, RED, Tx, VIO, mk } from './kit';

const T = '\\times';

export const List: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  return (
    <>
      <Eq x={160} y={190} start={w(0, 'ten')} tex={`10 ${T} \\square`} size={64} />
      <Eq x={160} y={290} start={w(0, 'both', 0)} tex={`10 ${T} \\square`} size={64} />
      <Chip x={620} y={235} start={w(0, 'multiples')} size={52} color={GRN} border={GRN}>both are multiples of 10</Chip>
      <Eq x={160} y={440} parts={[[`35 ${T} 35`, w(1, 'thirty')], ['= 1225', w(1, 'thousand')], ['> 1200', w(2, 'too')]]} size={64} />
      <Tx x={160} y={540} start={w(2, 'under')} size={52} w={1000} color={MUT}>so the smaller one is under 35</Tx>
      <Chip x={160} y={650} start={w(2, 'ten')} size={60} color={VIO} border={VIO}>10</Chip>
      <Chip x={360} y={650} start={w(2, 'twenty')} size={60} color={VIO} border={VIO}>20</Chip>
      <Chip x={560} y={650} start={w(2, 'thirty', 1)} size={60} color={VIO} border={VIO}>30</Chip>
    </>
  );
};

const RY = [200, 330, 460];
export const Check: SceneComponent = ({ scene }) => {
  const { w, se } = mk(scene);
  const e3 = se(3);
  return (
    <>
      {/* row 1: 10 x 120 */}
      <Eq x={140} y={RY[0] + 14} parts={[[`10 ${T} 120`, w(0, 'needs')]]} size={60} />
      <Boxes3 x={470} y={RY[0]} start={w(0, 'needs')} at={[w(0, 'partner'), w(0, 'but'), w(0, 'no')]} ok={[true, true, false]} />
      <Tx x={870} y={RY[0] + 16} start={w(0, 'goes')} size={48} w={1000}>10 goes into 120</Tx>
      {/* row 2: 20 x 60 */}
      <Eq x={140} y={RY[1] + 14} parts={[[`20 ${T} 60`, w(1, 'needs')]]} size={60} />
      <Boxes3 x={470} y={RY[1]} start={w(1, 'needs')} at={[w(1, 'sixty'), w(1, 'two'), w(1, 'three')]} ok={[true, false, false]} />
      <Tx x={870} y={RY[1] + 16} start={w(1, 'goes')} size={48} w={1000}>20 goes into both</Tx>
      {/* row 3: 30 x ? */}
      <Eq x={140} y={RY[2] + 14} start={w(2, 'thirty')} end={w(3, 'forty')} tex={`30 ${T} {?} = 1200`} size={60} />
      <Eq x={140} y={RY[2] + 14} start={w(3, 'forty')} tex={`30 ${T} 40 = 1200`} size={60} />
      <Boxes3 x={700} y={RY[2]} start={w(2, 'thirty')} at={[w(4, 'check'), w(5, 'ten'), w(5, 'forty')]} ok={[true, true, true]} />
      {/* L2: the partner */}
      <Eq x={1090} y={RY[2] + 14} start={w(2, 'over')} end={w(3, 'forty')} tex={`1200 \\div 30 = {?}`} size={56} />
      {/* L4: factors of 30 above 10 */}
      <Tx x={140} y={620} start={w(4, 'factors')} size={50} w={1000}>factors of 30 above 10:</Tx>
      <Chip x={830} y={606} start={w(4, 'fifteen')} size={56}>15</Chip>
      <Chip x={1030} y={606} start={w(4, 'thirty', 1)} size={56}>30</Chip>
      <Tx x={140} y={720} start={w(4, 'neither')} size={52} w={1200} color={RED}>15 and 30 don't go into 40</Tx>
      <Burst x={1500} y={520} start={e3} seed={40} />
      <Badge x={1250} y={RY[2] - 10} start={e3}>
        <span style={{ opacity: 0.85 }}>C</span>
        <span>40</span>
      </Badge>
    </>
  );
};
