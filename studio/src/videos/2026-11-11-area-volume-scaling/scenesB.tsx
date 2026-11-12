import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { Cup, CUTL, CUTR, FigE, FigT, HL, HR, TA0, TB0, TINT_BOT, TINT_TOP, TP, TTL, TTR } from './figs';
import { RedPill } from './scenesA';
import { AMB, BLU, Chime, Chips, Eq, F, Lbl, Pg, QCard, Say, Seg, T50, TICK, Tag, VIO, cl, pulse, tK, tX, view, win, type ChipState } from './parts';

const PX = 900;

// =====================================================================================
// Example 1: the parallel line (Figure E)
// =====================================================================================
const EM = view(150, 780, 55);
const E_NUM = (f: number, scene: Scene, show: { three: number; six: number; four: number; q: number }, size = 52) => (
  <>
    <Lbl p={EM([1.5, 7.6])} text="3" o={F(f, show.three, 8)} size={size} />
    <Lbl p={EM([0.05, 3.1])} text="6" o={F(f, show.six, 8)} size={size} />
    <Lbl p={EM([4, 7.3])} text="4" o={F(f, show.four, 8)} size={size} color={AMB} />
    <Lbl p={EM([6, 3])} text="?" o={F(f, show.q, 8)} size={80} color={C.muted} />
    <g display="none">{scene.id}</g>
  </>
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const show = { three: at(scene, 1, 0.45), six: at(scene, 1, 0.62), four: at(scene, 1, 0.93), q: at(scene, 2, 0.6) };
  return (
    <>
      <Stage>
        <FigE m={EM} tri={F(f, 4, 26)} de={F(f, at(scene, 1, 0.04), 20)} letters={F(f, at(scene, 0, 0.55), 10)} par={F(f, at(scene, 1, 0.3), 8)} tint={F(f, at(scene, 1, 0.8), 14)} trap={F(f, at(scene, 2, 0.5), 14)}>
          {E_NUM(f, scene, show)}
        </FigE>
      </Stage>
      <QCard>
        In triangle <Tex tex="ABC" size={50} />, <Mark on={at(scene, 0, 0.55)}>D is on <Tex tex="AB" size={50} /> and E is on <Tex tex="AC" size={50} /></Mark>. <Mark on={at(scene, 1, 0.1)}><Tex tex="DE" size={50} /> is parallel to <Tex tex="BC" size={50} /></Mark>. <Tex tex="AD = 3" size={50} />, <Tex tex="DB = 6" size={50} />, and <Mark on={at(scene, 1, 0.8)}>triangle <Tex tex="ADE" size={50} /> has area 4</Mark>. What is the area of <Mark on={at(scene, 2, 0.4)}>trapezoid <Tex tex="DBCE" size={50} /></Mark>, the bottom part?
      </QCard>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = EM([3, 9]);
  const B = EM([0, 0]);
  const rev = at(scene, 4, 0.55);
  const done = F(f, rev, 10);
  const rows: [string, number, number][] = [
    ['AB = 3 + 6 = 9', 2, 0.22],
    [`${tK()} = \\dfrac{9}{3} = 3`, 2, 0.68],
    [`${tK()}^2 = 9`, 3, 0.3],
    ['\\text{area } ABC = 4 \\times 9 = 36', 3, 0.62],
    ['36 - 4 = 32', 4, 0.3],
  ];
  const rowY = [270, 370, 540, 660, 770];
  const gAD = F(f, at(scene, 1, 0.5), 10);
  const gAB = F(f, at(scene, 1, 0.75), 10);
  return (
    <>
      <Stage>
        <FigE m={EM} tint={F(f, at(scene, 0, 0.55), 14)} big={F(f, at(scene, 0, 0.75), 14)} glowAD={gAD} trapFill={done}>
          {gAB > 0 && (
            <g opacity={gAB} stroke={BLU} strokeWidth={9} strokeLinecap="round">
              <line x1={A[0] - 30} y1={A[1]} x2={B[0] - 30} y2={B[1]} />
              <line x1={A[0] - 30} y1={A[1]} x2={A[0] - 8} y2={A[1]} />
              <line x1={B[0] - 30} y1={B[1]} x2={B[0] - 8} y2={B[1]} />
            </g>
          )}
          <Lbl p={EM([1.5, 7.6])} text="3" size={52} o={F(f, at(scene, 0, 0.9), 6) * (1 - F(f, at(scene, 3, 0.0), 6))} />
          <Lbl p={EM([4, 7.3])} text="4" size={52} color={AMB} />
          <Lbl p={EM([6, 3])} text="36" size={64} color={BLU} o={F(f, at(scene, 3, 0.9), 8) * (1 - F(f, at(scene, 4, 0.3), 8))} />
          <Lbl p={EM([6, 3])} text="32" size={72} color={C.green} o={F(f, at(scene, 4, 0.82), 8)} />
        </FigE>
      </Stage>
      <Tag x={PX} y={110} start={at(scene, 0, 0.2)} color={C.primary} size={46}>parallel → scaled copy</Tag>
      {rows.map(([t, l, p], i) => (
        <Eq key={i} x={PX} y={rowY[i] - 70 + (i < 2 ? 0 : 0)} start={at(scene, l, p)} tex={t} size={i === 3 ? 56 : 62} color={i === 4 ? C.green : C.ink} />
      ))}
      <Chime at={at(scene, 4, 0.97)} />
      {done > 0 && <Confetti x={450} y={600} start={rev} seed={4} />}
      <Say x={PX} y={260} start={at(scene, 1, 0.5)} out={at(scene, 2, 0.0)} size={50} weight={800} w={950}>
        <span style={{ color: AMB }}>AD</span> vs <span style={{ color: BLU }}>AB</span>: matching sides
      </Say>
    </>
  );
};

// =====================================================================================
// Example 2: the cone cup (Figure C)
// =====================================================================================
const CM = view(330, 790, 38);
const CH2 = ['16', '27', '28', '37', '48'];
const chips2 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lvl = 9 * F(f, at(scene, 1, 0.45), 30);
  return (
    <>
      <Stage>
        <Cup m={CM} level={lvl} dims={F(f, at(scene, 0, 0.75), 10)} dim9={F(f, at(scene, 1, 0.82), 10)} full={F(f, at(scene, 1, 0.15), 10)}>
          <Lbl p={CM([0, 10.5])} text="?" color={C.muted} size={80} o={F(f, at(scene, 2, 0.4), 10)} />
        </Cup>
      </Stage>
      <QCard>
        A <Mark on={at(scene, 0, 0.1)}>cone-shaped cup</Mark> stands point down. It is <Mark on={at(scene, 0, 0.6)}>12 cm tall</Mark> and <Mark on={at(scene, 1, 0.1)}>holds 64 mL</Mark> when full. The <Mark on={at(scene, 1, 0.6)}>water is 9 cm deep</Mark>. <Mark on={at(scene, 2, 0.3)}>How many more mL</Mark> will fill it to the top?
      </QCard>
      <Chips x={PX} y={700} items={chips2((i) => at(scene, 3, 0.2 + i * 0.12))} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; fig: React.ReactNode; chips: ChipState[]; q: string; chipsY?: number }> = ({ scene, fig, chips, q, chipsY = 140 }) => (
  <>
    <Stage>{fig}</Stage>
    <Say x={PX} y={chipsY + 100} start={0} size={60} weight={900}>{q}</Say>
    <Chips x={PX} y={chipsY} items={chips} />
    <Countdown scene={scene} seconds={5} x={1400} y={620} tick={TICK} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} q="How many more mL?" chips={chips2(() => 0)} fig={<Cup m={CM} />} />
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cross = F(f, at(scene, 1, 0.1), 26);
  const rev = at(scene, 5, 0.86);
  const done = F(f, rev, 8);
  const rowsOut = at(scene, 7, 0.0);
  const IM = view(1330, 450, 30);
  const icon = win(f, at(scene, 1, 0.55), at(scene, 2, 0.0));
  const cupBlue = f >= at(scene, 0, 0.55);
  const chipsIn = at(scene, 5, 0.1);
  const items = chips2((i) => chipsIn + i * 3, [
    { dim: at(scene, 6, 0.6) },
    {},
    { dim: at(scene, 7, 0.55) },
    { right: rev },
    { dim: at(scene, 8, 0.7) },
  ]);
  items[0].dim = at(scene, 8, 0.4);
  items[1].dim = at(scene, 6, 0.55);
  items[2].dim = at(scene, 7, 0.55);
  items[3].right = rev;
  items[4].dim = at(scene, 8, 0.75);
  const row = (l: number, p: number) => at(scene, l, p);
  return (
    <>
      <Stage>
        <Cup m={CM} level={9} cross={cross} par={F(f, at(scene, 1, 0.6), 10)} waterEdge={AMB} cupEdge={cupBlue ? BLU : C.ink} full={0}>
          <Lbl p={CM([0, 6.2])} text="27 mL" size={48} color={C.ink} o={F(f, at(scene, 4, 0.8), 10)} />
        </Cup>
        <g opacity={icon}>
          <FigE m={IM} size={36} />
        </g>
      </Stage>
      <Tag x={PX} y={130} start={row(0, 0.15)} out={row(1, 0.0)} color={AMB} size={44}>water: a smaller cone</Tag>
      <Tag x={PX} y={225} start={row(0, 0.55)} out={row(1, 0.0)} color={BLU} size={44}>full cup: the big cone</Tag>
      <Tag x={1330} y={490} start={row(1, 0.6)} out={row(2, 0.0)} color={C.primary} size={44}>like Example 1</Tag>
      <Eq x={PX} y={130} start={row(2, 0.3)} out={rowsOut} tex={`${tK()} = \\dfrac{9}{12} = \\dfrac{3}{4}`} size={62} />
      <Eq x={PX} y={305} start={row(3, 0.3)} out={rowsOut} tex={`${tK()}^3 = \\left(\\dfrac{3}{4}\\right)^3 = \\dfrac{27}{64}`} size={62} />
      <Eq x={PX} y={480} start={row(4, 0.15)} out={rowsOut} tex="\dfrac{27}{64} \times 64 = 27 \text{ mL}" size={62} />
      <Eq x={PX} y={650} start={row(5, 0.2)} out={rowsOut} tex="64 - 27 = 37" size={f >= rev ? 72 : 62} color={f >= rev ? C.green : C.ink} />
      <Eq x={PX} y={170} start={row(7, 0.12)} out={row(8, 0.0)} tex="\left(\dfrac{3}{4}\right)^2 \times 64 = 36 \to 64 - 36 = 28" size={52} color={C.red} />
      <Eq x={PX} y={170} start={row(8, 0.12)} out={row(9, 0.0)} tex="\dfrac{3}{4} \times 64 = 48 \to 64 - 48 = 16" size={52} color={C.red} />
      <Eq x={PX} y={150} start={row(9, 0.08)} tex="\dfrac{27}{64} < \dfrac{32}{64} = \dfrac{1}{2}" size={62} />
      <RedPill x={PX} y={330} start={row(9, 0.55)} size={44}>¾ of the height, less than ½ of the cup</RedPill>
      <Chips x={PX} y={760} items={items} tags={{ 1: { text: 'the water', start: row(6, 0.6) }, 2: { text: 'k²', start: row(7, 0.6) }, 4: { text: 'just k', start: row(8, 0.8) } }} />
      <Chime at={at(scene, 5, 0.97)} />
      {done > 0 && <Confetti x={1450} y={780} start={rev} seed={6} />}
    </>
  );
};

