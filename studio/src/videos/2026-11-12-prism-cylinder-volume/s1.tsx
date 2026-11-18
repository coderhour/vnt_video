import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Big, F, FORM, L, PA, PENT, T, clamp01, lerp } from './common';
import { proj, pts } from './iso';
import { AMB, BLU, Eq, GRN, Lbl, Mk, RightMark, Say, Tag, TokRow, VIO, type Tok, pulse } from './parts';
import { Arrow, BigMk, BoxSolid, Brace, Cone, Cubes, Cyl, Line3, Prism, SLATE } from './solids';

const BLUE = C.blue;

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q1 = F(f, L(scene, 1, 0.18), 48);
  const q2 = F(f, L(scene, 1, 0.42), 48);
  const roll = (q: number, tall: boolean) => {
    const a = clamp01(q * 2);
    const b = clamp01(q * 2 - 1);
    const cx = tall ? 760 : 1050;
    const flatW = tall ? 288 : 480;
    const flatH = tall ? 480 : 288;
    const topY = 740 - flatH;
    const w = lerp(lerp(240, flatW, a), tall ? 92 : 152, b);
    const x = lerp(lerp(300, cx, a), cx, b) - w / 2;
    const y = lerp(300, topY, a);
    const h = lerp(400, flatH, a);
    const tube = clamp01((q - 0.75) / 0.25);
    return { x, y, w, h, tube };
  };
  const t = roll(q1, true);
  const s = roll(q2, false);
  const title = F(f, L(scene, 2, 0.05));
  return (
    <>
      <Stage>
        <rect x={180} y={300} width={240} height={400} fill="#fff" stroke={SLATE} strokeWidth={4} rx={4} opacity={1 - 0.5 * Math.max(q1, 0)} />
        {[[t, true], [s, false]].map(([r, tall]) => {
          const g = r as ReturnType<typeof roll>;
          return (
            <g key={String(tall)}>
              {q1 > 0 && g.tube < 1 && <rect x={g.x} y={g.y} width={g.w} height={g.h} fill="#fff" stroke={SLATE} strokeWidth={4} rx={4} opacity={1 - g.tube} />}
              {g.tube > 0 && <Cyl cx={tall ? 760 : 1050} cy={740} rx={tall ? 46 : 76} h={tall ? 480 : 288} fill="#fff" topFill="#f1f4f9" o={g.tube} />}
            </g>
          );
        })}
        <Lbl p={[760, 202]} text="?" size={96} color={VIO} o={F(f, L(scene, 1, 0.72))} />
        <Lbl p={[1050, 392]} text="?" size={96} color={VIO} o={F(f, L(scene, 1, 0.9))} />
      </Stage>
      <Tag x={1200} y={520} start={L(scene, 1, 0.8)} color={VIO} size={56}>same amount?</Tag>
      <Say x={1230} y={170} w={650} align="left" start={L(scene, 2, 0.05)} size={88} weight={900}>Volume of Prisms and Cylinders</Say>
      <div style={{ display: 'none' }}>{title}</div>
    </>
  );
};

// =====================================================================================
const slicePoly = (y: number) => PENT.map(([x, z]) => PA(x, y, z));
export const Cylinder1: React.FC<{ o?: number; cx?: number; cy?: number; rx?: number; h?: number }> = ({ o = 1, cx = 1050, cy = 780, rx = 130, h = 280 }) => <Cyl cx={cx} cy={cy} rx={rx} h={h} o={o} />;

