import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, CHIME, Choices5, Chip, col, D, EQ, EQC, Garden, K, kf, Lbl, Mk, NEVER, QCard, Svg, TexAt, TICK, U, V, win } from './parts';

const L = at;
const PIN = (scene: Parameters<SceneComponent>[0]['scene']) => <TexAt x={1000} y={30} w={600} align="left" size={52} color={K} start={0} tex={'\\text{area}=k-1'} />;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glint = ease(f, 8, 40);
  const l1 = L(scene, 1, 0);
  return (
    <>
      <Svg>
        <Garden d={1} />
        <rect x={140 + 540 * glint - 60} y={730} width={60} height={56} fill="#fff" opacity={0.45 * Math.sin(Math.PI * glint)} />
        <text x={1330} y={290} textAnchor="middle" fontSize={140} fontWeight={900} fill={C.violet} opacity={ease(f, l1 + 10, 12)}>?</text>
      </Svg>
      <TexAt x={1330} y={380} w={1000} size={72} start={l1 + 4} tex={EQC} />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [L(scene, 2, 0.1), L(scene, 2, 0.3), L(scene, 2, 0.5), L(scene, 2, 0.68), L(scene, 2, 0.84)];
  return (
    <>
      <QCard x={100} y={110} w={1720} sweepT={L(scene, 1, 0.55)} />
      <Choices5 x={100} y={560} show={() => L(scene, 2, 0.02)} light={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xOn = ease(f, L(scene, 1, 0.05), 10);
  const eq = `\\sqrt{${col(C.blue, 'x')}-1}+\\sqrt{${col(K, 'k')}-${col(C.blue, 'x')}}=6`;
  const eq0 = `\\sqrt{x-1}+\\sqrt{${col(K, 'k')}-x}=6`;
  const pulse = 1 + 0.06 * Math.sin(xOn * Math.PI * 4) * xOn * (1 - ease(f, L(scene, 2, 0), 10));
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 100, width: 1400, textAlign: 'center', transform: `scale(${pulse})` }}>
        <Tex tex={xOn > 0.5 ? eq : eq0} size={96} />
      </div>
      <Chip x={160} y={310} color={K} size={52} start={L(scene, 0, 0.1)} solid>k: integer (we pick it)</Chip>
      <Chip x={1010} y={310} color={C.blue} size={52} start={L(scene, 1, 0.1)} solid>x: any real number</Chip>
      <Chip x={420} y={460} color={C.primary} size={56} start={L(scene, 2, 0.05)} solid>Count each k with exactly 2 answers for x</Chip>
      {[['0 answers', false], ['1 answer', false], ['2 answers', true]].map(([t, ok], i) => (
        <div key={i}>
          <Card x={300 + i * 500} y={600} w={440} start={L(scene, 2, 0.3 + i * 0.15)} border={ok ? C.green : C.red} bg={ok ? 'rgba(33,196,93,0.12)' : '#fff'} size={46}>
            <div style={{ textAlign: 'center' }}>{t as string}</div>
          </Card>
          <Mk x={300 + i * 500 + 190} y={715} ok={ok as boolean} start={L(scene, 2, 0.45 + i * 0.15)} size={64} />
        </div>
      ))}
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1200} size={46} />
    <Choices5 x={100} y={520} w={1200} size={58} show={() => 0} light={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-name
export const Sol1Name: SceneComponent = ({ scene }) => {
  const g = ease(useCurrentFrame(), L(scene, 4, 0.05), 16);
  const f = useCurrentFrame();
  return (
    <>
      <TexAt x={780} y={30} w={1100} align="left" size={64} start={L(scene, 0, 0.2)} tex={`\\underbrace{${col(U, '\\sqrt{x-1}')}}_{${col(U, 'u')}}+\\underbrace{${col(V, '\\sqrt{k-x}')}}_{${col(V, 'v')}}=6`} />
      <TexAt x={780} y={220} w={500} align="left" size={60} start={L(scene, 1, 0.2)} tex={`${col(U, 'u')}+${col(V, 'v')}=6`} />
      <TexAt x={1260} y={220} w={620} align="left" size={60} start={L(scene, 1, 0.45)} tex={`${col(U, 'u')}\\ge 0,\\ ${col(V, 'v')}\\ge 0`} />
      <TexAt x={780} y={315} w={500} align="left" size={60} start={L(scene, 2, 0.15)} tex={`${col(U, 'u^2')}=x-1`} />
      <TexAt x={1260} y={315} w={620} align="left" size={60} start={L(scene, 2, 0.5)} tex={`${col(V, 'v^2')}=k-x`} />
      <TexAt x={780} y={410} w={1100} align="left" size={56} start={L(scene, 3, 0.1)} end={L(scene, 3, 0.45)} tex={`${col(U, 'u^2')}+${col(V, 'v^2')}=(x-1)+(k-x)`} />
      <TexAt x={780} y={410} w={1100} align="left" size={56} start={L(scene, 3, 0.45)} tex={`${col(U, 'u^2')}+${col(V, 'v^2')}=(\\cancel{x}-1)+(k-\\cancel{x})`} />
      <TexAt x={780} y={495} w={600} align="left" size={60} color={K} start={L(scene, 3, 0.75)} tex={'=k-1'} />
      <TexAt x={780} y={590} w={1100} align="left" size={56} start={L(scene, 5, 0.3)} tex={`\\text{total area}=${col(U, 'u^2')}+${col(V, 'v^2')}=${col(K, 'k-1')}`} />
      <TexAt x={780} y={690} w={600} align="left" size={60} start={L(scene, 6, 0.2)} tex={`x=${col(U, 'u^2')}+1`} />
      <Chip x={1230} y={700} color={C.muted} size={44} start={L(scene, 6, 0.6)}>1 garden ↔ 1 x</Chip>
      <Svg>
        <Garden d={1} o={g} labL={f > L(scene, 4, 0.05) ? 'u' : undefined} labR={f > L(scene, 4, 0.05) ? 'v' : undefined} inL={f > L(scene, 5, 0.1) ? 'u²' : undefined} inR={f > L(scene, 5, 0.1) ? 'v²' : undefined} />
      </Svg>
    </>
  );
};

// ============================================================ sol1-slide
export const Sol1Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = kf(f, [[0, 1], [L(scene, 0, 0.25), 1], [L(scene, 0, 0.6), 0], [L(scene, 1, 0.25), 0], [L(scene, 1, 0.8), 1.2]]);
  const sl = L(scene, 1, 0.1);
  return (
    <>
      <Svg>
        <Garden d={d} labL={f < sl ? 'u' : '3 + d'} labR={f < sl ? 'v' : '3 − d'} inL={f < L(scene, 1, 0.1) ? '9' : undefined} inR={f < L(scene, 1, 0.1) ? '9' : undefined} ghost={ease(f, L(scene, 1, 0.5), 10)} dArrow={ease(f, L(scene, 1, 0.8), 10)} />
      </Svg>
      {PIN(scene)}
      <Chip x={780} y={150} color={C.violet} size={56} start={L(scene, 0, 0.6)} end={L(scene, 1, 0.2)} solid>area = 18</Chip>
      <TexAt x={780} y={250} w={1100} align="left" size={56} start={L(scene, 2, 0.1)} end={L(scene, 2, 0.7)} tex={`(${col(U, '3+d')})^2=9${col(C.red, '+6d')}+d^2`} />
      <TexAt x={780} y={370} w={1100} align="left" size={56} start={L(scene, 2, 0.35)} end={L(scene, 2, 0.8)} tex={`(${col(V, '3-d')})^2=9${col(C.red, '-6d')}+d^2`} />
      <TexAt x={780} y={250} w={1100} align="left" size={56} start={L(scene, 2, 0.7)} tex={`(${col(U, '3+d')})^2=9\\cancel{+6d}+d^2`} />
      <TexAt x={780} y={370} w={1100} align="left" size={56} start={L(scene, 2, 0.8)} tex={`(${col(V, '3-d')})^2=9\\cancel{-6d}+d^2`} />
      <TexAt x={780} y={510} w={1000} align="left" size={64} start={L(scene, 3, 0.35)} tex={`\\text{area}=18+2${col(D, 'd')}^2`} />
      <TexAt x={780} y={630} w={1000} align="left" size={60} start={L(scene, 4, 0.1)} tex={`${col(K, 'k-1')}=18+2${col(D, 'd')}^2`} />
      <div style={{ position: 'absolute', left: 770, top: 745, border: `6px solid ${C.green}`, borderRadius: 20, padding: '4px 30px', opacity: win(f, L(scene, 4, 0.5)), background: 'rgba(33,196,93,0.1)' }}>
        <Tex tex={`${col(K, 'k')}=19+2${col(D, 'd')}^2`} size={68} />
      </div>
    </>
  );
};

