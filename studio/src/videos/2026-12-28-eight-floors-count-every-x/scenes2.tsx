import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, CHIME, Chip, Chooser, Filled, FL, GN, gn, keys, Lbl, NEVER, PU, pu, rd, RD, Ring, Strip, Svg, TexAt, TICK, TopEq, WholeLine, wf, lineEnd, win } from './parts';
import { type Cue, Head, mkRows, QBox, Table, VALS, WinLine } from './scenes1';

const L = at;
const gx = (x: number) => 160 + 110 * x;
const gy = (y: number) => 770 - 9.9 * y;

// ============================================================ sol1-count
const NS = [1, 5, 6, 7];
const XS = ['x=1', 'x=\\sqrt{33}', 'x=\\sqrt{41}', 'x=7'];
export const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const chipAt = [wf(scene, 0, 'one'), wf(scene, 0, 'five'), wf(scene, 0, 'six'), wf(scene, 0, 'seven')];
  const valAt = [wf(scene, 1, 'one'), wf(scene, 1, 'root'), wf(scene, 1, 'root', 1), wf(scene, 1, 'seven')];
  const hits: [number, number, string][] = [[1, 1, '1'], [Math.sqrt(33), 33, '33'], [Math.sqrt(41), 41, '41'], [7, 49, '49']];
  const curve = Array.from({ length: 81 }, (_, i) => { const x = (8 * i) / 80; return `${gx(x)},${gy(x * x)}`; }).join(' ');
  const axes = ease(f, l2, 10);
  const stairsAt = wf(scene, 2, 'stairs'), curveAt = wf(scene, 2, 'curve'), spotsAt = wf(scene, 2, 'four');
  const pr = ease(f, curveAt, 30);
  const steps = [1, 2, 3, 4, 5, 6, 7, 8];
  const dotAt = (i: number) => spotsAt + 6 * i;
  const t = ease(f, l2, 24); // chips travel into the right panel
  const lerp = (a: number, b: number) => a + (b - a) * t;
  const moreAt = wf(scene, 3, 'more'), bAt = wf(scene, 3, 'four'), end = lineEnd(scene, 3);
  return (
    <>
      <TexAt x={960} y={140} w={1500} size={72} start={wf(scene, 0, 'each')} end={l2} tex={`x=\\sqrt{8n-7},\\ x>0`} />
      {NS.map((n, i) => (
        <div key={n}>
          <Chip x={lerp(200 + 400 * i, 1180)} y={lerp(300, 130 + 95 * i)} color={GN} size={lerp(64, 48)} solid start={chipAt[i]}>n = {n}</Chip>
          <TexAt x={lerp(200 + 400 * i, 1440)} y={lerp(430, 130 + 95 * i)} w={400} align="left" size={lerp(72, 56)} start={valAt[i]} tex={gn(XS[i])} />
        </div>
      ))}
      <Svg>
        <g opacity={axes}>
          <line x1={160} y1={770} x2={1090} y2={770} stroke={C.muted} strokeWidth={4} />
          <line x1={160} y1={136} x2={160} y2={770} stroke={C.muted} strokeWidth={4} />
          {steps.map((n) => <text key={n} x={gx(n)} y={816} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{n}</text>)}
        </g>
        <polyline points={curve} fill="none" stroke={GN} strokeWidth={8} strokeLinecap="round" style={{ clipPath: `inset(0 ${100 - pr * 100}% 0 0)` }} />
        {steps.map((n, i) => {
          const y = gy(8 * n - 7);
          const x2 = n === 8 ? gx(8.3) : gx(n + 1);
          const o = ease(f, stairsAt + i * 4, 10);
          return (
            <g key={n} opacity={o}>
              <line x1={gx(n)} y1={y} x2={x2} y2={y} stroke={PU} strokeWidth={8} strokeLinecap="butt" />
              <Filled cx={gx(n)} cy={y} r={11} color={PU} />
              {n < 8 && <Ring cx={x2} cy={y} r={9} color={PU} />}
            </g>
          );
        })}
        {hits.map(([x, y], i) => {
          const o = ease(f, dotAt(i), 10);
          return <line key={i} x1={gx(x)} y1={gy(y)} x2={160} y2={gy(y)} stroke={GN} strokeWidth={4} strokeDasharray="10 10" opacity={o * 0.8} />;
        })}
        {hits.map(([x, y], i) => {
          const s = ease(f, dotAt(i), 8);
          return s > 0 ? <circle key={i} cx={gx(x)} cy={gy(y)} r={16 * s} fill={GN} stroke="#fff" strokeWidth={4} /> : null;
        })}
      </Svg>
      {hits.map(([, y, tx], i) => <Lbl key={tx} x={150} y={gy(y) - 24} w={130} align="right" size={48} color={GN} start={dotAt(i)}>{tx}</Lbl>)}
      <Lbl x={690} y={294} w={200} size={48} color={GN} start={curveAt} weight={800}>y = x²</Lbl>
      <TexAt x={680} y={640} w={440} size={56} align="left" start={stairsAt} tex={pu(`y=8${FL}-7`)} />
      <Lbl x={200} y={136} w={800} size={48} color={C.muted} start={l2 + 20} weight={700}>axes not to the same scale;</Lbl>
      <Lbl x={200} y={192} w={800} size={48} color={C.muted} start={l2 + 20} weight={700}>the floor-0 step is below the axis</Lbl>
      <Chip x={1180} y={514} color={PU} size={56} start={moreAt}>2 → 4 solutions</Chip>
      <Chooser x={1140} y={624} w={730} vals={VALS} lit={1} litD={bAt} />
      <Sequence from={end} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={1350} y={660} start={end} seed={7} />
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
      <span style={{ position: 'absolute', left: 1220, background: PU, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900 }}>{lit === 'left' ? 'rule 1' : 'rule 2'}</span>
    </div>
  );
};
export const Sol2Start: SceneComponent = ({ scene }) => {
  const l3 = L(scene, 3, 0), inAt = wf(scene, 3, 'one to seven'), outAt = wf(scene, 3, 'outside');
  return (
    <>
      <Win2 lit="left" y={130} start={-20} />
      <TexAt x={1000} y={260} w={1500} size={72} start={L(scene, 1, 0.3)} tex={`n^2-8n+7\\le 0`} />
      <TexAt x={1000} y={390} w={1500} size={72} start={L(scene, 2, 0.4)} tex={`(n-1)(n-7)\\le 0`} />
      <WholeLine y={700} start={l3} state={(k, ff) => (k >= 1 && k <= 7 && ff > inAt ? 'keep' : 'grey')} />
      <Lbl x={NLX(0)} y={600} w={260} align="center" size={48} color={C.muted} start={outAt}>− × −</Lbl>
      <Lbl x={NLX(4)} y={600} w={300} align="center" size={48} color={GN} start={inAt}>+ × −</Lbl>
      <Lbl x={NLX(8.5)} y={600} w={260} align="center" size={48} color={C.muted} start={outAt}>+ × +</Lbl>
    </>
  );
};
const NLX = (k: number) => 360 + 130 * k;

