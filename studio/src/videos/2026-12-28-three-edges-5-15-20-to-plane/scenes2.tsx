import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { REST_OFF, SP, letters } from './scenes1';
import {
  BASE, BLUE, Card, Choices, Chip, Dot, Eq, EqSplit, GREEN, L, ORANGE, PURPLE, Piece, Poly, QuestionCard, RED, Reveal, Rt, REAL, Seg, Svg, TICK, Tx, VAR, XY,
  lineEnd, m2, win, wf, type PieceProps,
} from './parts';

const pulse = (f: number, a: number, len = 40) => Math.sin(Math.min(1, Math.max(0, (f - a) / len)) * Math.PI);
const INKC = C.ink;
const GOLD = '#b87400';

/** the small card that keeps h = a·b / c on screen through solution 2 */
const FactCard: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <Card x={1440} y={105} start={start} end={end} color={GREEN} size={48}>
    <Tex tex={'h = \\dfrac{a \\cdot b}{c}'} size={56} />
  </Card>
);
const RP = { cx: 500, cy: 450, sc: 34, pts: REAL };
const realLetters = (o = 1, extra: PieceProps['labels'] = []): NonNullable<PieceProps['labels']> => [
  { p: 'P', text: 'P', o, size: 52, color: '#555', dx: 44, dy: -20 },
  { p: 'A', text: 'A', o, size: 52, color: '#555', dx: 0, dy: -46 },
  { p: 'B', text: 'B', o, size: 52, color: '#555', dx: -40, dy: 20 },
  { p: 'C', text: 'C', o, size: 52, color: '#555', dx: 40, dy: 20 },
  ...extra,
];

