import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  ArcBetween, BLUE, Card3060, FigH, FigQ, FigT, FigX, HV, QBOX, QDIA, QTB, QTL, QTR, QTT, TA, TB, TC, TM, XH, XLEN, XO, XP, dirAng, lerp, mid, polar,
} from './figs';
import {
  AMB, Arc, Chime, Chips, Cross, Dot, Eq, GRN, Lbl, Mk, Pg, R3, RightMark, Say, Seg, SLUG, Tag, TICK, TexAt, Ticks, TokRow, VIO, cl, pulse, tA, tB, tH, tR, tS, view, win,
  type ChipState, type Tok,
} from './parts';

export { SLUG };

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const GREY = '#8a91a0';
const H_EQ = `${tH('h')} = \\dfrac{\\sqrt3}{2}${tS('s')}`;
const A_EQ = `${tA('A')} = \\dfrac{\\sqrt3}{4}${tS('s')}^2`;

// Figure T view (right half): B(1060,700) .. C(1570,700), A(1315,258)
const TV = view(1060, 660, 85);
const PX = 70; // left panel x

// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const HM = view(1450, 520, 70);
  const t2 = at(scene, 1, 0.0);
  return (
    <>
      <Stage>
        <FigH m={HM} sideTick={1} bottom4={1} q={1} />
      </Stage>
      <Say x={90} y={330} start={8} out={t2} size={92} weight={900}>Regular hexagon</Say>
      <Say x={90} y={450} start={20} out={t2} size={92} weight={900} color={VIO}>side 4</Say>
      <Say x={90} y={290} start={t2 + 6} size={112} weight={900} w={1000}>
        The <span style={{ color: VIO }}>Equilateral</span> Triangle
      </Say>
    </>
  );
};

const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigT
          m={TV}
          draw={F(f, at(scene, 0, 0.02), 36)}
          ticks={F(f, at(scene, 0, 0.3))}
          sides={[F(f, at(scene, 0, 0.62)), F(f, at(scene, 0, 0.62)), F(f, at(scene, 0, 0.62))]}
          arcs={F(f, at(scene, 1, 0.3))}
          arcLab={F(f, at(scene, 1, 0.5))}
          hp={F(f, at(scene, 2, 0.1), 30)}
          rm={F(f, at(scene, 2, 0.6))}
          hLab={F(f, at(scene, 2, 0.5))}
        />
      </Stage>
      <Say x={PX} y={230} start={at(scene, 0, 0.1)} size={80} weight={900}>3 equal sides</Say>
      <Eq x={PX} y={360} start={at(scene, 0, 0.62)} tex={`${tS('s')} = \\text{side length}`} size={64} />
      <Eq x={PX} y={480} start={at(scene, 1, 0.55)} tex={`${tB('60°')} + ${tB('60°')} + ${tB('60°')} = 180°`} size={64} />
      <Eq x={PX} y={600} start={at(scene, 2, 0.45)} tex={`${tH('h')} = \\text{height}`} size={64} />
    </>
  );
};

const Outline: React.FC<{ x: number; y: number; start: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 52, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `7px solid ${color}`, color, borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s }}>
      {children}
    </div>
  );
};

const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = pulse(f, at(scene, 0, 0.4), at(scene, 0, 0.75));
  const g2 = pulse(f, at(scene, 1, 0.45), at(scene, 1, 0.9));
  const hToks: Tok[] = [
    { tex: tH('h'), show: F(f, at(scene, 0, 0.22), 10) },
    { tex: '=', show: F(f, at(scene, 0, 0.32), 10) },
    { tex: '\\dfrac{\\sqrt3}{2}', show: F(f, at(scene, 0, 0.42), 10), hl: g1 },
    { tex: tS('s'), show: F(f, at(scene, 0, 0.75), 10) },
  ];
  const aToks: Tok[] = [
    { tex: tA('A'), show: F(f, at(scene, 1, 0.3), 10) },
    { tex: '=', show: F(f, at(scene, 1, 0.4), 10) },
    { tex: '\\dfrac{\\sqrt3}{4}', show: F(f, at(scene, 1, 0.5), 10), hl: g2 },
    { tex: `${tS('s')}^2`, show: F(f, at(scene, 1, 0.8), 10) },
  ];
  return (
    <>
      <Stage>
        <FigT m={TV} ticks={1} sides={[1, 1, 1]} hp={1} rm={1} hLab={1} fillA={F(f, at(scene, 1, 0.5), 16)} hGlow={g1} />
      </Stage>
      <TokRow x={PX} y={140} toks={hToks} size={84} />
      <Eq x={PX + 10} y={370} start={at(scene, 1, 0.0)} tex="\sqrt3 = \text{“root three”}" size={52} color={C.muted} />
      <TokRow x={PX} y={450} toks={aToks} size={84} />
      <Outline x={PX} y={720} start={at(scene, 2, 0.2)} color={C.red}>all 3 sides equal</Outline>
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const back = F(f, at(scene, 2, 0.93), 6);
  const two = F(f, at(scene, 0, 0.05), 6) * (1 - back);
  const sqrt3 = F(f, at(scene, 0, 0.7), 8) * (1 - back);
  return (
    <>
      <Stage>
        <FigT
          m={TV}
          ticks={1}
          sides={[1, 1, 1]}
          sTex={two > 0.5 ? '2' : 's'}
          hp={1}
          rm={1}
          hLab={1}
          hTex={sqrt3 > 0.5 ? '\\sqrt3' : 'h'}
          half={F(f, at(scene, 2, 0.05)) * (1 - back)}
          halfTex={['1', '']}
          fillA={F(f, at(scene, 1, 0.5), 16) * (1 - back)}
        />
      </Stage>
      <Eq x={PX} y={140} start={at(scene, 0, 0.35)} tex={`${tH('h')} = \\dfrac{\\sqrt3}{2}\\cdot ${tS('2')} = \\sqrt3`} size={68} />
      <Eq x={PX} y={360} start={at(scene, 1, 0.3)} tex={`${tA('A')} = \\dfrac{\\sqrt3}{4}\\cdot 4 = \\sqrt3`} size={68} />
      <Eq x={PX} y={580} start={at(scene, 2, 0.1)} tex={`1^2 + (\\sqrt3)^2 = 1 + 3 = 4 = ${tS('2')}^2`} size={64} />
      <Mk x={PX + 250} y={710} ok start={at(scene, 2, 0.8)} />
      <Tag x={PX} y={700} start={at(scene, 2, 0.8)} color={C.green} size={52}>It fits!</Tag>
    </>
  );
};

