import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { letters, nums } from './scenes1';
import {
  BLUE, Card, Choices, Chip, Dot, Eq, EqSplit, GREEN, INK, Lead, ORANGE, PURPLE, Piece, Poly, Pulse, QuestionCard, RED, Reveal, Rt, Seg, Svg, TICK, Tx, VAR, XY,
  lineEnd, m2, piecePos, pulse, wf, win, type PieceProps,
} from './parts';

/** the small card that keeps the flip-and-square rule on screen through solution 2 */
const RuleCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={1330} y={95} start={start} color={GREEN} size={44}>
    <Tex tex={'\\dfrac{1}{h^2} = \\dfrac{1}{p^2} + \\dfrac{1}{q^2}'} size={50} />
  </Card>
);

// ============================================================ sol2-fact
export const Fact: SceneComponent = ({ scene }) => {
  const T = m2(160, 700, 100);
  const C0: XY = T([0, 0]), A: XY = T([0, 3]), B: XY = T([4, 0]);
  const dx = B[0] - A[0], dy = B[1] - A[1], tt = ((C0[0] - A[0]) * dx + (C0[1] - A[1]) * dy) / (dx * dx + dy * dy);
  const Fp: XY = [A[0] + dx * tt, A[1] + dy * tt];
  const l3 = scene.lines[3].from;
  return (
    <>
      <Svg>
        <Poly pts={[C0, B, A]} fill={BLUE} op={0.15} start={0} stroke={INK} w={7} />
        <Rt p={C0} u={[1, 0]} v={[0, -1]} size={26} start={4} />
        <Seg a={C0} b={Fp} color={GREEN} w={10} start={wf(scene, 1, 'height h', 1)} />
        <Rt p={Fp} u={[C0[0] - Fp[0], C0[1] - Fp[1]]} v={[B[0] - Fp[0], B[1] - Fp[1]]} size={22} color={GREEN} start={wf(scene, 1, 'height h', 1, 14)} />
        <Tx p={[C0[0] - 44, (C0[1] + A[1]) / 2]} start={wf(scene, 0, 'legs p', 1)}>p</Tx>
        <Tx p={[(C0[0] + B[0]) / 2, C0[1] + 48]} start={wf(scene, 0, 'and q', 1)}>q</Tx>
        <Tx p={[(A[0] + B[0]) / 2 + 44, (A[1] + B[1]) / 2 - 36]} start={wf(scene, 1, 'is r', 1)}>r</Tx>
        <Tx p={[(C0[0] + Fp[0]) / 2 - 36, (C0[1] + Fp[1]) / 2 - 24]} color={GREEN} start={wf(scene, 1, 'height h', 1)}>h</Tx>
      </Svg>
      <Eq x={860} y={130} tex={'p \\cdot q = 2 \\times \\text{area}'} start={wf(scene, 1, 'p times q')} end={l3} />
      <Eq x={860} y={240} tex={'r \\cdot h = 2 \\times \\text{area}'} start={wf(scene, 1, 'r times h')} end={l3} />
      <Eq x={860} y={370} tex={'h = \\dfrac{p \\cdot q}{r}'} start={wf(scene, 2, 'so h')} end={l3} color={GREEN} />
      <Eq x={860} y={100} tex={'\\dfrac{1}{h^2} = \\dfrac{r^2}{p^2 \\cdot q^2}'} start={wf(scene, 3, 'one over h')} />
      <Eq x={860} y={285} tex={'= \\dfrac{p^2 + q^2}{p^2 \\cdot q^2}'} start={wf(scene, 4, 'but')} />
      <Eq x={860} y={470} tex={'= \\dfrac{1}{q^2} + \\dfrac{1}{p^2}'} start={wf(scene, 4, 'splits')} />
      <Eq x={1310} y={450} tex={'\\boxed{\\dfrac{1}{h^2} = \\dfrac{1}{p^2} + \\dfrac{1}{q^2}}'} start={wf(scene, 4, 'one over q')} color={GREEN} size={64} />
    </>
  );
};

