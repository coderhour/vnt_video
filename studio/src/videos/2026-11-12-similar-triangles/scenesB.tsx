import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import {
  E2A, E2B, E2C, E3A, E3B, E3C, E3D, E3P, FigE2, FigE3, FigS, PINK, SMAP,
} from './figs';
import { BorderPill } from './scenesA';
import { AMB, Arc, BLU, Chime, Chips, Eq, F, Lbl, Mk, Pg, QCard, Say, Seg, Tag, TICK, TokRow, VIO, pulse, tK, tX, view, type ChipState } from './parts';

const PX = 900;
const K = '#7b61ff';

// =====================================================================================
// Example 1: the tree
// =====================================================================================
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Stage>
        <FigS m={SMAP} l6={F(f, s(0, 0.3), 8)} l4={F(f, s(0, 0.45), 8)} l18={F(f, s(0, 0.6), 8)} lq={F(f, s(0, 0.8), 8)} girlTint={F(f, s(0, 0.35), 14)} treeLine={F(f, s(0, 0.6), 14)} />
      </Stage>
      <QCard>
        <Mark on={s(0, 0.25)}>A girl is 6 feet tall</Mark> and <Mark on={s(0, 0.4)}>her shadow is 4 feet long</Mark>. At the same time, <Mark on={s(0, 0.55)}>a tree's shadow is 18 feet long</Mark>. <Mark on={s(0, 0.75)}>How tall is the tree?</Mark>
      </QCard>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  const rev = s(3, 0.62);
  const slide = F(f, s(1, 0.55), 34);
  const gT = pulse(f, s(2, 0.05), s(2, 0.3));
  const gG = pulse(f, s(2, 0.3), s(2, 0.55));
  const done = F(f, rev, 10) * (1 - F(f, rev + 50, 16));
  const m = SMAP;
  const reveal = f >= rev;
  return (
    <>
      <Stage>
        <FigS m={m} treeLine={1} girlTint={slide < 0.01 ? 1 : 0.3} right={F(f, s(0, 0.5), 10)} arcs={F(f, s(1, 0.3), 10)} treeFill={done} q={reveal ? '27 ft' : '?'} qColor={reveal ? C.green : C.muted}>
          {/* the girl's triangle slides onto the tree's corner */}
          <Pg p={[[24, 0], [28, 0], [24, 6]]} m={(p) => m([p[0] - 24 * slide, p[1]])} fill={AMB} fo={0.3} stroke={AMB} w={7} o={slide > 0.001 ? 1 : 0} />
          <Seg a={m([0, 0])} b={m([18, 0])} color={BLU} w={18} o={gT} />
          <Seg a={m([24, 0])} b={m([28, 0])} color={AMB} w={18} o={gG} />
        </FigS>
      </Stage>
      <Say x={PX} y={130} start={s(0, 0.3)} out={s(1, 0.0)} size={52} weight={800} w={900}>
        Both stand <span style={{ color: C.primary }}>straight up</span>: right angles to the ground.
      </Say>
      <BorderPill x={PX} y={130} start={s(1, 0.35)} out={s(2, 0.0)} color={C.ink} size={50}>same sun angle</BorderPill>
      <BorderPill x={PX} y={230} start={s(1, 0.8)} out={s(2, 0.0)} color={C.primary} size={50}>similar</BorderPill>
      <Eq x={PX} y={120} start={s(2, 0.2)} tex={`${tK()} = \\dfrac{${'{\\color{#3c83f6}18}'}}{${'{\\color{#f59f0a}4}'}}`} size={60} />
      <Eq x={1200} y={120} start={s(2, 0.55)} tex="= \dfrac{9}{2} = 4.5" size={60} />
      <Eq x={PX} y={330} start={s(3, 0.02)} tex={`{\\color{${K}}4.5} \\times 6`} size={64} />
      <Eq x={PX} y={420} start={s(3, 0.2)} tex="6 \times 4 = 24" size={64} />
      <Eq x={PX} y={510} start={s(3, 0.38)} tex="\dfrac{1}{2} \text{ of } 6 = 3" size={60} />
      {f >= s(3, 0.56) && <Eq x={PX} y={700} start={s(3, 0.56)} tex="24 + 3 = 27" size={80} color={C.green} />}
      <Chime at={s(3, 0.97)} />
      {done > 0 && <Confetti x={m([0, 27])[0]} y={m([0, 27])[1] + 60} start={rev} seed={4} />}
    </>
  );
};

