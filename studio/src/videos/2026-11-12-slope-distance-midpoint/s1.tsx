import { useCurrentFrame } from 'remotion';
import { pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { F, GridLines, Ln, MidDot, RAngle, RowT, TexAt, mix, wt } from './fig';
import { GBase, GK, GM, GP, GQ, GV, Txt } from './figg';
import { FigR, RV, type RLab } from './figr';
import { AMB, BLU, Chime, GRN, MID, Mk, Say, Tag, VIO, pulse, tD, tM, tMid, tRise, tRun, win } from './parts';

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tMul = wt(scene, 0, 'Multiply');
  const tNeg = wt(scene, 0, 'negative one', 0.06);
  const tAlw = wt(scene, 0, 'ALWAYS', 0.06);
  const sc = 1 + 0.14 * pulse(f, tAlw, tAlw + 16);
  return (
    <>
      <Stage>
        <GridLines m={RV} x0={0} x1={8} y0={0} y1={6} />
        <FigR m={RV} l1={1} l2={1} mark={1} />
      </Stage>
      <TexAt p={RV([6.9, 4.7])} tex={tM('m_1')} size={76} bg />
      <TexAt p={RV([1.9, 4.65])} tex={tM('m_2')} size={76} bg />
      <RowT x={960} y={360} size={104} sc={sc} parts={[[`${tM('m_1')} \\times ${tM('m_2')}`, tMul], ['= -1', tNeg]]} />
      <div style={{ position: 'absolute', left: 130, top: 112, fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.08), 12), transform: `translateY(${(1 - F(f, at(scene, 1, 0.08), 12)) * 20}px)` }}>
        <span style={{ color: BLU }}>Slope</span> · <span style={{ color: GRN }}>Distance</span> · <span style={{ color: MID }}>Midpoint</span>
      </div>
      <Chime at={tNeg + 10} />
    </>
  );
};

// =====================================================================================
const lbl = (f: number, t: number, text: string): [string, number] => [text, F(f, t, 8)];

export const Slope: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = GV;
  const tP = wt(scene, 0, 'P at');
  const tQ = wt(scene, 0, 'Q at');
  const tRunL = wt(scene, 1, 'six across');
  const tRiseL = wt(scene, 1, 'eight up');
  const runP = F(f, tRunL - 6, 22);
  const riseP = F(f, tRiseL - 6, 22);
  const pq = F(f, at(scene, 2, 0.02), 22);
  const t4 = at(scene, 4, 0);
  const t5 = at(scene, 5, 0);
  const legO = 1 - 0.75 * F(f, t4, 10);
  const lblO = 1 - F(f, t4, 10);
  const pqO = 1 - 0.55 * F(f, t4, 10);
  const down = F(f, wt(scene, 4, 'going down') , 25);
  const faint = F(f, wt(scene, 4, 'going down'), 20);
  const out4 = F(f, t5, 10);
  const vline = F(f, wt(scene, 5, 'run of zero') - 6, 22);
  const P = m(GP);
  const Q = m(GQ);
  const K = m(GK);
  return (
    <>
      <Stage>
        <GBase pO={F(f, tP, 8)} qO={F(f, tQ, 8)} />
        <Ln m={m} a={GP} b={GK} p={runP} color={VIO} o={legO} arrow />
        <Ln m={m} a={GK} b={GQ} p={riseP} color={AMB} o={legO} arrow />
        <Ln m={m} a={GP} b={GQ} p={pq} color={BLU} w={8} o={pqO} />
        <Txt p={[(P[0] + K[0]) / 2, P[1] - 44]} text="run 6" color={VIO} o={F(f, tRunL, 8) * lblO} />
        <Txt p={[K[0] + 22, (K[1] + Q[1]) / 2]} text="rise 8" color={AMB} anchor="start" o={F(f, tRiseL, 8) * lblO} />
        {/* line 5: a line going down */}
        <g opacity={(1 - out4)}>
          <Ln m={m} a={[1, 9]} b={[7, 1]} p={faint} color={BLU} w={8} o={0.45} dash="16 12" />
          <Ln m={m} a={[7.8, 8.4]} b={[7.8, 1.6]} p={down} color={AMB} w={10} arrow />
        </g>
        {/* line 6: straight up, run 0 */}
        <Ln m={m} a={[9, 1]} b={[9, 9]} p={vline} color={BLU} w={8} dash="16 12" />
        <Txt p={[m([9, 5])[0] + 22, m([9, 5])[1]]} text="run 0" color={VIO} anchor="start" o={F(f, wt(scene, 5, 'run of zero'), 8)} />
      </Stage>
      <RowT x={900} y={120} size={84} out={t5} parts={[[`${tM('m')} = \\dfrac{${tRise('8')}}{${tRun('6')}}`, wt(scene, 2, 'eight over six')], ['= \\dfrac{4}{3}', wt(scene, 2, 'four thirds')]]} />
      <RowT x={900} y={380} size={76} out={t5} parts={[[`${tM('m')} = \\dfrac{${tRise('\\Delta y')}}{${tRun('\\Delta x')}}`, wt(scene, 3, 'm equals')], [`= \\dfrac{${tRise('y_2 - y_1')}}{${tRun('x_2 - x_1')}}`, wt(scene, 3, 'over the change in x')]]} />
      <RowT x={900} y={640} size={68} parts={[[`${tRise('\\text{rise}')} < 0 \\;\\Rightarrow\\; ${tM('m')} < 0`, wt(scene, 4, 'negative rise')]]} out={t5} />
      <RowT x={900} y={200} size={100} parts={[[`\\color{#ef4343}\\dfrac{\\text{rise}}{0}`, wt(scene, 5, "can't divide")]]} />
      <Mk x={1170} y={270} ok={false} start={wt(scene, 5, 'divide by zero', 0.03)} />
      <Tag x={900} y={530} start={wt(scene, 5, 'no slope')} color={C.red} size={46}>no slope</Tag>
    </>
  );
};

