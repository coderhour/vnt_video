import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AngleArc, BLUE_FILL, CHEESE, CUT, F, Ln, PT, Sh, Slice, Stamp, arcD, pul, sectorD, wd } from './geo';
import { AMB, BLU, Chime, Eq, GRN, Lbl, Mk, Tag, VIO, tG, tT, tU } from './parts';

const c: Pt = [560, 450];
const R = 310;
const K = range(8);

/** The 8-slice pizza: tints per slice (blue fill), crust arcs (green), cuts drawn one by one from `cutStart`. */
const Pizza8: React.FC<{ f: number; cutStart: number; blue?: number[]; blueO?: number; crust?: [number, number, number][]; cutsO?: number; rimO?: number }> = ({ f, cutStart, blue = [], blueO = 1, crust = [], cutsO = 1, rimO = 1 }) => (
  <>
    <circle cx={c[0]} cy={c[1]} r={R} fill={CHEESE} opacity={F(f, 0, 14)} />
    {blue.map((k) => (
      <path key={k} d={sectorD(c, R, 45 * k, 45 * k + 45)} fill={BLUE_FILL} opacity={blueO} />
    ))}
    {K.map((k) => (
      <Ln key={k} a={c} b={PT(c, R, 45 * k)} color={CUT} w={4} p={F(f, cutStart + k * 7, 7)} o={cutsO} />
    ))}
    <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke={CUT} strokeWidth={7} opacity={F(f, 0, 14) * rimO} />
    {crust.map(([a0, a1, p], i) => (
      <Sh key={i} d={arcD(c, R, a0, a1)} stroke={GRN} w={15} o={p} />
    ))}
  </>
);

// =====================================================================================
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut0 = at(scene, 0, 0.3);
  const t1 = at(scene, 1, 0.02);
  const t2 = wd(scene, 1, 'It lands');
  const tFlash = wd(scene, 1, 'So all eight');
  const ang = 45 * ease(f, t1, 35) + 45 * ease(f, t2, 35);
  const ghostO = F(f, t1, 6) * (1 - F(f, tFlash, 10));
  const fl = pul(f, tFlash, 26);
  const tCheese = wd(scene, 2, 'one eighth of the cheese');
  const tCrust = wd(scene, 2, 'and one eighth of the crust');
  const q0 = at(scene, 3, 0.04);
  const qOut = wd(scene, 3, 'So each tip');
  const tFull = wd(scene, 3, 'fill a full turn');
  const t45 = wd(scene, 3, 'forty-five');
  const t5 = at(scene, 4, 0.05);
  const q = (k: number) => F(f, q0 + k * 7, 8) * (1 - F(f, qOut, 8));
  return (
    <>
      <Stage>
        <Pizza8 f={f} cutStart={cut0} blue={[0]} blueO={F(f, tCheese, 14)} crust={[[0, 45, F(f, tCrust, 12)]]} />
        {/* spinning ghost of S1 */}
        <Slice c={c} R={R} a0={0} a1={45} fill={VIO} fo={0.22} rc={VIO} rw={8} ao={0} o={ghostO} tf={`rotate(${-ang} ${c[0]} ${c[1]})`} />
        {K.map((k) => (
          <Slice key={k} c={c} R={R} a0={45 * k} a1={45 * k + 45} ro={Math.min(1, fl)} rc={VIO} rw={10} ao={0} />
        ))}
        {/* eight amber tips */}
        {K.map((k) => (
          <g key={k}>
            <AngleArc c={c} R={62} a0={45 * k + 2} a1={45 * k + 43} o={F(f, q0 + k * 7, 8)} w={9} />
            <Lbl p={PT(c, 118, 45 * k + 22.5)} text="?" size={54} color={AMB} o={q(k)} />
          </g>
        ))}
        <Lbl p={PT(c, 125, 22.5)} text="45°" size={50} color={AMB} o={F(f, t45, 10)} />
      </Stage>
      <Eq x={1150} y={105} start={tCheese} size={60} tex={`${tU('\\dfrac18')}\\ \\text{of the cheese}`} />
      <Eq x={1150} y={265} start={tCrust} size={60} tex={`${tG('\\dfrac18')}\\ \\text{of the crust}`} />
      <Eq x={1150} y={430} start={tFull} size={62} tex={`8\\text{ tips} = ${tT('360^\\circ')}`} />
      <Eq x={1150} y={520} start={qOut} size={62} tex={`\\text{each} = ${tT('45^\\circ')}`} />
      <Eq x={1150} y={615} start={t5} size={56} tex={`\\dfrac{${tT('45')}}{360} = ${tG('\\dfrac18')}`} />
      <Mk x={1560} y={655} ok start={t5 + 50} />
    </>
  );
};

