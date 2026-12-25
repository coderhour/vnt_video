import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Answer, Choices } from '../../lib/ui';
import { Card, Chip, CHIME, GP, Grid, Lbl, QCard, Svg, TargetBox, TexAt, TICK, Tok, win } from './parts';

const CH = ['3', '20', '22', '23', '24'];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.3), b = L(scene, 1, 0.1);
  return (
    <>
      <Grid />
      <Svg>
        <g opacity={ease(f, a, 12)}>
          <line x1={960} x2={1800} y1={470} y2={470} stroke={C.muted} strokeWidth={8} strokeDasharray="22 16" />
          <line x1={1380} x2={1380} y1={470} y2={360} stroke={C.violet} strokeWidth={10} strokeLinecap="round" />
          <polygon points="1356,382 1404,382 1380,342" fill={C.violet} />
        </g>
      </Svg>
      <Lbl x={960} y={490} w={840} size={52} color={C.muted} start={a}>others' average</Lbl>
      <Lbl x={1420} y={360} w={300} size={96} color={C.violet} start={a + 10}>+10</Lbl>
      <Lbl x={1380} y={640} w={840} size={120} align="center" weight={900} start={b}><span style={{ color: C.violet }}>?</span> of 25</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 1, 0.2);
  const o2 = ease(f, l2, 12);
  const marks = [L(scene, 0, 0.55), L(scene, 0, 0.8), L(scene, 1, 0.3), L(scene, 2, 0.1)];
  return (
    <>
      <Grid at={(i) => (i === 12 ? { st: 'chk', q: '?', ring: o2 > 0.5 } : { st: o2 > 0.5 ? 'lit' : 'n', q: '?' })} />
      <QCard marks={marks} size={40} />
      <Choices x={900} y={540} start={(i) => 8 + i * 4} items={CH} />
      <Chip x={900} y={650} color={C.violet} size={46} start={l2}>other 24: mean</Chip>
      <Chip x={900} y={750} color={C.green} size={46} solid start={l2 + 16}>more than 10 above → star</Chip>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const p1 = L(scene, 1, 0.05), p2 = L(scene, 1, 0.55), p3 = L(scene, 2, 0);
  const f = useCurrentFrame();
  const A = 6, B = 18;
  return (
    <>
      <Grid at={(i) => {
        if (f < p1 || f >= p3) return { st: 'n', q: '?' };
        if (f < p2) return i === A ? { st: 'chk', q: 'A', ring: true, s: 1.2 } : { st: 'lit', q: '?' };
        return i === B ? { st: 'chk', q: 'B', ring: true, s: 1.2 } : { st: 'lit', q: '?' };
      }} />
      <Lbl x={960} y={130} w={800} size={72} color={C.violet} weight={900} start={0} end={L(scene, 1, 0)}>Hi, I'm Vantee.</Lbl>
      <Lbl x={960} y={250} w={880} size={52} color={C.violet} start={p1} end={p2}>A: the other 24 (purple)</Lbl>
      <Lbl x={960} y={250} w={880} size={52} color={C.violet} start={p2} end={p3}>B: ITS other 24 (A is one)</Lbl>
      <Lbl x={960} y={400} w={880} size={50} color={C.muted} start={p2 + 20} end={p3}>different groups!</Lbl>
      <Card x={960} y={330} w={880} color={C.green} start={p3 + 10}>
        <div style={{ padding: '18px 30px', fontSize: 52, fontWeight: 900, textAlign: 'center' }}>we pick the scores<br /><span style={{ color: C.green }}>→ most stars</span></div>
      </Card>
    </>
  );
};

// ============================================================ try
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard size={36} y={100} />
    <Choices x={900} y={470} start={() => 0} items={CH} />
    <Countdown scene={scene} seconds={5} x={450} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-gaps
