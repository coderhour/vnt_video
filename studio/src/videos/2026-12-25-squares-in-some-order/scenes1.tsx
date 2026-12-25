import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ArcLbl, Bar, Card, Cross, DChip, ChoiceRow, Chip, COL, Lbl, Mk, NDot, NumLine, NX, QCard, Row, RuleCard, Row3, Slots, Svg, TexAt, TICK, TileBox, win, NEVER, CHIME } from './parts';

const L = at;
const BIG = [560, 960, 1360];
const SL = [200, 430, 660];
const KS = ['a', 'b', 'c'];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const bob = f > l1 ? Math.sin(((f - l1) / 30) * Math.PI) * 10 * ease(f, l1, 10) : 0;
  return (
    <>
      <Svg>
        <ArcLbl x1={BIG[0]} x2={BIG[1]} y={540} start={4} label={'\u00d7 r'} />
        <ArcLbl x1={BIG[1]} x2={BIG[2]} y={540} start={4} label={'\u00d7 r'} />
      </Svg>
      <Slots xs={BIG} cy={660} w={200} h={200} glow={l1} q={l1 + 6} />
      <Row3 keys={KS} xs={BIG} cy={300} size={180} orders={[[0, KS]]} dy={() => bob} />
    </>
  );
};

// ============================================================ question
const QMARKS = (scene: Scene) => [L(scene, 1, 0.3), L(scene, 1, 0.65), L(scene, 2, 0.3), L(scene, 2, 0.5), L(scene, 2, 0.1), L(scene, 2, 0.75), L(scene, 3, 0.45)];
export const Question: SceneComponent = ({ scene }) => {
  const lights = [0, 1, 2, 3, 4].map((i) => [L(scene, 4, 0.3 + 0.13 * i), C.violet] as [number, string]);
  return (
    <>
      <QCard x={80} y={130} w={1760} size={50} marks={QMARKS(scene)} />
      <ChoiceRow x={90} y={460} size={52} show={L(scene, 4, 0)} lights={lights} />
    </>
  );
};

