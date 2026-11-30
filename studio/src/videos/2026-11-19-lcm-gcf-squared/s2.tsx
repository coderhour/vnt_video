import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Badge, BG, BH, BW, BlockRow, Brace, Burst, Chip, Dots, Eq, F, GRN, LCM, MUT, OK, RED, Tx, Verdict, VIO, g, mk, x, y } from './kit';

const T = '\\times';
const X = (s: string) => `${x} ${T} ${y}${s}`;
void BG;
void BH;
void BW;

// ---------------------------------------------------------------- Solution 1: factor blocks (generic bars, 2 and 4 blocks)
export const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const bStart = w(0, 'numbers', 0, 0.35);
  const slide = F(f, w(4, 'sum', 0, 0.3), 30);
  const fadeBars = F(f, w(4, 'sum', 0, 0.3), 10);
  const l4 = L(4, 0);
  return (
    <>
      <Chip x={160} y={170} start={L(0, 0.02)} size={46} color={GRN} border={GRN}>greatest common factor = g</Chip>
      {/* Figure B: two numbers as rows of green blocks (generic: 2 and 4 blocks, no counts) */}
      <BlockRow x={160} y={290} n={2} start={bStart} step={6} />
      <Dots x={410} y={316} start={bStart + 14} end={w(4, 'sum', 0, 0.3)} />
      <Brace x={480} y={296} start={bStart + 18} end={w(4, 'sum', 0, 0.3)}>x blocks</Brace>
      <BlockRow x={160} y={400} n={4} start={bStart + 14} step={6} dx={slide * 240} dy={-slide * 110} />
      <div style={{ opacity: 1 - fadeBars }}>
        <Dots x={660} y={426} start={bStart + 36} />
        <Brace x={730} y={406} start={bStart + 40}>y blocks</Brace>
      </div>
      <Brace x={920} y={296} start={w(4, 'sum', 0, 0.3) + 36}>x + y blocks</Brace>
      {/* the two numbers */}
      <Eq x={1060} y={282} end={l4} parts={[[`${g} ${T} ${x}`, w(0, 'x', 0, 0.7)]]} size={58} />
      <Eq x={1060} y={392} end={l4} parts={[[`${g} ${T} ${y}`, w(0, 'y', 0, 0.9)]]} size={58} />
      {/* L1: nothing shared */}
      <Chip x={160} y={520} start={L(1, 0.04)} end={L(2, 0)} size={46}>x and y share no factor bigger than 1</Chip>
      <Tx x={160} y={612} start={L(1, 0.5)} end={L(2, 0)} size={38} weight={700} color={MUT} w={1200}>(a shared factor would make g bigger)</Tx>
      {/* L2: the least common multiple */}
      <Eq x={160} y={520} start={L(2, 0.5)} end={l4} tex={`${LCM} = ${g} ${T} ${x} ${T} ${y}`} size={54} />
      {/* L3: = g times g, cancel, key fact */}
      <Eq x={160} y={630} start={L(3, 0.04)} end={w(3, 'cancel', 0, 0.45)} tex={`${g} ${T} ${x} ${T} ${y} = ${g} ${T} ${g}`} size={54} />
      <Eq x={160} y={630} start={w(3, 'cancel', 0, 0.45)} end={l4} tex={`\\cancel{${g}} ${T} ${x} ${T} ${y} = \\cancel{${g}} ${T} ${g}`} size={54} />
      <Eq x={1000} y={620} start={w(3, 'equals', 1, 0.8)} tex={`${x} ${T} ${y} = ${g}`} size={60} box edge={GRN} />
      {/* L4: the sum */}
      <Eq x={160} y={520} start={w(4, 'now', 0, 0.05)} tex={`${g} ${T} ${x} + ${g} ${T} ${y} = ${g} ${T} (${x} + ${y})`} size={54} />
      {/* L5: swap g for x times y */}
      <Eq x={160} y={630} start={w(5, 'swap', 0, 0.05)} end={w(5, 'then', 0, 0.3)} tex={`${g} ${T} (${x} + ${y}) = 120`} size={54} />
      <Eq x={160} y={630} start={w(5, 'then', 0, 0.3)} tex={`${X(` ${T} (${x} + ${y}) = 120`)}`} size={54} box edge={GRN} />
    </>
  );
};

// ---------------------------------------------------------------- Solution 1: the list
const rowY = [250, 390, 530, 690];
const tryTex = (a: number, b: number, p: number) => `${a} ${T} ${b} = ${p}`;

