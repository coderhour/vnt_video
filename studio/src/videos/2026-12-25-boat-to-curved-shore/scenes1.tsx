import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Card, CHIME, Chip, Choices5, Dot, Fig, Lbl, MAIN, NEVER, PL, QCard, RightAngle, TexAt, TICK, Trip, win, Mk } from './parts';

const L = at;
const B: [number, number] = [6, 3];
const q = (x: number): [number, number] => [x, x * x];
const BOATTAG = (start: number, end?: number) => <PL at={B} dx={0} dy={44} w={200} align="center" start={start} end={end} tex="(6,\,3)" size={46} />;
const XTAG = (x: number, start: number, end?: number) => <PL at={q(x)} dx={34} dy={4} w={300} align="left" start={start} end={end} tex="(x,\,x^2)" size={44} color={C.violet} />;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x = 0.8 - 0.4 * Math.cos((2 * Math.PI * f) / scene.frames); // sweeps 0.4 .. 1.2 and back; never stops at 2
  const mid = MAIN.P((6 + x) / 2, (3 + x * x) / 2);
  return (
    <>
      <Fig><Trip a={B} b={q(x)} dash color={C.violet} w={8} /><Dot x={x} y={x * x} color={C.violet} /></Fig>
      <Lbl x={mid[0] - 40} y={mid[1] - 120} w={80} align="center" size={96} color={C.red} start={L(scene, 1, 0)}>?</Lbl>
      <Chip x={900} y={420} color={C.violet} solid size={72} start={L(scene, 1, 0.2)}>How short?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const light = (i: number) => (i < 3 ? L(scene, 2, 0.08 + 0.3 * i) : L(scene, 3, 0.1 + 0.4 * (i - 3)));
  return (
    <>
      <Fig glow={win(f, L(scene, 0, 0.3), L(scene, 1, 0))} boat={L(scene, 1, 0.1)}>
        <Trip a={B} b={q(0.8)} dash color={C.violet} w={8} o={ease(f, L(scene, 1, 0.6), 10)} />
      </Fig>
      <PL at={q(2.8)} dx={20} dy={-30} w={260} tex="y=x^2" size={48} color={C.amber} start={L(scene, 0, 0.35)} align="left" />
      {BOATTAG(L(scene, 1, 0.15))}
      <Lbl x={MAIN.P(3.2, 1.7)[0]} y={MAIN.P(3.2, 1.7)[1] - 40} w={80} align="center" size={96} color={C.red} start={L(scene, 1, 0.65)}>?</Lbl>
      <QCard x={780} y={110} w={1100} marks={[L(scene, 1, 0.45), L(scene, 1, 0.8)]} />
      <Choices5 x={780} y={400} light={light} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig>
        {[0.4, 0.8, 1.6].map((x, i) => <Trip key={x} a={B} b={q(x)} dash color={C.violet} w={7} o={0.4 * ease(f, L(scene, 1, 0.05 + 0.15 * i), 10)} />)}
        <Trip a={B} b={q(1.2)} dash color={C.violet} w={8} o={ease(f, L(scene, 0, 0.45), 10) * (1 - ease(f, L(scene, 1, 0), 8))} />
        <Dot x={1.2} y={1.44} color={C.violet} o={ease(f, L(scene, 0, 0.45), 10)} />
      </Fig>
      {BOATTAG(L(scene, 0, 0.1))}
      {XTAG(1.2, L(scene, 0, 0.5))}
      <QCard x={780} y={110} w={1100} size={42} />
      <Chip x={900} y={420} color={C.violet} solid size={64} start={L(scene, 1, 0.3)}>shortest = ?</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig><Trip a={B} b={q(0.8)} dash color={C.violet} w={8} o={0.5} /></Fig>
    {BOATTAG(0)}
    <QCard x={780} y={100} w={1100} size={40} />
    <Choices5 x={780} y={265} size={44} />
    <Countdown scene={scene} seconds={5} x={1330} y={595} tick={TICK} />
  </>
);

// ============================================================ sol1-distance
export const SolDistance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0.1), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const g = ease(f, l0, 14);
  return (
    <>
      <Fig>
        <Trip a={[1, 1]} b={[6, 1]} color={C.muted} w={6} o={g} />
        <Trip a={[6, 1]} b={B} color={C.muted} w={6} o={g} />
        <RightAngle at={[6, 1]} d1={[-1, 0]} d2={[0, 1]} size={22} o={g} />
        <Trip a={[1, 1]} b={B} color={C.violet} w={9} prog={ease(f, l1, 16)} />
        <Dot x={1} y={1} color={C.violet} />
      </Fig>
      {XTAG(1, 0)}
      <PL at={[5.2, 1]} dy={8} w={300} align="center" tex="x-6" size={52} color={C.ink} start={l0 + 6} />
      <PL at={[6, 2]} dx={26} dy={-26} w={300} tex="x^2-3" size={46} color={C.ink} start={L(scene, 0, 0.5)} />
      <Card x={780} y={110} w={1100} start={L(scene, 0, 0.75)} border={C.line} size={40}>a minus sign disappears when we square</Card>
      <TexAt x={1330} y={260} w={1100} tex="\text{distance}^2=(x-6)^2+(x^2-3)^2" size={56} start={L(scene, 1, 0.45)} />
      <TexAt x={1330} y={400} w={1100} tex="\text{smaller distance}^2\iff\text{smaller distance}" size={52} color={C.violet} start={l2 + 20} />
    </>
  );
};

