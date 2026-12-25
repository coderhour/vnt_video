import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { Chip, GRN, Label, Mk, Pieces, RED, SUC, VIO, AMB, tG, tV } from '../2026-11-15-abcabc-div-88/parts';
import { CHIME, CHOICES, ChoiceRow, Cell, Ph, QuestionCard, Rows, Slots, Strip, STEP, TICK, TEAM, Z, baseCells, cellsOf, x0 } from './parts';

const B4 = baseCells('2026');

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 9) * 10;
  return (
    <>
      <Strip x={x0(4)} y={470} cells={B4} />
      <Strip x={x0(4) + 1.5 * STEP} y={200 + bob} cells={[{ t: '?', y: true }]} />
      <Chip x={960} w={600} y={700} start={Z(scene, 0, 0.5)} color={GRN} size={64}><Tex tex="\div 11\ ?" size={64} color={GRN} /></Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ opacity: ease(f, Z(scene, 1, 0), 14) }}>
        <QuestionCard x={150} y={90} w={1620} size={50} />
      </div>
      <Strip x={x0(4)} y={440} cells={B4} />
      <Slots y={440} n={4} start={(k) => Z(scene, 2, 0.05 + 0.1 * k)} blink={[Z(scene, 2, 0.35), 0]} />
      <ChoiceRow x={470} y={700} show={(i) => Z(scene, 4, 0.15 + 0.15 * i)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <Strip x={x0(4)} y={330} cells={B4} />
    <Slots y={330} n={4} start={() => -30} numStart={Z(scene, 0, 0.3)} />
    <Chip x={x0(4) - 25} w={300} y={250} start={Z(scene, 1, 0.55)} color={RED} size={48}>front: not 0</Chip>
    <Chip x={960} w={700} y={640} start={Z(scene, 1, 0.12)} color={AMB} size={60}>new digit: 0 to 9</Chip>
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={90} w={1180} size={42} />
    <Strip x={170} y={470} cells={B4} s={0.85} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-rule
export const Sol1Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const col = f >= Z(scene, 1, 0.1);
  const cells: Cell[] = [1, 2, 3, 4, 5].map((n, i) => ({ t: String(n), num: true, dash: true, c: col ? TEAM[i] : undefined }));
  return (
    <>
      <Strip x={x0(5)} y={150} cells={cells} />
      <Chip x={x0(5)} y={370} start={Z(scene, 1, 0.2)} color={GRN} size={52}>green team: 1, 3, 5</Chip>
      <Chip x={x0(5)} y={460} start={Z(scene, 1, 0.62)} color={VIO} size={52}>purple team: 2, 4</Chip>
      <Pieces x={960} w={1700} y={600} size={64} pieces={[{ tex: `${tG('\\text{green sum}')} = ${tV('\\text{purple sum}')}`, t: Z(scene, 2, 0.4) }]} />
      <Pieces x={960} w={1700} y={710} size={64} pieces={[{ tex: '\\text{or differ by } 11,\\ 22,\\ \\dots', t: Z(scene, 2, 0.68) }]} />
    </>
  );
};

// ============================================================ sol1 rows
const ROWS = (scene: Parameters<SceneComponent>[0]['scene'], upto: number, tm: { r1?: number; r2?: number; r3?: number; r4?: number; r5?: number }) => {
  const all = [
    { label: 'spot 1', num: '92026', start: tm.r1 ?? -30 },
    { label: 'spot 2', num: '26026', start: tm.r2 ?? -30 },
    { label: 'spot 3', num: '20526', start: tm.r3 ?? -30 },
    { label: 'spot 4', bad: true, start: tm.r4 ?? -30 },
    { label: 'spot 5', num: '20262', start: tm.r5 ?? -30 },
  ];
  return all.slice(0, upto);
};

// ============================================================ sol1-front
export const Sol1Front: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nine = f >= Z(scene, 2, 0.45);
  const cells = cellsOf('2026', 0, nine ? '9' : '?', f >= Z(scene, 0, 0.1));
  return (
    <>
      <Rows items={ROWS(scene, 1, { r1: Z(scene, 2, 0.6) })} />
      <Strip x={x0(5) + 140} y={110} cells={cells} />
      <Pieces x={700} y={320} size={64} pieces={[{ tex: `${tG('{?} + 0 + 6')}`, t: Z(scene, 0, 0.25) }]} />
      <Pieces x={700} y={410} size={64} pieces={[{ tex: `${tV('2 + 2')}`, t: Z(scene, 0, 0.7) }]} />
      <Pieces x={700} y={520} size={64} pieces={[{ tex: '\\text{lead} = {?} + 2', t: Z(scene, 1, 0.1), box: AMB }]} />
      <Pieces x={700} y={640} size={64} pieces={[{ tex: '3 \\text{ to } 11', t: Z(scene, 1, 0.65) }]} />
      <Pieces x={1180} y={640} size={64} pieces={[{ tex: '\\text{lead} = 11', t: Z(scene, 2, 0.05), box: GRN }]} />
      <Mk x={1560} y={650} ok start={Z(scene, 2, 0.45)} />
    </>
  );
};

