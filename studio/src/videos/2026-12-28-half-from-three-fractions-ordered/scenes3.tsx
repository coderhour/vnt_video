import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer, Check } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Ab, AM, Card, CHIME, Chip, Choices, Cross, GR, Lbl, lineEnd, ON, OK, Pizza, PC, PU, RED, Svg, TexAt, TICK, tc, wf, win } from './parts';

const L = at;
type Sc = { scene: Scene };
const EQ = String.raw`\dfrac{1}{a}+\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{2}`;
const EQ1 = String.raw`\dfrac{1}{a}+\dfrac{1}{b}+\dfrac{1}{c}=1`;
const trip = (a: number, b: number, c: number) => String.raw`(${a},\ ${b},\ ${c})`;
const TILE = [GR, PU, AM];

/** A row of tiles (numbers) fading in one by one. */
const Tiles: React.FC<{ x: number; y: number; nums: number[]; at: number[]; end?: number; same?: boolean }> = ({ x, y, nums, at: ts, end, same }) => (
  <>
    {nums.map((n, i) => (
      <Ab key={i} x={x + i * 170} y={y} start={ts[i]} end={end}>
        <div style={{ width: 140, height: 110, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, background: same ? '#fff' : `${TILE[i]}33`, color: C.ink, border: `6px solid ${same ? GR : TILE[i]}` }}>{n}</div>
      </Ab>
    ))}
  </>
);

/** Fragments of one KaTeX row on one baseline, each fading in at its own frame. */
const Parts: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; end?: number; color?: string }> = ({ x, y, parts, size = 80, end, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || (end !== undefined && f >= end)) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', whiteSpace: 'nowrap', opacity: end === undefined ? 1 : 1 - ease(f, end - 6, 6) }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} color={color} /></span>)}
    </div>
  );
};

