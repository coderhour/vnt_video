import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Block, Card, Chime, Chip, Die, DieG, DieHop, DiceRow, GroupDice, L, Lbl, Mk, NEVER, QuestionCard, RED, RollBox, SpotRow, Table, TICK, TexRow, XMark, groupXs } from './parts';

const SLOT = [200, 430, 660, 890, 1120];
const Slots: React.FC<{ y: number; start: number; end?: number; size?: number }> = ({ y, start, end, size = 120 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {SLOT.map((x, i) => <rect key={i} x={x - size / 2} y={y - size / 2} width={size} height={size} rx={size * 0.18} fill="none" stroke={C.line} strokeWidth={5} strokeDasharray="12 8" />)}
    </svg>
  );
};

// ============================================================ sol2-plan
export const Sol2Plan: SceneComponent = ({ scene }) => <Table x={560} y={150} w={800} rowH={110} size={64} start={L(scene, 0, 0.2)} />;

// ============================================================ sol2-one
export const Sol2One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hs = L(scene, 0, 0.1);
  const st = Math.floor(scene.lines[0].frames * 0.6 / 5);
  const hop: [number, number, number][] = [[hs, SLOT[0], 250]];
  [1, 2, 3, 4, 0].forEach((i, k) => hop.push([hs + (k + 1) * st - 3, SLOT[i], 250]));
  const bs = [L(scene, 3, 0.1)];
  const dst = Math.floor(scene.lines[3].frames * 0.5 / 4);
  const dpts: [number, number, number][] = [[L(scene, 3, 0.4), 200, 225]];
  [0, 1, 2, 3].forEach((i, k) => dpts.push([L(scene, 3, 0.4) + (k + 1) * dst, SLOT[i], 225]));
  return (
    <>
      <Table start={0} starts={[L(scene, 5, 0.5)]} vals={['340']} />
      <Slots y={250} start={L(scene, 0, 0.02)} end={L(scene, 2, 0)} />
      <DieHop v={1} pts={hop} end={L(scene, 2, 0)} />
      <Lbl x={640} y={370} w={900} align="center" size={56} weight={900} start={L(scene, 0, 0.7)} end={L(scene, 1, 0)}>5 places for the 1</Lbl>
      {[1, 2, 3, 4].map((i) => <Die key={i} x={SLOT[i]} y={250} v={2} size={120} start={L(scene, 1, 0.1 + i * 0.05)} end={L(scene, 2, 0)} />)}
      <Die x={SLOT[0]} y={250} v={1} size={120} start={L(scene, 1, 0)} end={L(scene, 2, 0)} />
      <TexRow x={120} y={370} tex={'15-1=14'} size={72} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
      <TexRow x={620} y={370} tex={'14-8=6'} size={72} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} />
      <SpotRow pat="|o|ooo|oo" cx={650} y={440} start={L(scene, 2, 0.1)} stagger={3} barStart={L(scene, 2, 0.3)} tint end={L(scene, 3, 0)} />
      <GroupDice pat="|o|ooo|oo" cx={650} given={2} y={610} size={110} start={L(scene, 2, 0.35)} stagger={6} end={L(scene, 3, 0)} />
      <TexRow x={80} y={140} tex={'\\dfrac{9\\cdot8\\cdot7}{6}=84'} size={72} start={L(scene, 2, 0.6)} end={L(scene, 5, 0)} />
      <TexRow x={660} y={170} tex={'3\\cdot2\\cdot1=6'} size={56} color={C.muted} start={L(scene, 2, 0.75)} end={L(scene, 3, 0)} />
      {[0, 1, 2, 3].map((i) => <Die key={i} x={SLOT[i]} y={540} v={i === 0 ? 7 : 2} size={120} start={L(scene, 3, 0.05)} end={L(scene, 4, 0)} bad={i === 0} label={i === 0 ? '✗' : undefined} />)}
      <Block k={5} pts={[[L(scene, 3, 0.15), 200, 430]]} end={L(scene, 4, 0)} />
      <Block k={1} color={C.amber} pts={dpts.map(([a, b]) => [a, b, 430] as [number, number, number])} end={L(scene, 4, 0)} hop={60} />
      <Lbl x={80} y={690} w={1200} size={48} color={C.muted} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)}>5 + 5 &gt; 6: only one die can go over</Lbl>
      <TexRow x={120} y={330} tex={'4\\times4=16'} size={76} start={L(scene, 4, 0.15)} />
      <TexRow x={120} y={450} tex={'84-16=68'} size={76} start={L(scene, 4, 0.55)} />
      <TexRow x={120} y={580} tex={'5\\times68=340'} size={84} start={L(scene, 5, 0.15)} />
      {f < 0 && bs.length}
    </>
  );
};

