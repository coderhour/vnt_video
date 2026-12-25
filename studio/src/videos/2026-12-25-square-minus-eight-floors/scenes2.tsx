import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, CHIME, Chip, Chooser, Filled, FL, GN, gn, keys, Lbl, NEVER, PU, pu, rd, RD, Ring, Strip, Svg, TexAt, TICK, TopEq, WholeLine, win } from './parts';
import { Head, mkRows, QBox, Table, WinLine } from './scenes1';

const L = at;
/** Keeps the space, so a sum and its result can fade in separately without shifting. */
const hide = (s: string) => `\\textcolor{transparent}{${s}}`;
const W = 80; // gx(x) = 160 + 110 x ; gy(y) = 770 - 10.5 y
const gx = (x: number) => 160 + 110 * x;
const gy = (y: number) => 770 - 10.5 * y;

// ============================================================ sol1-sum
export const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.1);
  const hits: [number, number, string][] = [[1, 1, '1'], [Math.sqrt(33), 33, '33'], [Math.sqrt(41), 41, '41'], [7, 49, '49']];
  const curve = Array.from({ length: 81 }, (_, i) => { const x = (8 * i) / 80; return `${gx(x)},${gy(x * x)}`; }).join(' ');
  const pr = ease(f, a, 30);
  const steps = [1, 2, 3, 4, 5, 6, 7, 8];
  const stairs = ease(f, a + 24, 40);
  const dotAt = (i: number) => L(scene, 0, 0.45 + 0.1 * i);
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const lab = [L(scene, 1, 0.35), L(scene, 1, 0.5), L(scene, 1, 0.65), L(scene, 1, 0.8)];
  const sum1 = L(scene, 2, 0.35), sum2 = L(scene, 2, 0.75), end = L(scene, 3, 1);
  return (
    <>
      <Svg>
        <line x1={160} y1={770} x2={1090} y2={770} stroke={C.muted} strokeWidth={4} />
        <line x1={160} y1={110} x2={160} y2={770} stroke={C.muted} strokeWidth={4} />
        {steps.map((n) => <text key={n} x={gx(n)} y={816} textAnchor="middle" fontSize={46} fontWeight={800} fill={C.muted}>{n}</text>)}
        <polyline points={curve} fill="none" stroke={GN} strokeWidth={8} strokeLinecap="round" strokeDasharray="1" style={{ clipPath: `inset(0 ${100 - pr * 100}% 0 0)` }} />
        {steps.map((n, i) => {
          const y = gy(8 * n - 7);
          const x2 = n === 8 ? gx(8.3) : gx(n + 1);
          const o = ease(f, a + 24 + i * 4, 10) * (stairs > 0 ? 1 : 0);
          return (
            <g key={n} opacity={o}>
              <line x1={gx(n)} y1={y} x2={x2} y2={y} stroke={PU} strokeWidth={8} strokeLinecap="butt" />
              <Filled cx={gx(n)} cy={y} r={7} color={PU} />
              {n < 8 && <Ring cx={x2} cy={y} r={9} color={PU} />}
            </g>
          );
        })}
        {hits.map(([x, y], i) => {
          const s = ease(f, dotAt(i), 8);
          return s > 0 ? <circle key={i} cx={gx(x)} cy={gy(y)} r={16 * s} fill={GN} stroke="#fff" strokeWidth={4} /> : null;
        })}
        {hits.map(([x, y], i) => {
          const o = ease(f, lab[i], 10);
          return <line key={i} x1={gx(x)} y1={gy(y)} x2={160} y2={gy(y)} stroke={GN} strokeWidth={4} strokeDasharray="10 10" opacity={o * 0.8} />;
        })}
      </Svg>
      {hits.map(([, y, t], i) => <Lbl key={t} x={150} y={gy(y) - 24} w={130} align="right" size={48} color={GN} start={lab[i]}>{t}</Lbl>)}
      <Lbl x={690} y={268} w={200} size={48} color={GN} start={a} weight={800}>y = x²</Lbl>
      <TexAt x={680} y={640} w={440} size={56} align="left" start={a + 24} tex={pu(`y=8${FL}-7`)} />
      <Lbl x={200} y={120} w={700} size={32} color={C.muted} start={a + 40} weight={700}>axes not to the same scale;</Lbl>
      <Lbl x={200} y={158} w={700} size={32} color={C.muted} start={a + 40} weight={700}>the floor-0 step is below the axis</Lbl>
      <Chip x={1180} y={130} color={PU} size={56} start={L(scene, 0, 0.8)}>2 → 4 solutions</Chip>
      <TexAt x={1470} y={250} w={600} size={72} start={sum1} tex={`1+49=${gn('50')}`} />
      <TexAt x={1470} y={340} w={600} size={72} start={sum2} tex={`33+41=${gn('74')}`} />
      <TexAt x={1470} y={450} w={600} size={80} start={l3 + 30} tex={`50+74${hide('=124')}`} />
      <TexAt x={1470} y={450} w={600} size={80} start={L(scene, 3, 0.73)} tex={`${hide('50+74')}=${gn('124')}`} />
      <Chooser x={1180} y={600} w={700} vals={['98', '108', '116', '124', '132']} litD={L(scene, 3, 0.9)} />
      <Sequence from={end} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={1268} y={740} start={end} seed={7} />
    </>
  );
};

