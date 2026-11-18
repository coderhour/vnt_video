import { useCurrentFrame } from 'remotion';
import { pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AngleArc, BLUE_FILL, CHEESE, CUT, F, Ln, PT, Sh, Slice, Stamp, arcD, lerp, pul, wd } from './geo';
import { AMB, BLU, Eq, GRN, Lbl, Say, Tag, VIO, Mk, tG, tR, tT, tU } from './parts';

// ---------- Figure 1 quarter pizza helpers ----------
const QUADS: [number, number][] = [[90, 180], [180, 270], [270, 360]];

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c: Pt = [1300, 460];
  const R = 340;
  const slide = F(f, 6, 26);
  const dx = 36 * slide;
  const dy = -36 * slide;
  const qc: Pt = [c[0] + dx, c[1] + dy];
  const tG1 = wd(scene, 0, 'a quarter of the crust');
  const tNo = wd(scene, 0, 'No!');
  const tCut = wd(scene, 0, 'two straight cuts');
  const glow = F(f, tG1, 10) * (1 - 0.0);
  const rflash = pul(f, tCut, 14) + pul(f, tCut + 18, 14);
  const qPos = PT(qc, R + 70, 45);
  const s2 = pop(f, tNo);
  return (
    <>
      <Stage>
        {QUADS.map(([a, b]) => (
          <Slice key={a} c={c} R={R} a0={a} a1={b} fill={CHEESE} rc={CUT} rw={3} ac={CUT} aw={7} />
        ))}
        <Slice c={c} R={R} a0={0} a1={90} fill={CHEESE} rc={CUT} rw={3} ac={CUT} aw={7} tf={`translate(${dx} ${dy})`} />
        <Slice c={c} R={R} a0={0} a1={90} ao={glow} aw={14} ro={0} tf={`translate(${dx} ${dy})`} />
        <Slice c={c} R={R} a0={0} a1={90} ao={0} ro={Math.min(1, rflash)} rw={13} tf={`translate(${dx} ${dy})`} />
        {f >= tG1 && f < tNo && <Lbl p={qPos} text="?" size={80} color={GRN} pill />}
        <Stamp p={qPos} ok={false} o={s2} s={s2} />
      </Stage>
      <Say x={80} y={250} start={2} out={at(scene, 1)} size={68} weight={900} w={780}>A quarter of a pizza</Say>
      <Say x={80} y={360} start={wd(scene, 0, 'Is its edge')} out={at(scene, 1)} size={64} w={780}>
        <span style={{ color: GRN }}>quarter of the crust</span>?
      </Say>
      <Say x={80} y={470} start={wd(scene, 0, 'You forgot')} out={at(scene, 1)} size={64} w={780} color={VIO}>+ two straight cuts</Say>
      <Say x={80} y={330} start={at(scene, 1)} size={104} weight={900} w={900}>
        Arcs &amp; <span style={{ color: BLU }}>Sectors</span>
      </Say>
    </>
  );
};

