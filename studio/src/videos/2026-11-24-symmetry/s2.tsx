import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { ChipAt } from './choices';
import { ANN, Av, BEN, Chip, Fig, FR, FX, FY, GREYK, LINK, OUT, Ov, SEC, SideLabel, swapAt, TIE, TRI, TurnArrow } from './kit';
import { Chime, Eq, Hi, parts, QCard, Say, sq, TICK, wf } from './parts';

/** 1 from frame a to frame b, with short fades. */
const span = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

// ================================================================= EXAMPLE 1
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const prod = ['7', '\\times 6', '\\times 5', '\\times 4\\times 3\\times 2', '\\times 1', '=5040'];
  const prodT = [...sq(scene, 3, 'seven seven six five down one').slice(1), wf(scene, 3, 'five thousand forty')];
  const tKids = wf(scene, 0, 'seven');
  const tE = wf(scene, 0, 'eva');
  const tF = wf(scene, 0, 'finn');
  const tSwap = wf(scene, 4, 'trade');
  const spots = [0, 1, 2, 3, 4, 5, 6].map((k) => [960 + (k - 3) * 170, 410] as [number, number]);
  const sw = swapAt(f, tSwap, spots[1], spots[4], -1, 50, 28);
  const sw2 = swapAt(f, tSwap, spots[4], spots[1], 1, 80, 28);
  const swapped = f >= tSwap + 28;
  const [half, ans] = [wf(scene, 5, 'exactly half'), wf(scene, 5, 'two thousand five hundred twenty')];
  const res = ['5040 \\div 2', '=2520'];
  return (
    <>
      <QCard x={60} y={124} w={1800} size={50} pad="22px 40px">
        <span>Seven kids line up. Eva must stand somewhere <Hi on={wf(scene, 2, 'in front of')}>in front of</Hi> Finn, not always right in front. </span>
        <span style={{ opacity: ease(f, L(1, 0), 8) }}>How many orders are possible?</span>
      </QCard>
      {spots.map((p, k) => <Av key={k} x={p[0]} y={p[1]} s={104} l="" color={GREYK} o={ease(f, tKids + 3 * k, 8) * (k === 1 ? 1 - ease(f, tE, 6) : k === 4 ? 1 - ease(f, tF, 6) : 1)} />)}
      <Av x={sw[0]} y={sw[1]} s={104} l="E" color={ANN} o={ease(f, tE, 6)} />
      <Av x={sw2[0]} y={sw2[1]} s={104} l="F" color={BEN} o={ease(f, tF, 6)} />
      <Say x={960} y={530} w={1400} align="center" start={wf(scene, 2, 'same role')} out={L(3, 0)} size={56} color={LINK} weight={900}>Eva and Finn: same role</Say>
      {/* line 3: the count without the rule, built left to right */}
      {prodT.map((t, i) => <Eq key={i} x={240} y={560} start={t} out={L(4, 0)} size={84} tex={parts(prod, i)} />)}
      {/* line 4: Eva and Finn trade places */}
      <Chip x={660} y={530} w={600} t={swapped ? 'Finn is in front' : 'Eva is in front'} color={swapped ? BEN : ANN} solid o={span(f, L(4, 0), L(5, 0))} />
      <Say x={960} y={525} w={1400} align="center" start={wf(scene, 5, 'never')} size={56} color={TIE} weight={900}>never the same spot: no ties</Say>
      {[half, ans].map((t, i) => <Eq key={i} x={560} y={650} start={t} size={96} color={i ? C.green : C.ink} tex={parts(res, i)} />)}
      <Chime at={ans + 4} />
      <Confetti x={960} y={820} start={ans} seed={5} />
    </>
  );
};

// ================================================================= EXAMPLE 2
const CH2 = ['36', '54', '72', '90', '108'];
const CHX = 1080;
const chY = (i: number) => 306 + i * 98;
const Q2 = 'A circle touches all four sides of a square with side 12. Both diagonals are drawn. What is the total shaded area?';

