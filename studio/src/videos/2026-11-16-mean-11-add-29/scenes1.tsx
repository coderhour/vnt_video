import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { NUNITO } from '../../lib/fonts';
import {
  BIG, Card, CheckMark, ChoiceRow, G, HBrace, HopBlock, INK, Level, LevelLine, O, OK, Pill2, QCard, RED, Ring, SMALL, Stack, Greens, TICK, TexAt, Txt, V, VBrace, bump, lerpCfg, px, py, tx, type Cfg,
} from './parts';

const NEVER = 1e9;

/** The 29 tower: bottom 11 + the top 18 drawn by <Level>. */
const T29: React.FC<{ c: Cfg; t: number; green?: boolean }> = ({ c, t, green }) => <Stack c={c} t={t} n={11} color={green ? G : V} />;

// ---------------- intro ----------------
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const c = BIG;
  const slide = ease(f, s(0, 0.3), 22);
  return (
    <>
      <Stage>
        <Greens c={c} n={4} />
        <LevelLine c={c} n={5} h={11} color={G} label="mean 11" />
        <g transform={`translate(${(1 - slide) * 520},0)`} opacity={slide}>
          <T29 c={c} t={4} />
          <Level c={c} f={f} T={5} start={NEVER} />
          <text x={px(c, 4) + c.bw / 2} y={py(c, 28) - 14} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={V}>29</text>
        </g>
      </Stage>
      <Pill2 x={1060} y={380} color={C.muted} outline size={72} start={s(0, 0.7)} scale={1 + 0.14 * bump(f, s(0, 0.8), 22)}>how many?</Pill2>
      </>
  );
};

// ---------------- question ----------------
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const p = ease(f, 0, 28);
  const c = lerpCfg(BIG, SMALL, p);
  return (
    <>
      <Stage>
        <Greens c={c} n={4} />
        <LevelLine c={c} n={5} h={11} color={G} label="mean 11" />
        <T29 c={c} t={4} />
        <Level c={c} f={f} T={5} start={NEVER} />
      </Stage>
      <QCard x={640} y={170} w={1200} size={52} start={10} marks={[s(0, 0.55), s(1, 0.3), s(2, 0.15)]} />
      <ChoiceRow x={640} y={600} start={(i) => [s(3, 0.1), s(3, 0.4), s(3, 0.7), s(4, 0.1), s(4, 0.6)][i]} />
    </>
  );
};

// ---------------- asked ----------------
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const c = SMALL;
  const n = f < s(0, 0.3) ? 4 : f < s(0, 0.42) ? 2 : f < s(0, 0.54) ? 4 : f < s(0, 0.66) ? 7 : 4;
  return (
    <>
      <Stage>
        <Greens c={c} n={n} />
        <LevelLine c={c} n={n + 1} h={11} color={G} label="mean 11" />
        <T29 c={c} t={n} />
        <Level c={c} f={f} T={n + 1} start={NEVER} />
        <HBrace c={c} t0={0} t1={n - 1} color={INK} o={ease(f, 4, 12)}>
          <tspan fill={RED}>?</tspan> numbers
        </HBrace>
      </Stage>
      <Txt x={820} y={200} w={1000} size={60} start={4} end={s(1, 0)}>
        How many numbers are in the list?
      </Txt>
      <Card x={820} y={190} w={1020} size={58} color={O} start={s(1, 0.1)}>
        Count every possible whole-number new mean, for any length of list
      </Card>
      <ChoiceRow x={820} y={600} start={() => -30} />
    </>
  );
};

// ---------------- try yourself ----------------
export const Try1: SceneComponent = ({ scene }) => {
  const c = SMALL;
  return (
    <>
      <Stage>
        <Greens c={c} n={4} />
        <LevelLine c={c} n={5} h={11} color={G} label="mean 11" />
        <T29 c={c} t={4} />
        <Level c={c} f={0} T={5} start={NEVER} />
      </Stage>
      <QCard x={600} y={150} w={820} size={46} start={-30} />
      <ChoiceRow x={600} y={620} start={() => -30} size={52} />
      <Countdown scene={scene} seconds={5} x={1650} y={500} tick={TICK} />
    </>
  );
};

