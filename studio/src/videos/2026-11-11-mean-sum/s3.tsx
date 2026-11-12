import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { F, TLabels } from './common';
import { BLU, Eq, GRN, Mk, Say, Tag, TokRow, VIO, AMB, pulse, tM, tN, tS, tV, view, type Tok } from './parts';
import { HFig, Level, NEUTRAL, SLATE, Towers } from './towers';

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const PX = 900;
  const hOut = 1 - F(f, at(scene, 5, 0.0), 10);
  const gO = F(f, at(scene, 5, 0.1), 12);
  const out5 = at(scene, 5, 0.0);
  const strike = F(f, at(scene, 2, 0.05), 12);
  const n5 = F(f, at(scene, 2, 0.1));
  const one: Tok[] = [
    { tex: '75 +', color: C.red },
    { tex: tN('4'), strike },
    { tex: '\\times 2 = 83', color: C.red },
  ];
  const kid = (cx: number, cy: number, o: number, k: number) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={40} fill={C.violetSoft} stroke={C.violet} strokeWidth={5} opacity={o} />;
  const gA = F(f, at(scene, 5, 0.3));
  const gB = F(f, at(scene, 5, 0.6));
  return (
    <>
      <div style={{ opacity: hOut }}>
        <Stage>
          <HFig ox={110} oy={700} unit={60} k={4} grow={1} lift={1} nameSize={44} nameShort labelSize={52} label85={1} brace={F(f, at(scene, 1, 0.2)) * (1 - n5) + n5} braceN={n5 > 0.5 ? 5 : 4} oneOfFive={F(f, at(scene, 4, 0.5))} />
        </Stage>
        <Tag x={536} y={135} start={at(scene, 4, 0.55)} color={AMB} size={44}>1 of 5</Tag>
        <div style={{ opacity: F(f, at(scene, 1, 0.3), 10) }}>
          <TokRow x={PX} y={170} toks={one} size={60} out={out5} />
        </div>
        <Mk x={PX + 530} y={178} ok={false} start={at(scene, 2, 0.05)} out={out5} />
        <Eq x={PX} y={290} start={at(scene, 2, 0.3)} out={out5} tex={`75 + ${tN('5')} \\times 2 = 85`} size={60} />
        <Mk x={PX + 570} y={298} ok start={at(scene, 2, 0.75)} out={out5} />
        <Eq x={PX} y={410} start={at(scene, 3, 0.45)} out={out5} tex={`${cl2('\\dfrac{75 + 85}{2} = 80')}`} size={60} />
        <Mk x={PX + 600} y={450} ok={false} start={at(scene, 3, 0.8)} out={out5} />
        <Eq x={PX} y={580} start={at(scene, 4, 0.5)} out={out5} tex={`75 + 2 = ${tM('77')}`} size={60} />
        <Mk x={PX + 420} y={588} ok start={at(scene, 4, 0.85)} out={out5} />
      </div>
      {/* two groups */}
      <Stage>
        <g opacity={gO}>
          {[0, 1].map((c) => kid(170 + c * 100, 300, gA, 0))}
          {[0, 1].flatMap((r) => [0, 1, 2, 3].map((c) => kid(170 + c * 100, 520 + r * 100, gB, 0)))}
        </g>
      </Stage>
      <Say x={110} y={355} start={at(scene, 5, 0.4)} size={52} weight={900} w={400} color={GRN}>mean 10</Say>
      <Say x={110} y={690} start={at(scene, 5, 0.7)} size={52} weight={900} w={400} color={GRN}>mean 20</Say>
      <Eq x={700} y={150} start={at(scene, 6, 0.2)} out={undefined} tex={`${cl2('\\dfrac{10 + 20}{2} = 15')}`} size={64} />
      <Mk x={1180} y={190} ok={false} start={at(scene, 6, 0.4)} />
      <Eq x={700} y={330} start={at(scene, 6, 0.65)} tex={`${tN('2')} \\times ${tM('10')} + ${tN('8')} \\times ${tM('20')}`} size={60} />
      <Eq x={700} y={430} start={at(scene, 7, 0.2)} tex={`20 + 160 = ${tS('180')}`} size={60} />
      <Eq x={700} y={530} start={at(scene, 7, 0.65)} tex={`${tS('180')} \\div ${tN('10')} = ${tM('18')}`} size={60} />
      <Mk x={1150} y={545} ok start={at(scene, 7, 0.9)} />
      <Tag x={700} y={680} start={at(scene, 8, 0.35)} color={VIO} size={48}>same-size groups only</Tag>
    </>
  );
};
const cl2 = (s: string) => `{\\color{#ef4343}${s}}`;

