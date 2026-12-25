import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Block, Card, Chime, Chip, ChoicePills, Die, DiceRow, GroupDice, L, Lbl, Mk, QuestionCard, RED, RollBox, SpotRow, TICK, TexRow, XMark, groupXs } from './parts';

const SlotsSvg: React.FC<{ start: number; end?: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={680 + i * 130} cy={300} r={32} fill="none" stroke={C.violet} strokeWidth={6} strokeDasharray="10 8" />)}
    </svg>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = ease(f, L(scene, 1, 0.1), 22);
  return (
    <>
      <DiceRow vals={[3, 3, 3, 2, 4]} y={500} size={150} gap={230} start={0} stagger={0} />
      <Lbl x={960} y={640} w={800} align="center" size={64} weight={900} start={0}>sum 15</Lbl>
      <Lbl x={820} y={110} w={600} align="center" size={170} weight={900} color={RED} start={L(scene, 0, 0.45)}>651</Lbl>
      <XMark cx={1150} cy={200} size={130} start={L(scene, 0, 0.7)} />
      {f >= L(scene, 1, 0.1) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={1560} cy={120 + drop * 380} r={36} fill="#0cc281" stroke="#fff" strokeWidth={4} />
        </svg>
      )}
      <Chip x={1330} y={640} start={L(scene, 1, 0.55)} color="#0cc281" solid size={50}>one little dot?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [L(scene, 3, 0.14), L(scene, 3, 0.3), L(scene, 3, 0.46), L(scene, 3, 0.62), L(scene, 3, 0.78)];
  const g = L(scene, 2, 0.3);
  return (
    <>
      <QuestionCard x={110} y={125} w={1700} size={48} hl={[L(scene, 1, 0.45), L(scene, 1, 0.75)]} />
      <DiceRow vals={[3, 3, 3, 2, 4]} y={520} size={100} gap={150} start={L(scene, 0, 0.4)} end={L(scene, 2, 0.1)} />
      <DiceRow vals={[1, 2, 3, 4, 5]} x0={780} y={470} size={100} gap={150} start={g} />
      <DiceRow vals={[5, 4, 3, 2, 1]} x0={780} y={640} size={100} gap={150} start={g + 12} />
      <Lbl x={780} y={512} w={200} align="center" size={64} weight={900} color={RED} start={g + 24}>≠</Lbl>
      <Chip x={1230} y={525} start={g + 36} color={C.violet} solid size={50}>2 outcomes</Chip>
      <ChoicePills x={380} y={760} start={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={960} y={110} w={1500} align="center" size={64} weight={900} start={L(scene, 0, 0.1)}>What are we asked?</Lbl>
    <Chip x={300} y={210} start={L(scene, 1, 0.1)} color={C.violet} solid size={54}>sum = 15</Chip>
    <Chip x={900} y={210} start={L(scene, 1, 0.3)} color="#0cc281" solid size={54}>at least one 1</Chip>
    <DiceRow vals={[1, 2, 3, 4, 5]} x0={480} y={430} size={100} gap={130} start={L(scene, 1, 0.5)} />
    <Mk x={900} y={400} ok start={L(scene, 1, 0.62)} size={60} />
    <Mk x={980} y={400} ok start={L(scene, 1, 0.66)} size={60} />
    <DiceRow vals={[1, 1, 3, 4, 6]} x0={480} y={620} size={100} gap={130} start={L(scene, 1, 0.75)} />
    <Mk x={900} y={590} ok start={L(scene, 1, 0.85)} size={60} />
    <Mk x={980} y={590} ok start={L(scene, 1, 0.88)} size={60} />
    <Lbl x={1070} y={595} w={700} size={52} color={C.primary} start={L(scene, 1, 0.9)}>more is fine</Lbl>
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={125} w={1180} size={42} />
    <ChoicePills x={110} y={520} start={() => 0} always size={44} gap={14} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-plan
export const Plan: SceneComponent = ({ scene }) => (
  <RollBox x={960} y={130} h={260} start={L(scene, 0, 0.05)} slide={L(scene, 0, 0.55)} glow={L(scene, 1, 0.15)} allText="all rolls with sum 15" noText="no 1" keepText="at least one 1" />
);

// ============================================================ sol1-dots
export const Dots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const loose: [number, number][] = Array.from({ length: 10 }, (_, i) => [610 + (i % 5) * 175, 560 + Math.floor(i / 5) * 90]);
  return (
    <>
      <DiceRow vals={[1, 1, 1, 1, 1]} y={210} size={120} gap={200} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} />
      <Lbl x={960} y={290} w={600} align="center" size={50} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)}>5 used</Lbl>
      <TexRow x={960} y={350} w={900} tex={'15-5=10'} size={84} start={L(scene, 0, 0.45)} end={L(scene, 1, 0)} />
      {f >= L(scene, 0, 0.55) && f < L(scene, 1, 0.1) && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L(scene, 0, 0.55), 10) * (1 - ease(f, L(scene, 1, 0.03), 8)) }} width={1920} height={1080}>
          {loose.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={28} fill={C.violet} />)}
        </svg>
      )}
      <SpotRow pat="oo||oooo|o|ooo" y={400} start={L(scene, 1, 0.08)} stagger={2} barStart={L(scene, 1, 0.5)} tint={f >= L(scene, 2, 0.05)} boxes={f >= L(scene, 3, 0.05) ? [[2, 3, RED]] : []} />
      <GroupDice pat="oo||oooo|o|ooo" given={1} y={610} start={L(scene, 2, 0.15)} stagger={9} />
      <Chip x={330} y={755} start={L(scene, 3, 0.4)} color={C.violet} size={46}>each row of dots and bars = one ordered roll</Chip>
      <Lbl x={groupXs('oo||oooo|o|ooo')[1]} y={684} w={600} align="center" size={44} color={RED} start={L(scene, 3, 0.2)}>no dots: stays 1</Lbl>
    </>
  );
};

