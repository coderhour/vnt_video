import { interpolateColors, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Axes, Card, Chip, Choices5, CHIME, Dot, exitPt, Graph, Inset, keys, Lbl, Ln, MLine, NEVER, P, PL, QCard, Seg, Svg, TexAt, TICK, win } from './parts';
import { C } from '../../lib/theme';

const L = at;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const sw = ease(f, l1, 10);
  const m = keys(f, [[l1, 1.5], [L(scene, 1, 0.35), 4]]);
  const up = L(scene, 1, 0.3);
  const [ex, ey] = P(...exitPt(1.5));
  return (
    <>
      <Svg>
        <Axes />
        <Graph />
        <Ln m={1.5} o={0.25} w={7} />
        <Dot x={2.8} y={4.2} color={C.violet} o={ease(f, L(scene, 0, 0.45), 10) * (1 - 0.7 * sw)} />
        <Dot x={6} y={9} color={C.violet} o={ease(f, L(scene, 0, 0.6), 10) * (1 - 0.7 * sw)} />
        <Ln m={m} color={interpolateColors(m, [1.5, 4], [C.violet, C.red])} w={7 + 3 * sw} />
      </Svg>
      <Lbl x={ex - 250} y={ey - 66} w={240} size={44} color={C.violet} start={0} end={l1}>y = mx</Lbl>
      <PL at={[3, 12]} dx={26} dy={-8} start={up} color={C.red} size={46} w={260}>slope 4</PL>
      <Lbl x={P(3, 12)[0] + 250} y={P(3, 12)[1] - 30} w={120} size={96} color={C.red} start={up + 4}>?</Lbl>
      <Chip x={1050} y={250} color={C.violet} size={60} start={L(scene, 0, 0.5)} end={l1}>2 hits</Chip>
      <Chip x={1000} y={400} color={C.green} size={64} solid start={up + 8}>more?</Chip>
      <Chip x={1380} y={400} color={C.red} size={64} solid start={up + 18}>fewer?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 1, 0.55), L(scene, 2, 0.35), L(scene, 3, 0.1)];
  return (
    <>
      <Svg><Axes /><Graph /><Ln m={1.5} w={7} /></Svg>
      <Lbl x={P(...exitPt(1.5))[0] - 250} y={P(...exitPt(1.5))[1] - 66} w={240} size={44} color={C.violet} start={0}>y = mx</Lbl>
      <QCard x={920} y={90} w={960} size={46} marks={marks} />
      <Choices5 x={920} y={510} size={50} w={960} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 1000, x1 = 1760, y = 470;
  const a = L(scene, 1, 0.1);
  return (
    <>
      <Svg>
        <Axes /><Graph /><Ln m={1.5} w={7} />
        <MLine x0={x0} x1={x1} y={y} ticks={[]}>
          <line x1={x0 + 190} y1={y} x2={x1 - 190} y2={y} stroke={C.violet} strokeWidth={16} strokeLinecap="round" opacity={ease(f, a + 20, 14)} />
          <circle cx={x0 + 190} cy={y} r={18} fill="#fff" stroke={C.violet} strokeWidth={7} opacity={ease(f, a, 10)} />
          <circle cx={x1 - 190} cy={y} r={18} fill="#fff" stroke={C.violet} strokeWidth={7} opacity={ease(f, a + 6, 10)} />
        </MLine>
      </Svg>
      <Chip x={960} y={120} color={C.violet} solid size={60} start={L(scene, 0, 0.1)}>m = slope</Chip>
      <Lbl x={1340} y={134} w={540} size={44} color={C.muted} start={L(scene, 0, 0.5)}>how steep the line is</Lbl>
      <Lbl x={x0 + 190} y={y - 130} w={380} align="center" size={46} color={C.violet} start={a}>low end ?</Lbl>
      <Lbl x={x1 - 190} y={y - 130} w={380} align="center" size={46} color={C.violet} start={a + 6}>high end ?</Lbl>
      <TexAt x={1380} y={640} w={800} size={72} start={L(scene, 1, 0.6)} tex={'\\text{high}-\\text{low}'} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Axes /><Graph /><Ln m={1.5} w={7} /></Svg>
    <QCard x={920} y={96} w={960} size={38} tight />
    <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-graph
const XB = (x: number, yy: number): [number, number] => [1000 + 110 * x, yy]; // right-panel number line
export const SolGraph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const NY = 200;
  const numLine = win(f, 0, L(scene, 4, 0.0));
  const bars = (sx: number, from: number, labels: string[], grow: boolean[], tcol: string) => (
    <g>
      {[1, 3, 5].map((p, i) => {
        const yy = NY + 90 + i * 50;
        const a = XB(Math.min(sx, p), yy)[0], b = XB(Math.max(sx, p), yy)[0];
        const pr = ease(f, from + i * 8, 12);
        return (
          <g key={i} opacity={pr}>
            <line x1={a} y1={yy} x2={a + (b - a) * pr} y2={yy} stroke={grow[i] ? C.green : C.red} strokeWidth={14} strokeLinecap="round" />
            <text x={b + 24} y={yy + 14} fontSize={40} fontWeight={900} fill={tcol}>{labels[i]}</text>
          </g>
        );
      })}
    </g>
  );
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const sample = ease(f, l2 - 10, 10); // 0 -> sample x=6, 1 -> x=4
  const showA = win(f, L(scene, 0, 0.55), l2 - 10);
  const showB = win(f, l2, L(scene, 4, 0));
  const t = [ease(f, L(scene, 3, 0.1), 40), ease(f, L(scene, 3, 0.05), 40), ease(f, l2 + 20, 70), ease(f, l1 + 20, 90)];
  const [s1x] = P(0, 0);
  void s1x;
  return (
    <>
      <Svg>
        <Axes />
        <Graph t={t} />
        <Seg a={[3, 0]} b={[3, 12]} color={C.muted} dash o={win(f, L(scene, 3, 0.4))} />
        <g opacity={numLine}>
          <MLine x0={1000} x1={1000 + 770} y={NY} max={7} ticks={[0, 1, 2, 3, 4, 5, 6, 7]} />
          {[1, 3, 5].map((p) => <circle key={p} cx={XB(p, NY)[0]} cy={NY} r={13} fill={C.primary} />)}
          <circle cx={XB(6, NY)[0]} cy={NY} r={11} fill={C.ink} opacity={showA} />
          <circle cx={XB(4, NY)[0]} cy={NY} r={11} fill={C.ink} opacity={showB} />
        </g>
        <g opacity={showA}>{bars(6, L(scene, 0, 0.6), ['5', '3', '1'], [true, true, true], C.ink)}</g>
        <g opacity={showB}>{bars(4, l2 + 10, ['3', '1', '1'], [true, true, false], C.ink)}</g>
        <Dot x={1} y={6} color={C.primary} o={ease(f, L(scene, 4, 0.55), 8)} />
        <Dot x={3} y={4} color={C.primary} o={ease(f, L(scene, 5, 0.1), 8)} />
        <Dot x={5} y={6} color={C.primary} o={ease(f, L(scene, 5, 0.55), 8)} />
        <Seg a={[5, 6]} b={[6, 6]} color={C.muted} w={5} o={win(f, l1 + 100, l2)} />
        <Seg a={[6, 6]} b={[6, 9]} color={C.muted} w={5} o={win(f, l1 + 110, l2)} />
      </Svg>
      <Lbl x={1000} y={NY + 240} w={800} size={44} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)}>distance from x to each point</Lbl>
      <Lbl x={1000} y={NY + 240} w={800} size={46} color={C.green} start={l1 + 30} end={l2}>all three grow</Lbl>
      <Lbl x={1000} y={NY + 240} w={800} size={46} color={C.green} start={l2 + 40} end={L(scene, 3, 0)}>two grow, one shrinks</Lbl>
      <TexAt x={1370} y={NY + 300} w={760} size={56} start={l1 + 60} end={l2} tex={'+1+1+1=+3'} />
      <TexAt x={1370} y={NY + 300} w={760} size={56} start={l2 + 80} end={L(scene, 3, 0)} tex={'+1+1-1=+1'} />
      <PL at={[6, 9]} dx={-30} dy={-20} start={l1 + 90} end={l2} color={C.ink} size={40} w={260} align="right">1 right, 3 up</PL>
      <PL at={[4, 5]} dx={30} dy={30} start={l2 + 120} end={L(scene, 3, 0)} color={C.ink} size={40} w={300}>1 right, 1 up</PL>
      <PL at={[0.5, 9.6]} dx={0} dy={0} start={L(scene, 3, 0.55)} color={C.muted} size={40} w={220}>down 3</PL>
      <PL at={[1.5, 7.2]} dx={0} dy={0} start={L(scene, 3, 0.7)} color={C.muted} size={40} w={220}>down 1</PL>
      <Lbl x={P(3, 0)[0] + 12} y={P(0, 12)[1]} w={400} size={36} color={C.muted} start={L(scene, 3, 0.5)}>mirror x = 3</Lbl>
      <TexAt x={1380} y={560} w={800} size={72} start={L(scene, 4, 0.45)} end={L(scene, 5, 0)} tex={'0+2+4=6'} />
      <TexAt x={1380} y={560} w={800} size={72} start={L(scene, 5, 0.1)} tex={'2+0+2=4'} />
      <TexAt x={1380} y={680} w={800} size={72} start={L(scene, 5, 0.55)} tex={'4+2+0=6'} />
    </>
  );
};

