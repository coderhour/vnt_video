import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, CText, CTex, DiceGrid, FormulaCard, GRN, MBLUE, MRED, Marble, Sack, Struck, tA, tB, tG, tM } from './fig';
import { cw, F } from './parts';

const T = { ox: 120, oy: 200, cell: 60, pitch: 64 };
const R = { ox: 1020, oy: 200, cell: 60, pitch: 64 };

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number, d = 10) => ease(f, a, d);
  // L0
  const tAll = cw(scene, 0, 'all thirty-six');
  const tKnow = cw(scene, 0, 'we KNOW');
  const t536 = cw(scene, 0, 'five over thirty-six', false, 0);
  // L1
  const tSix = cw(scene, 1, 'rolled a six');
  const tHigher = cw(scene, 1, 'higher five');
  const tRow = cw(scene, 1, 'five times');
  // L2
  const t3 = at(scene, 2, 0);
  const tOne3 = cw(scene, 2, 'one in three');
  const tNe = cw(scene, 2, 'P of A given B is not');
  const stairIn = (c: number, r: number) => r < c;
  return (
    <>
      <Stage>
        <DiceGrid
          ox={T.ox}
          oy={T.oy}
          cell={T.cell}
          pitch={T.pitch}
          hdr={44}
          st={(c, r) => ({
            gr: c === 6 && r < 6 ? 1 : 0,
            am: stairIn(c, r) ? Math.max(g(tKnow, 10), g(t3, 10)) * (1 - 0) : 0,
            ob: stairIn(c, r) ? Math.max(g(tKnow, 10), g(t3, 10)) : 0,
            ring: f >= tAll && f < tKnow + 4 ? C.red : undefined,
          })}
        />
        <DiceGrid
          ox={R.ox}
          oy={R.oy}
          cell={R.cell}
          pitch={R.pitch}
          hdr={44}
          st={(c, r) => ({
            am: c === 6 ? g(tSix, 10) : 0,
            ob: c === 6 ? g(tSix, 10) : 0,
            gr: c === 6 && r < 6 ? g(tHigher, 10) : 0,
          })}
        />
      </Stage>
      {/* L0: 5/36 and its strike */}
      <div style={{ position: 'absolute', left: 760, top: 400, transform: 'translate(-50%,-50%)', opacity: g(t536 - 6) * (1 - g(t3, 8)), display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ position: 'relative' }}>
          <Tex tex={'\\dfrac{5}{36}'} size={96} color={C.red} />
          <div style={{ position: 'absolute', left: -8, top: '50%', height: 9, width: `${g(tKnow + 8, 10) * 100}%`, background: C.red, borderRadius: 5, transform: 'rotate(-12deg)' }} />
        </div>
        <svg width={64} height={64} viewBox="0 0 54 54" style={{ opacity: g(t536) }}>
          <circle cx={27} cy={27} r={27} fill={C.red} />
          <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
        </svg>
      </div>
      <CText x={310} y={608} start={tAll} size={32} color={C.muted} weight={800}>Ann across, Ben down</CText>
      <CText x={1210} y={100} start={tSix} size={36} color={C.muted} weight={800}>Ann across, Ben down</CText>
      {/* L1 */}
      <CTex x={1210} y={680} tex={`P(\\text{higher} \\mid \\text{six}) = ${tG('5/6')}`} size={60} start={tRow} />
      {/* L2 */}
      <CTex x={400} y={680} tex={`P(\\text{six} \\mid \\text{higher}) = ${tG('1/3')}`} size={60} start={tOne3} />
      <CTex x={960} y={805} tex={`P(${tA()} \\mid ${tB()}) \\neq P(${tB()} \\mid ${tA()})`} size={66} start={tNe} />
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number, d = 10) => ease(f, a, d);
  const t0 = at(scene, 0, 0.03);
  const tSub = cw(scene, 0, 'Knowing B');
  const t1 = at(scene, 1, 0.05);
  const t1b = cw(scene, 1, 'Stages');
  const t2 = cw(scene, 1, 'divide by their total');
  const rem = ['Ann’s dice: count inside Ann > Ben', 'Cards: B = not all odd', 'Four bags: update, then predict'];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 720, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: g(0, 8) }} />
      <FormulaCard x={960} y={265} size={90} t={[t0, t0 + 10, t0 + 22]} />
      <CText x={960} y={445} start={tSub} size={50} color={C.ink}>Knowing <span style={{ color: AMB }}>B</span> shrinks the world to <span style={{ color: AMB }}>B</span></CText>
      {/* mini panels */}
      <Stage>
        <g opacity={g(t1)}>
          <DiceGrid ox={110} oy={480} cell={22} pitch={25} st={(c, r) => ({ am: c === 6 || r === 6 ? 1 : 0, gr: c === 6 && r === 6 ? 1 : 0 })} />
        </g>
        <g opacity={g(t1b)}>
          <line x1={1000} y1={570} x2={1070} y2={530} stroke="#9aa3b5" strokeWidth={5} />
          <line x1={1000} y1={570} x2={1070} y2={610} stroke="#9aa3b5" strokeWidth={5} />
          {[[1070, 530], [1070, 610]].map(([x, y], i) => (
            <g key={i}>
              <line x1={x} y1={y} x2={x + 70} y2={y - 22} stroke="#9aa3b5" strokeWidth={5} />
              <line x1={x} y1={y} x2={x + 70} y2={y + 22} stroke="#c4cad6" strokeWidth={5} strokeDasharray="8 7" />
              <Marble x={x + 86} y={y - 24} r={16} color={MRED} ring={AMB} />
              <Marble x={x + 86} y={y + 24} r={16} color={MBLUE} o={0.4} />
            </g>
          ))}
          <circle cx={1000} cy={570} r={9} fill={C.ink} />
        </g>
      </Stage>
      <CText x={600} y={550} start={t1} w={560} size={42} color={C.ink}>equal chances → count inside <span style={{ color: AMB }}>B</span></CText>
      <CText x={1520} y={550} start={t1b} w={600} size={42} color={C.ink}>stages → tree: keep the <span style={{ color: AMB }}>B</span> branches, divide by their total</CText>
      {rem.map((t, i) => (
        <CText key={t} x={960} y={672 + i * 56} start={t2 + i * 12} size={44} color={C.ink} weight={800}>{t}</CText>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Stay curious!" />
    </>
  );
};

void [GRN, Sack, Struck, tM, F, CTex];
