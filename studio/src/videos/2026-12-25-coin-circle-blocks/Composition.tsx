import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { Band, Bar, Choices, Coin, CoinRing, Dot, GapNum, Glow, HAT, HX, HatBar, HatRing, Kid, MAIN, MAIN_BLOCKS, MAIN_GAPS, MiniRow, Morph, PairCard, ROW_BLOCKS, T, cp, gp, kg, rowP, RC, RS } from './cc';
import { Card, Chime, Chip, Cross, FB, GRN, MUTED, NUNITO, RED, SLUG, TICK, Tick, Txt, VIO, bump, cue, cues } from './kit';

export { SLUG };

const CHIME = `${SLUG}/sfx/fs-541985.mp3`;
const chimeSrc = () => staticFile(CHIME);
const AMBER = C.amber;
const win = (f: number, a: number, b: number) => ease(f, a, 10) * fadeTo(f, b, 0, 10);
const ALLH = 'HHHHHHHHHH';
const ALLT = 'TTTTTTTTTT';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <CoinRing faces={MAIN} over={<text textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={170} fill={VIO}>?</text>} />
      </Stage>
      <Txt x={HX} y={120} start={4} size={128} color={C.ink}>
        5 blocks?
      </Txt>
      <Cross x={1700} y={150} start={cue(scene, 1, 'five isn', 0)} />
      <Txt x={HX} y={265} start={cue(scene, 1, 'five isn', 0)} size={42} color={RED}>
        not a choice
      </Txt>
      <Choices x={HX} y={340} start={s(1, 0.05)} stagger={8} size={50} w={860} />
    </>
  );
};

