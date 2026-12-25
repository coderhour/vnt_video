import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, CHIME, Chip, Circle, col, F, FTX, Graph, GX, GY, K, kf, Lbl, Svg, TexAt, TICK, U, V, win } from './parts';

const L = at;
const R = 1100;
const RG = 1160;

// ============================================================ sol2-picture
export const Sol2Picture: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const c = f < t(2, 0.2) ? null : kf(f, [[t(2, 0.2), 3], [t(2, 0.95), 5], [t(3, 0.02), 5], [t(3, 0.6), Math.sqrt(32)]]);
  const dot = f < t(1, 0.2) ? null : kf(f, [[t(1, 0.2), 90], [t(1, 0.9), 0]]);
  return (
    <>
      <Svg>
        <Circle axes={ease(f, 4, 14)} full={ease(f, t(0, 0.25), 40)} fullOp={1 - ease(f, t(1, 0.0), 18)} quarter={ease(f, t(0, 0.8), 14)}
          radius={win(f, t(0, 0.65), t(1, 0.0))} dot={dot} c={c} ends={ease(f, t(1, 0.3), 12)} glow={win(f, t(3, 0.62)) * (0.6 + 0.4 * Math.sin(f / 5))} />
      </Svg>
      <TexAt x={R} y={40} w={780} align="left" size={64} start={t(0, 0.7)} tex={`${col(U, 'u')}^2+${col(V, 'v')}^2=8`} />
      <TexAt x={R} y={160} w={780} align="left" size={64} start={t(2, 0.2)} tex={`${col(U, '2u')}+${col(V, '3v')}=c`} />
      <TexAt x={R} y={290} w={780} align="left" size={56} start={t(3, 0.6)} tex={'c=2\\sqrt{8}+0=\\sqrt{32}'} />
    </>
  );
};

