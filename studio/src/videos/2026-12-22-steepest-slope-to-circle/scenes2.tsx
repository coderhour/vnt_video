import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Axes, Card, CHIME, Chip, Circ, Dt, K1, K2, Lb, Ln, LP, NEVER, P, RA, RED, Sg, Svg, T1, T2, TICK, TexAt, VIO, win } from './parts';

const L = at;
const GRN = C.green;

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const e7 = L(scene, 7, 0);
  const cT = L(scene, 1, 0.3);
  return (
    <>
      <Svg>
        <Axes />
        <Circ />
        <Ln k={K1} t0={-100} color={GRN} w={9} />
        <Sg a={[3, 4]} b={T1} t0={cT} color={C.ink} w={6} />
        <RA at={T1} a={[3, 4]} b={[0, 0]} t0={cT + 14} />
        <Dt x={T1[0]} y={T1[1]} t0={-100} color={C.ink} r={9} />
      </Svg>
      <LP at={[2, 4.22]} dx={-14} dy={-76} start={cT + 8} size={52}>2</LP>
      <LP at={T1} dx={18} dy={-60} start={cT + 10} size={46}>T</LP>
      <Card x={900} y={95} w={980} start={L(scene, 0, 0.3)} end={e7} size={46} border={VIO}>Distance from C to the line = radius</Card>
      <TexAt y={195} start={L(scene, 2, 0.35)} end={e7} size={44} color={C.muted} tex={'d=\\dfrac{|Ap+Bq+C|}{\\sqrt{A^2+B^2}}'} />
      <TexAt y={310} start={L(scene, 2, 0.7)} end={e7} size={52} tex={'\\text{line: }kx-y=0'} />
      <TexAt y={390} start={L(scene, 3, 0.35)} end={L(scene, 4, 0.05)} size={58} tex={'d=\\dfrac{|3k-4|}{\\sqrt{k^2+1}}'} />
      <TexAt y={390} start={L(scene, 4, 0.05)} end={e7} size={58} tex={'d=\\dfrac{|3k-4|}{\\sqrt{k^2+1}}=2'} />
      <TexAt y={545} start={L(scene, 4, 0.6)} end={e7} size={58} tex={'(3k-4)^2=4(k^2+1)'} />
      <TexAt y={630} start={L(scene, 5, 0.4)} end={e7} size={58} tex={'9k^2-24k+16=4k^2+4'} />
      <TexAt y={715} start={L(scene, 6, 0.2)} end={e7} size={58} tex={'5k^2-24k+12=0'} />
      <Chip x={1660} y={722} start={L(scene, 6, 0.5)} end={e7} color={GRN} solid>same!</Chip>
      <Lb x={900} y={797} start={L(scene, 6, 0.6)} end={e7} size={36} color={C.muted} bg={false}>same as the boxed row in Solution 1</Lb>
      <Card x={900} y={250} w={980} start={L(scene, 7, 0.25)} size={50} border={VIO}>Know the distance formula → this way</Card>
      <Card x={900} y={430} w={980} start={L(scene, 7, 0.6)} size={50} border={C.primary}>Don't know it → use the discriminant</Card>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ start: number; end?: number; letter: string; tex: string; color?: string }> = ({ start, end, letter, tex, color = RED }) => (
  <Card x={900} y={120} w={980} start={start} end={end} border={color} size={50}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <span style={{ background: color, color: '#fff', borderRadius: '50%', width: 74, height: 74, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, flex: 'none' }}>{letter}</span>
      <Tex tex={tex} size={60} />
    </div>
  </Card>
);

