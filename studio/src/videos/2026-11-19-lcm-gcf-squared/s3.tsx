import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Chip, CH, Eq, LCM, MUT, OK, RED, TrapHead, Tx, Verdict, g, mk, pulse, x, y } from './kit';

const T = '\\times';
const CW = 300;
const cardX = (i: number) => 130 + i * 336;

/** Choice card for Solution 2: `glow` 0..1 while its line plays; `state` colours the border once judged. */
const Card: React.FC<{ i: number; glow: number; state?: 'bad' | 'good' | null }> = ({ i, glow, state }) => (
  <div style={{ position: 'absolute', left: cardX(i), top: 160, width: CW, height: 90, background: C.card, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 800, boxShadow: glow > 0 && !state ? `0 0 0 ${6 * glow}px ${C.amber}, 0 4px 14px rgba(30,40,80,0.1)` : '0 4px 14px rgba(30,40,80,0.08)', border: state ? `5px solid ${state === 'good' ? OK : RED}` : '5px solid transparent', transform: `scale(${1 + 0.05 * glow})` }}>
    <span style={{ color: C.muted, fontSize: 42, marginRight: 14 }}>{'ABCDE'[i]}</span>
    {CH[i]}
  </div>
);

export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const wins: [number, number][] = [[L(0, 0), L(1, 0)], [L(2, 0), L(4, 0)], [L(4, 0), L(5, 0)], [L(5, 0), L(6, 0)], [L(6, 0), L(7, 0)]];
  const done = [w(0, 'out', 0, 0.95), w(3, 'twelve', 0, 0.95), w(4, 'work', 0, 0.9), w(5, 'most', 0, 0.8), w(6, 'most', 0, 0.8)];
  const states = done.map((d, i) => (f >= d ? (i === 2 ? 'good' : 'bad') : null)) as ('bad' | 'good' | null)[];
  const vx = (i: number) => cardX(i) + 4;
  const e7 = L(7, 0);
  return (
    <>
      {wins.map((win, i) => <Card key={i} i={i} glow={pulse(f, win[0], win[1])} state={states[i]} />)}
      <Verdict x={vx(0)} y={268} start={done[0]} size={34}>not a square</Verdict>
      <Verdict x={vx(1)} y={268} start={done[1]} size={34}>no 12</Verdict>
      <Verdict x={vx(2)} y={268} start={done[2]} size={34} ok />
      <Verdict x={vx(3)} y={268} start={done[3]} size={30}>9 is the most</Verdict>
      <Verdict x={vx(4)} y={268} start={done[4]} size={30}>4 is the most</Verdict>
      {/* L0: the answer is g squared */}
      <Eq x={160} y={430} start={w(0, 'squared', 0, 0.4)} end={L(1, 0)} tex={`\\text{answer} = ${g}^2`} size={56} />
      {/* L1: the two rules from Solution 1 */}
      <Eq x={1260} y={430} start={w(1, 'plus', 0, 0.3)} end={e7} tex={`${x} + ${y} = 120 \\div ${g}`} size={46} />
      <Eq x={1260} y={520} start={w(1, 'times', 0, 0.75)} end={e7} tex={`${x} ${T} ${y} = ${g}`} size={46} />
      {/* L2 + L3: choice B */}
      <Eq x={160} y={430} start={w(2, 'one', 0, 0.05)} end={L(4, 0)} tex={`144 = 12 ${T} 12`} size={52} />
      <Eq x={160} y={530} start={w(2, 'ten', 0, 0.55)} end={L(4, 0)} tex={`${x} + ${y} = 10`} size={52} />
      <Eq x={160} y={630} start={w(2, 'twelve', 1, 0.85)} end={L(4, 0)} tex={`${x} ${T} ${y} = 12`} size={52} />
      {([['1 \\times 9 = 9', 'nine', 0], ['2 \\times 8 = 16', 'sixteen', 0], ['3 \\times 7 = 21', 'twenty', 0], ['4 \\times 6 = 24', 'twenty', 1], ['5 \\times 5 = 25', 'twenty', 2]] as [string, string, number][]).map((r, i) => (
        <Eq key={i} x={760} y={400 + i * 76} start={w(3, r[1], r[2], 0.3 + i * 0.12)} end={L(4, 0)} tex={r[0]} size={44} />
      ))}
      {/* L4: choice C */}
      <Eq x={160} y={430} start={w(4, 'two', 0, 0.05)} end={L(5, 0)} tex={`225 = 15 ${T} 15`} size={52} />
      <Eq x={160} y={530} start={w(4, 'sum', 0, 0.35)} end={L(5, 0)} tex={`${x} + ${y} = 8`} size={52} />
      <Eq x={160} y={630} start={w(4, 'product', 0, 0.55)} end={L(5, 0)} tex={`${x} ${T} ${y} = 15`} size={52} />
      <Eq x={760} y={430} start={w(4, 'three', 0, 0.75)} end={L(5, 0)} tex={`3 + 5 = 8`} size={52} color={OK} />
      <Eq x={760} y={530} start={w(4, 'three', 0, 0.8) + 8} end={L(5, 0)} tex={`3 ${T} 5 = 15`} size={52} color={OK} />
      {/* L5: choice D */}
      <Eq x={160} y={430} start={w(5, 'four', 0, 0.05)} end={L(6, 0)} tex={`400 = 20 ${T} 20`} size={52} />
      <Eq x={160} y={530} start={w(5, 'sum', 0, 0.3)} end={L(6, 0)} tex={`${x} + ${y} = 6`} size={52} />
      <Eq x={160} y={630} start={w(5, 'product', 0, 0.5)} end={L(6, 0)} tex={`${x} ${T} ${y} = 20`} size={52} />
      <Eq x={760} y={430} start={w(5, 'three', 0, 0.8)} end={L(6, 0)} tex={`3 ${T} 3 = 9`} size={52} color={RED} />
      {/* L6: choice E */}
      <Eq x={160} y={430} start={w(6, 'nine', 0, 0.05)} end={e7} tex={`900 = 30 ${T} 30`} size={52} />
      <Eq x={160} y={530} start={w(6, 'sum', 0, 0.3)} end={e7} tex={`${x} + ${y} = 4`} size={52} />
      <Eq x={160} y={630} start={w(6, 'product', 0, 0.5)} end={e7} tex={`${x} ${T} ${y} = 30`} size={52} />
      <Eq x={760} y={430} start={w(6, 'two', 0, 0.8)} end={e7} tex={`2 ${T} 2 = 4`} size={52} color={RED} />
      {/* L7: when to pick this way */}
      <Chip x={160} y={470} start={L(7, 0.06)} size={54}>Only 5 choices, and each test takes seconds</Chip>
    </>
  );
};