// ---------- question ----------
const spinFace = (i: number, f: number) => (((Math.floor((f + i * 3) / 4) * 2654435761) ^ (i * 40503)) >>> 0) % 2 ? 'H' : 'T';
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const land = s(0, 0.75);
  const spin = f < land;
  const faces = spin ? Array.from({ length: 10 }, (_, k) => spinFace(k + 1, f)).join('') : MAIN;
  const m = [s(1, 0.1), s(2, 0.15), s(3, 0.1)];
  const hl = ease(f, s(1, 0.45), 10) * fadeTo(f, s(2, 0), 0, 10);
  return (
    <>
      <Stage>
        <CoinRing
          faces={faces}
          sx={(i) => (spin ? 0.2 + 0.8 * Math.abs(Math.cos(f * 0.45 + i * 1.3)) : 1)}
          halo={(i) => (i === 2 || i === 6 ? hl * (0.6 + 0.4 * Math.sin(f * 0.4)) : 0)}
          under={<Band coins={[3, 4, 5]} p={ease(f, s(1, 0.4), 22)} o={fadeTo(f, s(2, 0), 0, 10)} />}
        />
        <CoinRing cx={1350} cy={745} s={0.26} faces={ALLH} o={ease(f, s(2, 0.15), 10)} under={<Band coins={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} p={ease(f, s(2, 0.3), 30)} />} />
      </Stage>
      <div style={{ position: 'absolute', left: HX, top: 110, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 32px', fontSize: 36, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, 0, 10) }}>
        Ten coins are placed in a circle and all are flipped. <Mark on={m[0]}>A block is a group of neighboring coins showing the same face that cannot be made longer.</Mark> <Mark on={m[1]}>(If all ten coins show the same face, there is just one block.)</Mark> What is the <Mark on={m[2]}>expected number of blocks</Mark>?
      </div>
      <Choices x={HX} y={470} start={4} size={48} w={860} pulse={[1, 2, 3]} pulseAt={s(4, 0.45)} />
      <Txt x={1480} y={712} start={s(2, 0.35)} size={52} color={GRN}>
        1 block
      </Txt>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const [c1, c2, c3] = cues(scene, 1, ['three tails', 'one head', 'two tails'], 0);
  const c4 = s(2, 0.12);
  const n = (f >= c1 ? 1 : 0) + (f >= c2 ? 1 : 0) + (f >= c3 ? 1 : 0) + (f >= c4 ? 1 : 0);
  return (
    <>
      <Stage>
        <CoinRing
          faces={MAIN}
          under={
            <>
              <Band coins={[3, 4, 5]} p={ease(f, c1, 16)} />
              <Band coins={[6]} p={ease(f, c2, 14)} />
              <Band coins={[7, 8]} p={ease(f, c3, 16)} />
              <Band coins={[9, 10, 1, 2]} p={ease(f, c4, 50)} />
            </>
          }
        />
      </Stage>
      <Txt x={HX} y={200} start={2} end={s(1, 0)} size={78} color={VIO}>
        Hi, I'm Vantee.
      </Txt>
      <FB x={HX} y={170} start={c1 - 6}>
        <span style={{ fontSize: 66, fontWeight: 900, color: C.ink }}>blocks so far: </span>
        <span style={{ fontSize: 120, fontWeight: 900, color: GRN, display: 'inline-block', transform: `scale(${1 + 0.15 * (bump(f, c1, 14) + bump(f, c2, 14) + bump(f, c3, 14) + bump(f, c4, 14))})` }}>{n}</span>
      </FB>
      <Card x={HX} y={400} w={850} start={s(3, 0.05)} color={GRN} size={62}>
        this circle: 4 blocks
      </Card>
      <Card x={HX} y={560} w={850} start={cue(scene, 3, 'expected', 0)} color={VIO} size={48}>
        expected = average over all possible flips
      </Card>
    </>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <CoinRing faces={MAIN} />
    </Stage>
    <Card x={HX} y={110} w={860} start={4} color={VIO} size={40}>
      Expected number of blocks for 10 coins in a circle?
    </Card>
    <Choices x={HX} y={270} start={4} size={48} w={860} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1430px 640px' }}>
      <Countdown scene={scene} seconds={5} x={1430} y={640} tick={TICK} />
    </div>
  </>
);

// ---------- sol1-gaps ----------
const SolGaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const a = s(2, 0.03);
  const b = s(2, 0.95);
  const tStop = a + 28;
  const tGo = a + 78;
  const g = interpolate(f, [a, tStop, tGo, b], [0, 1.5, 1.5, 10], clamp);
  const tReach = (gi: number) => {
    const gg = gi - 0.5;
    return gg <= 1.5 ? a + (gg / 1.5) * 28 : tGo + ((gg - 1.5) / 8.5) * (b - tGo);
  };
  const th = (g * 36 * Math.PI) / 180;
  const wo = ease(f, a - 4, 8) * fadeTo(f, b + 4, 0, 10);
  const bandsO = fadeTo(f, s(0, 0.3), 0, 12) + 0;
  const bands3 = ease(f, s(3, 0.45), 14);
  const arrows = [[2, 3], [5, 6], [6, 7], [8, 9]];
  const arcAt = (gap: number, coin: number, p: number) => {
    const A = gp(gap, 392);
    const Bp = cp(coin, 392);
    const ang = (36 * (coin - 1) * Math.PI) / 180;
    const d: [number, number] = [Math.cos(ang), Math.sin(ang)];
    const tip: [number, number] = [Bp[0] + d[0] * 6, Bp[1] + d[1] * 6];
    const n: [number, number] = [-d[1], d[0]];
    return (
      <g key={gap} opacity={p}>
        <path d={`M ${A[0]} ${A[1]} A 392 392 0 0 1 ${Bp[0]} ${Bp[1]}`} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" />
        <polygon points={`${tip[0]},${tip[1]} ${tip[0] - d[0] * 30 + n[0] * 16},${tip[1] - d[1] * 30 + n[1] * 16} ${tip[0] - d[0] * 30 - n[0] * 16},${tip[1] - d[1] * 30 - n[1] * 16}`} fill={VIO} />
      </g>
    );
  };
  return (
    <>
      <Stage>
        <CoinRing
          faces={MAIN}
          under={
            <>
              {MAIN_BLOCKS.map((bl, j) => (
                <Band key={j} coins={bl} o={bandsO} />
              ))}
              {MAIN_BLOCKS.map((bl, j) => (
                <Band key={'b' + j} coins={bl} o={bands3 * fadeTo(f, s(4, 0.99), 1, 1)} />
              ))}
              {Array.from({ length: 10 }, (_, k) => (
                <Glow key={k} g={k + 1} o={ease(f, s(0, 0.55) + k * 3, 10) * fadeTo(f, s(1, 0.85), 0, 14)} />
              ))}
            </>
          }
          over={
            <>
              {Array.from({ length: 10 }, (_, k) => (
                <GapNum key={k} g={k + 1} o={ease(f, s(1, 0.12) + k * 6, 8) * fadeTo(f, a - 6, 0, 8)} />
              ))}
              {Array.from({ length: 10 }, (_, k) => {
                const gi = k + 1;
                const chg = MAIN_GAPS.includes(gi);
                const o = ease(f, tReach(gi), 8);
                return chg ? <Bar key={gi} g={gi} p={o} /> : <Dot key={gi} g={gi} o={o} />;
              })}
              <circle cx={190 * Math.sin(th)} cy={-190 * Math.cos(th)} r={24} fill="#fff" stroke={C.ink} strokeWidth={7} opacity={wo} />
              {MAIN_GAPS.map((gi, j) => {
                const c1 = arrows[j][1];
                return arcAt(gi, c1, ease(f, s(4, 0.08) + j * 18, 14));
              })}
            </>
          }
        />
      </Stage>
      <Card x={HX} y={190} w={850} start={tStop + 8} end={tGo + 24} color={VIO} size={46}>
        old block ends, new block starts
      </Card>
      <Card x={HX} y={150} w={400} start={s(3, 0.1)} color={VIO} size={60}>
        4 changes
      </Card>
      <Card x={HX + 440} y={150} w={400} start={s(3, 0.5)} color={GRN} size={60}>
        4 blocks
      </Card>
      <FB x={HX} y={340} start={cue(scene, 4, 'so counting', 0)}>
        <span style={{ fontSize: 80, fontWeight: 900, color: C.ink }}>blocks = changes </span>
        <span style={{ fontSize: 110, fontWeight: 900, color: VIO }}>?</span>
      </FB>
      <Txt x={HX} y={290} start={s(4, 0.1)} size={40} color={VIO}>
        each bar starts the next block
      </Txt>
    </>
  );
};

// ---------- sol1-except ----------
const SolExcept: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const dots = (o: number) => Array.from({ length: 10 }, (_, k) => <Dot key={k} g={k + 1} o={o} />);
  const eq = (y: number, start: number) => (
    <FB x={HX} y={y} start={start}>
      <span style={{ fontSize: 70, fontWeight: 900, color: VIO }}>0 changes </span>
      <span style={{ fontSize: 90, fontWeight: 900, color: RED }}>≠ </span>
      <span style={{ fontSize: 70, fontWeight: 900, color: GRN }}>1 block</span>
    </FB>
  );
  return (
    <>
      <Stage>
        <CoinRing cx={330} cy={430} s={0.5} faces={ALLH} under={<Band coins={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} p={ease(f, s(1, 0.3), 24)} />} over={<>{dots(ease(f, s(0, 0.5), 12))}</>} />
        <CoinRing cx={740} cy={430} s={0.5} faces={ALLT} o={ease(f, s(2, 0.05), 12)} under={<Band coins={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} p={ease(f, s(2, 0.15), 24)} />} over={<>{dots(1)}</>} />
      </Stage>
      <FB x={HX} y={150} start={s(0, 0.4)} end={s(2, 0.5)}>
        <span style={{ fontSize: 80, fontWeight: 900, color: C.ink }}>blocks = changes </span>
        <span style={{ fontSize: 100, fontWeight: 900, color: VIO }}>?</span>
      </FB>
      {eq(350, s(1, 0.1))}
      <Chip x={HX} y={480} start={s(1, 0.5)} color={RED} size={50}>
        the exception
      </Chip>
      <Card x={HX} y={110} w={850} start={s(2, 0.55)} color={GRN} size={50}>
        any other circle:<br />blocks = changes ✓
      </Card>
      <Txt x={HX} y={640} start={s(2, 0.2)} size={44} color={MUTED}>
        all tails: 0 changes, 1 block
      </Txt>
    </>
  );
};

// ---------- sol1-lists ----------
const PAIRS: [string, string, number, number][] = [['H', 'H', 0, 0], ['H', 'T', 250, 0], ['T', 'H', 0, 140], ['T', 'T', 250, 140]];
const SolLists: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pc = cues(scene, 2, ['head head', 'head tail', 'tail head', 'tail tail'], 0);
  const res = cue(scene, 0, 'two to the tenth', 0);
  const chg = cue(scene, 3, 'two of those', 0);
  const dim = f >= s(2, 0) && f < s(4, 0) ? [1, 2, 5, 6, 7, 8, 9, 10] : [];
  const ten = Array.from({ length: 10 }, (_, k) => k + 1);
  return (
    <>
      <Stage>
        <CoinRing
          nums
          dim={dim}
          pop={(i) => pop(f, s(0, 0.12) + (i - 1) * 9)}
          over={
            <>
              <Glow g={3} o={ease(f, s(2, 0.05), 10) * fadeTo(f, s(4, 0), 0, 10)} />
              {ten.map((gi) => (
                <Bar key={gi} g={gi} p={ease(f, s(4, 0.05) + gi * 5, 10)} />
              ))}
              {f >= s(3, 0.5) && f < s(4, 0) && <Bar g={3} p={ease(f, s(3, 0.5), 12)} />}
            </>
          }
        />
      </Stage>
      <FB x={HX} y={200} start={s(0, 0.15)} end={res}>
        <Tex tex={T`2\times2\times\cdots\times2\;(10\text{ coins})`} size={48} />
      </FB>
      <FB x={HX} y={200} start={res} end={s(2, 0)}>
        <Tex tex={T`2\times2\times\cdots\times2\;(10\text{ coins})=2^{10}`} size={48} />
      </FB>
      <FB x={HX} y={340} start={s(1, 0.1)} end={s(2, 0)}>
        <Tex tex={T`2^{10}=1024\text{ results}`} size={66} />
      </FB>
      {PAIRS.map(([a, b, dx, dy], j) => (
        <PairCard key={j} x={HX + dx} y={120 + dy} a={a} b={b} start={pc[j]} end={s(4, 0)} bar={j === 1 || j === 2 ? chg + 4 : undefined} frame={j === 1 || j === 2 ? 'chg' : 'none'} frameAt={chg} />
      ))}
      <FB x={HX} y={440} start={cue(scene, 3, 'in half', 0)} end={s(4, 0)}>
        <Tex tex={T`\dfrac{2}{4}\cdot1024=512`} size={64} />
      </FB>
      <Txt x={HX} y={520} start={s(4, 0.1)} size={56} color={VIO}>
        512 each
      </Txt>
      <FB x={HX} y={610} start={cue(scene, 4, 'five thousand', 0)}>
        <Tex tex={T`10\times512=5120\text{ changes}`} size={66} />
      </FB>
    </>
  );
};