// =====================================================================================
const TIP = [97, 98, 102, 103, 105];
const TD = [-3, -2, 2, 3, 5];
const LY = 470;
const BU = 50;
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const PX = 950;
  const show = (i: number) => F(f, at(scene, 1, 0.3 + i * 0.12), 10);
  const diff = (i: number) => F(f, at(scene, 2, 0.15 + i * 0.12), 10);
  const up = F(f, at(scene, 3, 0.1), 20);
  return (
    <>
      <Stage>
        <line x1={130} x2={800} y1={LY} y2={LY} stroke={C.primary} strokeWidth={4} strokeDasharray="16 10" opacity={(0.45 + 0.55 * (1 - up)) * F(f, at(scene, 0, 0.2))} />
        {up > 0 && <line x1={130} x2={800} y1={LY - BU * up} y2={LY - BU * up} stroke={C.primary} strokeWidth={6} strokeDasharray="16 10" />}
        {TIP.map((v, i) => {
          const d = TD[i];
          const x = 180 + i * 120;
          const o = show(i);
          const n = Math.abs(d);
          return (
            <g key={v} opacity={o}>
              {Array.from({ length: n }, (_, j) => (
                <rect key={j} x={x} y={d > 0 ? LY - (j + 1) * BU + 2 : LY + j * BU + 2} width={90} height={BU - 4} rx={5} fill={d > 0 ? 'rgba(245,159,10,0.32)' : '#e3e6ee'} stroke={d > 0 ? C.amber : SLATE} strokeWidth={2.5} />
              ))}
              <text x={x + 45} y={d > 0 ? LY - n * BU - 34 : LY + n * BU + 36} fontSize={52} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">{v}</text>
              <text x={x + 45} y={d > 0 ? LY - n * BU - 88 : LY + n * BU + 90} fontSize={52} fontWeight={900} fill={d > 0 ? C.amber : C.muted} textAnchor="middle" dominantBaseline="central" opacity={diff(i)}>
                {d > 0 ? `+${d}` : `−${n}`}
              </text>
            </g>
          );
        })}
        <text x={820} y={LY + 18} fontSize={52} fontWeight={900} fill={C.primary} dominantBaseline="central" opacity={F(f, at(scene, 0, 0.3)) * (up > 0.5 ? 0.5 : 1)}>100</text>
        <text x={820} y={LY - BU - 14} fontSize={52} fontWeight={900} fill={C.primary} dominantBaseline="central" opacity={up}>101</text>
      </Stage>
      <Eq x={PX} y={250} start={at(scene, 2, 0.6)} tex={`-3 - 2 + 2 + 3 + 5 = ${tS('5')}`} size={60} />
      <Eq x={PX} y={370} start={at(scene, 3, 0.2)} tex={`${tS('5')} \\div ${tN('5')} = 1`} size={60} />
      <Eq x={PX} y={480} start={at(scene, 3, 0.6)} tex={`100 + 1 = ${tM('101')}`} size={64} />
    </>
  );
};

// =====================================================================================
const SM = view(100, 580, 48);
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const toks: Tok[] = [
    { tex: '\\text{sum}', color: BLU, show: g(0, 0.25) },
    { tex: '=', show: g(0, 0.33) },
    { tex: '\\text{mean}', color: GRN, show: g(0, 0.4) },
    { tex: '\\times', show: g(0, 0.5) },
    { tex: '\\text{count}', color: VIO, show: g(0, 0.58) },
  ];
  const cards: [string, string][] = [
    ['Missing bar: sum', BLU],
    ['Jo: hidden count', VIO],
    ['Number line: backwards', AMB],
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 690, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <Towers m={SM} heights={[5, 5, 5, 5]} />
        <Level m={SM} y={5} x0={-0.4} x1={7.4} />
        <TLabels m={SM} xs={[0, 2, 4, 6]} vals={[5, 5, 5, 5]} size={44} />
      </Stage>
      <Say x={90} y={655} start={at(scene, 0, 0.6)} size={46} w={560}>
        <span style={{ color: GRN }}>mean</span> = level height
      </Say>
      <TokRow x={560} y={170} toks={toks} size={110} />
      <Eq x={560} y={340} start={at(scene, 1, 0.25)} tex={`\\text{new mean} = ${tM()} + \\dfrac{${tV()} - ${tM()}}{${tN()} + 1}`} size={76} />
      <Tag x={560} y={540} start={at(scene, 0, 0.82)} color={VIO} size={46}>count includes repeats</Tag>
      {cards.map(([t, c], i) => (
        <Tag key={t} x={[100, 650, 1180][i]} y={735} start={at(scene, 2, 0.2 + i * 0.25)} color={c} size={44}>
          {t}
        </Tag>
      ))}
      <SignOff start={at(scene, 3, 0.6)} text="Happy problem solving!" />
    </>
  );
};
void [ease, Tex, NEUTRAL, pulse];