// ============================================================ sol1-count
const ROW = (d: string, k: string, n: string) => `${col(D, 'd')}=${d}\\ \\to\\ ${col(K, 'k')}=${k}\\ \\to\\ ${n}`;
export const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const d = kf(f, [
    [0, 1.2], [t(0, 0.1), 0], [t(1, 0.1), 0], [t(1, 0.4), 1.2], [t(1, 0.45), 1.2], [t(1, 0.8), -1.2], [t(2, 0.05), -1.2], [t(2, 0.3), 1], [t(3, 0.1), 1], [t(3, 0.7), 3], [t(5, 0.05), 3], [t(5, 0.3), 0], [t(5, 0.4), 0], [t(5, 0.9), 3],
  ]);
  const thumbs = win(f, t(1, 0.45), t(2, 0.0));
  const mirror = win(f, t(3, 0.75), t(5, 0.0));
  const nl = ease(f, t(6, 0.1), 14);
  const NX = (n: number) => 800 + 52 * (n - 18);
  return (
    <>
      <Svg>
        <Garden d={d} />
        {/* mini gardens for "right" and "left" */}
        <g opacity={thumbs}>
          <Garden d={1.2} s={36} x0={800} wallY={640} />
          <Garden d={-1.2} s={36} x0={1150} wallY={640} />
        </g>
        <g opacity={mirror}><Garden d={-3} s={36} x0={1450} wallY={830} /></g>
        <g opacity={nl}>
          <line x1={NX(18)} y1={330} x2={NX(38)} y2={330} stroke={C.ink} strokeWidth={6} />
          <circle cx={NX(19)} cy={330} r={13} fill="#fff" stroke={C.ink} strokeWidth={5} />
          {range(18).map((i) => <circle key={i} cx={NX(20 + i)} cy={330} r={13} fill={i === 0 || i === 17 ? K : C.ink} />)}
          <text x={NX(19)} y={405} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink}>19</text>
          <text x={NX(20)} y={275} textAnchor="middle" fontSize={50} fontWeight={900} fill={K}>20</text>
          <text x={NX(37)} y={275} textAnchor="middle" fontSize={50} fontWeight={900} fill={K}>37</text>
        </g>
      </Svg>
      <Lbl x={1400} y={850} w={320} size={40} color={C.muted} start={t(3, 0.75)} end={t(5, 0.0)}>all the way left</Lbl>
      {PIN(scene)}
      <TexAt x={780} y={110} w={1100} align="left" size={56} start={t(0, 0.35)} end={t(6, 0)} tex={ROW('0', '19', '1\\text{ solution}')} />
      <Lbl x={800} y={672} w={300} size={44} color={C.muted} start={t(1, 0.5)} end={t(2, 0)}>right</Lbl>
      <Lbl x={1150} y={672} w={300} size={44} color={C.muted} start={t(1, 0.8)} end={t(2, 0)}>left</Lbl>
      <Chip x={800} y={745} color={C.primary} size={46} start={t(1, 0.85)} end={t(2, 0)}>same area → 2 solutions</Chip>
      <TexAt x={780} y={215} w={1100} align="left" size={56} start={t(2, 0.15)} end={t(6, 0)} tex={ROW('1', '21', '2\\text{ solutions}')} />
      <TexAt x={780} y={440} w={1100} align="left" size={50} start={t(2, 0.55)} end={t(3, 0.0)} tex={`x=17:\\ \\sqrt{16}+\\sqrt{4}=4+2`} />
      <TexAt x={780} y={525} w={1100} align="left" size={50} start={t(2, 0.75)} end={t(3, 0.0)} tex={`x=5:\\ \\sqrt{4}+\\sqrt{16}=2+4`} />
      <Chip x={1450} y={500} color={D} size={48} start={t(3, 0.55)} end={t(4, 0.0)}>d ≤ 3</Chip>
      <TexAt x={780} y={440} w={800} align="left" size={56} start={t(4, 0.15)} end={t(6, 0)} tex={'\\sqrt{0}=0\\ \\checkmark'} />
      <TexAt x={780} y={525} w={1100} align="left" size={56} start={t(4, 0.55)} end={t(6, 0)} tex={`${col(K, 'k')}=19+2\\cdot 9=37`} />
      <TexAt x={780} y={320} w={1100} align="left" size={56} start={t(4, 0.85)} end={t(6, 0)} tex={ROW('3', '37', '2\\text{ solutions}')} />
      <Chip x={1400} y={650} color={D} size={48} start={t(5, 0.45)} end={t(6, 0.0)}>{'0 < d ≤ 3'}</Chip>
      <Answer x={1580} y={680} value="C" start={L(scene, 6, 1)} chime={CHIME} />
      <TexAt x={780} y={470} w={700} align="left" size={56} start={t(6, 0.55)} tex={'37-19=18'} />
      <Lbl x={1250} y={475} w={400} size={50} color={C.green} start={t(6, 0.85)}>C · 18</Lbl>
    </>
  );
};
void [NEVER, EQ];
