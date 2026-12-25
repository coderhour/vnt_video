import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Card, Chime, Chip, GRN, INK, Lbl, M, Pills, QCard, RED, Show, T, TICK, Tile, VIO } from './parts';

const GOLD = '#d98200';
const MiniTrio: React.FC<{ x: number; y: number; nums: number[]; c: string }> = ({ x, y, nums, c }) => (
  <>{nums.map((n, i) => <Tile key={i} x={x + i * 100} y={y} s={80} n={n} c={c} />)}</>
);

// ============================================================ traps
const SETS = (a: string[]) => a.join('  ');
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pills x={70} y={110} start={-20} marks={[
        { i: 0, t: l(0, 0.05), c: RED }, { i: 1, t: l(1, 0.05), c: RED }, { i: 3, t: l(3, 0.05), c: RED }, { i: 4, t: l(4, 0.05), c: RED },
      ]} />
      <Show a={l(0, 0.1)} b={l(1)}>
        <M center x={700} y={330} tex={T`78+66=144`} size={90} />
        <Lbl x={1060} y={340} a={l(0, 0.5)} size={64} weight={900} color={RED}>+ 16 missing!</Lbl>
      </Show>
      <Show a={l(1, 0.1)} b={l(3)}>
        <M x={80} y={235} tex={T`144+10=154`} size={64} />
        <Lbl x={80} y={330} size={36} weight={900} color={VIO}>whole-number ratios:</Lbl>
        <Lbl x={80} y={385} a={l(1, 0.3)} size={40} color={VIO}>×2  {SETS(['{1, 2, 4}', '{2, 4, 8}', '{3, 6, 12}'])}</Lbl>
        <Lbl x={80} y={440} a={l(1, 0.4)} size={40} color={VIO}>×2  {SETS(['{4, 8, 16}', '{5, 10, 20}', '{6, 12, 24}'])}</Lbl>
        <Lbl x={80} y={495} a={l(1, 0.55)} size={40} color={VIO}>×3  {SETS(['{1, 3, 9}', '{2, 6, 18}'])}</Lbl>
        <Lbl x={80} y={550} a={l(1, 0.7)} size={40} color={VIO}>×4  {'{1, 4, 16}'}</Lbl>
        <Lbl x={80} y={605} a={l(1, 0.85)} size={40} color={VIO}>×5  {'{1, 5, 25}'}</Lbl>
      </Show>
      <Show a={l(2, 0.1)} b={l(3)}>
        <Lbl x={1000} y={330} size={36} weight={900} color={RED}>fraction ratios, missed:</Lbl>
        <Lbl x={1000} y={385} a={l(2, 0.25)} size={40} color={RED}>×3/2  {SETS(['{4, 6, 9}', '{8, 12, 18}'])}</Lbl>
        <Lbl x={1000} y={440} a={l(2, 0.4)} size={40} color={RED}>×4/3  {'{9, 12, 16}'}</Lbl>
        <Lbl x={1000} y={495} a={l(2, 0.55)} size={40} color={RED}>×5/2  {'{4, 10, 25}'}</Lbl>
        <Lbl x={1000} y={550} a={l(2, 0.7)} size={40} color={RED}>×5/3  {'{9, 15, 25}'}</Lbl>
        <Lbl x={1000} y={605} a={l(2, 0.85)} size={40} color={RED}>×5/4  {'{16, 20, 25}'}</Lbl>
        <Card x={1000} y={680} w={800} size={40} color={RED}>6 sets missed</Card>
      </Show>
      <Show a={l(3, 0.1)} b={l(4)}>
        <M center x={960} y={300} tex={T`144+10+6+6=166`} size={80} />
        <MiniTrio x={560} y={520} nums={[4, 6, 9]} c={VIO} /><MiniTrio x={1060} y={520} nums={[9, 6, 4]} c={VIO} />
        <Lbl center x={960} y={500} size={64} weight={900}>=</Lbl>
        <Lbl center x={960} y={600} size={44} color={RED}>4, 6, 9 and 9, 6, 4 are the same set</Lbl>
      </Show>
      <Show a={l(4, 0.1)}>
        <M center x={960} y={300} tex={T`2\times144=288`} size={80} />
        <MiniTrio x={560} y={520} nums={[2, 4, 6]} c={GRN} /><MiniTrio x={1060} y={520} nums={[6, 4, 2]} c={GRN} />
        <Lbl center x={960} y={500} size={64} weight={900}>=</Lbl>
        <Lbl center x={960} y={600} size={44} color={RED}>2, 4, 6 and 6, 4, 2 are the same set</Lbl>
        <Lbl center x={960} y={680} a={l(4, 0.6)} size={46} weight={900} color={RED}>+ 0 geometric</Lbl>
      </Show>
    </>
  );
};