// ============================================================ sol2-fact
export const Fact: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = m2(200, 760, 100);
  const C0: XY = T([0, 0]), A: XY = T([0, 3]), B: XY = T([4, 0]);
  const dx = B[0] - A[0], dy = B[1] - A[1], tt = ((C0[0] - A[0]) * dx + (C0[1] - A[1]) * dy) / (dx * dx + dy * dy);
  const Fp: XY = [A[0] + dx * tt, A[1] + dy * tt];
  const fl = wf(scene, 3, 'so');
  const tri1 = 1 - win(f, wf(scene, 3, 'make'));
  const F = m2(220, 770, 24);
  const P: XY = F([0, 0]), Bq: XY = F([15, 0]), Cq: XY = F([0, 20]), Ff: XY = F([9.6, 7.2]);
  const pyr = win(f, wf(scene, 3, 'make'), fl);
  const flat = win(f, fl);
  const lab3 = (p: string, text: string, dx2: number, dy2: number, a: number) => ({ p, text, dx: dx2, dy: dy2, o: ease(f, a, 8), size: 56, color: GOLD });
  return (
    <>
      <Svg>
        <g opacity={tri1}>
          <Poly pts={[C0, B, A]} fill={BLUE} op={0.15} start={0} stroke={INKC} w={7} />
          <Rt p={C0} u={[1, 0]} v={[0, -1]} size={26} start={4} />
          <Seg a={C0} b={Fp} color={GREEN} w={10} start={wf(scene, 1, 'height')} />
          <Rt p={Fp} u={[C0[0] - Fp[0], C0[1] - Fp[1]]} v={[B[0] - Fp[0], B[1] - Fp[1]]} size={24} start={wf(scene, 1, 'height')} />
          <Tx p={[C0[0] - 40, (C0[1] + A[1]) / 2]} start={L(scene, 0, 0.2)}>a</Tx>
          <Tx p={[(C0[0] + B[0]) / 2, C0[1] + 48]} start={L(scene, 0, 0.3)}>b</Tx>
          <Tx p={[(A[0] + B[0]) / 2 + 40, (A[1] + B[1]) / 2 - 40]} start={L(scene, 0, 0.4)}>c</Tx>
          <Tx p={[(C0[0] + Fp[0]) / 2 - 40, (C0[1] + Fp[1]) / 2 - 20]} color={GREEN} start={wf(scene, 1, 'height')}>h</Tx>
        </g>
        <g opacity={pyr}>
          <Piece {...RP} fills={{ PBC: [ORANGE, 0.4 * ease(f, wf(scene, 3, 'make'), 14)], ABC: [PURPLE, 0.08] }}
            labels={realLetters(1, [lab3('PB', '15', 0, 44, wf(scene, 3, 'fifteen')), lab3('PC', '20', 44, 10, wf(scene, 3, 'twenty'))])} />
        </g>
        <g opacity={flat}>
          <Poly pts={[P, Bq, Cq]} fill={ORANGE} op={0.2} start={fl} stroke={INKC} w={7} />
          <Rt p={P} u={[1, 0]} v={[0, -1]} size={26} start={fl} />
          <Tx p={P} dx={-44} dy={30} start={fl}>P</Tx>
          <Tx p={Bq} dx={40} dy={30} start={fl}>B</Tx>
          <Tx p={Cq} dx={-40} dy={-14} start={fl}>C</Tx>
          <Tx p={[(P[0] + Bq[0]) / 2, P[1] + 50]} color={GOLD} start={fl}>15</Tx>
          <Tx p={[P[0] - 52, (P[1] + Cq[1]) / 2]} color={GOLD} start={fl}>20</Tx>
          <Seg a={Bq} b={Cq} color={PURPLE} w={11} start={fl} />
          <Tx p={[(Bq[0] + Cq[0]) / 2 + 56, (Bq[1] + Cq[1]) / 2 - 20]} color={PURPLE} start={wf(scene, 3, 'twenty five')}>25</Tx>
          <Seg a={P} b={Ff} color={GREEN} w={11} start={wf(scene, 4, 'height')} />
          <Rt p={Ff} u={[P[0] - Ff[0], P[1] - Ff[1]]} v={[Cq[0] - Ff[0], Cq[1] - Ff[1]]} size={22} start={wf(scene, 4, 'height')} />
          <Tx p={Ff} dx={44} dy={-4} start={wf(scene, 4, 'height')}>F</Tx>
        </g>
      </Svg>
      <Eq x={900} y={200} tex={'a \\cdot b = 2 \\times \\text{area}'} start={wf(scene, 1, 'leg')} end={wf(scene, 3, 'make')} />
      <Eq x={900} y={310} tex={'c \\cdot h = 2 \\times \\text{area}'} start={wf(scene, 1, 'longest')} end={wf(scene, 3, 'make')} />
      <Eq x={900} y={450} tex={'\\boxed{h = \\dfrac{a \\cdot b}{c}}'} start={wf(scene, 2, 'leg')} end={wf(scene, 3, 'make')} color={GREEN} size={64} />
      <FactCard start={wf(scene, 3, 'make')} />
      <EqSplit x={960} y={330} parts={[['15^2 + 20^2', wf(scene, 3, 'fifteen')]]} />
      <EqSplit x={960} y={430} parts={[['= 225 + 400 = 625', wf(scene, 3, 'so')], ['= 25^2', wf(scene, 3, 'twenty five')]]} />
      <EqSplit x={960} y={560} color={GREEN} parts={[['PF = \\dfrac{15 \\cdot 20}{25}', wf(scene, 4, 'fifteen')], ['= \\dfrac{300}{25}', wf(scene, 4, 'three hundred')], ['= 12', wf(scene, 4, 'twelve')]]} size={52} />
    </>
  );
};

