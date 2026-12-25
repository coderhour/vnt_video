import { staticFile, useCurrentFrame, Sequence, Audio } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-ruler-across-two-pins';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- board (maths coordinates, y up; dot (x, y)) ----------
type P = [number, number];
type Bd = { oy: number; box: [number, number, number, number]; rows: number };
const MAIN: Bd = { oy: 680, box: [160, 130, 810, 780], rows: 4 };
const VAR: Bd = { oy: 605, box: [160, 205, 810, 705], rows: 3 };
const X = (x: number) => 260 + 150 * x;
const Y = (y: number, bd: Bd = MAIN) => bd.oy - 150 * y;
const sp = (p: P, bd: Bd = MAIN): P => [X(p[0]), Y(p[1], bd)];
const END = 99999;

const GREEN = '#0cc281';
const VIOLET = '#7b61ff';
const AMBER = '#f59e0b';
const GREY = '#b9bcc6';
const BLUE = '#2f8fe0';

type L = { a: P; b: P; color: string };
const ROWS: L[] = [0, 1, 2, 3].map((y) => ({ a: [0, y], b: [3, y], color: GREEN }));
const COLS: L[] = [0, 1, 2, 3].map((x) => ({ a: [x, 0], b: [x, 3], color: GREEN }));
const LONG: L[] = [{ a: [0, 0], b: [3, 3], color: VIOLET }, { a: [0, 3], b: [3, 0], color: VIOLET }];
const AMB: L[] = [
  { a: [0, 1], b: [2, 3], color: AMBER },
  { a: [1, 0], b: [3, 2], color: AMBER },
  { a: [0, 2], b: [2, 0], color: AMBER },
  { a: [1, 3], b: [3, 1], color: AMBER },
];
const COR: L[] = [
  { a: [0, 2], b: [1, 3], color: GREY },
  { a: [2, 0], b: [3, 1], color: GREY },
  { a: [0, 1], b: [1, 0], color: GREY },
  { a: [2, 3], b: [3, 2], color: GREY },
];
const ALL: P[] = range(16).map((i): P => [i % 4, Math.floor(i / 4)]);
const ALL12: P[] = range(12).map((i): P => [i % 4, Math.floor(i / 4)]);

/** Endpoints of the full line through a and b, clipped to the board box. */
const clipLine = (a: P, b: P, bd: Bd): [P, P] => {
  const [ax, ay] = sp(a, bd);
  const [bx, by] = sp(b, bd);
  const dx = bx - ax;
  const dy = by - ay;
  let t0 = -1e4;
  let t1 = 1e4;
  const [x0, y0, x1, y1] = bd.box;
  const cut = (p: number, q: number) => {
    if (p === 0) return;
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t);
    else t1 = Math.min(t1, t);
  };
  cut(-dx, ax - x0);
  cut(dx, x1 - ax);
  cut(-dy, ay - y0);
  cut(dy, y1 - ay);
  return [[ax + dx * t0, ay + dy * t0], [ax + dx * t1, ay + dy * t1]];
};

const Ln: React.FC<{ l: { a: P; b: P }; color?: string; p?: number; op?: number; w?: number; bd?: Bd }> = ({ l, color = BLUE, p = 1, op = 1, w = 8, bd = MAIN }) => {
  if (p <= 0 || op <= 0) return null;
  const [s, e] = clipLine(l.a, l.b, bd);
  return <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={op} />;
};
const LnL: React.FC<{ l: L; p?: number; op?: number; w?: number; bd?: Bd }> = ({ l, ...r }) => <Ln l={l} color={l.color} {...r} />;

/** Curved pair arc between two dots (bend = apex offset in px, to the right of travel). */
const Arc: React.FC<{ a: P; b: P; bend: number; color: string; p?: number; op?: number; w?: number; bd?: Bd }> = ({ a, b, bend, color, p = 1, op = 1, w = 6, bd = MAIN }) => {
  if (p <= 0 || op <= 0) return null;
  const [ax, ay] = sp(a, bd);
  const [bx, by] = sp(b, bd);
  const len = Math.hypot(bx - ax, by - ay);
  const nx = -(by - ay) / len;
  const ny = (bx - ax) / len;
  const cx = (ax + bx) / 2 + nx * 2 * bend;
  const cy = (ay + by) / 2 + ny * 2 * bend;
  return <path d={`M${ax} ${ay} Q${cx} ${cy} ${bx} ${by}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={op} />;
};

/** Arrow from a to b, drawn on with p, shifted `off` px to the right of travel. */
const Hop: React.FC<{ a: P; b: P; color?: string; p?: number; op?: number; off?: number; bd?: Bd }> = ({ a, b, color = C.ink, p = 1, op = 1, off = 0, bd = MAIN }) => {
  if (p <= 0 || op <= 0) return null;
  const [ax0, ay0] = sp(a, bd);
  const [bx0, by0] = sp(b, bd);
  const len = Math.hypot(bx0 - ax0, by0 - ay0);
  const ux = (bx0 - ax0) / len;
  const uy = (by0 - ay0) / len;
  const ax = ax0 - uy * off + ux * 22;
  const ay = ay0 + ux * off + uy * 22;
  const ex = ax + (bx0 - ax0 - ux * 44) * p;
  const ey = ay + (by0 - ay0 - uy * 44) * p;
  const hx = (k: number) => ex - ux * 26 - uy * k;
  const hy = (k: number) => ey - uy * 26 + ux * k;
  return (
    <g opacity={op}>
      <line x1={ax} y1={ay} x2={ex - ux * 14} y2={ey - uy * 14} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${hx(15)},${hy(15)} ${hx(-15)},${hy(-15)}`} fill={color} opacity={Math.min(1, p * 4)} />
    </g>
  );
};

const bump = (f: number, s: number, d = 20) => Math.sin(Math.PI * Math.max(0, Math.min(1, (f - s) / d)));

