import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-l-building-in-the-way';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const GREY = '#c3c8d4';

// ---------- word timing ----------
/** Scene-relative frame of a spoken phrase in line i. Whole tokens only: "sixty" never matches "sixty-six". */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};

// ---------- maths model (same as verify.py): corners (x, y), y up; a street with the building on both sides is gone ----------
type Bld = { blocks: Pt[]; poly: Pt[]; inner: Pt }; // block = its lower-left corner
const MAIN: Bld = { blocks: [[1, 1], [2, 1], [1, 2]], poly: [[1, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3]], inner: [2, 2] }; // 5 by 4 grid
const VAR: Bld = { blocks: [[2, 2], [3, 1], [3, 2]], poly: [[2, 2], [3, 2], [3, 1], [4, 1], [4, 3], [2, 3]], inner: [3, 2] }; // 4 by 4 grid
const has = (b: Bld, x: number, y: number) => b.blocks.some((p) => p[0] === x && p[1] === y);
const isOpen = ([x, y]: Pt, [x2]: Pt, b: Bld) => (x2 > x ? !(has(b, x, y) && has(b, x, y - 1)) : !(has(b, x, y) && has(b, x - 1, y)));
const allSegs = (w: number, h: number): [Pt, Pt][] => [
  ...range(h + 1).flatMap((y) => range(w).map((x): [Pt, Pt] => [[x, y], [x + 1, y]])),
  ...range(w + 1).flatMap((x) => range(h).map((y): [Pt, Pt] => [[x, y], [x, y + 1]])),
];
const waysTable = (w: number, h: number, b: Bld) => {
  const t = range(w + 1).map(() => range(h + 1).map(() => 0));
  for (let y = 0; y <= h; y++)
    for (let x = 0; x <= w; x++)
      t[x][y] = x + y === 0 ? 1 : (x > 0 && isOpen([x - 1, y], [x, y], b) ? t[x - 1][y] : 0) + (y > 0 && isOpen([x, y - 1], [x, y], b) ? t[x][y - 1] : 0);
  return t;
};
const T1 = waysTable(5, 4, MAIN);
if (T1[5][4] !== 66 || waysTable(4, 4, VAR)[4][4] !== 40) throw new Error('route table is wrong');

// ---------- drawing ----------
type M = (p: Pt) => Pt;
const plane = (ox: number, oy: number, u: number): M => (p) => [ox + p[0] * u, oy - p[1] * u];
const path = (m: M, pts: Pt[]) => `M ${pts.map((p) => m(p).join(' ')).join(' L ')}`;
const corners = (route: string, start: Pt = [0, 0]) => {
  const pts: Pt[] = [start];
  for (const c of route) {
    const [x, y] = pts[pts.length - 1];
    pts.push(c === 'R' ? [x + 1, y] : [x, y + 1]);
  }
  return pts;
};

const SvgLabel: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; halo?: string }> = ({ p, text, color = C.ink, size = 52, opacity = 1, halo = C.bg }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={halo} strokeWidth={8}>
      {text}
    </text>
  );

/** Street grid with the grey L. `full` 0→1 turns it into the full grid (building faint, its two streets drawn in). */
const Board: React.FC<{ m: M; w?: number; h?: number; b?: Bld; stroke?: number; dot?: number; labels?: number; tag?: number; ghost?: number; full?: number; glow?: number; openGlow?: number; pulse?: number }> = ({
  m, w = 5, h = 4, b = MAIN, stroke = 7, dot = 11, labels = 52, tag = 0, ghost = 0, full = 0, glow = 0, openGlow = 0, pulse = 0,
}) => {
  const line = ([p, q]: [Pt, Pt], i: number, props: React.SVGProps<SVGLineElement>) => <line key={i} x1={m(p)[0]} y1={m(p)[1]} x2={m(q)[0]} y2={m(q)[1]} strokeLinecap="round" strokeWidth={stroke} {...props} />;
  const open = allSegs(w, h).filter(([p, q]) => isOpen(p, q, b));
  const gone = allSegs(w, h).filter(([p, q]) => !isOpen(p, q, b));
  const [ax, ay] = m([0, 0]);
  const [bx, by] = m([w, h]);
  const poly = `${path(m, b.poly)} Z`;
  return (
    <g>
      <path d={poly} fill={GREY} opacity={1 - 0.72 * full} />
      {pulse > 0.01 && <path d={poly} fill={C.amber} opacity={pulse * 0.6} />}
      {openGlow > 0 && open.map((s, i) => line(s, i, { stroke: C.green, strokeWidth: stroke + 12, opacity: openGlow }))}
      {open.map((s, i) => line(s, i, { stroke: '#55585f' }))}
      {full > 0 && gone.map((s, i) => line(s, i, { stroke: '#55585f', opacity: full }))}
      {glow > 0 && <path d={poly} fill="none" stroke={C.green} strokeWidth={stroke + 9} strokeLinejoin="round" opacity={glow} />}
      {ghost > 0 && gone.map((s, i) => line(s, i, { stroke: C.red, strokeWidth: stroke + 3, strokeDasharray: '3 19', opacity: ghost }))}
      {range(h + 1).flatMap((y) => range(w + 1).map((x) => <circle key={`${x}-${y}`} cx={m([x, y])[0]} cy={m([x, y])[1]} r={dot} fill={C.ink} />))}
      <SvgLabel p={m([2, 1.5])} text="Building" size={48} halo="none" opacity={tag} />
      <SvgLabel p={[ax - 74, ay]} text="A" size={labels} />
      <SvgLabel p={[bx + 74, by]} text="B" size={labels} />
    </g>
  );
};

