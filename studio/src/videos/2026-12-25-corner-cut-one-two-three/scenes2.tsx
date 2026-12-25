import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { CB, SP, letters } from './scenes1';
import {
  BASE, BLUE, Card, Choices, Chip, Cube, CornerPiece, Dot, Eq, GREEN, L, ORANGE, PURPLE, Piece, QuestionCard, RED, Reveal, Rt, Seg, Svg, TICK, Tx, VAR, XY, V3, Poly,
  cubePt, m2, piecePos, win, type PieceProps,
} from './parts';

const pulse = (f: number, a: number, len = 40) => Math.sin(Math.min(1, Math.max(0, (f - a) / len)) * Math.PI);
const INKC = C.ink;
const TEXC = '\\text';

/** the small card that keeps h = a·b / c on screen through solution 2 */
const FactCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={1500} y={105} start={start} color={GREEN} size={44}>
    <Tex tex={'h = \\dfrac{a \\cdot b}{c}'} size={50} />
  </Card>
);

// ============================================================ sol2-fact
export const Fact: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = m2(200, 760, 100);
  const C0: XY = T([0, 0]), A: XY = T([0, 3]), B: XY = T([4, 0]);
  // foot of the altitude from C0 onto AB
  const dx = B[0] - A[0], dy = B[1] - A[1], tt = ((C0[0] - A[0]) * dx + (C0[1] - A[1]) * dy) / (dx * dx + dy * dy);
  const Fp: XY = [A[0] + dx * tt, A[1] + dy * tt];
  const tri1 = 1 - win(f, L(scene, 3, 0.0));
  const F = m2(240, 760, 270);
  const O: XY = F([0, 0]), P: XY = F([1, 0]), Q: XY = F([0, 2]), Fl: XY = F([0.8, 0.4]);
  return (
    <>
      <Svg>
        <g opacity={tri1}>
          <Poly pts={[C0, B, A]} fill={BLUE} op={0.15} start={0} stroke={INKC} w={7} />
          <Rt p={C0} u={[1, 0]} v={[0, -1]} size={26} start={4} />
          <Seg a={C0} b={Fp} color={GREEN} w={10} start={L(scene, 0, 0.55)} />
          <Tx p={[C0[0] - 40, (C0[1] + A[1]) / 2]} start={L(scene, 0, 0.2)}>a</Tx>
          <Tx p={[(C0[0] + B[0]) / 2, C0[1] + 48]} start={L(scene, 0, 0.3)}>b</Tx>
          <Tx p={[(A[0] + B[0]) / 2 + 40, (A[1] + B[1]) / 2 - 40]} start={L(scene, 0, 0.4)}>c</Tx>
          <Tx p={[(C0[0] + Fp[0]) / 2 - 40, (C0[1] + Fp[1]) / 2 - 20]} color={GREEN} start={L(scene, 0, 0.65)}>h</Tx>
        </g>
        {/* L3: the floor triangle O P Q at true size */}
        <Poly pts={[O, P, Q]} fill={ORANGE} op={0.2} start={L(scene, 3, 0.0)} stroke={INKC} w={7} />
        <Rt p={O} u={[1, 0]} v={[0, -1]} size={26} start={L(scene, 3, 0.05)} />
        <Seg a={P} b={Q} color={PURPLE} w={11} start={L(scene, 3, 0.15)} />
        <Tx p={[(P[0] + Q[0]) / 2 + 66, (P[1] + Q[1]) / 2]} color={PURPLE} start={L(scene, 3, 0.3)}>√5</Tx>
        <Seg a={O} b={Fl} color={GREEN} w={11} start={L(scene, 3, 0.6)} />
        <Rt p={Fl} u={[O[0] - Fl[0], O[1] - Fl[1]]} v={[Q[0] - Fl[0], Q[1] - Fl[1]]} size={22} start={L(scene, 3, 0.72)} />
        <Tx p={O} dx={-44} dy={30} start={L(scene, 3, 0.05)}>O</Tx>
        <Tx p={P} dx={40} dy={30} start={L(scene, 3, 0.05)}>P</Tx>
        <Tx p={Q} dx={-40} dy={-14} start={L(scene, 3, 0.05)}>Q</Tx>
        <Tx p={Fl} dx={44} dy={-4} start={L(scene, 3, 0.7)}>F</Tx>
        <Tx p={[(O[0] + P[0]) / 2, O[1] + 50]} start={L(scene, 3, 0.1)}>1</Tx>
        <Tx p={[O[0] - 46, (O[1] + Q[1]) / 2]} start={L(scene, 3, 0.1)}>2</Tx>
      </Svg>
      <Eq x={860} y={150} tex={'a \\cdot b = 2 \\times \\text{area}'} start={L(scene, 1, 0.1)} end={L(scene, 3, 0.0)} />
      <Eq x={860} y={260} tex={'c \\cdot h = 2 \\times \\text{area}'} start={L(scene, 1, 0.55)} end={L(scene, 3, 0.0)} />
      <Eq x={860} y={400} tex={'\\boxed{h = \\dfrac{a \\cdot b}{c}}'} start={L(scene, 2, 0.35)} end={L(scene, 3, 0.0)} color={GREEN} size={64} />
      <FactCard start={L(scene, 3, 0.0)} />
      <Eq x={860} y={290} tex={'PQ = \\sqrt5'} start={L(scene, 3, 0.3)} />
      <Eq x={860} y={420} tex={'OF = \\dfrac{1 \\cdot 2}{\\sqrt5} = \\dfrac{2}{\\sqrt5}'} start={L(scene, 3, 0.75)} color={GREEN} />
    </>
  );
};

