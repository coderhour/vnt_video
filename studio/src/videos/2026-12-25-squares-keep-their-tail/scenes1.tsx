import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { AM, Braced, Card, CHIME, ChoiceRow, Chip, Cross, DIM, DONE, GR, Lbl, NEVER, P, PR, QCard, Svg, TexAt, Tick, TICK, Tray, Tree, tx, win } from './parts';

const L = at;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const turn = L(scene, 0, 0.55);
  const on = f >= turn;
  const k = on ? P : (s: string) => s;
  const cards = L(scene, 1, 0.15);
  const up = ease(f, cards - 6, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150 - up * 40, textAlign: 'center' }}>
        <Tex tex={tx`${k('25')}^2=6${k('25')}`} size={210} />
      </div>
      <Lbl x={960} y={470} w={1200} align="center" size={56} color={C.muted} start={cards}>How many numbers less than 1000 do that?</Lbl>
      <Card x={420} y={580} w={500} border={C.violet} size={80} start={cards + 8} align="center">over 50</Card>
      <Card x={1000} y={580} w={500} border={C.violet} size={80} start={cards + 20} align="center">under 10</Card>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1720} t={[L(scene, 0, 0.55), L(scene, 1, 0.3), L(scene, 1, 0.6)]} />
    <ChoiceRow x={100} y={540} show={(i) => [L(scene, 3, 0.3), L(scene, 3, 0.5), L(scene, 3, 0.8), L(scene, 4, 0.3), L(scene, 4, 0.75)][i]} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.3);
  const e = L(scene, 1, 0.0);
  return (
    <>
      <TexAt x={960} y={170} size={150} start={a - 20} end={e} tex={tx`12^2=1${RDt('44')}`} w={1200} />
      <Lbl x={960} y={380} w={1500} align="center" size={56} start={L(scene, 0, 0.6)} end={e}>12 ≠ 44: it ends in 44, not in 12</Lbl>
      <Cross x={1500} y={170} start={L(scene, 0, 0.75)} end={e} size={150} />
      <Chip x={420} y={380} color={C.violet} size={64} align="center" start={L(scene, 1, 0.15)}>1 digit</Chip>
      <Chip x={960} y={380} color={C.violet} size={64} align="center" start={L(scene, 1, 0.3)}>2 digits</Chip>
      <Chip x={1500} y={380} color={C.violet} size={64} align="center" start={L(scene, 1, 0.45)}>3 digits</Chip>
      <Card x={560} y={540} w={800} border={C.primary} size={64} align="center" start={L(scene, 1, 0.65)}>add them ALL</Card>
    </>
  );
};
const RDt = (s: string) => tx`\textcolor{#ef4343}{${s}}`;

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={90} w={1250} size={46} t={[0, 0, 0]} />
    <ChoiceRow x={100} y={460} w={1250} size={56} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-ones