// ============================================================ sol2-graze
export const Sol2Graze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const cEnd = Math.sqrt(104);
  const c = kf(f, [[0, Math.sqrt(32)], [t(0, 0.5), cEnd]]);
  const dot = f > t(6, 0.1) ? 45 + 45 * Math.sin((f - t(6, 0.1)) / 14) : null;
  const o = (a: number, b?: number) => win(f, a, b);
  const fadeA = 1 - ease(f, t(3, 0.0), 8);
  const fadeB = 1 - ease(f, t(5, 0.0), 8);
  const fadeC = 1 - ease(f, t(4, 0.0), 8);
  return (
    <>
      <Svg>
        <Circle quarter={1} c={c} ends={0} touch={ease(f, t(0, 0.5), 14)} tri={ease(f, t(1, 0.05), 14)} faint={ease(f, t(5, 0.25), 14)} dot={dot} />
      </Svg>
      <TexAt x={560} y={640} w={200} size={56} start={t(1, 0.45)} tex={'\\dfrac{c}{2}'} />
      <TexAt x={265} y={400} w={140} size={56} start={t(1, 0.7)} tex={'\\dfrac{c}{3}'} />
      <div style={{ opacity: 1 - ease(f, t(2, 0.0), 8) }}>
        <TexAt x={RG - 60} y={110} w={760} align="left" size={50} start={t(1, 0.4)} tex={'v=0:\\ 2u=c,\\ \\text{so}\\ u=\\dfrac{c}{2}'} />
        <TexAt x={RG - 60} y={280} w={760} align="left" size={50} start={t(1, 0.65)} tex={'u=0:\\ 3v=c,\\ \\text{so}\\ v=\\dfrac{c}{3}'} />
      </div>
      <div style={{ opacity: fadeA }}>
        <TexAt x={RG} y={40} w={700} align="left" size={52} start={t(2, 0.15)} tex={'\\sqrt{\\dfrac{c^2}{4}+\\dfrac{c^2}{9}}'} />
        <TexAt x={RG} y={215} w={700} align="left" size={52} start={t(2, 0.5)} tex={'=\\sqrt{\\dfrac{13c^2}{36}}=\\dfrac{c\\sqrt{13}}{6}'} />
      </div>
      <div style={{ opacity: fadeC }}>
        <div style={{ opacity: ease(f, t(3, 0.0), 8) }}>
          <TexAt x={RG} y={20} w={700} align="left" size={48} start={t(3, 0.0)} tex={'\\text{long side}=\\dfrac{c\\sqrt{13}}{6}'} />
        </div>
        <TexAt x={RG} y={185} w={700} align="left" size={50} start={t(3, 0.1)} tex={'\\dfrac{c}{2}\\cdot\\dfrac{c}{3}=\\dfrac{c\\sqrt{13}}{6}\\cdot d'} />
        <Chip x={RG} y={350} color={C.blue} size={44} start={t(3, 0.3)}>both = 2 × area</Chip>
        <TexAt x={RG} y={440} w={700} align="left" size={50} start={t(3, 0.55)} tex={'d=\\dfrac{c^2}{6}\\cdot\\dfrac{6}{c\\sqrt{13}}=\\dfrac{c}{\\sqrt{13}}'} />
      </div>
      <div style={{ opacity: fadeB }}>
        <TexAt x={RG} y={130} w={700} align="left" size={50} start={t(4, 0.0)} tex={'d=\\dfrac{c}{\\sqrt{13}}'} />
        <TexAt x={RG} y={290} w={700} align="left" size={50} start={t(4, 0.1)} tex={'\\dfrac{c}{\\sqrt{13}}=\\sqrt{8}'} />
        <TexAt x={RG} y={470} w={700} align="left" size={50} start={t(4, 0.35)} tex={'c=\\sqrt{13\\cdot 8}=\\sqrt{104}'} />
        <TexAt x={RG} y={570} w={700} align="left" size={50} start={t(4, 0.65)} tex={'100<104<121'} />
      </div>
      <TexAt x={RG} y={130} w={700} align="left" size={56} start={t(5, 0.2)} tex={`\\sqrt{32}\\le c\\le\\sqrt{104}`} />
      <TexAt x={RG} y={220} w={700} align="left" size={56} start={t(5, 0.5)} tex={`c=${col(K, '6,\\ 7,\\ 8,\\ 9,\\ 10')}`} />
      <Card x={RG} y={300} w={620} start={t(6, 0.1)} border={C.green} size={46}>partner: fast</Card>
      <Card x={RG} y={420} w={620} start={t(6, 0.4)} border={C.violet} size={46}>picture: why</Card>
      <Answer x={1720} y={700} value="D" start={t(5, 1)} chime={CHIME} />
      <div style={{ opacity: 0 }}>{o(0)}</div>
    </>
  );
};

