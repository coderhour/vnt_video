import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as Z, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer, Check } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BoxFaces, CHIME, Chip, Eq, GRN, Grid, Lab, PAINT, QCard, RED, Solid, TICK, VIO, isRing } from './parts';

const S = { u: 54, ox: 330, oy: 470 };

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ringT = Z(scene, 2, 0.3);
  const st = (i: number, j: number) => (isRing(4, i, j) ? { fill: f >= ringT ? PAINT : '#fff', stroke: f >= ringT ? VIO : '#9aa3bd' } : {});
  return (
    <>
      <div style={{ opacity: ease(f, Z(scene, 2, 0), 14) }}>
        <Grid n={4} cell={100} x={150} y={250} style={st} />
        <Lab x={140} y={670} start={Z(scene, 2, 0.4)} w={440} size={40} color={VIO}>ring of each layer</Lab>
      </div>
      <Eq x={700} y={110} start={Z(scene, 0, 0.3)} tex="72 - \text{painted} = \text{clean}" size={56} />
      <Eq x={700} y={210} start={Z(scene, 1, 0.4)} tex="\text{small cube: } 8 \text{ painted}" size={56} color={VIO} />
      <Eq x={700} y={310} start={Z(scene, 3, 0.1)} tex="\text{ring: } 16 - 4 = 12" size={56} color={VIO} />
      <Eq x={700} y={410} start={Z(scene, 3, 0.6)} tex="4 \times 12 = 48" size={56} color={VIO} />
      <Eq x={700} y={510} start={Z(scene, 4, 0.1)} tex="8 + 48 = 56" size={56} color={VIO} />
      <Eq x={700} y={610} start={Z(scene, 4, 0.5)} tex="72 - 56 = 16" size={64} color={C.green} />
      <Check x={1290} y={620} start={Z(scene, 4, 0.8)}>{''}</Check>
      <div style={{ position: 'absolute', left: 700, top: 730, background: C.primarySoft, border: `4px solid ${GRN}`, borderRadius: 24, padding: '8px 30px', fontSize: 42, fontWeight: 800, opacity: ease(f, Z(scene, 5, 0.15), 14) }}>
        Handy when the painted cubes are easier to spot
      </div>
    </>
  );
};