// ---------------- solution 1: share the extra ----------------
export const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const c = BIG;
  const aO = 1 - ease(f, s(1, 0) - 4, 8);
  const bO = ease(f, s(1, 0) - 4, 8);
  const slide = ease(f, s(3, 0), 22);
  const green29 = f >= s(3, 0.4);
  const h5 = ease(f, s(4, 0.1), 16) * 40;
  const ringT = (t: number) => bump(f, s(5, 0.12 + t * 0.14), 22);
  // uneven list levelling: tower 1 gives rows 13,12,11 to tower 0 (rows 8,9,10); tower 3 gives rows 12,11 to tower 2 (rows 9,10)
  const hops: [number, number, number, number][] = [[1, 13, 0, 8], [1, 12, 0, 9], [1, 11, 0, 10], [3, 12, 2, 9], [3, 11, 2, 10]];
  const base = [8, 11, 9, 11];
  return (
    <>
      <Stage>
        <LevelLine c={c} n={5} h={11} color={G} label="mean 11" />
        <g opacity={aO}><Greens c={c} n={4} /></g>
        <g opacity={bO}>
          {base.map((n, t) => <Stack key={t} c={c} t={t} n={n} color={G} />)}
          {hops.map(([ft, fr, tt, tr], i) => (
            <HopBlock key={i} c={c} f={f} from={[ft, fr]} to={[tt, tr]} start={s(1, 0.3) + i * 9} dur={22} color={G} />
          ))}
        </g>
        <g transform={`translate(${(1 - slide) * 420},0)`} opacity={slide}>
          <T29 c={c} t={4} green={green29} />
          <text x={px(c, 4) + c.bw / 2} y={py(c, 28) - 14 - h5} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={V}>29</text>
        </g>
        <g opacity={slide} transform={`translate(${(1 - slide) * 420},0)`}>
          <Level c={c} f={f} T={5} start={NEVER} hoverOnly hoverStart={s(4, 0.1)} hoverPx={40} />
        </g>
        <g opacity={ease(f, s(3, 0.55), 14)}>
          <VBrace c={c} t={4} r0={11} r1={28} color={V} label="18 extra" dy={-h5} />
        </g>
        {range(5).map((t) => <Ring key={t} c={c} t={t} rows={11} o={ringT(t)} color={t === 4 ? V : G} />)}
      </Stage>
      <Pill2 x={1000} y={150} color={G} outline size={52} start={4}>level it out</Pill2>
      <Card x={1000} y={270} color={G} size={52} start={s(1, 0.55)} end={s(3, 0)}>same total as all 11s</Card>
      <TexAt x={1080} y={270} size={62} start={s(3, 0.35)} tex={`${tx(V, '29')} - ${tx(G, '11')} = ${tx(V, '18')}`} />
      <Card x={1000} y={530} w={820} color={V} size={52} start={s(5, 0.05)}>old towers + the 29 tower share</Card>
    </>
  );
};

// ---------------- solution 1: try 2 and 3 numbers ----------------
export const Sol1Try: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const c = BIG;
  const aO = 1 - ease(f, s(2, 0) - 4, 8);
  const bO = ease(f, s(2, 0) - 4, 8);
  return (
    <>
      <Stage>
        <g opacity={aO}>
          <Greens c={c} n={2} />
          <T29 c={c} t={2} green />
          <LevelLine c={c} n={3} h={11} color={G} label="mean 11" />
          <LevelLine c={c} n={3} h={17} color={O} label="new mean 17" o={ease(f, s(1, 0.3), 12)} />
          <Level c={c} f={f} T={3} start={s(0, 0.4)} stagger={3} />
        </g>
        <g opacity={bO}>
          <Greens c={c} n={3} />
          <T29 c={c} t={3} green />
          <LevelLine c={c} n={4} h={11} color={G} label="mean 11" />
          <Level c={c} f={f} T={4} start={s(2, 0.4)} stagger={3} leftoverY={330} />
        </g>
      </Stage>
      <Pill2 x={1000} y={160} color={G} outline size={52} start={s(0, 0.05)} end={s(2, 0)}>2 numbers → 3 towers</Pill2>
      <Pill2 x={1000} y={160} color={G} outline size={52} start={s(2, 0.05)}>3 numbers → 4 towers</Pill2>
      <TexAt x={1000} y={270} size={62} start={s(0, 0.55)} end={s(2, 0)} tex={`${tx(V, '18')} \\div 3 = 6`} />
      <TexAt x={1000} y={400} size={62} start={s(1, 0.3)} end={s(2, 0)} tex={`${tx(G, '11')} + 6 = ${tx(O, '17')}`} />
      {f < s(2, 0) && <CheckMark x={1420} y={414} start={s(1, 0.55)} />}
      <TexAt x={1000} y={270} size={62} start={s(2, 0.6)} tex={`${tx(V, '18')} \\div 4 = 4\\tfrac{1}{2}`} />
      <Pill2 x={1000} y={400} color={RED} size={58} start={s(2, 0.78)}>not whole ✗</Pill2>
      <Card x={1000} y={540} w={820} color={V} size={54} start={s(3, 0.1)}>
        number of towers must divide <span style={{ color: V }}>18</span>
      </Card>
    </>
  );
};

export { OK };
