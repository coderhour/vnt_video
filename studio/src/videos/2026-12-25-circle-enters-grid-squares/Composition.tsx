import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-circle-enters-grid-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up; equal x and y scales) ----------
const R = Math.sqrt(65);
const R50 = Math.sqrt(50);
type M = (x: number, y: number) => [number, number];
const PF: M = (x, y) => [480 + 41 * x, 475 - 41 * y]; // full plot, 41 px per unit
const QF: M = (x, y) => [140 + 78 * x, 800 - 78 * y]; // top-right quarter, 78 px per unit
const unit = (m: M) => m(1, 0)[0] - m(0, 0)[0];
/** Corner zoom: box top-left (bx, by), `u` px per unit, shows x0 ≤ x, y ≤ y1. */
const zoomM = (bx: number, by: number, u: number, x0: number, y1: number): M => (x, y) => [bx + (x - x0) * u, by + (y1 - y) * u];

const Q1: [number, number][] = [[0, 8], [1, 7], [2, 7], [3, 7], [4, 6], [5, 6], [5, 5], [6, 5], [6, 4], [7, 3], [7, 2], [7, 1], [8, 0]];
const ALL4 = (q: [number, number][], k: 0 | 1 | 2 | 3) => q.map(([a, b]) => (k === 0 ? [a, b] : k === 1 ? [-a - 1, b] : k === 2 ? [a, -b - 1] : [-a - 1, -b - 1]) as [number, number]);
const C1: [number, number][] = [[1, 8], [4, 7], [7, 4], [8, 1]]; // corners in the top-right quarter
const sgn = (c: [number, number][]) => [1, -1].flatMap((sx) => [1, -1].flatMap((sy) => c.map(([a, b]) => [a * sx, b * sy] as [number, number])));
const CORNERS = sgn(C1); // 16
const CORNERS50 = [...sgn([[1, 7], [7, 1]]), ...sgn([[5, 5]])]; // 12

// The ant: clockwise from the middle of the short arc in square (0, 8).
const TH0 = Math.atan2(Math.sqrt(65 - 0.25), 0.5);
const ant = (p: number): [number, number] => [R * Math.cos(TH0 - 2 * Math.PI * p), R * Math.sin(TH0 - 2 * Math.PI * p)];
const fracOfX = (x: number) => (TH0 - Math.atan2(Math.sqrt(65 - x * x), x)) / (2 * Math.PI);
// Squares in the order the ant enters them, with the loop fraction at which each is first entered.
const WALK: { a: number; b: number; t: number }[] = (() => {
  const out: { a: number; b: number; t: number }[] = [];
  const N = 40000;
  for (let i = 0; i < N; i++) {
    const [x, y] = ant(i / N);
    const a = Math.floor(x);
    const b = Math.floor(y);
    if (!out.some((s) => s.a === a && s.b === b)) out.push({ a, b, t: i / N });
  }
  return out;
})();

// ---------- drawing pieces ----------
const GRID = '#d4d8e2';
const AXIS = '#9aa1b2';
const LIGHT = 'rgba(12, 194, 129, 0.28)';

const Grid: React.FC<{ m: M; lo: number; hi: number; o?: number }> = ({ m, lo, hi, o = 1 }) => (
  <g opacity={o}>
    {range(hi - lo + 1).map((i) => {
      const n = lo + i;
      const [vx, vy0] = m(n, lo);
      const [, vy1] = m(n, hi);
      const [hx0, hy] = m(lo, n);
      const [hx1] = m(hi, n);
      const s = n === 0 ? AXIS : GRID;
      const w = n === 0 ? 4 : 2;
      return (
        <g key={n}>
          <line x1={vx} y1={vy0} x2={vx} y2={vy1} stroke={s} strokeWidth={w} />
          <line x1={hx0} y1={hy} x2={hx1} y2={hy} stroke={s} strokeWidth={w} />
        </g>
      );
    })}
  </g>
);

const Circle: React.FC<{ m: M; r: number; p?: number; color?: string; w?: number }> = ({ m, r, p = 1, color = C.primary, w = 4 }) => {
  const [cx, cy] = m(0, 0);
  return <circle cx={cx} cy={cy} r={r * unit(m)} fill="none" stroke={color} strokeWidth={w} pathLength={1} strokeDasharray={`${p} 1`} transform={`rotate(-90 ${cx} ${cy})`} />;
};

/** Arc of the circle of radius r from (x0,y0) to (x1,y1), clockwise on screen. */
const Arc: React.FC<{ m: M; r: number; from: [number, number]; to: [number, number]; color?: string; w?: number; o?: number }> = ({ m, r, from, to, color = C.primary, w = 4, o = 1 }) => {
  const [ax, ay] = m(...from);
  const [bx, by] = m(...to);
  const rr = r * unit(m);
  return <path d={`M${ax} ${ay} A${rr} ${rr} 0 0 1 ${bx} ${by}`} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};

const Sq: React.FC<{ m: M; a: number; b: number; fill?: string; o?: number; stroke?: string }> = ({ m, a, b, fill = LIGHT, o = 1, stroke }) => {
  const [x, y] = m(a, b + 1);
  const u = unit(m);
  return <rect x={x} y={y} width={u} height={u} fill={fill} opacity={o} stroke={stroke} strokeWidth={stroke ? 5 : 0} />;
};

const Ring: React.FC<{ m: M; x: number; y: number; o?: number; r?: number; color?: string }> = ({ m, x, y, o = 1, r = 15, color = C.violet }) => {
  const [cx, cy] = m(x, y);
  return <circle cx={cx} cy={cy} r={r * (1 + (1 - o) * 1.5)} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};

const Dot: React.FC<{ m: M; x: number; y: number; o?: number; r?: number; color?: string }> = ({ m, x, y, o = 1, r = 9, color = C.violet }) => {
  const [cx, cy] = m(x, y);
  return <circle cx={cx} cy={cy} r={r} fill={color} opacity={o} />;
};

const Lbl: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, o = 1, size = 48, color = C.ink, anchor = 'middle', children }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} opacity={o} textAnchor={anchor} stroke="#fff" strokeWidth={8} paintOrder="stroke">
    {children}
  </text>
);

const Hline: React.FC<{ m: M; v?: number; h?: number; lo: number; hi: number; o: number; color?: string; w?: number }> = ({ m, v, h, lo, hi, o, color = C.violet, w = 7 }) => {
  if (v !== undefined) {
    const [x, y0] = m(v, lo);
    const [, y1] = m(v, hi);
    return <line x1={x} y1={y0} x2={x} y2={y1} stroke={color} strokeWidth={w} opacity={o} />;
  }
  const [x0, y] = m(lo, h as number);
  const [x1] = m(hi, h as number);
  return <line x1={x0} y1={y} x2={x1} y2={y} stroke={color} strokeWidth={w} opacity={o} />;
};

const AntDot: React.FC<{ m: M; p: [number, number] }> = ({ m, p }) => {
  const [x, y] = m(...p);
  return <circle cx={x} cy={y} r={15} fill={C.amber} stroke="#fff" strokeWidth={5} />;
};

