import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Ab, AM, CHIME, Choices, GR, Lbl, OK, ON, PU, RED, TabStrip, TableH, TexAt, Trio, trioLayout, tc, win, type Col } from './parts';

const L = at;
const FIG: [number, number, number, number] = [1250, 440, 610, 400];

/** The polygons for the current frame: list of [from-frame, ns, labels] (latest wins); `end` hides them. */
const Fig: React.FC<{ seq: [number, number[], string[]][]; end?: number; zoom?: boolean; id: string; note?: React.ReactNode }> = ({ seq, end, zoom, id }) => {
  const f = useCurrentFrame();
  const cur = seq.reduce<[number, number[], string[]] | null>((k, q) => (f >= q[0] ? q : k), null);
  if (!cur) return null;
  const { s } = trioLayout(cur[1], FIG);
  return <Trio ns={cur[1]} box={FIG} labels={cur[2]} start={cur[0]} end={end} zoom={zoom ? { cx: 1560, cy: 300, r: 120, k: Math.min(7, 100 / s), id } : undefined} />;
};
const lab = (ns: number[]) => ns.map((n) => (n === 42 ? '42 sides' : String(n)));
const eqX = 100;
const RA = 195, RB = 347, TY = 485; // row A, row B (the bounds, then the calc line), table top
const ES = 48;

// ============================================================ a = 3
export const SolThree: SceneComponent = ({ scene }) => {
  const cols: Col[] = [
    { b: '7', left: String.raw`\dfrac{1}{42}`, c: '42', tb: L(scene, 1, 0.72), tl: L(scene, 2, 0.55), tc: L(scene, 2, 0.8) },
    { b: '8', left: String.raw`\dfrac{1}{24}`, c: '24', tb: L(scene, 1, 0.76), tl: L(scene, 3, 0.2), tc: L(scene, 3, 0.3) },
    { b: '9', left: String.raw`\dfrac{1}{18}`, c: '18', tb: L(scene, 1, 0.8), tl: L(scene, 3, 0.45), tc: L(scene, 3, 0.55) },
    { b: '10', left: String.raw`\dfrac{1}{15}`, c: '15', tb: L(scene, 1, 0.84), tl: L(scene, 3, 0.7), tc: L(scene, 3, 0.8) },
    { b: '11', left: String.raw`\dfrac{5}{66}`, c: '13.2', bad: true, tb: L(scene, 1, 0.88), tl: L(scene, 4, 0.3), tc: L(scene, 4, 0.7) },
    { b: '12', left: String.raw`\dfrac{1}{12}`, c: '12', tb: L(scene, 1, 0.92), tl: L(scene, 5, 0.25), tc: L(scene, 5, 0.5) },
  ];
  const calc = (a: number, b: number, e: number, tex: string, color?: string) => ({ t: L(scene, a, b), e: L(scene, a, e), tex, color });
  return (
    <>
      <TabStrip x={620} y={36} active={[[ON, 0]]} done={[[0, L(scene, 5, 0.85), '5 triples']]} />
      <TexAt x={eqX} y={RA} start={L(scene, 0, 0.2)} tex={String.raw`\dfrac{1}{2}-\dfrac{1}{3}=\dfrac{1}{6}`} size={ES} />
      <TexAt x={640} y={RA} start={L(scene, 0, 0.6)} tex={String.raw`\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{6}`} size={ES} />
      <TexAt x={eqX} y={RB} start={L(scene, 1, 0.2)} end={L(scene, 2, 0)} tex={String.raw`\dfrac{1}{b}<\dfrac{1}{6}\ \to\ b>6`} size={ES} />
      <TexAt x={700} y={RB} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} tex={String.raw`\dfrac{1}{b}\ge\dfrac{1}{12}\ \to\ b\le12`} size={ES} />
      <Lbl x={400} y={610} start={L(scene, 1, 0.55)} end={L(scene, 2, 0.05)} size={48} color={C.muted}>b ≤ c, so <i>1/b</i> is the bigger half</Lbl>
      <TexAt x={640} y={RB + 32} start={L(scene, 2, 0.1)} end={L(scene, 4, 0.45)} tex={String.raw`7\le b\le12`} size={ES} color={C.muted} />
      <TableH y={TY} cols={cols} />
      <TexAt x={eqX} y={RB} start={L(scene, 2, 0.1)} end={L(scene, 3, 0.1)} tex={String.raw`\dfrac{1}{6}-\dfrac{1}{7}=\dfrac{1}{42}`} size={ES} />
      <TexAt x={eqX} y={RB} start={L(scene, 3, 0.1)} end={L(scene, 3, 0.4)} tex={String.raw`\dfrac{1}{6}-\dfrac{1}{8}=\dfrac{1}{24}`} size={ES} />
      <TexAt x={eqX} y={RB} start={L(scene, 3, 0.4)} end={L(scene, 3, 0.68)} tex={String.raw`\dfrac{1}{6}-\dfrac{1}{9}=\dfrac{1}{18}`} size={ES} />
      <TexAt x={eqX} y={RB} start={L(scene, 3, 0.68)} end={L(scene, 4, 0.05)} tex={String.raw`\dfrac{1}{6}-\dfrac{1}{10}=\dfrac{1}{15}`} size={ES} />
      <TexAt x={eqX} y={RB} start={L(scene, 4, 0.1)} end={L(scene, 5, 0.1)} tex={String.raw`\dfrac{1}{6}-\dfrac{1}{11}=\dfrac{5}{66}`} size={ES} />
      <TexAt x={760} y={RB + 32} start={L(scene, 4, 0.5)} end={L(scene, 5, 0.1)} tex={String.raw`66\div5=13.2\text{ sides}`} size={ES} color={RED} />
      <TexAt x={eqX} y={RB} start={L(scene, 5, 0.1)} tex={String.raw`\dfrac{1}{6}-\dfrac{1}{12}=\dfrac{1}{12}`} size={ES} />
      <Fig id="z3" zoom end={L(scene, 4, 0.05)} seq={[
        [L(scene, 2, 0.4), [3, 7, 42], lab([3, 7, 42])],
        [L(scene, 3, 0.15), [3, 8, 24], lab([3, 8, 24])],
        [L(scene, 3, 0.4), [3, 9, 18], lab([3, 9, 18])],
        [L(scene, 3, 0.68), [3, 10, 15], lab([3, 10, 15])],
      ]} />
      <Fig id="z3b" zoom seq={[[L(scene, 5, 0.3), [3, 12, 12], lab([3, 12, 12])]]} />
    </>
  );
};