// ============================================================ sol1-middle
export const Sol1Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = Z(scene, 0, 0), b = Z(scene, 2, 0), c = Z(scene, 4, 0);
  const six = f >= Z(scene, 1, 0.6), five = f >= Z(scene, 3, 0.67);
  return (
    <>
      <Rows items={ROWS(scene, 4, { r2: Z(scene, 1, 0.9), r3: Z(scene, 3, 0.95), r4: Z(scene, 5, 0.75) })} />
      <Ph a={a} b={b}>
        <Strip x={x0(5) + 140} y={110} cells={cellsOf('2026', 1, six ? '6' : '?', true)} />
        <Pieces x={700} y={340} size={64} pieces={[{ tex: tG('2 + 0 + 6 = 8'), t: Z(scene, 0, 0.45) }]} />
        <Pieces x={700} y={440} size={64} pieces={[{ tex: tV('{?} + 2'), t: Z(scene, 0, 0.8) }]} />
        <Chip x={700} y={560} start={Z(scene, 1, 0.2)} color={AMB} size={56}>they must tie</Chip>
        <Pieces x={1130} y={550} size={64} pieces={[{ tex: '8 = 6 + 2', t: Z(scene, 1, 0.6), box: GRN }]} />
        <Chip x={1100} y={430} start={Z(scene, 1, 0.0)} color={RED} size={48}>gap: 6 at most</Chip>
      </Ph>
      <Ph a={b} b={c}>
        <Strip x={x0(5) + 140} y={110} cells={cellsOf('2026', 2, five ? '5' : '?', true)} />
        <Pieces x={700} y={340} size={64} pieces={[{ tex: tG('2 + {?} + 6 = 8 + {?}'), t: Z(scene, 2, 0.45) }]} />
        <Pieces x={700} y={440} size={64} pieces={[{ tex: tV('0 + 2 = 2'), t: Z(scene, 2, 0.8) }]} />
        <Pieces x={700} y={560} size={64} pieces={[{ tex: '\\text{lead} = 6 \\text{ to } 15', t: Z(scene, 3, 0.2) }]} />
        <Pieces x={700} y={680} size={64} pieces={[{ tex: '\\text{lead} = 11', t: Z(scene, 3, 0.5), box: GRN }]} />
        <Mk x={1130} y={690} ok start={Z(scene, 3, 0.75)} />
      </Ph>
      <Ph a={c}>
        <Strip x={x0(5) + 140} y={110} cells={cellsOf('2026', 3, '?', true)} />
        <Pieces x={700} y={340} size={64} pieces={[{ tex: tG('2 + 2 + 6 = 10'), t: Z(scene, 4, 0.45) }]} />
        <Pieces x={700} y={440} size={64} pieces={[{ tex: tV('{?}'), t: Z(scene, 4, 0.8) }]} />
        <Pieces x={700} y={560} size={64} pieces={[{ tex: '\\text{lead} = 10 - {?}', t: Z(scene, 5, 0.1) }]} />
        <Pieces x={700} y={680} size={64} pieces={[{ tex: '1 \\text{ to } 10', t: Z(scene, 5, 0.35) }]} />
        <Chip x={1040} y={685} start={Z(scene, 5, 0.55)} color={RED} size={48}>not 0, not 11</Chip>
        <Mk x={1500} y={685} ok={false} start={Z(scene, 5, 0.7)} />
      </Ph>
    </>
  );
};

// ============================================================ sol1-end
export const Sol1End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const two = f >= Z(scene, 1, 0.59);
  const l3 = Z(scene, 2, 0);
  return (
    <>
      <Rows items={ROWS(scene, 5, { r5: Z(scene, 1, 0.85) })} hl={Z(scene, 2, 0.4)} />
      <Ph a={0} b={l3}>
        <Strip x={x0(5) + 140} y={110} cells={cellsOf('2026', 4, two ? '2' : '?', true)} />
        <Pieces x={700} y={340} size={64} pieces={[{ tex: tG('2 + 2 + {?}'), t: Z(scene, 0, 0.45) }]} />
        <Pieces x={700} y={440} size={64} pieces={[{ tex: tV('0 + 6 = 6'), t: Z(scene, 0, 0.8) }]} />
        <Chip x={700} y={560} start={Z(scene, 1, 0.15)} color={AMB} size={56}>they must tie</Chip>
        <Chip x={1100} y={430} start={Z(scene, 1, 0.0)} color={RED} size={48}>gap: 7 at most</Chip>
        <Pieces x={1130} y={550} size={64} pieces={[{ tex: '4 + 2 = 6', t: Z(scene, 1, 0.59), box: GRN }]} />
      </Ph>
      <ChoiceRow x={470} y={700} show={(i) => Z(scene, 2, 0.5 + 0.06 * i)} marks={{ 2: { c: 'green', a: Z(scene, 3, 0.4) } }} />
      <Answer x={1560} y={330} value="4" start={Z(scene, 3, 0.45)} chime={CHIME} />
    </>
  );
};
