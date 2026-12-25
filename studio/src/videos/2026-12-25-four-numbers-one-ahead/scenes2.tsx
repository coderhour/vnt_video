import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Budget, Card, Chip, Choices5, CHIME, GA, Lbl, Mk, PU, Svg, TChip, TexAt, TICK, tc, Tile, win } from './parts';

const L = at;
const CX = 960;

// ============================================================ sol2-fact
export const Sol2Fact: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tile x={300} y={160} s={150} color={GA} o={win(f, 0)}><span style={{ fontSize: 70 }}>m</span></Tile>
      <Tile x={490} y={160} s={150} color={PU} o={win(f, L(scene, 0, 0.5))}><span style={{ fontSize: 70 }}>n</span></Tile>
      <TexAt x={1150} y={235} w={800} size={52} start={L(scene, 0, 0.6)} tex={'\\text{any two numbers}'} />
      <TexAt x={CX} y={360} w={1700} size={64} start={L(scene, 1, 0.3)} tex={'(m+n)^2+(m-n)^2'} />
      <TexAt x={CX} y={470} w={1700} size={64} start={L(scene, 2, 0.4)} tex={'=2(m^2+n^2)'} />
      <TexAt x={CX} y={580} w={1700} size={46} start={L(scene, 2, 0.7)} tex={'m^2+\\cancel{2mn}+n^2+m^2-\\cancel{2mn}+n^2=2m^2+2n^2'} />
      <Chip x={680} y={640} color={C.muted} start={L(scene, 2, 0.8)} size={40}>same cancelling as before</Chip>
      <TexAt x={520} y={760} w={1000} size={50} start={L(scene, 3, 0.35)} tex={'(3+1)^2+(3-1)^2=16+4=20'} />
      <TexAt x={1400} y={760} w={800} size={50} start={L(scene, 3, 0.7)} tex={'2(3^2+1^2)=2\\times10=20'} />
      <Mk x={990} y={730} ok start={L(scene, 3, 0.9)} size={56} />
    </>
  );
};

