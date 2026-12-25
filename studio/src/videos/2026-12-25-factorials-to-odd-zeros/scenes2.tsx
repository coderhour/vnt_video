import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Board, Chart, Chime, Chip, Choices5, type Geo, Lbl, Mk, NEVER, ODD_TILES, QCard, Svg, TexAt, Tile125, TICK, win } from './parts';

const L = at;
type Sc = Parameters<SceneComponent>[0]['scene'];
const end = (scene: Sc, i: number) => L(scene, i, 0) + scene.lines[i].frames;

// ============================================================ sol1-list
export const SolList: SceneComponent = ({ scene }) => {
  const fill = (k: number) => {
    const r = Math.floor(k / 5), c = k % 5;
    if (r === 0) return L(scene, 1, 0.05 + 0.055 * c);
    if (r === 1) return L(scene, 1, 0.4 + 0.08 * c);
    const first = L(scene, 2, 0.25 + 0.3 * (r - 2));
    return c === 0 ? first : first + 14 + 6 * c;
  };
  const green = (k: number) => {
    const i = ODD_TILES.indexOf(k);
    if (i < 0) return NEVER;
    return i < 6 ? L(scene, 4, 0.18 + 0.15 * i) : L(scene, 5, 0.1 + 0.2 * (i - 6));
  };
  return (
    <>
      <Board show={(k) => 4 + k * 2} fill={fill} green={green} pulse={(k) => (k === 24 ? L(scene, 3, 0.1) : NEVER)} />
      <Lbl x={1180} y={640} w={620} size={46} color={C.muted} start={L(scene, 3, 0.15)}>the last tile: 120-124</Lbl>
      <Chip x={1220} y={230} color={C.primary} solid size={64} start={L(scene, 5, 0.75)}>10 odd steps</Chip>
      <TexAt x={1500} y={400} w={560} size={84} start={L(scene, 6, 0.55)} tex={'10\\times5=50'} />
    </>
  );
};

// ============================================================ sol1-last
export const SolLast: SceneComponent = ({ scene }) => {
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  return (
    <>
      <Board green={(k) => (ODD_TILES.includes(k) ? 0 : NEVER)} />
      <Tile125 start={L(scene, 0, 0.35)} count="?" count2="31" swap={l2 + 50} green={l2 + 60} />
      <Choices5 x={1180} y={110} size={44} w={640} gap={12} markB={l3 + 30} />
      <TexAt x={1500} y={325} w={560} size={72} start={L(scene, 1, 0.2)} tex={'125=5\\times5\\times5'} />
      {range(3).map((i) => <Chip key={i} x={1330 + 120 * i} y={430} color={C.violet} solid size={56} start={L(scene, 1, 0.55 + 0.1 * i)}>5</Chip>)}
      <TexAt x={1500} y={560} w={560} size={76} start={l2 + 30} tex={'28+3=31'} />
      <TexAt x={1500} y={690} w={560} size={76} start={l3 + 15} tex={'50+1=51'} color={C.green} />
      <Chime start={end(scene, 3)} />
    </>
  );
};

// ============================================================ sol2-six
const NX = (k: number) => 200 + 60 * (k - 7);
const NY = 420;
const STRIP_X = 560, TILE_W = 150, TILE_GAP = 12;
const EO = ['E', 'O', 'E', 'O', 'E'];
const RANGES = ['1-4', '5-9', '10-14', '15-19', '20-24'];
/** The 5-row E/O strip. `rowAt(i)` = frame row i appears (row 0 is the original, the rest copy down from it). */
const Rows: React.FC<{ rowAt: (i: number) => number; green?: (i: number, j: number) => number; ranges?: boolean; y0?: number; dy?: number }> = ({ rowAt, green = () => NEVER, ranges = true, y0 = 180, dy = 108 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(5).map((i) => {
        const a = ease(f, rowAt(i), 16);
        if (a <= 0) return null;
        const y = y0 + dy * (i === 0 ? 0 : i * a);
        return EO.map((t, j) => {
          const g = ease(f, green(i, j), 12);
          return (
            <div key={`${i}${j}`} style={{ position: 'absolute', left: STRIP_X + j * (TILE_W + TILE_GAP), top: y, width: TILE_W, height: 100, boxSizing: 'border-box', opacity: i === 0 ? 1 : a, borderRadius: 20, textAlign: 'center', background: g > 0 ? `rgba(12,194,129,${0.1 + 0.2 * g})` : t === 'E' ? '#eceef4' : '#fff', border: `5px solid ${g > 0 ? C.primary : C.line}` }}>
              <div style={{ fontSize: 48, fontWeight: 900, lineHeight: '48px', color: g > 0.5 ? '#0a9a66' : C.ink }}>{t}</div>
              <div style={{ fontSize: 38, fontWeight: 700, lineHeight: '40px', color: C.ink }}>{ranges && i === 0 ? RANGES[j] : ''}</div>
            </div>
          );
        });
      })}
    </>
  );
};

