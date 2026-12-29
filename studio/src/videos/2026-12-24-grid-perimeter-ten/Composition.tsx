import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-grid-perimeter-ten';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const ORG = '#e8730c';
const BLU = C.blue;
const WID = '#0b8f9c'; // the two widths of a rectangle
const HEI = '#c93a94'; // its two heights

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;


type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
// ---------- the grid ----------
type Size = { w: number; h: number; c: string };
/** The four sizes with width + height = 5, always width × height. */
const SZ: Size[] = [{ w: 1, h: 4, c: VIO }, { w: 2, h: 3, c: GRN }, { w: 3, h: 2, c: ORG }, { w: 4, h: 1, c: BLU }];
const VSZ: Size[] = [{ w: 1, h: 3, c: VIO }, { w: 2, h: 2, c: GRN }, { w: 3, h: 1, c: ORG }];
const name = (s: Size) => `${s.w} × ${s.h}`;

/** Cells are `c` px; children are drawn in the grid's own svg (cell coordinates × c). */
const Grid: React.FC<{ x: number; y: number; c: number; cols?: number; rows?: number; start?: number; end?: number; children?: React.ReactNode }> = ({ x, y, c, cols = 5, rows = 4, start = -99, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={cols * c} height={rows * c} style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <rect width={cols * c} height={rows * c} fill="#fff" />
      {range(cols + 1).map((i) => <line key={`v${i}`} x1={i * c} y1={0} x2={i * c} y2={rows * c} stroke={C.ink} strokeWidth={4} strokeLinecap="square" />)}
      {range(rows + 1).map((i) => <line key={`h${i}`} x1={0} y1={i * c} x2={cols * c} y2={i * c} stroke={C.ink} strokeWidth={4} strokeLinecap="square" />)}
      {children}
    </svg>
  );
};

/** A rectangle on grid lines. It cuts in and out (no fade), so shapes shown in turn never blink. */
const Rc: React.FC<{ c: number; x: number; y: number; w: number; h: number; color: string; start?: number; end?: number; dash?: boolean; sw?: number }> = ({ c, x, y, w, h, color, start = -99, end = INF, dash, sw = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <rect x={x * c} y={y * c} width={w * c} height={h * c} fill={color} fillOpacity={0.28} stroke={color} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash ? '16 12' : undefined} />;
};

/** ONE rectangle steps through its spots: along the top row at `across`, then down one row at each `down` (a whole row of spots again).
 *  A dot in the middle of every spot already counted. */
const Slide: React.FC<{ c: number; s: Size; across: number[]; down?: number[]; end?: number }> = ({ c, s, across, down = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f < across[0] || f >= end) return null;
  const a = across.filter((t) => f >= t).length;
  const r = down.filter((t) => f >= t).length;
  return (
    <>
      <Rc c={c} x={a - 1} y={r} w={s.w} h={s.h} color={s.c} />
      {range(r + 1).flatMap((y) => range(a).map((x) => <circle key={`${x}-${y}`} cx={(x + s.w / 2) * c} cy={(y + s.h / 2) * c} r={13} fill={s.c} stroke="#fff" strokeWidth={4} />))}
    </>
  );
};
const every = (t0: number, n: number, step = 18) => range(n).map((k) => t0 + k * step);

/** A small grid with one size in its top left corner; the width edge shows at `tw`, the whole rectangle at `th`. */
const Mini: React.FC<{ x: number; y: number; c: number; s: Size; start?: number; tw?: number; th?: number; end?: number }> = ({ x, y, c, s, start, tw = -99, th = -99, end }) => {
  const f = useCurrentFrame();
  return (
    <Grid x={x} y={y} c={c} start={start} end={end}>
      {f >= tw && f < th && <line x1={0} y1={0} x2={s.w * c} y2={0} stroke={s.c} strokeWidth={14} strokeLinecap="round" />}
      <Rc c={c} x={0} y={0} w={s.w} h={s.h} color={s.c} start={th} />
    </Grid>
  );
};

