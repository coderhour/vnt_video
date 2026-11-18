import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, AxisTicks, board, Brace, ChipList, Ctr, cue, Dart, F, FAV, FormulaCard, GridLines, Hatch, HATCH, lerp, PillC, QCard, Rc, RED, SLATE, SLATE_D, TOT, TOT_FILL, tF, tR, tT, tX, tY, VIO, type Ch } from './common';
import { Chime, Eq, Lbl, Mk, Pg, Say, Seg, Tag, TICK } from './parts';
import { E1Fig, E1 } from './s2';

const T = (s: string) => <Tex tex={s} size={42} />;
const col = (f: number, a: number, c: string, s: string) => `{\\color{${f >= a ? c : 'transparent'}}${s}}`;

// =====================================================================================
// Figure E3: the cafe square [0,60]² at 9 px/unit, with Ana / Ben timelines that morph into its edges
// =====================================================================================
const E3 = board(220, 740, 9);
const AP = { a: 25, b: 40 };

type E3P = {
  tl?: number; // timelines visible
  mv?: number; // morph timelines -> axes
  q?: number; // "?" above the icons
  ticks?: number;
  dart?: number; // dart (a, b) + guides
  dartLab?: number;
  diag?: number;
  l1?: number;
  hat1?: number;
  l2?: number;
  hat2?: number;
  br1?: number;
  br2?: number;
  lab1?: number;
  band?: number;
  pulse?: number;
  dotsO?: number;
};

