import { interpolateColors, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, amber, Arrow, B, Box, Card, Chip, Choices5, EQ, K, Lb, M, Mk, NEVER, QCard, red, T, TICK, win } from './parts';

const pulse = (f: number, s: number) => 1 + 0.1 * Math.sin(Math.min(1, Math.max(0, (f - s) / 24)) * Math.PI);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const pl = pulse(f, L(scene, 0, 0.3));
  const pr = pulse(f, L(scene, 0, 0.62));
  const card = (x: number, tex: string, sc: number) => (
    <div style={{ position: 'absolute', left: x - 300, top: 250, width: 600, height: 340, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', borderRadius: 40, boxShadow: '0 10px 36px rgba(30,40,80,0.1)', transform: `scale(${sc})` }}>
      <Tex tex={tex} size={170} />
    </div>
  );
  return (
    <>
      <Lb x={960} y={150} w={1200} align="center" size={56} color={C.muted} s={0} e={l1}>Which one is bigger?</Lb>
      {card(420, '2^{20}', pl)}
      {card(1500, '20^{4}', pr)}
      <T x={960} y={300} s={0} e={l1} tex="?" size={190} color={C.violet} w={300} />
      <T x={960} y={300} s={l1 + 4} tex="=\ ?" size={150} color={C.violet} w={400} />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120} y={140} w={1680} size={52} marks={[L(scene, 0, 0.55), L(scene, 1, 0.1), L(scene, 2, 0.35)]} />
    <Choices5 x={470} y={620} size={56} s={(i) => L(scene, 3, 0.15 + 0.17 * i)} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <T x={960} y={110} s={0} tex={EQ} size={76} />
    <T x={960} y={215} s={L(scene, 0, 0.05)} tex={`${A} = 2,\\quad ${B} = 20`} size={64} />
    <T x={960} y={315} s={L(scene, 0, 0.3)} tex={`2${A} = 4:\\quad 2^{20}\\ \\text{vs}\\ 20^{4}`} size={64} e={L(scene, 1, 0.72)} />
    <T x={960} y={315} s={L(scene, 1, 0.72)} tex={`2^{20}\\ >\\ 20^{4}`} size={64} />
    <T x={960} y={415} s={L(scene, 0, 0.62)} tex="2^{20} = 1{,}048{,}576" size={64} />
    <T x={960} y={515} s={L(scene, 1, 0.3)} tex="20^{4} = 160{,}000" size={64} />
    <Chip x={1530} y={320} s={L(scene, 1, 0.85)} color={C.muted} size={44}>no tie</Chip>
    <Box x={130} y={640} w={800} h={130} s={L(scene, 2, 0.1)} dashed color={C.violet} />
    <Lb x={530} y={665} w={760} align="center" size={46} color={C.violet} s={L(scene, 2, 0.1)}>pairs that tie</Lb>
    <T x={1400} y={660} s={L(scene, 2, 0.55)} tex={`\\text{total of all } ${A}+${B} = ?`} size={56} w={900} />
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={140} w={1040} size={42} marks={[NEVER, NEVER, NEVER]} />
    <Choices5 x={110} y={560} size={48} s={() => 0} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-fit
export const SolFit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <T x={960} y={110} s={0} tex={EQ} size={76} />
      <Chip x={100} y={220} s={0} color={C.violet} solid size={44}>Case 1: b ≥ 2a</Chip>
      <T x={960} y={290} s={l(0, 0.1)} e={l(1, 0.1)} tex={`${B} = 2\\times ${A}?\\quad 3\\times ${A}?\\quad \\dots`} size={64} color={C.muted} />
      <T x={960} y={300} s={l(1, 0.2)} e={l(4, 0)} tex={`${A}^{${B}} = \\boxed{${A}^{2${A}}}\\cdot ${A}^{${B}-2${A}}`} size={72} />
      <Chip x={960} y={450} w={1000} s={l(1, 0.55)} e={l(2, 0)} color={C.violet} size={44}>divides = goes in with nothing left over</Chip>
      <Arrow x1={960} y1={440} x2={960} y2={480} s={l(2, 0.05)} e={l(4, 0)} />
      <T x={960} y={485} s={l(2, 0.2)} e={l(4, 0)} tex={`\\boxed{${A}^{2${A}}}\\ \\text{divides}\\ ${B}^{2${A}}`} size={72} />
      <T x={960} y={640} s={l(3, 0.15)} e={l(4, 0)} tex={`2${A}\\times(\\text{copies of } p \\text{ in } ${A}) \\le 2${A}\\times(\\text{copies of } p \\text{ in } ${B})`} size={50} w={1800} />
      <T x={960} y={702} s={l(3, 0.5)} e={l(4, 0)} tex={`\\text{copies of } p \\text{ in } ${A} \\le \\text{copies of } p \\text{ in } ${B}`} size={52} w={1800} />
      <Chip x={1650} y={702} w={400} s={l(3, 0.75)} e={l(4, 0)} color={C.green} solid size={50}>a divides b</Chip>
      <T x={960} y={380} s={l(4, 0.12)} tex={`${B} = ${K}\\cdot ${A}`} size={120} pop />
      <T x={960} y={560} s={l(4, 0.45)} tex={`${K} = 1,\\ 2,\\ 3,\\ \\dots`} size={64} color={C.muted} />
    </>
  );
};

