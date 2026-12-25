import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as Z, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { BURIED, BoxFaces, CHIME, ChoiceRow, Chip, Eq, GRN, Grid, Lab, NEVER, PAINT, QCard, Solid, Tally, TICK, VIO, isRing } from './parts';

const S = { u: 54, ox: 330, oy: 470 };
const QX = 760, QW = 1090;

// ============================================================ intro: the solid, a paint roller passes over it
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, Z(scene, 0, 0.35), 70);
  const rx = 640 + p * 640;
  return (
    <>
      <Solid n={4} m={2} u={64} ox={960} oy={520} paint={[p, p, p > 0.6 ? (p - 0.6) / 0.4 : 0]} />
      {p > 0 && p < 1 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={rx - 80} y={50} width={160} height={46} rx={14} fill={VIO} />
          <rect x={rx - 6} y={96} width={12} height={34} fill={C.muted} />
        </svg>
      )}
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = 1.2 * (1 - ease(f, Z(scene, 1, 0.5), 40));
  const paint = ease(f, Z(scene, 2, 0.3), 40);
  const tags = ease(f, Z(scene, 1, 0.8), 12);
  return (
    <>
      <Solid {...S} n={4} m={2} lift={lift} paint={paint} />
      <Chip x={450} y={130} start={Z(scene, 1, 0.45)} color={VIO}>2 × 2 × 2</Chip>
      <Chip x={170} y={730} start={Z(scene, 1, 0.8)} end={Z(scene, 3, 0.3)} color={C.ink}>4 × 4 × 4</Chip>
      <Chip x={170} y={730} start={Z(scene, 3, 0.5)} color={GRN} solid>72 unit cubes</Chip>
      <div style={{ opacity: ease(f, Z(scene, 1, 0), 14) * (tags > -1 ? 1 : 1) }}>
        <QCard x={QX} y={110} w={QW} size={44} text="main" hlA={Z(scene, 2, 0.4)} />
      </div>
      <ChoiceRow x={QX} y={640} show={(i) => Z(scene, 4, 0.15 + 0.14 * i)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = ease(f, Z(scene, 0, 0.25), 20) * (1 - ease(f, Z(scene, 1, 0), 12));
  const one = Z(scene, 1, 0.1);
  return (
    <>
      <Solid {...S} n={4} m={2} paint={1} glow={glow} />
      <Chip x={170} y={730} start={Z(scene, 0, 0.6)} color={C.muted}>bottom: no paint</Chip>
      <QCard x={QX} y={110} w={QW} size={40} text="main" hlA={Z(scene, 0, 0.3)} hlB={Z(scene, 1, 0.2)} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, one, 12) }} width={1920} height={1080}>
        <BoxFaces u={90} ox={1250} oy={760} x0={0} y0={0} z0={0} sx={1} sy={1} sz={1} />
      </svg>
      <Chip x={1420} y={690} start={Z(scene, 1, 0.55)} color={VIO}>0 painted faces?</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Solid {...S} n={4} m={2} paint={1} />
    <QCard x={700} y={110} w={620} size={38} text="main" />
    <Countdown scene={scene} seconds={5} x={1590} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-small
const outer = (n: number, cell: number, x: number, y: number) => `M ${x} ${y} h ${n * cell} v ${n * cell} h ${-n * cell} Z`;
export const Sol1Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = 1.3 * ease(f, Z(scene, 0, 0.15), 30);
  const edges = ease(f, Z(scene, 1, 0.35), 16);
  const fillT = Z(scene, 2, 0.1);
  const st = (i: number, j: number) => ({ fill: f >= fillT + 4 ? PAINT : '#fff', stroke: '#9aa3bd' });
  return (
    <>
      <Solid {...S} n={4} m={2} paint={1} lift={lift} />
      {[0, 1].map((k) => {
        const x = 900 + k * 380, y = 200;
        return (
          <div key={k} style={{ opacity: ease(f, Z(scene, 0, 0.25 + 0.15 * k), 14) }}>
            <Grid n={2} cell={140} x={x} y={y} style={st} />
            <svg style={{ position: 'absolute', left: 0, top: 0, opacity: edges }} width={1920} height={1080}>
              <path d={outer(2, 140, x, y)} fill="none" stroke={VIO} strokeWidth={14} strokeLinejoin="round" />
            </svg>
            <Lab x={x - 10} y={y + 300} start={Z(scene, 0, 0.3 + 0.15 * k)} size={40} w={300} align="left">{k === 0 ? 'Small cube: top layer' : 'Small cube: next layer'}</Lab>
          </div>
        );
      })}
      <Chip x={1010} y={640} start={Z(scene, 2, 0.5)} color={VIO}>0 clean cubes</Chip>
    </>
  );
};