// =====================================================================================
// Example 2: the square in the triangle
// =====================================================================================
const M2 = view(100, 720, 44);
const CH2 = ['5', '6', '10', '15', '30'];
const chips2 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));
const GRN = C.primary;

/** Dimension line for the whole height (10), right of the triangle. */
const HeightDim: React.FC<{ o?: number }> = ({ o = 1 }) => {
  const x = M2([15.5, 0])[0];
  const y0 = M2([0, 0])[1];
  const y1 = M2([0, 10])[1];
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <line x1={M2([6, 10])[0] + 12} y1={y1} x2={x + 14} y2={y1} stroke={C.muted} strokeWidth={3} strokeDasharray="8 8" />
      <line x1={x} y1={y0} x2={x} y2={y1} stroke={C.ink} strokeWidth={5} />
      <line x1={x - 14} y1={y0} x2={x + 14} y2={y0} stroke={C.ink} strokeWidth={5} />
      <line x1={x - 14} y1={y1} x2={x + 14} y2={y1} stroke={C.ink} strokeWidth={5} />
      <Lbl p={[x - 20, (y0 + y1) / 2]} text="10" anchor="end" size={52} />
    </g>
  );
};

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Stage>
        <FigE2 m={M2} tri={F(f, 6, 26)} h={F(f, s(0, 0.8), 14)} sq={F(f, s(1, 0.15), 34)} letters={F(f, s(0, 0.3), 10)}>
          <Lbl p={M2([7.5, -1.1])} text="15" o={F(f, s(0, 0.62), 8)} size={52} />
          <HeightDim o={F(f, s(0, 0.9), 8)} />
          <Lbl p={M2([4.4, 3.6])} text="?" color={C.muted} size={76} o={F(f, s(1, 0.75), 8)} />
        </FigE2>
      </Stage>
      <QCard>
        <Mark on={s(0, 0.1)}>Triangle <Tex tex="ABC" size={50} /> has base <Tex tex="BC = 15" size={50} /> and height 10</Mark>. <Mark on={s(1, 0.1)}>A square sits on <Tex tex="BC" size={50} />, with its top corners on <Tex tex="AB" size={50} /> and <Tex tex="AC" size={50} /></Mark>. <Mark on={s(1, 0.7)}>What is the side length of the square?</Mark>
      </QCard>
      <Chips x={PX} y={600} items={chips2((i) => s(2, 0.2 + i * 0.12))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <FigE2 m={M2}>
        <Lbl p={M2([7.5, -1.1])} text="15" size={52} />
        <HeightDim />
        <Lbl p={M2([4.4, 3.6])} text="?" color={C.muted} size={76} />
      </FigE2>
    </Stage>
    <Say x={PX} y={250} start={0} size={60} weight={900}>What is the square's side?</Say>
    <Chips x={PX} y={150} items={chips2(() => 0)} />
    <Countdown scene={scene} seconds={5} x={1400} y={680} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  const rev = s(6, 0.5);
  const done = f >= rev;
  const aOut = s(6, 0.0);
  const items = chips2((i) => s(6, 0.1 + i * 0.04), [
    { dim: s(8, 0.7) },
    { right: rev },
    { dim: s(8, 0.12) },
    { dim: s(8, 0.22) },
    { dim: s(8, 0.32) },
  ]);
  const xl = done ? '6' : 'x';
  const xc = done ? C.green : GRN;
  return (
    <>
      <Stage>
        <FigE2
          m={M2}
          top={F(f, s(0, 0.6), 14)}
          par={F(f, s(1, 0.25), 8)}
          big={F(f, s(1, 0.6), 14)}
          split={F(f, s(2, 0.3), 12)}
          ghost={F(f, s(8, 0.05), 14)}
        >
          <Lbl p={M2([7.5, -1.1])} text="15" size={52} />
          <HeightDim />
          <Lbl p={M2([4.3, 3.0])} text={xl} color={xc} size={64} o={F(f, s(0, 0.3), 8)} />
          <Lbl p={M2([7.9, 5.1])} text={xl} color={xc} size={64} o={F(f, s(0, 0.45), 8)} />
          <Lbl p={M2([8.7, 8.4])} text={done ? '4' : '10 − x'} anchor="start" color={done ? C.green : GRN} size={52} o={F(f, s(2, 0.45), 8)} />
          <Seg a={M2([8.6, 8.4])} b={M2([6.2, 8.0])} color={done ? C.green : GRN} w={4} o={F(f, s(2, 0.45), 8)} />
        </FigE2>
      </Stage>
      <Tag x={PX} y={110} start={s(1, 0.8)} out={s(3, 0.0)} color={GRN} size={46}>scaled copy</Tag>
      <Eq x={PX} y={100} start={s(3, 0.02)} out={aOut} tex={`\\dfrac{${'{\\color{#f59f0a}\\text{small base}}'}}{${'{\\color{#3c83f6}\\text{big base}}'}} = \\dfrac{${'{\\color{#f59f0a}\\text{small height}}'}}{${'{\\color{#3c83f6}\\text{big height}}'}}`} size={50} />
      <Eq x={PX} y={260} start={s(3, 0.5)} out={aOut} tex={`\\dfrac{${tX()}}{15} = \\dfrac{10 - ${tX()}}{10}`} size={60} />
      <Tag x={1500} y={330} start={s(4, 0.0)} out={s(4, 0.6)} color={VIO} size={42}>× 150</Tag>
      <Eq x={PX} y={460} start={s(4, 0.5)} out={aOut} tex={`10${tX()} = 15(10 - ${tX()})`} size={64} />
      <Eq x={PX} y={550} start={s(5, 0.1)} out={aOut} tex={`10${tX()} = 150 - 15${tX()}`} size={64} />
      <Eq x={PX} y={640} start={s(5, 0.6)} out={aOut} tex={`25${tX()} = 150`} size={64} />
      {done && <Eq x={PX} y={110} start={rev - 2} tex={`${tX()} = 6`} size={104} color={C.green} />}
      <Eq x={PX} y={430} start={s(7, 0.15)} out={s(8, 0.0)} tex="\dfrac{6}{15} = \dfrac{2}{5}" size={56} />
      <Eq x={PX} y={600} start={s(7, 0.5)} out={s(8, 0.0)} tex="\dfrac{4}{10} = \dfrac{2}{5}" size={56} />
      <Mk x={PX + 330} y={640} ok start={s(7, 0.7)} out={s(8, 0.0)} />
      <Eq x={1330} y={500} start={s(7, 0.8)} tex={`${tK()} = \\dfrac{2}{5} < 1`} size={64} />
      <Eq x={PX} y={600} start={s(8, 0.55)} tex="\dfrac{5}{15} \ne \dfrac{5}{10}" size={64} color={C.red} />
      <Chips x={PX} y={300} items={items} tags={{ 2: { text: 'the height', start: s(8, 0.12) }, 3: { text: 'the base', start: s(8, 0.22) }, 4: { text: 'wider than BC', start: s(8, 0.32) } }} />
      <Chime at={s(6, 0.97)} />
      {done && <Confetti x={1400} y={330} start={rev} seed={6} />}
    </>
  );
};

