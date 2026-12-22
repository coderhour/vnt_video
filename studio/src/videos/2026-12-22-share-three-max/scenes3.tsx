import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Bar, Chip, L, RED, TICK, TexRow, XC, YC, ZC, tc, win } from './parts';

const SCORE2 = `x + xy + ${tc(RED, '\\mathbf{4}')}xyz`;

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={960} y={130} center tex={'x + y + z = 3'} size={70} start={L(scene, 0, 0.1)} />
    <Bar x={660} y={300} unit={200} states={[{ t: L(scene, 0, 0.3), v: [1, 1, 1] }]} />
    <TexRow x={960} y={520} center tex={SCORE2} size={100} start={L(scene, 1, 0.1)} />
    <Chip x={960} y={700} center start={L(scene, 1, 0.65)} color={C.violet} solid size={60}>Largest?</Chip>
  </>
);

// ============================================================ try2
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={620} y={200} center tex={'x + y + z = 3'} size={70} start={0} />
    <TexRow x={620} y={340} center tex={SCORE2} size={96} start={0} />
    <Chip x={620} y={520} center start={0} color={C.violet} solid size={58}>Largest?</Chip>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cell = (x: number, tex: string, st: number, color?: string) => {
    const o = win(f, st, L(scene, 3, 0));
    return (
      <div style={{ position: 'absolute', left: x, top: 290, width: 560, height: 140, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', border: `4px solid ${color ?? C.line}`, borderRadius: 20, opacity: o, whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={50} />
      </div>
    );
  };
  const B2 = '\\text{score} \\le B_2 = x + x\\left(\\dfrac{13}{4} - x\\right)^2';
  return (
    <>
      <TexRow x={960} y={120} center tex={`y + 4yz = 4 \\cdot ${tc(YC, 'y')} \\cdot ${tc(ZC, '\\left(z + \\dfrac{1}{4}\\right)')}`} size={64} start={L(scene, 0, 0.3)} end={L(scene, 2, 0)} />
      <TexRow x={960} y={295} center tex={`${tc(YC, 'y')} + ${tc(ZC, '\\left(z + \\dfrac{1}{4}\\right)')} = \\dfrac{13}{4} - x`} size={60} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
      <TexRow x={960} y={480} center tex={B2} size={60} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} />
      <TexRow x={960} y={700} center tex={'4 \\times \\dfrac{1}{2} \\times \\dfrac{1}{2} = 1'} size={50} color={C.muted} start={L(scene, 1, 0.8)} end={L(scene, 2, 0)} />
      <TexRow x={960} y={108} center tex={B2} size={46} start={L(scene, 2, 0)} />
      {/* L2: mini table, bar */}
      {cell(80, 'x = 1 \\to \\dfrac{97}{16}', L(scene, 2, 0.1))}
      {cell(680, 'x = \\dfrac{5}{4} \\to \\dfrac{25}{4}', L(scene, 2, 0.35), C.primary)}
      {cell(1280, 'x = \\dfrac{3}{2} \\to \\dfrac{195}{32}', L(scene, 2, 0.55))}
      <Bar x={720} y={570} unit={160} h={70} labSize={42} states={[{ t: L(scene, 2, 0.6), v: [1.25, 1, 0.75], lab: ['\\dfrac{5}{4}', '1', '\\dfrac{3}{4}'] }]} end={L(scene, 4, 0)} />
      {/* L3: chips */}
      <TexRow x={960} y={310} center tex={`${tc(XC, '\\dfrac{5}{4}')} + ${tc(YC, '\\dfrac{5}{4}')} + ${tc(ZC, '\\dfrac{15}{4}')} = \\dfrac{25}{4}`} size={76} start={L(scene, 3, 0.2)} box={C.green} />
      {/* L4: gap */}
      <TexRow x={960} y={560} center tex={'\\dfrac{25}{4} - B_2 = \\dfrac{(4x - 5)^2(4 - x)}{16} \\ge 0'} size={62} start={L(scene, 4, 0.2)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chips: [string, string, number][] = [
    ['1', 'Fix one variable', L(scene, 0, 0.15)],
    ['2', 'Equal factors, fixed sum', L(scene, 0, 0.6)],
    ['3', 'Best last variable + squared gap', L(scene, 1, 0.2)],
  ];
  return (
    <>
      {chips.map(([n, t, st], i) => {
        const o = ease(f, st, 12);
        return (
          <div key={i} style={{ position: 'absolute', left: 260, top: 150 + i * 190, width: 1400, height: 150, boxSizing: 'border-box', background: '#fff', border: `5px solid ${[XC, YC, ZC][i]}`, borderRadius: 30, display: 'flex', alignItems: 'center', gap: 36, padding: '0 40px', fontSize: 62, fontWeight: 900, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ width: 90, height: 90, borderRadius: '50%', background: [XC, YC, ZC][i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58 }}>{n}</div>
            <span>{t}</span>
          </div>
        );
      })}
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};