const SQ = range(10);
export const SolOnes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.05), lit = L(scene, 0, 0.6);
  const s2 = L(scene, 1, 0.0), s3 = L(scene, 2, 0.0), s4 = L(scene, 3, 0.0);
  const good = L(scene, 2, 0.62);
  const gridOut = s4 + 4;
  return (
    <>
      {/* L1 strip + slots */}
      <Card x={560} y={170} w={800} size={56} align="center" start={a} end={s2}>1, 2, 3 … 998, 999</Card>
      <Svg>
        {range(3).map((i) => {
          const on = i === 2 && f >= lit;
          const o = win(f, a + 8 + i * 4, s2);
          return (
            <g key={i} opacity={o}>
              <rect x={760 + i * 140} y={400} width={120} height={150} rx={22} fill={on ? 'rgba(245,159,10,0.2)' : '#fff'} stroke={on ? C.amber : C.violet} strokeWidth={7} />
            </g>
          );
        })}
      </Svg>
      <Lbl x={960} y={600} w={1000} align="center" size={52} color={C.amber} start={lit} end={s2}>the last digit comes first</Lbl>
      {/* L2 column sum */}
      <TexAt x={960} y={330} size={100} start={s2 + 6} end={s3} tex={tx`\ldots${P('3')}\times\ldots${P('3')}=\ldots${P('9')}`} w={1400} />
      <Lbl x={960} y={500} w={1500} align="center" size={52} color={C.muted} start={s2 + 40} end={s3}>only the last digits matter</Lbl>
      {/* L3 grid of ten */}
      {SQ.map((n) => {
        const sq = n * n;
        const ds = String(sq);
        const ok = [0, 1, 5, 6].includes(n);
        const col = n % 5, row = Math.floor(n / 5);
        const t0 = s3 + 4 + n * 6;
        const g = ease(f, good, 10);
        const body = tx`${n}^2=${ds.slice(0, -1)}${ok && g > 0.5 ? GR(ds.slice(-1)) : P(ds.slice(-1))}`;
        const dim = ok ? 1 : 1 - 0.7 * g;
        return (
          <div key={n} style={{ position: 'absolute', left: 150 + col * 330, top: 200 + row * 150, width: 310, height: 110, borderRadius: 22, background: ok && g > 0 ? 'rgba(33,196,93,0.16)' : 'transparent', border: ok && g > 0 ? `5px solid ${C.green}` : '5px solid transparent', opacity: win(f, t0, gridOut) * dim, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
            <Tex tex={body} size={60} />
          </div>
        );
      })}
      <Lbl x={960} y={520} w={1500} align="center" size={52} color={C.muted} start={s3 + 70} end={gridOut}>look at the ones digit of each square</Lbl>
      {/* L4 column 1 of the tree */}
      <Tree t={{ a0: [s4 + 6, s4 + 8], a1: [s4 + 14, s4 + 16], a2: [s4 + 22, s4 + 24], a3: [s4 + 30, s4 + 32] }} />
      <Lbl x={330} y={288} w={420} size={40} color={C.muted} start={L(scene, 3, 0.55)}>ending only</Lbl>
      <Tray t={{ '1': L(scene, 3, 0.35), '5': L(scene, 3, 0.5), '6': L(scene, 3, 0.65) }} />
    </>
  );
};

// ============================================================ sol1-five
export const SolFive: SceneComponent = ({ scene }) => {
  const open = L(scene, 0, 0.3);
  const found = L(scene, 2, 0.7);
  const e = L(scene, 2, 0.35);
  return (
    <>
      <Tree
        t={{ ...DONE(['a0', 'a1', 'a2', 'a3']), b0: [open, NEVER], b1: [open + 4, NEVER], b2: [open + 8, found], b3: [open + 12, NEVER] }}
        hi={[['b2', L(scene, 1, 0.0), found]]}
      />
      <PR x={720} y={230} start={L(scene, 1, 0.25)} tex={tx`\overline{d5}=10d+5`} />
      <PR x={720} y={320} start={L(scene, 1, 0.55)} tex={tx`(10d+5)^2`} />
      <PR x={720} y={400} start={L(scene, 1, 0.75)} tex={tx`=(10d)^2+2\cdot10d\cdot5+5^2`} />
      <Braced x={720} y={480} start={L(scene, 2, 0.0)} left={tx`=100d^2+100d`} right={tx`\,${P('+25')}`} label="whole hundreds" showBrace={e} />
      <Tray t={{ '1': 0, '5': 0, '6': 0, '25': found }} />
    </>
  );
};

// ============================================================ sol1-six
export const SolSix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => L(scene, i, t);
  const prev = DONE(['a0', 'a1', 'a2', 'a3', 'b2']);
  const found = l(4, 0.72);
  const A = f >= l(0, 0.55) ? tx`(10d+6)^2=${DIM('100d^2')}+120d+36` : tx`(10d+6)^2=100d^2+120d+36`;
  const D = f >= l(1, 0.85) ? tx`12d=${DIM('10d')}+2d` : tx`12d=10d+2d`;
  return (
    <>
      <Tree t={{ ...prev, b0: [0, NEVER], b1: [0, NEVER], b2: [0, 0], b3: [0, found] }} hi={[['b3', l(0, 0), found]]} />
      <PR x={720} y={230} start={l(0, 0.1)} tex={A} />
      <PR x={720} y={320} start={l(1, 0.15)} end={l(2, 0.0)} tex={tx`120d=12d\text{ tens}`} />
      <PR x={720} y={400} start={l(1, 0.4)} end={l(2, 0.0)} tex={tx`36=3\text{ tens}+6`} />
      <PR x={720} y={480} start={l(1, 0.65)} end={l(2, 0.0)} tex={D} />
      <PR x={720} y={340} start={l(2, 0.15)} tex={tx`\text{tens digit}=\text{last digit of }12d+3`} size={48} />
      <PR x={720} y={420} start={l(2, 0.6)} tex={tx`=\text{last digit of }2d+3`} size={48} />
      <PR x={720} y={520} start={l(3, 0.15)} end={l(4, 0.0)} tex={tx`2d+3=${AM('d')}+\boxed{${AM('d+3')}}`} />
      <Lbl x={720} y={630} w={800} size={48} color={C.amber} start={l(3, 0.7)} end={l(4, 0.0)}>d + 3 must end in 0</Lbl>
      <PR x={720} y={520} start={l(4, 0.1)} tex={tx`d+3=10\;\to\;d=7`} />
      <PR x={720} y={610} start={l(4, 0.4)} tex={tx`${P('76')}^2=57${P('76')}`} />
      <Tray t={{ '1': 0, '5': 0, '6': 0, '25': 0, '76': found }} />
    </>
  );
};

