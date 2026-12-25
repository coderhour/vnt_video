import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import {
  Arc, Card, Chip, ChoiceCol, Dot, Lbl, Main, MainPathsDashed, NEVER, Poly, QuestionCard, RA, RAmarks, Seg, Svg, Ticks, TICK, Tx, TurnTri, keys, win,
  MA, MB, MC, MD, MF_AB, MF_BC, MF_CA, MH, MO, MR, lerpV,
} from './parts';

const OLD = -1000;
export const QTEXT = 'A triangle has side lengths 13, 14, and 15. What is the sum of the distances from the center of the circle through its vertices to the three sides?';
const stag = (a: number): number[] => [a, a + 10, a + 20];

export const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const l0 = L(0, 0.3), l1 = L(1, 0);
  return (
    <>
      <Main map={1} tower={0} />
      <Svg>
        {[MA, MB, MC].map((p, i) => (
          <g key={i}>
            <Seg p={MO} q={p} a={l0 + i * 8} b={l1} color={C.primary} w={8} />
            <Ticks p={MO} q={p} a={l0 + i * 8 + 10} b={l1} n={1} />
          </g>
        ))}
      </Svg>
      <MainPathsDashed a={stag(l1 + 4)} />
      <RAmarks a={stag(l1 + 16)} />
      <Lbl x={1000} y={360} a={8} b={l1} align="left" size={56} color={C.amber}>● town</Lbl>
      <Lbl x={1000} y={460} a={16} b={l1} align="left" size={56} color={C.primary}>▲ tower</Lbl>
      <Lbl x={1000} y={560} a={24} b={l1} align="left" size={56} color={C.muted}>━ road</Lbl>
      <Lbl x={1200} y={460} a={l1 + 30} size={110} color={C.violet}>total = ?</Lbl>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const map = 1 - ease(f, 0, 50);
  return (
    <>
      <Main map={map} tower={0} letters={L(0, 0.3)} sides={[L(0, 0.55), L(0, 0.7), L(0, 0.85)]} circle={L(1, 0.1)} o={L(1, 0.6)} />
      <Lbl x={MO[0]} y={MO[1] - 38} a={L(1, 0.65)} color={C.primary} size={52}>O</Lbl>
      <MainPathsDashed a={stag(L(2, 0.3))} />
      <RAmarks a={stag(L(2, 0.3) + 12)} />
      <QuestionCard text={QTEXT} />
      <Tx x={1500} y={560} a={L(2, 0.6)} tex="\text{sum} = {?}" size={80} color={C.violet} align="center" />
      <ChoiceCol x={780} y={360} start={(i) => [L(3, 0.2), L(3, 0.5), L(3, 0.8), L(4, 0.1), L(4, 0.55)][i]} />
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const slant: [number, number] = [173, 540];
  const fade = win(f, L(2, 0.05), L(2, 0.5));
  const l2 = L(2, 0.55);
  return (
    <>
      <Main letters={OLD} sides={[OLD, OLD, OLD]} circle={OLD} o={OLD} />
      <Lbl x={MO[0]} y={MO[1] - 38} a={OLD} color={C.primary} size={52}>O</Lbl>
      <Svg>
        <Seg p={MO} q={slant} a={L(2, 0.05)} b={L(2, 0.5)} color={C.muted} w={7} dash="2 14" />
        <Seg p={MO} q={MF_AB} a={l2} color={C.violet} w={9} dash="2 15" />
        <RA p={MF_AB} q={MO} r={MA} a={l2 + 12} color={C.violet} />
      </Svg>
      <MainPathsDashed a={[NEVER, l2 + 24, l2 + 34]} />
      <RAmarks a={[NEVER, l2 + 36, l2 + 46]} />
      <Chip x={MA[0] + 36} y={MA[1] - 10} a={L(1, 0.2)} color={C.amber} size={44}>town</Chip>
      <Chip x={10} y={MB[1] + 70} a={L(1, 0.3)} color={C.amber} size={44}>town</Chip>
      <Chip x={MC[0] - 20} y={MC[1] + 90} a={L(1, 0.4)} color={C.amber} size={44}>town</Chip>
      <Lbl x={800} y={230} a={L(1, 0.15)} align="left" size={56} color={C.amber}>town = vertex</Lbl>
      <Lbl x={800} y={330} a={L(1, 0.6)} align="left" size={56} color={C.primary}>tower = center O</Lbl>
      <Lbl x={800} y={460} a={L(2, 0.1)} align="left" size={52} weight={800}>shortest way, at a right angle</Lbl>
      <Tx x={800} y={600} a={L(2, 0.7)} tex="{?} + {?} + {?}" size={96} color={C.violet} />
      <div style={{ display: 'none' }}>{fade}</div>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Main letters={OLD} sides={[OLD, OLD, OLD]} circle={OLD} o={OLD} />
    <Lbl x={MO[0]} y={MO[1] - 38} a={OLD} color={C.primary} size={52}>O</Lbl>
    <MainPathsDashed a={[OLD, OLD, OLD]} />
    <RAmarks a={[OLD, OLD, OLD]} />
    <QuestionCard text={QTEXT} a={OLD} />
    <ChoiceCol x={780} y={360} start={() => OLD} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

export const SolPlan: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const G = C.primary;
  return (
    <>
      <Main letters={OLD} sides={[NEVER, NEVER, NEVER]} circle={OLD} circleOp={0.35} o={OLD} />
      <Lbl x={MO[0]} y={MO[1] - 38} a={OLD} color={G} size={52}>O</Lbl>
      <Svg>
        <Poly p={[MO, MB, MC]} a={L(0, 0.5)} fill="rgba(12,194,129,0.14)" />
        <Poly p={[MO, MF_BC, MC]} a={L(2, 0.05)} fill="rgba(123,97,255,0.2)" />
        <Poly p={[MO, MF_CA, MC]} a={L(3, 0.05)} b={L(3, 0.2)} fill="rgba(123,97,255,0.2)" />
        <Poly p={[MO, MF_AB, MB]} a={L(3, 0.2)} b={L(3, 0.35)} fill="rgba(123,97,255,0.2)" />
        <Seg p={MO} q={MB} a={L(0, 0.2)} color={G} w={8} />
        <Seg p={MO} q={MC} a={L(0, 0.3)} color={G} w={8} />
        <Ticks p={MO} q={MB} a={L(0, 0.4)} n={2} />
        <Ticks p={MO} q={MC} a={L(0, 0.45)} n={2} />
        <Seg p={MO} q={MF_BC} a={L(1, 0.1)} color={C.violet} w={9} dash="2 15" />
        <RA p={MF_BC} q={MO} r={MC} a={L(1, 0.3)} color={C.violet} />
        <Seg p={MO} q={MF_CA} a={L(3, 0.05)} color={C.violet} w={9} dash="2 15" />
        <Seg p={MO} q={MF_AB} a={L(3, 0.2)} color={C.violet} w={9} dash="2 15" />
        <RA p={MF_CA} q={MO} r={MA} a={L(3, 0.1)} color={C.violet} />
        <RA p={MF_AB} q={MO} r={MA} a={L(3, 0.25)} color={C.violet} />
      </Svg>
      <Lbl x={254} y={700} a={L(1, 0.7)} color={C.amber} size={56}>7</Lbl>
      <Lbl x={506} y={700} a={L(1, 0.75)} color={C.amber} size={56}>7</Lbl>
      <Lbl x={535} y={622} a={L(2, 0.6)} color={G} size={60} bg="rgba(255,255,255,0.85)">R</Lbl>
      <Tx x={800} y={200} a={L(0, 0.4)} tex="OB = OC" size={64} />
      <Tx x={800} y={300} a={L(0, 0.8)} tex="\triangle OBC\ \text{is isosceles}" size={56} />
      <Tx x={800} y={450} a={L(3, 0.4)} tex="(\text{half the side})^2 + \text{distance}^2" size={54} />
      <Tx x={800} y={535} a={L(3, 0.5)} tex="= R^2" size={64} />
      <Tx x={800} y={680} a={L(3, 0.75)} tex="R = {?}" size={96} color={G} pulse={L(3, 0.75)} />
    </>
  );
};

export const SolHeight: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const dx = -100 * keys(f, [[L(2, 0.1), 0], [L(2, 0.4), 1]]);
  const B = C.blue;
  const s = 28;
  const T1: [number, number][] = [[900, 520], [1040, 520], [1040, 520 - 12 * s]];
  const T2: [number, number][] = [[1140, 520], [1392, 520], [1140, 520 - 12 * s]];
  const pt = (p: [number, number][]) => p.map((q) => q.join(',')).join(' ');
  const o1 = win(f, L(1, 0.05));
  const tr = (d: number) => `translate(${d} 0)`;
  const g12 = 1 - win(f, L(2, 0.1));
  return (
    <>
      <Main letters={OLD} sides={[OLD, NEVER, OLD]} circle={OLD} circleOp={0.12} o={NEVER} />
      <Svg>
        <Seg p={MA} q={MH} a={L(0, 0.2)} color={B} w={9} />
        <RA p={MH} q={MA} r={MC} a={L(0, 0.6)} color={B} s={26} />
        <g opacity={o1}>
          <polygon points={pt(T1)} fill={`${B}33`} stroke={B} strokeWidth={6} strokeLinejoin="round" />
          <g transform={tr(dx)}><polygon points={pt(T2)} fill={`${C.primary}33`} stroke={C.primary} strokeWidth={6} strokeLinejoin="round" /></g>
          <polyline points="1014,520 1014,494 1040,494" fill="none" stroke={C.ink} strokeWidth={4} />
          <g transform={tr(dx)}><polyline points="1140,494 1166,494 1166,520" fill="none" stroke={C.ink} strokeWidth={4} /></g>
        </g>
      </Svg>
      <Lbl x={970} y={565} a={L(1, 0.2)} size={52}>5</Lbl>
      <Lbl x={912} y={320} a={L(1, 0.2)} size={52}>13</Lbl>
      <div style={{ opacity: g12 }}><Lbl x={1090} y={352} a={L(1, 0.2)} size={52} color={B}>12</Lbl></div>
      <Lbl x={1266 + dx} y={565} a={L(1, 0.5)} size={52}>9</Lbl>
      <Lbl x={1326 + dx} y={322} a={L(1, 0.5)} size={52}>15</Lbl>
      <Lbl x={1190 + dx} y={352} a={L(1, 0.5)} size={52} color={B}>12</Lbl>
      <Lbl x={218} y={700} a={L(2, 0.45)} size={56} color={C.amber}>5</Lbl>
      <Lbl x={470} y={700} a={L(2, 0.5)} size={56} color={C.amber}>9</Lbl>
      <Tx x={800} y={640} a={L(2, 0.5)} tex="5 + 9 = 14" size={64} />
      <Tx x={800} y={730} a={L(2, 0.7)} tex="\text{height} = 12" size={64} color={B} />
      <Lbl x={MA[0] + 36} y={MA[1] + 200} a={L(2, 0.7)} color={B} size={56}>12</Lbl>
    </>
  );
};

export const SolRadius: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const G = C.primary;
  const gl = win(f, L(3, 0));
  return (
    <>
      <Main letters={OLD} sides={[OLD, NEVER, OLD]} circle={L(0, 0.05)} o={L(0, 0.5)} />
      <Svg>
        {/* arc AC (the one without B and D) glows */}
        <path d={`M ${MA[0]} ${MA[1]} A ${MR} ${MR} 0 0 1 ${MC[0]} ${MC[1]}`} fill="none" stroke={C.amber} strokeWidth={16} strokeLinecap="round" opacity={0.75 * win(f, L(2, 0.1))} />
        <Seg p={MA} q={MD} a={L(0, 0.3)} color={G} w={8} />
        <Seg p={MD} q={MC} a={L(0, 0.7)} color={C.ink} w={6} />
        <Dot p={MD} a={L(0, 0.35)} color={C.ink} r={10} />
        <RA p={MC} q={MA} r={MD} a={L(1, 0.35)} s={22} color={C.red} />
        <Arc p={MB} q={MA} r={MC} a={L(2, 0.35)} color={C.amber} rad={40} />
        <Arc p={MD} q={MA} r={MC} a={L(2, 0.55)} color={C.amber} rad={40} />
        {/* the height triangle turns about A and grows onto A-C-D */}
        <g opacity={gl}>
          <polygon points={`${MA} ${MH} ${MB}`} fill="rgba(60,131,246,0.08)" stroke={C.blue} strokeWidth={3} opacity={0.5} />
          <TurnTri pa={MA} ph={MH} pb={MB} start={L(3, 0.12)} end={L(3, 0.8)} deg={36.87} k={1.25} />
        </g>
        <Ticks p={MA} q={MO} a={L(6, 0.45)} n={2} />
        <Ticks p={MO} q={MD} a={L(6, 0.5)} n={2} />
      </Svg>
      <Lbl x={MD[0] + 34} y={MD[1] + 10} a={L(0, 0.35)} size={52}>D</Lbl>
      <Lbl x={420} y={478} a={L(0, 0.5)} color={G} size={52}>O</Lbl>
      <Lbl x={272} y={470} a={L(4, 0.1)} color={C.blue} size={56}>12</Lbl>
      <Tx x={485} y={585} a={L(5, 0.5)} tex="65/4" size={52} color={G} bg="rgba(255,255,255,0.9)" align="center" />
      <Tx x={800} y={170} a={L(1, 0.4)} tex="\angle ACD = 90^\circ" size={56} color={C.red} />
      <Tx x={800} y={265} a={L(2, 0.5)} tex="\angle ABC = \angle ADC" size={56} color={C.amber} />
      <Tx x={800} y={360} a={L(3, 0.5)} tex="\text{stretched }(5,\ 12,\ 13)" size={54} color={C.blue} />
      <Tx x={800} y={460} a={L(4, 0.15)} tex="12 \to 15" size={60} />
      <Tx x={800} y={550} a={L(4, 0.6)} tex="15 \div 12 = 5/4" size={60} />
      <Tx x={800} y={650} a={L(5, 0.3)} tex="13 \times 5/4 = 65/4" size={60} />
      <Tx x={800} y={750} a={L(6, 0.4)} tex="R = 65/4 \div 2 = 65/8" size={62} color={G} />
    </>
  );
};
