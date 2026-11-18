import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AB, DOWN, DimM, F, FigP, Grid, LEFT, Rc, TRow, UP, fin, lshape, type TT } from './figp';
import { AMB, Eq, Mk, Say, VIO, tA, tB, view } from './parts';
import { FORM } from './s1';

const RED = C.red;
const row = (y: number, children: React.ReactNode, o = 1, extra?: React.CSSProperties) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, ...extra }}>{children}</div>
);
const Pl: React.FC<{ bg: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ bg, size = 44, children, style }) => (
  <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

// =====================================================================================
const MT = view(120, 700, 64);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const e3 = T(4, 0.0); // trap three starts: the figure leaves
  const out3 = 1 - ease(f, e3 - 2, 10);
  const two = F(f, T(2, 0.1), 12); // two squares replace the L
  const lO = (1 - two) * out3;
  const redSq = F(f, T(1, 0.12), 12);
  const lGreen = F(f, T(1, 0.6), 12);
  const gO = 1 - F(f, T(2, 0.05), 10);
  const lPts = [[0, 0], [7, 0], [7, 4], [4, 4], [4, 7], [0, 7]].map((p) => MT(p as [number, number]).join(',')).join(' ');
  const PX = 860;
  const pairs = (y: number, tex: string, show: number, tag: string, tagShow: number) => (
    <>
      {row(y, <Tex tex={tex} size={68} color={C.ink} />, show, { left: -180 })}
      <div style={{ position: 'absolute', left: 1400, top: y + 4, opacity: tagShow }}><Pl bg={RED} size={40}>{tag}</Pl></div>
    </>
  );
  return (
    <>
      <Stage>
        <g opacity={lO}>
          <FigP m={MT} s={{ ...lshape, gridO: 1, l: 1 }} />
          <Rc m={MT} r={[0, 0, 4, 4]} fill={RED} fo={0.18} stroke={RED} sw={7} o={redSq} />
          <polygon points={lPts} fill="none" stroke={C.green} strokeWidth={9} strokeLinejoin="round" opacity={lGreen} />
        </g>
        <g opacity={two * out3}>
          <Rc m={MT} r={[0, 0, 7, 7]} fill={VIO} fo={0.14} stroke={C.ink} sw={3} />
          <Grid m={MT} x0={0} y0={0} x1={7} y1={7} o={0.2} />
          <Rc m={MT} r={[8.2, 0, 11.2, 3]} fill={AMB} fo={0.25} stroke={AMB} sw={4} />
          <Grid m={MT} x0={8.2 - 8.2} y0={0} x1={3} y1={3} o={0} />
          <AB p={MT([3.5, 3.5])} t="a²" size={90} />
          <AB p={MT([9.7, 1.5])} t="b²" size={62} />
          <DimM m={MT} a={[0, 0]} b={[7, 0]} n={DOWN} t="a" size={50} d={20} />
          <DimM m={MT} a={[8.2, 0]} b={[11.2, 0]} n={DOWN} t="b" size={50} d={20} />
        </g>
      </Stage>
      <div style={{ opacity: out3 }}>
        {/* trap 1 */}
        <Eq x={PX} y={150} start={T(0, 0.3)} out={T(2, 0.0)} tex="{\color{#ef4343}a^2 - b^2 \ne (a-b)^2}" size={72} />
        <Mk x={PX + 760} y={168} ok={false} start={T(0, 0.8)} out={T(2, 0.0)} />
        <Eq x={PX} y={150} start={T(2, 0.1)} tex="{\color{#ef4343}a^2 + b^2 \ne (a-b)(a+b)}" size={64} />
        <Eq x={PX} y={300} start={T(1, 0.12)} out={T(2, 0.0)} tex="{\color{#ef4343}(7-3)^2 = 16}" size={72} />
        <Mk x={PX + 620} y={318} ok={false} start={T(1, 0.3)} out={T(2, 0.0)} />
        <Eq x={PX} y={430} start={T(1, 0.62)} out={T(2, 0.0)} tex="{\color{#21c45d}7^2 - 3^2 = 40}" size={72} />
        <Mk x={PX + 620} y={448} ok start={T(1, 0.85)} out={T(2, 0.0)} />
        {/* trap 2 */}
        <div style={{ position: 'absolute', left: PX, top: 330, opacity: F(f, T(2, 0.25)), background: C.card, border: `4px solid ${C.line}`, borderRadius: 28, padding: '8px 36px', display: 'flex', alignItems: 'center' }}>
          <Tex tex="7^2 + 3^2" size={80} /><span style={{ opacity: F(f, T(2, 0.88)) }}><Tex tex="= 58" size={80} /></span>
        </div>
        <div style={{ position: 'absolute', left: PX, top: 490, whiteSpace: 'nowrap', display: 'flex', fontSize: 48 }}>
          {['(7-3)(7+3)', '= 4 \\times 10', '= 40 \\ne 58'].map((x, i) => <span key={i} style={{ opacity: F(f, T(3, [0.12, 0.28, 0.5][i])), marginRight: 14 }}><Tex tex={x} size={48} /></span>)}
        </div>
        <Mk x={PX + 880} y={496} ok={false} start={T(3, 0.62)} />
        <div style={{ position: 'absolute', left: PX, top: 610, opacity: F(f, T(3, 0.7)) }}><Pl bg={RED} size={46}>needs a minus sign</Pl></div>
      </div>
      {/* trap 3 */}
      {row(95, <Tex tex={`${tA()}^2 - ${tB()}^2 = 10\\;?`} size={92} />, F(f, T(4, 0.35)))}
      {row(260, <><Tex tex="1 \times 10 \to \dfrac{1+10}{2}" size={54} /><span style={{ opacity: F(f, T(5, 0.76)) }}><Tex tex="= 5\dfrac{1}{2}" size={54} /></span></>, F(f, T(5, 0.3)), { left: -200 })}
      {row(425, <><Tex tex="2 \times 5 \to \dfrac{2+5}{2}" size={54} /><span style={{ opacity: F(f, T(5, 0.88)) }}><Tex tex="= 3\dfrac{1}{2}" size={54} /></span></>, F(f, T(5, 0.65)), { left: -200 })}
      <Mk x={1320} y={320} ok={false} start={T(6, 0.02)} />
      <Mk x={1320} y={470} ok={false} start={T(6, 0.02)} />
      {row(595, <><Tex tex={`(${tA()}+${tB()}) - (${tA()}-${tB()}) = 2${tB()}`} size={54} /><span style={{ marginLeft: 26, fontSize: 40, fontWeight: 800, color: C.muted }}>even gap</span></>, F(f, T(6, 0.15)))}
      {row(680, <Pl bg={C.violet} size={42}>both odd or both even</Pl>, F(f, T(6, 0.62)))}
      <div style={{ position: 'absolute', left: 1420, top: 300, opacity: F(f, T(7, 0.08)) }}><Pl bg={RED} size={36}>odd + even</Pl></div>
      <div style={{ position: 'absolute', left: 1420, top: 455, opacity: F(f, T(7, 0.2)) }}><Pl bg={RED} size={36}>even + odd</Pl></div>
      {row(752, <div style={{ background: C.card, borderRadius: 26, padding: '6px 36px', fontSize: 46, fontWeight: 900, border: `4px solid ${RED}`, color: RED }}>no two whole-number squares differ by 10</div>, F(f, T(7, 0.5)))}
      {void [pairs, UP, LEFT]}
    </>
  );
};

