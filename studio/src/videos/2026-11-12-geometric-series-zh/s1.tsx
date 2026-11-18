import { useCurrentFrame } from 'remotion';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { CH, CW, Cell, F, Hop, QFig, T_NTH, Txt, colX } from './fig';
import { at, AMB, BLU, Chime, Eq, FormulaCard, GRN, Mk, Outline, Say, Tag, TokRow, VIO, pulse, tA, tN, tR, tS, win, type Tok } from './parts';

const Y1 = 300;
const TERMS = ['2', '6', '18', '54'];

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p0 = [at(scene, 0, 0.1), at(scene, 0, 0.38), at(scene, 0, 0.64)];
  const rest = Array.from({ length: 9 }, (_, i) => at(scene, 0, 0.8) + i * 8);
  const starts = [...p0, ...rest];
  const glow = pulse(f, at(scene, 1, 0.28), at(scene, 1, 0.75));
  const glowKeep = F(f, at(scene, 1, 0.28), 10) * (0.35 + 0.65 * (1 - F(f, at(scene, 1, 0.75), 10)));
  return (
    <>
      <Stage>
        <QFig ox={180} oy={190} S={600} starts={starts} glow={Math.max(glow, glowKeep * 0.4)} labels={[p0[0] + 6, p0[1] + 6, p0[2] + 6]} />
      </Stage>
      <Say x={830} y={180} w={900} start={at(scene, 0, 0.1)} out={at(scene, 0, 0.95)} size={52} color={C.muted} weight={800}>半个正方形……</Say>
      <div style={{ position: 'absolute', left: 840, top: 400, opacity: F(f, at(scene, 1, 0.4), 10), transform: `scale(${0.7 + 0.3 * F(f, at(scene, 1, 0.4), 12)})`, transformOrigin: 'left center' }}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 40, padding: '6px 52px 10px', boxShadow: '0 16px 40px rgba(12,194,129,0.3)' }}>
          <Tex tex="= 1" size={120} color="#fff" />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 840, top: 640, width: 1000, fontSize: 112, fontWeight: 900, lineHeight: 1.05, opacity: F(f, at(scene, 1, 0.78), 14), transform: `translateY(${(1 - F(f, at(scene, 1, 0.78), 14)) * 30}px)` }}>
        <span style={{ color: VIO }}>等比数列</span><span style={{ color: GRN }}>求和</span>
      </div>
    </>
  );
};