type DS = { fill?: string; s?: number; op?: number; label?: string };
const Dots: React.FC<{ pts?: P[]; state?: (x: number, y: number) => DS; bd?: Bd }> = ({ pts = ALL, state, bd = MAIN }) => (
  <>
    {pts.map((p) => {
      const st = state?.(p[0], p[1]) ?? {};
      const [x, y] = sp(p, bd);
      const s = st.s ?? 1;
      return (
        <g key={p.join()} opacity={st.op ?? 1}>
          <circle cx={x} cy={y} r={(st.label ? 26 : 16) * s} fill={st.fill ?? C.ink} />
          {!st.label && <circle cx={x - 5 * s} cy={y - 5 * s} r={4.5 * s} fill="#fff" opacity={0.5} />}
          {st.label && <text x={x} y={y + 2} fontSize={34} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">{st.label}</text>}
        </g>
      );
    })}
  </>
);

const Axis: React.FC<{ op: number; rows?: number }> = ({ op, rows = 4 }) => (
  <g opacity={op} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">
    {range(4).map((x) => <text key={`x${x}`} x={X(x)} y={838} dominantBaseline="auto">{x}</text>)}
    {range(rows).map((y) => <text key={`y${y}`} x={108} y={Y(y, rows === 4 ? MAIN : VAR) + 17}>{y}</text>)}
  </g>
);

const Cross: React.FC<{ x: number; y: number; op: number; color?: string }> = ({ x, y, op, color = C.red }) =>
  op <= 0 ? null : (
    <g opacity={op} stroke={color} strokeWidth={9} strokeLinecap="round">
      <line x1={x - 24} y1={y - 24} x2={x + 24} y2={y + 24} />
      <line x1={x + 24} y1={y - 24} x2={x - 24} y2={y + 24} />
    </g>
  );

const Ruler: React.FC<{ cx: number; cy: number; ang: number; op?: number }> = ({ cx, cy, ang, op = 1 }) => (
  <g transform={`translate(${cx} ${cy}) rotate(${ang})`} opacity={op}>
    <rect x={-330} y={-30} width={660} height={60} rx={8} fill="#ffe7a1" stroke="#d6b04a" strokeWidth={3} opacity={0.92} />
    {range(23).map((i) => <line key={i} x1={-315 + i * 28.6} y1={-30} x2={-315 + i * 28.6} y2={i % 5 === 0 ? -8 : -17} stroke="#a8842a" strokeWidth={3} />)}
  </g>
);

const Pencil: React.FC<{ x: number; y: number; ang: number; op: number }> = ({ x, y, ang, op }) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${ang})`} opacity={op}>
      <polygon points="0,0 -26,-9 -26,9" fill="#e8c9a0" />
      <polygon points="0,0 -9,-3.5 -9,3.5" fill={C.ink} />
      <rect x={-96} y={-9} width={70} height={18} fill="#f5b83d" />
      <rect x={-112} y={-9} width={16} height={18} rx={4} fill="#ef6f6f" />
    </g>
  );

// ---------- layout helpers ----------
const PX = 900;
const vis = (f: number, a: number, b = END) => ease(f, a, 10) * fadeTo(f, b, 0, 10);
const slot = (f: number, a: number, b = END): React.CSSProperties => ({ opacity: vis(f, a, b), transform: `translateY(${(1 - ease(f, a, 14)) * 24}px)` });
const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, tex, size = 62, color, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...style }}><Tex tex={tex} size={size} color={color} /></div>
);
const Card: React.FC<{ x: number; y: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 960, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);
const MiniCard: React.FC<{ y: number; color: string; style: React.CSSProperties; children: React.ReactNode }> = ({ y, color, style, children }) => (
  <div style={{ position: 'absolute', left: PX, top: y, background: C.card, borderLeft: `14px solid ${color}`, borderRadius: 20, padding: '12px 30px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...style }}>{children}</div>
);
const CardHead: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: 'inline-block', background: C.red, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 44, fontWeight: 900 }}>{children}</div>
);
const Brace: React.FC<{ x1: number; y1: number; x2: number; y2: number; op: number }> = ({ x1, y1, x2, y2, op }) => {
  // brace opening toward the board: horizontal if y1 === y2, else vertical
  const h = y1 === y2;
  const d = h ? `M${x1} ${y1 - 14} Q${x1} ${y1} ${x1 + 20} ${y1} L${(x1 + x2) / 2 - 20} ${y1} Q${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y1 + 16} Q${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2 + 20} ${y1} L${x2 - 20} ${y1} Q${x2} ${y1} ${x2} ${y1 - 14}` : `M${x1 + 14} ${y1} Q${x1} ${y1} ${x1} ${y1 + 20} L${x1} ${(y1 + y2) / 2 - 20} Q${x1} ${(y1 + y2) / 2} ${x1 - 16} ${(y1 + y2) / 2} Q${x1} ${(y1 + y2) / 2} ${x1} ${(y1 + y2) / 2 + 20} L${x1} ${y2 - 20} Q${x1} ${y2} ${x1 + 14} ${y2}`;
  return <path d={d} fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" opacity={op} />;
};

const CHOICES = ['58', '62', '70', '72', '120'];
// ---------- scenes ----------
const POSE1 = { c: [(X(0) + X(2)) / 2, (Y(1) + Y(2)) / 2] as P, ang: (Math.atan2(Y(2) - Y(1), X(2) - X(0)) * 180) / Math.PI };
const POSE2 = { c: [(X(0) + X(1)) / 2, (Y(0) + Y(2)) / 2] as P, ang: (Math.atan2(Y(2) - Y(0), X(1) - X(0)) * 180) / Math.PI + 180 };

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d1 = at(scene, 0, 0.18);
  const turn = at(scene, 0, 0.58);
  const d2 = at(scene, 0, 0.74);
  const p1 = ease(f, d1, 36);
  const p2 = ease(f, d2, 36);
  const t = ease(f, turn, 24);
  const c: P = [POSE1.c[0] + (POSE2.c[0] - POSE1.c[0]) * t, POSE1.c[1] + (POSE2.c[1] - POSE1.c[1]) * t];
  const ang = POSE1.ang + (POSE2.ang - POSE1.ang) * t;
  const L1 = { a: [0, 1] as P, b: [2, 2] as P };
  const L2 = { a: [0, 0] as P, b: [1, 2] as P };
  const [s1, e1] = clipLine(L1.a, L1.b, MAIN);
  const [s2, e2] = clipLine(L2.a, L2.b, MAIN);
  const pen1 = p1 > 0 && p1 < 1 ? 1 : 0;
  const pen2 = p2 > 0 && p2 < 1 ? 1 : 0;
  return (
    <>
      <Stage>
        <Ruler cx={c[0]} cy={c[1]} ang={ang} />
        <Ln l={L1} p={p1} />
        <Ln l={L2} p={p2} />
        <Dots />
        <Pencil x={s1[0] + (e1[0] - s1[0]) * p1} y={s1[1] + (e1[1] - s1[1]) * p1} ang={POSE1.ang + 180} op={pen1} />
        <Pencil x={s2[0] + (e2[0] - s2[0]) * p2} y={s2[1] + (e2[1] - s2[1]) * p2} ang={POSE2.ang + 180} op={pen2} />
      </Stage>
      <Text x={PX + 40} y={300} w={900} size={96} weight={900} style={fadeUp(f, at(scene, 1, 0.05))}>
        How many <span style={{ color: C.violet }}>lines</span>?
      </Text>
    </>
  );
};

const QBoard: React.FC<{ axis?: number; state?: (x: number, y: number) => DS }> = ({ axis = 0, state }) => (
  <Stage>
    <Axis op={axis} />
    <Dots state={state} />
  </Stage>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QBoard axis={ease(f, at(scene, 0, 0.1), 12)} />
      <Card x={PX} y={170} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, at(scene, 0, 0.05)) }}>
        The <Mark on={at(scene, 0, 0.5)}><b>16</b> points</Mark> (<i>x</i>, <i>y</i>) with <i>x</i> and <i>y</i> each in {'{0, 1, 2, 3}'} are marked. How many <Mark on={at(scene, 1, 0.3)}><b>different lines</b></Mark> pass through <Mark on={at(scene, 1, 0.75)}><b>at least two</b></Mark> of the marked points?
      </Card>
      <Choices x={PX} y={640} items={CHOICES} start={(i) => at(scene, 0, 0.3 + i * 0.12)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = { a: [0, 1] as P, b: [2, 2] as P };
  const l2 = { a: [1, 0] as P, b: [2, 3] as P };
  const t2 = at(scene, 2, 0.3);
  const t3 = at(scene, 2, 0.62);
  const bo = ease(f, at(scene, 1, 0.3), 12);
  return (
    <>
      <Stage>
        <Ln l={l1} p={ease(f, t2, 22)} op={fadeTo(f, t3, 0.3, 10)} />
        <Ln l={l2} p={ease(f, t3, 22)} />
        <Dots />
        <Brace x1={X(0)} y1={745} x2={X(3)} y2={745} op={bo} />
        <Brace x1={212} y1={Y(3)} x2={212} y2={Y(0)} op={bo} />
        <text x={X(1.5)} y={805} fontSize={48} fontWeight={800} fill={C.violet} textAnchor="middle" opacity={bo}>4 across</text>
        <text x={150} y={Y(1.5) + 10} fontSize={48} fontWeight={800} fill={C.violet} textAnchor="middle" opacity={bo} transform={`rotate(-90 150 ${Y(1.5)})`}>4 tall</text>
      </Stage>
      <Pill x={PX + 40} y={260} color={C.violet} style={slot(f, t2)}>at least 2 dots</Pill>
      <Pill x={PX + 40} y={400} color={C.primary} style={slot(f, at(scene, 3, 0.15))}>each different line: once</Pill>
    </>
  );
};

const QSmall: React.FC<{ text: React.ReactNode; withChoices?: boolean; f: number; y?: number }> = ({ text, withChoices = true, f, y = 160 }) => (
  <>
    <Card x={PX} y={y} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.35, padding: '22px 40px', ...fadeUp(f, 2) }}>{text}</Card>
    {withChoices && <Choices x={PX} y={y + 210} items={CHOICES} start={() => 0} />}
  </>
);
const Pause: React.FC<{ scene: Parameters<typeof Countdown>[0]['scene'] }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.72)', transformOrigin: '1380px 640px' }}>
    <Countdown scene={scene} seconds={5} x={1380} y={680} tick={TICK} />
  </div>
);

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QBoard />
      <QSmall f={f} text={<>16 points in a 4 × 4 square: how many different lines pass through at least two of them?</>} />
      <Pause scene={scene} />
    </>
  );
};

const Sol1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A: P = [0, 1];
  const B: P = [2, 2];
  const isA = (x: number, y: number) => x === 0 && y === 1;
  const isB = (x: number, y: number) => x === 2 && y === 2;
  const l0 = at(scene, 0, 0.5);
  const l1 = at(scene, 1, 0.12);
  const l1b = at(scene, 1, 0.55);
  const state = (x: number, y: number): DS => {
    const a = isA(x, y);
    const b = isB(x, y);
    let s = 1;
    let fill = C.ink;
    if (a || b) {
      s += 0.7 * bump(f, at(scene, 0, 0.15), 24);
      if (f >= at(scene, 0, 0.15)) fill = VIOLET;
    }
    if (a) s += 0.7 * bump(f, l1, 22);
    if (!a && !b || b) {
      if (f >= l1b) { s += 0.5 * bump(f, l1b, 22) * (b ? 0 : 1); if (!b) fill = f < at(scene, 2, 0) ? GREEN : C.ink; }
    }
    return { s, fill };
  };
  const l2 = at(scene, 2, 0.1);
  return (
    <>
      <Stage>
        <Ln l={{ a: A, b: B }} p={ease(f, l0, 26)} />
        <Hop a={A} b={B} color={VIOLET} p={ease(f, l2, 16)} off={-26} />
        <Hop a={B} b={A} color={AMBER} p={ease(f, l2 + 18, 16)} off={-26} />
        <Dots state={state} />
      </Stage>
      <Pill x={PX + 40} y={190} color={BLUE} style={slot(f, l0)}>2 dots → 1 line</Pill>
      <Text x={PX + 40} y={300} w={900} size={56} weight={900} style={slot(f, l1)}><span style={{ color: VIOLET }}>16</span> choices</Text>
      <Text x={PX + 40} y={390} w={900} size={56} weight={900} style={slot(f, l1b)}><span style={{ color: C.primary }}>15</span> choices</Text>
      <Text x={PX + 40} y={490} w={900} size={52} weight={900} color={C.muted} style={slot(f, l2 + 10)}>A→B and B→A: same pair</Text>
      <Pill x={PX + 40} y={570} color={C.violet} style={slot(f, at(scene, 2, 0.6))}>÷ 2</Pill>
      <TexAt x={PX + 40} y={675} tex="\dfrac{16 \times 15}{2} = 120" style={slot(f, at(scene, 3, 0.3))} />
      <Pill x={PX + 600} y={725} color={C.primary} style={slot(f, at(scene, 3, 0.55))}>pairs of dots</Pill>
    </>
  );
};

const ARCS: { a: P; b: P; color: string; span: number }[] = [
  ...[1, 2, 3].map((x) => ({ a: [0, 0] as P, b: [x, 0] as P, color: VIOLET, span: x })),
  ...[2, 3].map((x) => ({ a: [1, 0] as P, b: [x, 0] as P, color: BLUE, span: x - 1 })),
  { a: [2, 0] as P, b: [3, 0] as P, color: AMBER, span: 1 },
];

const Sol1Repeat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arcT = at(scene, 1, 0.12);
  const melt = at(scene, 2, 0.45);
  const L3 = at(scene, 3);
  const L4 = at(scene, 4);
  const L5 = at(scene, 5);
  const amberPairs: [P, P][] = [[[0, 1], [1, 2]], [[1, 2], [2, 3]], [[0, 1], [2, 3]]];
  const rowState = (x: number, y: number): DS => {
    if (y !== 0) return {};
    return { s: 1 + 0.6 * bump(f, at(scene, 0, 0.4), 26), fill: f >= at(scene, 0, 0.4) && f < arcT ? GREEN : C.ink };
  };
  return (
    <>
      <Stage>
        <Ln l={ROWS[0]} color={GREEN} p={ease(f, melt, 20)} op={fadeTo(f, L4, 0.2, 10)} />
        {ARCS.map((a, i) => <Arc key={i} {...a} bend={28 * a.span} p={ease(f, arcT + i * 10, 14)} op={fadeTo(f, melt, 0, 14)} />)}
        <Ln l={AMB[0]} color={AMBER} p={ease(f, L4 + 4, 20)} op={fadeTo(f, L5, 0.2, 10)} />
        {amberPairs.map(([a, b], i) => <Arc key={i} a={a} b={b} bend={26 + (i === 2 ? 26 : 0)} color={[VIOLET, BLUE, '#d946a8'][i]} p={ease(f, at(scene, 4, 0.3 + i * 0.16), 10)} op={fadeTo(f, at(scene, 4, 0.8), 0, 10)} />)}
        <Ln l={{ a: [0, 1], b: [2, 2] }} p={ease(f, L5 + 4, 22)} />
        <Dots state={(x, y) => (y === 0 ? rowState(x, y) : {})} />
      </Stage>
      <Text x={PX + 40} y={200} w={900} size={84} weight={900} style={slot(f, 4, arcT)}>
        120 lines<span style={{ color: AMBER }}>?</span>
      </Text>
      <TexAt x={PX + 40} y={190} tex="3 + 2 + 1" style={slot(f, arcT, L3)} />
      <TexAt x={PX + 40} y={285} tex="= 6 \text{ pairs}" style={slot(f, at(scene, 2, 0.05), L3)} />
      <Pill x={PX + 40} y={385} color={C.red} style={slot(f, melt, L3)}>counted 6 times</Pill>
      {/* tally */}
      <div style={{ position: 'absolute', left: PX + 40, top: 190, ...slot(f, L3 + 4, L4) }}>
        <div style={{ position: 'relative', width: 360, height: 90 }}>
          {range(6).map((i) => (
            <div key={i} style={{ position: 'absolute', left: i * 56, top: 6, width: 12, height: 78, borderRadius: 6, background: i < 5 ? GREY : C.primary }}>
              {i < 5 && <div style={{ position: 'absolute', left: -8, top: 31, width: 28, height: 8, borderRadius: 4, background: C.red, opacity: ease(f, L3 + 14 + i * 7, 8) }} />}
            </div>
          ))}
        </div>
      </div>
      <TexAt x={PX + 40} y={300} tex="6 - 5 = 1" style={slot(f, at(scene, 3, 0.45), L4)} />
      <TexAt x={PX + 40} y={190} tex="3 - 2 = 1" style={slot(f, at(scene, 4, 0.7), L5)} />
      <MiniCard y={480} color={VIOLET} style={slot(f, at(scene, 3, 0.55))}>4 dots: take away 5</MiniCard>
      <MiniCard y={590} color={AMBER} style={slot(f, at(scene, 4, 0.85))}>3 dots: take away 2</MiniCard>
      <MiniCard y={700} color={BLUE} style={slot(f, at(scene, 5, 0.4))}>2 dots: already right</MiniCard>
    </>
  );
};

const MiniIcon: React.FC<{ kind: 'row' | 'col' | 'diag'; color: string }> = ({ kind, color }) => {
  const xy = [0, 1, 2].map((a) => (kind === 'row' ? [a * 50 + 20, 70] : kind === 'col' ? [70, a * 50 + 20] : [a * 50 + 20, 120 - a * 50]));
  return (
    <svg width={140} height={140} viewBox="0 0 140 140">
      <line x1={xy[0][0]} y1={xy[0][1]} x2={xy[2][0]} y2={xy[2][1]} stroke={color} strokeWidth={10} strokeLinecap="round" />
      {xy.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={14} fill={color} />)}
    </svg>
  );
};

const Sol1Hunt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1, 0.45);
  const L2 = at(scene, 2, 0.3);
  const L3 = at(scene, 3);
  const L4 = at(scene, 4);
  const h1 = at(scene, 3, 0.1);
  const h2 = at(scene, 3, 0.4);
  const rule = at(scene, 3, 0.62);
  const gone = fadeTo(f, L4, 0, 10);
  return (
    <>
      <Stage>
        <Hop a={[0, 0]} b={[1, 1]} color={C.ink} p={ease(f, L1, 14)} op={fadeTo(f, L3, 0, 10)} />
        <Hop a={[1, 1]} b={[2, 2]} color={C.ink} p={ease(f, L1 + 14, 14)} op={fadeTo(f, L3, 0, 10)} />
        <Brace x1={X(0)} y1={735} x2={X(3)} y2={735} op={ease(f, L2, 12) * gone} />
        <Brace x1={212} y1={Y(3)} x2={212} y2={Y(0)} op={ease(f, L2, 12) * gone} />
        <text x={X(1.5)} y={795} fontSize={48} fontWeight={800} fill={C.violet} textAnchor="middle" opacity={ease(f, L2, 12) * gone}>3 steps</text>
        <text x={148} y={Y(1.5) + 10} fontSize={48} fontWeight={800} fill={C.violet} textAnchor="middle" opacity={ease(f, L2, 12) * gone} transform={`rotate(-90 148 ${Y(1.5)})`}>3 steps</text>
        <Hop a={[0, 1]} b={[2, 1]} color={BLUE} p={ease(f, h1, 16)} op={gone} />
        <Hop a={[2, 1]} b={[4, 1]} color={BLUE} p={ease(f, h2, 16)} op={gone} />
        <Cross x={X(4)} y={Y(1)} op={ease(f, h2 + 12, 8) * gone} />
        <Ln l={{ a: [0, 0], b: [1, 2] }} p={ease(f, at(scene, 4, 0.55), 20)} />
        <Dots state={(x, y) => ((x === 0 && y === 0) || (x === 1 && y === 2)) && f >= at(scene, 4, 0.55) ? { fill: BLUE, s: 1.3 } : {}} />
      </Stage>
      <Pill x={PX + 40} y={200} color={C.violet} style={slot(f, at(scene, 0, 0.4), L1 + 20)}>3 dots or more?</Pill>
      <Pill x={PX + 40} y={200} color={C.violet} style={slot(f, L1 + 14, L3)}>2 equal hops</Pill>
      <TexAt x={PX + 70} y={200} tex="2 + 2 = 4 > 3" color={C.red} style={slot(f, at(scene, 3, 0.5), L4)} />
      <Text x={PX + 70} y={330} w={880} size={50} weight={800} style={slot(f, rule, L4)}>one hop: at most 1 across, at most 1 up or down</Text>
      {([['row', GREEN, 'row'], ['col', GREEN, 'column'], ['diag', VIOLET, 'diagonal']] as const).map(([k, c, t], i) => (
        <div key={k} style={{ position: 'absolute', left: PX + 40 + i * 310, top: 200, width: 280, textAlign: 'center', ...slot(f, at(scene, 4, 0.1 + i * 0.12)) }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}><MiniIcon kind={k} color={c} /></div>
          <div style={{ fontSize: 46, fontWeight: 900, color: c }}>{t}</div>
        </div>
      ))}
      <Pill x={PX + 40} y={480} color={BLUE} style={slot(f, at(scene, 4, 0.6))}>any other slant: 2 dots at most</Pill>
    </>
  );
};

const Sol1Lines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rcT = ROWS.map((_, i) => at(scene, 0, 0.1) + i * 14);
  const ccT = COLS.map((_, i) => at(scene, 0, 0.1) + 4 * 14 + i * 14);
  const rcOp = fadeTo(f, at(scene, 1), 0.2, 12);
  const lgT = LONG.map((_, i) => at(scene, 1, 0.5) + i * 20);
  const amT = AMB.map((_, i) => at(scene, 2, 0.05) + i * 34);
  const coT = COR.map((_, i) => at(scene, 3, 0.1) + i * 18);
  const dim = fadeTo(f, at(scene, 2), 0.35, 12);
  const state = (x: number, y: number): DS => {
    for (let k = 0; k < 4; k++) {
      const l = AMB[k];
      const idx = [0, 1, 2].findIndex((j) => (l.a[0] + (l.b[0] - l.a[0]) * j / 2 === x) && (l.a[1] + (l.b[1] - l.a[1]) * j / 2 === y));
      if (idx >= 0) {
        const s = amT[k] + 10 + idx * 7;
        if (f >= s && f < s + 22) return { fill: AMBER, label: String(idx + 1), s: 1 };
      }
    }
    return {};
  };
  return (
    <>
      <Stage>
        {ROWS.map((l, i) => <LnL key={i} l={l} p={ease(f, rcT[i], 12)} op={rcOp} />)}
        {COLS.map((l, i) => <LnL key={i} l={l} p={ease(f, ccT[i], 12)} op={rcOp} />)}
        {LONG.map((l, i) => <LnL key={i} l={l} p={ease(f, lgT[i], 14)} op={fadeTo(f, at(scene, 2), 0.45, 12)} />)}
        {AMB.map((l, i) => <LnL key={i} l={l} p={ease(f, amT[i], 14)} op={fadeTo(f, at(scene, 3), 0.45, 12)} />)}
        {COR.map((l, i) => <LnL key={i} l={l} p={ease(f, coT[i], 14)} />)}
        <Dots state={state} />
      </Stage>
      <TexAt x={PX + 40} y={190} tex="4 + 4 = 8" style={slot(f, at(scene, 0, 0.7))} />
      <TexAt x={PX + 40} y={310} tex="8 + 2 = 10" style={slot(f, at(scene, 1, 0.8))} />
      <Pill x={PX + 420} y={322} color={VIOLET} style={slot(f, at(scene, 1, 0.55))}>4 dots each</Pill>
      <TexAt x={PX + 40} y={430} tex="4" style={slot(f, at(scene, 2, 0.8))} />
      <Pill x={PX + 420} y={442} color={AMBER} style={slot(f, at(scene, 2, 0.6))}>3 dots each</Pill>
      <Pill x={PX + 40} y={570} color={C.muted} style={slot(f, at(scene, 3, 0.3))}>2 dots: no fix</Pill>
      <div style={{ display: 'none' }}>{dim}</div>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 1, 0.97);
  return (
    <>
      <Stage>
        {[...ROWS, ...COLS].map((l, i) => <LnL key={i} l={l} op={0.18} />)}
        {LONG.map((l, i) => <LnL key={i} l={l} />)}
        {AMB.map((l, i) => <LnL key={i} l={l} />)}
        <Dots />
      </Stage>
      <TexAt x={PX + 40} y={190} tex="10 \times 5 = 50" style={slot(f, at(scene, 0, 0.35))} />
      <TexAt x={PX + 40} y={310} tex="120 \text{ pairs} - 50 = 70" style={slot(f, at(scene, 0, 0.7))} />
      <TexAt x={PX + 40} y={470} tex="4 \times 2 = 8" style={slot(f, at(scene, 1, 0.3))} />
      <TexAt x={PX + 40} y={590} tex={f < at(scene, 1, 0.78) ? "70 - 8 =" : "70 - 8 = 62"} style={slot(f, at(scene, 1, 0.5))} />
      <Answer x={1640} y={540} value="62" chime={CHIME} start={end} />
      <Pill x={1520} y={690} color={C.green} style={{ opacity: ease(f, end + 6, 8) }}>Choice B</Pill>
      <Confetti x={1640} y={540} start={end} seed={62} />
    </>
  );
};

// ---------- solution 2 ----------
type Entry = { label: string; val: string; start: number };
const Table: React.FC<{ entries: Entry[]; f: number; start?: number }> = ({ entries, f, start = 4 }) => (
  <div style={{ position: 'absolute', left: PX, top: 180, width: 960, height: 490, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, start, 12) }}>
    <div style={{ position: 'absolute', left: 36, top: 14, fontSize: 40, fontWeight: 900, color: C.muted }}>slant</div>
    <div style={{ position: 'absolute', left: 640, top: 14, fontSize: 40, fontWeight: 900, color: C.muted }}>lines</div>
    <div style={{ position: 'absolute', left: 30, top: 70, width: 900, height: 4, background: C.line }} />
    {entries.map((e, i) => (
      <div key={i} style={{ position: 'absolute', left: 36, top: 84 + i * 80, width: 880, ...fadeUp(f, e.start, 12), display: 'flex' }}>
        <div style={{ width: 600, fontSize: 46, fontWeight: 800 }}>{e.label}</div>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.violet, lineHeight: 1.1 }}>{e.val}</div>
      </div>
    ))}
  </div>
);
const ALWAYS = -100;

const Sol2Flat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rcT = at(scene, 1, 0.1);
  const diag = at(scene, 2, 0.3);
  const fiveT = [LONG[0], AMB[0], AMB[1], COR[1], COR[0]];
  const dT = fiveT.map((_, i) => diag + 18 + i * 22);
  const mir: L[] = [LONG[1], AMB[2], AMB[3], COR[2], COR[3]];
  const mT = mir.map((_, i) => at(scene, 3, 0.3) + i * 14);
  const rcOp = vis(f, rcT, diag - 6);
  const fiveOp = fadeTo(f, at(scene, 3, 0.25), 0.28, 10);
  return (
    <>
      <Stage>
        {[...ROWS, ...COLS].map((l, i) => <LnL key={i} l={l} p={ease(f, rcT + i * 6, 10)} op={rcOp} />)}
        {fiveT.map((l, i) => <LnL key={i} l={l} p={ease(f, dT[i], 12)} op={fiveOp} />)}
        {mir.map((l, i) => <LnL key={`m${i}`} l={l} p={ease(f, mT[i], 12)} />)}
        <Hop a={[0, 0]} b={[1, 1]} color={C.ink} p={ease(f, diag, 14)} op={fadeTo(f, dT[1], 0, 10)} />
        <Dots />
      </Stage>
      <Table f={f} entries={[{ label: 'rows + columns', val: '8', start: at(scene, 1, 0.85) }, { label: '1 across, 1 up (and down)', val: '10', start: at(scene, 3, 0.9) }]} />
      <Pill x={PX} y={720} color={C.ink} style={slot(f, diag + 6, dT[1])}>1 across, 1 up</Pill>
      <Pill x={PX} y={720} color={C.violet} style={slot(f, at(scene, 3, 0.05), at(scene, 3, 0.7))}>5 lines</Pill>
      <TexAt x={PX} y={715} tex="5 + 5 = 10" style={slot(f, at(scene, 3, 0.7))} />
    </>
  );
};

/** One blue segment steps through its starts, leaving faint ghosts. */
const Slider: React.FC<{ dx: number; dy: number; starts: P[]; t0: number; step: number; fade?: number }> = ({ dx, dy, starts, t0, step, fade = END }) => {
  const f = useCurrentFrame();
  if (f < t0) return null;
  const n = starts.length;
  const idx = Math.min(n - 1, Math.floor((f - t0) / step));
  const loc = f - t0 - idx * step;
  const prev = starts[Math.max(0, idx - 1)];
  const k = idx === 0 ? 1 : ease(loc, 0, 8);
  const cur: P = [prev[0] + (starts[idx][0] - prev[0]) * k, prev[1] + (starts[idx][1] - prev[1]) * k];
  const seg = (s: P, op: number, key: string, w = 10) => {
    const a = sp(s);
    const b = sp([s[0] + dx, s[1] + dy]);
    const ux = (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    const uy = (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    return <line key={key} x1={a[0] - ux * 26} y1={a[1] - uy * 26} x2={b[0] + ux * 26} y2={b[1] + uy * 26} stroke={BLUE} strokeWidth={w} strokeLinecap="round" opacity={op} />;
  };
  const o = fadeTo(f, fade, 0, 12);
  return (
    <g opacity={o}>
      {starts.slice(0, idx).map((s, i) => seg(s, 0.25, `g${i}`, 8))}
      {seg(cur, 1, 'cur')}
    </g>
  );
};

const Sol2Steep: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S6: P[] = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]];
  const L1 = at(scene, 1);
  const L2 = at(scene, 2, 0.05);
  const step2 = Math.round((scene.lines[2].frames * 0.8) / 6);
  const L3 = at(scene, 3);
  const L4 = at(scene, 4);
  const L5 = at(scene, 5);
  const L6 = at(scene, 6);
  const state = (x: number, y: number): DS => {
    if (f >= L1 && f < L2 + step2 * 6 && x <= 1 && y <= 2) return { fill: C.primary, s: 1 + 0.5 * bump(f, L1 + x * 4 + y * 4, 20) };
    return {};
  };
  const icons: { t: string; a: P; b: P; flip: boolean; steep?: boolean }[] = [
    { t: '2 across, 1 up', a: [0, 1] as P, b: [2, 0] as P, flip: false },
    { t: '2 across, 1 down', a: [0, 0] as P, b: [2, 1] as P, flip: true },
    { t: '1 across, 2 up', a: [0, 2] as P, b: [1, 0] as P, flip: false, steep: true },
    { t: '1 across, 2 down', a: [0, 0] as P, b: [1, 2] as P, flip: true, steep: true },
  ];
  const ent: Entry[] = [
    { label: 'rows + columns', val: '8', start: ALWAYS },
    { label: '1 across, 1 up (and down)', val: '10', start: ALWAYS },
    { label: '2 and 1', val: '24', start: at(scene, 4, 0.8) },
    { label: '3 and 1', val: '12', start: at(scene, 5, 0.8) },
    { label: '3 and 2', val: '8', start: at(scene, 6, 0.8) },
  ];
  return (
    <>
      <Stage>
        <Hop a={[0, 0]} b={[2, 1]} color={C.ink} p={ease(f, at(scene, 0, 0.3), 16)} op={fadeTo(f, L1, 0, 10)} />
        <Hop a={[2, 0]} b={[4, 1]} color={C.red} p={ease(f, at(scene, 1, 0.55), 16)} op={fadeTo(f, L2, 0, 10)} />
        <Cross x={X(4)} y={Y(1)} op={ease(f, at(scene, 1, 0.55) + 14, 8) * fadeTo(f, L2, 0, 10)} />
        <Slider dx={2} dy={1} starts={S6} t0={L2} step={step2} fade={at(scene, 4, 0.1)} />
        <Slider dx={3} dy={1} starts={[[0, 0], [0, 1], [0, 2]]} t0={at(scene, 5, 0.1)} step={Math.round(scene.lines[5].frames * 0.22)} fade={at(scene, 6, 0.05)} />
        <Slider dx={3} dy={2} starts={[[0, 0], [0, 1]]} t0={at(scene, 6, 0.1)} step={Math.round(scene.lines[6].frames * 0.25)} />
        <Dots state={state} />
      </Stage>
      <Table f={f} start={ALWAYS} entries={ent} />
      <Pill x={PX} y={715} color={C.ink} style={slot(f, at(scene, 0, 0.4), L1)}>2 across, 1 up</Pill>
      <TexAt x={PX} y={705} tex="2 \times 3 = 6" style={slot(f, at(scene, 2, 0.8), L3)} />
      {icons.map((ic, i) => (
        <div key={i} style={{ position: 'absolute', left: PX + (i % 2) * 480, top: 682 + Math.floor(i / 2) * 70, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', ...slot(f, at(scene, 3, 0.15 + i * 0.15), L4) }}>
          <svg width={92} height={70} viewBox="0 0 92 70">
            <g transform={ic.flip ? 'translate(0 70) scale(1 -1)' : ''}>
              <line x1={ic.steep ? 30 : 16} y1={ic.steep ? 62 : 54} x2={ic.steep ? 62 : 76} y2={ic.steep ? 8 : 16} stroke={BLUE} strokeWidth={8} strokeLinecap="round" />
              <circle cx={ic.steep ? 30 : 16} cy={ic.steep ? 62 : 54} r={9} fill={C.ink} />
              <circle cx={ic.steep ? 62 : 76} cy={ic.steep ? 8 : 16} r={9} fill={C.ink} />
            </g>
          </svg>
          <div style={{ fontSize: 40, fontWeight: 800 }}>{ic.t}</div>
        </div>
      ))}
      <TexAt x={PX} y={705} tex="4 \times 6 = 24" style={slot(f, at(scene, 4, 0.35), L5)} />
      <TexAt x={PX} y={705} tex="4 \times 3 = 12" style={slot(f, at(scene, 5, 0.45), L6)} />
      <TexAt x={PX} y={705} tex="4 \times 2 = 8" style={slot(f, at(scene, 6, 0.45))} />
    </>
  );
};

const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 1, 0.97);
  const ent: Entry[] = [
    { label: 'rows + columns', val: '8', start: ALWAYS },
    { label: '1 across, 1 up (and down)', val: '10', start: ALWAYS },
    { label: '2 and 1', val: '24', start: ALWAYS },
    { label: '3 and 1', val: '12', start: ALWAYS },
    { label: '3 and 2', val: '8', start: ALWAYS },
  ];
  return (
    <>
      <Stage>
        <LnL l={LONG[0]} op={ease(f, 2, 10)} />
        <Hop a={[0, 0]} b={[1, 1]} color={C.ink} p={ease(f, at(scene, 0, 0.3), 12)} />
        <Hop a={[1, 1]} b={[2, 2]} color={C.ink} p={ease(f, at(scene, 0, 0.3) + 14, 12)} />
        <Dots />
      </Stage>
      <Table f={f} start={ALWAYS} entries={ent} />
      <Pill x={PX} y={715} color={VIOLET} style={slot(f, at(scene, 0, 0.55), at(scene, 1))}>2 across, 2 up: same line</Pill>
      <TexAt x={PX} y={705} tex="8 + 10 + 24 + 12 + 8 = 62" size={58} style={slot(f, at(scene, 1, 0.45), at(scene, 2))} />
      <svg width={70} height={70} viewBox="0 0 54 54" style={{ position: 'absolute', left: 1780, top: 715, opacity: ease(f, end, 8) * fadeTo(f, at(scene, 2), 0, 10) }}>
        <circle cx={27} cy={27} r={27} fill={C.green} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Sequence from={end} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.2} /></Sequence>
      <Card x={PX} y={690} w={960} style={{ padding: '14px 30px', fontSize: 44, fontWeight: 800, ...slot(f, at(scene, 2, 0.3)) }}>
        Few crowded lines? <span style={{ color: C.primary }}>Count pairs.</span> Then <span style={{ color: VIOLET }}>check by slant.</span>
      </Card>
    </>
  );
};

const TrapBoard: React.FC<{ f: number; scene: Parameters<SceneComponent>[0]['scene'] }> = ({ f, scene }) => {
  const amberDraw = at(scene, 0, 0.3);
  const amberGone = at(scene, 0, 0.9);
  const aF = at(scene, 1, 0.3);
  const lF = at(scene, 2, 0.3);
  const flash = (s: number) => 0.35 + 0.65 * bump(f, s, 24);
  return (
    <Stage>
      <Ln l={AMB[0]} color={AMBER} p={ease(f, amberDraw, 16)} op={fadeTo(f, amberGone, 0, 12)} />
      {AMB.map((l, i) => <LnL key={i} l={l} p={ease(f, aF + i * 8, 10)} op={fadeTo(f, at(scene, 2), 0, 10) * (0.35 + 0.65 * bump(f, aF + i * 8 + 10, 24))} />)}
      {LONG.map((l, i) => <LnL key={i} l={l} p={ease(f, lF + i * 8, 10)} op={fadeTo(f, at(scene, 3), 0, 10) * flash(lF + i * 8 + 10)} />)}
      {ARCS.map((a, i) => <Arc key={i} {...a} bend={28 * a.span} p={ease(f, at(scene, 3, 0.2) + i * 6, 12)} op={fadeTo(f, at(scene, 3, 0.7), 0.5, 10)} />)}
      <Ln l={ROWS[0]} color={GREEN} p={ease(f, at(scene, 3, 0.75), 16)} />
      <Dots />
    </Stage>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mk = (i: number) => slot(f, at(scene, i, 0.02), i < 3 ? at(scene, i + 1, 0) : END);
  return (
    <>
      <TrapBoard f={f} scene={scene} />
      <Card x={PX} y={190} style={mk(0)}>
        <CardHead>Choice A: 58</CardHead>
        <div style={{ marginTop: 20 }}><Tex tex="120 - 50 - 4 \times 3 = 58" size={58} /></div>
        <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 18, ...fadeUp(f, at(scene, 0, 0.4)) }}>
          {range(3).map((i) => (
            <div key={i} style={{ position: 'relative', width: 14, height: 66, borderRadius: 7, background: GREY }}>
              <div style={{ position: 'absolute', left: -9, top: 26, width: 32, height: 8, borderRadius: 4, background: C.red, opacity: ease(f, at(scene, 0, 0.55) + i * 8, 8) }} />
            </div>
          ))}
          <div style={{ fontSize: 44, fontWeight: 900, color: C.red, marginLeft: 16, opacity: ease(f, at(scene, 0, 0.85), 10) }}>take away 2, not 3</div>
        </div>
      </Card>
      <Card x={PX} y={190} style={mk(1)}>
        <CardHead>Choice C: 70</CardHead>
        <div style={{ marginTop: 20 }}><Tex tex="120 - 50 = 70" size={58} /></div>
        <div style={{ marginTop: 12, fontSize: 46, fontWeight: 900, color: C.red, ...fadeUp(f, at(scene, 1, 0.5)) }}>4 × 2 missing</div>
      </Card>
      <Card x={PX} y={190} style={mk(2)}>
        <CardHead>Choice D: 72</CardHead>
        <div style={{ marginTop: 20 }}><Tex tex="120 - 8 \times 5 - 4 \times 2 = 72" size={58} /></div>
        <div style={{ marginTop: 12, fontSize: 46, fontWeight: 900, color: C.red, ...fadeUp(f, at(scene, 2, 0.5)) }}>2 × 5 missing</div>
      </Card>
      <Card x={PX} y={190} style={mk(3)}>
        <CardHead>Choice E: 120</CardHead>
        <div style={{ marginTop: 20 }}><Tex tex="120" size={64} /></div>
        <div style={{ marginTop: 12, fontSize: 46, fontWeight: 900, color: C.red, ...fadeUp(f, at(scene, 3, 0.5)) }}>pairs ≠ lines</div>
      </Card>
    </>
  );
};

// ---------- variant ----------
const VQ = <>12 points (4 across, 3 tall) are marked. How many different lines pass through at least two of the marked points?</>;
const VBoard: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Stage>
    {children}
    <Dots pts={ALL12} bd={VAR} />
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VBoard />
      <Pill x={PX} y={190} color={C.violet} style={fadeUp(f, 4)}>Your turn</Pill>
      <Card x={PX} y={290} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, at(scene, 0, 0.5)) }}>
        <Mark on={at(scene, 0, 0.7)}><b>12 points</b></Mark> (4 across, 3 tall) are marked. How many <Mark on={at(scene, 1, 0.5)}><b>different lines</b></Mark> pass through at least two of the marked points?
      </Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VBoard />
      <QSmall f={f} withChoices={false} text={VQ} />
      <Pause scene={scene} />
    </>
  );
};

const VROWS: L[] = [0, 1, 2].map((y) => ({ a: [0, y], b: [3, y], color: GREEN }));
const VCOLS: L[] = [0, 1, 2, 3].map((x) => ({ a: [x, 0], b: [x, 2], color: GREEN }));
const VDIAG: L[] = [
  { a: [0, 0], b: [2, 2], color: AMBER },
  { a: [1, 0], b: [3, 2], color: AMBER },
  { a: [0, 2], b: [2, 0], color: AMBER },
  { a: [1, 2], b: [3, 0], color: AMBER },
];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 4, 0.97);
  const rT = VROWS.map((_, i) => at(scene, 1, 0.1) + i * 14);
  const cT = VCOLS.map((_, i) => at(scene, 2, 0.12) + i * 12);
  const dT = VDIAG.map((_, i) => at(scene, 2, 0.5) + i * 14);
  return (
    <>
      <VBoard>
        {VROWS.map((l, i) => <LnL key={i} l={l} bd={VAR} p={ease(f, rT[i], 12)} op={fadeTo(f, at(scene, 2), 0.35, 10)} />)}
        {VCOLS.map((l, i) => <LnL key={i} l={l} bd={VAR} p={ease(f, cT[i], 12)} />)}
        {VDIAG.map((l, i) => <LnL key={i} l={l} bd={VAR} p={ease(f, dT[i], 12)} />)}
      </VBoard>
      <TexAt x={PX} y={170} tex="\dfrac{12 \times 11}{2} = 66" style={slot(f, at(scene, 0, 0.5))} />
      <TexAt x={PX} y={392} tex="3 \times 5 = 15" style={slot(f, at(scene, 1, 0.6))} />
      <Pill x={PX} y={498} color={C.primary} style={slot(f, at(scene, 2, 0.6))}>4 columns + 4 diagonals</Pill>
      <TexAt x={PX} y={598} tex="8 \times 2 = 16" style={slot(f, at(scene, 3, 0.5))} />
      <TexAt x={PX} y={735} tex={f < at(scene, 4, 0.85) ? '66 - 15 - 16 =' : '66 - 15 - 16 = 35'} style={slot(f, at(scene, 4, 0.35))} />
      <Answer x={1700} y={420} value="35" chime={CHIME} start={end} />
      <Confetti x={1700} y={420} start={end} seed={35} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2), 0, 10);
  const c1 = at(scene, 0, 0.1);
  const c2 = at(scene, 0, 0.55);
  const l1 = at(scene, 1, 0.1);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <LnL l={LONG[0]} p={ease(f, l1, 18)} />
          <LnL l={AMB[0]} p={ease(f, l1 + 20, 18)} />
          <Dots />
        </Stage>
        <div style={{ position: 'absolute', left: PX, top: 190, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Pill x={0} y={0} color={C.primary} style={{ position: 'relative', fontSize: 48, ...fadeUp(f, c1) }}>count pairs</Pill>
          <div style={{ fontSize: 60, fontWeight: 900, color: C.muted, opacity: ease(f, c2, 8) }}>→</div>
          <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', fontSize: 48, ...fadeUp(f, c2) }}>fix crowded lines</Pill>
        </div>
        <MiniCard y={370} color={VIOLET} style={fadeUp(f, at(scene, 1, 0.1))}>4 dots: 6 pairs, take away 5</MiniCard>
        <MiniCard y={510} color={AMBER} style={fadeUp(f, at(scene, 1, 0.55))}>3 dots: 3 pairs, take away 2</MiniCard>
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
  'sol1-pairs': Sol1Pairs,
  'sol1-repeat': Sol1Repeat,
  'sol1-hunt': Sol1Hunt,
  'sol1-lines': Sol1Lines,
  'sol1-answer': Sol1Answer,
  'sol2-flat': Sol2Flat,
  'sol2-steep': Sol2Steep,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 16 pins, four drawn lines (two dots each) and a ruler on one; no numbers, no crowded line.
const TX = (x: number) => 115 + 150 * x;
const TY = (y: number) => 495 - 150 * y;
const THL: [P, P][] = [[[0, 1], [2, 2]], [[0, 0], [1, 2]], [[1, 0], [2, 3]], [[0, 3], [3, 2]]];
const THC = [BLUE, VIOLET, AMBER, GREEN];
export const Thumb: React.FC = () => {
  const ext = (a: P, b: P): [number, number, number, number] => {
    const [ax, ay, bx, by] = [TX(a[0]), TY(a[1]), TX(b[0]), TY(b[1])];
    const n = Math.hypot(bx - ax, by - ay);
    return [ax - ((bx - ax) / n) * 80, ay - ((by - ay) / n) * 80, bx + ((bx - ax) / n) * 80, by + ((by - ay) / n) * 80];
  };
  const [a0, b0] = THL[0];
  const rc: P = [(TX(a0[0]) + TX(b0[0])) / 2, (TY(a0[1]) + TY(b0[1])) / 2];
  const rang = (Math.atan2(TY(b0[1]) - TY(a0[1]), TX(b0[0]) - TX(a0[0])) * 180) / Math.PI;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Got', <span key="a" style={{ color: C.red }}>Them All?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
        <g transform={`translate(${rc[0]} ${rc[1]}) rotate(${rang}) scale(0.9)`}>
          <rect x={-300} y={-34} width={600} height={68} rx={10} fill="#ffe7a1" stroke="#d6b04a" strokeWidth={4} opacity={0.92} />
          {range(21).map((i) => <line key={i} x1={-280 + i * 28} y1={-34} x2={-280 + i * 28} y2={i % 5 === 0 ? -6 : -18} stroke="#a8842a" strokeWidth={4} />)}
        </g>
        {THL.map(([a, b], i) => {
          const [x1, y1, x2, y2] = ext(a, b);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={THC[i]} strokeWidth={10} strokeLinecap="round" opacity={0.95} />;
        })}
        {ALL.map((p) => <circle key={p.join()} cx={TX(p[0])} cy={TY(p[1])} r={20} fill={C.ink} />)}
      </svg>
    </ThumbFrame>
  );
};