// ---------- sol1-total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const end2 = s(2, 1);
  const half = (cx: number, face: string, k: number) => (
    <CoinRing cx={cx} cy={320} s={0.34} faces={face} over={<>{Array.from({ length: 10 }, (_, j) => <Dot key={j} g={j + 1} />)}</>} under={<Band coins={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} p={ease(f, k, 24)} />} />
  );
  return (
    <>
      <Stage>
        {half(300, ALLH, s(0, 0.2))}
        {half(660, ALLT, s(0, 0.4))}
      </Stage>
      <Txt x={250} y={470} start={s(0, 0.3)} size={76} color={GRN}>
        +1
      </Txt>
      <Txt x={610} y={470} start={s(0, 0.5)} size={76} color={GRN}>
        +1
      </Txt>
      <FB x={HX} y={110} start={s(0, 0.6)}>
        <Tex tex={T`5120+2`} size={64} />
      </FB>
      <FB x={HX + 320} y={110} start={s(1, 0.1)}>
        <Tex tex={T`=5122\text{ blocks}`} size={64} />
      </FB>
      <FB x={HX} y={220} start={s(2, 0.05)}>
        <Tex tex={T`\dfrac{5122}{1024}=\dfrac{5122\div2}{1024\div2}`} size={56} />
      </FB>
      <FB x={HX} y={400} start={cue(scene, 2, 'two thousand five', 0)}>
        <Tex tex={T`=\dfrac{2561}{512}`} size={72} />
      </FB>
      <Answer x={1600} y={570} value="D" start={end2} chime={chimeSrc()} />
      <Confetti x={1600} y={570} start={end2} seed={7} />
      <FB x={120} y={715} start={s(3, 0.1)}>
        <Tex tex={T`\dfrac{2560}{512}+\dfrac{1}{512}=5+\dfrac{1}{512}`} size={52} />
      </FB>
      <FB x={120} y={565} start={s(3, 0.35)}>
        <div style={{ background: '#fff', border: `5px solid ${RED}`, borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900, color: RED, display: 'flex', alignItems: 'center', gap: 14 }}>
          5 blocks? <span style={{ fontSize: 40, color: C.ink }}>missed by</span> <Tex tex={T`\dfrac{1}{512}`} size={44} />
        </div>
      </FB>
    </>
  );
};

