import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, Ans, BLU, Chime, Chips, Eq, F, FRow, Fly, GRN, GRY, Mk, RED, Ring, Say, Tag, TICK, Tick, VIO, fcx, fx, pulse, tB, tE, tG, tR, tX, tY, type ChipState, type FT, type Hop, type RingTag } from './parts';

// =====================================================================================
// Example 3: the tower of sevens
const Q3: React.FC<{ t: number[] }> = ({ t }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 580, top: 215, ...fadeUp(f, t[0], 12) }}>
        <Tex tex={tB('7')} size={250} />
      </div>
      <div style={{ position: 'absolute', left: 730, top: 105, ...fadeUp(f, t[1], 14) }}>
        <Tex tex={`${tE('7')}^{${tE('7')}}`} size={170} />
      </div>
      <div style={{ position: 'absolute', left: 580, top: 545, fontSize: 64, fontWeight: 900, ...fadeUp(f, t[2], 12) }}>
        <span style={{ color: GRN }}>units digit</span> = ?
      </div>
    </>
  );
};
const CH3 = ['1', '3', '5', '7', '9'];

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = F(f, at(scene, 1, 0.5), 12);
  return (
    <>
      <Q3 t={[at(scene, 0, 0.6), at(scene, 0, 0.78), at(scene, 0, 0.35)]} />
      <Stage>
        <g opacity={b}>
          <path d="M 740 330 Q 740 360 770 360 L 850 360 Q 880 360 880 330" fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" />
        </g>
      </Stage>
      <Say x={730} y={375} w={800} start={at(scene, 1, 0.5)} size={46} color={AMB} weight={900}>
        itself a giant number
      </Say>
      <Chips x={460} y={650} items={CH3.map((label, i) => ({ label, start: at(scene, 2, 0.3 + i * 0.1) }))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Q3 t={[-30, -30, -30]} />
    <Stage>
      <path d="M 740 330 Q 740 360 770 360 L 850 360 Q 880 360 880 330" fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" />
    </Stage>
    <Say x={730} y={375} w={800} start={-30} size={46} color={AMB} weight={900}>
      itself a giant number
    </Say>
    <Chips x={460} y={650} items={CH3.map((label) => ({ label, start: -30 }))} />
    <Countdown scene={scene} seconds={5} x={1480} y={620} tick={TICK} />
  </>
);

// =====================================================================================
const RC: [number, number] = [1380, 430];
const BC: [number, number] = [720, 520];
const TS = 64;
const topToks = (rem: boolean): FT[] => [
  { tex: '7', color: AMB },
  { tex: '7', color: AMB, sz: 0.62, dy: -TS * 0.3, w: TS * 0.34 },
  { tex: '\\div', w: TS * 1.25 },
  { tex: '4', color: BLU },
  { tex: '\\to', w: TS * 1.5 },
  { tex: '\\text{remainder?}', w: TS * 6, show: rem ? 1 : 0 },
];

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const tags: RingTag[] = [
    { text: 'R 1', o: 1 },
    { text: 'R 2', o: 1 },
    { text: 'R 3', o: 1 },
    { text: 'R 0', o: 1, red: true },
  ];
  const l7 = w(7, 0);
  const l5 = w(4, 0);
  const l8 = w(8, 0);
  const top = topToks(true);
  const expX = fcx(100, TS, top, 1);
  const hopT = w(8, 0.12);
  const hops: Hop[] = [
    { t: hopT, spot: 0 },
    { t: hopT + 7, spot: 1 },
    { t: hopT + 14, spot: 2 },
  ];
  const ansT = w(8, 0.9);
  const bshow = [F(f, w(2, 0.22), 8), F(f, w(2, 0.5), 8)];
  const pz = (t: number) => pulse(f, w(6, t), w(6, t) + 12);
  const bglow = [Math.max(pz(0.3), pz(0.62)), Math.max(pz(0.46), pz(0.78))];
  const bflash = Math.max(pulse(f, w(3, 0.55), w(3, 0.55) + 14), pulse(f, w(2, 0.9), w(2, 0.9) + 12));
  const cs: ChipState[] = CH3.map((label, i) => ({
    label,
    start: w(9, 0.0),
    right: i === 1 ? -30 : undefined,
    dim: i === 0 ? w(9, 0.5) : i === 3 ? w(10, 0.35) : i === 4 ? w(10, 0.75) : i === 2 ? w(11, 0.45) : undefined,
  }));
  const oddHi = pulse(f, w(7, 0.35), w(7, 0.8));
  const bDim = 1 - 0.6 * F(f, l8, 10);
  const row = (i: number, y: number, tex: string, t: number, out?: number) => <Eq key={i} x={100} y={y} start={t} out={out} size={52} tex={tex} />;
  return (
    <>
      <Chime at={w(8, 0.97)} />
      <Tick at={hopT} volume={0.25} />
      <Tick at={hopT + 7} volume={0.25} />
      <Tick at={hopT + 14} volume={0.25} />
      <Stage>
        <Ring cx={RC[0]} cy={RC[1]} digits={[7, 9, 3, 1]} lab={1} tags={tags} hops={f >= hopT ? hops : undefined} big={{ spot: 2, t: hopT + 16 }} flash={pulse(f, w(11, 0.55), w(11, 0.55) + 22)} />
        {/* the small blue ring: remainders of powers of 7 */}
        <Ring cx={BC[0]} cy={BC[1]} k={130 / 210} n={2} digits={[3, 1]} show={bshow} color={BLU} spotR={89} fontScale={1.31} glow={bglow} flash={bflash} arr={F(f, w(1, 0.55), 10)} o={F(f, w(1, 0.55), 10) * bDim} />
        {oddHi > 0.01 && <rect x={expX - 30} y={118} width={60} height={72} rx={14} fill="none" stroke={AMB} strokeWidth={4 + 8 * oddHi} opacity={oddHi} />}
      </Stage>
      <FRow x={100} y={125} size={TS} toks={top.map((t, i) => (i === 5 ? { ...t, show: F(f, w(0, 0.5), 10) } : { ...t, show: F(f, w(0, 0.05 + i * 0.04), 10) }))} />
      <Tag x={470} y={222} start={w(1, 0.5)} color={VIO} size={44}>
        remainder cycle
      </Tag>
      <Say x={BC[0]} y={BC[1] - 40} w={190} align="center" start={w(1, 0.6)} size={36} color={GRY} weight={800}>
        powers of 7 ÷ 4
      </Say>
      {row(0, 310, `7 \\div ${tR('4')} \\to \\text{R } ${tR('3')}`, w(2, 0.08), l5)}
      {row(1, 385, `49 \\div ${tR('4')} \\to \\text{R } ${tR('1')}`, w(2, 0.32), l5)}
      {row(2, 460, `343 \\div ${tR('4')} \\to \\text{R } ${tR('3')}`, w(2, 0.62), l5)}
      {row(3, 535, `2401 \\div ${tR('4')} \\to \\text{R } ${tR('1')}`, w(3, 0.15), l5)}
      <Eq x={100} y={310} start={w(4, 0.2)} out={l7} size={52} tex={`49 = ${tY('48')} + 1`} />
      <Tag x={100} y={385} start={w(4, 0.45)} out={l7} color={GRY} size={36}>
        multiple of 4
      </Tag>
      <Eq x={100} y={455} start={w(4, 0.7)} out={l7} size={48} tex={`${tY('48 \\times 7')} + 1 \\times 7`} />
      <Tag x={100} y={525} start={w(4, 0.8)} out={l7} color={GRY} size={36}>
        still a multiple of 4
      </Tag>
      <Eq x={100} y={600} start={w(5, 0.25)} out={l7} size={48} tex={`1 \\times 7 = 7 \\to \\text{R } ${tR('3')}`} />
      <Tag x={380} y={742} start={w(6, 0.85)} out={l8} color={BLU} size={38} center>
        odd power → 3
      </Tag>
      <Tag x={760} y={742} start={w(6, 0.93)} out={l8} color={BLU} size={38} center>
        even power → 1
      </Tag>
      {/* L7 odd + R 3 chip under the exponent */}
      <Tag x={expX + 30} y={234} start={w(7, 0.3)} out={l8} color={AMB} size={36} center>
        odd
      </Tag>
      <Tag x={expX + 150} y={234} start={w(7, 0.65)} out={l8 + 6} color={BLU} size={40} center>
        R 3
      </Tag>
      <Fly from={[expX + 150, 234]} to={[RC[0], RC[1] + 210]} t0={l8} d={22} text="R 3" color={BLU} size={44} />
      {/* L8 reveal card on the tower */}
      <div style={{ position: 'absolute', left: 100, top: 330, width: 430, height: 250, background: C.card, borderRadius: 30, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', opacity: F(f, l8 + 6, 10), textAlign: 'center' }}>
        <div style={{ marginTop: 22 }}>
          <Tex tex={`${tB('7')}^{${tE('7^7')}}`} size={92} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, fontSize: 50, fontWeight: 900, marginTop: 6 }}>
          <span>
            <span style={{ color: GRN }}>units digit</span> =
          </span>
          <span style={{ position: 'relative', width: 70, height: 84 }}>
            <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: AMB, opacity: 1 - F(f, ansT, 6) }}>?</span>
            <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.green, fontSize: 76, opacity: F(f, ansT, 6), transform: `scale(${0.6 + 0.6 * ease(f, ansT, 12)})` }}>3</span>
          </span>
        </div>
      </div>
      <Ans x={RC[0]} y={RC[1]} value="3" start={ansT} size={190} />
      <Confetti x={RC[0]} y={RC[1]} start={ansT + 3} seed={11} />
      <Chips
        x={210}
        y={720}
        items={cs}
        tags={{
          0: { text: 'R 0 → 4th spot', start: w(9, 0.5), out: w(10, 0.0), color: GRY },
          3: { text: 'R 1', start: w(10, 0.35), out: w(11, 0.0), color: GRY },
          4: { text: 'R 2', start: w(10, 0.75), out: w(11, 0.0), color: GRY },
          2: { text: "never in 7, 9, 3, 1", start: w(11, 0.45), color: GRY },
        }}
      />
    </>
  );
};