// =====================================================================================
// Example 3: the bowtie trapezoid
// =====================================================================================
const M3 = view(130, 720, 60);
const CH3 = ['34', '50', '60', '64', '68'];
const chips3 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH3.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));
const Q3: Pt = [4.125, 7.0];
const C25: Pt = [4.8, 1.6];
const C15L: Pt = [1.79, 4.3];
const C15R: Pt = [7.125, 4.3];

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Stage>
        <FigE3 m={M3} tri={F(f, 6, 26)} letters={F(f, s(0, 0.3), 10)} par={F(f, s(0, 0.6), 8)} diag={F(f, s(1, 0.05), 24)} p={F(f, s(1, 0.3), 8)} dpc={F(f, s(1, 0.55), 14)} apb={F(f, s(1, 0.85), 14)}>
          <Lbl p={M3(Q3)} text="9" o={F(f, s(1, 0.6), 8)} size={52} />
          <Lbl p={M3(C25)} text="25" o={F(f, s(1, 0.9), 8)} size={52} />
          <Lbl p={M3([5, -1.25])} text="area = ?" color={C.muted} size={56} o={F(f, s(2, 0.05), 8)} />
        </FigE3>
      </Stage>
      <QCard>
        <Mark on={s(0, 0.1)}>Trapezoid <Tex tex="ABCD" size={50} /> has <Tex tex="AB" size={50} /> parallel to <Tex tex="DC" size={50} /></Mark>. <Mark on={s(1, 0.05)}>Its diagonals cross at <Tex tex="P" size={50} /></Mark>. <Mark on={s(1, 0.5)}>Triangle <Tex tex="DPC" size={50} /> has area 9</Mark> and <Mark on={s(1, 0.8)}>triangle <Tex tex="APB" size={50} /> has area 25</Mark>. <Mark on={s(2, 0.05)}>What is the area of the whole trapezoid?</Mark>
      </QCard>
      <Chips x={PX} y={640} items={chips3((i) => s(2, 0.3 + i * 0.1))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <FigE3 m={M3} dpc={1} apb={1}>
        <Lbl p={M3(Q3)} text="9" size={52} />
        <Lbl p={M3(C25)} text="25" size={52} />
        <Lbl p={M3([5, -1.25])} text="area = ?" color={C.muted} size={56} />
      </FigE3>
    </Stage>
    <Say x={PX} y={250} start={0} size={60} weight={900}>Area of the trapezoid?</Say>
    <Chips x={PX} y={150} items={chips3(() => 0)} />
    <Countdown scene={scene} seconds={5} x={1400} y={680} tick={TICK} />
  </>
);