// ============================================================ sol2-slice
export const Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = wf(scene, 1, 'slice'), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const flat = win(f, l1, l4);
  const pieceO = 1 - flat;
  const S = m2(160, 760, 62);
  const P: XY = S([0, 0]), Fp: XY = S([12, 0]), A: XY = S([0, 5]), H: XY = S([1.775, 4.26]);
  const edge: PieceProps['edge'] = f >= l5 ? { BC: [PURPLE, 14] } : {};
  const pieceSegs: PieceProps['segs'] = f >= l4 ? [
    { a: 'P', b: 'F', color: '#888', w: 6, dash: '12 10' }, { a: 'A', b: 'F', color: BLUE, w: 8 }, { a: 'P', b: 'H', color: GREEN, w: 11 },
  ] : [];
  const rts: PieceProps['rts'] = [];
  if (f >= l4) rts.push({ at: 'H', a: 'P', b: 'A', o: ease(f, wf(scene, 4, 'right'), 10), size: 0.9, color: GREEN });
  const five = ease(f, wf(scene, 0, 'stands'), 8);
  const x0 = 1000;
  return (
    <>
      <Svg>
        <Piece {...RP} o={pieceO} edge={edge} fills={{ PBC: [ORANGE, 0.25], ABC: [PURPLE, 0.1] }}
          labels={realLetters(1, [
            { p: 'F', text: 'F', dx: 14, dy: 46, o: ease(f, wf(scene, 0, 'and f', 1), 10), size: 52, color: '#555' },
            { p: 'PA', text: '5', dx: -48, dy: 0, o: f < l4 ? five : 0, size: 56, color: GOLD },
            ...(f >= wf(scene, 2, 'foot') ? [{ p: 'H', text: 'H', dx: -62, dy: -46, o: 1, size: 52, color: '#555' }] : []),
          ])}
          polys={[{ pts: ['P', 'A', 'F'], c: BLUE, o: 0.35 * ease(f, wf(scene, 0, 'slice'), 18) }]}
          segs={pieceSegs} rts={rts} dots={f >= l4 ? [{ p: 'H', c: GREEN, o: 1 }] : []} />
        <g opacity={flat}>
          <Poly pts={[P, Fp, A]} fill={BLUE} op={0.25} start={l1} stroke={INKC} w={7} />
          <Rt p={P} u={[1, 0]} v={[0, -1]} size={28} start={wf(scene, 1, 'right')} />
          <Tx p={[(P[0] + Fp[0]) / 2, P[1] + 56]} start={wf(scene, 1, 'twelve')} size={56}>12</Tx>
          <Tx p={[P[0] - 44, (P[1] + A[1]) / 2]} start={wf(scene, 1, 'five')} size={56}>5</Tx>
          <Tx p={[(A[0] + Fp[0]) / 2 + 50, (A[1] + Fp[1]) / 2 - 46]} start={wf(scene, 1, 'thirteen')} size={56} color={BLUE}>13</Tx>
          <Tx p={P} dx={-30} dy={46} start={l1} size={52}>P</Tx>
          <Tx p={Fp} dx={44} dy={20} start={l1} size={52}>F</Tx>
          <Tx p={A} dx={-6} dy={-48} start={l1} size={52}>A</Tx>
          <Seg a={A} b={Fp} color={BLUE} w={10} start={wf(scene, 1, 'longest')} />
          <Seg a={P} b={H} color={GREEN} w={11} start={wf(scene, 2, 'height')} />
          <Dot p={H} color={GREEN} start={wf(scene, 2, 'foot')} r={9} />
          <Tx p={H} dx={46} dy={-26} start={wf(scene, 2, 'foot')} size={52}>H</Tx>
          {(() => { const u: XY = [P[0] - H[0], P[1] - H[1]], v: XY = [A[0] - H[0], A[1] - H[1]]; return <Rt p={H} u={u} v={v} size={20} start={wf(scene, 2, 'foot')} />; })()}
        </g>
      </Svg>
      <FactCard start={0} end={wf(scene, 5, 'edge')} />
      <Card x={x0} y={300} w={850} start={wf(scene, 1, 'right')} end={wf(scene, 2, 'now')} size={48} color={BLUE}>PA stands straight up: right angle at P</Card>
      <EqSplit x={x0} y={500} parts={[['5^2 + 12^2', wf(scene, 1, 'legs')], ['= 25 + 144 = 169', wf(scene, 1, 'so')], ['= 13^2', wf(scene, 1, 'thirteen')]]} end={l4} size={48} />
      <EqSplit x={x0} y={620} color={GREEN} parts={[['PH = \\dfrac{5 \\cdot 12}{13}', wf(scene, 3, 'five')], ['= \\dfrac{60}{13}', wf(scene, 3, 'sixty')]]} end={l4} />
      <Reveal x={1700} y={500} w={0} text="" start={1e9} chimeAt={lineEnd(scene, 3)} />
      <Card x={x0} y={300} start={wf(scene, 4, 'right')} end={l5} size={50}><Tex tex={'PH \\perp AF'} size={56} /></Card>
      <Card x={x0} y={130} start={wf(scene, 5, 'edge')} end={L(scene, 6, 0)} size={50}><Tex tex={'BC \\perp PF'} size={56} /></Card>
      <Card x={x0 + 400} y={130} start={wf(scene, 5, 'right')} end={L(scene, 6, 0)} size={50}><Tex tex={'BC \\perp PA'} size={56} /></Card>
      <Card x={x0} y={270} start={wf(scene, 5, 'whole')} end={L(scene, 6, 0)} size={50}><Tex tex={'BC \\perp \\text{the whole slice}'} size={56} /></Card>
      <Card x={x0} y={410} start={wf(scene, 5, 'so')} end={L(scene, 6, 0)} size={50} color={GREEN}><Tex tex={'BC \\perp PH'} size={56} /></Card>
      <Card x={x0} y={570} w={850} start={wf(scene, 5, 'right', 0, 0, 1)} end={wf(scene, 6, 'if')} size={48} color={PURPLE}>Right angle to two crossing lines in the plane: right angle to the plane</Card>
      <Card x={x0} y={140} w={850} start={wf(scene, 6, 'slice')} size={48} color={BLUE}>Friendly floor (15, 20, 25): the slice</Card>
      <Card x={x0} y={350} w={850} start={wf(scene, 6, 'if')} size={48} color={PURPLE}>Square roots: the volume way</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pc = { cx: 390, cy: 440, sc: 26, pts: REAL };
  const red = [...(f >= wf(scene, 2, 'sixty') ? [0] : []), ...(f >= wf(scene, 3, 'sixty') ? [1] : []), ...(f >= wf(scene, 1, 'choices') ? [3, 4] : [])];
  const op = pulse(f, wf(scene, 0, 'five'), 50);
  const x0 = 740;
  return (
    <>
      <Svg>
        <Piece {...pc} o={1 - ease(f, L(scene, 2, 0), 8)} edge={{ PA: [ORANGE, 12 + 6 * op] }} labels={realLetters(1).map((l) => (l.p === 'P' ? { ...l, dx: -6, dy: 42 } : l))} fills={{ ABC: [PURPLE, 0.12] }} />
        <Seg a={[x0, 160]} b={[x0 + 360, 160]} color={ORANGE} w={24} start={wf(scene, 0, 'five')} end={L(scene, 2, 0)} />
        <Tx p={[x0 + 400, 160]} anchor="start" start={wf(scene, 0, 'five')} end={L(scene, 2, 0)} size={56} color={GOLD}>PA = 5</Tx>
        <Seg a={[x0, 270]} b={[x0 + 332, 270]} color={GREEN} w={24} start={wf(scene, 1, 'shortest')} end={L(scene, 2, 0)} />
        <Tx p={[x0 + 400, 270]} anchor="start" start={wf(scene, 1, 'shortest')} end={L(scene, 2, 0)} size={56} color={GREEN}>distance ≤ 5</Tx>
      </Svg>
      <Choices x={70} y={690} start={() => 0} always size={48} gap={10} red={red} />
      <Card x={70} y={118} start={wf(scene, 2, 'other')} size={48} color={RED}><Tex tex={'\\text{other 3 faces: } 1\\dfrac12 + 2 + 6 = 9\\dfrac12'} size={48} /></Card>
      <EqSplit x={70} y={285} color={RED} parts={[['\\textbf{A}\\ \\ 5 \\cdot 3 \\cdot 2 \\div 9\\dfrac12', wf(scene, 2, 'sixty')], ['= \\dfrac{60}{19}', wf(scene, 2, 'nineteen')]]} size={48} />
      <EqSplit x={760} y={285} color={GREEN} parts={[['\\checkmark\\ 5 \\cdot 3 \\cdot 2 \\div 6\\dfrac12 = \\dfrac{60}{13}', wf(scene, 2, 'slanted')]]} size={48} />
      <EqSplit x={70} y={415} color={RED} parts={[['\\textbf{B}\\ \\ \\dfrac{5 \\cdot 12}{17} = \\dfrac{60}{17}', wf(scene, 3, 'sixty')], ['\\quad\\cancel{AF = 5 + 12 = 17}', wf(scene, 3, 'longest')]]} size={48} />
      <EqSplit x={1040} y={415} color={RED} parts={[['\\textbf{D}\\ \\ 5 \\cdot 3 \\cdot 2 \\div 5\\dfrac12 = \\dfrac{60}{11}', wf(scene, 4, 'five')]]} size={48} />
      <EqSplit x={70} y={545} color={RED} parts={[['\\textbf{E}\\ \\ \\dfrac{5 \\cdot 12}{7} = \\dfrac{60}{7}', wf(scene, 5, 'sixty')], ['\\quad\\cancel{AF = 12 - 5 = 7}', wf(scene, 5, 'twelve')]]} size={48} />
    </>
  );
};

