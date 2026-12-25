import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Chip, CH, Cross, Eq, F, GRN, LCM, OK, RED, TrapHead, Verdict, g, mk, pulse, x, y } from './kit';

const T = '\\times';
const CW = 300;
const cardX = (i: number) => 130 + i * 336;

/** Choice card for Solution 2: `glow` 0..1 while its line plays; `state` colours the border once judged. */
const Card: React.FC<{ i: number; glow: number; state?: 'bad' | 'good' | null }> = ({ i, glow, state }) => (
  <div style={{ position: 'absolute', left: cardX(i), top: 140, width: CW, height: 90, background: C.card, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 800, boxShadow: glow > 0 && !state ? `0 0 0 ${6 * glow}px ${C.amber}, 0 4px 14px rgba(30,40,80,0.1)` : '0 4px 14px rgba(30,40,80,0.08)', border: state ? `5px solid ${state === 'good' ? OK : RED}` : '5px solid transparent', transform: `scale(${1 + 0.05 * glow})` }}>
    <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
    {CH[i]}
  </div>
);

export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const wins: [number, number][] = [[L(2, 0), L(4, 0)], [L(4, 0), L(5, 0)], [L(5, 0), L(6, 0)], [w(6, 'nine'), w(6, 'and')], [w(6, 'and'), L(7, 0)]];
  const done = [w(3, 'out'), w(4, 'works'), w(5, 'out'), w(6, 'neither'), w(6, 'square')];
  const states = done.map((d, i) => (f >= d ? (i === 1 ? 'good' : 'bad') : null)) as ('bad' | 'good' | null)[];
  const vx = (i: number) => cardX(i) + 10;
  const labels = ['sum', 'fits', 'no ÷10', '90', '99'];
  return (
    <>
      {wins.map((win, i) => <Card key={i} i={i} glow={pulse(f, win[0], win[1])} state={states[i]} />)}
      {labels.map((t, i) => <Verdict key={i} x={vx(i)} y={256} start={done[i]} ok={i === 1}>{t}</Verdict>)}
      {/* L0 + L1 */}
      <Eq x={300} y={430} start={w(0, 'product')} end={L(2, 0)} tex={`\\text{product} = (${g} ${T} ${x}) ${T} (${g} ${T} ${y})`} size={64} />
      <Eq x={300} y={560} parts={[[`= ${x} ${T} ${y} ${T} ${g} ${T} ${g}`, L(1, 0.02)], [`= 10 ${T} ${g} ${T} ${g}`, w(1, 'that\'s')]]} end={L(2, 0)} size={64} />
      <Chip x={300} y={710} start={w(1, 'divide')} end={L(2, 0)} size={52} color={GRN} border={GRN}>÷ 10 must leave a perfect square</Chip>
      {/* L2 + L3: A */}
      <Eq x={300} y={390} parts={[[`490 \\div 10`, w(2, 'four')], ['= 49', w(2, 'forty')], [`= 7 ${T} 7`, w(2, 'seven')]]} end={L(4, 0)} size={64} />
      <Eq x={300} y={490} start={w(2, 'so')} end={L(4, 0)} tex={`${g} = 7`} size={64} />
      <Chip x={300} y={590} start={w(3, 'both')} end={L(4, 0)} size={50}>7 would have to divide the sum</Chip>
      <Eq x={300} y={700} start={w(3, 'ninety')} end={L(4, 0)} tex={`99 = 7 ${T} 14 + 1`} size={60} color={RED} />
      {/* L4: B */}
      <Eq x={300} y={420} parts={[[`810 \\div 10`, w(4, 'eight')], ['= 81', w(4, 'eighty')], [`= 9 ${T} 9`, w(4, 'nine')]]} end={L(5, 0)} size={64} />
      <Eq x={300} y={550} start={w(4, 'so')} end={L(5, 0)} tex={`${g} = 9`} size={64} />
      <Eq x={300} y={690} parts={[[`9 ${T} 1 + 9 ${T} 10`, w(4, 'and')], ['= 99', w(4, 'ninety')]]} end={L(5, 0)} size={64} color={OK} />
      {/* L5: C */}
      <Eq x={300} y={480} start={w(5, 'eight')} end={L(6, 0)} tex={`891 = 10 ${T} 89 + 1`} size={64} />
      <Chip x={300} y={630} start={w(5, 'split')} end={L(6, 0)} size={52} color={RED} border={RED}>not a multiple of 10</Chip>
      {/* L6: D, E */}
      <Eq x={300} y={450} parts={[['900 \\div 10', w(6, 'nine')], ['= 90', w(6, 'ninety')]]} end={L(7, 0)} size={64} />
      <Eq x={1100} y={450} parts={[['990 \\div 10', w(6, 'nine', 1)], ['= 99', w(6, 'ninety', 2)]]} end={L(7, 0)} size={64} />
      <Chip x={500} y={620} start={w(6, 'neither')} end={L(7, 0)} size={52} color={RED} border={RED}>neither is a perfect square</Chip>
      {/* L7 */}
      <Chip x={300} y={520} start={L(7, 0.06)} size={54}>Only 5 choices, and each test takes seconds</Chip>
    </>
  );
};

