import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { ChipAt, Chs } from './choices';
import { AMB, BLU, Corner, Dim, DKG, Dot, FigS, GRN, mid, Miss, mS, Ov, PUR, pulse, RED, Seg, Shape, span, SS, T, Tick, Wedge } from './kit';
import { Chime, Eq, EqRow, Mk, QCard, Say, Snap, TICK, wf } from './parts';

const [A, B, Cc, D, E, F] = [SS.A, SS.B, SS.C, SS.D, SS.E, SS.F].map(mS);
const CH3 = ['7', '\\sqrt{65}', '7\\sqrt2', '\\sqrt{130}', '14'];
const chip3 = (i: number, size = 52) => <Tex tex={CH3[i]} size={size} />;
/** Beside the middle of AC, clear of AB. */
const Q3: [number, number] = [mid(A, Cc)[0] + 44, mid(A, Cc)[1] + 34];

// ================================================================= EXAMPLE 3
const Ex3Layout: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string) => (pause ? -20 : wf(scene, i, s));
  const o = (i: number, s: string) => ease(f, w(i, s), 8);
  return (
    <>
      <QCard x={980} y={124} w={880} size={50} pad="18px 36px">
        <span style={{ opacity: o(0, 'angles a') }}>Angles A and C are right angles, </span>
        <span style={{ opacity: o(0, 'a b') }}>and AB = AD. </span>
        <span style={{ opacity: o(1, 'b c') }}>BC = 3 </span><span style={{ opacity: o(1, 'c d') }}>and CD = 11. </span>
        <span style={{ opacity: o(1, 'how'), color: BLU }}>How long is AC?</span>
      </QCard>
      <Ov>
        <FigS cor={o(0, 'right angles')} eq={o(0, 'equals')} three={o(1, 'three')} eleven={o(1, 'eleven')} />
        <Seg a={A} b={Cc} p={ease(f, w(1, 'how'), 16)} c={BLU} w={9} />
        <T at={Q3} s={64} c={BLU} o={o(1, 'long')}>?</T>
      </Ov>
      {CH3.map((_, i) => <ChipAt key={i} cx={1140} y={372 + i * 94} i={i} size={54} c={{ label: chip3(i), start: pause ? -20 : 60 + 4 * i }} />)}
      {pause && <Countdown scene={scene} seconds={5} x={1590} y={640} tick={TICK} />}
    </>
  );
};
export const Ex3: SceneComponent = ({ scene }) => <Ex3Layout scene={scene} />;
export const Try3: SceneComponent = ({ scene }) => <Ex3Layout scene={scene} pause />;

