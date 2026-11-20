import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';
import {
  BLU, CHIME, Card, Chip, ChoiceRow, FB, GREY, GRN, MUTED, OK, QCard, RED, SLUG, Steps, TICK, Tick, TexRow, Txt, VIO, bump, cue, cues, lineEnd, segStart, spread, type Pt,
} from './bits';
import { Arr, BAD, Badge, Dashed, Lattice, PLbl, PathL, Ring, TABLE, TAIL, TWIN, TWIN_TAIL, mirDash, mirDiag, px, wordPts, type Lt } from './lat';
import { BoxRow, Glyph, Tbl, ZEROS } from './parts';

export { SLUG };

const LS: Lt = { X0: 150, Y0: 760, u: 100 }; // the 5 x 5 lattice (y up)
const LV: Lt = { X0: 140, Y0: 800, u: 90 }; // the 6 x 4 variant
const RX = 840; // right panel
const EXTRA = { xMax: 4, yMax: 6, o: 0.3 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cs = cues(scene, 0, ['pokes above', 'secret twin', 'somewhere else'], 0);
  const red = ease(f, 8, Math.max(30, cs[1] - 14));
  const tail = ease(f, cs[1], Math.max(30, cs[2] - cs[1] + 8));
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} extra={EXTRA} />
        <PathL L={LS} pts={BAD} prog={red} color={RED} />
        <PathL L={LS} pts={TWIN_TAIL} prog={tail} color={VIO} />
        <Badge L={LS} p={[4, 6]} v="?" at={cs[2]} color={VIO} size={52} ring={VIO} />
      </Stage>
      <Txt x={RX + 40} y={330} start={cs[1]} size={104} color={VIO} w={980} wrap>
        Secret twin?
      </Txt>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = [cue(scene, 0, 'bottom-left', 4), cue(scene, 1, 'never go above', 0), cue(scene, 1, 'may touch', 0), cue(scene, 2, 'how many', 0)];
  const c0 = cue(scene, 0, 'bottom-left', 0);
  const c1 = cue(scene, 0, 'top-right', 0);
  const dg = bump(f, cue(scene, 1, 'diagonal', 0), 30);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} ticks={ease(f, 6, 20)} shade={1 + 0.7 * dg} diagW={6 + 8 * dg} off={{ text: 'off limits', o: ease(f, cue(scene, 1, 'never go above', 0), 12) }} />
        <Ring L={LS} p={[0, 0]} color={GRN} r={34 + 8 * bump(f, c0, 24)} o={bump(f, c0, 40) + 0} />
        <Ring L={LS} p={[5, 5]} color={GRN} r={34 + 8 * bump(f, c1, 24)} o={bump(f, c1, 40)} />
      </Stage>
      <QCard x={RX} y={150} w={1020} m={m} />
      <ChoiceRow x={RX} y={560} pulseAt={at(scene, 2, 0.5)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const letters = 'RRRRRUUUUU';
  const c1 = cues(scene, 0, ['ten steps', 'five to the right', 'five up'], 0);
  const show = Array.from({ length: 10 }, (_, k) => (k < 5 ? c1[1] + 6 + k * 6 : c1[2] + 4 + (k - 5) * 6));
  const [stairP, botP] = [ease(f, at(scene, 1, 0.04), 70), ease(f, cue(scene, 1, 'along the bottom', 0), 70)];
  const stair: Pt[] = [[0, 0]];
  for (let k = 0; k < 5; k++) stair.push([k + 1, k], [k + 1, k + 1]);
  const bottom = wordPts('RRRRRUUUUU');
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} ticks={1} off={{ text: 'off limits', o: 1 }} />
        <PathL L={LS} pts={stair} prog={stairP} color={GRN} />
        <PathL L={LS} pts={bottom} prog={botP} color={GRN} w={9} />
      </Stage>
      <Steps x={RX} y={170} word={letters} show={show} />
      <Txt x={RX} y={280} start={c1[1]} size={56} color={C.ink}>
        10 steps = 5 right + 5 up
      </Txt>
      <Tick x={RX} y={440} start={at(scene, 1, 0.45)} />
      <Txt x={RX + 84} y={440} start={at(scene, 1, 0.45)} size={52}>hugs the line</Txt>
      <Tick x={RX} y={540} start={cue(scene, 1, 'along the bottom', 30)} />
      <Txt x={RX + 84} y={540} start={cue(scene, 1, 'along the bottom', 30)} size={52}>along the bottom, then up</Txt>
      <Card x={RX} y={650} w={1000} start={at(scene, 2, 0.05)} size={50}>
        Count the paths that stay on or below y = x
      </Card>
    </>
  );
};