export const E3Fig: React.FC<E3P> = ({ tl = 1, mv = 0, q = 1, ticks = 0, dart = 0, dartLab = 0, diag = 0, l1 = 0, hat1 = 0, l2 = 0, hat2 = 0, br1 = 0, br2 = 0, lab1 = 0, band = 0, pulse = 0, dotsO = 1 }) => {
  const A0: Pt = [220, 380];
  const A1: Pt = [760, 380];
  const B0: Pt = [220, 520];
  const B1: Pt = [760, 520];
  const aP0: Pt = [lerp(A0[0], 220, mv), lerp(A0[1], 740, mv)];
  const aP1: Pt = [lerp(A1[0], 760, mv), lerp(A1[1], 740, mv)];
  const bP0: Pt = [lerp(B0[0], 220, mv), lerp(B0[1], 740, mv)];
  const bP1: Pt = [lerp(B1[0], 220, mv), lerp(B1[1], 200, mv)];
  const on = (p0: Pt, p1: Pt, t: number): Pt => [lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t)];
  const dA = on(aP0, aP1, AP.a / 60);
  const dB = on(bP0, bP1, AP.b / 60);
  const D = E3([AP.a, AP.b]);
  const nm = 1 - Math.min(1, mv * 3);
  const sq = Math.max(0, (mv - 0.2) / 0.8);
  const seg = (a: Pt, b: Pt, p: number) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p)] as Pt;
  const lineB = (a0: number, a1: number, off: number, p: number): [Pt, Pt] => [E3([a0, a0 + off]), seg(E3([a0, a0 + off]), E3([a1, a1 + off]), p)];
  return (
    <Stage>
      <Hatch />
      <Rc m={E3} x0={0} y0={0} x1={60} y1={60} fill={TOT} fo={0.08 * sq} stroke={TOT} w={5} o={sq} />
      <Pg p={[[0, 0], [0, 10], [50, 60], [60, 60], [60, 40], [20, 0]]} m={E3} fill={FAV} fo={0.45 + 0.25 * pulse} stroke={FAV} w={4 + 4 * pulse} o={band} />
      <Pg p={[[0, 10], [0, 60], [50, 60]]} m={E3} fill={HATCH} fo={1} o={hat1 * (1 - 0.0)} />
      <Pg p={[[20, 0], [60, 0], [60, 40]]} m={E3} fill={HATCH} fo={1} o={hat2} />
      <Seg a={E3([0, 0])} b={E3([60 * diag, 60 * diag])} color="#6b7280" w={3} dash="10 8" o={diag > 0 ? 1 : 0} />
      {l1 > 0 && <Seg a={E3([0, 10])} b={E3([50 * l1, 10 + 50 * l1])} color={C.ink} w={6} />}
      {l2 > 0 && <Seg a={E3([20, 0])} b={E3([20 + 40 * l2, 40 * l2])} color={C.ink} w={6} />}
      {/* the two lines: timelines, then the square's edges */}
      <g opacity={tl}>
        <line x1={aP0[0]} y1={aP0[1]} x2={aP1[0]} y2={aP1[1]} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
        <line x1={bP0[0]} y1={bP0[1]} x2={bP1[0]} y2={bP1[1]} stroke={AMB} strokeWidth={10} strokeLinecap="round" />
      </g>
      <g opacity={tl * dotsO}>
        <circle cx={dA[0]} cy={dA[1]} r={26} fill={VIO} stroke="#fff" strokeWidth={4} />
        <circle cx={dB[0]} cy={dB[1]} r={26} fill={AMB} stroke="#fff" strokeWidth={4} />
        <text x={dA[0]} y={dA[1]} fontSize={30} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">A</text>
        <text x={dB[0]} y={dB[1]} fontSize={30} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">B</text>
      </g>
      <Lbl p={[dA[0], dA[1] - 62]} text="?" size={64} color={VIO} o={q * nm * tl} />
      <Lbl p={[dB[0], dB[1] - 62]} text="?" size={64} color={AMB} o={q * nm * tl} />
      <Lbl p={[170, 380]} text="Ana" size={44} color={VIO} anchor="end" o={nm * tl} />
      <Lbl p={[170, 520]} text="Ben" size={44} color={AMB} anchor="end" o={nm * tl} />
      {[380, 520].map((y) => (
        <g key={y}>
          <Lbl p={[220, y + 50]} text="6:00" size={36} color={C.muted} o={nm * tl} />
          <Lbl p={[760, y + 50]} text="7:00" size={36} color={C.muted} o={nm * tl} />
        </g>
      ))}
      <AxisTicks m={E3} pos={[0, 10, 20, 30, 40, 50, 60]} size={34} o={ticks} offX={52} offY={66} />
      <Lbl p={[800, 740]} text="a" size={52} color={VIO} o={ticks} />
      <Lbl p={[200, 160]} text="b" size={52} color={AMB} o={ticks} />
      {/* dart + guides */}
      <g opacity={dart * dotsO} strokeWidth={5} strokeDasharray="12 10" strokeLinecap="round">
        <line x1={D[0]} y1={740} x2={D[0]} y2={D[1]} stroke={VIO} />
        <line x1={220} y1={D[1]} x2={D[0]} y2={D[1]} stroke={AMB} />
      </g>
      <Dart p={D} t={dart > 0 ? -99 : 99999} o={dart * dotsO} s={1.2} />
      {/* legs */}
      <Brace a={[E3([0, 60])[0], E3([0, 60])[1] + 8]} b={[E3([50, 60])[0], E3([50, 60])[1] + 8]} color={SLATE_D} side={1} o={br1} />
      <Brace a={[E3([0, 60])[0] + 20, E3([0, 60])[1] + 4]} b={[E3([0, 10])[0] + 20, E3([0, 10])[1] - 4]} color={SLATE_D} side={-1} o={br1} />
      <Brace a={[E3([20, 0])[0], E3([20, 0])[1] - 8]} b={[E3([60, 0])[0], E3([60, 0])[1] - 8]} color={SLATE_D} side={-1} o={br2} />
      <Brace a={[E3([60, 0])[0] - 20, E3([60, 0])[1] - 4]} b={[E3([60, 40])[0] - 20, E3([60, 40])[1] + 4]} color={SLATE_D} side={-1} o={br2} />
      <Lbl p={E3([25, 51])} text="60 − 10 = 50" size={38} color={SLATE_D} o={br1} />
      <Lbl p={E3([6.5, 34])} text="50" size={44} color={SLATE_D} o={br1} />
      <Lbl p={E3([42, 10])} text="60 − 20 = 40" size={38} color={SLATE_D} o={br2} />
      <Lbl p={E3([53, 20])} text="40" size={44} color={SLATE_D} o={br2} />
      <Lbl p={E3([19, 44])} text="miss" size={48} color={SLATE_D} o={lab1} />
    </Stage>
  );
};

