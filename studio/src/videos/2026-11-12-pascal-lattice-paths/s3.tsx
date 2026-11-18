import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { A_B, Arr, Dots, F, GREY, P, PathL, Rect, Streets, Tick, Word, wordPts, type G, L } from './lat';
import { GE1, GE2 } from './figs';
import { AMB, BLU, Chime, Chips, GRN, Lbl, MAG, Mk, Say, TICK, Tag, TokRow, CHIME, type ChipState } from './parts';

const SLATE_TAG = '#475569';
const TINT = '#94a3b8';

const Grid: React.FC<{ g: G; o?: number; ab?: boolean }> = ({ g, o = 1, ab = true }) => (
  <>
    <Streets g={g} o={() => o} />
    <Dots g={g} o={() => o} />
    {ab && <A_B g={g} o={o} />}
  </>
);

/** Example 1's marked step (2,1) -> (2,2), magenta with an arrowhead. */
const Marked: React.FC<{ g: G; o: number; pulse?: number }> = ({ g, o, pulse = 0 }) => (
  <Arr p={P(g, 2, 1)} q={P(g, 2, 2)} color={MAG} w={10 + 6 * pulse} gap={0} head={28} o={o} />
);

// =====================================================================================
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = GE1;
  const a = P(g, 2, 0);
  const b = P(g, 0, 1.5);
  const q = (i: number, t: number, d = 10) => F(f, T(i, t), d);
  const mk = q(1, 0.55);
  const pulse = Math.max(0, Math.sin(((f - T(1, 0.55)) / 24) * Math.PI)) * (f > T(1, 0.55) ? 1 : 0);
  const mid = P(g, 2, 1.5);
  return (
    <>
      <Stage>
        <Grid g={g} />
        <Marked g={g} o={mk} pulse={pulse} />
      </Stage>
      <L p={[a[0], a[1] + 62]} text="4 blocks" color={BLU} size={52} o={q(0, 0.3)} />
      <L p={[b[0] - 24, b[1]]} text="3 blocks" color={AMB} size={52} anchor="end" o={q(0, 0.5)} />
      <Tag x={1010} y={280} start={T(1, 0.05)} color={GRN} size={58}>paths in all: ?</Tag>
      <Tag x={1010} y={400} start={T(1, 0.6)} color={MAG} size={58}>use this step: ?</Tag>
      <L p={[mid[0] + 62, mid[1]]} text="?" color={MAG} size={72} o={q(1, 0.62) * (0.7 + 0.3 * pulse)} />
    </>
  );
};