// ---------- sol2-row ----------
const rowBar = (g: number, p: number) => {
  const x = (rowP(g)[0] + rowP(g + 1)[0]) / 2;
  return <line key={g} x1={x} y1={330 - 74 * p} x2={x} y2={330 + 74 * p} stroke={VIO} strokeWidth={16} strokeLinecap="round" opacity={p > 0.01 ? 1 : 0} />;
};
const Scissors: React.FC<{ o: number }> = ({ o }) => {
  const a = gp(10, 115);
  return (
    <g transform={`translate(${RC[0] + a[0] * RS},${RC[1] + a[1] * RS}) rotate(-18)`} opacity={o}>
      <line x1={-4} y1={0} x2={22} y2={-62} stroke="#475569" strokeWidth={9} strokeLinecap="round" />
      <line x1={4} y1={0} x2={-22} y2={-62} stroke="#475569" strokeWidth={9} strokeLinecap="round" />
      <circle cx={-16} cy={24} r={16} fill="none" stroke={RED} strokeWidth={8} />
      <circle cx={16} cy={24} r={16} fill="none" stroke={RED} strokeWidth={8} />
      <line x1={-4} y1={0} x2={-14} y2={12} stroke="#475569" strokeWidth={8} />
      <line x1={4} y1={0} x2={14} y2={12} stroke="#475569" strokeWidth={8} />
    </g>
  );
};
const SolRow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const cut = s(0, 0.12);
  const k = 1 - ease(f, s(0, 0.45), 44);
  const rowEnd = cue(scene, 2, 'half', 0);
  const bars = MAIN_GAPS;
  return (
    <>
      <Stage>
        <g transform={`translate(0,0)`} opacity={fadeTo(f, s(0, 0.5), 0, 8)}>
          <g transform={`translate(${RC[0]},${RC[1]}) scale(${RS})`}>
            <line x1={gp(10, 230)[0]} y1={gp(10, 230)[1]} x2={gp(10, 370)[0]} y2={gp(10, 370)[1]} stroke={RED} strokeWidth={9} strokeDasharray="14 10" opacity={ease(f, cut + 10, 8)} />
          </g>
          <Scissors o={ease(f, cut, 8)} />
        </g>
        <Morph faces={MAIN} k={k} halo={(i) => (i === 1 ? bump(f, s(1, 0.15), 40) : 0)} />
        {Array.from({ length: 9 }, (_, j) => {
          const gi = j + 1;
          const x = (rowP(gi)[0] + rowP(gi + 1)[0]) / 2;
          return (
            <text key={gi} x={x} y={445} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={42} fill={VIO} opacity={ease(f, s(2, 0.06) + j * 8, 8)}>
              {gi}
            </text>
          );
        })}
        {bars.map((gi, j) => rowBar(gi, ease(f, s(2, 0.6) + j * 10, 10)))}
      </Stage>
      <Txt x={240} y={500} start={s(1, 0.2)} end={s(2, 0)} size={52} color={GRN}>
        +1 block, always
      </Txt>
      <Txt x={560} y={500} start={rowEnd - 20} size={52} color={VIO}>
        each: new block half the time
      </Txt>
      <FB x={420} y={600} start={s(3, 0.1)}>
        <Tex tex={T`1+9\cdot\dfrac12=1+\dfrac92=\dfrac{11}{2}`} size={68} />
      </FB>
      <Txt x={420} y={770} start={s(3, 0.5)} size={46} color={MUTED}>
        average for a ROW
      </Txt>
    </>
  );
};