// =====================================================================================
// Proof
// =====================================================================================
const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const split = F(f, at(scene, 0, 0.55), 14);
  const ring = pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.9));
  const Mp = TV(TM);
  const b60 = pulse(f, at(scene, 1, 0.2), at(scene, 1, 0.55));
  const cardO = F(f, at(scene, 4, 0.25));
  const g2 = pulse(f, at(scene, 5, 0.25), at(scene, 6, 0.0));
  const g1 = pulse(f, at(scene, 6, 0.1), at(scene, 6, 0.5));
  const g3 = pulse(f, at(scene, 7, 0.2), at(scene, 7, 0.7));
  const hlen = F(f, at(scene, 7, 0.55));
  return (
    <>
      <Stage>
        <FigT
          m={TV}
          ticks={0}
          hp={1}
          hGlow={pulse(f, at(scene, 0, 0.2), at(scene, 0, 0.6)) + pulse(f, at(scene, 7, 0.15), at(scene, 7, 0.9))}
          hLab={F(f, at(scene, 7, 0.5))}
          rm={F(f, at(scene, 1, 0.4))}
          tintL={split}
          tintR={split}
          arcBo={F(f, at(scene, 1, 0.1))}
          arc60B={b60}
          arcBLab={F(f, at(scene, 1, 0.3)) * (1 - F(f, at(scene, 2, 0.1)))}
          arc30={F(f, at(scene, 2, 0.6))}
          sides={[0, F(f, at(scene, 5, 0.3)), 0]}
          abGlow={pulse(f, at(scene, 5, 0.1), at(scene, 5, 0.6))}
          half={F(f, at(scene, 6, 0.2))}
          midTick={pulse(f, at(scene, 6, 0.55), at(scene, 6, 0.95))}
        >
          {ring > 0 && <circle cx={Mp[0] - 14} cy={Mp[1] - 14} r={22 + 20 * ring} fill="none" stroke={C.red} strokeWidth={7} opacity={ring} />}
          <Card3060 x={1700} y={330} o={cardO} glow1={g1} glow2={g2} glow3={g3} />
        </FigT>
      </Stage>
      <Eq x={PX} y={190} start={at(scene, 2, 0.45)} tex={`180° - ${tB('60°')} - 90° = ${tB('30°')}`} size={60} />
      <Tag x={PX} y={290} start={at(scene, 3, 0.2)} color={BLUE} size={46}>30° · 60° · 90°</Tag>
      <Eq x={PX} y={385} start={at(scene, 5, 0.5)} tex={`2 \\to ${tS('s')}`} size={64} />
      <Eq x={PX} y={480} start={at(scene, 6, 0.1)} tex={`1 \\to \\dfrac{${tS('s')}}{2}`} size={64} />
      <Eq x={PX} y={620} start={at(scene, 7, 0.55)} tex={`${tH('h')} = \\sqrt3 \\cdot \\dfrac{${tS('s')}}{2} = \\dfrac{\\sqrt3}{2}${tS('s')}`} size={60} />
      <Chime at={at(scene, 7, 0.95)} />
      <div style={{ opacity: hlen * 0 }} />
    </>
  );
};

const rot = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
const H3 = 3 * R3;
const BOX: Pt[] = [[0, 0], [6, 0], [6, H3], [0, H3]];
const CL: Pt = [1.5, H3 / 2];
const CR: Pt = [4.5, H3 / 2];

const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = TV;
  const box = F(f, at(scene, 0, 0.1), 36);
  const two = F(f, at(scene, 1, 0.3));
  const pieces = F(f, at(scene, 2, 0.05));
  const sl1 = F(f, at(scene, 2, 0.28), 35);
  const sl2 = F(f, at(scene, 2, 0.62), 35);
  const green = F(f, at(scene, 3, 0.1), 14);
  const swap = pulse(f, at(scene, 4, 0.35), at(scene, 4, 0.7));
  const rowsOut = at(scene, 6, 0.0);
  const big = pop(f, at(scene, 6, 0.1), 30);
  const dim = 1 - 0.85 * F(f, rowsOut, 12);
  const L: Pt[] = [TB, TM, TA];
  const R: Pt[] = [TM, TC, TA];
  const OL: Pt[] = [TB, [0, H3], TA];
  const OR: Pt[] = [[6, 0], [6, H3], TA];
  const gL = L.map((p) => rot(p, CL, 180 * sl1));
  const gR = R.map((p) => rot(p, CR, 180 * sl2));
  const toks1: Tok[] = [{ tex: tA('A') }, { tex: '=' }, { tex: '\\dfrac12' }, { tex: '\\cdot' }, { tex: tS('s') }, { tex: '\\cdot' }, { tex: tH('h'), hl: swap }];
  const toks2: Tok[] = [{ tex: tA('A') }, { tex: '=' }, { tex: '\\dfrac12' }, { tex: '\\cdot' }, { tex: tS('s') }, { tex: '\\cdot' }, { tex: `\\dfrac{\\sqrt3}{2}${tS('s')}`, hl: swap }];
  const bp = pop(f, at(scene, 6, 0.1), 30);
  void bp;
  return (
    <>
      <g />
      <div style={{ opacity: dim }}>
        <Stage>
          {/* pieces */}
          {pieces > 0 && green < 1 && (
            <>
              <Pg p={L} m={m} fill={VIO} fo={0.22} o={pieces} />
              <Pg p={R} m={m} fill={VIO} fo={0.22} o={pieces} />
              <Pg p={OL} m={m} fill={GREY} fo={0.25} o={pieces} />
              <Pg p={OR} m={m} fill={GREY} fo={0.25} o={pieces} />
            </>
          )}
          {green > 0 && (
            <>
              <Pg p={OL} m={m} fill={GREY} fo={0.28} o={1} />
              <Pg p={OR} m={m} fill={GREY} fo={0.28} o={1} />
            </>
          )}
          <FigT m={m} hp={1} sides={[F(f, at(scene, 0, 0.55)), 0, 0]} fillA={green}>
            <Poly pts={BOX.map(m)} color={BLUE} width={7} progress={box} />
            <TexAt p={[m([6, H3])[0] + 52, (m([6, 0])[1] + m([6, H3])[1]) / 2]} tex={tH('h')} size={60} o={F(f, at(scene, 0, 0.7))} />
            {two > 0 && (
              <>
                <Pg p={[[0, 0], [3, 0], [3, H3], [0, H3]]} m={m} stroke={BLUE} w={4} o={two} />
                <Pg p={[[3, 0], [6, 0], [6, H3], [3, H3]]} m={m} stroke={BLUE} w={4} o={two} />
              </>
            )}
            {sl1 > 0 && green < 1 && <Pg p={gL} m={m} fill={VIO} fo={0.4} stroke={VIO} w={6} o={1} />}
            {sl2 > 0 && green < 1 && <Pg p={gR} m={m} fill={VIO} fo={0.4} stroke={VIO} w={6} o={1} />}
          </FigT>
        </Stage>
      </div>
      <Eq x={PX} y={140} start={at(scene, 3, 0.45)} out={rowsOut} tex={toks1.map((t) => t.tex).join(' ')} size={64} />
      <div style={{ opacity: F(f, at(scene, 4, 0.2), 10) * (1 - F(f, rowsOut, 10)) }}>
        <TokRow x={PX} y={310} toks={toks2} size={64} />
      </div>
      <Eq x={PX} y={490} start={at(scene, 5, 0.15)} out={rowsOut} tex="\dfrac12 \cdot \dfrac{\sqrt3}{2} = \dfrac{\sqrt3}{4}" size={64} />
      <Eq x={PX} y={672} start={at(scene, 5, 0.6)} out={rowsOut} tex={`${tS('s')} \\cdot ${tS('s')} = ${tS('s')}^2`} size={64} />
      <Tag x={PX} y={775} start={at(scene, 3, 0.35)} out={rowsOut} color={GREY} size={46}>half the box</Tag>
      {big > 0 && (
        <div style={{ position: 'absolute', left: 410, top: 230, width: 1100, textAlign: 'center', transform: `scale(${0.5 + 0.5 * big})`, opacity: Math.min(1, big * 1.5), background: C.card, borderRadius: 40, padding: '34px 0', boxShadow: `0 0 0 8px ${C.primary}, 0 24px 80px rgba(12,194,129,0.35)` }}>
          <Tex tex={A_EQ} size={140} />
        </div>
      )}
      <Tag x={780} y={730} start={at(scene, 6, 0.55)} color={GREY} size={52}>half a box</Tag>
      <Confetti x={960} y={420} start={at(scene, 6, 0.15)} seed={21} />
      <Chime at={at(scene, 6, 0.95)} />
    </>
  );
};

