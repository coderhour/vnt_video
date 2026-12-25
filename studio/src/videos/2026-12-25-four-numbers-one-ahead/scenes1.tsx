import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Bar, Budget, Chip, Choices5, CHIME, GA, Lbl, Mk, PU, QCard, Svg, TChip, TexAt, TICK, tc, Tile, win } from './parts';

const L = at;
const CX = 960;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const cols = [GA, GA, PU, PU];
  const pop = ease(f, L(scene, 1, 0.55), 10);
  return (
    <>
      {cols.map((c, i) => (
        <Tile key={i} x={300 + i * 330} y={120} s={210} color={c}>
          <Tex tex="\dfrac12" size={64} color={c} />
        </Tile>
      ))}
      {cols.map((c, i) => (
        <TexAt key={i} x={405 + i * 330} y={410} w={320} size={48} start={L(scene, 0, 0.45 + i * 0.1)} tex={'\\dfrac12\\times\\dfrac12=\\dfrac14'} color={c} />
      ))}
      <TexAt x={CX} y={580} w={1500} size={64} start={L(scene, 0, 0.8)} tex={'\\dfrac14+\\dfrac14+\\dfrac14+\\dfrac14=1'} />
      <TexAt x={CX - 120} y={755} w={1500} size={64} start={l1} tex={'\\dfrac12+\\dfrac12+\\dfrac12+\\dfrac12='} />
      <div style={{ position: 'absolute', left: 1240, top: 690, fontSize: 120, fontWeight: 900, color: C.green, opacity: pop, transform: `scale(${0.6 + 0.4 * pop})` }}>2</div>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 1, 0.1), L(scene, 1, 0.6), L(scene, 2, 0.45)];
  return (
    <>
      <QCard x={120} y={135} w={1680} marks={marks} />
      <Choices5 x={120} y={595} show={(i) => L(scene, 4, [0.05, 0.4, 0.5, 0.62, 0.78][i])} />
      <Lbl x={CX} y={455} w={1500} align="center" size={48} color={C.muted} start={L(scene, 2, 0.1)}>a, b, c, d can be any real numbers</Lbl>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const x0 = 360, u = 400; // c+d = 0.8 unit, a+b = 1.8 units (illustration only)
  const tie = L(scene, 1, 0.5);
  return (
    <>
      <TChip x={420} y={120} start={L(scene, 0, 0.45)} end={l1} color={PU} tex="\dfrac12" />
      <TChip x={700} y={120} start={L(scene, 0, 0.6)} end={l1} color={PU} tex="\sqrt2" />
      <TChip x={960} y={120} start={L(scene, 0, 0.75)} end={l1} color={PU} tex="-1" />
      <Lbl x={1220} y={135} w={640} size={44} color={C.muted} start={L(scene, 0, 0.85)} end={l1}>allowed kinds of numbers</Lbl>
      <Bar x={x0} y={170} w={0.8 * u} color={GA} o={win(f, l1)} />
      <div style={{ position: 'absolute', left: x0 + 0.8 * u, top: 170, width: u, height: 64, boxSizing: 'border-box', border: `5px dashed ${C.amber}`, borderRadius: 14, background: 'rgba(245,159,10,0.15)', opacity: win(f, l1 + 12), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.amber }}>1</div>
      <Bar x={x0} y={270} w={0.8 * u} color={PU} o={win(f, l1 + 6)} />
      <TexAt x={190} y={202} w={320} size={50} start={l1} tex={tc(GA, 'a+b')} />
      <TexAt x={190} y={302} w={320} size={50} start={l1 + 6} tex={tc(PU, 'c+d')} />
      <Lbl x={x0 + 0.8 * u + u + 30} y={176} w={500} size={44} color={C.muted} start={l1 + 24}>one ahead</Lbl>
      <TexAt x={560} y={520} w={760} size={70} start={tie} tex={tc(GA, '\\dfrac12+\\dfrac12=1')} />
      <TexAt x={1360} y={520} w={760} size={70} start={tie + 6} tex={tc(PU, '\\dfrac12+\\dfrac12=1')} />
      <Chip x={CX - 80} y={490} color={C.amber} start={tie + 18}>tie</Chip>
      <Mk x={CX + 40} y={485} ok={false} start={L(scene, 1, 0.8)} size={72} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={135} w={1060} size={46} />
    <Choices5 x={80} y={505} w={1060} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1520} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-total
export const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 360, u = 400, yg = 220, yp = 330;
  const l1 = L(scene, 1, 0.5), l2 = L(scene, 2, 0), l4 = L(scene, 4, 0.3);
  // loose block: sits on the green bar, slides to the side, returns on line 4
  const out = ease(f, l1, 20) * (1 - ease(f, l4, 20));
  const bx = x0 + 0.8 * u + out * 640, by = yg;
  const brace = (x: number) => `M${x} ${yg - 4} q26 0 26 26 v${yp - yg - 52 + 64} q0 26 -26 26`;
  return (
    <>
      <TexAt x={CX} y={125} w={900} size={60} start={L(scene, 0, 0.3)} tex={`T=${tc(GA, 'a+b')}+${tc(PU, 'c+d')}`} />
      <Bar x={x0} y={yg} w={0.8 * u} color={GA} />
      <Bar x={x0} y={yp} w={0.8 * u} color={PU} />
      <div style={{ position: 'absolute', left: bx, top: by, width: u, height: 64, boxSizing: 'border-box', border: `5px dashed ${C.amber}`, borderRadius: 14, background: 'rgba(245,159,10,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.amber }}>1</div>
      <TexAt x={190} y={yg + 32} w={320} size={50} start={0} tex={tc(GA, 'a+b')} />
      <TexAt x={190} y={yp + 32} w={320} size={50} start={0} tex={tc(PU, 'c+d')} />
      <Svg>
        <path d={brace(x0 + 0.8 * u + u + 24)} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" opacity={win(f, L(scene, 0, 0.5), l1)} />
        <path d={brace(x0 + 0.8 * u + 24)} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" opacity={win(f, l2 + 10, l4)} />
      </Svg>
      <TexAt x={x0 + 0.8 * u + u + 90} y={307} w={200} align="left" size={60} start={L(scene, 0, 0.55)} end={l1} tex="T" />
      <TexAt x={x0 + 0.8 * u + 90} y={307} w={300} align="left" size={60} start={l2 + 10} end={l4} tex="T-1" />
      <Lbl x={bx} y={by + 76} w={u} align="center" size={40} color={C.amber} start={l1 + 20} end={l4}>the extra 1</Lbl>
      <TexAt x={CX} y={520} w={1500} size={64} start={L(scene, 3, 0.35)} tex={tc(PU, 'c+d') + '=\\dfrac{T-1}{2}'} />
      <TexAt x={CX} y={730} w={1700} size={56} start={l4 + 10} tex={tc(GA, 'a+b') + '=\\dfrac{T-1}{2}+1=\\dfrac{T-1}{2}+\\dfrac22=\\dfrac{T+1}{2}'} />
    </>
  );
};

// ============================================================ sol1-even
export const SolEven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), l6 = L(scene, 6, 0);
  const NY = 300, mx = 1400, k0 = 160;
  const k = k0 * (1 - ease(f, l6 + 20, 40));
  const dots = ease(f, L(scene, 3, 0.5), 10);
  const labelsOut = 1 - ease(f, l6, 10);
  return (
    <>
      <Budget x={160} y={190} W={800} />
      <Lbl x={160} y={120} w={800} size={48} color={C.ink} start={0}>budget = 1</Lbl>
      <TexAt x={160} y={330} w={800} align="left" size={60} start={L(scene, 1, 0.5)} tex={'?+?=6'} />
      <TexAt x={160} y={440} w={800} align="left" size={60} start={L(scene, 2, 0.12)} tex={'5^2+1^2=26'} />
      <TexAt x={160} y={530} w={800} align="left" size={60} start={L(scene, 2, 0.42)} tex={'4^2+2^2=20'} />
      <TexAt x={160} y={620} w={800} align="left" size={60} start={L(scene, 2, 0.72)} tex={'3^2+3^2=18'} />
      <Mk x={600} y={590} ok start={L(scene, 2, 0.9)} size={64} />
      <Svg>
        <g opacity={win(f, l3 + 10)}>
          <line x1={1000} y1={NY} x2={1840} y2={NY} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          <line x1={mx} y1={NY} x2={mx + k} y2={NY} stroke={GA} strokeWidth={10} strokeLinecap="round" opacity={dots} />
          <line x1={mx} y1={NY} x2={mx - k} y2={NY} stroke={PU} strokeWidth={10} strokeLinecap="round" opacity={dots} />
          <circle cx={mx + k} cy={NY} r={16} fill={GA} opacity={dots} />
          <circle cx={mx - k} cy={NY} r={16} fill={PU} opacity={dots} />
          <circle cx={mx} cy={NY} r={18} fill={C.ink} opacity={ease(f, L(scene, 3, 0.15), 10)} />
        </g>
      </Svg>
      <TexAt x={mx} y={NY + 60} w={200} size={50} start={L(scene, 3, 0.2)} tex="m" />
      <div style={{ opacity: labelsOut }}>
        <TexAt x={mx + k0} y={NY + 60} w={220} size={50} start={L(scene, 3, 0.65)} color={GA} tex="m+k" />
        <TexAt x={mx - k0} y={NY + 60} w={220} size={50} start={L(scene, 3, 0.8)} color={PU} tex="m-k" />
      </div>
      <TexAt x={1000} y={470} w={880} align="left" size={50} start={l4} end={L(scene, 4, 0.5)} tex={'(m+k)^2=m^2+2mk+k^2'} />
      <TexAt x={1000} y={470} w={880} align="left" size={50} start={L(scene, 4, 0.5)} tex={'(m+k)^2=m^2+\\cancel{2mk}+k^2'} />
      <TexAt x={1000} y={560} w={880} align="left" size={50} start={l4 + 30} end={L(scene, 4, 0.55)} tex={'(m-k)^2=m^2-2mk+k^2'} />
      <TexAt x={1000} y={560} w={880} align="left" size={50} start={L(scene, 4, 0.55)} tex={'(m-k)^2=m^2-\\cancel{2mk}+k^2'} />
      <TexAt x={1000} y={670} w={880} align="left" size={56} start={l5} end={l6 + 20} tex={'\\text{sum}=2m^2+' + tc(C.red, '2k^2')} />
      <TexAt x={1000} y={670} w={880} align="left" size={56} start={l6 + 20} tex={'\\text{sum}=2m^2'} />
      <Chip x={1000} y={740} color={C.red} start={L(scene, 5, 0.6)} end={l6 + 40} size={44}>waste</Chip>
      <Chip x={1000} y={740} color={C.green} solid start={l6 + 50} size={44}>even share = cheapest</Chip>
    </>
  );
};