const Ex2Layout: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const on = (i: number, phrase: string, d = 10) => (pause ? 1 : ease(f, wf(scene, i, phrase), d));
  return (
    <>
      <QCard x={60} y={124} w={1800} size={48} pad="16px 40px"><span style={{ opacity: on(0, 'example') }}>{Q2}</span></QCard>
      <Ov>
        <Fig o={on(0, 'a circle')} diag={on(1, 'diagonals')} shade={on(1, 'drawn', 16)} />
        <SideLabel o={on(0, 'side twelve')} />
      </Ov>
      {CH2.map((c, i) => <ChipAt key={i} cx={CHX} y={chY(i)} i={i} size={56} c={{ label: c, start: pause ? 0 : wf(scene, 0, 'twelve') + 4 * i }} />)}
      {pause && <Countdown scene={scene} seconds={5} x={1550} y={580} tick={TICK} />}
    </>
  );
};
export const Ex2: SceneComponent = ({ scene }) => <Ex2Layout scene={scene} />;
export const Try2: SceneComponent = ({ scene }) => <Ex2Layout scene={scene} pause />;

// ----------------------------------------------------------------- ex2-solve
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, phrase: string, skip = 0) => wf(scene, i, phrase, skip);
  const tTop = w(3, 'quarter turn');
  const tBot = w(4, 'do the same');
  // line 6 counts the pieces where they were at the start, so both turned pieces go back
  const back = 1 - ease(f, L(6, 0), 24);
  const rotTop = 90 * ease(f, tTop + 8, 36) * back;
  const rotBot = 90 * ease(f, tBot + 4, 36) * back;
  // the drawing without its shading is what looks the same after a quarter turn
  const shade = 1 - span(f, w(0, 'the figure') - 10, w(1, 'each has'));
  const tFour = w(1, 'four equal');
  const tAns = w(5, 'answer is c');
  const glow = span(f, w(5, 'two full'), L(6, 0));
  const area = ['12\\times 12', '=144'];
  const half = ['144\\div 2', '=72'];
  const chk = ['18\\pi', '+(72-18\\pi)'];
  const tCancel = w(6, 'cancel');
  return (
    <>
      <Ov>
        <Fig rotTop={rotTop} rotBot={rotBot} ghost shade={shade}>
          {/* line 1: the four triangles in turn */}
          {(['top', 'right', 'bottom', 'left'] as const).map((t, i) => <path key={t} d={TRI[t]} fill="none" stroke={LINK} strokeWidth={12} strokeLinejoin="round" opacity={span(f, tFour + 14 * i, tFour + 14 * i + 16)} />)}
          {/* line 2: the shaded pieces light up: inside (top, bottom), then outside (left, right) */}
          {(['top', 'bottom'] as const).map((k) => <path key={k} d={SEC[k]} fill="none" stroke={ANN} strokeWidth={12} opacity={span(f, w(2, k), w(2, 'in the left')) + span(f, w(6, 'inside'), w(6, 'outside'))} />)}
          {(['left', 'right'] as const).map((k) => <path key={k} d={OUT[k]} fill="none" stroke={BEN} strokeWidth={12} opacity={span(f, w(2, k), L(3, 0)) + span(f, w(6, 'outside'), tCancel)} />)}
          {/* line 5: the two full triangles glow */}
          <path d={TRI.right} fill="none" stroke={C.green} strokeWidth={14} opacity={glow} />
          <path d={TRI.left} fill="none" stroke={C.green} strokeWidth={14} opacity={glow} />
        </Fig>
        <SideLabel />
        <TurnArrow o={span(f, w(0, 'looks the same'), L(1, 0))} />
        <TurnArrow o={span(f, tTop, L(4, 0))} />
        <TurnArrow o={span(f, tBot, L(5, 0))} a0={75} a1={130} />
      </Ov>
      <Say x={1010} y={140} w={880} start={w(0, 'looks the same')} out={L(1, 0)} size={50} color={LINK} weight={900}>same lines after a quarter turn</Say>
      <Say x={1010} y={140} w={880} start={tFour} out={L(3, 0)} size={56} color={LINK} weight={900}>4 equal triangles</Say>
      <Say x={1010} y={140} w={880} start={w(3, 'swap')} out={L(5, 0)} size={56} color={LINK} weight={900}>swap: turn the piece</Say>
      {[w(5, 'twelve times'), w(5, 'one hundred')].map((t, i) => <Eq key={i} x={1010} y={110} start={t} out={L(6, 0)} size={64} tex={parts(area, i)} />)}
      {[w(5, 'half is'), w(5, 'seventy two')].map((t, i) => <Eq key={i} x={1010} y={195} start={t} out={L(6, 0)} size={64} color={i ? C.green : C.ink} tex={parts(half, i)} />)}
      {[w(6, 'eighteen pi'), w(6, 'seventy two')].map((t, i) => <Eq key={i} x={1010} y={150} start={t} out={tCancel} size={64} tex={parts(chk, i)} />)}
      <Eq x={1010} y={150} start={tCancel} size={64} tex={String.raw`\textcolor{#ef4343}{\cancel{18\pi}}+(72-\textcolor{#ef4343}{\cancel{18\pi}})=72`} />
      {CH2.map((c, i) => <ChipAt key={i} cx={CHX} y={chY(i)} i={i} size={56} c={{ label: c, start: -20, right: i === 2 ? tAns : undefined, dim: i !== 2 ? tAns : undefined }} />)}
      <Chime at={tAns + 4} />
      <Confetti x={1500} y={560} start={tAns} seed={3} />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const [tA, tE, tB, tD] = [wf(scene, 0, 'thirty six'), wf(scene, 0, 'one hundred eight'), wf(scene, 1, 'fifty four'), wf(scene, 2, 'ninety')];
  const why: { t: number; s: string }[] = [
    { t: tA, s: '1 triangle' },
    { t: tB, s: '18π, with π ≈ 3' },
    { t: -20, s: 'half the square' },
    { t: tD, s: '144 − 54' },
    { t: tE, s: '3 triangles' },
  ];
  return (
    <>
      <Ov>
        <Fig />
        <SideLabel />
        <path d={TRI.right} fill="none" stroke={C.red} strokeWidth={12} opacity={span(f, tA, tE)} />
        {(['top', 'right', 'bottom'] as const).map((k) => <path key={k} d={TRI[k]} fill="none" stroke={C.red} strokeWidth={12} opacity={span(f, tE, L(1, 0))} />)}
        {(['top', 'bottom'] as const).map((k) => <path key={k} d={SEC[k]} fill="none" stroke={C.red} strokeWidth={14} opacity={span(f, tB, L(2, 0))} />)}
        {/* 90 = everything except the two shaded inside pieces */}
        <path d={`M ${FX - FR} ${FY - FR} h ${2 * FR} v ${2 * FR} h ${-2 * FR} Z ${SEC.top} ${SEC.bottom}`} fillRule="evenodd" fill={C.red} fillOpacity={0.22} stroke={C.red} strokeWidth={10} opacity={ease(f, tD, 8)} />
      </Ov>
      {CH2.map((c, i) => (
        <div key={i}>
          <ChipAt cx={CHX} y={chY(i)} i={i} size={56} c={{ label: c, start: -20, right: i === 2 ? -20 : undefined, red: i === 2 ? undefined : why[i].t }} />
          <Say x={CHX + 130} y={chY(i) + 12} w={640} start={why[i].t} size={52} color={i === 2 ? C.green : C.red}>{why[i].s}</Say>
        </div>
      ))}
      <Say x={60} y={126} w={900} start={0} size={56} color={C.muted} weight={900}>The wrong choices</Say>
    </>
  );
};