const Route: React.FC<{ m: M; route: string; start?: Pt; color: string; progress?: number; opacity?: number; width?: number }> = ({ m, route, start, color, progress = 1, opacity = 1, width = 15 }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <path d={path(m, corners(route, start))} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />
  );

const Cross: React.FC<{ p: Pt; size?: number; opacity: number }> = ({ p: [x, y], size = 60, opacity }) =>
  opacity <= 0 ? null : <path d={`M ${x - size / 2} ${y - size / 2} l ${size} ${size} M ${x + size / 2} ${y - size / 2} l ${-size} ${size}`} stroke={C.red} strokeWidth={13} strokeLinecap="round" opacity={opacity} />;

const Ring: React.FC<{ p: Pt; s: number; color?: string }> = ({ p, s, color = C.red }) => (s <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={38 * s} fill="none" stroke={color} strokeWidth={9} />);

/** Arrow along the street from corner p to corner q. */
const Arrow: React.FC<{ m: M; p: Pt; q: Pt; color: string; opacity: number; gap?: number; tail?: number }> = ({ m, p, q, color, opacity, gap = 24, tail = gap }) => {
  if (opacity <= 0) return null;
  const [a, b] = [m(p), m(q)];
  const [dx, dy] = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
  const [x, y] = [b[0] - dx * gap, b[1] - dy * gap];
  return (
    <g opacity={opacity} stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M ${a[0] + dx * tail} ${a[1] + dy * tail} L ${x} ${y}`} />
      <path d={`M ${x - dx * 20 - dy * 16} ${y - dy * 20 - dx * 16} L ${x} ${y} L ${x - dx * 20 + dy * 16} ${y - dy * 20 + dx * 16}`} />
    </g>
  );
};

const Num: React.FC<{ p: Pt; value: number; s: number; color?: string; hi?: boolean }> = ({ p, value, s, color = C.primary, hi }) =>
  s <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={40} fill={hi ? color : '#fff'} stroke={color} strokeWidth={5} />
      <text y={3} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={hi ? '#fff' : color} textAnchor="middle" dominantBaseline="middle">{value}</text>
    </g>
  );

/** The part of the grid from corner a to corner b. */
const Zone: React.FC<{ m: M; a: Pt; b: Pt; color: string; opacity: number }> = ({ m, a, b, color, opacity }) => {
  if (opacity <= 0) return null;
  const [x1, y1] = m([a[0], b[1]]);
  const [x2, y2] = m([b[0], a[1]]);
  return <rect x={x1 - 18} y={y1 - 18} width={x2 - x1 + 36} height={y2 - y1 + 36} rx={24} fill={color} fillOpacity={0.14} stroke={color} strokeWidth={6} opacity={opacity} />;
};

const Walker: React.FC<{ p: Pt; opacity?: number }> = ({ p, opacity = 1 }) => (
  <g opacity={opacity}>
    <circle cx={p[0]} cy={p[1]} r={26} fill={C.violet} stroke="#fff" strokeWidth={6} />
    <circle cx={p[0]} cy={p[1]} r={9} fill="#fff" />
  </g>
);
const along = (m: M, route: string, t: number): Pt => {
  const pts = corners(route).map(m);
  const k = Math.min(route.length - 1e-6, Math.max(0, t * route.length));
  const i = Math.floor(k);
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * (k - i), pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (k - i)];
};

const Txt: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start = -30, end = INF, size = 52, color = C.ink, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.3, fontSize: size, fontWeight: 900, color, ...fadeUp(f, start) }}>{children}</div>;
};

const Pill: React.FC<{ x: number; y: number; start?: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end, color, children }) => (
  <Txt x={x} y={y} start={start} end={end} size={48} color="#fff">
    <span style={{ background: color, borderRadius: 999, padding: '10px 30px', display: 'inline-block' }}>{children}</span>
  </Txt>
);

/** One equation in parts: each part shows at its own (spoken) frame. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'baseline' }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 7) }}><Tex tex={`{}${t}`} size={size} color={color} /></span>)}
    </div>
  );
};

/** "126 − 60 = ?": the ? turns into the answer, with one pop and the chime. */
const Total: React.FC<{ x: number; y: number; parts: [string, number][]; q: number; done: number; chimeAt: number; ans: string }> = ({ x, y, parts, q, done, chimeAt, ans }) => {
  const f = useCurrentFrame();
  const s = pop(f, done);
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 130, whiteSpace: 'nowrap', display: 'flex', gap: 20, alignItems: 'center' }}>
      {parts.map(([t, a], i) => <span key={i} style={{ opacity: ease(f, a, 7) }}><Tex tex={`{}${t}`} size={84} /></span>)}
      <div style={{ width: 190, height: 130, borderRadius: 36, marginLeft: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, background: f >= done ? C.green : 'transparent', color: f >= done ? '#fff' : C.violet, opacity: ease(f, q, 7), transform: `scale(${f >= done ? 0.6 + 0.4 * s : 1})` }}>
        {f >= done ? ans : '?'}
      </div>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </div>
  );
};

/** The plan, then the running tally: all routes, minus the ones through the corner. */
const Ledger: React.FC<{ x: number; start: [number, number]; vals: [string, number][] }> = ({ x, start, vals }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: 130, width: 840, height: 180, background: '#fff', borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', ...fadeUp(f, start[0]) }}>
      {['All routes, full grid', '− Through the corner'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 36, right: 36, top: 16 + i * 74, height: 74, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 50, fontWeight: 900, color: i ? C.red : C.ink, opacity: ease(f, start[i], 10) }}>
          <span>{t}</span>
          <span style={{ width: 140, textAlign: 'right', fontSize: 56 }}>{f >= vals[i][1] ? vals[i][0] : '?'}</span>
        </div>
      ))}
    </div>
  );
};

/** Step boxes: the U boxes fill one by one, then the rest become R. */
const Boxes: React.FC<{ x: number; y: number; route: string; start: number; ups: number[]; rest: number }> = ({ x, y, route, start, ups, rest }) => {
  const f = useCurrentFrame();
  let u = 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10 }}>
      {route.split('').map((c, i) => {
        const on = f >= (c === 'U' ? ups[u++] : rest);
        const col = c === 'U' ? C.violet : C.primary;
        return (
          <div key={i} style={{ width: 84, height: 88, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${on ? col : '#cfd4e0'}`, background: '#fff', color: col, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start + i * 2, 8) }}>
            {on ? c : ''}
          </div>
        );
      })}
    </div>
  );
};