// ============================================================ asked
const Circ: React.FC<{ x: number; y: number; n: string; start: number; end?: number }> = ({ x, y, n, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: '50%', background: '#fff', border: `6px solid ${C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, fontSize: 64, fontWeight: 900 }}>{n}</div>;
};
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = L(scene, 2, 0);
  return (
    <>
      <Svg>
        <ArcLbl x1={BIG[0]} x2={BIG[1]} y={240} start={L(scene, 0, 0.5)} end={e} label="+2" color={C.violet} />
        <ArcLbl x1={BIG[1]} x2={BIG[2]} y={240} start={L(scene, 0, 0.7)} end={e} label="+2" color={C.violet} />
        <ArcLbl x1={BIG[0]} x2={BIG[1]} y={520} start={L(scene, 1, 0.5)} end={e} label={'\u00d7 3'} color={C.green} />
        <ArcLbl x1={BIG[1]} x2={BIG[2]} y={520} start={L(scene, 1, 0.7)} end={e} label={'\u00d7 3'} color={C.green} />
      </Svg>
      {['1', '3', '5'].map((n, i) => <Circ key={i} x={BIG[i]} y={330} n={n} start={L(scene, 0, 0.2 + 0.12 * i)} end={e} />)}
      {['1', '3', '9'].map((n, i) => <Circ key={i} x={BIG[i]} y={610} n={n} start={L(scene, 1, 0.15 + 0.12 * i)} end={e} />)}
      <Lbl x={1560} y={300} start={L(scene, 0, 0.1)} end={e} color={C.violet} size={50} w={300}>equal steps</Lbl>
      <Lbl x={1560} y={580} start={L(scene, 1, 0.1)} end={e} color={C.green} size={50} w={330}>equal ratios</Lbl>
      <Slots xs={BIG} cy={560} w={200} h={200} o={ease(f, e, 10)} glow={e} q={e + 6} />
      <Row3 keys={KS} xs={BIG} cy={300} size={180} orders={[[0, KS]]} o={ease(f, e, 10)} />
      <Lbl x={960} y={730} w={900} align="center" size={56} start={e + 10}>{'"'}<u>in some order</u>{'"'}</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={110} w={1040} size={40} />
    <ChoiceRow x={90} y={500} size={44} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ s1-setup
const NY = 620;
const Gen: React.FC<{ s: number }> = ({ s }) => (
  <>
    <NDot v={-0.7} y={NY} color={COL.a} start={s} />
  </>
);
void Gen;
export const S1Setup: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  const x = (v: number) => NX(v);
  return (
    <>
      <Svg>
        <NumLine y={NY} />
        <NDot v={1} y={NY} color={COL.b} start={L(scene, 0, 0.3)} r={20} />
        <ArcLbl x1={x(1)} x2={x(-0.7)} y={NY - 40} h={70} start={l1 + 8} label="d" />
        <ArcLbl x1={x(1)} x2={x(2.7)} y={NY - 40} h={70} start={l1 + 14} label="d" />
        <NDot v={-0.7} y={NY} color={COL.a} start={l1 + 20} r={20} />
        <NDot v={2.7} y={NY} color={COL.c} start={l1 + 26} r={20} />
      </Svg>
      <TexAt x={960} y={150} w={1400} size={64} start={L(scene, 0, 0.0)} tex={'a+b+c=3'} />
      <TexAt x={960} y={260} w={1400} size={64} start={L(scene, 0, 0.4)} tex={'b=3\\div3=1'} />
      <Lbl x={960} y={360} w={1200} align="center" size={44} color={C.muted} start={L(scene, 0, 0.7)}>a and c are equally far from b</Lbl>
      <TexAt x={x(1)} y={NY + 105} w={300} size={56} start={L(scene, 0, 0.35)} tex={'1'} color={COL.b} />
      <TexAt x={x(-0.7)} y={NY + 105} w={300} size={56} start={l1 + 20} tex={'1-d'} color={COL.a} />
      <TexAt x={x(2.7)} y={NY + 105} w={300} size={56} start={l1 + 26} tex={'1+d'} color={COL.c} />
      <DChip start={L(scene, 2, 0.5)} />
    </>
  );
};

// ============================================================ s1-rule
export const S1Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const xs = [300, 540, 780];
  const one = { '1': { tex: '1', color: COL.grey, w: 1, h: 1 }, '3': { tex: '3', color: COL.grey, w: 1, h: 1 }, '9': { tex: '9', color: COL.grey, w: 1, h: 1 } };
  const big = ease(f, l2 + 4, 14) * (1 - ease(f, l2 + 40, 18));
  const caseTiles = { b: 0, a: 1, c: 2 };
  void caseTiles;
  return (
    <>
      <Row3 keys={['1', '3', '9']} items={one} xs={xs} cy={300} size={130} orders={[[0, ['1', '3', '9']]]} o={ease(f, 2, 10) * (1 - ease(f, l1, 10))} />
      <Row y={220} start={L(scene, 0, 0.45)} end={l1} tex={'1\\times9=9'} x={1000} size={64} />
      <Row y={330} start={L(scene, 0, 0.7)} end={l1} tex={'3\\times3=9'} x={1000} size={64} />
      <Slots xs={xs} cy={300} w={210} h={130} o={ease(f, l1, 10) * (1 - ease(f, l2, 10))} />
      {[['m\\div r', 0], ['m', 1], ['m\\times r', 2]].map(([t, i]) => (
        <TexAt key={String(i)} x={xs[i as number]} y={265} w={210} size={52} start={l1 + 4 + (i as number) * 5} end={l2} tex={t as string} />
      ))}
      <Row y={470} start={L(scene, 1, 0.3)} end={l1 + 240} tex={'(m\\div r)\\times(m\\times r)=m\\times m'} x={900} size={52} w={980} />
      <Row y={470} start={L(scene, 1, 0.62)} end={l2} tex={'(m\\div \\cancel{r})\\times(m\\times \\cancel{r})=m\\times m'} x={900} size={52} w={980} />
      <div style={{ position: 'absolute', left: 960 - 520, top: 300, width: 1040, textAlign: 'center', opacity: big, transform: `scale(${0.9 + 0.1 * big})` }}>
        <div style={{ display: 'inline-block', background: '#fff', border: `6px solid ${C.violet}`, borderRadius: 30, padding: '10px 40px' }}>
          <Tex tex={'\\text{middle}\\times\\text{middle}=\\text{end}\\times\\text{end}'} size={72} />
        </div>
      </div>
      <RuleCard start={l2 + 40} />
      <Row3 keys={['b', 'a', 'c']} xs={BIG} cy={620} size={160} orders={[[0, ['b', 'a', 'c']]]} o={ease(f, l2 + 40, 14)} />
      {['case 1', 'case 2', 'case 3'].map((t, i) => <Lbl key={t} x={BIG[i]} y={740} w={300} align="center" size={48} color={C.muted} start={l2 + 50 + i * 6}>{t}</Lbl>)}
    </>
  );
};

// ============================================================ s1-b / s1-a / s1-c (left: the middle test, right: the working)
const CASE_Y = 390;
const CaseTiles: React.FC<{ orders: [number, string[]][]; label: string; start?: number; color: string; cross?: number }> = ({ orders, label, start = 0, color, cross }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Slots xs={SL} cy={CASE_Y} w={196} h={196} />
      <Row3 keys={KS} xs={SL} cy={CASE_Y} size={160} orders={orders} />
      <Lbl x={430} y={CASE_Y + 120} w={700} align="center" size={48} color={color} start={start}>{label}</Lbl>
      {cross !== undefined && <Cross x={SL[1]} y={CASE_Y} start={cross} size={150} />}
      {f < 0 && null}
    </>
  );
};
const ValueChip: React.FC<{ y: number; n: number; start: number; x?: number }> = ({ y, n, start, x = 1560 }) => <Chip x={x} y={y} start={start} color={COL.gold} size={46} solid>{n === 1 ? 'a = 1 \u2212 \u221a2' : 'a = \u22122'}</Chip>;

export const S1B: SceneComponent = ({ scene }) => (
  <>
    <RuleCard start={0} />
    <CaseTiles orders={[[0, ['a', 'b', 'c']]]} label={'case 1: b\u00b2 in the middle'} color={COL.b} />
    <DChip start={0} />
    <Row y={125} x={900} start={L(scene, 0, 0.1)} tex={'b^2\\times b^2=a^2\\times c^2'} />
    <Row y={195} x={900} start={L(scene, 0, 0.55)} tex={'1\\times1=a^2\\times c^2'} />
    <Row y={265} x={900} start={L(scene, 1, 0.1)} tex={'(a\\times c)^2=1'} />
    <Row y={335} x={900} start={L(scene, 1, 0.55)} tex={'a\\times c=1\\ \\text{or}\\ a\\times c=-1'} />
    <Row y={405} x={900} w={980} start={L(scene, 2, 0.3)} tex={'a\\times c=(1-d)(1+d)'} />
    <Row y={465} x={900} w={980} start={L(scene, 2, 0.6)} tex={'=1+\\cancel{d}-\\cancel{d}-d^2=1-d^2'} />
    <Row y={545} x={900} start={L(scene, 3, 0.2)} tex={'1-d^2=1\\to d=0'} size={48} />
    <Cross x={1445} y={572} start={L(scene, 3, 0.6)} size={80} />
    <Lbl x={1500} y={550} w={400} size={44} color={C.red} start={L(scene, 3, 0.65)}>but d &gt; 0</Lbl>
    <Row y={615} x={900} w={980} start={L(scene, 4, 0.2)} tex={'1-d^2=-1\\to d^2=2\\to d=\\sqrt2'} size={48} />
    <Lbl x={900} y={678} w={900} size={40} color={C.muted} start={L(scene, 4, 0.7)}>{'(\u2212\u221a2 is out, because d > 0)'}</Lbl>
    <Row y={725} x={900} start={L(scene, 5, 0.2)} tex={'a=1-\\sqrt2'} />
    <ValueChip y={735} n={1} start={L(scene, 5, 0.5)} x={1250} />
  </>
);

export const S1A: SceneComponent = ({ scene }) => {
  const l7 = L(scene, 7, 0);
  const f = useCurrentFrame();
  const fade = 1 - ease(f, l7, 12);
  const y7 = 330;
  const dots = [-2, 1, 4];
  const sqx = [NX(-2), NX(1), NX(4)];
  const fin = [1010, 600, 1420]; // a, b, c after sorting: 4, 1, 16
  const slide = ease(f, L(scene, 7, 0.55), 30);
  const tile = (k: number, tex: string, color: string) => <TileBox key={k} x={sqx[k] + (fin[k] - sqx[k]) * slide} y={640} w={150} h={110} tex={tex} color={color} o={ease(f, L(scene, 7, 0.4), 12)} size={56} />;
  return (
    <>
      <div style={{ opacity: fade }}>
        <RuleCard start={0} />
        <CaseTiles orders={[[0, ['a', 'b', 'c']], [L(scene, 0, 0.05), ['b', 'a', 'c']]]} label={'case 2: a\u00b2 in the middle'} color={COL.a} />
        <DChip start={0} />
        <ValueChip y={600} n={1} start={0} x={60} />
        <Row y={125} x={900} w={980} start={L(scene, 0, 0.3)} tex={'a^2\\times a^2=b^2\\times c^2=1\\times c^2'} size={50} />
        <Row y={205} x={900} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.35)} tex={'a^2=c\\ \\text{or}\\ a^2=-c'} />
        <Row y={205} x={900} start={L(scene, 2, 0.35)} tex={'a^2=c\\ \\text{or}\\ \\cancel{a^2=-c}'} />
        <Lbl x={940} y={275} w={940} size={44} color={C.red} start={L(scene, 2, 0.15)}>{'a\u00b2 \u2265 0, but \u2212c < 0'}</Lbl>
        <Row y={345} x={900} start={L(scene, 3, 0.3)} tex={'(1-d)^2=1+d'} />
        <Row y={425} x={900} start={L(scene, 4, 0.3)} tex={'1-2d+d^2=1+d'} />
        <Row y={500} x={900} start={L(scene, 5, 0.25)} tex={'-1,\\ +2d\\ \\text{on both sides}'} color={COL.grey} size={48} />
        <Row y={575} x={900} start={L(scene, 5, 0.65)} tex={'d^2=3d'} />
        <Row y={650} x={900} start={L(scene, 6, 0.2)} tex={'d=3'} />
        <Row y={725} x={900} start={L(scene, 6, 0.5)} tex={'a=1-3=-2'} />
        <ValueChip y={730} n={2} start={L(scene, 6, 0.75)} x={1500} />
      </div>
      <Svg>
        <NumLine y={y7} o={ease(f, l7 + 4, 12)} />
        {dots.map((v, i) => <NDot key={v} v={v} y={y7} color={[COL.a, COL.b, COL.c][i]} start={L(scene, 7, 0.1 + 0.05 * i)} r={20} />)}
        <ArcLbl x1={NX(-2)} x2={NX(1)} y={y7 - 40} h={60} start={L(scene, 7, 0.2)} label="+3" />
        <ArcLbl x1={NX(1)} x2={NX(4)} y={y7 - 40} h={60} start={L(scene, 7, 0.25)} label="+3" />
        <ArcLbl x1={fin[1]} x2={fin[0]} y={540} h={50} start={L(scene, 7, 0.8)} label={'\u00d7 4'} color={C.green} />
        <ArcLbl x1={fin[0]} x2={fin[2]} y={540} h={50} start={L(scene, 7, 0.82)} label={'\u00d7 4'} color={C.green} />
      </Svg>
      {[['-2', 0], ['1', 1], ['4', 2]].map(([t, i]) => <TexAt key={t} x={sqx[i as number]} y={y7 + 105} w={200} size={52} start={L(scene, 7, 0.15)} tex={t as string} color={[COL.a, COL.b, COL.c][i as number]} />)}
      {tile(0, '4', COL.a)}{tile(1, '1', COL.b)}{tile(2, '16', COL.c)}
      <Mk x={1650} y={610} ok start={L(scene, 7, 0.9)} size={90} />
    </>
  );
};

export const S1C: SceneComponent = ({ scene }) => {
  const y = 620;
  const x = (v: number) => NX(v);
  return (
    <>
      <RuleCard start={0} />
      <DChip start={0} />
      <ValueChip y={140} n={1} start={0} x={1500} />
      <ValueChip y={230} n={2} start={0} x={1500} />
      <Slots xs={SL} cy={CASE_Y - 30} w={196} h={196} />
      <Row3 keys={KS} xs={SL} cy={CASE_Y - 30} size={160} orders={[[0, ['b', 'a', 'c']], [L(scene, 0, 0.05), ['a', 'c', 'b']]]} />
      <Cross x={SL[1]} y={CASE_Y - 30} start={L(scene, 1, 0.5)} size={150} />
      <Svg>
        <NumLine y={y} />
        <NDot v={-0.7} y={y} color={COL.a} start={L(scene, 0, 0.1)} r={20} />
        <NDot v={1} y={y} color={COL.b} start={L(scene, 0, 0.1)} r={20} />
        <NDot v={2.7} y={y} color={COL.c} start={L(scene, 0, 0.1)} r={20} />
        <Bar x1={x(0)} x2={x(2.7)} y={430} start={L(scene, 0, 0.3)} color={COL.c} />
        <Bar x1={x(0)} x2={x(-0.7)} y={490} start={L(scene, 0, 0.45)} color={COL.a} />
        <Bar x1={x(0)} x2={x(1)} y={550} start={L(scene, 0, 0.6)} color={COL.b} />
      </Svg>
      <TexAt x={x(-0.7)} y={NY + 105} w={300} size={52} start={L(scene, 0, 0.1)} tex={'1-d'} color={COL.a} />
      <TexAt x={x(1)} y={NY + 105} w={300} size={52} start={L(scene, 0, 0.1)} tex={'1'} color={COL.b} />
      <TexAt x={x(2.7)} y={NY + 105} w={300} size={52} start={L(scene, 0, 0.1)} tex={'1+d'} color={COL.c} />
      <Row y={125} x={960} w={560} start={L(scene, 0, 0.7)} tex={'c^2>a^2'} size={56} />
      <Row y={205} x={960} w={560} start={L(scene, 0, 0.85)} tex={'c^2>b^2'} size={56} />
      <Row y={285} x={960} w={800} start={L(scene, 1, 0.1)} tex={'c^2\\times c^2>a^2\\times b^2'} size={56} />
      <Lbl x={1290} y={365} w={500} size={44} color={C.red} start={L(scene, 1, 0.5)}>c² can't be the middle</Lbl>
    </>
  );
};

export const S1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const end0 = L(scene, 0, 0.96);
  const o2 = ease(f, l1, 12);
  return (
    <>
      <TexAt x={560} y={130} w={700} size={68} start={L(scene, 0, 0.1)} tex={'(1-\\sqrt2)+(-2)'} />
      <TexAt x={1100} y={130} w={700} size={68} start={L(scene, 0, 0.5)} tex={'=-1-\\sqrt2'} />
      <ChoiceRow x={90} y={310} size={52} markIdx={0} markAt={end0} dim />
      <Answer x={1640} y={250} value="A" start={end0} chime={CHIME} />
      <Row3 keys={KS} xs={BIG} cy={640} size={170} orders={[[0, ['b', 'a', 'c']]]} o={o2} />
      <Mk x={BIG[0] - 30} y={740} ok start={l1 + 8} />
      <Mk x={BIG[1] - 30} y={740} ok start={l1 + 20} />
      <Mk x={BIG[2] - 30} y={740} ok={false} start={l1 + 32} />
    </>
  );
};