// =====================================================================================
// Traps: the small 7-ring on the right, red cards on the left
const TC: [number, number] = [1490, 440];
const TK = 1.0;
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const o1 = w(2, 0);
  const o2 = w(4, 0);
  const hops: Hop[] = [
    { t: w(1, 0.4), spot: 3 },
    { t: w(3, 0.15), spot: 1 },
    { t: w(5, 0.5), spot: 1 },
  ];
  const hopsGate = f < w(1, 0.4) ? [] : f < w(2, 0.0) ? [hops[0]] : f < w(3, 0.15) ? [] : f < w(4, 0.0) ? [hops[1]] : f < w(5, 0.5) ? [] : [hops[2]];
  const ghost = Math.max(pulse(f, w(1, 0.02), w(1, 0.38)), 0) ;
  const ghost2 = pulse(f, w(3, 0.55), w(4, 0.0));
  const sz = 90;
  const big = (tex: string): FT => ({ tex, w: 0 });
  void big;
  const x17: FT[] = [
    { tex: '1', color: f > w(4, 0.4) ? '#c4c9d4' : C.ink, show: F(f, w(4, 0.25), 10) },
    { tex: '7', color: VIO, show: F(f, w(4, 0.25), 10) },
    { tex: '10', n: 1.2, color: AMB, sz: 0.62, dy: -150 * 0.3, w: 150 * 0.8, show: F(f, w(4, 0.25), 10) },
  ];
  const s2: FT[] = [
    { tex: '10 \\div 7', w: 4.3 * sz, color: C.red, strike: F(f, w(2, 0.62), 10), show: F(f, w(2, 0.4), 10) },
    { tex: '10 \\div 4', w: 4.3 * sz, color: GRN, show: F(f, w(2, 0.82), 10) },
  ];
  const tr1 = [`${tX('Trap 1')}`];
  void tr1;
  return (
    <>
      <Stage>
        <Ring cx={TC[0]} cy={TC[1]} k={TK} digits={[7, 9, 3, 1]} lab={1} hops={hopsGate} ghost={{ spot: f < w(2, 0) ? 0 : 2, o: Math.max(ghost, ghost2) }} />
      </Stage>
      {/* Trap 1 */}
      <Tag x={100} y={108} start={-30} out={o1} color={RED} size={50}>
        Trap 1: remainder zero
      </Tag>
      <Eq x={100} y={175} start={w(0, 0.35)} out={o1} size={150} tex={`${tB('7')}^{${tE('8')}}`} />
      <Eq x={100} y={375} start={w(0, 0.6)} out={o1} size={sz} tex={`${tE('8')} \\div ${tR('4')} \\to \\text{R } ${tR('0')}`} />
      <Eq x={100} y={515} start={w(1, 0.55)} out={o1} size={sz} tex={`${tB('7')}^{${tE('8')}} \\to ${tG('1')}`} />
      <Eq x={100} y={635} start={w(1, 0.75)} out={o1} size={sz} tex={`${tB('7')}^{${tE('4')}} \\to ${tG('1')}`} />
      <Mk x={640} y={540} ok start={w(1, 0.6)} out={o1} />
      {/* Trap 2 */}
      <Tag x={100} y={108} start={w(2, 0.05)} out={o2} color={RED} size={50}>
        Trap 2: dividing by the base
      </Tag>
      <Eq x={100} y={175} start={w(2, 0.15)} out={o2} size={150} tex={`${tB('7')}^{${tE('10')}}`} />
      <FRow x={100} y={375} size={sz} out={o2} toks={s2} />
      <Eq x={100} y={515} start={w(3, 0.15)} out={o2} size={sz} tex={`${tE('10')} \\div ${tR('4')} \\to \\text{R } ${tR('2')}`} />
      <Mk x={800} y={540} ok start={w(3, 0.3)} out={o2} />
      <Eq x={100} y={635} start={w(3, 0.5)} out={o2} size={sz} tex={`${tX('10 \\div 7 \\to \\text{R } 3')}`} />
      <Mk x={800} y={660} ok={false} start={w(3, 0.62)} out={o2} />
      <Tag x={870} y={660} start={w(3, 0.62)} out={o2} color={RED} size={42}>
        wrong spot!
      </Tag>
      {/* Trap 3 */}
      <Tag x={100} y={108} start={w(4, 0.05)} color={RED} size={50}>
        Trap 3: a big base
      </Tag>
      <FRow x={100} y={175} size={150} toks={x17} />
      <Tag x={100} y={400} start={w(4, 0.6)} color={VIO} size={52}>
        only the base&apos;s units digit
      </Tag>
      <FRow
        x={100}
        y={520}
        size={sz}
        toks={[
          { tex: '17', n: 2, color: VIO, show: F(f, w(5, 0.2), 10) },
          { tex: '2', color: AMB, sz: 0.62, dy: -sz * 0.3, w: sz * 0.34, show: F(f, w(5, 0.2), 10) },
          { tex: '=', w: sz * 1.4, show: F(f, w(5, 0.2), 10) },
          { tex: '28', n: 2, color: GRY, show: F(f, w(5, 0.2), 10) },
          { tex: '9', color: GRN, box: GRN, show: F(f, w(5, 0.2), 10) },
        ]}
      />
      <FRow
        x={100}
        y={640}
        size={sz}
        toks={[
          { tex: '7', color: VIO, show: F(f, w(5, 0.35), 10) },
          { tex: '2', color: AMB, sz: 0.62, dy: -sz * 0.3, w: sz * 0.34, show: F(f, w(5, 0.35), 10) },
          { tex: '=', w: sz * 1.4, show: F(f, w(5, 0.35), 10) },
          { tex: '4', color: GRY, show: F(f, w(5, 0.35), 10) },
          { tex: '9', color: GRN, box: GRN, show: F(f, w(5, 0.35), 10) },
        ]}
      />
      <Tag x={720} y={650} start={w(5, 0.7)} color={GRN} size={52}>
        use 7&apos;s cycle
      </Tag>
    </>
  );
};

