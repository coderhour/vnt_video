import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, CHIME, Chip, col, D, EQC, Garden, K, kf, Lbl, LineCircle, NEVER, Svg, TexAt, TICK, U, V, win } from './parts';

const L = at;

// ============================================================ sol2-picture
export const Sol2Picture: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R2 = kf(f, [[0, 9], [L(scene, 3, 0.1), 9], [L(scene, 3, 0.75), 15]]);
  return (
    <>
      <Svg>
        <LineCircle R2={R2} axes={ease(f, 4, 14)} line={ease(f, L(scene, 1, 0.1), 40)} ext={1 - ease(f, L(scene, 1, 0.6), 20)} ends={ease(f, L(scene, 1, 0.75), 12)} circ={ease(f, L(scene, 2, 0.2), 14)} radius={ease(f, L(scene, 2, 0.4), 14)} />
      </Svg>
      <TexAt x={960} y={120} w={900} align="left" size={64} start={L(scene, 1, 0.15)} tex={`${col(U, 'u')}+${col(V, 'v')}=6`} />
      <TexAt x={960} y={270} w={900} align="left" size={64} start={L(scene, 2, 0.45)} tex={`${col(U, 'u')}^2+${col(V, 'v')}^2=${col(K, 'k-1')}`} />
      <Chip x={960} y={440} color={C.primary} size={50} start={L(scene, 3, 0.55)}>meeting point = solution</Chip>
    </>
  );
};

// ============================================================ sol2-grow
export const Sol2Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const R2 = kf(f, [[0, 15], [t(0, 0.3), 9], [t(1, 0.0), 9], [t(1, 0.55), 18], [t(2, 0.0), 18], [t(2, 0.15), 18], [t(2, 0.7), 26], [t(3, 0.0), 26], [t(3, 0.6), 36], [t(4, 0.0), 36], [t(4, 0.1), 36], [t(4, 0.6), 42], [t(5, 0.0), 42], [t(5, 0.1), 19], [t(5, 0.5), 36]]);
  const pill = (txt: string, a: number, b: number | undefined, ok: boolean) => (
    <Chip x={960} y={110} color={ok ? C.green : C.red} size={64} start={a} end={b} solid>{txt}</Chip>
  );
  const dots = R2 <= 36.001 && R2 > 17.9 ? 1 : 0;
  return (
    <>
      <Svg>
        <LineCircle R2={R2} ends={1} dots={dots} />
      </Svg>
      {pill('0 solutions', t(0, 0.55), t(1, 0.6), false)}
      {pill('1 solution', t(1, 0.6), t(2, 0.15), false)}
      {pill('2 solutions', t(2, 0.25), t(4, 0.1), true)}
      {pill('0 solutions', t(4, 0.2), t(5, 0.0), false)}
      <TexAt x={960} y={270} w={900} align="left" size={60} start={t(1, 0.6)} end={t(2, 0.1)} tex={'3^2+3^2=18'} />
      <TexAt x={960} y={270} w={900} align="left" size={60} start={t(3, 0.65)} end={t(4, 0.1)} tex={'6^2+0^2=36'} />
      <TexAt x={960} y={270} w={900} align="left" size={64} start={t(5, 0.1)} tex={`${col(K, 'k-1')}=19,20,\\dots,36`} />
      <TexAt x={960} y={400} w={900} align="left" size={60} start={t(5, 0.4)} tex={'36-18=18\\text{ values}'} />
      <Chip x={1380} y={110} color={C.green} size={64} start={t(5, 0.8)} solid>C · 18</Chip>
      <Answer x={1720} y={640} value="C" start={t(5, 1)} chime={CHIME} />
      <Card x={940} y={520} w={640} start={t(6, 0.2)} border={C.violet} bg={C.violetSoft} size={46}>
        Know <Tex tex={`${col(U, 'u')}+${col(V, 'v')}`} size={52} /> and <Tex tex={`${col(U, 'u^2')}+${col(V, 'v^2')}`} size={52} />? Picture a line and a circle.
      </Card>
    </>
  );
};

