import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Badge, Card, Chime, Chip, ChoiceRow, endOf, GRN, Hl, INK, L, Lbl, NEVER, RED, Row, SLUG, Strike, T, TICK, VIO, BLU, AMB, GREY, Verdict, win } from './parts';

export { SLUG };

const HL_A = '#ffe3b0';
const FILL = '#dff7ec';

/** The plain 3:2 rectangle (600 x 400 at scale 1; off-scale on purpose). */
const Fig: React.FC<{ x: number; y: number; s?: number; area?: string; start: number; q?: number; end?: number }> = ({ x, y, s = 1, area = '210', start, q = NEVER, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const qo = ease(f, q, 10);
  const fs = Math.max(48, 76 * s);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 600 * s, height: 400 * s, opacity: o, transform: `scale(${Math.min(1.04, pop(f, start))})`, transformOrigin: '50% 50%' }}>
      <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', background: FILL, border: `8px solid ${GRN}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: INK, whiteSpace: 'nowrap' }}>{s < 0.4 ? '' : 'area '}{area}</div>
      <div style={{ position: 'absolute', left: 0, top: -76, width: '100%', textAlign: 'center', fontSize: 64, fontWeight: 900, color: VIO, opacity: qo }}>?</div>
      <div style={{ position: 'absolute', left: 600 * s + 22, top: 200 * s - 40, fontSize: 64, fontWeight: 900, color: VIO, opacity: qo }}>?</div>
    </div>
  );
};

/** A small rectangle icon w x h (px) with a label; `turn` = frame from which it is shown rotated a quarter turn. */
const Icon: React.FC<{ x: number; y: number; w: number; h: number; label: string; label2?: string; start: number; turn?: number }> = ({ x, y, w, h, label, label2, start, turn = NEVER }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const t = ease(f, turn, 24);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o }}>
      <div style={{ width: '100%', height: '100%', transform: `rotate(${t * 90}deg)`, boxSizing: 'border-box', background: FILL, border: `6px solid ${GRN}`, borderRadius: 12 }} />
      <div style={{ position: 'absolute', left: w + 20, top: 0, height: h, display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 900, color: INK, whiteSpace: 'nowrap' }}>{t > 0.5 && label2 ? label2 : label}</div>
    </div>
  );
};

