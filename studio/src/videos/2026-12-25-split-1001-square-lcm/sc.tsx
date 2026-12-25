import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Cells, Factors, Ladder, PChip, Slot, Tile, P7, P11, P13 } from './bits';
import { Badge, Burst, Chip, Cross, Eq, F, GRN, MUT, QCard, RED, TICK, TrapHead, Tx, VARIANT_Q, VIO, Verdict, mk, g, x as gx, y as gy } from './kit';

const T = '\\times';
const LX = 1160;
const BX = 160;
const cx = (i: number) => BX + i * 230;

const Blk: React.FC<{ x: number; y: number; w: number; start: number; end?: number; children: React.ReactNode; bg?: string; color?: string }> = ({ x: px, y: py, w, start, end, children, bg = '#dfe6fb', color = VIO }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: px, top: py, width: w, height: 110, background: bg, color, border: '5px solid #4a5f80', borderRadius: 14, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: o }}>{children}</div>;
};

const PRODUCTS = ['1 \\times 12 = 12', '2 \\times 11 = 22', '3 \\times 10 = 30', '4 \\times 9 = 36', '5 \\times 8 = 40', '6 \\times 7 = 42'];

export const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L } = mk(scene);
  const e2 = L(2, 0);
  const e5 = L(5, 0);
  const e6 = L(6, 0);
  const rows: [string, string, string][] = [['91', '11', '30'], ['143', '7', '12'], ['1001', '1', 'none']];
  const ring = F(f, L(2, 0.92), 10);
  return (
    <>
      {/* L0-L1: every prime of g needs a partner in x times y */}
      <PChip x={200} y={190} p="p" start={L(0, 0.15)} end={e2} color={GRN} />
      <PChip x={470} y={190} p="q" start={L(0, 0.2)} end={e2} color={GRN} />
      <Slot x={150} y={330} start={L(0, 0.3)} end={e2} />
      <Slot x={420} y={330} start={L(0, 0.35)} end={e2} />
      <Blk x={760} y={324} w={260} start={L(0, 0.6)} end={e2}>{'x·y'}</Blk>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: F(f, L(0, 0.5), 10) * (1 - F(f, e2, 10)) }}>
        <path d="M245 435 C 300 540 650 540 790 440" stroke={MUT} strokeWidth={6} fill="none" />
        <path d="M610 380 L 750 380" stroke={MUT} strokeWidth={6} fill="none" />
      </svg>
      <Eq x={BX} y={520} start={L(1, 0.1)} end={e2} tex={`${gx} ${T} ${gy} \\text{ is a multiple of } ${g}`} size={56} />
      <Eq x={BX} y={620} start={L(1, 0.65)} end={e2} tex={`${gx} ${T} ${gy} \\ge ${g}`} size={64} box edge={GRN} />
      {/* L2-L4: g = 77 */}
      <Eq x={BX} y={170} start={L(2, 0.05)} end={e5} tex={`${g} = 77`} size={56} />
      <Eq x={560} y={170} start={L(2, 0.12)} end={e5} tex={`${gx} + ${gy} = 13`} size={56} />
      {PRODUCTS.map((p, i) => <Eq key={i} x={BX} y={262 + i * 72} start={L(2, 0.28 + i * 0.1)} end={e5} tex={p} size={50} />)}
      <div style={{ position: 'absolute', left: BX - 20, top: 262 + 5 * 72 - 6, width: 340, height: 80, border: `6px solid ${RED}`, borderRadius: 20, opacity: ring * (1 - F(f, e5, 10)) }} />
      <Eq x={640} y={640} start={L(3, 0.2)} end={e5} tex={'42 < 77'} size={64} color={RED} />
      <Tx x={640} y={540} start={L(3, 0.1)} end={e5} size={44} color={RED} w={500}>biggest product</Tx>
      <Eq x={1060} y={200} parts={[[`${g}\\uparrow`, L(4, 0.1)]]} end={e5} size={64} />
      <Tx x={1260} y={206} start={L(4, 0.15)} end={e5} size={46} w={600}>needed product ↑</Tx>
      <Eq x={1060} y={320} parts={[[`${gx} + ${gy} \\downarrow`, L(4, 0.5)]]} end={e5} size={64} />
      <Tx x={1460} y={326} start={L(4, 0.55)} end={e5} size={46} w={420}>biggest product ↓</Tx>
      {/* L5: the table */}
      <Tx x={BX} y={170} start={e5 + 4} end={e6} size={40} color={MUT} w={300}>g</Tx>
      <Tx x={460} y={170} start={e5 + 4} end={e6} size={40} color={MUT} w={400}>x + y</Tx>
      <Tx x={820} y={170} start={e5 + 4} end={e6} size={40} color={MUT} w={500}>biggest product</Tx>
      {rows.map((r, i) => (
        <div key={i}>
          <Tx x={BX} y={250 + i * 100} start={L(5, 0.12 + i * 0.2)} end={e6} size={56} w={300} weight={900}>{r[0]}</Tx>
          <Tx x={460} y={250 + i * 100} start={L(5, 0.15 + i * 0.2)} end={e6} size={56} w={300} weight={900}>{r[1]}</Tx>
          <Tx x={820} y={250 + i * 100} start={L(5, 0.18 + i * 0.2)} end={e6} size={56} w={400} weight={900}>{r[2]}</Tx>
          <Verdict x={1180} y={252 + i * 100} start={L(5, 0.8)} end={e6} size={44}>{r[2] === 'none' ? 'no room' : `${r[2]} < ${r[0]}`}</Verdict>
        </div>
      ))}
      {/* L6: the example for 13 */}
      <Eq x={BX} y={200} start={e6 + 4} tex={`${g} = 13`} size={60} />
      <Eq x={BX} y={290} start={L(6, 0.25)} tex={`${gx} = 25 \\qquad ${gy} = 52`} size={60} />
      <Eq x={BX} y={400} start={L(6, 0.5)} tex={`13 ${T} 25 ${T} 52 = 130 ${T} 130`} size={60} />
      <Eq x={BX} y={510} start={L(6, 0.75)} tex={'325 + 676 = 1001'} size={60} />
      <Verdict x={900} y={514} ok start={L(6, 0.9)} size={46} />
      <Chip x={BX} y={650} start={L(7, 0.2)} size={50} color={VIO} border={VIO}>many big divisors? Try a size check</Chip>
    </>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const { L } = mk(scene);
  return (
    <>
      {/* E */}
      <TrapHead x={140} y={150} letter="E" val="77" start={L(0, 0.05)} end={L(4, 0)} />
      <Eq x={140} y={250} start={L(0, 0.45)} end={L(4, 0)} tex={'x = 4 = 2^{2} \\quad y = 9 = 3^{2}'} size={50} />
      <Eq x={140} y={310} start={L(0, 0.8)} end={L(4, 0)} tex={'308 + 693 = 1001'} size={50} />
      <Eq x={140} y={385} start={L(1, 0.1)} end={L(4, 0)} tex={`\\text{lcm} = 77 ${T} 36 =`} size={50} />
      <Factors x={140} y={450} toks={['7', '×', '11', '×', '6', '×', '6']} colors={[RED, undefined, RED, undefined, undefined, undefined, undefined]} pitch={90} size={56} start={L(1, 0.35)} end={L(4, 0)} arcs={[{ a: 4, b: 6, start: L(1, 0.6) }]} />
      <Tx x={140} y={580} start={L(1, 0.7)} end={L(4, 0)} size={48} color={RED} w={800}>7 and 11 have no partner</Tx>
      {/* B and C */}
      <TrapHead x={1000} y={160} letter="B" val="7" start={L(2, 0.05)} />
      <TrapHead x={1380} y={160} letter="C" val="11" start={L(2, 0.35)} />
      <Eq x={1000} y={270} start={L(2, 0.5)} tex={'7 < 13'} size={56} />
      <Eq x={1380} y={270} start={L(2, 0.7)} tex={'11 < 13'} size={56} />
      <Chip x={1000} y={360} start={L(2, 0.85)} size={48} color={RED} border={RED}>smaller than one that works</Chip>
      {/* A */}
      <TrapHead x={1000} y={470} letter="A" val="1" start={L(3, 0.05)} />
      <Tx x={1000} y={570} start={L(3, 0.3)} size={48} color={RED} w={900}>wrong idea: a and b share nothing</Tx>
      <Eq x={1000} y={640} start={L(3, 0.55)} tex={`169 = \\boxed{13} ${T} 13`} size={50} />
      <Eq x={1000} y={725} start={L(3, 0.7)} tex={`832 = \\boxed{13} ${T} 64`} size={50} />
      {/* forgot the square clue */}
      <Tx x={140} y={190} start={L(4, 0.05)} size={52} color={MUT} w={800}>forget the square clue:</Tx>
      <Eq x={140} y={290} start={L(4, 0.35)} tex={'143 + 858 = 1001'} size={54} />
      <Eq x={140} y={380} start={L(4, 0.6)} tex={'\\gcd = 143 \\quad \\text{lcm} = 858'} size={54} />
      <Chip x={140} y={490} start={L(4, 0.8)} size={48} color={RED} border={RED}>858 is not a square</Chip>
    </>
  );
};

