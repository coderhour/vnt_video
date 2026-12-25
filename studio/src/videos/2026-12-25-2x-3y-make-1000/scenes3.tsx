import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Card, CHIME, ChoiceRow, Chip, EqPieces, Group, Lbl, LONG, Mark2, NEVER, QCard, Seg, SHORT, TexAt, TICK } from './parts';

const L = at;

// ============================================================ traps
const Stamp: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => (
  <Chip x={x} y={y} color={C.red} solid size={48} rot={-8} start={start} end={end}>{children}</Chip>
);
export const Traps: SceneComponent = ({ scene }) => {
  const lit = [L(scene, 5, 0), NEVER, L(scene, 3, 0), L(scene, 0, 0), L(scene, 2, 0)];
  const lights = (i: number) => {
    // the current choice is lit: A from L5, C from L3 (until L5), D L0 (until L2), E L2 (until L3)
    return lit[i];
  };
  void lights;
  const f = useCurrentFrame();
  const on = (a: number, b: number) => (f >= a && f < b ? a : NEVER);
  return (
    <>
      <ChoiceRow x={400} y={40} size={52}
        light={(i) => [on(L(scene, 5, 0), NEVER), NEVER, on(L(scene, 3, 0), L(scene, 5, 0)), on(L(scene, 0, 0), L(scene, 2, 0)), on(L(scene, 2, 0), L(scene, 3, 0))][i]} />
      {/* D */}
      <Group b={L(scene, 2, 0)}>
        <TexAt x={440} y={190} w={500} size={96} color={C.red} start={L(scene, 0, 0.15)} tex={'83'} />
        <Lbl x={640} y={215} w={600} size={52} start={L(scene, 0, 0.3)}>= odd t only</Lbl>
        <Card x={1060} y={190} w={560} start={L(scene, 0, 0.5)} border={LONG} size={52}><div style={{ textAlign: 'center' }}>share a <span style={{ color: LONG }}>5</span>?</div></Card>
        <Stamp x={1300} y={285} start={L(scene, 0, 0.75)}>forgotten</Stamp>
        <TexAt x={760} y={410} w={1400} size={64} start={L(scene, 1, 0.15)} tex={'t=5:\\ x=500-15=485,\\ y=10'} />
        <TexAt x={560} y={530} w={600} size={64} color={C.red} start={L(scene, 1, 0.5)} tex={'485=5\\cdot97'} />
        <TexAt x={1180} y={530} w={600} size={64} color={C.red} start={L(scene, 1, 0.65)} tex={'10=5\\cdot2'} />
        <Mark2 x={1600} y={555} start={L(scene, 1, 0.85)} ok={false} r={36} />
      </Group>
      {/* E */}
      <Group a={L(scene, 2, 0)} b={L(scene, 3, 0)}>
        <TexAt x={440} y={190} w={500} size={96} color={C.red} start={L(scene, 2, 0.1)} tex={'166'} />
        <Lbl x={680} y={215} w={600} size={52} start={L(scene, 2, 0.25)}>= every t</Lbl>
        <Card x={160} y={400} w={740} start={L(scene, 2, 0.4)} border={SHORT} size={56}><div style={{ textAlign: 'center' }}>share a <span style={{ color: SHORT }}>2</span>?</div></Card>
        <Card x={1020} y={400} w={740} start={L(scene, 2, 0.4)} border={LONG} size={56}><div style={{ textAlign: 'center' }}>share a <span style={{ color: LONG }}>5</span>?</div></Card>
        <Stamp x={400} y={500} start={L(scene, 2, 0.7)}>skipped</Stamp>
        <Stamp x={1260} y={500} start={L(scene, 2, 0.8)}>skipped</Stamp>
      </Group>
      {/* C */}
      <Group a={L(scene, 3, 0)} b={L(scene, 5, 0)}>
        <TexAt x={480} y={170} w={800} size={72} start={L(scene, 3, 0.35)} tex={'83\\div5=16.6'} />
        <Lbl x={110} y={270} w={760} size={44} color={C.muted} start={L(scene, 3, 0.55)}>rounded down to 16</Lbl>
        <TexAt x={480} y={350} w={800} size={80} color={C.red} start={L(scene, 3, 0.75)} tex={'83-16=67'} />
        <TexAt x={1380} y={170} w={900} size={56} start={L(scene, 4, 0.1)} tex={'1,\\ 3,\\ 5,\\ 7,\\ 9'} />
        <Lbl x={1380} y={235} w={200} align="center" size={44} color={C.muted} start={L(scene, 4, 0.15)}>⋮</Lbl>
        <TexAt x={1380} y={290} w={900} size={56} start={L(scene, 4, 0.25)} tex={'151,\\ 153,\\ 155,\\ 157,\\ 159'} />
        <Lbl x={1380} y={365} w={700} align="center" size={44} color={C.violet} start={L(scene, 4, 0.4)}>16 groups of 5</Lbl>
        <TexAt x={1260} y={450} w={600} size={56} start={L(scene, 4, 0.55)} tex={'161,\\ 163,\\ \\color{#ef4343}{165}'} />
        <TexAt x={1380} y={550} w={600} size={72} start={L(scene, 4, 0.8)} tex={'16+1=17'} />
      </Group>
      {/* A */}
      <Group a={L(scene, 5, 0)}>
        <TexAt x={960} y={190} w={1500} size={80} color={C.red} start={L(scene, 5, 0.2)} tex={'5,\\ 10,\\ 15,\\ \\ldots,\\ 165'} />
        <TexAt x={960} y={330} w={900} size={96} start={L(scene, 5, 0.45)} tex={'165\\div5=33'} />
        <Chip x={960} y={470} align="center" color={C.red} solid size={52} start={L(scene, 5, 0.65)}>thrown out, not kept</Chip>
      </Group>
    </>
  );
};

