import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-plus-shape-grows';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const AMB = C.amber;
const BLU = C.blue;
const GREY = '#d9d9d9';
const PALE = '#eceef4';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not said. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {/* {} = an empty left side, so KaTeX spaces a leading + or × as an operator */}
          {typeof t === 'string' ? <Tex tex={t.replace(/^(\+|\\times) /, '{}$1 ')} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** A square outline that rings a part of a figure. */
const Ring: React.FC<{ x: number; y: number; s: number; start: number; end?: number; color?: string }> = ({ x, y, s, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, boxSizing: 'border-box', border: `8px solid ${color}`, borderRadius: 14, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- the growing shape ----------
type Cell = [number, number];
const ck = (x: number, y: number) => `${x},${y}`;
const DIRS: Cell[] = [[1, 0], [-1, 0], [0, 1], [0, -1]]; // d = 0 right, 1 left, 2 up, 3 down
const dist = (x: number, y: number, base: Cell[]) => Math.min(...base.map(([a, b]) => Math.abs(x - a) + Math.abs(y - b)));
/** Every cell within t side-steps of the start cells (rule of the question), nearest first. */
const shape = (t: number, base: Cell[] = [[0, 0]]): Cell[] => {
  const out: Cell[] = [];
  for (let x = -t - 1; x <= t + 2; x++) for (let y = -t - 1; y <= t + 1; y++) if (dist(x, y, base) <= t) out.push([x, y]);
  return out.sort((a, b) => dist(a[0], a[1], base) - dist(b[0], b[1], base) || a[1] - b[1] || a[0] - b[0]);
};
/** Closed walk around the outside of a cell set, in cell-corner coordinates. */
const boundary = (cells: Cell[]): [number, number][] => {
  const S = new Set(cells.map(([x, y]) => ck(x, y)));
  const seg = new Map<string, [number, number]>();
  for (const [x, y] of cells) {
    if (!S.has(ck(x + 1, y))) seg.set(ck(x + 0.5, y - 0.5), [x + 0.5, y + 0.5]);
    if (!S.has(ck(x, y + 1))) seg.set(ck(x + 0.5, y + 0.5), [x - 0.5, y + 0.5]);
    if (!S.has(ck(x - 1, y))) seg.set(ck(x - 0.5, y + 0.5), [x - 0.5, y - 0.5]);
    if (!S.has(ck(x, y - 1))) seg.set(ck(x - 0.5, y - 0.5), [x + 0.5, y - 0.5]);
  }
  const first = seg.keys().next().value as string;
  const start = first.split(',').map(Number) as [number, number];
  const pts: [number, number][] = [start];
  let cur = start;
  for (let n = 0; n < 4 * cells.length + 4; n++) {
    const nx = seg.get(ck(cur[0], cur[1]));
    if (!nx) throw new Error('boundary: broken walk');
    if (nx[0] === start[0] && nx[1] === start[1]) return pts;
    pts.push(nx);
    cur = nx;
  }
  throw new Error('boundary: no loop');
};

type CS = { c: Cell; at: number; col?: string; col2?: string; at2?: number; gh?: number; drop?: boolean };
type ES = { c: Cell; d: 0 | 1 | 2 | 3; at: number; col: string; until?: number; w?: number };
const edgeEnds = ([x, y]: Cell, d: number): [number, number, number, number] =>
  d === 0 ? [x + 0.5, y - 0.5, x + 0.5, y + 0.5] : d === 1 ? [x - 0.5, y - 0.5, x - 0.5, y + 0.5] : d === 2 ? [x - 0.5, y + 0.5, x + 0.5, y + 0.5] : [x - 0.5, y - 0.5, x + 0.5, y - 0.5];

/** Unit squares on a grid (cell (0,0) centred at cx, cy; y up). `outline` = frame from which the border of the visible squares is drawn. */
const Grid: React.FC<{ cx: number; cy: number; u: number; cells: CS[]; edges?: ES[]; outline?: number; ow?: number; end?: number; run?: [number, number]; runCells?: Cell[] }> = ({
  cx, cy, u, cells, edges = [], outline = INF, ow = 8, end = INF, run, runCells,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const X = (x: number) => cx + x * u;
  const Y = (y: number) => cy - y * u;
  const vis = cells.filter((s) => f >= s.at + (s.drop ? 12 : 0)); // a dropping square joins the outline when it lands
  const S = new Set(vis.map((s) => ck(s.c[0], s.c[1])));
  const segs: ReactSeg[] = [];
  if (f >= outline) {
    for (const s of vis) DIRS.forEach(([dx, dy], d) => { if (!S.has(ck(s.c[0] + dx, s.c[1] + dy))) segs.push({ c: s.c, d }); });
  }
  let runner: React.ReactNode = null;
  if (run && runCells && f >= run[0]) {
    const pts = boundary(runCells);
    const L = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
    const tot = L.reduce((a, b) => a + b, 0);
    const p = Math.min(1, (f - run[0]) / (run[1] - run[0]));
    let d = p * tot, i = 0;
    while (i < L.length - 1 && d > L[i]) { d -= L[i]; i++; }
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const px = a[0] + ((b[0] - a[0]) * d) / L[i], py = a[1] + ((b[1] - a[1]) * d) / L[i];
    const path = pts.map((q, k) => `${k ? 'L' : 'M'} ${X(q[0])} ${Y(q[1])}`).join(' ') + ' Z';
    runner = (
      <>
        <path d={path} pathLength={1} fill="none" stroke={VIO} strokeWidth={ow + 4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
        <circle cx={X(px)} cy={Y(py)} r={18} fill={AMB} stroke="#fff" strokeWidth={5} />
      </>
    );
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
      {cells.map((s, i) => {
        const [x, y] = s.c;
        if (f < s.at) {
          if (s.gh !== undefined && f >= s.gh) {
            const o = 0.35 + 0.65 * Math.abs(Math.sin((f - s.gh) / 7));
            return <rect key={i} x={X(x) - u / 2 + 3} y={Y(y) - u / 2 + 3} width={u - 6} height={u - 6} rx={4} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="12 9" opacity={o * ease(f, s.gh, 6)} />;
          }
          return null;
        }
        const e = ease(f, s.at, 8);
        const fill = s.col2 && s.at2 !== undefined && f >= s.at2 ? s.col2 : s.col ?? GREY;
        const sc = 0.7 + 0.3 * e;
        const dy = s.drop ? (1 - ease(f, s.at, 12)) * -70 : 0;
        return <rect key={i} x={-u / 2} y={-u / 2} width={u} height={u} fill={fill} stroke="#8a93a6" strokeWidth={2} opacity={e} transform={`translate(${X(x)} ${Y(y) + dy}) scale(${sc})`} />;
      })}
      {segs.map((g, i) => { const [a, b, c, d] = edgeEnds(g.c, g.d); return <line key={i} x1={X(a)} y1={Y(b)} x2={X(c)} y2={Y(d)} stroke={INK} strokeWidth={ow} strokeLinecap="round" />; })}
      {edges.map((g, i) => {
        if (f < g.at || (g.until !== undefined && f >= g.until + 8)) return null;
        const [a, b, c, d] = edgeEnds(g.c, g.d);
        const o = ease(f, g.at, 6) * (g.until !== undefined ? 1 - ease(f, g.until, 8) : 1);
        return <line key={i} x1={X(a)} y1={Y(b)} x2={X(c)} y2={Y(d)} stroke={g.col} strokeWidth={g.w ?? 16} strokeLinecap="round" opacity={o} />;
      })}
      {runner}
    </svg>
  );
};
type ReactSeg = { c: Cell; d: number };

/** A translucent strip over whole rows / columns (cell extents inclusive). */
const Band: React.FC<{ cx: number; cy: number; u: number; x0: number; x1: number; y0: number; y1: number; start: number; end?: number; color: string }> = ({ cx, cy, u, x0, x1, y0, y1, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: cx + (x0 - 0.5) * u, top: cy - (y1 + 0.5) * u, width: (x1 - x0 + 1) * u, height: (y1 - y0 + 1) * u, background: color, opacity: 0.5 * ease(f, start, 6) * (1 - ease(f, end - 6, 6)), borderRadius: 6 }} />;
};

/** Cells of the t-minute shape that all pop in nearest-first from `a`, `step` frames per ring. */
const grow = (t: number, a: number, step = 3, base: Cell[] = [[0, 0]], col?: string): CS[] =>
  shape(t, base).map((c) => ({ c, at: a + dist(c[0], c[1], base) * step, col }));

// ---------- question card, choices, the three bank shapes ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (f < on ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Start with one 1 by 1 square. Each minute, every empty unit square that shares a side with the shape is filled in, as shown. What is the {mk(m1, 'perimeter')} of the shape after {mk(m2, '6 minutes')}?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['24', '48', '52', '56', '85'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** The three shapes of the question: start, after 1 minute, after 2 minutes (the bank figure). Times are scene frames; 0 = already there. */
const QFig: React.FC<{ cxs: [number, number, number]; cy: number; u: number; labY: number; tGhost?: number; tPlus?: number; tDia?: number; one?: number; cnt?: [number, number]; cntY?: number; run?: [number, number]; arrows?: boolean }> = ({
  cxs, cy, u, labY, tGhost = 0, tPlus = 0, tDia = 0, one, cnt, cntY = 0, run, arrows = true,
}) => {
  const fl = tPlus > 0;
  const c0: CS[] = [{ c: [0, 0], at: 0 }];
  const c1: CS[] = [{ c: [0, 0], at: tGhost }, ...DIRS.map(([x, y]): CS => ({ c: [x, y], at: tPlus, gh: fl ? tGhost : undefined, col: fl ? GRN : undefined, col2: GREY, at2: tPlus + 26 }))];
  const c2: CS[] = shape(2).map((c): CS => ({ c, at: tDia + (fl ? dist(c[0], c[1], [[0, 0]]) * 3 : 0), col: fl && dist(c[0], c[1], [[0, 0]]) === 2 ? GRN : undefined, col2: GREY, at2: tDia + 30 }));
  const sz = u > 60 ? 56 : 48;
  return (
    <>
      <Grid cx={cxs[0]} cy={cy} u={u} cells={c0} edges={one !== undefined ? [{ c: [0, 0], d: 2, at: one, col: GRN, w: 12 }] : []} />
      <Grid cx={cxs[1]} cy={cy} u={u} cells={c1} />
      <Grid cx={cxs[2]} cy={cy} u={u} cells={c2} run={run} runCells={shape(2)} />
      {one !== undefined && <Label x={cxs[0]} y={cy - u / 2 - 68} start={one} size={56} color={GRN} weight={900}>1</Label>}
      <Label x={cxs[0]} y={labY} start={0} size={sz}>start</Label>
      <Label x={cxs[1]} y={labY} start={tGhost} size={sz}>1 minute</Label>
      <Label x={cxs[2]} y={labY} start={tDia} size={sz}>2 minutes</Label>
      {arrows && <Label x={(cxs[0] + u / 2 + cxs[1] - 1.5 * u) / 2} y={cy - 32} start={tGhost} size={sz + 4} color={VIO} weight={900}>→</Label>}
      {arrows && <Label x={(cxs[1] + 1.5 * u + cxs[2] - 2.5 * u) / 2} y={cy - 32} start={tDia} size={sz + 4} color={VIO} weight={900}>→</Label>}
      {cnt && <Label x={cxs[1]} y={cntY} start={cnt[0]} size={52} color={GRN} weight={900}>5 squares</Label>}
      {cnt && <Label x={cxs[2]} y={cntY} start={cnt[1]} size={52} color={GRN} weight={900}>13 squares</Label>}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tS = wf(scene, 0, 'sprouting');
  const tN = wf(scene, 0, 'squares');
  const tB = wf(scene, 0, 'border');
  const cells: CS[] = [
    { c: [0, 0], at: 4 },
    ...DIRS.map(([x, y], i): CS => ({ c: [x, y], at: tS + i * 5, col: GRN, col2: GREY, at2: tS + 34 })),
    ...shape(2).filter((c) => dist(c[0], c[1], [[0, 0]]) === 2).map((c, i): CS => ({ c, at: tN + i * 3, col: GRN, col2: GREY, at2: tN + 34 })),
  ];
  return <Grid cx={960} cy={500} u={110} cells={cells} outline={tB} ow={10} run={[tB + 4, scene.frames - 6]} runCells={shape(2)} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['twenty four', 'forty eight', 'fifty two', 'fifty six', 'eighty five'].map((w) => wf(scene, 4, w));
  const tE = wf(scene, 2, 'empty');
  const tF = wf(scene, 2, 'filled');
  return (
    <>
      <QCard x={960} y={170} w={900} sz={48} m1={wf(scene, 3, 'perimeter')} m2={wf(scene, 3, 'six')} />
      <QFig cxs={[110, 350, 720]} cy={370} u={70} labY={555} tGhost={tE} tPlus={tF} tDia={at(scene, 3)} one={wf(scene, 1, 'one unit')} />
      <ChoiceRow x={500} y={715} size={56} start={20} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tr = wf(scene, 1, 'distance');
  return (
    <>
      <QCard x={960} y={170} w={900} sz={48} />
      <QFig cxs={[110, 350, 720]} cy={370} u={70} labY={555} cnt={[wf(scene, 0, 'five'), wf(scene, 0, 'thirteen')]} cntY={632} run={[tr, wf(scene, 1, 'outside', 0, 12)]} />
      <ChoiceRow x={500} y={722} size={56} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1240} sz={48} />
    <ChoiceRow x={60} y={458} size={48} />
    <QFig cxs={[130, 400, 760]} cy={668} u={36} labY={775} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: how the border grows ----------
const Tips: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const cx = 480, cy = 520, u = 100;
  const arr = [wf(scene, 2, 'go on'), wf(scene, 2, 'go on', 1), wf(scene, 2, 'one on'), wf(scene, 2, 'each side')];
  // the four squares arrive up, down, right, left
  const order: Cell[] = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  const cells2: CS[] = [{ c: [0, 0], at: 0 }, ...order.map((c, i): CS => ({ c, at: arr[i], col: GRN }))];
  const sideEdges: ES[] = ([2, 0, 3, 1] as const).map((d, i) => ({ c: [0, 0] as Cell, d, at: L[1] + 46 + i * 10, col: GRN, w: 14, until: L[2] - 4 }));
  const zc = 1120, zy = 560, zu = 170;
  const tipLab = (x: number, y: number, a: number) => <Label x={x} y={y} start={a} end={L[4] + 400} size={52} color={OK} weight={900}>+2</Label>;
  return (
    <>
      <Grid cx={cx} cy={cy} u={u} cells={cells2} outline={wf(scene, 0, 'border')} edges={sideEdges} />
      {/* L2 */}
      <EqSplit x={1000} y={300} size={72} end={L[3]} parts={[[W('perimeter ='), wf(scene, 1, 'perimeter')], ['4', wf(scene, 1, 'perimeter is four', 2)]]} lastColor={GRN} />
      {/* L3 */}
      <Label x={1000} y={440} center={false} start={wf(scene, 2, 'four new squares', 0)} end={L[3]} size={60} color={GRN}>4 new squares</Label>
      {/* L4: zoom on the top square */}
      <Ring x={cx} y={cy - u} s={u + 24} start={L[3]} end={L[4]} />
      <Win from={L[3]} to={L[4]}>
        <Grid cx={zc} cy={zy} u={zu} cells={[{ c: [0, 0], at: 0 }, { c: [0, 1], at: 0, col: GRN }]} outline={0} ow={8}
          edges={[
            { c: [0, 1], d: 3, at: wf(scene, 3, 'covers'), col: RED, until: wf(scene, 3, 'shows'), w: 18 },
            { c: [0, 1], d: 1, at: wf(scene, 3, 'three new'), col: OK, w: 16 },
            { c: [0, 1], d: 2, at: wf(scene, 3, 'new edges', 0), col: OK, w: 16 },
            { c: [0, 1], d: 0, at: wf(scene, 3, 'edges', 0, 0, 0), col: OK, w: 16 },
          ]} />
        <Label x={1260} y={452} center={false} start={wf(scene, 3, 'covers')} end={wf(scene, 3, 'shows')} size={52} color={RED}>covered</Label>
        <Label x={1260} y={330} center={false} start={wf(scene, 3, 'three new')} size={52} color={OK}>3 new edges</Label>
      </Win>
      <EqSplit x={1260} y={560} size={70} end={L[4] + 60} parts={[[T`+3 - 1 = +2`, wf(scene, 3, "that's")]]} lastColor={OK} />
      {/* L5 */}
      {tipLab(cx, cy - 1.5 * u - 76, wf(scene, 4, 'two extra'))}
      {tipLab(cx + 1.5 * u + 56, cy - 31, wf(scene, 4, 'two extra', 0, 4))}
      {tipLab(cx, cy + 1.5 * u + 14, wf(scene, 4, 'two extra', 0, 8))}
      {tipLab(cx - 1.5 * u - 56, cy - 31, wf(scene, 4, 'two extra', 0, 12))}
      <EqSplit x={1000} y={280} size={70} parts={[['4', L[4]], [T`\times 2`, wf(scene, 4, 'two')], [T`= 8`, wf(scene, 4, 'eight')]]} lastColor={OK} />
      <EqSplit x={1000} y={420} size={70} parts={[['4', wf(scene, 4, 'four', 0, 0, 1)], [T`+ 8`, wf(scene, 4, 'eight', 0, 0, 1)], [T`= 12`, wf(scene, 4, 'twelve')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: the notches ----------
const Notches: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const cx = 480, cy = 520, u = 90;
  const tD = wf(scene, 4, 'diamond');
  const plus = shape(1);
  const tips: [Cell, number][] = [[[0, 2], wf(scene, 0, 'top')], [[0, -2], wf(scene, 0, 'bottom')], [[-2, 0], wf(scene, 0, 'left')], [[2, 0], wf(scene, 0, 'right')]];
  const nt: [Cell, number][] = [[[1, 1], wf(scene, 1, 'notches')], [[-1, 1], wf(scene, 1, 'notches', 0, 6)], [[1, -1], wf(scene, 1, 'notches', 0, 12)], [[-1, -1], wf(scene, 1, 'notches', 0, 18)]];
  const cells: CS[] = [
    ...plus.map((c): CS => ({ c, at: 0 })),
    ...tips.map(([c, a]): CS => ({ c, at: a, col: GRN, col2: GREY, at2: tD })),
    ...nt.map(([c, a]): CS => ({ c, at: a, col: VIO, col2: GREY, at2: tD, drop: true })),
  ];
  const zx = 1135, zy = 600, zu = 150;
  const corners: Cell[] = [[0.5, 1.5], [-0.5, 1.5], [0.5, -1.5], [-0.5, -1.5], [1.5, 0.5], [-1.5, 0.5], [1.5, -0.5], [-1.5, -0.5]];
  return (
    <>
      <EqSplit x={1000} y={420} size={70} end={50} parts={[['4', -30], [T`+ 8`, -30], [T`= 12`, -30]]} lastColor={OK} />
      <Grid cx={cx} cy={cy} u={u} cells={cells} outline={0} ow={9} />
      <EqSplit x={1000} y={280} size={70} end={L[2]} parts={[[W('4 tips:'), wf(scene, 0, 'four new')], ['+8', wf(scene, 0, 'eight')]]} lastColor={OK} />
      {/* L2: the notch squares */}
      <Label x={1000} y={440} center={false} start={wf(scene, 1, 'notches')} end={L[2]} size={56} color={VIO} w={820}>notch squares: where two old edges meet</Label>
      {/* L3: zoom on one notch square */}
      <Ring x={cx + u} y={cy - u} s={u + 24} start={L[2]} end={L[3]} />
      <Win from={L[2]} to={L[3]}>
        <Grid cx={zx} cy={zy} u={zu} outline={0} ow={8}
          cells={[{ c: [0, 0], at: 0 }, { c: [1, 0], at: 0 }, { c: [0, 1], at: 0 }, { c: [1, 1], at: 0, col: VIO }]}
          edges={[
            { c: [1, 1], d: 1, at: wf(scene, 2, 'covers'), col: RED, until: wf(scene, 2, 'shows'), w: 18 },
            { c: [1, 1], d: 3, at: wf(scene, 2, 'covers'), col: RED, until: wf(scene, 2, 'shows'), w: 18 },
            { c: [1, 1], d: 2, at: wf(scene, 2, 'two new'), col: OK, w: 16 },
            { c: [1, 1], d: 0, at: wf(scene, 2, 'ones'), col: OK, w: 16 },
          ]} />
      </Win>
      <EqSplit x={1040} y={720} size={70} end={L[3] + 60} parts={[[T`+2 - 2 = 0`, wf(scene, 2, 'perimeter')]]} lastColor={OK} />
      {/* L4: the new squares meet only at corners */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {corners.map(([x, y], i) => {
          const f0 = wf(scene, 3, 'corners');
          return <Blink key={i} x={cx + x * u} y={cy - y * u} start={f0} end={L[4]} />;
        })}
      </svg>
      <Label x={1000} y={440} center={false} start={wf(scene, 3, 'corners')} end={L[4]} size={56} color={AMB} w={820}>new squares touch only at corners</Label>
      {/* L5 */}
      <Label x={1000} y={280} center={false} start={wf(scene, 4, 'every')} size={60}>every minute:</Label>
      <EqSplit x={1000} y={400} size={70} parts={[[W('4 tips'), wf(scene, 4, 'tips')], ['+8', wf(scene, 4, 'eight')]]} lastColor={OK} />
      <EqSplit x={1000} y={520} size={70} parts={[[W('notch squares'), wf(scene, 4, 'notch')], ['+0', wf(scene, 4, 'zero')]]} lastColor={VIO} />
    </>
  );
};
const Blink: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 6) * (0.55 + 0.45 * Math.abs(Math.sin((f - start) / 6)));
  return <circle cx={x} cy={y} r={15} fill={AMB} stroke="#fff" strokeWidth={4} opacity={o} />;
};

// ---------- solution 1: the answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const t4 = wf(scene, 0, 'four', 0, 0, 0);
  const t8 = wf(scene, 0, 'eight');
  const six = wf(scene, 0, 'six');
  const eight = (i: number): Part => [T`+ 8`, i === 0 ? t8 : six + (i - 1) * 4];
  return (
    <>
      <EqSplit x={1000} y={400} size={70} end={45} parts={[[W('4 tips'), -30], ['+8', -30]]} lastColor={OK} />
      <EqSplit x={1000} y={520} size={70} end={45} parts={[[W('notch squares'), -30], ['+0', -30]]} lastColor={VIO} />
      <EqSplit x={100} y={290} size={66} parts={[['4', t4], eight(0), eight(1), eight(2), eight(3), eight(4), eight(5)]} />
      <EqSplit x={100} y={410} size={66} parts={[['6', at(scene, 1)], [T`\times 8`, wf(scene, 1, 'eights')], [T`= 48`, wf(scene, 1, 'forty eight')]]} />
      <EqSplit x={100} y={530} size={66} parts={[['48', wf(scene, 1, 'put')], [T`+ 4`, wf(scene, 1, 'four')], [T`= 52`, L2 + 6]]} lastColor={OK} />
      <Grid cx={1450} cy={470} u={36} cells={grow(6, L2 - 2, 2)} outline={L2 + 16} ow={8} />
      <ChoiceRow x={100} y={700} size={56} greenAt={L2 + 6} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: rows and columns ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const cx = 420, cy = 450, u = 40;
  const cells: CS[] = shape(6).map((c) => ({ c, at: 0 }));
  const band = (x0: number, x1: number, y0: number, y1: number, start: number, end: number, color: string) => <Band key={`${x0}${x1}${y0}${y1}${start}`} cx={cx} cy={cy} u={u} x0={x0} x1={x1} y0={y0} y1={y1} start={start} end={end} color={color} />;
  const w = (y: number) => 6 - Math.abs(y);
  const rowSweep = Array.from({ length: 13 }, (_, k) => 6 - k).map((y, k) => band(-w(y), w(y), y, y, wf(scene, 1, 'every') + 6 + k * 6, wf(scene, 1, 'every') + 6 + k * 6 + 9, VIO));
  const colSweep = Array.from({ length: 13 }, (_, k) => -6 + k).map((x, k) => band(x, x, -w(x), w(x), wf(scene, 2, 'every') + 8 + k * 5, wf(scene, 2, 'every') + 8 + k * 5 + 8, VIO));
  const rowYs = (k: number) => 270 + k * 110;
  const top = (k: number) => wf(scene, 3, 'on top', 0, 10 + 4 * k);
  const bot = (k: number) => wf(scene, 3, 'bottom', 0, 4 * k);
  const growBands = [1, 2, 3, 4, 5, 6].flatMap((k) => [
    band(-w(k), w(k), k, k, top(k - 1) - (k === 1 ? 10 : 0), L[5], GRN),
    band(-w(-k), w(-k), -k, -k, bot(k - 1), L[5], VIO),
  ]);
  return (
    <>
      <Grid cx={cx} cy={cy} u={u} cells={cells} outline={0} ow={8} />
      {/* L1 */}
      {band(-6, 6, 0, 0, wf(scene, 0, 'one row'), L[1], BLU)}
      {/* L2 rows */}
      {rowSweep}
      {band(-4, 4, 2, 2, wf(scene, 1, 'two upright'), L[2] - 4, VIO)}
      <Grid cx={cx} cy={cy} u={u} cells={[]} edges={[
        { c: [-4, 2], d: 1, at: wf(scene, 1, 'two upright'), col: AMB, until: L[2] - 4, w: 18 },
        { c: [4, 2], d: 0, at: wf(scene, 1, 'two upright'), col: AMB, until: L[2] - 4, w: 18 },
        { c: [-2, 4], d: 2, at: wf(scene, 2, 'two flat'), col: AMB, until: L[3] - 8, w: 18 },
        { c: [-2, -4], d: 3, at: wf(scene, 2, 'two flat'), col: AMB, until: L[3] - 8, w: 18 },
      ]} />
      <Label x={760} y={rowYs(0) - 30} center={false} start={wf(scene, 1, 'two upright')} end={L[2]} size={52} color={AMB}>2 upright edges</Label>
      {/* L3 columns */}
      {colSweep}
      {band(-2, -2, -4, 4, wf(scene, 2, 'so'), L[3] - 8, VIO)}
      <Label x={760} y={rowYs(0) - 30} center={false} start={wf(scene, 2, 'two flat')} end={L[3]} size={52} color={AMB}>2 flat edges</Label>
      {/* L4 rows grow */}
      {band(-6, 6, 0, 0, wf(scene, 3, 'one at the start'), L[5], BLU)}
      {growBands}
      <Label x={760} y={rowYs(0) - 30} center={false} start={wf(scene, 3, 'start')} end={wf(scene, 4, 'one')} size={52} color={BLU}>start: 1 row</Label>
      <Label x={760} y={rowYs(1) - 30} center={false} start={wf(scene, 3, 'on top')} end={wf(scene, 4, 'one')} size={52} color={OK}>+1 row on top</Label>
      <Label x={760} y={rowYs(2) - 30} center={false} start={wf(scene, 3, 'bottom')} end={wf(scene, 4, 'one')} size={52} color={VIO}>+1 row at the bottom</Label>
      {/* L5-L6 the strip counts */}
      <EqSplit x={860} y={rowYs(0)} size={66} end={INF} parts={[['1', wf(scene, 4, 'one')], [T`+ 12`, wf(scene, 4, 'twelve')], [T`= 13`, wf(scene, 4, 'thirteen')], [W('rows'), wf(scene, 4, 'rows')]]} lastColor={VIO} />
      <EqSplit x={860} y={rowYs(1)} size={66} parts={[['13', wf(scene, 4, 'thirteen', 0, 0, 1)], [W('columns'), wf(scene, 4, 'columns')]]} lastColor={VIO} />
      <EqSplit x={860} y={rowYs(2)} size={66} parts={[[T`13 + 13 =`, L[5] + 2], ['26', wf(scene, 5, 'twenty six')], [W('strips'), wf(scene, 5, 'strips')]]} lastColor={VIO} />
      <EqSplit x={860} y={rowYs(3)} size={66} parts={[['26', wf(scene, 5, 'with')], [T`\times 2`, wf(scene, 5, 'two')], [T`= 52`, wf(scene, 5, 'fifty two')]]} lastColor={OK} />
      <Chip x={960} y={725} center start={wf(scene, 6, 'when')} color={VIO} soft size={50}>When to use it: every row and column is one solid strip</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const B = [L[0], L[1], L[2] + 10, L[3] + 14]; // D and E stay a moment into the next line, so their notes are up for 2 s
  const E = [B[1], B[2], B[3], scene.frames];
  const hdr = (i: number, l: string, v: string, a: number) => (
    <>
      <Card x={100} y={150} w={1720} h={640} start={B[i]} end={E[i]} />
      <Chip x={140} y={170} start={a} end={E[i]} color={RED} size={56}>{l} · {v} ✗</Chip>
    </>
  );
  const six = shape(6);
  const eStart = L[2] + wf(scene, 2, 'squares') - at(scene, 2);
  const tAdded = wf(scene, 3, 'added');
  const startEdges: ES[] = [0, 1, 2, 3].map((d, i) => ({ c: [0, 0] as Cell, d: d as 0 | 1 | 2 | 3, at: wf(scene, 0, 'four edges') + i * 6, col: RED, until: E[0] - 4, w: 18 }));
  return (
    <>
      {/* B 48 */}
      {hdr(0, 'B', '48', B[0] + 2)}
      <Win from={B[0]} to={E[0]}>
        <Grid cx={360} cy={540} u={130} cells={[{ c: [0, 0], at: 0 }]} outline={0} ow={8} edges={startEdges} />
        <Label x={560} y={510} center={false} start={wf(scene, 0, 'leaves')} end={E[0]} size={56} color={RED}>forgot these</Label>
        <EqSplit x={700} y={330} size={72} parts={[[T`6 \times 8`, wf(scene, 0, 'six')], [T`= 48`, wf(scene, 0, 'eights')]]} />
      </Win>
      {/* D 56 */}
      {hdr(1, 'D', '56', B[1] + 2)}
      <Win from={B[1]} to={E[1]}>
        <EqSplit x={160} y={300} size={72} parts={[[T`7 \times 8`, wf(scene, 1, 'seven')], [T`= 56`, wf(scene, 1, 'eights')]]} />
        <EqSplit x={160} y={430} size={72} parts={[[T`\textcolor{#ef4343}{8} + 6 \times 8`, wf(scene, 1, 'started')], [T`= 56`, wf(scene, 1, 'started')]]} />
        <Label x={160} y={570} center={false} start={wf(scene, 1, 'started')} end={E[1]} size={60} color={OK}>the real start is 4, not 8</Label>
        <Grid cx={1450} cy={480} u={170} cells={[{ c: [0, 0], at: 0 }]} outline={0} ow={8} edges={([0, 1, 2, 3] as const).map((d): ES => ({ c: [0, 0], d, at: wf(scene, 1, 'started'), col: OK, w: 18 }))} />
      </Win>
      {/* E 85 */}
      {hdr(2, 'E', '85', B[2] + 2)}
      <Win from={B[2]} to={E[2]}>
        <Grid cx={440} cy={520} u={36} cells={six.map((c, i) => ({ c, at: eStart + Math.floor(i * 0.7) }))} />
        <Label x={900} y={420} center={false} start={wf(scene, 2, 'area')} end={E[2]} size={72} color={RED} weight={900}>area = 85</Label>
        <Label x={900} y={540} center={false} start={wf(scene, 2, 'area')} end={E[2]} size={60} color={RED}>not the perimeter</Label>
      </Win>
      {/* A 24 */}
      {hdr(3, 'A', '24', B[3] + 2)}
      <Win from={B[3]} to={E[3]}>
        <Grid cx={440} cy={520} u={36} cells={six.map((c): CS => ({ c, at: 0, col: dist(c[0], c[1], [[0, 0]]) === 6 ? GREY : PALE, col2: AMB, at2: dist(c[0], c[1], [[0, 0]]) === 6 ? tAdded : INF }))} />
        <Label x={900} y={460} center={false} start={tAdded} end={E[3]} size={60} color={AMB}>only the last minute’s squares</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Start with 2 squares side by side, a 2 by 1 rectangle. Same rule. What is the perimeter after 10 minutes?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const t2 = wf(scene, 0, 'two squares');
  return (
    <>
      <Grid cx={360} cy={480} u={130} cells={[{ c: [0, 0], at: t2 }, { c: [1, 0], at: t2 + 8 }]} outline={0} ow={8} />
      <Label x={425} y={620} start={wf(scene, 0, 'two by one')} size={56} color={VIO} weight={900}>2 by 1</Label>
      <Label x={1000} y={300} center={false} start={wf(scene, 1, 'same')} size={64} color={GRN}>same rule</Label>
      <Label x={1000} y={420} center={false} start={wf(scene, 1, 'ten')} size={64} color={VIO}>10 minutes</Label>
      <Label x={1000} y={540} center={false} start={wf(scene, 1, 'perimeter')} size={64} color={RED}>perimeter = ?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1240} sz={50} />
    <Grid cx={300} cy={600} u={110} cells={[{ c: [0, 0], at: 0 }, { c: [1, 0], at: 0 }]} outline={0} ow={8} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 3);
  const base: Cell[] = [[0, 0], [1, 0]];
  const bs = grow(10, wf(scene, 1, 'adds'), 8, base).map((s): CS => (dist(s.c[0], s.c[1], base) ? { ...s, col: GRN, col2: GREY, at2: s.at + 22 } : { ...s, at: L[1] }));
  const big = (x0: number, x1: number, y0: number, y1: number, start: number, end2: number, color: string) => <Band key={`${x0}${y0}${start}`} cx={360} cy={520} u={110} x0={x0} x1={x1} y0={y0} y1={y1} start={start} end={end2} color={color} />;
  return (
    <>
      {/* L1: the start shape, rows and columns */}
      <Win from={0} to={L[1]}>
        <Grid cx={360} cy={520} u={110} cells={[{ c: [0, 0], at: 0 }, { c: [1, 0], at: 0 }]} outline={0} ow={8} />
        {big(0, 1, 0, 0, wf(scene, 0, 'one row'), wf(scene, 0, 'there are'), VIO)}
        {big(0, 0, 0, 0, wf(scene, 0, 'two columns'), L[1], GRN)}
        {big(1, 1, 0, 0, wf(scene, 0, 'two columns', 1), L[1], OK)}
        <Label x={760} y={320} center={false} start={wf(scene, 0, 'one row')} size={64} color={VIO}>1 row</Label>
        <Label x={760} y={440} center={false} start={wf(scene, 0, 'two columns')} size={64} color={OK}>2 columns</Label>
      </Win>
      {/* L2: it grows, 10 minutes */}
      <Grid cx={407} cy={480} u={26} cells={bs} outline={wf(scene, 1, 'twenty one') - 20} ow={5} />
      <EqSplit x={860} y={300} size={66} end={L[4]} parts={[['1', wf(scene, 1, 'minute') + 2], [T`+ 2 \times 10`, wf(scene, 1, 'ten')], [T`= 21`, wf(scene, 1, 'twenty one')], [W('rows'), wf(scene, 1, 'rows', 0, 0, 1)]]} lastColor={VIO} />
      <EqSplit x={860} y={420} size={66} end={L[4]} parts={[[T`2 + 2 \times 10`, wf(scene, 1, 'twenty one') + 40], [T`= 22`, wf(scene, 1, 'twenty two')], [W('columns'), wf(scene, 1, 'columns', 0, 0, 1)]]} lastColor={OK} />
      {/* L3-L4 */}
      <EqSplit x={860} y={540} size={66} end={L[4]} parts={[[T`21 + 22 =`, L[2] + 2], ['43', wf(scene, 2, 'forty three')], [W('strips'), wf(scene, 2, 'strips')]]} lastColor={VIO} />
      <EqSplit x={860} y={660} size={66} parts={[['43', wf(scene, 2, 'two')], [T`\times 2`, wf(scene, 2, 'edges')], [T`= 86`, L[3] + 4]]} lastColor={OK} end={L[4]} />
      <Win from={L[3]} to={L[4]}>
        <Badge x={1650} y={690} value="86" start={L[3] + 4} size={220} />
        <Confetti x={1650} y={690} start={L[3] + 4} seed={7} />
      </Win>
      {/* L5: check */}
      <EqSplit x={860} y={300} size={66} parts={[[T`4 \text{ strips} \times 2`, wf(scene, 4, 'four')], [T`= +8`, wf(scene, 4, 'eight')]]} lastColor={OK} />
      <EqSplit x={860} y={420} size={66} parts={[['6', wf(scene, 4, 'six')], [T`+ 10 \times 8`, wf(scene, 4, 'ten')], [T`= 86`, wf(scene, 4, 'eighty six')]]} lastColor={OK} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const cxs = [315, 625, 1015, 1485];
  const plusLab = [wf(scene, 0, 'grows'), wf(scene, 0, 'each'), wf(scene, 0, 'time')];
  return (
    <>
      <Win from={0} to={L2 - 4}>
        {cxs.map((cx, i) => <Grid key={i} cx={cx} cy={470} u={40} cells={grow(i + 1, 4 + i * 8, 2)} outline={0} ow={6} />)}
        {[450, 800, 1230].map((x, i) => <Label key={i} x={x} y={420} start={plusLab[i]} size={60} color={OK} weight={900}>+8</Label>)}
        {[450, 800, 1230].map((x, i) => <Label key={i} x={x} y={485} start={plusLab[i]} size={56} color={VIO} weight={900}>→</Label>)}
        <Label x={960} y={730} start={wf(scene, 0, 'stays')} size={64} color={OK}>same growth each time</Label>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="One color for each minute. Happy coloring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tips': Tips,
  'sol1-notches': Notches,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): square -> plus -> diamond, "6 min = ?". No answer, no choices.
const ThumbShape: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const n = 2 * t + 1;
  const s = n * u;
  return (
    <svg width={s + 8} height={s + 8} viewBox={`${-s / 2 - 4} ${-s / 2 - 4} ${s + 8} ${s + 8}`}>
      {shape(t).map(([x, y], i) => <rect key={i} x={x * u - u / 2} y={-y * u - u / 2} width={u} height={u} fill={dist(x, y, [[0, 0]]) === t && t > 0 ? GRN : GREY} stroke={INK} strokeWidth={3} />)}
    </svg>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['It Keeps', <span key="g" style={{ color: RED }}>GROWING</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <ThumbShape t={0} u={46} />
        <span style={{ fontSize: 64, fontWeight: 900, color: VIO }}>→</span>
        <ThumbShape t={1} u={46} />
        <span style={{ fontSize: 64, fontWeight: 900, color: VIO }}>→</span>
        <ThumbShape t={2} u={46} />
      </div>
      <div style={{ fontSize: 84, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>6 min = ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