// ============================================================ traps
const Head: React.FC<{ letter: string; val: string; a: number; b?: number }> = ({ letter, val, a, b }) => (
  <Chip x={1000} y={50} color={C.red} size={60} start={a} end={b} solid>Choice {letter} · {val}</Chip>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const lit: Record<number, number> = {};
  const set = (n: number, v: number) => { lit[n] = Math.max(lit[n] ?? 0, v); };
  [6, 7, 8].forEach((n, k) => set(n, win(f, t(0, 0.4 + 0.1 * k), t(2, 0))));
  [9, 10].forEach((n, k) => set(n, win(f, t(2, 0.4 + 0.1 * k), t(4, 0))));
  [6, 7, 8, 9].forEach((n, k) => set(n, win(f, t(4, 0.1 + 0.08 * k), t(5, 0))));
  [5, 6, 7, 8, 9, 10].forEach((n, k) => set(n, win(f, t(5, 0.08 + 0.06 * k))));
  const cross: Record<number, number> = { 10: win(f, t(4, 0.3), t(5, 0)), 5: ease(f, t(5, 0.55), 12) };
  const ring = (x: number, a: number, b: number) => {
    const o = win(f, a, b);
    return <circle cx={GX(x)} cy={GY(F(x))} r={34} fill="none" stroke={C.red} strokeWidth={9} opacity={o} />;
  };
  const OK = ease(f, t(4, 0.5), 10);
  return (
    <>
      <Svg>
        <Graph curves={[[1, 9]]} dots={{ 1: 1, 9: 1, 5: ease(f, t(1, 0.05), 8) }} lit={lit} cross={cross} band={f < t(2, 0) ? [F(9), F(1), win(f, t(0, 0.2), t(2, 0))] : [F(1), 11, win(f, t(2, 0.2), t(4, 0))]} />
        {ring(5, t(1, 0.15), t(2, 0))}
        {ring(9, t(3, 0.1), t(4, 0))}
        <g opacity={OK * win(f, t(4, 0.5), t(5, 0))}><circle cx={GX(5)} cy={GY(10)} r={30} fill="none" stroke={C.green} strokeWidth={9} /></g>
      </Svg>
      {/* B */}
      <Head letter="B" val="3" a={t(0, 0.05)} b={t(2, 0)} />
      <TexAt x={1000} y={170} w={880} align="left" size={60} start={t(0, 0.5)} end={t(2, 0)} tex={`${col(K, '6,\\ 7,\\ 8')}`} />
      <Chip x={1000} y={290} color={C.red} size={52} start={t(0, 0.8)} end={t(2, 0)}>3 integers</Chip>
      <TexAt x={1000} y={410} w={880} align="left" size={56} start={t(1, 0.4)} end={t(2, 0)} tex={'f(5)=10'} />
      <Lbl x={1000} y={520} w={880} size={48} color={C.red} start={t(1, 0.6)} end={t(2, 0)}>above both ends</Lbl>
      {/* A */}
      <Head letter="A" val="2" a={t(2, 0.05)} b={t(4, 0)} />
      <TexAt x={1000} y={170} w={880} align="left" size={60} start={t(2, 0.4)} end={t(4, 0)} tex={`${col(K, '9,\\ 10')}`} />
      <Chip x={1000} y={290} color={C.red} size={52} start={t(2, 0.8)} end={t(4, 0)}>2 integers</Chip>
      <TexAt x={1000} y={410} w={880} align="left" size={56} start={t(3, 0.4)} end={t(4, 0)} tex={'5<f(9)<6'} />
      <Lbl x={1000} y={520} w={880} size={48} color={C.red} start={t(3, 0.6)} end={t(4, 0)}>lower than f(1)</Lbl>
      {/* C */}
      <Head letter="C" val="4" a={t(4, 0.05)} b={t(5, 0)} />
      <TexAt x={1000} y={170} w={880} align="left" size={60} start={t(4, 0.1)} end={t(5, 0)} tex={`${col(K, '6,\\ 7,\\ 8,\\ 9,')}\\ \\cancel{10}`} />
      <Chip x={1000} y={290} color={C.red} size={52} start={t(4, 0.3)} end={t(5, 0)}>4 integers</Chip>
      <TexAt x={1000} y={410} w={880} align="left" size={56} start={t(4, 0.6)} end={t(5, 0)} tex={`f(5)=10\\ ${col(C.green, '\\checkmark')}`} />
      {/* E */}
      <Head letter="E" val="6" a={t(5, 0.05)} />
      <TexAt x={1000} y={170} w={880} align="left" size={60} start={t(5, 0.1)} end={t(5, 0.55)} tex={`${col(K, '5,\\ 6,\\ 7,\\ 8,\\ 9,\\ 10')}`} />
      <TexAt x={1000} y={170} w={880} align="left" size={60} start={t(5, 0.55)} tex={`${col(C.red, '\\cancel{5}')},\\ ${col(K, '6,\\ 7,\\ 8,\\ 9,\\ 10')}`} />
      <Chip x={1000} y={290} color={C.red} size={52} start={t(5, 0.2)}>6 integers</Chip>
      <TexAt x={1000} y={410} w={880} align="left" size={56} start={t(5, 0.7)} tex={'\\sqrt{32}>\\sqrt{25}=5'} />
    </>
  );
};

