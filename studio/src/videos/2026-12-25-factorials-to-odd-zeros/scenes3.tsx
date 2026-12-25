import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Board, Card, Chart, Chime, Chip, type Geo, Lbl, Mk, NEVER, QCard, Svg, TexAt, Tile125, TICK, win } from './parts';

const L = at;
type Sc = Parameters<SceneComponent>[0]['scene'];
const end = (scene: Sc, i: number) => L(scene, i, 0) + scene.lines[i].frames;

// ============================================================ traps
const Box: React.FC<{ x: number; y: number; t: string; start: number; end?: number; bad?: boolean }> = ({ x, y, t, start, end, bad }) => {
  const f = useCurrentFrame();
  const a = win(f, start, end);
  if (a <= 0) return null;
  const s = ease(f, start + 14, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 120, height: 90, boxSizing: 'border-box', opacity: a, border: `5px solid ${bad ? C.red : C.amber}`, borderRadius: 18, background: '#fff', textAlign: 'center', fontSize: 44, fontWeight: 900, lineHeight: '80px', color: bad && s > 0.5 ? C.muted : C.ink, textDecoration: bad && s > 0.5 ? 'line-through' : undefined, textDecorationColor: C.red, textDecorationThickness: 6 }}>{t}</div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [a, c, d1, d2, e] = [0, 1, 2, 3, 4].map((i) => L(scene, i, 0));
  const head = (label: string, i: number, to?: number) => (
    <Chip x={160} y={130} color={C.red} solid size={60} start={[a, c, d1, e][i] + 4} end={to}>{label}</Chip>
  );
  return (
    <>
      {head('Choice A: 50', 0, c)}
      {head('Choice C: 55', 1, d1)}
      {head('Choice D: 60', 2, e)}
      {head('Choice E: 63', 3)}
      <TexAt x={960} y={290} w={1000} size={96} start={a + 40} end={c} tex={'10\\times5=50'} />
      <div style={{ opacity: win(f, a + 100, c) * 0.4 }}><Tile125 start={a + 100} end={c} count="?" x={860} y={520} /></div>
      {f < c && <Mk x={980} y={496} ok={false} start={a + 130} />}
      <Lbl x={1060} y={500} w={560} size={48} color={C.red} start={a + 130} end={c}>forgot the lone 125</Lbl>

      <TexAt x={960} y={290} w={1000} size={96} start={c + 40} end={d1} tex={'11\\times5=55'} />
      {['125', '126', '127', '128', '129'].map((t, i) => <Box key={t} x={625 + 134 * i} y={480} t={t} start={c + 100 + 8 * i} end={d1} bad={i > 0} />)}
      <Lbl x={960} y={600} w={900} align="center" size={50} color={C.red} start={c + 170} end={d1}>126-129: out of range</Lbl>

      <TexAt x={960} y={270} w={1500} size={80} start={d1 + 30} end={d2} tex={'0,1,2,3,4,5,6,\\ldots,24'} />
      <Lbl x={960} y={420} w={1000} align="center" size={60} color={C.red} start={d1 + 110} end={d2}>25 → only +1</Lbl>

      <TexAt x={960} y={250} w={1500} size={80} start={d2 + 20} end={e} tex={'1,3,5,\\ldots,23'} />
      <TexAt x={960} y={390} w={900} size={96} start={d2 + 100} end={e} color={C.red} tex={'12\\times5=60'} />

      <TexAt x={960} y={240} w={1500} size={76} start={e + 30} tex={'n=1,3,5,\\ldots,125'} />
      <Lbl x={960} y={350} w={900} align="center" size={64} color={C.red} start={e + 70}><span style={{ textDecoration: f > e + 110 ? "line-through" : undefined }}>63 odd values</span></Lbl>
      <TexAt x={960} y={500} w={900} size={84} start={e + 140} tex={'3!=6'} />
      <Lbl x={960} y={630} w={1500} align="center" size={46} start={e + 170}>n = 3 is odd, but 3! ends in 0 zeros (even)</Lbl>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={230} w={1600} size={58} to="57" changed={L(scene, 0, 0.45)} />
    <Chip x={160} y={570} color={C.amber} size={52} start={L(scene, 0, 0.5)}>125 → 57</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120} y={210} w={1000} size={46} to="57" changed={0} />
    <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const over = { 11: { range: '55-57' } };
  const oddK = [1, 3, 6, 8];
  return (
    <>
      <Board tiles={12} over={over}
        show={(k) => (k === 10 ? l1 + 20 : k === 11 ? l2 + 10 : 0)}
        fill={(k) => (k === 10 ? l1 + 40 : k === 11 ? l2 + 24 : 0)}
        green={(k) => (oddK.includes(k) ? L(scene, 0, 0.45 + 0.1 * oddK.indexOf(k)) : k === 11 ? l2 + 0.6 * scene.lines[2].frames : NEVER)} />
      <TexAt x={1500} y={190} w={600} size={72} start={L(scene, 0, 0.75)} tex={'10+10=20'} />
      <TexAt x={1500} y={310} w={600} size={64} start={l1 + 40} tex={'50=2\\times5\\times5'} />
      <TexAt x={1500} y={430} w={600} size={72} start={l1 + 100} tex={'10+2=12'} />
      <TexAt x={1500} y={550} w={600} size={72} start={l2 + 50} tex={'12+1=13'} />
      {['55', '56', '57', '58', '59'].map((t, i) => <Box key={t} x={160 + 134 * i} y={560} t={t} start={l3 + 10 + 10 * i} bad={i > 2} />)}
      <Lbl x={160} y={670} w={800} size={44} color={C.muted} start={l3 + 90}>58 and 59 are beyond 57</Lbl>
      <TexAt x={1500} y={690} w={600} size={88} color={C.green} start={l4 + 10} tex={'20+3=23'} />
      <Chime start={end(scene, 4)} />
    </>
  );
};

// ============================================================ recap
const MINI: Geo = { ox: 260, sx: 42, oy: 600, sy: 62, r: 11 };
export const Recap: SceneComponent = ({ scene }) => {
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0);
  return (
    <>
      <Chart g={MINI} appear={(n) => l0 + 20 + n * 3} />
      <Lbl x={960} y={90} w={1200} align="center" size={64} start={l0 + 10} end={l1}>Count in steps of 5</Lbl>
      <Lbl x={960} y={90} w={1400} align="center" size={64} color={C.violet} start={l1 + 10} end={L(scene, 2, 0)}>25 → +2, 125 → +3</Lbl>
      <Lbl x={960} y={740} w={1400} align="center" size={56} color={C.red} start={l1 + 70} end={L(scene, 2, 0)}>Where does the last step end?</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