const Q3 = (
  <>
    Ana and Ben each arrive at a cafe at a random time between 6:00 and 7:00. Ana waits up to 10 minutes for Ben. Ben waits up to 20 minutes for Ana. What is the chance they meet?
  </>
);
const CH3 = ['\\dfrac{11}{36}', '\\dfrac{31}{72}', '\\dfrac{7}{16}', '\\dfrac{5}{9}', '\\dfrac{41}{72}'];
const CH3T = CH3.map((t) => t.replace('dfrac', 'tfrac'));

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <E3Fig tl={F(f, 0, 10)} q={F(f, cue(scene, 0, 'random time'), 10)} />
      <Tag x={220} y={640} start={cue(scene, 1, 'Anna waits')} color={VIO} size={44}>Ana waits 10 min</Tag>
      <Tag x={220} y={720} start={cue(scene, 1, 'Ben waits')} color={AMB} size={44}>Ben waits 20 min</Tag>
      <Say x={220} y={150} start={cue(scene, 2, "What's the chance")} size={60} weight={900} w={600}>P(meet) = ?</Say>
      <QCard x={920} y={110} w={920} size={40}>
        Ana and Ben each arrive at a cafe at a random time <Mark on={cue(scene, 0, 'between six')}>between 6:00 and 7:00</Mark>. <Mark on={cue(scene, 1, 'Anna waits')}>Ana waits up to 10 minutes for Ben. Ben waits up to 20 minutes for Ana.</Mark> What is the chance they meet?
      </QCard>
      <ChipList x={920} y={480} w={700} size={62} items={CH3.map((tex, i): Ch => ({ tex, start: cue(scene, 3, 'Choices') + 6 + i * 22 }))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <E3Fig q={1} />
    <Tag x={220} y={640} start={0} color={VIO} size={44}>Ana waits 10 min</Tag>
    <Tag x={220} y={720} start={0} color={AMB} size={44}>Ben waits 20 min</Tag>
    <Say x={220} y={150} start={0} size={60} weight={900} w={600}>P(meet) = ?</Say>
    <QCard x={920} y={110} w={940} size={38}>{Q3}</QCard>
    <ChipList x={920} y={450} w={580} size={52} items={CH3T.map((tex): Ch => ({ tex, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1650} y={665} tick={TICK} />
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = F(f, at(scene, 0, 0.35), 40);
  const hit3600 = cue(scene, 2, 'three thousand six hundred');
  const hit1250 = cue(scene, 4, 'one thousand two hundred fifty');
  const hit800 = at(scene, 6, 0.79);
  const hit2050 = cue(scene, 7, 'two thousand fifty.', true) - 6;
  const hit1550 = at(scene, 7, 0.81);
  const ans = at(scene, 8, 0.68);
  const pulse = ease(f, ans, 6) * (1 - ease(f, ans + 20, 8)) + 0.7 * ease(f, ans + 26, 6) * (1 - ease(f, ans + 46, 8));
  const rowsOut = at(scene, 9, 0.0);
  const c = (a: number, color: string, s: string) => col(f, a, color, s);
  const mini = (w: number) => (
    <svg width={96} height={96} viewBox="0 0 96 96">
      <rect x={3} y={3} width={90} height={90} fill="rgba(60,131,246,0.08)" stroke={TOT} strokeWidth={3} />
      <polygon points={[[0, 0], [0, w], [60 - w, 60], [60, 60], [60, 60 - w], [w, 0]].map(([a, b]) => `${3 + (a * 90) / 60},${93 - (b * 90) / 60}`).join(' ')} fill="rgba(12,194,129,0.5)" stroke={FAV} strokeWidth={3} />
    </svg>
  );
  const ordered: Ch[] = [
    { tex: CH3T[0], start: rowsOut, dim: cue(scene, 9, 'Eleven'), tag: 'both wait 10', tagAt: cue(scene, 9, 'Eleven'), extra: <MiniAt start={cue(scene, 9, 'waiting ten')}>{mini(10)}</MiniAt> },
    { tex: CH3T[1], start: rowsOut, right: rowsOut },
    { tex: CH3T[2], start: rowsOut, dim: cue(scene, 10, 'Seven over'), tag: 'both wait 15', tagAt: cue(scene, 10, 'Seven over'), extra: <MiniAt start={cue(scene, 10, 'waiting fifteen')}>{mini(15)}</MiniAt> },
    { tex: CH3T[3], start: rowsOut, dim: cue(scene, 10, 'Five over nine'), tag: 'both wait 20', tagAt: cue(scene, 10, 'Five over nine'), extra: <MiniAt start={cue(scene, 10, 'waiting twenty')}>{mini(20)}</MiniAt> },
    { tex: CH3T[4], start: rowsOut, dim: cue(scene, 9, 'Forty-one'), tag: 'miss', tagAt: cue(scene, 9, 'miss') },
  ];
  return (
    <>
      <E3Fig
        mv={mv}
        q={1}
        ticks={F(f, at(scene, 0, 0.8), 12)}
        dart={F(f, at(scene, 2, 0.12), 12)}
        diag={F(f, cue(scene, 3, 'If Anna'), 14)}
        l1={F(f, cue(scene, 3, 'They miss'), 24)}
        hat1={F(f, cue(scene, 3, 'They miss') + 18, 14)}
        lab1={F(f, cue(scene, 3, 'They miss') + 26, 10) * (1 - F(f, at(scene, 4, 0.0), 10))}
        dotsO={1 - F(f, at(scene, 3, 0.0), 10)}
        br1={F(f, cue(scene, 4, 'legs'), 10) * (1 - F(f, at(scene, 5, 0.0), 10))}
        l2={F(f, at(scene, 5, 0.05), 24)}
        hat2={F(f, at(scene, 5, 0.05) + 18, 14)}
        br2={F(f, cue(scene, 6, 'legs'), 10) * (1 - F(f, at(scene, 7, 0.0), 10))}
        band={F(f, cue(scene, 7, 'So they meet'), 14)}
        pulse={pulse}
      />
      <Ctr cx={391} cy={252} tex={tSl3('b > a + 10')} start={cue(scene, 3, 'They miss') + 26} out={at(scene, 4, 0.0)} size={52} />
      <Ctr cx={625} cy={668} tex={tSl3('a > b + 20')} start={at(scene, 5, 0.4)} out={at(scene, 6, 0.0)} size={46} />
      <Ctr cx={420} cy={430} tex={`(${tX('a')}, ${tY('b')})`} start={at(scene, 2, 0.2)} out={at(scene, 3, 0.0)} size={52} bg />
      <Eq x={920} y={110} start={cue(scene, 2, 'sixty by sixty')} out={rowsOut} size={60} tex={`60 \\times 60 = ${c(hit3600, '#3c83f6', '3600')}`} />
      <Eq x={920} y={205} start={cue(scene, 4, 'Half of')} out={rowsOut} size={60} tex={`\\tfrac12 \\times 50 \\times 50 = ${c(hit1250, '#64748b', '1250')}`} />
      <Eq x={920} y={300} start={cue(scene, 6, 'Those misses')} out={rowsOut} size={60} tex={`\\tfrac12 \\times 40 \\times 40 = ${c(hit800, '#64748b', '800')}`} />
      <Eq x={920} y={395} start={at(scene, 7, 0.02)} out={rowsOut} size={60} tex={`${tSl2('1250')} + ${tSl2('800')} = ${c(hit2050, '#64748b', '2050')}`} />
      <Eq x={920} y={490} start={cue(scene, 7, 'So they meet')} out={rowsOut} size={60} tex={`${tT3('3600')} - ${tSl2('2050')} = ${c(hit1550, '#0cc281', '1550')}`} />
      <Eq x={920} y={590} start={at(scene, 8, 0.0)} out={rowsOut} size={76} tex={`\\dfrac{${tF('1550')}}{${tT3('3600')}} = ${c(ans, '#0cc281', '\\boxed{\\dfrac{31}{72}}')}`} />
      <Confetti x={1560} y={650} start={ans + 2} seed={21} />
      <ChipList x={920} y={110} col size={64} items={ordered} />
      <Chime at={at(scene, 8, 0.97)} />
    </>
  );
};
const tSl3 = (s: string) => `{\\color{#64748b}${s}}`;
const tSl2 = (s: string) => `{\\color{#64748b}${s}}`;
const tT3 = (s: string) => `{\\color{#3c83f6}${s}}`;
const MiniAt: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, start, 10) }}>{children}</div>;
};