// ============================================================ sol2-use
export const Sol2Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), l6 = L(scene, 6, 0), l7 = L(scene, 7, 0);
  const glow = win(f, l4 + 20, l5);
  const mk = L(scene, 6, 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 700, top: 24, width: 900, height: 76, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `5px solid ${glow > 0 ? C.amber : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: glow > 0 ? '0 0 30px rgba(245,159,10,0.45)' : undefined }}>
        <Tex2 tex={'(m+n)^2+(m-n)^2=2m^2+2n^2'} size={42} />
      </div>
      <TexAt x={760} y={200} w={1300} size={52} start={0} end={L(scene, 1, 0.1)} tex={'(a+b)^2+' + tc(C.red, '(a-b)^2') + '=2a^2+2b^2'} />
      <Chip x={1260} y={172} color={C.red} start={L(scene, 0, 0.5)} end={L(scene, 1, 0.1)} size={40}>≥ 0</Chip>
      <TexAt x={760} y={200} w={1300} size={52} start={L(scene, 1, 0.1)} end={l3 + 30} tex={'(a+b)^2\\le2a^2+2b^2'} />
      <TexAt x={760} y={300} w={1300} size={52} start={L(scene, 1, 0.5)} end={l3 + 30} tex={'(c+d)^2\\le2c^2+2d^2'} />
      <TChip x={1300} y={172} start={L(scene, 2, 0.55)} end={l3 + 30} color={GA} tex={'x=a+b'} size={46} />
      <TChip x={1300} y={272} start={L(scene, 2, 0.7)} end={l3 + 30} color={PU} tex={'y=c+d'} size={46} />
      <TexAt x={CX} y={200} w={1700} size={52} start={l3 + 30} tex={'x^2+y^2\\le2(a^2+b^2+c^2+d^2)=2\\times1=2'} />
      <TexAt x={CX} y={310} w={1700} size={52} start={l4 + 30} tex={'x-y=1'} />
      <TexAt x={CX} y={420} w={1700} size={52} start={l5 + 20} tex={'(x+y)^2+1^2=2(x^2+y^2)\\le2\\times2=4'} />
      <TChip x={1480} y={470} start={L(scene, 5, 0.45)} color={C.ink} tex={'x+y=T'} size={46} />
      <TexAt x={560} y={540} w={900} size={60} start={l6 + 10} tex={'T^2\\le3,\\quad T\\le\\sqrt3'} />
      <Lbl x={160} y={630} w={1200} size={42} color={C.muted} start={L(scene, 6, 0.45)} end={l7}>a = b and c = d: the dropped squares are 0, so ≤ becomes =</Lbl>
      <Card x={300} y={640} w={1200} start={l7 + 6} border={C.amber} size={48}>sums + differences + squares → use the fact</Card>
      <Answer x={1650} y={700} value="√3" start={mk} chime={CHIME} />
    </>
  );
};
import { Tex as Tex2 } from '../../lib/Tex';

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => L(scene, i, 0);
  const U = 400, Z = 300; // number line: 0 at x=Z, unit U (to scale)
  const px = (v: number) => Z + U * v;
  const NY = 440;
  const bad = f < l(1) ? [0] : f < l(2) ? [1] : f < l(3) ? [4] : f < l(4) ? [3] : [3, 4];
  return (
    <>
      <TexAt x={CX} y={250} w={1300} size={56} start={l(0) + 20} end={l(1)} tex={tc(GA, 'a+b=\\dfrac{\\sqrt3+1}{2}')} />
      <Chip x={1300} y={225} color={C.red} start={l(0) + 120} end={l(1)} size={44}>c + d missing</Chip>
      <TexAt x={CX} y={150} w={1300} size={50} start={l(1) + 15} end={l(2)} tex={'a=b=\\dfrac1{\\sqrt2},\\ c=d=0'} />
      <TexAt x={CX} y={310} w={1300} size={50} start={l(1) + 80} end={l(2)} tex={'\\dfrac12+\\dfrac12+0+0=1'} />
      <Mk x={1330} y={282} ok start={l(1) + 100} end={l(2)} size={52} />
      <TexAt x={CX} y={430} w={1300} size={50} start={l(1) + 150} end={l(2)} tex={tc(GA, 'a+b=\\sqrt2') + ',\\ ' + tc(PU, 'c+d=0')} />
      <TexAt x={CX} y={515} w={1300} size={50} start={l(1) + 200} end={l(2)} tex={'\\text{gap}=\\sqrt2\\ne1'} />
      <Mk x={1260} y={487} ok={false} start={l(1) + 215} end={l(2)} size={52} />
      <TexAt x={CX} y={230} w={1300} size={52} start={l(2) + 15} end={l(3)} tex={'2\\times\\dfrac{1+\\sqrt3}{2}=1+\\sqrt3'} />
      <TexAt x={CX} y={420} w={1300} size={52} start={l(2) + 130} end={l(3)} tex={'(1+\\sqrt3)-1=' + tc(C.green, '\\sqrt3')} />
      <TexAt x={CX} y={300} w={1300} size={60} start={l(3) + 25} end={l(4)} tex={'\\sqrt{2\\times3}=\\sqrt6'} />
      <TexAt x={CX} y={170} w={1500} size={50} start={l(4) + 15} tex={'T^2+(x-y)^2\\le4\\ \\Rightarrow\\ T^2\\le4,\\ T\\le2'} />
      <Svg>
        <g opacity={win(f, l(4) + 150)}>
          <line x1={px(0)} y1={NY} x2={px(3)} y2={NY} stroke={C.muted} strokeWidth={5} />
          <rect x={px(2) - 6} y={NY - 90} width={12} height={110} rx={6} fill={C.red} />
          {[1, 2, 3].map((v) => <text key={v} x={px(v)} y={NY + 60} fontSize={44} fontWeight={800} fill={C.muted} textAnchor="middle">{v}</text>)}
          {[1.37, 1.41].map((v, i) => <circle key={i} cx={px(v)} cy={NY} r={14} fill={C.muted} />)}
          <circle cx={px(1.73)} cy={NY} r={14} fill={C.green} />
          {[2.45, 2.73].map((v, i) => <circle key={i} cx={px(v)} cy={NY} r={14} fill={C.red} />)}
        </g>
      </Svg>
      <Lbl x={px(2)} y={NY - 150} w={200} align="center" size={48} color={C.red} start={l(4) + 160}>wall: 2</Lbl>
      <Lbl x={px(2.45)} y={NY - 70} w={120} align="center" size={48} color={C.red} start={l(4) + 190}>D</Lbl>
      <Lbl x={px(2.73)} y={NY + 20} w={120} align="center" size={48} color={C.red} start={l(4) + 200}>E</Lbl>
      <Choices5 x={160} y={625} show={() => 0} ok={0} vals dim bad={bad} />
    </>
  );
};

// ============================================================ variant-q
export const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p2 = ease(f, L(scene, 0, 0.8), 12);
  return (
    <>
      <TexAt x={800} y={260} w={1500} size={76} start={0} tex={`a^2+b^2+c^2+d^2=${tc(C.red, '10')}`} />
      <TexAt x={800} y={400} w={1500} size={76} start={L(scene, 0, 0.2)} tex={`a+b=c+d+${tc(C.red, '2')}`} />
      <Chip x={1330} y={375 + 30 * (1 - p2)} color={C.red} start={L(scene, 0, 0.8)} size={44}>2 ahead</Chip>
      <TexAt x={800} y={560} w={1500} size={76} start={L(scene, 1, 0.3)} tex={'a+b+c+d=\\,?'} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={560} y={200} w={1000} size={60} start={0} tex={'a^2+b^2+c^2+d^2=10'} />
    <TexAt x={560} y={320} w={1000} size={60} start={0} tex={'a+b=c+d+2'} />
    <TexAt x={560} y={440} w={1000} size={60} start={0} tex={'a+b+c+d=\\,?'} />
    <Countdown scene={scene} seconds={5} x={1480} y={580} tick={TICK} />
  </>
);

// ============================================================ variant-a
export const VariantA: SceneComponent = ({ scene }) => {
  const mk = L(scene, 4, 1);
  return (
    <>
      <TChip x={700} y={120} start={0} color={GA} tex={'x=a+b'} size={46} />
      <TChip x={1020} y={120} start={0} color={PU} tex={'y=c+d'} size={46} />
      <TexAt x={100} y={250} w={950} align="left" size={50} start={L(scene, 0, 0.4)} tex={'x^2+y^2\\le2\\times10=20'} />
      <TexAt x={100} y={350} w={950} align="left" size={50} start={L(scene, 1, 0.4)} tex={'T^2+2^2\\le2\\times20=40'} />
      <TexAt x={100} y={450} w={950} align="left" size={50} start={L(scene, 2, 0.3)} tex={'T^2\\le40-4=36'} />
      <TexAt x={100} y={545} w={950} align="left" size={56} start={L(scene, 2, 0.7)} tex={'T\\le6'} />
      <TexAt x={1100} y={240} w={780} align="left" size={52} start={L(scene, 3, 0.1)} tex={'x+y=6'} />
      <TexAt x={1100} y={330} w={780} align="left" size={52} start={L(scene, 3, 0.2)} tex={'x-y=2'} />
      <TexAt x={1100} y={425} w={780} align="left" size={52} start={L(scene, 3, 0.4)} tex={'x=4,\\quad y=2'} />
      <TexAt x={1100} y={520} w={780} align="left" size={52} start={L(scene, 3, 0.65)} tex={tc(GA, '4\\to2,\\,2') + '\\qquad' + tc(PU, '2\\to1,\\,1')} />
      <TexAt x={100} y={670} w={1100} align="left" size={50} start={L(scene, 4, 0.2)} tex={'2^2+2^2+1^2+1^2=4+4+1+1=10'} />
      <TexAt x={100} y={770} w={1100} align="left" size={50} start={L(scene, 4, 0.5)} tex={'2+2=1+1+2'} />
      <Mk x={1130} y={640} ok start={L(scene, 4, 0.4)} size={56} />
      <Mk x={590} y={740} ok start={L(scene, 4, 0.65)} size={56} />
      <Answer x={1650} y={700} value="6" start={mk} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, L(scene, 0, 0.7), 12);
  return (
    <>
      <TexAt x={160} y={160} w={800} align="left" size={60} start={L(scene, 0, 0.1)} tex={'5^2+1^2=26'} />
      <TexAt x={160} y={260} w={800} align="left" size={60} start={L(scene, 0, 0.3)} tex={'4^2+2^2=20'} />
      <div style={{ position: 'absolute', left: 130, top: 305, width: 640, height: 110, borderRadius: 20, background: `rgba(33,196,93,${0.16 * g})`, border: `5px solid rgba(33,196,93,${g})` }} />
      <TexAt x={160} y={360} w={800} align="left" size={60} start={L(scene, 0, 0.5)} tex={'3^2+3^2=18'} />
      <Lbl x={1000} y={330} w={800} size={52} color={C.green} start={L(scene, 0, 0.7)}>even share: cheapest</Lbl>
      <Lbl x={160} y={520} w={900} size={48} start={L(scene, 1, 0.1)}>budget = 1</Lbl>
      <div style={{ opacity: ease(f, L(scene, 1, 0.05), 10) }}><Budget x={160} y={590} W={1500} fill={ease(f, L(scene, 1, 0.3), 40)} /></div>
      <TexAt x={860} y={550} w={400} size={50} start={L(scene, 1, 0.3)} tex={tc(GA, 'a=b')} />
      <TexAt x={1610} y={550} w={300} size={50} start={L(scene, 1, 0.45)} tex={tc(PU, 'c=d')} />
      <Mk x={1700} y={585} ok start={L(scene, 1, 0.8)} size={72} />
      <Lbl x={160} y={690} w={1500} size={44} color={C.muted} start={L(scene, 1, 0.6)}>two even pairs, then check that the numbers really work</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

void [Card, Choices5, PU];