export const SolSix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const top = 1 - ease(f, l5 - 6, 10);
  const mult = [10, 15, 20, 25, 30];
  const arc = ease(f, l1 + 10, 20);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, 0, 20) }}><Board /></div>
      <div style={{ opacity: top }}>
        <Svg>
          <rect x={NX(7) - 20} y={NY - 8} width={NX(32) - NX(7) + 40} height={16} rx={8} fill={C.line} />
          {range(26).map((i) => <line key={i} x1={NX(7 + i)} x2={NX(7 + i)} y1={NY - (mult.includes(7 + i) ? 26 : 14)} y2={NY + (mult.includes(7 + i) ? 26 : 14)} stroke={mult.includes(7 + i) ? C.violet : C.muted} strokeWidth={mult.includes(7 + i) ? 8 : 4} opacity={ease(f, 4 + i, 8)} />)}
          {arc > 0.02 && <path d={`M${NX(7)} ${NY - 40} Q${(NX(7) + NX(32)) / 2} ${NY - 200} ${NX(32)} ${NY - 40}`} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" strokeDasharray="1500" strokeDashoffset={1500 * (1 - arc)} />}
        </Svg>
        <Lbl x={NX(7)} y={NY + 40} w={200} align="center" size={48} color={C.ink} start={4}>n = 7</Lbl>
        <Lbl x={NX(32)} y={NY + 40} w={120} align="center" size={48} color={C.ink} start={4}>32</Lbl>
        <Lbl x={NX(32)} y={NY + 96} w={200} align="center" size={38} color={C.muted} start={l1 + 8}>n + 25</Lbl>
        {mult.map((k) => <Lbl key={k} x={NX(k)} y={NY + 40} w={120} align="center" size={44} color={C.violet} start={4}>{k}</Lbl>)}
        <Lbl x={960} y={150} w={900} align="center" size={84} start={0} end={l1}>odd or even?</Lbl>
        <Lbl x={(NX(7) + NX(32)) / 2} y={NY - 190} w={300} align="center" size={64} color={C.violet} start={l1 + 20}>+25</Lbl>
        <Chip x={1180} y={130} color={C.amber} size={44} start={l1 + 50}>stay below 125</Chip>
        {mult.map((k, i) => <Chip key={k} x={k === 25 ? NX(k) - 88 : NX(k) - 42} y={565} color={C.violet} solid size={40} start={l2 + 25 + i * 14}>5</Chip>)}
        <Chip x={NX(25) + 4} y={565} color={C.violet} solid size={40} start={l2 + 25 + 3 * 14 + 30}>5</Chip>
        <Lbl x={120} y={645} w={460} size={40} color={C.ink} start={l3 + 90}>7! has 1 zero</Lbl>
        <Lbl x={1800} y={645} w={500} align="right" size={40} color={C.ink} start={l3 + 110}>32! has 7 zeros</Lbl>
        <TexAt x={960} y={715} w={700} size={84} start={l3 + 10} end={l4 + 6} tex={'5+1=6'} />
        <TexAt x={520} y={715} w={800} size={64} start={l4 + 10} tex={'\\text{odd}+6=\\text{odd}'} />
        <TexAt x={1420} y={715} w={800} size={64} start={l4 + 40} tex={'\\text{even}+6=\\text{even}'} />
      </div>
      <Rows rowAt={(i) => (i === 0 ? l5 : l5 + 30 + 10 * i)} />
    </>
  );
};

// ============================================================ sol2-count
export const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const rows = 1 - ease(f, l3 - 4, 8);
  const odd = (j: number) => j === 1 || j === 3;
  const green = (i: number, j: number) => (!odd(j) ? NEVER : i === 0 ? L(scene, 0, 0.45 + 0.2 * (j - 1) / 2) : l1 + 20 + 12 * i + 6 * j);
  return (
    <>
      <div style={{ opacity: rows }}>
        <Rows rowAt={() => -100} green={green} />
        <TexAt x={1620} y={200} w={380} size={60} start={L(scene, 0, 0.75)} tex={'5+5=10'} />
        <TexAt x={1620} y={330} w={380} size={56} start={l1 + 30} tex={'5\\times10=50'} />
        <Lbl x={1440} y={450} w={380} size={44} color={C.muted} start={l1 + 60}>up to 124</Lbl>
        <Tile125 start={l2 + 6} end={l3 - 4} count="?" x={STRIP_X + 90} y={760} />
      </div>
      <Lbl x={260} y={170} w={560} size={50} color={C.ink} start={l3 + 6} end={l5}>multiples of 5</Lbl>
      <TexAt x={960} y={150} w={200} size={84} start={l3 + 16} end={l5} tex={'25'} />
      <Lbl x={260} y={300} w={560} size={50} color={C.ink} start={l4 + 8} end={l5}>multiples of 25</Lbl>
      <TexAt x={960} y={280} w={200} size={84} start={l4 + 18} end={l5} tex={'5'} />
      <Lbl x={260} y={430} w={560} size={50} color={C.amber} start={l4 + 60} end={l5}>multiples of 125</Lbl>
      <TexAt x={960} y={410} w={200} size={84} start={l4 + 70} end={l5} tex={'1'} />
      <TexAt x={640} y={560} w={900} size={96} start={l4 + 120} end={l5} tex={'25+5+1=31'} />
      <Chip x={1120} y={570} color={C.primary} solid size={56} start={l4 + 150} end={l5}>odd</Chip>
      <TexAt x={960} y={170} w={900} size={110} start={l5 + 10} color={C.green} tex={'50+1=51'} />
      <Choices5 x={310} y={400} size={64} w={1400} gap={24} show={() => l5 + 20} markB={l5 + 40} />
      <Lbl x={960} y={620} w={1400} align="center" size={60} color={C.violet} start={l5 + 90}>Long range? Find the repeat.</Lbl>
      <Chime start={end(scene, 5)} />
    </>
  );
};