// ============================================================ sol1-cost
export const SolCost: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const bars = win(f, 0, l2 - 5);
  return (
    <>
      <div style={{ opacity: bars }}>
        <Bar x={160} y={330} w={720} color={GA} />
        <Bar x={160} y={620} w={320} color={PU} />
        <div style={{ position: 'absolute', left: 518, top: 330, width: 4, height: 64, background: '#fff', opacity: ease(f, L(scene, 0, 0.3), 10) }} />
        <div style={{ position: 'absolute', left: 318, top: 620, width: 4, height: 64, background: '#fff', opacity: ease(f, L(scene, 1, 0.3), 10) }} />
        <TexAt x={520} y={235} w={560} size={52} start={0} tex={tc(GA, '\\dfrac{T+1}{2}')} />
        <TexAt x={320} y={525} w={560} size={52} start={L(scene, 1, 0)} tex={tc(PU, '\\dfrac{T-1}{2}')} />
        <TexAt x={340} y={362} w={200} size={50} start={L(scene, 0, 0.35)} color="#fff" tex="a" />
        <TexAt x={700} y={362} w={200} size={50} start={L(scene, 0, 0.45)} color="#fff" tex="b" />
        <TexAt x={240} y={652} w={200} size={50} start={L(scene, 1, 0.35)} color="#fff" tex="c" />
        <TexAt x={400} y={652} w={200} size={50} start={L(scene, 1, 0.45)} color="#fff" tex="d" />
        <TexAt x={960} y={362} w={1000} align="left" size={56} start={L(scene, 0, 0.5)} tex={tc(GA, 'a=b=\\dfrac{T+1}{4}')} />
        <TexAt x={960} y={652} w={1000} align="left" size={56} start={L(scene, 1, 0.5)} tex={tc(PU, 'c=d=\\dfrac{T-1}{4}')} />
      </div>
      <TexAt x={CX} y={190} w={1800} size={48} start={L(scene, 2, 0.35)} tex={tc(GA, '2\\cdot\\dfrac{(T+1)^2}{16}') + '+' + tc(PU, '2\\cdot\\dfrac{(T-1)^2}{16}')} />
      <Chip x={1480} y={165} color={C.muted} start={L(scene, 2, 0.5)} size={40}>4² = 16</Chip>
      <TexAt x={CX} y={355} w={1800} size={52} start={L(scene, 2, 0.8)} tex={'=\\dfrac{2(T+1)^2+2(T-1)^2}{16}'} />
      <TexAt x={160} y={487} w={800} align="left" size={50} start={l3} end={L(scene, 3, 0.45)} tex={'(T+1)^2=T^2+2T+1'} />
      <TexAt x={160} y={487} w={800} align="left" size={50} start={L(scene, 3, 0.45)} tex={'(T+1)^2=T^2+\\cancel{2T}+1'} />
      <TexAt x={160} y={574} w={800} align="left" size={50} start={l3 + 35} end={L(scene, 3, 0.5)} tex={'(T-1)^2=T^2-2T+1'} />
      <TexAt x={160} y={574} w={800} align="left" size={50} start={L(scene, 3, 0.5)} tex={'(T-1)^2=T^2-\\cancel{2T}+1'} />
      <TexAt x={1000} y={530} w={800} align="left" size={56} start={L(scene, 3, 0.75)} tex={'\\text{add: }2T^2+2'} />
      <TexAt x={CX - 120} y={730} w={1500} size={56} start={l4 + 10} tex={'\\dfrac{4T^2+4}{16}=\\dfrac{T^2+1}{4}'} />
      <Chip x={1280} y={705} color={C.green} solid start={L(scene, 4, 0.7)} size={44}>cheapest cost</Chip>
    </>
  );
};

