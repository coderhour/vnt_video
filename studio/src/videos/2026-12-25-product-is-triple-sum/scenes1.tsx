import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Banner, BoundPill, Bars, Card, CaseTable, Chime, ChoiceRow, Chip, CX, Lbl, Mk, NEVER, QCard, Shelf, Svg, Tabs, TexAt, TICK, win, type Found, type Row } from './parts';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seven = L(scene, 0, 0.3), wrong = L(scene, 0, 0.5), signs = L(scene, 0, 0.8);
  return (
    <>
      <Banner x={960} y={260} size={110} center ineq pulse={signs} />
      <Chip x={800} y={600} color={C.red} solid size={90} start={seven}>7</Chip>
      <Mk x={1010} y={602} ok={false} start={wrong} size={90} />
      <Lbl x={960} y={745} align="center" w={900} size={46} color={C.muted} start={signs}>{f > signs ? 'look at the signs' : ''}</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 0, 0.5), L(scene, 0, 0.75), L(scene, 1, 0.1), L(scene, 1, 0.45)];
  return (
    <>
      <QCard x={160} y={130} w={1600} size={54} marks={marks} />
      <ChoiceRow x={330} y={600} size={60} light={(i) => L(scene, 2, 0.08 + i * 0.18)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0), g = L(scene, 2, 0);
  const tile = (v: number, c: string, x: number, s: number) => (
    <div key={x} style={{ position: 'absolute', left: x, top: 370, width: 110, height: 110, borderRadius: 24, background: c, color: '#fff', fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: win(f, s), transform: `scale(${0.7 + 0.3 * win(f, s)})` }}>{v}</div>
  );
  return (
    <>
      <Lbl x={635} y={150} w={500} align="center" size={64} color={C.ink} start={L(scene, 0, 0.1)}>product</Lbl>
      <Lbl x={1070} y={150} w={500} align="center" size={64} color={C.ink} start={L(scene, 0, 0.6)}>3 × sum</Lbl>
      <TexAt x={960} y={230} center size={80} start={L(scene, 0, 0.05)} tex="xyz=3(x+y+z)" />
      {tile(1, CX, 320, a + 20)}{tile(5, '#0cc281', 460, a + 28)}{tile(9, '#f59e0b', 600, a + 36)}
      <TexAt x={780} y={365} size={60} start={L(scene, 1, 0.3)} plain tex="1\times5\times9=45" />
      <TexAt x={780} y={455} size={60} start={L(scene, 1, 0.55)} plain tex="1+5+9=15" />
      <TexAt x={780} y={545} size={60} start={L(scene, 1, 0.8)} plain tex="3\times15=45" />
      <Mk x={1260} y={549} ok start={L(scene, 1, 0.92)} />
      <TexAt x={960} y={650} center size={72} start={g} tex="x\le y\le z" />
      <Lbl x={640} y={760} w={500} align="center" size={46} color={CX} start={L(scene, 2, 0.3)}>smallest first</Lbl>
      <Chip x={1060} y={752} color={C.green} size={44} start={L(scene, 2, 0.6)}>ties are OK (=)</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={135} w={1000} size={42} />
    <ChoiceRow x={100} y={520} size={46} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

// ============================================================ shared sol1 chrome
const TOP = 134;
const Chrome: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; tabs?: { start: number[]; active: (f: number) => number; count?: (number | null)[]; cstart?: number[]; vals?: number[] }; pill?: number; k?: number }> = ({ tabs, pill = NEVER, k = 9 }) => (
  <>
    <div style={{ position: 'absolute', left: 120, top: TOP - 8 }}><Banner x={0} y={0} size={48} /></div>
    {tabs && <Tabs vals={tabs.vals ?? [1, 2, 3]} x={645} y={TOP} start={tabs.start} active={tabs.active} count={tabs.count} cstart={tabs.cstart} />}
    <BoundPill start={pill} k={k} x={1500} y={TOP} />
  </>
);

// ============================================================ sol1-bound
export const SolBound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const stretch = (ff: number) => ease(ff, L(scene, 1, 0.5), 30);
  return (
    <>
      <Chrome scene={scene} pill={L(scene, 2, 0.8)} tabs={{ start: [l4 + 10, l4 + 30, l4 + 50], active: () => -1 }} />
      <Chip x={120} y={250} color={C.violet} size={50} start={L(scene, 0, 0.3)} end={l1}>find a limit</Chip>
      <Svg><Bars show={l1} stretch={stretch} /></Svg>
      <TexAt x={960} y={300} size={56} start={L(scene, 1, 0.55)} tex="x+y+z\le z+z+z=3z" />
      <TexAt x={960} y={420} size={56} start={L(scene, 2, 0.25)} tex="xyz=3(x+y+z)\le9z" />
      <TexAt x={960} y={540} size={64} start={L(scene, 2, 0.8)} box={C.green} tex="xy\le9" />
      <TexAt x={640} y={680} size={52} start={L(scene, 3, 0.55)} tex="x=4\Rightarrow y\ge4:\ 4\cdot4=16>9" />
      <Mk x={1700} y={685} ok={false} start={L(scene, 3, 0.9)} />
      {f < 0 && null}
    </>
  );
};

