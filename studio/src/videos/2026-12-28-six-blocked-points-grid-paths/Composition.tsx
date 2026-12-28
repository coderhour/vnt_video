import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';
import {
  BLU, CHIME, Card, Chip, ChoiceRow, Cross, FB, GREY, GRN, MUTED, OK, QCard, RED, SLUG, Steps, TICK, Tick, TexRow, Txt, VIO, bump, cue, cues, lineEnd, type Pt,
} from './bits';
import { Arr, BAD, BLOCKED, Badge, Dashed, Lattice, PLbl, PathL, Ring, TAIL, TWIN, TWIN_TAIL, mirD3, px, wordPts, type Lt } from './lat';
import { BoxRow, Glyph, Tbl, ZEROS } from './parts';

export { SLUG };

const LS: Lt = { X0: 130, Y0: 770, u: 110 }; // the 5 x 5 lattice (y up)
const LF: Lt = { X0: 80, Y0: 780, u: 80 }; // widened to x = 8 (the mirror trick)
const LW: Lt = { X0: 80, Y0: 780, u: 90 }; // widened to x = 7 (the variant)
const RX = 840; // right panel next to LS
const RF = 960; // right panel next to LF
const RW = 865; // right panel next to LW
const INF = 1e9;

/** The wall's label, rotated along the line and set just above it. */
const WallLbl: React.FC<{ L: Lt; c: number; text: string; o?: number; color?: string }> = ({ L, c, text, o = 1, color = GRN }) => {
  if (o <= 0) return null;
  const mx = c + (5 - c) / 2;
  const m = px(L, mx, mx - c);
  return (
    <text transform={`translate(${m[0] - 34} ${m[1] - 34}) rotate(-45)`} opacity={o} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
};

/** Several KaTeX parts on one baseline, each fading in at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 64, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const FillSeq: React.FC<{ x: number; y: number; items: { tex: string; start: number }[]; end: number; size?: number }> = ({ x, y, items, end, size = 84 }) => {
  const f = useCurrentFrame();
  const cur = items.filter((it) => f >= it.start).pop(); // hard swap: two sums never overlap
  return cur ? <TexRow x={x} y={y} tex={cur.tex} start={items[0].start} end={end} size={size} /> : null;
};
const win = (f: number, a: number, b: number) => ease(f, a, 10) * fadeTo(f, b, 0, 10);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [six, many] = cues(scene, 0, ['six', 'how many']);
  const walk = ease(f, 10, 100);
  const pulse = bump(f, six, 40);
  return (
    <>
      <Stage>
        <Lattice L={LS} />
        <PathL L={LS} pts={wordPts('UURRUURRUR')} prog={walk} color={GRN} />
        {BLOCKED.map((p, i) => (
          <Ring key={i} L={LS} p={p} color={RED} r={26 + 10 * pulse} o={pulse} />
        ))}
      </Stage>
      <Txt x={RX} y={300} start={six} size={100} color={RED}>6 blocked points</Txt>
      <Txt x={RX} y={450} start={many} size={100} color={VIO}>How many paths?</Txt>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [c0, c1] = cues(scene, 0, ['bottom-left', 'top-right']);
  const [nv, two] = cues(scene, 1, ['never goes below', 'minus two|1']);
  const hm = cue(scene, 2, 'how many');
  const m = [c0, nv, two, hm];
  return (
    <>
      <Stage>
        <Lattice L={LS} ticks={ease(f, 6, 20)} shade={1 + 0.7 * bump(f, nv, 30)} off={{ text: 'off limits', o: ease(f, nv + 20, 12) }} wallW={7 + 7 * bump(f, two, 30)} />
        <WallLbl L={LS} c={2} text="y = x − 2" o={ease(f, two, 10)} />
        <Ring L={LS} p={[0, 0]} color={GRN} r={34 + 8 * bump(f, c0, 24)} o={bump(f, c0, 40)} />
        <Ring L={LS} p={[5, 5]} color={GRN} r={34 + 8 * bump(f, c1, 24)} o={bump(f, c1, 40)} />
      </Stage>
      <QCard x={RX} y={150} w={1020} m={m} />
      <ChoiceRow x={RX} y={580} pulseAt={cue(scene, 2, 'choices')} />
    </>
  );
};

// ---------- asked ----------
const GOOD1 = wordPts('RRURURUUUR'); // touches the wall at (2, 0) (3, 1) (4, 2)
const OUT1 = wordPts('RRRUURUURU'); // steps to (3, 0), below the wall
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const letters = 'RRRRRUUUUU';
  const c0 = cues(scene, 0, ['ten steps', 'five to the right', 'five up']);
  const show = Array.from({ length: 10 }, (_, k) => (k < 5 ? c0[1] + 6 + k * 6 : c0[2] + 4 + (k - 5) * 6));
  const [two, climbs] = cues(scene, 1, ['two steps right', 'climbs']);
  const [tp, counts, one, out] = cues(scene, 2, ['this path', 'counts', 'this one', "it's out"]);
  const stair: Pt[] = [[2, 0]];
  for (let k = 0; k < 3; k++) stair.push([2 + k, k + 1], [3 + k, k + 1]);
  const s2 = at(scene, 2, 0);
  const s3 = at(scene, 3, 0);
  return (
    <>
      <Stage>
        <Lattice L={LS} ticks={1} off={{ text: 'off limits', o: 1 }} />
        <PathL L={LS} pts={wordPts('RR')} prog={ease(f, two, 24)} color={GRN} w={10} o={fadeTo(f, s2, 0, 10)} />
        <PathL L={LS} pts={stair} prog={ease(f, climbs, 70)} color={VIO} w={9} o={fadeTo(f, s2, 0, 10)} />
        <PathL L={LS} pts={GOOD1} prog={ease(f, tp + 6, 70)} color={GRN} o={fadeTo(f, one, 0, 10)} />
        <PathL L={LS} pts={OUT1} prog={ease(f, one + 6, 70)} color={RED} o={fadeTo(f, s3, 0, 10)} hi={bump(f, one + 50, 30)} hiSeg={[[2, 0], [3, 0]]} />
      </Stage>
      <Steps x={RX} y={170} word={letters} show={show} />
      <Txt x={RX} y={280} start={c0[0]} size={56} color={C.ink}>10 steps = 5 right + 5 up</Txt>
      <Txt x={RX} y={400} start={two} end={s2} size={52} color={GRN}>the line starts 2 steps right</Txt>
      <Txt x={RX} y={490} start={climbs} end={s2} size={52} color={VIO}>then 1 up for each 1 across</Txt>
      <Tick x={RX} y={400} start={counts} end={s3} />
      <Txt x={RX + 84} y={400} start={counts} end={s3} size={52}>touches the line: counts</Txt>
      <Cross x={RX} y={500} start={out} end={s3} />
      <Txt x={RX + 84} y={500} start={out} end={s3} size={52} color={RED}>steps below: out</Txt>
      <Card x={RX} y={400} w={1000} start={at(scene, 3, 0.05)} size={52}>
        Count every path that stays on or above the line
      </Card>
    </>
  );
};

// ---------- pause 1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Lattice L={LS} ticks={1} />
    </Stage>
    <QCard x={720} y={100} w={690} start={-30} m={[]} />
    <ChoiceRow x={720} y={650} start={-30} wrapW={690} />
    <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const [lt, bl] = cues(scene, 1, ['from the left', 'from below']);
  const zStart = cue(scene, 3, 'they get');
  const zt = BLOCKED.map((_, k) => zStart + k * 8);
  const [ones, onesCol] = cues(scene, 4, ['ones', 'column']);
  const bottomT = [0, 1, 2].map((k) => ones + k * 9);
  const colT = [1, 2, 3, 4, 5].map((k) => onesCol + k * 9 - 9);
  const [wr, wu] = cues(scene, 4, ['walk right', 'walk up']);
  const gone = s(3, 0);
  const [on, off5, copies] = cues(scene, 5, ['on the line', 'off limits', 'copies']);
  const flash = bump(f, off5, 36);
  const zero = (x: number, y: number) => {
    const i = ZEROS.findIndex((z) => z[0] === x && z[1] === y);
    return i >= 0 ? zt[i] : undefined;
  };
  return (
    <>
      <Stage>
        <Lattice L={LS} ticks={1} />
        <PathL L={LS} pts={wordPts('RR')} prog={ease(f, wr, 30)} color={GRN} w={10} o={fadeTo(f, wu, 0, 10)} />
        <PathL L={LS} pts={wordPts('UUUUU')} prog={ease(f, wu, 50)} color={GRN} w={10} />
        <Tbl L={LS} at={(x, y) => (y === 0 && x <= 2 ? bottomT[x] : x === 0 && y > 0 ? colT[y - 1] : zero(x, y))} />
        <g opacity={fadeTo(f, gone, 0, 10)}>
          <Badge L={LS} p={[2, 3]} v="?" at={s(0, 0.3)} color={VIO} ring={VIO} />
          <Arr p={px(LS, 1, 3)} q={px(LS, 2, 3)} color={VIO} o={ease(f, lt, 10)} prog={ease(f, lt, 16)} gap={40} w={10} />
          <Arr p={px(LS, 2, 2)} q={px(LS, 2, 3)} color={BLU} o={ease(f, bl, 10)} prog={ease(f, bl, 16)} gap={40} w={10} />
        </g>
        <Ring L={LS} p={[3, 1]} color={GRN} r={46} o={ease(f, on, 10)} />
        <Ring L={LS} p={[3, 0]} color={RED} r={44 + 8 * flash} o={flash} />
        <Arr p={px(LS, 2, 1)} q={px(LS, 3, 1)} color={VIO} o={ease(f, copies, 10)} prog={ease(f, copies, 16)} gap={40} w={10} />
      </Stage>
      <Txt x={RX} y={170} start={cue(scene, 0, 'how many')} size={52} w={1000} wrap>
        number = good paths to this point
      </Txt>
      <Txt x={RX} y={350} start={lt} end={gone} size={52} color={VIO}>
        <Glyph k="r" color={VIO} /> from the left
      </Txt>
      <Txt x={RX} y={430} start={bl} end={gone} size={52} color={BLU}>
        <Glyph k="u" color={BLU} /> from below
      </Txt>
      <FB x={RX} y={520} start={cue(scene, 2, 'left')}>
        <div style={{ background: C.card, borderRadius: 26, padding: '12px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', borderLeft: `14px solid ${GRN}` }}>
          <Tex tex="\text{point} = {\color{#7b61ff}\text{left}} + {\color{#3c83f6}\text{below}}" size={64} />
        </div>
      </FB>
      <Txt x={RX} y={700} start={copies} size={52} color={GRN} w={1000} wrap>
        on the line: copy the left number
      </Txt>
    </>
  );
};

const SolFill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const A: Record<string, number> = {};
  const set = (x: number, y: number, t: number) => {
    A[`${x},${y}`] = t;
  };
  const c0 = cues(scene, 0, ['one plus one', 'two', 'two plus one', 'three', 'copy the three|2']);
  const c1 = cues(scene, 1, ['one plus two', 'three', 'three plus three', 'six', 'six plus three', 'nine', 'copy the nine|2']);
  const c2 = cues(scene, 2, ['one plus three', 'four', 'four plus six', 'ten', 'ten plus nine', 'nineteen']);
  const c3 = cues(scene, 3, ['nineteen plus nine', 'twenty eight|1', 'copy the twenty eight|2']);
  const c4 = cues(scene, 4, ['one plus four', 'five', 'five plus ten', 'fifteen', 'fifteen plus nineteen', 'thirty four']);
  const c5 = cues(scene, 5, ['thirty four plus twenty eight', 'sixty two', 'sixty two plus twenty eight', 'ninety']);
  const c6 = cues(scene, 6, ['one plus five', 'six', 'six plus fifteen', 'twenty one', 'twenty one plus thirty four', 'fifty five']);
  const c7 = cues(scene, 7, ['fifty five plus sixty two', 'one hundred seventeen', 'one more sum', 'one hundred seventeen plus ninety']);
  const reveal = cue(scene, 8, 'two hundred seven');
  const end = lineEnd(scene, 8);
  set(1, 1, c0[1]); set(2, 1, c0[3]); set(3, 1, c0[4]);
  set(1, 2, c1[1]); set(2, 2, c1[3]); set(3, 2, c1[5]); set(4, 2, c1[6]);
  set(1, 3, c2[1]); set(2, 3, c2[3]); set(3, 3, c2[5]); set(4, 3, c3[1]); set(5, 3, c3[2]);
  set(1, 4, c4[1]); set(2, 4, c4[3]); set(3, 4, c4[5]); set(4, 4, c5[1]); set(5, 4, c5[3]);
  set(1, 5, c6[1]); set(2, 5, c6[3]); set(3, 5, c6[5]); set(4, 5, c7[1]);
  const q = '{\\color{#7b61ff}?}';
  const items = [
    { tex: '1 + 1 = 2', start: c0[1] }, { tex: '2 + 1 = 3', start: c0[3] }, { tex: '\\text{copy } 3', start: c0[4] },
    { tex: '1 + 2 = 3', start: c1[1] }, { tex: '3 + 3 = 6', start: c1[3] }, { tex: '6 + 3 = 9', start: c1[5] }, { tex: '\\text{copy } 9', start: c1[6] },
    { tex: '1 + 3 = 4', start: c2[1] }, { tex: '4 + 6 = 10', start: c2[3] }, { tex: '10 + 9 = 19', start: c2[5] }, { tex: '19 + 9 = 28', start: c3[1] }, { tex: '\\text{copy } 28', start: c3[2] },
    { tex: '1 + 4 = 5', start: c4[1] }, { tex: '5 + 10 = 15', start: c4[3] }, { tex: '15 + 19 = 34', start: c4[5] }, { tex: '34 + 28 = 62', start: c5[1] }, { tex: '62 + 28 = 90', start: c5[3] },
    { tex: '1 + 5 = 6', start: c6[1] }, { tex: '6 + 15 = 21', start: c6[3] }, { tex: '21 + 34 = 55', start: c6[5] }, { tex: '55 + 62 = 117', start: c7[1] },
    { tex: `117 + 90 = ${q}`, start: c7[3] }, { tex: '117 + 90 = {\\color{#21c45d}207}', start: reveal },
  ];
  const copyArrow = (x: number, y: number, t: number) => (
    <Arr key={`${x}${y}`} p={px(LS, x - 1, y)} q={px(LS, x, y)} color={GRN} gap={40} w={9} o={ease(f, t, 6) * fadeTo(f, t + 40, 0, 10)} prog={ease(f, t, 12)} />
  );
  const grow = 0.1 * ease(f, reveal, 12);
  return (
    <>
      <Stage>
        <Lattice L={LS} ticks={1} />
        <Tbl L={LS} at={(x, y) => (x === 5 && y === 5 ? undefined : (y === 0 && x <= 2) || x === 0 || BLOCKED.some((b) => b[0] === x && b[1] === y) ? -99 : A[`${x},${y}`])} />
        {copyArrow(3, 1, c0[4])}
        {copyArrow(4, 2, c1[6])}
        {copyArrow(5, 3, c3[2])}
        <Badge L={LS} p={[5, 5]} v="?" at={c7[2]} color={VIO} ring={VIO} o={fadeTo(f, reveal, 0, 6)} />
        <Badge L={LS} p={[5, 5]} v="207" at={reveal} color="#fff" bg={OK} ring={OK} grow={grow} />
      </Stage>
      <FillSeq x={RX} y={200} items={items} end={end + 900} />
      <ChoiceRow x={RX} y={640} start={reveal} ok={end} />
      <Confetti x={1650} y={440} start={end} seed={11} />
      <Answer x={1650} y={440} value="207" start={end} chime={CHIME} />
    </>
  );
};

// ---------- solution 2 ----------
const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const flipIdx = [1, 2, 5, 7, 8];
  const fl = cue(scene, 1, 'which five');
  const word = Array.from({ length: 10 }, (_, k) => (flipIdx.includes(k) && f >= fl + 6 + flipIdx.indexOf(k) * 7 ? 'U' : 'R')).join('');
  const [t10, t9, tso, t6] = cues(scene, 2, ['ten', 'nine', 'so on', 'six']);
  const [div, t252] = cues(scene, 3, ['divide by', 'two hundred fifty two']);
  return (
    <>
      <Stage>
        <Lattice L={LS} wall={0} shade={0} dim={0} />
      </Stage>
      <BoxRow x={RX} y={170} start={s(0, 0.1)} vals={['252', '', '']} at={[t252, undefined, undefined]} />
      <FB x={0} y={0} start={s(1, 0)} end={s(2, 0)}>
        <Steps x={RX} y={390} word={word} show={Array.from({ length: 10 }, (_, k) => s(1, 0) + k * 3)} hi={flipIdx} hiAt={fl + 6} />
      </FB>
      <Txt x={RX} y={510} start={fl} end={s(2, 0)} size={52}>pick 5 of 10 to be up</Txt>
      <Eq x={RX} y={440} parts={[['10', t10], ['\\times 9', t9], ['\\times 8 \\times 7', tso], ['\\times 6', t6]]} end={div} />
      <FillSeq
        x={RX}
        y={400}
        items={[
          { tex: '\\dfrac{10 \\times 9 \\times 8 \\times 7 \\times 6}{5 \\times 4 \\times 3 \\times 2 \\times 1} = ' + '{\\color{#7b61ff}?}', start: div },
          { tex: '\\dfrac{10 \\times 9 \\times 8 \\times 7 \\times 6}{5 \\times 4 \\times 3 \\times 2 \\times 1} = 252', start: t252 },
        ]}
        end={INF}
        size={60}
      />
    </>
  );
};

const SolFlip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const [s1, s2, s3, s4, s5] = [s(1), s(2), s(3), s(4), s(5)];
  const dashAt = cue(scene, 0, 'dashed line');
  const hiAt = cue(scene, 0, 'first bad step');
  const redP = ease(f, 6, Math.max(40, hiAt - 10));
  const twinTailP = ease(f, cue(scene, 1, 'flip the rest'), 90);
  const [mir, three1, three2] = cues(scene, 2, ['mirror image', 'three right', 'three down']);
  const mirP = ease(f, mir, 30);
  const [pt, twin] = cues(scene, 3, ['eight two', 'twin']);
  const [starts, ends] = cues(scene, 4, ['starts above', 'ends below']);
  const newP = ease(f, s4 + 8, 90);
  const [back, pair] = cues(scene, 5, ['flip it back', 'pair up']);
  const backP = ease(f, back, 70);
  const a = px(LF, 5, 5);
  const b = px(LF, 8, 2);
  const ringO = win(f, dashAt + 26, s2);
  const path1 = BAD.slice(0, 6); // up to the first touch (4, 1)
  return (
    <>
      <Stage>
        <Lattice L={LF} xMax={8} />
        <Dashed L={LF} prog={ease(f, dashAt, 40)} xEnd={8} />
        {/* phase 1: the bad path, then its tail ghosts */}
        <PathL L={LF} pts={BAD} prog={redP} color={RED} o={f < s1 ? 1 : 0} hi={bump(f, hiAt, 34)} hiSeg={[[3, 1], [4, 1]]} />
        <PathL L={LF} pts={path1} color={RED} o={f >= s1 ? fadeTo(f, s4, 0, 10) : 0} />
        <PathL L={LF} pts={TAIL} color={RED} o={f >= s1 && f < s4 ? 0.2 : 0} />
        <PathL L={LF} pts={TWIN_TAIL} prog={twinTailP} color={VIO} o={f < s4 ? 1 : fadeTo(f, s4, 0, 10)} />
        {/* the corner's mirror image: 3 right, 3 down */}
        <g opacity={win(f, mir, s4)}>
          <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * mirP} y2={a[1] + (b[1] - a[1]) * mirP} stroke={GREY} strokeWidth={7} strokeDasharray="2 14" strokeLinecap="round" />
          <Arr p={px(LF, 5, 5)} q={px(LF, 8, 5)} color={BLU} gap={6} head={18} o={ease(f, three1, 8)} prog={ease(f, three1, 20)} w={8} />
          <Arr p={px(LF, 8, 5)} q={px(LF, 8, 2)} color={BLU} gap={6} head={18} o={ease(f, three2, 8)} prog={ease(f, three2, 20)} w={8} />
          <PLbl L={LF} p={[6.5, 5]} text="3 right" dy={-44} anchor="middle" color={BLU} o={ease(f, three1, 8)} />
          <PLbl L={LF} p={[8, 3.5]} text="3 down" dx={30} color={BLU} o={ease(f, three2, 8)} />
        </g>
        {/* phase 2: the fresh path to (8, 2) and the flip back */}
        <PathL L={LF} pts={TWIN} prog={newP} color={VIO} o={f >= s4 && f < s5 ? 1 : 0} />
        <PathL L={LF} pts={TWIN.slice(0, 4)} color={VIO} o={f >= s5 ? 1 : 0} />
        <PathL L={LF} pts={TWIN.slice(0, 4)} color={RED} o={ease(f, back, 14)} />
        <PathL L={LF} pts={TWIN.slice(3)} color={VIO} o={f >= s5 ? fadeTo(f, back, 0.2, 14) : 0} />
        <PathL L={LF} pts={TWIN.slice(3).map(mirD3)} prog={backP} color={RED} o={f >= s5 ? 1 : 0} />
        <Ring L={LF} p={[4, 1]} color={VIO} o={ringO} r={30} />
        <Ring L={LF} p={[3, 0]} color={VIO} o={win(f, back - 40, s5 + 900)} r={30} />
        <PLbl L={LF} p={[8, 2]} text="(8, 2)" dx={32} dy={-8} color={VIO} o={ease(f, pt, 10)} />
        <PLbl L={LF} p={[0, 0]} text="starts above" dx={-20} dy={40} color={GRN} o={win(f, starts, s5)} />
        <PLbl L={LF} p={[8, 2]} text="ends below" dx={32} dy={56} color={VIO} o={win(f, ends, s5)} />
      </Stage>
      <Chip x={RF} y={230} start={dashAt + 26} end={s1} color={VIO} size={56}>first touch</Chip>
      <FB x={RF} y={230} start={s1} end={s2}>
        <span style={{ fontSize: 60, fontWeight: 900 }}>
          <span style={{ color: BLU }}>R</span> <Glyph k="r" color={C.ink} /> <span style={{ color: C.amber }}>U</span>
          <span style={{ fontSize: 48, color: MUTED }}>{'   and   '}</span>
          <span style={{ color: C.amber }}>U</span> <Glyph k="r" color={C.ink} /> <span style={{ color: BLU }}>R</span>
        </span>
      </FB>
      <Txt x={RF} y={230} start={mir} end={s4} size={72} color={VIO}>mirror image</Txt>
      <Chip x={RF} y={420} start={twin} end={s4} color={VIO} solid size={60}>twin</Chip>
      <Txt x={RF} y={230} start={s4} end={s5} size={56} w={900} wrap color={GRN}>starts above the dashed line</Txt>
      <Txt x={RF} y={340} start={ends} end={s5} size={56} w={900} wrap color={VIO}>ends below it</Txt>
      <FB x={RF} y={230} start={back}>
        <span style={{ fontSize: 52, fontWeight: 900 }}>
          <span style={{ color: RED }}>bad path</span> <Glyph k="lr" color={C.ink} /> <span style={{ color: VIO }}>path to (8, 2)</span>
        </span>
      </FB>
      <Txt x={RF} y={400} start={pair} size={110} color={GRN}>pair up!</Txt>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const [s1, s2, s3] = [s(1), s(2), s(3)];
  const hiAt = cue(scene, 0, 'which two');
  const [ten, t45] = cues(scene, 1, ['ten times', 'forty five']);
  const [t252, t207, same] = [cue(scene, 2, 'two hundred fifty two'), cue(scene, 2, 'two hundred seven'), cue(scene, 2, 'same answer')];
  return (
    <>
      <Stage>
        <Lattice L={LF} xMax={8} />
        <Dashed L={LF} prog={1} xEnd={8} />
        <PathL L={LF} pts={TWIN} color={VIO} />
        <PLbl L={LF} p={[8, 2]} text="(8, 2)" dx={32} dy={-8} color={VIO} />
      </Stage>
      <BoxRow x={865} y={150} start={-30} end={s3} vals={['252', '45', '207']} at={[-99, t45, t207]} win={same} />
      <FB x={0} y={0} start={s(0, 0.05)} end={s1}>
        <Steps x={RF} y={380} word="RRRRRRRRUU" show={Array.from({ length: 10 }, (_, k) => s(0, 0.05) + k * 3)} hi={[8, 9]} hiAt={hiAt} size={64} />
      </FB>
      <Txt x={RF} y={490} start={s(0, 0.1)} end={s1} size={48} w={900} wrap>
        pick 2 of the 10 steps to go up
      </Txt>
      <FillSeq
        x={RF}
        y={400}
        items={[
          { tex: '\\dfrac{10 \\times 9}{2 \\times 1} = {\\color{#7b61ff}?}', start: ten },
          { tex: '\\dfrac{10 \\times 9}{2 \\times 1} = 45', start: t45 },
        ]}
        end={s2}
        size={72}
      />
      <Eq x={RF} y={420} parts={[['252 - 45', s2 + 4], ['= 207', t207]]} end={s3} size={76} />
      <Tick x={RF} y={580} start={same} end={s3} />
      <Txt x={RF + 84} y={580} start={same} end={s3} size={56} color={GRN}>Same answer!</Txt>
      <Chip x={RF} y={260} start={s3 + 6} color={GRN} size={54}>Solution 1: counting table</Chip>
      <Chip x={RF} y={380} start={s3 + 26} color={VIO} size={54}>Solution 2: all − bad (mirror)</Chip>
      <Txt x={RF} y={540} start={cue(scene, 3, 'huge grid')} size={60} color={C.ink}>huge grid? use the mirror</Txt>
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ y: number; start: number; end: number; text: string }> = ({ y, start, end, text }) => (
  <FB x={RX} y={y} start={start} end={end}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
      <svg width={72} height={72} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={RED} />
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      </svg>
      <span style={{ fontSize: 72, fontWeight: 900, color: RED }}>{text}</span>
    </div>
  </FB>
);