// =====================================================================================
const O2: Pt = [1260, 520];
const R2 = 320;
const A0 = 25;
const A1 = 125;
export const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSlice = wd(scene, 0, 'A sector');
  const tBlue = wd(scene, 0, 'pizza slice');
  const tRad = wd(scene, 0, 'two radii');
  const tArc = wd(scene, 1, 'That curved crust');
  const tR = wd(scene, 1, 'r is the radius');
  const tTh = wd(scene, 1, 'Theta');
  const tSolid = wd(scene, 2, 'The whole circle');
  const tArea = wd(scene, 2, 'area');
  const tCirc = wd(scene, 2, 'Its crust');
  const rp = pul(f, tRad, 12) + pul(f, tRad + 14, 12);
  const solid = F(f, tSolid, 14);
  const mid = (A0 + A1) / 2;
  return (
    <>
      <Stage>
        <circle cx={O2[0]} cy={O2[1]} r={R2} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="14 12" opacity={0.3 * (1 - solid)} />
        <circle cx={O2[0]} cy={O2[1]} r={R2} fill="none" stroke={C.ink} strokeWidth={5} opacity={0.55 * solid} />
        <circle cx={O2[0]} cy={O2[1]} r={R2} fill="none" stroke={GRN} strokeWidth={9} opacity={F(f, tCirc, 10) * solid} />
        <Slice c={O2} R={R2} a0={A0} a1={A1} fill={BLUE_FILL} fo={F(f, tBlue, 14)} ro={F(f, tSlice, 10)} rw={7 + 7 * Math.min(1, rp)} ao={F(f, tSlice, 10) * (f < tArc ? 0.0 : 1)} aw={8 + 6 * F(f, tArc, 12)} />
        <Sh d={arcD(O2, R2, A0, A1)} stroke={C.ink} w={4} o={F(f, tSlice, 10) * (f < tArc ? 0.5 : 0)} />
        <AngleArc c={O2} R={80} a0={A0} a1={A1} o={F(f, tTh, 10)} />
        <Lbl p={PT(O2, 128, mid)} text="θ" size={64} color={AMB} o={F(f, tTh, 10)} />
        <Lbl p={PT(O2, R2 + 60, mid)} text="arc" size={58} color={GRN} o={F(f, tArc, 10)} />
        <Lbl p={PT(O2, 200, A0)} text="r" size={60} color={VIO} o={F(f, tR, 10)} anchor="middle" />
        <Lbl p={PT(O2, 245, mid)} text="sector" size={54} color={BLU} o={F(f, tSlice, 10)} pill />
        <Ln a={O2} b={PT(O2, R2, 90)} color="transparent" />
      </Stage>
      <Say x={80} y={150} start={tSlice} size={64} weight={900} w={780} color={BLU}>sector</Say>
      <Say x={80} y={235} start={tRad} size={60} weight={800} w={780} color={VIO}>two radii</Say>
      <Say x={80} y={330} start={tArc} size={64} weight={900} w={780} color={GRN}>arc</Say>
      <Eq x={80} y={410} start={tR} tex={`${tR_('r')} = \\text{radius}`} size={58} />
      <Eq x={80} y={500} start={tTh} tex={`${tT()} = \\text{angle in degrees}`} size={58} />
      <Eq x={80} y={600} start={tArea} tex={`${tU('\\text{area}')} = \\pi ${tR_('r')}^2`} size={58} />
      <Eq x={80} y={690} start={tCirc} tex={`${tG('\\text{circumference}')} = 2\\pi ${tR_('r')}`} size={58} />
    </>
  );
};
const tR_ = tR;

// =====================================================================================
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c: Pt = [1560, 470];
  const R = 230;
  const t1 = at(scene, 0, 0.1);
  const t2 = at(scene, 1, 0.05);
  const t3 = at(scene, 2, 0.05);
  const arcGlow = F(f, t2, 10);
  const areaGlow = F(f, t3, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 115, width: 1200, height: 670, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Eq x={110} y={135} start={t1} size={74} tex={`${tU('\\text{sector}')} = \\dfrac{${tT()}}{360}\\ \\text{of the circle}`} />
      <Eq x={110} y={345} start={t2} size={74} tex={`${tG('\\text{arc}')} = \\dfrac{${tT()}}{360}\\cdot 2\\pi ${tR_('r')}`} />
      <Eq x={110} y={555} start={t3} size={74} tex={`${tU('\\text{area}')} = \\dfrac{${tT()}}{360}\\cdot \\pi ${tR_('r')}^2`} />
      <Stage>
        <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="12 10" opacity={0.3} />
        <Slice c={c} R={R} a0={A0} a1={A1} fill={BLUE_FILL} fo={0.8 + 0.2 * areaGlow} ac={GRN} aw={8 + 8 * arcGlow} />
        <AngleArc c={c} R={55} a0={A0} a1={A1} text="θ" size={52} lr={90} />
        <Lbl p={PT(c, R / 2 + 10, A0)} text="r" size={50} color={VIO} />
      </Stage>
    </>
  );
};

