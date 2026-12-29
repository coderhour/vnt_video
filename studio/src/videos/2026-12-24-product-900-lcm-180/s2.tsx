import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { Badge, Burst, Chip, Choices5, D, Eq, F, GRN, RED, Split, T, Tx, Verdict, VIO, Wanted, g, mk, x, y } from './kit';

export const Gcf: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  return (
    <>
      <Chip x={160} y={140} start={w(0, 'call')} size={50} color={GRN} border={GRN}>g = greatest common factor</Chip>
      <Wanted x={160} y={258} w={400} h={200} start={w(0, 'g', 1)} edge={GRN}><Tex tex={`${g} ${D} ${x}`} size={80} /></Wanted>
      <Wanted x={620} y={258} w={400} h={200} start={w(0, 'g', 2)} edge={GRN}><Tex tex={`${g} ${D} ${y}`} size={80} /></Wanted>
      <Eq x={160} y={476} parts={[[`${x}\\text{ and }${y}\\text{ share no factor bigger than}`, w(1, 'x')], ['1', w(1, 'one')]]} size={50} />
      <Eq x={160} y={565} box edge={GRN} parts={[['\\text{LCM} =', w(2, 'lcm')], [`${g} \\;${D}`, w(2, 'g', 0)], [`${x} \\;${D}`, w(2, 'x', 0)], [y, w(2, 'y', 0)]]} size={56} />
      <Eq x={160} y={695} box edge={VIO} parts={[['\\text{product} =', w(3, 'product')], [`${g} \\;${D}`, w(3, 'g', 0)], [`${x} \\;${D}`, w(3, 'x', 0)], [`${g} \\;${D}`, w(3, 'g', 1), w(3, 'extra')], [y, w(3, 'y', 0)]]} size={56} />
      <Eq x={1100} y={575} parts={[['180 \\;\\cdot', w(4, 'one')], [g, w(4, 'g')], ['= 900', w(4, 'nine')]]} size={60} />
      <Eq x={1100} y={705} parts={[['900 \\div 180', w(5, 'nine')], ['= 5', w(5, 'five', 0)]]} size={60} />
      <Eq x={1250} y={290} start={w(5, 'g', 0)} tex={`${g} = 5`} size={96} box edge={GRN} />
    </>
  );
};

const CHIPS: [number, number][] = [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]];
const cx = (i: number) => 160 + i * 250;

export const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w, se } = mk(scene);
  const l3 = L(3, 0);
  const l4 = L(4, 0);
  const l5 = L(5, 0);
  const starts = [w(1, 'one'), w(1, 'two'), w(1, 'three'), w(1, 'four'), w(1, 'six')];
  const bad = [undefined, w(2, 'out'), w(2, 'out'), undefined, w(2, 'out')];
  const shared: [string, number, number][] = [['2', 1, w(2, 'two', 1)], ['3', 2, w(2, 'three', 1)], ['6', 4, w(2, 'six', 2)]];
  const bar = F(f, w(3, 'but'), 12);
  const hit = F(f, w(3, 'but') + 8, 14);
  const reveal = se(6);
  return (
    <>
      <Eq x={160} y={148} parts={[[`5 \\;${D}`, w(0, 'five')], [`${x} ${D} ${y} = 180`, w(0, 'x')]]} size={56} />
      <Eq x={1000} y={138} box edge={GRN} parts={[[`${x} ${D} ${y} =`, w(0, 'so')], ['36', w(0, 'thirty-six')]]} size={56} />
      {CHIPS.map(([a, b], i) => (
        <Split key={i} x={cx(i)} y={285} a={a} b={b} start={starts[i]} bad={i === 0 ? w(3, 'out') : bad[i]} good={i === 3 ? w(4, 'left') : undefined} />
      ))}
      {shared.map(([t, i, s]) => (
        <Tx key={t} x={cx(i)} y={392} start={s} w={240} size={48} weight={900} color={RED}>share {t}</Tx>
      ))}
      {/* L3: 1·36 gives 5 and 180; 180 hits the "under 100" bar */}
      <Eq x={160} y={468} start={w(3, 'one')} end={l4} parts={[['5', w(3, 'five')], ['\\text{ and }', w(3, 'and', 1)], ['180', w(3, 'one', 1)]]} size={56} gap={14} />
      <div style={{ position: 'absolute', left: 160, top: 560, width: 560, height: 100, borderRadius: 50, background: 'rgba(12,194,129,0.16)', border: `6px solid ${GRN}`, display: 'flex', alignItems: 'center', paddingLeft: 36, fontSize: 52, fontWeight: 900, color: GRN, opacity: bar * (1 - F(f, l4, 10)) }}>under 100</div>
      <div style={{ position: 'absolute', left: 160 + 480 + 260 * (1 - hit), top: 562, opacity: hit * (1 - F(f, l4, 10)), background: RED, color: '#fff', borderRadius: 24, padding: '8px 28px', fontSize: 56, fontWeight: 900, border: '5px solid #fff' }}>180</div>
      <Verdict x={830} y={575} start={w(3, 'less')} end={l4} size={48}>too big</Verdict>
      {/* L4: 4·9 */}
      <Eq x={160} y={468} start={w(4, 'five', 0)} parts={[[`5 ${T} 4 =`, w(4, 'five', 0)], ['20', w(4, 'twenty')]]} size={56} />
      <Eq x={760} y={468} parts={[[`5 ${T} 9 =`, w(4, 'five', 1)], ['45', w(4, 'forty-five')]]} size={56} />
      {/* L5: the sum */}
      <Eq x={160} y={570} box edge={GRN} start={w(5, 'sum')} parts={[['20 + 45 =', w(5, 'sum')], ['?', w(5, 'sum')]]} size={64} />
      {/* L6 */}
      <Burst x={1000} y={600} start={reveal} seed={65} />
      <Badge x={720} y={575} start={reveal}>65</Badge>
      <Choices5 x={190} y={775} size={48} start={l5} tick={[2, reveal]} />
    </>
  );
};