// ============================================================ sol2-use
export const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = wf(scene, 1, 'now'), l4 = scene.lines[4].from, l5 = scene.lines[5].from;
  const G = m2(200, 760, 100);
  const Of: XY = G([0, 0]), Af: XY = G([2, 0]), Bf: XY = G([0, 3]), Ff: XY = G([18 / 13, 12 / 13]);
  const fo = win(f, 0, l1);
  const S = m2(200, 760, 95);
  const Os: XY = S([0, 0]), Fs: XY = S([6 / Math.sqrt(13), 0]), Cs: XY = S([0, 6]), Hs: XY = S([1.545, 0.429]);
  const sl = win(f, l1, l4);
  const pp = { cx: 400, cy: 480, sc: 85 };
  const o3 = ease(f, l4, 14);
  const hd = wf(scene, 1, 'draw');
  return (
    <>
      <Svg>
        <g opacity={fo}>
          <polygon points={[Of, Af, Bf].map((p) => p.join(',')).join(' ')} fill={ORANGE} fillOpacity={0.2} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <Rt p={Of} u={[1, 0]} v={[0, -1]} size={26} start={0} />
          <Seg a={Of} b={Ff} color={BLUE} w={10} start={0} dur={1} />
          <Rt p={Ff} u={[Of[0] - Ff[0], Of[1] - Ff[1]]} v={[Af[0] - Ff[0], Af[1] - Ff[1]]} size={22} color={BLUE} start={0} />
          <Tx p={Of} dx={-44} dy={6} start={0} size={52}>O</Tx>
          <Tx p={Af} dx={40} dy={10} start={0} size={52}>A</Tx>
          <Tx p={Bf} dx={-6} dy={-48} start={0} size={52}>B</Tx>
          <Tx p={Ff} dx={44} dy={-6} start={0} size={52}>F</Tx>
          <Tx p={[(Of[0] + Af[0]) / 2, Of[1] + 46]} start={0} size={52}>2</Tx>
          <Tx p={[Of[0] - 40, (Of[1] + Bf[1]) / 2]} start={0} size={52}>3</Tx>
        </g>
        <g opacity={sl}>
          <polygon points={[Os, Fs, Cs].map((p) => p.join(',')).join(' ')} fill={BLUE} fillOpacity={0.25} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <Rt p={Os} u={[1, 0]} v={[0, -1]} size={28} start={0} />
          <Tx p={Os} dx={-44} dy={8} start={0} size={52}>O</Tx>
          <Tx p={Fs} dx={4} dy={46} start={0} size={52}>F</Tx>
          <Tx p={Cs} dx={0} dy={-46} start={0} size={52}>C</Tx>
          <Tx p={[Os[0] - 38, (Os[1] + Cs[1]) / 2]} start={0} size={52}>6</Tx>
          <Seg a={Os} b={Hs} color={GREEN} w={11} start={hd} />
          <Dot p={Hs} color={GREEN} start={hd + 10} r={9} />
          <Tx p={Hs} dx={46} dy={-14} start={wf(scene, 1, 'foot at h', 2)} size={52}>H</Tx>
          <Rt p={Hs} u={[Os[0] - Hs[0], Os[1] - Hs[1]]} v={[Cs[0] - Hs[0], Cs[1] - Hs[1]]} size={18} color={GREEN} start={hd + 16} />
        </g>
        <Piece {...pp} o={o3} fills={{ OAB: [ORANGE, 0.25], ABC: [PURPLE, 0.2] }} edge={{ AB: [PURPLE, 12] }}
          labels={[...letters(1), { p: 'F', text: 'F', dx: 8, dy: 46, size: 52, color: '#555' }]}
          polys={[{ pts: ['O', 'F', 'C'], c: BLUE, o: 0.3 }]}
          segs={[{ a: 'O', b: 'F', color: '#888', w: 6, dash: '12 10' }, { a: 'C', b: 'F', color: BLUE, w: 9 }, { a: 'O', b: 'H', color: GREEN, w: 11 }]}
          dots={[{ p: 'H', c: GREEN, o: 1 }]}
          rts={[{ at: 'H', a: 'O', b: 'F', o: 1, color: GREEN, size: 0.2 }]} />
        <Lead p={piecePos(pp, 'H')} dx={-150} dy={-80} start={l4}>H</Lead>
      </Svg>
      <RuleCard start={0} />
      <Eq x={860} y={300} tex={'\\dfrac{1}{OF^2} = \\dfrac{1}{2^2} + \\dfrac{1}{3^2}'} start={wf(scene, 0, 'one over')} end={l1} />
      <EqSplit x={860} y={480} end={l1} parts={[['= \\dfrac14 + \\dfrac19', wf(scene, 0, 'fourth')], ['= \\dfrac{9 + 4}{36}', wf(scene, 0, "that's")], ['= \\dfrac{13}{36}', wf(scene, 0, 'thirteen')]]} />
      <EqSplit x={860} y={290} end={l4} parts={[['\\dfrac{1}{OH^2} = \\dfrac{13}{36} + \\dfrac{1}{6^2}', wf(scene, 2, 'one over')], ['= \\dfrac{14}{36}', wf(scene, 2, 'fourteen')]]} />
      <Eq x={860} y={460} tex={'OH^2 = \\dfrac{36}{14}'} start={wf(scene, 3, 'flip')} end={l4} />
      <EqSplit x={860} y={630} color={GREEN} end={l4} parts={[['OH = \\dfrac{6}{\\sqrt{14}}', wf(scene, 3, 'six over')], ['= \\dfrac{3\\sqrt{14}}{7}', wf(scene, 3, 'root fourteen', 1, 8)]]} />
      <Eq x={860} y={300} tex={'OH \\perp CF'} start={wf(scene, 4, 'right angle')} end={l5} color={GREEN} />
      <Eq x={860} y={400} tex={'AB \\perp \\text{the slice, so } OH \\perp AB'} start={wf(scene, 4, 'a b')} end={l5} color={GREEN} />
      <Card x={860} y={530} w={950} start={wf(scene, 4, 'to c f')} end={l5} size={48} color={PURPLE}>Right angle to two crossing lines of the face means right angle to the whole plane</Card>
      <Card x={860} y={290} w={940} start={wf(scene, 5, 'use')} size={50} color={GREEN}>Flip and square: three right angles at one corner</Card>
      <Card x={860} y={495} w={940} start={wf(scene, 5, 'volume way')} size={50} color={ORANGE}>Volume way: works on any pyramid</Card>
      <Reveal x={0} y={0} w={0} text="" start={1e9} chimeAt={lineEnd(scene, 3) - 12} />
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pp = { cx: 340, cy: 480, sc: 85 };
  const l1 = scene.lines[1].from, l2 = scene.lines[2].from, l3 = scene.lines[3].from, l4 = scene.lines[4].from, l5 = scene.lines[5].from;
  const red = [...(f >= wf(scene, 1, 'choices d') ? [3, 4] : []), ...(f >= wf(scene, 3, 'added') ? [0] : []), ...(f >= wf(scene, 4, 'choice c', 0, 40) ? [2] : [])];
  const oa = pulse(f, wf(scene, 0, 'point a'), 50);
  const ob = pulse(f, wf(scene, 2, 'edge o b'), 40);
  const A = piecePos(pp, 'A');
  return (
    <>
      <Svg>
        <Piece {...pp} edge={{ OA: [ORANGE, 6 + 8 * oa + (f >= l1 ? 4 : 0)], OB: [ORANGE, 6 + 8 * ob] }} labels={[...letters(1), ...nums(f, [0, 0, 0], 52)]} fills={{ ABC: [PURPLE, 0.15] }}
          segs={f >= l1 ? [{ a: 'O', b: 'H', color: GREEN, w: 10 }] : []} dots={f >= l1 ? [{ p: 'H', c: GREEN, o: 1 }] : []} />
        <Lead p={piecePos(pp, 'H')} dx={0} dy={100} start={wf(scene, 1, 'at h', 1)}>H</Lead>
        <Pulse p={A} color={ORANGE} start={wf(scene, 0, 'point a')} />
        <Seg a={[700, 140]} b={[1060, 140]} color={ORANGE} w={24} start={wf(scene, 0, 'two away')} end={l2} />
        <Tx p={[1100, 140]} anchor="start" start={wf(scene, 0, 'two away')} end={l2} size={54} color="#b87400">OA = 2</Tx>
        <Seg a={[700, 240]} b={[989, 240]} color={GREEN} w={24} start={wf(scene, 1, 'less than')} end={l2} />
        <Tx p={[1020, 240]} anchor="start" start={wf(scene, 1, 'less than')} end={l2} size={54} color={GREEN}>distance &lt; 2</Tx>
      </Svg>
      <Card x={700} y={235} start={wf(scene, 2, 'edge o a')} end={l3} size={50} color={ORANGE}>D is edge OA</Card>
      <Card x={1180} y={235} start={wf(scene, 2, 'edge o b')} end={l3} size={50} color={ORANGE}>E is edge OB</Card>
      <Eq x={700} y={150} tex={'\\dfrac12 + \\dfrac13 + \\dfrac16 = 1'} start={wf(scene, 3, 'added')} end={l4} color={RED} size={56} />
      <Card x={1250} y={180} start={wf(scene, 3, 'without')} end={l4} size={50} color={RED}>no squares!</Card>
      <Eq x={700} y={370} tex={'\\dfrac{1}{h^2} = \\dfrac{1}{2^2} + \\dfrac{1}{3^2} + \\dfrac{1}{6^2}'} start={wf(scene, 3, 'squaring')} end={l4} color={GREEN} size={56} />
      <Eq x={700} y={150} tex={'\\dfrac{\\text{area}}{\\text{volume}} = \\dfrac{3\\sqrt{14}}{6} = \\dfrac{\\sqrt{14}}{2}'} start={wf(scene, 4, "face's")} color={RED} size={56} />
      <Eq x={700} y={370} tex={'\\dfrac{3 \\cdot \\text{volume}}{\\text{area}} = \\dfrac{3 \\cdot 6}{3\\sqrt{14}}'} start={wf(scene, 5, 'three times')} color={GREEN} size={56} />
      <Choices x={700} y={670} size={48} gap={8} red={red} green={f >= wf(scene, 5, 'three times') ? 1 : undefined} />
    </>
  );
};