// ----------------------------------------------------------------- ex3-solve
const X = 1000;
export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const rect = ease(f, w(3, 'rectangle'), 14);
  const [tBE, tDF] = [w(4, 'a b e'), w(4, 'a d f')];
  const tTurn = w(6, 'match');
  const turn = ease(f, tTurn, 62);
  const tSq = w(6, 'a square', 1);
  const tX = w(7, 'one x', 1);
  const tS = w(7, 'side s', 1);
  const [cd, bc] = [w(8, 'c d'), w(8, 'b c')];
  const cancel = w(9, 'cancels');
  const t7 = w(9, 'is seven', 1);
  const tAC = w(10, "a square's");
  const tAns = w(10, 'is c', 1);
  const blueO = 1 - 0.75 * ease(f, w(1, 'drop'), 12) * (1 - ease(f, tAC, 12));
  const ang = 1 - ease(f, L(6), 10); // the angle marks
  const pair = 1 - ease(f, L(8), 10); // purple triangles
  const [g1, g2, g3] = [w(5, 'small angle'), w(5, 'between'), w(5, 'makes')];
  const pl = (t: number) => pulse(f, t, 40);
  const side = f < t7 ? 's' : '7';
  const sc = f < t7 ? C.ink : PUR;
  return (
    <>
      <Ov>
        <FigS fill={C.card} eleven={0} />
        {/* green gives way to purple in ABE, so both matching triangles have one colour */}
        <Shape pts={[A, B, Cc, F]} fill={GRN} o={0.18 * rect} />
        <Shape pts={[A, E, B]} fill={GRN} o={0.18 * rect * (1 - ease(f, tBE, 10) * pair)} />
        <Shape pts={[A, E, Cc, F]} c={GRN} w={12} o={Math.max(pl(w(3, 'rectangle')), pulse(f, tSq, 60), pulse(f, w(10, 'side'), 40))} />
        {/* line 0: signals; then a ghost of the square */}
        <Tick a={A} b={B} w={11} h={20} o={Math.max(pl(w(0, 'equal')), pl(w(4, 'a b equals')))} />
        <Tick a={A} b={D} w={11} h={20} o={Math.max(pl(w(0, 'equal')), pl(wf(scene, 4, 'a d', 0, 0, 1)))} />
        <Corner v={A} a={B} b={D} w={11} o={pl(w(0, 'right'))} />
        <Corner v={Cc} a={B} b={D} w={11} o={Math.max(pl(w(0, 'right')), pl(w(3, 'c and')))} />
        <Shape pts={[A, E, Cc, F]} c={GRN} dash w={6} o={span(f, w(0, 'a square'), L(1))} />
        {/* lines 4–6: the two purple triangles; ADF makes a quarter turn about A onto ABE */}
        <Shape pts={[A, B, E]} fill={PUR} o={0.28 * ease(f, tBE, 10) * pair} />
        <Shape pts={[A, D, F]} fill={PUR} o={0.28 * ease(f, tDF, 10) * pair} />
        <Shape pts={[A, B, E]} c={PUR} w={8} o={pl(tBE)} />
        <Shape pts={[A, D, F]} c={PUR} w={8} o={pl(tDF)} />
        <g opacity={ang}>
          <Wedge v={A} a={E} b={B} r={104} c={PUR} o={ease(f, g1, 8)} />
          <Wedge v={A} a={F} b={D} r={104} c={PUR} o={ease(f, g1 + 8, 8)} />
          <Wedge v={A} a={B} b={F} r={104} c="#a7adba" o={ease(f, g2, 8)} />
          <Wedge v={A} a={E} b={F} r={128} c={C.ink} open w={8} o={span(f, g3, g3 + 34)} />
          <Wedge v={A} a={B} b={D} r={128} c={C.ink} open w={8} o={span(f, g3 + 34, L(6))} />
        </g>
        <Seg a={A} b={Cc} c={BLU} w={9 + 9 * pulse(f, tAC, 50)} o={blueO} />
        <T at={Q3} s={64} c={BLU} o={span(f, -20, w(1, 'drop'))}>?</T>
        <T at={[Q3[0] + 14, Q3[1] + 4]} s={64} c={BLU} o={ease(f, w(10, 'seven'), 8)}>7√2</T>
        {/* the missing lines */}
        <Miss a={A} b={F} t={w(1, 'straight')} d={30} />
        <Miss a={B} b={E} t={w(2, 'upward')} d={26} />
        <Miss a={A} b={E} t={w(2, 'straight')} d={34} />
        <Corner v={F} a={A} b={D} o={ease(f, w(1, 'lands'), 8)} w={5 + 6 * pl(w(3, 'and f'))} />
        <Corner v={E} a={A} b={B} o={ease(f, w(2, 'meet'), 8)} w={5 + 6 * pl(w(3, 'e c and'))} />
        <T x={F[0]} y={F[1] + 42} o={ease(f, w(1, 'at f', 1), 8)}>F</T>
        <T x={E[0] - 42} y={E[1] - 6} o={ease(f, w(2, 'at e', 1), 8)}>E</T>
        {turn > 0 && turn < 1 && (
          <g transform={`rotate(${90 * turn} ${A[0]} ${A[1]})`} style={{ filter: 'drop-shadow(0 10px 12px rgba(30,40,80,0.3))' }}>
            <Shape pts={[A, D, F]} fill="#cfc6ff" c={PUR} w={8} />
          </g>
        )}
        <Shape pts={[A, B, E]} c={PUR} w={9} o={span(f, tTurn + 62, L(7))} />
        <Tick a={A} b={E} n={2} o={ease(f, w(6, 'a e'), 8) * (1 - ease(f, tS - 8, 8))} />
        <Tick a={A} b={F} n={2} o={ease(f, w(6, 'a f'), 8) * (1 - ease(f, tS - 8, 8))} />
        {/* lengths: x on BE and DF, s on the square, then what makes 11 and 3 */}
        <Seg a={B} b={E} c={PUR} w={13} o={Math.max(pl(w(7, 'b e')), pl(w(7, 'match')))} />
        <Seg a={F} b={D} c={PUR} w={13} o={Math.max(pl(w(7, 'd f')), pl(w(7, 'match')))} />
        <T x={168} y={390} s={56} o={ease(f, tX, 8)}>x</T>
        <T x={750} y={732} s={56} o={ease(f, tX, 8)}>x</T>
        <T x={420} y={732} s={56} c={sc} o={ease(f, tS, 8)}>{side}</T>
        <T x={420} y={235} s={56} c={sc} o={ease(f, tS, 8)}>{side}</T>
        <T x={660} y={575} s={56} c={sc} o={ease(f, tS, 8)}>{side}</T>
        <Dim a={[100, E[1]]} b={[100, Cc[1]]} t={side} c={sc} s={56} o={ease(f, tS, 8)} />
        <Dim a={[Cc[0], 798]} b={[D[0], 798]} t="11" s={54} />
        <Seg a={Cc} b={D} c={C.ink} w={14} o={pulse(f, cd, 60)} />
        <Seg a={B} b={Cc} c={C.ink} w={14} o={pulse(f, bc, 60)} />
        <Dot p={A} r={12} o={span(f, tTurn, tTurn + 70)} />
      </Ov>
      <Say x={X} y={140} w={880} start={w(0, 'equal')} out={w(3, 'a rectangle') - 10} size={52} weight={900}>Signal: equal sides<span style={{ opacity: ease(f, w(0, 'right'), 8) }}>, right angles</span></Say>
      <Say x={X} y={230} w={880} start={w(0, 'could')} out={w(3, 'a rectangle') - 10} size={56} weight={900} color={DKG}>almost a square?</Say>
      <Say x={X} y={320} w={880} start={w(1, 'drop')} out={w(3, 'a rectangle') - 10} size={56} weight={900} color={AMB}>drop a height<span style={{ opacity: ease(f, w(1, 'at f', 1), 8) }}>: AF</span></Say>
      <Say x={X} y={410} w={880} start={w(2, 'stretch')} out={w(3, 'a rectangle') - 10} size={56} weight={900} color={AMB}>stretch CB up<span style={{ opacity: ease(f, w(2, 'go'), 8) }}>, go across</span><span style={{ opacity: ease(f, w(2, 'at e', 1), 8) }}>: E</span></Say>
      <Say x={X} y={140} w={880} start={w(3, 'a rectangle')} out={L(7)} size={56} weight={900} color={DKG}>AECF: a rectangle</Say>
      <Say x={X} y={220} w={880} start={w(3, 'square')} out={tSq - 6} size={56} weight={900}>…a square?</Say>
      <Say x={X} y={220} w={880} start={tSq} out={L(7)} size={56} weight={900} color={DKG}>…a square!</Say>
      <Say x={X} y={330} w={880} start={w(4, 'compare')} out={L(7)} size={56} weight={900} color={PUR}>triangles ABE<span style={{ opacity: ease(f, tDF, 8) }}> and ADF</span></Say>
      <Say x={X} y={410} w={880} start={w(4, 'a right')} out={L(7)} size={52}>right angle<span style={{ opacity: ease(f, w(4, 'a b equals'), 8) }}>, AB = AD</span></Say>
      {[g3, g3 + 34].map((t, i) => (
        <Say key={i} x={X} y={500 + 76 * i} w={880} start={i ? t : g1} out={L(7)} size={54} weight={900}>
          <span style={{ color: PUR }}>small</span> <span style={{ color: C.muted, opacity: ease(f, i ? t : g2, 8) }}>+ between</span> <span style={{ opacity: ease(f, i ? t : w(5, 'ninety'), 8) }}>= 90° <span style={{ color: C.muted, fontSize: 46 }}>angle {i ? 'BAD' : 'EAF'}</span></span>
        </Say>
      ))}
      <Say x={X} y={660} w={880} start={w(5, 'so')} out={L(7)} size={54} weight={900}><span style={{ color: PUR }}>small angles</span> <span style={{ opacity: ease(f, w(5, 'equal'), 8) }}>are equal</span></Say>
      <Say x={X} y={740} w={880} start={w(6, 'a e')} out={L(7)} size={56} weight={900} color={DKG}>AE = <span style={{ opacity: ease(f, w(6, 'a f'), 8) }}>AF</span></Say>

      <Say x={X} y={140} w={880} start={w(7, 'b e')} out={cd - 6} size={56} weight={900}>BE <span style={{ opacity: ease(f, w(7, 'd f'), 8) }}>= DF</span> <span style={{ opacity: ease(f, tX, 8) }}>= x</span></Say>
      <Say x={X} y={230} w={880} start={w(7, "the square's")} out={cd - 6} size={56} weight={900} color={DKG}>square&apos;s side <span style={{ opacity: ease(f, tS, 8) }}>= s</span></Say>
      {/* the two rows in columns, so they can be added */}
      {([[0, 'CD', cd, w(8, 's plus'), w(8, 'plus'), '+x', w(8, 'eleven'), '=11'], [1, 'BC', bc, w(8, 's minus'), w(8, 'minus'), '-x', w(8, 'three'), '=3']] as [number, string, number, number, number, string, number, string][]).map(([i, n, t0, ts, tx, xs, tr, r]) => (
        <div key={n}>
          <Say x={X} y={136 + 84 * i} w={200} start={t0} size={56} color={C.muted}>{n}:</Say>
          <Eq x={X + 160} y={130 + 84 * i} tex="s" start={ts} size={72} />
          <Eq x={X + 196} y={130 + 84 * i} tex={`{}${xs}`} start={tx} size={72} />
          <Eq x={X + 392} y={130 + 84 * i} tex={r} start={tr} size={72} />
        </div>
      ))}
      <Ov>
        {[0, 1].map((i) => <Seg key={i} a={[X + 222, 206 + 84 * i]} b={[X + 362, 156 + 84 * i]} p={ease(f, cancel + 5 * i, 10)} c={RED} w={7} />)}
        <Seg a={[X + 130, 312]} b={[X + 552, 312]} p={ease(f, w(9, 'add'), 14)} w={5} />
      </Ov>
      <Eq x={X + 122} y={318} tex="2s" start={w(9, 'two')} size={72} />
      <Eq x={X + 392} y={318} tex="=14" start={w(9, 'fourteen')} size={72} />
      <Eq x={X + 160} y={408} tex="s" start={w(9, 'so s', 1)} size={72} />
      <Eq x={X + 392} y={408} tex="=7" start={t7} size={72} color={PUR} />
      <Say x={X} y={530} w={880} start={w(10, 'diagonal')} size={56} weight={900} color={BLU}>diagonal <span style={{ color: C.ink, opacity: ease(f, w(10, 'root'), 8) }}>= <Tex tex="\sqrt2" size={60} /></span><span style={{ color: C.ink, opacity: ease(f, w(10, 'times'), 8) }}> × side</span></Say>
      <EqRow x={X} y={616} size={76} ps={['AC', '=7\\sqrt2']} ts={[w(10, 'a c'), w(10, 'seven')]} />
      <Chs x={X - 40} y={735} size={50} gap={14} items={CH3.map((_, i) => ({ label: chip3(i, 48), start: L(8), right: i === 2 ? tAns : undefined, dim: i !== 2 ? tAns : undefined }))} />
      <Snap at={tTurn + 60} />
      <Chime at={tAns + 6} v={0.38} />
      <Confetti x={1380} y={740} start={tAns} seed={4} />
    </>
  );
};

