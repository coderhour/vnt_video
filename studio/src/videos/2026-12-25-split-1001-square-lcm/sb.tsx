import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Cells, Factors, Ladder, PChip, Slot, Tile, P7, P11, P13 } from './bits';
import { Badge, Burst, Chip, Choices5, Eq, F, MUT, OK, RED, Tx, Verdict, mk } from './kit';

const T = '\\times';
const LADDER = ['1001', '143', '91', '77', '13', '11', '7', '1'];
const LX = 1160;
const EQX = 1520;
const BX = 160;
const col = (p: string) => ({ '7': P7, '11': P11, '13': P13 })[p] as string;
const cx = (i: number) => BX + i * 230;

/** The partner board: chips, slots, room bar, tile. */
const Chips: React.FC<{ ps: string[]; start: number; end?: number; slots?: boolean; slotStart?: number }> = ({ ps, start, end, slots = true, slotStart }) => (
  <>
    {ps.map((p, i) => (
      <PChip key={p} x={cx(i)} y={220} p={p} start={start + i * 5} end={end} />
    ))}
    {slots && ps.map((p, i) => <Slot key={p} x={cx(i) - 40} y={340} start={slotStart ?? start + 10} end={end} />)}
  </>
);

export const S1Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L } = mk(scene);
  const hi = f < L(2, 0) ? 0 : f < L(4, 0) ? 1 : 2;
  const e2 = L(2, 0), e4 = L(4, 0);
  return (
    <>
      <Ladder x={LX} start={L(0, 0.05)} vals={LADDER} hi={hi} hiFrom={L(0, 0.6)} strikes={[L(1, 0.85), L(3, 0.8), L(5, 0.8)]} />
      {/* test 1: g = 1001 */}
      <Chips ps={['7', '11', '13']} start={L(1, 0.05)} end={e2} slots={false} />
      <Cells x={BX} y={520} cw={60} segs={[[1]]} start={L(1, 0.3)} end={e2} tag="x + y = 1" />
      <Tx x={BX} y={770} start={L(1, 0.6)} end={e2} size={46} color={RED} w={900}>x ≥ 1 and y ≥ 1, so x + y is at least 2</Tx>
      <Eq x={EQX} y={300} start={L(1, 0.05)} end={e2} tex={`1001 ${T} 1`} size={56} />
      {/* test 2: g = 143 */}
      <Chips ps={['11', '13']} start={e2} end={e4} />
      <Cells x={BX} y={520} cw={60} segs={[[7]]} start={e2 + 20} end={e4} tag="x + y = 7" />
      <Tile x={BX} y={466} cw={60} n={11} room={7} start={L(3, 0.1)} end={e4} label="11" />
      <Eq x={EQX} y={300} start={e2} end={e4} tex={`143 ${T} 7`} size={56} />
      {/* test 3: g = 91 */}
      <Chips ps={['7', '13']} start={e4} />
      <Cells x={BX} y={520} cw={60} segs={[[11]]} start={e4 + 20} tag="x + y = 11" />
      <Tile x={BX} y={466} cw={60} n={13} room={11} start={L(5, 0.05)} label="13" />
      <Eq x={EQX} y={300} start={e4} tex={`91 ${T} 11`} size={56} />
    </>
  );
};

export const S177: SceneComponent = ({ scene }) => {
  const { L } = mk(scene);
  const sp = L(1, 0.6);
  return (
    <>
      <Ladder x={LX} start={-30} vals={LADDER} hi={3} hiFrom={0} strikes={[-30, -30, -30, L(2, 0.9)]} />
      <PChip x={cx(0)} y={220} p="7" start={L(0, 0.1)} />
      <PChip x={cx(1)} y={220} p="11" start={L(0, 0.2)} />
      <Slot x={cx(0) - 40} y={340} start={L(0, 0.35)} bad={L(2, 0.35)} />
      <Slot x={cx(1) - 40} y={340} start={L(0, 0.35)} fill={L(1, 0.7)} fillText="11" />
      <Eq x={EQX} y={300} start={L(0, 0.2)} tex={`77 ${T} 13`} size={56} />
      <Cells x={BX} y={520} cw={60} segs={[[13]]} start={L(0, 0.45)} end={sp} tag="x + y = 13" />
      <Cells x={BX} y={520} cw={60} segs={[[11, 'x = 11'], [2, 'y = 2']]} start={sp} split={sp} tag="x + y = 13" />
      <Tile x={BX} y={466} cw={60} n={11} room={13} start={L(1, 0.1)} end={sp} label="11" />
      <Chip x={160} y={760} start={L(2, 0.3)} size={48} color={RED} border={RED}>no 7 inside 11 or 2</Chip>
    </>
  );
};