// =====================================================================================
const MG = view(130, 640, 70);

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const out = 1 - ease(f, T(3, 0.0) - 2, 10);
  const arms = F(f, T(1, 0.15), 14);
  const cell = (x: number, y: number, fill: string) => <rect key={`${x}-${y}`} x={MG([x, y + 1])[0] + 2} y={MG([x, y + 1])[1] + 2} width={66} height={66} rx={4} fill={fill} />;
  const cells: React.ReactElement[] = [];
  for (let x = 0; x < 6; x++) cells.push(cell(x, 0, arms > 0 ? VIO : '#e2e6f0'));
  for (let y = 1; y < 6; y++) cells.push(cell(0, y, arms > 0 ? AMB : '#e2e6f0'));
  const aCells = cells.slice(0, 6);
  const bCells = cells.slice(6);
  return (
    <>
      <Stage>
        <g opacity={out * F(f, 4, 12)}>
          <rect x={MG([0, 6])[0]} y={MG([0, 6])[1]} width={420} height={420} fill="none" />
          <g opacity={1 - arms}>{cells}</g>
          <g opacity={arms}>
            {aCells.map((c, i) => <rect key={i} x={MG([i, 1])[0] + 2} y={MG([i, 1])[1] + 2} width={66} height={66} rx={4} fill={VIO} fillOpacity={0.4} />)}
            {bCells.map((c, i) => <rect key={i} x={MG([0, i + 2])[0] + 2} y={MG([0, i + 2])[1] + 2} width={66} height={66} rx={4} fill={AMB} fillOpacity={0.4} />)}
          </g>
          <Grid m={MG} x0={0} y0={0} x1={6} y1={1} o={0.35} />
          <Grid m={MG} x0={0} y0={1} x1={1} y1={6} o={0.35} />
          <polygon points={[[0, 0], [6, 0], [6, 1], [1, 1], [1, 6], [0, 6]].map((p) => MG(p as [number, number]).join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        </g>
      </Stage>
      <div style={{ opacity: out }}>
        <Eq x={720} y={190} start={T(0, 0.45)} tex={`${tA()} - ${tB()} = 1`} size={80} />
        <Eq x={720} y={330} start={T(1, 0.25)} tex={`${tA()}^2 - ${tB()}^2 = 1 \\times (${tA()}+${tB()}) = ${tA()} + ${tB()}`} size={68} />
        <TRow x={720} y={480} size={72} toks={[{ tex: '31^2 - 30^2', show: F(f, T(2, 0.3)) }, { tex: '= 31 + 30', show: F(f, T(2, 0.47)) }, { tex: '= 61', show: F(f, T(2, 0.85)) }]} />
        <Mk x={1730} y={500} ok start={T(2, 0.9)} />
      </div>
      {row(190, <Tex tex="2^{12} = (2^6)^2" size={96} />, F(f, T(3, 0.4)))}
      {row(370, <Tex tex="2^{12} - 1 = (2^6-1)(2^6+1)" size={84} />, F(f, T(4, 0.25)))}
      {void [Say, TRow]}
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const mL = view(330, 655, 36);
  const mR = view(870, 655, 36);
  const chips = [
    ['Quick subtraction', '52² − 48²'],
    ['Two squares 45 apart', 'factor pairs'],
    ['A chain of factors', 'multiply by 5 − 1'],
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 110, width: 1700, top: 105, height: 175, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, 4, 10) }} />
      {row(120, <Tex tex={FORM} size={110} />, F(f, 6, 12))}
      {row(300, <><Pl bg={C.primary} size={50}>difference × sum</Pl><span style={{ width: 24 }} /><Pl bg={C.violet} size={50}>any two numbers</Pl></>, F(f, T(0, 0.3)))}
      <Stage>
        <g opacity={F(f, T(0, 0.5))}>
          <FigP m={mL} s={{ ...lshape, gridO: 0.8 }} sw={3} />
          <FigP m={mR} s={{ ...fin, gridO: 0.8 }} sw={3} />
          <path d="M 705 535 L 800 535 M 776 509 L 802 535 L 776 561" stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 690, display: 'flex', justifyContent: 'center', gap: 36 }}>
        {chips.map((c, i) => (
          <div key={i} style={{ width: 540, textAlign: 'center', background: C.card, borderRadius: 28, padding: '10px 20px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, T(0, 0.7 + i * 0.1)) }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{c[0]}</div>
            <div style={{ fontSize: 54, fontWeight: 900 }}>{c[1]}</div>
          </div>
        ))}
      </div>
      <SignOff start={T(1, 0.6)} text="See you at the next formula!" />
    </>
  );
};

void [fin, LEFT, DOWN, UP];