// =====================================================================================
export const Distance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = GV;
  const tTri = wt(scene, 0, 'right triangle');
  const tri = F(f, tTri, 14);
  const green = F(f, wt(scene, 0, 'longest side') - 10, 14);
  const t36 = wt(scene, 2, 'Thirty-six');
  const t64 = wt(scene, 2, 'sixty-four');
  const t100 = wt(scene, 2, 'one hundred');
  const t10 = wt(scene, 2, 'is ten');
  const P = m(GP);
  const Q = m(GQ);
  const K = m(GK);
  const c = mix(C.blue, C.primary, green);
  return (
    <>
      <Stage>
        <GBase />
        <polygon points={`${P.join(',')} ${K.join(',')} ${Q.join(',')}`} fill={BLU} opacity={0.13 * tri} />
        <Ln m={m} a={GP} b={GK} color={VIO} arrow />
        <Ln m={m} a={GK} b={GQ} color={AMB} arrow />
        <Ln m={m} a={GP} b={GQ} color={c} w={10} />
        <RAngle m={m} c={GK} a={GP} b={GQ} o={tri} s={26} />
        <Txt p={[(P[0] + K[0]) / 2, P[1] - 44]} text="6" color={VIO} />
        <Txt p={[K[0] + 30, (K[1] + Q[1]) / 2]} text="8" color={AMB} anchor="start" />
        <Txt p={[P[0] + (Q[0] - P[0]) / 2 - 62, P[1] + (Q[1] - P[1]) / 2 - 36]} text="10" color={GRN} size={60} o={F(f, t10, 8)} />
      </Stage>
      <RowT x={840} y={150} size={64} parts={[[`${tD('d')} = \\sqrt{${tRun('\\Delta x')}^2 + ${tRise('\\Delta y')}^2}`, wt(scene, 1, 'Pythagoras')]]} />
      <RowT x={840} y={310} size={80} parts={[[`${tD('d')} = \\sqrt{${tRun('6^2')} + ${tRise('8^2')}}`, wt(scene, 1, 'd is the square root')]]} />
      <RowT
        x={820}
        y={500}
        size={72}
        start={at(scene, 2, 0.02)}
        tex={(ff) => `= \\sqrt{${ff >= t36 ? tRun('36') : '\\phantom{36}'} + ${ff >= t64 ? tRise('64') : '\\phantom{64}'}} ${ff >= t100 ? '= \\sqrt{100}' : '\\phantom{= \\sqrt{100}}'} ${ff >= t10 ? `= ${tD('10')}` : '\\phantom{= 10}'}`}
      />
      <Chime at={wt(scene, 2, 'is ten') + 24} />
    </>
  );
};