const CHOICES = ['36', '60', '66', '96', '126'];
/** Choice chips in fixed slots (a pulse never moves its neighbours). `bad` = the trap being shown, `struck` = traps done or shown. */
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; pulse?: number[]; good?: number; bad?: number; struck?: number[] }> = ({ x, y, start, pulse, good = INF, bad = -1, struck = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const d = pulse ? f - pulse[i] : -1;
        const k = d > 0 && d < 24 ? Math.sin((d / 24) * Math.PI) : 0;
        const ok = i === 2 && f >= good;
        const red = i === bad;
        const col = ok ? C.green : red ? C.red : k > 0.01 ? C.violet : null;
        return (
          <div key={c} style={{ position: 'absolute', left: x + i * 186, top: y, width: 176, height: 84, opacity: start ? ease(f, start(i), 8) : 1 }}>
            <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: ok ? C.green : '#fff', color: ok ? '#fff' : red ? C.red : C.ink, border: `5px solid ${col ?? '#fff'}`, borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', transform: `scale(${1 + 0.07 * k})`, position: 'relative' }}>
              <span style={{ width: 56, height: 56, flexShrink: 0, borderRadius: '50%', background: ok ? 'rgba(255,255,255,0.25)' : red ? C.red : '#e9ebf2', color: ok || red ? '#fff' : C.ink, fontSize: 48, lineHeight: 1, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'ABCDE'[i]}</span>
              <span style={{ fontSize: 48, fontWeight: 900 }}>{c}</span>
              {struck.includes(i) && <div style={{ position: 'absolute', left: 72, right: 6, top: 35, height: 7, borderRadius: 4, background: C.red, transform: 'rotate(-12deg)' }} />}
            </div>
          </div>
        );
      })}
    </>
  );
};

/** Marker highlight that keeps the font weight, so the card never re-wraps. */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};