// ============================================================ sol1-table
const ROWS: [number, string, string][] = [[0, '36+9', '45'], [1, '25+4', '29'], [2, '16+1', '17'], [3, '9+36', '45']];
export const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const start = (i: number) => L(scene, i, 0.15);
  const cx = [840, 1250, 1700];
  return (
    <>
      <Fig>
        {ROWS.map(([x], i) => {
          const hold = i === 2 && f >= L(scene, 4, 0);
          const o = ease(f, start(i), 10) * (hold ? 1 : 1 - 0.72 * ease(f, i < 3 ? start(i + 1) : L(scene, 4, 0), 8));
          const col = i === 2 && f >= L(scene, 4, 0) ? C.amber : C.violet;
          return <g key={x}><Trip a={B} b={q(x)} dash={x === 0} color={col} w={x === 0 ? 4 : 8} o={x === 0 ? o * 0.9 : o} /><Dot x={x} y={x * x} color={col} o={o} /></g>;
        })}
      </Fig>
      <TexAt x={cx[0]} y={140} w={200} tex="x" size={48} color={C.muted} start={0} />
      <TexAt x={cx[1]} y={140} w={500} tex="(x-6)^2+(x^2-3)^2" size={44} color={C.muted} start={0} />
      <TexAt x={cx[2]} y={140} w={300} tex="\text{distance}^2" size={44} color={C.muted} start={0} />
      {ROWS.map(([x, m, d], i) => (
        <g key={x}>
          <TexAt x={cx[0]} y={230 + 100 * i} w={200} tex={`${x}`} size={60} start={start(i)} />
          <TexAt x={cx[1]} y={230 + 100 * i} w={500} tex={m} size={60} start={start(i) + 4} />
          <TexAt x={cx[2]} y={230 + 100 * i} w={300} tex={d} size={60} start={start(i) + 8} color={i === 2 && f >= L(scene, 4, 0) ? C.amber : C.ink} />
        </g>
      ))}
      <GlowBox start={L(scene, 4, 0.1)} />
      <Chip x={1000} y={680} color={C.amber} size={60} start={L(scene, 4, 0.55)}>clue, not proof</Chip>
      {[0.5, 1.5, 2.5].map((x, i) => <PL key={x} at={q(x)} dx={22} dy={-58} w={80} size={72} color={C.red} start={L(scene, 4, 0.75 + 0.06 * i)}>?</PL>)}
    </>
  );
};
const GlowBox: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 1580, top: 230 + 100 * 2 - 6, width: 240, height: 100, borderRadius: 22, border: `6px solid ${C.amber}`, background: 'rgba(245,159,10,0.14)', opacity: o }} />;
};

// ============================================================ sol1-expand
const AM = '\\textcolor{#f59f0a}', VI = '\\textcolor{#7b61ff}';
export const SolExpand: SceneComponent = ({ scene }) => {
  return (
    <>
      <Fig><Trip a={B} b={q(1)} color={C.violet} w={7} o={0.35} /><Dot x={1} y={1} color={C.violet} o={0.5} /></Fig>
      <TexAt x={1330} y={150} w={1100} size={56} start={L(scene, 0, 0.15)} tex={`(x-6)^2=${AM}{x^2}-12x+${VI}{36}`} />
      <TexAt x={1330} y={310} w={1100} size={56} start={L(scene, 1, 0.15)} tex={`(x^2-3)^2=x^4${AM}{-6x^2}+${VI}{9}`} />
      <TexAt x={1330} y={500} w={1100} size={60} start={L(scene, 2, 0.15)} tex={`\\text{distance}^2=x^4${AM}{-5x^2}-12x+${VI}{45}`} />
      <TexAt x={1100} y={640} w={500} size={48} color={C.amber} start={L(scene, 2, 0.5)} tex="x^2-6x^2=-5x^2" />
      <TexAt x={1620} y={640} w={400} size={48} color={C.violet} start={L(scene, 2, 0.65)} tex="36+9=45" />
    </>
  );
};