// ============================================================ sol2-end
export const Sol2End: SceneComponent = ({ scene }) => {
  const l5 = L(scene, 5, 0);
  return (
    <>
      <Win2 lit="right" y={130} start={-20} />
      <TexAt x={700} y={236} w={1200} size={64} start={L(scene, 1, 0.3)} tex={`${pu('8n-7')}<n^2+2n+1`} />
      <TexAt x={700} y={332} w={1200} size={64} start={L(scene, 2, 0.35)} tex={`n^2-6n+8>0`} />
      <TexAt x={1580} y={241} w={600} size={56} start={L(scene, 2, 0.2)} tex="2n-8n=-6n" />
      <TexAt x={1580} y={330} w={600} size={56} start={L(scene, 2, 0.45)} tex="1+7=8" />
      <TexAt x={700} y={428} w={1200} size={64} start={L(scene, 3, 0.15)} tex={`(n-2)(n-4)>0`} />
      <TexAt x={1500} y={410} w={600} size={52} start={wf(scene, 3, 'two and')} end={l5} tex={`n=2:\\ 0`} />
      <TexAt x={1500} y={480} w={600} size={52} start={wf(scene, 3, 'negative')} end={l5} tex={`n=3:\\ 1\\times(-1)=-1`} />
      <TexAt x={1500} y={550} w={600} size={52} start={wf(scene, 3, 'four and')} end={l5} tex={`n=4:\\ 0`} />
      <Chip x={500} y={536} color={GN} size={60} solid start={wf(scene, 4, 'same four')}>4 solutions</Chip>
      <WholeLine y={730} start={-20} state={(k, ff) => (k >= 1 && k <= 7 ? (k >= 2 && k <= 4 && ff > wf(scene, 4, 'two') ? 'out' : 'keep') : 'grey')} />
      <Card x={1250} y={430} w={600} start={l5} size={48} border={PU}>
        <div style={{ color: PU, fontWeight: 900 }}>When to pick it</div>
        <div>too many n to test</div>
      </Card>
    </>
  );
};

