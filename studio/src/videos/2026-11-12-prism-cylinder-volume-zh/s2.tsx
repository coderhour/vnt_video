import { ZH_FONT } from '../../lib/fonts';
import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Countdown } from '../../lib/PauseCard';
import { type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Ch, F, L, PF, PW, T, type ChipS } from './common';
import { type Proj } from './iso';
import { AMB, Chime, Eq, GRN, Lbl, Mk, Say, Tag, TICK, VIO, pulse } from './parts';
import { Arrow, Brace, Line3, SLATE } from './solids';
import { BRICK_LINE, Glass, TankF, TankW, WLINE, WaterBox } from './tank';

const AnswerChip: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const p = Math.min(1.12, ease(f, start, 10) * 1.1);
  return p <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', background: C.green, color: '#fff', borderRadius: 40, padding: '6px 44px', fontSize: 96, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>
  );
};

// =====================================================================================
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inT = F(f, 0, 20);
  const w = 20 * ease(f, L(scene, 1, 0.64), 40);
  return (
    <>
      <Stage>
        <TankF w={w} o={inT} />
        <Lbl p={[PF(25, 0, 0)[0], PF(25, 0, 0)[1] + 46]} text="50" size={56} o={F(f, L(scene, 1, 0.3))} />
        <Lbl p={[PF(50, 0, 15)[0] + 52, PF(50, 0, 15)[1] + 12]} text="30" size={56} o={F(f, L(scene, 1, 0.45))} />
        <Brace a={[PF(0, 0, 0)[0] - 24, PF(0, 0, 0)[1]]} b={[PF(0, 20, 0)[0] - 24, PF(0, 20, 0)[1]]} n={[-1, 0]} d={18} color={AMB} o={F(f, L(scene, 1, 0.64))} />
        <Lbl p={[PF(0, 10, 0)[0] - 100, PF(0, 10, 0)[1]]} text="20" size={60} color={AMB} o={F(f, L(scene, 1, 0.64))} />
      </Stage>
      <Say x={900} y={200} start={L(scene, 2, 0.2)} size={64} weight={900} w={900}>? 升</Say>
      <Tag x={900} y={340} start={L(scene, 2, 0.55)} color={C.blue} size={56}>1 升 = 1000 cm³</Tag>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const baseO = F(f, L(scene, 2, 0.1), 12);
  const outline = F(f, L(scene, 1, 0.1), 12);
  const ruler = F(f, L(scene, 3, 0.15), 14);
  const bad = F(f, L(scene, 3, 0.45), 14);
  const x0 = PF(0, 0, 0)[0] - 40;
  const floor = [PF(0, 0, 0), PF(50, 0, 0), PF(50, 0, 30), PF(0, 0, 30)].map((q) => q.join(',')).join(' ');
  return (
    <>
      <Stage>
        <TankF w={20} />
        <g opacity={outline}>
          <polygon points={[PF(0, 0, 0), PF(50, 0, 0), PF(50, 20, 0), PF(0, 20, 0)].map((q) => q.join(',')).join(' ')} fill="none" stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
          <polygon points={[PF(50, 0, 0), PF(50, 0, 30), PF(50, 20, 30), PF(50, 20, 0)].map((q) => q.join(',')).join(' ')} fill="none" stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
          <polygon points={[PF(0, 20, 0), PF(50, 20, 0), PF(50, 20, 30), PF(0, 20, 30)].map((q) => q.join(',')).join(' ')} fill="none" stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
        </g>
        {baseO > 0 && <polygon points={floor} fill={VIO} fillOpacity={0.4 * baseO} stroke={VIO} strokeWidth={5} strokeLinejoin="round" opacity={baseO} />}
        {baseO > 0 && <Lbl p={[PF(25, 0, 15)[0], PF(25, 0, 15)[1]]} text="B" size={72} color={VIO} o={baseO} />}
        {ruler > 0 && (
          <g opacity={ruler}>
            <Line3 a={[x0, PF(0, 0, 0)[1]]} b={[x0, PF(0, 20, 0)[1]]} color={AMB} w={10} />
            <Lbl p={[x0 - 40, PF(0, 10, 0)[1]]} text="20" size={56} color={AMB} />
          </g>
        )}
        {bad > 0 && (
          <g opacity={bad}>
            <Line3 a={[x0 - 80, PF(0, 0, 0)[1]]} b={[x0 - 80, PF(0, 40, 0)[1]]} color={C.red} w={10} dash="14 10" />
            <Lbl p={[x0 - 80, PF(0, 20, 0)[1]]} text="✗" size={72} color={C.red} />
          </g>
        )}
      </Stage>
      <Mk x={x0 + 20} y={PF(0, 10, 0)[1] - 27} ok start={L(scene, 3, 0.25)} />
      <Tag x={30} y={PF(0, 40, 0)[1] - 80} start={L(scene, 3, 0.55)} color={C.red} size={44}>不是鱼缸的高</Tag>
      <Eq x={900} y={140} start={L(scene, 1, 0.5)} size={76} tex={`${T.V} = ${T.B} \\times ${T.h}`} />
      <Eq x={900} y={265} start={L(scene, 2, 0.45)} size={62} tex={`${T.B} = 50 \\times 30 = 1500\\ \\text{cm}^2`} />
      <Eq x={900} y={375} start={L(scene, 4, 0.5)} size={62} tex={`${T.V} = 1500 \\times {\\color{#f59f0a}20} = {\\color{#0cc281}30000}\\ \\text{cm}^3`} />
      <Eq x={900} y={485} start={L(scene, 5, 0.3)} size={62} tex={`30000 \\div 1000 = {\\color{#0cc281}30}`} />
      <AnswerChip x={900} y={600} start={L(scene, 5, 0.86)} text="30 升" />
      <Chime at={L(scene, 5, 0.97)} />
    </>
  );
};