// ============================================================ orders of a sorted triple
export const SolOrders: SceneComponent = ({ scene }) => {
  const e1 = L(scene, 1, 0.0), e2 = L(scene, 2, 0.0), e3 = L(scene, 3, 0.0);
  const slotX = [100, 270, 440];
  const orders: [number, number, number][] = [[3, 7, 42], [3, 42, 7], [7, 3, 42], [7, 42, 3], [42, 3, 7], [42, 7, 3]];
  const t6 = wf(scene, 1, 'six');
  const rows12: [number, number, number][] = [[3, 12, 12], [12, 3, 12], [12, 12, 3]];
  const t12 = [wf(scene, 2, 'spot'), wf(scene, 2, 'spots'), wf(scene, 2, 'orders')];
  return (
    <>
      {/* L0-L1: three different numbers */}
      <Tiles x={100} y={170} nums={[3, 7, 42]} at={[wf(scene, 0, 'three'), wf(scene, 0, 'seven'), wf(scene, 0, 'forty')]} end={e2} />
      <Lbl x={640} y={190} start={wf(scene, 0, 'different')} end={e2} size={56} color={GR}>all different</Lbl>
      {slotX.map((x, i) => (
        <Ab key={i} x={x} y={350} start={[wf(scene, 1, 'first'), wf(scene, 1, 'second'), wf(scene, 1, 'last')][i]} end={e2}>
          <div style={{ width: 140, height: 110, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${C.muted}` }} />
        </Ab>
      ))}
      <Parts x={100} y={500} end={e2} parts={[[String.raw`3`, wf(scene, 1, 'three choices')], [String.raw`{}\times2`, wf(scene, 1, 'two for')], [String.raw`{}\times1`, wf(scene, 1, 'one for')], [String.raw`{}=6`, t6]]} />
      {orders.map((o, i) => (
        <TexAt key={i} x={1350} y={150 + i * 105} start={t6 + 4 + i * 4} end={e2} align="center" tex={trip(...o)} size={60} />
      ))}
      {/* L2: three, twelve, twelve */}
      <Tiles x={100} y={170} nums={[3, 12, 12]} at={[e2 + 4, e2 + 4, e2 + 4]} end={e3} />
      {rows12.map((o, i) => (
        <TexAt key={i} x={1350} y={190 + i * 120} start={t12[i]} end={e3} align="center" tex={`(${o.map((n) => (n === 3 ? tc(GR, '3') : '12')).join(',\\ ')})`} size={72} />
      ))}
      <Lbl x={100} y={420} start={t12[0]} end={e3} size={56} color={C.muted}>only the 3 can move</Lbl>
      <Chip x={100} y={560} start={wf(scene, 2, 'so')} end={e3} color={GR} solid size={64}>3 orders</Chip>
      {/* L3: six, six, six */}
      <Tiles x={100} y={170} nums={[6, 6, 6]} at={[e3 + 4, e3 + 4, e3 + 4]} same />
      <TexAt x={1350} y={190} start={wf(scene, 3, 'every')} align="center" tex={trip(6, 6, 6)} size={72} />
      <Chip x={100} y={560} start={wf(scene, 3, 'one')} color={GR} solid size={64}>1 order</Chip>
    </>
  );
};

// ============================================================ the ten sorted triples in three boxes
const BOX1: [number, number, number][] = [[3, 7, 42], [3, 8, 24], [3, 9, 18], [3, 10, 15], [4, 5, 20], [4, 6, 12]];
const BOX2: [number, number, number][] = [[3, 12, 12], [4, 8, 8], [5, 5, 10]];
const Pill: React.FC<{ x: number; y: number; start: number; t: [number, number, number] }> = ({ x, y, start, t }) => (
  <Ab x={x} y={y} start={start} style={{ background: '#fff', border: `4px solid ${C.line}`, borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 800 }}>({t[0]}, {t[1]}, {t[2]})</Ab>
);
export const SolTotal: SceneComponent = ({ scene }) => {
  const t36 = wf(scene, 0, 'thirty six'), t46 = wf(scene, 2, 'forty six');
  const tA = wf(scene, 0, 'six'), tB = L(scene, 1, 0.05), tC = wf(scene, 2, 'all');
  return (
    <>
      <Card x={60} y={130} w={660} h={360} start={ON} border={GR} />
      <Card x={770} y={130} w={380} h={360} start={L(scene, 1, 0.05)} border={PU} />
      <Card x={1200} y={130} w={330} h={360} start={wf(scene, 2, 'all')} border={AM} />
      <Lbl x={390} y={140} start={ON} size={48} color={GR} align="center">all different</Lbl>
      <Lbl x={960} y={140} start={tB} size={48} color={PU} align="center">matching pair</Lbl>
      <Lbl x={1365} y={140} start={tC} size={48} color={AM} align="center">all the same</Lbl>
      {BOX1.map((t, i) => <Pill key={i} x={90 + (i % 2) * 320} y={215 + (i >> 1) * 80} start={tA + i * 6} t={t} />)}
      {BOX2.map((t, i) => <Pill key={i} x={800} y={215 + i * 80} start={tB + 8 + i * 8} t={t} />)}
      <Pill x={1225} y={215} start={tC + 6} t={[6, 6, 6]} />
      <Parts x={225} y={500} parts={[[String.raw`6\times6`, wf(scene, 0, 'six times six')], [String.raw`{}=36`, t36]]} size={72} />
      <Parts x={815} y={500} parts={[[String.raw`3\times3`, wf(scene, 1, 'three times three')], [String.raw`{}=9`, wf(scene, 1, 'nine')]]} size={72} />
      <TexAt x={1365} y={500} start={tC} align="center" tex={String.raw`1`} size={72} />
      <Parts x={560} y={610} parts={[[String.raw`36+9+1`, wf(scene, 2, 'thirty six')], [String.raw`{}=46`, t46]]} size={90} />
      <Choices x={100} y={745} show={() => ON} mark={(i) => (i === 4 ? [t46 + 6, OK] : null)} />
      <Sequence from={lineEnd(scene, 2)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ solution 2: factor pairs for a = 3
export const Sol2Product: SceneComponent = ({ scene }) => {
  const pairs: [string, string][] = [['1\\times36', '(7,\\ 42)'], ['2\\times18', '(8,\\ 24)'], ['3\\times12', '(9,\\ 18)'], ['4\\times9', '(10,\\ 15)'], ['6\\times6', '(12,\\ 12)']];
  return (
    <>
      <TexAt x={100} y={138} start={L(scene, 0, 0.3)} tex={String.raw`\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{6}`} size={56} />
      <TexAt x={650} y={170} start={L(scene, 1, 0.1)} tex={String.raw`\times\,6bc`} size={56} color={PU} />
      <TexAt x={100} y={290} start={L(scene, 1, 0.55)} tex={String.raw`6c+6b=bc`} size={56} />
      <TexAt x={100} y={385} start={L(scene, 2, 0.12)} tex={String.raw`bc-6b-6c=0`} size={56} />
      <TexAt x={100} y={470} start={L(scene, 2, 0.4)} tex={String.raw`bc-6b-6c+36=36`} size={56} />
      <Ab x={100} y={555} start={L(scene, 2, 0.7)} style={{ border: `6px solid ${OK}`, background: '#fff', borderRadius: 24, padding: '4px 30px' }}>
        <Tex tex={String.raw`(b-6)(c-6)=36`} size={64} />
      </Ab>
      <TexAt x={100} y={690} start={L(scene, 2, 0.85)} tex={String.raw`(b-6)(c-6)=bc-6b-6c+36`} size={48} color={C.muted} />
      <TexAt x={850} y={575} start={L(scene, 3, 0.3)} tex={String.raw`b>6,\ \ c>6`} size={56} color={RED} />
      <Lbl x={1280} y={135} start={L(scene, 4, 0.2)} size={48} color={PU}>add 6 back</Lbl>
      {pairs.map(([p, t], i) => (
        <TexAt key={i} x={1280} y={215 + i * 108} start={L(scene, 4, 0.2 + 0.12 * i)} tex={`${p}\\ \\to\\ ${t}`} size={52} />
      ))}
    </>
  );
};

// ============================================================ solution 2: a = 4 and wrap-up
export const Sol2Finish: SceneComponent = ({ scene }) => {
  const pairs: [string, string][] = [['1\\times16', '(5,\\ 20)'], ['2\\times8', '(6,\\ 12)'], ['4\\times4', '(8,\\ 8)']];
  const e3 = L(scene, 3, 0.0);
  return (
    <>
      <TexAt x={1130} y={110} start={L(scene, 0, 0.3)} align="center" tex={String.raw`\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{4}\ \to\ (b-4)(c-4)=16`} size={60} />
      <Lbl x={690} y={415} start={L(scene, 1, 0.1)} size={48} color={PU}>add 4 back</Lbl>
      {pairs.map(([p, t], i) => (
        <TexAt key={i} x={150} y={315 + i * 95} start={L(scene, 1, 0.1 + 0.1 * i)} tex={`${p}\\ \\to\\ ${t}`} size={52} />
      ))}
      <TexAt x={1050} y={320} start={wf(scene, 1, 'five')} tex={`${tc(GR, 'a=5:')}\\ (5,\\ 5,\\ 10)`} size={56} />
      <TexAt x={1050} y={415} start={wf(scene, 1, 'six')} tex={`${tc(GR, 'a=6:')}\\ (6,\\ 6,\\ 6)`} size={56} />
      <TexAt x={150} y={610} start={wf(scene, 1, 'ten')} tex={String.raw`5+3+1+1=10`} size={64} />
      <Lbl x={850} y={625} start={wf(scene, 1, 'ten')} end={L(scene, 2, 0)} size={48} color={C.muted}>sorted</Lbl>
      <Card x={100} y={715} w={800} h={100} start={L(scene, 3, 0.15)} border={C.line} style={{ display: 'flex', alignItems: 'center' }}>Short list: test each <i style={{ margin: '0 8px' }}>b</i></Card>
      <Card x={980} y={715} w={800} h={100} start={L(scene, 3, 0.5)} border={C.line} style={{ display: 'flex', alignItems: 'center' }}>Long list: factor pairs</Card>
      {/* L2: equal factors, b = c, three orders */}
      <Ab x={100} y={715} start={wf(scene, 2, 'equal')} end={e3} style={{ border: `5px solid ${PU}`, background: '#f1eeff', borderRadius: 24, padding: '4px 26px' }}>
        <Tex tex={String.raw`6\times6\to(3,\ 12,\ 12)`} size={56} />
      </Ab>
      <Ab x={770} y={715} start={wf(scene, 2, 'equal') + 12} end={e3} style={{ border: `5px solid ${PU}`, background: '#f1eeff', borderRadius: 24, padding: '4px 26px' }}>
        <Tex tex={String.raw`4\times4\to(4,\ 8,\ 8)`} size={56} />
      </Ab>
      <Lbl x={1400} y={725} start={wf(scene, 2, 'three')} end={e3} size={56} color={PU}>b = c: 3 orders</Lbl>
    </>
  );
};

// ============================================================ common traps
const Trip: React.FC<{ x: number; y: number; start: number; end?: number; t: [number, number, number]; faded?: boolean; size?: number; color?: string }> = ({ x, y, start, end, t, faded, size = 56, color }) => (
  <Ab x={x} y={y} start={start} end={end} align="center" style={{ opacity: faded ? 0.5 : 1, border: `5px ${faded ? 'dashed' : 'solid'} ${color ?? (faded ? C.muted : C.line)}`, background: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: size, fontWeight: 800, color: faded ? C.muted : C.ink }}>({t[0]}, {t[1]}, {t[2]})</Ab>
);
export const Traps: SceneComponent = ({ scene }) => {
  const e1 = L(scene, 1, 0.0), e2 = L(scene, 2, 0.0), e3 = L(scene, 3, 0.0);
  const card = (i: number, y: number, tex: string, t: number) => (
    <Card key={i} x={100} y={y} w={780} h={105} start={t} border={RED} bg="#fff5f5" style={{ display: 'flex', alignItems: 'center' }}>
      <Tex tex={tex} size={56} color={RED} />
    </Card>
  );
  return (
    <>
      {card(0, 150, String.raw`\text{A: }10\text{ sorted triples}`, L(scene, 0, 0.3))}
      {card(1, 275, String.raw`\text{B: }10\times3=30`, L(scene, 1, 0.3))}
      {card(2, 400, String.raw`\text{C: }46-3=43`, L(scene, 2, 0.3))}
      {card(3, 525, String.raw`\text{D: }46-1=45`, L(scene, 3, 0.3))}
      <Cross x={820} y={203} start={L(scene, 0, 0.7)} size={50} />
      <Cross x={820} y={328} start={L(scene, 1, 0.7)} size={50} />
      <Cross x={820} y={453} start={L(scene, 2, 0.7)} size={50} />
      <Cross x={820} y={578} start={L(scene, 3, 0.7)} size={50} />
      {/* A: the sorted list only */}
      {[...BOX1, ...BOX2, [6, 6, 6] as [number, number, number]].map((t, i) => (
        <Trip key={i} x={1180 + (i % 2) * 330} y={150 + (i >> 1) * 82} start={L(scene, 0, 0.3) + 4 * i} end={e1} t={t} size={48} />
      ))}
      <Lbl x={1340} y={580} start={L(scene, 0, 0.6)} end={e1} size={52} color={RED} align="center">order not counted</Lbl>
      {/* B: three orders for every triple */}
      <Trip x={1340} y={200} start={L(scene, 1, 0.3)} end={e2} t={[3, 7, 42]} size={64} color={GR} />
      <TexAt x={1340} y={330} start={L(scene, 1, 0.6)} end={e2} align="center" tex={String.raw`3\times2\times1=6`} size={64} />
      <Lbl x={1340} y={470} start={L(scene, 1, 0.75)} end={e2} size={52} color={RED} align="center">6 orders, not 3</Lbl>
      {/* C: missed (3, 12, 12) and its 3 orders */}
      <Trip x={1340} y={170} start={L(scene, 2, 0.3)} end={e3} t={[3, 12, 12]} size={56} color={GR} />
      <Trip x={1340} y={280} start={L(scene, 2, 0.5)} end={e3} t={[12, 3, 12]} faded />
      <Trip x={1340} y={380} start={L(scene, 2, 0.6)} end={e3} t={[12, 12, 3]} faded />
      <Lbl x={1340} y={500} start={L(scene, 2, 0.7)} end={e3} size={52} color={RED} align="center">missed: 3 orders</Lbl>
      {/* D: missed (6, 6, 6) */}
      <Trip x={1340} y={250} start={L(scene, 3, 0.3)} t={[6, 6, 6]} faded size={64} />
      <Lbl x={1340} y={400} start={L(scene, 3, 0.55)} size={52} color={RED} align="center">missed: 1 order</Lbl>
      <Chip x={1340} y={520} start={wf(scene, 3, 'can')} color={PU} size={52} align="center">all three CAN be equal</Chip>
    </>
  );
};

// ============================================================ variant: a whole pizza
const VCard: React.FC<{ y: number; start: number }> = ({ y, start }) => (
  <>
    <Lbl x={100} y={y} start={start} size={50} weight={700} style={{ whiteSpace: 'normal', width: 1150, lineHeight: 1.35 }}>
      WHOLE pizza: how many ordered triples (<i>a</i>, <i>b</i>, <i>c</i>) of positive integers satisfy
    </Lbl>
    <TexAt x={100} y={y + 150} start={start} tex={EQ1} size={72} />
  </>
);
const WholePlain: React.FC<{ cx: number; cy: number; r: number; start: number; end?: number; q?: boolean }> = ({ cx, cy, r, start, end, q = true }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <Svg>
      <g opacity={o}>
        <circle cx={cx} cy={cy} r={r} fill="#f7e8c8" stroke="#d9a066" strokeWidth={9} />
        {q && <text x={cx} y={cy} fontSize={r * 0.8} fontWeight={900} fill={RED} textAnchor="middle" dominantBaseline="central">?</text>}
      </g>
    </Svg>
  );
};
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard y={150} start={ON} />
    <WholePlain cx={1500} cy={430} r={250} start={wf(scene, 0, 'whole')} />
    <Chip x={100} y={530} start={wf(scene, 0, 'how')} color={PU} solid size={56}>how many ordered triples?</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={150} start={ON} />
    <WholePlain cx={600} cy={690} r={150} start={ON} />
    <Countdown scene={scene} seconds={5} x={1500} y={540} tick={TICK} />
  </>
);

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e1 = L(scene, 1, 0.0), e2 = L(scene, 2, 0.0), e3 = L(scene, 3, 0.0), e4 = L(scene, 4, 0.0);
  const PW = { cx: 1500, cy: 450, r: 250, whole: true };
  const t236 = wf(scene, 2, 'six'), t244 = wf(scene, 2, 'and four');
  const tN = [wf(scene, 4, 'six for'), wf(scene, 4, 'three for'), wf(scene, 4, 'one for')];
    const rows: [number, number, number][] = [[2, 3, 6], [2, 4, 4], [3, 3, 3]];
  const cnt = [6, 3, 1];
  const t10 = wf(scene, 5, 'ten');
  return (
    <>
      <WholePlain cx={PW.cx} cy={PW.cy} r={PW.r} start={ON} end={e2} q={false} />
      <Pizza ns={[4, 4, 4]} {...PW} start={wf(scene, 0, 'three over four')} end={e1} />
      <TexAt x={100} y={140} start={L(scene, 0, 0.1)} end={e1} tex={String.raw`a\le b\le c`} size={72} />
      <TexAt x={100} y={290} start={wf(scene, 0, 'three over four')} end={e1} tex={String.raw`\dfrac{3}{4}<1\ \to\ a\le3`} size={64} />
      <TexAt x={100} y={140} start={wf(scene, 1, 'one over one')} end={e2} tex={String.raw`\dfrac{1}{1}=1`} size={72} />
      <Chip x={100} y={400} start={wf(scene, 1, 'one over one')} end={e2} color={C.muted} size={72}>1</Chip>
      <Cross x={150} y={457} start={wf(scene, 1, 'whole')} end={e2} size={56} />
      <Chip x={250} y={400} start={wf(scene, 1, 'two')} end={e2} color={GR} solid size={72}>2</Chip>
      <Chip x={400} y={400} start={wf(scene, 1, 'three')} end={e2} color={GR} solid size={72}>3</Chip>
      <TexAt x={100} y={140} start={L(scene, 2, 0.05)} end={e3} tex={String.raw`1-\dfrac{1}{2}=\dfrac{1}{2}`} size={64} />
      <TexAt x={100} y={320} start={wf(scene, 2, 'next')} end={e3} tex={String.raw`\dfrac{1}{4}\le\dfrac{1}{b}<\dfrac{1}{2}\ \to\ b=3\text{ or }4`} size={56} />
      <TexAt x={100} y={480} start={t236} end={e3} tex={tc(GR, trip(2, 3, 6))} size={72} />
      <TexAt x={100} y={610} start={t244} end={e3} tex={tc(PU, trip(2, 4, 4))} size={72} />
      <TexAt x={100} y={140} start={L(scene, 3, 0.05)} end={e4} tex={String.raw`1-\dfrac{1}{3}=\dfrac{2}{3}=\dfrac{1}{3}+\dfrac{1}{3}`} size={64} />
      <TexAt x={100} y={322} start={wf(scene, 3, 'no slice')} end={e4} tex={String.raw`\dfrac{1}{b},\ \dfrac{1}{c}\le\dfrac{1}{3}\ \to\ b=c=3`} size={56} />
      <TexAt x={100} y={480} start={wf(scene, 3, 'both')} end={e4} tex={tc(AM, trip(3, 3, 3))} size={72} />
      <Pizza ns={[2, 3, 6]} {...PW} start={t236} end={t244} />
      <Pizza ns={[2, 4, 4]} {...PW} start={t244} end={e3} />
      <Pizza ns={[3, 3, 3]} {...PW} start={wf(scene, 3, 'both')} end={e4} />
      {rows.map((r, i) => (
        <div key={i}>
          <TexAt x={100} y={150 + i * 130} start={tN[i]} tex={trip(...r)} size={72} />
          <TexAt x={640} y={150 + i * 130} start={tN[i]} tex={String.raw`\times\ ${cnt[i]}`} size={72} color={GR} />
        </div>
      ))}
      <Ab x={960} y={600} start={t10 - 40} align="center" style={{ display: 'flex', alignItems: 'center' }}>
        <Tex tex={`6+3+1`} size={110} />
        <span style={{ opacity: ease(f, t10, 10) }}><Tex tex="{}=10" size={110} /></span>
      </Ab>
      <Answer x={1500} y={450} value="10" start={lineEnd(scene, 5) - 10} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  return (
    <>
      <Pizza ns={[3, 7, 42]} cx={500} cy={600} r={300} start={ON} at={[ON, L(scene, 0, 0.3), L(scene, 0, 0.4)]} />
      <Chip x={100} y={170} start={L(scene, 0, 0.45)} color={GR} size={52}>sort: smallest number = biggest slice</Chip>
      {[['all different: ', 6], ['a matching pair: ', 3], ['all the same: ', 1]].map(([t, n], i) => (
        <Card key={i} x={1000} y={330 + i * 130} w={800} h={105} start={[wf(scene, 1, 'six'), wf(scene, 1, 'three'), wf(scene, 1, 'one')][i]} border={C.line} style={{ display: 'flex', alignItems: 'center', fontSize: 52 }}>
          {t}<span style={{ color: GR, fontWeight: 900, marginLeft: 12 }}>{n}</span>
        </Card>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
void Check; void OK; void ease;