// =====================================================================================
export const Midpoint: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = GV;
  const P = m(GP);
  const Q = m(GQ);
  const K = m(GK);
  const half = F(f, at(scene, 0, 0.35), 20);
  const t3 = wt(scene, 1, 'Three across');
  const t4 = wt(scene, 1, 'four up');
  const tM_ = wt(scene, 1, 'lands at');
  const glow = (0.5 + 0.5 * Math.sin(f / 5)) * F(f, at(scene, 0, 0.45), 8) * (1 - F(f, t3 - 4, 8));
  const stairO = 0.3;
  const sM = pop(f, tM_);
  const tx = wt(scene, 2, 'is four');
  const ty = wt(scene, 2, 'is five');
  const A = m([4, 1]);
  const B = m(GM);
  return (
    <>
      <Stage>
        <GBase />
        <Ln m={m} a={GP} b={GK} color={VIO} o={stairO} />
        <Ln m={m} a={GK} b={GQ} color={AMB} o={stairO} />
        <Ln m={m} a={GP} b={GQ} color={GRN} w={8} o={0.55} />
        <Ln m={m} a={GP} b={[4, 1]} p={half} color={VIO} w={20} o={0.3 * glow} />
        <Ln m={m} a={[4, 1]} b={GM} p={half} color={AMB} w={20} o={0.3 * glow} />
        <Ln m={m} a={GP} b={[4, 1]} p={half} color={VIO} w={9} dash="14 11" arrow />
        <Ln m={m} a={[4, 1]} b={GM} p={half} color={AMB} w={9} dash="14 11" arrow />
        <Txt p={[(P[0] + A[0]) / 2, P[1] - 44]} text="3" color={VIO} o={F(f, t3, 8)} />
        <Txt p={[A[0] + 36, (A[1] + B[1]) / 2]} text="4" color={AMB} o={F(f, t4, 8)} />
        <MidDot p={B} color={MID} s={sM} />
        <Txt p={[B[0] + 32, B[1] + 38]} text="M(4, 5)" color={MID} anchor="start" size={52} o={F(f, wt(scene, 1, 'x equals'), 8)} />
      </Stage>
      <RowT
        x={840}
        y={230}
        size={80}
        start={at(scene, 2, 0.1)}
        tex={(ff) => `${tMid('M')} = \\Bigl( ${ff >= wt(scene, 2, 'One plus seven') ? '\\dfrac{1 + 7}{2},' : '\\phantom{\\dfrac{1 + 7}{2},}'} ${ff >= wt(scene, 2, 'One plus nine') ? '\\dfrac{1 + 9}{2}' : '\\phantom{\\dfrac{1 + 9}{2}}'} \\Bigr)`}
      />
      <RowT
        x={840}
        y={470}
        size={96}
        start={tx - 6}
        tex={(ff) => `${tMid('M')} = ${ff >= tx ? '(4,' : '\\phantom{(4,}'} ${ff >= ty ? '5)' : '\\phantom{5)}'}`}
      />
      <Say x={840} y={660} w={900} size={52} start={at(scene, 2, 0.04)} color={MID}>
        midpoint = average
      </Say>
      <Chime at={ty + 18} />
      {void K}
      {void Q}
    </>
  );
};