// =====================================================================================
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = 230;
  const box = ease(f, at(scene, 0, 0.55), 12);
  return (
    <>
      <Stage>
        <rect x={150 + 2 * 0.605 * S - 8} y={262} width={2 * 0.605 * S + 16} height={S * 0.95} rx={30} fill="none" stroke={AMB} strokeWidth={8} opacity={box} strokeDasharray={box < 1 ? '20 12' : undefined} />
      </Stage>
      <FRow x={150} y={240} size={S} toks={[{ tex: '20', n: 2, color: AMB, show: F(f, at(scene, 0, 0.2), 12) }, { tex: '26', n: 2, color: AMB, show: F(f, at(scene, 0, 0.2), 12) }]} />
      <Tag x={160} y={560} start={at(scene, 0, 0.7)} color={C.ink} size={44}>
        last two digits only
      </Tag>
      <Tag x={900} y={200} start={at(scene, 1, 0.15)} color={BLU} size={52}>
        100 is a multiple of 4
      </Tag>
      <Eq x={900} y={330} start={at(scene, 1, 0.55)} size={100} tex={`${tE('2026')} \\to ${tE('26')}`} />
      <Say x={900} y={480} w={900} start={at(scene, 1, 0.8)} size={58} color={BLU} weight={900}>
        same remainder
      </Say>
    </>
  );
};