// ============================================================ sol1-choose
export const Choose: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = 660 * ease(f, L(scene, 2, 0.1), 26);
  const lit = [2, 3, 8, 10];
  return (
    <>
      <Lbl x={960} y={110} w={1400} align="center" size={56} weight={900} start={L(scene, 0, 0.15)}>10 dots + 4 bars = 14 spots</Lbl>
      <SpotRow pat="              " y={330} start={0} ghost numbers />
      <SpotRow pat="  ||    | |   " y={330} start={L(scene, 0, 0.45)} barStart={L(scene, 0, 0.45)} over={{ 2: { dx: sw }, 8: { dx: -sw } }} />
      {f < 0 && lit.length}
      <TexRow x={960} y={470} w={1500} tex={'14\\times13\\times12\\times11=24{,}024'} size={80} start={L(scene, 1, 0.4)} />
      <TexRow x={960} y={590} w={1500} tex={'4\\times3\\times2\\times1=24'} size={80} start={L(scene, 2, 0.3)} />
      <TexRow x={960} y={710} w={1500} tex={'24{,}024\\div24=1001'} size={90} start={L(scene, 2, 0.65)} />
    </>
  );
};

// ============================================================ sol1-cap
export const Cap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = -150 * ease(f, L(scene, 1, 0.5), 20);
  const redDots: Record<number, { color: string; dy: number }> = {};
  for (let i = 3; i <= 8; i++) redDots[i] = { color: RED, dy: lift };
  const hopStart = L(scene, 3, 0.08);
  const step = Math.floor(scene.lines[3].frames * 0.7 / 5);
  const dx = [560, 760, 960, 1160, 1360];
  const pts: [number, number, number][] = [[hopStart, 560, 520]];
  dx.forEach((x, i) => { pts.push([hopStart + (i + 1) * step - 3, x, 520]); });
  const pts2: [number, number, number][] = [[hopStart, 560, 520]];
  dx.forEach((x, i) => { pts2.push([hopStart + i * step + step - 4, x, 520]); });
  return (
    <>
      {/* L0 */}
      <Die x={400} y={300} v={1} size={150} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} />
      <Lbl x={560} y={270} w={200} size={64} weight={900} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)}>+</Lbl>
      <SlotsSvg start={L(scene, 0, 0.4)} end={L(scene, 1, 0)} />
      <Lbl x={960} y={430} w={1200} align="center" size={60} weight={900} start={L(scene, 0, 0.6)} end={L(scene, 1, 0)}>at most 5 more</Lbl>
      {/* L1 */}
      <SpotRow pat="o|ooooooo||o|o" y={420} start={L(scene, 1, 0.05)} stagger={1} barStart={L(scene, 1, 0.2)} tint end={L(scene, 2, 0)} over={redDots} />
      <GroupDice pat="o|ooooooo||o|o" given={1} y={640} start={L(scene, 1, 0.2)} stagger={4} end={L(scene, 2, 0)} bad={[1]} />
      <TexRow x={960} y={90} w={1200} tex={'10-6=4'} size={90} start={L(scene, 1, 0.75)} end={L(scene, 2, 0)} />
      {/* L2 */}
      <SpotRow pat="o|o||o|o" y={400} start={L(scene, 2, 0.1)} stagger={3} barStart={L(scene, 2, 0.3)} end={L(scene, 3, 0)} />
      <Lbl x={960} y={180} w={1400} align="center" size={52} weight={800} start={L(scene, 2, 0.2)} end={L(scene, 3, 0)}>4 dots + 4 bars = 8 spots</Lbl>
      <TexRow x={960} y={560} w={1500} tex={'\\dfrac{8\\cdot7\\cdot6\\cdot5}{24}=70'} size={84} start={L(scene, 2, 0.55)} end={L(scene, 3, 0)} />
      {/* L3 */}
      <DiceRow vals={[1, 1, 1, 1, 1]} y={640} size={120} gap={200} start={L(scene, 3, 0)} end={L(scene, 4, 0)} />
      <Block k={6} pts={pts2} end={L(scene, 4, 0)} hop={90} />
      <TexRow x={960} y={170} w={1500} tex={'5\\times70=350'} size={96} start={L(scene, 3, 0.7)} end={L(scene, 4, 0)} />
      {/* L4 */}
      <Block k={6} pts={[[L(scene, 4, 0.1), 700, 400]]} end={L(scene, 5, 0)} />
      <Block k={6} pts={[[L(scene, 4, 0.25), 1220, 400]]} end={L(scene, 5, 0)} />
      <TexRow x={960} y={190} w={1500} tex={'6+6=12>10'} size={96} color={RED} start={L(scene, 4, 0.4)} end={L(scene, 5, 0)} />
      <XMark cx={1450} cy={240} size={100} start={L(scene, 4, 0.55)} end={L(scene, 5, 0)} />
      <Chip x={640} y={560} start={L(scene, 4, 0.75)} end={L(scene, 5, 0)} color={C.primary} size={52}>nothing counted twice</Chip>
      {/* L5 */}
      <TexRow x={960} y={280} w={1500} tex={'1001-350=651'} size={120} start={L(scene, 5, 0.3)} />
      <Chip x={800} y={500} start={L(scene, 5, 0.65)} color={C.violet} solid size={56}>sum 15</Chip>
    </>
  );
};

