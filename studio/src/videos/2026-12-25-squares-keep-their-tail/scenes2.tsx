import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Audio, Sequence } from 'remotion';
import { AM, Braced, Card, CHIME, Chip, Cross, DIM, DONE, GR, Lbl, NEVER, P, PR, RD, Svg, TexAt, Tick, TICK, Tiles, Tree, tx, win } from './parts';

const L = at;

const NumChip: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; fade?: number; color?: string; size?: number; strike?: boolean; children: React.ReactNode }> = ({ x, y, w = 150, start, end, fade = NEVER, color = C.violet, size = 56, strike, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * (1 - 0.7 * ease(f, fade, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', opacity: o, background: '#fff', border: `4px solid ${strike ? C.red : color}`, color: strike ? C.red : C.ink, textDecoration: strike ? 'line-through' : undefined, borderRadius: 999, padding: '4px 0', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

// ============================================================ sol2-idea
export const Sol2Idea: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => L(scene, i, t);
  return (
    <>
      <TexAt x={960} y={190} size={100} start={l(0, 0.3)} end={l(1, 0.0)} w={900} tex={tx`\begin{array}{r}6${P('25')}\\-\;\;${P('25')}\\\hline 6${P('00')}\end{array}`} />
      <Lbl x={960} y={640} w={1500} align="center" size={56} color={C.violet} start={l(0, 0.6)} end={l(1, 0.0)}>the matching tails cancel into zeros</Lbl>
      <TexAt x={960} y={170} size={100} start={l(1, 0.1)} end={l(3, 0.0)} w={1400} tex={tx`n^2-n=n(n-1)`} />
      <Tiles y={400} start={l(1, 0.45)} end={l(2, 0.0)} left={tx`n-1`} right={tx`n`} />
      <Tiles y={400} start={l(2, 0.0)} end={l(3, 0.0)} left={tx`24`} right={tx`25`} />
      <Lbl x={1090} y={540} w={400} align="center" size={48} color={C.muted} start={l(2, 0.3)} end={l(3, 0.0)}>2 digits</Lbl>
      <TexAt x={960} y={620} size={84} start={l(2, 0.4)} end={l(3, 0.0)} w={1200} tex={tx`24\times25=6${P('00')}`} />
      <TexAt x={960} y={220} size={80} start={l(3, 0.1)} w={1400} tex={tx`3\text{ digits}\;\to\;3\text{ zeros}`} />
      <TexAt x={960} y={330} size={80} start={l(3, 0.25)} w={1400} tex={tx`n(n-1)=\ldots${P('000')}`} />
      <TexAt x={960} y={440} size={72} start={l(3, 0.4)} w={1400} tex={tx`\text{a multiple of }1000`} />
      <TexAt x={960} y={560} size={84} start={l(3, 0.7)} w={1400} tex={tx`1000=8\times125`} />
    </>
  );
};

// ============================================================ sol2-split
const XN = (i: number) => 360 + i * 120;
export const Sol2Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => L(scene, i, t);
  const e = l(1, 0.0);
  const a = l(0, 0.05);
  const o = win(f, a, e);
  const pairs: [number, number][] = [[3, 4], [4, 5], [5, 6], [9, 10]];
  const times = [l(0, 0.4), l(0, 0.55), l(0, 0.7), l(0, 0.85)];
  const k = times.reduce((m, t, i) => (f >= t ? i : m), -1);
  return (
    <>
      <Svg>
        <g opacity={o}>
          <path d={`M ${XN(0) - 50} 420 H ${XN(10) + 50}`} stroke={C.muted} strokeWidth={6} />
          {range(11).map((i) => (
            <g key={i}>
              <path d={`M ${XN(i)} 405 V 435`} stroke={C.muted} strokeWidth={5} />
              <text x={XN(i)} y={492} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{i}</text>
              {i % 2 === 0 && <circle cx={XN(i)} cy={350} r={30} fill={C.primary} />}
              {i % 5 === 0 && <circle cx={XN(i)} cy={560} r={30} fill={C.amber} />}
            </g>
          ))}
          {k >= 0 && <rect x={XN(pairs[k][0]) - 62} y={300} width={XN(pairs[k][1]) - XN(pairs[k][0]) + 124} height={310} rx={30} fill="none" stroke={C.violet} strokeWidth={8} />}
        </g>
      </Svg>
      <Chip x={360} y={170} color={C.primary} solid size={48} start={a} end={e}>multiples of 2</Chip>
      <Chip x={900} y={170} color={C.amber} solid size={48} start={a + 6} end={e}>multiples of 5</Chip>
      <Lbl x={960} y={650} w={1700} align="center" size={48} start={l(0, 0.5)} end={e}>neighbors never share a color</Lbl>
      <Tiles y={400} start={l(1, 0.05)} end={l(2, 0.0)} left={tx`n-1`} right={tx`n`}
        tagsL={[['×125', C.amber, l(1, 0.15), l(1, 0.62)], ['×8', C.primary, l(1, 0.62), l(2, 0.0)]]}
        tagsR={[['×8', C.primary, l(1, 0.25), l(1, 0.62)], ['×125', C.amber, l(1, 0.62), l(2, 0.0)]]} />
      <Lbl x={960} y={600} w={1400} align="center" size={56} color={C.violet} start={l(1, 0.7)} end={l(2, 0.0)}>either way round</Lbl>
      <Tiles y={400} start={l(2, 0.0)} left={tx`n-1`} right={tx`n`}
        tagsL={[['×8', C.primary, l(2, 0.15), undefined, 1], ['×125', C.amber, l(2, 0.15), undefined, 0]]} tagsR={[]} />
      <Cross x={1240} y={395} start={l(2, 0.4)} size={130} />
      <Lbl x={960} y={570} w={1600} align="center" size={56} color={C.red} start={l(2, 0.3)}>one tile = a multiple of 1000</Lbl>
      <TexAt x={960} y={660} size={52} start={l(2, 0.6)} w={1400} tex={tx`99<n-1<n<1000`} />
    </>
  );
};

// ============================================================ sol2-check
const MULT = [125, 250, 375, 500, 625, 750, 875];
const ODD = [125, 375, 625, 875];
export const Sol2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => L(scene, i, t);
  const e3 = l(3, 0.0);
  const done = f >= l(2, 0.15);
  const nb = (n: number) => {
    const g = n === 376 || n === 624;
    return done ? (g ? GR(String(n)) : RD(tx`\cancel{${n}}`)) : String(n);
  };
  const rowTex = (m: number) => tx`${nb(m - 1)}\;\cdot\;${m}\;\cdot\;${nb(m + 1)}`;
  return (
    <>
      {/* L1: seven chips */}
      {MULT.map((m, i) => (
        <NumChip key={m} x={375 + i * 170} y={190} start={l(0, 0.1) + i * 3} end={e3} fade={m % 250 === 0 ? l(0, 0.6) : NEVER}>{m}</NumChip>
      ))}
      <Lbl x={960} y={300} w={1700} align="center" size={48} color={C.muted} start={l(0, 0.7)} end={l(1, 0.0)}>the neighbors of 250, 500, 750 are odd, so no 8</Lbl>
      {/* L2-L3: neighbour rows */}
      {ODD.map((m, i) => (
        <TexAt key={m} x={140} y={340 + i * 88} w={640} align="left" size={56} start={l(1, 0.1) + i * 18} end={e3} tex={rowTex(m)} />
      ))}
      <TexAt x={720} y={340 + 2 * 88} w={400} align="left" size={52} start={l(2, 0.2)} end={e3} tex={tx`${GR(tx`624=8\times78`)}`} />
      <TexAt x={720} y={340 + 1 * 88} w={400} align="left" size={52} start={l(2, 0.2)} end={e3} tex={tx`${GR(tx`376=8\times47`)}`} />
      <TexAt x={1180} y={420} w={700} align="left" size={56} start={l(2, 0.55)} end={e3} tex={tx`375\times376\;\to\;n=${P('376')}`} />
      <TexAt x={1180} y={520} w={700} align="left" size={56} start={l(2, 0.75)} end={e3} tex={tx`624\times625\;\to\;n=${P('625')}`} />
      {/* L4-L5 */}
      <Chip x={560} y={200} align="center" color={C.violet} size={52} start={l(3, 0.05)} end={l(5, 0.0)}>2 digits</Chip>
      <Chip x={1360} y={200} align="center" color={C.violet} size={52} start={l(3, 0.5)} end={l(5, 0.0)}>1 digit</Chip>
      <TexAt x={560} y={310} w={800} size={60} start={l(3, 0.1)} end={l(5, 0.0)} tex={tx`24\times${P('25')}=600`} />
      <TexAt x={560} y={400} w={800} size={60} start={l(3, 0.28)} end={l(5, 0.0)} tex={tx`75\times${P('76')}=5700`} />
      <TexAt x={1360} y={310} w={800} size={60} start={l(3, 0.55)} end={l(5, 0.0)} tex={tx`4\times${P('5')}=20`} />
      <TexAt x={1360} y={400} w={800} size={60} start={l(3, 0.75)} end={l(5, 0.0)} tex={tx`5\times${P('6')}=30`} />
      <TexAt x={960} y={510} w={800} size={60} start={l(4, 0.1)} end={l(5, 0.0)} tex={tx`0\times${P('1')}=0`} />
      {[1, 5, 6, 25, 76, 376, 625].map((n, i) => {
        const w = 70 + 34 * String(n).length;
        const xs = [0, 1, 2, 3, 4, 5, 6].map((j) => 70 + 34 * String([1, 5, 6, 25, 76, 376, 625][j]).length + 20);
        const x0 = 960 - (xs.reduce((a, b) => a + b, 0) - 20) / 2;
        const x = x0 + xs.slice(0, i).reduce((a, b) => a + b, 0);
        return <NumChip key={n} x={x} y={640} w={w} color={C.green} start={l(4, 0.4) + i * 4} end={l(5, 0.0)}>{n}</NumChip>;
      })}
      {/* L6 */}
      <Card x={110} y={300} w={820} h={190} border={C.primary} size={56} align="center" start={l(5, 0.1)}>Digit by digit:<br />no tricks</Card>
      <Card x={990} y={300} w={820} h={190} border={C.violet} size={56} align="center" start={l(5, 0.45)}>Neighbors:<br />less algebra</Card>
    </>
  );
};

// ============================================================ traps
const SEVEN = [1, 5, 6, 25, 76, 376, 625];
const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; struck: number[]; tex: string; extra?: React.ReactNode; tall?: boolean }> = ({ x, y, start, head, struck, tex, extra, tall }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const ws = SEVEN.map((n) => 34 + 28 * String(n).length);
  const total = ws.reduce((a, b) => a + b, 0) + 10 * 6;
  let cx = 430 - total / 2;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 335, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 16, background: C.red, color: '#fff', borderRadius: 999, padding: '0 28px', fontSize: 52, fontWeight: 900 }}>{head}</div>
      {SEVEN.map((n, i) => {
        const left = cx;
        cx += ws[i] + 10;
        const s = struck.includes(n);
        return (
          <div key={n} style={{ position: 'absolute', left, top: 100, width: ws[i], textAlign: 'center', fontSize: 50, lineHeight: 1.2, fontWeight: 900, color: s ? C.red : C.ink, textDecoration: s ? 'line-through' : undefined, opacity: s ? 0.8 : 1, border: `3px solid ${s ? C.red : C.green}`, borderRadius: 999, boxSizing: 'border-box', whiteSpace: 'nowrap' }}>{n}</div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: tall ? 174 : 188, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.05 }}><Tex tex={tex} size={tall ? 50 : 60} /></div>
      {extra}
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => L(scene, i, t);
  return (
    <>
      <TrapCard x={90} y={125} start={l(0, 0.1)} head="Choice A" struck={[1, 5, 6, 25, 76]} tex={tx`376+625=1001`} />
      <TrapCard x={970} y={125} start={l(1, 0.1)} head="Choice B" struck={[76]} tex={tx`1114-76=1038`} />
      <TrapCard x={90} y={475} start={l(2, 0.1)} head="Choice C" struck={[1, 5, 6]} tex={tx`\begin{array}{c}1114-(1+5+6)\\=1114-12=1102\end{array}`} tall />
      <TrapCard x={970} y={475} start={l(3, 0.1)} head="Choice D" struck={[1]} tex={tx`1114-1=1113`} />
      <Lbl x={1310} y={498} w={300} size={52} color={C.green} start={l(3, 0.65)}>1² = 1</Lbl>
      <Tick x={1560} y={482} start={l(3, 0.7)} size={70} />
    </>
  );
};

// ============================================================ variant
const Slots: React.FC<{ y: number; start: number; bracket: number; x?: number }> = ({ y, start, bracket, x = 960 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const b = ease(f, bracket, 12);
  const cxs = [0, 1, 2, 3].map((i) => x + (i - 1.5) * 190);
  return (
    <>
      <Svg>
        <g opacity={o}>
          {cxs.map((c, i) => <rect key={i} x={c - 75} y={y} width={150} height={180} rx={24} fill="#fff" stroke={i ? C.violet : C.muted} strokeWidth={7} strokeDasharray={i ? undefined : '14 10'} />)}
        </g>
        <path d={`M ${cxs[1] - 75} ${y + 215} V ${y + 240} H ${cxs[3] + 75} V ${y + 215}`} stroke={C.violet} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={b} />
      </Svg>
      <div style={{ position: 'absolute', left: (cxs[1] + cxs[3]) / 2 - 400, width: 800, textAlign: 'center', top: y + 262, fontSize: 52, fontWeight: 800, color: C.violet, opacity: b, whiteSpace: 'nowrap' }}>must already work</div>
    </>
  );
};
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={210} y={110} w={1500} size={64} align="center" start={0}>Exactly one four-digit number is self-ending. Which one?</Card>
    <Slots y={400} start={L(scene, 1, 0.05)} bracket={L(scene, 1, 0.55)} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={90} w={1250} size={56} align="center" start={0}>Exactly one four-digit number is self-ending. Which one?</Card>
    <Slots y={380} start={0} bracket={0} x={725} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => L(scene, i, t);
  const e2 = l(2, 0.0), e3 = l(3, 0.0);
  const tail = (s: string) => tx`${AM('t')}\,${P(s)}`;
  return (
    <>
      <TexAt x={100} y={230} w={440} align="left" size={84} start={l(0, 0.25)} tex={tail('625')} />
      <TexAt x={100} y={340} w={440} align="left" size={84} start={l(0, 0.5)} tex={tail('376')} />
      <TexAt x={100} y={750} w={1700} align="left" size={48} color="#8a91a0" start={l(0, 0.78)} end={e3} tex={tx`\ldots000\text{ and }\ldots001\text{ force }t=0\text{, as before}`} />
      {/* 625 */}
      <TexAt x={640} y={230} w={900} align="left" size={56} start={l(1, 0.05)} end={e2} tex={tx`(1000t+625)^2`} />
      <Braced x={640} y={310} start={l(1, 0.15)} end={e2} left={tx`=1000000t^2+1250000t`} right={tx`\,+39${AM('0')}${P('625')}`} label="whole ten-thousands" showBrace={l(1, 0.35)} size={52} />
      <TexAt x={640} y={520} w={900} align="left" size={56} start={l(1, 0.65)} end={e2} tex={tx`t=0\;\to\;0625`} />
      <Cross x={1400} y={500} start={l(1, 0.82)} end={e2} size={100} />
      <Lbl x={640} y={610} w={1200} size={48} color={C.red} start={l(1, 0.85)} end={e2}>not four digits</Lbl>
      {/* 376 */}
      <TexAt x={640} y={230} w={900} align="left" size={56} start={l(2, 0.08)} end={e3} tex={tx`(1000t+376)^2`} />
      <TexAt x={640} y={310} w={1200} align="left" size={52} start={l(2, 0.18)} end={e3} tex={tx`=1000000t^2+752000t+141376`} />
      <TexAt x={640} y={400} w={1200} align="left" size={52} start={l(2, 0.3)} end={e3} tex={tx`752000t=752t\text{ thousands}`} />
      <TexAt x={640} y={480} w={1200} align="left" size={52} start={l(2, 0.42)} end={e3} tex={tx`141376\text{ has a }1\text{ there}`} />
      <TexAt x={640} y={560} w={1200} align="left" size={52} start={l(2, 0.53)} end={e3} tex={tx`752t=${DIM('750t')}+2t`} />
      <TexAt x={640} y={640} w={1200} align="left" size={48} start={l(2, 0.65)} end={e3} tex={tx`\text{digit}=\text{last digit of }2t+1`} />
      {/* answer */}
      <TexAt x={640} y={230} w={900} align="left" size={56} start={l(3, 0.1)} tex={tx`2t+1=${AM('t')}+(${AM('t+1')})`} />
      <TexAt x={640} y={320} w={900} align="left" size={56} start={l(3, 0.3)} tex={tx`t+1=10\;\to\;t=9`} />
      <TexAt x={640} y={410} w={900} align="left" size={130} start={l(3, 0.78)} tex={GR('9376')} />
      <TexAt x={640} y={580} w={1100} align="left" size={56} start={l(3, 0.9)} tex={tx`9376^2=8790${P('9376')}`} />
      <Sequence from={l(3, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => L(scene, i, t);
  const e = l(1, 0.0);
  const T = (a: number): [number, number] => [a, a];
  return (
    <>
      <Tree
        t={{ a0: [0, 0], a1: [0, 0], b0: [0, 0], b1: [0, 0], c0: [0, 0], c1: [0, 0], a2: T(l(0, 0.1)), b2: T(l(0, 0.22)), c2: T(l(0, 0.34)), a3: T(l(0, 0.5)), b3: T(l(0, 0.62)), c3: T(l(0, 0.74)) }}
        heads={[0, 0, 0]} ox={400} end={e}
      />
      <Tiles y={300} start={l(1, 0.1)} left={tx`375`} right={tx`376`} />
      <TexAt x={960} y={500} w={1400} size={96} start={l(1, 0.3)} tex={tx`375\times376=141${P('000')}`} />
      <Lbl x={960} y={640} w={1400} align="center" size={60} color={C.violet} start={l(1, 0.5)}>3 digits → 3 zeros</Lbl>
      <SignOff start={l(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
void [Cross, DIM, DONE, PR, RD, Tick, NEVER, range];