// =====================================================================================
const SC: [number, number] = [1400, 425];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const tags: RingTag[] = [
    { text: 'R 1', o: g(0, 0.55) },
    { text: 'R 2', o: g(0, 0.62) },
    { text: 'R 3', o: g(0, 0.69) },
    { text: 'R 0', o: g(0, 0.76), red: true },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 690, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <Ring cx={SC[0]} cy={SC[1]} k={0.85} digits={[7, 9, 3, 1]} lab={1} tags={tags} />
      </Stage>
      <Eq x={110} y={170} start={at(scene, 0, 0.0)} size={82} tex={`\\text{units digit of } ${tB('a')}^{${tE('n')} + 4}`} />
      <Eq x={110} y={285} start={at(scene, 0, 0.12)} size={82} tex={`= \\text{units digit of } ${tB('a')}^{${tE('n')}}`} />
      <Tag x={110} y={450} start={at(scene, 0, 0.35)} color={BLU} size={48}>
        n ÷ 4 → remainder picks the spot
      </Tag>
      <Tag x={110} y={560} start={at(scene, 0, 0.7)} color={RED} size={48} outline>
        R 0 = last spot
      </Tag>
      <Tag x={100} y={745} start={at(scene, 1, 0.2)} color={VIO} size={40}>
        2<sup style={{ fontSize: '0.6em' }}>2026</sup>: cycle of 4
      </Tag>
      <Tag x={568} y={745} start={at(scene, 1, 0.45)} color={GRN} size={40}>
        Giant sum: groups of 4 end in 0
      </Tag>
      <Tag x={1309} y={745} start={at(scene, 1, 0.7)} color={BLU} size={40}>
        Tower: remainder cycle
      </Tag>
      <SignOff start={at(scene, 2, 0.6)} text="See you at the next formula!" />
    </>
  );
};
void [Chime, fx];