// ============================================================ sol1-two-left
export const SolTwoLeft: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => L(scene, i, t);
  const f1 = l(0, 0.85), f0 = l(1, 0.75);
  const base = DONE(['a0', 'a1', 'a2', 'a3', 'b2', 'b3']);
  return (
    <>
      <Tree t={{ ...base, b0: [0, f0], b1: [0, f1] }} hi={[['b1', 0, f1], ['b0', l(1, 0), f0]]} />
      <PR x={720} y={230} start={l(0, 0.1)} end={l(1, 0.0)} tex={tx`(10d+1)^2=100d^2+20d+1`} />
      <PR x={720} y={320} start={l(0, 0.35)} end={l(1, 0.0)} tex={tx`\text{tens digit}=\text{last digit of }2d`} size={48} />
      <PR x={720} y={400} start={l(0, 0.5)} end={l(1, 0.0)} tex={tx`2d=d+d`} />
      <PR x={720} y={480} start={l(0, 0.7)} end={l(1, 0.0)} tex={tx`\text{extra }d\text{ ends in }0\;\to\;d=0`} size={48} />
      <PR x={720} y={230} start={l(1, 0.1)} tex={tx`(10d)^2=100d^2`} />
      <PR x={720} y={320} start={l(1, 0.4)} tex={tx`\text{ends in }00\;\to\;d=0`} />
      <Chip x={720} y={460} color={C.green} start={l(2, 0.3)}>4 endings survive</Chip>
      <Tray t={{ '1': 0, '5': 0, '6': 0, '25': 0, '76': 0 }} />
    </>
  );
};