// ============================================================ traps
const TrapHead: React.FC<{ letter: string; val: string; a: number; b: number }> = ({ letter, val, a, b }) => (
  <Chip x={800} y={90} color={C.red} size={60} start={a} end={b} solid>Choice {letter} · {val}</Chip>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const dFig = win(f, t(1, 0.1), t(2, 0.0));
  const bFig = win(f, t(2, 0.2), t(5, 0.0));
  const gFig = win(f, t(6, 0.05), t(7, 0.0));
  const gFig7 = ease(f, t(7, 0.05), 12);
  return (
    <>
      <Svg>
        <g opacity={dFig}><LineCircle R2={18} /></g>
        <g opacity={bFig}><LineCircle R2={36} /></g>
        <g opacity={gFig}><Garden d={0} o={1} s={50} x0={140} wallY={560} /></g>
        <g opacity={gFig7}><Garden d={0} s={50} x0={140} wallY={520} /></g>
        {range(18).map((i) => <circle key={i} cx={1000 + (i % 6) * 100} cy={330 + Math.floor(i / 6) * 90} r={30} fill={K} opacity={ease(f, t(7, 0.3 + i * 0.015), 8)} />)}
        <text x={820} y={430} textAnchor="middle" fontSize={150} fontWeight={900} fill={C.red} opacity={ease(f, t(7, 0.55), 10)}>≠</text>
      </Svg>
      {/* D */}
      <TrapHead letter="D" val="19" a={t(0, 0.05)} b={t(2, 0.0)} />
      <TexAt x={800} y={240} w={1000} align="left" size={64} start={t(0, 0.35)} end={t(2, 0.0)} tex={`\\boxed{${col(C.red, '19')}},20,\\dots,37`} />
      <TexAt x={800} y={380} w={1000} align="left" size={56} start={t(1, 0.3)} end={t(2, 0.0)} tex={'k=19:\\ x=10'} />
      <TexAt x={800} y={480} w={1000} align="left" size={56} start={t(1, 0.45)} end={t(2, 0.0)} tex={'\\sqrt{9}+\\sqrt{9}=6'} />
      <Chip x={800} y={600} color={C.red} size={52} start={t(1, 0.7)} end={t(2, 0.0)}>1 solution ✗</Chip>
      {/* B */}
      <TrapHead letter="B" val="17" a={t(2, 0.05)} b={t(4, 0.0)} />
      <TexAt x={800} y={240} w={1000} align="left" size={64} start={t(2, 0.3)} end={t(4, 0.0)} tex={`20,\\dots,36,\\ ${col(C.red, '\\cancel{37}')}`} />
      <TexAt x={800} y={380} w={1000} align="left" size={54} start={t(3, 0.35)} end={t(4, 0.0)} tex={'x=1:\\ \\sqrt{0}+\\sqrt{36}=6\\ \\checkmark'} />
      <TexAt x={800} y={480} w={1000} align="left" size={54} start={t(3, 0.6)} end={t(4, 0.0)} tex={'x=37:\\ \\sqrt{36}+\\sqrt{0}=6\\ \\checkmark'} />
      {/* A */}
      <TrapHead letter="A" val="16" a={t(4, 0.05)} b={t(5, 0.0)} />
      <TexAt x={800} y={240} w={1000} align="left" size={64} start={t(4, 0.25)} end={t(4, 0.6)} tex={`${col(C.red, '\\cancel{20}')},21,\\dots,36,\\ ${col(C.red, '\\cancel{37}')}`} />
      <TexAt x={800} y={240} w={1000} align="left" size={64} start={t(4, 0.6)} end={t(5, 0.0)} tex={`${col(C.green, '20')},21,\\dots,36,\\ ${col(C.green, '37')}`} />
      <Chip x={800} y={380} color={C.green} size={56} start={t(4, 0.65)} end={t(5, 0.0)}>both belong!</Chip>
      {/* E */}
      <TrapHead letter="E" val="36" a={t(5, 0.05)} b={t(7, 0.0)} />
      <TexAt x={800} y={240} w={1000} align="left" size={64} start={t(5, 0.3)} end={t(6, 0.1)} tex={'2,3,\\dots,37'} />
      <TexAt x={800} y={240} w={1000} align="left" size={64} start={t(6, 0.1)} end={t(7, 0.0)} tex={`${col(C.muted, '2,3,\\dots,18')},19,\\dots,37`} />
      <Lbl x={800} y={360} w={1000} size={50} color={C.red} start={t(6, 0.3)} end={t(7, 0.0)}>area k − 1 {'<'} 18 → 0 solutions</Lbl>
      <Lbl x={290} y={600} w={540} size={48} color={C.muted} start={t(6, 0.4)} end={t(7, 0.0)} align="center">smallest area: 18</Lbl>
      {/* compare */}
      <Chip x={170} y={580} color={K} size={50} start={t(7, 0.1)}>area 18</Chip>
      <Chip x={1060} y={590} color={C.ink} size={50} start={t(7, 0.45)}>18 values of k</Chip>
      <Chip x={640} y={710} color={C.red} size={52} start={t(7, 0.7)} solid>a count, not an area</Chip>
    </>
  );
};

