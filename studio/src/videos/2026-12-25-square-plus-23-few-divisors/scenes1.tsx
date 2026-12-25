import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Box, CHIME, Choices5, Chip, col, DIV, fac, Lbl, Mk, NEVER, PINK, QCard, Spots, Svg, Tc, TexAt, TICK, win } from './parts';

const L = at;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// ============================================================ intro
const dotPos = (k: number): [number, number] => (k < 25 ? [330 + 64 * (k % 5), 250 + 64 * Math.floor(k / 5)] : [850 + 64 * ((k - 25) % 6), 250 + 64 * Math.floor((k - 25) / 6)]);
const dotTarget = (k: number): [number, number] => [736 + 64 * (k % 8), 250 + 64 * Math.floor(k / 8)];

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const come = ease(f, L(scene, 0, 0.45), 26);
  const mv = ease(f, L(scene, 1, 0.12), 40);
  return (
    <>
      <Svg>
        {range(48).map((k) => {
          const [x0, y0] = dotPos(k);
          const [x1, y1] = dotTarget(k);
          const violet = k >= 25;
          const x = mix(x0 + (violet ? (1 - come) * 400 : 0), x1, mv);
          const y = mix(y0, y1, mv);
          return <circle key={k} cx={x} cy={y} r={20} fill={violet ? C.violet : C.primary} opacity={violet ? come : 1} />;
        })}
      </Svg>
      <Lbl x={458} y={540} w={500} align="center" size={56} start={0} end={L(scene, 1, 0.08)}>5 × 5 = 25</Lbl>
      <Lbl x={1010} y={480} w={400} align="center" size={56} color={C.violet} start={L(scene, 0, 0.6)} end={L(scene, 1, 0.08)}>+ 23</Lbl>
      <Lbl x={960} y={660} w={1400} align="center" size={60} color={C.violet} start={L(scene, 1, 0.55)}>equal rows: how many ways?</Lbl>
    </>
  );
};