// ============================================================ traps
const OKN = [1, 5, 6, 7];
const Letter: React.FC<{ y: number; start: number; end?: number; l: string; tex: string; why?: React.ReactNode; whyAt?: number }> = ({ y, start, end, l, tex, why, whyAt }) => (
  <>
    <Chip x={200} y={y + 4} color={PU} size={56} solid start={start} end={end}>{l}</Chip>
    <TexAt x={1050} y={y} w={1300} size={72} start={start} end={end} tex={tex} />
    {why && <Lbl x={1050} y={y + 130} w={1400} align="center" size={56} color={C.muted} start={whyAt ?? start} end={end}>{why}</Lbl>}
  </>
);
const NSTRIP = (n: number) => 560 + 130 * (n - 1);
/** The strip of n = 1..7 that stays on top: 1, 5, 6, 7 green, 2, 3, 4 red. */
const NStrip: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <>
      <Svg>
        <g opacity={o}>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => <circle key={n} cx={NSTRIP(n)} cy={110} r={22} fill={OKN.includes(n) ? GN : RD} stroke="#fff" strokeWidth={3} />)}
        </g>
      </Svg>
      {[1, 2, 3, 4, 5, 6, 7].map((n) => <Lbl key={n} x={NSTRIP(n)} y={140} w={100} align="center" size={48} color={OKN.includes(n) ? GN : RD} start={start}>{n}</Lbl>)}
    </>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const knock = wf(scene, 2, 'knocks');
  return (
    <>
      <NStrip start={l(1, 0)} />
      {/* L0: erase the floor */}
      <TexAt x={1000} y={200} w={1700} size={64} start={l(0, 0.1)} end={l(1, 0)} tex={`x^2-8x+7=0\\;\\to\\;(x-1)(x-7)=0`} />
      <TexAt x={1000} y={330} w={1500} size={80} start={wf(scene, 0, 'only')} end={l(1, 0)} tex={`x=1,\\ 7:\\ ${rd('\\text{only }2')}`} />
      <Card x={640} y={500} w={720} start={wf(scene, 0, 'not a choice')} end={l(1, 0)} size={52} align="center" border={C.muted}>2 is not a choice</Card>
      {/* L1, L2: E */}
      <Chip x={200} y={364} color={PU} size={56} solid start={l(1, 0.05)} end={l(3, 0)}>E</Chip>
      <TexAt x={1050} y={360} w={1300} size={72} start={wf(scene, 1, 'every n')} end={knock} tex={`n=1,2,3,4,5,6,7\\to ${rd('7')}`} />
      <Lbl x={1050} y={490} w={1400} align="center" size={56} color={C.muted} start={wf(scene, 1, 'only rule')} end={l(2, 0)}>only rule 1: n² ≤ 8n − 7</Lbl>
      <TexAt x={1050} y={360} w={1300} size={72} start={knock} end={l(3, 0)} tex={`n=1,\\,${rd('\\cancel{2},\\,\\cancel{3},\\,\\cancel{4}')},\\,5,6,7\\to ${gn('4')}`} />
      <Lbl x={1050} y={490} w={1400} align="center" size={56} color={C.ink} start={wf(scene, 2, 'less than')} end={l(3, 0)}>also needed: x &lt; n + 1</Lbl>
      {/* L3, L4: D */}
      <Letter y={260} l="D" start={l(3, 0.1)} end={l(5, 0)} tex={`1,${rd('2')},${rd('4')},5,6,7\\to ${rd('6')}`} />
      <Strip x={420} y={570} len={360} lo={4} hi={9} val={9} start={l(4, 0.1)} end={l(5, 0)} markAt={l(4, 0.2)} valLabel="8n − 7 = 9" name="n = 2" />
      <Strip x={1130} y={570} len={360} lo={16} hi={25} val={25} start={l(4, 0.3)} end={l(5, 0)} markAt={l(4, 0.4)} valLabel="8n − 7 = 25" name="n = 4" />
      <Chip x={500} y={735} color={RD} size={52} solid start={wf(scene, 4, 'both')} end={l(5, 0)}>out</Chip>
      <Chip x={1210} y={735} color={RD} size={52} solid start={wf(scene, 4, 'both') + 6} end={l(5, 0)}>out</Chip>
      {/* L5: C */}
      <Letter y={360} l="C" why="one open end let in by mistake" whyAt={wf(scene, 5, 'let in')} start={l(5, 0.1)} end={l(6, 0)} tex={`1,5,6,7+${rd('2')}\\ (\\text{or }${rd('4')})\\to ${rd('5')}`} />
      {/* L6: A */}
      <Letter y={360} l="A" start={l(6, 0.1)} tex={`${rd('\\cancel{1}')},\\,5,6,7\\to ${rd('3')}`} />
      <Lbl x={1050} y={490} w={1300} align="center" size={56} color={C.ink} start={wf(scene, 6, 'miss')}>but x = 1 works: 1 − 8 + 7 = 0 ✓</Lbl>
    </>
  );
};