// ---------- sol2-glue ----------
const SolGlue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const curl = s(0, 0.45);
  const k0 = ease(f, curl, 50);
  const merge = s(1, 0.2);
  const merged = f >= merge;
  const l3 = s(3, 0);
  const l4 = s(4, 0);
  const allH = f >= l3 && f < l4;
  const k = allH ? ease(f, s(3, 0.35), 40) : f >= l4 ? 1 : k0;
  const pc = [s(2, 0.0), s(2, 0.05), s(2, 0.1), s(2, 0.15)];
  const matchAt = cue(scene, 2, 'match', 0);
  const rings = cue(scene, 2, 'two of those', 0);
  const panelEnd = l3;
  return (
    <>
      <Stage>
        {allH ? (
          <Morph faces={ALLH} k={k} rowBlocks={[[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]]} ringBlocks={[[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]]} rowO={1} ringO={ease(f, s(3, 0.35) + 30, 12)} />
        ) : f >= l4 ? (
          <Morph faces={MAIN} k={1} ringBlocks={MAIN_BLOCKS} ringO={1} />
        ) : (
          <Morph
            faces={MAIN}
            k={k}
            rowBlocks={ROW_BLOCKS}
            rowO={ease(f, s(0, 0.05), 12)}
            ringBlocks={merged ? [[3, 4, 5], [6], [7, 8]] : [[1, 2], [3, 4, 5], [6], [7, 8], [9, 10]]}
            ringO={ease(f, curl + 36, 14)}
            extra={merged ? { coins: [9, 10, 1, 2], p: ease(f, merge, 22) } : undefined}
          />
        )}
        <CoinRing cx={1080} cy={745} s={0.26} faces={ALLH} o={ease(f, rings, 10) * fadeTo(f, panelEnd, 0, 8)} under={<Band coins={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} />} />
        <CoinRing cx={1330} cy={745} s={0.26} faces={ALLT} o={ease(f, rings + 8, 10) * fadeTo(f, panelEnd, 0, 8)} under={<Band coins={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} />} />
      </Stage>
      <Txt x={HX} y={130} start={s(1, 0.05)} end={l3} size={60} color={GRN}>
        5 blocks
      </Txt>
      <Txt x={HX + 290} y={130} start={merge + 16} end={l3} size={60} color={GRN}>
        → 4 blocks
      </Txt>
      {(
        [
          ['H', 'H', 0, 0, 'same'],
          ['H', 'T', 250, 0, 'none'],
          ['T', 'H', 0, 140, 'none'],
          ['T', 'T', 250, 140, 'same'],
        ] as const
      ).map(([a, b, dx, dy, fr], j) => (
        <PairCard key={j} x={HX + dx} y={230 + dy} a={a} b={b} start={pc[j]} end={panelEnd} frame={fr} frameAt={matchAt} />
      ))}
      <Txt x={HX + 520} y={265} start={s(2, 0.0)} end={panelEnd} size={40} color={MUTED}>
        coin 10 / coin 1
      </Txt>
      <FB x={HX} y={510} start={cue(scene, 2, 'five hundred twelve', 0)} end={panelEnd}>
        <Tex tex={T`\dfrac{2}{4}\cdot1024=512`} size={56} />
      </FB>
      <Txt x={1470} y={715} start={rings} end={panelEnd} size={50} color={GRN}>
        2 of these
      </Txt>
      <Txt x={HX} y={450} start={s(3, 0.5)} end={l4} size={60} color={GRN}>
        1 block → 1 block
      </Txt>
      <FB x={HX} y={620} start={s(4, 0.2)}>
        <Tex tex={T`512-2=510`} size={76} />
      </FB>
      <Txt x={HX} y={750} start={s(4, 0.35)} size={54} color={RED}>
        results lose 1 block
      </Txt>
    </>
  );
};