// ============================================================ variant
const VEQ = '\\sqrt{x-2}+\\sqrt{k-x}=5';
const VEQC = `\\sqrt{x-${col(K, '2')}}+\\sqrt{k-x}=${col(K, '5')}`;
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.05 * Math.sin(ease(f, L(scene, 0, 0.5), 40) * Math.PI * 4);
  return (
    <>
      <Card x={160} y={120} w={1600} start={0} size={50}>
        <div style={{ textAlign: 'center', transform: `scale(${pulse})` }}><Tex tex={VEQC} size={96} /></div>
      </Card>
      <Lbl x={960} y={420} w={1600} align="center" size={56} start={L(scene, 1, 0.1)}>How many integers k give exactly two real solutions?</Lbl>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={160} w={1150} start={0} size={50}>
      <div style={{ textAlign: 'center' }}><Tex tex={VEQ} size={80} /></div>
      <div style={{ textAlign: 'center', fontSize: 44 }}>How many integers k give exactly two real solutions?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const d = kf(f, [[0, 0], [t(2, 0.05), 0], [t(2, 0.6), 2.5]]);
  const NX = (n: number) => 900 + 220 * (n - 11);
  const nl = win(f, t(4, 0.1), t(5, 0.0));
  const fadeMid = 1 - ease(f, t(5, 0.0), 10);
  return (
    <>
      <Svg>
        <Garden d={d} total={5} o={ease(f, 4, 14)} labL={f > t(1, 0.1) && f < t(2, 0.0) ? '2½' : undefined} labR={f > t(1, 0.1) && f < t(2, 0.0) ? '2½' : undefined} />
        <g opacity={nl}>
          <line x1={NX(11)} y1={700} x2={NX(15)} y2={700} stroke={C.ink} strokeWidth={6} />
          {[12, 13, 14].map((n) => <g key={n}><line x1={NX(n)} y1={686} x2={NX(n)} y2={714} stroke={C.ink} strokeWidth={5} /><text x={NX(n)} y={775} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.ink}>{n}</text></g>)}
          <circle cx={NX(12.5)} cy={700} r={16} fill="#fff" stroke={K} strokeWidth={7} />
          <text x={NX(12.5)} y={648} textAnchor="middle" fontSize={52} fontWeight={900} fill={K}>12½</text>
        </g>
      </Svg>
      <TexAt x={780} y={50} w={1000} align="left" size={60} start={t(0, 0.2)} tex={`${col(U, 'u')}+${col(V, 'v')}=5`} />
      <TexAt x={780} y={150} w={1100} align="left" size={54} start={t(0, 0.5)} tex={`${col(U, 'u^2')}+${col(V, 'v^2')}=(\\cancel{x}-2)+(k-\\cancel{x})=${col(K, 'k-2')}`} />
      <TexAt x={780} y={270} w={1100} align="left" size={56} start={t(1, 0.4)} end={t(5, 0.0)} tex={'2\\cdot\\left(2\\tfrac12\\right)^2=2\\cdot 6\\tfrac14=12\\tfrac12'} />
      <TexAt x={780} y={400} w={1100} align="left" size={56} start={t(2, 0.5)} end={t(5, 0.0)} tex={'5^2+0^2=25'} />
      <TexAt x={780} y={510} w={1100} align="left" size={60} start={t(3, 0.4)} end={t(5, 0.0)} tex={`12\\tfrac12<${col(K, 'k-2')}\\le 25`} />
      <Lbl x={780} y={790} w={1100} size={42} color={C.muted} start={t(4, 0.5)} end={t(5, 0.0)}>not an integer, nothing to throw out</Lbl>
      <TexAt x={780} y={270} w={1100} align="left" size={60} start={t(5, 0.2)} tex={`${col(K, 'k-2')}=13,14,\\dots,25`} />
      <TexAt x={780} y={370} w={1100} align="left" size={50} start={t(5, 0.35)} tex={`k=15,\\dots,27`} />
      <TexAt x={780} y={470} w={1100} align="left" size={56} start={t(5, 0.5)} tex={'25-12=13'} />
            <Answer x={1640} y={560} value="13" start={t(5, 1)} chime={CHIME} />
      <div style={{ opacity: fadeMid * 0 }} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const d = kf(f, [[0, 0], [t(1, 0.45), 0], [t(1, 0.7), 3]]);
  const R2 = kf(f, [[0, 18], [t(1, 0.45), 18], [t(1, 0.7), 36]]);
  return (
    <>
      <TexAt x={960} y={40} w={1500} size={72} start={t(0, 0.05)} tex={'\\sqrt{\\ \\ }+\\sqrt{\\ \\ }=\\text{fixed}'} />
      <TexAt x={960} y={160} w={1500} size={64} start={t(0, 0.45)} tex={`${col(U, 'u')}+${col(V, 'v')}\\quad\\text{and}\\quad ${col(U, 'u^2')}+${col(V, 'v^2')}`} />
      <Svg>
        <g opacity={ease(f, t(0, 0.6), 14)}>
          <Garden d={d} s={50} x0={240} wallY={690} />
          <LineCircle ox={1130} oy={700} s={50} R2={R2} ends={0} fs={44} />
        </g>
      </Svg>
      <Lbl x={760} y={750} w={900} align="center" size={52} color={C.green} start={t(1, 0.1)} end={t(1, 0.5)}>middle: 1 solution</Lbl>
      <Lbl x={760} y={750} w={900} align="center" size={52} color={C.primary} start={t(1, 0.75)}>ends: still 2</Lbl>
      <SignOff start={t(2, 0.1)} text="See you at the next one!" />
      <div style={{ opacity: 0 }}>{NEVER}{EQC}{D}</div>
    </>
  );
};