// =====================================================================================
// Example 3: the trapezoid (Figure T)
// =====================================================================================
const TM = view(120, 685, 30);
const CH3 = ['10', '12', '13', '14', '169'];
const chips3 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH3.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));
const XL: Pt = [15.9, 4];

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigT m={TM} cut={F(f, at(scene, 1, 0.08), 22)} tints={F(f, at(scene, 1, 0.55), 14)}>
          <Lbl p={TM([7.03, 11.5])} text="7" o={F(f, at(scene, 0, 0.78), 8)} />
          <Lbl p={TM([11.5, -1.3])} text="17" o={F(f, at(scene, 0, 0.95), 8)} />
          <Lbl p={TM(XL)} text="?" color={C.muted} size={64} o={F(f, at(scene, 2, 0.1), 8)} />
          <Lbl p={TM([16.9, 6.9])} text="=" size={56} color={C.muted} o={0} />
        </FigT>
      </Stage>
      <Tag x={660} y={600} start={at(scene, 1, 0.6)} color={C.ink} size={44}>equal areas</Tag>
      <QCard>
        A <Mark on={at(scene, 0, 0.1)}>trapezoid</Mark> has <Mark on={at(scene, 0, 0.55)}>parallel sides 7 and 17</Mark>. A <Mark on={at(scene, 1, 0.05)}>segment parallel to them, from leg to leg</Mark>, splits it into <Mark on={at(scene, 1, 0.5)}>two equal areas</Mark>. <Mark on={at(scene, 2, 0.05)}>How long is the segment?</Mark>
      </QCard>
      <Chips x={PX} y={720} items={chips3((i) => at(scene, 2, 0.35 + i * 0.1))} />
    </>
  );
};