// ============================================================ sol2-start
const Win2: React.FC<{ lit: 'left' | 'right'; y: number; start: number }> = ({ lit, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const left = `${gn('n^2\\le')}${pu('8n-7')}`, right = `${pu('8n-7')}${gn('<(n+1)^2')}`;
  return (
    <div style={{ position: 'absolute', left: 200, top: y, width: 1500, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0, opacity: o }}>
      <div style={{ opacity: lit === 'left' ? 1 : 0.3, background: lit === 'left' ? C.primarySoft : undefined, borderRadius: 14, padding: '0 10px' }}><Tex tex={lit === 'left' ? left : gn('n^2\\le')} size={64} /></div>
      <div style={{ opacity: lit === 'right' ? 1 : 0.3, background: lit === 'right' ? C.primarySoft : undefined, borderRadius: 14, padding: '0 10px' }}><Tex tex={lit === 'right' ? right : gn('<(n+1)^2')} size={64} /></div>
    </div>
  );
};
export const Sol2Start: SceneComponent = ({ scene }) => {
  const l3 = L(scene, 3, 0);
  return (
    <>
      <Win2 lit="left" y={130} start={-20} />
      <TexAt x={1000} y={260} w={1500} size={72} start={L(scene, 1, 0.3)} tex={`n^2-8n+7\\le 0`} />
      <TexAt x={1000} y={390} w={1500} size={72} start={L(scene, 2, 0.4)} tex={`(n-1)(n-7)\\le 0`} />
      <WholeLine y={700} start={l3} state={(k) => (k >= 1 && k <= 7 ? 'keep' : 'grey')} />
      <Lbl x={NLX(0.5)} y={600} w={260} align="center" size={44} color={C.muted} start={l3 + 30}>− × −</Lbl>
      <Lbl x={NLX(4)} y={600} w={300} align="center" size={44} color={GN} start={l3 + 15}>+ × −</Lbl>
      <Lbl x={NLX(8)} y={600} w={260} align="center" size={44} color={C.muted} start={l3 + 45}>+ × +</Lbl>
    </>
  );
};
const NLX = (k: number) => 360 + 130 * k;

// ============================================================ sol2-end
export const Sol2End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  return (
    <>
      <Win2 lit="right" y={110} start={-20} />
      <TexAt x={700} y={220} w={1200} size={64} start={L(scene, 1, 0.3)} tex={`${pu('8n-7')}<n^2+2n+1`} />
      <TexAt x={700} y={320} w={1200} size={64} start={L(scene, 2, 0.35)} tex={`n^2-6n+8>0`} />
      <TexAt x={1580} y={225} w={600} size={56} start={L(scene, 2, 0.2)} tex="2n-8n=-6n" />
      <TexAt x={1580} y={320} w={600} size={56} start={L(scene, 2, 0.45)} tex="1+7=8" />
      <TexAt x={700} y={420} w={1200} size={64} start={L(scene, 3, 0.15)} tex={`(n-2)(n-4)>0`} />
      <TexAt x={1500} y={410} w={600} size={52} start={L(scene, 3, 0.4)} end={l5} tex={`n=2:\\ 0`} />
      <TexAt x={1500} y={480} w={600} size={52} start={L(scene, 3, 0.6)} end={l5} tex={`n=3:\\ 1\\times(-1)=-1`} />
      <TexAt x={1500} y={550} w={600} size={52} start={L(scene, 3, 0.8)} end={l5} tex={`n=4:\\ 0`} />
      <TexAt x={700} y={520} w={1200} size={72} start={L(scene, 4, 0.55)} tex={`1+33+41+49=${gn('124')}`} />
      <WholeLine y={730} start={l3 + 20} state={(k, ff) => (k >= 1 && k <= 7 ? (k >= 2 && k <= 4 && ff > l4 + 6 ? 'out' : 'keep') : 'grey')} />
      <Card x={1250} y={430} w={600} start={l5} size={48} border={PU}>
        <div style={{ color: PU, fontWeight: 900 }}>When to pick it</div>
        <div>too many n to test</div>
      </Card>
    </>
  );
};