// ============================================================ variant
const VT = `\\sqrt{x-2}+3\\sqrt{12-x}`;
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.04 * Math.sin(ease(f, L(scene, 0, 0.5), 40) * Math.PI * 4);
  return (
    <>
      <Card x={160} y={130} w={1600} start={0} size={50}>
        <div style={{ textAlign: 'center', transform: `scale(${pulse})` }}><Tex tex={`${col(U, '\\sqrt{x-2}')}+${col(V, '3\\sqrt{12-x}')}`} size={110} /></div>
      </Card>
      <Lbl x={960} y={420} w={1600} align="center" size={60} start={L(scene, 1, 0.1)}>x from 2 to 12</Lbl>
      <Lbl x={960} y={520} w={1600} align="center" size={60} color={K} start={L(scene, 1, 0.5)}>how many integers?</Lbl>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={200} w={1200} start={0} size={50}>
      <div style={{ textAlign: 'center' }}><Tex tex={VT} size={90} /></div>
      <div style={{ textAlign: 'center', fontSize: 50 }}>x from 2 to 12: how many integers?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const X = 140;
  const NX = (n: number) => 130 + 140 * (n - 3);
  const nl = ease(f, t(5, 0.0), 14);
  const dotN = (n: number) => ease(f, t(5, 0.1 + 0.08 * (n - 4)), 8);
  const sl = ease(f, t(5, 0.0), 14);
  const gone = 1 - ease(f, t(5, 0.0), 8);
  return (
    <>
      <div style={{ opacity: (1 - ease(f, t(3, 0.0), 8)) * gone }}>
        <TexAt x={X} y={125} w={500} align="left" size={56} start={t(0, 0.3)} tex={`${col(U, 'u')}=\\sqrt{x-2}`} />
        <TexAt x={700} y={125} w={500} align="left" size={56} start={t(0, 0.4)} tex={`${col(V, 'v')}=\\sqrt{12-x}`} />
        <TexAt x={X} y={215} w={1100} align="left" size={52} start={t(0, 0.6)} end={t(0, 0.8)} tex={`u^2+v^2=(x-2)+(12-x)`} />
        <TexAt x={X} y={215} w={1100} align="left" size={52} start={t(0, 0.8)} tex={`u^2+v^2=(\\cancel{x}-2)+(12-\\cancel{x})=10`} />
        <TexAt x={X} y={330} w={1100} align="left" size={52} start={t(1, 0.1)} tex={'(u+3v)^2=u^2+6uv+9v^2'} />
        <TexAt x={X} y={415} w={1100} align="left" size={52} start={t(1, 0.45)} tex={`=(u^2+v^2)+\\underline{8v^2+6uv}`} />
        <TexAt x={X} y={500} w={1100} align="left" size={52} start={t(1, 0.7)} tex={`=10+\\underline{8v^2+6uv}`} />
      </div>
      <div style={{ opacity: gone * (1 - ease(f, t(3, 0.0), 8)) }}>
        <TexAt x={1000} y={330} w={900} align="left" size={46} start={t(2, 0.1)} tex={'x=12:\\ v=0'} />
        <TexAt x={1000} y={415} w={900} align="left" size={46} start={t(2, 0.3)} tex={'8v^2+6uv=0'} />
        <TexAt x={1000} y={500} w={900} align="left" size={46} start={t(2, 0.5)} tex={'\\text{smallest}=\\sqrt{10}'} />
        <TexAt x={1000} y={585} w={900} align="left" size={46} start={t(2, 0.75)} tex={'9<10<16,\\ \\text{so}\\ 3<\\sqrt{10}<4'} />
      </div>
      <div style={{ opacity: gone }}>
        <TexAt x={X} y={125} w={1100} align="left" size={44} start={t(3, 0.05)} tex={`${col(U, 'u')}=\\sqrt{x-2},\\ ${col(V, 'v')}=\\sqrt{12-x},\\ u^2+v^2=10`} />
        <TexAt x={700} y={495} w={1200} align="left" size={52} start={t(3, 0.8)} tex={'(3u-v)^2\\ge 0,\\ \\text{so}\\ (u+3v)^2\\le 100'} />
        <TexAt x={X} y={410} w={1300} align="left" size={52} start={t(3, 0.15)} tex={'(u+3v)^2+(3u-v)^2=10u^2+10v^2'} />
        <TexAt x={X} y={495} w={1300} align="left" size={52} start={t(3, 0.55)} tex={'=10\\cdot 10=100'} />
        <TexAt x={X} y={600} w={1500} align="left" size={52} start={t(4, 0.2)} tex={`x=3:\\ \\sqrt{1}+3\\sqrt{9}=1+9=10\\ ${col(C.green, '\\checkmark')}`} />
      </div>
      <TexAt x={X} y={125} w={1100} align="left" size={60} start={t(5, 0.3)} tex={`${col(K, '4,\\ 5,\\ \\dots,\\ 10')}`} />
      <Svg>
        <g opacity={nl}>
          <line x1={NX(3)} y1={600} x2={NX(11)} y2={600} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {range(9).map((i) => (
            <g key={i}>
              <line x1={NX(i + 3)} y1={586} x2={NX(i + 3)} y2={614} stroke={C.ink} strokeWidth={5} />
              <text x={NX(i + 3)} y={672} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink}>{i + 3}</text>
            </g>
          ))}
          <line x1={NX(Math.sqrt(10))} y1={600} x2={NX(10)} y2={600} stroke={K} strokeWidth={14} strokeLinecap="round" opacity={sl} />
          <circle cx={NX(Math.sqrt(10))} cy={600} r={17} fill="#fff" stroke={K} strokeWidth={7} />
          <text x={NX(Math.sqrt(10)) - 6} y={680 + 70} textAnchor="middle" fontSize={50} fontWeight={900} fill={K}>{'√10'}</text>
          {range(7).map((i) => (
            <g key={i} opacity={dotN(i + 4)}>
              <circle cx={NX(i + 4)} cy={600} r={18} fill={K} stroke="#fff" strokeWidth={4} />
              <circle cx={NX(i + 4)} cy={510} r={28} fill={C.violet} />
              <text x={NX(i + 4)} y={527} textAnchor="middle" fontSize={46} fontWeight={900} fill="#fff">{i + 1}</text>
            </g>
          ))}
        </g>
      </Svg>
      <Lbl x={X} y={250} w={1300} size={46} color={C.muted} start={t(5, 0.25)}>glides from 10 down to √10, no jumps</Lbl>
      <Answer x={1640} y={560} value="7" start={t(5, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const g = ease(f, t(1, 0.05), 14);
  const glow = ease(f, t(1, 0.5), 14) * (0.65 + 0.35 * Math.sin(f / 6));
  const endDim = 1 - 0.7 * ease(f, t(1, 0.3), 14);
  return (
    <>
      <TexAt x={960} y={40} w={1700} size={72} start={t(0, 0.1)} tex={`\\text{root}+\\text{root}\\ \\to\\ ${col(U, 'u')},${col(V, 'v')}\\ \\to\\ \\text{square it}`} />
      <Svg>
        <g opacity={g}>
          <Graph curves={[[1, 9]]} />
          <g opacity={endDim}>
            <circle cx={GX(1)} cy={GY(F(1))} r={17} fill={C.ink} stroke="#fff" strokeWidth={5} />
            <circle cx={GX(9)} cy={GY(F(9))} r={17} fill={C.ink} stroke="#fff" strokeWidth={5} />
          </g>
          <circle cx={GX(45 / 13)} cy={GY(Math.sqrt(104))} r={16} fill={K} opacity={glow > 0 ? 1 : 0} />
          <circle cx={GX(45 / 13)} cy={GY(Math.sqrt(104))} r={20 + 24 * glow} fill="none" stroke={K} strokeWidth={9} opacity={glow} />
        </g>
      </Svg>
      <Lbl x={1000} y={330} w={800} size={56} color={K} start={t(1, 0.5)}>the top hides in between</Lbl>
      <SignOff start={t(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
void FTX;