const QCard: React.FC<{ x: number; y: number; w: number; children: React.ReactNode }> = ({ x, y, w, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '20px 38px', fontSize: 48, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 28px rgba(30,40,80,0.08)' }}>{children}</div>
);

const Brace: React.FC<{ a: Pt; b: Pt; dx: number; dy: number; color: string; opacity: number; label: string }> = ({ a, b, dx, dy, color, opacity, label }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <path d={`M ${a[0] + dx * 0.5} ${a[1] + dy * 0.5} L ${a[0] + dx} ${a[1] + dy} L ${b[0] + dx} ${b[1] + dy} L ${b[0] + dx * 0.5} ${b[1] + dy * 0.5}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <SvgLabel p={[(a[0] + b[0]) / 2 + dx * 2, (a[1] + b[1]) / 2 + dy * 2]} text={label} color={color} />
    </g>
  );

const GLIDE = 'RURRUURRU'; // a real route right beside the building: 5 rights, 4 ups
const IN6 = ['RRUU', 'RURU', 'RUUR', 'URRU', 'URUR', 'UURR'];
const OUT10 = range(5).flatMap((i) => range(5).filter((j) => j > i).map((j) => range(5).map((k) => (k === i || k === j ? 'U' : 'R')).join('')));
const G1 = plane(190, 800, 140);
const PX = 1030; // left edge of the side panel

/** Confetti behind an opaque sheet that covers the working rows (top to bottom), so no piece sits on or between the digits. */
const Party: React.FC<{ x: number; y: number; start: number; seed: number; left: number; bottom: number }> = ({ left, bottom, ...c }) =>
  useCurrentFrame() < c.start ? null : (
    <>
      <Confetti {...c} />
      <div style={{ position: 'absolute', left, right: 0, top: 120, height: bottom - 120, background: C.bg }} />
    </>
  );

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [bx, by] = G1([5, 4]);
  return (
    <>
      <Stage>
        <Board m={G1} tag={1} />
        <Route m={G1} route={GLIDE} color={C.violet} progress={ease(f, 12, 140)} opacity={0.5} />
        <circle cx={bx} cy={by - 72} r={42} fill={C.amber} />
        <SvgLabel p={[bx, by - 69]} text="?" color="#fff" halo="none" size={62} />
        <Walker p={along(G1, GLIDE, ease(f, 12, 140))} />
      </Stage>
      <Txt x={1090} y={270} w={740} size={76}>An L-shaped building in the way!</Txt>
      <Txt x={1090} y={500} w={740} size={76} color={C.violet} start={wf(scene, 0, 'how')}>How many routes get past?</Txt>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const m = plane(1280, 700, 100);
  const lp = f - W(2, 'l-shaped');
  const last = scene.lines[4].from;
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 150, width: 1040, boxSizing: 'border-box', background: '#fff', borderRadius: 32, padding: '30px 42px', fontSize: 50, fontWeight: 700, lineHeight: 1.4, textWrap: 'balance', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        An <Mark on={W(2, 'l-shaped')}>L-shaped building</Mark> covers <Mark on={W(2, 'three')}>three blocks</Mark>, and there are <Mark on={W(2, 'no')}>no streets inside it</Mark>. Moving <Mark on={W(3, 'only')}>only right or up</Mark> along the streets, how many different routes go <Mark on={W(3, 'from')}>from A to B</Mark>?
      </div>
      {/* the last cues come from the audio (speech starts), see brief.md */}
      <ChoiceRow x={90} y={650} start={(i) => 14 + i * 4} pulse={[16, 53, 89, 135, 168].map((k) => last + k - 3)} />
      <Stage>
        <Board m={m} pulse={lp > 0 && lp < 72 ? Math.sin((lp / 36) * Math.PI) ** 2 : 0} />
        <Route m={m} route="RRRRR" color={C.primary} progress={ease(f, W(1, 'five'), 30)} opacity={fadeTo(f, W(2, 'an'), 0, 12)} />
        <Route m={m} route="UUUU" color={C.violet} progress={ease(f, W(1, 'four'), 24)} opacity={fadeTo(f, W(2, 'an'), 0, 12)} />
        <Brace a={m([0, 0])} b={m([5, 0])} dx={0} dy={36} color={C.primary} label="5" opacity={ease(f, W(1, 'five'), 8)} />
        <Brace a={m([0, 0])} b={m([0, 4])} dx={-36} dy={0} color={C.violet} label="4" opacity={ease(f, W(1, 'four'), 8)} />
        <Arrow m={m} p={[0, 0]} q={[1, 0]} color={C.primary} opacity={ease(f, W(3, 'right'), 8)} gap={14} />
        <Arrow m={m} p={[0, 0]} q={[0, 1]} color={C.violet} opacity={ease(f, W(3, 'up'), 8)} gap={14} />
        <Ring p={m([0, 0])} s={0.8 * pop(f, W(3, 'a')) * fadeTo(f, last + 40)} color={C.green} />
        <Ring p={m([5, 4])} s={0.8 * pop(f, W(3, 'b')) * fadeTo(f, last + 40)} color={C.green} />
      </Stage>
    </>
  );
};

const SHORT_Q = <>Only right or up along the streets.<br />How many routes from A to B?</>;

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(170, 800, 130);
  const g = wf(scene, 1, 'two');
  const o = wf(scene, 0, 'outside');
  return (
    <>
      <QCard x={950} y={140} w={920}>{SHORT_Q}</QCard>
      <Stage>
        <Board m={m} tag={fadeTo(f, wf(scene, 1, 'missing'), 0, 8)} glow={ease(f, o, 10) * fadeTo(f, wf(scene, 1, 'so'), 0, 12)} ghost={f >= g ? f < g + 57 ? 0.7 + 0.3 * Math.cos((f - g) / 6) : 1 : 0} />
      </Stage>
      <Txt x={970} y={365} start={o} color={C.green} size={56}>Outside walls: open streets</Txt>
      <Txt x={970} y={475} start={g} color={C.red} size={56}>Inside: 2 streets missing</Txt>
      <ChoiceRow x={950} y={650} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={130} w={1000}>{SHORT_Q}</QCard>
    <ChoiceRow x={90} y={318} />
    <Stage><Board m={plane(360, 800, 88)} stroke={6} dot={9} /></Stage>
    <Countdown scene={scene} seconds={5} x={1480} y={500} tick={TICK} />
  </>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const S = (i: number) => scene.lines[i].from;
  const I = MAIN.inner;
  const full = ease(f, W(3, 'full'), 16) * fadeTo(f, S(12), 0, 8);
  const both = W(1, 'both');
  const mid = (p: Pt): Pt => G1([p[0] * 0.67 + I[0] * 0.33, p[1] * 0.67 + I[1] * 0.33]);
  const planAt = W(3, 'count');
  const outK = Math.floor((f - W(11, 'every')) / 22);
  return (
    <>
      <Party x={1680} y={610} start={S(12) + 4} seed={7} left={PX - 20} bottom={690} />
      <Stage>
        <Board m={G1} tag={f < S(12) ? fadeTo(f, W(1, 'left'), 0, 8) : 0} full={full} openGlow={0.5 * ease(f, W(2, 'every'), 10) * fadeTo(f, S(3), 0, 12)} />
        <Zone m={G1} a={[0, 0]} b={I} color={C.violet} opacity={ease(f, W(8, 'inner'), 10) * fadeTo(f, S(12), 0, 8)} />
        <Zone m={G1} a={I} b={[5, 4]} color={C.amber} opacity={ease(f, W(10, 'there'), 10) * fadeTo(f, S(12), 0, 8)} />
        <Route m={G1} route={GLIDE} color={C.primary} progress={ease(f, W(4, 'up'), 40)} opacity={fadeTo(f, W(7, 'on'), 0, 10)} />
        <Route m={G1} route="RUUR" color={C.violet} progress={ease(f, W(8, 'up'), 24)} opacity={fadeTo(f, S(12), 0, 8)} />
        {f >= S(10) && f < S(12) + 8 && (
          <Route m={G1} route={OUT10[Math.min(9, Math.max(0, outK))]} start={I} color={C.amber} progress={ease(f, W(10, 'three'), 40)} opacity={fadeTo(f, S(12), 0, 8)} />
        )}
        {([[1, 2], [2, 1]] as Pt[]).map((p, i) => (
          <g key={i} opacity={fadeTo(f, planAt, 0, 10)}>
            <Arrow m={G1} p={p} q={I} color={C.amber} opacity={ease(f, W(1, i ? 'below' : 'left'), 8)} gap={46} tail={14} />
            <Cross p={mid(p)} size={42} opacity={ease(f, both + i * 8, 6)} />
          </g>
        ))}
        <Ring p={G1(I)} s={pop(f, W(0, 'inner'))} />
        <Cross p={G1(I)} opacity={Math.max(ease(f, W(2, 'no'), 6) * fadeTo(f, W(3, 'full'), 0, 10), ease(f, S(12), 8))} size={76} />
      </Stage>

      {f < planAt && (
        <div style={{ opacity: fadeTo(f, planAt - 8, 0, 8) }}>
          <QCard x={PX} y={140} w={840}>{SHORT_Q}</QCard>
          <Txt x={PX} y={350} start={W(0, 'inner')} size={56} color={C.red}>The inner corner</Txt>
          <Txt x={PX} y={450} start={W(1, 'left')} size={56}>from the left {f >= both && <span style={{ color: C.red }}>✗ no street</span>}</Txt>
          <Txt x={PX} y={530} start={W(1, 'below')} size={56}>from below {f >= both + 8 && <span style={{ color: C.red }}>✗ no street</span>}</Txt>
          <Txt x={PX} y={640} start={W(2, 'no')} size={56} color={C.red}>No route can use it</Txt>
          <Txt x={PX} y={730} start={W(2, 'every')} size={56} color={C.green}>All other streets: open</Txt>
        </div>
      )}
      <Ledger x={PX} start={[planAt, W(3, 'take')]} vals={[['126', W(7, 'one')], ['60', W(11, 'sixty')]]} />

      {f >= S(4) && f < S(8) && (
        <>
          <Eq x={PX} y={322} parts={[['5\\text{ rights}', W(4, 'five')], ['+\\;4\\text{ ups}', W(4, 'four')]]} />
          <Boxes x={PX} y={422} route={GLIDE} start={W(4, 'nine')} ups={[W(4, 'four', 1), W(4, 'nine', 1), W(4, 'steps'), W(4, 'go')]} rest={W(4, 'up')} />
          <Eq x={PX} y={538} size={56} parts={[['9', W(5, 'nine')], ['\\times 8', W(5, 'eight')], ['\\times 7', W(5, 'seven')], ['\\times 6', W(5, 'six')], ['= 3024', W(5, 'three')]]} />
          <Txt x={PX} y={632} start={W(5, 'nine')} end={S(6)} size={48} color={C.violet}>9 choices, then 8, then 7, then 6</Txt>
          <Eq x={PX} y={624} size={56} parts={[['4', W(6, 'four', 1)], ['\\times 3', W(6, 'three')], ['\\times 2', W(6, 'two')], ['\\times 1', W(6, 'one')], ['= 24', W(6, 'twenty-four')], ['\\text{ orders}', W(6, 'twenty-four')]]} />
          <Eq x={PX} y={710} color={C.primary} size={66} parts={[['3024', W(7, 'divide')], ['\\div 24', W(7, 'twenty-four')], ['= 126', W(7, 'one')]]} />
        </>
      )}
      {f >= S(8) && f < S(11) && (
        <>
          <Eq x={PX} y={322} color={C.violet} parts={[['\\text{In: }2\\text{ rights}', W(8, 'two')], ['+\\;2\\text{ ups}', W(8, 'two', 1)]]} />
          <Boxes x={PX} y={422} route="RUUR" start={W(8, 'so')} ups={[W(8, 'two', 2), W(8, 'four')]} rest={W(8, 'up')} />
          <Eq x={PX + 420} y={430} parts={[['4', W(9, 'four')], ['\\times 3', W(9, 'three')], ['= 12', W(9, 'twelve')]]} />
          <Eq x={PX} y={532} color={C.violet} parts={[['12 \\div 2', W(9, 'twice')], ['= 6\\text{ ways in}', W(9, 'six')]]} />
          <Eq x={PX} y={645} color="#c77700" parts={[['\\text{Out: }3\\text{ rights}', W(10, 'three')], ['+\\;2\\text{ ups}', W(10, 'two')]]} />
          <Eq x={PX} y={735} color="#c77700" parts={[['5', W(10, 'five')], ['\\times 4', W(10, 'four')], ['\\div 2', W(10, 'over')], ['= 10\\text{ ways out}', W(10, 'ten')]]} />
        </>
      )}
      {f >= S(11) && (
        <>
          <Pill x={PX} y={335} color={C.violet}>6 ways in</Pill>
          <Pill x={PX + 330} y={335} color="#c77700">10 ways out</Pill>
          <Eq x={PX} y={435} size={68} parts={[['6', W(11, 'six')], ['\\times 10', W(11, 'times')], ['= 60', W(11, 'sixty')]]} />
          {/* 126 is spoken from frame 158 of the line (audio), see brief.md */}
          <Total x={PX} y={545} parts={[['126', S(11) + 160], ['- 60', W(11, 'sixty', 1) - 8], ['=', W(11, 'sixty', 1) + 8]]} q={W(11, 'sixty', 1) + 8} done={S(12)} chimeAt={W(12, 'c') + 14} ans="66" />
          <ChoiceRow x={945} y={725} good={W(12, 'choice')} />
        </>
      )}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const ones = W(1, 'ones');
  const ROWS: { l: number; t: number[] }[] = [
    { l: 2, t: ['one', 'two', 'three', 'four', 'five', 'six'].map((w) => W(2, w)) },
    { l: 3, t: ['one', 'three', 'zero', 'four', 'nine', 'fifteen'].map((w) => W(3, w)) },
    { l: 4, t: [W(4, 'one'), W(4, 'four'), W(4, 'four', 1), W(4, 'eight'), scene.lines[4].from + 179, scene.lines[4].from + 220] /* 17 and 32 from the audio, see brief.md */ },
    { l: 5, t: [W(5, 'one'), W(5, 'five'), W(5, 'nine'), W(5, 'seventeen'), W(5, 'thirty-four'), W(5, 'sixty-six')] },
  ];
  const rev = [
    ...range(6).map((x) => ({ p: [x, 0] as Pt, t: ones + x * 2 })),
    ...range(4).map((y) => ({ p: [0, y + 1] as Pt, t: ones + 4 + y * 2 })),
    ...ROWS.flatMap((r, j) => r.t.slice(1).map((t, i) => ({ p: [i + 1, j + 1] as Pt, t }))),
  ];
  const fin = W(5, 'thirty-four', 1);
  const cur = [...rev].reverse().find((r) => r.p[0] > 0 && r.p[1] > 0 && f >= r.t);
  const [fx, fy]: Pt = f >= fin ? [5, 4] : (cur?.p ?? [1, 1]);
  const arr = f >= W(1, 'left', 1) && f < W(6, 'subtracting');
  const zero = fx === 2 && fy === 2;
  return (
    <>
      <Stage>
        <Board m={G1} tag={1} />
        <Route m={G1} route="RRRRR" color={C.primary} progress={ease(f, W(1, 'bottom'), 16)} opacity={fadeTo(f, W(1, 'at'), 0, 12)} />
        <Route m={G1} route="UUUU" color={C.primary} progress={ease(f, W(1, 'left'), 16)} opacity={fadeTo(f, W(1, 'at'), 0, 12)} />
        {arr && !zero && <Arrow m={G1} p={[fx - 1, fy]} q={[fx, fy]} color={C.amber} opacity={1} gap={46} />}
        {arr && !zero && <Arrow m={G1} p={[fx, fy - 1]} q={[fx, fy]} color={C.amber} opacity={cur ? 1 : ease(f, W(1, 'below'), 6)} gap={46} />}
        {rev.map(({ p: [x, y], t }) => {
          const isB = x === 5 && y === 4;
          const say = x === 0 && y > 0 ? f - ROWS[y - 1].t[0] : -1; // the row's leading 1 lights up when it is read
          return <Num key={`${x}-${y}`} p={G1([x, y])} value={T1[x][y]} s={pop(f, t)} color={T1[x][y] === 0 ? C.red : isB ? C.green : C.primary} hi={isB || (say >= 0 && say < 26)} />;
        })}
      </Stage>
      <Pill x={PX} y={150} color={C.violet}>Another way</Pill>
      <Txt x={PX} y={265} w={840} start={W(0, 'number')} size={56}>Number = ways to get there</Txt>
      {f >= W(1, 'add') && (
        <div style={{ position: 'absolute', left: PX, top: 390, width: 800, height: 110, background: '#fff', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 28px rgba(30,40,80,0.08)', ...fadeUp(f, W(1, 'add')) }}>
          <Tex tex="\text{corner} = \text{left} + \text{below}" size={60} />
        </div>
      )}
      {cur && f < fin && (
        <div style={{ position: 'absolute', left: PX, top: 550, width: 800, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={zero ? '\\text{no street in: } 0' : `${T1[fx - 1][fy]} + ${T1[fx][fy - 1]} = ${T1[fx][fy]}`} size={84} color={zero ? C.red : C.primary} />
        </div>
      )}
      <Eq x={PX + 110} y={550} size={88} color={C.green} end={W(6, 'subtracting')} parts={[['34', fin], ['+ 32', W(5, 'thirty-two')], ['= 66', W(5, 'sixty-six')]]} />
      <Pill x={PX} y={600} start={W(6, 'subtracting')} color={C.violet}>1 corner blocked: subtract</Pill>
      <Pill x={PX} y={710} start={W(6, 'numbering')} color={C.primary}>Many blocked: number them</Pill>
    </>
  );
};

const TG = plane(170, 800, 125);
const TRAPS = [4, 1, 3, 3, 0]; // choice shown in each line

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const S = (i: number) => scene.lines[i].from;
  const k = Math.max(0, range(5).filter((i) => f >= S(i)).pop() ?? 0);
  const bad = TRAPS[k];
  const valAt = [W(0, 'one'), W(1, 'sixty'), S(2), S(2), S(4)][k];
  const zones = k > 0;
  const I = MAIN.inner;
  const X = 990;
  return (
    <>
      <Stage>
        <Board m={TG} full={zones ? 1 : 0} tag={k === 0 ? fadeTo(f, W(0, 'even'), 0, 8) : 0} ghost={k === 0 ? ease(f, W(0, 'even'), 8) : 0} />
        {k === 0 && <Route m={TG} route="RRUURRRUU" color={C.red} progress={ease(f, W(0, 'even'), 45)} />}
        {zones && (
          <>
            <Zone m={TG} a={[0, 0]} b={I} color={C.violet} opacity={1} />
            <Zone m={TG} a={I} b={[5, 4]} color={C.amber} opacity={1} />
            <Route m={TG} route="RUUR" color={C.violet} />
            <Route m={TG} route="RURRU" start={I} color={C.amber} />
            <Ring p={TG(I)} s={1} />
          </>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: 945, top: 130, width: 920, height: 560, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.red}`, borderRadius: 30, boxShadow: '0 8px 28px rgba(30,40,80,0.08)' }} />
      <Txt x={X} y={152} size={68} color={C.red}>Choice {'ABCDE'[bad]}{f >= valAt && <>: {CHOICES[bad]}</>}</Txt>
      {k === 0 && (
        <>
          <Txt x={X} y={290} w={840} start={W(0, 'counts')} size={60}>Counts every route</Txt>
          <Txt x={X} y={400} w={840} start={W(0, 'even')} size={60} color={C.red}>even through the building</Txt>
        </>
      )}
      {k === 1 && (
        <>
          <Txt x={X} y={290} w={840} start={W(1, 'counts')} size={60}>Only the routes through the inner corner</Txt>
          <Eq x={X} y={470} size={68} parts={[['6 \\times 10 = 60', W(1, 'through')]]} />
          <Txt x={X} y={580} start={W(1, 'those')} size={60} color={C.red}>These get taken away!</Txt>
        </>
      )}
      {(k === 2 || k === 3) && (
        <>
          <Txt x={X} y={265} start={W(2, 'found')} end={W(3, 'six')} size={56}>Only 3 ways in?</Txt>
          <Txt x={X} y={265} start={W(3, 'six')} size={56} color={C.violet}>6 different orders!</Txt>
          <Eq x={X} y={355} parts={[['126', W(2, 'took')], ['- 3', W(2, 'three', 1)], ['\\times 10', W(2, 'times')], ['= 96', W(2, 'ten') + 6]]} />
          <svg style={{ position: 'absolute', left: 945, top: 450 }} width={920} height={220}>
            {IN6.map((r, i) => {
              const t = i < 3 ? W(2, 'three') + i * 5 : W(3, 'six') + (i - 3) * 14;
              const mm = plane(50 + i * 144, 180, 50);
              const col = i < 3 ? C.violet : C.green; // green = the 3 that were missed: they are right, not wrong
              return (
                <g key={r} opacity={ease(f, t, 8)}>
                  {allSegs(2, 2).map(([a, b], j) => <path key={j} d={path(mm, [a, b])} stroke="#c9cedb" strokeWidth={5} strokeLinecap="round" />)}
                  <Route m={mm} route={r} color={col} width={11} />
                  <circle cx={mm([0, 0])[0]} cy={mm([0, 0])[1]} r={10} fill={C.ink} />
                  <circle cx={mm([2, 2])[0]} cy={mm([2, 2])[1]} r={10} fill={C.ink} />
                </g>
              );
            })}
          </svg>
        </>
      )}
      {k === 4 && (
        <>
          <Txt x={X} y={290} start={W(4, 'six')} size={60}>6 ways out? <span style={{ opacity: ease(f, W(4, 'ten'), 7), color: '#c77700' }}>There are 10.</span></Txt>
          <Eq x={X} y={410} size={68} parts={[['6 \\times 6 = 36', W(4, 'six')]]} />
          <Eq x={X + 470} y={410} size={68} color={C.green} parts={[['\\text{use }6 \\times 10', W(4, 'ten')]]} />
          <Txt x={X} y={540} start={W(4, 'forgot')} size={60} color={C.red}>Then forgot to subtract!</Txt>
        </>
      )}
      <ChoiceRow x={945} y={725} bad={bad} struck={TRAPS.slice(0, k + 1)} />
    </>
  );
};