// ============================================================ sol1-rule
const Strip: React.FC<{ x: number; y: number; from: number; n: number; start: number; cross: number; lit?: number }> = ({ x, y, from, n, start, cross, lit = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const v = from + i, bad = v <= 3 && cross < NEVER;
        const o = win(f, start + i * 3), cr = bad ? ease(f, cross + i * 6, 8) : 0, li = ease(f, lit, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 78, top: y, width: 68, height: 68, borderRadius: 16, opacity: o, background: cr > 0.5 ? '#eee' : li > 0 && v >= 4 ? 'rgba(33,196,93,0.2)' : '#fff', border: `4px solid ${li > 0 && v >= 4 ? C.green : C.line}`, color: cr > 0.5 ? C.muted : C.ink, fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {v}
            {cr > 0 && <svg style={{ position: 'absolute', inset: 0 }} width={68} height={68}><path d="M12 12 L56 56 M56 12 L12 56" stroke={C.red} strokeWidth={7} strokeLinecap="round" opacity={cr} /></svg>}
          </div>
        );
      })}
    </>
  );
};

export const SolRule: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  return (
    <>
      <Chrome scene={scene} pill={0} tabs={{ start: [0, 0, 0], active: () => 0 }} />
      <TexAt x={140} y={260} size={56} start={0} end={l1} tex="1\cdot y\cdot z=3(1+y+z)" />
      <TexAt x={140} y={375} size={56} start={L(scene, 0, 0.55)} end={l1} tex="yz=3+3y+3z" />
      <TexAt x={140} y={260} size={56} start={l1} tex="yz-3z=3+3y" />
      <TexAt x={140} y={375} size={56} start={L(scene, 1, 0.5)} tex="(y-3)z=3+3y" />
      <Lbl x={640} y={470} w={400} size={40} color={C.green} start={L(scene, 2, 0.15)}>positive!</Lbl>
      <TexAt x={140} y={500} size={56} start={L(scene, 2, 0.3)} tex="y-3>0,\ y>3" />
      <Strip x={1100} y={330} from={1} n={9} start={l2} cross={L(scene, 2, 0.6)} />
      <Lbl x={1100} y={250} w={700} size={42} color={C.muted} start={l2}>y can't be 1, 2 or 3</Lbl>
      <TexAt x={140} y={660} size={64} start={l3 + 10} box={C.green} tex="z=\dfrac{3+3y}{y-3}" />
    </>
  );
};

// ============================================================ x = 1 table
export const ROWS1: Row[] = [];
export const SolOne: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const rows: Row[] = [
    { y: 4, z: '15/1=15', st: 'ok', s: l(0, 0.55) },
    { y: 5, z: '18/2=9', st: 'ok', s: l(1, 0.25) },
    { y: 6, z: '21/3=7', st: 'ok', s: l(1, 0.75) },
    { y: 7, z: '24/4=6', st: 'order', s: l(2, 0.15) },
    { y: 8, z: '27/5', st: 'whole', s: l(3, 0.05) },
    { y: 9, z: '30/6=5', st: 'order', s: l(3, 0.3) },
  ];
  const found: (Found & { slot: number })[] = [
    { t: [1, 4, 15], s: l(0, 0.8), slot: 0 }, { t: [1, 5, 9], s: l(1, 0.4), slot: 1 }, { t: [1, 6, 7], s: l(1, 0.95), slot: 2 },
  ];
  return (
    <>
      <Chrome scene={scene} pill={0} tabs={{ start: [0, 0, 0], active: () => 0, count: [3, null, null], cstart: [l(3, 0.8), NEVER, NEVER] }} />
      <TexAt x={140} y={260} size={56} start={0} tex="z=\dfrac{3+3y}{y-3}" />
      <Lbl x={140} y={430} w={760} size={44} color={C.muted} start={l(0, 0.1)}>xy ≤ 9 and x = 1, so y ≤ 9</Lbl>
      <Strip x={140} y={500} from={4} n={6} start={l(0, 0.1)} cross={NEVER} lit={l(0, 0.3)} />
      <Lbl x={140} y={600} w={760} size={44} color={C.red} start={l(2, 0.5)}>(1, 7, 6) = same numbers as (1, 6, 7)</Lbl>
      <CaseTable rows={rows} start={0} />
      <Shelf items={found} />
    </>
  );
};