// =====================================================================================
// Example 1: the hexagon
// =====================================================================================
const HM = view(1450, 480, 70);
const QCard: React.FC<{ x?: number; y?: number; w?: number; children: React.ReactNode }> = ({ x = 70, y = 140, w = 1000, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: 50, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};
const T = (s: string) => <Tex tex={s} size={50} />;

const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigH m={HM} sideTick={1} bottom4={1} q={1} cornerMarks={F(f, at(scene, 0, 0.6))} />
      </Stage>
      <QCard>
        A <Mark on={at(scene, 0, 0.2)}>regular hexagon</Mark> has <Mark on={at(scene, 0, 0.35)}>all six sides {T('4')}</Mark> and <Mark on={at(scene, 0, 0.55)}>all six angles equal</Mark>. <Mark on={at(scene, 0, 0.85)}>What is its area?</Mark>
      </QCard>
    </>
  );
};

const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const spokes = [0, 1, 2, 3, 4, 5].map((i) => F(f, at(scene, 0, 0.35 + i * 0.1), 14));
  const l6 = at(scene, 5, 0.0);
  const rev = at(scene, 6, 0.5);
  const hi = F(f, at(scene, 3, 0.1)) * (1 - F(f, at(scene, 5, 0.5), 10));
  const tint = [F(f, at(scene, 5, 0.5), 12), ...[1, 2, 3, 4, 5].map((i) => F(f, at(scene, 6, 0.04 + i * 0.07), 10))];
  const lab = [F(f, at(scene, 5, 0.75), 10), ...[1, 2, 3, 4, 5].map((i) => F(f, at(scene, 6, 0.08 + i * 0.07), 10))];
  void l6;
  return (
    <>
      <Stage>
        <FigH
          m={HM}
          sideTick={1}
          bottom4={1}
          spokes={spokes}
          spokeTicks={F(f, at(scene, 1, 0.5))}
          centerArcs={F(f, at(scene, 2, 0.3))}
          hi={hi}
          baseArcs={F(f, at(scene, 3, 0.1))}
          tri60={F(f, at(scene, 4, 0.3)) * (1 - F(f, at(scene, 5, 0.5), 10))}
          tint={tint}
          triLab={lab}
        />
      </Stage>
      <Eq x={PX} y={140} start={at(scene, 2, 0.5)} tex="360° \div 6 = 60°" size={60} />
      <Eq x={PX} y={225} start={at(scene, 3, 0.1)} tex={`180° - ${tB('60°')} = 120°`} size={60} />
      <Eq x={PX} y={340} start={at(scene, 3, 0.55)} tex="120° \div 2 = 60°" size={60} />
      <Tag x={PX} y={425} start={at(scene, 4, 0.5)} color={VIO} size={46}>equilateral, side 4</Tag>
      <Eq x={PX} y={520} start={at(scene, 5, 0.1)} tex={`\\dfrac{\\sqrt3}{4}\\cdot 4^2 = \\dfrac{\\sqrt3}{4}\\cdot 16 = 4\\sqrt3`} size={60} />
      <Eq x={PX} y={705} start={rev} tex="6 \times 4\sqrt3 = 24\sqrt3" size={72} color={C.green} />
      <Chime at={at(scene, 6, 0.95)} />
      <Confetti x={1000} y={760} start={rev} seed={5} />
    </>
  );
};

// =====================================================================================
// Example 2: tips in a square
// =====================================================================================
const QM = view(330, 740, 110);
const CH2 = ['14 - 8\\sqrt3', '4\\sqrt3 - 4', '32 - 16\\sqrt3', '64 - 32\\sqrt3', '16'];
const chips2 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = [0, 1, 2, 3].map((i) => F(f, at(scene, 1, 0.08 + i * 0.1), 14));
  const order = [0, 3, 2, 1]; // bottom, right, top, left drawn in turn
  void order;
  return (
    <>
      <Stage>
        <FigQ m={QM} tri={[tri[0], tri[1], tri[2], tri[3]]} sq={F(f, at(scene, 1, 0.65))} q={F(f, at(scene, 1, 0.7))} four={F(f, at(scene, 0, 0.7))} />
      </Stage>
      <QCard x={880} y={130} w={980}>
        A <Mark on={at(scene, 0, 0.4)}>square has side {T('4')}</Mark>. On each side, an <Mark on={at(scene, 1, 0.05)}>equilateral triangle is drawn inside</Mark>. Their tips make a small square. <Mark on={at(scene, 1, 0.75)}>What is its area?</Mark>
      </QCard>
      <Chips x={880} y={560} w={1000} rowH={118} items={chips2((i) => (i < 3 ? at(scene, 2, 0.2 + i * 0.22) : at(scene, 3, 0.2 + (i - 3) * 0.3)))} />
    </>
  );
};

const Pause2: React.FC<{ scene: Scene; q?: string; chips: ChipState[]; fig: React.ReactNode; rowH?: number }> = ({ scene, q, chips, fig, rowH = 118 }) => (
  <>
    <Stage>{fig}</Stage>
    <Chips x={880} y={140} w={1000} rowH={rowH} items={chips} />
    <Countdown scene={scene} seconds={5} x={1400} y={640} tick={TICK} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <Pause2 scene={scene} q="What is the small square's area?" chips={chips2(() => 0)} fig={<FigQ m={QM} sq={1} q={1} />} />
);