export const S113: SceneComponent = ({ scene }) => {
  const { L, se } = mk(scene);
  const spl = L(1, 0.55);
  const fold = L(2, 0.05);
  return (
    <>
      <Ladder x={LX} start={-30} vals={LADDER} hi={4} hiFrom={0} hiColor="#fbbf24" strikes={[-30, -30, -30, -30]} />
      <PChip x={cx(0)} y={220} p="13" start={L(0, 0.1)} />
      <Slot x={cx(0) - 40} y={340} start={L(0, 0.25)} fill={L(1, 0.7)} fillText="13" />
      <Eq x={EQX} y={300} start={L(0, 0.2)} tex={`13 ${T} 77`} size={56} />
      <Cells x={BX} y={520} cw={10} segs={[[77]]} start={L(0, 0.4)} end={spl} tag="x + y = 77" />
      <Chip x={BX + 560} y={662} start={L(0, 0.55)} end={fold} size={40} color={MUT}>new scale</Chip>
      <Cells x={BX} y={520} cw={10} segs={[[13, 'x = 13'], [64, 'y = 64']]} start={spl} end={fold} split={spl} tag="x + y = 77" />
      {/* 64 folds into an 8 x 8 square */}
      <div style={{ position: 'absolute', left: BX, top: 450, width: 240, height: 240, display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', opacity: F(useCurrentFrame(), fold, 14), background: '#cfe0f5', border: '4px solid #4a5f80', boxSizing: 'border-box' }}>
        {Array.from({ length: 64 }, (_, i) => <div key={i} style={{ border: '1px solid #4a5f8088' }} />)}
      </div>
      <Tx x={BX} y={695} start={fold} size={44} color={MUT} w={300}>64 = 8 × 8</Tx>
      <Factors x={470} y={450} toks={['13', '×', '13', '×', '8', '×', '8']} colors={[P13, undefined, P13, undefined, undefined, undefined, undefined]} pitch={90} size={64} start={L(2, 0.35)} arcs={[{ a: 0, b: 2, start: L(2, 0.55), color: P13 }, { a: 4, b: 6, start: L(2, 0.75) }]} />
      <Eq x={470} y={570} start={L(3, 0.45)} tex={`a = 13 ${T} 13 = 169`} size={50} />
      <Eq x={470} y={630} start={L(4, 0.2)} tex={`b = 13 ${T} 64 = 832`} size={50} />
      <Eq x={470} y={690} start={L(4, 0.65)} tex={'169 + 832 = 1001'} size={50} />
      <Verdict x={950} y={696} ok start={L(4, 0.8)} size={44} />
      <Eq x={BX} y={760} start={L(5, 0.25)} tex={`\\text{lcm} = 13 ${T} 13 ${T} 64 = 104 ${T} 104`} size={50} />
      <Verdict x={1050} y={762} ok start={L(5, 0.85)} size={44} />
      <Choices5 x={1060} y={110} size={48} start={L(6, 0)} green={3} greenStart={L(6, 0.86)} gap={18} />
      <Burst x={1650} y={800} start={L(6, 0.86)} seed={13} />
      <Badge x={1440} y={720} start={L(6, 0.86)} chimeStart={se(6)}>gcd = 13</Badge>
      <span style={{ display: 'none', color: C.ink, background: OK }} />
    </>
  );
};