// ============================================================ x = 2, 3
export const SolRest: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const x3 = l(4, 0);
  const active = (f: number) => (f >= x3 ? 2 : 1);
  const rows: Row[] = [
    { y: 2, z: '12/1=12', st: 'ok', s: l(2, 0.25) },
    { y: 3, z: '15/3=5', st: 'ok', s: l(2, 0.7) },
    { y: 4, z: '18/5', st: 'whole', s: l(3, 0.05) },
  ];
  const found: (Found & { slot: number })[] = [
    { t: [1, 4, 15], s: 0, slot: 0 }, { t: [1, 5, 9], s: 0, slot: 1 }, { t: [1, 6, 7], s: 0, slot: 2 },
    { t: [2, 2, 12], s: l(2, 0.45), slot: 3 }, { t: [2, 3, 5], s: l(2, 0.95), slot: 4 }, { t: [3, 3, 3], s: l(5, 0.1), slot: 5 },
  ];
  return (
    <>
      <Chrome scene={scene} pill={0} tabs={{ start: [0, 0, 0], active, count: [3, 2, 1], cstart: [0, l(3, 0.8), l(5, 0.9)] }} />
      <TexAt x={140} y={223} size={50} start={l(0, 0.1)} end={x3} tex="2y\le9\Rightarrow y=2,3,4" />
      <TexAt x={140} y={315} size={50} start={l(1, 0.15)} end={x3} tex="2yz=3(2+y+z)" />
      <TexAt x={140} y={407} size={50} start={l(1, 0.4)} end={x3} tex="2yz-3z=6+3y" />
      <TexAt x={140} y={499} size={50} start={l(1, 0.65)} end={x3} tex="(2y-3)z=6+3y" />
      <TexAt x={140} y={591} size={56} start={l(1, 0.85)} end={x3} box={C.green} tex="z=\dfrac{6+3y}{2y-3}" />
      <CaseTable rows={rows} start={l(2, 0)} end={x3} />
      <TexAt x={140} y={235} size={50} start={x3 + 6} tex="3y\le9,\ y\ge3\Rightarrow y=3" />
      <TexAt x={140} y={325} size={50} start={l(4, 0.4)} tex="3\cdot3\cdot z=3(3+3+z)" />
      <TexAt x={140} y={415} size={50} start={l(4, 0.6)} tex="9z=18+3z" />
      <TexAt x={140} y={505} size={50} start={l(4, 0.78)} tex="6z=18" />
      <TexAt x={140} y={595} size={56} start={l(4, 0.92)} box={C.green} tex="z=3" />
      <TexAt x={960} y={300} size={52} start={l(5, 0.25)} plain tex="3\times3\times3=27" />
      <TexAt x={960} y={420} size={50} start={l(5, 0.55)} plain tex="3\times(3+3+3)=3\times9=27" />
      <Mk x={880} y={430} ok start={l(5, 0.85)} />
      <Shelf items={found} />
    </>
  );
};

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = L(scene, 0, 0.9);
  const g: [string, [number, number, number][]][] = [
    ['x = 1', [[1, 4, 15], [1, 5, 9], [1, 6, 7]]], ['x = 2', [[2, 2, 12], [2, 3, 5]]], ['x = 3', [[3, 3, 3]]],
  ];
  const p = ease(f, end, 12);
  return (
    <>
      <Chrome scene={scene} pill={0} tabs={{ start: [0, 0, 0], active: () => -1, count: [3, 2, 1], cstart: [0, 0, 0] }} />
      {g.map(([h, ts], gi) => ts.map((t, i) => (
        <Card key={`${gi}${i}`} x={160 + gi * 560} y={290 + i * 100} w={500} start={gi * 6} size={48}>({t.join(', ')})</Card>
      )))}
      <Lbl x={960} y={640} w={800} align="center" size={72} start={L(scene, 0, 0.5)} color={C.ink}>3 + 2 + 1 = 6</Lbl>
      <div style={{ position: 'absolute', left: 960 - 170, top: 730, width: 340, textAlign: 'center', opacity: p, transform: `scale(${0.6 + 0.4 * p})`, background: C.green, color: '#fff', borderRadius: 999, fontSize: 80, fontWeight: 900, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>6 · C</div>
      <Chime at={L(scene, 0, 1)} />
    </>
  );
};