// ============================================================ variant / try2
export const Variant: SceneComponent = ({ scene }) => (
  <QCard x={110} y={200} w={1700} size={56} n={16} a={0} hlSet={at(scene, 0, 0.6)} />
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={150} w={1130} size={44} n={16} a={-20} hlSet={-20} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const end3 = at(scene, 3, 1) - 8;
  return (
    <>
      <Show a={l(0, 0.05)} b={l(1)}>
        {Array.from({ length: 8 }, (_, k) => <Tile key={k} x={140 + 100 * k} y={250} s={76} n={2 * k + 1} c={C.blue} fs={36} />)}
        {Array.from({ length: 8 }, (_, k) => <Tile key={k} x={140 + 100 * k} y={420} s={76} n={2 * k + 2} c={C.amber} fs={36} />)}
        <Lbl x={1000} y={218} a={l(0, 0.4)} size={40} color={C.blue}>8 odds</Lbl>
        <Lbl x={1000} y={388} a={l(0, 0.4)} size={40} color={C.amber}>8 evens</Lbl>
        <M x={1000} y={270} a={l(0, 0.5)} tex={T`8\times7\div2=28`} size={56} />
        <M x={1000} y={440} a={l(0, 0.6)} tex={T`8\times7\div2=28`} size={56} />
        <M x={1000} y={590} a={l(0, 0.8)} tex={T`28+28=56`} size={72} />
      </Show>
      <Chip x={1440} y={105} a={l(0, 0.85)} color={GRN} size={38}>Arithmetic: 56</Chip>
      <Show a={l(1, 0.05)}>
        <Lbl x={80} y={180} size={42} weight={900} color={VIO}>bottom 2</Lbl>
        <Lbl x={330} y={180} a={l(1, 0.2)} size={44} color={VIO}>{'{1, 2, 4}  {2, 4, 8}  {3, 6, 12}  {4, 8, 16}'}</Lbl>
        <Lbl x={1300} y={180} a={l(1, 0.7)} size={44} weight={900} color={GRN}>4</Lbl>
      </Show>
      <Show a={l(2, 0.05)}>
        <Lbl x={80} y={270} size={42} weight={900} color={VIO}>bottom 3</Lbl>
        <Lbl x={330} y={270} a={l(2, 0.1)} size={44} color={VIO}>{'{1, 3, 9}  {4, 6, 9}'}</Lbl>
        <Lbl x={1300} y={270} a={l(2, 0.2)} size={44} weight={900} color={GRN}>2</Lbl>
        <Lbl x={80} y={360} size={42} weight={900} color={VIO}>bottom 4</Lbl>
        <Lbl x={330} y={360} a={l(2, 0.3)} size={44} color={VIO}>{'{1, 4, 16}  {9, 12, 16}'}</Lbl>
        <Lbl x={1300} y={360} a={l(2, 0.4)} size={44} weight={900} color={GRN}>2</Lbl>
        <M x={80} y={450} a={l(2, 0.55)} tex={T`5^2=25>16`} size={52} color={RED} />
        <M center x={900} y={600} a={l(2, 0.75)} tex={T`4+2+2=8`} size={68} />
      </Show>
      <Chip x={1440} y={175} a={l(2, 0.8)} color={VIO} size={38}>Geometric: 8</Chip>
      <Show a={l(3, 0.05)}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: C.bg }} />
        <M center x={960} y={300} a={l(3, 0.05)} tex={T`56+8=64`} size={150} color={C.green} />
      </Show>
      <Chime start={end3} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={210} y={230} w={1500} a={l(0, 0.1)} color={GRN} size={60}><span style={{ color: GRN }}>Arithmetic:</span> two ends, both odd or both even</Card>
      <Card x={210} y={430} w={1500} a={l(1, 0.1)} color={VIO} size={60}><span style={{ color: VIO }}>Geometric:</span> fraction ratios count too (4, 6, 9)</Card>
      <Chip x={210} y={640} a={l(1, 0.65)} color={C.green} size={50}>overlap = 0 ✓ nothing counted twice</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};
void [INK, GOLD, Pills];
