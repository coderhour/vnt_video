import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { F, GridLines, Ln, MidDot, RAngle, RowT, TexAt, wt } from './fig';
import { Txt } from './figg';
import { AMB, BLU, CHIME, Chime, GRN, MID, Mk, Say, Tag, TICK, VIO, pulse, tD, tM, tMid, tRise, tRun, view, win } from './parts';

export const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; children: React.ReactNode }> = ({ x = 940, y = 140, w = 900, size = 46, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};
export const T = (s: string, size = 46) => <Tex tex={s} size={size} />;
const SLATE = '#94a3b8';
const RED = C.red;

// =====================================================================================
// Figure E1: the midpoint (axes, 44 px per unit)
// =====================================================================================
export const E1V = view(326, 708, 44);
const A1: Pt = [-3, 8];
const B1: Pt = [7, -2];
const M1: Pt = [2, 3];

type E1P = { aO?: number; bO?: number; seg?: number; tag?: number; dash?: number; mS?: number; run?: number; rise?: number; ans?: number; bad?: number; ansPop?: number };

export const E1Fig: React.FC<E1P> = ({ aO = 1, bO = 1, seg = 1, tag = 0, dash = 0, mS = 0, run = 0, rise = 0, ans = 0, bad = 0, ansPop = 1 }) => {
  const m = E1V;
  const O = m([0, 0]);
  const a = m(A1);
  const b = m(B1);
  const mid = m(M1);
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <GridLines m={m} x0={-4} x1={8} y0={-3} y1={9} axes />
        <Ln m={m} a={A1} b={B1} p={seg} color={SLATE} w={8} />
        {/* ghost red dot: the un-halved answer */}
        {bad > 0 && (
          <g opacity={bad}>
            <circle cx={m([4, 6])[0]} cy={m([4, 6])[1]} r={12} fill={RED} />
          </g>
        )}
        {dash > 0 && !mS && <Ln m={m} a={[0, 0]} b={M1} p={dash} color={GRN} w={8} dash="14 11" />}
        <Ln m={m} a={[0, 0]} b={[2, 0]} p={run} color={VIO} w={9} arrow />
        <Ln m={m} a={[2, 0]} b={M1} p={rise} color={AMB} w={9} arrow />
        {ans > 0 && <Ln m={m} a={[0, 0]} b={M1} p={ans} color={GRN} w={11} />}
        <circle cx={O[0]} cy={O[1]} r={8} fill={C.ink} />
        <Txt p={[O[0] - 26, O[1] + 30]} text="O" size={44} />
        {aO > 0 && <circle cx={a[0]} cy={a[1]} r={10} fill={C.ink} opacity={aO} />}
        {bO > 0 && <circle cx={b[0]} cy={b[1]} r={10} fill={C.ink} opacity={bO} />}
        <Txt p={[a[0] + 22, a[1] - 22]} text="(−3, 8)" anchor="start" size={46} o={aO} />
        <Txt p={[b[0] + 22, b[1] + 6]} text="(7, −2)" anchor="start" size={46} o={bO} />
        {run > 0.9 && <Txt p={[(O[0] + m([2, 0])[0]) / 2, O[1] + 40]} text="2" color={VIO} size={48} />}
        {rise > 0.9 && <Txt p={[m([2, 1.5])[0] + 34, m([2, 1.5])[1]]} text="3" color={AMB} size={48} anchor="start" />}
        <MidDot p={mid} color={MID} s={mS} />
        {mS > 0 && <Txt p={[mid[0] + 30, mid[1] - 34]} text="M(2, 3)" color={MID} anchor="start" size={46} o={Math.min(1, mS)} />}
        {bad > 0 && <Txt p={[m([4, 6])[0] + 26, m([4, 6])[1] - 8]} text="(4, 6)" color={RED} anchor="start" size={46} o={bad} />}
        {bad > 0 && <Txt p={[m([4, 6])[0] + 190, m([4, 6])[1] - 8]} text="✗" color={RED} size={60} o={bad} />}
      </Stage>
      {tag > 0 && (
        <div style={{ position: 'absolute', left: mid[0] + 70, top: mid[1] - 78, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * tag})`, opacity: tag * (1 - ease(f, 99999, 1) * 0) * (mS > 0 ? 0 : 1), background: MID, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>
          M ?
        </div>
      )}
      {dash > 0 && !mS && (
        <div style={{ position: 'absolute', left: (O[0] + mid[0]) / 2 - 56, top: (O[1] + mid[1]) / 2 - 36, transform: 'translate(-50%, -50%)', fontSize: 72, fontWeight: 900, color: GRN, opacity: dash }}>?</div>
      )}
      {void ansPop}
    </>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <E1Fig aO={F(f, wt(scene, 0, 'from negative three'), 8)} bO={F(f, wt(scene, 0, 'to seven'), 8)} seg={F(f, wt(scene, 0, 'to seven'), 30)} tag={F(f, wt(scene, 0, 'negative two'), 10)} dash={F(f, at(scene, 1, 0.45), 20)} />
      <QCard>
        <Mark2 on={at(scene, 0, 0.1)}>
          M is the midpoint of the segment from {T('(-3, 8)')} to {T('(7, -2)')}.
        </Mark2>{' '}
        <Mark2 on={at(scene, 1, 0.1)}>How far is M from the origin?</Mark2>
      </QCard>
    </>
  );
};

import { Mark as Mark2 } from '../../lib/ui';

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = at(scene, 3, 0);
  const tAns = wt(scene, 4, 'root thirteen', 0.08);
  const tEnd = at(scene, 4, 1) - 6;
  const t13 = wt(scene, 4, 'thirteen');
  const ansP = pop(f, tAns);
  const out3 = t3;
  return (
    <>
      <E1Fig mS={pop(f, wt(scene, 2, 'two, three'))} run={F(f, wt(scene, 3, 'run two'), 18)} rise={F(f, wt(scene, 3, 'rise three'), 18)} ans={F(f, tAns, 14)} />
      <Tag x={940} y={110} start={at(scene, 0, 0.05)} color={MID} size={46} out={out3}>
        midpoint first: average
      </Tag>
      <RowT x={940} y={200} size={72} out={out3} parts={[['\\dfrac{-3 + 7}{2}', at(scene, 1, 0.03)], ['= \\dfrac{4}{2}', wt(scene, 1, 'is four')], ['= 2', wt(scene, 1, 'is two')]]} />
      <RowT x={940} y={420} size={72} out={out3} parts={[['\\dfrac{8 + (-2)}{2}', at(scene, 2, 0.03)], ['= \\dfrac{6}{2}', wt(scene, 2, 'is six')], ['= 3', wt(scene, 2, 'is three')]]} />
      <RowT x={940} y={650} size={76} out={out3} parts={[[`${tMid('M')} = (2, 3)`, wt(scene, 2, 'So M is')]]} />
      {/* distance */}
      <RowT x={940} y={130} size={72} parts={[[`${tD('d')} = \\sqrt{${tRun('2^2')} + ${tRise('3^2')}}`, wt(scene, 4, 'Two squared')]]} />
      <RowT
        x={940}
        y={270}
        size={72}
        start={wt(scene, 4, 'four plus nine')}
        tex={(ff) => `= \\sqrt{\\underbrace{4 + 9}_{${ff >= t13 ? '13' : '\\phantom{13}'}}}`}
      />
      <RowT x={940} y={500} size={104} parts={[[`${tD('d')} = \\sqrt{13}`, tAns]]} sc={1 + 0.25 * (1 - ansP) * 0 + 0.15 * Math.max(0, 1 - (f - tAns) / 20)} />
      <TexAt p={[262, 664]} tex={`${tD('\\sqrt{13}')}`} size={64} o={ansP > 0 ? 1 : 0} bg />
      <Chime at={tEnd} />
      <Confetti x={E1V([1, 1.5])[0]} y={E1V([1, 1.5])[1]} start={tAns + 4} seed={13} />
      {void [MID, ease, win, pulse, GRN, BLU, Say, CHIME, TICK, tM, Countdown, Pnt0]}
    </>
  );
};
const Pnt0 = 0;

// the trap after Example 1's answer: the answer stays, the un-halved point and its distance get a red card
export const Ex1Trap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <E1Fig mS={1} run={1} rise={1} ans={1} bad={F(f, at(scene, 1, 0.15), 10)} />
      <RowT x={940} y={130} size={72} parts={[[`${tD('d')} = \\sqrt{${tRun('2^2')} + ${tRise('3^2')}}`, -100]]} />
      <RowT x={940} y={500} size={104} parts={[[`${tD('d')} = \\sqrt{13}`, -100]]} />
      <TexAt p={[262, 664]} tex={`${tD('\\sqrt{13}')}`} size={64} bg />
      <Tag x={940} y={650} start={at(scene, 1, 0.1)} color={RED} size={44}>not halved</Tag>
      <RowT x={940} y={730} size={56} parts={[[`\\color{#ef4343}\\sqrt{4^2 + 6^2} = 2\\sqrt{13}`, at(scene, 1, 0.45)]]} />
      <Mk x={1500} y={742} ok={false} start={at(scene, 1, 0.55)} />
    </>
  );
};

// =====================================================================================
// Figure E2: the altitudes (axes, 60 px per unit)
// =====================================================================================
export const E2V = view(190, 760, 60);
const EA: Pt = [0, 0];
const EB: Pt = [10, 0];
const EC: Pt = [4, 6];
const EH: Pt = [4, 4];

type E2P = {
  tri?: number; aO?: number; bO?: number; cO?: number; alt?: number; rt?: number; xl?: number; bc?: number;
  s1?: number; s2?: number; sl?: number; yx?: number; steps?: number; h?: number; hl?: number; area?: number; base?: number; red?: number;
};
export const E2Fig: React.FC<E2P> = ({ tri = 1, aO = 1, bO = 1, cO = 1, alt = 0, rt = 0, xl = 0, bc = 0, s1 = 0, s2 = 0, sl = 0, yx = 0, steps = 0, h = 0, hl = 0, area = 0, base = 0, red = 0 }) => {
  const m = E2V;
  const A = m(EA);
  const B = m(EB);
  const C_ = m(EC);
  const Hp = m(EH);
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <GridLines m={m} x0={-1} x1={11} y0={-1} y1={7} axes />
        {tri > 0 && <polygon points={`${A.join(',')} ${B.join(',')} ${C_.join(',')}`} fill={BLU} opacity={0.08 * tri} />}
        {area > 0 && <polygon points={`${A.join(',')} ${B.join(',')} ${Hp.join(',')}`} fill={BLU} opacity={0.2 * area} />}
        <Ln m={m} a={EA} b={EB} p={tri} color={C.ink} w={7} />
        <Ln m={m} a={EB} b={EC} p={tri} color={C.ink} w={7} />
        <Ln m={m} a={EC} b={EA} p={tri} color={C.ink} w={7} />
        {bc > 0 && <Ln m={m} a={EB} b={EC} color={BLU} w={20} o={0.35 * bc * (0.7 + 0.3 * Math.sin(f / 4))} />}
        <Ln m={m} a={EC} b={[4, 0]} p={alt} color={BLU} w={7} dash="14 10" />
        <RAngle m={m} c={[4, 0]} a={[10, 0]} b={[4, 6]} o={rt} s={22} />
        {/* staircase B -> (4,0) -> C */}
        <Ln m={m} a={EB} b={[4, 0]} p={s1} color={VIO} w={10} arrow />
        <Ln m={m} a={[4, 0]} b={EC} p={s2} color={AMB} w={10} arrow />
        {/* y = x with 1-right-1-up steps */}
        <Ln m={m} a={[0, 0]} b={[4.7, 4.7]} p={yx} color={BLU} w={8} />
        {steps > 0 && (
          <g opacity={steps}>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <Ln m={m} a={[i, i]} b={[i + 1, i]} color={VIO} w={6} arrow head={14} />
                <Ln m={m} a={[i + 1, i]} b={[i + 1, i + 1]} color={AMB} w={6} arrow head={14} />
              </g>
            ))}
          </g>
        )}
        {/* base and height of A B H */}
        {base > 0 && <Ln m={m} a={EA} b={EB} p={base} color={VIO} w={12} />}
        {hl > 0 && <Ln m={m} a={[4, 0]} b={EH} p={hl} color={AMB} w={12} />}
        {red > 0 && <Ln m={m} a={[4.28, 0]} b={[4.28, 6]} color={RED} w={8} o={red} />}
        {[EA, EB, EC].map((p, i) => (
          <circle key={i} cx={m(p)[0]} cy={m(p)[1]} r={10} fill={C.ink} opacity={[aO, bO, cO][i]} />
        ))}
        <Txt p={[A[0] - 6, A[1] + 44]} text="A(0, 0)" size={44} o={aO} />
        <Txt p={[B[0] + 14, B[1] + 44]} text="B(10, 0)" size={44} o={bO} />
        <Txt p={[C_[0] - 18, C_[1] - 18]} text="C(4, 6)" size={44} anchor="end" o={cO} />
        <MidDot p={Hp} color={MID} s={h} />
        {h > 0 && <Ln m={m} a={EH} b={[5.9, 5.3]} color={MID} w={4} o={Math.min(1, h)} />}
        {h > 0 && <Txt p={m([6.0, 5.45])} text="H(4, 4)" color={MID} size={46} anchor="start" o={hl > 0 || h > 0 ? Math.min(1, h) : 0} />}
        {xl > 0 && <Txt p={[m([4, 1.4])[0] + 20, m([4, 1.4])[1]]} text="x = 4" color={BLU} size={46} anchor="start" o={xl} />}
        {yx > 0.6 && <Txt p={[m([2.2, 3.0])[0], m([2.2, 3.0])[1]]} text="y = x" color={BLU} size={38} anchor="middle" o={ease(f, 0, 1) * 0 + Math.min(1, (yx - 0.6) * 3)} />}
        {s1 > 0.9 && <Txt p={[m([7, 0])[0], m([7, 0])[1] - 36]} text="−6" color={VIO} size={46} o={xl * 0 + sl} />}
        {s2 > 0.9 && <Txt p={[m([4, 3.6])[0] + 36, m([4, 3.6])[1] + 0]} text="6" color={AMB} size={46} o={sl} />}
        {base > 0.9 && <Txt p={[m([7.2, 0])[0], m([7.2, 0])[1] - 40]} text="10" color={VIO} size={46} />}
        {hl > 0.9 && <Txt p={[m([3.55, 2])[0], m([3.55, 2])[1]]} text="4" color={AMB} size={46} anchor="end" />}
        {red > 0 && <Txt p={[m([4.28, 2.8])[0] + 20, m([4.28, 2.8])[1]]} text="6" color={RED} size={50} anchor="start" o={red} />}
      </Stage>
    </>
  );
};

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ins = F(f, at(scene, 1, 0.1), 12);
  const ap = F(f, wt(scene, 1, 'right angle') - 20, 20);
  return (
    <>
      <E2Fig tri={F(f, at(scene, 0, 0.3), 40)} aO={F(f, wt(scene, 0, 'A at zero'), 8)} bO={F(f, wt(scene, 0, 'B at ten'), 8)} cO={F(f, wt(scene, 0, 'C at four'), 8)} />
      <Stage>
        <g opacity={ins}>
          <polygon points="1010,460 1500,460 1260,250" fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <Ln m={(p) => p} a={[1260, 250]} b={[1260, 460]} p={ap} color={BLU} w={7} dash="14 10" />
          <RAngle m={(p) => p} c={[1260, 460]} a={[1500, 460]} b={[1260, 250]} o={ap} s={22} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1440, top: 330, fontSize: 50, fontWeight: 900, color: BLU, opacity: ap }}>altitude</div>
      <RowT x={940} y={560} size={76} parts={[['\\text{Area of } \\triangle ABH = ?', wt(scene, 2, 'What is the area')]]} />
      <Say x={940} y={680} w={900} size={44} start={wt(scene, 2, 'The three altitudes')} color={MID}>
        H = where the 3 altitudes meet
      </Say>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <E2Fig />
    <RowT x={940} y={170} size={64} parts={[['\\text{Area of } \\triangle ABH = ?', 4]]} />
    <Say x={940} y={290} w={900} size={44} start={8} color={MID}>
      H = where the 3 altitudes meet
    </Say>
    <Countdown scene={scene} seconds={5} x={1400} y={620} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t5 = at(scene, 5, 0);
  const tH = wt(scene, 5, "That's H");
  const t6 = at(scene, 6, 0);
  const tAns = wt(scene, 6, 'twenty');
  const hp = pop(f, tH);
  return (
    <>
      <E2Fig
        alt={F(f, wt(scene, 0, 'straight down') - 6, 22)}
        rt={pop(f, wt(scene, 0, 'straight down') + 16)}
        xl={F(f, wt(scene, 0, 'x equals four'), 8)}
        bc={win(f, wt(scene, 1, 'B C'), at(scene, 2, 0))}
        s1={F(f, wt(scene, 2, 'six left') - 6, 20) * (1 - F(f, at(scene, 3, 0.3), 10))}
        s2={F(f, wt(scene, 2, 'six up') - 6, 20) * (1 - F(f, at(scene, 3, 0.3), 10))}
        sl={F(f, wt(scene, 2, 'six left'), 8) * (1 - F(f, at(scene, 3, 0.3), 10))}
        yx={F(f, at(scene, 4, 0.12), 40)}
        steps={F(f, at(scene, 4, 0.12), 10) * (1 - F(f, at(scene, 5, 0.1), 12))}
        h={hp}
        area={F(f, t6 + 4, 12)}
        base={F(f, t6 + 4, 14)}
        hl={F(f, t6 + 16, 14)}
      />
      <RowT x={940} y={150} size={80} out={t5} parts={[[`${tM('m_{BC}')} = \\dfrac{${tRise('6')}}{${tRun('-6')}}`, wt(scene, 2, 'six over negative six')], [`= -1`, wt(scene, 2, 'negative one')]]} />
      <RowT x={940} y={340} size={80} out={t5} parts={[[`${tM('m')} = 1`, wt(scene, 3, 'slope one')]]} />
      <RowT x={940} y={480} size={56} out={t5} parts={[['-1 \\times 1 = -1', wt(scene, 3, 'slope one', 0.1)]]} />
      <Mk x={1330} y={490} ok start={wt(scene, 3, 'slope one', 0.15)} out={t5} />
      <RowT x={940} y={190} size={104} parts={[['\\dfrac{1}{2} \\times 10 \\times 4', wt(scene, 6, 'Half of')], [`= 20`, tAns]]} />
      <Chime at={at(scene, 6, 1) - 6} />
      <Confetti x={E2V([4.0, 3])[0]} y={E2V([4.0, 3])[1]} start={tAns + 4} seed={5} />
      {void [tD, tMid, MID, GRN, VIO, AMB, pulse, TICK, CHIME]}
    </>
  );
};

export const Ex2Trap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <E2Fig alt={1} rt={1} xl={1} yx={1} h={1} base={1} hl={1} red={F(f, 10, 12)} />
      <Tag x={940} y={520} start={at(scene, 0, 0.08)} color={RED} size={44}>whole △ABC</Tag>
      <RowT x={940} y={620} size={72} parts={[['\\color{#ef4343}\\dfrac{1}{2} \\times 10 \\times 6 = 30', at(scene, 0, 0.3)]]} />
      <Mk x={1580} y={668} ok={false} start={at(scene, 0, 0.5)} />
    </>
  );
};