// ============================================================ sol1-no-ones
export const NoOnes: SceneComponent = ({ scene }) => {
  const hopStart = L(scene, 3, 0.1);
  const step = Math.floor(scene.lines[3].frames * 0.6 / 5);
  const dx = [560, 760, 960, 1160, 1360];
  const pts: [number, number, number][] = [[hopStart, 560, 520]];
  dx.forEach((x, i) => pts.push([hopStart + (i + 1) * step - 4, x, 520]));
  const bad = '||ooooo||';
  return (
    <>
      <DiceRow vals={[2, 2, 2, 2, 2]} y={230} size={120} gap={200} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} />
      <TexRow x={960} y={350} w={1200} tex={'15-10=5'} size={90} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} />
      <SpotRow pat="oo||o|o|o" y={430} start={L(scene, 1, 0.1)} stagger={3} barStart={L(scene, 1, 0.35)} tint end={L(scene, 2, 0)} />
      <GroupDice pat="oo||o|o|o" given={2} y={620} start={L(scene, 1, 0.3)} stagger={5} end={L(scene, 2, 0)} />
      <TexRow x={80} y={140} tex={'\\dfrac{9\\cdot8\\cdot7\\cdot6}{24}=126'} size={72} start={L(scene, 1, 0.6)} />
      <TexRow x={1000} y={170} tex={'2+4=6'} size={80} start={L(scene, 2, 0.3)} />
      <Mk x={1420} y={175} ok start={L(scene, 2, 0.45)} size={64} />
      <SpotRow pat={bad} y={430} start={L(scene, 2, 0.1)} stagger={2} barStart={L(scene, 2, 0.1)} tint end={L(scene, 3, 0)} />
      <GroupDice pat={bad} given={2} y={620} size={90} start={L(scene, 2, 0.5)} stagger={0} end={L(scene, 3, 0)} bad={[2]} />
      <DiceRow vals={[2, 2, 2, 2, 2]} y={640} size={120} gap={200} start={L(scene, 3, 0)} />
      <Block k={5} pts={pts} hop={90} />
      <TexRow x={960} y={330} w={1500} tex={'126-5=121'} size={110} start={L(scene, 3, 0.55)} />
      <Chip x={860} y={735} start={L(scene, 3, 0.75)} color={C.muted} solid size={52}>no 1</Chip>
    </>
  );
};

// ============================================================ sol1-total
export const Total1: SceneComponent = ({ scene }) => (
  <>
    <RollBox x={960} y={125} h={240} start={0} slide={L(scene, 0, 0.1)} allText={<>651<div style={{ fontSize: 40, color: C.muted }}>sum 15</div></>} noText={<>121<div style={{ fontSize: 40, color: C.muted }}>no 1</div></>} />
    <TexRow x={90} y={520} tex={'651-121=\\phantom{530}'} size={110} start={L(scene, 0, 0.4)} glow={L(scene, 0, 0.85)} />
    <TexRow x={90} y={520} tex={'\\phantom{651-121=}530'} size={110} start={L(scene, 0, 0.72)} glow={L(scene, 0, 0.85)} />
    <ChoicePills x={380} y={790} start={() => 0} always green={L(scene, 0, 0.9)} />
    <Chime at={L(scene, 0, 0.93)} />
  </>
);