const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = QM;
  const px = (p: Pt) => m(p);
  const p2 = at(scene, 3, 0.0); // page 1 out
  const p3 = at(scene, 5, 0.7); // page 2 out
  const p4 = at(scene, 9, 0.0); // page 3 out
  const p5 = at(scene, 11, 0.0); // page 4 out
  const rev = at(scene, 8, 0.55);
  const done = F(f, rev, 8);
  const bottomH = F(f, at(scene, 0, 0.25), 22);
  const topH = F(f, at(scene, 2, 0.25), 22);
  const diagV = F(f, at(scene, 4, 0.2), 16);
  const diagH = F(f, at(scene, 5, 0.1), 16);
  const box = F(f, at(scene, 5, 0.25), 14);
  const halves = F(f, at(scene, 5, 0.6), 14);
  const T_ = QTB;
  const corners: [Pt, Pt, Pt][] = [
    [[QBOX[0][0], QBOX[2][1]], QTL, QTB],
    [[QBOX[1][0], QBOX[2][1]], QTB, QTR],
    [[QBOX[1][0], QBOX[0][1]], QTR, QTT],
    [[QBOX[0][0], QBOX[0][1]], QTT, QTL],
  ];
  const sub: Tok[] = [
    { tex: 'd^2' },
    { tex: '=' },
    { tex: '(4\\sqrt3 - 4)^2' },
  ];
  void sub;
  const X = 880;
  const dTok = F(f, at(scene, 7, 0.0), 10);
  const row8: Tok[] = [
    { tex: '(4\\sqrt3 - 4)^2' },
    { tex: '=' },
    { tex: '48', sub: '(4\\sqrt3)^2', subO: F(f, at(scene, 7, 0.5)) },
    { tex: '- 32\\sqrt3', sub: '2\\cdot4\\sqrt3\\cdot4', subO: F(f, at(scene, 7, 0.65)) },
    { tex: '+ 16', sub: '4^2', subO: F(f, at(scene, 7, 0.8)) },
  ];
  void dTok;
  return (
    <>
      <Stage>
        <FigQ m={m} sq={1} q={0} hiTri={[bottomH > 0 && f < at(scene, 2, 0.0) ? 1 : 0, 0, topH > 0 && f < at(scene, 4, 0.0) ? 1 : 0, 0]}>
          {/* bottom height */}
          {bottomH > 0 && <Seg a={px([2, 0])} b={lerp(px([2, 0]), px(QTB), bottomH)} color={AMB} w={9} dash="16 12" />}
          <TexAt p={px([2.62, 1.3])} tex="2\sqrt3" size={52} color={AMB} o={F(f, at(scene, 1, 0.1)) * (1 - F(f, at(scene, 2, 0.1), 8))} />
          <Seg a={[px(QTB)[0], 296]} b={[px(QTB)[0], px(QTB)[1] - 12]} color={AMB} w={7} o={F(f, at(scene, 1, 0.45)) * (1 - F(f, at(scene, 2, 0.1), 8))} />
          <Dot p={px(QTB)} color={AMB} r={10 + 8 * pulse(f, at(scene, 1, 0.25), at(scene, 1, 0.8))} o={F(f, at(scene, 1, 0.2))} />
          {/* top height */}
          {topH > 0 && <Seg a={px([2, 4])} b={lerp(px([2, 4]), px(QTT), topH)} color={AMB} w={9} dash="16 12" />}
          <TexAt p={px([2.75, 3.45])} tex="2\sqrt3" size={52} color={AMB} o={F(f, at(scene, 2, 0.55)) * (1 - F(f, at(scene, 4, 0.0), 8))} />
          {/* bracket on the left: 0 .. 4 - 2sqrt3 */}
          {(() => {
            const o = F(f, at(scene, 2, 0.7)) * (1 - F(f, at(scene, 4, 0.0), 8));
            const a = px([-0.3, 0]);
            const b = px([-0.3, 4 - 2 * R3]);
            return (
              o > 0 && (
                <g opacity={o}>
                  <path d={`M ${a[0] + 12} ${a[1]} L ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${b[0] + 12} ${b[1]}`} fill="none" stroke={VIO} strokeWidth={6} />
                </g>
              )
            );
          })()}
          <TexAt p={px([-1.7, 0.25])} tex="4 - 2\sqrt3" size={52} color={VIO} o={F(f, at(scene, 2, 0.7)) * (1 - F(f, at(scene, 4, 0.0), 8))} />
          {/* diagonals */}
          <Seg a={px(QTT)} b={lerp(px(QTT), px(QTB), diagV)} color={C.primary} w={10} o={diagV > 0 ? 1 : 0} />
          <Lbl p={[px([2, 2])[0] + 34, px([2, 2.9])[1]]} text="d" color={C.primary} o={F(f, at(scene, 4, 0.5))} size={60} />
          <Seg a={px(QTL)} b={lerp(px(QTL), px(QTR), diagH)} color={C.primary} w={10} o={diagH > 0 ? 1 : 0} />
          {/* box around the square and its four little boxes */}
          {box > 0 && <Pg p={QBOX} m={m} stroke={C.ink} w={5} o={box} dash="14 10" />}
          {halves > 0 && corners.map((c, i) => <Pg key={i} p={c} m={m} fill={GREY} fo={0.3} o={halves} />)}
        </FigQ>
      </Stage>
      <Tag x={400} y={228} start={at(scene, 1, 0.45)} out={at(scene, 2, 0.1)} color={AMB} size={44}>top corner!</Tag>
      {/* page 1 */}
      <Eq x={X} y={140} start={at(scene, 0, 0.3)} out={p2} tex={`${tH('h')} = \\dfrac{\\sqrt3}{2}\\cdot 4`} size={64} />
      <Eq x={X} y={330} start={at(scene, 1, 0.1)} out={p2} tex="\; = 2\sqrt3" size={64} />
      {/* page 2 */}
      <Eq x={X} y={140} start={at(scene, 3, 0.3)} out={p3} tex={`2\\sqrt3 - (4 - 2\\sqrt3)`} size={60} />
      <Eq x={X} y={235} start={at(scene, 3, 0.62)} out={p3} tex="= 2\sqrt3 - 4 + 2\sqrt3" size={60} />
      <Eq x={X} y={330} start={at(scene, 3, 0.85)} out={p3} tex="= 4\sqrt3 - 4" size={60} color={C.ink} />
      <Eq x={X} y={430} start={at(scene, 4, 0.5)} out={p3} tex={`d = 4\\sqrt3 - 4`} size={68} color={C.primary} />
      {/* page 3 */}
      <Eq x={X} y={125} start={at(scene, 5, 0.75)} out={p4} tex="\text{box} = d \times d" size={52} />
      <Eq x={X + 400} y={115} start={at(scene, 6, 0.3)} out={p4} tex="\Rightarrow\; \text{area} = \dfrac{d^2}{2}" size={56} />
      <div style={{ opacity: F(f, at(scene, 7, 0.1), 10) * (1 - F(f, p4, 10)) }}>
        <TokRow x={X} y={285} toks={row8} size={54} />
      </div>
      <Eq x={X} y={410} start={at(scene, 8, 0.1)} out={p4} tex="= 64 - 32\sqrt3" size={56} />
      <Eq x={X} y={480} start={at(scene, 8, 0.45)} out={p4} tex="\dfrac{64 - 32\sqrt3}{2} = 32 - 16\sqrt3" size={52} color={C.green} />
      {/* page 4: wrong choices */}
      <Eq x={X} y={140} start={at(scene, 10, 0.25)} out={p5} tex="\dfrac{\sqrt3}{4}\cdot 4 = \sqrt3" size={54} color={C.red} />
      <Eq x={X} y={300} start={at(scene, 10, 0.55)} out={p5} tex="d = 4 - 2\sqrt3 \;\Rightarrow\; 14 - 8\sqrt3" size={54} color={C.red} />
      <Eq x={X} y={140} start={at(scene, 11, 0.4)} tex="48 - 16 = 32" size={56} color={C.red} />
      <Eq x={X} y={225} start={at(scene, 11, 0.62)} tex="32 \div 2 = 16" size={56} color={C.red} />
      <Tag x={X} y={320} start={at(scene, 11, 0.8)} color={C.red} size={40}>(a − b)² ≠ a² − b²</Tag>
      <Chips
        x={880}
        y={650 - 95 * F(f, p4, 14)}
        w={1000}
        rowH={118}
        items={chips2(
          () => -20,
          [
            { dim: at(scene, 10, 0.2) },
            { dim: at(scene, 9, 0.2) },
            { right: rev },
            { dim: at(scene, 9, 0.6) },
            { dim: at(scene, 11, 0.2) },
          ],
        )}
        tags={{
          0: { text: 'wrong fraction', start: at(scene, 10, 0.25) },
          1: { text: 'the diagonal', start: at(scene, 9, 0.25) },
          3: { text: 'forgot ÷ 2', start: at(scene, 9, 0.65) },
          4: { text: 'each part', start: at(scene, 11, 0.25) },
        }}
      />
      <Chime at={at(scene, 8, 0.95)} />
      {done > 0 && <Confetti x={1350} y={500} start={rev} seed={9} />}
      <div style={{ display: 'none' }}>{T_[0]}</div>
    </>
  );
};