// =====================================================================================
const topView = (x: number, y: number, k: number, o: number, hole: number, ring: number, holeRed: number) => (
  <g opacity={o}>
    <path d={`M ${x} ${y} h ${20 * k} v ${20 * k} h ${-20 * k} Z M ${x + 5 * k} ${y + 5 * k} v ${10 * k} h ${10 * k} v ${-10 * k} Z`} fill={VIO} fillOpacity={0.4 * ring} fillRule="evenodd" />
    <rect x={x} y={y} width={20 * k} height={20 * k} fill="none" stroke={SLATE} strokeWidth={4} />
    <rect x={x + 5 * k} y={y + 5 * k} width={10 * k} height={10 * k} fill={holeRed > 0 ? `rgba(239,67,67,${0.5 * holeRed})` : '#fff'} fillOpacity={hole} stroke={holeRed > 0 ? C.red : BRICK_LINE} strokeWidth={5} opacity={hole} />
  </g>
);

/** Amber depth label; `before` adds a small "(before)" under it (the old level, not the new one). */
const Depth: React.FC<{ p: readonly [number, number]; text: string; o?: number; before?: number }> = ({ p, text, o = 1, before = 0 }) => (
  <g>
    <Lbl p={[p[0], p[1] - 14 * before]} text={text} size={56} color={AMB} o={o} />
    <Lbl p={[p[0], p[1] + 30]} text="(原来)" size={38} color={AMB} o={o * before} />
  </g>
);

const EX2_CH = ['12', '15', '16', '22', '48'];
const chips2 = (f: number, s: Scene, st: (i: number) => Partial<ChipS>): ChipS[] => EX2_CH.map((c, i) => ({ node: c, start: L(s, 4, 0.1 + i * 0.12), ...st(i) }));