const VG = plane(250, 700, 130);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const d = f - W(1, 'turned');
  return (
    <>
      <Stage>
        <Board m={VG} h={4} w={4} b={VAR} pulse={d > 0 && d < 60 ? Math.sin((d / 30) * Math.PI) ** 2 : 0} />
        <Brace a={VG([0, 0])} b={VG([4, 0])} dx={0} dy={36} color={C.primary} label="4" opacity={ease(f, W(0, 'four'), 8)} />
        <Brace a={VG([0, 0])} b={VG([0, 4])} dx={-36} dy={0} color={C.violet} label="4" opacity={ease(f, W(0, 'four', 1), 8)} />
        <Route m={VG} route="RRR" color={C.primary} progress={ease(f, W(1, 'three'), 24)} />
        <Route m={VG} route="UU" start={[3, 0]} color={C.violet} progress={ease(f, W(1, 'two'), 20)} />
        <Ring p={VG([3, 2])} s={pop(f, W(1, 'inner'))} color={C.amber} />
      </Stage>
      <Pill x={PX} y={150} color={C.violet}>Your turn!</Pill>
      <Txt x={PX} y={265} w={840} start={W(0, 'four')} size={56}><span style={{ color: C.primary }}>4 blocks wide</span>{f >= W(0, 'four', 1) && <span style={{ color: C.violet }}>, 4 blocks tall</span>}</Txt>
      <Txt x={PX} y={375} w={840} start={W(1, 'inner')} size={56} color="#c77700">Inner corner:</Txt>
      <Txt x={PX} y={450} w={840} start={W(1, 'three')} size={56}><span style={{ color: C.primary }}>3 rights</span>{f >= W(1, 'two') && <span style={{ color: C.violet }}> + 2 ups</span>}</Txt>
      <Txt x={PX} y={560} w={840} start={W(2, 'same')} size={56}>Only right or up.</Txt>
      <Txt x={PX} y={640} w={840} start={W(2, 'how')} size={54} color={C.primary}>How many routes from A to B?</Txt>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={130} w={1000}>{SHORT_Q}</QCard>
    <Stage><Board m={plane(360, 800, 115)} w={4} h={4} b={VAR} /></Stage>
    <Countdown scene={scene} seconds={5} x={1480} y={500} tick={TICK} />
  </>
);

