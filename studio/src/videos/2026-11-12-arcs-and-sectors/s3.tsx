import { useCurrentFrame } from 'remotion';
import { Countdown } from '../../lib/PauseCard';
import { ease, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AngleArc, BLUE_FILL, CHEESE, CUT, Chip, Clock, F, Ln, PT, Sh, Slice, TexChip, arcD, lerp, pul, sectorD, wd } from './geo';
import { AMB, BLU, Chime, Chips, Eq, GRN, Lbl, Say, Tag, TICK, VIO, tG, tR, tT, tU, type ChipState } from './parts';

// =====================================================================================
// Figure 4: the pizza slice (tip down, symmetric about the vertical), r = 9 at 45 px/unit
const K4 = 45;
const R4 = 9 * K4;
const SA0 = 50;
const SA1 = 130;

const SliceFig: React.FC<{ c: Pt; f: number; draw?: number; fill?: string; fo?: number; label?: number; rflash?: number; arcGlow?: number; ang?: number; nine?: [number, number] }> = ({ c, f, draw = 1, fill = CHEESE, fo = 1, label = 1, rflash = 0, arcGlow = 0, ang = 1, nine = [0, 0] }) => {
  void f;
  return (
    <>
      <Slice c={c} R={R4} a0={SA0} a1={SA1} fill={fill} fo={fo} ro={draw} rc={VIO} rw={8 + 8 * rflash} ao={1} ap={draw} aw={9 + 7 * arcGlow} />
      <Lbl p={[PT(c, R4 / 2, SA1)[0] - 95, PT(c, R4 / 2, SA1)[1] - 6]} text="9 in" size={54} color={VIO} o={label} />
      <AngleArc c={c} R={95} a0={SA0} a1={SA1} o={ang} text="80°" lr={150} size={52} />
      <Lbl p={[PT(c, R4 / 2, SA1)[0] - 40, PT(c, R4 / 2, SA1)[1]]} text="9" size={54} color={VIO} o={nine[0]} />
      <Lbl p={[PT(c, R4 / 2, SA0)[0] + 40, PT(c, R4 / 2, SA0)[1]]} text="9" size={54} color={VIO} o={nine[1]} />
    </>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c: Pt = [560, 735];
  const d = F(f, 4, 40);
  const tLab = wd(scene, 0, 'radius nine');
  const tAng = wd(scene, 0, 'eighty');
  const tq = at(scene, 1, 0.05);
  return (
    <>
      <Stage>
        <Slice c={c} R={R4} a0={SA0} a1={SA1} fill={CHEESE} fo={d} ro={d} rc={VIO} rw={8} ao={1} ap={d} aw={9} />
        <Lbl p={[PT(c, R4 / 2, SA1)[0] - 95, PT(c, R4 / 2, SA1)[1] - 6]} text="9 in" size={54} color={VIO} o={F(f, tLab, 10)} />
        <AngleArc c={c} R={95} a0={SA0} a1={SA1} o={F(f, tAng, 10)} text="80°" lr={150} size={52} />
        <Lbl p={[c[0], c[1] - 235]} text="area?" size={58} color={BLU} o={F(f, tq, 10)} pill />
        <Lbl p={[c[0], c[1] - R4 - 50]} text="perimeter?" size={58} color={C.ink} o={F(f, tq + 14, 10)} pill />
      </Stage>
      <Say x={1000} y={200} start={at(scene, 0, 0.05)} size={64} weight={900} w={850}>A pizza slice</Say>
      <Say x={1000} y={300} start={tLab} size={60} w={850}>
        radius <span style={{ color: VIO }}>9 inches</span>
      </Say>
      <Say x={1000} y={400} start={tAng} size={60} w={850}>
        tip angle <span style={{ color: AMB }}>80°</span>
      </Say>
      <Say x={1000} y={540} start={tq} size={66} weight={900} w={850} color={BLU}>Area?</Say>
      <Say x={1000} y={640} start={tq + 14} size={66} weight={900} w={850}>Perimeter?</Say>
    </>
  );
};

const SansChip: React.FC<{ x: number; y: number; bg: string; start: number; out?: number; children: React.ReactNode }> = ({ x, y, bg, start, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, background: bg, color: '#fff', borderRadius: 999, padding: '6px 30px 8px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.15)' }}>{children}</div>;
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c: Pt = [470, 735];
  const IC: Pt = [1730, 340];
  const IR = 130;
  const RX = 830;
  const t0 = wd(scene, 0, 'Eighty over');
  const t0b = wd(scene, 0, 'Divide both');
  const tPi = at(scene, 1, 0.3);
  const tMul = at(scene, 2, 0.05);
  const t81 = wd(scene, 2, 'eighty-one divided');
  const tTim = wd(scene, 2, 'times two');
  const tAns = wd(scene, 2, 'Eighteen pi square');
  const tCr = at(scene, 3, 0.3);
  const tFour = at(scene, 4, 0.05);
  const tCut = at(scene, 5, 0.05);
  const tRev = wd(scene, 5, 'The perimeter');
  const aEnd = at(scene, 2, 0.93);
  const pEnd = at(scene, 5, 0.94);
  const phaseB = at(scene, 3, 0.0);
  const rowsOut = phaseB;
  const inset = F(f, at(scene, 1, 0.1), 12);
  const insetBlue = inset * (1 - F(f, phaseB, 10));
  const insetGreen = F(f, tCr, 12);
  const fl = pul(f, tCut, 14) + pul(f, tCut + 18, 14);
  const areaFill = F(f, tAns, 14);
  const crustLab = F(f, tFour, 10);
  return (
    <>
      <Chime at={aEnd} />
      <Chime at={pEnd} />
      <Stage>
        <Slice c={c} R={R4} a0={SA0} a1={SA1} fill={BLUE_FILL} fo={areaFill} ro={0} ao={0} />
        <Slice c={c} R={R4} a0={SA0} a1={SA1} fill={CHEESE} fo={1 - areaFill} ro={1} rc={VIO} rw={8 + 8 * Math.min(1, fl)} ao={1} aw={9 + 6 * crustLab} />
        <Lbl p={[PT(c, R4 / 2, SA1)[0] - 95, PT(c, R4 / 2, SA1)[1] - 6]} text="9 in" size={54} color={VIO} o={1 - F(f, tCut, 8)} />
        <AngleArc c={c} R={95} a0={SA0} a1={SA1} text="80°" lr={150} size={52} />
        <Lbl p={[PT(c, R4 / 2, SA1)[0] - 50, PT(c, R4 / 2, SA1)[1] + 36]} text="9" size={56} color={VIO} o={F(f, tCut + 4, 10)} />
        <Lbl p={[PT(c, R4 / 2, SA0)[0] + 50, PT(c, R4 / 2, SA0)[1] + 36]} text="9" size={56} color={VIO} o={F(f, tCut + 14, 10)} />
        {/* whole pizza inset */}
        <circle cx={IC[0]} cy={IC[1]} r={IR} fill={BLUE_FILL} opacity={0.75 * insetBlue} />
        <circle cx={IC[0]} cy={IC[1]} r={IR} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="12 10" opacity={0.4 * inset} />
        <circle cx={IC[0]} cy={IC[1]} r={IR} fill="none" stroke={GRN} strokeWidth={12} opacity={insetGreen} />
      </Stage>
      <Say x={IC[0] - 150} y={IC[1] + IR + 20} start={at(scene, 1, 0.1)} w={300} align="center" size={40} weight={800} color={C.muted}>whole pizza</Say>
      {/* chips on the slice */}
      <SansChip x={c[0]} y={c[1] - 250} bg={BLU} start={0} out={tAns}>area?</SansChip>
      <SansChip x={c[0]} y={c[1] - R4 - 45} bg={C.ink} start={0} out={tRev}>perimeter?</SansChip>
      <TexChip x={c[0]} y={c[1] - 250} bg={BLU} tex="18\pi\ \text{in}^2" start={tAns} size={56} />
      <TexChip x={c[0] - 250} y={c[1] - R4 + 70} bg="#fff" tex={`${tG('4\\pi')}`} start={tFour} size={56} />
      <TexChip x={c[0]} y={c[1] - R4 - 45} bg={C.green} tex="18 + 4\pi\ \text{in}" start={tRev} size={56} />
      {/* rows */}
      <Eq x={RX} y={120} start={t0} size={52} tex={`\\dfrac{${tT('80')}}{360} = \\dfrac{${tT('80')}\\div 40}{360\\div 40} = \\dfrac29`.replace('\\dfrac29', '\\dfrac29')} />
      <Eq x={RX} y={285} start={tPi} out={rowsOut} size={56} tex={`\\pi\\cdot ${tR('9')}^2 = 81\\pi`} />
      <Eq x={RX} y={385} start={tMul} out={rowsOut} size={56} tex={`\\dfrac29\\cdot 81\\pi`} />
      <Eq x={RX} y={545} start={t81} out={rowsOut} size={56} tex={`81\\div 9 = 9,\\qquad 9\\times 2 = 18`} />
      <Eq x={RX} y={640} start={tTim + 20} out={rowsOut} size={64} tex={`= ${tU('18\\pi')}`} />
      <Eq x={RX} y={285} start={at(scene, 3, 0.3)} size={56} tex={`2\\pi\\cdot ${tR('9')} = ${tG('18\\pi')}`} />
      <Eq x={RX} y={395} start={tFour} size={56} tex={`\\dfrac29\\cdot 18\\pi = ${tG('4\\pi')}`} />
      <Eq x={RX} y={560} start={tCut + 40} size={62} tex={`${tG('4\\pi')} + ${tR('9')} + ${tR('9')} = 18 + ${tG('4\\pi')}`} />
    </>
  );
};
void [SliceFig, lerp, sectorD, arcD, Sh, Ln, Chip, ease, pop, Tag, GRN];

