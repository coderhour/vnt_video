import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { AMB, AxisTicks, board, Brace, ChipList, Ctr, cue, F, FAV, FAV_FILL, FormulaCard, FramePath, Hatch, HATCH, lerp, QCard, Rc, RED, SLATE, SLATE_D, TOT, TOT_FILL, tF, tT, tSl, type Ch } from './common';
import { Chime, Eq, Lbl, Mk, Pg, RightMark, Say, Seg, Tag, Ticks, TICK } from './parts';

const T = (s: string) => <Tex tex={s} size={42} />;
const col = (f: number, a: number, c: string, s: string) => `{\\color{${f >= a ? c : 'transparent'}}${s}}`;

// =====================================================================================
// Figure E1: the edge frame, [0,10]² at 60 px/unit
// =====================================================================================
export const E1 = board(190, 770, 60);

export const E1Fig: React.FC<{ frame?: number; brace10?: number; brace3?: number; mid?: number; midDash?: number; midHatch?: number; braceMid?: number; flash?: number; label4?: number }> = ({ frame = 0, brace10 = 0, brace3 = 0, mid = 0, midDash = 0, midHatch = 0, braceMid = 0, flash = 0, label4 = 0 }) => (
  <>
    <Stage>
      <Hatch />
      <Rc m={E1} x0={0} y0={0} x1={10} y1={10} fill={TOT} fo={0.08} stroke={TOT} w={5} />
      <FramePath m={E1} s={10} d={3} fill={FAV} fo={0.45 * frame + 0.25 * flash} o={frame} />
      <Rc m={E1} x0={3} y0={3} x1={7} y1={7} fill={HATCH} stroke={SLATE} w={5} dash="14 10" o={midDash * (1 - midHatch)} />
      <Rc m={E1} x0={3} y0={3} x1={7} y1={7} fill={HATCH} stroke={SLATE_D} w={5} o={midHatch} />
      <Brace a={[E1([10, 10])[0] + 18, E1([10, 10])[1]]} b={[E1([10, 0])[0] + 18, E1([10, 0])[1]]} side={-1} color={TOT} o={brace10} />
      <Lbl p={[E1([10, 5])[0] + 88, E1([10, 5])[1]]} text="10" size={52} color={TOT} o={brace10} />
      <Brace a={[E1([0, 10])[0] - 18, E1([0, 10])[1]]} b={[E1([0, 7])[0] - 18, E1([0, 7])[1]]} side={1} color={FAV} o={brace3} />
      <Lbl p={[E1([0, 8.5])[0] - 82, E1([0, 8.5])[1]]} text="3" size={52} color={FAV} o={brace3} />
      <Brace a={[E1([3, 3])[0], E1([3, 3])[1] + 10]} b={[E1([7, 3])[0], E1([7, 3])[1] + 10]} side={1} color={SLATE_D} o={braceMid} />
    </Stage>
  </>
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <E1Fig brace10={F(f, cue(scene, 0, 'side ten'), 10)} frame={F(f, cue(scene, 1, 'within three'), 16)} brace3={F(f, cue(scene, 1, 'three units'), 10)} />
      <QCard x={950} w={880} size={46}>
        A point is chosen at random inside a square with <Mark on={cue(scene, 0, 'side ten')}>side {T('10')}</Mark>. What is the chance it lands <Mark on={cue(scene, 1, 'within three')}>within {T('3')} units of a side</Mark>?
      </QCard>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit100 = cue(scene, 0, 'one hundred');
  const hit4 = cue(scene, 2, 'four.', true) - 8;
  const hit16 = cue(scene, 3, 'sixteen. So') - 2;
  const hit84 = cue(scene, 3, 'eighty-four');
  const hitAns = cue(scene, 4, 'twenty-one over');
  const fl = ease(f, cue(scene, 1, 'frame'), 5) * (1 - ease(f, cue(scene, 1, 'frame') + 14, 10));
  const row = (hit: number) => f >= hit;
  return (
    <>
      <E1Fig frame={1} flash={fl} brace10={1} midDash={F(f, cue(scene, 1, 'find the middle'), 10)} midHatch={F(f, cue(scene, 2, 'form a square'), 12)} braceMid={F(f, cue(scene, 2, 'Its side'), 10)} />
      <Ctr cx={E1([5, 1.5])[0]} cy={E1([5, 1.5])[1] + 14} start={cue(scene, 2, 'Its side')} size={54} bg tex={`10 - 3 - 3 = ${col(f, hit4, '#64748b', '4')}`} />
      <FormulaCard x={950} y={96} size={52} start={[at(scene, 0, 0.02), at(scene, 0, 0.05), at(scene, 0, 0.08), at(scene, 0, 0.12), at(scene, 0, 0.16)]} />
      <Eq x={950} y={310} start={cue(scene, 0, 'The total')} size={68} tex={`10 \\times 10 = ${col(f, hit100, '#3c83f6', '100')}`} />
      <Eq x={950} y={405} start={at(scene, 3, 0.0)} size={68} tex={`4 \\times 4 = ${col(f, hit16, '#64748b', '16')}`} />
      <Eq x={950} y={500} start={cue(scene, 3, 'So the frame')} size={68} tex={`100 - 16 = ${col(f, hit84, '#0cc281', '84')}`} />
      <Eq x={950} y={600} start={at(scene, 4, 0.0)} size={80} tex={`\\dfrac{84}{100} = ${row(hitAns) ? '\\color{#21c45d}{\\boxed{\\dfrac{21}{25}}}' : '\\color{transparent}{\\boxed{\\dfrac{21}{25}}}'}`} />
      <Chime at={at(scene, 4, 0.97)} />
    </>
  );
};