// ============================================================ a = 4
export const SolFour: SceneComponent = ({ scene }) => {
  const cols: Col[] = [
    { b: '5', left: String.raw`\dfrac{1}{20}`, c: '20', tb: L(scene, 0, 0.7), tl: L(scene, 1, 0.1), tc: L(scene, 1, 0.2) },
    { b: '6', left: String.raw`\dfrac{1}{12}`, c: '12', tb: L(scene, 0, 0.75), tl: L(scene, 1, 0.4), tc: L(scene, 1, 0.5) },
    { b: '7', left: String.raw`\dfrac{3}{28}`, c: '28/3', bad: true, tb: L(scene, 0, 0.8), tl: L(scene, 2, 0.15), tc: L(scene, 2, 0.35) },
    { b: '8', left: String.raw`\dfrac{1}{8}`, c: '8', tb: L(scene, 0, 0.85), tl: L(scene, 1, 0.7), tc: L(scene, 1, 0.8) },
  ];
  return (
    <>
      <TabStrip x={620} y={36} active={[[ON, 1]]} done={[[0, ON, '5 triples'], [1, L(scene, 2, 0.8), '3 triples']]} />
      <TexAt x={eqX} y={RA} start={L(scene, 0, 0.2)} tex={String.raw`\dfrac{1}{2}-\dfrac{1}{4}=\dfrac{1}{4}`} size={ES} />
      <TexAt x={640} y={RA} start={L(scene, 0, 0.35)} tex={String.raw`\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{4}`} size={ES} />
      <TexAt x={eqX} y={RB} start={L(scene, 0, 0.6)} end={L(scene, 1, 0)} tex={String.raw`\dfrac{1}{8}\le\dfrac{1}{b}<\dfrac{1}{4}\ \to\ b=5,6,7,8`} size={ES} />
      <TexAt x={640} y={RB + 32} start={L(scene, 1, 0.1)} tex={String.raw`5\le b\le8`} size={ES} color={C.muted} />
      <TableH y={TY} cols={cols} />
      <TexAt x={eqX} y={RB} start={L(scene, 1, 0.05)} end={L(scene, 1, 0.35)} tex={String.raw`\dfrac{1}{4}-\dfrac{1}{5}=\dfrac{1}{20}`} size={ES} />
      <TexAt x={eqX} y={RB} start={L(scene, 1, 0.35)} end={L(scene, 1, 0.65)} tex={String.raw`\dfrac{1}{4}-\dfrac{1}{6}=\dfrac{1}{12}`} size={ES} />
      <TexAt x={eqX} y={RB} start={L(scene, 1, 0.65)} end={L(scene, 2, 0.05)} tex={String.raw`\dfrac{1}{4}-\dfrac{1}{8}=\dfrac{1}{8}`} size={ES} />
      <TexAt x={eqX} y={RB} start={L(scene, 2, 0.1)} tex={String.raw`\dfrac{1}{4}-\dfrac{1}{7}=\dfrac{3}{28}`} size={ES} color={RED} />
      <Fig id="z4" end={L(scene, 2, 0.05)} seq={[
        [L(scene, 1, 0.1), [4, 5, 20], ['4', '5', '20']],
        [L(scene, 1, 0.4), [4, 6, 12], ['4', '6', '12']],
        [L(scene, 1, 0.7), [4, 8, 8], ['4', '8', '8']],
      ]} />
      <Lbl x={1555} y={378} start={L(scene, 1, 0.78)} end={L(scene, 2, 0.05)} size={44} color={GR} align="center">our floor</Lbl>
    </>
  );
};

