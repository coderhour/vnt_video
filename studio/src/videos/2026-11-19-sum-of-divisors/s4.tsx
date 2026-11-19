import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ALL9, AMB, BLU, Card, Chime, F, FigWrap, GRN, GridG, Mk, Pl, RED, Row, SLATE, Strip, VIO, tA, tB, tG, tR, tV, TokRow } from './parts';

/** Figure G (filled), optionally with the row tags and the total readout, scaled about (600, 480). */
export const Fig: React.FC<{ s?: number; dx?: number; dy?: number; o?: number; tags?: boolean; readout?: boolean; amber?: (i: number, j: number) => number; dim?: (i: number, j: number) => number; tint?: (i: number, j: number) => number }> = ({ s = 1, dx = 0, dy = 0, o = 1, tags, readout, amber, dim, tint }) => {
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <FigWrap s={s} dx={dx} dy={dy}>
        <Stage>
          <GridG vals={ALL9(-100)} arrows={0} amber={amber} dim={dim} tint={tint} />
        </Stage>
        {tags && (
          <>
            <Row x={900} y={330} tex={`= ${tV('13')}`} start={-100} size={52} />
            <Row x={900} y={450} tex={`= ${tB('2')} \\times ${tV('13')}`} start={-100} size={52} />
            <Row x={900} y={570} tex={`= ${tB('4')} \\times ${tV('13')}`} start={-100} size={52} />
          </>
        )}
        {readout && <Row x={600} y={700} center w={1000} tex={`(${tA('1')} + ${tB('2 + 4')}) \\times ${tV('13')} = 7 \\times ${tV('13')} = ${tG('91')}`} start={-100} size={56} />}
      </FigWrap>
    </div>
  );
};

const TrapCard: React.FC<{ start: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => (
  <Card x={1060} y={150} w={800} start={start} out={out} size={50} color={RED}>
    {children}
  </Card>
);

// ---------------- traps ----------------
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const topAmber = F(f, t(3, 0.1), 10) * (1 - F(f, t(4, 0), 8));
  const vanish = F(f, t(3, 0.5), 12);
  const grey = F(f, t(4, 0.4), 10);
  return (
    <>
      <Fig
        s={0.8}
        amber={(i, j) => (i === 0 || j === 0 ? topAmber : 0)}
        dim={(i, j) => (f < t(4, 0) ? (i === 0 || j === 0 ? 1 - 0.85 * vanish : 1) : i === 2 && j === 2 ? 1 - 0.8 * grey : 1)}
        
      />
      <TrapCard start={t(0, 0.2)} out={t(2, 0)}>Trap 1: adding the brackets</TrapCard>
      <Row x={1100} y={300} tex={`${tB('7')} + ${tV('13')} = ${tR('20')}`} start={t(1, 0.15)} out={t(2, 0)} size={68} />
      <Mk x={1560} y={312} ok={false} start={t(1, 0.3)} out={t(2, 0)} size={54} />
      <Row x={1100} y={410} tex={`\\text{the grid: } ${tG('91')}`} start={t(1, 0.62)} out={t(2, 0)} size={68} />
      <Mk x={1620} y={422} ok start={t(1, 0.7)} out={t(2, 0)} size={54} />
      <TrapCard start={t(2, 0.1)} out={t(4, 0)}>Trap 2: no 1 in the brackets</TrapCard>
      <Row x={1060} y={300} tex={`(${tB('2 + 4')})(${tV('3 + 9')}) = 6 \\times 12 = ${tR('72')}`} start={t(2, 0.55)} out={t(4, 0)} size={52} />
      <Pl cx={1470} y={440} start={t(3, 0.55)} out={t(4, 0)} size={44} color={AMB}>1 = the zero choice</Pl>
      <TrapCard start={t(4, 0.1)}>Trap 3: divisors LESS than n</TrapCard>
      <Row x={1100} y={300} tex={`91 - 36 = ${tG('55')}`} start={t(4, 0.45)} size={72} />
    </>
  );
};

