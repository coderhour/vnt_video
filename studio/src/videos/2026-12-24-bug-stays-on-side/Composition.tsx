import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';
import { BLU, CHIME, Card, Chip, ChoiceRow, Eq, FB, GREY, GRN, QCard, RED, SLUG, Steps, TICK, Tick, TexRow, Txt, VIO, bump, cue, cues, lineEnd, type Pt } from './bits';
import { Arr, BAD, Badge, Bug, Dashed, Lattice, PLbl, PathL, Ring, TAIL, TWIN, TWIN_TAIL, mirDash, mirDiag, px, wordPts, type Lt } from './lat';
import { BoxRow, Glyph, Tbl, ZEROS } from './parts';

export { SLUG };

const LS: Lt = { X0: 150, Y0: 760, u: 100 }; // the 5 x 5 lattice (y up)
const LP: Lt = { X0: 150, Y0: 768, u: 74 }; // smaller, on the pause card
const LV: Lt = { X0: 150, Y0: 700, u: 100 }; // the 6 x 3 variant
const RX = 840; // right panel
const RV = 930; // right panel of the variant
const EXTRA = { xMax: 4, yMax: 6, o: 0.3 };
const OFF = { text: 'off limits', o: 1 };
const win = (f: number, a: number, b: number) => ease(f, a, 10) * fadeTo(f, b, 0, 10);
const STAIR = wordPts('RURURURURU');
const BOTTOM = wordPts('RRRRRUUUUU');

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [bug, line, rule, how] = cues(scene, 0, ['one bug', 'one line', 'one rule', 'how many']);
  const dg = bump(f, line, 34);
  const sh = bump(f, rule, 34);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} shade={1 + 1.2 * sh} diagW={6 + 10 * dg} />
        <Bug L={LS} pts={[[0, 0]]} k={1.25 + 0.3 * bump(f, bug, 26)} />
        <Badge L={LS} p={[5, 5]} v="?" at={how} color={VIO} size={56} ring={VIO} />
      </Stage>
      <Txt x={RX + 40} y={250} start={bug - 10} size={92}>One bug.</Txt>
      <Txt x={RX + 40} y={370} start={line} size={92} color={GRN}>One line.</Txt>
      <Txt x={RX + 40} y={490} start={rule} size={92} color={C.muted}>One rule.</Txt>
      <Txt x={RX + 40} y={630} start={how} size={92} color={VIO}>How many ways?</Txt>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [c0, c1, r, u] = cues(scene, 1, ['zero zero', 'five five', 'one unit right', 'one unit up']);
  const [touch, line, yx, never] = cues(scene, 2, ['may touch', 'diagonal line', 'y equals x', 'never allowed']);
  const [how, a, b, c, d, e] = cues(scene, 3, ['how many', 'fourteen', 'forty-two', 'one hundred twenty-six', 'one hundred thirty-two', 'two hundred fifty-two']);
  const dg = bump(f, line, 30);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} ticks={ease(f, 6, 20)} shade={1 + 1.2 * bump(f, never, 36)} diagW={6 + 8 * dg} yx={ease(f, yx, 12)} off={{ ...OFF, o: ease(f, never, 12) }} />
        <Ring L={LS} p={[0, 0]} r={42 + 8 * bump(f, c0, 24)} o={bump(f, c0, 40)} />
        <Ring L={LS} p={[5, 5]} r={34 + 8 * bump(f, c1, 24)} o={bump(f, c1, 40)} />
        <Arr p={px(LS, 0, 0)} q={px(LS, 1, 0)} color={BLU} gap={8} w={11} o={win(f, r, touch)} prog={ease(f, r, 16)} />
        <Arr p={px(LS, 0, 0)} q={px(LS, 0, 1)} color={C.amber} gap={8} w={11} o={win(f, u, touch)} prog={ease(f, u, 16)} />
        <Bug L={LS} pts={wordPts('RU')} prog={ease(f, touch, 40)} />
      </Stage>
      <QCard x={RX} y={130} w={1020} m={[c0, r, never, touch, how]} />
      <ChoiceRow x={RX} y={640} pulseAt={[a, b, c, d, e]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [ten, five, up] = cues(scene, 0, ['ten steps', 'five to the right', 'five up']);
  const show = Array.from({ length: 10 }, (_, k) => (k < 5 ? five + k * 6 : up + (k - 5) * 5));
  const [stair, counts, bot] = cues(scene, 1, ['this staircase', 'it counts', 'along the bottom']);
  const swap = bot - 8;
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} ticks={1} yx={1} off={OFF} />
        <PathL L={LS} pts={STAIR} prog={ease(f, stair, 70)} />
        <PathL L={LS} pts={BOTTOM} prog={ease(f, bot, 66)} />
        <Bug L={LS} pts={STAIR} prog={ease(f, stair, 70)} o={f < swap ? 1 : 0} />
        <Bug L={LS} pts={BOTTOM} prog={ease(f, bot, 66)} o={f < swap ? 0 : 1} />
      </Stage>
      <Txt x={RX} y={120} start={ten} size={60}>10 steps</Txt>
      <Steps x={RX} y={196} word="RRRRRUUUUU" show={show} />
      <Txt x={RX} y={280} start={five} size={56} color={BLU}>5 right</Txt>
      <Txt x={RX + 380} y={280} start={up} size={56} color={C.amber}>5 up</Txt>
      <Tick x={RX} y={365} start={counts} />
      <Txt x={RX + 84} y={362} start={counts} size={52}>hugs the line</Txt>
      <Tick x={RX} y={441} start={bot} />
      <Txt x={RX + 84} y={438} start={bot} size={52}>along the bottom, then up</Txt>
      <Card x={RX} y={526} w={1000} start={cue(scene, 2, 'count every')} size={50}>
        Count the paths that stay on or below y = x
      </Card>
      <ChoiceRow x={RX} y={722} />
    </>
  );
};