const FigTstatic = (
  <FigT m={TM} tints={1}>
    <Lbl p={TM([7.03, 11.5])} text="7" />
    <Lbl p={TM([11.5, -1.3])} text="17" />
    <Lbl p={TM(XL)} text="?" color={C.muted} size={64} />
  </FigT>
);
export const Try3: SceneComponent = ({ scene }) => <Pause scene={scene} q="How long is the segment?" chips={chips3(() => 0)} fig={FigTstatic} />;

const Ratio: React.FC<{ y: number; cells: [string, string, string]; start: number; color?: string; size?: number }> = ({ y, cells, start, color = C.ink, size = 62 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const cols = [AMB, C.primary, BLU];
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', alignItems: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      {cells.map((c, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ width: 210, textAlign: 'center', borderBottom: `8px solid ${cols[i]}`, paddingBottom: 4 }}>
            <Tex tex={c} size={size} color={color} />
          </div>
          {i < 2 && <div style={{ width: 70, textAlign: 'center', fontSize: size, fontWeight: 900 }}>:</div>}
        </div>
      ))}
    </div>
  );
};

export const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigT
          m={TM}
          ext={F(f, at(scene, 0, 0.15), 30)}
          cutText="x"
          tints={0}
          nest={[F(f, at(scene, 1, 0.45), 12), F(f, at(scene, 1, 0.66), 12), F(f, at(scene, 1, 0.86), 12)]}
          par={F(f, at(scene, 2, 0.3), 10)}
        >
          <Lbl p={TM([7.03, 11.5])} text="7" />
          <Lbl p={TM([11.5, -1.3])} text="17" />
          <Lbl p={TM(XL)} text="x" color={C.primary} size={60} o={F(f, at(scene, 1, 0.12), 8)} />
          <Lbl p={TM([6, 18.6])} text="P" o={F(f, at(scene, 0, 0.62), 8)} />
        </FigT>
      </Stage>
      <Tag x={PX} y={140} start={at(scene, 2, 0.5)} color={C.primary} size={50}>scaled copies</Tag>
      <Ratio y={290} start={at(scene, 3, 0.35)} cells={['7^2', `${tX()}^2`, '17^2']} />
      <Ratio y={430} start={at(scene, 4, 0.55)} cells={['49', `${tX()}^2`, '289']} />
      <Say x={PX} y={540} start={at(scene, 4, 0.8)} size={48} weight={800} color={C.muted}>parts of area</Say>
    </>
  );
};