const Ex2Fig: React.FC<{ w?: number; brick?: number; before?: number; q?: number; labels?: number; brickO?: number; ghost?: { y: number; o: number }; tint?: { y0: number; y1: number; color: string; o: number }; depth?: number }> = ({ w = 12, brick = 1, before = 0, q = 0, labels = 1, brickO = 1, ghost, tint, depth = 1 }) => (
  <Stage>
    <TankW w={w} brick={brick} brickO={brickO} waterDash={before > 0.5} waterO={1 - 0.55 * before} ghost={ghost} tint={tint} />
    <Lbl p={[PW(10, 0, 0)[0], PW(10, 0, 0)[1] + 46]} text="20" size={52} o={labels} />
    <Lbl p={[PW(20, 0, 10)[0] + 50, PW(20, 0, 10)[1] + 10]} text="20" size={52} o={labels} />
    <Depth p={[PW(0, 6, 0)[0] - 70, PW(0, 6, 0)[1]]} text="12" o={depth} before={before} />
    {q > 0 && <Lbl p={[PW(20, 26, 10)[0] + 70, PW(20, 26, 10)[1]]} text="?" size={90} color={VIO} o={q} />}
  </Stage>
);

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = 12 * ease(f, L(scene, 1, 0.5), 30);
  const drop = ease(f, L(scene, 2, 0.1), 40);
  const landed = L(scene, 2, 0.1) + 40;
  const bl = F(f, landed + 4, 10);
  const bf = F(f, landed + 4, 12);
  return (
    <>
      <Stage>
        <TankW w={w} brick={drop} waterDash={bf > 0.5} waterO={1 - 0.55 * bf} />
        <Lbl p={[PW(10, 0, 0)[0], PW(10, 0, 0)[1] + 46]} text="20" size={52} o={F(f, L(scene, 1, 0.2))} />
        <Lbl p={[PW(20, 0, 10)[0] + 50, PW(20, 0, 10)[1] + 10]} text="20" size={52} o={F(f, L(scene, 1, 0.35))} />
        <Depth p={[PW(0, 6, 0)[0] - 70, PW(0, 6, 0)[1]]} text="12" o={F(f, L(scene, 1, 0.82))} before={bf} />
        <Lbl p={[PW(10, 41.5, 5)[0], PW(10, 41.5, 5)[1] - 24]} text="10" size={46} o={bl} />
        <Lbl p={[PW(15, 41.5, 10)[0] + 40, PW(15, 41.5, 10)[1] - 8]} text="10" size={46} o={bl} />
        <Lbl p={[PW(5, 20, 5)[0] - 38, PW(5, 20, 5)[1]]} text="40" size={46} o={bl} />
        <Lbl p={[PW(20, 26, 10)[0] + 70, PW(20, 26, 10)[1]]} text="?" size={90} color={VIO} o={F(f, landed + 14)} />
      </Stage>
      <Say x={900} y={215} start={L(scene, 2, 0.55)} size={58} weight={900} w={950}>现在水有多深？</Say>
      <Ch f={f} x={900} y={340} items={EX2_CH.map((c, i) => ({ node: c, start: L(scene, 3, 0.1 + i * 0.12) }))} />
    </>
  );
};