// =====================================================================================
// Figure 5: the clock, 46 px per unit, face on the left
const CC: Pt = [480, 420];
const S5 = 46;
const R6 = 6 * S5;
const minAt = (p: number) => 90 - 120 * p;
const hourAt = (p: number) => -10 * p;
const CHOICES = ['2π', '4π', '12π', '18π', '36π'];

const ClockFig: React.FC<{ p: number; sector?: number; sectorScale?: number; arcGlow?: number; label6?: number; fullDisk?: number; ghost?: number; half?: number; wedge20?: number; angArc?: number; minPulse?: number }> = ({ p, sector = 1, sectorScale = 1, arcGlow = 0, label6 = 0, fullDisk = 0, ghost, half = 0, wedge20 = 0, angArc = 0, minPulse = 0 }) => {
  const m = minAt(p);
  return (
    <>
      <Clock c={CC} S={S5} minA={m} hourA={hourAt(p)} numSize={40} ghostMin={ghost} />
      {fullDisk > 0 && <circle cx={CC[0]} cy={CC[1]} r={R6} fill={BLUE_FILL} opacity={0.55 * fullDisk} />}
      {half > 0 && <path d={sectorD(CC, R6, -90, 90)} fill={BLU} opacity={0.35 * half} />}
      {p > 0 && sector > 0 && <path d={sectorD(CC, R6, m, 90)} fill={BLUE_FILL} opacity={0.9 * sector} transform={`translate(${CC[0]} ${CC[1]}) scale(${sectorScale}) translate(${-CC[0]} ${-CC[1]})`} />}
      <Ln a={CC} b={PT(CC, R6, 90)} color={VIO} w={8} o={p > 0 ? 0.0 : 0} />
      <Clock c={CC} S={S5} minA={m} hourA={hourAt(p)} numSize={0} rimO={0} />
      {minPulse > 0 && <Ln a={CC} b={PT(CC, R6, m)} color={VIO} w={12 + 14 * minPulse} o={0.7} />}
      <Sh d={arcD(CC, R6, m, 90)} stroke={GRN} w={14} o={arcGlow} />
      {wedge20 > 0 && <path d={sectorD(CC, R6, 70, 90)} fill={AMB} opacity={0.55 * wedge20} />}
      <AngleArc c={CC} R={100} a0={-30} a1={90} o={angArc} text="120°" lr={175} size={52} />
      <Lbl p={PT(PT(CC, 200, m), 52, m - 90)} text="6 cm" size={50} color={VIO} o={label6} />
    </>
  );
};