// =====================================================================================
// Example 3: hexagon on a circle
// =====================================================================================
const XM = view(1250, 735, 56);
const CH3 = ['\\dfrac{23\\sqrt3}{2}', '\\dfrac{47\\sqrt3}{2}', '24\\sqrt3', '\\dfrac{121\\sqrt3}{4}', '47\\sqrt3'];
const chips3 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH3.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sideLab = [0, 1, 2, 3, 4, 5].map((i) => F(f, at(scene, 1, 0.45 + i * 0.07), 10));
  return (
    <>
      <Stage>
        <FigX m={XM} circle={F(f, 4, 36)} hex={F(f, at(scene, 0, 0.35), 30)} sideLab={sideLab} q={F(f, at(scene, 1, 0.75))} />
      </Stage>
      <QCard x={70} y={130} w={1130}>
        A <Mark on={at(scene, 0, 0.3)}>hexagon has all six corners on a circle</Mark>. Its <Mark on={at(scene, 1, 0.3)}>sides, in order, are 3, 5, 3, 5, 3, 5</Mark>. <Mark on={at(scene, 1, 0.85)}>What is its area?</Mark>
      </QCard>
      <Chips x={70} y={470} w={1130} rowH={150} items={chips3((i) => (i < 3 ? at(scene, 2, 0.15 + i * 0.28) : at(scene, 3, 0.05 + (i - 3) * 0.4)))} />
    </>
  );
};

const Try3: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <FigX m={XM} q={1} />
    </Stage>
    <Chips x={70} y={130} w={1130} rowH={150} items={chips3(() => 0)} />
    <Countdown scene={scene} seconds={5} x={950} y={590} tick={TICK} />
  </>
);

const GR2 = '#6b7280';
const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = XM;
  const Hp = XH.map(m);
  const O = m(XO);
  const k = 50;
  const r = (i: number) => F(f, at(scene, 5, 0.1 + i * 0.1), 10);
  const piecesO = F(f, at(scene, 4, 0.05)) * (1 - F(f, at(scene, 5, 0.9), 10));
  const base = F(f, at(scene, 5, 0.05));
  const merge = F(f, at(scene, 5, 0.5));
  const all120 = F(f, at(scene, 5, 0.75));
  const inward = (i: number): Pt => {
    const d = Math.hypot(O[0] - Hp[i][0], O[1] - Hp[i][1]);
    return [Hp[i][0] + ((O[0] - Hp[i][0]) / d) * 84, Hp[i][1] + ((O[1] - Hp[i][1]) / d) * 84];
  };
  void r;
  void k;
  return (
    <>
      <Stage>
        <FigX m={m} radii={F(f, at(scene, 1, 0.15), 30)} radTicks={F(f, at(scene, 1, 0.6))} tint={F(f, at(scene, 2, 0.3))} sideLab={[1, 1, 1, 1, 1, 1]}>
          {/* centre arcs: three small (3-pieces) and bigger (5-pieces) */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ArcBetween key={`c${i}`} v={O} p={Hp[i]} q={Hp[(i + 1) % 6]} r={XLEN[i] === 3 ? 34 : 52} color={XLEN[i] === 3 ? BLUE : GR2} o={F(f, at(scene, 3, 0.25))} w={9} />
          ))}
          {/* highlighted pair of pieces */}
          {piecesO > 0 && (
            <>
              <Pg p={[XO, XH[0], XH[1]]} m={m} stroke={BLUE} w={8} o={piecesO} />
              <Pg p={[XO, XH[1], XH[2]]} m={m} stroke={GR2} w={8} o={piecesO} />
            </>
          )}
          {/* base angles */}
          {base > 0 && merge < 1 && (
            <>
              <ArcBetween v={Hp[0]} p={O} q={Hp[1]} r={34} color={BLUE} o={base * (1 - merge)} />
              <ArcBetween v={Hp[1]} p={O} q={Hp[0]} r={34} color={BLUE} o={base * (1 - merge)} />
              <ArcBetween v={Hp[1]} p={O} q={Hp[2]} r={50} color={GR2} o={base * (1 - merge)} />
              <ArcBetween v={Hp[2]} p={O} q={Hp[1]} r={50} color={GR2} o={base * (1 - merge)} />
            </>
          )}
          {merge > 0 && <ArcBetween v={Hp[1]} p={Hp[0]} q={Hp[2]} r={44} color={BLUE} o={merge} w={9} />}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const nxt = Hp[(i + 1) % 6];
            const prv = Hp[(i + 5) % 6];
            const dpos = inward(i);
            void nxt;
            void prv;
            return <Lbl key={`a${i}`} p={dpos} text="120°" color={BLUE} o={i === 1 ? Math.max(merge, all120) : all120} size={40} />;
          })}
        </FigX>
      </Stage>
      <Outline x={PX} y={150} start={at(scene, 0, 0.5)} color={VIO} size={50}>hunt for 60°</Outline>
      <Eq x={PX} y={280} start={at(scene, 3, 0.3)} tex={`3 \\times (\\text{one of each}) = 360°`} size={54} />
      <Eq x={PX} y={375} start={at(scene, 3, 0.7)} tex={`\\text{one of each} = 120°`} size={54} />
      <Eq x={PX} y={490} start={at(scene, 4, 0.3)} tex="180° + 180° = 360°" size={54} />
      <Eq x={PX} y={585} start={at(scene, 4, 0.7)} tex="360° - 120° = 240°" size={54} />
      <Eq x={PX} y={700} start={at(scene, 5, 0.75)} tex={`\\text{each corner } = 120°`} size={54} color={BLUE} />
    </>
  );
};