// ============================================================ sol1-max
export const SolMax: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mk = L(scene, 4, 1), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const fill = ease(f, L(scene, 4, 0.4), 60);
  return (
    <>
      <TexAt x={100} y={200} w={900} align="left" size={56} start={0} end={l3} tex={'\\dfrac{T^2+1}{4}\\le1'} />
      <TexAt x={100} y={330} w={900} align="left" size={56} start={L(scene, 1, 0.35)} end={l3} tex={'T^2+1\\le4,\\quad T^2\\le3'} />
      <TexAt x={100} y={420} w={900} align="left" size={60} start={L(scene, 2, 0.1)} tex={'T\\le\\sqrt3'} />
      <Chip x={480} y={395} color={C.amber} start={L(scene, 2, 0.55)} size={44}>reached?</Chip>
      <TexAt x={1000} y={185} w={880} align="left" size={48} start={L(scene, 3, 0.2)} end={l4} tex={tc(GA, 'a=b=\\dfrac{\\sqrt3+1}{4}')} />
      <TexAt x={1000} y={340} w={880} align="left" size={48} start={L(scene, 3, 0.4)} end={l4} tex={tc(PU, 'c=d=\\dfrac{\\sqrt3-1}{4}')} />
      <TexAt x={1000} y={495} w={880} align="left" size={48} start={L(scene, 3, 0.65)} tex={tc(GA, 'a+b=\\dfrac{\\sqrt3+1}{2}') + ',\\ ' + tc(PU, 'c+d=\\dfrac{\\sqrt3-1}{2}')} />
      <TexAt x={1000} y={610} w={880} align="left" size={50} start={L(scene, 3, 0.85)} tex={'\\text{difference}=1'} />
      <Mk x={1440} y={580} ok start={L(scene, 3, 0.9)} size={56} />
      <TexAt x={100} y={230} w={900} align="left" size={50} start={L(scene, 4, 0.1)} tex={'\\dfrac{(\\sqrt3)^2+1}{4}=\\dfrac{3+1}{4}=1'} />
      <Budget x={100} y={515} W={840} fill={fill} full={fill >= 1} />
      <Choices5 x={100} y={665} show={() => 0} ok={mk} />
      <Answer x={1650} y={715} value="√3" start={mk} chime={CHIME} />
    </>
  );
};