// ---------- pause 1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Lattice L={LP} w={5} h={5} ticks={1} yx={1} off={OFF} />
      <Bug L={LP} pts={[[0, 0]]} />
    </Stage>
    <QCard x={60} y={124} w={1800} start={-30} />
    <ChoiceRow x={750} y={480} start={-30} size={56} wrapW={640} />
    <Countdown scene={scene} seconds={5} x={1650} y={604} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [num, reach] = cues(scene, 0, ['number at every', 'how many']);
  const [left, below] = cues(scene, 1, ['from the left', 'from below']);
  const [gone, zeros] = cues(scene, 3, ['points above', 'they get']);
  const ones = cue(scene, 4, 'all ones');
  const [diag, nb, so, copy] = cues(scene, 5, ['on the diagonal', 'left neighbor', 'a diagonal point', 'copies the number']);
  const flash = bump(f, nb, 40);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} ticks={1} />
        <PathL L={LS} pts={wordPts('RRRRR')} prog={ease(f, ones, 60)} w={10} />
        <Tbl L={LS} at={(x, y) => { const i = ZEROS.findIndex((z) => z[0] === x && z[1] === y); return y === 0 ? ones + x * 9 : i >= 0 ? zeros + i * 2 : undefined; }} />
        <g opacity={fadeTo(f, gone, 0, 10)}>
          <Badge L={LS} p={[3, 1]} v="?" at={num} color={VIO} ring={VIO} />
          <Arr p={px(LS, 2, 1)} q={px(LS, 3, 1)} color={VIO} o={ease(f, left, 10)} prog={ease(f, left, 16)} gap={34} w={10} />
          <Arr p={px(LS, 3, 0)} q={px(LS, 3, 1)} color={BLU} o={ease(f, below, 10)} prog={ease(f, below, 16)} gap={34} w={10} />
        </g>
        <Ring L={LS} p={[2, 2]} r={28} o={ease(f, diag, 10)} />
        <Ring L={LS} p={[1, 2]} color={RED} r={44 + 8 * flash} o={flash} />
        <Arr p={px(LS, 2, 1)} q={px(LS, 2, 2)} color={BLU} o={ease(f, copy, 10)} prog={ease(f, copy, 16)} gap={34} w={10} />
      </Stage>
      <Txt x={RX} y={170} start={reach} size={52} w={1000} wrap>
        number = how many good paths reach this point
      </Txt>
      <Txt x={RX} y={350} start={left} end={gone} size={52} color={VIO}>
        <Glyph k="r" color={VIO} /> from the left
      </Txt>
      <Txt x={RX} y={430} start={below} end={gone} size={52} color={BLU}>
        <Glyph k="u" color={BLU} /> from below
      </Txt>
      <Txt x={RX} y={390} start={zeros} size={52} color={C.muted}>above the line: 0</Txt>
      <FB x={RX} y={520} start={cue(scene, 2, 'number on its left')}>
        <div style={{ background: C.card, borderRadius: 26, padding: '12px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', borderLeft: `14px solid ${GRN}` }}>
          <Tex tex="\text{point} = {\color{#7b61ff}\text{left}} + {\color{#3c83f6}\text{below}}" size={64} />
        </div>
      </FB>
      <Txt x={RX} y={700} start={so} size={50} color={GRN}>
        on the diagonal: copy the number below
      </Txt>
    </>
  );
};

/** Up arrow of a "copy the number below" step on the diagonal. */
const Copy: React.FC<{ L: Lt; n: number; t: number }> = ({ L, n, t }) => {
  const f = useCurrentFrame();
  return <Arr p={px(L, n, n - 1)} q={px(L, n, n)} color={GRN} gap={34} w={9} o={win(f, t, t + 40)} prog={ease(f, t, 12)} />;
};