/** Zoom box with the circle x² + y² = 65 passing the grid corner (4, 7). Children are drawn with the zoom's map. */
const ZOOM_M = zoomM(1000, 140, 250, 3, 8);
const CornerZoom: React.FC<{ m?: M; o?: number; children?: React.ReactNode }> = ({ m = ZOOM_M, o = 1, children }) => {
  const u = unit(m);
  const [bx, by] = m(3, 8);
  const pts = range(61).map((i) => {
    const x = 3 + (2 * i) / 60;
    return m(x, Math.sqrt(65 - x * x)).join(',');
  });
  return (
    <g opacity={o}>
      <rect x={bx} y={by} width={2 * u} height={2 * u} fill="#fff" stroke={AXIS} strokeWidth={4} rx={6} />
      {[3, 4, 5].map((n) => (
        <g key={n}>
          <line x1={m(n, 6)[0]} y1={m(n, 6)[1]} x2={m(n, 8)[0]} y2={m(n, 8)[1]} stroke={GRID} strokeWidth={3} />
          <line x1={m(3, n + 3)[0]} y1={m(3, n + 3)[1]} x2={m(5, n + 3)[0]} y2={m(5, n + 3)[1]} stroke={GRID} strokeWidth={3} />
        </g>
      ))}
      {children}
      <polyline points={pts.join(' ')} fill="none" stroke={C.primary} strokeWidth={6} />
    </g>
  );
};

const Mag: React.FC<{ kind: 'top' | 'right'; x: number; y: number; o: number; spot: [number, number]; shade?: number }> = ({ kind, x, y, o, spot, shade = 1 }) => {
  const w = kind === 'top' ? 480 : 168;
  const h = kind === 'top' ? 168 : 480;
  const k = 480;
  // top: 0 ≤ X ≤ 1, 7.85 ≤ Y ≤ 8.2; right: 7.85 ≤ X ≤ 8.2, 0 ≤ Y ≤ 1 (equal scales, true radius)
  const mm: M = kind === 'top' ? (X, Y) => [x + X * k, y + h - (Y - 7.85) * k] : (X, Y) => [x + (X - 7.85) * k, y + h - Y * k];
  const pts = range(41).map((i) => {
    if (kind === 'top') {
      const X = i / 40;
      return mm(X, Math.sqrt(65 - X * X)).join(',');
    }
    const Y = i / 40;
    return mm(Math.sqrt(65 - Y * Y), Y).join(',');
  });
  const id = `mag-${kind}`;
  const sq = kind === 'top' ? [mm(0, 8.2), 480, 0.2 * k] : [mm(8, 1), 0.2 * k, 480];
  return (
    <g opacity={o}>
      <line x1={spot[0]} y1={spot[1]} x2={x + w / 2} y2={y + (kind === 'top' ? 0 : h / 2)} stroke={C.violet} strokeWidth={3} strokeDasharray="8 8" />
      <circle cx={spot[0]} cy={spot[1]} r={12} fill="none" stroke={C.violet} strokeWidth={5} />
      <clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={14} /></clipPath>
      <rect x={x} y={y} width={w} height={h} rx={14} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <rect x={(sq[0] as number[])[0]} y={(sq[0] as number[])[1]} width={sq[1] as number} height={sq[2] as number} fill={C.primary} opacity={0.28 * shade} />
        {kind === 'top' ? (
          <>
            <line x1={x} y1={mm(0, 8)[1]} x2={x + w} y2={mm(0, 8)[1]} stroke={AXIS} strokeWidth={4} />
            <line x1={x + 2} y1={y} x2={x + 2} y2={y + h} stroke={AXIS} strokeWidth={4} />
            <line x1={x + w - 2} y1={y} x2={x + w - 2} y2={y + h} stroke={AXIS} strokeWidth={4} />
          </>
        ) : (
          <>
            <line x1={mm(8, 0)[0]} y1={y} x2={mm(8, 0)[0]} y2={y + h} stroke={AXIS} strokeWidth={4} />
            <line x1={x} y1={y + h - 2} x2={x + w} y2={y + h - 2} stroke={AXIS} strokeWidth={4} />
            <line x1={x} y1={y + 2} x2={x + w} y2={y + 2} stroke={AXIS} strokeWidth={4} />
          </>
        )}
        <polyline points={pts.join(' ')} fill="none" stroke={C.primary} strokeWidth={5} />
      </g>
      <rect x={x} y={y} width={w} height={h} rx={14} fill="none" stroke={C.violet} strokeWidth={5} />
    </g>
  );
};

// ---------- panel helpers ----------
const Panel: React.FC<{ x?: number; y: number; start: number; f: number; size?: number; color?: string; children: string; w?: number; style?: React.CSSProperties }> = ({ x = 960, y, start, f, size = 56, color = C.ink, children, w = 900, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: 'nowrap', ...fadeUp(f, start), ...style }}>
    <Tex tex={children} size={size} color={color} />
  </div>
);

const Note: React.FC<{ x?: number; y: number; start: number; f: number; color?: string; size?: number; children: React.ReactNode; w?: number }> = ({ x = 960, y, start, f, color = C.violet, size = 46, children, w = 900 }) => (
  <Text x={x} y={y} w={w} size={size} weight={900} color={color} style={fadeUp(f, start)}>{children}</Text>
);

const SqLabels: React.FC<{ m: M; items: { a: number; b: number; t: number }[]; f: number; shade?: boolean }> = ({ m, items, f }) => {
  // counts per column: shown in the lowest square of its column once its last square is shaded
  const cols = new Map<number, { b: number; t: number; n: number }>();
  for (const s of items) {
    const c = cols.get(s.a);
    if (!c) cols.set(s.a, { b: s.b, t: s.t, n: 1 });
    else cols.set(s.a, { b: Math.min(c.b, s.b), t: Math.max(c.t, s.t), n: c.n + 1 });
  }
  return (
    <>
      {[...cols.entries()].map(([a, c]) => {
        const [x, y] = m(a + 0.5, c.b + 0.5);
        return <Lbl key={a} x={x} y={y + 16} o={ease(f, c.t + 4, 10)} color={C.primary} size={48}>{c.n}</Lbl>;
      })}
    </>
  );
};

const CHOICES = ['36', '48', '52', '60', '68'];
const ChoicesRow: React.FC<{ y?: number; start?: number }> = ({ y = 740, start = 0 }) => <Choices x={960} y={y} start={(i) => start + i * 4} items={CHOICES} />;

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 32, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: o }} />
);

// ---------- scenes ----------
const FullPlot: React.FC<{ r?: number; p?: number; o?: number; lines?: number }> = ({ r = R, p = 1, o = 1, lines = 9 }) => (
  <>
    <Grid m={PF} lo={-lines} hi={lines} o={o} />
    <Circle m={PF} r={r} p={p} />
  </>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = at(scene, 0, 0.6);
  const [cx, cy] = PF(0, 0);
  const ang = (20 * Math.PI) / 180;
  const [ex, ey] = PF(R * Math.cos(ang), R * Math.sin(ang));
  const rp = ease(f, 8, 30);
  return (
    <>
      <Stage>
        <FullPlot />
        <line x1={cx} y1={cy} x2={cx + (ex - cx) * rp} y2={cy + (ey - cy) * rp} stroke={C.red} strokeWidth={6} />
        <circle cx={cx} cy={cy} r={8} fill={C.ink} />
        {[[4, 7], [-7, 4], [1, -8]].map(([x, y], i) => <Ring key={i} m={PF} x={x} y={y} o={ease(f, t + i * 8, 10)} r={18} />)}
        <Lbl x={(cx + ex) / 2 + 30} y={(cy + ey) / 2 + 60} o={rp} color={C.red}>{'\u221a65'}</Lbl>
      </Stage>
      <Panel y={330} start={at(scene, 0, 0.1)} f={f} size={96} color={C.red}>{'r=\\sqrt{65}'}</Panel>
      <Pill x={970} y={500} color={C.violet} style={fadeUp(f, t)}>through grid corners</Pill>
    </>
  );
};