// ---------- pause 1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Lattice L={LS} w={5} h={5} ticks={1} off={{ text: 'off limits', o: 1 }} />
    </Stage>
    <QCard x={730} y={150} w={660} size={36} start={-30} m={[]} />
    <ChoiceRow x={730} y={560} start={-30} size={40} wrapW={660} />
    <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const zt = spread(scene, 3, 15, 0.08, 0.7);
  const ones = cue(scene, 4, 'all ones', 0);
  const onesT = [0, 1, 2, 3, 4, 5].map((k) => ones + k * 9);
  const pathP = ease(f, ones, 60);
  const gone = s(3, 0.0);
  const zero = (x: number, y: number) => {
    const i = ZEROS.findIndex((z) => z[0] === x && z[1] === y);
    return i >= 0 ? zt[i] : undefined;
  };
  const flash = bump(f, s(5, 0.12), 36);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} ticks={1} />
        <PathL L={LS} pts={wordPts('RRRRR')} prog={pathP} color={GRN} w={10} />
        <Tbl L={LS} at={(x, y) => (y === 0 ? onesT[x] : zero(x, y))} />
        <g opacity={fadeTo(f, gone, 0, 10)}>
          <Badge L={LS} p={[3, 1]} v="?" at={s(0, 0.25)} color={VIO} ring={VIO} />
          <Arr p={px(LS, 2, 1)} q={px(LS, 3, 1)} color={VIO} o={ease(f, s(1, 0.1), 10)} prog={ease(f, s(1, 0.1), 16)} gap={34} w={10} />
          <Arr p={px(LS, 3, 0)} q={px(LS, 3, 1)} color={BLU} o={ease(f, s(1, 0.55), 10)} prog={ease(f, s(1, 0.55), 16)} gap={34} w={10} />
        </g>
        <Ring L={LS} p={[2, 2]} color={GRN} r={46} o={ease(f, s(5, 0.1), 10)} />
        <Ring L={LS} p={[1, 2]} color={RED} r={44 + 8 * flash} o={flash} />
        <Arr p={px(LS, 2, 1)} q={px(LS, 2, 2)} color={BLU} o={ease(f, s(5, 0.5), 10)} prog={ease(f, s(5, 0.5), 16)} gap={34} w={10} />
      </Stage>
      <Txt x={RX} y={170} start={s(0, 0.1)} size={52} w={1000} wrap>
        number = good paths that reach this point
      </Txt>
      <Txt x={RX} y={350} start={s(1, 0.1)} end={gone} size={52} color={VIO}>
        <Glyph k="r" color={VIO} /> from the left
      </Txt>
      <Txt x={RX} y={430} start={s(1, 0.55)} end={gone} size={52} color={BLU}>
        <Glyph k="u" color={BLU} /> from below
      </Txt>
      <FB x={RX} y={520} start={s(2, 0.3)}>
        <div style={{ background: C.card, borderRadius: 26, padding: '12px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', borderLeft: `14px solid ${GRN}` }}>
          <Tex tex="\text{point} = {\color{#7b61ff}\text{left}} + {\color{#3c83f6}\text{below}}" size={64} />
        </div>
      </FB>
      <Txt x={RX} y={700} start={s(5, 0.4)} size={50} color={GRN} w={1000} wrap>
        on the diagonal: copy the number below
      </Txt>
    </>
  );
};

const FillSeq: React.FC<{ x: number; y: number; items: { tex: string; start: number }[]; end: number; size?: number }> = ({ x, y, items, end, size = 84 }) => (
  <>
    {items.map((it, i) => (
      <TexRow key={i} x={x} y={y} tex={it.tex} start={it.start} end={items[i + 1] ? items[i + 1].start : end} size={size} />
    ))}
  </>
);

