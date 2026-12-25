import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Choices } from '../../lib/ui';
import { Card, Chip, CHIME, GP, Grid, Lbl, Svg, TexAt, TICK, Tok, TokP, VCard, VP, win } from './parts';

const CH = ['3', '20', '22', '23', '24'];
const RX = 960;

// ============================================================ sol2-rule
export const Sol2Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 0, 0), l2 = L(scene, 1, 0), l3 = L(scene, 2, 0), l4 = L(scene, 3, 0);
  const lift = ease(f, l2 + 6, 18);
  return (
    <>
      <Grid at={(i) => (i === 12 ? (f >= l2 + 6 ? { st: 'ghost' } : { st: 'n', q: '?' }) : { st: f >= l2 + 6 ? 'lit' : 'n', q: '?' })} />
      <Svg>
        <rect x={80} y={120} width={780} height={700} rx={36} fill="none" stroke={C.violet} strokeWidth={7} strokeDasharray="18 12" opacity={win(f, l1 + 10, l2 + 30)} />
        {lift > 0 && <Tok x={GP(12)[0] + (850 - GP(12)[0]) * lift} y={GP(12)[1]} st="chk" q="?" lab={lift > 0.8 ? 'x' : undefined} labDown />}
      </Svg>
      <Lbl x={RX} y={130} w={880} size={52} color={C.violet} start={l1 + 14}>whole class adds up to <span style={{ fontWeight: 900 }}>T</span></Lbl>
      <TexAt x={RX} y={230} size={56} start={l2 + 12} tex={'\\text{you: } x \\qquad \\text{others: } T-x'} />
      <TexAt x={RX} y={330} size={56} start={l3 + 8} tex={'x>\\dfrac{T-x}{24}+10'} />
      <TexAt x={RX} y={490} size={56} start={l3 + 40} tex={'24x>T-x+240'} />
      <Lbl x={RX} y={580} w={620} size={48} start={l3 + 56}>24 × 10 = 240</Lbl>
      <Lbl x={RX + 640} y={500} w={260} size={44} color={C.violet} start={l4 + 4}>add x to both sides</Lbl>
      <TexAt x={RX} y={670} size={62} start={l4 + 20} tex={'25x>T+240'} boxed />
    </>
  );
};

// ============================================================ sol2-test
export const Sol2Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const l5 = l(4), l6 = l(5), l7 = l(6), l8 = l(7);
  const grid = (i: number): TokP => {
    if (f < l6) return i < 23 ? { st: 'star', star: true, q: '?', ring: i === 22 && f >= l(0, 0.5), lab: i === 22 && f >= l(0, 0.5) ? 'm' : undefined, labDown: true } : { st: 'no' };
    return i < 22 ? { st: 'star', star: true } : { st: 'no' };
  };
  const px = (v: number) => RX + 6 * v;
  return (
    <>
      <Grid at={grid} />
      <Card x={900} y={96} w={960} color={C.green}>
        <div style={{ padding: '10px 30px', display: 'flex', justifyContent: 'center' }}><Tex tex={'25x>T+240'} size={56} /></div>
      </Card>
      <TexAt x={RX} y={250} size={56} start={l(1)} end={l5} tex={'T\\ge23m'} />
      <TexAt x={RX} y={350} size={56} start={l(2)} end={l5} tex={'25m>23m+240'} />
      <TexAt x={RX} y={450} size={56} start={l(3)} end={l5} tex={'2m>240 \\;\\Rightarrow\\; m>120'} />
      <Svg>
        <g opacity={win(f, l5, l6)}>
          <line x1={px(0)} x2={px(100)} y1={620} y2={620} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <circle cx={px(0)} cy={620} r={10} fill={C.ink} /><circle cx={px(100)} cy={620} r={10} fill={C.ink} />
          <line x1={px(100)} x2={px(120)} y1={620} y2={620} stroke={C.red} strokeWidth={8} strokeDasharray="10 10" />
          <circle cx={px(120)} cy={620} r={14} fill={C.red} />
          <text x={px(120)} y={600} fontSize={44} fontWeight={900} fill={C.red} textAnchor="middle">✕</text>
        </g>
      </Svg>
      <Lbl x={px(0) - 20} y={640} w={120} size={40} color={C.muted} start={l5} end={l6}>0</Lbl>
      <Lbl x={px(100) - 60} y={640} w={120} size={40} color={C.muted} start={l5} end={l6} align="center">100</Lbl>
      <Lbl x={px(120) - 70} y={640} w={140} size={44} color={C.red} start={l5 + 8} end={l6} align="center">120</Lbl>
      <Lbl x={RX} y={270} w={900} size={52} start={l5 + 30} end={l6}>24 stars: m &gt; 240 ✕</Lbl>
      <Lbl x={RX} y={360} w={900} size={52} start={l5 + 40} end={l6}>25 stars: 0 &gt; 240 ✕</Lbl>
      <TexAt x={RX} y={250} size={56} start={l6 + 4} tex={'T=22\\times100=2200'} />
      <TexAt x={RX} y={350} size={56} start={l6 + 30} tex={'T+240=2440'} />
      <TexAt x={RX} y={460} size={56} start={l7} tex={'25\\times100=2500>2440'} mark="✓" />
      <Lbl x={1620} y={330} w={260} size={120} color={C.green} weight={900} start={l7 + 40}>22</Lbl>
      {['Gaps: one student vs the rest', 'Total: one rule for everybody'].map((t, k) => (
        <Card key={k} x={RX + 450 * k} y={590} w={420} color={k ? C.violet : C.amber} start={l8 + 10 * k}>
          <div style={{ padding: '14px 22px', fontSize: 40, fontWeight: 800, textAlign: 'center', lineHeight: 1.25 }}>{t}</div>
        </Card>
      ))}
    </>
  );
};