// ============================================================ variant
const VQ: React.FC<{ size?: number; w?: number; t: [number, number] }> = ({ size = 56, w = 1720, t }) => (
  <QCard x={100} y={100} w={w} size={size} t={t[0]}>
    How many ordered pairs <Tex tex={'(x,y)'} size={size} /> of positive integers satisfy{' '}
    <Seg t={t[1]}><Tex tex={'2x+5y=196'} size={size} /> and <Tex tex={'\\gcd(x,y)=1'} size={size} />?</Seg>
  </QCard>
);
export const Variant: SceneComponent = ({ scene }) => <VQ t={[L(scene, 0, 0.15), L(scene, 1, 0.1)]} />;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VQ size={46} w={1250} t={[0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const goods = [1, 3, 5, 9, 11, 13, 15, 17, 19];
  return (
    <>
      <TexAt x={960} y={90} w={900} size={72} start={L(scene, 0, 0.3)} tex={'y=2t,\\ x=98-5t'} />
      <TexAt x={560} y={210} w={800} size={64} start={L(scene, 1, 0.1)} tex={'98-5\\cdot19=3'} />
      <TexAt x={1330} y={210} w={700} size={64} color={C.green} start={L(scene, 1, 0.5)} tex={'1\\le t\\le19'} />
      <TexAt x={560} y={330} w={800} size={64} start={L(scene, 2, 0.15)} tex={'196=2^2\\cdot7^2'} />
      <Card x={1000} y={320} w={620} start={L(scene, 2, 0.6)} size={44} bg="#f1f2f6"><div style={{ opacity: 0.6, textAlign: 'center' }}><span style={{ color: LONG }}>5</span> doesn't divide 196</div></Card>
      {range(19).map((i) => {
        const t = i + 1;
        const even = t % 2 === 0 && f >= L(scene, 3, 0.3);
        const seven = t === 7 && f >= L(scene, 4, 0.2);
        const good = goods.includes(t) && f >= L(scene, 5, 0.3);
        const col = seven ? C.red : good ? C.green : C.ink;
        return (
          <div key={t} style={{ position: 'absolute', left: 160 + 84 * i, top: 470, width: 80, height: 80, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${even ? C.line : col}`, background: good ? 'rgba(33,196,93,0.16)' : seven ? 'rgba(239,67,67,0.12)' : '#fff', opacity: ease(f, L(scene, 3, 0.02) + i * 2, 8) * (even ? 0.35 : 1), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: even ? C.muted : col }}>{t}</div>
        );
      })}
      <Lbl x={160} y={570} w={600} size={48} color={C.violet} start={L(scene, 3, 0.7)}>10 odd values</Lbl>
      <TexAt x={760} y={650} w={700} size={56} color={C.red} start={L(scene, 4, 0.4)} tex={'t=7:\\ (63,\\ 14)'} />
      <Lbl x={1130} y={655} w={500} size={48} color={C.red} start={L(scene, 4, 0.6)}>both ÷ 7</Lbl>
      <TexAt x={430} y={740} w={700} size={72} start={L(scene, 5, 0.25)} tex={'10-1=9'} />
      <Answer x={1700} y={700} value="9" start={L(scene, 5, 0.85)} chime={CHIME} />
      <Lbl x={1700} y={850} w={240} align="center" size={44} color={C.green} start={L(scene, 5, 0.9)}>pairs</Lbl>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Group b={L(scene, 2, 0.05)}>
      <EqPieces y={130} start={L(scene, 0, 0.1)} />
      {[480, 800, 1150].map((x, i) => <Chip key={i} x={x - 38} y={260} color={C.blue} solid size={48} start={L(scene, 0, 0.45) + i * 10}>d</Chip>)}
      <Lbl x={960} y={360} w={1200} align="center" size={44} color={C.muted} start={L(scene, 0, 0.8)}>d divides both, so d divides the total</Lbl>
      <Card x={300} y={470} w={1320} start={L(scene, 1, 0.15)} size={56} border={C.violet}>1. primes of the total</Card>
      <Card x={300} y={600} w={1320} start={L(scene, 1, 0.5)} size={56} border={C.green}>2. count the pairs that pass</Card>
    </Group>
    <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
  </>
);