// ---------- sol2-total ----------
const SolTotal2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <CoinRing faces={MAIN} under={<>{MAIN_BLOCKS.map((b, j) => <Band key={j} coins={b} />)}</>} />
      </Stage>
      <FB x={HX} y={110} start={s(0, 0.2)}>
        <Tex tex={T`\dfrac{11}{2}\times1024=5632`} size={64} />
      </FB>
      <FB x={HX} y={275} start={s(1, 0.1)}>
        <Tex tex={T`5632-510=5122`} size={64} />
      </FB>
      <Tick x={1800} y={275} start={s(1, 0.4)} />
      <FB x={HX} y={385} start={s(1, 0.55)}>
        <Tex tex={T`\dfrac{5122}{1024}=\dfrac{2561}{512}`} size={64} />
      </FB>
      <Tick x={1800} y={430} start={s(1, 0.85)} />
      <Card x={HX} y={600} w={850} start={s(2, 0.1)} color={GRN} size={40}>
        count the changes: start from zero
      </Card>
      <Card x={HX} y={720} w={850} start={s(2, 0.45)} color={VIO} size={40}>
        cut and glue: when you know the row
      </Card>
    </>
  );
};

// ---------- traps ----------
const TRAPS: { letter: string; tex: string }[] = [
  { letter: 'E', tex: T`1+\dfrac92=\dfrac{11}{2}` },
  { letter: 'A', tex: T`9\times\dfrac12=\dfrac92` },
  { letter: 'B', tex: T`\dfrac{5120{\color{#ef4343}-2}}{1024}=\dfrac{2559}{512}` },
  { letter: 'C', tex: T`\dfrac{5120+1}{1024}=\dfrac{5121}{1024}` },
  { letter: '5', tex: T`10\times\dfrac12=5` },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const st = [0, 1, 2, 3, 4].map((i) => s(i, 0.05));
  const sl = (i: number) => win(f, s(i, 0), s(i + 1, 0));
  const ring = (cx: number, face: string, o: number, band = true) => <CoinRing cx={cx} cy={560} s={0.3} faces={face} o={o} under={band ? <Band coins={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} /> : null} over={<>{Array.from({ length: 10 }, (_, j) => <Dot key={j} g={j + 1} />)}</>} />;
  const l4 = ease(f, s(4, 0), 10);
  return (
    <>
      <Stage>
        {/* E: row with open ends */}
        <g opacity={sl(0)}>
          <MiniRow faces={MAIN} x={150} y={520} />
          <text x={96} y={520} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={90} fill={RED}>[</text>
          <text x={962} y={520} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={90} fill={RED}>]</text>
        </g>
        {/* A: coin 1 forgotten */}
        <g opacity={sl(1)}>
          <MiniRow faces={MAIN} x={150} y={520} halo={(i) => (i === 1 ? 0.6 + 0.4 * Math.sin(f * 0.5) : 0)} />
        </g>
        {/* B: all heads +1 */}
        <g opacity={sl(2)}>{ring(330, ALLH, 1)}</g>
        {/* C: all H ok, all T forgotten */}
        <g opacity={sl(3)}>
          {ring(250, ALLH, 1)}
          {ring(650, ALLT, 1)}
        </g>
        {/* plain 5: both forgotten */}
        <g opacity={l4}>
          {ring(250, ALLH, 1)}
          {ring(650, ALLT, 1)}
        </g>
      </Stage>
      <Txt x={150} y={620} start={s(0, 0.4)} end={s(1, 0)} size={46} color={RED}>
        the ends never glue
      </Txt>
      <Txt x={150} y={620} start={s(1, 0.4)} end={s(2, 0)} size={46} color={RED}>
        coin 1: forgotten
      </Txt>
      <Txt x={150} y={740} start={s(2, 0.45)} end={s(3, 0)} size={46} color={RED}>
        0 changes, 1 block → +1
      </Txt>
      <Tick x={220} y={720} start={s(3, 0.35)} end={s(4, 0)} />
      <Txt x={540} y={720} start={s(3, 0.5)} end={s(4, 0)} size={44} color={RED}>
        all tails: forgotten
      </Txt>
      <Txt x={150} y={720} start={s(4, 0.3)} size={44} color={RED}>
        both forgotten
      </Txt>
      {TRAPS.map((t, i) => {
        const dim = i < 4 ? ease(f, st[i + 1] - 4, 10) * 0.55 : 0;
        return (
          <FB key={i} x={HX} y={76 + i * 148} start={st[i]}>
            <div style={{ width: 850, boxSizing: 'border-box', background: '#fff', borderRadius: 26, padding: '18px 28px', borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 26, opacity: 1 - dim }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: RED, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{t.letter}</div>
              <Tex tex={t.tex} size={48} />
              {i === 4 && <span style={{ marginLeft: 'auto', fontSize: 40, fontWeight: 900, color: RED, opacity: ease(f, s(4, 0.6), 10) }}>not a choice</span>}
            </div>
          </FB>
        );
      })}
    </>
  );
};

// ---------- variant ----------
const HatIcon: React.FC<{ x: number; y: number; h: string; start: number }> = ({ x, y, h, start }) => (
  <FB x={x} y={y} start={start}>
    <svg width={170} height={110} viewBox="-85 -80 170 110">
      <path d="M -52 -2 A 52 56 0 0 1 52 -2 Z" fill={HAT[h]} />
      <rect x={-66} y={-8} width={132} height={13} rx={6} fill={HAT[h]} stroke="#fff" strokeWidth={3} />
      <text y={-28} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill="#fff">
        {h}
      </text>
    </svg>
  </FB>
);
const HATS = 'RRBGGB';
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const hs = [s(1, 0.5), s(1, 0.55), s(1, 0.6), s(1, 0.65), s(1, 0.7), s(1, 0.75)];
  return (
    <>
      <Stage>
        <HatRing hats={HATS} hatAt={hs} />
      </Stage>
      {(['R', 'B', 'G'] as const).map((h, i) => (
        <HatIcon key={h} x={HX + 40 + i * 230} y={160} h={h} start={s(1, 0.08 + i * 0.1)} />
      ))}
      <Txt x={HX + 40} y={290} start={s(1, 0.3)} size={56} color={C.ink}>
        equally likely
      </Txt>
      <Card x={HX} y={420} w={850} start={s(2, 0.15)} color={VIO} size={52}>
        6 kids, 3 hat colors. Expected number of blocks?
      </Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <HatRing hats={HATS} />
    </Stage>
    <Card x={HX} y={120} w={850} start={4} color={VIO} size={52}>
      6 kids, 3 hat colors. Expected number of blocks?
    </Card>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1430px 560px' }}>
      <Countdown scene={scene} seconds={5} x={1430} y={560} tick={TICK} />
    </div>
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const l4 = s(4, 0);
  const l3 = s(3, 0);
  const mini = (cx: number, h: string, k: number) => (
    <HatRing cx={cx} cy={565} s={0.42} hats={h.repeat(6)} hatAt={[0, 1, 2, 3, 4, 5].map(() => k - 30)} o={ease(f, k, 10) * fadeTo(f, l4, 0, 8)} />
  );
  return (
    <>
      <Stage>
        <HatRing hats={HATS} over={<>{Array.from({ length: 6 }, (_, j) => <GapNumH key={j} g={j + 1} o={ease(f, s(0, 0.05) + j * 7, 8)} />)}</>} />
        {/* demo: kid with a red hat, three options */}
        <g opacity={fadeTo(f, s(1, 0), 0, 10)}>
          <Kid x={1090} y={290} hat="R" hatP={ease(f, s(0, 0.4), 10)} />
          <path d="M 1170 290 H 1260 M 1244 270 L 1264 290 L 1244 310" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, s(0, 0.5), 10)} />
          {(['R', 'B', 'G'] as const).map((h, i) => {
            const x = 1390 + i * 190;
            const t0 = s(0, 0.55) + i * 14;
            return (
              <g key={h}>
                <Kid x={x} y={290} hat={h} hatP={ease(f, t0, 10)} s={0.9} />
                {h === 'R' ? <circle cx={x} cy={400} r={14} fill="#9aa5b1" opacity={ease(f, t0 + 40, 8)} /> : <rect x={x - 8} y={365} width={16} height={70} rx={8} fill={VIO} opacity={ease(f, t0 + 40, 8)} />}
              </g>
            );
          })}
        </g>
        {/* mini rings: all one colour */}
        {mini(1140, 'R', s(2, 0.6))}
        {mini(1450, 'B', s(2, 0.7))}
        {mini(1760, 'G', s(2, 0.8))}
      </Stage>
      <Txt x={1340} y={455} start={s(0, 0.8)} end={s(1, 0)} size={40} color={MUTED}>
        same
      </Txt>
      <Txt x={1500} y={455} start={s(0, 0.85)} end={s(1, 0)} size={40} color={VIO}>
        change
      </Txt>
      <Txt x={1700} y={455} start={s(0, 0.85)} end={s(1, 0)} size={40} color={VIO}>
        change
      </Txt>
      <FB x={HX} y={110} start={s(1, 0.15)} end={l4}>
        <Tex tex={T`6\times\dfrac23=4\text{ changes}`} size={66} />
      </FB>
      <FB x={HX} y={330} start={s(2, 0.12)} end={l3}>
        <Tex tex={T`3^6=729`} size={66} />
      </FB>
      {[1140, 1450, 1760].map((cx, i) => (
        <FB key={cx} x={cx} y={290} start={s(3, 0.1) + i * 6} end={l4} w={280} align="center" wrap>
          <span style={{ fontSize: 36, fontWeight: 800, color: GRN }}>0 changes<br />1 block</span>
        </FB>
      ))}
      <FB x={HX} y={690} start={cue(scene, 3, 'add', 0)} end={l4}>
        <Tex tex={T`+\dfrac{3}{729}=+\dfrac{1}{243}`} size={50} />
      </FB>
      <FB x={HX} y={200} start={s(4, 0.1)}>
        <Tex tex={T`4+\dfrac{1}{243}=\dfrac{972}{243}+\dfrac{1}{243}`} size={56} />
      </FB>
      <FB x={HX} y={370} start={cue(scene, 4, 'nine hundred', 0)}>
        <Tex tex={T`=\dfrac{973}{243}`} size={76} />
      </FB>
      <Tick x={1500} y={480} start={s(4, 1)} />
      <Chime at={s(4, 1)} />
      <Confetti x={1500} y={480} start={s(4, 1)} seed={11} />
    </>
  );
};
const GapNumH: React.FC<{ g: number; o: number }> = ({ g, o }) => {
  if (o <= 0.01) return null;
  const a = kg(g);
  return (
    <text x={a[0]} y={a[1]} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={VIO} opacity={o}>
      {g}
    </text>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const mainO = fadeTo(f, s(1, 0), 0, 10);
  return (
    <>
      <Stage>
        <CoinRing
          o={mainO}
          faces={MAIN}
          under={<>{MAIN_BLOCKS.map((b, j) => <Band key={j} coins={b} p={ease(f, s(0, 0.2) + j * 8, 14)} />)}</>}
          over={<>{MAIN_GAPS.map((g, j) => <Bar key={g} g={g} p={ease(f, s(0, 0.25) + j * 10, 10)} />)}</>}
        />
        <CoinRing o={ease(f, s(1, 0.05), 10)} faces={ALLH} under={<Band coins={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} p={ease(f, s(1, 0.15), 24)} />} over={<>{Array.from({ length: 10 }, (_, j) => <Dot key={j} g={j + 1} />)}</>} />
      </Stage>
      <FB x={HX} y={250} start={s(0, 0.55)} end={s(1, 0)}>
        <span style={{ fontSize: 76, fontWeight: 900, color: VIO }}>4 changes </span>
        <span style={{ fontSize: 76, fontWeight: 900, color: C.ink }}>= </span>
        <span style={{ fontSize: 76, fontWeight: 900, color: GRN }}>4 blocks</span>
      </FB>
      <FB x={HX} y={250} start={s(1, 0.15)} end={s(2, 0)}>
        <span style={{ fontSize: 76, fontWeight: 900, color: VIO }}>0 changes, </span>
        <span style={{ fontSize: 76, fontWeight: 900, color: GRN }}>1 block</span>
      </FB>
      <Txt x={HX} y={250} start={s(2, 0.05)} size={80} color={C.ink}>
        Test the strangest case
      </Txt>
      <SignOff start={s(2, 0.6)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-gaps': SolGaps,
  'sol1-except': SolExcept,
  'sol1-lists': SolLists,
  'sol1-total': SolTotal,
  'sol2-row': SolRow,
  'sol2-glue': SolGlue,
  'sol2-total': SolTotal2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: the ring, a "?", no counts ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>What’s the</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Average?</span>]}>
    <svg viewBox="-390 -390 780 780" style={{ width: '100%', height: '100%' }}>
      {Array.from({ length: 10 }, (_, k) => {
        const [x, y] = cp(k + 1);
        return <Coin key={k} x={x} y={y} face={MAIN[k]} r={64} />;
      })}
      <text textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={300} fill={VIO}>
        ?
      </text>
    </svg>
  </ThumbFrame>
);
