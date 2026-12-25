import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Badge, BlockRow, Brace, Burst, Chip, Dots, Eq, F, GRN, LCM, MUT, OK, Tx, Verdict, VIO, g, mk, x, y } from './kit';

const T = '\\times';

// ---------------------------------------------------------------- Solution 1: factor blocks (generic bars)
export const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const bStart = w(0, 'numbers');
  const join = w(4, 'sum');
  const slide = F(f, join, 30);
  const l4 = L(4, 0);
  return (
    <>
      <Chip x={160} y={160} start={L(0, 0.02)} size={50} color={GRN} border={GRN}>greatest common factor = g</Chip>
      <BlockRow x={160} y={285} n={2} start={bStart} step={6} />
      <Dots x={410} y={311} start={bStart + 14} end={join} />
      <Brace x={480} y={282} start={bStart + 18} end={join}>x blocks</Brace>
      <BlockRow x={160} y={400} n={4} start={bStart + 14} step={6} dx={slide * 240} dy={-slide * 115} />
      <div style={{ opacity: 1 - F(f, join, 10) }}>
        <Dots x={660} y={426} start={bStart + 36} />
        <Brace x={730} y={397} start={bStart + 40}>y blocks</Brace>
      </div>
      <Brace x={920} y={282} start={join + 36}>x + y blocks</Brace>
      <Eq x={1100} y={285} end={l4} parts={[[`${g} ${T} ${x}`, w(0, 'x')]]} size={64} />
      <Eq x={1100} y={400} end={l4} parts={[[`${g} ${T} ${y}`, w(0, 'y')]]} size={64} />
      <Chip x={160} y={530} start={L(1, 0.04)} end={L(2, 0)} size={50}>x and y share no factor bigger than 1</Chip>
      <Tx x={160} y={650} start={w(1, 'or')} end={L(2, 0)} size={48} weight={700} color={MUT} w={1500}>(a shared factor would make g bigger)</Tx>
      <Eq x={160} y={530} start={w(2, 'that\'s')} end={l4} tex={`${LCM} = ${g} ${T} ${x} ${T} ${y}`} size={60} />
      <Eq x={160} y={660} start={w(3, 'equals')} end={w(3, 'cancel')} tex={`${g} ${T} ${x} ${T} ${y} = 10 ${T} ${g}`} size={60} />
      <Eq x={160} y={660} start={w(3, 'cancel')} end={l4} tex={`\\cancel{${g}} ${T} ${x} ${T} ${y} = 10 ${T} \\cancel{${g}}`} size={60} />
      <Eq x={1300} y={650} start={w(3, 'ten', 1)} tex={`${x} ${T} ${y} = 10`} size={60} box edge={GRN} />
      <Eq x={160} y={520} start={w(4, 'now')} tex={`${g} ${T} ${x} + ${g} ${T} ${y} = ${g} ${T} (${x} + ${y})`} size={60} />
      <Eq x={160} y={650} start={w(5, 'ninety')} tex={`${g} ${T} (${x} + ${y}) = 99`} size={60} box edge={GRN} />
      <Chip x={790} y={660} start={w(5, 'divide')} size={50} color={VIO} border={VIO}>x + y divides 99</Chip>
    </>
  );
};

// ---------------------------------------------------------------- Solution 1: the list
export const List: SceneComponent = ({ scene }) => {
  const { L, w } = mk(scene);
  const r1 = w(0, 'one');
  const r2 = w(0, 'two');
  return (
    <>
      <Eq x={820} y={140} start={-30} size={56} tex={`${x} ${T} ${y} = 10`} box />
      <Eq x={1240} y={140} start={-30} size={56} tex={`${g} ${T} (${x} + ${y}) = 99`} box />
      <Chip x={160} y={150} start={L(0, 0.02)} size={50} color={VIO}>{'x ≤ y'}</Chip>
      {/* 1, 10 */}
      <Eq x={160} y={300} start={r1} tex={`${x} = 1, \\; ${y} = 10`} size={64} />
      <Verdict ok x={820} y={300} start={L(1, 0.1)}>share no factor bigger than 1</Verdict>
      <Eq x={300} y={420} parts={[[`1 + 10 = 11`, w(3, 'one')]]} size={60} />
      <Eq x={900} y={420} parts={[[`11 ${T} 9`, w(3, 'eleven', 1)], ['= 99', w(3, 'ninety')]]} size={60} color={OK} />
      <Verdict ok x={1450} y={420} start={w(3, 'fits')}>fits</Verdict>
      {/* 2, 5 */}
      <Eq x={160} y={580} start={r2} tex={`${x} = 2, \\; ${y} = 5`} size={64} />
      <Verdict ok x={820} y={580} start={L(1, 0.3)}>share no factor bigger than 1</Verdict>
      <Eq x={300} y={710} parts={[[`2 + 5 = 7`, w(2, 'two')]]} size={60} />
      <Eq x={900} y={710} parts={[[`7 ${T} 14`, w(2, 'seven', 1)], ['= 98', w(2, 'ninety')]]} size={60} />
      <Verdict x={1450} y={705} start={w(2, 'missed')}>missed</Verdict>
    </>
  );
};

// ---------------------------------------------------------------- Solution 1: the answer
export const Answer: SceneComponent = ({ scene }) => {
  const { L, w, sg } = mk(scene);
  const bs = L(1, 0.05);
  const reveal = sg(4, 0);
  return (
    <>
      <Eq x={160} y={160} parts={[[`${x} = 1`, w(0, 'one')], [`\\quad ${y} = 10`, w(0, 'ten')]]} size={60} />
      <Eq x={900} y={160} parts={[[`${g} = 99 \\div 11`, w(0, 'then')], ['= 9', w(0, 'nine')]]} size={60} />
      <BlockRow x={160} y={265} n={1} bw={80} label="9" start={bs} />
      <BlockRow x={160} y={360} n={10} bw={80} label="9" start={bs + 14} step={3} />
      <Eq x={1200} y={265} parts={[[`9 ${T} 1`, w(1, 'nine')], ['= 9', w(1, 'nine', 1)]]} size={60} />
      <Eq x={1200} y={360} parts={[[`9 ${T} 10`, w(1, 'nine', 2)], ['= 90', w(1, 'ninety')]]} size={60} />
      <Eq x={160} y={465} start={w(2, 'add')} tex={'9 + 90 = 99'} size={60} />
      <Verdict ok x={700} y={465} start={w(2, 'ninety', 0)} />
      <Eq x={160} y={565} parts={[[LCM, w(2, 'least')], ['= 90', w(2, 'ninety', 1)], [`= 10 ${T} 9`, w(2, 'ten')]]} size={58} />
      <Verdict ok x={1420} y={565} start={w(2, 'ten') + 20} />
      <Eq x={160} y={680} parts={[[`9 ${T} 90 =`, w(3, 'nine')], ['810', reveal]]} size={70} box edge={GRN} />
      <Burst x={1500} y={720} start={reveal} seed={810} />
      <Badge x={960} y={680} start={reveal}>
        <BadgeLetter start={w(4, 'choice')} />
        <span>810</span>
      </Badge>
    </>
  );
};

const BadgeLetter: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: 0.85 * F(f, start, 8) }}>B</span>;
};
