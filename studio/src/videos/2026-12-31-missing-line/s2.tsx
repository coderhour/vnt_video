import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { ChipAt, Chs } from './choices';
import { AMB, beside, BLU, BLU_T, Corner, Dim, DKG, Dot, FigH, GRN, HH, mH, Miss, mix, mT, Ov, type P, Pill, PUR, pulse, RED, Seg, Shape, span, T, Tick, TOUCH, TT, Wedge } from './kit';
import { Chime, EqRow, Mk, QCard, Say, TICK, wf } from './parts';

// ================================================================= EXAMPLE 1
const [A1, B1, O1, O2, K] = [TT.A, TT.B, TT.O1, TT.O2, TT.K].map(mT);
const TP = mT(TOUCH);
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const tT = w(0, 'touch');
  const dx = -560 * (1 - ease(f, tT - 62, 62)); // the big circle rolls in and stops exactly at the touching point
  const big: P = [O1[0] + dx, O1[1]];
  const tDraw = w(2, 'draw');
  const nums = w(3, 'a radius');
  const box = ease(f, w(6, 'rectangle'), 12);
  const tri = ease(f, w(6, 'right triangle'), 12);
  const tAB = w(8, 'b is twelve', 2);
  const tK = w(5, 'go');
  return (
    <>
      <QCard x={1130} y={124} w={730} size={48} pad="20px 32px">
        <span style={{ opacity: ease(f, w(0, 'circles'), 8) }}>Circles with radius 9 and 4 touch each other. </span>
        <span style={{ opacity: ease(f, w(0, 'both'), 8) }}>Both sit on a flat line. </span>
        <span style={{ opacity: ease(f, w(1, 'how'), 8), color: BLU }}>How long is AB?</span>
      </QCard>
      <Ov>
        <circle cx={big[0]} cy={big[1]} r={324} fill={C.card} stroke={C.ink} strokeWidth={5} opacity={ease(f, 4, 12)} />
        <circle cx={O2[0]} cy={O2[1]} r={144} fill={C.card} stroke={C.ink} strokeWidth={5} opacity={ease(f, 4, 12)} />
        <circle cx={O1[0]} cy={O1[1]} r={324} fill="none" stroke={C.ink} strokeWidth={12} opacity={pulse(f, w(4, 'two circles'), 40)} />
        <circle cx={O2[0]} cy={O2[1]} r={144} fill="none" stroke={C.ink} strokeWidth={12} opacity={pulse(f, w(4, 'two circles') + 8, 40)} />
        <Shape pts={[A1, B1, O2, K]} fill={GRN} o={0.18 * box} />
        <Shape pts={[O1, K, O2]} fill={GRN} o={0.18 * tri} />
        <Shape pts={[A1, B1, O2, K]} c={GRN} w={12} o={pulse(f, w(6, 'rectangle'), 60)} />
        <Shape pts={[O1, K, O2]} c={GRN} w={12} o={pulse(f, w(6, 'right triangle'), 60)} />
        <Seg a={[100, 784]} b={[1080, 784]} w={5 + 7 * pulse(f, w(0, 'flat'), 30)} />
        <T x={big[0]} y={310} s={52} o={ease(f, w(0, 'nine'), 8) * (1 - ease(f, nums, 8))}>radius 9</T>
        <T x={945} y={450} s={52} o={ease(f, w(0, 'four'), 8) * (1 - ease(f, nums, 8))}>radius 4</T>
        <Dot p={TP} o={span(f, tT, L(1))} ring={pulse(f, tT, 30)} />
        {/* blue: the length we want */}
        <Seg a={A1} b={B1} p={ease(f, w(1, 'how'), 16)} c={BLU} w={9 + 7 * Math.max(pulse(f, w(5, 'parallel'), 40), pulse(f, w(6, 'as long'), 40))} />
        <Miss a={O1} b={A1} t={tDraw} />
        <Miss a={O2} b={B1} t={tDraw + 14} />
        <Miss a={O1} b={O2} t={w(2, 'join')} />
        <Seg a={O1} b={O2} c={AMB} w={15} o={Math.max(pulse(f, w(4, 'line up'), 40), pulse(f, w(7, 'longest'), 50))} />
        <Dot p={TP} o={ease(f, w(4, 'touching'), 8)} ring={pulse(f, w(4, 'touching'), 30)} />
        <Miss a={O2} b={K} t={tK} d={26} />
        <Tick a={A1} b={B1} t={0.35} n={2} o={ease(f, w(6, 'as long'), 8)} />
        <Tick a={K} b={O2} t={0.35} n={2} o={ease(f, w(6, 'as long'), 8)} />
        <Corner v={A1} a={O1} b={B1} o={ease(f, w(3, 'right angle'), 8)} />
        <Corner v={B1} a={O2} b={[1080, 784]} o={ease(f, w(3, 'right angle') + 6, 8)} />
        <Corner v={K} a={O1} b={O2} o={ease(f, w(6, 'right triangle') + 6, 8)} />
        <Dot p={O1} o={ease(f, tDraw - 8, 8)} ring={pulse(f, w(2, 'centers'), 26)} />
        <Dot p={O2} o={ease(f, tDraw - 8, 8)} ring={Math.max(pulse(f, w(2, 'centers'), 26), pulse(f, w(5, 'small'), 34))} />
        <Dot p={A1} o={ease(f, w(1, 'a and'), 8)} />
        <Dot p={B1} o={ease(f, w(1, 'b'), 8)} />
        <T x={460} y={818} o={ease(f, w(1, 'a and'), 8)}>A</T>
        <T x={892} y={818} o={ease(f, w(1, 'b'), 8)}>B</T>
        <T x={676} y={818} s={50} c={BLU} o={ease(f, w(1, 'long'), 8) * (1 - ease(f, tAB - 6, 6))}>?</T>
        <T x={676} y={818} s={50} c={BLU} o={ease(f, tAB, 8)}>12</T>
        {/* a bar over the whole radius: beside the 5 a bare 9 would read as the upper part only */}
        <Dim a={[404, O1[1]]} b={[404, A1[1]]} t="9" s={56} halo={C.card} o={ease(f, nums, 8)} />
        <T x={928} y={712} s={56} o={ease(f, nums + 6, 8)}>4</T>
        <T at={beside(O1, O2, 0.45, 44)} s={56} c={PUR} o={ease(f, w(4, 'thirteen'), 8)}>13</T>
        <T x={494} y={712} s={56} o={ease(f, w(7, 'four'), 8)}>4</T>
        <T x={496} y={582} s={56} c={PUR} o={ease(f, w(7, 'five'), 8)}>5</T>
        <Shape pts={[O1, K, O2]} c={C.ink} w={9} o={pulse(f, w(8, 'thirteen'), 50) * 0.6} />
      </Ov>
      <Say x={1130} y={450} w={730} start={w(2, 'circles')} out={w(4, 'nine') - 6} size={56} weight={900}>Signal: circles touch</Say>
      <Say x={1130} y={530} w={730} start={tDraw} out={w(4, 'nine') - 6} size={56} weight={900} color={AMB}>radius to each spot</Say>
      <Say x={1130} y={610} w={730} start={w(2, 'join')} out={w(4, 'nine') - 6} size={56} weight={900} color={AMB}>join the centers</Say>
      <EqRow x={1130} y={435} size={72} plain ps={['9', '+4', '=13']} ts={[w(4, 'nine'), w(4, 'plus'), w(4, 'thirteen')]} />
      <EqRow x={1130} y={530} size={72} plain ps={['9', '-4', '=5']} ts={[w(7, 'nine'), w(7, 'minus'), w(7, 'five')]} />
      <EqRow x={1130} y={628} size={64} plain ps={['13^2', '-5^2', '=144', '=12^2']} ts={[w(8, 'thirteen'), w(8, 'minus'), w(8, 'one hundred'), w(8, 'twelve squared')]} />
      <EqRow x={1130} y={725} size={84} ps={['AB', '=12']} ts={[w(8, 'a b'), tAB]} />
      <Chime at={tAB + 4} />
    </>
  );
};