// ============================================================ sol2-two
const LIST = [['6,5,2', '6'], ['6,4,3', '6'], ['5,5,3', '3'], ['5,4,4', '3']];
export const Sol2Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = scene.lines[0].frames;
  const pairs: [number, number][] = [];
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) pairs.push([a, b]);
  const p = Math.min(9, Math.max(0, Math.floor(((f - L(scene, 0, 0.3)) / (n * 0.6)) * 10)));
  const ls = [L(scene, 2, 0.1), L(scene, 2, 0.5), L(scene, 3, 0.1), L(scene, 3, 0.5)];
  const rowY = [318, 410, 502, 594];
  return (
    <>
      <Table start={0} starts={[-999, L(scene, 4, 0.7)]} vals={['340', '180']} />
      <Slots y={230} start={L(scene, 0, 0.02)} end={L(scene, 1, 0)} />
      {f >= L(scene, 0, 0.3) && f < L(scene, 1, 0) && pairs[p].map((i) => <svg key={i} style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><DieG cx={SLOT[i]} cy={230} v={1} size={120} /></svg>)}
      <TexRow x={120} y={330} tex={'5\\times4\\div2=10'} size={80} start={L(scene, 0, 0.75)} end={L(scene, 1, 0)} />
      <Lbl x={120} y={430} w={1400} size={48} color={C.muted} start={L(scene, 0, 0.8)} end={L(scene, 1, 0)}>die 1 &amp; die 2 = die 2 &amp; die 1: same pair</Lbl>
      <DiceRow vals={[2, 3, 4, 5, 6]} x0={620} y={230} size={100} gap={160} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} />
      <TexRow x={120} y={310} tex={'15-2=13'} size={80} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
      <div style={{ position: 'absolute', left: 100, top: 305, width: 1150, height: 410, boxSizing: 'border-box', border: `5px solid ${C.violet}`, borderRadius: 24, background: C.card, opacity: ease(f, L(scene, 1, 0.7), 10) }} />
      {LIST.map(([t, c], i) => (
        <div key={i}>
          <TexRow x={150} y={rowY[i]} tex={`${t}\\ \\to\\ ${c}`} size={68} start={ls[i]} />
          <Mk x={560} y={rowY[i] + 6} ok={false} start={NEVER} size={10} />
        </div>
      ))}
      <TexRow x={610} y={rowY[0] + 6} tex={'652\\ 625\\ 562\\ 526\\ 265\\ 256'} size={48} color={C.muted} start={L(scene, 2, 0.35)} />
      <TexRow x={610} y={rowY[2] + 6} tex={'553\\ 535\\ 355'} size={48} color={C.muted} start={L(scene, 3, 0.3)} />
      <TexRow x={120} y={740} tex={'6+6+3+3=18'} size={68} start={L(scene, 4, 0.1)} />
      <TexRow x={900} y={740} tex={'10\\times18=180'} size={68} start={L(scene, 4, 0.5)} />
    </>
  );
};

// ============================================================ sol2-rest
export const Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = scene.lines[0].frames;
  const pairs: [number, number][] = [];
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) pairs.push([a, b]);
  const p = Math.min(9, Math.max(0, Math.floor(((f - L(scene, 0, 0.35)) / (n * 0.55)) * 10)));
  return (
    <>
      <Table start={0} starts={[-999, -999, L(scene, 0, 0.85), L(scene, 1, 0.6), L(scene, 1, 0.75)]} vals={['340', '180', '10', '0', '0']} />
      <TexRow x={120} y={170} tex={'15-3=12=6+6'} size={80} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} />
      <Slots y={400} start={L(scene, 0, 0.25)} end={L(scene, 1, 0)} />
      {f >= L(scene, 0, 0.35) && f < L(scene, 1, 0) && pairs[p].map((i) => <svg key={i} style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><DieG cx={SLOT[i]} cy={400} v={6} size={120} /></svg>)}
      <TexRow x={120} y={560} tex={'10\\times1=10'} size={84} start={L(scene, 0, 0.7)} end={L(scene, 1, 0)} />
      <TexRow x={120} y={200} tex={'15-4=11>6'} size={84} color={RED} start={L(scene, 1, 0.15)} />
      <XMark cx={900} cy={240} size={90} start={L(scene, 1, 0.3)} />
      <TexRow x={120} y={420} tex={'1+1+1+1+1=5'} size={84} color={RED} start={L(scene, 1, 0.45)} />
      <XMark cx={1130} cy={460} size={90} start={L(scene, 1, 0.6)} />
    </>
  );
};