// =====================================================================================
// Traps
// =====================================================================================
const R4 = board(200, 760, 150); // rectangle / square [0,4]
const S3 = board(270, 710, 130);

const Sector: React.FC<{ c: Pt; r: number; corner: 0 | 1 | 2 | 3; d: Pt; o?: number }> = ({ c, r, corner, d, o = 1 }) => {
  // quarter disc at pixel corner c (0 = bottom-left, 1 = bottom-right, 2 = top-left, 3 = top-right), shifted by d
  const [x, y] = [c[0] + d[0], c[1] + d[1]];
  const paths = [
    `M ${x} ${y} L ${x + r} ${y} A ${r} ${r} 0 0 0 ${x} ${y - r} Z`,
    `M ${x} ${y} L ${x} ${y - r} A ${r} ${r} 0 0 0 ${x - r} ${y} Z`,
    `M ${x} ${y} L ${x + r} ${y} A ${r} ${r} 0 0 1 ${x} ${y + r} Z`,
    `M ${x} ${y} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x - r} ${y} Z`,
  ];
  return <path d={paths[corner]} fill={FAV} fillOpacity={0.55} stroke={FAV} strokeWidth={4} strokeLinejoin="round" opacity={o} />;
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = 1 - F(f, at(scene, 2, 0.0), 10);
  const g2 = F(f, at(scene, 2, 0.0), 10) * (1 - F(f, at(scene, 5, 0.0), 10));
  const g3 = F(f, at(scene, 5, 0.0), 10);
  // ---- trap 1 ----
  const s0 = cue(scene, 0, 'four edge');
  const drop = (i: number) => F(f, s0 + i * 22, 12);
  const strips: [number, number, number, number][] = [[0, 0, 10, 3], [7, 0, 10, 10], [0, 7, 10, 10], [0, 0, 3, 10]];
  const corners: [number, number][] = [[0, 0], [7, 0], [0, 7], [7, 7]];
  const blink = (k: number) => ease(f, cue(scene, 1, 'corners') + k * 5, 4) * (1 - ease(f, cue(scene, 1, 'corners') + k * 5 + 12, 6));
  const midGlow = F(f, cue(scene, 1, 'found the middle'), 12);
  const hit120 = cue(scene, 0, 'one hundred twenty');
  // ---- trap 2 ----
  const rectIn = F(f, at(scene, 2, 0.05), 14);
  const tri = F(f, cue(scene, 3, 'The part where'), 16);
  const ghost = F(f, cue(scene, 4, 'four by four'), 14);
  // ---- trap 3 ----
  const circ = F(f, cue(scene, 7, 'Not four'), 12);
  const quart = F(f, cue(scene, 7, 'Only quarter'), 14);
  const slide = F(f, cue(scene, 7, 'Four of them'), 36);
  const D: Pt = [1030, 380];
  const R = 130;
  const cps: Pt[] = [S3([0, 0]), S3([4, 0]), S3([0, 4]), S3([4, 4])];
  const circOut = 1 - quart;
  return (
    <>
      <Stage>
        <Hatch />
        {/* trap 1: E1 */}
        <g opacity={g1}>
          <Rc m={E1} x0={0} y0={0} x1={10} y1={10} fill={TOT} fo={0.08} stroke={TOT} w={5} />
          {strips.map((s, i) => (
            <g key={i} transform={`translate(${(i === 3 ? -1 : i === 1 ? 1 : 0) * (1 - drop(i)) * 120} ${(i === 0 ? 1 : i === 2 ? -1 : 0) * (1 - drop(i)) * 120})`} opacity={drop(i)}>
              <Rc m={E1} x0={s[0]} y0={s[1]} x1={s[2]} y1={s[3]} fill={RED} fo={0.3} stroke={RED} w={3} />
            </g>
          ))}
          {corners.map(([x, y], k) => (
            <Rc key={k} m={E1} x0={x} y0={y} x1={x + 3} y1={y + 3} fill={RED} fo={0.35 * blink(k)} stroke={RED} w={6 * blink(k)} o={blink(k)} />
          ))}
          <Rc m={E1} x0={3} y0={3} x1={7} y1={7} fill={HATCH} stroke={SLATE_D} w={6} o={midGlow} />
          <Lbl p={E1([5, 1.5])} text="3 × 10" size={50} color={RED} o={drop(0) * (1 - midGlow)} />
        </g>
        {/* trap 2: rectangle [0,4]x[0,2] */}
        <g opacity={g2}>
          <Rc m={R4} x0={0} y0={0} x1={4} y1={4} fill="none" stroke={RED} w={5} dash="14 10" o={ghost} />
          <Pg p={[[0, 0], [0, 4], [4, 4]]} m={R4} fill={RED} fo={0.22} o={ghost} />
          <Rc m={R4} x0={0} y0={0} x1={4} y1={2} fill={TOT} fo={0.08 * rectIn} stroke={TOT} w={5} o={rectIn} />
          <Pg p={[[0, 0], [0, 2], [2, 2]]} m={R4} fill={FAV} fo={0.45} stroke={FAV} w={4} o={tri} />
          <Seg a={R4([0, 0])} b={[lerp(R4([0, 0])[0], R4([2, 2])[0], tri), lerp(R4([0, 0])[1], R4([2, 2])[1], tri)]} color={C.ink} w={6} />
          <AxisTicks m={R4} pos={[0, 1, 2, 3, 4]} yPos={[0, 1, 2]} size={42} o={rectIn} />
          <Lbl p={[R4([4, 0])[0] + 56, R4([4, 0])[1] + 36]} text="x" size={52} color={VIO} o={rectIn} />
          <Lbl p={[R4([0, 2])[0], R4([0, 2])[1] - 60]} text="y" size={52} color={AMB} o={rectIn} />
        </g>
        {/* trap 3: corner circles */}
        <g opacity={g3}>
          <Rc m={S3} x0={0} y0={0} x1={4} y1={4} fill={TOT} fo={0.08} stroke={TOT} w={5} />
          {cps.map((c, i) => <circle key={i} cx={c[0]} cy={c[1]} r={R} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={circ * circOut} />)}
          {cps.map((c, i) => <Sector key={i} c={c} r={R} corner={i as 0 | 1 | 2 | 3} d={[(D[0] - c[0]) * slide, (D[1] - c[1]) * slide]} o={quart} />)}
          <Seg a={S3([0, 0])} b={S3([1, 0])} color={C.ink} w={7} o={F(f, cue(scene, 6, 'one unit'), 10) * (1 - circ)} />
          <Lbl p={[S3([0.5, 0])[0], S3([0.5, 0])[1] - 36]} text="1" size={46} o={F(f, cue(scene, 6, 'one unit'), 10) * (1 - circ)} />
          <Sector c={cps[0]} r={R} corner={0} d={[0, 0]} o={F(f, cue(scene, 6, 'one unit'), 10) * (1 - circ) * 0.7} />
          <path d={`M ${D[0] - R} ${D[1]} A ${R} ${R} 0 0 1 ${D[0] + R} ${D[1]}`} fill="none" stroke={FAV} strokeWidth={0} />
        </g>
      </Stage>
      {/* trap 1 text */}
      <Eq x={950} y={170} start={cue(scene, 0, 'four edge')} out={at(scene, 2, 0.0)} size={84} tex={`4 \\times 30 = ${col(f, hit120, '#ef4343', '120')}`} />
      <Eq x={950} y={330} start={cue(scene, 1, 'more than')} out={at(scene, 2, 0.0)} size={84} tex={tR('120 > 100')} />
      <Mk x={1440} y={345} ok={false} start={cue(scene, 1, 'more than') + 10} out={at(scene, 2, 0.0)} />
      <Tag x={950} y={480} start={cue(scene, 1, 'corners')} out={at(scene, 2, 0.0)} color={RED} size={48}>corners counted twice</Tag>
      <Tag x={950} y={590} start={cue(scene, 1, 'found the middle')} out={at(scene, 2, 0.0)} color={SLATE_D} size={48}>find the middle</Tag>
      {/* trap 2 text */}
      <Eq x={950} y={120} start={cue(scene, 3, 'area eight')} out={at(scene, 5, 0.0)} size={72} tex={`4 \\times 2 = ${col(f, cue(scene, 3, 'area eight', true), '#3c83f6', '8')}`} />
      <Eq x={950} y={212} start={cue(scene, 3, 'triangle')} out={at(scene, 5, 0.0)} size={72} tex={`\\tfrac12 \\times 2 \\times 2 = ${col(f, cue(scene, 3, 'area two', true) - 6, '#0cc281', '2')}`} />
      <Eq x={950} y={325} start={cue(scene, 4, 'So the chance')} out={at(scene, 5, 0.0)} size={68} tex={`\\dfrac{2}{8} = \\dfrac{1}{4}`} />
      <Mk x={1300} y={368} ok start={cue(scene, 4, 'one quarter')} out={at(scene, 5, 0.0)} />
      <Eq x={950} y={525} start={at(scene, 4, 0.84)} out={at(scene, 5, 0.0)} size={68} tex={tR('\\dfrac{8}{16} = \\dfrac{1}{2}')} />
      <Mk x={1310} y={570} ok={false} start={cue(scene, 4, 'one half')} out={at(scene, 5, 0.0)} />
      {/* trap 3 text */}
      <Eq x={900} y={580} start={cue(scene, 7, 'pi over') - 20} size={76} tex={`\\dfrac{\\pi \\cdot 1^2}{16} = ${col(f, cue(scene, 7, 'pi over'), '#0cc281', '\\dfrac{\\pi}{16}')}`} />
      <div style={{ display: 'none' }}>
        <Say x={0} y={0} start={0}>.</Say>
      </div>
    </>
  );
};