// ----------------------------------------------------------------- ex3-check
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const why = [
    { t: w(0, 'a seven'), r: w(0, 'stops'), s: "the square's side" },
    { t: w(1, 'b root'), r: w(1, 'the side'), s: 'side AB' },
    { t: -20, r: -20, s: 'diagonal AC' },
    { t: w(2, 'd root'), r: w(2, 'the other'), s: 'the other diagonal, BD' },
    { t: w(0, 'e fourteen'), r: w(0, 'is two', 1), s: 'two sides, not halved' },
  ];
  const [rA, rB, rD, rE] = [why[0].r, why[1].r, why[3].r, why[4].r];
  return (
    <>
      <Ov>
        <Shape pts={[A, E, Cc, F]} fill={GRN} o={0.14} />
        <FigS fill="none" />
        <Seg a={A} b={Cc} c={BLU} w={9} />
        <Miss a={A} b={F} t={-60} /><Miss a={B} b={E} t={-60} /><Miss a={A} b={E} t={-60} />
        <T x={F[0]} y={F[1] + 42}>F</T>
        <T x={E[0] - 42} y={E[1] - 6}>E</T>
        <Seg a={A} b={F} c={RED} w={14} o={span(f, rA, L(1))} />
        <Seg a={Cc} b={F} c={RED} w={14} o={span(f, rE, L(1))} />
        <Seg a={A} b={B} c={RED} w={14} o={span(f, rB, L(2))} />
        <Seg a={A} b={Cc} c={BLU} w={18} o={pulse(f, w(1, 'the diagonal'), 34)} />
        <Seg a={B} b={D} p={ease(f, rD, 24)} c={RED} w={7} />
        <Seg a={A} b={Cc} c={BLU} w={18} o={pulse(f, w(2, "diagonals"), 40)} />
        <Seg a={B} b={D} c={RED} w={16} o={pulse(f, w(2, "diagonals"), 40)} />
      </Ov>
      <Say x={980} y={136} w={860} start={0} size={56} weight={900} color={C.muted}>Check every choice</Say>
      {CH3.map((_, i) => (
        <div key={i}>
          <Mk x={980} y={236 + i * 100} ok={i === 2} start={why[i].t} size={56} />
          <ChipAt cx={1165} y={222 + i * 100} i={i} size={56} c={{ label: chip3(i, 52), start: -20, right: i === 2 ? -20 : undefined, red: i !== 2 ? why[i].t : undefined }} />
          <Say x={1300} y={234 + i * 100} w={600} start={why[i].r} size={50} color={i === 2 ? DKG : RED}>{why[i].s}</Say>
        </div>
      ))}
      <Say x={980} y={745} w={900} start={w(2, 'no rectangle')} size={50} weight={900}>not a rectangle<span style={{ opacity: ease(f, w(2, "don't"), 8) }}>: diagonals can differ</span></Say>
    </>
  );
};
