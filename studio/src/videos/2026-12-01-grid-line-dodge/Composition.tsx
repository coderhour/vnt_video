import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Answer, Check, Choices, Confetti, Mark, Pill, Row, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-grid-line-dodge';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up; dot (x, y), x, y in 1..4) ----------
type P = [number, number];
const px = (x: number) => 340 + 150 * (x - 1);
const py = (y: number) => 700 - 150 * (y - 1);
const sp = (p: P): P => [px(p[0]), py(p[1])];
const END = 99999;

const ROW_C = '#0cc281';
const COL_C = '#7b61ff';
const DIAG_C = '#f59e0b';
const GREY = '#c8c8c8';

type L = { a: P; b: P; color: string };
const ROWS: L[] = [1, 2, 3, 4].map((y) => ({ a: [1, y], b: [4, y], color: ROW_C }));
const COLS: L[] = [1, 2, 3, 4].map((x) => ({ a: [x, 1], b: [x, 4], color: COL_C }));
const LONG: L[] = [
  { a: [1, 1], b: [4, 4], color: DIAG_C },
  { a: [1, 4], b: [4, 1], color: DIAG_C },
];
const SHORT: L[] = [
  { a: [1, 2], b: [3, 4], color: DIAG_C },
  { a: [2, 1], b: [4, 3], color: DIAG_C },
  { a: [1, 3], b: [3, 1], color: DIAG_C },
  { a: [2, 4], b: [4, 2], color: DIAG_C },
];
const LINES14: L[] = [...ROWS, ...COLS, ...LONG, ...SHORT];
const LINES10: L[] = [...ROWS, ...COLS, ...LONG];

const EDGE: P[] = [[2, 1], [3, 1], [1, 2], [4, 2], [1, 3], [4, 3], [2, 4], [3, 4]];
const CORNERS: P[] = [[1, 1], [4, 1], [1, 4], [4, 4]];
const MIDDLE: P[] = [[2, 2], [3, 2], [2, 3], [3, 3]];
const ALL: P[] = range(16).map((i): P => [(i % 4) + 1, Math.floor(i / 4) + 1]);
const has = (set: P[], x: number, y: number) => set.some((p) => p[0] === x && p[1] === y);

const dirOf = (l: L): P => {
  const dx = l.b[0] - l.a[0];
  const dy = -(l.b[1] - l.a[1]);
  const n = Math.hypot(dx, dy);
  return [dx / n, dy / n];
};