// =====================================================================================
// Figure E2: closer to which point? [0,4]² at 150 px/unit
// =====================================================================================
const E2 = board(200, 760, 150);
const MID: Pt = [1.5, 2];
const bis = (t: number): Pt => [1.5 + 0.8 * t, 2 - 0.6 * t]; // unit direction (4, -3)/5
const sm = (p: Pt) => E2(p);

const Arr: React.FC<{ a: Pt; b: Pt; p: number; color?: string }> = ({ a, b, p, color = C.ink }) => {
  if (p <= 0) return null;
  const x = lerp(a[0], b[0], p);
  const y = lerp(a[1], b[1], p);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (s: number) => `${x - 20 * Math.cos(ang + s)} ${y - 20 * Math.sin(ang + s)}`;
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={x} y2={y} />
      <path d={`M ${h(0.5)} L ${x} ${y} L ${h(-0.5)}`} opacity={p > 0.9 ? 1 : 0} />
    </g>
  );
};

type E2P = {
  q?: number; // Q + the dashed segment O-Q
  tA?: number; // bisector extent to the left (t, negative)
  tB?: number; // ... to the right
  solid?: number;
  samp?: number;
  mid?: number;
  right?: number;
  tri?: number;
  rot?: number;
  triOut?: number;
  aL1?: number;
  aL2?: number;
  aR1?: number;
  aR2?: number;
  lab?: [number, number, number, number]; // 25/8, 1/8 labels and 9/8, 15/8 labels fade
  reg?: number; // green trapezoid
  glow?: number; // parallel sides
  up?: number; // grey region above the line
  cen?: number;
  red?: number;
  dim?: number;
  ticks?: number;
  bisDim?: number;
};