// ============================================================ sol1-top
export const Sol1Top: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ring = Z(scene, 0, 0.55);
  const peel = ease(f, Z(scene, 1, 0.1), 24);
  const drop = ease(f, Z(scene, 2, 0.15), 24);
  const green = Z(scene, 2, 0.6);
  const cell = 100, gx = 250, gy = 235;
  const st = (i: number, j: number) => {
    if (isRing(4, i, j)) {
      const dx = (i === 0 ? -1 : i === 3 ? 1 : 0) * 40 * peel, dy = (j === 0 ? -1 : j === 3 ? 1 : 0) * 40 * peel;
      return { fill: f >= ring ? PAINT : '#fff', o: 1 - 0.85 * peel, dx, dy };
    }
    return { fill: f >= green ? GRN : '#fff', stroke: f >= green ? GRN : '#9aa3bd' };
  };
  return (
    <>
      <Lab x={gx - 10} y={125} start={0} size={40} w={560} color={C.muted}>Top layer of the big cube</Lab>
      <Grid n={4} cell={cell} x={gx} y={gy} style={st} />
      {drop > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: drop * (1 - 0.0) }} width={1920} height={1080}>
          <rect x={gx + cell + 6} y={gy + cell + 6 - (1 - drop) * 110} width={cell * 2 - 12} height={cell * 2 - 12} rx={14} fill="rgba(123,97,255,0.18)" stroke={VIO} strokeWidth={8} strokeDasharray="18 10" />
        </svg>
      )}
      <Lab x={760} y={380} start={Z(scene, 2, 0.15)} w={400} size={40} color={VIO}>small cube on top</Lab>
      <Chip x={760} y={450} start={green} color={GRN} solid>4 clean</Chip>
      <Tally x={1250} y={190} rows={[['Small cube', 0, 0], ['Top layer', 4, green]]} />
    </>
  );
};

// ============================================================ sol1-rest
export const Sol1Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g0 = Z(scene, 0, 0.8), g2 = Z(scene, 2, 0.3);
  const cell = 80;
  const mk = (green: number, buried: boolean) => (i: number, j: number) =>
    isRing(4, i, j) ? { fill: PAINT } : f >= green ? { fill: GRN, stroke: GRN } : buried ? { fill: BURIED } : { fill: '#fff', stroke: VIO, sw: 8 };
  return (
    <>
      {[0, 1].map((k) => (
        <div key={k} style={{ opacity: ease(f, Z(scene, 0, 0.1 + 0.12 * k), 14) }}>
          <Grid n={4} cell={cell} x={110 + k * 380} y={200} style={mk(g0, true)} />
          <Lab x={110 + k * 380} y={540} start={Z(scene, 0, 0.1 + 0.12 * k)} w={320} size={40}>{k === 0 ? 'Layer 2' : 'Layer 3'}</Lab>
        </div>
      ))}
      <div style={{ opacity: ease(f, Z(scene, 1, 0), 14) }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={850} y={170} width={380} height={380} rx={14} fill="#ecdfc4" stroke="#cdbb95" strokeWidth={3} />
          <rect x={880} y={200} width={320} height={320} rx={10} fill="#fff" />
        </svg>
        <Grid n={4} cell={cell} x={880} y={200} style={mk(g2, false)} />
        <Lab x={880} y={565} start={Z(scene, 1, 0)} w={320} size={40}>Bottom layer</Lab>
        <Lab x={880} y={620} start={Z(scene, 1, 0.1)} w={320} size={40} color="#8a7a58" weight={700}>on the table</Lab>
      </div>
      <Chip x={110} y={650} start={g0 - 6} color={GRN} solid>4 clean each</Chip>
      <Tally x={1300} y={170} rows={[['Small cube', 0, -30], ['Top layer', 4, -30], ['Layer 2', 4, g0], ['Layer 3', 4, g0 + 12], ['Bottom layer', 4, g2]]} />
    </>
  );
};

// ============================================================ sol1-total
export const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, 0, 14) }} width={1920} height={1080}>
        <BoxFaces u={80} ox={450} oy={560} x0={0} y0={0} z0={0} sx={2} sy={2} sz={4} fill={GRN} />
      </svg>
      <Lab x={760} y={190} start={Z(scene, 0, 0.1)} size={52} w={900}>4 layers, 4 clean cubes in each</Lab>
      {f < Z(scene, 1, 0.05) && <Eq x={760} y={300} start={Z(scene, 0, 0.55)} tex="4 \times 4 = ?" size={120} />}
      {f >= Z(scene, 1, 0.05) && <Eq x={760} y={300} start={Z(scene, 1, 0.05)} tex="4 \times 4 = \mathbf{16}" size={120} color={C.green} />}
      <Answer x={1650} y={420} value="D" start={Z(scene, 1, 0.97)} chime={CHIME} />
    </>
  );
};