// =====================================================================================
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 0, 0.08);
  const t135 = wd(scene, 0, 'one hundred thirty-five');
  const t2a = at(scene, 1, 0.02);
  const t2b = wd(scene, 1, 'And one hundred');
  const t3 = at(scene, 2, 0.02);
  const t3b = wd(scene, 2, 'A theta-degree');
  const t4 = at(scene, 3, 0.03);
  const t4b = wd(scene, 3, 'and of the crust');
  const t5 = at(scene, 4, 0.0);
  const out3 = F(f, t3, 12);
  const spokes = F(f, t3 + 4, 20);
  const wedge = F(f, t3b, 14);
  const card = pop(f, t5 + 4);
  const dim = 1 - 0.85 * F(f, t5, 12);
  const W0 = 20;
  const W1 = 120;
  const spokePath = range(360).map((i) => `M ${PT(c, R * 0.3, i).join(' ')} L ${PT(c, R, i).join(' ')}`).join(' ');
  return (
    <>
      <Chime at={at(scene, 4, 0.92)} />
      <div style={{ opacity: dim }}>
        <Stage>
          <Pizza8
            f={f + 1000}
            cutStart={-1000}
            blue={[0, 1, 2]}
            blueO={F(f, t1, 14) * (1 - out3)}
            cutsO={1 - out3}
            crust={[[0, 135, F(f, t1 + 10, 12) * (1 - out3)]]}
          />
          {/* 360 hair-thin spokes */}
          <path d={spokePath} stroke={CUT} strokeWidth={1.2} opacity={0.45 * spokes} />
          <Sh d={sectorD(c, R, W0, W1)} fill={BLUE_FILL} fo={wedge} />
          <path d={spokePath} stroke={CUT} strokeWidth={1.2} opacity={0.0} />
          <Sh d={arcD(c, R, W0, W1)} stroke={GRN} w={15} o={F(f, t4b, 12)} />
          <Slice c={c} R={R} a0={W0} a1={W1} ro={wedge} rc={VIO} rw={6} ao={0} />
          <AngleArc c={c} R={80} a0={0} a1={135} o={F(f, t1 + 14, 10) * (1 - out3)} w={10} />
          <Lbl p={PT(c, 150, 67.5)} text="135°" size={50} color={AMB} o={F(f, t135, 10) * (1 - out3)} />
          <AngleArc c={c} R={80} a0={W0} a1={W1} o={wedge} w={10} />
          <Lbl p={PT(c, 140, (W0 + W1) / 2)} text="θ" size={64} color={AMB} o={wedge} />
        </Stage>
        <Eq x={1150} y={110} start={t1} out={t3} size={64} tex={`3\\times ${tT('45^\\circ')} = ${tT('135^\\circ')}`} />
        <Eq x={1150} y={230} start={t2a} out={t3} size={64} tex={`${tU('\\dfrac38')}\\ \\text{of the pizza}`} />
        <Eq x={1150} y={425} start={t2b} out={t3} size={52} tex={`\\dfrac{${tT('135')}\\div 45}{360\\div 45} = ${tU('\\dfrac38')}`} />
        <Mk x={1650} y={465} ok start={t2b + 60} out={t3} />
        <Tag x={1150} y={120} start={t3 + 4} color={AMB} size={52}>1° each</Tag>
        <Tag x={1150} y={215} start={t3b} color={BLU} size={52}>θ slices</Tag>
        <Eq x={1150} y={330} start={t4} size={62} tex={`${tU(`\\dfrac{${tT()}}{360}`)}\\ \\text{of the cheese}`} />
        <Eq x={1150} y={525} start={t4b} size={62} tex={`${tG(`\\dfrac{${tT()}}{360}`)}\\ \\text{of the crust}`} />
      </div>
      {card > 0.01 && (
        <div style={{ position: 'absolute', left: 150, top: 250, width: 1620, height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${card})`, opacity: Math.min(1, card * 2), background: C.card, borderRadius: 48, boxShadow: '0 20px 60px rgba(30,40,80,0.18)', border: `6px solid ${C.primary}`, gap: 34, whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: 74, fontWeight: 900 }}>A sector is a fraction of the pizza:</div>
          <Tex tex={tU(`\\dfrac{${tT('\\theta')}}{360}`)} size={120} />
        </div>
      )}
    </>
  );
};
void [Stamp, VIO];
