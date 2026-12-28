import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Audio, Sequence } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AM, Braced, Card, CHIME, Cross, DIM, DONE, GR, Lbl, NEVER, P, PR, Seq, Svg, TexAt, TICK, Tiles, Tree, tx, WEND, WF, win } from './parts';
import { NbRow, NumChip } from './scenes1';

const D = AM('d');
const H = AM('h');

// ============================================================ sol2-ones
const SQ = range(10);
export const Sol2Ones: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => scene.lines[i].from;
  const s1 = l(1), s2 = l(2), s3 = l(3);
  const lit = WF(scene, 1, 'right');
  const out = WF(scene, 3, 'end');
  const good = WF(scene, 3, 'only');
  const abc = tx`\ldots${P('abc')}`;
  return (
    <>
      {/* L0 column subtraction */}
      <TexAt x={960} y={140} size={84} start={WF(scene, 0, 'squared')} end={s1} w={1400} tex={tx`\begin{array}{rr} n^2 = & ${abc}\\ -\;\;n = & ${abc}\\ \hline n^2-n = & \ldots${P('000')}\end{array}`} />
      <Lbl x={960} y={640} w={1700} align="center" size={52} color={C.violet} start={WF(scene, 0, 'share')} end={s1}>n² and n share their last three digits</Lbl>
      {/* L1 slots */}
      <Svg>
        {range(3).map((i) => {
          const on = i === 2 && f >= lit;
          return (
            <g key={i} opacity={win(f, s1 + 6 + i * 4, s2)}>
              <rect x={760 + i * 140} y={300} width={120} height={150} rx={22} fill={on ? 'rgba(245,159,10,0.2)' : '#fff'} stroke={on ? C.amber : C.violet} strokeWidth={7} />
            </g>
          );
        })}
      </Svg>
      <Lbl x={960} y={500} w={1000} align="center" size={52} color={C.amber} start={lit} end={s2}>the last digit comes first</Lbl>
      {/* L2 */}
      <TexAt x={960} y={300} size={100} start={WF(scene, 2, 'square')} end={s3} tex={tx`\ldots${P('3')}\times\ldots${P('3')}=\ldots${P('9')}`} w={1400} />
      <Lbl x={960} y={480} w={1500} align="center" size={52} color={C.muted} start={WF(scene, 2, 'only')} end={s3}>only the last digits matter</Lbl>
      {/* L3 grid */}
      {SQ.map((n) => {
        const ds = String(n * n);
        const ok = [0, 1, 5, 6].includes(n);
        const col = n % 5, row = Math.floor(n / 5);
        const g = ease(f, good, 10);
        return (
          <div key={n} style={{ position: 'absolute', left: 150 + col * 330, top: 200 + row * 150, width: 310, height: 110, boxSizing: 'border-box', borderRadius: 22, background: ok && g > 0 ? C.violetSoft : 'transparent', border: ok && g > 0 ? `5px solid ${C.violet}` : '5px solid transparent', opacity: win(f, WF(scene, 3, 'square') + n * 4, out) * (ok ? 1 : 1 - 0.7 * g), display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
            <Tex tex={tx`${n}^2=${ds.slice(0, -1)}${P(ds.slice(-1))}`} size={60} />
          </div>
        );
      })}
      <Lbl x={960} y={520} w={1500} align="center" size={52} color={C.muted} start={WF(scene, 3, 'all') + 30} end={out}>look at the ones digit of each square</Lbl>
      <Tree t={{ a0: [out + 4, out + 6], a1: [out + 12, out + 14], a2: [out + 20, out + 22], a3: [out + 28, out + 30] }} />
    </>
  );
};

// ============================================================ sol2-five
export const Sol2Five: SceneComponent = ({ scene }) => {
  const l = (i: number) => scene.lines[i].from;
  const open = WF(scene, 0, 'two');
  const found = WF(scene, 2, 'be two', 0, 1, 4);
  const hold = WF(scene, 2, 'whole');
  return (
    <>
      <Tree
        t={{ ...DONE(['a0', 'a1', 'a2', 'a3']), b0: [open, NEVER], b1: [open + 4, NEVER], b2: [open + 8, found], b3: [open + 12, NEVER] }}
        hi={[['b2', l(1), found]]}
      />
      <PR x={720} y={230} start={WF(scene, 1, 'call')} tex={tx`\overline{${D}5}=10${D}+5`} />
      <PR x={720} y={320} start={WF(scene, 1, 'square')} tex={tx`(10${D}+5)^2`} />
      <PR x={720} y={400} start={WF(scene, 1, 'piece')} tex={tx`=(10${D})^2+2\cdot10${D}\cdot5+5^2`} />
      <Braced x={720} y={480} start={hold - 10} left={tx`=100${D}^2+100${D}`} right={tx`${P('{}+25')}`} rightAt={WF(scene, 2, 'twenty five')} label="whole hundreds" showBrace={hold} />
      <PR x={720} y={650} start={found} tex={tx`\overline{${D}5}=25\;\to\;${D}=2`} />
    </>
  );
};

// ============================================================ sol2-six
export const Sol2Six: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => scene.lines[i].from;
  const prev = DONE(['a0', 'a1', 'a2', 'a3', 'b2']);
  const found = WF(scene, 4, 'seven');
  const A = f >= WF(scene, 0, 'skip') ? tx`(10${D}+6)^2=${DIM('100d^2')}+120${D}+36` : tx`(10${D}+6)^2=100${D}^2+120${D}+36`;
  const Dd = f >= WF(scene, 1, 'whole') ? tx`12${D}=${DIM('10d')}+2${D}` : tx`12${D}=10${D}+2${D}`;
  return (
    <>
      <Tree t={{ ...prev, b0: [0, NEVER], b1: [0, NEVER], b2: [0, 0], b3: [0, found] }} hi={[['b3', 0, found]]} />
      <PR x={720} y={230} start={WF(scene, 0, 'six')} tex={A} />
      <PR x={720} y={320} start={WF(scene, 1, 'twelve')} end={l(2)} tex={tx`120${D}=12${D}\text{ tens}`} />
      <PR x={720} y={400} start={WF(scene, 1, 'three')} end={l(2)} tex={tx`36=3\text{ tens}+6`} />
      <PR x={720} y={480} start={WF(scene, 1, 'ten', 0)} end={l(2)} tex={Dd} />
      <PR x={720} y={340} start={WF(scene, 2, 'new')} tex={tx`\text{tens digit}=\text{last digit of }12${D}+3`} size={48} />
      <PR x={720} y={420} start={WF(scene, 2, 'two')} tex={tx`=\text{last digit of }2${D}+3`} size={48} />
      <PR x={720} y={520} start={WF(scene, 3, 'we')} end={l(4)} tex={tx`2${D}+3=${D}+\boxed{${D}+3}`} />
      <Lbl x={720} y={630} w={800} size={48} color={C.amber} start={WF(scene, 3, 'must')} end={l(4)}>d + 3 must end in 0</Lbl>
      <Seq x={720} y={520} center={false} size={56} parts={[[tx`${D}+3=10`, WF(scene, 4, 'makes')], [tx`\;\to\;${D}=7`, found]]} />
      <Seq x={720} y={610} center={false} size={56} parts={[[tx`${P('76')}^2=`, WF(scene, 4, 'seventy six')], [tx`57${P('76')}`, WF(scene, 4, 'five')]]} />
    </>
  );
};