const QuestionCard: React.FC<{ f: number; s0: number; s1: number; variant?: boolean; p2?: number }> = ({ f, s0, s1, variant, p2 }) => (
  <>
    <Card x={930} y={120} w={950} h={variant ? 380 : 520} />
    <div style={{ position: 'absolute', left: 970, top: 150, width: 870, fontSize: 44, fontWeight: 700, lineHeight: 1.55 }}>
      {variant ? (
        <div style={fadeUp(f, s0)}>The same grid of unit squares, and the circle <Tex tex="x^2+y^2=50" size={48} />.</div>
      ) : (
        <div style={fadeUp(f, s0)}>
          The plane is cut into unit squares by the lines <Mark on={s0 + 20}><Tex tex="x=n" size={48} /></Mark> and <Mark on={s0 + 30}><Tex tex="y=n" size={48} /></Mark> for every integer n.
        </div>
      )}
      <div style={{ marginTop: 18, ...fadeUp(f, p2 ?? s1) }}>
        {variant ? 'How many unit squares have points of the circle in their interior?' : <>How many of these squares have points of the circle <Mark on={s1 + 10}><Tex tex="x^2+y^2=65" size={48} /></Mark> in their <Mark on={s1 + 60}>interior</Mark>?</>}
      </div>
    </div>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = 0;
  const s1 = at(scene, 1);
  const sweep = (a: number) => ease(f, a, 40);
  return (
    <>
      <Stage>
        <Grid m={PF} lo={-9} hi={9} o={0} />
        {range(19).map((i) => {
          const n = i - 9;
          const [x] = PF(n, 0);
          const [, y] = PF(0, n);
          const pv = sweep(4 + i) ;
          const ph = sweep(70 + i);
          return (
            <g key={i}>
              <line x1={x} y1={106} x2={x} y2={106 + 738 * pv} stroke={n === 0 ? AXIS : GRID} strokeWidth={n === 0 ? 4 : 2} />
              <line x1={111} y1={y} x2={111 + 738 * ph} y2={y} stroke={n === 0 ? AXIS : GRID} strokeWidth={n === 0 ? 4 : 2} />
            </g>
          );
        })}
        <Circle m={PF} r={R} p={ease(f, 20, 70)} />
      </Stage>
      <QuestionCard f={f} s0={s0} s1={s1} p2={15} />
      <ChoicesRow y={720} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zs = at(scene, 1);
  const fs = at(scene, 2);
  const zoom = ease(f, zs, 12) * fadeTo(f, fs - 4, 0, 10);
  const full = fadeTo(f, fs, 1, 8);
  const [cx, cy] = PF(0, 0);
  const [rx, ry] = PF(R, 0);
  return (
    <>
      <Stage>
        <FullPlot />
        <g opacity={ease(f, fs, 12)}>
          <line x1={cx} y1={cy} x2={rx} y2={ry} stroke={C.red} strokeWidth={6} />
          <circle cx={cx} cy={cy} r={9} fill={C.ink} />
          <Lbl x={cx + 20} y={cy + 56} size={48} anchor="start">(0, 0)</Lbl>
          <Lbl x={(cx + rx) / 2} y={cy - 18} color={C.red}>{'\u221a65'}</Lbl>
        </g>
        <CornerZoom o={zoom}>
          <Sq m={ZOOM_M} a={3} b={7} o={ease(f, zs + 20, 10)} />
          <Sq m={ZOOM_M} a={4} b={6} o={ease(f, zs + 40, 10)} />
          <Sq m={ZOOM_M} a={4} b={7} fill="rgba(239,67,67,0.14)" o={ease(f, zs + 90, 10)} />
          <Lbl x={ZOOM_M(3.5, 7.5)[0]} y={ZOOM_M(3.5, 7.5)[1] + 20} o={ease(f, zs + 20, 10)} color={C.green} size={70}>{'\u2713'}</Lbl>
          <Lbl x={ZOOM_M(4.5, 6.5)[0]} y={ZOOM_M(4.5, 6.5)[1] + 20} o={ease(f, zs + 40, 10)} color={C.green} size={70}>{'\u2713'}</Lbl>
          <Lbl x={ZOOM_M(4.5, 7.5)[0]} y={ZOOM_M(4.5, 7.5)[1] + 20} o={ease(f, zs + 90, 10)} color={C.red} size={70}>{'\u2717'}</Lbl>
        </CornerZoom>
      </Stage>
      <Note y={680} start={zs + 90} f={f} color={C.red} x={1000} w={600}>
        <span style={{ opacity: zoom }}>a corner touch</span>
      </Note>
      <Panel y={250} start={fs + 20} f={f} size={64}>{'8^2=64'}</Panel>
      <Note y={380} start={fs + 40} f={f} color={C.ink} size={52}>so the radius is a bit more than 8</Note>
      <div style={{ opacity: 0 * full }} />
    </>
  );
};

const makePause = (n: 1 | 2): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>{n === 1 ? <FullPlot /> : <FullPlot r={R50} />}</Stage>
      <Countdown scene={scene} seconds={5} x={1400} y={400} tick={TICK} />
      <Panel y={665} start={6} f={f} size={46} x={940} w={940}>{n === 1 ? 'x^2+y^2=65:\\ \\text{how many squares?}' : 'x^2+y^2=50:\\ \\text{how many squares?}'}</Panel>
      {n === 1 && <ChoicesRow y={745} start={10} />}
    </>
  );
};

const QUADS: [number, number][][] = [[[0, R], [R, 0]], [[R, 0], [0, -R]], [[0, -R], [-R, 0]], [[-R, 0], [0, R]]] as never;
const QCOL = [C.primary, C.violet, C.blue, C.amber];