// ============================================================ question
const SmallBand: React.FC<{ x: number; y: number; p?: number }> = ({ x, y, p = 40 }) => (
  <Svg>
    {range(48).map((k) => <circle key={k} cx={x + p * (k % 8)} cy={y + p * Math.floor(k / 8)} r={p * 0.32} fill={k < 25 ? C.primary : C.violet} />)}
  </Svg>
);

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = L(scene, 0, 0.55);
  const swap = ease(f, sw, 10);
  return (
    <>
      <QCard x={100} y={110} w={1720} m1={L(scene, 2, 0.35)} m2={L(scene, 1, 0.25)} m3={L(scene, 1, 0.6)} />
      <div style={{ opacity: ease(f, 0, 10) }}><SmallBand x={200} y={400} /></div>
      <Lbl x={600} y={380} w={900} size={52} start={4}>6 rows × 8 = 48</Lbl>
      <Lbl x={600} y={460} w={1100} size={48} color={C.amber} start={L(scene, 0, 0.2)}>6 is a divisor of 48</Lbl>
      <Lbl x={600} y={540} w={900} size={52} color={C.primary} start={4} end={sw}>5 × 5</Lbl>
      <Lbl x={600} y={540} w={900} size={52} color={C.violet} start={sw}>p × p</Lbl>
      <Lbl x={820} y={540} w={400} size={52} color={C.violet} start={4}>+ 23</Lbl>
      <div style={{ opacity: swap * 0 }} />
      <Choices5 x={100} y={720} show={(i) => L(scene, 3, 0.1 + i * 0.17)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = [2, 3, 5, 7, 11, 13, 17, 19, 23];
  return (
    <>
      <QCard x={100} y={110} w={1720} size={42} m1={0} m2={0} m3={L(scene, 0, 0.05)} />
      <Chip x={420} y={310} color={C.violet} size={56} solid start={L(scene, 0, 0.45)}>at most 12 → 12 is OK</Chip>
      {P.map((p, i) => <Box key={p} cx={140 + i * 190} y={470} w={150} h={100} size={60} start={L(scene, 1, 0.05 + i * 0.05)}>{p}</Box>)}
      <Lbl x={1830} y={470} w={90} size={80} color={C.muted} start={L(scene, 1, 0.5)}>…</Lbl>
      <Lbl x={960} y={640} w={1400} align="center" size={60} color={C.violet} start={L(scene, 1, 0.55)}>where can we stop?</Lbl>
      <div style={{ opacity: ease(f, 0, 1) * 0 }} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1200} size={46} />
    <Choices5 x={100} y={520} w={1200} size={58} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-tool
export const Sol1Tool: SceneComponent = ({ scene }) => (
  <>
    <Tc cx={960} y={140} w={1500} size={84} start={L(scene, 0, 0.3)} tex={'2^2+23=4+23=27'} />
    <Tc cx={960} y={270} w={1500} size={84} start={L(scene, 1, 0.05)} tex={`27=${col(C.amber, '3')}^{3}`} />
    {[0, 1, 2, 3].map((i) => (
      <div key={i}>
        <Box cx={420 + i * 360} y={395} w={200} h={108} start={L(scene, 1, 0.45 + i * 0.12)} color={C.amber} size={60}><Tex tex={`3^{${i}}`} size={54} color={C.amber} /></Box>
        <Lbl x={420 + i * 360} y={510} w={200} align="center" size={60} start={L(scene, 1, 0.55 + i * 0.12)}>{[1, 3, 9, 27][i]}</Lbl>
      </div>
    ))}
    <Tc cx={960} y={620} w={1500} size={72} start={L(scene, 2, 0.1)} tex={`3+1=4${DIV}`} />
    <Chip x={520} y={740} color={C.violet} size={50} solid start={L(scene, 2, 0.5)}>add 1 to each exponent, then multiply</Chip>
  </>
);

// ============================================================ sol1-test
const X = { p: 160, n: 540, f: 1000, d: 1390, m: 1650 };
const RY = (i: number) => 205 + i * 76;
type Row = { p: string; n: string; f: [number, number][]; d: string; ok: boolean; note?: string };
const ROWS: Row[] = [
  { p: '2', n: '4+23=27', f: [[3, 3]], d: '3+1=4', ok: true },
  { p: '3', n: '9+23=32', f: [[2, 5]], d: '5+1=6', ok: true },
  { p: '5', n: '25+23=48', f: [[2, 4], [3, 1]], d: '5\\times2=10', ok: true },
  { p: '7', n: '49+23=72', f: [[2, 3], [3, 2]], d: '4\\times3=12', ok: true, note: 'just fits' },
  { p: '11', n: '121+23=144', f: [[2, 4], [3, 2]], d: '5\\times3=15', ok: false },
];

export const Sol1Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dots = L(scene, 1, 0.45);
  return (
    <>
      {[['p', X.p], ['p² + 23', X.n], ['prime factors', X.f], ['divisors', X.d], ['≤ 12?', X.m]].map(([t, x]) => (
        <Lbl key={t as string} x={x as number} y={125} w={500} align="center" size={42} color={C.muted} start={0}>{t}</Lbl>
      ))}
      {ROWS.map((r, i) => {
        const l = i === 0 ? -1 : i - 1;
        const s = (t: number) => (l < 0 ? 0 : L(scene, l, t));
        return (
          <div key={r.p}>
            <div style={{ position: 'absolute', left: 90, top: RY(i) - 4, width: 1740, height: 70, borderRadius: 18, background: '#fff', border: `3px solid ${C.line}`, opacity: win(f, s(0)) }} />
            <Lbl x={X.p} y={RY(i) + 2} w={200} align="center" size={56} start={s(0.02)}>{r.p}</Lbl>
            <Tc cx={X.n} y={RY(i)} w={600} size={50} start={s(0.12)} tex={r.n} />
            <Tc cx={X.f} y={RY(i)} w={500} size={50} start={s(0.38)} tex={fac(r.f)} />
            <Tc cx={X.d} y={RY(i)} w={500} size={50} start={s(0.62)} tex={r.d} />
            <Mk x={X.m - 28} y={RY(i) + 3} ok={r.ok} start={s(0.85)} size={56} />
            {r.note && <Lbl x={X.m + 40} y={RY(i) + 12} w={300} size={38} color={C.green} start={s(0.9)}>{r.note}</Lbl>}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 90, top: RY(5) - 4, width: 1740, height: 70, borderRadius: 18, border: `4px dashed ${C.violet}`, boxSizing: 'border-box', opacity: win(f, L(scene, 4, 0.1)), display: 'flex', alignItems: 'center', paddingLeft: 60, fontSize: 52, fontWeight: 900, color: C.violet }}>p = ?</div>
      <Svg>
        {range(48).map((k) => <circle key={k} cx={130 + 24 * (k % 8)} cy={720 + 22 * Math.floor(k / 8)} r={8} fill={k < 25 ? C.primary : C.violet} opacity={ease(f, dots + k * 0.4, 10)} />)}
      </Svg>
      <Lbl x={400} y={738} w={900} size={52} color={C.green} start={L(scene, 1, 0.6)} end={L(scene, 2, 0.0)}>10 ways to line up</Lbl>
      <div style={{ opacity: 0 }}>{PINK}</div>
    </>
  );
};

// ============================================================ sol1-split
export const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = C.violet;
  return (
    <>
      {[['48', '2'], ['72', '3'], ['144', '6']].map(([n, k], i) => (
        <Tc key={n} cx={600} y={130 + i * 90} w={900} size={64} start={L(scene, 0, 0.15 + i * 0.28)} tex={`${n}=${col(b, '24')}\\times ${k}`} />
      ))}
      <Tc cx={960} y={420} w={1500} size={64} start={L(scene, 1, 0.3)} end={L(scene, 1, 0.62)} tex={`p^2+23=p^2+${col(b, '24')}-1`} />
      <Tc cx={960} y={420} w={1500} size={64} start={L(scene, 1, 0.62)} tex={`p^2+23=(p^2-1)+${col(b, '24')}`} />
      <Tc cx={540} y={510} w={1000} size={64} start={L(scene, 2, 0.1)} tex={'p^2-1=(p-1)(p+1)'} />
      <Tc cx={1440} y={510} w={800} size={56} start={L(scene, 2, 0.75)} tex={'7^2-1=48=6\\times8'} />
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, L(scene, 2, 0.25), 14) }} viewBox="0 0 1920 1080">
        <line x1={300} y1={700} x2={1620} y2={700} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        {[500, 960, 1420].map((x, i) => <circle key={x} cx={x} cy={700} r={22} fill={i === 1 ? C.violet : '#fff'} stroke={C.violet} strokeWidth={7} />)}
      </svg>
      {['p − 1', 'p', 'p + 1'].map((t, i) => <Lbl key={t} x={[500, 960, 1420][i]} y={745} w={300} align="center" size={56} color={C.violet} start={L(scene, 2, 0.3)}>{t}</Lbl>)}
      <Chip x={375} y={600} color={C.amber} size={44} start={L(scene, 2, 0.5)}>neighbor</Chip>
      <Chip x={1295} y={600} color={C.amber} size={44} start={L(scene, 2, 0.5)}>neighbor</Chip>
    </>
  );
};