// ============================================================ sol1-spin
export const SolSpin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.5 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - L(scene, 0, 0.1)) / 60)) * Math.PI));
  const s1 = L(scene, 1, 0.15), s2 = L(scene, 1, 0.3), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), l6 = L(scene, 6, 0);
  const m = keys(f, [[L(scene, 0, 0.35), 1.5], [L(scene, 0, 0.55), 0.5], [L(scene, 0, 0.8), 2], [L(scene, 0, 1), 1.5], [L(scene, 1, 0.18), 0], [L(scene, 1, 0.25), 0], [L(scene, 1, 0.5), 0.5]]);
  return (
    <>
      <Svg>
        <Axes /><Graph />
        <Ln m={m} o={win(f, 0, l2)} w={7} />
        <Ln m={0} o={0.18 * ease(f, s2, 8) * (1 - ease(f, l2, 8))} w={7} />
        {/* first touch: O -> (1, 6) */}
        <Seg a={[0, 0]} b={[1, 6]} dash color={C.violet} o={win(f, L(scene, 2, 0.35), l3)} />
        <Seg a={[0, 0]} b={[1, 0]} color={C.muted} w={5} o={win(f, L(scene, 2, 0.5), l3)} />
        <Seg a={[1, 0]} b={[1, 6]} color={C.muted} w={5} o={win(f, L(scene, 2, 0.5), l3)} />
        <Dot x={1} y={6} color={C.violet} o={win(f, L(scene, 2, 0.35), l3)} />
        <Seg a={[0, 0]} b={[3, 4]} dash color={C.violet} o={win(f, l3 + 20, l4)} />
        <Dot x={3} y={4} color={C.violet} o={win(f, l3 + 20, l4)} />
        <Seg a={[0, 0]} b={[5, 6]} dash color={C.violet} o={win(f, l4 + 15, L(scene, 5, 0.0))} />
        <Ln m={1.2} o={ease(f, l6, 10)} w={9} />
        <Dot x={5} y={6} color={C.violet} o={win(f, l4 + 15)} />
        <circle cx={P(0, 0)[0]} cy={P(0, 0)[1]} r={14 * pulse} fill={C.ink} />
        <Inset cx={1350} cy={450} m={1.2} o={win(f, l5 + 10, l6)} />
      </Svg>
      <Lbl x={P(0, 0)[0] + 20} y={P(0, 0)[1] + 4} w={120} size={40} color={C.ink} start={0}>O</Lbl>
      <Lbl x={P(...exitPt(1.5))[0] - 250} y={P(...exitPt(1.5))[1] - 66} w={240} size={44} color={C.violet} start={0} end={L(scene, 0, 0.35)}>y = mx</Lbl>
      <PL at={[7.2, 0]} dx={-260} dy={-70} start={s1} end={s2} color={C.violet} size={44} w={240}>slope 0</PL>
      <TexAt x={P(7.2, 3.6)[0] - 150} y={P(7.2, 3.6)[1] - 125} w={300} size={48} start={L(scene, 1, 0.5)} end={l2} color={C.violet} tex={'\\text{slope }\\dfrac12'} />
      <Chip x={1100} y={240} color={C.red} size={56} start={L(scene, 1, 0.6)} end={l2}>0 hits</Chip>
      <Card x={940} y={110} w={900} start={l2 + 6} end={l4} border={C.violet} size={46}>first touch = smallest <b>y/x</b> (x &gt; 0)</Card>
      <PL at={[0.5, 3]} dx={90} dy={0} start={L(scene, 2, 0.55)} end={l3} color={C.muted} size={40} w={300}>rise 6, run 1</PL>
      <TexAt x={1400} y={320} w={860} size={72} start={L(scene, 2, 0.7)} end={l3} tex={'\\dfrac yx=\\dfrac61'} />
      <TexAt x={1400} y={300} w={860} size={72} start={l3 + 25} end={l4} tex={'\\dfrac yx=\\dfrac43'} />
      <PL at={[3, 4]} dx={20} dy={30} start={l3 + 25} end={l4} color={C.violet} size={44} w={200}>(3, 4)</PL>
      <TexAt x={1400} y={130} w={860} size={56} start={l4 + 60} end={l5} tex={'\\dfrac yx=\\dfrac65'} />
      <PL at={[5, 6]} dx={20} dy={30} start={l4 + 20} end={l5} color={C.violet} size={44} w={200}>(5, 6)</PL>
      <TexAt x={1400} y={330} w={860} size={56} start={L(scene, 4, 0.7)} end={l5} tex={'\\dfrac65<\\dfrac43'} />
      <TexAt x={1400} y={530} w={860} size={56} start={L(scene, 4, 0.85)} end={l5} tex={'\\dfrac{18}{15}<\\dfrac{20}{15}'} />
      <Lbl x={990} y={90} w={900} size={44} color={C.muted} start={l5 + 15} end={l6}>zoom in at the corner (5, 6)</Lbl>
      <Lbl x={930} y={690} w={440} size={44} color={C.ink} start={L(scene, 5, 0.2)} end={l6}>left: graph drops 1,</Lbl>
      <Lbl x={930} y={742} w={440} size={44} color={C.ink} start={L(scene, 5, 0.2)} end={l6}>line drops 6/5</Lbl>
      <Lbl x={1410} y={690} w={480} size={44} color={C.ink} start={L(scene, 5, 0.55)} end={l6}>right: graph climbs 3,</Lbl>
      <Lbl x={1410} y={742} w={480} size={44} color={C.ink} start={L(scene, 5, 0.55)} end={l6}>line climbs 6/5</Lbl>
      <PL at={[7.2, 4.6]} dx={-10} dy={0} start={l6 + 10} color={C.violet} size={44} w={300} align="right">slope 6/5</PL>
      <Chip x={1100} y={240} color={C.green} size={60} solid start={L(scene, 6, 0.5)}>1 hit</Chip>
    </>
  );
};

void [range, Choices5, QCard, MLine, Answer, CHIME, NEVER];
