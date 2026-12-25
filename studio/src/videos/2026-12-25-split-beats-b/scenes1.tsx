import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Check, Choices } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { AX, Card, Chip, Coin, GRN, keys, Lbl, Mk, NEVER, PUR, QC, Svg, TexAt, TICK, win, XC } from './parts';

const L = at;
const cl01 = (v: number) => Math.max(0, Math.min(1, v));

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sepAt = L(scene, 0, 0.3);
  const tA = L(scene, 1, 0.2);
  const tB = L(scene, 1, 0.5);
  const sep = ease(f, sepAt, 14);
  const s = f < tA + 4 ? 2 : f < tB + 4 ? 1 : 2;
  const side = (i: number) => (i === 1 ? keys(f, [[tA, -1], [tA + 9, 1], [tB, 1], [tB + 9, -1]]) : i < 2 ? -1 : 1);
  const hop = (i: number) => (i === 1 ? -50 * (Math.sin(Math.PI * cl01((f - tA) / 9)) + Math.sin(Math.PI * cl01((f - tB) / 9))) : 0);
  const X = (i: number) => 960 + (i - 3) * 110 + sep * 50 * side(i);
  const cxL = (X(0) + X(s - 1)) / 2;
  const cxR = (X(s) + X(6)) / 2;
  return (
    <>
      <Svg>
        {range(7).map((i) => <Coin key={i} x={X(i)} y={430 + hop(i)} />)}
      </Svg>
      <Lbl x={cxL} y={250} w={200} align="center" size={110} color={PUR} start={sepAt + 6}>{s}</Lbl>
      <Lbl x={cxR} y={250} w={200} align="center" size={110} color={GRN} start={sepAt + 6}>{7 - s}</Lbl>
      <Lbl x={960} y={560} w={600} align="center" size={110} start={0}>? × ?</Lbl>
      <Lbl x={960} y={720} w={1200} align="center" size={64} color={C.amber} start={L(scene, 1, 0.7)}>biggest product = ?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QC x={180} y={140} w={1560} marks={[L(scene, 0, 0.6), L(scene, 1, 0.3), L(scene, 2, 0.3)]} />
    <Choices x={567} y={640} start={(i) => L(scene, 3, 0.08 + 0.17 * i)} items={['50', '57', '59', '62', '64']} />
  </>
);