// ================================================================= EXAMPLE 2
const [A, B, Cc, D, E] = [HH.A, HH.B, HH.C, HH.D, HH.E].map(mH);
const CH2 = ['8', '46', '54', '62', '92'].map((n) => `${n}\\sqrt3`);
const chip2 = (i: number, size = 52) => <Tex tex={CH2[i]} size={size} />;

const Ex2Layout: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string) => (pause ? -20 : wf(scene, i, s));
  return (
    <>
      <QCard x={760} y={124} w={1100} size={50} pad="18px 36px">
        In quadrilateral ABCD, <span style={{ opacity: ease(f, w(0, 'angle'), 8) }}>angle A is 60°. </span>
        <span style={{ opacity: ease(f, w(0, 'angles b'), 8) }}>Angles B and D are right angles. </span>
        <span style={{ opacity: ease(f, w(1, 'b c'), 8) }}>BC = 10</span><span style={{ opacity: ease(f, w(1, 'c d'), 8) }}> and CD = 4. </span>
        <span style={{ opacity: ease(f, w(1, 'what'), 8), color: BLU }}>What is the area?</span>
      </QCard>
      <Ov>
        <FigH fill={mix(ease(f, w(1, 'area'), 10), '#ffffff', BLU_T)} ang={ease(f, w(0, 'sixty'), 8)} cor={ease(f, w(0, 'right'), 8)} ten={ease(f, w(1, 'ten'), 8)} four={ease(f, w(1, 'four'), 8)} />
      </Ov>
      {CH2.map((_, i) => <ChipAt key={i} cx={940} y={372 + i * 94} i={i} size={54} c={{ label: chip2(i), start: pause ? -20 : 60 + 4 * i }} />)}
      {pause && <Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} />}
    </>
  );
};
export const Ex2: SceneComponent = ({ scene }) => <Ex2Layout scene={scene} />;
export const Try2: SceneComponent = ({ scene }) => <Ex2Layout scene={scene} pause />;