const DIP = wordPts('RURRUURURU'); // below the diagonal, but on or above the wall (touches it at (3, 1))
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const [s1, s2, s3, s4] = [s(1), s(2), s(3), s(4)];
  const dgA = cue(scene, 0, 'diagonal');
  const bp = cue(scene, 1, 'bad paths');
  const fg = cue(scene, 1, 'forgot');
  const dip = cue(scene, 2, 'dip below');
  const ev = cue(scene, 3, 'every path');
  const hab = cue(scene, 4, 'great habit');
  const dgO = f < s2 ? win(f, dgA - 6, s1 - 10) : win(f, s2, s3);
  const wallO = f < s3 ? 1 : f < s4 ? 1 - ease(f, s3, 12) : ease(f, s4, 12);
  const dashProg = ease(f, cue(scene, 4, 'flip'), 40);
  return (
    <>
      <Stage>
        <Lattice L={LS} wall={wallO} shade={wallO} dim={wallO} />
        <Dashed L={LS} d={0} xEnd={5} prog={ease(f, dgA, 40)} color={RED} dash="16 10" w={7} o={dgO} />
        <WallLbl L={LS} c={0} text="y = x" color={RED} o={dgO * ease(f, dgA + 20, 10)} />
        <WallLbl L={LS} c={2} text="y = x − 2" o={win(f, s(0, 0.6), s1 - 10)} />
        <PathL L={LS} pts={BAD} prog={ease(f, bp, 50)} color={RED} w={10} o={win(f, s1, s2 - 10)} />
        <PathL L={LS} pts={DIP} prog={ease(f, s2 + 20, 80)} color={RED} w={10} o={win(f, s2, s3)} />
        <PathL L={LS} pts={GOOD1} prog={ease(f, s4 + 6, 70)} color={GRN} w={10} o={ease(f, s4, 10)} />
        <Dashed L={LS} d={3} xEnd={5} prog={dashProg} o={ease(f, s4, 10)} />
        <PLbl L={LS} p={[5, 2]} text="flip here" dx={34} dy={44} color={VIO} o={ease(f, cue(scene, 4, 'dashed line', 20), 10)} />
      </Stage>
      {/* A */}
      <Head y={160} start={s(0)} end={s1} text="Choice A: 42" />
      <Txt x={RX} y={290} start={dgA} end={s1} size={52}>wall on the diagonal y = x</Txt>
      <Txt x={RX} y={390} start={cue(scene, 0, 'from corner')} end={s1} size={52} color={RED}>but the real wall is lower</Txt>
      {/* B */}
      <Head y={160} start={s1} end={s2} text="Choice B: 45" />
      <Txt x={RX} y={290} start={bp} end={s2} size={52}>bad paths = 45</Txt>
      <TexRow x={RX} y={390} tex="252 - 45 = 207" start={fg} end={s2} size={72} color={MUTED} />
      <Txt x={RX} y={520} start={fg} end={s2} size={52} color={RED}>stopped before the minus step</Txt>
      {/* D */}
      <Head y={160} start={s2} end={s3} text="Choice D: 210" />
      <Txt x={RX} y={290} start={dip} end={s3} size={52} color={RED}>dips below the diagonal</Txt>
      <TexRow x={RX} y={390} tex="252 - 42 = 210" start={dip + 20} end={s3} size={72} />
      {/* E */}
      <Head y={160} start={s3} end={s4} text="Choice E: 252" />
      <Txt x={RX} y={290} start={s3 + 14} end={s4} size={56} color={RED}>ignored the line</Txt>
      <Txt x={RX} y={400} start={ev} end={s4} size={64}>all paths = 252</Txt>
      {/* habit */}
      <Card x={RX} y={230} w={1000} start={hab} color={GRN} size={56}>
        Touching is allowed: flip one step past the wall
      </Card>
      <Tick x={RX} y={455} start={hab + 30} />
      <Txt x={RX + 84} y={455} start={hab + 30} size={52} color={GRN}>this path touches the wall: it counts</Txt>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [mv, ye] = cues(scene, 0, ['moves closer', 'y equals']);
  const c = 2 - ease(f, mv, 45);
  const tf = cue(scene, 1, 'touching');
  return (
    <>
      <Stage>
        <Lattice L={LS} c={c} off={{ text: 'off limits', o: 1 }} />
        <WallLbl L={LS} c={1} text="y = x − 1" o={ease(f, ye, 10)} />
      </Stage>
      <Card x={RX} y={200} w={1000} start={ye} color={VIO} size={56}>Never below y = x − 1</Card>
      <Card x={RX} y={380} w={1000} start={tf} color={VIO} size={56}>Touching is fine. How many paths?</Card>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Lattice L={LS} c={1} />
    </Stage>
    <Card x={720} y={200} w={690} start={-30} color={VIO} size={52}>
      From (0, 0) to (5, 5), never below y = x − 1. Touching is fine. How many paths?
    </Card>
    <Countdown scene={scene} seconds={5} x={1650} y={540} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const [s1, s2, s3, s4, s5] = [s(1), s(2), s(3), s(4), s(5)];
  const t252 = cue(scene, 0, 'two hundred fifty two');
  const dashAt = cue(scene, 1, 'dashed line');
  const old = cue(scene, 1, 'old line');
  const [two1, pt] = cues(scene, 2, ['two right', 'seven three']);
  const [ten, t120] = cues(scene, 4, ['ten times', 'one hundred twenty']);
  const fl = cue(scene, 3, 'which three');
  const t132 = cue(scene, 6, 'one hundred thirty two');
  const end = lineEnd(scene, 6);
  const wide = ease(f, s2, 14);
  const word = Array.from({ length: 10 }, (_, k) => (k >= 7 && f >= fl + 6 + (k - 7) * 7 ? 'U' : 'R')).join('');
  return (
    <>
      <Stage>
        <Lattice L={LW} c={1} xMax={7} xo={0.3 * wide} />
        <WallLbl L={LW} c={1} text="y = x − 1" />
        <Dashed L={LW} d={2} xEnd={7} prog={ease(f, dashAt, 40)} />
        <Arr p={px(LW, 5, 5)} q={px(LW, 7, 3)} color={GREY} gap={8} dash="3 14" w={8} o={ease(f, two1 - 10, 8)} prog={ease(f, two1 - 10, 30)} />
        <Ring L={LW} p={[6, 4]} color={VIO} r={26} o={win(f, two1 + 20, s3)} />
        <PLbl L={LW} p={[7, 3]} text="(7, 3)" dy={54} anchor="middle" color={VIO} o={ease(f, pt, 10)} />
      </Stage>
      <BoxRow x={RW} y={150} start={s(0, 0.05)} vals={['252', '120', '132']} at={[t252, t120, t132]} win={t132} />
      <Chip x={RW} y={390} start={old} end={s2} color={VIO} size={52}>our old line y = x − 2</Chip>
      <Txt x={RW} y={400} start={two1} end={s3} size={52} color={VIO}>
        corner: 2 right, 2 down
      </Txt>
      <FB x={0} y={0} start={s3} end={s4}>
        <Steps x={RW} y={380} word={word} show={Array.from({ length: 10 }, (_, k) => s3 + k * 3)} hi={[7, 8, 9]} hiAt={fl + 6} size={64} />
      </FB>
      <Txt x={RW} y={490} start={s3} end={s4} size={50} w={900} wrap>pick 3 of the 10 steps to go up</Txt>
      <FillSeq
        x={RW}
        y={400}
        items={[
          { tex: '\\dfrac{10 \\times 9 \\times 8}{3 \\times 2 \\times 1} = {\\color{#7b61ff}?}', start: ten },
          { tex: '\\dfrac{10 \\times 9 \\times 8}{3 \\times 2 \\times 1} = 120', start: t120 },
        ]}
        end={s5}
        size={64}
      />
      <FillSeq x={RW} y={400} items={[{ tex: '252 - 120 = {\\color{#7b61ff}?}', start: s5 }, { tex: '252 - 120 = {\\color{#21c45d}132}', start: t132 }]} end={INF} size={84} />
      <Confetti x={1690} y={680} start={end} seed={29} />
      <Answer x={1690} y={680} value="132" start={end} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const MiniCard: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, height: 690, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', borderTop: `14px solid ${color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
const M1: Lt = { X0: 70, Y0: 300, u: 130 };
const M2: Lt = { X0: 50, Y0: 330, u: 60 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pa = cue(scene, 0, 'each point');
  const pb = cue(scene, 1, 'flip');
  const bz = cue(scene, 0, 'blocked');
  return (
    <>
      <MiniCard x={90} y={140} start={s(0, 0)} color={GRN}>
        <svg width={560} height={380} viewBox="0 0 560 380">
          <Lattice L={M1} w={3} h={2} n={3} c={2} wallW={7} />
          <Badge L={M1} p={[3, 0]} v={0} at={bz} color={GREY} bg="#eef0f5" size={52} />
          <Badge L={M1} p={[2, 1]} v="?" at={pa} color={VIO} ring={VIO} size={52} />
          <Arr p={px(M1, 1, 1)} q={px(M1, 2, 1)} color={VIO} gap={44} w={8} o={ease(f, pa + 30, 8)} />
          <Arr p={px(M1, 2, 0)} q={px(M1, 2, 1)} color={BLU} gap={44} w={8} o={ease(f, pa + 44, 8)} />
        </svg>
        <div style={{ marginTop: 6, fontSize: 60 }}>
          <Tex tex="\text{left} + \text{below}" size={64} />
        </div>
        <div style={{ marginTop: 14, fontSize: 56, fontWeight: 900, color: GRN, lineHeight: 1.2 }}>Blocked points get 0</div>
      </MiniCard>
      <MiniCard x={1010} y={140} start={s(1, 0)} color={VIO}>
        <svg width={720} height={340} viewBox="0 0 560 340" style={{ marginLeft: -10 }}>
          <Lattice L={M2} xMax={8} wallW={6} />
          <Dashed L={M2} prog={ease(f, pb + 10, 30)} xEnd={8} w={5} />
          <PathL L={M2} pts={BAD} color={RED} w={9} o={ease(f, pb + 20, 10)} />
          <PathL L={M2} pts={TAIL.map(mirD3)} color={VIO} w={9} o={ease(f, pb + 60, 14)} />
        </svg>
        <div style={{ marginTop: 14, fontSize: 52, fontWeight: 900, color: VIO, lineHeight: 1.25 }}>all − twins: flip at the first touch of the dashed line</div>
      </MiniCard>
      <SignOff start={s(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': SolRule,
  'sol1-fill': SolFill,
  'sol2-all': SolAll,
  'sol2-flip': SolFlip,
  'sol2-count': SolCount,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the lattice, the wall, the shaded corner, a green path that touches the wall. No numbers, no answer.
const LT: Lt = { X0: 60, Y0: 560, u: 100 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Don't", 'cross the', <span key="l" style={{ color: RED }}>line!</span>]}>
    <svg viewBox="0 0 600 640" style={{ width: '100%', height: '100%' }}>
      <Lattice L={LT} wallW={12} />
      <PathL L={LT} pts={GOOD1} color={GRN} w={12} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void OK;