// ============================================================ sol2-slice
export const Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pc = { cx: 400, cy: 485, sc: 158 };
  const flat = win(f, L(scene, 1, 0.0), L(scene, 5, 0.0));
  const pieceO = 1 - flat * 0.95;
  const S = m2(150, 740, 180);
  const O: XY = S([0, 0]), Fp: XY = S([0.894, 0]), R: XY = S([0, 3]), H: XY = S([0.821, 0.245]);
  const l6 = L(scene, 6, 0);
  const edge: PieceProps['edge'] = f >= l6 ? { PQ: [PURPLE, 14] } : {};
  const pieceSegs: PieceProps['segs'] = f >= L(scene, 5, 0) ? [
    { a: 'O', b: 'F', color: '#888', w: 6, dash: '12 10' }, { a: 'R', b: 'F', color: BLUE, w: 8 }, { a: 'O', b: 'H', color: GREEN, w: 11 },
  ] : [];
  const rts: PieceProps['rts'] = [];
  if (f >= L(scene, 5, 0)) rts.push({ at: 'H', a: 'O', b: 'R', o: ease(f, L(scene, 5, 0.2), 10), size: 0.1 });
  if (f >= l6) rts.push({ at: 'F', a: 'O', b: 'Q', o: ease(f, l6 + 10, 10), size: 0.12 });
  const cardX = 700;
  const gone5 = (s: number) => ({ end: L(scene, 5, s) });
  return (
    <>
      <Svg>
        <Piece {...pc} o={pieceO} edge={edge} fills={{ PQR: [PURPLE, 0.1] }} labels={letters(1).concat([{ p: 'F', text: 'F', dx: 8, dy: 50, o: ease(f, L(scene, 0, 0.5), 10), size: 52 }, ...(f >= L(scene, 3, 0.2) ? [{ p: 'H', text: 'H', dx: 36, dy: 36, o: 1, size: 52 }] : [])])}
          polys={[{ pts: ['O', 'F', 'R'], c: BLUE, o: 0.35 * ease(f, L(scene, 0, 0.5), 18) }]}
          segs={pieceSegs} rts={rts} dots={f >= L(scene, 5, 0) ? [{ p: 'H', c: GREEN, o: 1 }] : []} />
        {/* L1: the slice lifted out flat, true size */}
        <g opacity={flat}>
          <Poly pts={[O, Fp, R]} fill={BLUE} op={0.25} start={L(scene, 1, 0.05)} stroke={INKC} w={7} />
          <Rt p={O} u={[1, 0]} v={[0, -1]} size={28} start={L(scene, 1, 0.55)} />
          <Tx p={[(O[0] + Fp[0]) / 2, O[1] + 56]} start={L(scene, 1, 0.45)} size={52}>2/√5</Tx>
          <Tx p={[O[0] - 40, (O[1] + R[1]) / 2]} start={L(scene, 1, 0.58)} size={54}>3</Tx>
          <Tx p={O} dx={-20} dy={-46} start={L(scene, 1, 0.3)} size={50}>O</Tx>
          <Tx p={Fp} dx={44} dy={20} start={L(scene, 1, 0.3)} size={50}>F</Tx>
          <Tx p={R} dx={-6} dy={-48} start={L(scene, 1, 0.3)} size={50}>R</Tx>
          <Seg a={Fp} b={R} color={BLUE} w={10} start={L(scene, 2, 0.5)} />
          <Seg a={O} b={H} color={GREEN} w={11} start={L(scene, 3, 0.3)} />
          <Dot p={H} color={GREEN} start={L(scene, 3, 0.4)} r={9} />
          <Tx p={H} dx={44} dy={-14} start={L(scene, 3, 0.45)} size={50}>H</Tx>
          {(() => { const u: XY = [O[0] - H[0], O[1] - H[1]], v: XY = [R[0] - H[0], R[1] - H[1]]; return <Rt p={H} u={u} v={v} size={18} start={L(scene, 3, 0.6)} />; })()}
        </g>
      </Svg>
      <FactCard start={0} />
      <Card x={cardX} y={190} w={740} start={L(scene, 1, 0.5)} end={L(scene, 2, 0.1)} size={42} color={BLUE}>OR stands straight up from the floor: right angle at O</Card>
      <Eq x={cardX} y={290} tex={'RF^2 = \\left(\\dfrac{2}{\\sqrt5}\\right)^2 + 3^2 = \\dfrac45 + 9 = \\dfrac{49}{5}'} start={L(scene, 2, 0.15)} {...gone5(0.1)} size={50} />
      <Eq x={cardX} y={490} tex={'RF = \\dfrac{7}{\\sqrt5}'} start={L(scene, 2, 0.75)} {...gone5(0.1)} />
      <Eq x={cardX} y={670} tex={'OH = \\dfrac{\\frac{2}{\\sqrt5} \\cdot 3}{7/\\sqrt5}'} start={L(scene, 4, 0.15)} end={L(scene, 6, 0.0)} color={GREEN} size={46} />
      <Eq x={cardX + 520} y={670} tex={'= \\dfrac{6}{\\cancel{\\sqrt5}} \\cdot \\dfrac{\\cancel{\\sqrt5}}{7}'} start={L(scene, 4, 0.55)} end={L(scene, 6, 0.0)} color={GREEN} size={46} />
      <Eq x={cardX + 940} y={670} tex={'= \\dfrac67'} start={L(scene, 4, 0.9)} end={L(scene, 6, 0.0)} color={GREEN} size={46} />
      <Reveal x={1700} y={500} w={0} text="" start={1e9} chimeAt={L(scene, 4, 1) - 12} />
      <Card x={cardX} y={200} start={L(scene, 6, 0.05)} end={L(scene, 7, 0.0)} size={50}><Tex tex={'PQ \\perp OF'} size={52} /></Card>
      <Card x={cardX} y={310} start={L(scene, 6, 0.2)} end={L(scene, 7, 0.0)} size={50}><Tex tex={'PQ \\perp OR'} size={52} /><span style={{ fontSize: 40, color: C.muted, marginLeft: 20 }}>(OR is upright, PQ lies on the floor)</span></Card>
      <Card x={cardX} y={420} start={L(scene, 6, 0.4)} end={L(scene, 7, 0.0)} size={50}><Tex tex={'PQ \\perp \\text{the whole slice}'} size={52} /></Card>
      <Card x={cardX} y={530} start={L(scene, 6, 0.58)} end={L(scene, 7, 0.0)} size={50} color={GREEN}><Tex tex={'PQ \\perp OH'} size={52} /></Card>
      <Card x={cardX} y={660} w={900} start={L(scene, 6, 0.75)} end={L(scene, 7, 0.0)} size={42} color={PURPLE}>Right angle to two crossing lines in the cut means right angle to the cut</Card>
      <Card x={cardX} y={260} w={800} start={L(scene, 7, 0.1)} size={46} color={PURPLE}>Slanted face fits on dot paper: use the volume way</Card>
      <Card x={cardX} y={440} w={800} start={L(scene, 7, 0.5)} size={46} color={BLUE}>Square roots that don't fit: use the slice</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pc = { cx: 360, cy: 470, sc: 150 };
  const red = f >= L(scene, 1, 0.5) ? [1, 2, 3, 4] : [];
  const op = pulse(f, L(scene, 0, 0.5), 50);
  return (
    <>
      <Svg>
        <Piece {...pc} edge={{ OP: [ORANGE, 12 + 6 * op] }} labels={letters(1)} fills={{ PQR: [PURPLE, 0.12] }} />
        <Seg a={[700, 230]} b={[1060, 230]} color={ORANGE} w={24} start={L(scene, 0, 0.7)} end={L(scene, 2, 0.0)} />
        <Tx p={[1100, 230]} anchor="start" start={L(scene, 0, 0.75)} end={L(scene, 2, 0.0)} size={54} color="#b87400">OP = 1</Tx>
        <Seg a={[700, 340]} b={[990, 340]} color={GREEN} w={24} start={L(scene, 1, 0.1)} end={L(scene, 2, 0.0)} />
        <Tx p={[1030, 340]} anchor="start" start={L(scene, 1, 0.2)} end={L(scene, 2, 0.0)} size={54} color={GREEN}>distance ≤ 1</Tx>
      </Svg>
      <Choices x={700} y={715} start={() => 0} always size={40} gap={8} red={red} />
      <Eq x={700} y={85} tex={'\\dfrac{7/2}{3 \\cdot 1} = \\dfrac76'} start={L(scene, 2, 0.1)} color={RED} size={52} />
      <Card x={700} y={245} start={L(scene, 2, 0.3)} size={40} color={RED}>area ÷ (3 × volume)</Card>
      <Eq x={1250} y={85} tex={'\\dfrac{3 \\cdot 1}{7/2} = \\dfrac67'} start={L(scene, 2, 0.6)} color={GREEN} size={52} />
      <Eq x={700} y={352} tex={'\\cancel{\\dfrac13 \\cdot 1 \\cdot 2 \\cdot 3 = 2}'} start={L(scene, 3, 0.15)} end={L(scene, 3, 0.66)} color={RED} size={48} />
      <Eq x={1230} y={352} tex={'\\dfrac{3 \\cdot 2}{7/2} = \\dfrac{12}{7}'} start={L(scene, 3, 0.4)} end={L(scene, 3, 0.66)} color={RED} size={48} />
      <Eq x={700} y={468} tex={'\\dfrac13 \\cdot \\left(\\dfrac12 \\cdot 1 \\cdot 2\\right) \\cdot 3 = \\dfrac16 \\cdot 1 \\cdot 2 \\cdot 3 = 1'} start={L(scene, 3, 0.7)} end={L(scene, 4, 0.25)} color={GREEN} size={46} />
      <Eq x={700} y={560} tex={'1 + \\dfrac12 + \\dfrac13 = \\dfrac{11}{6}'} start={L(scene, 4, 0.3)} color={RED} size={50} />
      <Eq x={1300} y={560} tex={'\\dfrac{1 + 2 + 3}{3} = 2'} start={L(scene, 5, 0.3)} color={RED} size={50} />
    </>
  );
};

