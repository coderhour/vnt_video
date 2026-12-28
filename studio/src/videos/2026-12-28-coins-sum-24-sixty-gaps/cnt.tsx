import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { SFX, Sfx } from '../../lib/Short';
import { C } from '../../lib/theme';
import { AMB, BLU, Built, Cell, Chime, Chip, GAPS, Tag, Txt, VIO, cue, lineEnd, tA, tB, tG, tK } from './kit';

const PX = (j: number) => 290 + 124 * j;
const TOPY = 300;
const BOTY = 440;
const isGap = (n: number) => GAPS.includes(n);

// Strip P: amounts 0-11 on top, 23 down to 12 underneath, so each column adds to 23.
export const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean; shift?: number } = {}) => cue(scene, i, p, o);
  const b0 = scene.lines[0].from + 4;
  const sh = (j: number) => b0 + j * 7;
  const pair06 = t(1, 'can both');
  const imp = t(1, 'impossible');
  const t2 = scene.lines[2].from;
  const tL3 = scene.lines[3].from;
  const t5 = scene.lines[5].from;
  const t3 = scene.lines[6].from; // 24 amounts
  const t4 = t(6, 'half of them');
  const t7 = scene.lines[7].from;
  const t8 = scene.lines[8].from;
  const flash0 = t(5, 'so each pair has exactly');
  const order = [1, 2, 3, 4, 6, 8, 9, 11, 23, 18, 16, 13];
  const pulseAt = (n: number) => t4 + order.indexOf(n) * 3;
  const lift = ease(f, pair06, 10) * (1 - ease(f, t2, 10));
  const lift11 = ease(f, tL3, 10) * (1 - ease(f, t(4, 'its partner'), 10));
  const counter = Math.min(12, order.filter((n) => f >= pulseAt(n) + 4).length);
  const cell = (n: number, j: number, y: number) => {
    const pulses: number[] = [];
    if (j === 0) pulses.push(t(0, 'zero with'));
    if (j === 1) pulses.push(t(0, 'one with'));
    pulses.push(flash0 + j * 4);
    if (isGap(n)) pulses.push(pulseAt(n));
    const up = j === 6 ? lift : j === 11 ? lift11 : 0;
    return (
      <Cell
        key={n}
        x={PX(j)}
        y={y}
        w={112}
        h={96}
        n={n}
        size={50}
        show={sh(j)}
        g={isGap(n) ? undefined : -100}
        a={isGap(n) ? -100 : undefined}
        pulses={pulses}
        dy={(y === TOPY ? -24 : 24) * up}
        ring={j === 6 ? [pair06, t2 + 14, VIO] : j === 11 ? [tL3, t(4, 'its partner') + 40, VIO] : n === 23 ? [t(1, 'make twenty three'), imp + 30, AMB] : undefined}
      />
    );
  };
  const link = (j: number) => ease(f, sh(j) + 4, 8);
  const off = (j: number) => 24 * (j === 6 ? lift : j === 11 ? lift11 : 0);
  return (
    <>
      <Sfx at={t4 + 37} src={SFX.click} volume={0.2} />
      <Txt x={48} y={345} start={b0} color={C.muted}>sum = 23</Txt>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {range(12).map((j) => (
          <line key={j} x1={PX(j) + 56} x2={PX(j) + 56} y1={TOPY + 98 - off(j)} y2={BOTY - 2 + off(j)} stroke={C.line} strokeWidth={6} strokeLinecap="round" opacity={link(j)} />
        ))}
        {f >= t3 && (
          <g stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" opacity={ease(f, t3, 14) * (1 - ease(f, t7, 10))}>
            <path d={`M ${PX(0)} 270 V 254 H ${PX(11) + 112} V 270`} pathLength={1} strokeDasharray={`${ease(f, t3, 24)} 2`} />
          </g>
        )}
      </svg>
      {range(12).map((j) => cell(j, j, TOPY))}
      {range(12).map((j) => cell(23 - j, j, BOTY))}
      {/* L1 */}
      <Tag x={960} y={578} anchor="c" start={pair06} out={t2} color={VIO} light>what if both were made?</Tag>
      <Built x={960} y={664} size={56} parts={[`n \\text{ made}`, `+\\;(23 - n) \\text{ made}`, `\\Rightarrow ${tG('23')} \\text{ made}`]} starts={[pair06 + 8, t(1, 'then together'), t(1, 'make twenty three')]} out={t2} />
      {f >= imp && (
        <div style={{ position: 'absolute', left: 960, top: 752, transform: 'translateX(-50%)', opacity: ease(f, imp, 8) * (1 - ease(f, t2, 10)), color: C.red, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>✗ impossible</div>
      )}
      <Sfx at={imp} src={SFX.buzz} volume={0.2} />
      <Tag x={960} y={578} anchor="c" start={t2} out={tL3} color={C.red}>at most one green per pair</Tag>
      {/* L3-L5: why a gap's partner is always made */}
      <Built x={240} y={562} anchor="l" size={56} parts={[`11 = 3 \\cdot ${tB('7')}`, `- 2 \\cdot ${tA('5')}`]} starts={[t(3, 'three sevens'), t(3, 'two fives')]} out={t5} />
      <Built x={240} y={646} anchor="l" size={56} parts={[`23 - 11 = 12`, `= ${tB('7')} + ${tA('5')}`, tK('\\checkmark')]} starts={[t(4, 'its partner'), t(4, 'one seven'), t(4, 'can be made')]} out={t5} />
      <Built x={240} y={562} anchor="l" size={56} parts={[`\\text{gap} = ${tB('7')}k - ${tA('5')}j`]} starts={[t(5, 'every')]} out={t3} />
      <Built x={240} y={646} anchor="l" size={56} parts={[`23 - \\text{gap} = ${tB('7')}(4-k) + ${tA('5')}(j-1)`]} starts={[t(5, 'works the same')]} out={t3} />
      <Tag x={240} y={744} start={t(5, 'works the same') + 40} out={t3} color={BLU} light>k ≤ 4 and j ≥ 1, so neither goes below 0</Tag>
      <Tag x={1200} y={580} start={t(5, 'so each pair has exactly')} out={t3} color={C.green}>one green per pair</Tag>
      {/* L6 */}
      <Built x={960} y={150} size={56} parts={[`0 \\ldots 23:\\ 24 \\text{ amounts}`]} starts={[t3 + 6]} out={t7} />
      <Built x={960} y={580} size={64} parts={[`24`, `\\div 2`, `= ${tG('12')}`]} starts={[t(6, 'twenty four amounts'), t4, t(6, 'twelve', { last: true }) - 4]} out={t7} />
      <Chip x={120} y={700} start={t4} out={t7} color={AMB}>{counter} gaps</Chip>
      {/* L7-L8 */}
      <Built x={960} y={150} size={64} parts={[`0 \\ldots (${tA('a')}${tB('b')} - ${tA('a')} - ${tB('b')})`]} starts={[t(7, 'zero to')]} out={t8} />
      <Built x={960} y={580} size={64} parts={[`${tA('a')}${tB('b')}`, `- ${tA('a')}`, `- ${tB('b')}`, `+ 1`]} starts={[t(7, 'a times b'), t(7, 'minus a'), t(7, 'minus b'), t(7, 'plus one')]} out={t8} />
      <Tag x={960} y={690} anchor="c" start={t(7, 'plus one')} out={t8} color={AMB} light>+1 because we count 0</Tag>
      <Built x={700} y={160} size={64} parts={[`${tA('a')}${tB('b')} - ${tA('a')} - ${tB('b')} + 1`, `= (${tA('a')}-1)`, `(${tB('b')}-1)`]} starts={[t8, t(8, 'a minus one'), t(8, 'b minus one')]} />
      <Built x={1540} y={166} size={56} parts={[`\\text{5 and 7: }${tA('4')} \\cdot ${tB('6')} = 24`]} starts={[t(8, 'b minus one', { end: true })]} />
      <Built x={960} y={600} size={64} parts={[`\\#\\,\\text{gaps} = \\dfrac{(${tA('a')}-1)(${tB('b')}-1)}{2}`]} starts={[t(8, 'half of that')]} card ring={AMB} />
      <Chime at={lineEnd(scene, 8)} />
    </>
  );
};