// ----------------------------------------------------------------- ex2-solve
const X0 = 810;
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const [m1, m2] = [w(2, 'past d'), w(2, 'past c')];
  const big = ease(f, w(3, 'triangle'), 14);
  const t30 = w(3, 'thirty');
  const tTake = w(10, 'take');
  const off = ease(f, w(10, 'away'), 34); // the tip lifts off
  const tAns = w(10, 'is b', 1);
  const right = w(4, 'right angle');
  const tip = Math.max(span(f, w(4, 'tip'), L(5)), ease(f, w(9, 'tip'), 10)); // purple instead of green, not on top of it (that looks blue)
  // reference 30-60-90 triangle, sides 1, √3, 2
  const k = 190;
  const [ra, rb, re]: P[] = [[1570, 500], [1570 + k, 500], [1570 + k, 500 - k * Math.sqrt(3)]];
  const ref = span(f, w(5, 'triangle'), L(8));
  const [rl, rs, rm] = [w(5, 'longest'), w(5, 'shortest'), w(5, 'middle')];
  const glow = (t: number) => 5 + 8 * pulse(f, t, 40);
  const lift = { transform: `translate(${60 * off} ${-40 * off})`, opacity: 1 - ease(f, w(10, 'away') + 12, 24) };
  const back = 1 - ease(f, tTake, 10);
  return (
    <>
      <Ov>
        {/* fills and the ghost lie under the figure, so its labels stay readable */}
        <Shape pts={[D, E, Cc]} fill="#e3e6ee" c={C.muted} dash w={4} o={ease(f, w(1, 'tip'), 10) * (1 - ease(f, m2 + 30, 8)) * (0.75 + 0.25 * Math.cos(f / 6))} />
        <g {...lift}>
          <Shape pts={[D, E, Cc]} fill={GRN} o={0.18 * big * (1 - tip)} />
          <Shape pts={[D, E, Cc]} fill={PUR} o={0.3 * tip} />
        </g>
        <FigH fill={mix(big * back, BLU_T, '#d0f2e5')} />
        <Wedge v={A} a={B} b={D} r={74} c={C.ink} open w={14} o={Math.max(pulse(f, w(0, 'sixty'), 50), pulse(f, w(3, 'sixty'), 40))} />
        <Corner v={B} a={A} b={Cc} w={11} o={pulse(f, w(3, 'ninety'), 40)} />
        {/* line 0: the two sides that lean towards each other */}
        <Seg a={A} b={D} w={12} o={pulse(f, w(0, 'familiar'), 60)} />
        <Seg a={B} b={Cc} w={12} o={pulse(f, w(0, 'familiar'), 60)} />
        {/* line 1: the cut and the ghost of the tip */}
        <Seg a={D} b={Cc} c={RED} w={13} o={pulse(f, w(1, 'cut'), 44)} />
        {/* the tip, with everything that belongs to it, lifts off on line 10 */}
        <g {...lift}>
          <Miss a={D} b={E} t={m1} d={34} />
          <Miss a={Cc} b={E} t={m2} d={34} />
          <T x={654} y={160} o={ease(f, w(2, 'at e', 1), 8)}>E</T>
          <Wedge v={E} a={A} b={B} r={92} c={C.ink} open o={ease(f, w(3, 'angle'), 8)} />
          <T x={692} y={228} s={50} o={ease(f, t30, 8)}>30°</T>
          <T x={654} y={318} s={54} c={PUR} o={ease(f, w(6, 'eight'), 8)}>8</T>
          <T x={478} y={262} s={52} c={PUR} o={ease(f, w(6, 'e is four', 2), 8)}>4√3</T>
          <Corner v={D} a={E} b={Cc} s={24} w={5 + 6 * pulse(f, right, 40)} o={ease(f, right, 8)} />
        </g>
        <Shape pts={[A, B, E]} c={GRN} w={11} o={Math.max(pulse(f, w(3, 'triangle'), 60), pulse(f, w(8, 'triangle'), 60))} />
        <Shape pts={[A, B, Cc, D]} c={BLU} w={10} o={ease(f, w(10, 'forty'), 10)} />
        <Shape pts={[A, B, E]} c={C.ink} w={9} o={pulse(f, w(4, 'both'), 44)} />
        <Shape pts={[D, Cc, E]} c={C.ink} w={9} o={pulse(f, w(4, 'both') + 10, 44)} />
        <Shape pts={[D, Cc, E]} c={PUR} w={10} o={pulse(f, w(6, 'tip'), 40)} />
        <Seg a={D} b={Cc} w={13} o={pulse(f, w(6, 'shortest') + 6, 40)} />
        <Dim a={[758, E[1]]} b={[758, B[1]]} t="18" c={PUR} s={54} o={ease(f, w(7, 'eighteen'), 8) * back} />
        <T x={478} y={788} s={52} c={PUR} o={ease(f, w(7, 'is six', 1), 8) * (1 - ease(f, w(10, 'forty'), 8))}>6√3</T>
        <T x={478} y={600} s={64} c={BLU} halo="none" o={ease(f, w(10, 'forty'), 8)}>46√3</T>
        {/* reference triangle */}
        <g opacity={ref}>
          <Shape pts={[ra, rb, re]} fill={C.card} c={C.ink} />
          <Corner v={rb} a={ra} b={re} s={24} />
          <Seg a={ra} b={re} w={glow(rl)} /><Seg a={ra} b={rb} w={glow(rs)} /><Seg a={rb} b={re} w={glow(rm)} />
          <T at={beside(ra, re, 0.5, 40)} s={60} o={ease(f, w(5, 'twice'), 8)}>2</T>
          <T x={1665} y={540} s={60} o={ease(f, rs, 8)}>1</T>
          <T x={1815} y={345} s={60} o={ease(f, w(5, 'root'), 8)}>√3</T>
        </g>
      </Ov>
      <Say x={X0} y={150} w={1000} start={w(0, 'signal')} out={L(3)} size={60} weight={900}>Signal: odd shape, <span style={{ opacity: ease(f, w(0, 'sixty'), 8) }}>60° angle</span></Say>
      <Say x={X0} y={250} w={1000} start={w(1, 'triangle')} out={L(3)} size={60}>a triangle with its tip cut off?</Say>
      <Say x={X0} y={350} w={1000} start={w(2, 'stretch')} out={L(3)} size={56} weight={900} color={AMB}>stretch AD <span style={{ opacity: ease(f, w(2, 'and side'), 8) }}>and BC</span> <span style={{ opacity: ease(f, w(2, 'until'), 8) }}>until they meet</span></Say>
      <Say x={X0} y={150} w={1000} start={w(3, 'big')} out={L(5)} size={56} weight={900} color={DKG}>big triangle ABE</Say>
      <EqRow x={X0} y={225} size={72} plain out={L(5)} ps={['180^\\circ', '-60^\\circ', '-90^\\circ', '=30^\\circ']} ts={[w(3, 'has'), w(3, 'sixty'), w(3, 'ninety'), t30]} />
      <Say x={X0} y={370} w={1000} start={w(4, 'tip')} out={L(5)} size={56} weight={900} color={PUR}>tip CDE<span style={{ opacity: ease(f, right, 8), color: C.ink }}>: right angle at D</span></Say>
      <Say x={X0} y={490} w={1000} start={w(4, 'both')} out={L(5)} size={64} weight={900}>both: {['thirty', 'sixty', 'ninety'].map((x, i) => <span key={x} style={{ opacity: ease(f, w(4, x), 8) }}>{i ? '-' : ''}{[30, 60, 90][i]}</span>)}</Say>
      <Pill x={X0} y={600} w={1040} t="Core Formula: Special right triangles" color={BLU} size={50} o={span(f, w(5, 'triangle'), L(7))} />
      <EqRow x={X0} y={130} size={62} plain ps={['CE', '=8']} ts={[w(6, 'c e'), w(6, 'eight')]} />
      <EqRow x={X0 + 300} y={130} size={62} plain ps={['DE', '=4\\sqrt3']} ts={[w(6, 'd e'), w(6, 'e is four', 2)]} />
      <EqRow x={X0} y={208} size={62} plain ps={['BE', '=10', '+8', '=18']} ts={[w(7, 'b e'), w(7, 'ten'), w(7, 'plus'), w(7, 'eighteen')]} />
      <EqRow x={X0} y={286} size={62} plain ps={['AB', '=18', '\\div\\sqrt3', '=6\\sqrt3']} ts={[w(7, 'divide'), w(7, 'divide'), w(7, 'by root'), w(7, 'is six', 1)]} />
      <EqRow x={X0} y={374} size={70} plain ps={['\\text{big: }', '\\tfrac12', '\\cdot 6\\sqrt3', '\\cdot 18', '=54\\sqrt3']} ts={[w(8, 'big'), w(8, 'half'), w(8, 'six'), w(8, 'times'), w(8, 'fifty')]} />
      <EqRow x={X0} y={494} size={70} plain ps={['\\text{tip: }', '\\tfrac12', '\\cdot 4', '\\cdot 4\\sqrt3', '=8\\sqrt3']} ts={[w(9, 'tip'), w(9, 'half'), w(9, 'four'), w(9, 'times'), w(9, 'eight')]} />
      <EqRow x={X0} y={612} size={76} ps={['54\\sqrt3', '-8\\sqrt3', '=46\\sqrt3']} ts={[tTake, w(10, 'tip'), w(10, 'forty')]} />
      <Chs x={X0} y={735} size={50} gap={8} items={CH2.map((_, i) => ({ label: chip2(i, 48), start: L(8) - 20, right: i === 1 ? tAns : undefined, dim: i !== 1 ? tAns : undefined }))} />
      <Chime at={tAns + 6} v={0.38} />
      <Confetti x={1180} y={740} start={tAns} seed={3} />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const why = [
    { t: w(0, 'a eight'), r: w(0, 'only'), s: <>only the tip</> },
    { t: -20, r: -20, s: <>whole − tip</> },
    { t: w(0, 'c fifty'), r: w(0, 'forgets'), s: <>the tip is still there</> },
    { t: w(1, 'd sixty'), r: w(1, 'adds'), s: <><Tex tex="54\sqrt3+8\sqrt3" size={54} />: tip added</> },
    { t: w(1, 'e ninety'), r: w(1, 'forgets'), s: <><Tex tex="6\sqrt3\cdot18-4\cdot4\sqrt3" size={54} />: no ½</> },
  ];
  const [rA, rC, rD, rE] = [why[0].r, why[2].r, why[3].r, why[4].r];
  const tipO = Math.max(span(f, rA, why[2].t), span(f, rD, why[4].t));
  const all = Math.max(span(f, rC, why[3].t), span(f, rD, why[4].t));
  const dbl = ease(f, rE, 12);
  return (
    <>
      <Ov>
        <FigH ten={0} four={0} />
        <Shape pts={[A, B, E]} fill={RED} o={0.2 * all} />
        <Shape pts={[A, B, E]} c={RED} w={9} o={all} />
        <Shape pts={[A, B, E, [A[0], E[1]]]} fill={RED} c={RED} w={6} o={0.2 * dbl} />
        <Shape pts={[A, B, E, [A[0], E[1]]]} c={RED} w={8} o={dbl} />
        <Miss a={D} b={E} t={-60} /><Miss a={Cc} b={E} t={-60} />
        <Shape pts={[D, Cc, E]} fill={RED} c={RED} w={9} o={0.4 * tipO} />
        <T x={576} y={346} s={76} c={RED} o={span(f, rD, why[4].t)} halo="none">+</T>
        <T x={654} y={160}>E</T>
      </Ov>
      <Say x={800} y={136} w={900} start={0} size={56} weight={900} color={C.muted}>Check every choice</Say>
      {CH2.map((_, i) => (
        <div key={i}>
          <Mk x={800} y={250 + i * 115} ok={i === 1} start={why[i].t} size={56} />
          <ChipAt cx={985} y={236 + i * 115} i={i} size={58} c={{ label: chip2(i, 54), start: -20, right: i === 1 ? -20 : undefined, red: i !== 1 ? why[i].t : undefined }} />
          <Say x={1120} y={248 + i * 115} w={780} start={why[i].r} size={50} color={i === 1 ? DKG : RED}>{why[i].s}</Say>
        </div>
      ))}
    </>
  );
};