/** A straight line through its dots, extended 40 px past the end dots; draws itself on with `p`. */
const Seg: React.FC<{ l: L; p?: number; op?: number; color?: string; w?: number; dashed?: boolean }> = ({ l, p = 1, op = 1, color, w = 9 }) => {
  if (p <= 0 || op <= 0) return null;
  const [dx, dy] = dirOf(l);
  const [ax, ay] = sp(l.a);
  const [bx, by] = sp(l.b);
  return (
    <line x1={ax - dx * 40} y1={ay - dy * 40} x2={bx + dx * 40} y2={by + dy * 40} stroke={color ?? l.color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={op} />
  );
};

/** Badge placed just past the far end of a line. */
const EndBadge: React.FC<{ l: L; text: string; op: number; color?: string }> = ({ l, text, op, color = C.ink }) => {
  if (op <= 0) return null;
  const [dx, dy] = dirOf(l);
  const [bx, by] = sp(l.b);
  const x = bx + dx * 78;
  const y = by + dy * 78;
  return (
    <g opacity={op}>
      <circle cx={x} cy={y} r={32} fill={color} />
      <text x={x} y={y + 2} fontSize={42} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">{text}</text>
    </g>
  );
};

type Mode = 'g' | 'c' | 'r' | 'x' | 'bad';
const Dot: React.FC<{ p: P; mode?: Mode; op?: number; s?: number }> = ({ p, mode = 'g', op = 1, s = 1 }) => {
  const [x, y] = sp(p);
  return (
    <g opacity={op}>
      {mode === 'g' && <circle cx={x} cy={y} r={14 * s} fill={GREY} />}
      {mode === 'x' && (
        <>
          <circle cx={x} cy={y} r={14} fill={GREY} />
          <g stroke={C.muted} strokeWidth={7} strokeLinecap="round">
            <line x1={x - 24} y1={y - 24} x2={x + 24} y2={y + 24} />
            <line x1={x + 24} y1={y - 24} x2={x - 24} y2={y + 24} />
          </g>
        </>
      )}
      {mode === 'c' && <circle cx={x} cy={y} r={18 * s} fill={C.primary} />}
      {mode === 'bad' && <circle cx={x} cy={y} r={18 * s} fill={C.red} />}
      {mode === 'r' && <circle cx={x} cy={y} r={20 * s} fill="none" stroke={C.violet} strokeWidth={7} />}
    </g>
  );
};

/** All 16 dots; `state` says how each one looks. */
const Grid: React.FC<{ state?: (x: number, y: number) => { mode: Mode; op?: number; s?: number } }> = ({ state }) => (
  <>
    {ALL.map((p) => {
      const st = state ? state(p[0], p[1]) : { mode: 'g' as Mode };
      return <Dot key={p.join()} p={p} mode={st.mode} op={st.op ?? 1} s={st.s ?? 1} />;
    })}
  </>
);

const NumTick: React.FC<{ x: number; y: number; text: string; op: number; color?: string }> = ({ x, y, text, op, color = C.violet }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <circle cx={x} cy={y} r={30} fill={color} />
      <text x={x} y={y + 2} fontSize={40} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">{text}</text>
    </g>
  );

const RowTicks: React.FC<{ op: number; text?: string; color?: string; starts?: number[] }> = ({ op, text = '2', color, starts }) => (
  <>
    {[1, 2, 3, 4].map((y, i) => <NumTick key={`r${y}`} x={880} y={py(y)} text={text} op={op * (starts ? ease(starts[i] ?? 0, 0, 1) : 1)} color={color} />)}
  </>
);
const ColTicks: React.FC<{ op: number; text?: string; color?: string }> = ({ op, text = '2', color }) => (
  <>
    {[1, 2, 3, 4].map((x) => <NumTick key={`c${x}`} x={px(x)} y={780} text={text} op={op} color={color} />)}
  </>
);

const PX = 1000; // right panel x
const vis = (f: number, a: number, b = END) => ease(f, a, 10) * fadeTo(f, b, 0, 10);
const slot = (f: number, a: number, b = END): React.CSSProperties => {
  const o = vis(f, a, b);
  return { opacity: o, transform: `translateY(${(1 - ease(f, a, 14)) * 24}px)` };
};

const Counter: React.FC<{ n: number | string; label: string; op?: number; color?: string; x?: number; y?: number }> = ({ n, label, op = 1, color = C.primary, x = PX, y = 200 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: 28, opacity: op, whiteSpace: 'nowrap' }}>
    <div style={{ fontSize: 150, fontWeight: 900, color, lineHeight: 1 }}>{n}</div>
    <div style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>{label}</div>
  </div>
);

const Card: React.FC<{ x: number; y: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 860, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '36px 48px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.05);
  const step = (scene.lines[0].frames * 0.8) / 14;
  const starts = LINES14.map((_, i) => t0 + i * step);
  const n = starts.filter((s) => f >= s).length;
  const fade = 1 - 0.75 * ease(f, at(scene, 1), 14);
  return (
    <>
      <Stage>
        {LINES14.map((l, i) => <Seg key={i} l={l} p={ease(f, starts[i], 12)} op={fade} />)}
        <Grid />
      </Stage>
      <Counter n={n} label="lines" op={fade < 1 ? 1 : 1} />
      <Text x={PX} y={380} w={830} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.7))}>
        each one passes through 3 or 4 dots
      </Text>
      <div style={{ position: 'absolute', left: PX, top: 560, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <div style={{ width: 110, height: 110, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        <div style={{ fontSize: 46, fontWeight: 800, width: 640, lineHeight: 1.25 }}>chosen dots to force 3 in a line?</div>
      </div>
    </>
  );
};

const CHOICES = ['7', '8', '9', '10', '11'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Grid state={() => ({ mode: 'g', s: 1 })} />
      </Stage>
      <Card x={PX - 100} y={190} w={960} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, at(scene, 0, 0.1)) }}>
        <Mark on={at(scene, 0, 0.5)}>16 dots in a 4 × 4 grid.</Mark> What is the fewest dots you must choose to be <Mark on={at(scene, 1, 0.5)}>SURE 3 chosen dots lie on one straight line?</Mark>
      </Card>
      <Choices x={PX - 100} y={640} items={CHOICES} start={(i) => at(scene, 2, 0.15 + i * 0.16)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const samples: { l: L; label: string; a: number; b: number }[] = [
    { l: ROWS[2], label: 'across', a: at(scene, 2, 0.3), b: at(scene, 2, 0.5) },
    { l: COLS[1], label: 'up and down', a: at(scene, 2, 0.5), b: at(scene, 2, 0.72) },
    { l: SHORT[0], label: 'slanted', a: at(scene, 2, 0.72), b: END },
  ];
  return (
    <>
      <Stage>
        {samples.map((s, i) => <Seg key={i} l={s.l} p={ease(f, s.a, 10)} op={fadeTo(f, s.b, 0, 8)} />)}
        <Grid />
      </Stage>
      <Text x={PX} y={230} w={830} size={64} weight={900} style={fadeUp(f, 4)}>
        <Mark on={at(scene, 1, 0.3)}>To be sure</Mark>
      </Text>
      <Text x={PX} y={340} w={830} size={50} weight={800} color={C.violet} style={fadeUp(f, at(scene, 1, 0.55))}>
        no matter which dots get picked
      </Text>
      {samples.map((s, i) => (
        <Pill key={i} x={PX} y={520} color={s.l.color} style={slot(f, s.a, s.b)}>{s.label}</Pill>
      ))}
    </>
  );
};