const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = XM;
  const Hp = XH.map(m);
  const rev = at(scene, 5, 0.6);
  const done = F(f, rev, 8);
  const ext = F(f, at(scene, 0, 0.35), 40);
  const ext0 = F(f, at(scene, 0, 0.1), 14);
  const circO = 1 - 0.7 * F(f, at(scene, 0, 0.3), 20);
  // corner triangles: [P, Ha, Hb]
  const corner: [Pt, number, number][] = [[XP[0], 1, 0], [XP[1], 3, 2], [XP[2], 5, 4]];
  const arcs60 = F(f, at(scene, 1, 0.3));
  const cornerTint = F(f, at(scene, 2, 0.1), 14);
  const P = XP.map(m);
  const ends: [number, number][] = [[1, 0], [2, 1], [3, 1], [4, 2], [5, 2], [0, 0]];
  void ends;
  // 6 extension segments: from hexagon vertex to the triangle corner
  const exts: [number, Pt][] = [[1, XP[0]], [2, XP[1]], [3, XP[1]], [4, XP[2]], [5, XP[2]], [0, XP[0]]];
  const small: Tok[] = [];
  void small;
  const wrongOut = at(scene, 6, 0.0);
  void wrongOut;
  return (
    <>
      <Stage>
        <FigX m={m} circleO={circO} sideLab={[1, 1 - F(f, at(scene, 3, 0.35)), 1, 1, 1, 1]}>
          {exts.map(([hi, pt], i) => (
            <g key={i}>
              <Seg a={Hp[hi]} b={lerp(Hp[hi], m(pt), ext0)} color={GREY} w={5} dash="12 10" o={ext0 > 0 && ext < 1 ? 1 : 0} />
              <Seg a={Hp[hi]} b={lerp(Hp[hi], m(pt), ext)} color={C.ink} w={7} o={ext > 0 ? 1 : 0} />
            </g>
          ))}
          {cornerTint > 0 &&
            corner.map(([p, a, b], i) => (
              <g key={i}>
                <Pg p={[p, XH[a], XH[b]]} m={m} fill={GREY} fo={0.3} o={cornerTint} />
                <circle cx={lerp(m(p), lerp(Hp[a], Hp[b], 0.5), 0.17)[0]} cy={lerp(m(p), lerp(Hp[a], Hp[b], 0.5), 0.17)[1]} r={22} fill={GREY} opacity={cornerTint} />
                <text x={lerp(m(p), lerp(Hp[a], Hp[b], 0.5), 0.17)[0]} y={lerp(m(p), lerp(Hp[a], Hp[b], 0.5), 0.17)[1] + 2} fill="#fff" fontSize={40} fontWeight={900} textAnchor="middle" dominantBaseline="central" opacity={cornerTint}>−</text>
              </g>
            ))}
          {/* 60° at the base of the corner triangle at P1 (line 2), then all apexes */}
          <ArcBetween v={Hp[0]} p={P[0]} q={Hp[1]} r={36} color={BLUE} o={arcs60} />
          <ArcBetween v={Hp[1]} p={P[0]} q={Hp[0]} r={36} color={BLUE} o={arcs60} />
          {corner.map(([p, a, b], i) => i > 0 && (
            <g key={`b${i}`}>
              <ArcBetween v={m(XH[a])} p={m(p)} q={m(XH[b])} r={36} color={BLUE} o={F(f, at(scene, 2, 0.1))} />
              <ArcBetween v={m(XH[b])} p={m(p)} q={m(XH[a])} r={36} color={BLUE} o={F(f, at(scene, 2, 0.1))} />
            </g>
          ))}
          {corner.map(([p, a, b], i) => (
            <ArcBetween key={`p${i}`} v={m(p)} p={m(XH[a])} q={m(XH[b])} r={30} color={BLUE} o={F(f, at(scene, 2, 0.5))} />
          ))}
          <Lbl p={m([5.5, -1.1])} text="11" color={VIO} o={F(f, at(scene, 3, 0.4))} size={56} />
          {/* answer: corners glow */}
          {done > 0 && <Poly pts={XH.map(m)} color={C.green} width={10} progress={done} />}
        </FigX>
        <ArcBetween v={m(XH[1])} p={m(XH[0])} q={m(XP[0])} r={0.001} color="none" o={0} />
      </Stage>
      <Eq x={PX} y={140} start={at(scene, 1, 0.45)} out={at(scene, 3, 0.0)} tex={`180° - 120° = ${tB('60°')}`} size={54} />
      <Eq x={PX} y={140} start={at(scene, 3, 0.55)} tex="\text{hexagon} = \text{big} - 3 \times \text{small}" size={50} />
      <Eq x={PX} y={215} start={at(scene, 4, 0.2)} tex="\text{big} = \dfrac{\sqrt3}{4}\cdot 121" size={50} />
      <Eq x={PX + 600} y={215} start={at(scene, 4, 0.6)} tex="\text{small} = \dfrac{\sqrt3}{4}\cdot 9" size={50} />
      <Eq x={PX} y={385} start={at(scene, 5, 0.1)} tex={`\\dfrac{\\sqrt3}{4}(121 - 27) = \\dfrac{\\sqrt3}{4}\\cdot 94 = \\dfrac{47\\sqrt3}{2}`} size={50} color={C.ink} />
      <Eq x={PX + 200} y={490} start={at(scene, 5, 0.25)} tex="27 = 3 \times 9" size={36} color={C.muted} />
      <Chips
        x={70}
        y={540}
        w={1130}
        rowH={114}
        fs={44}
        items={chips3(
          () => at(scene, 5, 0.45),
          [
            { dim: at(scene, 7, 0.4) },
            { right: rev },
            { dim: at(scene, 9, 0.4) },
            { dim: at(scene, 6, 0.4) },
            { dim: at(scene, 8, 0.4) },
          ],
        )}
        tags={{
          0: { text: '3 and 5 mixed up', start: at(scene, 7, 0.5) },
          2: { text: 'if regular', start: at(scene, 9, 0.5) },
          3: { text: 'no corners cut', start: at(scene, 6, 0.5) },
          4: { text: '√3 / 2 slip', start: at(scene, 8, 0.5) },
        }}
      />
      <Stage>
        <FigH m={view(1160, 620, 16)} draw={F(f, at(scene, 9, 0.5))} sideTick={F(f, at(scene, 9, 0.5))} tint={[1, 1, 1, 1, 1, 1].map(() => F(f, at(scene, 9, 0.6)))} />
      </Stage>
      <Chime at={at(scene, 5, 1.0)} />
      {done > 0 && <Confetti x={800} y={560} start={rev} seed={13} />}
    </>
  );
};