// =====================================================================================
const MiniChip: React.FC<{ x: number; y: number; w: string; o: number }> = ({ x, y, w, o }) => {
  const g: G = { a: 2, b: 1, s: 60, X0: x + 20, Y0: y + 80 };
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={160} height={100} rx={20} fill="#fff" stroke={C.line} strokeWidth={3} />
      <Streets g={g} w={3} />
      <Dots g={g} r={4} />
      <PathL g={g} pts={wordPts(w)} w={8} />
    </g>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = GE1;
  const a = P(g, 2, 0);
  const b = P(g, 0, 1.5);
  const q = (i: number, t: number, d = 10) => F(f, T(i, t), d);
  const old = 1 - q(4, 0.0, 8);
  const STARTS = ['RRU', 'RUR', 'URR'];
  return (
    <>
      <Stage>
        <Rect g={g} x0={0} y0={0} x1={2} y1={1} fill={TINT} o={0.3 * q(2, 0.3)} />
        <Rect g={g} x0={2} y0={2} x1={4} y1={3} fill={TINT} o={0.3 * q(3, 0.15)} />
        <Grid g={g} />
        <Marked g={g} o={1} />
      </Stage>
      <L p={[a[0], a[1] + 62]} text="4 blocks" color={BLU} size={52} />
      <L p={[b[0] - 24, b[1]]} text="3 blocks" color={AMB} size={52} anchor="end" />
      <div style={{ opacity: old }}>
      <Tag x={1010} y={120} start={T(0, 0.3)} color={BLU} size={50}>4 R</Tag>
      <Tag x={1150} y={120} start={T(0, 0.5)} color={AMB} size={50}>3 U</Tag>
      <Tag x={1290} y={120} start={T(0, 0.66)} color={SLATE_TAG} size={50}>7 steps</Tag>
      <TokRow x={1010} y={240} toks={[{ tex: '\\binom{7}{3}', show: q(0, 0.86) }]} size={76} />
      <TokRow x={1010} y={395} toks={[{ tex: '\\dfrac{7 \\times 6 \\times 5}{3 \\times 2 \\times 1}', show: q(1, 0.08) }, { tex: '=', show: q(1, 0.42) }, { tex: '\\dfrac{210}{6}', show: q(1, 0.5) }, { tex: '=', show: q(1, 0.7) }, { tex: '35', show: q(1, 0.76), color: GRN }]} size={60} />
      <Tag x={1010} y={565} start={T(1, 0.8)} color={GRN} size={54}>35 paths</Tag>
      {/* the marked step: start part and finish part */}
        <Tag x={1010} y={655} start={T(2, 0.45)} color={SLATE_TAG} size={40}>start: 2 R, 1 U</Tag>
        <TokRow x={1010} y={725} toks={[{ tex: '\\binom{3}{1} = 3', show: q(2, 0.85) }]} size={60} />
        <Tag x={1410} y={655} start={T(3, 0.3)} color={SLATE_TAG} size={40}>finish: 2 R, 1 U</Tag>
        <TokRow x={1410} y={725} toks={[{ tex: '\\binom{3}{1} = 3', show: q(3, 0.85) }]} size={60} />
      </div>
      {/* line 5: every start with every finish */}
      <Stage>
        {STARTS.map((s, i) => <MiniChip key={`s${i}`} x={1010} y={150 + 120 * i} w={s} o={q(4, 0.05 + 0.04 * i)} />)}
        {STARTS.map((s, i) => <MiniChip key={`f${i}`} x={1510} y={150 + 120 * i} w={s} o={q(4, 0.1 + 0.04 * i)} />)}
        {STARTS.flatMap((_, i) => STARTS.map((__, j) => <line key={`${i}${j}`} x1={1170} y1={200 + 120 * i} x2={1510} y2={200 + 120 * j} stroke={MAG} strokeWidth={4} opacity={0.55 * q(4, 0.22 + 0.01 * (3 * i + j))} />))}
      </Stage>
      <TokRow x={1060} y={540} toks={[{ tex: '3 \\times 3', show: q(4, 0.5) }, { tex: '=', show: q(4, 0.66) }]} size={84} />
      <Answer x={1640} y={690} value="9" start={T(4, 0.8)} chime={CHIME} />
    </>
  );
};

// =====================================================================================
const GOOD = wordPts('RURURRURU');
const BAD = wordPts('URRRUURRU');
const GOODX = [1, 2, 4, 5];
const PICK2 = [0, 2, 3, 5];

const QCard: React.FC<{ scene: Scene; show1: number; show2: number }> = ({ show1, show2 }) => (
  <>
    <div style={{ position: 'absolute', left: 950, top: 105, width: 930, height: 205, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: show1 }} />
    <Say x={980} y={118} start={-20} w={870} size={40} weight={800} out={undefined}>
      <span style={{ opacity: show1 }}>A path goes from (0, 0) to (5, 4). </span>
      <span style={{ opacity: show2 }}>Each step is 1 unit right or up. In how many paths are the 4 up steps all at different <b>x</b> values?</span>
    </Say>
  </>
);

