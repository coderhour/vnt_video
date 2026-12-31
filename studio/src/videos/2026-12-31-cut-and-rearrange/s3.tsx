import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { ChipAt, Chs } from './choices';
import { AMB, AMB_T, ARM, Arrow, BLU, BLU_T, Corner, Draw, GRN, GRN_T, LITTLE, lerp, map, mean, MIDSQ, mix, NEIGH, type P, Ov, Piece, Pill, poly, pulse, PUR, S, S_LINES, span, T, Tick } from './kit';
import { Chime, Mk, QCard, Say, Snap, sq, TICK, wf } from './parts';

// ================================================================= EXAMPLE 3
const m = map(330, 710, 46);
const G = Object.fromEntries(Object.entries(S).map(([k, p]) => [k, m(p)])) as Record<string, P>;
const O = m([5, 5]);
const BIG = [G.A, G.B, G.C, G.D];
const MSQ = MIDSQ.map(m);
const LIT = LITTLE.map((t) => t.map(m));
const NEI = NEIGH.map((t) => t.map(m));
const ARMS = ARM.map((t) => t.map(m));
const HUB = [G.M, G.N, G.P, G.Q]; // what each little triangle turns about
/** Labels sit outside the square, clear of the pieces that will land there. */
const OFF: Record<string, P> = { A: [-36, 34], B: [36, 34], C: [36, -34], D: [-36, -34], M: [-27, 48], N: [48, 27], P: [27, -48], Q: [-48, -27] };
const Lab: React.FC<{ k: string; o?: number; c?: string }> = ({ k, o = 1, c }) => <T x={G[k][0] + OFF[k][0]} y={G[k][1] + OFF[k][1]} s={50} o={o} c={c}>{k}</T>;
const Dot: React.FC<{ p: P; o?: number; c?: string; r?: number }> = ({ p, o = 1, c = C.ink, r = 10 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={c} opacity={o} />);
const HALVES: [P, P][] = [['A', 'M'], ['M', 'B'], ['B', 'N'], ['N', 'C'], ['C', 'P'], ['P', 'D'], ['D', 'Q'], ['Q', 'A']].map(([a, b]) => [G[a], G[b]]);

const frac = (a: number, b: number) => <span style={{ display: 'block', padding: '7px 0' }}><Tex tex={`\\dfrac{${a}}{${b}}`} size={37} /></span>;
const CH3 = [[1, 20], [1, 9], [1, 5], [1, 4], [4, 5]];

const Ex3Layout: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const z = (t: () => number, d = 8) => (pause ? 1 : ease(f, t(), d));
  const names = pause ? [] : sq(scene, 0, 'square a b c d m n p q').slice(1);
  const ends = pause ? [] : sq(scene, 1, 'a to n b to p c to q d to m');
  const midO = z(() => wf(scene, 0, 'middles'), 12);
  return (
    <>
      <QCard x={940} y={124} w={920} size={48} pad="14px 36px">
        <span style={{ opacity: z(() => 0) }}>In square ABCD, M, N, P and Q are the middles of the sides. </span>
        <span style={{ opacity: z(() => wf(scene, 2, 'what')), color: BLU }}>What fraction of the big square is the small one?</span>
      </QCard>
      <Ov>
        <path d={poly(BIG)} fill="#fff" stroke={C.ink} strokeWidth={6} opacity={z(() => 0, 12)} />
        <path d={poly(MSQ)} fill={BLU_T} opacity={z(() => wf(scene, 2, 'small'), 14)} />
        {S_LINES.map(([a, b], i) => <Draw key={a} pts={[G[a], G[b]]} p={pause ? 1 : ease(f, ends[3 * i], Math.max(16, ends[3 * i + 2] - ends[3 * i] + 6))} c={BLU} w={6} />)}
        <path d={poly(BIG)} fill="none" stroke={C.ink} strokeWidth={6} opacity={z(() => 0, 12)} />
        {HALVES.map(([a, b], i) => <Tick key={i} a={a} b={b} o={midO} c={C.muted} />)}
        {['A', 'B', 'C', 'D', 'M', 'N', 'P', 'Q'].map((k, i) => (
          <g key={k}>
            {i > 3 && <Dot p={G[k]} o={z(() => names[i])} />}
            <Lab k={k} o={z(() => names[i])} />
          </g>
        ))}
        <T x={O[0]} y={O[1]} s={90} c={BLU} o={z(() => wf(scene, 2, 'middle'))}>?</T>
      </Ov>
      {CH3.map(([a, b], i) => <ChipAt key={i} cx={1050 + 220 * (i % 2)} y={418 + 136 * Math.floor(i / 2)} i={i} size={56} c={{ label: frac(a, b), start: pause ? 0 : 60 + 5 * i }} />)}
      {pause && <Countdown scene={scene} seconds={5} x={1610} y={680} tick={TICK} />}
    </>
  );
};
export const Ex3: SceneComponent = ({ scene }) => <Ex3Layout scene={scene} />;
export const Try3: SceneComponent = ({ scene }) => <Ex3Layout scene={scene} pause />;