const makePause = (prompt: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Grid />
      </Stage>
      <Text x={px(2.5)} y={735} w={620} size={40} weight={800} align="center" style={fadeUp(f, 6)}>{prompt}</Text>
      <Countdown scene={scene} seconds={5} x={1400} y={480} tick={TICK} />
    </>
  );
};

const Try1: SceneComponent = (props) => {
  const f = useCurrentFrame();
  const C1 = makePause('Fewest dots to be SURE of 3 in a line?');
  return (
    <>
      <C1 {...props} />
      <Choices x={1030} y={745} items={CHOICES} start={() => 0} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Sol1Lines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rcStarts = [...ROWS, ...COLS].map((_, i) => at(scene, 1, 0.1) + i * 14);
  const dStarts = [...LONG, ...SHORT].map((_, i) => at(scene, 2, 0.12) + i * 22);
  const nRC = rcStarts.filter((s) => f >= s).length;
  const nD = dStarts.filter((s) => f >= s).length;
  const lineOp = 1 - 0.8 * ease(f, at(scene, 3), 10) + 0.8 * ease(f, at(scene, 6), 12);
  const total = nRC + nD;
  const hop = (a: P, b: P, color: string, start: number, dur = 16) => {
    const [ax, ay] = sp(a);
    const [bx, by] = sp(b);
    const p = ease(f, start, dur);
    return (
      <g key={`${a}${b}`}>
        <line x1={ax} y1={ay} x2={ax + (bx - ax) * p} y2={ay + (by - ay) * p} stroke={color} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" />
        <circle cx={ax + (bx - ax) * p} cy={ay + (by - ay) * p} r={10} fill={color} opacity={p} />
      </g>
    );
  };
  const g1 = at(scene, 4, 0.45);
  const ghostOp = ease(f, g1, 12);
  return (
    <>
      <Stage>
        {[...ROWS, ...COLS].map((l, i) => <Seg key={i} l={l} p={ease(f, rcStarts[i], 12)} op={lineOp} />)}
        {[...LONG, ...SHORT].map((l, i) => <Seg key={i} l={l} p={ease(f, dStarts[i], 14)} op={lineOp} />)}
        {hop([1, 1], [2, 3], '#6b7280', at(scene, 3, 0.15))}
        {hop([1, 1], [3, 2], '#6b7280', at(scene, 3, 0.55))}
        {hop([2, 3], [3, 5], C.red, at(scene, 4, 0.2))}
        {hop([3, 2], [5, 3], C.red, at(scene, 4, 0.25))}
        {([[3, 5], [5, 3]] as P[]).map((p, i) => {
          const [x, y] = sp(p);
          return (
            <g key={i} opacity={ghostOp}>
              <circle cx={x} cy={y} r={18} fill={C.red} opacity={0.35} />
              <g stroke={C.red} strokeWidth={7} strokeLinecap="round">
                <line x1={x - 26} y1={y - 26} x2={x + 26} y2={y + 26} />
                <line x1={x + 26} y1={y - 26} x2={x - 26} y2={y + 26} />
              </g>
            </g>
          );
        })}
        <Grid />
      </Stage>
      <Text x={PX + 60} y={200} w={820} size={52} weight={800} style={slot(f, 4, at(scene, 1, 0.1))}>Which lines catch 3 dots?</Text>
      <Counter x={PX + 60} n={total} label="lines" op={ease(f, at(scene, 1, 0.1), 10)} />
      <Row x={PX + 60} y={420} label="diagonals" tex="2 + 4 = 6" color={DIAG_C} style={slot(f, at(scene, 2, 0.5), at(scene, 3))} />
      <Text x={PX + 60} y={420} w={820} size={50} weight={800} color="#4b5563" style={slot(f, at(scene, 3, 0.1), at(scene, 6))}>1 across, 2 up</Text>
      <Text x={PX + 60} y={500} w={820} size={50} weight={800} color="#4b5563" style={slot(f, at(scene, 3, 0.5), at(scene, 6))}>2 across, 1 up</Text>
      <Text x={PX + 60} y={640} w={820} size={54} weight={900} color={C.red} style={slot(f, at(scene, 4, 0.5), at(scene, 6))}>4 steps, grid is 3 steps</Text>
      <Text x={PX + 60} y={730} w={820} size={44} weight={800} color={C.red} style={slot(f, at(scene, 5, 0.2), at(scene, 6))}>bigger hops: off the grid sooner</Text>
      <Pill x={PX + 60} y={460} color={C.primary} style={slot(f, at(scene, 6, 0.3))}>14 = all of them</Pill>
    </>
  );
};

const Sol1Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const edgeStart = EDGE.map((_, i) => at(scene, 2, 0.15) + i * 10);
  const cornerX = ease(f, at(scene, 2, 0.75), 12);
  const topRow = ROWS[3];
  const redRow = vis(f, at(scene, 1, 0.55), at(scene, 1, 0.92));
  const state = (x: number, y: number) => {
    const ei = EDGE.findIndex((p) => p[0] === x && p[1] === y);
    if (ei >= 0 && f >= edgeStart[ei]) return { mode: 'c' as Mode, s: pop(f, edgeStart[ei]) };
    if (y === 4 && (x === 1 || x === 2 || x === 3) && redRow > 0) return { mode: 'bad' as Mode, op: 1 };
    if (has(CORNERS, x, y) && cornerX > 0) return { mode: 'x' as Mode, op: 1 };
    return { mode: 'g' as Mode };
  };
  const longOn = at(scene, 4, 0.2);
  const shortStart = SHORT.map((_, i) => at(scene, 5, 0.1 + i * 0.2));
  const shortEnd = SHORT.map((_, i) => (i < 3 ? shortStart[i + 1] : at(scene, 6)));
  const tickOp = ease(f, at(scene, 3, 0.15), 10) * fadeTo(f, at(scene, 4, 0.1), 0, 8);
  return (
    <>
      <Stage>
        <Seg l={topRow} p={ease(f, at(scene, 1, 0.55), 12)} op={redRow} color={C.red} />
        {LONG.map((l, i) => <Seg key={`l${i}`} l={l} p={ease(f, longOn + i * 14, 14)} op={fadeTo(f, at(scene, 5, 0.05), 0.15)} />)}
        {SHORT.map((l, i) => <Seg key={`s${i}`} l={l} p={ease(f, shortStart[i], 12)} op={fadeTo(f, shortEnd[i], 0.15)} />)}
        <Grid state={state} />
        <RowTicks op={tickOp} />
        <ColTicks op={tickOp} />
        {LONG.map((l, i) => <EndBadge key={`b${i}`} l={l} text="0" op={ease(f, longOn + 20 + i * 14, 8) * fadeTo(f, at(scene, 5, 0.05))} color={C.muted} />)}
        {SHORT.map((l, i) => <EndBadge key={`sb${i}`} l={l} text="2" op={ease(f, shortStart[i] + 12, 8) * fadeTo(f, shortEnd[i], 0, 8)} color={C.violet} />)}
      </Stage>
      <Pill x={PX} y={230} color={C.violet} style={slot(f, 4, at(scene, 1))}>Play the dodger</Pill>
      <Text x={PX} y={330} w={830} size={48} weight={800} style={slot(f, at(scene, 0, 0.5), at(scene, 1))}>choose dots, with no 3 on a line</Text>
      <Pill x={PX} y={260} color={C.red} style={slot(f, at(scene, 1, 0.5), at(scene, 2))}>at most 2 per row</Pill>
      <Text x={PX} y={360} w={830} size={46} weight={800} color={C.red} style={slot(f, at(scene, 1, 0.6), at(scene, 2))}>3 in a row is a line!</Text>
      <Text x={PX + 60} y={260} w={800} size={52} weight={900} style={slot(f, at(scene, 2, 0.2), at(scene, 3))}>edge dots, no corners</Text>
      <Text x={PX + 60} y={350} w={800} size={52} weight={900} color={C.primary} style={slot(f, at(scene, 2, 0.85), at(scene, 3))}>8 dots</Text>
      <Text x={PX + 60} y={260} w={800} size={52} weight={900} style={slot(f, at(scene, 3, 0.1), at(scene, 4))}>rows 2 each, columns 2 each</Text>
      <Text x={PX + 60} y={260} w={800} size={52} weight={900} style={slot(f, at(scene, 4, 0.1), at(scene, 5))}>long diagonals: 0 of ours</Text>
      <Text x={PX + 60} y={260} w={800} size={52} weight={900} style={slot(f, at(scene, 5, 0.05), at(scene, 6))}>short diagonals: 2 each</Text>
      <Check x={PX + 60} y={260} start={at(scene, 6, 0.1)}>8 dots, no line</Check>
      <Pill x={PX + 60} y={380} color={C.red} style={fadeUp(f, at(scene, 6, 0.5))}>8 is NOT enough</Pill>
    </>
  );
};