// ============================================================ variant
const VOFF: Record<string, [number, number]> = { O: [46, 12], A: [-44, 26], B: [46, 26], C: [0, -48] };
/** 3 and 4 sit between their dashed edge and AB, 1 left of OC */
const vn = (sc: number): Record<string, [number, number]> => ({ OA: [0, 0.29 * sc], OB: [0, 0.29 * sc], OC: [-0.24 * sc, -0.02 * sc] });
const rtsV: PieceProps['rts'] = ([['A', 'B'], ['B', 'C'], ['C', 'A']] as const).map(([a, b]) => ({ at: 'O', a, b, o: 1, size: 0.22 }));
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pp = { cx: 495, cy: 520, sc: 160, pts: VAR };
  return (
    <>
      <QuestionCard x={980} y={100} w={900} size={48} variant />
      <Svg>
        <Piece {...pp} fills={{ ABC: [PURPLE, 0.15] }} labels={[...letters(1, false, VOFF), ...nums(f, [wf(scene, 0, 'is three', 1), wf(scene, 0, 'is four', 1), wf(scene, 0, 'is one', 1)], 56, vn(pp.sc)).map((l, i) => ({ ...l, text: ['3', '4', '1'][i] }))]} rts={rtsV} />
      </Svg>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => {
  const pp = { cx: 400, cy: 640, sc: 122, pts: VAR };
  return (
    <>
      <QuestionCard x={60} y={130} w={1370} size={48} variant />
      <Svg>
        <Piece {...pp} fills={{ ABC: [PURPLE, 0.15] }} labels={[...letters(1, false, VOFF), ...nums(99, [0, 0, 0], 52, vn(pp.sc)).map((l, i) => ({ ...l, text: ['3', '4', '1'][i] }))]} rts={rtsV} />
      </Svg>
      <Chip x={880} y={560} start={0} color={GREEN} solid size={60}>distance = ?</Chip>
      <Countdown scene={scene} seconds={5} x={1655} y={590} tick={TICK} />
    </>
  );
};

// ============================================================ variant-solve
export const VarSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pp = { cx: 410, cy: 440, sc: 130, pts: VAR };
  const oc = pulse(f, wf(scene, 4, 'shortest'), 40);
  const X = 860;
  return (
    <>
      <Svg>
        <Piece {...pp} fills={{ ABC: [PURPLE, 0.15] }} edge={{ OC: [GREEN, 6 + 10 * oc] }} labels={[...letters(1, false, VOFF), ...nums(99, [0, 0, 0], 52, vn(pp.sc)).map((l, i) => ({ ...l, text: ['3', '4', '1'][i] }))]} rts={rtsV} />
      </Svg>
      <Eq x={X} y={85} tex={'\\dfrac{1}{h^2} = \\dfrac{1}{3^2} + \\dfrac{1}{4^2} + \\dfrac{1}{1^2}'} start={wf(scene, 0, 'flip')} />
      <EqSplit x={X} y={250} parts={[['= \\dfrac19', wf(scene, 0, 'ninth')], ['{} + \\dfrac{1}{16}', wf(scene, 0, 'sixteenth')], ['{} + 1', wf(scene, 0, 'plus one', 1, 0, 1)], ['= \\dfrac{16 + 9 + 144}{144}', wf(scene, 1, 'tops')]]} />
      <EqSplit x={X} y={415} parts={[['= \\dfrac{169}{144}', wf(scene, 2, 'add')], ['= \\dfrac{13^2}{12^2}', wf(scene, 2, 'thirteen squared')]]} />
      <Eq x={X} y={590} tex={'h = \\dfrac{12}{13}'} start={wf(scene, 3, 'twelve over')} color={GREEN} size={64} />
      <Eq x={1350} y={600} tex={'\\dfrac{12}{13} < 1'} start={wf(scene, 4, 'just under')} />
      <Reveal x={0} y={0} w={0} text="" start={1e9} chimeAt={lineEnd(scene, 3) - 12} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  return (
    <>
      <Svg>
        <Piece cx={300} cy={380} sc={70} fills={{ OAB: [ORANGE, 0.4], ABC: [PURPLE, 0.08] }} labels={letters(1)} />
        <Piece cx={1200} cy={340} sc={90} t={1} fills={{ ABC: [PURPLE, 0.45] }} labels={letters(1, true)} />
      </Svg>
      <Chip x={530} y={330} start={wf(scene, 0, 'volume')} color={C.violet} solid size={54}>same volume</Chip>
      <Eq x={640} y={640} tex={'\\dfrac{1}{h^2} = \\dfrac{1}{OA^2} + \\dfrac{1}{OB^2} + \\dfrac{1}{OC^2}'} start={wf(scene, 1, 'flip')} size={60} color={GREEN} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
