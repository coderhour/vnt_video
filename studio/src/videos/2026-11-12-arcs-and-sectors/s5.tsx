import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BandFig, BA } from './band';
import { AngleArc, BLUE_FILL, CHEESE, CUT, Clock, F, Ln, PT, Sh, Slice, Stamp, TexChip, arcD, pul, sectorD, wd } from './geo';
import { AMB, BLU, Eq, GRN, Lbl, Say, Tag, VIO, tG, tR, tT, tU } from './parts';

// =====================================================================================
const CARD: [number, number][] = [[60, 110], [680, 110], [1300, 110]];
const CW = 580;
const CHH = 650;

const Card: React.FC<{ i: number; start: number }> = ({ i, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return <div style={{ position: 'absolute', left: CARD[i][0], top: CARD[i][1], width: CW, height: CHH, background: C.card, borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: Math.min(1, s * 2), transform: `scale(${0.96 + 0.04 * s})` }} />;
};

const Row: React.FC<{ x: number; y: number; tex: string; start: number; ok?: boolean; size?: number; note?: string }> = ({ x, y, tex, start, ok, size = 50, note }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
      {ok !== undefined && (
        <svg width={50} height={50} viewBox="-30 -30 60 60">
          <Stamp p={[0, 0]} ok={ok} s={0.85} />
        </svg>
      )}
      {note && <span style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>{note}</span>}
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = at(scene, 0);
  const s1 = at(scene, 1);
  const s2 = at(scene, 2);
  const R = 215;
  const A2: Pt = [CARD[0][0] + 290, CARD[0][1] + 255];
  const S = 29;
  const C3: Pt = [CARD[1][0] + 290, CARD[1][1] + 235];
  const C4: Pt = [CARD[2][0] + 290, CARD[2][1] + 215];
  const S4 = 26;
  const m = -30;
  const sect = (c: Pt, s: number) => <path d={sectorD(c, 6 * s, m, 90)} fill={BLUE_FILL} opacity={0.95} />;
  const dia = wd(scene, 0, 'eighteen inches');
  const cx = (i: number) => CARD[i][0] + 40;
  return (
    <>
      <Card i={0} start={s0} />
      <Card i={1} start={s1} />
      <Card i={2} start={s2} />
      <Stage>
        <g opacity={F(f, s0, 10)}>
          <circle cx={A2[0]} cy={A2[1]} r={R} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" opacity={0.45} />
          <Slice c={A2} R={R} a0={50} a1={130} fill={CHEESE} rc={VIO} rw={8} aw={10} />
          <Ln a={PT(A2, R, 180)} b={PT(A2, R, 0)} color={C.red} w={9} p={F(f, dia, 14)} />
          <Lbl p={[A2[0], A2[1] + 48]} text="18" size={56} color={C.red} o={F(f, dia + 10, 10)} />
          <Lbl p={[A2[0] - 130, A2[1] - 110]} text="9" size={56} color={VIO} o={F(f, wd(scene, 0, 'r is nine'), 10)} />
        </g>
        <g opacity={F(f, s1, 10)}>
          <Clock c={C3} S={S} minA={m} hourA={-10} numSize={0} />
          {sect(C3, S)}
          <Clock c={C3} S={S} minA={m} hourA={-10} numSize={0} rimO={0} />
          <Sh d={arcD(C3, 6 * S, m, 90)} stroke={GRN} w={11} o={F(f, wd(scene, 1, 'Four pi'), 10)} />
        </g>
        <g opacity={F(f, s2, 10)}>
          <Clock c={C4} S={S4} minA={m} hourA={-10} numSize={0} />
          {sect(C4, S4)}
          <path d={sectorD(C4, 6 * S4, 70, 90)} fill={C.red} opacity={0.6 * F(f, wd(scene, 2, 'Twenty minutes'), 10)} />
          <AngleArc c={C4} R={55} a0={-30} a1={90} o={F(f, wd(scene, 2, 'Turn it'), 10)} w={7} />
          <Clock c={C4} S={S4} minA={m} hourA={-10} numSize={0} rimO={0} />
        </g>
      </Stage>
      <Say x={cx(0)} y={CARD[0][1] + 8} start={s0} size={38} weight={900} w={300} color={C.muted}>Trap 1</Say>
      <Say x={cx(1)} y={CARD[1][1] + 8} start={s1} size={38} weight={900} w={300} color={C.muted}>Trap 2</Say>
      <Say x={cx(2)} y={CARD[2][1] + 8} start={s2} size={38} weight={900} w={300} color={C.muted}>Trap 3</Say>
      <Row x={cx(0)} y={CARD[0][1] + 505} tex={`{\\color{#ef4343}r = 18 \\Rightarrow 8\\pi}`} start={wd(scene, 0, 'With r as')} ok={false} />
      <Row x={cx(0)} y={CARD[0][1] + 580} tex={`{\\color{#21c45d}r = 9 \\Rightarrow 4\\pi}`} start={wd(scene, 0, 'so r is nine')} ok />
      <Row x={cx(1)} y={CARD[1][1] + 505} tex={`${tG('4\\pi')}`} start={wd(scene, 1, 'Four pi')} note="length (arc)" />
      <Row x={cx(1)} y={CARD[1][1] + 580} tex={`${tU('12\\pi')}`} start={wd(scene, 1, 'The swept area')} note="area (sector)" />
      <Row x={cx(2)} y={CARD[2][1] + 405} tex={`{\\color{#ef4343}20^\\circ}`} start={wd(scene, 2, 'Twenty minutes is not')} ok={false} />
      <Row x={cx(2)} y={CARD[2][1] + 480} tex={`${tT('120^\\circ')}`} start={wd(scene, 2, 'Turn it')} ok />
      <Row x={cx(2)} y={CARD[2][1] + 550} tex={`\\dfrac{20}{60}\\ \\text{of a turn}`} size={46} start={wd(scene, 2, 'fraction')} />
    </>
  );
};

// =====================================================================================
const MIN: [number, string, number][] = [[90, '\\dfrac14', 0], [120, '\\dfrac13', 1], [60, '\\dfrac16', 2], [45, '\\dfrac18', 3], [30, '\\dfrac{1}{12}', 4]];
const WC = ['#bfeedb', '#a5e6cc', '#8fe0bf'];
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const key = ['Ninety', 'one twenty', 'sixty', 'forty-five', 'thirty'].map((p) => wd(scene, 1, p));
  const tClock = at(scene, 2, 0.0);
  const tMin = wd(scene, 2, 'a minute hand');
  const tHr = wd(scene, 2, 'An hour hand');
  const pizzaOut = F(f, tClock, 10);
  const CC: Pt = [480, 430];
  const S = 36;
  const tick = ease(f, tMin + 10, 14);
  const back = ease(f, tHr - 6, 10);
  const hr = ease(f, tHr + 10, 22);
  const minA = 90 - 6 * tick * (1 - back);
  const hourA = 90 - 30 * hr;
  return (
    <>
      <Say x={80} y={120} start={0} out={tClock} size={86} weight={900} w={1200}>Friendly angles</Say>
      <div style={{ opacity: 1 - pizzaOut }}>
        <Stage>
          {MIN.map(([deg, , i]) => {
            const c: Pt = [230 + 345 * i, 380];
            const o = F(f, key[i], 12);
            return (
              <g key={deg} opacity={o}>
                <circle cx={c[0]} cy={c[1]} r={105} fill={CHEESE} stroke={CUT} strokeWidth={5} />
                <path d={sectorD(c, 105, 0, deg)} fill={BLUE_FILL} />
                <Slice c={c} R={105} a0={0} a1={deg} ro={1} rc={VIO} rw={5} ao={0} />
                <AngleArc c={c} R={52} a0={0} a1={deg} w={7} />
              </g>
            );
          })}
        </Stage>
        {MIN.map(([deg, fr, i]) => (
          <Eq key={deg} x={230 + 345 * i - 135} y={520} start={key[i]} size={50} tex={`${tT(`${deg}^\\circ`)} = ${tU(fr)}`} />
        ))}
      </div>
      <div style={{ opacity: F(f, tClock, 10) }}>
        <Stage>
          <Clock c={CC} S={S} minA={minA} hourA={hourA} numSize={34} />
          <path d={sectorD(CC, 6 * S, 90 - 6, 90)} fill={AMB} opacity={0.6 * tick * (1 - back)} />
          <path d={sectorD(CC, 3.5 * S, 60, 90)} fill={AMB} opacity={0.5 * hr} />
        </Stage>
        <Eq x={900} y={230} start={tMin + 14} size={64} tex={`1\\text{ minute} \\to ${tT('6^\\circ')}`} />
        <Eq x={900} y={380} start={tHr + 14} size={64} tex={`1\\text{ hour} \\to ${tT('30^\\circ')}`} />
      </div>
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c: Pt = [330, 330];
  const R = 150;
  const t0 = at(scene, 0, 0.2);
  const t1 = at(scene, 1, 0.05);
  const t1b = at(scene, 1, 0.55);
  const t2 = at(scene, 2, 0.1);
  const cards: [string, string][] = [['Pizza: area + perimeter', BLU], ['Clock: time → angle', AMB], ['Band: arcs = one circle', GRN]];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 735, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="12 10" opacity={0.3} />
        <Slice c={c} R={R} a0={25} a1={125} fill={BLUE_FILL} fo={0.8 + 0.2 * pul(f, t1b, 30)} ac={GRN} aw={8 + 9 * (F(f, t1, 12) * (1 - F(f, t1b, 12)))} />
        <AngleArc c={c} R={45} a0={25} a1={125} text="θ" size={50} lr={78} />
        <Lbl p={PT(c, R * 0.55, 25)} text="r" size={46} color={VIO} />
      </Stage>
      <Tag x={100} y={520} start={at(scene, 0, 0.5)} color={AMB} size={40}>θ in degrees</Tag>
      <Tag x={100} y={600} start={at(scene, 0, 0.7)} color={VIO} size={40}>r = radius</Tag>
      <Tag x={100} y={680} start={wd(scene, 3, 'Find the fraction')} color={C.ink} size={40}>Find the fraction first</Tag>
      <Eq x={640} y={122} start={t0} size={62} tex={`${tU('\\text{sector}')} = \\dfrac{${tT()}}{360}\\ \\text{of the circle}`} />
      <Eq x={640} y={288} start={t1} size={62} tex={`${tG('\\text{arc}')} = \\dfrac{${tT()}}{360}\\cdot 2\\pi ${tR('r')}`} />
      <Eq x={640} y={454} start={t1b} size={62} tex={`${tU('\\text{area}')} = \\dfrac{${tT()}}{360}\\cdot \\pi ${tR('r')}^2`} />
      <Eq x={640} y={620} start={t2} size={62} tex={`\\text{perimeter} = ${tG('\\text{arc}')} + 2${tR('r')}`} />
      {cards.map(([t, col], i) => (
        <Tag key={t} x={[90, 550, 960][i]} y={770} start={at(scene, 2, 0.5 + i * 0.15)} color={col} size={36}>
          {t}
        </Tag>
      ))}
      <SignOff start={at(scene, 3, 0.6)} text="Go grab a slice!" />
    </>
  );
};
void [BA, TexChip];