// ============================================================ sol2-two-left
export const Sol2TwoLeft: SceneComponent = ({ scene }) => {
  const l = (i: number) => scene.lines[i].from;
  const f1 = WF(scene, 0, 'zero'), f0 = WF(scene, 1, 'zero', 1);
  const base = DONE(['a0', 'a1', 'a2', 'a3', 'b2', 'b3']);
  return (
    <>
      <Tree t={{ ...base, b0: [0, f0], b1: [0, f1] }}
        hi={[['b1', 0, f1], ['b0', l(1), f0], ['b0', WF(scene, 2, 'zero'), WF(scene, 2, 'one')], ['b1', WF(scene, 2, 'one'), WF(scene, 2, 'twenty five')], ['b2', WF(scene, 2, 'twenty five'), WF(scene, 2, 'seventy six')], ['b3', WF(scene, 2, 'seventy six'), scene.frames]]} />
      <PR x={720} y={230} start={WF(scene, 0, 'one')} end={l(1)} tex={tx`(10${D}+1)^2=100${D}^2+20${D}+1`} />
      <PR x={720} y={320} start={WF(scene, 0, 'tens')} end={l(1)} tex={tx`\text{tens digit}=\text{last digit of }2${D}`} size={48} />
      <PR x={720} y={400} start={WF(scene, 0, 'two')} end={l(1)} tex={tx`2${D}=${D}+${D}`} />
      <PR x={720} y={480} start={WF(scene, 0, 'd', 2)} end={l(1)} tex={tx`\text{extra }${D}\text{ ends in }0\;\to\;${D}=0`} size={48} />
      <PR x={720} y={230} start={WF(scene, 1, 'square')} end={l(2)} tex={tx`(10${D})^2=100${D}^2`} />
      <Seq x={720} y={320} center={false} size={52} end={l(2)} parts={[[tx`\text{ends in }00`, WF(scene, 1, 'two')], [tx`\;\to\;${D}=0`, f0]]} />
      <Lbl x={720} y={250} w={800} size={56} color={C.violet} start={WF(scene, 2, 'four')}>4 endings survive</Lbl>
      <TexAt x={720} y={340} w={900} align="left" size={64} start={WF(scene, 2, 'zero')} tex={tx`\ldots00,\;\ldots01,\;\ldots25,\;\ldots76`} />
    </>
  );
};