const Y0 = 780, Y1 = 230, PX = 5.5, COLS = [440, 580, 720];
const Bars: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const yy = (v: number) => Y0 - v * PX;
  const sc = [80, 90, 100];
  const grow = ease(f, L(scene, 2, 0.5), 25), gap = ease(f, L(scene, 3, 0.15), 25);
  return (
    <>
      <Svg>
        <line x1={330} x2={330} y1={Y1 - 20} y2={Y0} stroke={C.muted} strokeWidth={5} />
        <line x1={330} x2={800} y1={Y0} y2={Y0} stroke={C.muted} strokeWidth={5} />
        {[0, 50, 100].map((v) => <g key={v}><line x1={318} x2={338} y1={yy(v)} y2={yy(v)} stroke={C.muted} strokeWidth={5} /><text x={306} y={yy(v) + 13} fontSize={36} fontWeight={800} fill={C.muted} textAnchor="end">{v}</text></g>)}
        {COLS.map((x, i) => {
          const h = sc[i] * PX * grow, top = Y0 - h;
          return (
            <g key={i}>
              <rect x={x - 40} y={top} width={80} height={h} fill="#b8c4e8" rx={8} />
              <rect x={x - 40} y={Y1} width={80} height={(top - Y1) * gap} fill={C.amber} opacity={0.9} />
            </g>
          );
        })}
        <line x1={350} x2={350 + 450 * ease(f, L(scene, 2, 0.2), 15)} y1={yy(100)} y2={yy(100)} stroke={C.violet} strokeWidth={9} strokeLinecap="round" opacity={ease(f, L(scene, 2, 0.2), 5)} />
      </Svg>
      <Lbl x={820} y={yy(100) - 28} w={220} size={44} color={C.violet} start={L(scene, 2, 0.2)}>you = 100</Lbl>
      {COLS.map((x, i) => <Lbl key={i} x={x} y={Y0 + 12} w={120} size={48} align="center" color={C.ink} start={L(scene, 2, 0.5 + 0.1 * i)}>{sc[i]}</Lbl>)}
      {COLS.map((x, i) => <Lbl key={i} x={x} y={yy(100) - 70} w={120} size={52} align="center" color={C.amber} start={L(scene, 3, 0.3 + 0.15 * i)}>{[20, 10, 0][i]}</Lbl>)}
    </>
  );
};
export const SolGaps: SceneComponent = ({ scene }) => {
  const sw = L(scene, 0, 0.55), l5 = L(scene, 5, 0);
  return (
    <>
      <Bars scene={scene} />
      <Chip x={1040} y={140} color={C.violet} size={52} start={0} end={sw}>average</Chip>
      <Chip x={1040} y={140} color={C.amber} size={52} solid start={sw}>gaps</Chip>
      <Lbl x={1040} y={240} w={820} size={50} start={L(scene, 1, 0.3)} end={l5}>gap = your score − their score</Lbl>
      <TexAt x={1040} y={350} size={56} start={L(scene, 3, 0.4)} end={l5} tex={'(20+10+0)\\div3=10'} color={C.amber} />
      <TexAt x={1040} y={460} size={56} start={L(scene, 4, 0.1)} end={l5} tex={'(80+90+100)\\div3=90'} />
      <TexAt x={1040} y={570} size={56} start={L(scene, 4, 0.5)} end={l5} tex={'100-90=10'} color={C.amber} />
      <Lbl x={1560} y={580} w={300} size={46} color={C.green} start={L(scene, 4, 0.6)} end={l5}>the same 10!</Lbl>
      <Card x={1040} y={230} w={820} color={C.violet} start={l5}>
        <div style={{ padding: '14px 24px', fontSize: 46, fontWeight: 900, textAlign: 'center', lineHeight: 1.25 }}>average gap =<br />your score − mean of the others</div>
      </Card>
      <TexAt x={1040} y={430} size={52} start={l5 + 24} tex={'\\dfrac{20+10+0}{3}'} color={C.amber} />
      <TexAt x={1040} y={620} size={52} start={l5 + 40} tex={'=100-\\dfrac{80+90+100}{3}'} color={C.green} />
    </>
  );
};

// ============================================================ sol1-target
export const SolTarget: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 1, 0), l3 = L(scene, 2, 0);
  return (
    <>
      <Chip x={960} y={250} color={C.amber} size={60} solid start={0}>average gap &gt; 10</Chip>
      <Svg>
        {range(24).map((i) => <rect key={i} x={140 + i * 70} y={650 - 60 * ease(f, l2 + i, 10)} width={44} height={60 * ease(f, l2 + i, 10)} rx={8} fill={C.amber} />)}
      </Svg>
      <Lbl x={140} y={680} w={600} size={48} color={C.amber} start={l2}>24 gaps</Lbl>
      <TexAt x={960} y={380} size={64} start={l2 + 20} end={l3} tex={'24\\times10=240'} />
      <TargetBox start={l3} />
    </>
  );
};