// ----------------------------------------------------------------- ex3-solve
const X0 = 970;
const NINE = [...NEI, ...LIT, MSQ];
export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  // lines 2 and 10: half turns, one after the other (M, then N, P, Q)
  const go = [w(2, 'turn'), L(10, 0) + 10, L(10, 0) + 38, L(10, 0) + 66];
  const dur = [36, 27, 27, 27];
  const cutT = [w(2, 'cut'), L(10, 0), L(10, 0), L(10, 0)];
  const amb = [w(2, 'little'), L(10, 0), L(10, 0), L(10, 0)];
  const count = Math.min(9, Math.max(0, Math.floor((f - L(1)) / 4)));
  const tNe = w(1, "aren't");
  const o1 = span(f, tNe, L(2) - 6);
  const tAB = [w(3, 'corner a'), w(3, 'corner b', 1)];
  const dotA = ease(f, tAB[0] + 8, tAB[1] - tAB[0]);
  const ang = Math.PI * (1 - dotA);
  const dot: P = [G.M[0] + 230 * Math.cos(ang), G.M[1] - 230 * Math.sin(ang)];
  const tNew = w(4, 'make');
  const big = L(10, 0); // the marks of lines 3–9 leave here
  const rest = 1 - ease(f, big - 4, 10);
  const tQ = w(5, 'quarter');
  const tB5 = w(5, 'b p');
  const q5 = ease(f, w(5, 'takes'), tB5 - w(5, 'takes'));
  const tR = w(5, 'right angles');
  const tP = w(6, 'purple');
  const pl = ease(f, tP, w(6, 'line b') - tP);
  const [tDM, tBP] = [w(7, 'd m'), w(7, 'to b p', 1)];
  const tCut = w(7, 'cuts');
  const tHalf = w(7, 'half', 0);
  const tOne = w(8, 'one half');
  const tTurn = w(8, 'quarter turn');
  const q8 = ease(f, tTurn, 50);
  const tSide = w(8, 'side at');
  const tIs = w(9, 'square');
  const tSame = w(9, 'exactly');
  const slide = ease(f, w(9, 'too'), 40);
  const five = w(10, 'five equal');
  const fuse = ease(f, five - 8, 10);
  const tMid = w(11, 'middle');
  const tAns = w(11, 'is c', 1);
  const outline = (o: number) => <path d={poly(ARMS[0])} fill="none" stroke={BLU} strokeWidth={8} strokeDasharray="18 13" strokeLinejoin="round" opacity={o} />;
  return (
    <>
      <Ov>
        {/* old outline of the big square */}
        <path d={poly(BIG)} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 11" />
        <path d={poly(MSQ)} fill={mix(ease(f, tMid, 10), BLU_T, BLU)} stroke={BLU} strokeWidth={5} strokeLinejoin="round" />
        {NEI.map((d, i) => <path key={i} d={poly(d)} fill="#fff" stroke={BLU} strokeWidth={5} strokeLinejoin="round" />)}
        {LIT.map((d, i) => f < amb[i] && <path key={i} d={poly(d)} fill="#fff" stroke={BLU} strokeWidth={5} strokeLinejoin="round" />)}
        {/* line 1: the nine pieces, one by one */}
        {NINE.map((d, i) => <path key={i} d={poly(d)} fill={AMB_T} stroke={AMB} strokeWidth={8} strokeLinejoin="round" opacity={span(f, L(1) + 4 * i, L(1) + 4 * i + 10)} />)}
        <path d={poly(MSQ)} fill="#9dc0fb" stroke={BLU} strokeWidth={9} strokeLinejoin="round" opacity={span(f, w(4, 'middle'), L(5)) + o1 * 0.6} />
        <path d={poly(LIT[0])} fill={AMB_T} stroke={AMB} strokeWidth={8} strokeLinejoin="round" opacity={o1} />
        {/* the little triangles make half turns about M, N, P, Q */}
        {LIT.map((d, i) => {
          if (f < amb[i]) return null;
          const p = ease(f, go[i], dur[i]);
          return (
            <g key={i}>
              {p > 0 && i === 0 && <path d={poly(d)} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="10 9" opacity={rest} />}
              <Piece d={poly(d)} rot={180 * p} about={HUB[i]} p={p} at={mean(d)} />
            </g>
          );
        })}
        <Draw pts={[G.A, G.K, G.M]} p={ease(f, cutT[0], 16)} dash w={8} o={1 - ease(f, go[0], 8)} />
        {/* line 4 on: the new shape */}
        {outline(ease(f, tNew, 12) * (1 - ease(f, tIs, 8)))}
        <T x={652} y={664} s={76} c={BLU} o={ease(f, w(4, 'new'), 8) * (1 - ease(f, tQ - 6, 8))}>?</T>
        {/* line 9: a copy of the middle square slides over the new one */}
        {f >= w(9, 'too') && <Piece d={poly(MSQ)} dx={92 * slide} dy={184 * slide} p={slide} at={O} c={GRN} t={GRN_T} w={8} o={rest} />}
        {/* line 5: line AN makes a quarter turn onto BP */}
        <Draw pts={[G.A, G.N]} p={1} w={11} c={C.ink} o={span(f, tQ, L(6))} />
        {f >= tQ && f < L(6) + 10 && (
          <g transform={`rotate(${-90 * q5} ${O[0]} ${O[1]})`} opacity={span(f, tQ, L(6))}>
            <Draw pts={[G.A, G.N]} p={1} w={11} c={AMB} />
          </g>
        )}
        <Dot p={O} r={8} c={AMB} o={span(f, tQ, L(6)) + span(f, tTurn, L(9))} />
        {MSQ.map((v, i) => <Corner key={i} v={v} a={MSQ[(i + 1) % 4]} b={MSQ[(i + 3) % 4]} o={ease(f, tR + (i === 1 ? 0 : 6 + 3 * i), 8) * rest} />)}
        {ARMS[0].map((v, i) => <Corner key={i} v={v} a={ARMS[0][(i + 1) % 4]} b={ARMS[0][(i + 3) % 4]} o={ease(f, tR + 14 + 3 * i, 8) * rest * (1 - ease(f, w(9, 'too'), 8))} />)}
        {/* line 7: DM and BP are parallel */}
        {(
          [
            [G.D, G.M, tDM],
            [G.P, G.B, tBP],
          ] as [P, P, number][]
        ).map(([a, b, t], i) => <g key={i} opacity={span(f, t, L(8))}><Draw pts={[a, b]} p={1} w={11} /><Arrow a={lerp(a, b, 0.2)} b={lerp(a, b, 0.3)} w={11} h={30} /></g>)}
        {/* the purple line, cut in half at K */}
        <Draw pts={[G.A, G.L]} p={pl} c={PUR} w={12} o={rest * (1 - ease(f, w(9, 'too'), 8))} />
        <Dot p={G.K} r={13} c={PUR} o={span(f, tCut, w(9, 'too'))} />
        {f >= tTurn && f < w(9, 'too') + 10 && (
          <g transform={`rotate(${-90 * q8} ${O[0]} ${O[1]})`} opacity={1 - ease(f, w(9, 'too'), 8)}>
            <Draw pts={[G.A, G.K]} p={1} c={PUR} w={12} />
            <Tick a={G.A} b={G.K} n={2} />
          </g>
        )}
        <Draw pts={[G.K, G.L]} p={1} c={PUR} w={26} o={0.45 * span(f, tOne, tTurn + 40)} />
        <Tick a={G.A} b={G.K} n={2} o={span(f, tHalf, w(9, 'too'))} />
        <Tick a={G.K} b={G.L} n={2} o={span(f, tHalf + 5, w(9, 'too'))} />
        {/* line 3: A travels to B, because AM = MB */}
        <Tick a={G.A} b={G.M} o={ease(f, w(3, 'middle'), 8) * rest * (1 - ease(f, w(9, 'too'), 8))} />
        <Tick a={G.M} b={G.B} o={ease(f, w(3, 'middle') + 4, 8) * rest * (1 - ease(f, w(9, 'too'), 8))} />
        <Dot p={dot} r={16} c={AMB} o={span(f, tAB[0], L(4))} />
        {/* line 10: five equal squares in a plus sign */}
        {ARMS.map((d, i) => <path key={i} d={poly(d)} fill={GRN_T} stroke={GRN} strokeWidth={8} strokeLinejoin="round" opacity={fuse} />)}
        <path d={poly(MSQ)} fill={mix(ease(f, tMid, 10), BLU_T, BLU)} stroke={mix(ease(f, tMid, 10), GRN, BLU)} strokeWidth={8} strokeLinejoin="round" opacity={fuse} />
        {[MSQ, ...ARMS].map((d, i) => <T key={i} x={mean(d)[0]} y={mean(d)[1]} s={76} o={ease(f, five + 6 * i, 8)} c={i ? C.ink : mix(ease(f, tMid, 10), BLU, '#ffffff')} halo={i ? GRN_T : mix(ease(f, tMid, 10), BLU_T, BLU)}>{i + 1}</T>)}
        {['A', 'B', 'C', 'D', 'M', 'N', 'P', 'Q'].map((k) => <Lab key={k} k={k} o={1 - fuse} />)}
        {[G.M, G.N, G.P, G.Q].map((p, i) => <Dot key={i} p={p} o={1 - fuse} />)}
        <circle cx={G.M[0]} cy={G.M[1]} r={12 + 26 * pulse(f, w(2, 'to m', 1), 30)} fill="none" stroke={AMB} strokeWidth={8} opacity={pulse(f, w(2, 'to m', 1), 30) + span(f, go[0] - 4, go[0] + 40)} />
        {/* line 1: two of the pieces, side by side, same scale */}
        <g opacity={o1}>
          <path d={poly(LIT[0])} transform="translate(760 -170)" fill={AMB_T} stroke={AMB} strokeWidth={6} strokeLinejoin="round" />
          <path d={poly(MSQ)} transform="translate(1040 20)" fill="#9dc0fb" stroke={BLU} strokeWidth={6} strokeLinejoin="round" />
          <T x={1380} y={500} s={130} c={C.red}>≠</T>
        </g>
      </Ov>
      {/* right column */}
      <Say x={X0} y={150} w={880} start={w(0, 'fraction')} out={L(2)} size={60} color={AMB} weight={900}>what fraction?</Say>
      <Pill x={X0 + 460} y={148} t="equal pieces" color={AMB} size={56} o={span(f, w(0, 'equal'), L(2))} />
      {count > 0 && <Say x={X0} y={250} w={600} start={L(1)} out={L(2)} size={60} weight={900}>{count} pieces</Say>}
      <Say x={X0 + 300} y={250} w={600} start={tNe} out={L(2)} size={60} weight={900} color={C.red}>not equal</Say>
      <Say x={X0} y={150} w={880} start={w(2, 'cut')} out={L(4)} size={60} color={AMB} weight={900}>cut it off</Say>
      <Say x={X0} y={235} w={880} start={w(2, 'halfway')} out={L(4)} size={60} color={AMB} weight={900}>half turn around M</Say>
      <Say x={X0} y={340} w={880} start={tAB[1]} out={L(4)} size={60} weight={900}>A lands on B</Say>
      <Say x={X0} y={425} w={880} start={w(3, 'middle')} out={L(4)} size={60} weight={900}>AM = MB</Say>
      <Say x={X0} y={140} w={900} start={w(4, 'is it')} out={tIs} size={60} color={BLU} weight={900}>new shape: also a square?</Say>
      <Say x={X0} y={140} w={900} start={tIs + 8} out={big} size={60} color="#0a9f6a" weight={900}>new shape: a square!</Say>
      {/* the two checks */}
      <Say x={X0 + 80} y={250} w={820} start={L(5)} out={big} size={56} weight={900}>corners</Say>
      <Say x={X0 + 330} y={250} w={620} start={tR} out={big} size={56} color="#0a9f6a" weight={900}>all right angles</Say>
      <Mk x={X0} y={256} ok start={tR + 14} out={big} size={58} />
      <Say x={X0} y={340} w={900} start={w(5, 'takes')} out={L(6)} size={52}>quarter turn: AN lands on BP</Say>
      <Say x={X0 + 80} y={340} w={820} start={L(6) + 9} out={big} size={56} weight={900}>sides</Say>
      <Say x={X0 + 330} y={340} w={620} start={tSide} out={big} size={56} color="#0a9f6a" weight={900}>all equal</Say>
      <Mk x={X0} y={346} ok start={tSide + 10} out={big} size={58} />
      <Say x={X0} y={440} w={900} start={w(7, 'parallel')} out={L(8)} size={52}>DM and BP are parallel</Say>
      <Say x={X0} y={510} w={900} start={tHalf} out={tTurn} size={52} color={PUR} weight={900}>purple line: 2 equal halves</Say>
      <Say x={X0} y={510} w={900} start={tTurn + 10} out={big} size={52} color={PUR} weight={900}>quarter turn: same length</Say>
      <Say x={X0} y={590} w={900} start={tSame} out={big} size={52} color="#0a9f6a" weight={900}>same size as the middle square</Say>
      <Say x={X0} y={150} w={900} start={big + 11} size={60} color={AMB} weight={900}>same half turn at N, P, Q</Say>
      <Say x={X0} y={250} w={900} start={five} size={68} color="#0a9f6a" weight={900}>5 equal squares</Say>
      <div style={{ position: 'absolute', left: X0, top: 380, display: 'flex', alignItems: 'center', gap: 34, fontSize: 60, fontWeight: 900, opacity: ease(f, w(11, 'one of'), 10) }}>
        <span style={{ color: BLU }}>middle = 1 of the 5</span>
      </div>
      <div style={{ position: 'absolute', left: X0, top: 490, opacity: ease(f, w(11, 'one fifth'), 10) }}><Tex tex="\text{fraction}=\dfrac{1}{5}" size={76} color="#0a9f6a" /></div>
      <Chs x={940} y={700} size={52} gap={14} items={CH3.map(([a, b], i) => ({ label: frac(a, b), start: -20, right: i === 2 ? tAns : undefined, dim: i === 2 ? undefined : tAns }))} />
      {go.map((g, i) => <Snap key={i} at={g + dur[i]} />)}
      <Chime at={tAns + 4} v={0.4} />
      <Confetti x={1350} y={680} start={tAns} seed={7} />
    </>
  );
};