// ============================================================ asked
const Pair: React.FC<{ x: number; tex: string; start: number }> = ({ x, tex, start }) => (
  <Card x={x} y={170} w={340} start={start} size={80}>
    <div style={{ textAlign: 'center' }}><Tex tex={tex} size={80} /></div>
  </Card>
);
export const Asked: SceneComponent = ({ scene }) => {
  const a = L(scene, 1, 0.08);
  return (
    <>
      <Pair x={470} tex={`(\\textcolor{${PUR}}{3},\\ \\textcolor{${GRN}}{1})`} start={L(scene, 0, 0.35)} />
      <Lbl x={960} y={200} w={120} align="center" size={96} color={C.red} start={L(scene, 0, 0.6)}>≠</Lbl>
      <Pair x={1110} tex={`(\\textcolor{${PUR}}{1},\\ \\textcolor{${GRN}}{3})`} start={L(scene, 0, 0.75)} />
      <TexAt x={960} y={350} w={900} size={60} start={L(scene, 0, 0.85)} tex={`(\\textcolor{${PUR}}{a},\\ \\textcolor{${GRN}}{b})\\ \\text{: } a \\text{ comes first}`} />
      <Check x={520} y={480} start={a}>count pairs <Tex tex={`(\\textcolor{${PUR}}{a},\\ \\textcolor{${GRN}}{b})`} size={52} /></Check>
      <Mk x={520} y={585} ok={false} start={L(scene, 1, 0.2)} />
      <Lbl x={600} y={585} w={500} size={46} color={C.muted} start={L(scene, 1, 0.2)}><span style={{ textDecoration: 'line-through' }}>count x's</span></Lbl>
      <Lbl x={520} y={700} w={1200} size={50} start={L(scene, 1, 0.5)}>a pair counts if <Mark on={L(scene, 1, 0.6)}>at least one integer x</Mark> works</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QC x={110} y={130} w={1130} size={40} />
    <Choices x={283} y={560} start={() => 0} items={['50', '57', '59', '62', '64']} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-split
export const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e5 = L(scene, 5, 0);
  const x0 = 700, w = 100; // coins: 9 in a bar
  const cut = ease(f, L(scene, 3, 0.45), 14);
  const CX = (i: number) => 965 + (i - 4) * 74 + (i < 4 ? -1 : 1) * 24 * cut;
  const bar = win(f, L(scene, 3, 0.05), e5);
  return (
    <>
      <TexAt x={1000} y={120} size={64} start={0} end={e5} tex="x^2-ax+b<0" />
      <TexAt x={1000} y={215} size={64} start={L(scene, 0, 0.45)} end={e5} tex="b<ax-x^2" />
      <TexAt x={1000} y={315} size={72} start={L(scene, 1, 0.5)} tex={`b<x(a-x)`} color={C.ink} />
      <TexAt x={1000} y={420} size={60} start={L(scene, 2, 0.35)} end={e5} tex={`\\textcolor{${XC}}{x}+\\textcolor{${AX}}{(a-x)}=a`} />
      <Svg>
        <g opacity={bar}>{range(9).map((i) => <Coin key={i} x={CX(i)} y={560} r={28} />)}</g>
      </Svg>
      <TexAt x={CX(1.5)} y={600} size={56} start={L(scene, 3, 0.5)} end={e5} tex={`\\textcolor{${XC}}{x}`} w={200} />
      <TexAt x={CX(6.5)} y={600} size={56} start={L(scene, 3, 0.5)} end={e5} tex={`\\textcolor{${AX}}{a-x}`} w={300} />
      <TexAt x={1000} y={700} size={60} start={L(scene, 4, 0.2)} end={e5} color={C.green} tex={`x(a-x)>b\\ \\Rightarrow\\ x\\text{ works}`} w={1200} />
      <TexAt x={1000} y={430} size={58} start={L(scene, 5, 0.15)} w={1200} tex={`x<0:\\ (\\text{negative})\\times(\\text{positive})<0`} />
      <TexAt x={1000} y={550} size={58} start={L(scene, 5, 0.4)} w={1200} tex={`x>a:\\ (\\text{positive})\\times(\\text{negative})<0`} />
      <TexAt x={1000} y={670} size={58} start={L(scene, 5, 0.65)} w={1200} tex={`\\text{but } b\\ge 1`} />
      <Mk x={1640} y={430} ok={false} start={L(scene, 5, 0.75)} />
      <Mk x={1640} y={550} ok={false} start={L(scene, 5, 0.85)} />
    </>
  );
};

// ============================================================ sol1-seven
export const SolSeven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps: [number, number][] = [[L(scene, 0, 0.05), 1], [L(scene, 0, 0.55), 2], [L(scene, 1, 0.1), 3], [L(scene, 2, 0.1), 4], [L(scene, 2, 0.4), 5], [L(scene, 2, 0.7), 6], [L(scene, 3, 0.1), 3]];
  const kf: [number, number][] = [[0, 1]];
  let prev = 1;
  for (const [t, p] of steps) { kf.push([t, prev], [t + 8, p]); prev = p; }
  const pos = keys(f, kf);
  const s = Math.round(pos);
  const X = (i: number) => 960 + (i - 3) * 120;
  const dx = X(0) - 60 + pos * 120;
  const rows: { t: string; start: number; grey?: boolean; hi?: boolean }[] = [
    { t: '1\\times 6=6', start: L(scene, 0, 0.2) },
    { t: '2\\times 5=10', start: L(scene, 0, 0.65) },
    { t: '3\\times 4=12', start: L(scene, 1, 0.2), hi: true },
    { t: '4\\times 3=12', start: L(scene, 2, 0.15), grey: true },
    { t: '5\\times 2=10', start: L(scene, 2, 0.45), grey: true },
    { t: '6\\times 1=6', start: L(scene, 2, 0.75), grey: true },
  ];
  const t4 = L(scene, 4, 0);
  return (
    <>
      <Svg>
        {range(7).map((i) => <Coin key={i} x={X(i)} y={200} r={42} />)}
        <line x1={dx} y1={135} x2={dx} y2={265} stroke={C.red} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 10" opacity={ease(f, steps[0][0], 8)} />
        {f >= L(scene, 3, 0.1) && (
          <rect x={390} y={524} width={400} height={68} rx={20} fill="none" stroke={C.green} strokeWidth={7} opacity={ease(f, L(scene, 3, 0.2), 10)} />
        )}
      </Svg>
      {rows.map((r, i) => (
        <TexAt key={i} x={590} y={380 + i * 68} w={400} size={56} start={r.start} color={r.hi ? C.green : r.grey ? C.muted : C.ink} tex={r.t} />
      ))}
      <Lbl x={820} y={540} w={300} size={42} color={C.green} start={L(scene, 3, 0.25)}>best product</Lbl>
      {range(10).map((k) => {
        const x = 1130 + (k % 5) * 110, y = 400 + Math.floor(k / 5) * 110;
        const g = ease(f, L(scene, 4, 0.35) + k * 2, 8);
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, width: 92, height: 92, boxSizing: 'border-box', borderRadius: 18, background: g > 0.5 ? GRN : C.line, color: g > 0.5 ? '#fff' : C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t4 + k, 8) }}>{k + 1}</div>
        );
      })}
      <TexAt x={1400} y={640} w={500} size={64} start={L(scene, 4, 0.5)} tex="12>b" color={C.green} />
      <TexAt x={1400} y={740} w={700} size={56} start={L(scene, 4, 0.7)} tex={`a=7\\Rightarrow 10\\text{ pairs}`} />
      <Lbl x={960} y={275} w={300} align="center" size={44} color={PUR} start={0}>{s} | {7 - s}</Lbl>
    </>
  );
};