// =====================================================================================
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = F(f, at(scene, 1, 0.1), 40);
  const e1 = board(150, 700, 48);
  const ox = lerp(740, 200, s);
  const k = lerp(8, 8.7, s);
  const m = board(ox, lerp(700, 740, s), k);
  const fl = (a: number) => 0.5 + 0.5 * Math.sin(((f - a) / 12) * Math.PI);
  const flash = F(f, at(scene, 0, 0.5), 8) * (1 - F(f, at(scene, 1, 0.0), 10));
  const left = 1 - F(f, at(scene, 1, 0.0), 12);
  const minutes = 1 - F(f, at(scene, 2, 0.05), 10);
  const blocks = F(f, at(scene, 2, 0.15), 10);
  return (
    <>
      <Stage>
        <Hatch />
        <g opacity={left}>
          <Rc m={e1} x0={0} y0={0} x1={10} y1={10} fill={TOT} fo={0.08} stroke={TOT} w={5} />
          <path fillRule="evenodd" fill={FAV} fillOpacity={0.45} d={`M ${e1([0, 0]).join(' ')} L ${e1([10, 0]).join(' ')} L ${e1([10, 10]).join(' ')} L ${e1([0, 10]).join(' ')} Z M ${e1([3, 3]).join(' ')} L ${e1([3, 7]).join(' ')} L ${e1([7, 7]).join(' ')} L ${e1([7, 3]).join(' ')} Z`} />
          <Rc m={e1} x0={3} y0={3} x1={7} y1={7} fill={HATCH} stroke={SLATE_D} w={4 + 6 * flash * fl(0)} />
        </g>
        <Rc m={m} x0={0} y0={0} x1={60} y1={60} fill={TOT} fo={0.08} stroke={TOT} w={5} />
        <Pg p={[[0, 0], [0, 10], [50, 60], [60, 60], [60, 40], [20, 0]]} m={m} fill={FAV} fo={0.45} stroke={FAV} w={4} />
        <Pg p={[[0, 10], [0, 60], [50, 60]]} m={m} fill={HATCH} fo={1} stroke={SLATE_D} w={3 + 6 * flash * fl(0)} />
        <Pg p={[[20, 0], [60, 0], [60, 40]]} m={m} fill={HATCH} fo={1} stroke={SLATE_D} w={3 + 6 * flash * fl(0)} />
        <AxisTicks m={m} pos={[0, 10, 20, 30, 40, 50, 60]} size={32} o={minutes} />
        <AxisTicks m={m} pos={[0, 10, 20, 30, 40, 50, 60]} vals={[0, 1, 2, 3, 4, 5, 6]} size={40} o={blocks} />
        <Lbl p={m([25, 56])} text="5" size={48} color={SLATE_D} o={blocks} />
        <Lbl p={m([48, 8])} text="4" size={48} color={SLATE_D} o={blocks} />
      </Stage>
      <PillC cx={1530} cy={330} start={at(scene, 0, 0.45)} out={at(scene, 1, 0.0)} color={SLATE_D} size={44}>find the misses, subtract</PillC>
      <Eq x={920} y={170} start={cue(scene, 2, 'six by six')} size={76} tex={`6 \\times 6 = 36`} />
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = board(1140, 560, 75);
  const u = board(1500, 560, 300);
  const g = (i: number, t: number) => at(scene, i, t);
  const cards: [string, string][] = [
    ['Edge frame: subtract the middle', FAV],
    ['Closer point: perpendicular bisector', VIO],
    ['Cafe: two times → one square', AMB],
  ];
  const cu = [cue(scene, 1, 'Edge frame'), cue(scene, 1, 'closer point'), cue(scene, 1, 'cafe meeting')];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1800, height: 700, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <FormulaCard x={100} y={160} size={90} start={[g(0, 0.2), g(0, 0.26), g(0, 0.34), g(0, 0.5), g(0, 0.6)]} />
      <Tag x={110} y={500} start={cue(scene, 0, 'every spot') } color={C.ink} size={48}>every spot equally likely</Tag>
      <Stage>
        <Rc m={b} x0={0} y0={0} x1={4} y1={4} fill={TOT} fo={0.08} stroke={TOT} w={5} />
        <Rc m={b} x0={1} y0={1} x1={3} y1={3} fill={FAV} fo={0.45} stroke={FAV} w={4} />
        <Dart p={b([1.8, 2.3])} t={-99} s={0.8} />
        <Rc m={u} x0={0} y0={0} x1={1} y1={1} fill={TOT} fo={0.08} stroke={TOT} w={5} />
        <Dart p={u([0.62, 0.35])} t={-99} s={1.1} />
        <Seg a={u([0.62, 0])} b={u([0.62, 0.35])} color={VIO} w={4} dash="10 8" />
        <Seg a={u([0, 0.35])} b={u([0.62, 0.35])} color={AMB} w={4} dash="10 8" />
      </Stage>
      <Ctr cx={1290} cy={625} tex="\text{board}" start={g(0, 0.3)} size={44} />
      <Ctr cx={1650} cy={630} tex={`(${tX('x')}, ${tY('y')})`} start={g(0, 0.3)} size={54} />
      {cards.map(([t, c], i) => (
        <Tag key={t} x={110} y={590 + i * 76} start={cu[i]} color={c} size={46}>
          {t}
        </Tag>
      ))}
      <SignOff start={at(scene, 2, 0.6)} text="Aim true!" />
    </>
  );
};
void [E1Fig, tT, Mark, SLATE, Hatch, ease, GridLines, lerp, Chime, Say];