const TABLE: { x: number; mid: string; y: string }[] = [
  { x: 0, mid: '65>8^2=64', y: 'y=8+\\text{a bit}' },
  { x: 1, mid: '65-1=64', y: 'y=8' },
  { x: 2, mid: '65-4=61', y: '7<y<8' },
  { x: 3, mid: '65-9=56', y: '7<y<8' },
  { x: 4, mid: '65-16=49', y: 'y=7' },
  { x: 5, mid: '65-25=40', y: '6<y<7' },
  { x: 6, mid: '65-36=29', y: '5<y<6' },
  { x: 7, mid: '65-49=16', y: 'y=4' },
  { x: 8, mid: '65-64=1', y: 'y=1' },
];
const TableRow: React.FC<{ row: (typeof TABLE)[number]; f: number; start: number }> = ({ row, f, start }) => (
  <div style={{ position: 'absolute', left: 940, top: 120 + 62 * row.x, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
    <div style={{ width: 170 }}><Tex tex={`x=${row.x}`} size={48} color={C.muted} /></div>
    <div style={{ width: 370 }}><Tex tex={row.mid} size={48} /></div>
    <Tex tex={row.y} size={48} color={C.primary} />
  </div>
);

const QuarterBase: React.FC<{ f: number; o?: number; labelsFrom?: number }> = ({ f, o = 1 }) => (
  <>
    <Grid m={QF} lo={0} hi={9} o={o} />
    <g opacity={o}>
      {range(9).map((i) => (
        <g key={i}>
          <Lbl x={QF(i, 0)[0]} y={838} size={48} color={C.muted}>{i}</Lbl>
          {i > 0 && <Lbl x={QF(0, i)[0] - 34} y={QF(0, i)[1] + 14} size={48} color={C.muted}>{i}</Lbl>}
        </g>
      ))}
    </g>
    <Arc m={QF} r={R} from={[0, R]} to={[R, 0]} o={o} />
    <g opacity={0 * f} />
  </>
);

const Sol1Quarter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = at(scene, 2);
  const fullO = fadeTo(f, sw, 0, 12);
  const qO = ease(f, sw, 12);
  const l6 = at(scene, 6);
  const [x0, y0] = PF(0.5, R);
  void [x0, y0];
  return (
    <>
      <Stage>
        <g opacity={fullO}>
          <Grid m={PF} lo={-9} hi={9} />
          {QUADS.map((_, i) => {
            const th = (n: number) => [R * Math.cos((n * Math.PI) / 2), R * Math.sin((n * Math.PI) / 2)] as [number, number];
            const a = th(1 - i);
            const b = th(-i);
            const ta = at(scene, 0, 0.15 + 0.2 * i);
            return (
              <g key={i}>
                <Arc m={PF} r={R} from={a} to={b} color={C.primary} w={4} />
                <Arc m={PF} r={R} from={a} to={b} color={QCOL[i]} w={9} o={ease(f, ta, 8) * fadeTo(f, ta + 40, 0, 10)} />
              </g>
            );
          })}
          <line x1={PF(0, -9)[0]} y1={PF(0, -9)[1]} x2={PF(0, 9)[0]} y2={PF(0, 9)[1]} stroke={C.amber} strokeWidth={7} opacity={ease(f, 6, 8) * fadeTo(f, at(scene, 0, 0.9), 0.4, 10)} />
          <line x1={PF(-9, 0)[0]} y1={PF(-9, 0)[1]} x2={PF(9, 0)[0]} y2={PF(9, 0)[1]} stroke={C.amber} strokeWidth={7} opacity={ease(f, 6, 8) * fadeTo(f, at(scene, 0, 0.9), 0.4, 10)} />
          <Sq m={PF} a={0} b={8} fill="rgba(123,97,255,0.35)" o={ease(f, at(scene, 1, 0.1), 8) * fadeTo(f, at(scene, 1, 0.9), 0, 8)} />
          <Sq m={PF} a={-1} b={8} fill="rgba(245,159,10,0.4)" o={ease(f, at(scene, 1, 0.1), 8) * fadeTo(f, at(scene, 1, 0.9), 0, 8)} />
        </g>
        <g opacity={qO}>
          <QuarterBase f={f} />
          {range(9).map((i) => {
            const s = at(scene, 2, 0.1 + 0.09 * i);
            const [, ay] = QF(i, Math.sqrt(65 - i * i));
            return (
              <g key={i}>
                <Hline m={QF} v={i} lo={0} hi={9} o={ease(f, s, 6) * fadeTo(f, at(scene, 3), 0.25, 10)} />
                {i < 8 && <Lbl x={QF(i, 0)[0] + 20} y={ay - 12} o={ease(f, s, 6) * fadeTo(f, at(scene, 3), 0, 10)} color={C.violet}>?</Lbl>}
              </g>
            );
          })}
          <Ring m={QF} x={1} y={8} o={ease(f, at(scene, 5, 0.5), 10)} />
          <Hline m={QF} v={0} lo={0} hi={9} o={ease(f, at(scene, 4), 8) * fadeTo(f, at(scene, 5), 0, 8)} color={C.amber} />
          <Hline m={QF} v={1} lo={0} hi={9} o={ease(f, at(scene, 5), 8) * fadeTo(f, at(scene, 6), 0, 8)} color={C.amber} />
          <rect x={QF(0, 0)[0]} y={QF(0, 9)[1]} width={unit(QF)} height={9 * unit(QF)} fill={C.violetSoft} opacity={ease(f, l6, 10)} />
          <Sq m={QF} a={0} b={8} o={ease(f, at(scene, 6, 0.6), 10)} />
          <Lbl x={QF(0.5, 0)[0]} y={QF(0.5, 0)[1] - 24} o={ease(f, at(scene, 6, 0.7), 10)} color={C.primary}>1</Lbl>
          <Mag kind="top" x={200} y={380} o={ease(f, l6 + 20, 12)} spot={QF(0.5, R)} shade={ease(f, at(scene, 6, 0.6), 10)} />
        </g>
      </Stage>
      <Panel y={150} start={at(scene, 1)} f={f} size={64} style={{ opacity: ease(f, at(scene, 1), 12) * fadeTo(f, sw - 6, 0, 8) }}>{'\\text{one quarter}\\times 4'}</Panel>
      <Panel y={250} start={at(scene, 1, 0.4)} f={f} size={52} color={C.muted} style={{ opacity: ease(f, at(scene, 1, 0.4), 12) * fadeTo(f, sw - 6, 0, 8) }}>{'\\text{no square sits in two quarters}'}</Panel>
      <Panel y={150} start={at(scene, 3)} f={f} size={64} style={{ opacity: ease(f, at(scene, 3), 10) * fadeTo(f, at(scene, 4, 0.1), 0, 8) }}>{'x^2+y^2=65'}</Panel>
      <Panel y={240} start={at(scene, 3, 0.55)} f={f} size={64} color={C.violet} style={{ opacity: ease(f, at(scene, 3, 0.55), 10) * fadeTo(f, at(scene, 4, 0.1), 0, 8) }}>{'y^2=65-x^2'}</Panel>
      <TableRow row={TABLE[0]} f={f} start={at(scene, 4, 0.2)} />
      <TableRow row={TABLE[1]} f={f} start={at(scene, 5, 0.2)} />
    </>
  );
};

const Sol1Columns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = [
    { a: 0, b: 8, t: 0 },
    { a: 1, b: 7, t: at(scene, 3, 0.15) },
    { a: 2, b: 7, t: at(scene, 3, 0.45) },
    { a: 3, b: 7, t: at(scene, 3, 0.75) },
    { a: 4, b: 6, t: at(scene, 5, 0.5) },
    { a: 5, b: 6, t: at(scene, 7, 0.25) },
    { a: 5, b: 5, t: at(scene, 7, 0.6) },
    { a: 6, b: 5, t: at(scene, 9, 0.25) },
    { a: 6, b: 4, t: at(scene, 9, 0.6) },
    { a: 7, b: 3, t: at(scene, 10, 0.45) },
    { a: 7, b: 2, t: at(scene, 10, 0.62) },
    { a: 7, b: 1, t: at(scene, 10, 0.8) },
    { a: 8, b: 0, t: at(scene, 11, 0.6) },
  ];
  const rowStart = [0, 0, at(scene, 0, 0.05), at(scene, 0, 0.55), at(scene, 2, 0.4), at(scene, 4, 0.3), at(scene, 6, 0.3), at(scene, 8, 0.3), at(scene, 10, 0.1)];
  const flash = (s: number, d = 50) => ease(f, s, 6) * fadeTo(f, s + d, 0, 10);
  const ineq = [
    { s: at(scene, 1, 0.2), e: at(scene, 4), tex: '7^2=49<56<61<64=8^2' },
    { s: at(scene, 4, 0.5), e: at(scene, 6), tex: '6^2=36<40<49=7^2' },
    { s: at(scene, 6, 0.5), e: at(scene, 8), tex: '5^2=25<29<36=6^2' },
  ];
  return (
    <>
      <Stage>
        <QuarterBase f={f} />
        <rect x={QF(0, 0)[0]} y={QF(0, 8)[1]} width={8 * unit(QF)} height={unit(QF)} fill={C.violetSoft} opacity={ease(f, at(scene, 1, 0.4), 12) * fadeTo(f, at(scene, 2), 0, 10)} />
        {S.map((s, i) => <Sq key={i} m={QF} a={s.a} b={s.b} o={i === 0 ? 1 : ease(f, s.t, 8)} />)}
        <SqLabels m={QF} items={S} f={f} />
        <Hline m={QF} h={6} lo={0} hi={9} o={flash(at(scene, 7, 0.1))} color={C.amber} />
        <Hline m={QF} h={5} lo={0} hi={9} o={flash(at(scene, 9, 0.1))} color={C.amber} />
        <Hline m={QF} h={3} lo={0} hi={9} o={flash(at(scene, 10, 0.3))} color={C.amber} />
        <Hline m={QF} h={2} lo={0} hi={9} o={flash(at(scene, 10, 0.45))} color={C.amber} />
        <Ring m={QF} x={1} y={8} />
        <Ring m={QF} x={4} y={7} o={ease(f, at(scene, 2, 0.5), 10)} />
        <Ring m={QF} x={7} y={4} o={ease(f, at(scene, 8, 0.5), 10)} />
        <Ring m={QF} x={8} y={1} o={ease(f, at(scene, 10, 0.1), 10)} />
        <Mag kind="right" x={230} y={300} o={ease(f, at(scene, 11), 12)} spot={QF(8.03, 0.5)} shade={ease(f, at(scene, 11, 0.6), 10)} />
      </Stage>
      {TABLE.map((r, i) => (i < 2 ? <TableRow key={i} row={r} f={f} start={0} /> : <TableRow key={i} row={r} f={f} start={rowStart[i]} />))}
      {ineq.map((q, i) => (
        <Panel key={i} x={950} y={700} start={q.s} f={f} size={52} color={C.violet} style={{ opacity: ease(f, q.s, 10) * fadeTo(f, q.e, 0, 8) }}>{q.tex}</Panel>
      ))}
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = at(scene, 1);
  const q = ease(f, 0, 1) * fadeTo(f, sw, 0, 10);
  const terms = [1, 1, 1, 1, 1, 2, 2, 3, 1];
  const cols = Q1.map(([a, b]) => ({ a, b, t: 0 }));
  return (
    <>
      <Stage>
        <g opacity={q}>
          <QuarterBase f={f} />
          {Q1.map(([a, b], i) => <Sq key={i} m={QF} a={a} b={b} />)}
          <SqLabels m={QF} items={cols} f={100} />
        </g>
        <g opacity={ease(f, sw, 10)}>
          <Grid m={PF} lo={-9} hi={9} />
          <Circle m={PF} r={R} />
          {Q1.map(([a, b], i) => <Sq key={i} m={PF} a={a} b={b} />)}
          {[1, 2, 3].map((k) => ALL4(Q1, k as 1 | 2 | 3).map(([a, b], i) => <Sq key={`${k}-${i}`} m={PF} a={a} b={b} o={ease(f, at(scene, 1, 0.1 + 0.16 * k), 12)} />))}
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 940, top: 200, display: 'flex', gap: 14, alignItems: 'center', whiteSpace: 'nowrap', opacity: fadeTo(f, sw, 0, 10) }}>
        {terms.map((t, i) => (
          <div key={i} style={{ ...fadeUp(f, at(scene, 0, 0.05 + 0.06 * i), 10), fontSize: 64, fontWeight: 900, color: C.primary }}>{t}{i < 8 ? <span style={{ color: C.ink }}> +</span> : ''}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 940, top: 300, ...fadeUp(f, at(scene, 0, 0.7), 12), fontSize: 90, fontWeight: 900, opacity: fadeTo(f, sw, 0, 10) }}>= <span style={{ color: C.green }}>13</span></div>
      <Panel y={250} start={at(scene, 1, 0.1)} f={f} size={90}>{'4\\times 13'}</Panel>
      <Panel y={380} start={at(scene, 1, 0.72)} f={f} size={110} color={C.green}>{'=52'}</Panel>
      <Answer x={1600} y={620} value="C" start={at(scene, 1, 1.0)} chime={CHIME} />
    </>
  );
};