// =====================================================================================
// Traps
// =====================================================================================
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 3, 0.0);
  const figO = 1 - F(f, l4, 10);
  const nf = F(f, l4 + 4);
  const iso: Pt[] = ([TB, TC, [3, 4]] as Pt[]).map(TV);
  const Mp = TV([3, 0]);
  const o2 = at(scene, 2, 0.0);
  const o3 = at(scene, 3, 0.0);
  const bar = (len: number, y: number, color: string, label: string, o: number) => (
    <g opacity={o}>
      <rect x={PX} y={y} width={len} height={44} rx={14} fill={color} />
      <text x={PX + len + 24} y={y + 24} fontSize={46} fontWeight={900} fill={color} dominantBaseline="central">{label}</text>
    </g>
  );
  return (
    <>
      <div style={{ opacity: figO }}>
        <Stage>
          <FigT m={TV} ticks={1} sides={[1, 1, 1]} sTex="4" hp={1} rm={1} />
        </Stage>
      </div>
      <div style={{ opacity: nf }}>
        <Stage>
          <Poly pts={iso} color={C.ink} width={7} progress={1} />
          <Seg a={TV([3, 4])} b={Mp} color={AMB} w={9} dash="16 12" />
          <RightMark at={Mp} toward={TV([3, 4])} along={TV(TC)} s={22} />
          <Lbl p={[(iso[0][0] + iso[2][0]) / 2 - 50, (iso[0][1] + iso[2][1]) / 2]} text="5" color={VIO} size={60} />
          <Lbl p={[(iso[1][0] + iso[2][0]) / 2 + 50, (iso[1][1] + iso[2][1]) / 2]} text="5" color={VIO} size={60} />
          <Lbl p={[(iso[0][0] + iso[1][0]) / 2, iso[0][1] + 56]} text="6" color={VIO} size={60} />
          <Lbl p={[Mp[0] + 40, (Mp[1] + TV([3, 4])[1]) / 2]} text="4" color={AMB} size={60} />
        </Stage>
      </div>
      <Eq x={PX} y={130} start={at(scene, 0, 0.45)} tex={`\\dfrac{\\sqrt3}{4}\\cdot 16 = 4\\sqrt3`} size={64} color={C.green} />
      <Mk x={PX + 560} y={158} ok start={at(scene, 0, 0.8)} />
      <Eq x={PX} y={340} start={at(scene, 1, 0.35)} out={o2} tex={`${tR('\\dfrac{\\sqrt3}{2}\\cdot 16 = 8\\sqrt3')}`} size={64} />
      <Mk x={PX + 560} y={368} ok={false} start={at(scene, 1, 0.65)} out={o2} />
      <Say x={PX} y={540} start={at(scene, 1, 0.75)} out={o2} size={48} w={1000} color={C.muted}>
        <span style={{ whiteSpace: 'nowrap' }}>√3/2 → height · √3/4 → area</span>
      </Say>
      <Eq x={PX} y={340} start={at(scene, 2, 0.4)} out={o3} tex={`${tR('\\dfrac12\\cdot 4\\cdot 4 = 8')}`} size={64} />
      <Mk x={PX + 500} y={368} ok={false} start={at(scene, 2, 0.7)} out={o3} />
      <Stage>
        {bar(480, 570, VIO, 'side', F(f, at(scene, 2, 0.5)) * (1 - F(f, o3, 10)))}
        {bar(416, 640, AMB, 'height', F(f, at(scene, 2, 0.6)) * (1 - F(f, o3, 10)))}
      </Stage>
      <Eq x={PX} y={340} start={at(scene, 3, 0.55)} out={at(scene, 4, 0.0)} tex="\dfrac12\cdot 6\cdot 4 = 12" size={64} color={C.green} />
      <Mk x={PX + 520} y={368} ok start={at(scene, 3, 0.8)} out={at(scene, 4, 0.0)} />
      <Eq x={PX} y={340} start={at(scene, 4, 0.3)} tex={`${tR('\\dfrac{\\sqrt3}{4}\\cdot 25 \\ne 12')}`} size={64} />
      <Mk x={PX + 560} y={368} ok={false} start={at(scene, 4, 0.55)} />
      <Outline x={PX} y={540} start={at(scene, 4, 0.5)} color={C.red}>all 3 sides equal</Outline>
    </>
  );
};