// ----------------------------------------------------------------- ex3-check
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string) => wf(scene, i, s);
  const [tA, tB, tD, tE] = [w(0, 'one twentieth'), w(0, 'one ninth'), w(1, 'one fourth'), w(2, 'four fifths')];
  const t9 = w(0, 'counts');
  const why = [
    { t: tA, r: w(0, 'one little'), s: '1 little triangle' },
    { t: tB, r: t9, s: '9 pieces, not equal' },
    { t: -20, r: -20, s: '1 of 5 equal squares' },
    { t: tD, r: w(1, 'half as'), s: 'dashed square: too big' },
    { t: tE, r: w(2, 'everything'), s: 'all but the middle' },
  ];
  const half = [m([2.5, 2.5]), m([7.5, 2.5]), m([7.5, 7.5]), m([2.5, 7.5])]; // 5 × 5, centred
  const red = '#fbd0d0';
  return (
    <>
      <Ov>
        <path d={poly(BIG)} fill="#fff" stroke={C.ink} strokeWidth={6} />
        <path d={poly(MSQ)} fill={BLU_T} />
        <path d={poly(LIT[0])} fill={red} opacity={span(f, why[0].r, tB)} />
        {NINE.map((d, i) => <path key={i} d={poly(d)} fill={red} stroke={C.red} strokeWidth={9} strokeLinejoin="round" opacity={span(f, t9 + 5 * i, t9 + 5 * i + 12)} />)}
        {[...NEI, ...LIT].map((d, i) => <path key={i} d={poly(d)} fill={red} opacity={ease(f, why[4].r, 10)} />)}
        {S_LINES.map(([a, b]) => <Draw key={a} pts={[G[a], G[b]]} p={1} c={BLU} w={6} />)}
        <path d={poly(BIG)} fill="none" stroke={C.ink} strokeWidth={6} />
        <path d={poly(half)} fill={red} fillOpacity={0.45} stroke={C.red} strokeWidth={9} strokeDasharray="20 13" strokeLinejoin="round" opacity={span(f, why[3].r, tE)} />
        <path d={poly(MSQ)} fill="none" stroke={BLU} strokeWidth={14} strokeLinejoin="round" opacity={span(f, w(1, 'ours'), w(2, 'and e'))} />
        {/* its width is half of the big one */}
        <g opacity={span(f, w(1, 'as wide'), tE)}>
          {[half[0][0], half[1][0]].map((x) => <line key={x} x1={x} y1={half[0][1]} x2={x} y2={710} stroke={C.red} strokeWidth={5} strokeDasharray="8 9" />)}
          <Draw pts={[[half[0][0], 710], [half[1][0], 710]]} p={1} c={C.red} w={13} />
        </g>
        {['A', 'B', 'C', 'D', 'M', 'N', 'P', 'Q'].map((k) => <Lab key={k} k={k} />)}
        {HUB.map((p, i) => <Dot key={i} p={p} />)}
      </Ov>
      {CH3.map(([a, b], i) => (
        <div key={i}>
          <Mk x={950} y={172 + i * 136} ok={i === 2} start={why[i].t} size={56} />
          <ChipAt cx={1110} y={134 + i * 136} i={i} size={52} c={{ label: frac(a, b), start: -20, right: i === 2 ? -20 : undefined, red: i === 2 ? undefined : why[i].t }} />
          <Say x={1215} y={168 + i * 136} w={680} start={why[i].r} size={50} color={i === 2 ? '#0a9f6a' : C.red}>{why[i].s}</Say>
        </div>
      ))}
    </>
  );
};