// ============================================================ variant
const VK = { ox: 700, oy: 300, k: 3.2 };
const vp = (p: V3) => cubePt(VK.ox, VK.oy, VK.k, p);
const VarFig: React.FC<{ s: number[]; sz?: number }> = ({ s, sz = 56 }) => (
  <Svg>
    <Cube {...VK} E={8} />
    <CornerPiece {...VK} pts={VAR} />
    <Tx p={vp([4, 0, 8])} dy={58} start={s[0]} size={sz}>8</Tx>
    <Tx p={vp([1.5, 0, 0])} dy={46} start={s[1]} size={sz}>3</Tx>
    <Tx p={vp([0, 1.5, 0])} dx={44} dy={4} start={s[2]} size={sz}>3</Tx>
    <Tx p={vp([0, 0, 3])} dx={46} start={s[3]} size={sz}>6</Tx>
  </Svg>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={1000} y={90} w={880} size={40} variant />
    <VarFig s={[L(scene, 0, 0.3), L(scene, 0, 0.55), L(scene, 0, 0.7), L(scene, 0, 0.88)]} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => {
  const k = 2.6;
  const c = (p: V3) => cubePt(430, 260, k, p);
  return (
    <>
      <QuestionCard x={720} y={80} w={1150} size={36} variant />
      <Svg>
        <Cube ox={430} oy={260} k={k} E={8} />
        <CornerPiece ox={430} oy={260} k={k} pts={VAR} />
        <Tx p={c([4, 0, 8])} dy={52} start={0} size={48}>8</Tx>
        <Tx p={c([1.5, 0, 0])} dy={42} start={0} size={48}>3</Tx>
        <Tx p={c([0, 1.5, 0])} dx={38} start={0} size={48}>3</Tx>
        <Tx p={c([0, 0, 3])} dx={40} start={0} size={48}>6</Tx>
      </Svg>
      <Chip x={720} y={330} start={0} color={GREEN} solid size={60}>distance = ?</Chip>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </>
  );
};

// ============================================================ variant-solve
export const VarSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pc = { cx: 400, cy: 480, sc: 100, pts: VAR };
  const gridO = win(f, L(scene, 2, 0.1));
  const G = m2(150, 770, 66);
  const pieceO = 1 - ease(f, L(scene, 2, 0.05), 12);
  const R: XY = [0, 0], P: XY = [6, 3], Q: XY = [3, 6];
  const lab = (text: string, p: XY, dx: number, dy: number, s: number, color = INKC) => <Tx p={G(p)} dx={dx} dy={dy} start={s} color={color} size={52}>{text}</Tx>;
  const corners: [XY[], XY, string][] = [
    [[[6, 0], [6, 3], [0, 0]], [4.7, 1.0], '9'],
    [[[0, 0], [0, 6], [3, 6]], [1.0, 4.6], '9'],
    [[[3, 6], [6, 6], [6, 3]], [5.0, 5.0], '4½'],
  ];
  const X = 820;
  return (
    <>
      <Svg>
        <Piece {...pc} o={pieceO} fills={{ OPQ: [ORANGE, 0.38 * ease(f, L(scene, 0, 0.55), 14)], PQR: [PURPLE, 0.08] }}
          labels={letters(1, { O: [38, -20], P: [-44, 20], Q: [46, 26], R: [0, -46] })} />
        <g opacity={pieceO}>
          <Tx p={piecePos(pc, 'OP')} dy={-36} start={L(scene, 0, 0.45)} size={52}>3</Tx>
          <Tx p={piecePos(pc, 'OQ')} dx={-32} dy={8} start={L(scene, 0, 0.5)} size={52}>3</Tx>
          <Tx p={piecePos(pc, 'OR')} dx={-46} start={L(scene, 1, 0.2)} size={52} color={GREEN}>6</Tx>
        </g>
        <g opacity={gridO}>
          {[0, 1, 2, 3, 4, 5, 6].flatMap((i) => [0, 1, 2, 3, 4, 5, 6].map((j) => <circle key={`${i}${j}`} cx={G([i, j])[0]} cy={G([i, j])[1]} r={5} fill={C.muted} />))}
          <Poly pts={[G([0, 0]), G([6, 0]), G([6, 6]), G([0, 6])]} fill="none" op={1} start={L(scene, 2, 0.5)} stroke={C.muted} w={5} />
          {corners.map(([pts, , ], i) => <Poly key={i} pts={pts.map(G)} fill={RED} op={0.3} start={L(scene, 3, 0.15 + i * 0.2)} />)}
          <Poly pts={[G(R), G(P), G(Q)]} fill={PURPLE} op={0.3} start={L(scene, 2, 0.4)} stroke={PURPLE} w={7} />
          {lab('3', [6, 1.5], 40, 0, L(scene, 2, 0.6))}
          {lab('6', [3, 0], 0, 48, L(scene, 2, 0.7))}
          {lab('6', [0, 3], -40, 0, L(scene, 2, 0.8))}
          {lab('3', [1.5, 6], 0, -44, L(scene, 2, 0.85))}
          {lab('3', [4.5, 6], 0, -44, L(scene, 2, 0.9))}
          {lab('3', [6, 4.5], 40, 0, L(scene, 2, 0.95))}
          {corners.map(([, c, t], i) => <Tx key={i} p={G(c)} start={L(scene, 3, 0.25 + i * 0.2)} size={54} color="#a02a2a">{t}</Tx>)}
        </g>
      </Svg>
      <Eq x={X} y={85} tex={'\\dfrac12 \\cdot 3 \\cdot 3 = \\dfrac92'} start={L(scene, 0, 0.5)} end={L(scene, 2, 0.0)} size={52} color="#b87400" />
      <Eq x={X} y={240} tex={'\\dfrac13 \\cdot \\dfrac92 \\cdot 6 = 9'} start={L(scene, 1, 0.5)} size={52} />
      <Eq x={X} y={385} tex={'3^2 + 3^2 = 18 \\qquad 3^2 + 6^2 = 45 \\ (\\text{twice})'} start={L(scene, 2, 0.4)} end={L(scene, 4, 0.0)} size={50} />
      <Eq x={X} y={465} tex={'\\tfrac12 \\cdot 6 \\cdot 3 = 9 \\ (\\text{twice}) \\qquad \\tfrac12 \\cdot 3 \\cdot 3 = 4\\tfrac12'} start={L(scene, 3, 0.3)} end={L(scene, 4, 0.0)} size={50} />
      <Eq x={X} y={560} tex={'36 - 9 - 9 - 4\\tfrac12 = 13\\tfrac12'} start={L(scene, 3, 0.75)} size={52} color={PURPLE} />
      <Eq x={X} y={622} tex={'\\dfrac13 \\cdot 13\\tfrac12 \\cdot h = 9'} start={L(scene, 4, 0.25)} size={52} />
      <Eq x={X} y={792} tex={'13\\tfrac12 \\cdot h = 27'} start={L(scene, 4, 0.5)} size={52} />
      <Reveal x={1480} y={640} w={340} text="h = 2" size={72} start={L(scene, 4, 0.88)} chimeAt={at(scene, 4, 1) - 12} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  return (
    <>
      <Svg>
        <Piece cx={290} cy={480} sc={140} fills={{ OPQ: [ORANGE, 0.4], PQR: [PURPLE, 0.08] }} labels={letters(1)} />
        <Piece cx={820} cy={490} sc={140} t={1} fills={{ PQR: [PURPLE, 0.45] }} />
      </Svg>
      <Chip x={380} y={130} start={L(scene, 0, 0.35)} color={C.violet} solid size={56}>same volume</Chip>
      <Card x={1060} y={200} start={L(scene, 1, 0.2)} size={48} color={GREEN}>
        <span style={{ fontSize: 46, marginRight: 14 }}>main:</span><Tex tex={'\\dfrac67 \\le 1 \\ \\checkmark'} size={56} />
      </Card>
      <Card x={1060} y={400} start={L(scene, 1, 0.6)} size={48} color={GREEN}>
        <span style={{ fontSize: 46, marginRight: 14 }}>variant:</span><Tex tex={'2 \\le 3 \\ \\checkmark'} size={56} />
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
void CB; void SP; void BASE; void RED; void BLUE; void Rt; void TEXC;