// ============================================================ variant
const VP = { cx: 480, cy: 450, sc: 17, pts: VAR, solid: true };
const VSTICK: PieceProps['edge'] = { AB: ['transparent', 0], BC: ['transparent', 0], CA: ['transparent', 0] };
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, wf(scene, 0, 'perpendicular'), 10);
  const lab = (p: string, text: string, dx: number, dy: number, a: number) => ({ p, text, dx, dy, o: ease(f, a, 8), size: 56, color: GOLD });
  return (
    <>
      <QuestionCard x={980} y={100} w={880} size={48} variant />
      <Svg>
        <Piece {...VP} edge={VSTICK}
          labels={[{ p: 'P', text: 'P', dx: 50, dy: -30, o: 1, size: 52, color: '#555' }, lab('PC', '18', -46, 0, wf(scene, 0, 'eighteen')), lab('PA', '30', -20, 44, wf(scene, 0, 'thirty')), lab('PB', '40', -40, 34, wf(scene, 0, 'forty'))]}
          rts={[{ at: 'P', a: 'A', b: 'B', o, size: 2.6, color: RED }, { at: 'P', a: 'A', b: 'C', o, size: 2.6, color: RED }, { at: 'P', a: 'B', b: 'C', o, size: 2.6, color: RED }]} />
      </Svg>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => {
  const pc = { cx: 270, cy: 440, sc: 9, pts: VAR, solid: true };
  const lab = (p: string, text: string, dx: number, dy: number) => ({ p, text, dx, dy, o: 1, size: 52, color: GOLD });
  return (
    <>
      <QuestionCard x={520} y={90} w={880} size={48} variant />
      <Svg>
        <Piece {...pc} edge={VSTICK} labels={[{ p: 'P', text: 'P', dx: 40, dy: -20, o: 1, size: 52, color: '#555' }, lab('PC', '18', -44, 0), lab('PA', '30', -10, 40), lab('PB', '40', -40, 30)]} />
      </Svg>
      <Chip x={520} y={540} start={0} color={GREEN} solid size={60}>distance = ?</Chip>
      <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
    </>
  );
};

// ============================================================ variant-solve
export const VarSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pc = { cx: 420, cy: 450, sc: 16, pts: VAR, solid: true };
  const l2 = wf(scene, 2, 'slice');
  const flat = win(f, l2);
  const pieceO = 1 - flat;
  const S = m2(150, 730, 22);
  const P: XY = S([0, 0]), Fp: XY = S([24, 0]), Cc: XY = S([0, 18]), Hv: XY = S([8.64, 11.52]);
  const lab = (p: string, text: string, dx: number, dy: number, color = GOLD) => ({ p, text, dx, dy, o: 1, size: 56, color });
  const X = 940;
  return (
    <>
      <Svg>
        <Piece {...pc} o={pieceO} edge={{ AB: [INKC, 6], BC: [INKC, 6], CA: [INKC, 6] }} fills={{ PAB: [ORANGE, 0.38 * ease(f, wf(scene, 0, 'floor'), 14)], ABC: [PURPLE, 0.08] }}
          segs={f >= wf(scene, 1, 'height') ? [{ a: 'P', b: 'F', color: GREEN, w: 11 }] : []}
          labels={[{ p: 'P', text: 'P', dx: 40, dy: -30, o: 1, size: 52, color: '#555' }, lab('PC', '18', -46, 0), lab('PA', '30', -20, 44), lab('PB', '40', -40, 34),
            ...(f >= wf(scene, 1, 'height') ? [{ p: 'F', text: 'F', dx: 10, dy: 44, o: 1, size: 52, color: '#555' }] : [])]} />
        <g opacity={flat}>
          <Poly pts={[P, Fp, Cc]} fill={BLUE} op={0.25} start={l2} stroke={INKC} w={7} />
          <Rt p={P} u={[1, 0]} v={[0, -1]} size={28} start={l2} />
          <Tx p={[(P[0] + Fp[0]) / 2, P[1] + 56]} start={wf(scene, 2, 'twenty four')} size={56}>24</Tx>
          <Tx p={[P[0] - 48, (P[1] + Cc[1]) / 2]} start={wf(scene, 2, 'eighteen')} size={56}>18</Tx>
          <Tx p={[(Cc[0] + Fp[0]) / 2 + 56, (Cc[1] + Fp[1]) / 2 - 40]} start={wf(scene, 2, 'thirty')} size={56} color={BLUE}>30</Tx>
          <Seg a={P} b={Hv} color={GREEN} w={11} start={wf(scene, 3, 'eighteen')} />
          <Rt p={Hv} u={[P[0] - Hv[0], P[1] - Hv[1]]} v={[Cc[0] - Hv[0], Cc[1] - Hv[1]]} size={22} start={wf(scene, 3, 'eighteen')} />
          <Tx p={[(P[0] + Hv[0]) / 2, (P[1] + Hv[1]) / 2]} dx={40} dy={16} color={GREEN} start={wf(scene, 3, 'eighteen')}>h</Tx>
        </g>
      </Svg>
      <EqSplit x={X} y={110} parts={[['30^2 + 40^2', wf(scene, 0, 'legs')], ['= 2500', wf(scene, 0, 'longest')], ['= 50^2', wf(scene, 0, 'fifty')]]} />
      <EqSplit x={X} y={210} color={GREEN} parts={[['\\dfrac{30 \\cdot 40}{50}', wf(scene, 1, 'thirty')], ['= 24', wf(scene, 1, 'twenty four')]]} />
      <EqSplit x={X} y={370} parts={[['18^2 + 24^2', wf(scene, 2, 'legs')], ['= 324 + 576 = 900', wf(scene, 2, 'so')], ['= 30^2', wf(scene, 2, 'thirty')]]} size={48} />
      <EqSplit x={X} y={480} color={GREEN} parts={[['\\dfrac{18 \\cdot 24}{30}', wf(scene, 3, 'eighteen')], ['= \\dfrac{432}{30}', wf(scene, 3, 'divided')], ['= \\dfrac{72}{5}', wf(scene, 3, 'seventy two')]]} />
      <Reveal x={1380} y={650} w={480} text="h = 72/5" size={72} start={wf(scene, 3, 'seventy two') + 20} chimeAt={lineEnd(scene, 3)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Piece cx={230} cy={480} sc={110} fills={{ PAB: [ORANGE, 0.4], ABC: [PURPLE, 0.08] }} labels={letters(1)} />
      <Piece cx={720} cy={500} sc={110} t={1} fills={{ ABC: [PURPLE, 0.45] }} />
    </Svg>
    <Chip x={400} y={140} start={wf(scene, 0, 'volume')} color={C.violet} solid size={56}>same volume</Chip>
    <Card x={1160} y={220} start={wf(scene, 1, 'check')} size={48} color={GREEN}>
      <span style={{ fontSize: 48, marginRight: 14 }}>main:</span><Tex tex={'\\dfrac{60}{13} \\le 5 \\ \\checkmark'} size={56} />
    </Card>
    <Card x={1160} y={420} start={wf(scene, 1, 'never')} size={48} color={GREEN}>
      <span style={{ fontSize: 48, marginRight: 14 }}>variant:</span><Tex tex={'\\dfrac{72}{5} \\le 18 \\ \\checkmark'} size={56} />
    </Card>
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);
void REST_OFF; void SP; void BASE; void Choices; void Dot;