// ============================================================ traps
const BASE = '1+33+41+49';
const Letter: React.FC<{ y: number; start: number; end?: number; l: string; tex: string }> = ({ y, start, end, l, tex }) => (
  <>
    <Chip x={230} y={y + 4} color={PU} size={56} solid start={start} end={end}>{l}</Chip>
    <TexAt x={1080} y={y} w={1300} size={80} start={start} end={end} tex={tex} />
  </>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const ends = [l(1, 0), l(2, 0), l(4, 0), l(6, 0)];
  return (
    <>
      <TexAt x={1000} y={110} w={1400} size={72} start={0} tex={`${gn(BASE)}`} />
      <Lbl x={1000} y={200} w={900} align="center" size={40} color={C.muted} start={0}>the sum we found</Lbl>
      {/* L0: erase the floor */}
      <TexAt x={1000} y={290} w={1700} size={64} start={l(0, 0.15)} end={l(1, 0)} tex={`x^2-8x+7=0\\;\\to\\;(x-1)(x-7)=0`} />
      <TexAt x={1000} y={400} w={1500} size={72} start={l(0, 0.5)} end={l(1, 0)} tex={`1^2+7^2=50`} />
      <Card x={640} y={520} w={720} start={l(0, 0.75)} end={l(1, 0)} size={52} align="center" border={C.muted}>50 is not a choice</Card>
      {/* L1: E */}
      <Letter y={310} l="E" start={l(1, 0.15)} end={l(2, 0)} tex={`${rd('9')}+33+41+49=132`} />
      {/* L2: C, then L3 strips */}
      <Letter y={310} l="C" start={l(2, 0.15)} end={l(4, 0)} tex={`1+${rd('25')}+41+49=116`} />
      <Strip x={420} y={570} len={360} lo={4} hi={9} val={9} start={l(3, 0.1)} end={l(4, 0)} markAt={l(3, 0.2)} valLabel="8n − 7 = 9" name="n = 2" />
      <Strip x={1130} y={570} len={360} lo={16} hi={25} val={25} start={l(3, 0.3)} end={l(4, 0)} markAt={l(3, 0.4)} valLabel="8n − 7 = 25" name="n = 4" />
      <Chip x={500} y={735} color={RD} size={52} solid start={l(3, 0.5)} end={l(4, 0)}>out</Chip>
      <Chip x={1210} y={735} color={RD} size={52} solid start={l(3, 0.6)} end={l(4, 0)}>out</Chip>
      {/* L4: B, L5: root 17 */}
      <Letter y={310} l="B" start={l(4, 0.15)} end={l(6, 0)} tex={`1+${rd('17')}+41+49=108`} />
      <TexAt x={1000} y={520} w={1700} size={64} start={l(5, 0.2)} end={l(6, 0)} tex={`\\sqrt{17}>\\sqrt{16}=4,\\ \\text{so }\\lfloor\\sqrt{17}\\rfloor=4,\\ ${rd('\\text{not }3')}`} />
      {/* L6: A */}
      <Letter y={310} l="A" start={l(6, 0.15)} tex={`1+41+49+${rd('7')}=98`} />
      <Lbl x={1080} y={450} w={1300} align="center" size={56} color={RD} start={l(6, 0.5)}>33 skipped, stray 7 added</Lbl>
    </>
  );
};

