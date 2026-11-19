import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, CText, CTex, DiceGrid, Edge, FormulaCard, GRN, MBLUE, MRED, Marble, Parts, Sack, Scissor, VIO, tG, tM, tV } from './fig';
import { Chime, cw, Mk, pulse } from './parts';

// Figure T geometry
const ROOT: [number, number] = [160, 480];
const B1: [number, number] = [520, 300];
const B2: [number, number] = [520, 660];
const L = { b1r: [880, 220], b1b: [880, 380], b2r: [880, 580], b2b: [880, 740] } as Record<string, [number, number]>;

export const Tree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number, d = 10) => ease(f, a, d);
  // L0
  const tRoot = cw(scene, 0, 'picks one');
  const tGrow = cw(scene, 0, 'Grow a tree');
  const gridOut = 1 - ease(f, 0, 14);
  // L1
  const tBag1 = cw(scene, 1, 'Bag one');
  const tBag2 = cw(scene, 1, 'Bag two');
  const tDraw = cw(scene, 1, 'We draw a red');
  const tLeaves = Math.max(tBag2 + 20, cw(scene, 1, 'one blue.', false));
  // L2
  const tP1 = cw(scene, 2, 'one over two times');
  const t34 = cw(scene, 2, 'three over four');
  const t38 = cw(scene, 2, 'Three eighths');
  // L3
  const tP2 = cw(scene, 3, 'one over two times');
  const t12 = cw(scene, 3, 'one over two', false, 1);
  const t28 = cw(scene, 3, 'Two eighths');
  // L4
  const tCut = cw(scene, 4, 'Cut the blue');
  const tAdd = cw(scene, 4, 'add the red');
  const t58 = cw(scene, 4, 'five eighths');
  const tTot = cw(scene, 4, 'total probability');
  // L5
  const tAns = cw(scene, 5, 'three eighths over');
  const tNumDen = cw(scene, 5, 'three eighths over five');
  const t35 = cw(scene, 5, 'three fifths');

  const cut = g(tCut, 14);
  const lineC = '#9aa3b5';
  const e1 = g(tRoot, 25);
  const e2 = g(tRoot + 10, 25);
  const bagO1 = g(tBag1, 12);
  const bagO2 = g(tBag2, 12);
  const leafP = g(tLeaves, 20);
  const glow1 = pulse(f, at(scene, 2, 0.05), at(scene, 3, 0));
  const glow2 = pulse(f, at(scene, 3, 0.05), at(scene, 4, 0));
  const redAmber = g(tCut + 14, 10);
  const blueCol = (base: string) => base;
  void blueCol;

  const cutLine = (a: [number, number], b: [number, number], p: number) => <Edge a={a} b={b} p={p} color={cut > 0.5 ? '#c4cad6' : lineC} dash={cut > 0.5 ? '12 10' : undefined} />;
  return (
    <>
      <Stage>
        {gridOut > 0 && <DiceGrid ox={230} oy={190} cell={92} pitch={98} hdr={56} hy={150} st={() => ({ o: gridOut })} />}
        {/* branches */}
        <Edge a={ROOT} b={B1} p={e1} />
        <Edge a={ROOT} b={B2} p={e2} />
        {cutLine(B1, L.b1r, leafP)}
        {cutLine(B1, L.b1b, leafP)}
        {cutLine(B2, L.b2r, leafP)}
        {cutLine(B2, L.b2b, leafP)}
        {/* glowing paths (A and B green for bag 1, B only amber for bag 2) */}
        <Edge a={ROOT} b={B1} p={e1} color={GRN} w={12} o={glow1} />
        <Edge a={B1} b={L.b1r} p={leafP} color={GRN} w={12} o={glow1} />
        <Edge a={ROOT} b={B2} p={e2} color={AMB} w={12} o={glow2} />
        <Edge a={B2} b={L.b2r} p={leafP} color={AMB} w={12} o={glow2} />
        <circle cx={ROOT[0]} cy={ROOT[1]} r={20} fill={C.ink} opacity={g(tRoot - 20)} />
        <Sack x={B1[0]} y={B1[1]} w={110} h={120} red={3} n={4} o={bagO1} />
        <Sack x={B2[0]} y={B2[1]} w={110} h={120} red={1} n={2} o={bagO2} />
        <Marble x={L.b1r[0]} y={L.b1r[1]} r={30} color={MRED} o={g(tLeaves)} ring={redAmber > 0.5 ? AMB : undefined} />
        <Marble x={L.b1b[0]} y={L.b1b[1]} r={30} color={MBLUE} o={g(tLeaves + 4) * (1 - 0.7 * cut)} />
        <Marble x={L.b2r[0]} y={L.b2r[1]} r={30} color={MRED} o={g(tLeaves + 8)} ring={redAmber > 0.5 ? AMB : undefined} />
        <Marble x={L.b2b[0]} y={L.b2b[1]} r={30} color={MBLUE} o={g(tLeaves + 12) * (1 - 0.7 * cut)} />
        <Scissor x={815} y={360} o={cut > 0.5 ? g(tCut + 8) : 0} />
        <Scissor x={815} y={720} o={cut > 0.5 ? g(tCut + 14) : 0} />
        {/* the red marble we drew */}
        <Marble x={1780} y={235} r={38} color={MRED} q o={g(tDraw)} />
      </Stage>
      <FormulaCard x={1380} y={450} size={96} t={[-1000, -1000, -1000]} o={gridOut} />
      <CText x={ROOT[0] + 10} y={ROOT[1] + 60} start={tRoot - 20} size={40} color={C.muted}>coin</CText>
      <CText x={B1[0]} y={B1[1] + 98} start={tBag1 + 8} size={36} color={C.muted}>bag 1</CText>
      <CText x={B2[0]} y={B2[1] + 98} start={tBag2 + 8} size={36} color={C.muted}>bag 2</CText>
      {/* branch labels */}
      <CTex x={318} y={352} tex={'1/2'} size={48} color={VIO} start={tRoot + 20} />
      <CTex x={318} y={608} tex={'1/2'} size={48} color={VIO} start={tRoot + 30} />
      <CTex x={690} y={212} tex={'3/4'} size={48} color={VIO} start={t34} />
      <CTex x={725} y={388} tex={'1/4'} size={48} color={VIO} start={tLeaves + 10} out={undefined} o={1 - 0.6 * cut} />
      <CTex x={690} y={572} tex={'1/2'} size={48} color={VIO} start={t12} />
      <CTex x={725} y={748} tex={'1/2'} size={48} color={VIO} start={tLeaves + 14} o={1 - 0.6 * cut} />
      {/* L0 chip */}
      <CText x={1500} y={130} start={tGrow} out={tBag1 - 10} size={44} color={C.ink} style={{ background: C.violetSoft, borderRadius: 24, padding: '10px 28px' }}>unequal chances → grow a tree</CText>
      {/* L1 question chip */}
      <CTex x={1440} y={128} tex={`P(\\text{bag 1} \\mid \\text{red}) = \\,?`} size={48} start={tDraw + 6} />
      <Mk x={1800} y={101} ok start={t35} />
      {/* L2 / L3 products */}
      <Parts x={1135} y={220} size={56} parts={[{ tex: '1/2 \\times 3/4', start: tP1 }]} />
      <Parts x={1385} y={220} size={56} parts={[{ tex: `= ${tV('3/8')}`, start: t38 }]} />
      <Parts x={1135} y={580} size={56} parts={[{ tex: '1/2 \\times 1/2', start: tP2 }]} />
      <Parts x={1385} y={580} size={56} parts={[{ tex: `= ${tV('2/8')}`, start: t28 }]} />
      {/* L4 total probability */}
      <Parts x={1440} y={405} size={54} parts={[{ tex: `P(\\text{red}) = ${tV('3/8')} + ${tV('2/8')} =`, start: tAdd }, { tex: tM('5/8'), start: t58 }]} />
      <CText x={1440} y={500} start={tTot} size={42} color={VIO} style={{ background: C.violetSoft, borderRadius: 22, padding: '8px 26px' }}>total probability: add the branches</CText>
      {/* L5 answer */}
      <Parts x={1390} y={740} size={52} parts={[{ tex: 'P(\\text{bag 1} \\mid \\text{red}) =', start: tAns }, { tex: `\\dfrac{${tG('3/8')}}{${tM('5/8')}}`, start: tNumDen }, { tex: `= ${tG('3/5')}`, start: t35 }]} />
      <CTex x={1390} y={825} tex={'P(A \\text{ and } B) / P(B)'} size={44} color={C.muted} start={tNumDen + 6} />
      <Chime at={at(scene, 5, 0.9)} />
    </>
  );
};
