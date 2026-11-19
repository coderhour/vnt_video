import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Card, Chime, Eq, Grp, GRN, Say, Tag, at, pulse, tB, tN, tT, tX } from './parts';
import { Guide, LY, Lab, ROWS, RY, Rule, TapeBox, TapeRow, UY } from './tape';

const BAND = (s: string) => `{\\color{#3c83f6}${s}}`;
const range = (n: number, from = 1) => Array.from({ length: n }, (_, i) => i + from);

/** Minus sign between the rows + rule line, shared by the cancel scenes. */
const Minus: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: LY + 10, fontSize: 90, fontWeight: 800, opacity: o, lineHeight: 1 }}>−</div>
      <Rule y={RY} o={ease(f, start + 4, 20)} />
    </>
  );
};

// ---------------------------------------------------------------- proof
export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tUp = at(scene, 1, 0.03);
  const up = ease(f, tUp, 20);
  const upY = LY - (LY - UY) * up;
  const shift = 2 * ease(f, at(scene, 1, 0.5), 35);
  const lab = ease(f, tUp + 8, 12);
  const t3 = at(scene, 2, 0.22);
  const hl = (j: number) => {
    const t = t3 + 5 * (j - 1);
    return ease(f, t, 5) * (1 - ease(f, t + 12, 10));
  };
  const gOut = at(scene, 3, 0.26);
  const c0 = at(scene, 3, 0.32);
  const strike = (j: number) => ease(f, c0 + 4 * (j - 1), 8);
  const dotsO = 1 - ease(f, at(scene, 3, 0.66), 10);
  const glow = pulse(f, at(scene, 2, 0.74), at(scene, 2, 0.98));
  const left = ease(f, at(scene, 3, 0.74), 12);
  return (
    <>
      {/* lower row: x */}
      <TapeRow y={LY} spec={ROWS.r27} label={<Lab tex="x =" />} buildAt={at(scene, 0, 0.3)} per={4} hl={hl} strike={strike} dotsO={dotsO} dotsGlow={glow} />
      {/* upper row: a copy, times 100 */}
      {up > 0 && (
        <TapeRow y={upY} spec={ROWS.r27} label={<span style={{ position: 'relative' }}><span style={{ opacity: 1 - lab }}><Lab tex="x =" /></span><span style={{ position: 'absolute', right: 0, opacity: lab }}><Lab tex="100x =" /></span></span>} shift={shift} hl={hl} strike={strike} dotsO={dotsO} dotsGlow={glow} intGlow={left} />
      )}
      <Tag x={80} y={115} color={AMB} size={44} start={at(scene, 1, 0.2)}>×100</Tag>
      {range(12).map((j) => (
        <Guide key={j} j={j} y0={UY - 18} y1={RY - 6} o={ease(f, t3 + 5 * (j - 1), 6) * (1 - ease(f, gOut, 10))} />
      ))}
      <Minus start={at(scene, 3, 0.0)} />
      <Eq x={380} y={458} size={64} start={at(scene, 3, 0.82)} tex={`${tX('100x')} - ${tX('x')} = ${tB('27')}`} />
      <Eq x={380} y={543} size={64} start={at(scene, 4, 0.0)} tex={`${tN('99')}${tX('x')} = ${tB('27')}`} />
      <Card x={370} y={630} start={at(scene, 4, 0.5)} border={C.green} pad="2px 26px"><Tex tex={`${tX('x')} = \\dfrac{${tB('27')}}{${tN('99')}}`} size={64} /></Card>
      <Card x={1100} y={462} start={at(scene, 5, 0.05)} pad="2px 24px" border={AMB}><Tex tex={`100 - 1 = ${tN('99')}`} size={64} /></Card>
      <Card x={1100} y={565} start={at(scene, 5, 0.42)} pad="2px 24px" border={AMB}><Tex tex={`1000 - 1 = ${tN('999')}`} size={64} /></Card>
      <Eq x={1100} y={695} size={52} start={at(scene, 5, 0.72)} tex={`0.\\overline{${tB('123')}} = \\dfrac{${tB('123')}}{${tN('999')}}`} />
    </>
  );
};

// ---------------------------------------------------------------- proof-nines
const MiniLine: React.FC<{ x0: number; x1: number; y: number; land: number }> = ({ x0, x1, y, land }) => {
  const f = useCurrentFrame();
  const p = ease(f, land, 24);
  const cx = x1 - 36 + 36 * p;
  return (
    <>
      <Stage>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <line x1={x0} y1={y - 18} x2={x0} y2={y + 18} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <line x1={x1} y1={y - 18} x2={x1} y2={y + 18} stroke={C.green} strokeWidth={7} strokeLinecap="round" />
        {[0.5, 0.8, 0.93].map((u, i) => <circle key={i} cx={x0 + (x1 - x0) * u} cy={y} r={7} fill={BLU} opacity={0.5} />)}
        <circle cx={cx} cy={y} r={12} fill={BLU} />
      </Stage>
      <div style={{ position: 'absolute', left: x0 - 70, top: y + 28, width: 140, textAlign: 'center' }}><Tex tex="0.9" size={48} /></div>
      <div style={{ position: 'absolute', left: x1 - 70, top: y + 28, width: 140, textAlign: 'center' }}><Tex tex="1" size={56} color={C.green} /></div>
    </>
  );
};