const Pause2: React.FC<{ scene: Scene; q: string; chips: ChipS[]; fig: React.ReactNode }> = ({ scene, q, chips, fig }) => {
  const f = useCurrentFrame();
  return (
    <>
      {fig}
      <Say x={900} y={150} start={0} size={58} weight={900} w={950}>{q}</Say>
      <Ch f={f} x={900} y={260} items={chips} />
      <Countdown scene={scene} seconds={5} x={1400} y={700} tick={TICK} label={<span style={{ fontFamily: ZH_FONT }}>暂停，试一试<span style={{ color: C.primary }}>！</span></span>} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <Pause2 scene={scene} q="现在水有多深？" chips={EX2_CH.map((c) => ({ node: c, start: 0 }))} fig={<Ex2Fig before={1} q={1} />} />
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = 1 - 0.7 * F(f, L(scene, 1, 0.15), 12);
  const brickO = L(scene, 2, 0) <= f ? 1 : fade;
  const GP: Proj = (x, y, z) => [830 + 7 * (x + 0.5 * z), 740 - 7 * (y + 0.35 * z)] as const;
  const ghostO = F(f, L(scene, 2, 0.05), 12) * (1 - F(f, L(scene, 3, 0), 10));
  const tvO = F(f, L(scene, 3, 0.05), 12) * (1 - F(f, L(scene, 5, 0), 10));
  const frame = F(f, L(scene, 3, 0.55), 14);
  const ring = F(f, L(scene, 4, 0.1), 16);
  const rise = ease(f, L(scene, 6, 0.1), 30);
  const w = 12 + 4 * rise;
  const dry = pulse(f, L(scene, 7, 0.45), L(scene, 7, 0.95));
  const leftOut = 1 - F(f, L(scene, 5, 0), 10);
  const baseV = F(f, L(scene, 2, 0.45), 12);
  const outer = [PW(0, 0, 0), PW(20, 0, 0), PW(20, 0, 20), PW(0, 0, 20)].map((q) => q.join(',')).join(' ');
  const holeP = [PW(5, 0, 5), PW(15, 0, 5), PW(15, 0, 15), PW(5, 0, 15)];
  const ringPath = `M ${outer.split(' ').map((q) => q.replace(',', ' ')).join(' L ')} Z M ${holeP.map((q) => q.join(' ')).join(' L ')} Z`;
  return (
    <>
      <Stage>
        <TankW w={w} brick={1} brickO={brickO} tint={dry > 0 ? { y0: w, y1: 40, color: AMB, o: dry } : undefined} />
        {ring > 0 && (
          <g opacity={ring}>
            <path d={ringPath} fill={VIO} fillOpacity={0.4} fillRule="evenodd" stroke={VIO} strokeWidth={5} />
            {[[0, 0], [20, 0], [20, 20], [0, 20], [5, 5], [15, 5], [15, 15], [5, 15]].map(([x, z], i) => (
              <Line3 key={i} a={PW(x, 0, z)} b={PW(x, 50 * ring, z)} color={VIO} w={4} dash="12 9" />
            ))}
          </g>
        )}
        <Depth p={[PW(0, 6, 0)[0] - 70, PW(0, 6, 0)[1]]} text="12" o={1 - rise} before={1} />
        <Lbl p={[PW(0, w / 2, 0)[0] - 70, PW(0, w / 2, 0)[1]]} text="16" size={64} color={AMB} o={rise} />
        {ghostO > 0 && (
          <g opacity={ghostO}>
            <Glass p={GP} x1={20} y1={50} z1={20} />
            <WaterBox p={GP} x1={20} z1={20} y={12} />
            <polygon points={[GP(0, 0, 0), GP(20, 0, 0), GP(20, 0, 20), GP(0, 0, 20)].map((q) => q.join(',')).join(' ')} fill={VIO} fillOpacity={0.4 * baseV} stroke={VIO} strokeWidth={4} />
          </g>
        )}
        {tvO > 0 && topView(830, 500, 12, tvO, 1, frame, 0)}
        {tvO > 0 && <Lbl p={[830 + 120, 500 + 120]} text="" size={10} />}
      </Stage>
      <div style={{ opacity: leftOut }}>
        <Tag x={900} y={150} start={L(scene, 1, 0.4)} out={L(scene, 2, 0)} color={WLINE} size={52}>水量不变</Tag>
        <Eq x={1120} y={290} start={L(scene, 2, 0.3)} size={60} tex={`${T.B} = 20 \\times 20 = 400`} />
        <Eq x={1120} y={400} start={L(scene, 2, 0.72)} size={60} tex={`${T.V} = 400 \\times {\\color{#f59f0a}12} = {\\color{#0cc281}4800}`} />
        <Eq x={1120} y={540} start={L(scene, 3, 0.55)} size={64} tex="400 - 100 = {\color{#7b61ff}300}" />
        <Tag x={1120} y={650} start={L(scene, 3, 0.8)} color={VIO} size={48}>300 cm²</Tag>
        <Tag x={1120} y={760} start={L(scene, 4, 0.5)} color={GRN} size={44}>还是棱柱 ✓</Tag>
      </div>
      <Eq x={900} y={140} start={L(scene, 5, 0.4)} size={84} tex={`{\\color{#f59f0a}h} = \\dfrac{${T.V}}{${T.B}}`} />
      <Eq x={900} y={360} start={L(scene, 6, 0.3)} size={76} tex={`{\\color{#f59f0a}h} = \\dfrac{4800}{300} = {\\color{#f59f0a}16}`} />
      <AnswerChip x={900} y={585} start={L(scene, 6, 0.88)} text="16" />
      <Chime at={L(scene, 6, 0.97)} />
      <Eq x={1250} y={610} start={L(scene, 7, 0.2)} size={70} tex="16 < 40" />
      <Mk x={1580} y={625} ok start={L(scene, 7, 0.45)} />
    </>
  );
};

export const Ex2Wrong: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = (i: number): Partial<ChipS> => {
    const t = [L(scene, 1, 0.3), L(scene, 4, 0.55), -1, L(scene, 5, 0.55), L(scene, 2, 0.4)][i];
    return t >= 0 ? { dim: t } : { right: undefined };
  };
  const chips = EX2_CH.map((c, i) => ({ node: c, start: -40, ...st(i) }));
  const flash = pulse(f, L(scene, 2, 0.5), L(scene, 2, 0.9));
  const tvO = F(f, L(scene, 2, 0.2), 12) * (1 - F(f, L(scene, 3, 0), 10));
  const amber = F(f, L(scene, 3, 0.1), 12) * (1 - F(f, L(scene, 4, 0), 10));
  const ghost15 = ease(f, L(scene, 4, 0.5), 30);
  const band = F(f, L(scene, 4, 0.6), 12) * (1 - F(f, L(scene, 5, 0), 10));
  const l5 = F(f, L(scene, 5, 0.3), 12);
  const gy = 12 + 3 * ghost15;
  const out5 = F(f, L(scene, 5, 0), 10);
  const tint = amber > 0 ? { y0: 0, y1: 12, color: AMB, o: amber } : band > 0 ? { y0: 12, y1: 15, color: AMB, o: band } : l5 > 0 ? { y0: 0, y1: 40, color: AMB, o: 0.6 * l5 } : undefined;
  return (
    <>
      <Stage>
        <TankW w={12} brick={1} waterDash ghost={f >= L(scene, 4, 0.5) && l5 <= 0 ? { y: gy, o: 1 - 0.7 * band * 0 } : l5 > 0 ? { y: 22, o: l5 } : undefined} tint={tint} />
        <Depth p={[PW(0, 6, 0)[0] - 70, PW(0, 6, 0)[1]]} text="12" before={1} />
        {l5 > 0 && <Lbl p={[PW(20, 22, 20)[0] + 60, PW(20, 22, 20)[1] - 10]} text="✗" size={80} color={C.red} o={l5} />}
        {topView(1620, 270, 10, tvO, 1, 0, flash)}
      </Stage>
      <Ch f={f} x={900} y={130} items={chips} />
      <div style={{ opacity: 1 - out5 }}>
        <Eq x={900} y={470} start={L(scene, 3, 0.55)} size={56} tex="10 \times 10 \times 12 = 1200" />
        <Eq x={900} y={550} start={L(scene, 4, 0.2)} size={56} tex="1200 \div 400 = 3" />
        <Eq x={900} y={630} start={L(scene, 4, 0.4)} size={56} tex="12 + 3 = 15" />
        <Tag x={900} y={720} start={L(scene, 4, 0.72)} color={AMB} size={44}>更多砖块没入水中</Tag>
      </div>
      <Eq x={900} y={250} start={L(scene, 1, 0.35)} size={52} tex="12:\ \text{忽略了砖块}" />
      <Eq x={900} y={330} start={L(scene, 2, 0.4)} size={52} tex="48:\ 4800 \div 100" />
      <Eq x={900} y={470} start={L(scene, 5, 0.3)} size={56} tex="10 \times 10 \times 40 = 4000" />
      <Eq x={900} y={550} start={L(scene, 5, 0.5)} size={56} tex="4000 \div 400 = 10" />
      <Eq x={900} y={630} start={L(scene, 5, 0.7)} size={56} tex="12 + 10 = 22" />
      <Tag x={900} y={720} start={L(scene, 5, 0.8)} color={C.red} size={44}>砖顶会露出 22 以上</Tag>
    </>
  );
};
void [Arrow, Tex, TankF, Ex2Fig, Glass];