// ============================================================ sol2-three
export const Sol2Three: SceneComponent = ({ scene }) => {
  const l = (i: number) => scene.lines[i].from;
  const open = WF(scene, 0, 'three');
  const f625 = WF(scene, 1, 'be six', 0, 1, 4), f376 = WF(scene, 3, 'three', 1), f0 = WF(scene, 4, 'zero', 1);
  const e1 = WF(scene, 2, 'seventy six') - 4, e2 = WF(scene, 3, 'must') - 4, e3 = WF(scene, 4, 'front'); // results stay up into the next line
  const base = DONE(['a0', 'a1', 'a2', 'a3', 'b0', 'b1', 'b2', 'b3']);
  return (
    <>
      <Tree
        t={{ ...base, c0: [open, f0], c1: [open + 4, f0 + 8], c2: [open + 8, f625], c3: [open + 12, f376] }}
        hi={[['c2', l(1), f625], ['c3', l(2), f376]]}
        cross={[['c0', WF(scene, 4, 'zero', 2) + 10], ['c1', WF(scene, 4, 'one') + 6]]}
      />
      <Lbl x={1040} y={170} w={800} size={48} color={C.amber} start={WF(scene, 0, 'hundreds')} end={l(1)}>h = the hundreds digit</Lbl>
      {/* L1: 25 */}
      <PR y={230} start={WF(scene, 1, 'twenty five')} end={e1} tex={tx`(100${H}+25)^2`} />
      <Braced x={1040} y={310} start={WF(scene, 1, 'thousands') - 10} end={e1} left={tx`=10000${H}^2+5000${H}`} right={P('{}+625')} rightAt={WF(scene, 1, 'six')} label="whole thousands" showBrace={WF(scene, 1, 'thousands')} />
      <PR y={500} start={f625 - 4} end={e1} tex={tx`${H}=6`} />
      {/* L2: 76 */}
      <PR y={230} start={WF(scene, 2, 'seventy six')} end={e2} tex={tx`(100${H}+76)^2`} />
      <PR y={305} start={WF(scene, 2, 'new')} end={e2} tex={tx`=10000${H}^2+15200${H}+5776`} />
      <PR y={380} start={WF(scene, 2, 'hundreds')} end={e2} tex={tx`15200${H}=152${H}\text{ hundreds}`} />
      <PR y={455} start={WF(scene, 2, 'digit')} end={e2} tex={tx`5776\text{ has a }7\text{ there}`} />
      <PR y={530} start={WF(scene, 2, 'comes')} end={e2} tex={tx`\text{digit}=\text{last digit of }152${H}+7`} size={48} />
      <PR y={605} start={WF(scene, 2, 'two')} end={e2} tex={tx`152${H}=${DIM('150h')}+2${H}`} />
      <PR y={680} start={WF(scene, 2, 'seven')} end={e2} tex={tx`=\text{last digit of }2${H}+7`} size={48} />
      {/* L3 */}
      <PR y={230} start={e2 + 4} end={e3} tex={tx`2${H}+7=${H}+\boxed{${H}+7}`} />
      <Seq x={1040} y={320} center={false} size={52} parts={[[tx`${H}+7=10`, WF(scene, 3, 'that')], [tx`\;\to\;${H}=3`, WF(scene, 3, 'three')]]} end={e3} />
      <PR y={420} start={f376 + 4} end={e3} tex={tx`${P('376')}^2=141${P('376')}`} />
      {/* L4 */}
      <PR y={230} start={e3 + 6} tex={tx`(100${H})^2=10000${H}^2`} />
      <PR y={305} start={WF(scene, 4, 'only')} tex={tx`(100${H}+1)^2`} />
      <PR y={380} start={WF(scene, 4, 'allow')} tex={tx`=10000${H}^2+200${H}+1`} />
      <PR y={455} start={WF(scene, 4, 'h')} tex={tx`\text{digit}=\text{last digit of }2${H}`} size={48} />
      <PR y={530} start={WF(scene, 4, 'equals')} tex={tx`${H}=0\text{ in both}`} />
      <PR y={620} start={WF(scene, 4, 'just')} tex={tx`\ldots000=0`} />
      <PR y={625} x={1500} start={WF(scene, 4, 'and')} tex={tx`\ldots001=1`} size={48} />
      <Lbl x={1040} y={710} w={800} size={52} color={C.red} start={WF(scene, 4, 'both')}>n starts at 2</Lbl>
    </>
  );
};