// =====================================================================================
// Figure 1 again, scaled 67.5 px/unit; the quarter stays slid out.
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c: Pt = [1330, 490];
  const k = 67.5;
  const R = 4 * k;
  const dx = 0.6 * k * Math.SQRT1_2;
  const dy = -dx;
  const qc: Pt = [c[0] + dx, c[1] + dy];
  const tf = `translate(${dx} ${dy})`;
  const t1 = at(scene, 0, 0.45);
  const tArea = wd(scene, 1, 'Its area');
  const tCrust = wd(scene, 1, 'Its crust');
  const tTrace = wd(scene, 2, 'the crust');
  const tTrace2 = wd(scene, 2, 'two radii');
  const t4 = wd(scene, 2, 'two pi, plus');
  const t5a = at(scene, 3, 0.05);
  const t5b = at(scene, 3, 0.5);
  const tr1 = F(f, tTrace, 22);
  const tr2 = F(f, tTrace2, 18);
  const fade5 = F(f, t5a, 10);
  const areaFill = F(f, tArea, 12);
  const crustGlow = F(f, tCrust, 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 105, width: 830, height: 120, background: C.card, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.07)' }} />
      <Eq x={85} y={112} start={0} size={36} tex={`${tG('\\text{arc}')} = \\dfrac{${tT()}}{360}\\cdot 2\\pi ${tR_('r')}\\qquad ${tU('\\text{area}')} = \\dfrac{${tT()}}{360}\\cdot \\pi ${tR_('r')}^2`} />
      <Eq x={90} y={232} start={t1} size={50} tex={`\\dfrac{${tT('90')}}{360} = \\dfrac14`} />
      <Eq x={90} y={372} start={tArea} size={50} tex={`\\dfrac14\\cdot 16\\pi = ${tU('4\\pi')}`} />
      <Eq x={90} y={512} start={tCrust} size={50} tex={`\\dfrac14\\cdot 8\\pi = ${tG('2\\pi')}`} />
      <Eq x={90} y={665} start={t4} size={58} tex={`${tG('2\\pi')} + ${tR_('4')} + ${tR_('4')} = 8 + ${tG('2\\pi')}`} />
      <Mk x={730} y={680} ok start={t4 + 70} />
      <Stage>
        {QUADS.map(([a, b]) => (
          <Slice key={a} c={c} R={R} a0={a} a1={b} fill={CHEESE} rc={CUT} rw={3} ac={CUT} aw={7} />
        ))}
        <Slice c={c} R={R} a0={0} a1={90} fill={CHEESE} rc={CUT} rw={3} ac={CUT} aw={7} tf={tf} />
        <Slice c={c} R={R} a0={0} a1={90} fill={BLUE_FILL} fo={areaFill} ro={0} ao={0} tf={tf} />
        <Slice c={c} R={R} a0={0} a1={90} ao={crustGlow} aw={14} ro={0} tf={tf} />
        {/* the edge traced: arc, then both radii */}
        <Sh d={arcD(qc, R + 0, 0, 90)} stroke={GRN} w={16} p={tr1} o={0.9 * (1 - fade5)} />
        <Ln a={PT(qc, R, 90)} b={qc} color={VIO} w={16} p={tr2} o={1 - fade5} />
        <Ln a={qc} b={PT(qc, R, 0)} color={VIO} w={16} p={F(f, tTrace2 + 14, 14)} o={(tr2 > 0 ? 1 : 0) * (1 - fade5)} />
        <AngleArc c={qc} R={58} a0={0} a1={90} text="90°" size={46} lr={102} o={F(f, at(scene, 0, 0.3), 10)} />
        <Lbl p={[PT(qc, R * 0.55, 0)[0], qc[1] - 38]} text="4" size={54} color={VIO} o={F(f, at(scene, 0, 0.05), 10)} />
        <Lbl p={[qc[0] - 40, PT(qc, R * 0.55, 90)[1]]} text="4" size={54} color={VIO} o={F(f, t4 - 20, 10) * (1 + 0)} />
        {/* diameter trap */}
        <Ln a={PT(c, R, 180)} b={PT(c, R, 0)} color={C.red} w={8} dash="18 12" o={fade5 * F(f, t5b, 10)} />
        <Lbl p={[c[0] - 10, c[1] + 55]} text="8 ≠ r" size={58} color={C.red} o={fade5 * F(f, t5b, 10)} pill />
      </Stage>
      <Tag x={950} y={115} start={tTrace} out={t5a} color={C.ink} size={40}>perimeter = arc + 2r</Tag>
      <Tag x={945} y={115} start={t5a} color={AMB} size={38}>θ in degrees</Tag>
      <Tag x={1295} y={115} start={t5b} color={VIO} size={38}>r = radius, not diameter</Tag>
    </>
  );
};
void [lerp];