export const List: SceneComponent = ({ scene }) => {
  const { L, w } = mk(scene);
  const [r1, r2, r3, r4] = rowY;
  return (
    <>
      <Eq x={1000} y={150} start={-30} size={44} tex={`${X(` ${T} (${x} + ${y}) = 120`)}`} />
      <Chip x={160} y={170} start={L(0, 0.02)} size={46} color={VIO}>{'x ≤ y'}</Chip>
      {/* x = 1 */}
      <Eq x={160} y={r1} start={w(0, 'one', 0, 0.55)} tex={`${x} = 1 \\quad ${y} ${T} (${y} + 1) = 120`} size={50} />
      <Eq x={1000} y={r1} start={w(1, 'ten', 0, 0.05)} tex={tryTex(10, 11, 110)} size={46} />
      <Eq x={1000} y={r1 + 62} start={w(1, 'eleven', 1, 0.5)} tex={tryTex(11, 12, 132)} size={46} />
      <Verdict x={1560} y={r1 + 14} start={w(1, 'missed', 0, 0.9)}>missed</Verdict>
      {/* x = 2 */}
      <Eq x={160} y={r2} start={w(2, 'two', 0, 0.2)} tex={`${x} = 2 \\quad ${y} ${T} (${y} + 2) = 60`} size={50} />
      <Tx x={160} y={r2 + 66} start={w(2, 'half', 0, 0.8)} size={36} weight={700} color={MUT} w={600}>half of 120</Tx>
      <Eq x={1000} y={r2} start={w(3, 'six', 0, 0.05)} tex={tryTex(6, 8, 48)} size={46} />
      <Eq x={1000} y={r2 + 62} start={w(3, 'seven', 0, 0.45)} tex={tryTex(7, 9, 63)} size={46} />
      <Verdict x={1560} y={r2 + 14} start={w(3, 'missed', 0, 0.8)}>missed</Verdict>
      {/* x = 3 */}
      <Eq x={160} y={r3} start={w(4, 'three', 0, 0.2)} tex={`${x} = 3 \\quad ${y} ${T} (${y} + 3) = 40`} size={50} />
      <Tx x={160} y={r3 + 66} start={w(4, 'third', 0, 0.8)} end={L(5, 0.5)} size={36} weight={700} color={MUT} w={600}>a third of 120</Tx>
      <Eq x={1000} y={r3} start={w(5, 'five', 0, 0.05)} tex={`${tryTex(5, 8, 40)}`} size={46} color={OK} />
      <Verdict ok x={1560} y={r3 + 14} start={w(5, 'five', 0, 0.3)} />
      <Eq x={1000} y={r3 + 62} start={w(5, 'five', 1, 0.6)} tex={`${y} = 5`} size={50} />
      <Chip x={160} y={r3 + 80} start={w(5, 'three', 0, 0.75)} size={34} color={OK}>3 and 5 share no factor</Chip>
      {/* x >= 4 */}
      <Eq x={160} y={r4} start={w(6, 'four', 0, 0.1)} tex={`${x} \\ge 4 \\;\\Rightarrow\\; ${y} \\text{ is bigger still}`} size={46} />
      <Eq x={1000} y={r4} start={w(6, 'even', 0, 0.45)} tex={`4 ${T} 5 ${T} 9 = 180`} size={46} />
      <Verdict x={1560} y={r4 + 8} start={w(6, 'too', 0, 0.85)}>too big</Verdict>
      <Tx x={1000} y={r4 + 62} start={w(6, 'too', 0, 0.85)} size={40} weight={800} color={RED} w={400}>more than 120</Tx>
    </>
  );
};

// ---------------------------------------------------------------- Solution 1: the answer
export const Answer: SceneComponent = ({ scene }) => {
  const { L, w, sg, se } = mk(scene);
  const bs = L(1, 0.05);
  const reveal = se(4);
  return (
    <>
      <Eq x={160} y={170} start={w(0, 'three', 0, 0.12)} tex={`${x} = 3 \\quad ${y} = 5`} size={56} />
      <Eq x={860} y={170} parts={[[`${g} = 3 ${T} 5`, w(0, 'then', 0, 0.4)], ['= 15', w(0, 'fifteen', 0, 0.9)]]} size={56} />
      <BlockRow x={160} y={290} n={3} label="15" start={bs} step={8} />
      <BlockRow x={160} y={400} n={5} label="15" start={bs + 14} step={8} />
      <Eq x={900} y={282} parts={[[`15 ${T} 3`, w(1, 'fifteen', 0, 0.3)], ['= 45', w(1, 'forty', 0, 0.45)]]} size={56} />
      <Eq x={900} y={392} parts={[[`15 ${T} 5`, w(1, 'fifteen', 1, 0.65)], ['= 75', w(1, 'seventy', 0, 0.9)]]} size={56} />
      <Eq x={160} y={520} start={w(2, 'add', 0, 0.2)} tex={'45 + 75 = 120'} size={56} />
      <Verdict ok x={700} y={522} start={w(2, 'twenty', 0, 0.6)} />
      <Eq x={160} y={630} start={w(2, 'least', 0, 0.55)} tex={`${LCM} = 15 ${T} 3 ${T} 5`} size={54} />
      <Eq x={160} y={735} parts={[[`= 15 ${T} 15`, w(3, 'fifteen', 0, 0.2)], ['= 225', sg(4, -1)]]} size={64} box edge={GRN} />
      <Burst x={1500} y={770} start={reveal} seed={225} />
      <Badge x={1180} y={730} start={reveal}>
        <span style={{ opacity: 0.85 }}>C</span>
        <span>225</span>
      </Badge>
    </>
  );
};
void RED;