const SolFill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = cues(scene, 0, ['copies one', 'one plus one', 'is two', 'three', 'four', 'five']);
  const r2 = cues(scene, 1, ['copy the two', 'two plus three', 'is five', 'five plus four', 'is nine', 'nine plus five', 'is fourteen']);
  const r3 = cues(scene, 2, ['copy the five', 'five plus nine', 'is fourteen', 'fourteen plus fourteen', 'is twenty-eight']);
  const r4 = cues(scene, 3, ['copy the fourteen', 'fourteen plus twenty-eight', 'twenty-eight']);
  const [top, that, nb] = cues(scene, 4, ['top corner', 'copies that sum', 'left neighbor']);
  const [reveal, choice] = cues(scene, 5, ['forty-two', 'choice b']);
  const end = lineEnd(scene, 5);
  const A: Record<string, number> = {
    '1,1': r1[0], '2,1': r1[2], '3,1': r1[3], '4,1': r1[4], '5,1': r1[5],
    '2,2': r2[0], '3,2': r2[2], '4,2': r2[4], '5,2': r2[6],
    '3,3': r3[0], '4,3': r3[2], '5,3': r3[4],
    '4,4': r4[0], '5,4': reveal, '5,5': reveal,
  };
  const L = (i: number) => scene.lines[i].from;
  const flash = bump(f, nb, 44);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} ticks={1} />
        <Tbl L={LS} at={(x, y) => (y > x || y === 0 ? -99 : A[`${x},${y}`])} glow={(x, y) => (x === 5 && y >= 4 && f >= reveal ? 1 : 0)} />
        <Badge L={LS} p={[5, 4]} dx={75} v="14 + 28" at={r4[2]} color={VIO} ring={VIO} o={fadeTo(f, reveal, 0, 4)} />
        <Badge L={LS} p={[5, 5]} v="?" at={that} color={VIO} ring={VIO} o={fadeTo(f, reveal, 0, 4)} />
        <Ring L={LS} p={[5, 5]} r={42} o={win(f, top, that)} />
        <Ring L={LS} p={[4, 5]} color={RED} r={44 + 8 * flash} o={flash} />
        {[r1[0], r2[0], r3[0], r4[0]].map((t, i) => <Copy key={i} L={LS} n={i + 1} t={t} />)}
        <Arr p={px(LS, 5, 4)} q={px(LS, 5, 5)} color={GRN} gap={34} w={9} o={ease(f, that, 6)} prog={ease(f, that, 12)} />
      </Stage>
      <Eq x={RX} y={180} parts={[['\\text{copy } 1', r1[0]]]} end={r1[1]} />
      <Eq x={RX} y={180} parts={[['1 + 1', r1[1]], ['= 2', r1[2]]]} end={r1[3]} />
      <Eq x={RX} y={180} parts={[['2 + 1 = 3', r1[3]]]} end={r1[4]} />
      <Eq x={RX} y={180} parts={[['3 + 1 = 4', r1[4]]]} end={r1[5]} />
      <Eq x={RX} y={180} parts={[['4 + 1 = 5', r1[5]]]} end={L(1)} />
      <Eq x={RX} y={180} parts={[['\\text{copy } 2', r2[0]]]} end={r2[1]} />
      <Eq x={RX} y={180} parts={[['2 + 3', r2[1]], ['= 5', r2[2]]]} end={r2[3]} />
      <Eq x={RX} y={180} parts={[['5 + 4', r2[3]], ['= 9', r2[4]]]} end={r2[5]} />
      <Eq x={RX} y={180} parts={[['9 + 5', r2[5]], ['= 14', r2[6]]]} end={L(2)} />
      <Eq x={RX} y={180} parts={[['\\text{copy } 5', r3[0]]]} end={r3[1]} />
      <Eq x={RX} y={180} parts={[['5 + 9', r3[1]], ['= 14', r3[2]]]} end={r3[3]} />
      <Eq x={RX} y={180} parts={[['14 + 14', r3[3]], ['= 28', r3[4]]]} end={L(3)} />
      <Eq x={RX} y={180} parts={[['\\text{copy } 14', r4[0]]]} end={r4[1]} />
      <Eq x={RX} y={180} parts={[['14', r4[1]], ['+\\ 28', r4[2]], ['= 42', reveal]]} />
      <Txt x={RX + 40} y={440} start={that} end={reveal} size={52} color={GRN}>
        <Glyph k="u" color={GRN} /> copy the number below
      </Txt>
      <ChoiceRow x={RX} y={640} start={top} ok={choice} />
      <Confetti x={1650} y={430} start={end} seed={11} />
      <Answer x={1650} y={430} value="42" start={end} chime={CHIME} />
    </>
  );
};