const SolFill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const A: Record<string, number> = {};
  const set = (x: number, y: number, t: number) => {
    A[`${x},${y}`] = t;
  };
  const r1 = cues(scene, 0, ['copies one', 'is two', 'three', 'four', 'five'], 2);
  [1, 2, 3, 4, 5].forEach((x, k) => set(x, 1, r1[k]));
  const r2 = cues(scene, 1, ['copy the two', 'two plus three', 'is five', 'five plus four', 'is nine', 'nine plus five', 'is fourteen'], 2);
  set(2, 2, r2[0]); set(3, 2, r2[2]); set(4, 2, r2[4]); set(5, 2, r2[6]);
  const r3 = cues(scene, 2, ['copy the five', 'five plus nine', 'is fourteen', 'fourteen plus fourteen', 'twenty-eight'], 2);
  set(3, 3, r3[0]); set(4, 3, r3[2]); set(5, 3, r3[4]);
  const r4 = cues(scene, 3, ['copy the fourteen', 'fourteen plus twenty-eight'], 2);
  set(4, 4, r4[0]);
  const reveal = segStart(scene, 4, 1) + 3; // the word after the pause
  set(5, 4, reveal);
  const corner = Math.max(cue(scene, 4, 'top corner', 2), reveal + 24);
  set(5, 5, corner);
  const end = lineEnd(scene, 4);
  const row1 = [{ tex: '\\text{copy } 1', start: r1[0] }, { tex: '1 + 1 = 2', start: cue(scene, 0, 'one plus one', 0) }, { tex: '2 + 1 = 3', start: r1[2] - 8 }, { tex: '3 + 1 = 4', start: r1[3] - 6 }, { tex: '4 + 1 = 5', start: r1[4] - 6 }];
  const row2 = [{ tex: '\\text{copy } 2', start: r2[0] }, { tex: '2 + 3 = 5', start: r2[1] }, { tex: '5 + 4 = 9', start: r2[3] }, { tex: '9 + 5 = 14', start: r2[5] }];
  const row3 = [{ tex: '\\text{copy } 5', start: r3[0] }, { tex: '5 + 9 = 14', start: r3[1] }, { tex: '14 + 14 = 28', start: r3[3] }];
  const row4 = [{ tex: '\\text{copy } 14', start: r4[0] }, { tex: '14 + 28 = {\\color{#7b61ff}?}', start: r4[1] }, { tex: '14 + 28 = 42', start: reveal }];
  const cArrow = (x: number, y: number, t: number) => (
    <Arr key={`${x}${y}`} p={px(LS, x, y - 1)} q={px(LS, x, y)} color={GRN} gap={34} w={9} o={ease(f, t, 6) * fadeTo(f, t + 40, 0, 10)} prog={ease(f, t, 12)} />
  );
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} ticks={1} />
        <Tbl L={LS} at={(x, y) => (y > x || y === 0 ? -99 : A[`${x},${y}`])} />
        <Badge L={LS} p={[5, 4]} v="?" at={r4[1]} color={VIO} ring={VIO} o={fadeTo(f, reveal, 0, 6)} />
        {cArrow(1, 1, r1[0])}
        {cArrow(2, 2, r2[0])}
        {cArrow(3, 3, r3[0])}
        {cArrow(4, 4, r4[0])}
        {cArrow(5, 5, corner)}
      </Stage>
      <FillSeq x={RX} y={200} items={row1} end={s(1, 0)} />
      <FillSeq x={RX} y={200} items={row2} end={s(2, 0)} />
      <FillSeq x={RX} y={200} items={row3} end={s(3, 0)} />
      <FillSeq x={RX} y={200} items={row4} end={s(4, 1) + 900} />
      <ChoiceRow x={RX} y={640} start={corner} ok={end} />
      <Confetti x={1650} y={430} start={end} seed={11} />
      <Answer x={1650} y={430} value="42" start={end} chime={CHIME} />
    </>
  );
};

// ---------- solution 2 ----------
const win = (f: number, a: number, b: number) => ease(f, a, 10) * fadeTo(f, b, 0, 10);

const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const flipIdx = [1, 2, 5, 7, 8];
  const fl = cues(scene, 1, ['which five'], 0)[0];
  const word = Array.from({ length: 10 }, (_, k) => (flipIdx.includes(k) && f >= fl + 6 + flipIdx.indexOf(k) * 7 ? 'U' : 'R')).join('');
  const t252 = cue(scene, 3, 'two hundred fifty-two', 0);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} extra={EXTRA} />
      </Stage>
      <BoxRow y={170} start={s(0, 0.1)} vals={['252', '', '']} at={[t252, undefined, undefined]} />
      <FB x={0} y={0} start={s(1, 0)} end={s(2, 0)}>
        <Steps x={RX} y={390} word={word} show={Array.from({ length: 10 }, (_, k) => s(1, 0) + k * 3)} hi={flipIdx} hiAt={fl + 6} />
      </FB>
      <Txt x={RX} y={510} start={fl} end={s(2, 0)} size={52}>
        pick 5 of 10 to be up
      </Txt>
      <FillSeq
        x={RX}
        y={420}
        items={[
          { tex: '10 \\times 9 \\times 8 \\times 7 \\times 6', start: s(2, 0.05) },
          { tex: '\\dfrac{10 \\times 9 \\times 8 \\times 7 \\times 6}{5 \\times 4 \\times 3 \\times 2 \\times 1} = {\\color{#7b61ff}?}', start: cue(scene, 3, 'divide by', 0) },
          { tex: '\\dfrac{10 \\times 9 \\times 8 \\times 7 \\times 6}{5 \\times 4 \\times 3 \\times 2 \\times 1} = 252', start: t252 },
        ]}
        end={s(3, 0) + 900}
        size={60}
      />
    </>
  );
};