// ---------------------------------------------------------------- traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const gl = [pulse(f, L(1, 0), L(4, 0)), pulse(f, L(4, 0), L(5, 0)), pulse(f, L(5, 0), scene.frames)];
  const l3 = L(3, 0);
  const l4 = L(4, 0);
  const l5 = L(5, 0);
  return (
    <>
      {/* A */}
      <TrapHead x={160} y={165} letter="A" val="120" valStart={w(0, 'one', 0, 0.2)} start={L(0, 0.02)} />
      <Eq x={560} y={172} start={w(0, 'sum', 0, 0.45)} tex={'45 + 75 = 120'} size={52} />
      <Tx x={1000} y={178} start={w(0, 'sum', 0, 0.45)} size={38} weight={800} color={RED} w={900}>the sum, not the least common multiple</Tx>
      {/* B, D, E: one slip */}
      <TrapHead x={160} y={300} letter="B" val="144" valStart={w(2, 'one', 0, 0.9)} start={L(1, 0.03)} glow={gl[0] > 0 && f < l4 ? 1 : 0} />
      <TrapHead x={470} y={300} letter="D" val="400" valStart={w(4, 'four', 0, 0.9)} start={L(1, 0.06)} glow={gl[1]} />
      <TrapHead x={780} y={300} letter="E" val="900" valStart={w(5, 'nine', 0, 0.9)} start={L(1, 0.09)} glow={gl[2]} />
      <Tx x={1100} y={318} start={w(1, 'one', 0, 0.3)} size={44} weight={900} color={RED} w={500}>one slip</Tx>
      {/* B */}
      <Eq x={160} y={430} start={w(1, 'twelve', 0, 0.55)} end={l4} tex={'12 + 108 = 120'} size={52} />
      <Tx x={160} y={520} start={w(2, 'divides', 0, 0.2)} end={l4} size={46} weight={800} w={700}>12 divides both</Tx>
      <Eq x={160} y={595} start={w(2, 'greatest', 0, 0.35)} end={l4} tex={`\\text{greatest common factor} = 12`} size={46} />
      <Eq x={160} y={675} start={w(2, 'squared', 0, 0.55)} end={l4} tex={'12 \\times 12 = 144'} size={52} />
      <Eq x={1000} y={520} start={w(3, 'least', 0, 0.2)} end={l4} tex={`${LCM} = 108`} size={46} />
      <Eq x={1000} y={600} start={w(3, 'least', 0, 0.55)} end={l4} tex={'\\ne 144'} size={52} />
      <Verdict x={1000} y={685} start={w(3, 'fails', 0, 0.85)} end={l4}>test fails</Verdict>
      {/* D */}
      <Eq x={160} y={430} start={w(4, 'twenty', 0, 0.05)} end={l5} tex={'20 + 100'} size={52} />
      <Eq x={160} y={520} start={w(4, 'squared', 0, 0.45)} end={l5} tex={'20 \\times 20 = 400'} size={52} />
      <Eq x={160} y={610} start={w(4, 'but', 0, 0.7)} end={l5} tex={`${LCM} = 100`} size={46} />
      <Verdict x={900} y={600} start={w(4, 'but', 0, 0.7) + 14} end={l5} />
      {/* E */}
      <Eq x={160} y={430} start={w(5, 'thirty', 0, 0.05)} tex={'30 + 90'} size={52} />
      <Eq x={160} y={520} start={w(5, 'squared', 0, 0.45)} tex={'30 \\times 30 = 900'} size={52} />
      <Eq x={160} y={610} start={w(5, 'but', 0, 0.7)} tex={`${LCM} = 90`} size={46} />
      <Verdict x={900} y={600} start={w(5, 'but', 0, 0.7) + 14} />
      <Tx x={160} y={790} start={w(3, 'least', 0, 0.3)} size={32} weight={700} color={MUT} w={1500}>Check both: the least common multiple AND (greatest common factor)<sup>2</sup></Tx>
    </>
  );
};