// ---------- solution 2 ----------
const TOP5 = '10 \\times 9 \\times 8 \\times 7 \\times 6';
const F252 = `\\dfrac{${TOP5}}{5 \\times 4 \\times 3 \\times 2 \\times 1}`;
const F210 = '\\dfrac{10 \\times 9 \\times 8 \\times 7}{4 \\times 3 \\times 2 \\times 1}';

const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flipIdx = [1, 2, 5, 7, 8];
  const box = cue(scene, 0, 'count all');
  const [any, five, up] = cues(scene, 1, ['with no rule', 'which five', 'go up']);
  const word = Array.from({ length: 10 }, (_, k) => (flipIdx.includes(k) && f >= five + flipIdx.indexOf(k) * 7 ? 'U' : 'R')).join('');
  const [t10, t9, t6] = cues(scene, 2, ['ten choices', 'nine for', 'down to six']);
  const [div, t252] = cues(scene, 3, ['divide by', 'two hundred fifty-two']);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} extra={EXTRA} />
        <Bug L={LS} pts={[[0, 0]]} />
      </Stage>
      <BoxRow y={170} start={box} vals={['252', '', '']} at={[t252, undefined, undefined]} />
      <FB x={0} y={0} start={any} end={t10}>
        <Steps x={RX} y={400} word={word} show={Array.from({ length: 10 }, (_, k) => any + k * 3)} hi={flipIdx} hiAt={five + 28} />
      </FB>
      <Txt x={RX} y={520} start={up} end={t10} size={56}>
        pick 5 of the 10 steps to go up
      </Txt>
      <Eq x={RX} y={430} parts={[['10', t10], ['\\times\\ 9', t9], ['\\times\\ 8 \\times 7 \\times 6', t6]]} end={div} size={68} />
      <Eq x={RX} y={420} parts={[[F252, div], ['= 252', t252]]} size={68} />
    </>
  );
};