export const E2Fig: React.FC<E2P> = ({ q = 0, tA = -1.3, tB = 1.3, solid = 0, samp = 0, mid = 0, right = 0, tri = 0, rot = 0, triOut = 0, aL1 = 0, aL2 = 0, aR1 = 0, aR2 = 0, lab = [0, 0, 0, 0], reg = 0, glow = 0, up = 0, cen = 0, red = 0, dim = 0, ticks = 1, bisDim = 0 }) => {
  const O = sm([0, 0]);
  const Q = sm([3, 4]);
  const M = sm(MID);
  const S: Pt = [2.3, 1.4];
  const th = (-Math.PI / 2) * rot;
  const rotP = (p: Pt): Pt => {
    const dx = p[0] - MID[0];
    const dy = p[1] - MID[1];
    return [MID[0] + dx * Math.cos(th) - dy * Math.sin(th), MID[1] + dx * Math.sin(th) + dy * Math.cos(th)];
  };
  const T0: Pt[] = [[0, 0], [0, 4], [3, 4]];
  const T1 = T0.map(rotP);
  const tmid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const L = (t: number) => sm(bis(t));
  const dashA = L(tA);
  const dashB = L(tB);
  const edgeL = sm([0, 25 / 8]);
  const edgeR = sm([4, 1 / 8]);
  const lineD = `M ${dashA.join(' ')} L ${dashB.join(' ')}`;
  return (
    <Stage>
      <Hatch />
      <Rc m={E2} x0={0} y0={0} x1={4} y1={4} fill={TOT} fo={0.08} stroke={TOT} w={5} />
      <Pg p={[[0, 25 / 8], [4, 1 / 8], [4, 4], [0, 4]]} m={E2} fill={HATCH} fo={1} o={up} />
      <Pg p={[[0, 0], [4, 0], [4, 1 / 8], [0, 25 / 8]]} m={E2} fill={FAV} fo={0.45 * (1 - 0.6 * red)} stroke={FAV} w={4} o={reg} />
      <Pg p={[[0, 0], [4, 0], [0, 3]]} m={E2} fill={RED} fo={0.28} o={red} />
      <Seg a={sm([0, 25 / 8])} b={sm([0, 0])} color={FAV} w={14} o={glow} />
      <Seg a={sm([4, 1 / 8])} b={sm([4, 0])} color={FAV} w={14} o={glow} />
      {/* O - Q */}
      <Seg a={O} b={[lerp(O[0], Q[0], q), lerp(O[1], Q[1], q)]} color="#6b7280" w={5} dash="14 10" o={1 - 0.4 * dim} />
      {/* sample point S: equal distances to O and Q */}
      <g opacity={samp}>
        <Seg a={sm(S)} b={O} color="#6b7280" w={4} />
        <Seg a={sm(S)} b={Q} color="#6b7280" w={4} />
        <Ticks p={sm(S)} q={O} n={2} color={C.ink} />
        <Ticks p={sm(S)} q={Q} n={2} color={C.ink} />
        <circle cx={sm(S)[0]} cy={sm(S)[1]} r={10} fill={C.ink} />
      </g>
      {/* the bisector: dashed while being built, solid at the end */}
      <path d={lineD} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" opacity={mid > 0 ? (1 - solid) : 0} />
      <path d={lineD} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={solid * (1 - 0.65 * bisDim)} />
      {/* step triangle: 4 up, 3 across, then turned a right angle about M */}
      <g opacity={tri * (1 - triOut)}>
        <polygon points={T1.map((p) => sm(p).join(',')).join(' ')} fill="rgba(51,51,51,0.06)" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      </g>
      <Lbl p={sm([0.34, 2])} text="4" size={46} o={tri * (1 - triOut) * (1 - Math.min(1, rot * 4))} />
      <Lbl p={sm([1.5, 3.66])} text="3" size={46} o={tri * (1 - triOut) * (1 - Math.min(1, rot * 4))} />
      <Lbl p={[sm(tmid(T1[0], T1[1]))[0], sm(tmid(T1[0], T1[1]))[1] - 36]} text="4" size={46} o={tri * (1 - triOut) * Math.max(0, (rot - 0.8) * 5)} />
      <Lbl p={[sm(tmid(T1[1], T1[2]))[0] + 38, sm(tmid(T1[1], T1[2]))[1]]} text="3" size={46} o={tri * (1 - triOut) * Math.max(0, (rot - 0.8) * 5)} />
      {/* step arrows to the edges */}
      <Arr a={M} b={sm([0, 2])} p={aL1} />
      <Arr a={sm([0, 2])} b={edgeL} p={aL2} />
      <Arr a={M} b={sm([4, 2])} p={aR1} />
      <Arr a={sm([4, 2])} b={edgeR} p={aR2} />
      <Lbl p={sm([0.75, 1.72])} text="1.5" size={42} o={aL1 > 0.5 ? lab[2] : 0} />
      <Lbl p={sm([-0.42, 2.56])} text="9/8" size={40} o={aL2 > 0.5 ? lab[2] : 0} />
      <Lbl p={sm([2.75, 2.3])} text="2.5" size={42} o={aR1 > 0.5 ? lab[3] : 0} />
      <Lbl p={sm([3.42, 1.06])} text="15/8" size={40} o={aR2 > 0.5 ? lab[3] : 0} />
      {/* edge crossing labels */}
      <circle cx={edgeL[0]} cy={edgeL[1]} r={11} fill={C.ink} opacity={lab[0]} />
      <circle cx={edgeR[0]} cy={edgeR[1]} r={11} fill={C.ink} opacity={lab[1]} />
      <Lbl p={sm([0.55, 3.55])} text="25/8" size={44} o={lab[0]} />
      <Lbl p={[edgeR[0] + 58, edgeR[1]]} text="1/8" size={44} o={lab[1]} />
      {/* midpoint */}
      <circle cx={M[0]} cy={M[1]} r={11} fill={C.ink} opacity={right} />
      <Lbl p={[M[0] + 16, M[1] + 82]} text="(1.5, 2)" size={40} o={right} />
      <RightMark at={M} toward={Q} along={L(1)} o={right * (1 - triOut)} />
      <circle cx={sm([2, 2])[0]} cy={sm([2, 2])[1]} r={12} fill={AMB} stroke="#fff" strokeWidth={3} opacity={cen} />
      <Lbl p={[sm([2, 2])[0] + 12, sm([2, 2])[1] - 44]} text="center (2, 2)" size={38} color={C.ink} o={cen} />
      {/* O (green) and Q (dark) */}
      <circle cx={O[0]} cy={O[1]} r={14} fill={FAV} stroke="#fff" strokeWidth={4} />
      <Lbl p={[O[0] + 100, O[1] - 36]} text="(0, 0)" size={44} color={FAV} anchor="middle" />
      <circle cx={Q[0]} cy={Q[1]} r={14} fill={C.ink} stroke="#fff" strokeWidth={4} opacity={q > 0 ? 1 : 0} />
      <Lbl p={[Q[0] + 80, Q[1] + 42]} text="(3, 4)" size={44} o={q} />
      {/* red parallel line (trap for 3/8) */}
      <Seg a={sm([0, 3])} b={sm([4, 0])} color={RED} w={6} dash="14 10" o={red} />
      <Lbl p={sm([1.3, 0.8])} text="½ × 4 × 3 = 6" size={46} color={RED} o={red} />
      <AxisTicks m={E2} pos={[0, 1, 2, 3, 4]} size={38} o={ticks} xColor={C.muted} yColor={C.muted} />
    </Stage>
  );
};

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <E2Fig q={F(f, cue(scene, 2, 'three, four'), 14)} />
      <QCard x={920} y={110} w={920} size={42}>
        A point is picked at random inside the square with corners <Mark on={cue(scene, 1, 'corners')}>{T('(0,0),\\ (4,0),\\ (4,4),\\ (0,4)')}</Mark>. What is the chance it is <Mark on={cue(scene, 2, 'closer')}>closer to {T('(0,0)')} than to the point {T('(3,4)')}</Mark>?
      </QCard>
      <ChipList x={920} y={490} w={700} size={62} items={['\\dfrac{3}{8}', '\\dfrac{13}{32}', '\\dfrac{1}{2}', '\\dfrac{19}{32}', '\\dfrac{5}{8}'].map((tex, i): Ch => ({ tex, start: cue(scene, 3, 'Choices') + 6 + i * 22 }))} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; fig: React.ReactNode; q: React.ReactNode; bottom?: React.ReactNode }> = ({ scene, fig, q, bottom }) => (
  <>
    {fig}
    <QCard x={920} y={110} w={940} size={38}>{q}</QCard>
    {bottom}
    <Countdown scene={scene} seconds={5} x={1650} y={665} tick={TICK} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} fig={<E2Fig q={1} />} q={<>A point is picked at random inside the square with corners {T('(0,0),\\ (4,0),\\ (4,4),\\ (0,4)')}. What is the chance it is closer to {T('(0,0)')} than to the point {T('(3,4)')}?</>} bottom={<ChipList x={920} y={420} w={580} size={52} items={['\\tfrac{3}{8}', '\\tfrac{13}{32}', '\\tfrac{1}{2}', '\\tfrac{19}{32}', '\\tfrac{5}{8}'].map((tex): Ch => ({ tex, start: 0 }))} />} />
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tsolid = cue(scene, 6, 'one over eight.', true);
  const hit16 = cue(scene, 0, 'sixteen');
  const hit258 = cue(scene, 5, 'twenty-five over eight.', true) - 8;
  const hit18 = cue(scene, 6, 'one over eight.', true) - 6;
  const rot = F(f, cue(scene, 3, 'Turn it'), 32);
  const aL1 = F(f, at(scene, 5, 0.05), 22);
  const aL2 = F(f, at(scene, 5, 0.3), 22);
  const aR1 = F(f, at(scene, 6, 0.05), 22);
  const aR2 = F(f, at(scene, 6, 0.32), 22);
  const tA = lerp(-1.3, -1.875, F(f, at(scene, 5, 0.5), 20));
  const tB = lerp(1.3, 3.125, F(f, at(scene, 6, 0.5), 22));
  const lab: [number, number, number, number] = [F(f, hit258, 8), F(f, hit18, 8), 1 - F(f, at(scene, 7, 0.0), 10), 1 - F(f, at(scene, 7, 0.0), 10)];
  const labKeep: [number, number, number, number] = [lab[0], lab[1], lab[2], lab[3]];
  const ans = cue(scene, 8, 'thirteen over thirty-two') ;
  const rowsOut = at(scene, 9, 0.0);
  const pulse = ease(f, ans, 6) * (1 - ease(f, ans + 24, 10));
  const sec = (i: number) => at(scene, i, 0);
  const c = (a: number, color: string, s: string) => col(f, a, color, s);
  const h13 = at(scene, 8, 0.16);
  const h132 = at(scene, 8, 0.48);
  const items: Ch[] = [
    { tex: '\\tfrac{3}{8}', start: sec(9), dim: cue(scene, 10, 'Three over eight'), tag: '= 6/16', tagAt: cue(scene, 10, 'from zero three') },
    { tex: '\\tfrac{13}{32}', start: sec(9), right: sec(9) },
    { tex: '\\tfrac{19}{32}', start: sec(9), dim: cue(scene, 9, 'Nineteen'), tag: 'far side', tagAt: cue(scene, 9, 'the far side') },
    { tex: '\\tfrac{1}{2}', start: sec(9), dim: cue(scene, 9, 'One half'), tag: 'line misses the center', tagAt: cue(scene, 9, 'it misses') },
    { tex: '\\tfrac{5}{8}', start: sec(9), dim: cue(scene, 10, 'Five over eight'), tag: 'its far side', tagAt: cue(scene, 10, 'Five over eight') },
  ];
  // choices keep their A..E order
  const ordered: Ch[] = [items[0], items[1], items[3], items[2], items[4]];
  return (
    <>
      <E2Fig
        q={1}
        tA={tA}
        tB={tB}
        mid={F(f, cue(scene, 1, 'perpendicular bisector'), 14)}
        solid={F(f, tsolid, 10)}
        samp={F(f, cue(scene, 1, 'Every point'), 10) * (1 - F(f, at(scene, 2, 0.0), 10))}
        right={F(f, at(scene, 2, 0.45), 10)}
        tri={F(f, at(scene, 3, 0.08), 12)}
        rot={rot}
        triOut={F(f, at(scene, 5, 0.0), 12)}
        aL1={aL1 * (1 - F(f, at(scene, 7, 0.0), 8))}
        aL2={aL2 * (1 - F(f, at(scene, 7, 0.0), 8))}
        aR1={aR1 * (1 - F(f, at(scene, 7, 0.0), 8))}
        aR2={aR2 * (1 - F(f, at(scene, 7, 0.0), 8))}
        lab={labKeep}
        reg={F(f, cue(scene, 7, 'Below the line'), 14)}
        glow={F(f, cue(scene, 7, 'sides'), 10) * (1 - F(f, at(scene, 8, 0.0), 10))}
        up={F(f, cue(scene, 9, 'Nineteen'), 12)}
        cen={F(f, cue(scene, 9, 'center'), 10)}
        red={F(f, cue(scene, 10, 'from zero three'), 14)}
        dim={F(f, at(scene, 3, 0.0), 10)}
        bisDim={F(f, cue(scene, 10, 'from zero three'), 12)}
      />
      <Eq x={920} y={110} start={at(scene, 0, 0.1)} out={rowsOut} size={62} tex={`4 \\times 4 = ${c(hit16, '#3c83f6', '16')}`} />
      <Tag x={1290} y={118} start={cue(scene, 4, 'every one step')} out={rowsOut} color={C.ink} size={38}>slope: ¾ down per 1 across</Tag>
      <Eq x={920} y={225} start={at(scene, 5, 0.55)} out={rowsOut} size={54} tex={`2 + \\dfrac{9}{8} = ${c(hit258, '#0cc281', '\\dfrac{25}{8}')}`} />
      <Eq x={1380} y={225} start={at(scene, 6, 0.5)} out={rowsOut} size={54} tex={`2 - \\dfrac{15}{8} = ${c(hit18, '#0cc281', '\\dfrac{1}{8}')}`} />
      <Eq x={920} y={378} start={at(scene, 8, 0.0)} out={rowsOut} size={52} tex={`\\dfrac{25/8 + 1/8}{2} = ${c(h13, '#0cc281', '\\dfrac{13}{8}')}`} />
      <Eq x={920} y={535} start={at(scene, 8, 0.33)} out={rowsOut} size={52} tex={`\\dfrac{13}{8} \\times 4 = ${c(h132, '#0cc281', '\\dfrac{13}{2}')}`} />
      <Eq x={1380} y={535} start={cue(scene, 8, 'Over sixteen')} out={rowsOut} size={52} tex={`\\dfrac{13/2}{16} = ${c(ans, '#0cc281', '\\dfrac{13}{32}')}`} />
      {f >= ans - 2 && f < rowsOut + 8 && (
        <div style={{ position: 'absolute', left: 1030, top: 690, transform: `scale(${1 + 0.08 * pulse})`, opacity: ease(f, ans - 2, 8) * (1 - ease(f, rowsOut, 8)) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '6px 54px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="\tfrac{13}{32}" size={90} />
          </div>
        </div>
      )}
      <ChipList x={920} y={110} col size={66} items={ordered} />
      <Chime at={at(scene, 8, 0.97)} />
      <div style={{ display: 'none' }}>
        <Mk x={0} y={0} ok start={0} />
      </div>
    </>
  );
};
void [Say, Tag, FormulaCard, FAV_FILL, TOT_FILL, tF, tT, tSl, SLATE, Ticks];