// ============================================================ variant
const VEQ = (c: string) => `x^2-8${FL}+${c}=0`;
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={960} y={230} w={1700} size={128} start={4} end={wf(scene, 0, 'nine')} tex={VEQ('7')} />
    <TexAt x={960} y={230} w={1700} size={128} start={wf(scene, 0, 'nine')} tex={VEQ(pu('9'))} />
    <Lbl x={960} y={470} w={1500} align="center" size={60} start={L(scene, 0, 0.5)}>How many real numbers x?</Lbl>
    <Chip x={720} y={600} color={PU} size={52} start={wf(scene, 0, 'nine')}>the 7 became a 9</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={960} y={116} w={1700} size={96} start={0} tex={VEQ(pu('9'))} />
    <Lbl x={960} y={266} w={1500} align="center" size={56} color={C.muted} start={0}>How many real numbers x?</Lbl>
    <Countdown scene={scene} seconds={5} x={960} y={620} tick={TICK} />
  </>
);

// ============================================================ variant-solve
export const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = mkRows(9, [2, 3, 4, 5, 6, 7]);
  const allFit = wf(scene, 2, 'all three');
  const v = [wf(scene, 1, 'seven'), wf(scene, 1, 'fifteen'), wf(scene, 2, 'twenty three'), wf(scene, 2, 'thirty one'), wf(scene, 2, 'thirty nine'), wf(scene, 3, 'forty seven')];
  const cues: Cue[] = [
    [wf(scene, 1, 'two'), v[0], v[0] + 10, wf(scene, 1, 'it fits')],
    [wf(scene, 1, 'three'), v[1], v[1] + 10, wf(scene, 1, 'fits too')],
    [wf(scene, 2, 'four'), v[2], v[2] + 10, allFit],
    [wf(scene, 2, 'five'), v[3], v[3] + 10, allFit + 5],
    [wf(scene, 2, 'six'), v[4], v[4] + 10, allFit + 10],
    [wf(scene, 3, 'seven'), v[5], v[5] + 10, wf(scene, 3, 'forty nine') + 8],
  ];
  const never = wf(scene, 3, 'we never');
  const ends = [cues[1][0], cues[2][0], v[3], v[4], cues[5][0], never];
  const ge0 = wf(scene, 0, 'can\'t'), ge2 = wf(scene, 0, 'at least');
  const lit = ease(f, wf(scene, 4, 'two to six'), 12);
  const end = lineEnd(scene, 4);
  return (
    <>
      <TexAt x={1000} y={100} w={1700} size={64} start={0} tex={`x^2=${pu('8n-9')}${f < ge0 ? '\\phantom{' : '{'}\\;\\ge 0}${f < ge2 ? '\\phantom{' : '{'}\\;\\;\\Rightarrow\\;\\;${gn('n\\ge 2')}}`} />
      <WinLine c={9} />
      <div style={{ position: 'absolute', left: 170, top: 332, width: 800, height: 58 * 5 + 2, borderRadius: 20, background: 'rgba(12,194,129,0.16)', opacity: lit }} />
      <Head c={9} start={0} />
      <Table rows={rows} cues={cues} />
      {rows.map((r, i) => (
        <Strip key={r.n} x={1330} y={480} lo={r.lo} hi={r.hi} val={r.val} start={cues[i][2]} end={ends[i]} markAt={cues[i][2] + 8} valLabel={`8n − 9 = ${r.val}`} />
      ))}
      <Card x={1130} y={380} w={740} start={never} size={48}>
        <div style={{ color: PU }}>8n − 9: +8 each step</div>
        <div style={{ color: GN }}>window start: +15 or more</div>
      </Card>
      <TexAt x={1500} y={590} w={760} size={64} start={wf(scene, 4, 'two to six')} tex={`n=2,3,4,5,6`} />
      <Chip x={1330} y={730} color={GN} size={60} solid start={wf(scene, 4, 'five')}>5 solutions</Chip>
      <Sequence from={end} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={1500} y={760} start={end} seed={5} />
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
      <TexAt x={1000} y={130} w={1500} size={96} start={4} tex={`${gn(FL)}=${gn('n')}`} />
      <TexAt x={1000} y={280} w={1500} size={84} start={L(scene, 0, 0.45)} tex={`${gn('n\\le x<n+1')}`} />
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
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