// ============================================================ sol2-total
export const Total2: SceneComponent = ({ scene }) => (
  <>
    <Table start={0} starts={[-999, -999, -999, -999, -999]} vals={['340', '180', '10', '0', '0']} total={L(scene, 0, 0.83)} />
    <TexRow x={100} y={270} tex={'340+180+10=\\phantom{530}'} size={92} start={L(scene, 0, 0.2)} glow={L(scene, 0, 0.85)} />
    <TexRow x={100} y={270} tex={'\\phantom{340+180+10=}530'} size={92} start={L(scene, 0, 0.83)} glow={L(scene, 0, 0.85)} />
    <Mk x={1250} y={290} ok start={L(scene, 0, 0.86)} size={72} />
    <Chime at={L(scene, 0, 0.93)} />
    <Card x={130} y={560} w={1100} h={150} size={56} start={L(scene, 1, 0.3)} color={C.green}>Few cases, or a check</Card>
  </>
);

// ============================================================ traps
const Head: React.FC<{ s: number; e?: number; children: React.ReactNode }> = ({ s, e, children }) => <Chip x={150} y={120} start={s} end={e} color={RED} solid size={64}>{children}</Chip>;
export const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => L(scene, i, x);
  const rowY = [330, 440, 550, 660];
  const mk = (i: number, rows: [string, string][], bx: boolean, mark?: { r: number; txt: string; col: string; s: number; e?: number }) => null;
  void mk;
  return (
    <>
      {/* E 651 */}
      <Head s={t(0, 0.05)} e={t(1, 0)}>E · 651</Head>
      <TexRow x={150} y={330} tex={'1001-350=651'} size={110} start={t(0, 0.25)} end={t(1, 0)} />
      <TexRow x={150} y={510} tex={'\\color{#ef4343}-\\ 121\\ \\text{(forgotten)}'} size={100} start={t(0, 0.65)} end={t(1, 0)} />
      {/* A 121 */}
      <Head s={t(1, 0.05)} e={t(2, 0)}>A · 121</Head>
      <TexRow x={150} y={300} tex={'126-5=121'} size={110} start={t(1, 0.2)} end={t(2, 0)} />
      <DiceRow vals={[4, 2, 3, 3, 3]} x0={620} y={560} size={110} gap={160} start={t(1, 0.45)} end={t(2, 0)} />
      <Chip x={1250} y={535} start={t(1, 0.7)} end={t(2, 0)} color={RED} solid size={50}>no 1 ✗</Chip>
      {/* B 500 */}
      <Head s={t(2, 0.05)} e={t(3, 0)}>B · 500</Head>
      {['6,5,2\\ \\to\\ 6', '6,4,3\\ \\to\\ 6', '5,5,3\\ \\to\\ 3', '5,4,4\\ \\to\\ 3'].map((r, i) => (
        <TexRow key={i} x={150} y={rowY[i]} tex={i === 3 ? `\\cancel{${r}}` : r} size={64} color={i === 3 ? RED : undefined} start={t(2, 0.12 + i * 0.05)} end={t(3, 0)} />
      ))}
      <TexRow x={880} y={400} tex={'6+6+3=15'} size={80} start={t(2, 0.5)} end={t(3, 0)} />
      <TexRow x={880} y={560} tex={'340+150+10=500'} size={80} start={t(2, 0.7)} end={t(3, 0)} />
      {/* D 560 */}
      <Head s={t(3, 0.05)}>D · 560</Head>
      {['6,5,2\\ \\to\\ 6', '6,4,3\\ \\to\\ 6', '5,5,3\\ \\to\\ 6\\,?', '5,4,4\\ \\to\\ 3'].map((r, i) => (
        <TexRow key={i} x={150} y={rowY[i]} tex={r} size={64} color={i === 2 ? RED : undefined} start={t(3, 0.12 + i * 0.04)} />
      ))}
      <TexRow x={880} y={370} tex={'6+6+6+3=21'} size={80} start={t(3, 0.4)} />
      <TexRow x={880} y={520} tex={'340+210+10=560'} size={80} start={t(3, 0.6)} />
      <Chip x={700} y={650} start={t(3, 0.82)} color={C.green} solid size={50}>5,5,3: 3 orders</Chip>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={960} y={110} w={1200} align="center" size={72} weight={900} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)}>Your turn!</Lbl>
    {[0, 1, 2, 3].map((i) => <Die key={i} x={960 + (i - 1.5) * 230} y={560} v={0} blank size={150} start={L(scene, 0, 0.3 + i * 0.05)} />)}
    <Card x={110} y={125} w={1700} size={50} start={L(scene, 1, 0.05)}>
      Four fair six-sided dice are rolled, and order counts. In how many outcomes is the sum 12 and at least one die shows a 1?
    </Card>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={120} w={1180} size={46} start={0}>
      Four fair six-sided dice are rolled, and order counts. In how many outcomes is the sum 12 and at least one die shows a 1?
    </Card>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => L(scene, i, x);
  const R5 = 'oo|o||ooooo';
  const R5b = 'o|o||';
  const R7 = 'oo|o||o';
  return (
    <>
      <TexRow x={80} y={160} tex={'12-4=8'} size={72} start={t(0, 0.1)} end={t(1, 0)} />
      <TexRow x={560} y={130} tex={'\\dfrac{11\\cdot10\\cdot9}{6}=165'} size={72} start={t(0, 0.6)} end={t(1, 0)} />
      <SpotRow pat={R5} y={420} start={t(0, 0.2)} stagger={2} barStart={t(0, 0.4)} tint end={t(1, 0)} />
      <GroupDice pat={R5} given={1} y={610} size={120} start={t(0, 0.4)} stagger={5} end={t(1, 0)} />
      <Block k={6} pts={[[t(1, 0.05), 330, 200]]} end={t(2, 0)} />
      <TexRow x={560} y={150} tex={'8-6=2'} size={72} start={t(1, 0.25)} end={t(2, 0)} />
      <SpotRow pat={R5b} y={430} start={t(1, 0.35)} stagger={2} barStart={t(1, 0.4)} end={t(2, 0)} />
      <Lbl x={1240} y={400} w={600} size={48} color={C.muted} start={t(1, 0.4)} end={t(2, 0)}>5 spots</Lbl>
      <TexRow x={300} y={600} tex={'\\dfrac{5\\cdot4\\cdot3}{6}=10'} size={72} start={t(1, 0.55)} end={t(2, 0)} />
      <TexRow x={1000} y={620} tex={'4\\times10=40'} size={76} start={t(1, 0.8)} end={t(2, 0)} />
      <TexRow x={960} y={240} w={1600} tex={'165-40=125'} size={120} start={t(2, 0.3)} end={t(3, 0)} />
      <Chip x={820} y={470} start={t(2, 0.65)} end={t(3, 0)} color={C.violet} solid size={56}>sum 12</Chip>
      <TexRow x={80} y={150} tex={'12-8=4'} size={72} start={t(3, 0.1)} end={t(4, 0)} />
      <TexRow x={520} y={150} tex={'2+4=6'} size={72} start={t(3, 0.3)} end={t(4, 0)} />
      <Mk x={905} y={160} ok start={t(3, 0.4)} size={60} end={t(4, 0)} />
      <SpotRow pat={R7} y={400} start={t(3, 0.4)} stagger={2} barStart={t(3, 0.5)} end={t(4, 0)} />
      <TexRow x={300} y={580} tex={'\\dfrac{7\\cdot6\\cdot5}{6}=35'} size={72} start={t(3, 0.6)} end={t(4, 0)} />
      <Chip x={1050} y={610} start={t(3, 0.8)} end={t(4, 0)} color={C.muted} solid size={52}>no 1</Chip>
      <TexRow x={960} y={200} w={1600} tex={'125-35='} size={120} start={t(4, 0.1)} />
      {f >= t(4, 0.9) && <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, textAlign: 'center', fontSize: 280, fontWeight: 900, color: C.green, transform: `scale(${pop(f, t(4, 0.9))})`, lineHeight: 1 }}>90</div>}
      <Chime at={t(4, 1)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fly = ease(f, L(scene, 1, 0.45), 26);
  return (
    <>
      <TexRow x={960} y={130} w={1700} tex={'\\text{at least one 1}=\\text{all}-\\text{no 1s}'} size={76} start={L(scene, 0, 0.15)} end={L(scene, 1, 0)} />
      <RollBox x={960} y={260} h={200} w={1100} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} slide={L(scene, 0, 0.55)} glow={L(scene, 0, 0.75)} allText="all rolls" noText="no 1" keepText="at least one 1" />
      <Die x={960} y={420} v={6} size={240} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
      {f >= L(scene, 1, 0.35) && f < L(scene, 2, 0) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={960 + fly * 520} cy={250 - Math.sin(fly * Math.PI) * 60 + fly * 40} r={30} fill={RED} />
        </svg>
      )}
      <Lbl x={960} y={640} w={1500} align="center" size={56} weight={900} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)}>no die goes over 6</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};