// =====================================================================================
const SY1 = 380;
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cin = [at(scene, 1, 0.08), at(scene, 1, 0.2), at(scene, 1, 0.3), at(scene, 1, 0.42)];
  const arcIn = [at(scene, 1, 0.56), at(scene, 1, 0.68), at(scene, 1, 0.8)];
  const aTag = F(f, at(scene, 2, 0.18)) * (1 - F(f, at(scene, 4, 0.0), 8));
  const rTag = F(f, at(scene, 2, 0.72));
  const glowArc = F(f, at(scene, 2, 0.7), 10) * (1 - F(f, at(scene, 3, 0.0), 8));
  const hopT = [at(scene, 3, 0.2), at(scene, 3, 0.32), at(scene, 3, 0.44)];
  const lit = (i: number) => pulse(f, hopT[i], hopT[i] + 40);
  const lab = (t: number) => F(f, at(scene, 4, t), 10);
  const centers = [0, 1, 2, 3].map((k) => colX(k) + CW / 2);
  return (
    <>
      <Tag x={160} y={260} start={at(scene, 0, 0.6)} out={at(scene, 1, 0.0)} color={AMB} size={48}>每次都 × 同一个数</Tag>
      <Stage>
        {[0, 1, 2].map((i) => (
          <Hop key={i} x0={centers[i]} x1={centers[i + 1]} y={SY1 - 4} label="×3" o={F(f, arcIn[i], 10) * (1 - F(f, at(scene, 0, 1.0), 1) * 0)} glow={Math.max(glowArc, lit(i))} count={f >= hopT[i] ? String(i + 1) : undefined} />
        ))}
      </Stage>
      {TERMS.map((t, k) => (
        <Cell key={k} x={colX(k)} y={SY1} tex={t} o={F(f, cin[k], 8)} edge={k === 0 && aTag > 0 ? VIO : C.line} edgeW={k === 0 && aTag > 0 ? 8 : 4} />
      ))}
      <Tag x={colX(0)} y={SY1 + CH + 22} start={at(scene, 2, 0.18)} out={at(scene, 4, 0)} color={VIO} size={48}>a = 2</Tag>
      <Tag x={1080} y={250} start={at(scene, 2, 0.72)} color={AMB} size={48}>r = 3</Tag>
      <Eq x={160} y={650} start={at(scene, 3, 0.55)} size={68} tex={`54 = ${tA('2')} \\cdot ${tR('3')}^{${tN('3')}}`} />
      <Tag x={760} y={665} start={at(scene, 3, 0.4)} color={BLU} size={48}>跳 3 次</Tag>
      {[`${tA()}`, `${tA()}${tR()}`, `${tA()}${tR()}^{${tN('2')}}`, `${tA()}${tR()}^{${tN('3')}}`].map((t, k) => (
        <div key={k} style={{ position: 'absolute', left: colX(k), width: CW, top: SY1 + CH + 14, display: 'flex', justifyContent: 'center', opacity: lab([0.08, 0.3, 0.4, 0.5][k]) }}>
          <Tex tex={t} size={60} />
        </div>
      ))}
      <Say x={colX(0)} y={SY1 + CH + 90} w={CW} start={at(scene, 4, 0.08)} size={40} color={BLU} align="center">跳 0 次</Say>
      <div style={{ position: 'absolute', left: 1120, top: 390, background: C.card, borderRadius: 32, padding: '12px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, at(scene, 4, 0.62), 12), transform: `translateY(${(1 - F(f, at(scene, 4, 0.62), 12)) * 24}px)` }}>
        <Tex tex={`a_n = ${T_NTH}`} size={84} />
      </div>
    </>
  );
};

// =====================================================================================
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (t: number) => F(f, at(scene, 0, t), 10);
  const toks: Tok[] = [
    { tex: tS(), show: g(0.38) },
    { tex: '=', show: g(0.48) },
    { tex: tA(), show: g(0.54) },
    { tex: '\\cdot', show: g(0.6) },
    { tex: `\\dfrac{${tR()}^{${tN()}} - 1}{${tR()} - 1}`, show: g(0.66) },
  ];
  const RY = 560;
  const hl = (i: number) => pulse(f, at(scene, 3, 0.1 + i * 0.1), at(scene, 3, 0.2 + i * 0.1));
  const sumToks: Tok[] = [
    { tex: '2', show: F(f, at(scene, 3, 0.1), 8), color: VIO },
    { tex: '+', show: F(f, at(scene, 3, 0.18), 8) },
    { tex: '6', show: F(f, at(scene, 3, 0.2), 8), color: VIO },
    { tex: '+', show: F(f, at(scene, 3, 0.28), 8) },
    { tex: '18', show: F(f, at(scene, 3, 0.3), 8), color: VIO },
    { tex: '+', show: F(f, at(scene, 3, 0.38), 8) },
    { tex: '54', show: F(f, at(scene, 3, 0.4), 8), color: VIO },
    { tex: `= ${tS('80')}`, show: F(f, at(scene, 3, 0.55), 8) },
  ];
  const rOut = at(scene, 4, 0.0);
  return (
    <>
      <FormulaCard y={45} toks={toks} size={96} />
      {TERMS.map((t, k) => (
        <Cell key={k} x={colX(k)} y={RY} tex={t} edge={hl(k) > 0 ? GRN : C.line} edgeW={4 + 5 * hl(k)} />
      ))}
      <Stage>
        <g opacity={F(f, at(scene, 3, 0.05), 10)}>
          <path d={`M ${colX(0)} ${RY + CH + 14} q 0 22 20 22 H ${(colX(0) + colX(3) + CW) / 2 - 20} q 20 0 20 22 q 0 -22 20 -22 H ${colX(3) + CW - 20} q 20 0 20 -22`} fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" />
        </g>
      </Stage>
      <TokRow x={colX(0)} y={RY + CH + 52} toks={sumToks} size={56} />
      <Mk x={colX(0) + 760} y={RY + CH + 62} ok start={at(scene, 3, 0.85)} />
      <Eq x={160} y={355} start={at(scene, 1, 0.35)} size={64} tex={`${tS('S_4')} = ${tA('2')} \\cdot \\dfrac{${tR('3')}^{${tN('4')}} - 1}{${tR('3')} - 1}`} />
      <Eq x={1110} y={350} start={at(scene, 2, 0.08)} out={rOut} size={64} tex={`${tR('3')}^{${tN('4')}} = 81`} />
      <Eq x={1110} y={435} start={at(scene, 2, 0.34)} out={rOut} size={64} tex={'81 - 1 = 80'} />
      <Eq x={1110} y={520} start={at(scene, 2, 0.58)} out={rOut} size={64} tex={`= ${tA('2')} \\cdot \\dfrac{80}{2} = ${tS('80')}`} />
      <div style={{ position: 'absolute', left: 1110, top: 400, opacity: F(f, at(scene, 4, 0.12), 10), transform: `scale(${0.8 + 0.2 * F(f, at(scene, 4, 0.12), 12)})`, transformOrigin: 'left center' }}>
        <div style={{ border: `7px solid ${C.red}`, borderRadius: 999, padding: '2px 44px', background: C.card }}>
          <Tex tex={`${tR('r')} \\ne 1`} size={84} />
        </div>
      </div>
    </>
  );
};
void [Chime, win, Outline, Txt, QFig, CW];