// =====================================================================================
export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = RV;
  const tRun3 = wt(scene, 1, 'run three');
  const tRise2 = wt(scene, 1, 'rise two');
  const tTurn = wt(scene, 2, 'quarter turn');
  const turn = F(f, tTurn, 45);
  const tThis = wt(scene, 2, 'this point');
  const tL2 = wt(scene, 3, 'new line');
  const tPerp = wt(scene, 3, 'perpendicular');
  const t4 = at(scene, 4, 0);
  const t5 = at(scene, 5, 0);
  const t6 = at(scene, 6, 0);
  const t9 = at(scene, 9, 0);
  const tLA = wt(scene, 9, 'Run a');
  const tLB = wt(scene, 9, 'rise b');
  const tLNr = wt(scene, 9, 'rise a');
  const tLNn = wt(scene, 9, 'run negative b');
  const ghostA = 1 - 0.65 * F(f, tTurn, 10);
  const gRun: RLab = f < tLA ? ['run 3', F(f, tRun3, 8) * ghostA] : ['a', F(f, tLA, 10)];
  const gRise: RLab = f < tLB ? ['rise 2', F(f, tRise2, 8) * ghostA] : ['b', F(f, tLB, 10)];
  const nRise: RLab = f < tLNr ? ['new rise 3', F(f, wt(scene, 4, 'new rise'), 8)] : ['rise a', F(f, tLNr, 10)];
  const nRun: RLab = f < tLNn ? ['new run −2', F(f, wt(scene, 5, 'negative two'), 8)] : ['run −b', F(f, tLNn, 10)];
  const glowRun = win(f, t4 + 4, t5) * (0.7 + 0.3 * Math.sin(f / 4));
  const glowRise = win(f, t5 + 4, t6) * (0.7 + 0.3 * Math.sin(f / 4));
  const t3a = wt(scene, 8, 'threes cancel');
  const t2a = wt(scene, 8, 'twos cancel');
  const tNeg1 = wt(scene, 8, 'negative one');
  const cancel = (on: boolean, s: string) => (on ? `{\\color{#ef4343}\\cancel{${s}}}` : s);
  const t11 = at(scene, 11, 0);
  const card = pop(f, t11 + 4);
  const dim = F(f, t11, 10);
  const spin = F(f, t11 + 14, 40);
  return (
    <>
      <Stage>
        <GridLines m={m} x0={0} x1={8} y0={0} y1={6} />
        <FigR
          m={m}
          l1={1}
          l2={F(f, tL2, 26)}
          mark={pop(f, tPerp)}
          runP={F(f, tRun3 - 6, 22)}
          riseP={F(f, tRise2 - 6, 22)}
          tint={F(f, tRise2 + 24, 12)}
          turn={turn}
          glowRun={glowRun}
          glowRise={glowRise}
          arc={F(f, tTurn, 8) * (1 - F(f, tTurn + 62, 14))}
          pivot={pulse(f, tThis, tThis + 18)}
          labs={{ gRun, gRise, nRise, nRun }}
        />
      </Stage>
      {/* rows, lines 1-9 */}
      <RowT x={960} y={88} size={70} out={t9} parts={[[`${tM('m_1')} \\times ${tM('m_2')} = -1\\ ?`, at(scene, 0, 0.55)]]} />
      <RowT x={960} y={205} size={72} out={t9} parts={[[`${tM('m_1')} = \\dfrac{${tRise('2')}}{${tRun('3')}}`, wt(scene, 1, 'slope two thirds')]]} />
      <RowT x={960} y={420} size={72} out={t9} parts={[[`${tM('m_2')} = \\dfrac{${tRun('3')}}{${tRise('-2')}}`, wt(scene, 6, 'three over negative two')], [`= -\\dfrac{3}{2}`, wt(scene, 6, 'negative three halves')]]} />
      <RowT
        x={960}
        y={625}
        size={80}
        out={t9}
        start={at(scene, 7, 0.05)}
        tex={(ff) => `\\dfrac{${cancel(ff >= t2a, '2')}}{${cancel(ff >= t3a, '3')}} \\times \\left(-\\dfrac{${cancel(ff >= t3a, '3')}}{${cancel(ff >= t2a, '2')}}\\right) ${ff >= tNeg1 ? '= -1' : '\\phantom{= -1}'}`}
      />
      <Chime at={tNeg1 + 14} />
      {/* rows, lines 10-11 (letters) */}
      <RowT x={960} y={85} size={80} out={t11} parts={[[`${tM('m_1')} = \\dfrac{${tRise('b')}}{${tRun('a')}}`, at(scene, 10, 0.02)]]} />
      <RowT x={960} y={340} size={80} out={t11} parts={[[`${tM('m_2')} = \\dfrac{${tRun('a')}}{${tRise('-b')}}`, wt(scene, 10, 'becomes') - 0], [`= -\\dfrac{${tRun('a')}}{${tRise('b')}}`, wt(scene, 10, 'negative a over b')]]} />
      <RowT
        x={960}
        y={570}
        size={80}
        out={t11}
        parts={[[`\\dfrac{${tRise('b')}}{${tRun('a')}} \\times \\left(-\\dfrac{${tRun('a')}}{${tRise('b')}}\\right)`, wt(scene, 10, 'Multiply them')], ['= -1', wt(scene, 10, 'negative one')]]}
      />
      <Chime at={wt(scene, 10, 'negative one') + 14} />
      {/* line 12: the tie-back card */}
      {dim > 0 && <div style={{ position: 'absolute', inset: 0, background: C.bg, opacity: 0.88 * dim }} />}
      {card > 0 && (
        <div style={{ position: 'absolute', left: 230, top: 250, width: 1460, height: 470, background: C.card, borderRadius: 48, boxShadow: '0 20px 60px rgba(30,40,80,0.16)', transform: `scale(${0.8 + 0.2 * card})`, opacity: Math.min(1, card * 2), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
          <div style={{ fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <span style={{ color: AMB }}>flip it</span> + <span style={{ color: C.red }}>change the sign</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 36, fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <span>=</span>
            <svg width={190} height={190} viewBox="0 0 190 190">
              <g transform={`rotate(${-90 * spin} 70 130)`}>
                <line x1={70} y1={130} x2={150} y2={130} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
                <line x1={150} y1={130} x2={150} y2={80} stroke={AMB} strokeWidth={14} strokeLinecap="round" />
              </g>
              <circle cx={70} cy={130} r={10} fill={C.ink} />
            </svg>
            <span>one quarter turn</span>
          </div>
        </div>
      )}
      {void Tex}
      {void tD}
    </>
  );
};