const SolFlip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [s1, s2, , s4, s5] = [1, 2, 3, 4, 5].map((i) => scene.lines[i].from);
  const [hiAt, dashAt] = cues(scene, 0, ['first bad step', 'dashed line']);
  const [flip, swap] = cues(scene, 1, ['flip the rest', 'rights become']);
  const [mir, left, up] = cues(scene, 2, ['mirror image', 'one left', 'one up']);
  const [p46, twin] = cues(scene, 3, ['four six', 'twin ending']);
  const [every, starts, ends] = cues(scene, 4, ['every path', 'starts below', 'ends above']);
  const [must, backAt, pair] = cues(scene, 5, ['must touch', 'flip it back', 'pair up']);
  const redP = ease(f, 6, Math.max(40, hiAt - 10));
  const tailP = ease(f, flip, 90);
  const newP = ease(f, every, ends + 14 - every);
  const backP = ease(f, backAt, 70);
  const a = px(LS, 5, 5);
  const b = px(LS, 4, 6);
  const mirP = ease(f, mir, 24);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} extra={EXTRA} />
        <Dashed L={LS} prog={ease(f, dashAt, 40)} />
        {/* phase 1: the bad path, then its tail ghosts */}
        <PathL L={LS} pts={BAD} prog={redP} color={RED} o={f < s1 ? 1 : 0} hi={bump(f, hiAt, 40)} />
        <PathL L={LS} pts={BAD.slice(0, 4)} color={RED} o={f >= s1 ? fadeTo(f, s4, 0, 10) : 0} />
        <PathL L={LS} pts={TAIL} color={RED} o={f >= s1 && f < s4 ? fadeTo(f, flip, 0.25, 14) : 0} />
        <PathL L={LS} pts={TWIN_TAIL} prog={tailP} color={VIO} o={fadeTo(f, s4, 0, 10)} />
        {/* mirror image of the corner */}
        <g opacity={win(f, mir, s4)}>
          <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * mirP} y2={a[1] + (b[1] - a[1]) * mirP} stroke={GREY} strokeWidth={7} strokeDasharray="2 14" strokeLinecap="round" />
          <Arr p={px(LS, 5, 5)} q={px(LS, 4, 5)} color={BLU} gap={6} head={18} o={ease(f, left, 8)} prog={ease(f, left, 14)} w={8} />
          <Arr p={px(LS, 4, 5)} q={px(LS, 4, 6)} color={BLU} gap={6} head={18} o={ease(f, up, 8)} prog={ease(f, up, 14)} w={8} />
        </g>
        {/* phase 2: the fresh path to (4, 6) and the flip back */}
        <PathL L={LS} pts={TWIN} prog={newP} color={VIO} o={f >= s4 && f < s5 ? 1 : 0} />
        <PathL L={LS} pts={TWIN.slice(0, 4)} color={VIO} o={f >= s5 ? 1 : 0} />
        <PathL L={LS} pts={TWIN.slice(3)} color={VIO} o={f >= s5 ? fadeTo(f, backAt, 0.2, 14) : 0} />
        <PathL L={LS} pts={TWIN.slice(3).map(mirDash)} prog={backP} color={RED} o={f >= s5 ? 1 : 0} />
        <Ring L={LS} p={[1, 2]} color={VIO} o={Math.min(1, win(f, dashAt + 20, s2) + win(f, must, 1e6))} r={34} />
        <Ring L={LS} p={[0, 0]} o={win(f, starts, s5)} r={40} />
        <Ring L={LS} p={[4, 6]} o={win(f, ends, s5)} r={34} />
        <PLbl L={LS} p={[4, 6]} text="(4, 6)" dx={46} dy={-8} color={VIO} o={ease(f, p46, 10)} />
        <PLbl L={LS} p={[5, 5]} text="(5, 5)" dx={30} dy={0} color={RED} o={ease(f, backAt, 10)} />
        <Bug L={LS} pts={BAD} prog={redP} o={fadeTo(f, s1, 0, 8)} />
        <Bug L={LS} pts={TWIN} prog={newP} o={f >= s4 ? win(f, every - 10, s5) : 0} />
      </Stage>
      <Chip x={RX} y={230} start={dashAt + 20} end={s1} color={VIO} size={56}>first touch</Chip>
      <Txt x={RX} y={220} start={flip} end={s2} size={64} color={VIO}>flip the rest</Txt>
      <FB x={RX} y={340} start={swap} end={s2}>
        <span style={{ fontSize: 64, fontWeight: 900, whiteSpace: 'pre' }}>
          <span style={{ color: BLU }}>R</span> <Glyph k="r" color={C.ink} /> <span style={{ color: C.amber }}>U</span>
          <span style={{ fontSize: 50, color: C.muted }}>{'    and    '}</span>
          <span style={{ color: C.amber }}>U</span> <Glyph k="r" color={C.ink} /> <span style={{ color: BLU }}>R</span>
        </span>
      </FB>
      <Txt x={RX} y={200} start={mir} end={s4} size={72} color={VIO}>mirror image</Txt>
      <Txt x={RX} y={320} start={left} end={s4} size={60} color={BLU}><Glyph k="l" color={BLU} /> 1 left</Txt>
      <Txt x={RX} y={410} start={up} end={s4} size={60} color={BLU}><Glyph k="u" color={BLU} /> 1 up</Txt>
      <Chip x={RX} y={530} start={twin} end={s4} color={VIO} solid size={60}>twin</Chip>
      <Txt x={RX} y={230} start={starts} end={s5} size={56} color={GRN}>starts below the dashed line</Txt>
      <Txt x={RX} y={340} start={ends} end={s5} size={56} color={VIO}>ends above it</Txt>
      <Chip x={RX} y={230} start={must} end={backAt} color={VIO} size={56}>must touch</Chip>
      <FB x={RX} y={230} start={backAt + 10}>
        <span style={{ fontSize: 56, fontWeight: 900 }}>
          <span style={{ color: RED }}>bad path</span> <Glyph k="lr" color={C.ink} /> <span style={{ color: VIO }}>path to (4, 6)</span>
        </span>
      </FB>
      <Txt x={RX} y={400} start={pair} size={110} color={GRN}>pair up!</Txt>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const s3 = scene.lines[3].from;
  const [to, four] = cues(scene, 0, ['count the paths', 'which four']);
  const [ten, r210] = cues(scene, 1, ['ten times', 'two hundred ten']);
  const [t252, minus, r42, same] = cues(scene, 2, ['two hundred fifty-two', 'minus two hundred', 'forty-two', 'same answer']);
  const [when, huge] = cues(scene, 3, ['when would', 'huge grid']);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} extra={EXTRA} />
        <Dashed L={LS} prog={1} />
        <PathL L={LS} pts={TWIN} color={VIO} />
        <PLbl L={LS} p={[4, 6]} text="(4, 6)" dx={46} dy={-8} color={VIO} />
      </Stage>
      <BoxRow y={170} start={-30} end={s3} vals={['252', '210', '42']} at={[-99, r210, r42]} win={same} />
      <FB x={0} y={0} start={to} end={ten}>
        <Steps x={RX} y={390} word="RRRRUUUUUU" show={Array.from({ length: 10 }, (_, k) => to + k * 3)} hi={[0, 1, 2, 3]} hiAt={four} />
      </FB>
      <Txt x={RX} y={510} start={four} end={ten} size={56}>
        pick 4 of the 10 steps to go right
      </Txt>
      <Eq x={RX} y={410} parts={[[F210, ten], ['= 210', r210]]} end={t252} size={72} />
      <Eq x={RX} y={420} parts={[['252', t252], ['-\\ 210', minus], ['= 42', r42]]} end={s3} size={84} />
      <Tick x={RX} y={580} start={same} end={s3} />
      <Txt x={RX + 84} y={574} start={same} end={s3} size={56} color={GRN}>Same answer!</Txt>
      <Chip x={RX} y={260} start={when} color={GRN} size={54}>Solution 1: counting table</Chip>
      <Chip x={RX} y={380} start={when + 20} color={VIO} size={54}>Solution 2: all − bad (mirror)</Chip>
      <Txt x={RX} y={540} start={huge} size={60}>
        huge grid? use the mirror
      </Txt>
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ start: number; end?: number; letter: string; n: string; nAt: number }> = ({ start, end, letter, n, nAt }) => {
  const f = useCurrentFrame();
  return (
    <FB x={RX} y={160} start={start} end={end}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <svg width={72} height={72} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={RED} />
          <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 72, fontWeight: 900, color: RED }}>
          Choice {letter}: <span style={{ opacity: ease(f, nAt, 8) }}>{n}</span>
        </span>
      </div>
    </FB>
  );
};