// ---------------- tips ----------------
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const blocks = [16, 8, 4, 2, 1];
  const U = 12;
  const baseY = 770;
  const l3 = t(2, 0);
  let acc = 0;
  const stackOut = 1 - F(f, l3, 10);
  const r2 = [
    { tex: '1', show: t(1, 0.1) },
    { tex: `{}+ ${tB('2')}`, show: t(1, 0.24) },
    { tex: `{}+ ${tB('4')}`, show: t(1, 0.36) },
    { tex: `{}+ ${tB('8')}`, show: t(1, 0.48) },
    { tex: `{}+ ${tB('16')}`, show: t(1, 0.6) },
    { tex: `{}= ${tB('31')}`, show: t(1, 0.74) },
    { tex: `{}= 32 - 1`, show: t(1, 0.88) },
  ];
  const stripO = F(f, t(2, 0.05), 10);
  return (
    <>
      <Pl cx={960} y={150} start={t(0, 0.25)} out={t(2, 0)} size={44} color={BLU}>a bracket of 2s = next power of 2, minus 1</Pl>
      <div style={{ opacity: stackOut }}>
        <TokRow x={100} y={300} toks={r2.map((r) => ({ ...r }))} size={56} />
        {blocks.map((b, i) => {
          const h = b * U;
          const top = baseY - blocks.slice(0, i + 1).reduce((a, c) => a + c * U, 0);
          const p = pop(f, t(1, 0.1 + 0.12 * (blocks.length - 1 - i)));
          return p > 0.01 ? (
            <div key={b} style={{ position: 'absolute', left: 1250, top, width: 120, height: h, boxSizing: 'border-box', background: BLU, border: '3px solid #fff', borderRadius: 6, opacity: Math.min(1, p * 2), transform: `scaleY(${p})`, transformOrigin: 'bottom', color: '#fff', fontSize: Math.min(40, h - 6), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{h >= 40 ? b : ''}</div>
          ) : null;
        })}
        <div style={{ position: 'absolute', left: 1410, top: baseY - 32 * U, width: 120, height: 32 * U, boxSizing: 'border-box', border: `4px dashed ${SLATE}`, borderRadius: 8, opacity: ease(f, t(1, 0.8), 10), color: SLATE, fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 100 }}>32</div>
        <div style={{ position: 'absolute', left: 1250, top: baseY - 32 * U - 2, width: 120, height: U + 4, background: AMB, borderRadius: 4, opacity: ease(f, t(1, 0.9), 10) }} />
      </div>
      <Strip k={1} o={stripO} />
      <Row x={380} y={340} tex={`${tG('56')} = 2 \\times 28`} start={t(2, 0.4)} size={84} />
      <Pl cx={820} y={470} start={t(2, 0.62)} size={48} color={GRN}>perfect number</Pl>
    </>
  );
};

// ---------------- summary ----------------
export const Summary: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Row x={960} y={112} center w={1500} tex={`n = ${tB('p')}^{${tB('a')}}\\,${tV('q')}^{${tV('b')}}`} start={t(0, 0.15)} size={84} />
      <Row x={960} y={245} center w={1800} tex={`\\text{sum} = (${tA('1')} + ${tB('p + p^2 + \\cdots + p^a')})(${tA('1')} + ${tV('q + \\cdots + q^b')})`} start={t(0, 0.5)} size={72} />
      <Fig s={0.66} dx={-90} dy={130} tags readout />
      <Pl cx={1420} y={410} start={t(0, 0.8)} size={48} color={AMB}>every bracket starts at 1</Pl>
      <Card x={1000} y={510} w={840} start={t(1, 0.35)} size={50}><Tex tex={`45:\\ (${tA('1')} + ${tV('3 + 9')})(${tA('1')} + ${'{\\color{#0ea5a4}5}'})`} size={52} /></Card>
      <Card x={1000} y={620} w={840} start={t(1, 0.58)} size={50}><Tex tex={`31:\\ \\text{the ${'2s'} bracket}`} size={52} /></Card>
      <Card x={1000} y={730} w={840} start={t(1, 0.85)} size={50}><Tex tex={`72:\\ \\text{run it backwards}`} size={52} /></Card>
      <SignOff start={t(2, 0.6)} text="Now go add up some divisors!" />
    </>
  );
};