// ============================================================ variant
const VEQ = (c: string) => `x^2-8${FL}+${c}=0`;
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={960} y={230} w={1700} size={128} start={4} tex={VEQ(pu('8'))} />
    <Lbl x={960} y={470} w={1500} align="center" size={60} start={L(scene, 0, 0.5)}>sum of the squares of all real solutions?</Lbl>
    <Chip x={720} y={600} color={PU} size={52} start={L(scene, 0, 0.3)}>the 7 became an 8</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={960} y={130} w={1700} size={110} start={0} tex={VEQ(pu('8'))} />
    <Lbl x={960} y={290} w={1500} align="center" size={52} color={C.muted} start={0}>sum of the squares of all real solutions?</Lbl>
    <Countdown scene={scene} seconds={5} x={960} y={620} tick={TICK} />
  </>
);

// ============================================================ variant-solve
export const VariantSolve: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0.05) => L(scene, i, t);
  const rows = mkRows(8, [1, 2, 3, 4, 5, 6, 7]);
  const cues = [l(1), l(2, 0.02), l(2, 0.5), l(3, 0.02), l(3, 0.3), l(3, 0.6), l(4)];
  const end = L(scene, 5, 1);
  return (
    <>
      <TexAt x={1000} y={100} w={1700} size={64} start={0} tex={`x^2=${pu('8n-8')}\\ge 0\\;\\Rightarrow\\;${gn('n\\ge 1')}`} />
      <WinLine c={8} />
      <Head c={8} start={0} />
      <Table rows={rows} cues={cues} />
      <Card x={1130} y={380} w={740} start={l(4, 0.5)} size={44}>+8 each step, but the window start jumps +15 or more</Card>
      <TexAt x={1500} y={580} w={760} size={56} start={l(5, 0.2)} tex={`8+24+32+40${hide('=104')}`} />
      <TexAt x={1500} y={580} w={760} size={56} start={l(5, 0.77)} tex={`${hide('8+24+32+40')}=${gn('104')}`} />
      <Sequence from={end} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={1500} y={640} start={end} seed={5} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 620, x1 = 1380, y = 520;
  const l1 = L(scene, 1, 0);
  return (
    <>
      <TexAt x={1000} y={130} w={1500} size={96} start={4} end={l1} tex={`${gn(FL)}=${gn('n')}`} />
      <TexAt x={1000} y={280} w={1500} size={84} start={L(scene, 0, 0.45)} end={l1 + 40} tex={`${gn('n\\le x<n+1')}`} />
      <Svg>
        <g opacity={ease(f, l1, 12)}>
          <line x1={x0 - 120} y1={y} x2={x1 + 120} y2={y} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          <line x1={x0} y1={y} x2={x1} y2={y} stroke={GN} strokeWidth={14} strokeLinecap="round" />
        </g>
        <Filled cx={x0} cy={y} r={22} o={ease(f, l1, 12)} />
        <Ring cx={x1} cy={y} r={22} o={ease(f, l1 + 10, 12)} />
      </Svg>
      <Lbl x={x0} y={y + 40} w={500} align="center" size={56} color={GN} start={L(scene, 1, 0.25)}>start counts ✓</Lbl>
      <Lbl x={x1} y={y + 40} w={500} align="center" size={56} color={RD} start={L(scene, 1, 0.6)}>end doesn't ✗</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};