// ============================================================ sol1-three
export const SolThree: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => L(scene, i, t);
  const open = l(0, 0.6);
  const f625 = l(1, 0.85), f376 = l(3, 0.85), f0 = l(4, 0.75);
  const base = DONE(['a0', 'a1', 'a2', 'a3', 'b0', 'b1', 'b2', 'b3']);
  return (
    <>
      <Tree
        t={{ ...base, c0: [open, f0], c1: [open + 4, f0 + 6], c2: [open + 8, f625], c3: [open + 12, f376] }}
        hi={[['c2', l(1, 0), f625], ['c3', l(2, 0), f376]]}
      />
      {/* L2: 25 */}
      <PR y={230} start={l(1, 0.1)} end={l(2, 0.0)} tex={tx`(100h+25)^2`} />
      <Braced x={1040} y={310} start={l(1, 0.25)} end={l(2, 0.0)} left={tx`=10000h^2+5000h`} right={P('+625')} label="whole thousands" showBrace={l(1, 0.5)} />
      <PR y={500} start={l(1, 0.7)} end={l(2, 0.0)} tex={tx`h=6`} />
      {/* L3: 76 */}
      <PR y={230} start={l(2, 0.04)} end={l(3, 0.0)} tex={tx`(100h+76)^2`} />
      <PR y={305} start={l(2, 0.12)} end={l(3, 0.0)} tex={tx`=10000h^2+15200h+5776`} />
      <PR y={380} start={l(2, 0.23)} end={l(3, 0.0)} tex={tx`15200h=152h\text{ hundreds}`} />
      <PR y={455} start={l(2, 0.33)} end={l(3, 0.0)} tex={tx`5776\text{ has a }7\text{ there}`} />
      <PR y={530} start={l(2, 0.43)} end={l(3, 0.0)} tex={tx`\text{digit}=\text{last digit of }152h+7`} size={48} />
      <PR y={605} start={l(2, 0.53)} end={l(3, 0.0)} tex={tx`152h=${DIM('150h')}+2h`} />
      <PR y={680} start={l(2, 0.64)} end={l(3, 0.0)} tex={tx`=\text{last digit of }2h+7`} size={48} />
      {/* L4 */}
      <PR y={230} start={l(3, 0.1)} end={l(4, 0.0)} tex={tx`2h+7=${AM('h')}+(${AM('h+7')})`} />
      <PR y={320} start={l(3, 0.4)} end={l(4, 0.0)} tex={tx`h+7=10\;\to\;h=3`} />
      <PR y={420} start={l(3, 0.7)} end={l(4, 0.0)} tex={tx`${P('376')}^2=141${P('376')}`} />
      {/* L5 */}
      <PR y={230} start={l(4, 0.1)} tex={tx`(100h)^2=10000h^2`} />
      <PR y={310} start={l(4, 0.2)} tex={tx`(100h+1)^2`} />
      <PR y={380} start={l(4, 0.25)} tex={tx`=10000h^2+200h+1`} />
      <PR y={470} start={l(4, 0.4)} tex={tx`\text{digit}=\text{last digit of }2h`} size={48} />
      <PR y={550} start={l(4, 0.55)} tex={tx`h=0\text{ in both}`} />
      <Tray t={{ '1': 0, '5': 0, '6': 0, '25': 0, '76': 0, '625': f625, '376': f376 }} />
    </>
  );
};

// ============================================================ sol1-sum
export const SolSum: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => L(scene, i, t);
  const all = Object.fromEntries(['1', '5', '6', '25', '76', '376', '625'].map((n) => [n, 0]));
  const lit = { '5': l(1, 0.15), '6': l(1, 0.15), '25': l(1, 0.4), '76': l(1, 0.4), '376': l(1, 0.65), '625': l(1, 0.65), '1': l(1, 0.85) };
  const end = l(2, 1);
  return (
    <>
      <Tree t={DONE(['a0', 'a1', 'a2', 'a3', 'b0', 'b1', 'b2', 'b3', 'c0', 'c1', 'c2', 'c3'])} end={l(0, 0.02)} />
      <Tray t={all} move={l(0, 0.1)} lit={lit} />
      <Chip x={960} y={400} align="center" color={C.violet} size={60} start={l(0, 0.5)} end={l(1, 0.0)}>7 numbers</Chip>
      <Card x={660} y={520} w={600} border={C.green} size={64} align="center" start={l(0, 0.7)} end={l(1, 0.0)}>under 10</Card>
      <Tick x={1340} y={520} start={l(0, 0.85)} end={l(1, 0.0)} />
      <TexAt x={960} y={400} size={64} start={l(1, 0.15)} end={l(2, 0.05)} tex={tx`5+6=11`} />
      <TexAt x={960} y={470} size={64} start={l(1, 0.4)} end={l(2, 0.05)} tex={tx`25+76=101`} />
      <TexAt x={960} y={540} size={64} start={l(1, 0.65)} end={l(2, 0.05)} tex={tx`376+625=1001`} />
      <TexAt x={960} y={610} size={64} start={l(1, 0.85)} end={l(2, 0.05)} tex={tx`\text{and the single }1`} />
      <TexAt x={960} y={420} size={84} start={l(2, 0.12)} tex={tx`${GR('11+101+1001+1=1114')}`} w={1600} />
      <ChoiceRow x={260} y={715} w={1500} size={56} show={() => 0} lit={(i) => (i === 4 ? l(2, 0.85) : NEVER)} />
      <Answer x={1730} y={620} value="E" start={end} chime={CHIME} />
    </>
  );
};
