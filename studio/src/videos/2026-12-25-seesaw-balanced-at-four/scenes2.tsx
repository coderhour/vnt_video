import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Card, CHIME, ChoiceRow, Chip, Lbl, Mk, Svg, TexAt, win } from './base';
import { Arc, GRN, PUR, AMB, Seesaw, mkCfg, type TileSpec } from './seesaw';
import { CX, Chip56, highEnd, MatchSeesaw, Table, rowY, type Row } from './table';

const L = at;
const SMALL = mkCfg(true);
export const ROWS: Row[] = [
  { low: [], steps: 0, high: [], ways: 1, line: 0, t: 0.1 },
  { low: [3], steps: 1, high: [[5]], ways: 1, line: 1, t: 0.05 },
  { low: [2], steps: 2, high: [[6]], ways: 1, line: 2, t: 0.05 },
  { low: [1], steps: 3, high: [[7], [5, 6]], ways: 2, line: 3, t: 0.05 },
  { low: [2, 3], steps: 3, high: [[7], [5, 6]], ways: 2, line: 4, t: 0.05 },
  { low: [1, 3], steps: 4, high: [[8], [5, 7]], ways: 2, line: 5, t: 0.05 },
  { low: [1, 2], steps: 5, high: [[9], [5, 8], [6, 7]], ways: 3, line: 6, t: 0.05 },
  { low: [1, 2, 3], steps: 6, high: [[10], [5, 9], [6, 8], [5, 6, 7]], ways: 4, line: 7, t: 0.05 },
];
export const times = (scene: Scene, rows: Row[]) => {
  const start = rows.map((r) => L(scene, r.line, r.t));
  const end = rows.map((r, i) => (i + 1 < rows.length ? start[i + 1] : L(scene, r.line + 1, 0)));
  return { start, end };
};

// ============================================================ sol1-match
export const SolMatch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { start, end } = times(scene, ROWS);
  const y2 = rowY(2), y3 = rowY(3), y4 = rowY(4);
  return (
    <>
      <Svg>
        <MatchSeesaw cfg={SMALL} rows={ROWS} start={start} end={end} />
        <rect x={895} y={rowY(0) - 36} width={1010} height={72} rx={22} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" opacity={ease(f, L(scene, 0, 0.3), 10)} />
        <g opacity={win(f, L(scene, 4, 0.3))}>
          <path d={`M 1520 ${y3} h 28 V ${y4} h -28`} fill="none" stroke={PUR} strokeWidth={6} strokeLinecap="round" />
        </g>
      </Svg>
      <Table cfg={SMALL} heads={['below', 'steps', 'above', 'ways']} rows={ROWS} start={start} end={end} />
      <div style={{ position: 'absolute', left: 1572, top: (y3 + y4) / 2 - 26, fontSize: 40, fontWeight: 800, color: PUR, opacity: win(f, L(scene, 4, 0.3)) }}>same steps</div>
      {/* L2: ghost "5, 5" struck red */}
      <div style={{ opacity: win(f, L(scene, 2, 0.45), L(scene, 3, 0)) }}>
        <Chip56 cfg={SMALL} n={5} x={CX.high + 56 + 30} y={y2} grey />
        <Chip56 cfg={SMALL} n={5} x={CX.high + 56 + 30 + 60} y={y2} grey />
        <div style={{ position: 'absolute', left: CX.high + 56 + 20, top: y2 - 3, width: 140, height: 6, background: C.red, borderRadius: 3 }} />
      </div>
      <Lbl x={120} y={650} w={760} size={44} color={C.muted} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)}>nothing on either side: level</Lbl>
      {void highEnd}
    </>
  );
};