// ============================================================ sol1-lowest
const STARS = 9; // tokens 0..8 star, 9 = lowest star
export const SolLowest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 1, 0), l3 = L(scene, 2, 0), l4 = L(scene, 3, 0), l5 = L(scene, 4, 0), l6 = L(scene, 5, 0);
  const dim = 1 - 0.65 * ease(f, l3, 10);
  const tx = (k: number) => 1000 + 150 * k;
  return (
    <>
      <Grid at={(i) => (i < STARS ? { st: 'star', star: true, o: dim } : i === STARS ? { st: 'chk', star: true, ring: true } : { st: 'ghost' })} />
      <Svg>
        {[8, 4, 2].map((j, k) => { const [x1, y1] = GP(STARS), [x2, y2] = GP(j); return <line key={j} x1={x1 - 66} y1={y1 - 10} x2={x2 + 10} y2={y2 + (y1 > y2 ? 40 : 0)} stroke={C.muted} strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" opacity={win(f, l2 + k * 6, l3)} />; })}
        <g opacity={win(f, l4, l5)}>
          <line x1={1000} x2={1700} y1={350} y2={350} stroke={C.amber} strokeWidth={18} strokeLinecap="round" />
          <circle cx={1000} cy={350} r={16} fill={C.amber} /><circle cx={1700} cy={350} r={16} fill={C.violet} />
        </g>
        {[0, 1, 2].map((k) => <Tok key={k} x={tx(k)} y={480} st="amb" o={k === 0 ? win(f, l3 + 10) : k === 1 ? win(f, l5 + 10) : win(f, l6 + 6)} />)}
      </Svg>
      <TargetBox />
      <Lbl x={840} y={296} w={400} size={44} color={C.violet} start={0} end={l2}>lowest star score</Lbl>
      <Lbl x={800} y={400} w={300} size={46} color={C.muted} start={l2 + 8} end={l3}>gap ≤ 0</Lbl>
      <Lbl x={1000} y={560} w={800} size={46} color={C.amber} start={l3 + 14} end={l5}>students WITHOUT a star</Lbl>
      <Lbl x={1000} y={270} w={700} size={48} color={C.ink} start={l4} end={l5}>one gap: at most 100</Lbl>
      <Lbl x={960} y={375} w={150} size={44} color={C.amber} start={l4 + 6} end={l5}>0</Lbl>
      <Lbl x={1630} y={375} w={150} size={44} color={C.violet} start={l4 + 10} end={l5}>100</Lbl>
      <TexAt x={1000} y={590} size={56} start={l5 + 20} end={l6} tex={'100+100=200<240'} mark="✕" />
      <TexAt x={1000} y={590} size={56} start={l6 + 14} tex={'300>240'} mark="✓" />
      <Lbl x={1000} y={680} w={860} size={46} color={C.amber} start={l6 + 30}>at least 3 without a star</Lbl>
      <TexAt x={1000} y={750} size={56} start={l6 + 60} tex={'25-3=22'} />
      <Lbl x={1380} y={760} w={480} size={50} color={C.green} start={l6 + 70}>at most 22</Lbl>
    </>
  );
};

// ============================================================ sol1-build
export const SolBuild: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 1, 0), l3 = L(scene, 2, 0), l4 = L(scene, 3, 0), l5 = L(scene, 4, 0);
  const built = ease(f, l2 + 6, 20);
  const popS = 1 + 0.18 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l4 - 24) / 18)));
  return (
    <>
      <Grid at={(i) => {
        const star = i < 22;
        if (f < l2 + 6) return { st: 'ghost' };
        return star ? { st: 'star', star: f > l2 + 14, ring: i === 0 && f >= l3 && f < l5, o: built, s: popS } : { st: 'no', o: built };
      }} />
      <TargetBox />
      <Chip x={900} y={226} color={C.green} size={46} start={0}>at most 22 ✓ · reachable?</Chip>
      <TexAt x={900} y={310} size={56} start={l2 + 14} tex={'22\\times100'} color={C.green} />
      <TexAt x={1260} y={310} size={56} start={l2 + 24} tex={'3\\times0'} color={C.muted} />
      <Lbl x={900} y={410} w={900} size={50} color={C.green} start={l3 + 6}>21 gaps of 0</Lbl>
      <Lbl x={900} y={480} w={900} size={50} color={C.amber} start={l3 + 22}>3 gaps of 100</Lbl>
      <TexAt x={900} y={570} size={56} start={l4 + 6} tex={'3\\times100=300>240'} mark="✓" />
      <TexAt x={900} y={660} size={50} start={l4 + 40} tex={'300\\div24=12.5>10'} color={C.muted} />
      <Answer x={1660} y={440} value="22" start={L(scene, 4, 0.9)} chime={CHIME} />
      <Lbl x={1660} y={236} w={240} size={48} align="center" color={C.green} start={L(scene, 4, 0.9)}>choice C</Lbl>
    </>
  );
};

