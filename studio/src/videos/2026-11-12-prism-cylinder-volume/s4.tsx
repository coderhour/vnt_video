import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Counter, F, L, PP, T, FORM } from './common';
import { proj } from './iso';
import { Ruler } from './proof';
import { AMB, BLU, Eq, GRN, Lbl, Mk, Say, Tag, TokRow, VIO, type Tok } from './parts';
import { Arrow, BoxSolid, Cone, Cubes, Cyl, Line3, Prism, SLATE, gridCubes, type CubeSpec } from './solids';
import { Glass, TankF, TankW, WaterBox } from './tank';
import { PENT } from './common';

const red = (s: string) => `{\\color{#ef4343}${s}}`;
const grn = (s: string) => `{\\color{#21c45d}${s}}`;

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = PP;
  const ph1 = 1 - F(f, L(scene, 3, 0), 10);
  const ph2 = F(f, L(scene, 3, 0), 10) * (1 - F(f, L(scene, 6, 0), 10));
  const ph3 = F(f, L(scene, 6, 0), 10) * (1 - F(f, L(scene, 7, 0), 10));
  const ph4 = F(f, L(scene, 7, 0), 10);
  // L4 lean: layer k shifts by 0.5 k, one at a time
  const lean = (k: number) => 0.5 * k * ease(f, L(scene, 3, 0.12) + (k - 1) * 16, 15);
  const cubes: CubeSpec[] = [];
  for (let k = 0; k < 5; k++) for (const c of gridCubes(4, 1, 3)) cubes.push({ ...c, y: k, dx: k === 0 ? 0 : lean(k) });
  const slant = F(f, L(scene, 5, 0.1), 14);
  const up = F(f, L(scene, 5, 0.5), 18);
  const CX = 520;
  const CY = 700;
  const R = 150;
  const H = 330;
  const dia = F(f, L(scene, 1, 0.7), 14);
  const GF = proj(200, 720, 7);
  const cone = F(f, L(scene, 7, 0.3), 14);
  return (
    <>
      {/* phase 1: diameter */}
      <div style={{ opacity: ph1 }}>
        <Say x={960} y={115} w={1700} align="center" start={L(scene, 1, 0.05)} size={80} weight={900} color={C.red}>Trap 1: diameter ≠ radius</Say>
      </div>
      <Stage>
        <g opacity={ph1 * F(f, L(scene, 1, 0.45))}>
          <Cyl cx={CX} cy={CY} rx={R} h={H} />
          <Line3 a={[CX - R, CY - H]} b={[CX + R, CY - H]} color={BLU} w={9} o={dia} />
          <Lbl p={[CX, CY - H - 85]} text="d = 6" size={64} color={BLU} o={dia} />
          <Lbl p={[CX, CY + 5]} text="r = 3" size={52} color={BLU} o={F(f, L(scene, 2, 0.75))} />
        </g>
      </Stage>
      <div style={{ opacity: ph1 }}>
        <Eq x={900} y={290} start={L(scene, 2, 0.35)} size={64} tex={red('\\pi \\times 6^2 \\times 5 = 180\\pi')} />
        <Mk x={1530} y={305} ok={false} start={L(scene, 2, 0.5)} />
        <Eq x={900} y={400} start={L(scene, 2, 0.15)} size={64} tex={grn('45\\pi')} />
        <Mk x={1050} y={415} ok start={L(scene, 2, 0.28)} />
        <Eq x={900} y={510} start={L(scene, 2, 0.55)} size={60} tex="180\pi = 4 \times 45\pi" />
        <Tag x={900} y={640} start={L(scene, 2, 0.7)} color={BLU} size={48}>halve the diameter: r = 3</Tag>
      </div>
      {/* phase 2: leaning stack */}
      <Stage>
        <g opacity={ph2}>
          <Cubes p={P} cubes={cubes} />
          {slant > 0 && <Line3 a={P(0, 0, 0)} b={[P(0, 0, 0)[0] + (P(2, 5, 0)[0] - P(0, 0, 0)[0]) * slant, P(0, 0, 0)[1] + (P(2, 5, 0)[1] - P(0, 0, 0)[1]) * slant]} color={C.red} w={8} dash="14 10" />}
          {up > 0 && <Arrow a={[P(0, 0, 0)[0] - 60, P(0, 0, 0)[1]]} b={[P(0, 0, 0)[0] - 60, P(0, 5, 0)[1]]} color={AMB} w={9} o={up} />}
          {up > 0 && <Lbl p={[P(0, 2.5, 0)[0] - 145, P(0, 2.5, 0)[1]]} text="h = 5" size={50} color={AMB} o={up} />}
        </g>
      </Stage>
      <div style={{ opacity: ph2 }}>
        <Eq x={900} y={290} start={L(scene, 4, 0.3)} size={68} tex="5 \times 12 = 60" />
        <Tag x={900} y={410} start={L(scene, 4, 0.65)} color={GRN} size={52}>still 60</Tag>
        <Tag x={900} y={560} start={L(scene, 5, 0.3)} color={C.red} size={48}>✗ slanted side</Tag>
        <Tag x={900} y={660} start={L(scene, 5, 0.6)} color={GRN} size={48}>✓ h = 5, straight up</Tag>
      </div>
      {/* phase 3: units */}
      <Stage>
        <g opacity={ph3}>
          <TankF p={GF} w={20} />
        </g>
      </Stage>
      <div style={{ opacity: ph3 }}>
        <Eq x={900} y={250} start={L(scene, 6, 0.3)} size={68} tex={grn('30000\\ \\text{cm}^3 = 30\\ \\text{L}')} />
        <Mk x={1650} y={268} ok start={L(scene, 6, 0.45)} />
        <Eq x={900} y={380} start={L(scene, 6, 0.6)} size={68} tex={red('30000\\ \\text{L}')} />
        <Mk x={1250} y={398} ok={false} start={L(scene, 6, 0.75)} />
      </div>
      {/* phase 4: cone */}
      <Stage>
        <g opacity={ph4}>
          <Cyl cx={CX} cy={CY} rx={R} h={H} fo={0.5} />
          <Cone cx={CX} cy={CY} rx={R} h={H} o={cone} fill="rgba(245,159,10,0.35)" />
        </g>
      </Stage>
      <div style={{ opacity: ph4 }}>
        <Eq x={900} y={290} start={L(scene, 7, 0.45)} size={70} tex="V_\text{cone} = \dfrac{1}{3} B h" />
        <Tag x={900} y={520} start={L(scene, 7, 0.7)} color={C.red} size={46}>not a prism: it comes to a point</Tag>
      </div>
    </>
  );
};