const Inset: React.FC<{ t0: number; t1?: number }> = ({ t0, t1 = NEVER }) => {
  const f = useCurrentFrame();
  const o = win(f, t0, t1);
  if (o <= 0) return null;
  const X = (x: number) => 80 + 1000 * (x - 0.95);
  const Y = (y: number) => 660 - 1000 * (y - 3.88);
  const arc = Array.from({ length: 31 }, (_, i) => {
    const y = 3.88 + (0.66 * i) / 30;
    const x = 3 - Math.sqrt(4 - (y - 4) ** 2);
    return `${i ? 'L' : 'M'} ${X(x)} ${Y(y)}`;
  }).join(' ');
  const line = (k: number) => `M ${X(3.88 / k)} ${Y(3.88)} L ${X(4.54 / k)} ${Y(4.54)}`;
  return (
    <div style={{ position: 'absolute', left: 1330, top: 120, width: 520, height: 700, opacity: o, background: '#fff', borderRadius: 28, border: `5px solid ${C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', overflow: 'hidden' }}>
      <svg width={520} height={700} viewBox="0 0 520 700">
        <path d={arc} stroke={C.primary} strokeWidth={8} fill="none" />
        <path d={line(4)} stroke={RED} strokeWidth={6} fill="none" />
        <path d={line(K1)} stroke={GRN} strokeWidth={6} fill="none" />
        <circle cx={X(1)} cy={Y(4)} r={11} fill={RED} stroke="#fff" strokeWidth={3} />
        <circle cx={X(T1[0])} cy={Y(T1[1])} r={11} fill={C.ink} stroke="#fff" strokeWidth={3} />
        <text x={X(1) + 26} y={Y(4) + 14} fontSize={50} fontWeight={800} fill={RED}>L</text>
        <text x={X(T1[0]) + 26} y={Y(T1[1]) + 14} fontSize={50} fontWeight={800} fill={C.ink}>T</text>
        <text x={500} y={52} textAnchor="end" fontSize={36} fontWeight={800} fill={C.muted}>zoom in</text>
      </svg>
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const s = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => L(scene, i, 0));
  const k6 = L(scene, 7, 0.1);
  return (
    <>
      <Svg>
        <Axes />
        <Circ />
        {/* B: the center */}
        <Ln k={4 / 3} t0={s[1] + 20} t1={s[2]} color={RED} w={6} />
        <Dt x={3} y={4} t0={s[1] + 10} t1={s[2]} color={RED} r={11} ring />
        {/* C: top point + L beside it */}
        <Ln k={2} t0={s[2] + 20} t1={s[4]} color={RED} w={6} />
        <Dt x={3} y={6} t0={s[2] + 10} t1={s[4]} color={RED} r={11} ring />
        {/* D and the L line (stays faint through the zoom) */}
        <Ln k={4} t0={L(scene, 3, 0.1)} t1={s[6]} ghost={0} color={RED} w={6} />
        <Dt x={1} y={4} t0={L(scene, 3, 0.1)} t1={s[6]} color={RED} r={11} ring />
        {/* T and the steep tangent for the zoom */}
        <Ln k={K1} t0={s[5] + 10} t1={s[6]} color={GRN} w={7} />
        <Dt x={T1[0]} y={T1[1]} t0={s[5] + 6} t1={s[6]} color={C.ink} r={8} />
        {/* A: the shallow tangent; both tangents at the end */}
        <Ln k={K2} t0={s[6] + 20} color={RED} w={7} />
        <Dt x={T2[0]} y={T2[1]} t0={s[6] + 10} color={RED} r={11} ring />
        <Ln k={K1} t0={k6} color={GRN} w={8} />
      </Svg>
      <Card x={900} y={130} w={980} start={s[0] + 20} end={s[1]} size={52}>Each wrong choice comes from a tempting point.</Card>

      <TrapCard start={s[1] + 5} end={s[2]} letter="B" tex={'\\dfrac43\\approx 1.33'} />
      <Chip x={900} y={340} start={s[1] + 40} end={s[2]} color={RED}>the center: not on the circle</Chip>
      <LP at={[3, 4]} dx={16} dy={12} start={s[1] + 30} end={s[2]} size={40}>center</LP>

      <TrapCard start={s[2] + 5} end={s[4]} letter="C" tex={'\\dfrac63=2'} />
      <TexAt y={340} start={L(scene, 3, 0.2)} end={s[4]} size={60} color={RED} tex={'L:\\ \\dfrac41=4'} />
      <Chip x={900} y={500} start={L(scene, 3, 0.5)} end={s[4]} color={RED}>already bigger!</Chip>
      <LP at={[3, 6]} dx={18} dy={-58} start={s[2] + 20} end={s[4]} size={44}>(3, 6)</LP>

      <TrapCard start={s[4] + 5} end={s[5]} letter="D" tex={'\\dfrac41=4'} />
      <LP at={[1, 4]} dx={-16} dy={-72} align="right" start={s[4] + 20} end={s[6]} size={44} color={RED}>L (1, 4)</LP>

      <Inset t0={s[5] + 8} t1={s[6]} />
      <TexAt x={900} y={320} w={400} start={s[5] + 20} end={s[6]} size={92} color={GRN} tex={'4.23>4'} />
      <Lb x={900} y={470} start={s[5] + 30} end={s[6]} size={36} color={C.muted} bg={false}>T is a little higher,</Lb>
      <Lb x={900} y={520} start={s[5] + 30} end={s[6]} size={36} color={C.muted} bg={false}>only a little to the right</Lb>

      <TrapCard start={s[6] + 5} end={k6} letter="A" tex={'\\dfrac{12-2\\sqrt{21}}{5}\\approx 0.57'} />
      <Chip x={900} y={340} start={s[6] + 40} end={k6} color={RED}>the other root</Chip>

      <Card x={900} y={140} w={980} start={k6 + 6} size={52} border={RED}>smallest y/x = A</Card>
      <Card x={900} y={280} w={980} start={k6 + 14} size={52} border={GRN}>largest y/x = E</Card>
      <Lb x={806} y={565} align="right" start={k6 + 10} size={40} color={RED}>smallest</Lb>
      <Lb x={425} y={150} start={k6 + 18} size={46} color={GRN}>largest</Lb>
    </>
  );
};

// ============================================================ variant
const VFig: React.FC<{ extra?: React.ReactNode }> = ({ extra }) => (
  <Svg>
    <Axes />
    <Circ cx={4} cy={2} />
    <Dt x={4} y={0} t0={-100} color={C.muted} r={9} />
    {extra}
  </Svg>
);

export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VFig />
    <LP at={[4, 2]} dx={-16} dy={-62} align="right" start={L(scene, 1, 0.5)} size={42}>C (4, 2)</LP>
    <Card x={900} y={120} w={980} start={L(scene, 0, 0.2)} size={52}>Your turn! Same idea, new circle.</Card>
    <Card x={900} y={290} w={980} start={L(scene, 1, 0.3)} size={50}>
      <Tex tex={'(x-4)^2+(y-2)^2=4'} size={64} />
    </Card>
    <Card x={900} y={460} w={980} start={L(scene, 2, 0.2)} size={50}>Largest possible value of y/x?</Card>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VFig />
    <Card x={900} y={100} w={980} start={0} size={42}>
      <div><Tex tex={'(x-4)^2+(y-2)^2=4'} size={56} /></div>
      <div>Largest possible value of y/x?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const k3 = L(scene, 3, 0.3);
  const ans = L(scene, 4, 0.88);
  return (
    <>
      <VFig
        extra={
          <>
            <Sg a={[0, 0]} b={[6.2, 0]} t0={k3} color={GRN} w={9} />
            <Dt x={4} y={0} t0={k3 + 8} color={GRN} r={11} ring />
            <Ln k={4 / 3} t0={k3 + 20} color={VIO} w={8} />
            <Ln k={4 / 3} t0={ans - 20} color={GRN} w={10} />
            <Dt x={2.4} y={3.2} t0={k3 + 40} color={C.ink} r={10} />
          </>
        }
      />
      <LP at={[5.5, 0]} dx={0} dy={-64} align="center" start={k3 + 12} size={44} color={GRN}>k = 0</LP>
      <LP at={[2.4, 3.2]} dx={24} dy={10} start={k3 + 44} size={40}>(2.4, 3.2)</LP>
      <LP at={[4.875, 6.5]} dx={-20} dy={-34} align="right" start={k3 + 30} size={44} color={VIO}>k = 4/3</LP>
      <TexAt y={95} start={L(scene, 0, 0.35)} size={58} tex={'\\dfrac{|4k-2|}{\\sqrt{k^2+1}}=2'} />
      <TexAt y={270} start={L(scene, 1, 0.3)} size={54} tex={'(4k-2)^2=4(k^2+1)'} />
      <TexAt y={365} start={L(scene, 1, 0.65)} size={54} tex={'16k^2-16k+4=4k^2+4'} />
      <TexAt y={470} start={L(scene, 2, 0.35)} size={54} tex={'12k^2-16k=0'} />
      <TexAt y={560} start={L(scene, 2, 0.65)} size={54} tex={'4k(3k-4)=0'} />
      <TexAt y={650} start={L(scene, 3, 0.4)} size={60} tex={'k=0\\quad\\text{or}\\quad k=\\dfrac43'} />
      <Answer x={1700} y={600} value="4/3" start={ans} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Axes />
      <Circ />
      <Ln k={K1} t0={L(scene, 1, 0.2)} color={GRN} w={9} />
      <Sg a={[3, 4]} b={T1} t0={L(scene, 1, 0.5)} color={C.ink} w={6} />
      <RA at={T1} a={[3, 4]} b={[0, 0]} t0={L(scene, 1, 0.7)} />
      <Dt x={T1[0]} y={T1[1]} t0={L(scene, 1, 0.4)} color={C.ink} r={9} />
      <Ln k={2} t0={L(scene, 0, 0.3)} t1={L(scene, 1, 0.1)} color={VIO} w={7} />
      <Dt x={3} y={6} t0={L(scene, 0, 0.4)} t1={L(scene, 1, 0.1)} color={VIO} r={10} />
    </Svg>
    <TexAt y={150} start={L(scene, 0, 0.25)} size={68} tex={'\\dfrac{y}{x}=\\text{slope from the origin}'} />
    <Card x={900} y={360} w={980} start={L(scene, 1, 0.2)} size={52} border={GRN}>
      <div>steepest = tangent</div>
      <Tex tex={'\\text{distance}(C,\\ \\text{line})=r'} size={62} />
    </Card>
    <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
  </>
);
void [ease, P, K2, T2, Chip];