/** Triangle polygon (pixel points) turned by `deg` about pixel point c. */
const turn = (ps: Pt[], c: Pt, deg: number): Pt[] => {
  const th = (deg * Math.PI) / 180;
  return ps.map((p): Pt => [c[0] + (p[0] - c[0]) * Math.cos(th) - (p[1] - c[1]) * Math.sin(th), c[1] + (p[0] - c[0]) * Math.sin(th) + (p[1] - c[1]) * Math.cos(th)]);
};
const ID: (p: Pt) => Pt = (p) => p;

export const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  const m = M3;
  const P = m(E3P);
  const bow = pulse(f, s(0, 0.5), s(0, 0.9));
  const vert = F(f, s(1, 0.4), 10);
  const Aa = m(E3A);
  const Cc = m(E3C);
  const diagG = pulse(f, s(2, 0.15), s(2, 0.95)) ;
  const zProg = F(f, s(2, 0.3), 40);
  const zArcs = F(f, s(2, 0.6), 10);
  const rot = F(f, s(5, 0.15), 40) * 180;
  const small = turn([E3D, E3P, E3C].map(m), P, rot);
  const ang = (a: number) => (a * Math.PI) / 180;
  void ang;
  const zPath = `M ${m(E3D).join(' ')} L ${m(E3C).join(' ')} L ${m(E3A).join(' ')} L ${m(E3B).join(' ')}`;
  return (
    <>
      <Stage>
        <FigE3 m={m} dpc={1} apb={1}>
          <Lbl p={m(Q3)} text="9" size={52} />
          <Lbl p={m(C25)} text="25" size={52} />
          <Pg p={[E3D, E3P, E3C]} m={m} stroke={C.ink} w={12} o={bow} />
          <Pg p={[E3A, E3P, E3B]} m={m} stroke={C.ink} w={12} o={bow} />
          {/* vertical angles at P */}
          {[0, 1].map((j) => (
            <g key={j}>
              <Arc c={P} r={(46 + j * 14)} a0={48.81} a1={138.37} color={C.ink} w={5} o={vert} />
              <Arc c={P} r={(46 + j * 14)} a0={228.81} a1={318.37} color={C.ink} w={5} o={vert} />
            </g>
          ))}
          {/* the diagonal AC and the Z */}
          <Seg a={Aa} b={Cc} color={C.primary} w={14} o={diagG} />
          <path d={zPath} fill="none" stroke={VIO} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - zProg} opacity={0.9 * (1 - F(f, s(3, 0.0), 10))} />
          <Arc c={Aa} r={60} a0={0} a1={48.81} color={C.ink} w={5} o={zArcs} />
          <Arc c={Cc} r={60} a0={180} a1={228.81} color={C.ink} w={5} o={zArcs} />
          {/* the small triangle turns half a turn about P */}
          {f >= s(5, 0.15) && <Pg p={small} m={ID} fill={AMB} fo={0.3} stroke={AMB} w={7} />}
          <Seg a={m(E3D)} b={P} color={AMB} w={16} o={F(f, s(5, 0.5), 8)} />
          <Seg a={P} b={m(E3B)} color={BLU} w={16} o={F(f, s(5, 0.7), 8)} />
          <Lbl p={m([2.1, 6.2])} text="3" color={AMB} size={60} o={F(f, s(5, 0.55), 8)} />
          <Lbl p={m([7.9, 3.0])} text="5" color={BLU} size={60} o={F(f, s(5, 0.75), 8)} />
        </FigE3>
      </Stage>
      <BorderPill x={PX} y={130} start={s(1, 0.4)} out={s(2, 0.0)} color={C.ink} size={48}>vertical angles</BorderPill>
      <BorderPill x={PX} y={130} start={s(2, 0.5)} out={s(3, 0.0)} color={VIO} size={48}>Z-angles</BorderPill>
      <BorderPill x={PX} y={130} start={s(3, 0.1)} out={s(4, 0.0)} color={C.primary} size={54}>similar!</BorderPill>
      <Eq x={PX} y={130} start={s(4, 0.2)} tex="\dfrac{25}{9} = \left(\dfrac{5}{3}\right)^2" size={68} />
      <Eq x={PX} y={370} start={s(4, 0.65)} tex={`${tK()} = \\dfrac{5}{3}`} size={72} />
      <Eq x={PX} y={570} start={s(5, 0.65)} tex="DP : PB = 3 : 5" size={68} />
    </>
  );
};