const SolFlip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const [s1, s2, s3, s4, s5] = [s(1), s(2), s(3), s(4), s(5)];
  const dashAt = cue(scene, 0, 'dashed line', 0);
  const hiAt = cue(scene, 0, 'first bad step', 0);
  const redP = ease(f, 6, Math.max(40, hiAt - 10));
  const twinTailP = ease(f, cue(scene, 1, 'flip the rest', 8), 90);
  const mirP = ease(f, s2 + 6, 24);
  const newP = ease(f, s4 + 8, 90);
  const backAt = cue(scene, 5, 'flip it back', 0);
  const backP = ease(f, backAt, 70);
  const a = px(LS, 5, 5);
  const b = px(LS, 4, 6);
  const ringO = win(f, dashAt + 26, s2) + win(f, backAt - 40, s(5, 1) + 900);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} extra={EXTRA} />
        <Dashed L={LS} prog={ease(f, dashAt, 40)} />
        {/* phase 1: the bad path, then its tail ghosts */}
        <PathL L={LS} pts={BAD} prog={redP} color={RED} o={f < s1 ? 1 : 0} hi={bump(f, hiAt, 34)} />
        <PathL L={LS} pts={BAD.slice(0, 4)} color={RED} o={f >= s1 ? fadeTo(f, s4, 0, 10) : 0} />
        <PathL L={LS} pts={TAIL} color={RED} o={f >= s1 && f < s4 ? 0.2 : 0} />
        <PathL L={LS} pts={TWIN_TAIL} prog={twinTailP} color={VIO} o={f < s4 ? 1 : fadeTo(f, s4, 0, 10)} />
        {/* mirror image of the corner */}
        <g opacity={win(f, s2, s4)}>
          <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * mirP} y2={a[1] + (b[1] - a[1]) * mirP} stroke={GREY} strokeWidth={7} strokeDasharray="2 14" strokeLinecap="round" />
          <Arr p={px(LS, 5, 5)} q={px(LS, 4, 5)} color={BLU} gap={6} head={18} o={ease(f, s2 + 30, 8)} prog={ease(f, s2 + 30, 14)} w={8} />
          <Arr p={px(LS, 4, 5)} q={px(LS, 4, 6)} color={BLU} gap={6} head={18} o={ease(f, s2 + 50, 8)} prog={ease(f, s2 + 50, 14)} w={8} />
        </g>
        {/* phase 2: the fresh path to (4, 6) and the flip back */}
        <PathL L={LS} pts={TWIN} prog={newP} color={VIO} o={f >= s4 && f < s5 ? 1 : 0} />
        <PathL L={LS} pts={TWIN.slice(0, 4)} color={VIO} o={f >= s5 ? 1 : 0} />
        <PathL L={LS} pts={TWIN.slice(3)} color={VIO} o={f >= s5 ? fadeTo(f, backAt, 0.2, 14) : 0} />
        <PathL L={LS} pts={TWIN.slice(3).map(mirDash)} prog={backP} color={RED} o={f >= s5 ? 1 : 0} />
        <Ring L={LS} p={[1, 2]} color={VIO} o={Math.min(1, ringO)} r={34} />
        <Ring L={LS} p={[0, 0]} color={GRN} o={win(f, s4 + 10, s5)} r={34} />
        <Ring L={LS} p={[4, 6]} color={GRN} o={win(f, s4 + 60, s5)} r={34} />
        <PLbl L={LS} p={[4, 6]} text="(4, 6)" dx={46} dy={-8} color={VIO} o={ease(f, s3 + 4, 10)} />
        <PLbl L={LS} p={[5, 5]} text="(5, 5)" dx={30} dy={0} color={RED} o={ease(f, s5 + 20, 10)} />
      </Stage>
      <Chip x={RX} y={230} start={dashAt + 26} end={s1} color={VIO} size={56}>first touch</Chip>
      <FB x={RX} y={230} start={s1} end={s2}>
        <span style={{ fontSize: 60, fontWeight: 900 }}>
          <span style={{ color: BLU }}>R</span> <Glyph k="r" color={C.ink} /> <span style={{ color: C.amber }}>U</span>
          <span style={{ fontSize: 44, color: MUTED }}>{'   and   '}</span>
          <span style={{ color: C.amber }}>U</span> <Glyph k="r" color={C.ink} /> <span style={{ color: BLU }}>R</span>
        </span>
      </FB>
      <Txt x={RX} y={200} start={s2} end={s4} size={72} color={VIO}>mirror image</Txt>
      <Txt x={RX} y={320} start={s2 + 30} end={s4} size={60} color={BLU}><Glyph k="l" color={BLU} /> 1 left</Txt>
      <Txt x={RX} y={410} start={s2 + 50} end={s4} size={60} color={BLU}><Glyph k="u" color={BLU} /> 1 up</Txt>
      <Chip x={RX} y={520} start={s3 + 20} end={s4} color={VIO} solid size={60}>twin</Chip>
      <Txt x={RX} y={230} start={s4} end={s5} size={56} w={1000} wrap color={GRN}>starts below the dashed line</Txt>
      <Txt x={RX} y={340} start={s4 + 60} end={s5} size={56} w={1000} wrap color={VIO}>ends above it</Txt>
      <FB x={RX} y={230} start={s5 + 10}>
        <span style={{ fontSize: 52, fontWeight: 900 }}>
          <span style={{ color: RED }}>bad path</span> <Glyph k="lr" color={C.ink} /> <span style={{ color: VIO }}>path to (4, 6)</span>
        </span>
      </FB>
      <Txt x={RX} y={400} start={cue(scene, 5, 'pair up', 0)} size={110} color={GRN}>pair up!</Txt>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const [s1, s2, s3] = [s(1), s(2), s(3)];
  const hiAt = cue(scene, 0, 'which four', 0);
  const same = cue(scene, 2, 'same answer', 0);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} extra={EXTRA} />
        <Dashed L={LS} prog={1} />
        <PathL L={LS} pts={TWIN} color={VIO} />
        <PLbl L={LS} p={[4, 6]} text="(4, 6)" dx={46} dy={-8} color={VIO} />
      </Stage>
      <BoxRow y={170} start={-30} end={s3} vals={['252', '210', '42']} at={[-99, cue(scene, 1, 'two hundred ten', 0), cue(scene, 2, 'forty-two', 0)]} win={same} />
      <FB x={0} y={0} start={s(0, 0.05)} end={s1}>
        <Steps x={RX} y={380} word="RRRRUUUUUU" show={Array.from({ length: 10 }, (_, k) => s(0, 0.05) + k * 3)} hi={[0, 1, 2, 3]} hiAt={hiAt} size={64} />
      </FB>
      <Txt x={RX} y={490} start={s(0, 0.1)} end={s1} size={48} w={1000} wrap>
        Paths to (4, 6): pick 4 of the 10 steps to go right
      </Txt>
      <FillSeq
        x={RX}
        y={400}
        items={[
          { tex: '\\dfrac{10 \\times 9 \\times 8 \\times 7}{4 \\times 3 \\times 2 \\times 1} = {\\color{#7b61ff}?}', start: cue(scene, 1, 'ten times', 0) },
          { tex: '\\dfrac{10 \\times 9 \\times 8 \\times 7}{4 \\times 3 \\times 2 \\times 1} = 210', start: cue(scene, 1, 'two hundred ten', 0) },
        ]}
        end={s2}
        size={64}
      />
      <TexRow x={RX} y={420} tex="252 - 210 = 42" start={s2 + 4} end={s3} size={76} />
      <Tick x={RX} y={580} start={same} end={s3} />
      <Txt x={RX + 84} y={580} start={same} end={s3} size={56} color={GRN}>Same answer!</Txt>
      <Chip x={RX} y={260} start={s3 + 6} color={GRN} size={54}>Solution 1: counting table</Chip>
      <Chip x={RX} y={380} start={s3 + 26} color={VIO} size={54}>Solution 2: all − bad (mirror)</Chip>
      <Txt x={RX} y={540} start={cue(scene, 3, 'huge grid', 0)} size={60} color={C.ink}>
        huge grid? use the mirror
      </Txt>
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
const Struck: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; strike: number; size?: number }> = ({ x, y, tex, start, end, strike, size = 64 }) => {
  const f = useCurrentFrame();
  const p = ease(f, strike, 14);
  return (
    <FB x={x} y={y} start={start} end={end}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={size} />
        {p > 0 && <div style={{ position: 'absolute', left: -10, top: '50%', marginTop: -4, height: 8, width: `calc(${p * 100}% + 20px)`, background: RED, borderRadius: 4 }} />}
      </div>
    </FB>
  );
};