const GOOD = wordPts('RRURUURRUU');
const CROSS = wordPts('UURRRRURUU');

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [s1, s2, s3, s4] = [1, 2, 3, 4].map((i) => scene.lines[i].from);
  const [a14, a44, aStop] = cues(scene, 0, ['fourteen', 'number at', 'stopped one']);
  const [d132, d66, dFar] = cues(scene, 1, ['one hundred thirty-two', 'number at', 'went one']);
  const [c126, half, sym, c42] = cues(scene, 2, ['one hundred twenty-six', 'half of', 'by symmetry', 'forty-two paths']);
  const [t252, m1, m2, t168, cross, not] = cues(scene, 3, ['two hundred fifty-two', 'minus', 'minus', 'one hundred sixty-eight', 'cross the line', 'so it\'s']);
  const [e252, ign, all] = cues(scene, 4, ['two hundred fifty-two', 'ignore the', 'count every']);
  const grow = win(f, s1 + 6, s2);
  const shade = fadeTo(f, ign, 0, 14);
  const strike = ease(f, not, 14);
  return (
    <>
      <Stage>
        {grow > 0 && (
          <g opacity={0.45 * grow}>
            <Lattice L={LS} w={6} h={6} shade={0} dim={0} />
          </g>
        )}
        <Lattice L={LS} w={5} h={5} ticks={1} shade={shade} dim={shade} diag={1} />
        <PathL L={LS} pts={GOOD} prog={ease(f, half, 50)} color={GRN} o={win(f, half, s3)} />
        <PathL L={LS} pts={GOOD.map(mirDiag)} prog={ease(f, sym, 60)} color={VIO} o={win(f, sym, s3)} />
        <PathL L={LS} pts={CROSS} prog={ease(f, t168, 70)} color={RED} o={win(f, t168, s4)} />
        <PathL L={LS} pts={BAD} prog={ease(f, all, 60)} color={RED} o={ease(f, all, 6)} />
        <Tbl L={LS} at={() => -99} o={() => fadeTo(f, s2, 0, 12)} ring={(x, y) => (x === 4 && y === 4 && f >= a44 && f < s1 ? RED : x === 5 && y === 5 && f < s2 ? GRN : undefined)} />
        <Badge L={LS} p={[6, 6]} v={132} at={d132} color={RED} ring={RED} o={fadeTo(f, s2, 0, 10)} />
        <Bug L={LS} pts={CROSS} prog={ease(f, t168, 70)} o={win(f, t168, s4)} />
        <Bug L={LS} pts={BAD} prog={ease(f, all, 60)} o={ease(f, all, 6)} />
      </Stage>
      <Head start={0} end={s1} letter="A" n="14" nAt={a14} />
      <Txt x={RX} y={290} start={a44} end={s1} size={56}>the number at (4, 4)</Txt>
      <Txt x={RX} y={390} start={aStop} end={s1} size={56} color={RED}>stopped one point too soon</Txt>

      <Head start={s1} end={s2} letter="D" n="132" nAt={d132} />
      <Txt x={RX} y={290} start={d66} end={s2} size={56}>the number at (6, 6)</Txt>
      <Txt x={RX} y={390} start={dFar} end={s2} size={56} color={RED}>one point too far</Txt>

      <Head start={s2} end={s4} letter="C" n="126" nAt={c126} />
      <TexRow x={RX} y={280} tex="252 \div 2 = 126" start={half} size={68} end={s3} />
      <Txt x={RX} y={400} start={c42} end={s3} size={56} color={GRN}>42 stay on or below</Txt>
      <Txt x={RX} y={490} start={c42 + 16} end={s3} size={56} color={VIO}>42 stay on or above</Txt>
      <FB x={RX} y={285} start={s3 + 8} end={s4}>
        <span style={{ position: 'relative', fontSize: 56, fontWeight: 800 }}>
          half of all paths are good?
          <span style={{ position: 'absolute', left: -8, top: '50%', height: 8, width: `calc(${strike * 100}% + ${16 * strike}px)`, background: RED, borderRadius: 4 }} />
        </span>
      </FB>
      <Eq x={RX} y={410} parts={[['252', t252], ['-\\ 42', m1], ['-\\ 42', m2], ['= 168', t168]]} end={s4} size={72} />
      <Txt x={RX} y={540} start={cross} end={s4} size={56} color={RED}>168 paths cross the line</Txt>

      <Head start={s4} letter="E" n="252" nAt={e252} />
      <Txt x={RX} y={290} start={ign} size={56} color={RED}>ignored the line</Txt>
      <Txt x={RX} y={400} start={all} size={64}>all paths = 252</Txt>
    </>
  );
};