export const ProofNines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tUp = at(scene, 0, 0.36);
  const up = ease(f, tUp, 20);
  const upY = LY - (LY - UY) * up;
  const shift = ease(f, at(scene, 0, 0.62), 30);
  const lab = ease(f, tUp + 8, 12);
  const c0 = at(scene, 1, 0.1);
  const strike = (j: number) => ease(f, c0 + 3 * (j - 1), 7);
  const dotsO = 1 - ease(f, at(scene, 1, 0.4), 10);
  const left = ease(f, at(scene, 1, 0.45), 12);
  return (
    <>
      <TapeRow y={LY} spec={ROWS.r9} label={<Lab tex="x =" />} buildAt={at(scene, 0, 0.08)} per={2} strike={strike} dotsO={dotsO} />
      {up > 0 && (
        <TapeRow y={upY} spec={ROWS.r9} label={<span style={{ position: 'relative' }}><span style={{ opacity: 1 - lab }}><Lab tex="x =" /></span><span style={{ position: 'absolute', right: 0, opacity: lab }}><Lab tex="10x =" /></span></span>} shift={shift} strike={strike} dotsO={dotsO} intGlow={left} />
      )}
      <Tag x={110} y={115} color={AMB} size={44} start={at(scene, 0, 0.5)}>×10</Tag>
      <Minus start={at(scene, 1, 0.0)} />
      <Eq x={380} y={465} size={72} start={at(scene, 1, 0.38)} tex={`${tX('10x')} - ${tX('x')} = ${tB('9')}`} />
      <Eq x={380} y={560} size={72} start={at(scene, 1, 0.52)} tex={`9${tX('x')} = ${tB('9')}`} />
      <Eq x={380} y={655} size={96} start={at(scene, 1, 0.68)} color={C.green} tex={`${tX('x')} = 1`} />
      <Grp on={at(scene, 1, 0.74)}>
        <MiniLine x0={1050} x1={1780} y={620} land={at(scene, 1, 0.84)} />
      </Grp>
      <Chime at={at(scene, 1, 0.97)} />
    </>
  );
};

// ---------------------------------------------------------------- proof-stops
export const ProofStops: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 2, 0) - 6;
  const c0 = at(scene, 2, 0.12);
  const strike = (j: number) => ease(f, c0 + 2 * (j - 1), 6);
  const dotsO = 1 - ease(f, at(scene, 2, 0.42), 8);
  return (
    <>
      <Grp off={l3}>
        <Eq x={150} y={130} size={64} start={at(scene, 0, 0.3)} tex={`0.375 = \\dfrac{375}{1000}`} />
        <Eq x={150} y={315} size={64} start={at(scene, 0, 0.55)} tex={`0.25 = \\dfrac{25}{100}`} />
        <Eq x={150} y={500} size={64} start={at(scene, 0, 0.78)} tex={`\\dfrac{\\text{whole number}}{10,\\ 100,\\ 1000,\\ \\ldots}`} />
        <Eq x={1050} y={130} size={72} start={at(scene, 1, 0.2)} tex={`10 = ${tT('2')} \\times ${tT('5')}`} />
        <Eq x={1050} y={270} size={72} start={at(scene, 1, 0.4)} tex={`1000 = ${tT('2')}^3 \\times ${tT('5')}^3`} />
        <Say x={1050} y={420} w={780} size={46} start={at(scene, 1, 0.65)}>reducing only cancels factors, so only <span style={{ color: GRN }}>2s</span> and <span style={{ color: GRN }}>5s</span> can be left</Say>
      </Grp>
      <Grp on={at(scene, 2, 0.0)}>
        <TapeBox ty={210} sc={0.55} tx={-20}>
          <TapeRow y={LY} spec={ROWS.r27} label={<Lab tex="x =" />} strike={strike} dotsO={dotsO} />
          <TapeRow y={UY} spec={ROWS.r27} label={<Lab tex="100x =" />} shift={2} strike={strike} dotsO={dotsO} intGlow={1} />
          <Rule y={RY} o={1} />
        </TapeBox>
        <Eq x={1000} y={300} size={60} start={at(scene, 2, 0.35)} tex={`0.\\overline{${BAND('\\text{block}')}} = \\dfrac{${BAND('\\text{block}')}}{${tN('99\\ldots9')}}`} />
        <Say x={1000} y={470} w={800} size={46} start={at(scene, 2, 0.5)}>shift by one block, subtract, the tail cancels</Say>
      </Grp>
    </>
  );
};
