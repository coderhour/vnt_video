import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A_BEST, AMB, Arc, Axes, BLUE, Card, Chip, Drops, G, GREY, INK, L, Lbl, Ln, OK, PU, Poly, Pt, QCard, Seg, TICK, TexRow, bOf, tc, CS1 } from './parts';

const T = (s: string, size = 52, color?: string) => <Tex tex={s} size={size} color={color} />;
const cs = CS1;
const GEN = { a: 5, b: 10 }; // the generic line: p = 2, q = 6

/** A line through (3, 4) that jumps between the given x-intercepts at the given frames (discrete steps, no readout). */
const Stepper: React.FC<{ steps: [number, number][]; color?: string }> = ({ steps, color = INK }) => {
  const f = useCurrentFrame();
  let a = steps[0][1];
  for (const [t, v] of steps) if (f >= t) a = v;
  return <Ln cs={cs} a={a} b={bOf(a)} color={color} aText={T('a')} bText={T('b')} />;
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = pop(f, L(scene, 1, 0.2), 30);
  return (
    <>
      <Axes cs={cs} />
      {[9, 5, 4.5].map((a, i) => (
        <Ln key={a} cs={cs} a={a} b={bOf(a)} color={GREY} w={5} op={0.4} start={L(scene, 1, 0.12 + i * 0.2)} dur={8} dots={false} />
      ))}
      <Ln cs={cs} a={7} b={7} color={INK} start={2} aText={T('a=7')} bText={T('b=7')} />
      <Pt cs={cs} />
      <div style={{ position: 'absolute', left: 1000, top: 190, opacity: ease(f, L(scene, 0, 0.3), 10), transform: `scale(${pop(f, L(scene, 0, 0.3), 30)})`, transformOrigin: 'left center', background: '#fff', border: `5px solid ${BLUE}`, borderRadius: 28, padding: '10px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <Tex tex="a+b=14" size={96} color={BLUE} />
      </div>
      <Lbl x={1000} y={420} start={L(scene, 1, 0.05)} size={58}>Can a different tilt beat 14?</Lbl>
      <div style={{ position: 'absolute', left: 1560, top: 470, fontSize: 250, fontWeight: 900, color: C.violet, opacity: ease(f, L(scene, 1, 0.2), 10), transform: `scale(${q})` }}>?</div>
      <Chip x={1000} y={560} start={L(scene, 1, 0.55)} color={C.violet} solid size={60}>Guess: yes or no?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [0.1, 0.3, 0.5, 0.7, 0.88].map((t) => L(scene, 1, t));
  return (
    <>
      <Axes cs={cs} />
      <Ln cs={cs} a={GEN.a} b={GEN.b} color={INK} start={6} aText={T('a')} bText={T('b')} />
      <Pt cs={cs} />
      <QCard x={960} y={120} w={920} size={42} cols={2} start={(i) => sh[i]} hl={[L(scene, 0, 0.3), L(scene, 0, 0.62), L(scene, 1, 0.3)]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <Axes cs={cs} />
    <Stepper steps={[[0, 7], [L(scene, 0, 0.35), 5], [L(scene, 0, 0.62), 9]]} />
    <Pt cs={cs} pulse={L(scene, 0, 0.02)} />
    <Lbl x={1000} y={220} start={L(scene, 0, 0.1)} size={58}>Tilt the line around the point</Lbl>
    <Lbl x={1000} y={320} start={L(scene, 0, 0.55)} size={52} color={GREY}>a and b change with every tilt</Lbl>
    <Chip x={1000} y={470} start={L(scene, 1, 0.5)} color={C.violet} solid size={72}>smallest a + b</Chip>
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1300} size={40} cols={5} />
    <Countdown scene={scene} seconds={5} x={1660} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-split
export const Split: SceneComponent = ({ scene }) => (
  <>
    <Axes cs={cs} />
    <Ln cs={cs} a={GEN.a} b={GEN.b} color={INK} aText={T('a')} bText={T('b')} />
    <Drops cs={cs} start={L(scene, 0, 0.25)} />
    <Pt cs={cs} />
    <Seg cs={cs} axis="x" from={0} to={3} color={INK} start={L(scene, 1, 0.1)} label={T('3', 52, INK)} />
    <Seg cs={cs} axis="x" from={3} to={GEN.a} color={G} start={L(scene, 1, 0.5)} label={T('p', 52, G)} />
    <Seg cs={cs} axis="y" from={0} to={4} color={INK} start={L(scene, 2, 0.1)} label={T('4', 52, INK)} />
    <Seg cs={cs} axis="y" from={4} to={GEN.b} color={PU} start={L(scene, 2, 0.5)} label={T('q', 52, PU)} />
    <TexRow x={1400} w={800} y={190} tex={`a=3+${tc(G, 'p')}`} size={80} start={L(scene, 1, 0.6)} />
    <TexRow x={1400} w={800} y={330} tex={`b=4+${tc(PU, 'q')}`} size={80} start={L(scene, 2, 0.6)} />
    <TexRow x={1400} w={800} y={500} tex={`a+b=7+${tc(G, 'p')}+${tc(PU, 'q')}`} size={84} box={C.violet} start={L(scene, 3, 0.2)} />
  </>
);

// ============================================================ sol1-tri
export const Tri: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x3 = cs.ox + cs.u * 3;
  return (
    <>
      <Axes cs={cs} />
      <Poly cs={cs} pts={[[3, 4], [3, 0], [GEN.a, 0]]} color={G} start={L(scene, 0, 0.25)} />
      <Poly cs={cs} pts={[[0, GEN.b], [0, 4], [3, 4]]} color={PU} start={L(scene, 0, 0.6)} />
      <Ln cs={cs} a={GEN.a} b={GEN.b} color={INK} aText={T('a')} bText={T('b')} />
      <Drops cs={cs} start={-999} />
      <Pt cs={cs} />
      {/* leg labels */}
      <Lbl x={x3 - 66} y={cs.oy - cs.u * 2 - 34} w={50} align="right" start={L(scene, 1, 0.25)} size={52} color={INK}>4</Lbl>
      <Seg cs={cs} axis="x" from={3} to={GEN.a} color={G} start={L(scene, 1, 0.3)} label={T('p', 52, G)} />
      <Lbl x={cs.ox + cs.u * 1.5 - 25} y={cs.oy - cs.u * 4 - 64} w={50} align="center" start={L(scene, 1, 0.55)} size={52} color={INK}>3</Lbl>
      <Seg cs={cs} axis="y" from={4} to={GEN.b} color={PU} start={L(scene, 1, 0.6)} label={T('q', 52, PU)} />
      {/* equal angles */}
      <Arc cs={cs} vx={GEN.a} vy={0} a={GEN.a} b={GEN.b} start={L(scene, 2, 0.35)} />
      <Arc cs={cs} vx={3} vy={4} a={GEN.a} b={GEN.b} start={L(scene, 2, 0.55)} />
      {/* right panel */}
      <Card x={1000} y={150} w={820} size={48} color={G} start={L(scene, 1, 0.1)}>
        <span style={{ color: G }}>lower</span>: legs {T('4', 52)} and {T('p', 52, G)}
      </Card>
      <Card x={1000} y={280} w={820} size={48} color={PU} start={L(scene, 1, 0.45)}>
        <span style={{ color: PU }}>upper</span>: legs {T('3', 52)} and {T('q', 52, PU)}
      </Card>
      <Chip x={1000} y={430} start={L(scene, 2, 0.5)} color={AMB} solid size={52}>same angles: similar!</Chip>
      <TexRow x={1400} w={800} y={520} tex={`\\dfrac{${tc(PU, 'q')}}{3}=\\dfrac{4}{${tc(G, 'p')}}`} size={64} start={L(scene, 3, 0.3)} />
      <TexRow x={1400} w={800} y={710} tex={`${tc(G, 'p')}\\times ${tc(PU, 'q')}=12`} size={80} box={OK} start={L(scene, 4, 0.35)} glow={L(scene, 4, 0.35)} />
      <Chip x={1620} y={540} start={L(scene, 4, 0.55)} color={OK} solid size={46}>always!</Chip>
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

// ============================================================ sol1-tilt
const ROWS: [number, number][] = [[2, 6], [4, 3], [6, 2]];
export const Tilt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 0, 0.35), t2 = L(scene, 0, 0.68);
  const a = f >= L(scene, 1, 0) ? 7 : f >= t2 ? 9 : f >= t1 ? 7 : 5;
  const row = f >= L(scene, 1, 0) ? 1 : f >= t2 ? 2 : f >= t1 ? 1 : 0;
  const starts = [L(scene, 0, 0.05), t1, t2];
  const hi = f >= L(scene, 1, 0.15) ? ease(f, L(scene, 1, 0.15), 10) : 0;
  return (
    <>
      <Axes cs={cs} />
      <Ln cs={cs} a={a} b={bOf(a)} color={INK} aText={T('a')} bText={T('b')} />
      <Seg cs={cs} axis="x" from={3} to={a} color={G} start={-999} />
      <Seg cs={cs} axis="y" from={4} to={bOf(a)} color={PU} start={-999} />
      <Drops cs={cs} start={-999} />
      <Pt cs={cs} />
      {ROWS.map(([p, q], i) => (
        <TexRow key={i} x={1400} w={800} y={150 + i * 120} size={60} start={starts[i]} tex={`${tc(G, `p=${p}`)},\\ ${tc(PU, `q=${q}`)},\\ p\\times q=12`} />
      ))}
      <div style={{ position: 'absolute', left: 1010, top: 138 + 120 * 1, width: 780, height: 100, border: `5px solid ${OK}`, borderRadius: 18, opacity: hi }} />
      <span style={{ display: 'none' }}>{row}</span>
      <TexRow x={1400} w={800} y={520} size={76} box={GREY} tex={'a+b=14'} start={L(scene, 1, 0.5)} />
      <TexRow x={1400} w={850} y={680} size={48} box={C.violet} tex={'p\\times q=12\\ \\to\\ \\text{smallest }p+q\\,?'} start={L(scene, 2, 0.35)} />
    </>
  );
};

void [A_BEST];