const GOOD = wordPts('RRURUURRUU');
const CROSS = wordPts('UURRRRURUU');
const GUESS = [1, 2, 4, 8, 16, 32];
const REAL = [1, 1, 2, 5, 14, 42];
const COLX = (i: number) => RX + 60 + i * 160;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const [s1, s2, s3, s4, s5, s6] = [s(1), s(2), s(3), s(4), s(5), s(6)];
  const gT = cues(scene, 1, ['doubles', 'one', 'two', 'four', 'eight', 'sixteen', 'thirty-two'], 0).slice(1);
  const rT = cues(scene, 2, ['real diagonal', 'one', 'one', 'two', 'five', 'fourteen', 'forty-two'], 2).slice(1);
  const buildAt = cue(scene, 2, 'build the table', 0);
  const mirAt = cue(scene, 3, 'by symmetry', 0);
  const noHalf = cue(scene, 4, "not half", 0);
  const dimmed = (x: number, y: number) => {
    const d = ease(f, s3, 10) * fadeTo(f, s5, 0, 10);
    return 1 - 0.7 * d * (x === y ? 0.5 : 1);
  };
  const shadeO = f < s5 ? 1 : f < s6 ? 1 - ease(f, s5, 12) : ease(f, s6, 12);
  const zeroRing = (x: number, y: number) => (f >= s6 + 20 && TABLE[x][y] === 0 && y > x ? RED : undefined);
  return (
    <>
      <Stage>
        <Lattice L={LS} w={5} h={5} ticks={1} shade={shadeO} dim={shadeO} />
        <PathL L={LS} pts={GOOD} prog={ease(f, s3 + 4, 60)} color={GRN} o={win(f, s3, s4)} w={10} />
        <PathL L={LS} pts={GOOD.map(mirDiag)} prog={ease(f, mirAt, 60)} color={VIO} o={win(f, s3, s4)} w={10} />
        <PathL L={LS} pts={CROSS} prog={ease(f, s4 + 10, 80)} color={RED} o={win(f, s4, s5)} w={10} />
        <Tbl
          L={LS}
          at={() => -99}
          o={(x, y) => (f < s5 ? dimmed(x, y) : 1)}
          ring={(x, y) => (x === 4 && y === 4 && f >= s(0, 0.1) && f < s1 ? RED : x === 1 && y === 1 && f >= rT[2] && f < s3 ? RED : zeroRing(x, y))}
          glow={(x, y) => (x === y && f >= s2 ? ease(f, rT[x] ?? s2, 8) : 0)}
        />
        <Arr p={px(LS, 4, 4)} q={px(LS, 5, 5)} color={GRN} gap={50} w={9} o={win(f, s(0, 0.45), s1)} prog={ease(f, s(0, 0.45), 14)} />
      </Stage>
      {/* A */}
      <Head y={160} start={s(0)} end={s1} text="Choice A: 14" />
      <FB x={RX} y={290} start={s(0, 0.1)} end={s1}>
        <span style={{ fontSize: 52, fontWeight: 800 }}>the number at <Tex tex="(4, 4)" size={58} /></span>
      </FB>
      <Txt x={RX} y={390} start={cue(scene, 0, 'stopped', 0)} end={s1} size={52} color={RED}>stopped one point too soon</Txt>
      {/* B */}
      <Head y={160} start={s1} end={s3} text="Choice B: 32" />
      <Txt x={RX} y={240} start={s1 + 10} end={s3} size={46} color={MUTED}>guess: the diagonal doubles</Txt>
      {GUESS.map((v, i) => (
        <div key={`g${i}`}>
          <Txt x={COLX(i) - 50} y={350} w={100} align="center" start={gT[i]} end={s3} size={64} color={RED}>{v}</Txt>
          {i > 0 && (
            <Txt x={COLX(i) - 130} y={300} w={100} align="center" start={gT[i] - 4} end={s3} size={36} color={MUTED}>×2</Txt>
          )}
          <StrikeBar x={COLX(i) - 48} y={350 + 38} w={96} start={buildAt + i * 3} end={s3} />
        </div>
      ))}
      {REAL.map((v, i) => (
        <Txt key={`r${i}`} x={COLX(i) - 50} y={500} w={100} align="center" start={rT[i]} end={s3} size={64} color={OK}>{v}</Txt>
      ))}
      <FB x={COLX(1) - 62} y={338} start={rT[1] + 6} end={s3}>
        <div style={{ width: 124, height: 230, border: `6px solid ${RED}`, borderRadius: 30 }} />
      </FB>
      {/* D */}
      <Head y={160} start={s3} end={s5} text="Choice D: 126" />
      <TexRow x={RX} y={280} tex="252 \div 2 = 126" start={cue(scene, 3, 'half of', 0)} size={68} end={s4} />
      <Struck x={RX} y={280} tex="252 \div 2 = 126" start={s4} end={s5} strike={noHalf} size={68} />
      <Txt x={RX} y={400} start={cue(scene, 3, 'forty-two paths', 0)} end={s4} size={52} color={VIO}>42 stay on or above</Txt>
      <FillSeq
        x={RX}
        y={450}
        items={[
          { tex: '252 - 42 - 42 = {\\color{#7b61ff}?}', start: cue(scene, 4, 'two hundred fifty-two', 0) },
          { tex: '252 - 42 - 42 = 168', start: cue(scene, 4, 'one hundred sixty-eight', 0) },
        ]}
        end={s5}
        size={68}
      />
      <Txt x={RX} y={570} start={cue(scene, 4, 'cross the line', 0)} end={s5} size={56} color={RED}>cross the line</Txt>
      {/* E */}
      <Head y={160} start={s5} end={s6} text="Choice E: 252" />
      <Txt x={RX} y={290} start={s5 + 14} end={s6} size={56} color={RED}>ignored the line</Txt>
      <Txt x={RX} y={400} start={cue(scene, 5, 'count every', 0)} end={s6} size={64}>all paths = 252</Txt>
      {/* habit */}
      <Card x={RX} y={230} w={1000} start={s6 + 6} color={GRN} size={58}>
        Wall on the grid? Blocked points get 0. Keep adding.
      </Card>
    </>
  );
};
const StrikeBar: React.FC<{ x: number; y: number; w: number; start: number; end: number }> = ({ x, y, w, start, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * fadeTo(f, end, 0, 10);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 10), height: 8, background: RED, borderRadius: 4, opacity: fadeTo(f, end, 0, 10) }} />;
};