export const Variant: SceneComponent = () => <QCard x={140} y={230} w={1640} size={60} text={VARIANT_Q} start={-30} />;

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={140} y={140} w={1640} size={50} text={VARIANT_Q} start={-30} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 620px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={620} tick={TICK} />
    </div>
  </>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, se } = mk(scene);
  const e2 = L(2, 0);
  const e3 = L(3, 0);
  void f;
  return (
    <>
      <PChip x={cx(0)} y={220} p="3" start={L(0, 0.1)} />
      <PChip x={cx(1)} y={220} p="5" start={L(0, 0.2)} />
      <PChip x={cx(2)} y={220} p="17" start={L(0, 0.3)} end={e2} />
      <Eq x={BX} y={380} start={L(0, 0.5)} end={L(1, 0.3)} tex={`255 = {\\color{${P7}}3} ${T} {\\color{${P11}}5} ${T} {\\color{${P13}}17}`} size={64} />
      {/* L1: g with a 17 */}
      <Ladder x={1260} start={L(1, 0.15)} end={e2} vals={['255', '85', '51', '17']} sums={['1', '3', '5', '15']} strikes={[L(1, 0.6), L(1, 0.65), L(1, 0.7), L(1, 0.75)]} />
      <Tx x={1420} y={150} start={L(1, 0.15)} end={e2} size={36} color={MUT} w={400}>x + y</Tx>
      <Cells x={BX} y={520} cw={60} segs={[[15]]} start={L(1, 0.3)} end={e2} tag="x + y = 15" />
      <Tile x={BX} y={466} cw={60} n={17} room={15} start={L(1, 0.55)} end={e2} label="17" />
      {/* L2-L5 */}
      <Eq x={1300} y={130} start={e2 + 6} tex={`15 ${T} 17`} size={56} />
      <Slot x={cx(0) - 40} y={340} start={L(2, 0.5)} fill={L(3, 0.55)} fillText="3" />
      <Slot x={cx(1) - 40} y={340} start={L(2, 0.5)} fill={L(3, 0.25)} fillText="5" />
      <Cells x={BX} y={520} cw={60} segs={[[17]]} start={e2 + 12} end={e3} tag="x + y = 17" />
      <Cells x={BX} y={520} cw={60} segs={[[5, 'x = 5'], [12, 'y = 12']]} start={e3} split={e3} tag="x + y = 17" />
      <Eq x={1260} y={540} start={L(3, 0.45)} tex={`12 = 3 ${T} 4`} size={52} />
      <Eq x={760} y={250} start={L(4, 0.1)} tex={`15 ${T} 5 ${T} 12 = 900 = 30 ${T} 30`} size={54} />
      <Eq x={760} y={330} start={L(4, 0.6)} tex={'a = 75, \\; b = 180'} size={46} color={MUT} />
      <Burst x={1500} y={760} start={L(5, 0.8)} seed={15} />
      <Badge x={1260} y={680} start={L(5, 0.8)} chimeStart={se(5)}>gcd = 15</Badge>
      <span style={{ display: 'none' }}><Cross /><Chip x={0} y={0} start={0}>.</Chip></span>
    </>
  );
};

export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L } = mk(scene);
  return (
    <>
      <Eq x={BX} y={190} start={L(0, 0.1)} tex={`a = ${g} ${T} ${gx}`} size={60} />
      <Eq x={BX} y={290} start={L(0, 0.35)} tex={`b = ${g} ${T} ${gy}`} size={60} />
      <Eq x={BX} y={390} start={L(0, 0.65)} tex={`\\text{lcm} = ${g} ${T} ${gx} ${T} ${gy}`} size={60} box edge={GRN} />
      <PChip x={BX} y={560} p="p" start={L(1, 0.15)} color={GRN} />
      <Slot x={BX + 260} y={556} start={L(1, 0.25)} fill={L(1, 0.5)} fillText="p" />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: F(f, L(1, 0.4), 12) }}>
        <path d="M310 600 Q 380 680 440 620" stroke={GRN} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M1090 230 L1090 640 M1060 610 L1090 650 L1120 610" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Ladder x={1160} start={L(1, 0.5)} vals={['1001', '143', '91', '77', '13']} strikes={[]} />
      <Tx x={1340} y={200} start={L(1, 0.7)} size={40} color={VIO} w={500}>test the big divisors first</Tx>
      <SignOff start={L(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
