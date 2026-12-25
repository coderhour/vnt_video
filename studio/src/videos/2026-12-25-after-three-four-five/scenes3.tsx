import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { Card, CHIME, Chip, Lbl, Svg, TexAt, TICK, win } from './parts';

const L = at;

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const W = 840;
  const head = (c: string, v: string) => <div style={{ color: C.red, fontSize: 46, fontWeight: 900, marginBottom: 4 }}>{c} · {v}</div>;
  return (
    <>
      <Card x={80} y={150} w={W} border={C.red} start={l(0, 0.05)} size={48}>
        {head('B', '3')}
        <div>5, 29, 169 … and you stop early</div>
        <div style={{ color: C.red }}>985 &lt; 1000 too!</div>
      </Card>
      <Card x={80} y={500} w={W} border={C.red} start={l(1, 0.05)} size={48}>
        {head('A', '2')}
        <div>only 3-4-5 and 20-21-29</div>
        <div style={{ color: C.red }}>119-120-169 and 696-697-985 missing</div>
      </Card>
      <Card x={1000} y={150} w={W} border={C.red} start={l(2, 0.05)} size={48}>
        {head('D', '5')}
        <div>you count <span style={{ color: C.red }}>0² + 1² = 1²</span></div>
        <div>flat, and 0 isn&apos;t positive</div>
        <div>4 + 1 = 5</div>
      </Card>
      <Card x={1000} y={520} w={W} border={C.red} start={l(3, 0.05)} size={48}>
        {head('E', '6')}
        <div>what you&apos;d get if you count</div>
        <div>4 + flat one + <span style={{ color: C.red, textDecoration: 'line-through' }}>5741</span> = 6</div>
      </Card>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  return <VariantCard f={f} l1={l(0, 0.3)} m1={l(1, 0.5)} m2={l(1, 0.75)} />;
};
const VariantCard: React.FC<{ f: number; l1: number; m1: number; m2: number }> = ({ f, l1, m1, m2 }) => {
  const rows = 10;
  return (
    <>
      <Svg>
        {Array.from({ length: rows }, (_, r) => Array.from({ length: r + 1 }, (_, c) => {
          const o = ease(f, l1 + r * 9, 8);
          return <circle key={`${r}-${c}`} cx={180 + c * 52} cy={220 + r * 52} r={18} fill={C.primary} opacity={o} />;
        }))}
      </Svg>
      <Lbl x={180} y={150} w={500} size={46} color={C.muted} start={l1}>1 + 2 + 3 + …</Lbl>
      <Lbl x={180 + 10 * 52 - 20} y={200 + 9 * 52} w={200} size={52} color={C.violet} start={l1 + 90}>p</Lbl>
      <Card x={800} y={160} w={1040} border={C.violet} start={0} size={46}>
        <div>For how many positive integers <span style={{ background: f >= m2 - 1 ? C.primarySoft : undefined, borderRadius: 8, whiteSpace: 'nowrap' }}>p &lt; 2000</span> is</div>
        <div style={{ padding: '6px 0' }}>1 + 2 + 3 + … + p</div>
        <div>a <span style={{ background: f >= m1 - 1 ? C.primarySoft : undefined, borderRadius: 8 }}>perfect square</span>?</div>
      </Card>
    </>
  );
};

// ============================================================ try2
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={460} y={110} w={900} border={C.violet} start={0} size={44}>
      <div>For how many positive integers <span style={{ whiteSpace: 'nowrap' }}>p &lt; 2000</span> is</div>
      <div>1 + 2 + 3 + … + p a perfect square?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={960} y={610} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const pairs: [string, string][] = [['1, 2', '1=1^2'], ['8, 9', '36=6^2'], ['49, 50', '1225=35^2'], ['288, 289', '41616=204^2']];
  return (
    <>
      <TexAt x={200} y={110} w={900} size={60} align="left" start={l(0, 0.1)} tex={'p(p+1)/2=m^2'} />
      <TexAt x={200} y={215} w={900} size={60} align="left" start={l(0, 0.6)} tex={'p(p+1)=2m^2'} />
      {pairs.map(([n, t], i) => {
        const st = l(1, 0.3 + i * 0.12);
        const y = 350 + i * 76;
        return (
          <div key={i}>
            <Lbl x={200} y={y} w={300} size={50} color={C.amber} start={st}>{n}</Lbl>
            <TexAt x={560} y={y} w={700} size={50} align="left" start={st + 8} tex={`1+\\cdots+${n.split(',')[0]}=${t}`} />
          </div>
        );
      })}
      <Chip x={1100} y={225} color={C.amber} size={40} start={l(1, 0.3)}>p = the smaller one</Chip>
      <TexAt x={200} y={665} w={1300} size={48} align="left" start={l(2, 0.3)} tex={'41^2=1681,\\quad 2\\cdot29^2=1682,\\quad p=1681'} />
      <TexAt x={200} y={745} w={1300} size={48} align="left" start={l(3, 0.15)} tex={'99^2=9801,\\quad 2\\cdot70^2=9800,\\quad p=9800\\ \\times'} />
      <Answer x={1740} y={480} value="5" start={l(3, 0.93)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const rungs: [number, number][] = [[5, 740], [29, 620], [169, 500], [985, 380]];
  return (
    <>
      <Svg>
        <line x1={640} y1={150} x2={640} y2={820} stroke={C.muted} strokeWidth={10} strokeLinecap="round" />
        <line x1={1160} y1={150} x2={1160} y2={820} stroke={C.muted} strokeWidth={10} strokeLinecap="round" />
        <line x1={560} y1={300} x2={1240} y2={300} stroke={C.red} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, l(0, 0.5), 12)} />
      </Svg>
      {rungs.map(([n, y], i) => <Card key={n} x={720} y={y - 30} w={360} border={C.green} start={l(0, 0.05 + i * 0.1)} size={52}><div style={{ textAlign: 'center' }}>{n}</div></Card>)}
      <Lbl x={1260} y={250} w={300} size={46} color={C.red} start={l(0, 0.5)}>limit 1000</Lbl>
      <Lbl x={900} y={180} w={360} align="center" size={50} color={C.red} start={l(0, 0.75)}>5741</Lbl>
      <Lbl x={1260} y={700} w={600} size={40} color={C.violet} start={l(1, 0.15)}>step back down to the bottom</Lbl>
      {[0, 1, 2].map((i) => <Lbl key={i} x={1090} y={400 + i * 120 + 40} w={60} size={56} color={C.violet} start={l(1, 0.1 + i * 0.1)}>↓</Lbl>)}
      <Lbl x={1260} y={560} w={600} size={40} color={C.green} start={l(1, 0.5)}>nothing hides off the ladder ✓</Lbl>
      <SignOff start={l(2, 0.1)} text="Keep exploring!" />
    </>
  );
};