// =====================================================================================
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = 1 - F(f, L(scene, 2, 0), 10);
  const W = proj(200, 740, 8);
  const CB = proj(250, 720, 18);
  const l2 = F(f, L(scene, 2, 0), 10);
  return (
    <>
      <Stage>
        <g opacity={t1}>
          <TankW p={W} w={16} brick={1} />
        </g>
        <g opacity={l2}>
          <Glass p={CB} x1={10} y1={10} z1={10} />
          <WaterBox p={CB} x1={10} z1={10} y={10} />
          <Lbl p={[CB(5, 0, 0)[0], CB(5, 0, 0)[1] + 44]} text="10" size={56} o={F(f, L(scene, 2, 0.15))} />
          <Lbl p={[CB(10, 0, 5)[0] + 48, CB(10, 0, 5)[1] + 8]} text="10" size={56} o={F(f, L(scene, 2, 0.25))} />
          <Lbl p={[CB(0, 5, 0)[0] - 44, CB(0, 5, 0)[1]]} text="10" size={56} o={F(f, L(scene, 2, 0.35))} />
        </g>
      </Stage>
      <div style={{ opacity: t1 }}>
        <Eq x={900} y={140} start={L(scene, 1, 0.1)} size={96} tex={`{\\color{#f59f0a}h} = \\dfrac{${T.V}}{${T.B}}`} />
        <Eq x={900} y={400} start={L(scene, 1, 0.6)} size={72} tex="4800 \div 300 = {\color{#f59f0a}16}" />
      </div>
      <Eq x={900} y={250} start={L(scene, 2, 0.4)} size={68} tex="10 \times 10 \times 10 = 1000" />
      <Eq x={900} y={380} start={L(scene, 2, 0.75)} size={68} tex="1000\ \text{cm}^3 = 1\ \text{L}" />
    </>
  );
};

// =====================================================================================
const SP = proj(110, 640, 44);
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, L(scene, i, t), 10);
  const toks: Tok[] = [
    { tex: T.V, show: g(1, 0.25) },
    { tex: '=', show: g(1, 0.33) },
    { tex: T.B, show: g(1, 0.4) },
    { tex: '\\times', show: g(1, 0.5) },
    { tex: T.h, show: g(1, 0.58) },
  ];
  const cards: [string, string][] = [
    ['Fish tank: B × depth', GRN],
    ['Brick: frame-shaped base', VIO],
    ['Paper: r from C', BLU],
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1800, height: 700, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <Prism p={SP} base={PENT} y1={4} o={g(1, 0.05)} />
        <Cyl cx={560} cy={600} rx={90} h={170} o={g(2, 0.3)} />
        <Arrow a={[SP(0, 0, 0)[0] - 28, SP(0, 0, 0)[1]]} b={[SP(0, 4, 0)[0] - 28, SP(0, 4, 0)[1]]} color={AMB} w={8} o={g(3, 0.2)} />
      </Stage>
      <TokRow x={800} y={150} toks={toks} size={120} />
      <Eq x={800} y={330} start={L(scene, 2, 0.15)} size={62} tex="\text{box: } l \times w \times h" />
      <Eq x={800} y={430} start={L(scene, 2, 0.6)} size={62} tex="\text{cylinder: } \pi r^2 h" />
      <Tag x={800} y={560} start={L(scene, 3, 0.1)} color={VIO} size={46}>same shape all the way up; h straight up</Tag>
      {cards.map(([t, c], i) => (
        <Tag key={t} x={[100, 650, 1250][i]} y={705} start={L(scene, 4, 0.1 + i * 0.2)} color={c} size={42}>
          {t}
        </Tag>
      ))}
      <SignOff start={L(scene, 5, 0.6)} text="Keep stacking!" />
    </>
  );
};
void [Counter, FORM, Ruler, BoxSolid, SLATE, Tex, Cubes, ease];