const CH = ['5', '15', '20', '126', '360'];

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = GE2;
  const q = (i: number, t: number, d = 10) => F(f, T(i, t), d);
  const fade = 1 - q(1, 0.95, 10);
  const chips: ChipState[] = CH.map((label, i) => ({ label, start: T(2, [0.12, 0.25, 0.4, 0.6, 0.85][i]) }));
  const A = P(g, 0, 0);
  const B = P(g, 5, 4);
  return (
    <>
      <Stage>
        <Grid g={g} ab={false} />
        <PathL g={g} pts={GOOD} prog={ease(f, T(1, 0.08), 40)} w={20} rc={GRN} uc={GRN} o={0.3 * (1 - q(1, 0.46)) * fade} />
        <PathL g={g} pts={GOOD} prog={ease(f, T(1, 0.08), 40)} o={(1 - q(1, 0.46)) * fade} />
        <PathL g={g} pts={BAD} prog={ease(f, T(1, 0.5), 40)} dash="22 14" rc={C.red} uc={C.red} o={fade} />
      </Stage>
      <L p={[A[0] - 30, A[1] + 60]} text="(0, 0)" size={48} o={q(0, 0.45)} />
      <L p={[B[0] + 60, B[1] - 40]} text="(5, 4)" size={48} o={q(0, 0.7)} />
      <Mk x={800} y={560} ok start={T(1, 0.34)} out={T(1, 0.46)} />
      <Mk x={800} y={560} ok={false} start={T(1, 0.78)} out={T(1, 0.95)} />
      <Tag x={790} y={620} start={T(1, 0.78)} out={T(1, 0.95)} color={C.red} size={40}>same x</Tag>
      <QCard scene={scene} show1={q(0, 0.4)} show2={q(1, 0.0)} />
      <Chips x={960} y={325} items={chips} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const g = GE2;
  const A = P(g, 0, 0);
  const B = P(g, 5, 4);
  return (
    <>
      <Stage>
        <Grid g={g} ab={false} />
      </Stage>
      <L p={[A[0] - 30, A[1] + 60]} text="(0, 0)" size={48} />
      <L p={[B[0] + 60, B[1] - 40]} text="(5, 4)" size={48} />
      <QCard scene={scene} show1={1} show2={1} />
      <Chips x={960} y={325} items={CH.map((label) => ({ label, start: -20 }))} />
      <Countdown scene={scene} seconds={5} x={1420} y={690} tick={TICK} />
    </>
  );
};