// ============================================================ a = 5 and a = 6
export const SolRest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols: Col[] = [
    { b: '5', left: String.raw`\dfrac{1}{10}`, c: '10', tb: L(scene, 0, 0.8), tl: L(scene, 1, 0.2), tc: L(scene, 1, 0.3) },
    { b: '6', left: String.raw`\dfrac{2}{15}`, c: '15/2', bad: true, tb: L(scene, 0, 0.85), tl: L(scene, 1, 0.65), tc: L(scene, 1, 0.8) },
  ];
  const e2 = L(scene, 2, 0.0), e3 = L(scene, 3, 0.0);
  const sum = L(scene, 3, 0.12), ten = L(scene, 3, 0.66), cst = L(scene, 3, 0.86);
  return (
    <>
      <TabStrip x={620} y={36} active={[[ON, 2], [L(scene, 2, 0.05), 3]]} done={[[0, ON, '5 triples'], [1, ON, '3 triples'], [2, L(scene, 1, 0.85), '1 triple'], [3, L(scene, 2, 0.8), '1 triple']]} />
      <TexAt x={eqX} y={RA} start={L(scene, 0, 0.1)} end={e2} tex={String.raw`\dfrac{1}{2}-\dfrac{1}{5}=\dfrac{3}{10}`} size={ES} />
      <TexAt x={640} y={RA} start={L(scene, 0, 0.3)} end={e2} tex={String.raw`\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{3}{10}`} size={ES} />
      <TexAt x={eqX} y={RB} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} tex={String.raw`\dfrac{1}{7}+\dfrac{1}{7}=\dfrac{2}{7}<\dfrac{3}{10}`} size={ES} />
      <TexAt x={760} y={RB + 32} start={L(scene, 0, 0.8)} end={L(scene, 1, 0)} tex={String.raw`\text{so }b\le6,\ \text{and }b\ge5`} size={ES} />
      <TexAt x={640} y={RB + 32} start={L(scene, 1, 0.1)} end={e2} tex={String.raw`b=5\text{ or }6`} size={ES} color={C.muted} />
      <div style={{ opacity: 1 - ease(f, e2, 8) }}><TableH y={TY} cols={cols} /></div>
      <TexAt x={eqX} y={RB} start={L(scene, 1, 0.1)} end={L(scene, 1, 0.55)} tex={String.raw`\dfrac{3}{10}-\dfrac{1}{5}=\dfrac{1}{10}`} size={ES} />
      <TexAt x={eqX} y={RB} start={L(scene, 1, 0.55)} end={e2} tex={String.raw`\dfrac{3}{10}-\dfrac{1}{6}=\dfrac{2}{15}`} size={ES} color={RED} />
      <Trio ns={[5, 5, 10]} box={FIG} labels={['5', '5', '10']} start={L(scene, 1, 0.25)} end={e2} />
      <TexAt x={eqX} y={208} start={L(scene, 2, 0.15)} end={e3} tex={String.raw`\dfrac{1}{2}-\dfrac{1}{6}=\dfrac{1}{3}=\dfrac{1}{6}+\dfrac{1}{6}`} size={60} />
      <Trio ns={[6, 6, 6]} box={[950, 330, 820, 480]} labels={['6', '6', '6']} start={L(scene, 2, 0.35)} end={e3} />
      <Ab x={960} y={230} start={sum} align="center" style={{ display: 'flex', alignItems: 'center' }}>
        <Tex tex={`${tc(GR, '5')}+${tc(PU, '3')}+${tc(AM, '1')}+${tc(OK, '1')}`} size={110} />
        <span style={{ opacity: ease(f, ten, 10) }}><Tex tex="{}=10" size={110} /></span>
      </Ab>
      <Ab x={420} y={520} start={sum} style={{ transform: 'none' }}>
        <Choices x={0} y={0} show={() => sum} mark={(i) => (i === 2 ? [cst, OK] : null)} />
      </Ab>
      <Sequence from={cst + 8} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};
void win; void PU;