const F2: Pt = [490 / 113, 560 / 113]; // foot of B on line AC
const F1: Pt = [128 / 29, 144 / 29]; // foot of A on line BD

export const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  const m = M3;
  const rev = s(4, 0.88);
  const done = F(f, rev, 10);
  const pl = [0, 1, 2, 3].map((i) => pulse(f, s(4, 0.0 + i * 0.16), s(4, 0.16 + i * 0.16)));
  const items = chips3((i) => s(4, 0.05 + i * 0.04), [{ dim: s(5, 0.15) }, { dim: s(5, 0.55) }, { dim: s(7, 0.6) }, { right: rev }, { dim: s(6, 0.55) }]);
  const bd = pulse(f, s(0, 0.45), s(0, 0.7));
  const ac = pulse(f, s(3, 0.1), s(3, 0.5));
  const side = (c: Pt, t: string, o: number, color = C.ink) => <Lbl p={m(c)} text={t} o={o} size={52} color={color} />;
  const l15 = F(f, s(2, 0.7), 8) * (1 - F(f, s(6, 0.1), 8));
  const l17 = F(f, s(6, 0.15), 8) * (1 - F(f, s(7, 0.0), 8));
  const four = F(f, s(7, 0.15), 8);
  return (
    <>
      <Stage>
        <FigE3 m={m} dpc={1} apb={1} apd={F(f, s(0, 0.1), 14)} bpc={F(f, s(3, 0.05), 14)}>
          <Seg a={m(E3B)} b={m(E3D)} color={C.ink} w={14} o={bd} />
          <Seg a={m(E3A)} b={m(F1)} color={C.ink} w={5} dash="12 10" o={F(f, s(0, 0.55), 12) * (1 - F(f, s(2, 0.0), 10))} />
          <Seg a={m(E3A)} b={m(E3C)} color={C.ink} w={14} o={ac} />
          <Seg a={m(E3B)} b={m(F2)} color={C.ink} w={5} dash="12 10" o={ac} />
          <Pg p={[E3A, E3P, E3D]} m={m} fill={C.green} fo={0.3} stroke="none" o={pl[0] * 0.8} />
          <Pg p={[E3B, E3P, E3C]} m={m} fill={C.green} fo={0.3} stroke="none" o={pl[1] * 0.8} />
          <Pg p={[E3D, E3P, E3C]} m={m} fill={AMB} fo={0.5} stroke="none" o={pl[2] * 0.8} />
          <Pg p={[E3A, E3P, E3B]} m={m} fill={BLU} fo={0.4} stroke="none" o={pl[3] * 0.8} />
          <Pg p={[E3A, E3B, E3C, E3D]} m={m} stroke={C.green} w={13} o={done} />
          {side(Q3, '9', 1 - four)}
          {side(C25, '25', 1 - four)}
          {side(Q3, '15', four, C.red)}
          {side(C25, '15', four, C.red)}
          {side(C15L, '?', F(f, s(0, 0.25), 8) * (1 - F(f, s(2, 0.7), 8)), C.muted)}
          {side(C15L, '15', l15, C.ink)}
          {side(C15R, '15', F(f, s(3, 0.6), 8) * (1 - F(f, s(6, 0.1), 8)))}
          {side(C15L, '17', l17, C.red)}
          {side(C15R, '17', l17, C.red)}
          {side(C15L, '15', four, C.red)}
          {side(C15R, '15', four, C.red)}
        </FigE3>
      </Stage>
      <Eq x={PX} y={130} start={s(1, 0.45)} out={s(5, 0.0)} tex="APD : APB = 3 : 5" size={64} />
      <Eq x={PX} y={230} start={s(2, 0.4)} out={s(5, 0.0)} tex="\dfrac{3}{5} \times 25 = 15" size={64} />
      <TokRow x={PX} y={440} toks={[{ tex: '9 + 25 + 15 + 15 =', show: F(f, s(4, 0.3), 10) }, { tex: '64', show: F(f, rev - 2, 8), color: C.green }]} size={68} />
      <Eq x={PX} y={200} start={s(6, 0.25)} out={s(7, 0.0)} tex="9 + 25 + 17 + 17 = 68" size={64} color={C.red} />
      <Eq x={PX} y={200} start={s(7, 0.3)} tex="4 \times 15 = 60" size={64} color={C.red} />
      <Chips x={PX} y={590} items={items} tags={{ 0: { text: '9 + 25', start: s(5, 0.15) }, 1: { text: '2 × 25', start: s(5, 0.6) }, 4: { text: '17: halfway', start: s(6, 0.3) } }} />
      <Chime at={s(4, 0.97)} />
      {done > 0 && <Confetti x={1400} y={620} start={rev} seed={13} />}
    </>
  );
};

void [E2A, E2B, E2C, PINK, ease, BLU, redOutVoid];
function redOutVoid() {
  return null;
}
export type { Scene };