// =====================================================================================
const vband = (g: G, x: number, o: number, c = AMB) => <Rect g={g} x0={x - 0.14} y0={0} x1={x + 0.14} y1={4} fill={c} o={o} />;

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = GE2;
  const q = (i: number, t: number, d = 10) => F(f, T(i, t), d);
  const P1 = [1, 2, 4, 5];
  const second = q(2, 0.7, 8); // the second pick replaces the first
  const glowT = [0, 1, 2, 3, 4, 5].map((i) => T(0, 0.45 + 0.05 * i));
  const picked1 = q(1, 0.55);
  const dimSkip = (x: number) => {
    // streets are amber after line 0; after line 1 the unpicked ones dim
    const inFirst = P1.includes(x);
    const inSecond = PICK2.includes(x);
    const pick = inFirst ? 1 - second : 0;
    const pick2 = inSecond ? second : 0;
    return Math.max(pick, pick2);
  };
  const streetsAmber = (x: number) => {
    const on = ease(f, glowT[x], 8);
    const pulse = Math.max(0, 1 - Math.abs(f - glowT[x] - 6) / 10);
    const keep = 1 - 0.65 * picked1 * (1 - dimSkip(x));
    return { on, pulse, keep };
  };
  const ws = (x: number) => P(g, x, 0);
  const chips: ChipState[] = CH.map((label, i) => ({
    label,
    start: -20,
    right: i === 1 ? T(4, 0.8) : undefined,
    dim: i === 4 ? T(5, 0.45) : i === 0 ? T(6, 0.45) : i === 2 ? T(7, 0.35) : i === 3 ? T(7, 0.6) : undefined,
  }));
  const tags = {
    4: { text: '6 × 5 × 4 × 3 = 360', start: T(5, 0.5), dy: 110 },
    0: { text: '5 choose 4 = 5', start: T(6, 0.5), dy: 0 },
    2: { text: '6 choose 3 = 20', start: T(7, 0.4), dy: 55 },
    3: { text: '9 choose 4 = 126, no rule', start: T(7, 0.65), dy: 0 },
  };
  const out3 = q(3, 0.0, 8);
  const word1 = 'RURURRURU';
  const word2 = 'URRURURRU';
  return (
    <>
      <Stage>
        {PICK2.map((x) => vband(g, x, 0.3 * second))}
        {P1.map((x) => vband(g, x, 0.3 * q(1, 0.6) * (1 - second)))}
        <Streets g={g} col={(x1, y1, x2) => (x1 === x2 && streetsAmber(x1).on > 0.01 ? AMB : undefined)} w={4} o={(x1, y1, x2) => (x1 === x2 ? 0.35 + 0.65 * (streetsAmber(x1).on * streetsAmber(x1).keep + (1 - streetsAmber(x1).on) * 0) + 0 : 1)} />
        {[0, 1, 2, 3, 4, 5].map((x) => <Arr key={x} p={P(g, x, 0)} q={P(g, x, 4)} color={x === 0 && f >= T(6, 0.3) ? GREY : AMB} gap={0} head={0.01} w={6 + 6 * streetsAmber(x).pulse} o={streetsAmber(x).on * streetsAmber(x).keep} />)}
        <Dots g={g} />
        <A_B g={g} dA={[-62, -34]} />
        <PathL g={g} pts={wordPts(word1)} prog={ease(f, T(2, 0.35), 50)} o={1 - second} />
        <PathL g={g} pts={wordPts(word2)} prog={ease(f, T(2, 0.74), 50)} o={second} />
        {[0, 1, 2, 3, 4, 5].map((x) => <Lbl key={x} p={[ws(x)[0], ws(x)[1] + 50]} text={`x = ${x}`} size={40} color={x === 0 && f >= T(6, 0.25) ? GREY : GREY} o={ease(f, glowT[x], 8)} />)}
        {/* line 7: the street at x = 0 crossed out */}
        <line x1={P(g, 0, 2)[0] - 40} y1={P(g, 0, 2)[1] - 40} x2={P(g, 0, 2)[0] + 40} y2={P(g, 0, 2)[1] + 40} stroke={GREY} strokeWidth={10} strokeLinecap="round" opacity={q(6, 0.3)} />
      </Stage>
      {[1, 4].map((x) => <L key={x} p={[ws(x)[0], P(g, x, 4)[1] - 38]} text="skip" size={40} color={GREY} o={q(3, 0.55) * (1 - q(4, 0.0, 8) * 0)} />)}
      <Chips x={850} y={120} items={chips} tags={tags} />
      <Tag x={1010} y={420} start={T(0, 0.88)} out={T(3, 0)} color={SLATE_TAG} size={46}>6 streets</Tag>
      <Tag x={1010} y={500} start={T(1, 0.58)} out={T(3, 0)} color={AMB} size={46}>4 of 6</Tag>
      <Word x={1010} y={590} w={word1} size={54} gap={0.3} o={ease(f, T(2, 0.35), 10) * (1 - second) * (1 - out3)} />
      <Word x={1010} y={590} w={word2} size={54} gap={0.3} o={second * (1 - out3)} />
      <div style={{ opacity: 1 - q(4, 0.0, 8) }}>
        <TokRow x={1010} y={440} toks={[{ tex: '\\binom{6}{4}', show: q(3, 0.15) }, { tex: '=', show: q(3, 0.35) }, { tex: '\\binom{6}{2}', show: q(3, 0.5) }]} size={76} />
      </div>
      <TokRow x={1010} y={430} toks={[{ tex: '\\dfrac{6 \\times 5}{2}', show: q(4, 0.1) }, { tex: '=', show: q(4, 0.6) }, { tex: '15', show: q(4, 0.76), color: GRN }]} size={72} />
      <TokRow x={1010} y={640} toks={[{ tex: '4! = 24', show: q(5, 0.82) }]} size={64} />
      <TokRow x={1010} y={730} toks={[{ tex: '360 \\div 24 = 15', show: q(5, 0.92) }]} size={64} />
      <Chime at={T(4, 0.98)} />
      <Mk x={1560} y={480} ok start={T(4, 0.8)} />
      {[0, 1, 2, 3, 4, 5].map((x) => <Tick key={x} at={glowT[x]} v={0.12} />)}
    </>
  );
};

void [AMB, Tick, pop];