// ============================================================ sol1-other
export const SolOther: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const mb = `${M}\\cdot ${B}`;
  const rows = [
    `${A} = ${mb}`,
    `(${mb})^{${B}} = ${B}^{2${M}${B}}`,
    `(${mb})^{${B}} = (${B}^{2${M}})^{${B}}`,
    `${mb} = ${B}^{2${M}}`,
  ];
  return (
    <>
      <T x={960} y={110} s={0} tex={EQ} size={76} />
      <Chip x={100} y={220} s={0} color={C.violet} solid size={44}>Case 2: b &lt; 2a</Chip>
      <T x={960} y={300} s={l(0, 0.1)} e={l(1, 0)} tex={`${B}^{2${A}} = \\boxed{${B}^{${B}}}\\cdot ${B}^{2${A}-${B}}`} size={72} />
      <Arrow x1={960} y1={435} x2={960} y2={485} s={l(0, 0.45)} e={l(1, 0)} />
      <T x={960} y={495} s={l(0, 0.55)} e={l(1, 0)} tex={`\\boxed{${B}^{${B}}}\\ \\text{divides}\\ ${A}^{${B}}`} size={72} />
      <Chip x={960} y={650} w={600} s={l(0, 0.8)} e={l(1, 0)} color={C.green} solid size={50}>b divides a</Chip>
      {rows.map((r, i) => (
        <T key={i} x={960} y={290 + 105 * i} s={l(1, 0.05 + 0.24 * i)} e={l(2, 0)} tex={r} size={64} />
      ))}
      <T x={960} y={290} s={l(2, 0.1)} e={l(3, 0)} tex={`${M} = ${B}^{2${M}-1}`} size={100} pop />
      <Lb x={960} y={430} w={1400} align="center" size={48} color={C.muted} s={l(3, 0.05)}>smallest case: b = 2</Lb>
      {[1, 2, 3].map((m, i) => (
        <Card key={m} x={250 + 470 * i} y={500} w={440} s={l(3, 0.15 + 0.15 * i)} border={C.amber}>
          <div style={{ textAlign: 'center' }}>
            <Tex tex={`${M} = ${m}`} size={56} />
            <br />
            <Tex tex={`2^{${2 * m - 1}} = ${2 ** (2 * m - 1)}`} size={56} />
          </div>
        </Card>
      ))}
      <Lb x={960} y={725} w={1500} align="center" size={50} color={C.red} s={l(3, 0.55)}>×4 each step, but m only goes up by 1</Lb>
      <Chip x={1450} y={220} s={l(3, 0.75)} color={C.red} solid size={52}>no pairs here</Chip>
    </>
  );
};

// ============================================================ sol1-equation
export const SolEquation: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const glow = ease(useCurrentFrame(), l(2, 0.05), 10) * (1 - ease(useCurrentFrame(), l(2, 0.4), 10));
  const oc = (g: number) => (g > 0.3 ? C.amber : '#333333');
  const outA = (s: string) => `{\\color{${oc(glow)}}${s}}`;
  return (
    <>
      <T x={620} y={110} s={0} tex={EQ} size={76} w={1000} />
      <T x={1420} y={110} s={0} tex={`${B} = ${K}${A}`} size={76} w={600} />
      <T x={500} y={300} s={l(0, 0.25)} tex={`${A}^{${K}${A}} = (${A}^{${K}})^{${outA(A)}}`} size={68} w={900} />
      <T x={1390} y={300} s={l(1, 0.2)} tex={`(${K}${A})^{2${A}} = ((${K}${A})^{2})^{${outA(A)}}`} size={68} w={900} />
      <T x={960} y={530} s={l(2, 0.5)} tex={`${A}^{${K}} = (${K}${A})^{2} = ${K}^{2}${A}^{2}`} size={96} pop />
    </>
  );
};

// ============================================================ sol1-small
export const SolSmall: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <T x={960} y={110} s={0} tex={`${A}^{${K}} = ${K}^{2}${A}^{2}`} size={84} />
      <T x={800} y={260} s={l(0, 0.1)} tex={`${K} = 1:\\quad ${A} = ${A}^{2},\\ \\text{so } ${A} = 1`} size={64} w={1400} color={C.ink} />
      <Mk x={1560} y={268} ok={false} s={l(0, 0.7)} />
      <Lb x={1180} y={350} w={700} size={44} color={C.red} s={l(0, 0.75)}>needs a &gt; 1</Lb>
      <T x={800} y={420} s={l(1, 0.1)} tex={`${K} = 2:\\quad ${A}^{2} = 4${A}^{2}`} size={64} w={1400} />
      <Mk x={1560} y={428} ok={false} s={l(1, 0.7)} />
      <Lb x={1180} y={510} w={700} size={44} color={C.red} s={l(1, 0.75)}>impossible</Lb>
      <T x={960} y={600} s={l(2, 0.1)} tex={`${K} \\ge 3:\\ \\ \\text{divide both sides by } ${A}^{2}`} size={60} color={C.muted} />
      <T x={960} y={700} s={l(2, 0.5)} tex={`\\boxed{${A}^{${K}-2} = ${K}^{2}}`} size={100} pop />
    </>
  );
};