const VA = plane(210, 800, 140);
const VX = 990;
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const S = (i: number) => scene.lines[i].from;
  const I = VAR.inner;
  const p = ease(f, W(0, 'you'), W(0, 'corner') - W(0, 'you'));
  const full = ease(f, W(2, 'full'), 12) * fadeTo(f, S(5), 0, 8);
  const off = fadeTo(f, S(2), 0, 10);
  const inside = W(0, 'inside');
  const z = (t: number) => ease(f, t, 10) * fadeTo(f, S(5), 0, 8);
  return (
    <>
      <Party x={1590} y={755} start={S(5) + 4} seed={11} left={VX - 20} bottom={830} />
      <Stage>
        <Board m={VA} w={4} h={4} b={VAR} full={full} />
        <Zone m={VA} a={[0, 0]} b={I} color={C.violet} opacity={z(W(3, 'three'))} />
        <Zone m={VA} a={I} b={[4, 4]} color={C.amber} opacity={z(W(3, 'one'))} />
        <Route m={VA} route="RRRUU" color={C.violet} progress={p} opacity={0.55 * off} />
        {([[4, 2], [3, 3]] as Pt[]).map((q, i) => (
          <g key={i} opacity={off}>
            <Arrow m={VA} p={I} q={q} color={C.amber} opacity={ease(f, W(0, 'streets') + i * 6, 8)} gap={14} tail={46} />
            <Cross p={VA([I[0] * 0.45 + q[0] * 0.55, I[1] * 0.45 + q[1] * 0.55])} size={42} opacity={ease(f, inside + i * 8, 6)} />
          </g>
        ))}
        <Ring p={VA(I)} s={pop(f, W(0, 'inner'))} />
        {f < S(2) && <Walker p={along(VA, 'RRRUU', p)} opacity={fadeTo(f, W(1, 'no'), 0, 8)} />}
        <Cross p={VA(I)} size={76} opacity={Math.max(ease(f, W(1, 'no'), 8) * off, ease(f, S(5), 8))} />
      </Stage>
      {f < S(2) ? (
        <>
          <QCard x={VX} y={140} w={880}>{SHORT_Q}</QCard>
          <Txt x={VX} y={360} start={W(0, 'into')} size={56} color={C.green}>Ways in: open</Txt>
          <Txt x={VX} y={450} start={W(0, 'both')} size={56}>2 streets out: {f >= inside && <span style={{ color: C.red }}>✗ both missing</span>}</Txt>
          <Txt x={VX} y={560} start={W(1, 'dead')} size={64} color={C.red}>Dead end!</Txt>
          <Txt x={VX} y={670} start={W(1, 'no')} size={56}>No route to B can use it</Txt>
        </>
      ) : (
        <>
          <Ledger x={VX} start={[S(2) - 14, S(2) - 14]} vals={[['70', W(2, 'seventy')], ['30', W(4, 'thirty')]]} />
          <Eq x={VX} y={335} parts={[['8', W(2, 'eight')], ['\\times 7', W(2, 'seven')], ['\\times 6', W(2, 'six')], ['\\times 5', W(2, 'five')], ['\\div 24', W(2, 'twenty-four')], ['= 70', W(2, 'twenty-four') + 10]]} />
          <Txt x={VX} y={430} start={W(2, 'that\'s')} end={S(3)} size={52} color={C.violet}>8 steps: pick which 4 go up</Txt>
          <Eq x={VX} y={425} size={56} color={C.violet} parts={[['3\\text{ rights}', W(3, 'three')], ['+\\;2\\text{ ups:}', W(3, 'two')], ['10\\text{ ways in}', W(3, 'ten')]]} />
          <Eq x={VX} y={505} size={56} color="#c77700" parts={[['1\\text{ right}', W(3, 'one')], ['+\\;2\\text{ ups:}', W(3, 'two', 1)], ['3\\text{ ways out}', W(3, 'three', 1)]]} />
          <Eq x={VX} y={590} size={64} parts={[['10', W(4, 'ten')], ['\\times 3', W(4, 'three')], ['= 30', W(4, 'thirty')]]} />
          <Total x={VX} y={690} parts={[['70', W(4, 'seventy')], ['- 30', W(4, 'minus')], ['=', W(4, 'is', 1)]]} q={W(4, 'is', 1)} done={S(5)} chimeAt={S(5) + 32} ans="40" />
        </>
      )}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const I = MAIN.inner;
  const sub = W(0, 'subtract');
  return (
    <>
      <Stage>
        <Board m={G1} full={0.6 * ease(f, sub, 12)} />
        <Zone m={G1} a={[0, 0]} b={I} color={C.violet} opacity={ease(f, sub, 10)} />
        <Zone m={G1} a={I} b={[5, 4]} color={C.amber} opacity={ease(f, sub, 10)} />
        <Ring p={G1(I)} s={pop(f, W(0, 'corner'))} />
        <Cross p={G1(I)} size={76} opacity={ease(f, W(0, 'no'), 8)} />
      </Stage>
      <Pill x={PX} y={170} color={C.violet}>The big idea</Pill>
      <Txt x={PX} y={300} w={840} start={W(0, 'find')} size={60}>1. Find the corner no route can use</Txt>
      <Txt x={PX} y={510} w={840} start={sub} size={60}>2. All routes <span style={{ color: C.red }}>− routes through that corner</span></Txt>
      <SignOff start={W(1, 'happy') - 4} text="Happy exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, sol1: Sol1, sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// Thumbnail: the street grid with the grey L, a walker at A, a flag at B. No ring, numbers or choices.
export const Thumb: React.FC = () => {
  const m = plane(115, 560, 98);
  const [bx, by] = m([5, 4]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Find a', <>Way <span style={{ color: C.red }}>By!</span></>]}>
      <svg viewBox="0 0 720 640" style={{ width: '100%', height: '100%' }}>
        <Board m={m} stroke={10} dot={15} labels={60} />
        <Walker p={m([0, 0])} />
        <path d={`M ${bx} ${by} L ${bx} ${by - 100}`} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        <path d={`M ${bx} ${by - 104} L ${bx + 70} ${by - 78} L ${bx} ${by - 52} Z`} fill={C.red} />
      </svg>
    </ThumbFrame>
  );
};