// ============================================================ sol2-sum
export const Sol2Sum: SceneComponent = ({ scene }) => (
  <>
    <Seq x={960} y={180} size={110} parts={[[tx`625+376`, WF(scene, 0, 'numbers')], [tx`=${GR('1001')}`, WF(scene, 0, 'one')]]} />
    <Card x={110} y={420} w={820} h={190} border={C.primary} size={56} align="center" start={WF(scene, 1, 'going')}>Digit by digit:<br />no tricks</Card>
    <Card x={990} y={420} w={820} h={190} border={C.violet} size={56} align="center" start={WF(scene, 1, 'checking')}>Neighbors:<br />less algebra</Card>
  </>
);

// ============================================================ traps
const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; children: React.ReactNode }> = ({ x, y, start, head, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 335, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 16, background: C.red, color: '#fff', borderRadius: 999, padding: '0 28px', fontSize: 52, fontWeight: 900 }}>{head}</div>
      {children}
    </div>
  );
};
const InCard: React.FC<{ y: number; start: number; end?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ y, start, end, size = 48, color = C.ink, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o }}>{children}</div>;
};
const InTex: React.FC<{ y: number; start: number; tex: string; size?: number }> = ({ y, start, tex, size = 60 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', whiteSpace: 'nowrap', opacity: o }}><Tex tex={tex} size={size} /></div>;
};
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number) => scene.lines[i].from;
  const f = useCurrentFrame();
  const chipA = (txt: string, cx: number, color: string, dashed: boolean, st: number) => (
    <div style={{ position: 'absolute', left: cx - 100, top: 110, width: 200, textAlign: 'center', fontSize: 56, fontWeight: 900, border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, color: dashed ? C.red : C.ink, borderRadius: 999, opacity: ease(f, st, 8), background: '#fff' }}>{txt}</div>
  );
  const sB = WF(scene, 1, 'smaller'), sD = WF(scene, 2, 'but'), sE = WF(scene, 3, 'but');
  return (
    <>
      <TrapCard x={90} y={125} start={l(0)} head="Choice A">
        {chipA('625', 280, C.green, false, WF(scene, 0, 'six'))}
        {chipA('376', 580, C.red, true, WF(scene, 0, 'stopped'))}
        <InCard y={215} start={WF(scene, 0, 'stopped')} color={C.red}>found one, stopped too soon</InCard>
      </TrapCard>
      <TrapCard x={970} y={125} start={l(1)} head="Choice B">
        <InTex y={100} start={WF(scene, 1, 'three')} tex={f >= sB ? tx`\textcolor{#ef4343}{\cancel{375}}+625=1000` : tx`375+625=1000`} />
        <InCard y={215} start={sB + 20}>n is the bigger neighbor: 376</InCard>
      </TrapCard>
      <TrapCard x={90} y={475} start={l(2)} head="Choice D">
        <InTex y={92} start={WF(scene, 2, 'three', 1)} tex={f >= sD ? tx`376+\textcolor{#ef4343}{\cancel{1000}}=1376` : tx`376+1000=1376`} />
        <InCard y={178} start={sD} color={C.red}>past 999</InCard>
        <InCard y={238} start={sD + 30}>and 625 is missing</InCard>
      </TrapCard>
      <TrapCard x={970} y={475} start={l(3)} head="Choice E">
        <InTex y={92} start={WF(scene, 3, 'counted')} tex={f >= sE ? tx`376+625+\textcolor{#ef4343}{\cancel{1000}}=2001` : tx`376+625+1000=2001`} />
        <InCard y={185} start={sE}>1000 × 999 would work,</InCard>
        <InCard y={242} start={sE + 8}>but n stops at 999</InCard>
      </TrapCard>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const plus = WF(scene, 0, 'plus');
  return (
    <>
      <Card x={210} y={135} w={1500} size={64} align="center" start={0}>
        <Tex tex={tx`n^2${f >= plus ? AM('+') : '+'}n\text{ is divisible by }200`} size={64} />
      </Card>
      <Card x={210} y={300} w={1500} size={64} align="center" start={WF(scene, 1, 'what')}>
        <Tex tex={tx`1\le n\le198,\;\text{sum of all }n=\;?`} size={64} />
      </Card>
      <Tiles y={520} start={WF(scene, 1, 'neighbor')} left={tx`n`} right={tx`?`} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={135} w={1250} size={56} align="center" start={0}>
      <Tex tex={tx`n^2+n\text{ is divisible by }200`} size={56} />
    </Card>
    <Card x={100} y={295} w={1250} size={56} align="center" start={0}>
      <Tex tex={tx`1\le n\le198,\;\text{sum of all }n=\;?`} size={56} />
    </Card>
    <Tiles y={520} x={725} start={0} left={tx`n`} right={tx`?`} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number) => scene.lines[i].from;
  const e2 = l(2), e3 = l(3);
  const t25 = WF(scene, 2, 'twenty five'), t75 = WF(scene, 2, 'seventy five'), t125 = WF(scene, 2, 'one hundred twenty five'), t175 = WF(scene, 2, 'one hundred seventy five');
  const g24 = WF(scene, 2, 'twenty four'), g176 = WF(scene, 2, 'one hundred seventy six'), xs = WF(scene, 2, 'are');
  const rows: [number, number, number][] = [[25, t25, 24], [75, t75, 74], [125, t125, 124], [175, t175, 174]];
  return (
    <>
      {/* L0 */}
      <Seq x={960} y={110} size={80} end={l(1)} parts={[[tx`n^2+n`, WF(scene, 0, 'squared')], [tx`=n(n+1)`, WF(scene, 0, 'times')]]} />
      <Tiles y={300} start={WF(scene, 0, 'times')} end={e2} left={tx`n`} right={tx`n+1`}
        tagsL={[['×8', C.primary, WF(scene, 1, 'eight', 1), e2]]} tagsR={[['×25', C.amber, WF(scene, 1, 'other'), e2]]} />
      {/* L1 */}
      <TexAt x={960} y={110} size={80} start={WF(scene, 1, 'two')} end={e2} w={1400} tex={tx`200=8\times25`} />
      <Lbl x={960} y={540} w={1800} align="center" size={48} color={C.muted} start={WF(scene, 1, 'holds')} end={e2}>both are from 1 to 199, so neither holds all of 200</Lbl>
      {/* L2 */}
      {[25, 50, 75, 100, 125, 150, 175].map((m, i) => (
        <NumChip key={m} x={375 + i * 170} y={190} start={WF(scene, 2, 'check')} end={e3} fade={m % 50 === 0 ? t25 + 10 : NEVER}>{m}</NumChip>
      ))}
      <Lbl x={960} y={294} w={1700} align="center" size={48} color={C.muted} start={t25 + 10} end={e3}>50, 100, 150: odd neighbors, so no 8</Lbl>
      {rows.map(([m, st, lo], i) => (
        <NbRow key={m} x={140} y={385 + i * 88} nums={[lo, m, lo + 2]} start={st} end={e3}
          green={lo === 24 ? [[24, g24]] : lo === 174 ? [[176, g176]] : []}
          cross={lo === 24 ? [[26, xs]] : lo === 174 ? [[174, xs]] : [[lo, xs], [lo + 2, xs]]} />
      ))}
      <TexAt x={700} y={380} w={500} align="left" size={52} start={g24} end={e3} tex={GR(tx`24=8\times3`)} />
      <TexAt x={700} y={380 + 3 * 88} w={500} align="left" size={52} start={g176} end={e3} tex={GR(tx`176=8\times22`)} />
      {/* L3 */}
      <TexAt x={960} y={170} size={72} start={WF(scene, 3, 'twenty four')} w={1600} tex={tx`24\times25=600\;\to\;n=24`} />
      <TexAt x={960} y={290} size={72} start={WF(scene, 3, 'seventy five')} w={1600} tex={tx`175\times176=30800\;\to\;n=175`} />
      <Seq x={960} y={450} size={110} parts={[[tx`24+175`, WF(scene, 3, 'sum')], [tx`=${GR('199')}`, WF(scene, 3, 'ninety nine')]]} />
      <Sequence from={WEND(scene, 3)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => scene.lines[i].from;
  const e = l(1);
  const r1 = WF(scene, 1, 'right');
  const ring = (x: number, a: number) => (
    <div style={{ position: 'absolute', left: x + 302, top: 330 + 18, width: 204, height: 104, boxSizing: 'border-box', border: `8px solid ${C.amber}`, borderRadius: 36, opacity: ease(f, a, 10) }} />
  );
  return (
    <>
      <Tiles y={300} start={WF(scene, 0, 'neighbors')} end={e} left={tx`n-1`} right={tx`n`}
        tagsL={[['×8', C.primary, WF(scene, 0, 'eight'), e]]}
        tagsR={[['×125', C.amber, WF(scene, 0, 'one hundred twenty five'), e]]} />
      <Tiles x={520} y={330} start={l(1) + 4} left={tx`375`} right={tx`376`} />
      <Tiles x={1400} y={330} start={WF(scene, 1, 'case')} left={tx`624`} right={tx`625`} />
      {ring(260, r1)}
      {ring(1140, r1 + 14)}
      <Lbl x={960} y={600} w={1600} align="center" size={56} color={C.amber} start={r1}>n is the bigger one in each pair</Lbl>
      <SignOff start={l(2) + 4} text="Keep that pencil moving!" />
    </>
  );
};
void [DIM, P, PR, Cross, range];