export const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inP = F(f, 0, 24);
  const a = L(scene, 1, 0.1);
  const up = ease(f, a, Math.round(scene.lines[0].frames * 0.5));
  const down = ease(f, L(scene, 1, 0.65), Math.round(scene.lines[0].frames * 0.3));
  const sl = 4 * up - 2 * down;
  const sliceO = F(f, a, 6) * (1 - F(f, L(scene, 2, 0), 8));
  const g1 = pulse(f, a + Math.round(scene.lines[0].frames * 0.5 * 0.25), a + Math.round(scene.lines[0].frames * 0.5 * 0.25) + 40);
  const g3 = pulse(f, a + Math.round(scene.lines[0].frames * 0.5 * 0.75), a + Math.round(scene.lines[0].frames * 0.5 * 0.75) + 40);
  const ghost = Math.max(g1, g3);
  const gp = proj(680, 640, 46);
  const bFill = F(f, L(scene, 2, 0.05), 14);
  const hArr = F(f, L(scene, 3, 0.1), 18);
  const c = PA(2, 0, 1.2);
  return (
    <>
      <Stage>
        <Prism p={PA} base={PENT} y1={4} o={inP} />
        {sliceO > 0 && <polygon points={pts(slicePoly(sl))} fill={C.violetSoft} fillOpacity={1} stroke={VIO} strokeWidth={4} opacity={sliceO} strokeLinejoin="round" />}
        {ghost > 0 && <polygon points={pts(PENT.map(([x, z]) => gp(x, 0, z)))} fill={C.violetSoft} stroke={VIO} strokeWidth={4} opacity={ghost} strokeLinejoin="round" />}
        {bFill > 0 && (
          <g opacity={bFill}>
            <polygon points={pts(PENT.map(([x, z]) => PA(x, 0, z)))} fill={VIO} fillOpacity={0.32} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
            <Lbl p={[c[0], c[1] - 4]} text="B" size={80} color={VIO} />
          </g>
        )}
        <Arrow a={[PA(0, 0, 0)[0] - 30, PA(0, 0, 0)[1] - 6]} b={[PA(0, 4, 0)[0] - 30, PA(0, 4, 0)[1] + 4]} color={AMB} w={9} o={hArr} />
        <Lbl p={[PA(0, 2, 0)[0] - 76, PA(0, 2, 0)[1]]} text="h" size={80} color={AMB} o={F(f, L(scene, 3, 0.3))} />
        <RightMark at={[...PA(0, 0, 0)]} toward={[...PA(0, 1, 0)]} along={[...PA(1, 0, 0)]} o={F(f, L(scene, 3, 0.45))} s={24} />
        <Cyl cx={1050} cy={780} rx={130} h={280} o={F(f, L(scene, 2, 0.6))} />
        <Lbl p={[gp(2, 0, 3.6)[0] + 40, gp(2, 0, 3.6)[1] - 40]} text="same shape ✓" size={48} color={C.primary} o={ghost} />
      </Stage>
      <Tag x={250} y={290} start={L(scene, 2, 0.3)} color={VIO} size={50}>base area</Tag>
    </>
  );
};

// =====================================================================================
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = F(f, L(scene, 1, 0.1), 30);
  const g = (t: number) => F(f, L(scene, 1, t), 10);
  const toks: Tok[] = [
    { tex: T.V, show: g(0.18) },
    { tex: '=', show: g(0.3) },
    { tex: T.B, show: g(0.42) },
    { tex: '\\times', show: g(0.55) },
    { tex: T.h, show: g(0.68) },
  ];
  const s = 1 - 0.45 * sh;
  const l2 = F(f, L(scene, 2, 0), 10);
  const l3 = F(f, L(scene, 3, 0), 10);
  const BX = proj(130, 700, 44);
  const CU = proj(480, 700, 120);
  const bo = l2 * (1 - l3);
  const cyl = F(f, L(scene, 3, 0.05), 14);
  const CX = 380;
  const CY = 700;
  const R = 120;
  const baseF = F(f, L(scene, 3, 0.45), 14);
  return (
    <>
      <Stage>
        <g transform={`translate(${lerp(0, 120, sh)} ${lerp(0, -140, sh)}) translate(220 740) scale(${s}) translate(-220 -740)`} opacity={1 - l2}>
          <Prism p={PA} base={PENT} y1={4} />
        </g>
        {bo > 0 && (
          <g opacity={bo}>
            <BoxSolid p={BX} x1={4} y1={5} z1={3} />
            <Lbl p={[BX(2, 0, 0)[0], BX(2, 0, 0)[1] + 44]} text="l" size={56} o={F(f, L(scene, 2, 0.15))} />
            <Lbl p={[BX(4, 0, 1.5)[0] + 52, BX(4, 0, 1.5)[1] + 4]} text="w" size={56} o={F(f, L(scene, 2, 0.2))} />
            <Lbl p={[BX(0, 2.5, 0)[0] - 36, BX(0, 2.5, 0)[1]]} text="h" size={56} color={AMB} o={F(f, L(scene, 2, 0.25))} />
          </g>
        )}
        {bo > 0 && (
          <g opacity={bo * F(f, L(scene, 2, 0.5))}>
            <Cubes p={CU} cubes={[{ x: 0, y: 0, z: 0 }]} />
            <Lbl p={[CU(0.5, 0, 0)[0], CU(0.5, 0, 0)[1] + 44]} text="s" size={56} />
            <Lbl p={[CU(1, 0, 0.5)[0] + 34, CU(1, 0, 0.5)[1] + 4]} text="s" size={56} />
            <Lbl p={[CU(0, 0.5, 0)[0] - 34, CU(0, 0.5, 0)[1]]} text="s" size={56} />
          </g>
        )}
        {cyl > 0 && (
          <g opacity={cyl}>
            <Cyl cx={CX} cy={CY} rx={R} h={300} baseFill={VIO} baseFo={baseF * 0.4} />
            <Line3 a={[CX, CY]} b={[CX + R, CY]} color={BLUE} w={8} o={F(f, L(scene, 3, 0.25))} />
            <Lbl p={[CX + R * 0.5, CY - 52]} text="r" size={60} color={BLUE} o={F(f, L(scene, 3, 0.3))} />
            <Brace a={[CX - R - 20, CY - 300]} b={[CX - R - 20, CY]} n={[-1, 0]} d={22} color={AMB} o={F(f, L(scene, 3, 0.6))} />
            <Lbl p={[CX - R - 100, CY - 150]} text="h" size={64} color={AMB} o={F(f, L(scene, 3, 0.62))} />
          </g>
        )}
      </Stage>
      <TokRow x={800} y={110} toks={toks} size={120} />
      <Eq x={800} y={330} start={L(scene, 2, 0.3)} size={76} tex={`${T.V} = l \\times w \\times ${T.h}`} />
      <Eq x={800} y={450} start={L(scene, 2, 0.75)} size={76} tex={`${T.V} = s^3`} />
      <Eq x={800} y={570} start={L(scene, 3, 0.6)} size={76} tex={`${T.V} = \\pi ${T.r}^2 ${T.h}`} />
      <div style={{ position: 'absolute', left: CX - 160, top: CY + 14, width: 320, textAlign: 'center', opacity: baseF }}>
        <Tex tex={`\\pi ${T.r}^2`} size={56} color={VIO} />
      </div>
    </>
  );
};

