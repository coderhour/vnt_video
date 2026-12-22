import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { Axes, Card, CH, Choices5, Chip, Circ, CHIME, Dt, EP, K1, K2, Lb, Ln, LP, NEVER, RA, RED, Sg, Svg, T1, TICK, TexAt, VIO, arcPath, win } from './parts';

const L = at;
const TQ = '\\textcolor{#7b61ff}';

// ============================================================ intro
const Glow: React.FC<{ t0: number }> = ({ t0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, t0, 16);
  if (p <= 0) return null;
  const th = (Math.atan2(EP[1] - 4, EP[0] - 3) * 180) / Math.PI;
  const d = arcPath(180, 180 + (th - 180) * p);
  return (
    <g>
      <path d={d} stroke={C.primary} strokeWidth={30} fill="none" strokeLinecap="round" opacity={0.28} />
      <path d={d} stroke={C.primary} strokeWidth={13} fill="none" strokeLinecap="round" />
    </g>
  );
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = L(scene, 0, 0.12);
  const a1 = L(scene, 1, 0.1);
  return (
    <>
      <Svg>
        <Axes />
        <Circ />
        <Sg a={[0, 0]} b={[1, 4]} t0={a0} color={RED} w={8} />
        <Sg a={[1, 4]} b={EP} t0={a1 + 6} color={RED} w={6} dash="12 10" />
        <Glow t0={a1} />
        <Dt x={1} y={4} t0={a0 + 10} color={RED} r={11} />
        <Dt x={EP[0]} y={EP[1]} t0={a1 + 10} color={RED} r={7} />
      </Svg>
      <Lb x={332} y={368} align="right" start={a0 + 14} color={RED} size={46}>L (1, 4)</Lb>
      <TexAt y={220} start={a0 + 20} size={88} color={RED} tex={'\\dfrac{y}{x}=\\dfrac{4}{1}=4'} />
      <Lb x={900} y={470} start={a1 + 10} color={C.primary} size={68} bg={false}>y/x &gt; 4 here</Lb>
      {f > a1 + 12 && (
        <div style={{ position: 'absolute', left: 285, top: 250, fontSize: 96, fontWeight: 900, color: VIO, transform: `scale(${pop(f, a1 + 12)})`, transformOrigin: '50% 50%' }}>?</div>
      )}
      {f > a1 + 20 && (
        <div style={{ position: 'absolute', left: 1480, top: 400, fontSize: 170, fontWeight: 900, color: VIO, transform: `scale(${pop(f, a1 + 20)})` }}>?</div>
      )}
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q1 = 0;
  void f;
  return (
    <>
      <Svg>
        <Axes />
        <Circ />
        <Sg a={[0, 0]} b={[1, 4]} t0={-100} color={RED} w={8} op={0.5} />
        <Dt x={1} y={4} t0={-100} color={RED} r={11} />
      </Svg>
      <Card x={900} y={100} w={980} start={q1} size={46}>
        <div>Real numbers x and y satisfy</div>
        <div style={{ margin: '4px 0' }}><Tex tex={'(x-3)^2+(y-4)^2=4'} size={64} /></div>
        <div>What is the largest possible value of y/x?</div>
      </Card>
      <Choices5 x={900} y={385} size={46} show={(i) => 24 + 6 * i} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.1);
  return (
    <>
      <Svg>
        <Axes />
        <Circ />
        <Sg a={[0, 0]} b={[1, 4]} t0={-100} color={RED} w={8} op={0.4} />
        <Dt x={1} y={4} t0={-100} color={RED} r={11} />
        <Sg a={[3, 4]} b={[1, 4]} t0={t0 + 10} color={C.ink} w={5} dash="10 8" />
      </Svg>
      <LP at={[2, 4]} dx={-14} dy={-66} start={t0 + 20} size={54}>2</LP>
      <LP at={[3, 4]} dx={12} dy={10} start={L(scene, 1, 0.1)} size={44}>C (3, 4)</LP>
      <TexAt y={110} start={0} size={64} tex={'(x-3)^2+(y-4)^2=4'} />
      <TexAt y={230} start={t0} size={76} tex={'4=2^2'} />
      <TexAt y={350} start={L(scene, 0, 0.5)} size={50} tex={'\\text{distance from }(x,y)\\text{ to }(3,4)=2'} />
      <TexAt y={470} start={L(scene, 1, 0.3)} size={56} tex={'\\text{center }(3,4),\\quad r=2'} />
      <Card x={900} y={620} w={980} start={L(scene, 2, 0.1)} size={50}>
        Goal: the <Mark on={L(scene, 2, 0.45)}>largest y/x</Mark>
      </Card>
      {f < 0 && null}
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Axes />
      <Circ />
    </Svg>
    <Card x={900} y={110} w={980} start={0} size={42}>
      <div>Real numbers x and y satisfy</div>
      <div><Tex tex={'(x-3)^2+(y-4)^2=4'} size={56} /></div>
      <div>Largest possible value of y/x?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-slope
export const SolSlope: SceneComponent = ({ scene }) => {
  const RUN = '#f59f0a';
  const RISE = C.blue;
  return (
    <>
      <Svg>
        <Axes />
        <Circ />
        <Ln k={2} t0={L(scene, 1, 0.2)} color={VIO} w={8} />
        <Dt x={3} y={6} t0={L(scene, 1, 0.5)} color={VIO} r={11} />
        <Sg a={[0, 0]} b={[3, 0]} t0={L(scene, 2, 0.15)} color={RUN} w={9} />
        <Sg a={[3, 0]} b={[3, 6]} t0={L(scene, 2, 0.3)} color={RISE} w={9} />
      </Svg>
      <LP at={[3, 6]} dx={18} dy={-58} start={L(scene, 1, 0.55)} size={46}>(3, 6)</LP>
      <LP at={[1.5, 0]} dx={0} dy={-66} start={L(scene, 2, 0.2)} color="#c07a00" size={46} align="center">run x = 3</LP>
      <LP at={[3, 1]} dx={16} dy={-24} start={L(scene, 2, 0.4)} color={RISE} size={46}>rise y = 6</LP>
      <TexAt y={130} start={L(scene, 0, 0.3)} size={92} tex={'\\dfrac{y}{x}=\\text{slope}'} />
      <TexAt y={330} start={L(scene, 2, 0.5)} size={58} tex={'\\text{slope}=\\dfrac{\\text{rise}}{\\text{run}}=\\dfrac{6}{3}=\\dfrac{y}{x}'} />
      <Card x={900} y={560} w={980} start={L(scene, 3, 0.15)} size={48} border={VIO}>
        The steepest line from O that still touches the circle
      </Card>
    </>
  );
};

// ============================================================ sol1-spin
export const SolSpin: SceneComponent = ({ scene }) => {
  const tang = L(scene, 3, 0.15);
  return (
    <>
      <Svg>
        <Axes />
        <Circ />
        <Ln k={1} t0={L(scene, 0, 0.1)} t1={L(scene, 0, 0.5)} ghost={0.18} color={VIO} />
        <Ln k={2} t0={L(scene, 0, 0.55)} t1={L(scene, 2, 0.05)} ghost={0.18} color={VIO} />
        <Dt x={1.4} y={2.8} t0={L(scene, 1, 0.15)} t1={tang - 4} color={VIO} r={11} />
        <Dt x={3} y={6} t0={L(scene, 1, 0.25)} t1={tang - 4} color={VIO} r={11} />
        <Ln k={5} t0={L(scene, 2, 0.1)} t1={tang - 4} ghost={0} color={RED} />
        <Ln k={K1} t0={tang} color={VIO} w={8} />
        <Sg a={[3, 4]} b={T1} t0={tang + 24} color={C.ink} w={5} dash="10 8" />
        <RA at={T1} a={[3, 4]} b={[0, 0]} t0={tang + 34} />
        <Dt x={T1[0]} y={T1[1]} t0={tang + 16} color={C.ink} r={9} />
      </Svg>
      <LP at={T1} dx={18} dy={-60} start={tang + 30} size={46}>T</LP>
      <Lb x={425} y={150} start={tang + 20} size={46} color={VIO}>k = ?</Lb>
      <Chip x={900} y={140} start={L(scene, 0, 0.1)} end={L(scene, 0, 0.5)} color={VIO}>slope 1</Chip>
      <Chip x={900} y={140} start={L(scene, 0, 0.55)} end={L(scene, 1, 0.3)} color={VIO}>slope 2</Chip>
      <Chip x={900} y={140} start={L(scene, 1, 0.3)} color={VIO}>slope 2: 2 points</Chip>
      <Chip x={900} y={270} start={L(scene, 2, 0.3)} color={RED} solid>slope 5: misses</Chip>
      <Chip x={900} y={400} start={L(scene, 3, 0.5)} color={VIO} solid>tangent: touches once</Chip>
    </>
  );
};

// ============================================================ sol1-sub
export const SolSub: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Axes />
      <Circ />
      <Ln k={K1} t0={-100} color={VIO} w={8} />
      <Dt x={T1[0]} y={T1[1]} t0={-100} color={C.ink} r={9} />
    </Svg>
    <Lb x={425} y={150} start={0} size={46} color={VIO}>k = ?</Lb>
    <TexAt y={115} start={L(scene, 0, 0.25)} size={60} tex={'y=kx'} />
    <TexAt y={205} start={L(scene, 0, 0.55)} size={60} tex={'(x-3)^2+(kx-4)^2=4'} />
    <TexAt y={325} start={L(scene, 1, 0.3)} size={60} tex={'(x-3)^2=x^2-6x+9'} />
    <TexAt y={435} start={L(scene, 2, 0.3)} size={60} tex={'(kx-4)^2=k^2x^2-8kx+16'} />
    <TexAt y={565} start={L(scene, 3, 0.4)} size={54} tex={`${TQ}{(1+k^2)}x^2-\\textcolor{#0cc281}{(6+8k)}x+\\textcolor{#f59f0a}{21}=0`} />
    <TexAt y={680} start={L(scene, 3, 0.65)} size={46} color={C.muted} tex={'9+16-4=21'} />
    <TexAt y={760} start={L(scene, 3, 0.8)} size={50} tex={`${TQ}{a=1+k^2},\\ \\textcolor{#0cc281}{b=-(6+8k)},\\ \\textcolor{#f59f0a}{c=21}`} />
  </>
);

// ============================================================ sol1-disc
const FlipRow: React.FC<{ y: number; t0: number; flip: number }> = ({ y, t0, flip }) => {
  const f = useCurrentFrame();
  const o = win(f, t0);
  if (o <= 0) return null;
  const fl = ease(f, flip, 14);
  return (
    <div style={{ position: 'absolute', left: 900, top: y, opacity: o, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
      <Tex tex={'5k^2-24k+12'} size={60} />
      <span style={{ display: 'inline-block', transform: `scaleX(${1 - 2 * fl})`, color: fl > 0.05 ? RED : C.ink }}><Tex tex={'\\ge'} size={60} color="inherit" /></span>
      <Tex tex={'0'} size={60} />
    </div>
  );
};

export const SolDisc: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Axes />
      <Circ />
      <Ln k={K1} t0={-100} color={VIO} w={8} />
      <Dt x={T1[0]} y={T1[1]} t0={-100} color={C.ink} r={9} />
    </Svg>
    <Lb x={425} y={150} start={0} size={46} color={VIO}>k = ?</Lb>
    <TexAt y={110} start={L(scene, 0, 0.3)} size={56} tex={'\\text{real }x\\iff\\text{line meets circle}'} />
    <TexAt y={210} start={L(scene, 1, 0.35)} size={60} tex={'\\textcolor{#0cc281}{b}^2-4\\,\\textcolor{#7b61ff}{a}\\,\\textcolor{#f59f0a}{c}\\ge 0'} />
    <TexAt y={315} start={L(scene, 2, 0.45)} size={58} tex={'(6+8k)^2-84(1+k^2)\\ge 0'} />
    <TexAt y={398} start={L(scene, 2, 0.7)} size={44} color={C.muted} tex={'4\\cdot 21=84'} />
    <TexAt y={475} start={L(scene, 3, 0.45)} size={58} tex={'-20k^2+96k-48\\ge 0'} />
    <FlipRow y={585} t0={L(scene, 4, 0.2)} flip={L(scene, 4, 0.55)} />
    <Chip x={1560} y={585} start={L(scene, 4, 0.1)} color="#c07a00">÷ (−4)</Chip>
    <div style={{ position: 'absolute', left: 900, top: 705, opacity: win(useCurrentFrame(), L(scene, 5, 0.4)), border: `6px solid ${C.primary}`, background: C.primarySoft, borderRadius: 22, padding: '6px 34px' }}>
      <Tex tex={'5k^2-24k+12\\le 0'} size={66} />
    </div>
  </>
);

// ============================================================ sol1-solve
export const SolSolve: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Axes />
      <Circ />
      <Ln k={K1} t0={-100} color={VIO} w={8} />
      <Ln k={K2} t0={L(scene, 0, 0.3)} color={VIO} w={8} />
      <Dt x={T1[0]} y={T1[1]} t0={-100} color={C.ink} r={9} />
    </Svg>
    <Lb x={425} y={150} start={0} size={46} color={VIO}>k = ?</Lb>
    <Lb x={700} y={440} start={L(scene, 0, 0.5)} size={46} color={VIO}>k = ?</Lb>
    <TexAt y={120} start={L(scene, 0, 0.4)} size={64} tex={'5k^2-24k+12=0'} />
    <TexAt y={250} start={L(scene, 1, 0.4)} size={68} tex={'k=\\dfrac{24\\pm\\sqrt{336}}{10}'} />
    <TexAt y={470} start={L(scene, 2, 0.45)} size={56} tex={'336=16\\cdot 21,\\quad\\sqrt{336}=4\\sqrt{21}'} />
    <TexAt y={600} start={L(scene, 3, 0.45)} size={74} tex={'k=\\dfrac{12\\pm2\\sqrt{21}}{5}'} />
  </>
);

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const g = L(scene, 0, 0.3);
  return (
    <>
      <Svg>
        <Axes />
        <Circ />
        <Ln k={4} t0={L(scene, 1, 0.1)} color={RED} w={7} op={0.35} />
        <Dt x={1} y={4} t0={L(scene, 1, 0.1)} color={RED} r={10} />
        <Ln k={K2} t0={-100} t1={g} ghost={0.2} color={VIO} w={8} />
        <Ln k={K1} t0={-100} color={VIO} w={8} />
        <Ln k={K1} t0={g} color={C.green} w={10} />
        <Dt x={T1[0]} y={T1[1]} t0={-100} color={C.ink} r={9} />
      </Svg>
      <Lb x={425} y={150} start={0} end={g} size={46} color={VIO}>k = ?</Lb>
      <Lb x={425} y={120} start={L(scene, 0, 0.6)} size={50} color={C.green}>
        <Tex tex={'k=\\dfrac{12+2\\sqrt{21}}{5}'} size={50} color={C.green} />
      </Lb>
      <TexAt y={115} start={0} size={52} color={C.muted} ghost={1} tex={'k=\\dfrac{12\\pm2\\sqrt{21}}{5}'} />
      <TexAt y={265} start={L(scene, 0, 0.4)} size={68} color={C.green} tex={'\\text{largest }\\dfrac{y}{x}=\\dfrac{12+2\\sqrt{21}}{5}'} />
      <TexAt y={470} start={L(scene, 1, 0.12)} size={92} tex={'\\approx 4.23>4'} />
      <Answer x={1640} y={700} value="E" start={L(scene, 1, 0.88)} chime={CHIME} />
    </>
  );
};
void [CH, range, NEVER];