const WalkBase: React.FC<{ f: number; p: number; lit?: number; showArrows?: number }> = ({ p, lit = 1 }) => (
  <>
    <Grid m={PF} lo={-9} hi={9} />
    {WALK.filter((s) => s.t <= p).map((s, i) => <Sq key={i} m={PF} a={s.a} b={s.b} o={lit} />)}
    <Circle m={PF} r={R} />
  </>
);

const Sol2Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = interpolate(
    f,
    [at(scene, 0, 0.1), at(scene, 0, 0.95), at(scene, 1, 0.1), at(scene, 1, 0.3), at(scene, 1, 0.5), at(scene, 1, 0.7), at(scene, 2, 0), at(scene, 2, 0.95), at(scene, 3, 0.0), at(scene, 3, 0.95), at(scene, 4, 0.0), at(scene, 4, 0.85)],
    [0, 0.0125, 0.0125, fracOfX(2.05), fracOfX(2.05), fracOfX(3.05), fracOfX(3.05), TH0 / (2 * Math.PI), TH0 / (2 * Math.PI), 0.9901, 0.9901, 1],
    clamp,
  );
  const [ax, ay] = ant(p);
  const walkO = fadeTo(f, at(scene, 5), 0, 14);
  const l5 = at(scene, 5);
  const l6 = at(scene, 6);
  const l7 = at(scene, 7);
  const vs = range(17).map((i) => i - 8);
  const cross = (n: number) => Math.sqrt(65 - n * n);
  return (
    <>
      <Stage>
        <Grid m={PF} lo={-9} hi={9} />
        <g opacity={walkO}>
          {WALK.filter((s) => s.t <= p).map((s, i) => <Sq key={i} m={PF} a={s.a} b={s.b} />)}
        </g>
        <Circle m={PF} r={R} />
        <g opacity={walkO}>
          <Ring m={PF} x={1} y={8} o={ease(f, at(scene, 0, 0.9), 10)} />
          <AntDot m={PF} p={[ax, ay]} />
        </g>
        {vs.map((n, i) => <Hline key={`v${n}`} m={PF} v={n} lo={-9} hi={9} o={ease(f, l5 + 8 + i * 8, 6) * fadeTo(f, l6 + 6, 0.3, 10)} />)}
        {vs.map((n, i) => (
          <g key={`d${n}`}>
            <Dot m={PF} x={n} y={cross(n)} o={ease(f, l6 + 6 + i * 4, 6)} r={11} />
            <Dot m={PF} x={n} y={-cross(n)} o={ease(f, l6 + 6 + i * 4 + 2, 6)} r={11} />
          </g>
        ))}
        {vs.map((n, i) => <Hline key={`h${n}`} m={PF} h={n} lo={-9} hi={9} o={ease(f, l7 + 4 + i * 4, 6) * fadeTo(f, l7 + 70, 0.3, 10)} color={C.blue} />)}
        {vs.map((n, i) => (
          <g key={`e${n}`}>
            <Dot m={PF} x={cross(n)} y={n} o={ease(f, l7 + 6 + i * 4, 6)} r={11} color={C.blue} />
            <Dot m={PF} x={-cross(n)} y={n} o={ease(f, l7 + 6 + i * 4 + 2, 6)} r={11} color={C.blue} />
          </g>
        ))}
      </Stage>
      <Note y={170} start={at(scene, 2, 0.15)} f={f} color={C.ink} size={60} x={1000}>
        <span style={{ opacity: fadeTo(f, at(scene, 3, 0.3), 0, 10) }}>{'\u2192 right, \u2193 down'}</span>
      </Note>
      <Panel y={290} start={at(scene, 4, 0.2)} f={f} size={64} style={{ opacity: ease(f, at(scene, 4, 0.2), 12) * fadeTo(f, l5, 0, 10) }}>{'\\text{crossings}=\\text{squares}\\ ?'}</Panel>
      <Panel y={150} start={l5 + 40} f={f} size={50}>{'8\\ \\text{left}+8\\ \\text{right}+1\\ \\text{middle}=17'}</Panel>
      <Panel y={290} start={l6 + 40} f={f} size={64} color={C.violet}>{'17\\times 2=34'}</Panel>
      <Panel y={420} start={l7 + 60} f={f} size={64} color={C.blue}>{'34+34=68'}</Panel>
      <Note y={530} start={l7 + 80} f={f} color={C.muted}>crossings</Note>
    </>
  );
};