// ============================================================ traps
const TRAPS = [
  { ch: 'E · 24', sub: "what you'd get if you forget the extra 10", rows: ['24\\times100,\\ 1\\times0', '\\text{gaps: }1\\times100=100', '100<240'], mark: [undefined, undefined, '✕'], note: 'Beats the mean, but not by 10' },
  { ch: 'D · 23', sub: "what you'd get with only 2 students at 0", rows: ['23\\times100,\\ 2\\times0', '100+100=200<240'], mark: [undefined, '✕'], note: 'not enough gap' },
  { ch: 'B · 20', sub: "what you'd get if the low scores are 50, not 0", rows: ['20\\times100,\\ 5\\times50', '4\\times50=200', '5\\times50=250', '25-5=20'], mark: [undefined, '✕', '✓', undefined], note: '0 is allowed, and it does more' },
  { ch: 'A · 3', sub: "what you'd get by counting the students WITHOUT a star", rows: ['25-3=22'], mark: [undefined], note: 'these 3 have no star' },
] as const;
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const idx = [0, 1, 2, 3].filter((i) => f >= L(scene, i, 0)).pop() ?? 0;
  const grid = (i: number): TokP => {
    if (idx === 0) return i < 24 ? { st: 'red', star: true } : { st: 'no' };
    if (idx === 1) return i < 23 ? { st: 'red', star: true } : { st: 'no' };
    if (idx === 2) return i < 20 ? { st: 'red', star: true } : { st: 'amb' };
    return i < 22 ? { st: 'star', star: true } : { st: 'no', ring: true, ringC: C.red };
  };
  return (
    <>
      <Grid at={grid} />
      {TRAPS.map((t, k) => {
        const s = L(scene, k, 0), e = k < 3 ? L(scene, k + 1, 0) : undefined;
        return (
          <div key={k}>
            <Card x={900} y={120} w={960} h={660} color={C.red} start={s} end={e} />
            <Chip x={940} y={150} color={C.red} solid size={58} start={s + 4} end={e}>{t.ch}</Chip>
            <Lbl x={940} y={250} w={880} size={38} color={C.muted} start={s + 8} end={e}>{t.sub}</Lbl>
            {t.rows.map((r, j) => <TexAt key={j} x={940} y={360 + j * (t.rows.length > 3 ? 80 : 100)} size={54} start={s + 20 + j * 24} end={e} tex={r} mark={t.mark[j]} />)}
            <Lbl x={940} y={360 + t.rows.length * (t.rows.length > 3 ? 80 : 100) + 10} w={880} size={44} color={C.red} start={s + 30 + t.rows.length * 24} end={e}>{t.note}</Lbl>
          </div>
        );
      })}
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 1, 0.3), l3 = L(scene, 2, 0.1);
  const o2 = ease(f, l2, 12);
  return (
    <>
      <Grid n={21} at={(i) => (i === 10 ? { st: 'chk', q: '?', ring: o2 > 0.4 } : { st: o2 > 0.4 ? 'lit' : 'n', q: '?' })} />
      <VCard marks={[L(scene, 0, 0.4), l2, l3]} size={42} />
      <Svg>
        <g opacity={o2}><line x1={960} x2={960} y1={520} y2={600} stroke={C.red} strokeWidth={10} strokeLinecap="round" /><polygon points="934,590 986,590 960,630" fill={C.red} /></g>
      </Svg>
      <Lbl x={1010} y={530} w={700} size={50} color={C.red} start={l2}>MORE than 20 BELOW</Lbl>
      <Chip x={900} y={650} color={C.violet} size={46} start={l2 + 14}>other 20: mean</Chip>
      <Chip x={900} y={750} color={C.green} size={46} solid start={l3 + 10}>largest number helped?</Chip>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard size={40} y={110} />
    <Countdown scene={scene} seconds={5} x={450} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const l2 = l(2), l3 = l(3), l4 = l(4), l5 = l(5);
  const grid = (i: number): TokP => {
    if (f >= l5) return i < 5 ? { st: 'amb' } : { st: 'star' };
    if (f >= l2) return i < 3 ? { st: 'star', o: 0.35 } : i === 3 ? { st: 'chk', ring: true } : { st: 'ghost' };
    return { st: 'n', q: '?' };
  };
  return (
    <>
      <Grid n={21} at={grid} />
      <Lbl x={900} y={110} w={960} size={46} color={C.violet} start={0}>gap = THEIR score − YOUR score</Lbl>
      <TexAt x={900} y={190} size={56} start={l(1, 0.15)} tex={'20\\times20=400'} />
      <TexAt x={900} y={290} size={52} start={l(1, 0.5)} tex={'\\text{sum of gaps}>400'} boxed />
      <Lbl x={900} y={410} w={960} size={48} color={C.muted} start={l2 + 20} end={l3}>other helped students: gap ≤ 0</Lbl>
      <Lbl x={330} y={150} w={400} size={40} color={C.violet} start={l2 + 10} end={l5}>highest helped</Lbl>
      <TexAt x={900} y={410} size={56} start={l3 + 6} tex={'4\\times100=400'} />
      <Lbl x={900} y={500} w={960} size={46} color={C.red} start={l4 + 4} end={l5}>400 is not more than 400 ✕</Lbl>
      <TexAt x={900} y={580} size={56} start={l4 + 36} tex={'5\\times100=500>400'} mark="✓" />
      <TexAt x={900} y={670} size={52} start={l5 + 20} tex={'500\\div20=25>20'} mark="✓" />
      <TexAt x={900} y={750} size={56} start={l5 + 50} tex={'21-5=16'} />
      <Lbl x={110} y={640} w={700} size={50} color={C.amber} start={l5 + 4}>5 at 100</Lbl>
      <Lbl x={110} y={710} w={700} size={50} color={C.green} start={l5 + 14}>16 at 0: extra help</Lbl>
      <Answer x={1700} y={330} value="16" start={l(5, 0.92)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 1, 0);
  return (
    <>
      <Svg>
        {[0, 1, 2, 3, 4].map((k) => <Tok key={k} x={300 + 190 * k} y={360} st={k === 4 ? 'chk' : 'star'} star ring={k === 4} o={win(f, 6 + 4 * k)} />)}
      </Svg>
      <Lbl x={300} y={500} w={1200} size={54} color={C.violet} start={L(scene, 0, 0.3)}>check the one who just gets in</Lbl>
      <Chip x={300} y={640} color={C.amber} size={56} start={l2 + 4}>average &gt; 10</Chip>
      <Lbl x={760} y={640} w={120} size={64} color={C.muted} start={l2 + 14}>→</Lbl>
      <Chip x={900} y={640} color={C.green} size={56} solid start={l2 + 24}>total &gt; 240</Chip>
      <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};