// ---------------------------------------------------------------- traps
const Clue: React.FC<{ start: number; on: number; cross: number }> = ({ start, on, cross }) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g opacity={F(f, on, 12)} stroke={GRN} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M560 540 L820 430" /><path d="M780 425 L820 430 L798 465" />
        </g>
        <g opacity={F(f, cross, 12)} stroke="#8a91a0" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="22 22">
          <path d="M560 580 L820 690" />
        </g>
      </svg>
      <Chip x={280} y={515} start={start} size={64} border={C.ink}>10 ×</Chip>
      <Chip x={840} y={370} start={on} size={56} color={GRN} border={GRN}>greatest common factor</Chip>
      <Chip x={840} y={650} start={cross} size={56}>the sum</Chip>
      <div style={{ position: 'absolute', left: 660, top: 604, opacity: F(f, cross + 6, 10) }}><Cross size={64} /></div>
    </>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const l2 = L(2, 0);
  const l3 = L(3, 0);
  const l4 = L(4, 0);
  const l5 = L(5, 0);
  return (
    <>
      <TrapHead x={180} y={155} letter="A" val="490" valStart={w(0, 'four')} start={L(0, 0.02)} glow={pulse(f, L(0, 0), l2)} />
      <TrapHead x={600} y={155} letter="C" val="891" valStart={w(2, 'eight')} start={L(2, 0.02)} glow={pulse(f, l2, l3)} />
      <TrapHead x={1020} y={155} letter="D" val="900" valStart={w(3, 'nine')} start={L(3, 0.02)} glow={pulse(f, l3, l4)} />
      <TrapHead x={1440} y={155} letter="E" val="990" valStart={w(4, 'nine')} start={L(4, 0.02)} glow={pulse(f, l4, l5)} />
      {/* A */}
      <Eq x={300} y={310} parts={[[`${x} = 2, \\; ${y} = 5`, w(0, 'two')], [`\\quad ${g} = 7`, w(0, 'g')]]} end={l2} size={64} />
      <Eq x={300} y={440} start={w(1, 'fourteen')} end={l2} tex={`14 ${T} 35 = 490`} size={64} />
      <Eq x={300} y={570} parts={[[`${LCM} = 70`, w(1, 'least')], [`= 10 ${T} 7`, w(1, 'ten')]]} end={l2} size={58} />
      <Verdict ok x={1560} y={566} start={w(1, 'seven')} end={l2} />
      <Eq x={300} y={710} start={w(1, 'add')} end={l2} tex={'14 + 35 = 49 \\ne 99'} size={64} color={RED} />
      <Verdict x={1200} y={710} start={w(1, 'forty')} end={l2}>wrong sum</Verdict>
      {/* C */}
      <Eq x={300} y={350} parts={[[`9 ${T} 99`, w(2, 'multiplied')], ['= 891', w(2, 'ninety', 1)]]} end={l3} size={72} />
      <Chip x={300} y={500} start={w(2, 'sum')} end={l3} size={52} color={RED} border={RED}>99 is the sum</Chip>
      <Chip x={300} y={630} start={w(2, 'not')} end={l3} size={52} color={GRN} border={GRN}>it should be 90, the other number</Chip>
      {/* D */}
      <Eq x={300} y={350} parts={[[`90 ${T} 10`, w(3, 'multiplied')], ['= 900', w(3, 'ten')]]} end={l4} size={72} />
      <Chip x={300} y={500} start={w(3, 'but')} end={l4} size={52} color={RED} border={RED}>that 10 is y</Chip>
      <Chip x={300} y={630} start={w(3, 'not')} end={l4} size={52} color={GRN} border={GRN}>the other number is 9</Chip>
      {/* E */}
      <Eq x={300} y={350} parts={[[`99 ${T} 10`, w(4, 'what')], ['= 990', w(4, 'get')]]} end={l5} size={72} />
      <Chip x={300} y={500} start={w(4, 'multiplied')} end={l5} size={52} color={RED} border={RED}>10 × the sum</Chip>
      {/* L5 */}
      <Clue start={L(5, 0.02)} on={w(5, 'greatest')} cross={w(5, 'not')} />
    </>
  );
};