const Sol1Cap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowY = (i: number) => 190 + i * 108;
  const slotStart = (i: number, j: number) => at(scene, 1, 0.35) + (i * 2 + j) * 8;
  const drop = at(scene, 2, 0.35);
  const dropP = ease(f, drop, 14);
  const red = ease(f, drop + 12, 8);
  return (
    <>
      <Stage>
        <Seg l={ROWS[3]} p={ease(f, drop + 10, 12)} op={vis(f, drop + 10)} color={C.red} />
        <Grid state={(x, y) => (has(EDGE, x, y) ? { mode: 'c' } : x === 1 && y === 4 && f >= drop ? { mode: 'bad', s: pop(f, drop) } : { mode: 'g' })} />
      </Stage>
      <Text x={PX} y={110} w={830} size={42} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.1))}>4 rows, 2 spots each</Text>
      {range(4).map((i) => (
        <div key={i} style={{ position: 'absolute', left: PX, top: rowY(i) + 40, width: 440, height: 90, borderRadius: 22, background: C.card, border: `4px solid ${i === 0 && red > 0 ? C.red : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: ease(f, at(scene, 1, 0.1) + i * 4, 10) }}>
          <div style={{ position: 'absolute', left: 22, top: 20, fontSize: 36, fontWeight: 800, color: C.muted }}>row {i + 1}</div>
          <svg width={440} height={90} style={{ position: 'absolute', left: 0, top: 0 }}>
            {[0, 1].map((j) => <circle key={j} cx={230 + j * 80} cy={45} r={26} fill={C.primary} opacity={ease(f, slotStart(i, j), 8)} transform-origin="center" />)}
            {i === 0 && <circle cx={390} cy={45 - (1 - dropP) * 120} r={26} fill={C.red} opacity={dropP} />}
          </svg>
        </div>
      ))}
      <Text x={PX + 460} y={230} w={140} size={80} weight={900} color={C.red} style={{ opacity: red }}>3!</Text>
      <Text x={PX} y={665} w={820} size={46} weight={800} color={C.red} style={fadeUp(f, at(scene, 2, 0.4))}>the 9th dot must share a row</Text>
      <div style={{ position: 'absolute', left: PX, top: 740, ...slot(f, at(scene, 1, 0.6), at(scene, 3)) }}><Tex tex="2 \times 4 = 8" size={62} /></div>
      <Text x={PX} y={740} w={900} size={56} weight={900} style={slot(f, at(scene, 3, 0.15), END)}>8 can dodge, 9 can't</Text>
      <Answer x={1700} y={380} value="9" chime={CHIME} start={at(scene, 4, 0.97)} />
      <Confetti x={1700} y={380} start={at(scene, 4, 0.97)} seed={9} />
    </>
  );
};

const EMPTY7: P[] = [[1, 4], [4, 4], [1, 3], [3, 3], [2, 2], [4, 2], [2, 1]];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = at(scene, 5, 0.1);
  const ringStart = EMPTY7.map((_, i) => at(scene, 1, 0.5) + i * 8);
  const edgeOn = ease(f, sw, 12);
  const state = (x: number, y: number) => {
    if (f < at(scene, 1, 0.2)) return { mode: 'g' as Mode };
    if (f < sw) {
      const ri = EMPTY7.findIndex((p) => p[0] === x && p[1] === y);
      if (ri >= 0) return f >= ringStart[ri] ? { mode: 'r' as Mode, s: pop(f, ringStart[ri]) } : { mode: 'g' as Mode };
      const glow = y === 1 && f >= at(scene, 4, 0.2) ? 'bad' : 'c';
      return { mode: glow as Mode };
    }
    return has(EDGE, x, y) ? { mode: 'c' as Mode } : { mode: 'r' as Mode, s: pop(f, sw + 4) };
  };
  const old = fadeTo(f, sw, 0, 10);
  return (
    <>
      <Stage>
        <Seg l={ROWS[0]} p={ease(f, at(scene, 4, 0.2), 12)} op={vis(f, at(scene, 4, 0.2), sw)} color={C.red} />
        <Grid state={state} />
        <RowTicks op={edgeOn * fadeTo(f, at(scene, 6))} text="2" color={C.violet} />
      </Stage>
      <div style={{ opacity: old }}>
        <Row x={PX} y={200} label="empty" tex="16 - 9 = 7" color={C.violet} style={fadeUp(f, at(scene, 1, 0.45))} />
        <Text x={PX} y={330} w={850} size={48} weight={800} style={fadeUp(f, at(scene, 2, 0.3))}>every row needs at least 2 empty</Text>
        <Row x={PX} y={440} label="needed" tex="4 \times 2 = 8 > 7" color={C.red} style={fadeUp(f, at(scene, 3, 0.4))} />
        <Text x={PX} y={580} w={850} size={48} weight={800} color={C.red} style={fadeUp(f, at(scene, 4, 0.3))}>a row with only 1 empty has 3 chosen!</Text>
      </div>
      <Text x={PX} y={230} w={850} size={52} weight={900} style={slot(f, sw + 10, at(scene, 6))}>8 empty: 2 in each row</Text>
      <Text x={PX} y={330} w={850} size={44} weight={800} color={C.violet} style={slot(f, sw + 24, at(scene, 6))}>the corners and the middle</Text>
      <Pill x={PX} y={430} color={C.violet} style={fadeUp(f, at(scene, 6, 0.4))}>use when: fewer empty spots</Pill>
    </>
  );
};

const CardHead: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: 'inline-block', background: C.red, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 44, fontWeight: 900 }}>{children}</div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s5 = at(scene, 5);
  const dropAt = at(scene, 3, 0.25);
  const cornersMid = ease(f, s5, 12);
  const state = (x: number, y: number) => {
    if (f < at(scene, 4)) {
      if (has(EDGE, x, y)) {
        if (x === 3 && y === 4 && f >= dropAt) return { mode: 'g' as Mode };
        return { mode: 'c' as Mode, op: 1 };
      }
      return { mode: 'g' as Mode };
    }
    if (f >= s5 && (has(CORNERS, x, y) || has(MIDDLE, x, y))) return { mode: 'c' as Mode, s: cornersMid };
    return { mode: 'g' as Mode };
  };
  const diagOn = at(scene, 7, 0.25);
  return (
    <>
      <Stage>
        {LONG.map((l, i) => <Seg key={i} l={l} p={ease(f, diagOn + i * 12, 14)} op={1} color={C.red} />)}
        <Grid state={state} />
        <RowTicks op={ease(f, at(scene, 6, 0.3), 10) * fadeTo(f, at(scene, 7, 0.2))} text="2" />
        <ColTicks op={ease(f, at(scene, 6, 0.3), 10) * fadeTo(f, at(scene, 7, 0.2))} text="2" />
        {LONG.map((l, i) => <EndBadge key={i} l={l} text="4" op={ease(f, diagOn + 14 + i * 12, 8)} color={C.red} />)}
        <g opacity={ease(f, dropAt, 10) * fadeTo(f, at(scene, 4))}>
          <circle cx={px(3)} cy={py(4)} r={30} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="8 8" />
        </g>
      </Stage>
      {/* trap 8 */}
      <Card x={PX} y={200} style={slot(f, 4, at(scene, 2))}>
        <CardHead>Trap: 8</CardHead>
        <div style={{ fontSize: 46, fontWeight: 800, marginTop: 22, ...fadeUp(f, at(scene, 0, 0.45)) }}>most dots with no line</div>
        <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, at(scene, 1, 0.3)) }}>
          <Tex tex="8 + 1 = 9" size={62} color={C.green} />
          <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>to be sure</span>
        </div>
      </Card>
      {/* trap 7 */}
      <Card x={PX} y={200} style={slot(f, at(scene, 2, 0.05), at(scene, 4))}>
        <CardHead>Trap: 7</CardHead>
        <div style={{ fontSize: 42, fontWeight: 800, marginTop: 22, ...fadeUp(f, at(scene, 2, 0.25)) }}>if the best dodge were 6 dots:</div>
        <div style={{ marginTop: 10, ...fadeUp(f, at(scene, 2, 0.6)) }}><Tex tex="6 + 1 = 7" size={62} /></div>
        <div style={{ fontSize: 42, fontWeight: 800, marginTop: 14, color: C.red, ...fadeUp(f, at(scene, 3, 0.35)) }}>but 7 of the 8 edge dots still dodge</div>
      </Card>
      {/* 10 and 11 */}
      <Card x={PX} y={200} style={slot(f, at(scene, 4, 0.05), s5)}>
        <CardHead>Traps: 10 and 11</CardHead>
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 22, ...fadeUp(f, at(scene, 4, 0.3)) }}>they force a line, but</div>
        <div style={{ fontSize: 50, fontWeight: 900, marginTop: 10, color: C.primary, ...fadeUp(f, at(scene, 4, 0.55)) }}>9 already does</div>
      </Card>
      {/* rows and columns only */}
      <Card x={PX} y={200} style={slot(f, s5 + 4)}>
        <CardHead>Trap: only rows and columns</CardHead>
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 22, ...fadeUp(f, at(scene, 5, 0.4)) }}>corners + middle: 8 dots</div>
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 10, color: C.violet, ...fadeUp(f, at(scene, 6, 0.4)) }}>2 per row, 2 per column</div>
        <div style={{ fontSize: 46, fontWeight: 900, marginTop: 10, color: C.red, ...fadeUp(f, at(scene, 7, 0.45)) }}>but each long diagonal holds 4!</div>
      </Card>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Grid />
      </Stage>
      <Pill x={PX} y={210} color={C.violet} style={fadeUp(f, 4)}>Your turn</Pill>
      <Card x={PX} y={320} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        Same 4 × 4 grid. Fewest dots to be <Mark on={at(scene, 1, 0.6)}>SURE 4 lie on one line?</Mark>
      </Card>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lineStart = LINES10.map((_, i) => at(scene, 0, 0.12) + i * ((scene.lines[0].frames * 0.7) / 10));
  const n = lineStart.filter((s) => f >= s).length;
  const l2 = at(scene, 2);
  const HOLES: P[] = [[1, 1], [2, 3], [3, 4], [4, 2]];
  const holeStart = HOLES.map((_, i) => at(scene, 2, 0.45) + i * 14);
  const lineOp = fadeTo(f, l2, 0, 12);
  const highlight = (i: number) => ease(f, at(scene, 3, 0.15 + i * 0.35), 12);
  const state = (x: number, y: number) => {
    if (f < l2) return { mode: 'g' as Mode };
    const hi = HOLES.findIndex((p) => p[0] === x && p[1] === y);
    if (hi >= 0 && f >= holeStart[hi]) return { mode: 'r' as Mode, s: pop(f, holeStart[hi]) };
    return { mode: 'c' as Mode };
  };
  const rowY = (i: number) => 190 + i * 100;
  const boxOp = ease(f, at(scene, 1, 0.1), 10) * fadeTo(f, l2 + 30, 0, 10);
  return (
    <>
      <Stage>
        {LINES10.map((l, i) => <Seg key={i} l={l} p={ease(f, lineStart[i], 12)} op={lineOp} />)}
        <Grid state={state} />
        <RowTicks op={ease(f, at(scene, 2, 0.8), 10)} text="3" color={C.primary} />
        <ColTicks op={ease(f, at(scene, 2, 0.85), 10)} text="3" color={C.primary} />
        {LONG.map((l, i) => <Seg key={`h${i}`} l={l} p={highlight(i)} op={vis(f, at(scene, 3, 0.15 + i * 0.35), at(scene, 4))} color={C.ink} w={7} />)}
      </Stage>
      <Counter n={n} label="four-dot lines" op={fadeTo(f, at(scene, 1, 0.1)) * ease(f, 4, 10)} x={PX} y={250} />
      {range(4).map((i) => (
        <div key={i} style={{ position: 'absolute', left: PX, top: rowY(i), width: 440, height: 80, borderRadius: 22, background: C.card, border: `4px solid ${C.line}`, opacity: boxOp * ease(f, at(scene, 1, 0.1) + i * 4, 10) }}>
          <div style={{ position: 'absolute', left: 22, top: 14, fontSize: 36, fontWeight: 800, color: C.muted }}>row {i + 1}</div>
          <svg width={440} height={80} style={{ position: 'absolute', left: 0, top: 0 }}>
            {[0, 1, 2].map((j) => <circle key={j} cx={230 + j * 80} cy={40} r={24} fill={C.primary} opacity={ease(f, at(scene, 1, 0.35) + (i * 3 + j) * 5, 8)} />)}
          </svg>
        </div>
      ))}
      <div style={{ position: 'absolute', left: PX, top: 620, ...slot(f, at(scene, 1, 0.7), l2 + 30) }}><Tex tex="4 \times 3 = 12" size={62} /></div>
      <Text x={PX} y={200} w={850} size={48} weight={800} style={slot(f, l2 + 40, at(scene, 3))}>16 dots, 4 holes</Text>
      <Text x={PX} y={290} w={850} size={44} weight={800} color={C.violet} style={slot(f, l2 + 70, at(scene, 3))}>one hole per row and per column</Text>
      <Text x={PX} y={200} w={850} size={48} weight={800} style={slot(f, at(scene, 3, 0.1), at(scene, 4))}>a hole on each long diagonal</Text>
      <Check x={PX} y={300} start={at(scene, 3, 0.75)}>no line is full</Check>
      <Text x={PX} y={470} w={880} size={56} weight={900} style={slot(f, at(scene, 4, 0.2))}>12 can dodge, 13 can't</Text>
      <Answer x={1700} y={700} value="13" chime={CHIME} start={at(scene, 5, 0.97)} />
      <Confetti x={1700} y={700} start={at(scene, 5, 0.97)} seed={13} />
    </>
  );
};

const MiniIcon: React.FC<{ kind: 'row' | 'col' | 'diag'; color: string }> = ({ kind, color }) => {
  const pts: [number, number][] = [[0, 0], [1, 1], [2, 2]];
  const xy = pts.map(([a, b]) => (kind === 'row' ? [a * 50 + 20, 70] : kind === 'col' ? [70, a * 50 + 20] : [a * 50 + 20, 120 - b * 50]));
  return (
    <svg width={140} height={140} viewBox="0 0 140 140">
      <line x1={xy[0][0]} y1={xy[0][1]} x2={xy[2][0]} y2={xy[2][1]} stroke={color} strokeWidth={10} strokeLinecap="round" />
      {xy.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={14} fill={color} />)}
    </svg>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2));
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 150, width: 1400, height: 580, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * out }}>
        <div style={{ position: 'absolute', left: 70, top: 50, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 6) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 130, width: 1260, fontSize: 80, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, at(scene, 0, 0.3)) }}>
          Biggest dodge <span style={{ color: C.primary }}>+ 1</span>
        </div>
        <div style={{ position: 'absolute', left: 70, top: 290, fontSize: 46, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.7)) }}>
          Find the biggest set with no line, then add one.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 390, display: 'flex', gap: 60, alignItems: 'center' }}>
          {([['row', ROW_C, 'rows'], ['col', COL_C, 'columns'], ['diag', DIAG_C, 'slants']] as const).map(([k, c, t], i) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, at(scene, 1, 0.2 + i * 0.22)) }}>
              <MiniIcon kind={k} color={c} />
              <div style={{ fontSize: 48, fontWeight: 900, color: c }}>{t}</div>
            </div>
          ))}
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-lines': Sol1Lines,
  'sol1-build': Sol1Build,
  'sol1-cap': Sol1Cap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('Fewest dots to be SURE of 4 in a line?'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 4x4 grid with all 14 lines in their three colours, no dots chosen, no answer.
const TX = (x: number) => 115 + 150 * (x - 1);
const TY = (y: number) => 495 - 150 * (y - 1);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Dodge', <span key="a">All <span style={{ color: C.primary }}>14</span>?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      {LINES14.map((l, i) => {
        const dx = l.b[0] - l.a[0];
        const dy = -(l.b[1] - l.a[1]);
        const n = Math.hypot(dx, dy);
        const ex = (dx / n) * 40;
        const ey = (dy / n) * 40;
        return <line key={i} x1={TX(l.a[0]) - ex} y1={TY(l.a[1]) - ey} x2={TX(l.b[0]) + ex} y2={TY(l.b[1]) + ey} stroke={l.color} strokeWidth={9} strokeLinecap="round" opacity={0.9} />;
      })}
      {ALL.map((p) => <circle key={p.join()} cx={TX(p[0])} cy={TY(p[1])} r={19} fill="#fff" stroke="#8a91a0" strokeWidth={5} />)}
    </svg>
  </ThumbFrame>
);