const Sol2Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0);
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const l3 = at(scene, 3);
  const l4 = at(scene, 4);
  const l5 = at(scene, 5);
  const zO = ease(f, l0, 10) * fadeTo(f, l2 - 4, 0, 10);
  const wx = interpolate(f, [l0 + 10, at(scene, 0, 0.8)], [3.2, 4.8], clamp);
  const [ax, ay] = ZOOM_M(wx, Math.sqrt(65 - wx * wx));
  const hit = ease(f, at(scene, 0, 0.45), 6) * fadeTo(f, at(scene, 0, 0.45) + 40, 0.3, 10);
  const fullO = Math.max(fadeTo(f, l4 - 4, 0, 8), ease(f, l5, 10));
  const nums = [0, 1, 4, 9, 16, 25, 36, 49, 64];
  const partner = (n: number) => 65 - n;
  const isSq = (n: number) => nums.includes(n);
  return (
    <>
      <Stage>
        <g opacity={fullO}>
          <Grid m={PF} lo={-9} hi={9} />
          <Circle m={PF} r={R} />
          {CORNERS.map(([x, y], i) => <Ring key={i} m={PF} x={x} y={y} o={ease(f, l5 + 10 + i * 3, 8)} r={20} />)}
        </g>
        <CornerZoom o={zO}>
          <Sq m={ZOOM_M} a={3} b={7} o={0.9} />
          <Sq m={ZOOM_M} a={4} b={6} o={ease(f, at(scene, 0, 0.55), 8)} />
          <Hline m={ZOOM_M} v={4} lo={6} hi={8} o={hit} color={C.amber} w={9} />
          <Hline m={ZOOM_M} h={7} lo={3} hi={5} o={hit} color={C.amber} w={9} />
          <Ring m={ZOOM_M} x={4} y={7} o={hit} r={24} />
          <circle cx={ax} cy={ay} r={15} fill={C.amber} stroke="#fff" strokeWidth={5} />
        </CornerZoom>
        <g opacity={ease(f, l4, 10) * fadeTo(f, l5 - 4, 0, 8)}>
          <QuarterBase f={f} />
          {Q1.map(([a, b], i) => <Sq key={i} m={QF} a={a} b={b} o={0.5} />)}
          {C1.map(([x, y], i) => {
            const s = l4 + [10, 50, 100, 140][i] * 1;
            const [cx, cy] = QF(x, y);
            return (
              <g key={i}>
                <Ring m={QF} x={x} y={y} o={ease(f, s, 8)} r={18} />
                <Lbl x={cx + (x < 5 ? 26 : -20)} y={y > 7.5 ? cy + 62 : cy - 28} o={ease(f, s + 6, 8)} size={48} anchor={x < 5 ? 'start' : 'end'}>{`(${x}, ${y})`}</Lbl>
              </g>
            );
          })}
        </g>
      </Stage>
      <Note x={1020} y={660} start={at(scene, 0, 0.5)} f={f} color={C.red} size={50} w={860}>
        <span style={{ opacity: zO * fadeTo(f, l1, 0, 8) }}>2 lines, 1 new square</span>
      </Note>
      <Panel x={1000} y={700} start={l1} f={f} size={52} style={{ opacity: ease(f, l1, 10) * fadeTo(f, l2 - 4, 0, 10) }}>{'\\text{counted } 2,\\ \\text{should be } 1'}</Panel>
      <Panel x={1000} y={770} start={at(scene, 1, 0.5)} f={f} size={52} color={C.red} style={{ opacity: ease(f, at(scene, 1, 0.5), 10) * fadeTo(f, l2 - 4, 0, 10) }}>{'\\rightarrow\\ \\text{take away } 1'}</Panel>
      <Panel x={960} y={110} start={l2} f={f} size={64} style={{ opacity: ease(f, l2, 10) * fadeTo(f, l4 - 4, 0, 10) }}>{'\\square+\\square=65'}</Panel>
      {nums.map((n, i) => {
        const good = isSq(partner(n)) ;
        const ps = good ? l3 + (n === 1 || n === 64 ? 10 : 50) : at(scene, 3, 0.6) + i * 8;
        const o = fadeTo(f, l4 - 4, 0, 8);
        return (
          <div key={n} style={{ position: 'absolute', left: 980, top: 200 + 66 * i, display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap', opacity: o * ease(f, l2 + 10 + i * 6, 8) }}>
            <div style={{ width: 90, fontSize: 52, fontWeight: 900, color: good ? C.green : C.ink, textAlign: 'right' }}>{n}</div>
            <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, ps, 8) }}>+</div>
            <div style={{ fontSize: 52, fontWeight: 900, color: good ? C.green : C.red, textDecoration: good ? 'none' : 'line-through', opacity: ease(f, ps, 8) }}>{partner(n)}</div>
            {!good && <div style={{ fontSize: 40, fontWeight: 800, color: C.red, opacity: ease(f, ps + 4, 8) }}>not a square</div>}
          </div>
        );
      })}
      <Note x={1000} y={520} start={l4 + 150} f={f} color={C.violet} size={56} w={860}>
        <span style={{ opacity: ease(f, l4 + 150, 10) * fadeTo(f, l5 - 4, 0, 8) }}>4 per quarter</span>
      </Note>
      <Panel x={1000} y={400} start={l5 + 40} f={f} size={86} color={C.violet}>{'4\\times 4=16'}</Panel>
    </>
  );
};