// ---------- variant ----------
const RV = 890;
const VarGrid: React.FC<{ endAt: number; ringAt?: number; extra?: number }> = ({ endAt, ringAt, extra = 0 }) => {
  const f = useCurrentFrame();
  const b = bump(f, ringAt ?? -99, 36);
  return (
    <Stage>
      <Lattice L={LV} w={6} h={4} n={4} extra={{ xMax: 3, yMax: 7, o: 0.3 * extra }} />
      <Ring L={LV} p={[0, 0]} color={GRN} r={32 + 8 * b} o={b} />
      <Ring L={LV} p={[6, 4]} color={GRN} r={32 + 8 * b} o={b} />
      <PLbl L={LV} p={[6, 4]} text="(6, 4)" dy={56} dx={0} anchor="middle" color={GRN} o={ease(f, endAt, 10)} />
    </Stage>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarGrid endAt={cue(scene, 0, 'six', 0)} ringAt={cue(scene, 0, 'six', 0)} />
    <Card x={RV} y={220} w={950} start={at(scene, 0, 0.3)} color={VIO} size={60}>
      Same rule: never above y = x. How many paths?
    </Card>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarGrid endAt={-99} />
    <Card x={RV} y={220} w={500} start={-30} color={VIO} size={48}>
      Same rule: never above y = x. How many paths?
    </Card>
    <Countdown scene={scene} seconds={5} x={1650} y={540} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const [s1, s2, s3] = [s(1), s(2), s(3)];
  const s4 = s(4);
  const reveal = segStart(scene, 4, 0) + 3;
  const end = lineEnd(scene, 4);
  const g = ease(f, s1, 14);
  const dashAt = cue(scene, 1, 'dashed line', 0);
  const a = px(LV, 6, 4);
  const b = px(LV, 3, 7);
  void a; void b;
  return (
    <>
      <Stage>
        <Lattice L={LV} w={6} h={4} n={4} extra={{ xMax: 3, yMax: 7, o: 0.3 * g }} />
        <PLbl L={LV} p={[6, 4]} text="(6, 4)" dy={56} anchor="middle" color={GRN} />
        <Dashed L={LV} prog={ease(f, dashAt, 40)} xEnd={5} />
        <Arr p={px(LV, 6, 4)} q={px(LV, 3, 7)} color={VIO} gap={16} dash="3 14" w={8} o={ease(f, cue(scene, 1, 'lands', -20), 8)} prog={ease(f, cue(scene, 1, 'lands', -20), 30)} />
        <PLbl L={LV} p={[3, 7]} text="(3, 7)" dx={30} dy={-6} color={VIO} o={ease(f, cue(scene, 1, 'lands', 10), 10)} />
      </Stage>
      <BoxRow x={RV} y={170} start={s(0, 0.05)} vals={['210', '120', '90']} at={[cue(scene, 0, 'two hundred ten', 0), cue(scene, 2, 'one hundred twenty', 0), reveal]} win={reveal} />
      <Txt x={RV} y={350} start={s(0, 0.2)} end={s1} size={50} w={950} wrap>pick 4 of the 10 steps to go up</Txt>
      <FB x={RV} y={350} start={s1 + 4} end={s2}>
        <span style={{ fontSize: 64, fontWeight: 900 }}>
          (6, 4) <Glyph k="r" color={VIO} />{' '}
          <span style={{ color: VIO, opacity: ease(f, cue(scene, 1, 'three, seven', 0), 8) }}>(3, 7)</span>
        </span>
      </FB>
      <Txt x={RV} y={340} start={s2} end={s3} size={50} w={950} wrap>pick 3 of the 10 steps to go right</Txt>
      <FillSeq
        x={RV}
        y={450}
        items={[
          { tex: '\\dfrac{10 \\times 9 \\times 8}{3 \\times 2 \\times 1} = {\\color{#7b61ff}?}', start: cue(scene, 2, 'ten times', 0) },
          { tex: '\\dfrac{10 \\times 9 \\times 8}{3 \\times 2 \\times 1} = 120', start: cue(scene, 2, 'one hundred twenty', 0) },
        ]}
        end={s3}
        size={64}
      />
      <FillSeq x={RV} y={360} items={[{ tex: '210 - 120 = {\\color{#7b61ff}?}', start: cue(scene, 3, 'two hundred ten', 0) }, { tex: '210 - 120 = {\\color{#21c45d}90}', start: reveal }]} end={s4 + 900} size={84} />
      <Confetti x={1690} y={660} start={end} seed={29} />
      <Answer x={1690} y={660} value="90" start={end} chime={CHIME} />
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
  const s = (i: number, t = 0) => at(scene, i, t);
  const pa = s(0, 0.1);
  const pb = s(1, 0.1);
  return (
    <>
      <MiniCard x={90} y={140} start={pa} color={GRN}>
        <svg width={560} height={440} viewBox="0 0 420 330">
          <Lattice L={M1} w={2} h={2} />
          {ZEROS.filter((p) => p[1] <= 2).map((p, i) => (
            <Badge key={i} L={M1} p={p} v={0} at={pa + 14 + i * 6} color={GREY} bg="#eef0f5" size={44} />
          ))}
          <Badge L={M1} p={[2, 1]} v="?" at={pa + 40} color={VIO} ring={VIO} size={44} />
          <Arr p={px(M1, 1, 1)} q={px(M1, 2, 1)} color={VIO} gap={34} w={8} o={ease(f, pa + 50, 8)} />
          <Arr p={px(M1, 2, 0)} q={px(M1, 2, 1)} color={BLU} gap={34} w={8} o={ease(f, pa + 56, 8)} />
        </svg>
        <div style={{ marginTop: 10, fontSize: 60 }}>
          <Tex tex="\text{left} + \text{below}" size={64} />
        </div>
        <div style={{ marginTop: 18, fontSize: 56, fontWeight: 900, color: GRN, lineHeight: 1.2 }}>Blocked points get 0</div>
      </MiniCard>
      <MiniCard x={1010} y={140} start={pb} color={VIO}>
        <svg width={480} height={411} viewBox="0 0 420 360">
          <g>
            <Lattice L={M2} w={4} h={4} n={4} extra={{ xMax: 3, yMax: 5, o: 0.3 }} />
            <Dashed L={M2} prog={ease(f, pb + 10, 30)} xEnd={3.6} />
            <PathL L={M2} pts={MBAD} color={RED} w={9} o={ease(f, pb + 20, 10)} />
            <PathL L={M2} pts={MBAD.slice(3).map(mirDash)} color={VIO} w={9} o={ease(f, pb + 60, 14)} />
          </g>
        </svg>
        <div style={{ marginTop: 20, fontSize: 50, fontWeight: 900, color: VIO, lineHeight: 1.25 }}>Diagonal wall: flip at the first touch, count the twins</div>
      </MiniCard>
      <SignOff start={s(2, 0.1)} text="Try the table and the mirror!" />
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

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the lattice, the diagonal, a green path, a red path poking above it with a purple twin tail. No numbers, no answer.
const LT: Lt = { X0: 50, Y0: 560, u: 88 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Stay', 'below', 'the line!']}>
    <svg viewBox="0 0 560 620" style={{ width: '100%', height: '100%' }}>
      <Lattice L={LT} w={5} h={5} extra={{ xMax: 4, yMax: 6, o: 0.3 }} diagW={9} />
      <PathL L={LT} pts={wordPts('RRRRRUUUUU')} color={GRN} w={12} />
      <PathL L={LT} pts={BAD} color={RED} w={12} />
      <PathL L={LT} pts={TWIN_TAIL} color={VIO} w={12} />
      <Badge L={LT} p={[4, 6]} v="?" at={-99} color={VIO} ring={VIO} size={44} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void MUTED;
void GREY;