const chipsRow = (starts: number[], states: Partial<ChipState>[] = []): ChipState[] => CHOICES.map((label, i) => ({ label, start: starts[i], ...states[i] }));

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t6 = wd(scene, 0, 'six centimeters');
  const tSw = at(scene, 1, 0.38);
  const p = ease(f, tSw, 64);
  const t320 = at(scene, 1, 0.55);
  const tCh = [0.3, 0.45, 0.6, 0.72, 0.85].map((t) => at(scene, 2, t));
  return (
    <>
      <Stage>
        <ClockFig p={p} label6={F(f, t6, 10)} />
      </Stage>
      <Say x={940} y={125} start={at(scene, 0, 0.1)} size={62} weight={900} w={940}>
        Minute hand: <span style={{ color: VIO }}>6 cm</span>
      </Say>
      <Chip x={940} y={250} bg={C.ink} size={56} o={F(f, wd(scene, 1, 'three o'), 10)}>3:00</Chip>
      <Say x={1105} y={248} start={wd(scene, 1, 'three o')} size={60} w={100}>→</Say>
      <Chip x={1190} y={250} bg={C.ink} size={56} o={F(f, t320, 10)}>3:20</Chip>
      <Say x={940} y={380} start={at(scene, 1, 0.5)} size={64} weight={900} w={900} color={BLU}>Area swept?</Say>
      <Chips x={930} y={500} items={chipsRow(tCh)} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <ClockFig p={1} label6={1} />
    </Stage>
    <Say x={930} y={120} start={0} size={58} weight={900} w={950}>
      Area swept from 3:00 to 3:20?
    </Say>
    <Chips x={930} y={250} items={chipsRow([0, 0, 0, 0, 0])} />
    <Countdown scene={scene} seconds={5} x={1400} y={650} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tR_ = wd(scene, 1, 'The hand is');
  const r3a = wd(scene, 2, 'Twenty of');
  const r3b = wd(scene, 2, 'One third of');
  const r3out = at(scene, 3, 0.0);
  const t4 = wd(scene, 3, 'pi times six');
  const rev = wd(scene, 4, 'twelve pi');
  const t6 = at(scene, 5, 0.0);
  const t7 = at(scene, 6, 0.0);
  const t7b = wd(scene, 6, 'One third of it');
  const t8 = at(scene, 7, 0.0);
  const wd45 = wd(scene, 5, 'Eighteen pi');
  const sectorScale = 1 + 0.07 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - rev) / 18)) * Math.PI));
  const half = pul(f, wd45, 36);
  const states: Partial<ChipState>[] = [
    { dim: t8 },
    { dim: t7 },
    { right: rev },
    { dim: wd45 },
    { dim: at(scene, 5, 0.1) },
  ];
  return (
    <>
      <Chime at={at(scene, 4, 0.92)} />
      <Stage>
        <ClockFig
          p={1}
          sectorScale={sectorScale}
          arcGlow={F(f, t7b, 12) * (1 - F(f, t8, 10))}
          label6={F(f, tR_, 10)}
          fullDisk={F(f, t4, 12) * (1 - F(f, t6, 10))}
          half={half}
          wedge20={F(f, wd(scene, 7, 'treats'), 12)}
          angArc={F(f, r3b + 40, 12) * (1 - F(f, r3out, 8))}
          minPulse={pul(f, tR_, 24)}
        />
      </Stage>
      <Tag x={940} y={110} start={at(scene, 0, 0.3)} color={BLU} size={46}>sector → area</Tag>
      <Eq x={940} y={190} start={tR_} size={60} tex={`${tR('r')} = ${tR('6')}`} />
      <Eq x={940} y={290} start={r3a} out={r3out} size={52} tex={`\\dfrac{20}{60} = \\dfrac13`} />
      <Eq x={940} y={455} start={r3b} out={r3out} size={52} tex={`\\dfrac13\\cdot ${tT('360^\\circ')} = ${tT('120^\\circ')}`} />
      <Eq x={940} y={290} start={t4} out={t7} size={56} tex={`\\pi\\cdot ${tR('6')}^2 = 36\\pi`} />
      <Eq x={940} y={455} start={rev} out={t7} size={60} tex={`\\dfrac13\\cdot 36\\pi = ${tU('12\\pi')}`} />
      <Eq x={940} y={290} start={t7 + 6} out={t8} size={56} tex={`2\\pi\\cdot ${tR('6')} = ${tG('12\\pi')}`} />
      <Eq x={940} y={455} start={t7b} out={t8} size={56} tex={`\\dfrac13\\cdot ${tG('12\\pi')} = ${tG('4\\pi')}`} />
      <Eq x={940} y={290} start={t8 + 10} size={56} tex={`\\dfrac{20}{360}\\cdot 36\\pi = 2\\pi`} />
      <Chips x={930} y={590} items={chipsRow([0, 0, 0, 0, 0], states)} tags={{ 1: { text: 'arc = length', start: t7b + 14 }, 3: { text: 'half turn', start: wd45 }, 4: { text: 'whole circle', start: t6 + 4, dy: 40 } }} />
      <Say x={930} y={728} start={t8 + 20} size={40} weight={900} w={500} color={C.red}>20 min ≠ 20°</Say>
    </>
  );
};
void [CHEESE, CUT, Lbl];