// =====================================================================================
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = 1 - F(f, L(scene, 2, 0), 10);
  const s2 = F(f, L(scene, 2, 0), 10);
  const PB = proj(130, 700, 44);
  const CX = 560;
  const CY = 730;
  const R = 150;
  return (
    <>
      <Stage>
        <g opacity={s1}>
          <Prism p={PB} base={PENT} y1={4} o={F(f, L(scene, 1, 0.05))} />
          <Cyl cx={700} cy={690} rx={90} h={200} o={F(f, L(scene, 1, 0.12))} />
          <Cone cx={1100} cy={690} rx={90} h={250} o={F(f, L(scene, 1, 0.55))} />
        </g>
        {s2 > 0 && (
          <g opacity={s2}>
            <Cyl cx={CX} cy={CY} rx={R} h={330} />
            <Line3 a={[CX, CY]} b={[CX + R, CY]} color={BLUE} w={8} o={F(f, L(scene, 2, 0.2))} />
            <Lbl p={[CX + R * 0.5, CY - 40]} text="r = 3" size={56} color={BLUE} o={F(f, L(scene, 2, 0.25))} />
            <Brace a={[CX - R - 20, CY - 330]} b={[CX - R - 20, CY]} n={[-1, 0]} d={22} color={AMB} o={F(f, L(scene, 2, 0.55))} />
            <Lbl p={[CX - R - 140, CY - 165]} text="h = 5" size={60} color={AMB} o={F(f, L(scene, 2, 0.58))} />
          </g>
        )}
      </Stage>
      <div style={{ opacity: s1 }}>
        <BigMk Mk={Mk} x={225} y={370} ok start={L(scene, 1, 0.3)} />
        <BigMk Mk={Mk} x={680} y={370} ok start={L(scene, 1, 0.5)} />
        <BigMk Mk={Mk} x={1080} y={370} ok={false} start={L(scene, 1, 0.8)} />
        <Tag x={930} y={720} start={L(scene, 1, 0.85)} color={C.red} size={52}>top ≠ bottom</Tag>
      </div>
      <Eq x={1000} y={260} start={L(scene, 3, 0.15)} size={72} tex={`${T.B} = \\pi \\times {\\color{#3c83f6}3}^2 = {\\color{#7b61ff}9\\pi}`} />
      <Eq x={1000} y={400} start={L(scene, 3, 0.6)} size={72} tex={`${T.V} = {\\color{#7b61ff}9\\pi} \\times {\\color{#f59f0a}5} = {\\color{#0cc281}45\\pi}`} />
    </>
  );
};
void [Big, FORM, GRN, Line3, BoxSolid];