// ============================================================ sol1-four
export const SolFour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { start } = times(scene, ROWS);
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const tabO = 1 - ease(f, L(scene, 0, 0.5), 12), waysO = 1 - ease(f, L(scene, 0, 0.8), 10);
  const eq = win(f, L(scene, 0, 0.55), l2);
  const seeO = win(f, l1, l2);
  const cols = (cx: number, extra: (i: number) => { color: string; o: number }) =>
    range(16).map((i) => {
      const e = extra(i);
      return <circle key={i} cx={cx - 90 + (i % 4) * 60} cy={230 + Math.floor(i / 4) * 56} r={20} fill={e.color} opacity={e.o} />;
    });
  const emptyRed = ease(f, l3, 10), emptyGone = ease(f, l3 + 24, 14);
  return (
    <>
      <Svg>
        <g opacity={seeO}>
          <Seesaw cfg={SMALL} tiles={[{ n: 4, at: l1 + 6, drop: 120 }]} />
        </g>
        <g opacity={win(f, l2)}>
          {cols(340, (i) => ({ color: i === 0 ? (emptyRed > 0 ? C.red : C.muted) : PUR, o: i === 0 ? 1 - emptyGone : ease(f, l2 + 4 + i * 2, 8) }))}
          {cols(1010, (i) => ({ color: GRN, o: ease(f, l2 + 8 + i * 2, 8) }))}
          <text x={675} y={300} fontSize={64} fontWeight={900} textAnchor="middle" fill={C.muted}>+4</text>
        </g>
      </Svg>
      <Table cfg={SMALL} heads={['below', 'steps', 'above', 'ways']} rows={ROWS} start={start.map(() => -100)} end={start.map(() => -100)} o={tabO} waysO={waysO} />
      <TexAt x={960} y={150} w={1700} size={90} start={L(scene, 0, 0.55)} end={l2} tex={'1+1+1+2+2+2+3+4=16'} />
      <Chip x={420} y={640} color={GRN} solid start={l1 + 24} end={l2}>0 steps</Chip>
      <Lbl x={340} y={130} w={500} align="center" size={44} color={PUR} start={l2 + 4}>without 4</Lbl>
      <Lbl x={1010} y={130} w={500} align="center" size={44} color={GRN} start={l2 + 4}>with 4</Lbl>
      {/* example rows */}
      <div style={{ opacity: win(f, L(scene, 2, 0.35)) }}>
        <Row2 y={470} left={[1, 7]} right={[1, 4, 7]} />
        <Row2 y={570} left={[]} right={[4]} redAt={l3} goneAt={l3 + 24} />
      </div>
      <TexAt x={1560} y={300} w={560} size={84} start={L(scene, 2, 0.6)} end={l3} tex={'16\\times 2=32'} />
      <TexAt x={1560} y={300} w={560} size={84} start={l3 + 30} tex={'32-1='} />
      <ChoiceRow x={300} y={700} size={44} show={l4 - 10} markD={l4 + 4} />
      <Answer x={1560} y={620} value="31" start={L(scene, 4, 0.8)} chime={CHIME} />
    </>
  );
};

const Row2: React.FC<{ y: number; left: number[]; right: number[]; redAt?: number; goneAt?: number }> = ({ y, left, right, redAt = 1e9, goneAt = 1e9 }) => {
  const f = useCurrentFrame();
  const chips = (ns: number[], x: number, col: string) => ns.map((n, k) => (
    <div key={k} style={{ position: 'absolute', left: x + k * 76, top: y, width: 68, height: 68, borderRadius: 14, background: n === 4 ? GRN : col, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
  ));
  return (
    <>
      {left.length === 0 ? <div style={{ position: 'absolute', left: 250, top: y, width: 180, height: 68, opacity: 1 - ease(f, goneAt, 14), border: `4px dashed ${f >= redAt ? C.red : C.muted}`, borderRadius: 14, boxSizing: 'border-box', color: f >= redAt ? C.red : C.muted, fontSize: 36, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>empty</div> : chips(left, 280, PUR)}
      <div style={{ position: 'absolute', left: 640, top: y - 6, fontSize: 56, fontWeight: 900, color: C.muted }}>→</div>
      {chips(right, 930, PUR)}
    </>
  );
};
export { Card, Chip, AMB };