const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Grid m={PF} lo={-9} hi={9} />
        <Circle m={PF} r={R} />
        {CORNERS.map(([x, y], i) => <Ring key={i} m={PF} x={x} y={y} r={12} />)}
      </Stage>
      <Panel y={220} start={at(scene, 0, 0.1)} f={f} size={96}>{'68-16='}</Panel>
      <Panel x={1480} y={210} start={at(scene, 0, 0.5)} f={f} size={110} color={C.green}>{'52'}</Panel>
      <Answer x={1650} y={520} value="C" start={at(scene, 0, 1.0)} chime={CHIME} />
      <Pill x={960} y={620} color={C.primary} style={{ ...fadeUp(f, at(scene, 1, 0.3)), fontSize: 38 }}>see every square {'\u2192'} columns</Pill>
      <Pill x={960} y={720} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.6)), fontSize: 38 }}>big circle {'\u2192'} crossings</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [0, 1, 2, 3].map((i) => at(scene, i));
  const cur = (i: number) => ease(f, t[i], 8) * fadeTo(f, i < 3 ? t[i + 1] - 2 : 1e9, 0, 8);
  const [p0, p1, p2, p3] = [0, 1, 2, 3].map(cur);
  const sm: M = (x, y) => PF(x, y);
  const ZM = zoomM(1010, 400, 190, 3, 8);
  return (
    <>
      <Stage>
        <Grid m={PF} lo={-9} hi={9} />
        <Circle m={PF} r={R} />
        {CORNERS.map(([x, y], i) => <Ring key={i} m={sm} x={x} y={y} r={12} o={p0 * 0.8} />)}
        {sgn([[1, 8], [4, 7]]).map(([x, y], i) => <Ring key={`d${i}`} m={sm} x={x} y={y} r={14} o={p1} />)}
        {sgn([[8, 1], [7, 4]]).map(([x, y], i) => {
          const [cx, cy] = sm(x, y);
          return (
            <g key={`s${i}`}>
              <Ring m={sm} x={x} y={y} r={14} o={p1} color={C.red} />
              <Lbl x={cx + 10} y={cy - 14} size={44} o={p1} color={C.red}>?</Lbl>
            </g>
          );
        })}
        <Hline m={PF} v={0} lo={-9} hi={9} o={p3} color={C.red} w={9} />
        <Hline m={PF} h={0} lo={-9} hi={9} o={p3} color={C.red} w={9} />
        {(p0 > 0.01 || p2 > 0.01) && (
          <CornerZoom m={ZM} o={Math.max(p0, p2)}>
            <Sq m={ZM} a={3} b={7} o={p0 > p2 ? 0 : 1} />
            <Sq m={ZM} a={4} b={6} o={p2} />
            <Sq m={ZM} a={4} b={6} o={p0 * 0.5} fill={C.violetSoft} />
            <Ring m={ZM} x={4} y={7} r={20} />
          </CornerZoom>
        )}
      </Stage>
      <Note y={120} start={t[0]} f={f} color={C.red} w={900}><span style={{ opacity: p0 }}>Choice E: 68</span></Note>
      <Panel y={210} start={t[0] + 20} f={f} size={64} style={{ opacity: p0 }}>{'34+34=68'}</Panel>
      <Note x={1000} y={320} start={t[0] + 40} f={f} color={C.ink} size={44} w={860}><span style={{ opacity: p0 }}>2 crossings, 1 new square</span></Note>
      <Note y={120} start={t[1]} f={f} color={C.red} w={900}><span style={{ opacity: p1 }}>Choice D: 60</span></Note>
      <Panel y={230} start={t[1] + 40} f={f} size={64} style={{ opacity: p1 }}>{'68-8=60'}</Panel>
      <Note y={350} start={t[1] + 60} f={f} color={C.ink} size={44}><span style={{ opacity: p1 }}>{'only 8 corners found: the swapped 8 are missed'}</span></Note>
      <Note y={120} start={t[2]} f={f} color={C.red} w={900}><span style={{ opacity: p2 }}>Choice A: 36</span></Note>
      <Panel y={210} start={t[2] + 20} f={f} size={64} style={{ opacity: p2 }}>{'68-2\\times 16=36'}</Panel>
      <Note x={1000} y={320} start={t[2] + 40} f={f} color={C.ink} size={44} w={860}><span style={{ opacity: p2 }}>but 1 new square is still entered</span></Note>
      <Note y={120} start={t[3]} f={f} color={C.red} w={900}><span style={{ opacity: p3 }}>Choice B: 48</span></Note>
      <Panel y={210} start={t[3] + 20} f={f} size={60} style={{ opacity: p3 }}>{'32\\ \\text{lines}\\times 2=64'}</Panel>
      <Panel y={320} start={t[3] + 60} f={f} size={60} style={{ opacity: p3 }}>{'64-16=48'}</Panel>
      <Note y={440} start={t[3] + 80} f={f} color={C.ink} size={44}><span style={{ opacity: p3 }}>forgot the lines x = 0 and y = 0</span></Note>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><FullPlot r={R50} /></Stage>
      <QuestionCard f={f} s0={0} s1={at(scene, 1)} variant />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const vs = range(15).map((i) => i - 7);
  const c = (n: number) => Math.sqrt(50 - n * n);
  return (
    <>
      <Stage>
        <Grid m={PF} lo={-9} hi={9} />
        <Circle m={PF} r={R50} />
        {vs.map((n, i) => (
          <g key={n}>
            <Hline m={PF} v={n} lo={-9} hi={9} o={ease(f, l[1] + 8 + i * 5, 6) * fadeTo(f, l[2], 0.25, 10)} />
            <Hline m={PF} h={n} lo={-9} hi={9} o={ease(f, l[1] + 90 + i * 3, 6) * fadeTo(f, l[2], 0.25, 10)} color={C.blue} />
            <Dot m={PF} x={n} y={c(n)} o={ease(f, l[1] + 150 + i * 3, 6)} />
            <Dot m={PF} x={n} y={-c(n)} o={ease(f, l[1] + 150 + i * 3, 6)} />
            <Dot m={PF} x={c(n)} y={n} o={ease(f, l[1] + 150 + i * 3, 6)} color={C.blue} />
            <Dot m={PF} x={-c(n)} y={n} o={ease(f, l[1] + 150 + i * 3, 6)} color={C.blue} />
          </g>
        ))}
        {sgn([[1, 7], [7, 1]]).map(([x, y], i) => <Ring key={i} m={PF} x={x} y={y} r={20} o={ease(f, l[2] + 80 + (i % 4) * 6, 8)} />)}
        {sgn([[5, 5]]).map(([x, y], i) => <Ring key={`m${i}`} m={PF} x={x} y={y} r={20} o={ease(f, l[3] + 70 + i * 6, 8)} color={C.blue} />)}
      </Stage>
      <Panel y={150} start={l[0] + 20} f={f} size={72} style={{ opacity: ease(f, l[0] + 20, 10) * fadeTo(f, l[1], 0, 8) }}>{'7^2=49<50'}</Panel>
      <Panel y={150} start={l[1] + 10} f={f} size={64} style={{ opacity: ease(f, l[1] + 10, 10) * fadeTo(f, l[2], 0, 8) }}>{'7+7+1=15'}</Panel>
      <Panel y={250} start={l[1] + 60} f={f} size={64} style={{ opacity: ease(f, l[1] + 60, 10) * fadeTo(f, l[2], 0, 8) }}>{'15+15=30\\ \\text{lines}'}</Panel>
      <Panel y={350} start={l[1] + 150} f={f} size={64} color={C.violet} style={{ opacity: ease(f, l[1] + 150, 10) * fadeTo(f, l[2], 0, 8) }}>{'30\\times 2=60'}</Panel>
      <Panel y={150} start={l[2] + 20} f={f} size={64} style={{ opacity: ease(f, l[2] + 20, 10) * fadeTo(f, l[3], 0, 8) }}>{'1+49=50'}</Panel>
      <Panel y={260} start={l[2] + 120} f={f} size={60} color={C.violet} style={{ opacity: ease(f, l[2] + 120, 10) * fadeTo(f, l[3], 0, 8) }}>{'2\\ \\text{per quarter}\\times 4=8'}</Panel>
      <Panel y={150} start={l[3] + 20} f={f} size={64} style={{ opacity: ease(f, l[3] + 20, 10) * fadeTo(f, l[4], 0, 8) }}>{'25+25=50'}</Panel>
      <Panel y={260} start={l[3] + 110} f={f} size={60} color={C.blue} style={{ opacity: ease(f, l[3] + 110, 10) * fadeTo(f, l[4], 0, 8) }}>{'1\\ \\text{per quarter}\\times 4=4'}</Panel>
      <Panel y={150} start={l[4] + 5} f={f} size={64}>{'8+4=12'}</Panel>
      <Panel y={260} start={l[4] + 55} f={f} size={64}>{'60-12='}</Panel>
      <Panel x={1315} y={232} start={at(scene, 4, 0.9)} f={f} size={110} color={C.green}>{'48'}</Panel>
      <Answer x={1650} y={560} value="48" start={at(scene, 4, 1.0)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const so = at(scene, 2, 0.1);
  const p = ease(f, 6, at(scene, 0, 0.9));
  const [ax, ay] = ant(p);
  const keep = fadeTo(f, so, 0, 10) * fadeTo(f, l1 - 4, 1, 8);
  void keep;
  const fullO = fadeTo(f, l1 - 4, 0, 8) * fadeTo(f, so, 0, 10);
  const zO = ease(f, l1, 10) * fadeTo(f, so, 0, 10);
  const vs = range(17).map((i) => i - 8);
  const c = (n: number) => Math.sqrt(65 - n * n);
  return (
    <>
      <Stage>
        <g opacity={fullO}>
          <Grid m={PF} lo={-9} hi={9} />
          <Circle m={PF} r={R} />
          {vs.map((n, i) => {
            const s = at(scene, 0, 0.3) + i * 4;
            return (
              <g key={n}>
                <Dot m={PF} x={n} y={c(n)} o={ease(f, s, 6)} r={10} />
                <Dot m={PF} x={n} y={-c(n)} o={ease(f, s, 6)} r={10} />
                <Dot m={PF} x={c(n)} y={n} o={ease(f, s, 6)} r={10} color={C.blue} />
                <Dot m={PF} x={-c(n)} y={n} o={ease(f, s, 6)} r={10} color={C.blue} />
              </g>
            );
          })}
          <circle cx={PF(0, 0)[0]} cy={PF(0, 0)[1]} r={24} fill="none" stroke={C.violet} strokeWidth={7} opacity={ease(f, at(scene, 0, 0.4), 10)} />
          <circle cx={PF(0, 0)[0]} cy={PF(0, 0)[1]} r={8} fill={C.ink} />
          <AntDot m={PF} p={[ax, ay]} />
        </g>
        <CornerZoom o={zO}>
          <Sq m={ZOOM_M} a={3} b={7} o={0.9} />
          <Sq m={ZOOM_M} a={4} b={6} o={0.9} />
          <Hline m={ZOOM_M} v={4} lo={6} hi={8} o={1} color={C.amber} w={9} />
          <Hline m={ZOOM_M} h={7} lo={3} hi={5} o={1} color={C.amber} w={9} />
          <Ring m={ZOOM_M} x={4} y={7} r={24} />
        </CornerZoom>
      </Stage>
      <Panel y={200} start={at(scene, 0, 0.1)} f={f} size={52} style={{ opacity: ease(f, at(scene, 0, 0.1), 10) * fadeTo(f, l1 - 4, 0, 8) }}>{'\\text{center on a grid corner}'}</Panel>
      <Panel y={320} start={at(scene, 0, 0.55)} f={f} size={58} color={C.violet} style={{ opacity: ease(f, at(scene, 0, 0.55), 10) * fadeTo(f, l1 - 4, 0, 8) }}>{'\\text{count the crossings}'}</Panel>
      <Panel x={1000} y={680} start={l1 + 20} f={f} size={52} color={C.red} style={{ opacity: ease(f, l1 + 20, 10) * fadeTo(f, so, 0, 10) }}>{'2\\ \\text{lines at once}\\to -1'}</Panel>
      <SignOff start={so} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(1),
  'sol1-quarter': Sol1Quarter,
  'sol1-columns': Sol1Columns,
  'sol1-answer': Sol1Answer,
  'sol2-walk': Sol2Walk,
  'sol2-corners': Sol2Corners,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: makePause(2),
  'variant-sol': VariantSol,
  recap: Recap,
};
void ({} as Scene);

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge={`AMC 10-style \u00b7 Level 4`} /> : null;

// YouTube thumbnail (`2026-12-25-circle-enters-grid-squares-thumb`): the quarter grid with the arc and four corner rings, no squares, no counts.
export const Thumb: React.FC = () => {
  const m: M = (x, y) => [30 + 66 * x, 620 - 66 * y];
  const u = 66;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Count', <span style={{ color: C.red }}>them all</span>]}>
      <svg viewBox="0 0 640 660" style={{ width: '100%', height: '100%' }}>
        {range(10).map((i) => (
          <g key={i}>
            <line x1={m(i, 0)[0]} y1={m(i, 0)[1]} x2={m(i, 9)[0]} y2={m(i, 9)[1]} stroke={i === 0 ? AXIS : '#b8bfce'} strokeWidth={i === 0 ? 5 : 3} />
            <line x1={m(0, i)[0]} y1={m(0, i)[1]} x2={m(9, i)[0]} y2={m(9, i)[1]} stroke={i === 0 ? AXIS : '#b8bfce'} strokeWidth={i === 0 ? 5 : 3} />
          </g>
        ))}
        <path d={`M${m(0, R)[0]} ${m(0, R)[1]} A${R * u} ${R * u} 0 0 1 ${m(R, 0)[0]} ${m(R, 0)[1]}`} fill="none" stroke={C.primary} strokeWidth={13} />
      </svg>
    </ThumbFrame>
  );
};