// ============================================================ sol1-squares
const CX = [1170, 1350, 1530, 1730];
export const SolSquares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0.1) => L(scene, i, t);
  const cell = (c: number, y: number, s: number, tex: string, color = C.ink) => <TexAt key={`${c}-${y}`} x={CX[c]} y={y} w={200} size={56} start={s} tex={tex} color={color} />;
  return (
    <>
      <Fig><Trip a={B} b={q(2)} color={C.amber} w={8} o={ease(f, l(0, 0.1), 10)} /><Dot x={2} y={4} color={C.amber} o={ease(f, l(0, 0.1), 10)} /></Fig>
      <TexAt x={1330} y={100} w={1100} size={56} start={0} tex="x^4-5x^2-12x+45" />
      {['x^4', 'x^2', 'x', '\\#'].map((h, c) => <TexAt key={h} x={CX[c]} y={190} w={200} size={44} color={C.muted} start={0} tex={h === '\\#' ? '\\text{number}' : h} />)}
      <Chip x={780} y={700} color={C.violet} size={44} start={l(0, 0.3)} end={l(2, 0)}>x = 2 makes each square 0</Chip>
      <TexAt x={790} y={270} w={260} size={50} align="left" start={l(1, 0.35)} tex="(x^2-4)^2" color={C.violet} />
      <TexAt x={1050} y={345} w={700} size={48} start={l(1, 0.5)} end={l(3, 0)} tex="2^2=4,\ \text{so } x^2-4=0" />
      {[1, -8, 0, 16].map((v, c) => cell(c, 270, l(2, 0.15 + 0.12 * c), `${v}`, C.violet))}
      <TexAt x={790} y={420} w={260} size={50} align="left" start={l(4, 0.2)} tex="3(x-2)^2" color={C.blue} />
      {[0, 3, -12, 12].map((v, c) => cell(c, 420, l(4, 0.4 + 0.12 * c), `${v}`, C.blue))}
      <TexAt x={CX[1]} y={520} w={400} size={44} start={l(3, 0.3)} end={l(4, 0.4)} tex="-8+3=-5" color={C.amber} />
      <TexAt x={CX[1]} y={520} w={400} size={44} start={l(5, 0.4)} tex="-8+3=-5" color={C.amber} />
      <Mk2 x={CX[0]} y={590} start={l(5, 0.2)} /><Mk2 x={CX[1]} y={590} start={l(5, 0.4)} /><Mk2 x={CX[2]} y={590} start={l(5, 0.3)} />
      <TexAt x={CX[3]} y={520} w={400} size={44} start={l(5, 0.5)} tex="16+12=28" />
      <TexAt x={CX[3]} y={600} w={400} size={44} start={l(5, 0.7)} tex="45-28=17" color={C.amber} />
      <TexAt x={1330} y={690} w={1100} size={52} start={l(5, 0.85)} tex="\text{distance}^2=(x^2-4)^2+3(x-2)^2+17" />
    </>
  );
};
const Mk2: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => <Mk x={x - 28} y={y} ok start={start} size={56} />;

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const mid = MAIN.P(4, 3.5);
  return (
    <>
      <Fig>
        <Trip a={B} b={q(2)} color={C.amber} w={9} prog={ease(f, L(scene, 1, 0.5), 20)} o={ease(f, L(scene, 1, 0.5), 5)} />
        <Dot x={2} y={4} color={C.amber} o={ease(f, L(scene, 1, 0.5), 10)} />
      </Fig>
      <PL at={q(2)} dx={-120} dy={-90} w={240} align="center" tex="(2,\,4)" size={46} color={C.amber} start={L(scene, 1, 0.7)} />
      <TexAt x={940} y={120} w={300} size={56} start={0} tex="(x^2-4)^2" />
      <TexAt x={1280} y={120} w={420} size={56} start={0} tex="+\,3(x-2)^2" />
      <TexAt x={1600} y={120} w={200} size={56} start={0} tex="+\,17" color={C.amber} />
      <Chip x={850} y={225} color={C.green} size={44} start={L(scene, 0, 0.15)}>≥ 0</Chip>
      <Chip x={1210} y={225} color={C.green} size={44} start={L(scene, 0, 0.3)}>≥ 0</Chip>
      <TexAt x={1330} y={340} w={1100} size={72} start={L(scene, 0, 0.6)} end={l1} tex="\text{distance}^2\ \ge\ 17" />
      <TexAt x={1330} y={330} w={1100} size={50} start={L(scene, 1, 0.1)} end={l2} tex="x=2:\ \ (2^2-4)^2=0,\ \ 3(2-2)^2=0" />
      <TexAt x={1330} y={430} w={1100} size={64} start={L(scene, 1, 0.35)} end={l2} tex="\text{distance}^2=0+0+17=17" />
      <TexAt x={1330} y={340} w={1100} size={96} start={l2 + 6} color={C.green} tex="\sqrt{17}" />
      <Choices5 x={780} y={640} light={() => NEVER} markC={L(scene, 2, 0.45)} dim={[0, 1, 3, 4].filter(() => f >= L(scene, 2, 0.45))} />
      <Answer x={1640} y={470} value="C" start={L(scene, 2, 0.85)} chime={CHIME} />
    </>
  );
};
void NEVER;
