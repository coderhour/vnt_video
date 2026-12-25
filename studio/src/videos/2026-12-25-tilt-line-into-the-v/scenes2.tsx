import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { aX, ALine, Axes, Card, Chip, CHIME, Dot, G1, G2, GeoCtx, HitDots, Lbl, LineA, NEVER, OpenC, PL, Pin, Seg, Svg, TexAt, TICK, Vee, win } from './parts';

const L = at;

// ============================================================ sol2
const MX = (a: number) => 1560 + 150 * a;
const TP = (x: number, y: number): [number, number] => [1400 + 38 * (x + 3), 310 - 31 * y];
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const mini = ease(f, l(1, 0.1), 10);
  const lit = (on: boolean) => (on || f >= l(11) ? 1 : 0.3); // dim the arm the current case doesn't use
  const R1 = 520, R2 = 640, AY = 750;
  const bar = (a: number, b: number, y: number, col: string, from: number, o = 1) => (
    <rect x={MX(a)} y={y - 15} width={(MX(b) - MX(a)) * ease(f, from, 16)} height={30} rx={8} fill={col} opacity={o} />
  );
  const [c, d, e0] = [TP(-3, 6), TP(3, 0), TP(8.5, 5.5)];
  const T = (i: number, y: number, tex: string, s: number, en: number, size = 56, color: string = C.ink) => <TexAt x={60} y={y} w={850} align="left" size={size} color={color} start={l(i, s)} end={en} tex={tex} />;
  return (
    <>
      <Svg>
        <rect x={1380} y={90} width={480} height={240} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} opacity={mini} />
        <g opacity={mini} strokeLinecap="round" strokeWidth={9} fill="none">
          <polyline points={`${c.join(',')} ${d.join(',')}`} stroke={C.amber} opacity={lit(f >= l(6))} />
          <polyline points={`${d.join(',')} ${e0.join(',')}`} stroke={C.primary} opacity={lit(f < l(6))} />
        </g>
        <line x1={MX(-3) - 20} y1={AY} x2={MX(2) + 30} y2={AY} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        {[-3, -2, -1, 0, 1, 2].map((k) => (
          <g key={k}>
            <line x1={MX(k)} y1={AY - 10} x2={MX(k)} y2={AY + 10} stroke={C.muted} strokeWidth={4} />
            <text x={MX(k)} y={AY + 52} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.muted}>{k}</text>
          </g>
        ))}
        <rect x={MX(-1 / 3)} y={R1 - 36} width={MX(1) - MX(-1 / 3)} height={R2 - R1 + 72} rx={10} fill={C.green} opacity={0.2 * ease(f, l(11, 0.1), 14)} />
        {bar(-1 / 3, 1, R1, C.violet, l(5, 0.4))}
        <circle cx={MX(-1 / 3)} cy={R1} r={14} fill={C.violet} opacity={ease(f, l(5, 0.4), 8)} stroke="#fff" strokeWidth={3} />
        <OpenC x={MX(1)} y={R1} o={ease(f, l(5, 0.6), 8)} />
        {bar(-1 / 3, 2, R2, C.blue, l(9, 0.4))}
        <path d={`M ${MX(2) - 4} ${R2 - 26} l 30 26 l -30 26 z`} fill={C.blue} opacity={ease(f, l(9, 0.6), 8)} />
        {bar(-3, -1, R2, C.amber, l(10, 0.5))}
        <path d={`M ${MX(-3) + 4} ${R2 - 26} l -30 26 l 30 26 z`} fill={C.amber} opacity={ease(f, l(10, 0.6), 8)} />
        <OpenC x={MX(-1 / 3)} y={R2} o={ease(f, l(9, 0.6), 8)} />
        <OpenC x={MX(-1)} y={R2} o={ease(f, l(10, 0.7), 8)} color={C.amber} />
        <OpenC x={MX(-1 / 3)} y={R1} o={ease(f, l(11, 0.2), 8)} color={C.green} />
        <OpenC x={MX(1)} y={R1} o={ease(f, l(11, 0.2), 8)} color={C.green} />
      </Svg>
      {/* case 1 */}
      <Chip x={60} y={122} color={C.primary} size={50} start={l(0, 0.1)} end={l(6, 0)}>x ≥ 3</Chip>
      <Chip x={330} y={122} color={C.amber} size={50} start={l(0, 0.4)} end={l(6, 0)}>x &lt; 3</Chip>
      <Chip x={60} y={122} color={C.amber} solid size={50} start={l(6, 0.05)} end={l(11, 0)}>case 2: x &lt; 3</Chip>
      {T(1, 214, 'x-3=ax+1', 0.1, l(2, 0))}
      {T(2, 214, 'x-ax=4', 0.05, l(2, 0.35), 64)}
      {T(2, 214, '(1-a)x=4', 0.35, l(2, 0.65), 64)}
      {T(2, 214, 'x=\\dfrac{4}{1-a}', 0.65, l(3, 0), 64)}
      <Lbl x={60} y={392} w={800} size={44} color={C.muted} start={l(2, 0.75)} end={l(3, 0)}>a = 1: 0 = 4, no solution</Lbl>
      {T(3, 214, 'x=\\dfrac{4}{1-a}\\ge3', 0.2, l(6, 0), 64)}
      {T(4, 400, '0<1-a\\le\\dfrac43', 0.1, l(6, 0), 60)}
      <TexAt x={540} y={410} w={400} align="left" size={52} color={C.muted} start={l(4, 0.45)} end={l(5, 0)} tex={'4\\div\\dfrac43=3'} />
      {T(5, 580, '-\\dfrac13\\le a<1', 0.15, l(6, 0), 64, C.violet)}
      {/* case 2 */}
      {T(6, 214, '|x-3|=3-x', 0.1, l(7, 0))}
      {T(7, 214, '3-x=ax+1', 0.05, l(7, 0.35), 64)}
      {T(7, 214, '2=(1+a)x', 0.35, l(7, 0.65), 64)}
      {T(7, 214, 'x=\\dfrac{2}{1+a}', 0.65, l(8, 0), 64)}
      <Lbl x={60} y={392} w={800} size={44} color={C.muted} start={l(7, 0.75)} end={l(8, 0)}>a = −1: 2 = 0, no solution</Lbl>
      {T(8, 214, '1+a>0:\\ \\dfrac{2}{1+a}<3', 0.1, l(11, 0), 60)}
      {T(8, 400, '1+a>\\dfrac23', 0.45, l(11, 0), 60)}
      <TexAt x={500} y={410} w={400} align="left" size={52} color={C.muted} start={l(8, 0.7)} end={l(9, 0)} tex={'2\\div\\dfrac23=3'} />
      {T(9, 580, 'a>-\\dfrac13', 0.15, l(11, 0), 64, C.blue)}
      <TexAt x={60} y={745} w={640} align="left" size={50} start={l(10, 0.1)} end={l(11, 0)} tex={'1+a<0:\\ x<0<3\\ \\checkmark'} />
      <TexAt x={720} y={745} w={200} align="left" size={56} color={C.amber} start={l(10, 0.4)} end={l(11, 0)} tex={'a<-1'} />
      {T(11, 214, '-\\dfrac13<a<1', 0.1, NEVER, 64, C.green)}
      {T(11, 400, '1-\\left(-\\dfrac13\\right)=\\dfrac43\\ \\checkmark', 0.5, NEVER, 56, C.green)}
      <Lbl x={MX(-3)} y={R1 - 62} w={600} size={36} color={C.muted} start={l(5, 0.3)}>case 1</Lbl>
      <Lbl x={MX(-3)} y={R2 - 62} w={600} size={36} color={C.muted} start={l(9, 0.3)}>case 2</Lbl>
      <Chip x={60} y={580} color={C.primary} size={50} start={l(12, 0.1)}>can draw it → tilt</Chip>
      <Chip x={60} y={690} color={C.violet} size={50} start={l(12, 0.45)}>want proof → cases</Chip>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ letter: string; tex: string; note?: React.ReactNode; t: number; end?: number }> = ({ letter, tex, note, t, end }) => {
  const f = useCurrentFrame();
  const o = win(f, t, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 940, top: 110, width: 940, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.red}`, borderRadius: 24, padding: '20px 30px', opacity: o, ...fadeUp(f, t) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: '50%', width: 62, height: 62, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 900 }}>{letter}</div>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={56} /></div>
      </div>
      {note && <div style={{ marginTop: 14, fontSize: 46, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>{note}</div>}
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const y = 560;
  return (
    <>
      <Svg>
        <Axes /><Vee /><Pin />
        <LineA a={-1 / 3} color={C.green} dash w={6} o={0.9} />
        <LineA a={1} color={C.green} dash w={6} o={0.9} />
        <LineA a={-2 / 3} color={C.red} o={win(f, l(2, 0.15), l(3, 0))} />
        <LineA a={2} color={C.red} o={win(f, l(3, 0.15), l(4, 0))} />
        <HitDots a={2} color={C.red} o={win(f, l(3, 0.5), l(4, 0))} />
        <LineA a={7 / 3} color={C.red} o={win(f, l(4, 0.15))} />
        <HitDots a={7 / 3} color={C.red} o={win(f, l(4, 0.5))} />
        <ALine y={y} lo={-0.7} hi={1.3}>
          <OpenC x={aX(-1 / 3)} y={y} o={win(f, l(1, 0.1), l(2, 0))} />
          <OpenC x={aX(1)} y={y} o={win(f, l(1, 0.1), l(2, 0))} />
          <path d={`M ${aX(0)} ${y - 40} v -24 h ${aX(1) - aX(0)} v 24`} fill="none" stroke={C.red} strokeWidth={5} opacity={win(f, l(1, 0.4), l(2, 0))} />
        </ALine>
      </Svg>
      <TrapCard letter="A" tex={'1-\\dfrac13=\\dfrac23'} note="dropped the minus sign of p" t={l(0, 0.3)} end={l(1, 0)} />
      <TexAt x={aX(0.5)} y={y - 170} w={300} size={52} color={C.red} start={l(1, 0.45)} end={l(2, 0)} tex={'0\\ \\text{to}\\ 1=1'} />
      <TexAt x={aX(-1 / 3)} y={y + 70} w={300} size={52} color={C.violet} start={l(1, 0.2)} end={l(2, 0)} tex={'p<0'} />
      <Chip x={1000} y={260} color={C.red} solid size={56} start={l(1, 0.6)} end={l(2, 0)}>gap &gt; 1</Chip>
      <TrapCard letter="C" tex={'1-\\left(-\\dfrac23\\right)=\\dfrac53'} note="0 hits at slope −2/3" t={l(2, 0.15)} end={l(3, 0)} />
      <TrapCard letter="D" tex={'2-\\left(-\\dfrac13\\right)=\\dfrac73'} note="1 hit at slope 2" t={l(3, 0.15)} end={l(4, 0)} />
      <TrapCard letter="E" tex={'\\dfrac73-\\left(-\\dfrac13\\right)=\\dfrac83'} note="1 hit at slope 7/3" t={l(4, 0.15)} />
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ y: number; size: number }> = ({ y, size }) => (
  <div style={{ position: 'absolute', left: 920, top: y, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div><Tex tex={'|2x-8|=ax+2'} size={size} /></div>
    <div>has exactly two real solutions when <span style={{ whiteSpace: 'nowrap' }}><Tex tex="p<a<q" size={size} />.</span></div>
    <div>What is <Tex tex="q-p" size={size} />?</div>
  </div>
);
const VAxes: React.FC = () => <GeoCtx.Provider value={G2}><Svg><Axes /></Svg></GeoCtx.Provider>;
export const Variant: SceneComponent = () => (
  <>
    <VAxes />
    <VCard y={110} size={52} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VAxes />
    <VCard y={96} size={40} />
    <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
  </>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const mk = l(3, 1);
  const arms = ease(f, l(0, 0.55), 30);
  return (
    <>
      <GeoCtx.Provider value={G2}>
        <Svg>
          <Axes />
          <Vee tl={arms} tr={arms} />
          <Dot x={4} y={0} color={C.primary} r={13} o={ease(f, l(0, 0.35), 8)} />
          <Pin o={win(f, l(1, 0.05))} drop={ease(f, l(1, 0.05), 18)} />
          <Seg a={[0, 2]} b={[4, 2]} dash color={C.muted} w={5} o={win(f, l(1, 0.35), l(2, 0))} />
          <Seg a={[4, 2]} b={[4, 0]} dash color={C.muted} w={5} o={win(f, l(1, 0.45), l(2, 0))} />
          <LineA a={-1 / 2} o={win(f, l(1, 0.3), l(2, 0))} />
          <Seg a={[4, 0]} b={[5, 0]} color={C.amber} w={7} o={win(f, l(2, 0.1))} />
          <Seg a={[5, 0]} b={[5, 2]} color={C.amber} w={7} o={win(f, l(2, 0.15))} />
          <LineA a={2} o={win(f, l(2, 0.35))} />
        </Svg>
        <PL at={[-0.7, 3.8]} start={l(2, 0.5)} color={C.violet} size={56} w={80}>∥</PL>
        <PL at={[6.5, 4.0]} start={l(2, 0.5)} color={C.amber} size={56} w={80}>∥</PL>
      </GeoCtx.Provider>
      <TexAt x={1000} y={110} w={880} align="left" size={64} start={l(0, 0.2)} tex={'2x-8=0,\\ x=4'} />
      <TexAt x={1000} y={230} w={880} align="left" size={60} start={l(0, 0.6)} end={l(1, 0)} tex={'\\text{corner }(4,0)'} />
      <Lbl x={1000} y={230} w={880} size={50} color={C.muted} start={l(1, 0.35)} end={l(2, 0)}>from the pin: 4 right, 2 down</Lbl>
      <TexAt x={1000} y={300} w={880} align="left" size={64} color={C.violet} start={l(1, 0.6)} tex={'p=-\\dfrac24=-\\dfrac12'} />
      <Lbl x={1000} y={550} w={880} size={50} color={C.amber} start={l(2, 0.15)} end={l(3, 0)}>right arm: 1 right, 2 up</Lbl>
      <TexAt x={1000} y={450} w={880} align="left" size={72} color={C.violet} start={l(2, 0.45)} tex={'q=2'} />
      <TexAt x={1000} y={600} w={880} align="left" size={64} color={C.green} start={l(3, 0.3)} tex={'2-\\left(-\\dfrac12\\right)=\\dfrac52'} />
      <Answer x={1700} y={340} value="5/2" start={mk} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pin = G1.P(0, 1);
  const R = G1.P(12, -3), RU = G1.P(12, 13), LD = G1.P(-4, -3), LU = G1.P(-4, 1 + 4 / 3);
  const p1 = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - L(scene, 0, 0.1)) / 50)) * Math.PI));
  const p2 = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - L(scene, 0, 0.55)) / 50)) * Math.PI));
  return (
    <>
      <Svg>
        <clipPath id="rclip"><rect x={G1.P(-3, 6)[0]} y={G1.P(-3, 6)[1]} width={G1.P(8.5, 0)[0] - G1.P(-3, 6)[0]} height={G1.P(0, -1.5)[1] - G1.P(0, 6)[1]} /></clipPath>
        <Axes />
        <g clipPath="url(#rclip)" opacity={0.18}>
          <path d={`M ${pin.join(',')} L ${R.join(',')} L ${RU.join(',')} Z`} fill={C.green} />
          <path d={`M ${pin.join(',')} L ${LU.join(',')} L ${LD.join(',')} Z`} fill={C.green} />
        </g>
        <Vee /><Pin />
        <LineA a={-1 / 3} color={C.green} w={7 + 6 * p1} dash />
        <LineA a={1} color={C.green} w={7 + 6 * p2} dash />
      </Svg>
      <Card x={940} y={130} w={940} start={L(scene, 0, 0.1)} border={C.violet} size={50}>one end: aim at the corner</Card>
      <Card x={940} y={290} w={940} start={L(scene, 0, 0.55)} border={C.green} size={50}>other end: parallel to an arm  ∥</Card>
      <Chip x={940} y={500} color={C.primary} size={52} start={L(scene, 1, 0.2)}>x ≥ 3 ? ✓</Chip>
      <Chip x={1330} y={500} color={C.amber} size={52} start={L(scene, 1, 0.4)}>x &lt; 3 ? ✓</Chip>
      <Lbl x={940} y={620} w={940} size={46} color={C.muted} start={L(scene, 1, 0.6)}>cases: check each x fits its own case</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
void [NEVER];