const Magnifier: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 78 }) => (
  <g transform={`translate(${x} ${y})`}>
    <line x1={r * 0.72} y1={r * 0.72} x2={r * 1.6} y2={r * 1.6} stroke={C.amber} strokeWidth={r * 0.34} strokeLinecap="round" />
    <circle r={r} fill="rgba(60,131,246,0.14)" stroke={C.ink} strokeWidth={r * 0.17} />
    <path d={`M ${-r * 0.55} ${-r * 0.2} A ${r * 0.6} ${r * 0.6} 0 0 1 ${-r * 0.1} ${-r * 0.58}`} fill="none" stroke="#fff" strokeWidth={r * 0.12} strokeLinecap="round" />
  </g>
);

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz = 50, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The figure shows a grid of unit squares, {mk(m1, <><Tex tex="5" size={sz} /> squares wide and <Tex tex="4" size={sz} /> squares tall</>)}. How many {mk(m2, 'rectangles drawn along the grid lines')} have {mk(m3, <>perimeter <Tex tex="10" size={sz} /></>)}?
    </div>
  );
};
const VAL = ['13', '20', '26', '30', '40'];
type Wrong = [number, number, number]; // choice index, from, to
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; wrong?: Wrong[] }> = ({ x, y, size = 52, pulses = [], greenAt = INF, wrong = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const t = pulses[i] === undefined ? -1 : f - pulses[i];
        const p = t > 0 && t < 26 ? Math.sin((Math.PI * t) / 26) : 0;
        const green = i === 3 && f >= greenAt;
        const bad = wrong.some(([k, a, b]) => k === i && f >= a && f < b);
        const bg = green ? OK : bad ? RED : C.card;
        return (
          <div key={i} style={{ position: 'relative', background: bg, color: green || bad ? '#fff' : C.ink, border: `4px solid ${green || bad ? bg : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? 0.8 + 0.2 * pop(f, greenAt) : 1)})` }}>
            <span style={{ color: green || bad ? '#fff' : VIO, marginRight: 10 }}>{'ABCDE'[i]}</span>{v}
            {(green || bad) && ( // on the corner, so the row never changes width
              <div style={{ position: 'absolute', right: -18, top: -32, width: 56, height: 56, boxSizing: 'border-box', borderRadius: 28, border: `4px solid ${bg}`, background: '#fff', color: bg, fontSize: 48, fontWeight: 900, lineHeight: '48px', textAlign: 'center' }}>{green ? '✓' : '✗'}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = 130;
  const t = Math.min(1, f / 140);
  return (
    <>
      <Grid x={635} y={160} c={c}>
        <Magnifier x={c * (0.8 + 3.3 * t)} y={c * (2 - 0.95 * Math.sin(t * Math.PI * 2))} r={95} />
      </Grid>
      <Chip x={960} y={728} center start={wf(scene, 0, 'ten')} color={VIO} size={60}>perimeter 10: how many?</Chip>
    </>
  );
};

// ---------- question ----------
const QG = { x: 140, y: 230, c: 100 };
const Edges: React.FC<{ s5?: number; s4?: number }> = ({ s5 = -99, s4 = -99 }) => (
  <>
    <Label x={QG.x + 250} y={QG.y - 78} start={s5} size={56} color={WID} weight={900}>5</Label>
    <Label x={QG.x - 50} y={QG.y + 166} start={s4} size={56} color={HEI} weight={900}>4</Label>
  </>
);
const Question: SceneComponent = ({ scene }) => (
  <>
    <Grid {...QG} />
    <Edges s5={wf(scene, 1, 'five')} s4={wf(scene, 1, 'four')} />
    <QCard x={740} y={170} w={1120} m1={wf(scene, 1, 'five')} m2={wf(scene, 2, 'rectangles')} m3={wf(scene, 2, 'perimeter')} />
    <ChoiceRow x={740} y={600} pulses={[wf(scene, 3, 'thirteen'), wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty six', 0, -15), wf(scene, 3, 'thirty'), wf(scene, 3, 'forty')]} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = QG.c;
  const w0 = wf(scene, 0, 'distance'), w1 = wf(scene, 0, 'here');
  const p = Math.min(1, Math.max(0, (f - w0) / (w1 - w0 - 4))) * 4;
  const k = Math.min(3, Math.floor(p)), u = p - k;
  const [wx, wy] = [[1 + u, 1], [2, 1 + u], [2 - u, 2], [1, 2 - u]][k];
  const hops: [number, number][] = [[1, 1], [3, 0], [4, 2], [2, 3], [0, 2], [2, 1]];
  const ht = [0, wf(scene, 1, 'sit'), wf(scene, 1, 'anywhere'), wf(scene, 1, 'grid'), wf(scene, 1, 'long'), wf(scene, 1, 'on')];
  const hi = ht.filter((t) => f >= t).length - 1;
  return (
    <>
      <Grid {...QG}>
        <Rc c={c} x={hops[hi][0]} y={hops[hi][1]} w={1} h={1} color={C.amber} start={wf(scene, 0, 'perimeter')} />
        {f >= w0 && f < at(scene, 1) && (
          <>
            <path d={`M ${c} ${c} h ${c} v ${c} h ${-c} z`} pathLength={4} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="4 4" strokeDashoffset={4 - p} />
            <circle cx={wx * c} cy={wy * c} r={18} fill={RED} stroke="#fff" strokeWidth={5} />
          </>
        )}
      </Grid>
      <Edges />
      <QCard x={740} y={170} w={1120} />
      <ChoiceRow x={740} y={600} />
      <Chip x={740} y={735} start={w1 - 4} color={RED} soft size={50}>this square: 4 ✗</Chip>
      <Chip x={1270} y={735} start={wf(scene, 0, 'ten')} color={GRN} size={50}>goal: exactly 10</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={410} size={48} />
    <Grid x={505} y={530} c={70} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the four sizes ----------
const Sizes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const X = 660, Y = 250, RW = 600, RH = 300;
  const g0 = wf(scene, 0, 'going'), gEnd = wf(scene, 0, 'width') - 4;
  const per = 2 * (RW + RH);
  const d = Math.min(1, Math.max(0, (f - g0) / (gEnd - g0))) * per;
  const [px, py] = d < RW ? [d, 0] : d < RW + RH ? [RW, d - RW] : d < 2 * RW + RH ? [2 * RW + RH - d, RH] : [0, per - d];
  const wT = [wf(scene, 0, 'width'), wf(scene, 0, 'twice')], hT = [wf(scene, 0, 'height'), wf(scene, 0, 'twice', 0, 0, 1)];
  const side = (x1: number, y1: number, x2: number, y2: number, t: number, col: string) => f >= t && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={16} strokeLinecap="round" opacity={ease(f, t, 8)} />;
  const sz = [sq(scene, 2, 'one four'), sq(scene, 2, 'two three'), sq(scene, 3, 'three two'), sq(scene, 3, 'four one')];
  const mx = [80, 540, 1000, 1460], mc = 72;
  const t5 = wf(scene, 4, 'five'), t0 = wf(scene, 4, 'no height');
  return (
    <>
      {f < L[2] && (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, L[2] - 7, 7) }}>
          <svg width={RW} height={RH} style={{ position: 'absolute', left: X, top: Y, overflow: 'visible', opacity: ease(f, 0, 10) }}>
            <rect width={RW} height={RH} fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
            {side(0, 0, RW, 0, wT[0], WID)}{side(0, RH, RW, RH, wT[1], WID)}
            {side(RW, 0, RW, RH, hT[0], HEI)}{side(0, 0, 0, RH, hT[1], HEI)}
            {f >= g0 && f < wT[0] && <circle cx={px} cy={py} r={20} fill={RED} stroke="#fff" strokeWidth={5} />}
          </svg>
          <Label x={960} y={Y - 80} start={wT[0]} size={54} color={WID} weight={900}>width</Label>
          <Label x={960} y={Y + RH + 14} start={wT[1]} size={54} color={WID} weight={900}>width</Label>
          <Label x={X + RW + 30} y={Y + 116} center={false} start={hT[0]} size={54} color={HEI} weight={900}>height</Label>
          <Label x={X - 120} y={Y + 116} start={hT[1]} size={54} color={HEI} weight={900}>height</Label>
          <EqSplit x={960} y={700} center size={76} lastColor={GRN} parts={[
            [T`\textcolor{${WID}}{\text{width}}`, wf(scene, 1, 'width')], [T`+\ \textcolor{${HEI}}{\text{height}}`, wf(scene, 1, 'plus')],
            [T`=\ 10 \div 2`, wf(scene, 1, 'half')], [T`=\ 5`, wf(scene, 1, 'five')]]} />
        </div>
      )}
      <EqSplit x={960} y={170} center size={72} parts={[[T`\textcolor{${WID}}{\text{width}} + \textcolor{${HEI}}{\text{height}} = 5`, L[2]]]} />
      {SZ.map((s, i) => (
        <div key={i}>
          <Mini x={mx[i]} y={300} c={mc} s={s} start={L[2] + i * 4} tw={sz[i][0]} th={sz[i][1]} />
          <EqSplit x={mx[i] + 180} y={610} center size={52} color={s.c} parts={[[<span key="w" style={{ color: s.c, fontSize: 52 }}>{s.w} wide</span>, sz[i][0]], [<span key="h" style={{ color: s.c, fontSize: 52 }}>× {s.h} tall</span>, sz[i][1]]]} />
        </div>
      ))}
      <EqSplit x={640} y={735} center size={72} parts={[[<span key="a" style={{ fontSize: 56, color: RED }}>5 wide</span>, t5], [<span key="b" style={{ fontSize: 56, color: RED }}>× 0 tall ✗</span>, t0]]} />
      <Chip x={1280} y={730} center start={wf(scene, 4, 'four')} color={GRN} size={56}>4 sizes</Chip>
    </>
  );
};

// ---------- size rows with their counts (solution 1 and the variant) ----------
/** One row: size chip, "across × down =", and a box that stays empty until the count is said. */
const CountRow: React.FC<{ y: number; x: number; s: Size; start: number; tall?: number; a?: [number, number]; d?: [number, number]; n: [number, number]; from: number; to: number }> = ({ y, x, s, start, tall = -99, a, d, n, from, to }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= from && f < to;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10), whiteSpace: 'nowrap' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 420, height: 88, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${s.c}`, background: on ? s.c : '#fff', color: on ? '#fff' : s.c, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <span>{s.w} wide</span><span style={{ opacity: ease(f, tall, 6) }}>× {s.h} tall</span>
      </div>
      <div style={{ position: 'absolute', left: 460, top: 6, width: 270, textAlign: 'right', color: s.c }}>
        {a && <span style={{ opacity: ease(f, a[1], 6) }}><Tex tex={`${a[0]}`} size={62} color={s.c} /></span>}
        {d && <span style={{ opacity: ease(f, d[1], 6), marginLeft: 14 }}><Tex tex={T`\times\ ${d[0]}\ =`} size={62} color={s.c} /></span>}
      </div>
      <div style={{ position: 'absolute', left: 760, top: 0, width: 130, height: 88, boxSizing: 'border-box', borderRadius: 20, border: `5px ${f >= n[1] ? 'solid' : 'dashed'} ${s.c}`, background: '#fff', color: C.ink, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {f >= n[1] && <span style={{ transform: `scale(${Math.min(1.1, pop(f, n[1]))})` }}>{n[0]}</span>}
      </div>
    </div>
  );
};

const SlideAll: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const c = 110, gx = 130, gy = 210;
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const start = [w(0, 'each'), w(0, 'each', 0) + 5, w(0, 'each') + 10, w(0, 'each') + 15];
  const cx = gx + 275, ly = gy + 440 + 24;
  const acrossLab = (i: number, n: number, d: number, tA: number, tD: number) => (
    <>
      <Label x={cx - 150} y={ly} start={tA} end={L[i + 1] ?? INF} size={54} color={SZ[i - 1].c} weight={900}>{n} across</Label>
      <Label x={cx + 150} y={ly} start={tD} end={L[i + 1] ?? INF} size={54} color={SZ[i - 1].c} weight={900}>{d} down</Label>
    </>
  );
  return (
    <>
      <Grid x={gx} y={gy} c={c}>
        <Slide c={c} s={SZ[0]} across={[L[1], ...every(w(1, 'only'), 4)]} end={L[2]} />
        <Slide c={c} s={SZ[1]} across={[L[2], ...every(w(2, 'four'), 3)]} down={[w(2, 'down')]} end={L[3]} />
        <Slide c={c} s={SZ[2]} across={[L[3], ...every(w(3, 'three', 1), 2)]} down={every(w(3, 'spots', 1), 2)} end={L[4]} />
        <Slide c={c} s={SZ[3]} across={[L[4], w(4, 'two')]} down={every(w(4, 'four', 1), 3)} />
      </Grid>
      <Label x={cx} y={ly} start={w(1, 'sideways')} end={L[2]} size={54} color={VIO} weight={900}>only sideways</Label>
      {acrossLab(2, 4, 2, w(2, 'four'), w(2, 'two', 1))}
      {acrossLab(3, 3, 3, w(3, 'three', 1), w(3, 'three', 2))}
      {acrossLab(4, 2, 4, w(4, 'two'), w(4, 'four', 1))}
      <CountRow x={860} y={210} s={SZ[0]} start={start[0]} n={[5, w(1, 'five')]} from={L[1]} to={L[2]} />
      <CountRow x={860} y={328} s={SZ[1]} start={start[1]} a={[4, w(2, 'four')]} d={[2, w(2, 'two', 1)]} n={[8, w(2, 'eight')]} from={L[2]} to={L[3]} />
      <CountRow x={860} y={446} s={SZ[2]} start={start[2]} a={[3, w(3, 'three', 1)]} d={[3, w(3, 'three', 2)]} n={[9, w(3, 'nine')]} from={L[3]} to={L[4]} />
      <CountRow x={860} y={564} s={SZ[3]} start={start[3]} a={[2, w(4, 'two')]} d={[4, w(4, 'four', 1)]} n={[8, w(4, "that's")]} from={L[4]} to={INF} />
    </>
  );
};

const Num: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 100, children }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} weight={900}>{children}</Label>
);

const Total: SceneComponent = ({ scene }) => {
  const w = sq(scene, 0, 'five eight nine eight makes');
  const pl = [0, 1, 2].map((n) => wf(scene, 0, 'plus', 0, 0, n));
  const mx = [110, 420, 730, 1040], N = [5, 8, 9, 8];
  const t = at(scene, 1);
  return (
    <>
      <Confetti x={1590} y={450} start={t} seed={30} />
      {SZ.map((s, i) => (
        <div key={i}>
          <Mini x={mx[i]} y={190} c={46} s={s} />
          <Num x={mx[i] + 115} y={410} start={w[i]} color={s.c}>{N[i]}</Num>
          {i < 3 && <Num x={mx[i] + 270} y={410} start={pl[i]}>+</Num>}
        </div>
      ))}
      <Num x={1360} y={410} start={w[4]}>=</Num>
      <Badge x={1590} y={470} value="30" start={t} size={260} />
      <ChoiceRow x={455} y={690} size={60} greenAt={t} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: by the top left corner ----------
const FIT = (x: number, y: number) => SZ.map((s) => x + s.w <= 5 && y + s.h <= 4);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const c = 110, gx = 130, gy = 210;
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const top = [w(1, 'four'), ...sq(scene, 2, 'four three two one')];
  const r1 = sq(scene, 4, 'three three two one nine');
  const r2 = sq(scene, 5, 'two two one five');
  const r3 = sq(scene, 5, 'one one two', 'after that gives');
  // corner x, y, how many sizes fit, frame it is said
  const pts: [number, number, number, number][] = [
    ...[4, 4, 3, 2, 1].map((n, x): [number, number, number, number] => [x, 0, n, top[x]]),
    ...[3, 3, 2, 1].map((n, x): [number, number, number, number] => [x, 1, n, r1[x]]),
    ...[2, 2, 1].map((n, x): [number, number, number, number] => [x, 2, n, r2[x]]),
    ...[1, 1].map((n, x): [number, number, number, number] => [x, 3, n, r3[x]]),
  ];
  // the corner being looked at: demo hops in line 0, then each corner a little before its number
  const look: [number, number, number][] = [
    [2, 1, w(0, 'choose')], [1, 2, w(0, 'top')], [3, 1, w(0, 'corner')],
    [0, 0, w(1, 'start')], [1, 0, w(2, 'next')], ...[2, 3, 4].map((x): [number, number, number] => [x, 0, top[x] - 4]),
    [0, 1, w(4, 'line')], ...[1, 2, 3].map((x): [number, number, number] => [x, 1, r1[x] - 4]),
    [0, 2, w(5, 'line')], ...[1, 2].map((x): [number, number, number] => [x, 2, r2[x] - 4]),
    [0, 3, w(5, 'line', 1)], [1, 3, r3[1] - 4],
  ];
  const seen = look.filter(([, , t]) => f >= t);
  const summing = (f >= L[3] && f < L[4]) || f >= L[6];
  const cur = summing || !seen.length ? null : seen[seen.length - 1];
  const fl = every(w(1, 'top') + 1, 4); // the four sizes in turn from the grid's own corner
  const chipsAt = 0;
  const tall = w(4, "won't");
  const sum = (row: number, ns: number[], ts: number[], tot: number) => (
    <EqSplit x={1100} y={gy + row * c - 44} size={64} lastColor={GRN} parts={[...ns.map((n, i): Part => [i ? T`+\ ${n}` : `${n}`, ts[i]]), [T`=\ ${tot}`, ts[ns.length]]]} />
  );
  const s0 = sq(scene, 3, 'four four three two one fourteen');
  const s6 = sq(scene, 6, 'fourteen nine five two thirty');
  return (
    <>
      <Grid x={gx} y={gy} c={c}>
        {cur && f >= L[2] && ( // the room left to the right and below
          <path d={`M ${5 * c} ${cur[1] * c} H ${cur[0] * c} V ${4 * c}`} fill="none" stroke={C.amber} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
        )}
        {SZ.map((s, i) => <Rc key={i} c={c} x={0} y={0} w={s.w} h={s.h} color={s.c} start={fl[i]} end={fl[i + 1] ?? L[2]} />)}
        <Rc c={c} x={0} y={1} w={1} h={4} color={RED} start={tall} end={r1[0]} dash />
        {pts.map(([x, y, n, t]) => f >= t && (
          <g key={`${x}-${y}`} transform={`translate(${x * c} ${y * c}) scale(${Math.min(1.1, pop(f, t))})`}>
            <circle r={38} fill={GRN} stroke="#fff" strokeWidth={5} />
            <text textAnchor="middle" dominantBaseline="central" y={2} fontSize={54} fontWeight={900} fill="#fff">{n}</text>
          </g>
        ))}
        {cur && (() => {
          const has = pts.some(([x, y, , t]) => x === cur[0] && y === cur[1] && f >= t);
          return <circle cx={cur[0] * c} cy={cur[1] * c} r={has ? 46 : 24} fill={has ? 'none' : C.ink} stroke={has ? C.ink : '#fff'} strokeWidth={6} />;
        })()}
      </Grid>
      <Label x={gx + 275} y={gy + 464} start={w(0, 'top')} end={w(4, "won't")} size={52}>● = top left corner</Label>
      {SZ.map((s, i) => {
        const fit = f < L[2] || !cur || FIT(cur[0], cur[1])[i];
        const hot = f >= fl[i] && f < (fl[i + 1] ?? L[2]);
        return f >= chipsAt && (
          <div key={i} style={{ position: 'absolute', left: 780, top: gy - 40 + i * c, width: 240, height: 84, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${fit ? s.c : '#cfd4e2'}`, background: hot ? s.c : '#fff', color: hot ? '#fff' : fit ? s.c : '#aeb5c6', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, chipsAt, 8), whiteSpace: 'nowrap' }}>{name(s)}{fit ? '' : ' ✗'}</div>
        );
      })}
      {sum(0, [4, 4, 3, 2, 1], s0, 14)}
      {sum(1, [3, 3, 2, 1], r1, 9)}
      {sum(2, [2, 2, 1], r2, 5)}
      {sum(3, [1, 1], r3, 2)}
      <EqSplit x={1100} y={632} size={68} lastColor={OK} parts={[[T`14`, s6[0]], [T`+\ 9`, s6[1]], [T`+\ 5`, s6[2]], [T`+\ 2`, s6[3]], [T`=\ 30`, s6[4]]]} />
      <Chip x={1370} y={740} center start={w(7, 'check')} color={VIO} size={52}>new order = a real check</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  // standing pair, then the same two lying down
  const ord = [SZ[0], SZ[1], SZ[3], SZ[2]];
  const mx = [150, 560, 1070, 1480], mc = 56;
  const lie = w(0, 'they');
  const guess = w(1, 'same');
  const g = 78, sx = 330, sy = 330;
  return (
    <>
      <ChoiceRow x={495} y={140} size={52} wrong={[[0, L[0], L[1]], [2, L[1], L[3]], [1, L[3], L[4]], [4, L[4], INF]]} />
      {f < L[3] && ord.map((s, i) => (
        <Mini key={i} x={mx[i]} y={345} c={mc} s={s} start={i < 2 ? 0 : lie} />
      ))}
      <Label x={495} y={268} start={w(0, 'standing')} end={L[3]} size={52}>standing</Label>
      <Label x={1415} y={268} start={w(0, 'lie')} end={L[3]} size={52}>lying down</Label>
      <Num x={mx[0] + 140} y={580} start={w(0, 'five')} end={L[3]} color={VIO} size={76}>5</Num>
      <Num x={mx[1] + 140} y={580} start={w(0, 'eight')} end={L[3]} color={GRN} size={76}>8</Num>
      {[[5, 8, 'eight'], [8, 9, 'nine']].map(([bad, good, gw], i) => {
        const cx = mx[2 + i] + 140;
        const strike = ease(f, w(2, String(gw)), 10);
        return (
          <div key={i}>
            <Num x={cx - 70} y={580} start={guess} end={L[3]} color={RED} size={76}>{bad}{f < w(2, 'counts') && <span style={{ position: 'absolute' }}>?</span>}</Num>
            {strike > 0 && f < L[3] - 7 && <div style={{ position: 'absolute', left: cx - 105, top: 622, width: 70 * strike, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-12deg)' }} />}
            <Num x={cx + 70} y={580} start={w(2, String(gw))} end={L[3]} color={ord[2 + i].c} size={76}>{good}</Num>
          </div>
        );
      })}
      <EqSplit x={960} y={720} center size={76} end={w(1, 'thirteen')} parts={[[T`5`, w(0, 'five')], [T`+\ 8`, w(0, 'eight')], [T`=\ 13`, w(0, 'eight') + 6]]} />
      <EqSplit x={960} y={720} center size={76} end={L[2]} parts={[[T`13`, w(1, 'thirteen')], [T`\times\ 2 = 26`, w(1, 'doubled')]]} />
      <Chip x={960} y={720} center start={w(2, 'wider')} end={L[3]} color={VIO} size={54}>5 wide, but only 4 tall</Chip>
      {/* 20: the little squares */}
      <Grid x={sx} y={sy} c={g + 12} start={L[3]} end={L[4]}>
        {range(20).map((k) => f >= w(3, 'counted') + k * 2 && <rect key={k} x={(k % 5) * (g + 12) + 8} y={Math.floor(k / 5) * (g + 12) + 8} width={g - 4} height={g - 4} fill={C.amber} opacity={0.45} />)}
        <Rc c={g + 12} x={2} y={1} w={1} h={1} color={RED} start={w(3, 'each')} />
      </Grid>
      <Label x={980} y={360} center={false} start={w(3, 'little')} end={L[4]} size={64}>20 little squares</Label>
      <Label x={980} y={480} center={false} start={w(3, 'perimeter')} end={L[4]} size={64} color={RED}>each perimeter: 4, not 10</Label>
      {/* 40 */}
      {SZ.map((s, i) => (
        <div key={i}>
          <Mini x={[150, 583, 1017, 1450][i]} y={300} c={mc} s={s} start={L[4]} />
          <Num x={[150, 583, 1017, 1450][i] + 140} y={540} start={w(4, 'each') + i * 6} color={s.c} size={76}>{[5, 8, 9, 8][i]}</Num>
        </div>
      ))}
      <EqSplit x={960} y={700} center size={70} parts={[[<span key="a" style={{ fontSize: 60 }}>4 sizes,</span>, w(4, 'four')], [<span key="b" style={{ fontSize: 60, color: RED }}>each under 10 spots</span>, w(4, 'fewer')]]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={54}>Your turn!</Chip>
    <Grid x={600} y={270} c={120} cols={6} rows={3} />
    <Label x={960} y={188} start={wf(scene, 0, 'six')} size={60} color={WID} weight={900}>6</Label>
    <Label x={550} y={414} start={wf(scene, 0, 'three')} size={60} color={HEI} weight={900}>3</Label>
    <Chip x={690} y={690} center start={wf(scene, 1, 'eight')} color={VIO} size={56}>perimeter 8</Chip>
    <Chip x={1220} y={690} center start={wf(scene, 1, 'squares')} color={VIO} soft size={56}>squares count too</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.4 }}>
      A grid of unit squares is <Tex tex="6" size={50} /> squares wide and <Tex tex="3" size={50} /> squares tall. How many rectangles drawn along the grid lines have perimeter <Tex tex="8" size={50} />? (Squares count as rectangles.)
    </div>
    <Grid x={380} y={500} c={100} cols={6} rows={3} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const c = 110, gx = 110, gy = 300, cx = gx + 330, ly = gy + 330 + 24;
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const lab = (i: number, a: number, d: number, tA: number, tD: number) => (
    <>
      <Label x={cx - 150} y={ly} start={tA} end={L[i + 1]} size={54} color={VSZ[i - 1].c} weight={900}>{a} across</Label>
      <Label x={cx + 150} y={ly} start={tD} end={L[i + 1]} size={54} color={VSZ[i - 1].c} weight={900}>{d} down</Label>
    </>
  );
  const s = sq(scene, 4, 'six ten twelve makes');
  return (
    <>
      <Confetti x={1560} y={720} start={L[5]} seed={28} />
      {/* plain backing: the confetti stays off the count rows and the sum */}
      <div style={{ position: 'absolute', left: 890, top: 260, width: 910, height: 345, background: C.bg }} />
      <div style={{ position: 'absolute', left: 890, top: 690, width: 560, height: 110, background: C.bg }} />
      <Grid x={gx} y={gy} c={c} cols={6} rows={3}>
        <Slide c={c} s={VSZ[0]} across={[L[1], ...every(w(1, 'tall'), 5)]} end={L[2]} />
        <Slide c={c} s={VSZ[1]} across={[L[2], ...every(w(2, 'five') - 16, 4)]} down={[w(2, 'down')]} end={L[3]} />
        <Slide c={c} s={VSZ[2]} across={[L[3], ...every(w(3, 'four') - 14, 3)]} down={every(w(3, 'spots', 1), 2)} />
      </Grid>
      <EqSplit x={110} y={160} size={68} lastColor={GRN} parts={[[T`\textcolor{${WID}}{\text{width}}`, w(0, 'width')], [T`+\ \textcolor{${HEI}}{\text{height}}`, w(0, 'plus')], [T`=\ 4`, w(0, 'four', 1)]]} />
      {lab(1, 6, 1, w(1, 'six'), w(1, 'one', 1))}
      {lab(2, 5, 2, w(2, 'five'), w(2, 'two', 2))}
      {lab(3, 4, 3, w(3, 'four'), w(3, 'three', 1))}
      <EqSplit x={1420} y={170} center end={L[1]} size={72} parts={[[W('half of 8'), w(0, 'eight')], [W('is 4'), w(0, 'four')]]} />
      <CountRow x={900} y={270} s={VSZ[0]} start={w(0, 'one')} tall={w(1, 'three')} a={[6, w(1, 'six')]} d={[1, w(1, 'one', 1)]} n={[6, w(1, 'six', 1)]} from={L[1]} to={L[2]} />
      <CountRow x={900} y={388} s={VSZ[1]} start={w(0, 'two')} tall={w(2, 'two', 1)} a={[5, w(2, 'five')]} d={[2, w(2, 'two', 2)]} n={[10, w(2, 'ten')]} from={L[2]} to={L[3]} />
      <CountRow x={900} y={506} s={VSZ[2]} start={w(0, 'three')} tall={w(3, 'one')} a={[4, w(3, 'four')]} d={[3, w(3, 'three', 1)]} n={[12, w(3, 'twelve')]} from={L[3]} to={L[4]} />
      <EqSplit x={900} y={690} size={76} parts={[[T`6`, s[0]], [T`+\ 10`, s[1]], [T`+\ 12`, s[2]], [T`=`, s[3]]]} />
      <Badge x={1560} y={730} value="28" start={L[5]} size={210} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <EqSplit x={960} y={170} center size={72} parts={[[T`\text{half the perimeter}`, w(0, 'half')], [T`=`, w(0, 'is')], [T`\textcolor{${WID}}{\text{width}}`, w(0, 'width')], [T`+\ \textcolor{${HEI}}{\text{height}}`, w(0, 'plus')]]} />
      <Mini x={480} y={300} c={76} s={SZ[1]} tw={INF} th={w(0, 'standing')} />
      <Mini x={1060} y={300} c={76} s={SZ[2]} tw={INF} th={w(0, 'lying')} />
      <Label x={670} y={620} start={w(0, 'standing')} size={56} color={GRN} weight={900}>standing</Label>
      <Label x={1250} y={620} start={w(0, 'lying')} size={56} color={ORG} weight={900}>lying</Label>
      <EqSplit x={960} y={712} center size={76} parts={[[T`\text{spots across}`, w(1, 'spots')], [T`\times\ \text{spots down}`, w(1, 'by')]]} />
      <SignOff start={wf(scene, 2, 'and')} text="Keep sliding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sizes': Sizes,
  'sol1-slide': SlideAll,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: the plain grid and a magnifier. No perimeter-10 rectangle, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Spot', 'Them', <span key="u" style={{ color: RED }}>All?</span>]}>
    <div style={{ position: 'relative', width: 600, height: 480 }}>
      <Grid x={0} y={0} c={120}>
        <Magnifier x={270} y={210} r={125} />
      </Grid>
    </div>
  </ThumbFrame>
);

export type { Scene };