// ============================================================ sol1-why
export const Sol1Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const evens = [8, 10, 12, 14, 16];
  const ex = (x: number) => 360 + (x - 8) * 150;
  return (
    <>
      <Spots y={230} start={0} ex={0} />
      <Lbl x={500} y={350} w={300} align="center" size={46} color={C.blue} start={L(scene, 0, 0.55)} end={L(scene, 2, 0.0)}>even</Lbl>
      <Lbl x={960} y={350} w={300} align="center" size={46} color={C.red} start={L(scene, 0, 0.3)} end={L(scene, 2, 0.0)}>odd</Lbl>
      <Lbl x={1420} y={350} w={300} align="center" size={46} color={C.blue} start={L(scene, 0, 0.55)} end={L(scene, 2, 0.0)}>even</Lbl>
      {/* L1: evens line */}
      <div style={{ opacity: win(f, L(scene, 1, 0.0), L(scene, 2, 0.0)) }}>
        {evens.map((e, i) => {
          const ring = e % 4 === 0;
          return (
            <div key={e}>
              <Box cx={ex(e)} y={460} w={110} h={80} size={52} start={L(scene, 1, 0.08 + i * 0.05)} end={L(scene, 2, 0.0)} color={ring ? C.violet : C.line} fill={ring ? C.violetSoft : '#fff'}><span style={{ color: C.ink }}>{e}</span></Box>
            </div>
          );
        })}
      </div>
      <Lbl x={460} y={560} w={1000} size={46} color={C.violet} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.0)}>every second one: a multiple of 4</Lbl>
      <Tc cx={700} y={650} w={800} size={64} start={L(scene, 1, 0.6)} end={L(scene, 2, 0.0)} tex={'2\\times4=8'} />
      <Chip x={1000} y={650} color={C.violet} size={46} solid start={L(scene, 1, 0.75)} end={L(scene, 2, 0.0)}>product = multiple of 8</Chip>
      {/* L2: ring the 12 */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 1920 1080">
        <circle cx={1420} cy={298} r={54} fill="none" stroke={C.amber} strokeWidth={8} opacity={ease(f, L(scene, 2, 0.25), 12)} />
      </svg>
      <Lbl x={1420} y={350} w={300} align="center" size={46} color={C.amber} start={L(scene, 2, 0.3)}>multiple of 3</Lbl>
      <Lbl x={960} y={350} w={400} align="center" size={46} color={C.red} start={L(scene, 2, 0.6)}>prime &gt; 3: not one</Lbl>
      {/* L3, L4 */}
      <Tc cx={960} y={450} w={1000} size={72} start={L(scene, 3, 0.15)} end={L(scene, 4, 0.0)} tex={`8\\times3=24`} />
      <Tc cx={960} y={560} w={1700} size={60} start={L(scene, 3, 0.4)} end={L(scene, 4, 0.0)} tex={`(p-1)(p+1)=\\text{multiple of }${col(C.violet, '24')}`} />
      <Tc cx={960} y={670} w={1500} size={60} start={L(scene, 3, 0.7)} end={L(scene, 4, 0.0)} tex={'10\\times12=120=24\\times5'} />
      <div style={{ opacity: win(f, L(scene, 4, 0.05)) }}>
        <Tc cx={960} y={470} w={1800} size={60} start={L(scene, 4, 0.05)} tex={`\\underbrace{(p^2-1)}_{\\text{multiple of }24}+\\underbrace{24}_{\\text{multiple of }24}`} />
        <Tc cx={960} y={700} w={1500} size={64} start={L(scene, 4, 0.5)} tex={'120+24=144'} />
      </div>
    </>
  );
};

void [Audio, Sequence, CHIME, NEVER, TexAt];