// ============================================================ traps
const CELL = 84;
const SX = 170, SY = 150;
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => Z(scene, i, k);
  // cross-section through the middle: 4 wide, 6 tall, top row = z 5
  const cells: { x: number; z: number }[] = [];
  for (let z = 0; z < 6; z++) for (let x = 0; x < 4; x++) if (z < 4 || (x === 1 || x === 2)) cells.push({ x, z });
  const style = (x: number, z: number) => {
    const mid = x === 1 || x === 2;
    let fill = '#fff', stroke = '#9aa3bd', sw = 3;
    if (z >= 4) fill = f >= t(5, 0.55) ? PAINT : '#fff';
    if (f >= t(0, 0.4) && f < t(2) && mid && (z === 1 || z === 2)) { stroke = RED; sw = 9; fill = 'rgba(239,67,67,0.12)'; }
    if (f >= t(1, 0.5) && f < t(3) && mid && (z === 0 || z === 3)) { fill = GRN; stroke = GRN; }
    if (f >= t(2) && f < t(3) && mid && z < 4) { fill = GRN; stroke = GRN; }
    if (f >= t(2, 0.5) && f < t(3) && mid && z === 0) { fill = PAINT; stroke = VIO; }
    if (f >= t(3, 0.3) && f < t(4) && mid && z === 3) { stroke = RED; sw = 9; fill = 'rgba(239,67,67,0.12)'; }
    if (f >= t(4, 0.3) && f < t(5) && mid) { stroke = RED; sw = 9; fill = 'rgba(239,67,67,0.12)'; }
    return { fill, stroke, sw };
  };
  const cards: [number, string, string, string][] = [
    [0, 'B', '8', 'Only the deep 2 × 2 × 2 block'],
    [2, 'C', '12', 'If the bottom were painted too'],
    [3, 'A', '4', 'If you stopped after one layer'],
    [4, 'E', '24', 'If the middle column ran up through the small cube too'],
  ];
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {cells.map(({ x, z }) => {
          const s = style(x, z);
          return <rect key={`${x}-${z}`} x={SX + x * CELL + 3} y={SY + (5 - z) * CELL + 3} width={CELL - 6} height={CELL - 6} rx={9} fill={s.fill} stroke={s.stroke} strokeWidth={s.sw} />;
        })}
      </svg>
      <Lab x={SX - 20} y={SY + 6 * CELL + 14} start={0} size={34} color={C.muted} w={420} weight={700}>cut through the middle</Lab>
      {cards.map(([line, letter, val, why], k) => {
        const o = ease(f, t(line), 12);
        return (
          <div key={letter} style={{ position: 'absolute', left: 700, top: 100 + k * 150, width: 1150, height: 126, boxSizing: 'border-box', opacity: o, transform: `translateX(${(1 - o) * 40}px)`, background: C.card, border: `5px solid ${RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 28, padding: '0 28px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
            <div style={{ fontSize: 56, fontWeight: 900, color: RED, width: 70 }}>{letter}</div>
            <div style={{ fontSize: 76, fontWeight: 900, color: RED, width: 130 }}>{val}</div>
            <div style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.2 }}>{why}</div>
          </div>
        );
      })}
      <Eq x={700} y={720} start={t(5, 0.35)} tex="6 \times 4 = 24" size={64} color={RED} />
      <Lab x={1100} y={740} start={t(5, 0.55)} size={36} w={760} weight={700} color={VIO}>the top two layers are painted</Lab>
    </>
  );
};

// ============================================================ variant
const V = { u: 48, ox: 300, oy: 530 };
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = 1.2 * (1 - ease(f, Z(scene, 0, 0.3), 36));
  const paint = ease(f, Z(scene, 1, 0.4), 36);
  return (
    <>
      <Solid {...V} n={5} m={3} lift={lift} paint={paint} />
      <Chip x={430} y={130} start={Z(scene, 0, 0.5)} color={VIO}>3 × 3 × 3</Chip>
      <Chip x={520} y={420} start={Z(scene, 0, 0.7)} color={C.ink}>5 × 5 × 5</Chip>
      <div style={{ opacity: ease(f, Z(scene, 0, 0), 14) }}>
        <QCard x={760} y={110} w={1090} size={44} text="variant" hlA={Z(scene, 1, 0.3)} hlB={Z(scene, 2, 0.5)} />
      </div>
      <Chip x={760} y={500} start={Z(scene, 2, 0.6)} color={GRN} solid size={52}>How many have no paint?</Chip>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Solid {...V} n={5} m={3} paint={1} />
    <QCard x={700} y={110} w={620} size={38} text="variant" />
    <Countdown scene={scene} seconds={5} x={1590} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ringT = Z(scene, 0, 0.1), peelT = Z(scene, 0, 0.4), greenT = Z(scene, 0, 0.75);
  const peel = ease(f, peelT, 22);
  const big = (i: number, j: number) => {
    if (isRing(5, i, j)) {
      const dx = (i === 0 ? -1 : i === 4 ? 1 : 0) * 50 * peel, dy = (j === 0 ? -1 : j === 4 ? 1 : 0) * 50 * peel;
      return { fill: f >= ringT ? PAINT : '#fff', o: 1 - 0.85 * peel, dx, dy };
    }
    return { fill: f >= greenT ? GRN : '#fff', stroke: f >= greenT ? GRN : '#9aa3bd' };
  };
  const cT = Z(scene, 3, 0.35);
  const small = (k: number) => (i: number, j: number) => {
    const c = i === 1 && j === 1;
    if (!c) return { fill: PAINT };
    if (f >= cT) return k === 2 ? { fill: PAINT, stroke: VIO, sw: 6 } : { fill: GRN, stroke: GRN };
    return { fill: '#fff', stroke: VIO, sw: 8 };
  };
  return (
    <>
      <Lab x={140} y={130} start={0} size={38} color={C.muted} w={480}>Big cube: one layer</Lab>
      <Grid n={5} cell={76} x={140} y={235} style={big} />
      <Chip x={250} y={690} start={greenT} color={GRN} solid>9 clean</Chip>
      <Lab x={700} y={130} start={Z(scene, 1, 0.1)} size={44} w={900} weight={700}>Small cube covers the top 9</Lab>
      <Lab x={700} y={200} start={Z(scene, 1, 0.35)} size={44} w={900} weight={700}>The bottom 9 sit on the table</Lab>
      <Eq x={700} y={270} start={Z(scene, 1, 0.65)} tex="5 \times 9 = 45" size={64} color={C.green} />
      {[0, 1, 2].map((k) => (
        <div key={k} style={{ opacity: ease(f, Z(scene, 2, 0.1 + 0.2 * k), 14) }}>
          <Grid n={3} cell={66} x={700 + k * 260} y={400} style={small(k)} />
          <Lab x={700 + k * 260 + 99} y={606} start={Z(scene, 2, 0.1 + 0.2 * k)} size={34} w={198} align="center" weight={700}>{['Bottom', 'Middle', 'Top'][k]}</Lab>
        </div>
      ))}
      {f < Z(scene, 4, 0.1) && <Eq x={700} y={690} start={Z(scene, 3, 0.55)} tex="45 + 2 = ?" size={64} />}
      {f >= Z(scene, 4, 0.1) && <Eq x={700} y={690} start={Z(scene, 4, 0.1)} tex="45 + 2 = \mathbf{47}" size={64} color={C.green} />}
      <Answer x={1650} y={500} value="47" start={Z(scene, 4, 0.97)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, 0, 14);
  const a = Z(scene, 1, 0.1);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <BoxFaces u={150} ox={500} oy={480} x0={0} y0={0} z0={0} sx={1} sy={1} sz={1} fill={GRN} />
      </svg>
      <Lab x={900} y={130} start={Z(scene, 0, 0.3)} size={56} w={940}>Every face covered = clean</Lab>
      <Chip x={1000} y={300} start={a} color={VIO}>top: covered</Chip>
      <Chip x={1000} y={620} start={a + 18} color={VIO}>bottom: covered</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <ArrowLine x1={990} y1={335} x2={520} y2={405} t={a} />
        <ArrowLine x1={990} y1={655} x2={505} y2={634} t={a + 18} />
      </svg>
      <SignOff start={Z(scene, 2, 0.1)} text="Happy building!" />
    </>
  );
};
const ArrowLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; t: number }> = ({ x1, y1, x2, y2, t }) => {
  const f = useCurrentFrame();
  const p = ease(f, t + 8, 16);
  if (p <= 0) return null;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  return <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={VIO} strokeWidth={8} strokeLinecap="round" />;
};
void Tex;