const Tile: React.FC<{ x: number; y: number; t: string; color: string; start: number; w?: number; h?: number; size?: number; end?: number }> = ({ x, y, t, color, start, w = 100, h = 120, size = 68, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: color, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${Math.min(1.08, pop(f, start))})` }}>{t}</div>;
};

const Q = (s: number) => (t: string) => <Tex tex={t} size={s} />;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => <Fig x={660} y={250} start={2} q={L(scene, 0, 0.55)} />;

// ============================================================ question
const QCard: React.FC<{ scene: Scene; hl?: boolean; w?: number; size?: number; x?: number; y?: number }> = ({ scene, hl = true, w = 1680, size = 48, x = 120, y = 100 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  const k = Q(size);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      A rectangle has area {k('210')}. Its length and width are <Hl on={h(2, 0.2)} color={HL_A}>whole numbers greater than {k('1')}</Hl>, with <Hl on={h(2, 0.55)}>no common factor greater than {k('1')}</Hl>. How many different rectangles are possible?
      {hl ? <> A {k('6')} by {k('35')} rectangle and a {k('35')} by {k('6')} rectangle count as the same.</> : null}
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <ChoiceRow x={150} y={560} w={290} start={(i) => L(scene, 3, 0.2 + i * 0.14)} />
    <Fig x={150} y={700} s={0.28} start={L(scene, 1, 0.3)} />
    <Icon x={480} y={715} w={168} h={112} label="6 × 35" start={L(scene, 4, 0.1)} />
    <Icon x={920} y={715} w={168} h={112} label="6 × 35" label2="35 × 6" start={L(scene, 4, 0.4)} turn={L(scene, 4, 0.5)} />
    <Chip x={1370} y={730} start={L(scene, 4, 0.8)} color={GRN} size={50} solid>same</Chip>
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Row cx={960} y={130} start={L(scene, 0, 0.1)} tex={T`\text{length} \cdot \text{width} = 210`} size={92} />
    <Chip x={380} y={330} start={L(scene, 1, 0.1)} color={VIO} size={50}>only 1 divides both sides</Chip>
    <Row x={560} y={500} start={L(scene, 1, 0.5)} tex={T`1 \times 210`} size={92} />
    <Strike x={540} y={500} w={420} h={100} start={L(scene, 1, 0.75)} />
    <Chip x={1060} y={520} start={L(scene, 1, 0.8)} color={RED} size={46} solid>a side of 1</Chip>
  </>
);

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 80, top: 90, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: 40, fontWeight: 700, lineHeight: 1.4 }}>
      Area <Tex tex="210" size={40} />, sides greater than <Tex tex="1" size={40} />, no common factor greater than <Tex tex="1" size={40} />. How many rectangles?
    </div>
    <ChoiceRow x={80} y={430} w={200} size={46} start={() => -99} />
    <Countdown scene={scene} seconds={5} x={1570} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-list
const LEFT: [number, number][] = [[1, 210], [2, 105], [3, 70], [5, 42]];
const RIGHT: [number, number][] = [[6, 35], [7, 30], [10, 21], [14, 15]];
const List: SceneComponent = ({ scene }) => (
  <>
    <Fig x={1000} y={230} s={0.9} start={L(scene, 0, 0.1)} q={L(scene, 0, 0.4)} end={L(scene, 3, 0)} />
    {LEFT.map(([a, b], i) => <Row key={i} x={200} y={110 + i * 130} start={L(scene, 1, 0.1 + i * 0.22)} tex={`${a} \\times ${b}`} size={72} />)}
    {RIGHT.map(([a, b], i) => <Row key={i} x={1000} y={110 + i * 130} start={L(scene, 3, 0.1 + i * 0.22)} tex={`${a} \\times ${b}`} size={72} />)}
    <Chip x={200} y={680} start={L(scene, 2, 0.3)} color={GREY} size={50}>4 ✗</Chip>
    <Chip x={400} y={680} start={L(scene, 2, 0.55)} color={GREY} size={50}>8 ✗</Chip>
    <Row x={720} y={670} start={L(scene, 4, 0.3)} tex={T`15 \times 14 = \text{repeat}`} size={60} color="#9aa1b0" />
    <Chip x={1480} y={680} start={L(scene, 4, 0.75)} color={VIO} size={54} solid>8 pairs</Chip>
  </>
);

// ============================================================ sol1-check
const TreeNode: React.FC<{ x: number; y: number; t: string; start: number; color?: string; w?: number }> = ({ x, y, t, start, color = INK, w = 130 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 96, borderRadius: 24, border: `5px solid ${color}`, background: '#fff', color, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>{t}</div>;
};
const Edge: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}><line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.muted} strokeWidth={5} /></svg>;
};
const Check: SceneComponent = ({ scene }) => {
  const t5 = L(scene, 5, 0), t6 = L(scene, 6, 0), tA = endOf(scene, 6);
  const s = (t: number) => L(scene, 0, t);
  return (
    <>
      <Edge x1={330} y1={226} x2={190} y2={286} start={s(0.4)} />
      <Edge x1={330} y1={226} x2={470} y2={286} start={s(0.4)} />
      <Edge x1={470} y1={382} x2={360} y2={436} start={s(0.7)} />
      <Edge x1={470} y1={382} x2={600} y2={436} start={s(0.7)} />
      <Edge x1={600} y1={532} x2={500} y2={586} start={s(0.85)} />
      <Edge x1={600} y1={532} x2={720} y2={586} start={s(0.85)} />
      <TreeNode x={330} y={130} t="210" start={s(0.1)} w={170} />
      <TreeNode x={190} y={286} t="2" start={s(0.45)} color={AMB} />
      <TreeNode x={470} y={286} t="105" start={s(0.45)} w={170} />
      <TreeNode x={360} y={436} t="3" start={s(0.7)} color={BLU} />
      <TreeNode x={600} y={436} t="35" start={s(0.7)} />
      <TreeNode x={500} y={586} t="5" start={s(0.9)} color={GRN} />
      <TreeNode x={720} y={586} t="7" start={s(0.9)} color={VIO} />
      <Row x={900} y={130} start={L(scene, 1, 0.1)} tex={T`210 = 2 \cdot 3 \cdot 5 \cdot 7`} size={72} />
      <Chip x={900} y={290} start={L(scene, 2, 0.2)} color={GRN} size={46}>length takes the 2</Chip>
      <Chip x={900} y={385} start={L(scene, 2, 0.6)} color={RED} size={46}>width: no 2 left</Chip>
      <Verdict x={900} y={500} start={L(scene, 3, 0.2)} ok text="every pair passes" size={46} />
      <Row x={860} y={640} start={L(scene, 4, 0.1)} tex={T`1 \times 210`} size={50} />
      <Strike x={850} y={640} w={240} h={70} start={L(scene, 4, 0.55)} />
      <Row x={1180} y={635} start={t5 + 6} end={t6 + 2} tex={T`8 - 1 = \,?`} size={64} />
      <Row x={1180} y={635} start={t6 + 4} tex={T`8 - 1 = 7`} size={64} />
      <Badge x={1740} y={690} value="7" start={t6 + 4} size={100} />
      <ChoiceRow x={120} y={735} w={200} size={42} start={() => L(scene, 0, 0.1)} green={2} greenT={t6 + 4} />
      <Chime start={tA} />
    </>
  );
};

// ============================================================ sol2
const PR: [string, string][] = [['2', AMB], ['3', BLU], ['5', GRN], ['7', VIO]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = L(scene, 4, 0), t3 = L(scene, 3, 0), t2 = L(scene, 2, 0), t5 = L(scene, 5, 0);
  const mv = ease(f, t4 + 4, 24);
  const line = (i: number, toX: number, st: number) => {
    const p = ease(f, st, 12);
    const x1 = 660 + i * 200 + 50, y1 = 255;
    return <line key={`${i}-${toX}`} x1={x1} y1={y1} x2={x1 + (toX - x1) * p} y2={y1 + (350 - y1) * p} stroke={toX < 900 ? AMB : VIO} strokeWidth={5} strokeDasharray="14 10" />;
  };
  const fadeA = 1 - ease(f, t4, 8);
  return (
    <>
      {PR.map(([t, c], i) => (
        <Tile key={t} x={660 + i * 200 + (-530 - i * 90) * mv} y={130 + 290 * mv} t={t} color={c} start={L(scene, 0, 0.1 + i * 0.15)} />
      ))}
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: fadeA }}>
        {PR.map((_, i) => line(i, 330, L(scene, 1, 0.15 + i * 0.15)))}
        {PR.map((_, i) => line(i, 1370, L(scene, 1, 0.5 + i * 0.15)))}
      </svg>
      <Lbl x={120} y={330} start={L(scene, 1, 0.1)} size={52} color={AMB}>length</Lbl>
      <Lbl x={1380} y={330} start={L(scene, 1, 0.1)} size={52} color={VIO}>width</Lbl>
      <Fig x={810} y={450} s={0.5} start={L(scene, 0, 0.4)} />
      <Row x={120} y={700} start={t2 + 6} end={t3 + 4} tex={T`2 \cdot 2 \cdot 2 \cdot 2 = 16`} size={72} />
      <Row x={120} y={700} start={t3 + 6} end={t5 + 4} tex={T`16 \div 2 = 8`} size={72} />
      <Lbl x={720} y={715} start={t3 + 12} end={t5 + 4} size={44} color={C.muted} weight={700}>each one is counted twice</Lbl>
      <Lbl x={1420} y={410} start={t4 + 12} size={80} color={C.muted}>1</Lbl>
      <Strike x={1410} y={410} w={80} h={100} start={t4 + 20} />
      <Row x={120} y={700} start={t5 + 6} tex={T`8 - 1 = 7`} size={72} />
      <Chip x={1000} y={715} start={L(scene, 6, 0.3)} color={VIO} size={46}>when the list gets long</Chip>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => (
  <>
    <Chip x={80} y={150} start={L(scene, 0, 0.05)} color={RED} size={50} solid>D&ensp;8</Chip>
    <Row x={310} y={144} start={L(scene, 0, 0.2)} tex={T`1 \times 210`} size={60} box={RED} />
    <Chip x={80} y={320} start={L(scene, 1, 0.05)} color={RED} size={50} solid>E&ensp;16</Chip>
    <Row x={310} y={314} start={L(scene, 1, 0.2)} tex={T`2 \cdot 8 = 16`} size={60} />
    <Chip x={980} y={110} start={L(scene, 2, 0.05)} color={RED} size={50} solid>A&ensp;4</Chip>
    {[[2, 105], [3, 70], [5, 42], [7, 30]].map(([a, b], i) => (
      <Row key={i} x={1200 + (i % 2) * 340} y={100 + Math.floor(i / 2) * 100} start={L(scene, 2, 0.2 + i * 0.18)} tex={`${a} \\times ${b}`} size={52} color={RED} />
    ))}
    {[[6, 35], [10, 21], [14, 15]].map(([a, b], i) => (
      <Row key={i} x={1200 + (i % 2) * 340} y={310 + Math.floor(i / 2) * 100} start={L(scene, 3, 0.2 + i * 0.2)} tex={`${a} \\times ${b}`} size={52} color={GRN} glow={L(scene, 3, 0.2 + i * 0.2)} />
    ))}
    <Chip x={80} y={540} start={L(scene, 4, 0.05)} color={RED} size={50} solid>B&ensp;6</Chip>
    <Row x={310} y={534} start={L(scene, 4, 0.3)} tex={T`7 - 1 = 6`} size={60} />
    <Verdict x={80} y={680} start={L(scene, 4, 0.45)} end={L(scene, 5, 0.1)} ok={false} text="6 × 35 left out" size={44} />
    <Verdict x={80} y={680} start={L(scene, 5, 0.2)} ok text="6 × 35 counts once" size={44} />
  </>
);

// ============================================================ variant
const VCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; rules?: boolean }> = ({ x = 160, y = 100, w = 1600, size = 52, rules = true }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {rules ? <>Area <Tex tex="180" size={size} />. Sides greater than <Tex tex="1" size={size} />, no common factor greater than <Tex tex="1" size={size} />, a turned rectangle is the same. How many rectangles?</> : <>Area <Tex tex="180" size={size} />, same rules. How many rectangles?</>}
  </div>
);
const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Fig x={660} y={430} s={0.65} area="180" start={L(scene, 0, 0.5)} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={110} w={1180} size={42} rules={false} />
    <Countdown scene={scene} seconds={5} x={1570} y={500} tick={TICK} />
  </>
);
const VAnswer: SceneComponent = ({ scene }) => {
  const t5 = L(scene, 5, 0), tA = endOf(scene, 5);
  const px = [120, 280, 440, 600, 760];
  const cols: [string, string][] = [['2', AMB], ['2', AMB], ['3', BLU], ['3', BLU], ['5', GRN]];
  const f = useCurrentFrame();
  const j = ease(f, L(scene, 1, 0.3), 16);
  return (
    <>
      <Row x={120} y={110} start={L(scene, 0, 0.15)} tex={T`180 = 2 \cdot 2 \cdot 3 \cdot 3 \cdot 5`} size={72} />
      {cols.map(([t, c], i) => {
        const off = i === 1 ? -22 * j : i === 3 ? -22 * j : 0;
        return <Tile key={i} x={px[i] + off} y={250} t={t} color={c} start={L(scene, 0, 0.5 + i * 0.1)} />;
      })}
      <Lbl x={120} y={385} start={L(scene, 1, 0.4)} size={40} color={C.muted} weight={700}>2s together, 3s together</Lbl>
      <Tile x={1000} y={250} t="4" color={AMB} w={160} start={L(scene, 2, 0.2)} />
      <Tile x={1200} y={250} t="9" color={BLU} w={160} start={L(scene, 2, 0.5)} />
      <Tile x={1400} y={250} t="5" color={GRN} w={160} start={L(scene, 2, 0.8)} />
      <Row x={120} y={510} start={L(scene, 3, 0.05)} tex={T`2 \cdot 2 \cdot 2 = 8`} size={64} />
      <Row x={620} y={510} start={L(scene, 3, 0.4)} tex={T`8 \div 2 = 4`} size={64} />
      <Row x={1060} y={510} start={L(scene, 3, 0.7)} tex={T`1 \times 180`} size={64} />
      <Strike x={1050} y={510} w={330} h={90} start={L(scene, 3, 0.9)} />
      <Row x={120} y={680} start={L(scene, 4, 0.1)} end={t5 + 4} tex={T`4 - 1 = \,?`} size={80} />
      <Row x={120} y={680} start={t5 + 6} tex={T`4 - 1 = 3`} size={80} />
      <Row x={640} y={690} start={L(scene, 6, 0.1)} tex={T`4 \times 45`} size={52} />
      <Row x={940} y={690} start={L(scene, 6, 0.4)} tex={T`5 \times 36`} size={52} />
      <Row x={1240} y={690} start={L(scene, 6, 0.7)} tex={T`9 \times 20`} size={52} />
      <Badge x={1700} y={730} value="3" start={tA} size={110} />
      <Chime start={tA} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = ease(f, L(scene, 0, 0.5), 30);
  const T3: [string, string][] = [['4', AMB], ['9', BLU], ['5', GRN]];
  return (
    <>
      {T3.map(([t, c], i) => (
        <Tile key={t} x={900 + i * 200 + ([200, 400, 1200][i] - 900 - i * 200) * sl} y={200} t={t} color={c} w={160} start={L(scene, 0, 0.1 + i * 0.1)} />
      ))}
      <Lbl x={200} y={350} start={L(scene, 0, 0.7)} size={46} color={AMB}>length: whole blocks</Lbl>
      <Lbl x={1200} y={350} start={L(scene, 0, 0.7)} size={46} color={VIO}>width: the rest</Lbl>
      <Chip x={160} y={520} start={L(scene, 1, 0.1)} color={GRN} size={56} solid>place</Chip>
      <Chip x={500} y={520} start={L(scene, 1, 0.4)} color={VIO} size={56} solid>halve</Chip>
      <Chip x={840} y={520} start={L(scene, 1, 0.7)} color={RED} size={56} solid>no side of 1</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy measuring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-list': List,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: the 3:2 rectangle with "210" inside and "?" on two sides. No primes, pairs or count. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>What Are</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>the <span style={{ color: RED }}>Sides?</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 480 }}>
      <div style={{ position: 'absolute', left: 30, top: 90, width: 510, height: 340, boxSizing: 'border-box', background: FILL, border: `10px solid ${GRN}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900 }}>210</div>
      <div style={{ position: 'absolute', left: 30, top: 0, width: 510, textAlign: 'center', fontSize: 84, fontWeight: 900, color: VIO }}>?</div>
      <div style={{ position: 'absolute', left: 560, top: 190, fontSize: 84, fontWeight: 900, color: VIO }}>?</div>
    </div>
  </ThumbFrame>
);
void [NEVER, SLUG, Card];