// =====================================================================================
// Pro tips
// =====================================================================================
const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = TV;
  const pt = (p: Pt) => m(p);
  const O: Pt = [3, R3];
  const l2 = at(scene, 1, 0.0);
  const hexO = 1 - F(f, l2, 10);
  const figO = F(f, l2 + 4, 10);
  const HMt = view(1350, 470, 58);
  const tri = [0, 1, 2].map((i) => F(f, at(scene, 1, 0.12 + i * 0.12), 12));
  const feet: Pt[] = [[3, 0], [1.5, 1.5 * R3], [4.5, 1.5 * R3]];
  const same = F(f, at(scene, 2, 0.1), 10);
  const circ = F(f, at(scene, 2, 0.6), 30);
  const oc = F(f, at(scene, 3, 0.35), 30);
  const rLab = (i: number, p: Pt) => {
    const q = lerp(pt(O), pt(p), 0.5);
    return q;
  };
  void rLab;
  const sub = ['1', '2', '3'];
  return (
    <>
      <div style={{ opacity: hexO }}>
        <Stage>
          <FigH m={HMt} sideTick={1} spokes={[1, 1, 1, 1, 1, 1]} tint={[0, 1, 2, 3, 4, 5].map((i) => F(f, at(scene, 0, 0.35 + i * 0.09), 10))} />
          <Lbl p={HMt([0, -3.46 - 0.62])} text="s" color={VIO} size={60} />
        </Stage>
        <Eq x={PX} y={260} start={at(scene, 0, 0.55)} tex={`\\text{hexagon} = 6 \\times \\dfrac{\\sqrt3}{4}${tS('s')}^2`} size={64} />
      </div>
      <div style={{ opacity: figO }}>
        <Stage>
          {tri.map((t, i) => {
            const tris: Pt[][] = [[TB, TC, O], [TC, TA, O], [TA, TB, O]];
            const cols = [BLUE, VIO, C.primary];
            return <Pg key={i} p={tris[i]} m={m} fill={cols[i]} fo={0.22} o={t} />;
          })}
          <FigT m={m} ticks={0} hp={0} sides={[0, 0, 0]}>
            <Circle c={pt(O)} r={170 * R3} color={VIO} o={oc} progress={oc} />
            <Circle c={pt(O)} r={85 * R3} color={C.primary} o={circ} progress={circ} />
            {[TB, TC, TA].map((p, i) => <Seg key={i} a={pt(O)} b={pt(p)} color={GREY} w={5} o={F(f, at(scene, 1, 0.05)) * (i === 2 ? 0 : 1)} />)}
            <Seg a={pt(O)} b={pt(TA)} color={AMB} w={9} o={F(f, at(scene, 1, 0.05))} />
            <Seg a={pt(TA)} b={pt(TM)} color={AMB} w={6} dash="16 12" o={F(f, at(scene, 1, 0.05))} />
            {feet.map((p, i) => (
              <g key={i}>
                <Seg a={pt(O)} b={pt(p)} color={C.ink} w={6} dash="12 10" o={F(f, at(scene, 1, 0.5 + i * 0.1))} />
                <TexAt p={lerp(pt(O), pt(p), 0.55)} tex={same > 0.5 ? 'r' : `r_${sub[i]}`} size={52} color={C.ink} o={F(f, at(scene, 1, 0.55 + i * 0.1))} />
              </g>
            ))}
            <Dot p={pt(O)} color={C.ink} r={10} o={F(f, at(scene, 1, 0.05))} />
            <TexAt p={[pt(O)[0] - 80, pt(O)[1] - 215]} tex="\dfrac{2h}{3}" size={52} color={AMB} o={F(f, at(scene, 3, 0.2))} />
          </FigT>
        </Stage>
        <Eq x={PX} y={190} start={at(scene, 1, 0.6)} tex="\dfrac12 s\,r_1 + \dfrac12 s\,r_2 + \dfrac12 s\,r_3 = \dfrac12 s\,h" size={50} />
        <Eq x={PX} y={320} start={at(scene, 1, 0.9)} tex={`r_1 + r_2 + r_3 = ${tH('h')}`} size={60} />
        <Eq x={PX} y={420} start={at(scene, 2, 0.3)} tex={`r = \\dfrac{${tH('h')}}{3}`} size={64} color={C.primary} />
        <Tag x={PX + 330} y={450} start={at(scene, 2, 0.65)} color={C.primary} size={44}>inner circle</Tag>
        <Eq x={PX} y={620} start={at(scene, 3, 0.45)} tex={`R = \\dfrac{2${tH('h')}}{3}`} size={64} color={VIO} />
        <Tag x={PX + 400} y={650} start={at(scene, 3, 0.7)} color={VIO} size={44}>circle through corners</Tag>
      </div>
    </>
  );
};

const Circle: React.FC<{ c: Pt; r: number; color: string; o: number; progress: number }> = ({ c, r, color, o, progress }) =>
  o <= 0 ? null : <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} transform={`rotate(-90 ${c[0]} ${c[1]})`} />;

// =====================================================================================
// Summary
// =====================================================================================
const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SM = view(130, 560, 70);
  const hToks: Tok[] = [
    { tex: tH('h'), show: F(f, at(scene, 0, 0.3), 10) },
    { tex: '=', show: F(f, at(scene, 0, 0.35), 10) },
    { tex: '\\dfrac{\\sqrt3}{2}', show: F(f, at(scene, 0, 0.4), 10) },
    { tex: tS('s'), show: F(f, at(scene, 0, 0.45), 10) },
  ];
  const aToks: Tok[] = [
    { tex: tA('A'), show: F(f, at(scene, 0, 0.7), 10) },
    { tex: '=', show: F(f, at(scene, 0, 0.75), 10) },
    { tex: '\\dfrac{\\sqrt3}{4}', show: F(f, at(scene, 0, 0.8), 10) },
    { tex: `${tS('s')}^2`, show: F(f, at(scene, 0, 0.88), 10) },
  ];
  const cards: [string, string][] = [
    ['Hexagon: 6 triangles', VIO],
    ['Square: where tips land', AMB],
    ['Circle hexagon: big triangle', GRN],
  ];
  return (
    <>
      <Stage>
        <FigT m={SM} draw={F(f, 4, 20)} ticks={1} sides={[1, 1, 1]} size={50} hp={1} rm={1} hLab={1} hTex="h" />
      </Stage>
      <TokRow x={700} y={120} toks={hToks} size={70} />
      <TokRow x={700} y={300} toks={aToks} size={104} />
      <Outline x={700} y={610} start={at(scene, 0, 0.9)} color={C.red} size={48}>equilateral only</Outline>
      <Say x={700} y={718} start={at(scene, 1, 0.3)} size={52} w={1150} color={C.ink}>30-60-90 halves · half a box</Say>
      {cards.map(([t, c], i) => (
        <Tag key={t} x={[90, 580, 1110][i]} y={790} start={at(scene, 2, 0.2 + i * 0.25)} color={c} size={40}>
          {t}
        </Tag>
      ))}
      <SignOff start={at(scene, 3, 0.6)} text="Now go try the challenge again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  names: Names,
  formula: Formula,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Core Formula" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Why √3/4 s²? + the triangle split by its height, no numbers.
export const Thumb: React.FC = () => {
  const m = view(55, 560, 90);
  return (
    <ThumbFrame
      chip="AMC 10 Formula"
      lines={[
        'Why',
        <span key="f" style={{ fontSize: 130 }}>
          <Tex tex={`\\tfrac{\\sqrt3}{4}${tS('s')}^2?`} size={130} />
        </span>,
      ]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <FigT m={m} tintL={1} tintR={1} hp={1} rm={1} arcBo={1} arcBLab={1} arc30={1} sides={[0, 1, 0]} half={1} hLab={1} size={56} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void [ease, Arc, Cross, GRN, Lbl, Ticks, polar, mid, dirAng, QTL, FigQ, TA, TB, TC, HV, QDIA, cl];