// ---------- variant ----------
const VOFF = { text: 'off limits', o: 1, p: [0.85, 2.5] as Pt };
const VarGrid: React.FC<{ endAt: number }> = ({ endAt }) => {
  const f = useCurrentFrame();
  const b = bump(f, endAt, 40);
  return (
    <Stage>
      <Lattice L={LV} w={6} h={3} ticks={1} off={VOFF} />
      <Ring L={LV} p={[6, 3]} r={32 + 8 * b} o={ease(f, endAt, 10)} />
      <PLbl L={LV} p={[6, 3]} text="(6, 3)" dy={-72} anchor="middle" color={GRN} o={ease(f, endAt, 10)} />
      <PLbl L={LV} p={[3, 3]} text="y = x" dy={-40} anchor="middle" color={GRN} />
      <Bug L={LV} pts={[[0, 0]]} />
    </Stage>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const [rule, six, three, how] = cues(scene, 0, ['same rule', 'six to the right', 'three up', 'how many']);
  return (
    <>
      <VarGrid endAt={three} />
      <Card x={RV} y={220} w={930} start={rule} color={VIO} size={60}>
        Same rule: never above y = x
      </Card>
      <Txt x={RV} y={400} start={six} size={64} color={BLU}><Glyph k="r" color={BLU} /> 6 right</Txt>
      <Txt x={RV + 400} y={400} start={three} size={64} color={C.amber}><Glyph k="u" color={C.amber} /> 3 up</Txt>
      <Txt x={RV} y={540} start={how} size={72} color={VIO}>How many paths?</Txt>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarGrid endAt={-99} />
    <Card x={RV} y={230} w={470} start={-30} color={VIO} size={50}>
      From (0, 0) to (6, 3): 6 right, 3 up. Never above y = x. How many paths?
    </Card>
    <Countdown scene={scene} seconds={5} x={1650} y={540} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const [table, ones, , two, three, four, five, six] = cues(scene, 0, ['the table', 'all ones', 'goes one', 'two', 'three', 'four', 'five', 'six']);
  const g1 = cue(scene, 0, 'goes one', 8);
  const r2 = cues(scene, 1, ['copy the two', 'then five', 'then nine', 'then fourteen', 'fourteen plus six', 'is twenty']);
  const r3 = cues(scene, 2, ['copy the five', 'five plus nine', 'is fourteen', 'fourteen plus fourteen', 'is twenty-eight']);
  const [q28, q20] = cues(scene, 3, ['twenty-eight', 'plus twenty']);
  const reveal = cue(scene, 4, 'forty-eight');
  const end = lineEnd(scene, 4);
  const A: Record<string, number> = {
    '1,1': g1, '2,1': two, '3,1': three, '4,1': four, '5,1': five, '6,1': six,
    '2,2': r2[0], '3,2': r2[1] + 8, '4,2': r2[2] + 4, '5,2': r2[3] + 6, '6,2': r2[5],
    '3,3': r3[0], '4,3': r3[2], '5,3': r3[4], '6,3': reveal,
  };
  return (
    <>
      <Stage>
        <Lattice L={LV} w={6} h={3} ticks={1} />
        <PLbl L={LV} p={[6, 3]} text="(6, 3)" dy={-72} anchor="middle" color={GRN} />
        <Ring L={LV} p={[6, 3]} r={34} o={fadeTo(f, q20, 0, 6)} />
        <Tbl L={LV} w={6} h={3} at={(x, y) => (y > x ? table + y * 4 : y === 0 ? ones + x * 6 : A[`${x},${y}`])} glow={(x, y) => (x === 6 && y === 3 && f >= reveal ? 1 : 0)} />
        <Badge L={LV} p={[6, 3]} dx={62} v="28 + 20" at={q20} color={VIO} ring={VIO} o={fadeTo(f, reveal, 0, 4)} />
        {[g1, r2[0], r3[0]].map((t, i) => <Copy key={i} L={LV} n={i + 1} t={t} />)}
      </Stage>
      <FB x={RV} y={180} start={table} end={L(1)}>
        <Tex tex="\text{point} = {\color{#7b61ff}\text{left}} + {\color{#3c83f6}\text{below}}" size={64} />
      </FB>
      <Eq x={RV} y={180} parts={[['\\text{copy } 2', r2[0]]]} end={r2[1]} />
      <Eq x={RV} y={180} parts={[['2 + 3 = 5', r2[1] + 8]]} end={r2[2] + 4} />
      <Eq x={RV} y={180} parts={[['5 + 4 = 9', r2[2] + 4]]} end={r2[3] + 6} />
      <Eq x={RV} y={180} parts={[['9 + 5 = 14', r2[3] + 6]]} end={r2[4]} />
      <Eq x={RV} y={180} parts={[['14 + 6', r2[4]], ['= 20', r2[5]]]} end={L(2)} />
      <Eq x={RV} y={180} parts={[['\\text{copy } 5', r3[0]]]} end={r3[1]} />
      <Eq x={RV} y={180} parts={[['5 + 9', r3[1]], ['= 14', r3[2]]]} end={r3[3]} />
      <Eq x={RV} y={180} parts={[['14 + 14', r3[3]], ['= 28', r3[4]]]} end={L(3)} />
      <Eq x={RV} y={180} parts={[['28', q28], ['+\\ 20', q20], ['= 48', reveal]]} />
      <Confetti x={1500} y={560} start={end} seed={29} />
      <Answer x={1500} y={560} value="48" start={end} chime={CHIME} />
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
const M1: Lt = { X0: 70, Y0: 250, u: 90 };
const M2: Lt = { X0: 70, Y0: 335, u: 62 };
const MBAD = wordPts('RUURRURU');
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [pa, gets, left, below, blocked, zero] = cues(scene, 0, ['the big idea', 'gets the number', 'its left', 'number below', 'blocked points', 'get zero']);
  const [pb, flip, bad, touch, above, count] = cues(scene, 1, ['for a diagonal', 'flip each', 'bad path', 'first touch', 'line just above', 'count the twins']);
  return (
    <>
      <MiniCard x={90} y={140} start={pa} color={GRN}>
        <svg width={560} height={440} viewBox="0 0 420 330">
          <Lattice L={M1} w={2} h={2} />
          {ZEROS.filter((p) => p[1] <= 2).map((p, i) => (
            <Badge key={i} L={M1} p={p} v={0} at={zero + i * 5} color={GREY} bg="#eef0f5" size={44} />
          ))}
          <Badge L={M1} p={[2, 1]} v="?" at={gets} color={VIO} ring={VIO} size={44} />
          <Arr p={px(M1, 1, 1)} q={px(M1, 2, 1)} color={VIO} gap={34} w={8} o={ease(f, left, 8)} />
          <Arr p={px(M1, 2, 0)} q={px(M1, 2, 1)} color={BLU} gap={34} w={8} o={ease(f, below, 8)} />
        </svg>
        <div style={{ marginTop: 10, opacity: ease(f, below, 10) }}>
          <Tex tex="{\color{#7b61ff}\text{left}} + {\color{#3c83f6}\text{below}}" size={64} />
        </div>
        <div style={{ marginTop: 18, fontSize: 56, fontWeight: 900, color: GRN, lineHeight: 1.2, opacity: ease(f, blocked, 10) }}>Blocked points get 0</div>
      </MiniCard>
      <MiniCard x={1010} y={140} start={pb} color={VIO}>
        <svg width={480} height={411} viewBox="0 0 420 360">
          <Lattice L={M2} w={4} h={4} extra={{ xMax: 3, yMax: 5, o: 0.3 }} />
          <Dashed L={M2} prog={ease(f, touch, 30)} xEnd={3.6} />
          <PathL L={M2} pts={MBAD} color={RED} w={9} o={ease(f, bad, 10)} />
          <PathL L={M2} pts={MBAD.slice(3).map(mirDash)} color={VIO} w={9} o={ease(f, above, 14)} />
        </svg>
        <div style={{ marginTop: 24, fontSize: 56, fontWeight: 900, color: VIO, lineHeight: 1.3 }}>
          <div style={{ opacity: ease(f, flip, 10) }}>Flip at the first touch</div>
          <div style={{ opacity: ease(f, count, 10) }}>Count the twins</div>
        </div>
      </MiniCard>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (poster.jpg): the lattice, the line, the bug on a short path. No numbers, no mirror, no answer.
const LT: Lt = { X0: 45, Y0: 560, u: 94 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Don't", 'Cross', <span key="it" style={{ color: RED }}>It!</span>]}>
    <svg viewBox="0 0 580 620" style={{ width: '100%', height: '100%' }}>
      <Lattice L={LT} w={5} h={5} diagW={12} shade={1.6} />
      <PathL L={LT} pts={wordPts('RRU')} color={GRN} w={16} />
      <Bug L={LT} pts={[[2, 1]]} k={1.7} />
      <Badge L={LT} p={[5, 5]} v="?" at={-99} color={VIO} ring={VIO} size={72} />
    </svg>
  </ThumbFrame>
);