export const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rev = at(scene, 5, 0.86);
  const done = F(f, rev, 8);
  const rowsX = PX;
  const halfIn = at(scene, 7, 0.1);
  const keep = 1 - F(f, halfIn, 10);
  const hv = F(f, halfIn, 14);
  const r = (l: number, p: number) => at(scene, l, p);
  const items = chips3(() => -20, [{ dim: at(scene, 8, 0.15) }, { dim: at(scene, 7, 0.78) }, { right: rev }, { dim: at(scene, 8, 0.65) }, { dim: at(scene, 6, 0.45) }]);
  return (
    <>
      <Stage>
        <FigT m={TM} top={F(f, r(0, 0.2), 14) * keep} bottom={F(f, r(1, 0.2), 14) * keep} nest={[0, 0, 0]}>
          <Pg p={[TA0, TB0, HR, HL]} m={TM} fill={TINT_BOT} fo={0.4} stroke="none" o={hv} />
          <Pg p={[HL, HR, TTR, TTL]} m={TM} fill={TINT_TOP} fo={0.18} stroke="none" o={hv} />
          <Seg a={TM(HL)} b={TM(HR)} color={C.muted} w={7} dash="14 12" o={hv} />
          <Lbl p={TM([7.03, 11.5])} text="7" />
          <Lbl p={TM([11.5, -1.3])} text="17" />
          <Lbl p={TM([-1.4, 5])} text="12" o={hv} color={C.muted} />
          <Lbl p={TM(XL)} text={f >= rev ? '13' : 'x'} color={f >= rev ? C.green : C.primary} size={f >= rev ? 64 + 14 * Math.max(0, 1 - (f - rev) / 20) : 60} />
        </FigT>
        {done > 0 && <Seg a={TM(CUTL)} b={TM(CUTR)} color={C.green} w={11 + 8 * Math.max(0, 1 - (f - rev) / 20)} o={done} />}
      </Stage>
      <Chips x={PX} y={130} items={items} tags={{ 4: { text: 'x²', start: r(6, 0.5) }, 1: { text: 'halfway up', start: r(7, 0.8) }, 0: { text: '17 − 7', start: r(8, 0.2) }, 3: { text: '2 × 7', start: r(8, 0.7) } }} />
      <Eq x={rowsX} y={300} start={r(0, 0.4)} out={r(2, 0.0)} tex={`\\text{top} = ${tX()}^2 - 49`} size={58} />
      <Eq x={rowsX} y={390} start={r(1, 0.4)} out={r(2, 0.0)} tex={`\\text{bottom} = 289 - ${tX()}^2`} size={58} />
      <Eq x={rowsX} y={300} start={r(2, 0.45)} tex={`${tX()}^2 - 49 = 289 - ${tX()}^2`} size={58} />
      <Eq x={rowsX} y={390} start={r(3, 0.5)} tex={`2${tX()}^2 = 289 + 49`} size={58} />
      <Eq x={rowsX} y={480} start={r(4, 0.22)} tex={`2${tX()}^2 = 338`} size={58} />
      <Eq x={rowsX} y={570} start={r(4, 0.7)} tex={`${tX()}^2 = 169`} size={58} />
      <Eq x={rowsX} y={660} start={rev - 4} tex={`${tX()} = 13`} size={86} color={C.green} />
      <Tag x={680} y={600} start={r(7, 0.5)} color={TINT_BOT} size={46}>bigger</Tag>
      <Chime at={at(scene, 5, 0.97)} />
      {done > 0 && <Confetti x={1500} y={640} start={rev} seed={13} />}
    </>
  );
};

void [pulse, cl, T50, VIO, TP, Chime];
export type { Scene };
