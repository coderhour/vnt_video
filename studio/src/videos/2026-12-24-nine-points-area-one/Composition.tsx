import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nine-points-area-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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

// ---------- grid mapping ----------
const mapG = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + u * p[0], oy + u * p[1]];
const G = mapG(420, 200, 200); // 3×3 board: dots at x 420/620/820, y 200/400/600
const D3: Pt[] = [0, 1, 2].flatMap((y) => [0, 1, 2].map((x): Pt => [x, y]));
const pts = (a: Pt[], m = G) => a.map(m);

// ---------- SVG pieces ----------
type Glow = { pts: Pt[]; start: number; color: string; end?: number };
/** The dots (r 14), optional glow rings. `start` = pop-in frame for the whole set. */
const BoardDots: React.FC<{ map?: (p: Pt) => Pt; dots?: Pt[]; r?: number; glows?: Glow[]; start?: number }> = ({ map = G, dots = D3, r = 14, glows = [], start }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {dots.map((d, i) => {
        const [x, y] = map(d);
        const s = start === undefined ? 1 : pop(f, start + i * 2);
        return <circle key={i} cx={x} cy={y} r={r * Math.min(1, s)} fill="#333" />;
      })}
      {glows.map((g, k) => {
        const o = ease(f, g.start, 8) * (1 - (g.end === undefined ? 0 : ease(f, g.end - 6, 6)));
        return o <= 0 ? null : (
          <g key={k} opacity={o}>
            {g.pts.map((d, i) => {
              const [x, y] = map(d);
              return <circle key={i} cx={x} cy={y} r={30} fill={g.color} fillOpacity={0.2} stroke={g.color} strokeWidth={7} />;
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Thick bar a→b that draws itself on. */
const Bar: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color?: string; width?: number; dur?: number; dashed?: boolean }> = ({ a, b, start, end = INF, color = GRN, width = 12, dur = 12, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '4 20' : undefined} opacity={1 - ease(f, end - 7, 7)} />
  );
};

/** One triangle/box that draws side by side from `start` (grid pts), fading out at `end`. */
const Shape: React.FC<{ g: Pt[]; map?: (p: Pt) => Pt; start: number; end?: number; color: string; width?: number; fill?: string; fo?: number; dashed?: boolean; dur?: number; op?: number }> = ({
  g, map = G, start, end = INF, color, width = 8, fill, fo = 0.18, dashed = false, dur = 16, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <Poly pts={g.map(map)} progress={ease(f, start, dur)} color={color} width={width} fill={fill} fillOpacity={fo} dashed={dashed} opacity={op * (1 - ease(f, end - 7, 7))} />;
};

/** Slide ONE shape through its spots: the newest is bold, earlier ones stay as faint ghosts. `bars` = optional shelf per shape. */
const Spots: React.FC<{ shapes: Pt[][]; starts: number[]; color: string; map?: (p: Pt) => Pt; ends?: number[]; bars?: ([Pt, Pt] | null)[]; barColor?: string; fill?: string; width?: number }> = ({
  shapes, starts, color, map = G, ends = [], bars = [], barColor = GRN, fill, width = 8,
}) => {
  const f = useCurrentFrame();
  let cur = -1;
  starts.forEach((s, i) => { if (f >= s && (ends[i] === undefined || f < ends[i])) cur = i; });
  return (
    <g>
      {shapes.map((sh, i) => {
        if (f < starts[i]) return null;
        const e = ends[i] ?? INF;
        if (f >= e) return null;
        const isCur = i === cur;
        const fade = 1 - ease(f, e - 7, 7);
        const bar = bars[i];
        return (
          <g key={i} opacity={fade}>
            <Poly pts={sh.map(map)} progress={ease(f, starts[i], 14)} color={color} width={isCur ? width : width - 3} fill={fill ?? color} fillOpacity={isCur ? 0.2 : 0.05} opacity={isCur ? 1 : 0.32} />
            {bar && (
              <g opacity={isCur ? 1 : 0.35}>
                <line x1={map(bar[0])[0]} y1={map(bar[0])[1]} x2={map(bar[1])[0]} y2={map(bar[1])[1]} stroke={barColor} strokeWidth={12} strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** A faint gate for a whole SVG group. */
const GW: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <g opacity={ease(f, from, 8) * (1 - ease(f, to - 8, 8))}>{children}</g>;
};

type MiniShape = { g: Pt[]; color: string; dashed?: boolean; op?: number; from?: number };
/** Small 3×3 board (origin ox, oy, unit u) with a few triangles. */
const MiniBoard: React.FC<{ ox: number; oy: number; u: number; shapes?: MiniShape[]; picks?: Pt[]; pickFrom?: number; dots?: Pt[]; dotR?: number; start?: number; end?: number}> = ({
  ox, oy, u, shapes = [], picks = [], pickFrom = 0, dots = D3, dotR = 9, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = mapG(ox, oy, u);
  return (
    <g opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      {dots.map((d, i) => <circle key={i} cx={m(d)[0]} cy={m(d)[1]} r={dotR} fill="#333" />)}
      {picks.map((d, i) => f >= pickFrom && <circle key={`p${i}`} cx={m(d)[0]} cy={m(d)[1]} r={dotR + 6} fill={BLU} fillOpacity={0.25} stroke={BLU} strokeWidth={4} />)}
      {shapes.map((s, i) => (f < (s.from ?? 0) ? null : <Poly key={i} pts={s.g.map(m)} progress={ease(f, s.from ?? 0, 14)} color={s.color} width={6} fill={s.color} fillOpacity={0.18} dashed={s.dashed} opacity={s.op ?? 1} />))}
    </g>
  );
};

/** One small board per triangle; from `barAt` its level side (green) and upright side (violet) turn into shelf bars. */
const Boards: React.FC<{ shapes: Pt[][]; cols: number; ox: number; oy: number; u: number; pitch: number; start: number; step: number; barAt: number; end?: number }> = ({ shapes, cols, ox, oy, u, pitch, start, step, barAt, end = INF }) => (
  <GW from={start} to={end}>
    {shapes.map((g, k) => {
      const x = ox + (k % cols) * pitch, y = oy + Math.floor(k / cols) * pitch;
      const m = mapG(x, y, u);
      const side = (ax: 0 | 1) => g.flatMap((a, i) => g.slice(i + 1).filter((b) => b[ax] === a[ax]).map((b): [Pt, Pt] => [m(a), m(b)]))[0];
      const lv = side(1), up = side(0);
      return (
        <g key={k}>
          <MiniBoard ox={x} oy={y} u={u} dotR={u / 9} start={start + k * step} shapes={[{ g, color: GRN, from: start + k * step }]} />
          <Bar a={lv[0]} b={lv[1]} start={barAt} color={GRN} width={u / 5} />
          <Bar a={up[0]} b={up[1]} start={barAt} color={VIO} width={u / 5} />
        </g>
      );
    })}
  </GW>
);

// ---------- HTML pieces ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; boxed?: string }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, boxed,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: parts.every(([t]) => typeof t === 'string') ? 2 : 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
      ...(boxed ? { border: `6px solid ${boxed}`, borderRadius: 24, padding: '8px 28px', marginLeft: -34, marginTop: -14, background: '#fff' } : {}) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={`{}${t}{}`} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dashed?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, dashed = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `${dashed ? '4px dashed' : '4px solid'} ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and choices ----------
const CARD: React.CSSProperties = { position: 'absolute', top: 130, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36 };
const Half: React.FC<{ size?: number; color?: string }> = ({ size = 56, color = C.ink }) => <Tex tex={T`\dfrac{1}{2}`} size={size} color={color} />;
const QCard: React.FC<{ x: number; w: number; mk?: number }> = ({ x, w, mk = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...CARD, left: x, width: w, ...fadeUp(f, 0, 8) }}>
      The figure shows <b>nine</b> points in a square array, with neighboring points <b>1</b> unit apart. How many triangles with all three corners among these points have{' '}
      {mk >= INF ? <span style={{ whiteSpace: 'nowrap' }}>area exactly <Half size={50} />?</span> : <span style={{ whiteSpace: 'nowrap' }}><Mark on={mk}><span style={{ fontWeight: 700 }}>area exactly <Half size={50} /></span></Mark>?</span>}
    </div>
  );
};

const CHOICES = ['16', '24', '28', '32', '36'];
const ChoiceRow: React.FC<{ x?: number; y?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x = 100, y = 744, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const PINNED: Pt[] = [[0, 0], [1, 0], [0, 1]];
/** Cork board with nine pins and Jonah's triangle (hook only). */
const Cork: React.FC<{ progress: number }> = ({ progress }) => (
  <g>
    <rect x={366} y={132} width={508} height={536} rx={28} fill="#ecd2a8" stroke="#b98a52" strokeWidth={14} />
    <Poly pts={pts(PINNED)} progress={progress} color={BLU} width={10} fill={BLU} fillOpacity={0.3} />
    {D3.map((d, i) => {
      const [x, y] = G(d);
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={22} fill="#e2574c" />
          <circle cx={x - 7} cy={y - 7} r={8} fill="#fff" fillOpacity={0.75} />
        </g>
      );
    })}
  </g>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Cork progress={ease(f, wf(scene, 0, 'pins triangles'), 34)} />
      </Stage>
      <Chip x={1040} y={320} start={wf(scene, 0, 'area one')} color={BLU} soft size={72}><span style={{ padding: '16px 10px' }}>area = <Half size={72} color={BLU} /></span></Chip>
    </>
  );
};

/** "1 unit" brackets: one step across, one step down. */
const UnitMarks: React.FC<{ map?: (p: Pt) => Pt; start: number }> = ({ map = G, start }) => {
  const [x, y] = map([0, 0]), [x1, y1] = map([1, 1]);
  return (
    <GW from={start}>
      <g stroke="#333" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M ${x} ${y - 28} V ${y - 42} H ${x1} V ${y - 28}`} />
        <path d={`M ${x - 28} ${y} H ${x - 42} V ${y1} H ${x - 28}`} />
      </g>
      <g fontFamily="inherit" fontSize={52} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">
        <text x={(x + x1) / 2} y={y - 74}>1</text>
        <text x={x - 72} y={(y + y1) / 2}>1</text>
      </g>
    </GW>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 20);
  const w = (i: number, p: string) => wf(scene, i, p);
  const pulses = [w(2, 'sixteen'), w(2, 'twenty-four'), w(2, 'twenty-eight'), w(2, 'thirty-two'), w(2, 'thirty-six')];
  return (
    <>
      <Stage>
        <BoardDots />
        {k < 1 && <g opacity={1 - k}><Cork progress={1} /></g>}
        <UnitMarks start={w(0, 'one unit')} />
      </Stage>
      <QCard x={1000} w={880} mk={w(1, 'area exactly one over')} />
      <ChoiceRow pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const line = w(0, 'on one line'), tri = w(0, 'triangle'), tilt = w(0, 'tilted ones') - 6;
  return (
    <>
      <Stage>
        <Bar a={G([0, 1])} b={G([2, 1])} start={line} end={tri} color={RED} width={8} />
        <BoardDots glows={[{ pts: [[0, 1], [1, 1], [2, 1]], start: line - 10, color: RED, end: tri }]} />
        <Shape g={[[0, 0], [2, 0], [1, 2]]} start={tri} end={tilt} color={BLU} fill={BLU} dur={18} />
        <Shape g={[[0, 0], [2, 1], [1, 2]]} start={tilt} end={L2} color={BLU} fill={BLU} dur={20} />
      </Stage>
      <QCard x={1000} w={880} />
      <Label x={1060} y={650} center={false} start={line} end={tri} color={RED} weight={900} size={56}>✗ on one line</Label>
      <Label x={1060} y={650} center={false} start={tri} end={tilt} color={OK} weight={900} size={56}>✓ triangle</Label>
      <Label x={1060} y={650} center={false} start={tilt} end={L2} color={BLU} weight={900} size={56}>✓ tilted: still a triangle</Label>
      <EqSplit x={1060} y={630} parts={[[<span key="a">Keep: area =</span>, w(1, 'keep only')], [T`\dfrac{1}{2}`, w(1, 'half')], [<span key="b">square unit</span>, w(1, 'square unit')]]} size={66} />
      <ChoiceRow />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} w={1180} />
    <Stage>
      <MiniBoard ox={530} oy={530} u={90} dotR={11} />
    </Stage>
    <ChoiceRow x={60} y={750} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ----- solution 1 -----
const box = (x: number, y: number, X: number, Y: number): Pt[] => [[x, y], [X, y], [X, Y], [x, Y]];
const SQUARES = [box(0, 0, 1, 1), box(1, 0, 2, 1), box(0, 1, 1, 2), box(1, 1, 2, 2)];
/** The four halves of a box (each leaves out one corner). */
const halves = (b: Pt[]) => b.map((_, i) => b.filter((__, j) => j !== i));

const Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const flashes = [0, 13, 26, 39].map((o) => w(2, 'four', 0, o));
  const H = halves(SQUARES[0]);
  const spots = [w(3, 'holds'), w(3, 'four'), w(3, 'little'), w(3, 'squares')];
  return (
    <>
      <Stage>
        <GW from={L2} to={L4}>
          <Poly pts={pts(SQUARES[0])} progress={ease(f, w(1, 'little'), 24)} color={GRN} width={6} fill={GRN} fillOpacity={0.1} />
          <GW from={w(1, 'diagonal')} to={w(2, 'diagonals')}>
            <Poly pts={pts([[0, 0], [1, 1], [0, 1]])} color={GRN} width={8} fill={GRN} fillOpacity={0.4} />
          </GW>
        </GW>
        <Bar a={G([0, 0])} b={G([1, 1])} start={w(1, 'cut')} end={L4} width={8} />
        <Bar a={G([1, 0])} b={G([0, 1])} start={w(2, 'diagonals')} end={L4} width={8} />
        {H.map((h, i) => {
          const on = f >= flashes[i] && f < (flashes[i + 1] ?? L4);
          return on ? <Poly key={i} pts={pts(h)} color={GRN} width={10} fill={GRN} fillOpacity={0.45} opacity={ease(f, flashes[i], 4)} /> : null;
        })}
        <Spots shapes={SQUARES} starts={spots} color={GRN} />
        {SQUARES.map((s, i) => (
          <g key={i}>
            <Bar a={G(s[0])} b={G(s[2])} start={spots[i] + 8} width={5} />
            <Bar a={G(s[1])} b={G(s[3])} start={spots[i] + 8} width={5} />
          </g>
        ))}
        <BoardDots />
      </Stage>
      <Label x={378} y={268} start={w(1, 'legs one', 1)} end={L3} size={56} color={GRN} weight={900}>1</Label>
      <Label x={520} y={416} start={w(1, 'and one', 1)} end={L3} size={56} color={GRN} weight={900}>1</Label>
      {/* L1 rows */}
      <EqSplit x={1000} y={190} end={L2} parts={[[T`\text{Area} =`, w(0, 'area')], [T`\dfrac{1}{2}`, w(0, 'one over')], [T`\times \text{base}`, w(0, 'times base')], [T`\times \text{height}`, w(0, 'times height')]]} />
      <EqSplit x={1034} y={420} end={L3} boxed={GRN} parts={[[T`\text{base}`, w(0, 'so base', 1)], [T`\times \text{height} =`, w(0, 'times height', 0, 0, 1)], [T`1`, w(0, 'be one', 1)]]} />
      {/* L2 */}
      <Label x={1000} y={130} center={false} start={L2} end={L3} size={60} color={GRN} weight={900}>Family 1: half a square</Label>
      <EqSplit x={1000} y={230} end={L3 + 20} parts={[[T`\dfrac{1}{2} \times`, w(1, 'legs')], [T`1`, w(1, 'legs one', 1)], [T`\times 1`, w(1, 'and one', 1)], [T`= \dfrac{1}{2}`, w(1, 'area one', 1)]]} />
      {/* L3, L4 */}
      <Label x={1000} y={130} center={false} start={w(2, 'two')} end={L4} size={60} weight={900}>2 diagonals</Label>
      <Label x={1000} y={220} center={false} start={w(2, 'four')} end={L4} size={60} weight={900} color={GRN}>4 triangles</Label>
      <Label x={1000} y={170} center={false} start={w(3, 'four')} size={60}>4 little squares</Label>
      <EqSplit x={1000} y={300} lastColor={OK} parts={[[T`4`, w(3, 'four times')], [T`\times 4`, w(3, 'times four')], [T`= 16`, w(3, 'is sixteen', 1)]]} size={84} />
      <Chip x={1000} y={470} start={w(3, 'sixteen')} color={GRN} size={60}>Family 1: 16</Chip>
    </>
  );
};

const BOXES = [box(0, 0, 2, 1), box(0, 1, 2, 2), box(0, 0, 1, 2), box(1, 0, 2, 2)];
const LEAN: Pt[] = [[0, 0], [1, 0], [2, 1]];
/** The four leaning triangles of the first lying box: columns = its two diagonals, rows = its two middle dots. */
const LEANS: Pt[][] = [[[0, 0], [2, 1], [1, 0]], [[2, 0], [0, 1], [1, 0]], [[0, 0], [2, 1], [1, 1]], [[2, 0], [0, 1], [1, 1]]];
const Lean: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const spots = [w(4, 'lying'), w(4, 'boxes'), w(4, 'standing'), w(4, 'boxes', 0, 0, 1)];
  const minis = LEANS.map((_, k) => w(3, 'pick', 0, k * 11));
  const htop = G([2, 0]);
  return (
    <>
      <Stage>
        <GW from={w(0, 'one by two')} to={L5}>
          <Poly pts={pts(BOXES[0])} progress={ease(f, w(0, 'one by two'), 26)} color="#8a91a0" width={6} fill="#8a91a0" fillOpacity={0.1} />
        </GW>
        <Shape g={LEAN} start={w(0, 'leans')} end={L4} color={VIO} fill={VIO} fo={0.3} dur={26} width={8} />
        <Bar a={G([0, 0])} b={G([2, 1])} start={w(0, 'longest side')} end={L3} color={VIO} width={16} dur={22} />
        {/* L2: the long sides */}
        <Bar a={G([0, 0])} b={G([2, 0])} start={w(1, 'long sides')} end={L3} color={AMB} width={9} />
        <Bar a={G([0, 1])} b={G([2, 1])} start={w(1, 'long sides')} end={L3} color={AMB} width={9} />
        {/* L3: base and height */}
        <Bar a={G([0, 0])} b={G([1, 0])} start={w(2, 'base')} end={L4} color={GRN} width={14} />
        <GW from={w(2, 'height')} to={L4}>
          <path d={`M ${G([1, 0])[0]} ${htop[1]} H ${htop[0]}`} stroke={AMB} strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" />
          <path d={`M ${htop[0]} 400 V 200`} stroke={AMB} strokeWidth={9} strokeDasharray="4 18" strokeLinecap="round" />
          <path d={`M ${htop[0] - 30} 200 V 230 H ${htop[0]}`} stroke={AMB} strokeWidth={5} fill="none" />
        </GW>
        {/* L4: both diagonals of the box, both middle dots */}
        <Bar a={G([0, 0])} b={G([2, 1])} start={w(3, 'two')} end={L5} color={VIO} width={10} />
        <Bar a={G([2, 0])} b={G([0, 1])} start={w(3, 'diagonals')} end={L5} color={VIO} width={10} />
        <Spots shapes={BOXES} starts={spots} color={VIO} />
        <BoardDots glows={[
          { pts: [[1, 0]], start: w(1, 'third dot'), color: AMB, end: L3 },
          { pts: [[1, 0], [1, 1]], start: w(3, 'two middle'), color: AMB, end: L5 },
        ]} />
        <GW from={L4} to={L5}>
          {LEANS.map((g, k) => (
            <MiniBoard key={k} ox={1030 + (k % 2) * 420} oy={300 + Math.floor(k / 2) * 230} u={130} dotR={10} dots={D3.filter((d) => d[1] < 2)} start={minis[k]} shapes={[{ g, color: VIO, from: minis[k] }]} />
          ))}
        </GW>
      </Stage>
      <Label x={1000} y={130} center={false} start={w(0, 'leans')} end={L4} size={60} color={VIO} weight={900}>Family 2: leaning</Label>
      <Label x={1000} y={260} center={false} start={w(0, 'one by two')} end={L3} size={56}>box: 1 by 2</Label>
      <Label x={1000} y={350} center={false} start={w(1, 'middle')} end={L3} size={56} color="#b45309" weight={900}>third dot: a middle dot</Label>
      <Label x={520} y={118} start={w(2, 'base one', 1)} end={L4} size={56} color={GRN} weight={900}>1</Label>
      <Label x={852} y={266} center={false} start={w(2, 'height one', 1)} end={L4} size={56} color="#b45309" weight={900}>1</Label>
      <EqSplit x={1000} y={260} end={L4 + 20} parts={[[T`\dfrac{1}{2}`, w(2, 'one over')], [T`\times 1`, w(2, 'times one')], [T`\times 1`, w(2, 'times one', 0, 0, 1)], [T`= \dfrac{1}{2}`, w(2, 'is one over', 1)]]} size={72} />
      <EqSplit x={1000} y={130} end={L5 + 20} lastColor={OK} parts={[[T`2`, w(3, 'two times')], [T`\times 2`, w(3, 'times two')], [T`= 4`, w(3, 'four')]]} size={84} />
      <Label x={1000} y={130} center={false} start={w(4, 'two')} size={60}>2 lying boxes</Label>
      <Label x={1000} y={210} center={false} start={w(4, 'two', 0, 0, 1)} size={60}>2 standing boxes</Label>
      <EqSplit x={1000} y={320} lastColor={OK} parts={[[T`4`, w(4, 'four times')], [T`\times 4`, w(4, 'times four')], [T`= 16`, w(4, 'is sixteen', 1)]]} size={84} />
      <Chip x={1000} y={480} start={w(4, 'sixteen')} color={VIO} size={60}>Family 2: 16</Chip>
    </>
  );
};

const Pillw: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => (
  <span style={{ background: c, color: '#fff', borderRadius: 999, padding: '2px 44px', fontSize: 100, fontWeight: 900 }}>{children}</span>
);
const Total: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const win = w(1, 'thirty-two');
  return (
    <>
      <EqSplit x={960} y={250} center size={90} parts={[
        [<Pillw key="a" c={GRN}>16</Pillw>, w(0, 'sixteen')],
        [<span key="p" style={{ fontSize: 100 }}>+</span>, w(0, 'plus')],
        [<Pillw key="b" c={VIO}>16</Pillw>, w(0, 'sixteen', 1)],
      ]} />
      <EqSplit x={960} y={430} center size={130} parts={[[T`= 32`, win]]} lastColor={OK} />
      <ChoiceRow greenAt={win} />
      <Confetti x={1500} y={430} start={win} seed={32} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ----- solution 2 -----
const NoShelf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const c1 = w(3, 'one'), c2 = w(3, 'one', 0, 0, 1), c3 = w(3, 'one over'); // corner areas as spoken
  const SAMPLE: Pt[] = [[0, 0], [2, 0], [0, 1]];
  const PERMS: [number, number, number][] = [[0, 1, 2], [2, 1, 0], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1]];
  const cell = (k: number) => ({ ox: 1010 + (k % 3) * 270, oy: 220 + Math.floor(k / 3) * 250 });
  const drawn = w(2, 'diagonals', 0, 18);
  const t6 = w(2, 'six');
  const BOX = [[0, 0], [2, 0], [2, 2], [0, 2]] as Pt[];
  return (
    <>
      <Stage>
        {/* L1: shelf bars on a sample triangle */}
        <GW from={0} to={L2}>
          <Poly pts={pts(SAMPLE)} color={BLU} width={6} fill={BLU} fillOpacity={0.12} progress={ease(f, w(0, 'miss'), 20)} />
        </GW>
        <Bar a={G([0, 0])} b={G([2, 0])} start={w(0, 'level')} end={L2} width={12} />
        <Bar a={G([0, 0])} b={G([0, 1])} start={w(0, 'upright')} end={L2} width={12} />
        {/* L2: one dot per row and column */}
        <GW from={L2} to={L3}>
          {[0, 1, 2].map((r) => (
            <rect key={`r${r}`} x={340} y={200 + 200 * r - 60} width={580} height={120} rx={20} fill={BLU} fillOpacity={0.12 * ease(f, w(1, 'rows') + r * 6, 8)} />
          ))}
          {[0, 1, 2].map((c) => (
            <rect key={`c${c}`} x={420 + 200 * c - 60} y={120} width={120} height={560} rx={20} fill={VIO} fillOpacity={0.12 * ease(f, w(1, 'different columns') + c * 3, 8)} />
          ))}
        </GW>
        <BoardDots glows={[{ pts: [[0, 0], [1, 2], [2, 1]], start: w(1, 'three dots'), color: BLU, end: L3 }]} />
        {/* L4: big no-shelf triangle in the 2×2 box */}
        <GW from={L4}>
          <Poly pts={pts(BOX)} color="#8a91a0" width={6} progress={ease(f, w(3, 'two by two'), 20)} />
          <Poly pts={pts([[0, 0], [0, 2], [1, 2]])} color="#8a91a0" fill="#8a91a0" fillOpacity={0.3} width={4} progress={ease(f, c1, 16)} />
          <Poly pts={pts([[0, 0], [2, 0], [2, 1]])} color="#8a91a0" fill="#8a91a0" fillOpacity={0.3} width={4} progress={ease(f, c2, 16)} />
          <Poly pts={pts([[1, 2], [2, 2], [2, 1]])} color="#8a91a0" fill="#8a91a0" fillOpacity={0.3} width={4} progress={ease(f, c3, 16)} />
          <Poly pts={pts([[0, 0], [1, 2], [2, 1]])} color={RED} fill={RED} fillOpacity={0.12} width={9} progress={ease(f, w(3, 'each'), 24)} />
        </GW>
        <GW from={L3} to={L5}>
          {PERMS.map((p, k) => {
            const { ox, oy } = cell(k);
            const dd: Pt[] = p.map((c, r): Pt => [c, r]);
            const diag = k < 2;
            return (
              <MiniBoard key={k} ox={ox} oy={oy} u={70} dotR={7} start={t6 + k * 5} picks={dd} pickFrom={t6 + k * 5}
                shapes={diag ? [] : [{ g: dd, color: BLU, from: drawn + (k - 2) * 5 }]} />
            );
          })}
        </GW>
      </Stage>
      <Label x={620} y={128} start={w(0, 'shelf')} end={L2} size={56} color={GRN} weight={900}>shelf</Label>
      <Chip x={1000} y={330} start={w(0, 'does every')} end={L2} color={VIO} soft size={56}>Every triangle?</Chip>
      <Label x={1000} y={200} center={false} start={w(1, 'three')} end={L3} size={60} weight={900}>3 dots</Label>
      <Label x={1000} y={290} center={false} start={w(1, 'rows')} end={L3} size={56} color={BLU}>different rows</Label>
      <Label x={1000} y={370} center={false} start={w(1, 'different columns')} end={L3} size={56} color={VIO}>different columns</Label>
      <EqSplit x={1010} y={116} end={L5} size={60} parts={[[T`3 \times 2 \times 1 = 6`, t6], [<span key="w">ways</span>, t6]]} />
      {[0, 1].map((k) => (
        <Label key={k} x={cell(k).ox + 105} y={cell(k).oy + 160} start={w(2, 'straight') + k * 6} end={L5} size={48} color={RED} weight={900}>flat ✗</Label>
      ))}
      <Chip x={1010} y={690} start={w(2, 'four')} end={L5} color={BLU} soft size={52}>4 triangles</Chip>
      <EqSplit x={1000} y={200} parts={[[T`1 + 1 + \dfrac{1}{2} ={}`, w(4, 'corners')], [T`\dfrac{5}{2}`, w(4, 'five')]]} />
      <EqSplit x={1000} y={420} lastColor={RED} parts={[[T`4`, w(4, 'four')], [T`{}- \dfrac{5}{2} ={}`, w(4, 'so')], [T`\dfrac{3}{2}`, w(4, 'three over')]]} />
      <Label x={487} y={410} start={c1} size={56} center weight={900} color="#5b6270">1</Label>
      <Label x={702} y={226} start={c2} size={56} center weight={900} color="#5b6270">1</Label>
      <div style={{ position: 'absolute', left: 836, top: 440, opacity: ease(f, c3, 8) }}><Tex tex={T`\dfrac{1}{2}`} size={56} color="#5b6270" /></div>
    </>
  );
};

/** A shelf one step long, from dot (x, y) to (x + 1, y); stops at the dots so that two in a row read as two. */
const step = (x: number, y: number, m = G): [Pt, Pt] => [m([x + 0.18, y]), m([x + 0.82, y])];
const row = (y: number, n = 3): Pt[] => Array.from({ length: n }, (_, x): Pt => [x, y]);

const Level: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const tops = [0, 1].flatMap((s) => row(1).map((t): Pt[] => [[s, 0], [s + 1, 0], t]));
  const t3 = w(3, 'three dots');
  const topS = tops.map((_, i) => t3 + i * 14);
  const mid = w(4, 'middle');
  const line = (y: number, name: string, a: number) => <Label x={1000} y={y} center={false} start={a} size={56} weight={900} color={GRN}>{name}</Label>;
  return (
    <>
      <Stage>
        <Shape g={[[0, 0], [1, 2], [2, 1]]} start={0} end={w(0, "let's")} dur={1} color={RED} fill={RED} />
        {/* L2: a shelf of 2 would need a dot halfway between the rows */}
        <Bar a={G([0, 0])} b={G([2, 0])} start={w(1, 'shelf')} end={L3} />
        <GW from={w(1, 'height')} to={L3}>
          <path d="M 520 200 V 300" stroke={AMB} strokeWidth={9} strokeDasharray="4 18" strokeLinecap="round" />
          <circle cx={520} cy={300} r={16} fill="#fff" stroke={AMB} strokeWidth={6} strokeDasharray="8 8" />
        </GW>
        <GW from={w(1, 'but rows')} to={L3}><XMark at={[520, 300]} size={52} opacity={1} /></GW>
        <GW from={w(1, 'whole unit')} to={L3}>
          <path d="M 392 200 H 378 V 400 H 392" stroke="#333" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </GW>
        {/* L3 */}
        <Bar a={G([0, 0])} b={G([1, 0])} start={w(2, 'one step')} end={w(3, 'two')} />
        {/* L4: two shelves on the top row, three dots below each */}
        <Spots shapes={tops} starts={topS} ends={[...[0, 1, 2].map(() => topS[3]), ...[0, 1, 2].map(() => L5)]} color={BLU} width={7} />
        {[0, 1].map((s) => <Bar key={s} a={step(s, 0)[0]} b={step(s, 0)[1]} start={w(3, s ? 'such' : 'two')} end={L5} />)}
        {/* L5: bottom row, then middle row */}
        {[0, 1].map((s) => <Bar key={s} a={step(s, 2)[0]} b={step(s, 2)[1]} start={w(4, 'bottom') + s * 6} end={mid} />)}
        {[0, 1].map((s) => <Bar key={s} a={step(s, 1)[0]} b={step(s, 1)[1]} start={mid + s * 6} />)}
        <BoardDots glows={[
          { pts: row(1), start: w(2, 'third dot'), color: BLU, end: L4 },
          { pts: row(1), start: t3, color: BLU, end: L5 },
          { pts: row(1), start: w(4, 'six more'), color: BLU, end: mid },
          { pts: row(0), start: w(4, 'three dots'), color: BLU },
          { pts: row(2), start: w(4, 'three below'), color: BLU },
        ]} />
      </Stage>
      <EqSplit x={1000} y={130} end={w(0, "let's")} color={RED} parts={[[T`\dfrac{3}{2} > \dfrac{1}{2}`, 0]]} size={80} />
      <Chip x={1000} y={400} start={w(0, 'every winner')} end={L2} color={GRN} soft size={56}>every winner has a shelf</Chip>
      <Label x={1000} y={130} center={false} start={w(0, 'level shelves')} size={66} weight={900} color={GRN}>Level shelves</Label>
      <Label x={620} y={118} start={w(1, 'two')} end={L3} size={56} color={GRN} weight={900}>2</Label>
      <Label x={344} y={266} start={w(1, 'whole unit')} end={L3} size={56} weight={900}>1</Label>
      <EqSplit x={1000} y={240} end={L3} size={72} parts={[[<span key="s">shelf 2</span>, w(1, 'shelf of two')], [T`\rightarrow`, w(1, 'height')], [<span key="h">height</span>, w(1, 'height')], [T`\dfrac{1}{2}`, w(1, 'one over')], [<span key="x" style={{ color: RED, fontSize: 72 }}>✗</span>, w(1, 'but rows')]]} />
      <Label x={1000} y={450} center={false} start={w(1, 'rows are')} end={L3} size={56}>rows are 1 unit apart</Label>
      <Label x={520} y={118} start={w(2, 'one step')} end={w(3, 'two')} size={56} color={GRN} weight={900}>1</Label>
      <Chip x={1000} y={260} start={w(2, 'one step')} end={w(3, 'top row')} color={GRN} soft size={56}>shelf 1</Chip>
      <Chip x={1000} y={370} start={w(2, 'neighboring')} end={w(3, 'top row')} color={BLU} soft size={56}>height 1</Chip>
      {line(260, 'top row:', w(3, 'top row'))}
      <EqSplit x={1360} y={248} lastColor={OK} size={68} parts={[[T`2`, w(3, 'two times')], [T`\times 3`, w(3, 'times three')], [T`= 6`, w(3, 'is six', 1)]]} />
      {line(370, 'bottom row:', w(4, 'bottom'))}
      <EqSplit x={1360} y={358} lastColor={OK} size={68} parts={[[T`6`, w(4, 'six more')]]} />
      {line(480, 'middle row:', mid)}
      <EqSplit x={1360} y={468} lastColor={OK} size={68} parts={[[T`2`, w(4, 'two times')], [T`\times 6`, w(4, 'times six')], [T`= 12`, w(4, 'is twelve', 1)]]} />
    </>
  );
};

const FAM1 = SQUARES.flatMap(halves);
const FAMS: [Pt[], string][] = [[PINNED, GRN], [[[0, 2], [1, 2], [2, 1]], VIO]];
const Upright: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5);
  const rot = ease(f, w(0, 'turn'), 40) * 90;
  const up = w(0, 'upright');
  const win = w(3, 'thirty-two');
  return (
    <>
      <Stage>
        <GW to={L2}>
          <g transform={`rotate(${rot} 620 400)`}>
            <Poly pts={pts(LEAN)} color={BLU} width={8} fill={BLU} fillOpacity={0.14} />
            <Bar a={G([0, 0])} b={G([1, 0])} start={-20} end={up} width={14} />
            <Bar a={G([0, 0])} b={G([1, 0])} start={up - 7} width={14} dur={7} color={VIO} />
            <BoardDots />
          </g>
        </GW>
        <Boards shapes={FAM1} cols={4} ox={360} oy={150} u={50} pitch={150} start={L2} step={3} barAt={w(1, 'both')} end={L5} />
        <GW from={L5}>
          <BoardDots />
          {FAMS.map(([g, c], i) => <Shape key={i} g={g} start={w(4, 'two', 0, i * 10)} color={c} fill={c} />)}
        </GW>
      </Stage>
      <Label x={1000} y={130} center={false} start={0} end={L3} size={56} color={GRN} weight={900}>level</Label>
      <EqSplit x={1000} y={190} end={L3} lastColor={OK} parts={[[T`6 + 6 + 12 =`, 0], [T`24`, w(0, 'twenty-four')]]} size={72} />
      <Label x={1000} y={300} center={false} start={up} end={L3} size={56} color={VIO} weight={900}>upright</Label>
      <EqSplit x={1000} y={360} end={L3} lastColor={OK} parts={[[T`24`, w(0, 'twenty-four', 0, 0, 1)]]} size={72} />
      <Chip x={1000} y={480} start={w(1, 'sixteen')} end={L3} color={GRN} size={56}>16 right triangles</Chip>
      <Label x={1000} y={585} center={false} start={w(1, 'both')} end={L3} size={56} weight={900}><span style={{ color: GRN }}>level</span> and <span style={{ color: VIO }}>upright</span></Label>
      <Label x={1000} y={660} center={false} start={w(1, 'counted')} end={L3} size={56} weight={900} color={RED}>counted twice</Label>
      <EqSplit x={1000} y={240} end={L6} lastColor={OK} size={84} parts={[
        [T`24`, w(2, 'twenty-four')],
        [T`+ 24`, w(2, 'twenty-four', 0, 0, 1)],
        [T`- 16`, w(2, 'sixteen')],
        [T`= 32`, win],
      ]} />
      <ChoiceRow greenAt={win} />
      <Chime start={lineEnd(scene, 3)} />
      <Chip x={1000} y={420} start={w(4, 'two')} end={L6} color={GRN} size={60}>16</Chip>
      <Label x={1165} y={420} center={false} start={w(4, 'families')} end={L6} size={68} weight={900}>+</Label>
      <Chip x={1240} y={420} start={w(4, 'families')} end={L6} color={VIO} size={60}>16</Chip>
      <Label x={1420} y={420} center={false} start={w(4, 'nothing')} end={L6} size={68} weight={900} color={OK}>✓</Label>
      <Chip x={1000} y={200} start={L6} color={GRN} soft size={56}>Families</Chip>
      <Chip x={1380} y={200} start={w(5, 'pick shelves')} color={VIO} size={56}>Shelves ✓</Chip>
      <Label x={1000} y={340} center={false} start={w(5, 'too many')} size={56} weight={900} color={VIO}>too many shapes to list</Label>
    </>
  );
};

// ----- traps -----
const HALF1 = PINNED, LEAN2 = FAMS[1][0];
const UPR: Pt[] = [[0, 0], [0, 1], [1, 2]];
const NOSHELF: Pt[][] = [[[0, 0], [2, 1], [1, 2]], [[1, 0], [0, 1], [2, 2]], [[1, 0], [2, 1], [0, 2]], [[2, 0], [0, 1], [1, 2]]];

const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const S = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const X = 700;
  const M = mapG(250, 230, 150);
  const head = (k: number, letter: string, val: string, a: number) => (
    <Label x={X} y={150} center={false} start={a} end={S[k + 1]} size={110} weight={900} color={RED}>{letter}&nbsp;&nbsp;{val}</Label>
  );
  const chip = (k: number, dx: number, a: number, color: string, text: string, off = false) => (
    <Chip x={X + dx} y={330} start={a} end={S[k + 1]} color={color} soft={off} dashed={off} size={50}>{text}</Chip>
  );
  return (
    <>
      <Card x={120} y={130} w={1680} h={570} start={0} end={S[4]} />
      <Stage>
        <MiniBoard ox={250} oy={230} u={150} end={S[1]} shapes={[{ g: HALF1, color: GRN, from: w(0, 'triangles') }, { g: LEAN2, color: VIO, dashed: true, op: 0.6, from: w(0, 'inside') }]} />
        <MiniBoard ox={250} oy={230} u={150} start={S[1]} end={S[2]} shapes={[{ g: LEAN2, color: GRN, from: w(1, 'level') }, { g: UPR, color: VIO, dashed: true, op: 0.6, from: w(1, 'forgets') }]} />
        <Bar a={M([0, 2])} b={M([1, 2])} start={w(1, 'level')} end={S[2]} />
        <Bar a={M([0, 0])} b={M([0, 1])} start={w(1, 'upright')} end={S[2]} color={VIO} />
        <MiniBoard ox={250} oy={230} u={150} start={S[2]} end={S[3]} shapes={[{ g: BOXES[2], color: VIO, from: w(2, 'standing') }, { g: BOXES[3], color: RED, dashed: true, from: w(2, 'skipped') }]} />
        <MiniBoard ox={250} oy={230} u={150} start={S[3]} end={S[4]} shapes={[{ g: NOSHELF[0], color: RED, from: w(3, 'four') }]} />
        {NOSHELF.map((t, k) => (
          <MiniBoard key={k} ox={230 + k * 420} oy={250} u={110} dotR={9} start={S[4] + k * 6} shapes={[{ g: t, color: RED, from: S[4] + k * 6 }]} />
        ))}
      </Stage>
      {head(0, 'A', '16', w(0, 'sixteen'))}
      {chip(0, 0, w(0, 'only'), GRN, 'family 1: 16')}
      {chip(0, 390, w(0, 'inside'), VIO, 'family 2: left out', true)}
      {head(1, 'B', '24', w(1, 'twenty-four'))}
      {chip(1, 0, w(1, 'level'), GRN, 'level: 24')}
      {chip(1, 330, w(1, 'forgets'), VIO, 'upright: forgotten', true)}
      {head(2, 'C', '28', w(2, 'twenty-eight'))}
      {chip(2, 0, w(2, 'skipped'), RED, '1 standing box skipped (4 triangles)', true)}
      <EqSplit x={X} y={460} end={S[3]} lastColor={RED} size={72} parts={[[T`32 - 4`, w(2, 'skipped')], [T`= 28`, w(2, 'of the')]]} />
      {head(3, 'E', '36', w(3, 'thirty-six'))}
      {chip(3, 0, w(3, 'four'), RED, '4 with no shelf added', true)}
      <EqSplit x={X} y={460} end={S[4]} lastColor={RED} size={72} parts={[[T`32`, w(3, 'added')], [T`+ 4`, w(3, 'four')], [T`= 36`, w(3, 'triangles')]]} />
      <Label x={960} y={140} start={S[4]} size={60} weight={900} color={RED}>The four with no shelf</Label>
      {NOSHELF.map((_, k) => <EqSplit key={k} x={340 + k * 420} y={530} center color={RED} size={72} parts={[[T`\dfrac{3}{2}`, w(4, 'three over') + k * 5]]} />)}
      <ChoiceRow greenAt={0} />
    </>
  );
};

// ----- variant -----
const GV = mapG(180, 300, 170); // 2×5 board: x 180…860, y 300/470
const D10: Pt[] = [...row(0, 5), ...row(1, 5)];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string) => wf(scene, 0, p);
  const tok = (t: number, c: React.ReactNode) => <b style={{ opacity: ease(f, t, 6) }}>{c}</b>;
  return (
    <>
      <Stage>
        <BoardDots map={GV} dots={D10} start={0} />
        <UnitMarks map={GV} start={w('one unit')} />
      </Stage>
      <div style={{ ...CARD, left: 1000, width: 880, ...fadeUp(f, 0, 8) }}>
        {tok(w('two rows'), 2)} rows of {tok(w('five'), 5)} dots, {tok(w('one unit'), 1)} unit apart. How many triangles with all three corners on the dots have <span style={{ whiteSpace: 'nowrap' }}>area exactly {tok(w('one over'), <Half size={50} />)}?</span>
      </div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ ...CARD, left: 60, width: 1180 }}>
      <b>2</b> rows of <b>5</b> dots, <b>1</b> unit apart. How many triangles with all three corners on the dots have <span style={{ whiteSpace: 'nowrap' }}>area exactly <Half size={50} />?</span>
    </div>
    <Stage>
      <MiniBoard ox={310} oy={510} u={170} dotR={14} dots={D10} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const FIRST: Pt[] = [[0, 0], [2, 0], [3, 1]];
  const s4 = w(3, 'four such'); // the shelf-1 picture stays until the four shelves come
  const each = w(3, 'each shelf');
  const four = [0, 1, 2, 3].map((k) => w(3, 'four such', 0, k * 12));
  const five = row(1, 5).map((_, k) => w(3, 'each shelf', 0, 10 + k * 7));
  const win = w(5, 'forty');
  return (
    <>
      <Stage>
        <Shape g={FIRST} map={GV} start={w(0, 'triangle')} end={L3} color={BLU} fill={BLU} dur={22} />
        <Bar a={GV([0, 0])} b={GV([2, 0])} start={w(1, 'level shelf')} end={L3} />
        {/* L3: height 1, shelf 1 */}
        <Shape g={[[0, 0], [1, 0], [3, 1]]} map={GV} start={w(2, 'shelf')} end={s4} color={BLU} fill={BLU} />
        <Bar a={GV([4, 0])} b={GV([4, 1])} start={w(2, 'height')} end={s4} color={AMB} width={9} />
        <Bar a={GV([0, 0])} b={GV([1, 0])} start={w(2, 'one step')} end={s4} />
        {/* L4: four shelves in the top row, then five dots across from one of them */}
        <Spots shapes={row(1, 5).map((t): Pt[] => [[1, 0], [2, 0], t])} starts={five} ends={five.map(() => L5)} map={GV} color={BLU} width={7} />
        {four.map((s, k) => <Bar key={k} a={step(k, 0, GV)[0]} b={step(k, 0, GV)[1]} start={s} end={k === 1 ? L5 : each} />)}
        {/* L5: the shelves of both rows */}
        {[0, 1].flatMap((y) => [0, 1, 2, 3].map((k) => <Bar key={`${y}${k}`} a={step(k, y, GV)[0]} b={step(k, y, GV)[1]} start={w(4, 'two rows') + y * 6} />))}
        <BoardDots map={GV} dots={D10} glows={[
          { pts: [[0, 0], [2, 0]], start: w(0, 'two dots'), color: BLU, end: at(scene, 1) },
          { pts: [[3, 1]], start: w(0, 'one in'), color: BLU, end: at(scene, 1) },
          { pts: row(1, 5), start: five[0], color: BLU, end: L5 },
        ]} />
      </Stage>
      <Label x={1000} y={266} center={false} start={w(0, 'two dots')} end={at(scene, 1)} size={60} weight={900}>2 dots in one row</Label>
      <Label x={1000} y={436} center={false} start={w(0, 'one in')} end={at(scene, 1)} size={60} weight={900}>1 in the other</Label>
      <Chip x={1000} y={200} start={w(1, 'exactly one')} end={L3} color={GRN} soft size={56}>exactly one level shelf</Chip>
      <Label x={1000} y={330} center={false} start={w(1, 'missed')} end={L3} size={56}>nothing missed ✓</Label>
      <Label x={1000} y={420} center={false} start={w(1, 'counted twice')} end={L3} size={56}>nothing counted twice ✓</Label>
      <Label x={896} y={352} center={false} start={w(2, 'is one', 1)} end={s4} size={56} weight={900} color="#b45309">1</Label>
      <Label x={265} y={218} start={w(2, 'one step')} end={s4} size={56} weight={900} color={GRN}>1</Label>
      <Label x={1000} y={266} center={false} start={w(2, 'height')} end={s4} size={60} weight={900} color="#b45309">height 1</Label>
      <Label x={1000} y={436} center={false} start={w(2, 'one step')} end={s4} size={60} weight={900} color={GRN}>shelf 1</Label>
      <Label x={1000} y={200} center={false} start={w(3, 'four such')} size={60} weight={900} color={GRN}>4 shelves in each row</Label>
      <Label x={1000} y={290} center={false} start={w(3, 'five dots')} size={60} weight={900} color={BLU}>5 dots across from each</Label>
      <EqSplit x={1000} y={420} lastColor={OK} size={96} parts={[[T`2`, w(4, 'two rows')], [T`\times 4`, w(4, 'four')], [T`\times 5`, w(4, 'five')], [T`= 40`, win]]} />
      <Confetti x={1420} y={680} start={win} seed={40} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const w = (p: string, sk = 0) => wf(scene, 0, p, sk);
  return (
    <>
      <EqSplit x={960} y={220} center size={80} parts={[
        [T`\text{Area } \dfrac{1}{2}`, w('area')],
        [T`\;\rightarrow\;`, w('means')],
        [T`\text{base} \times \text{height} =`, w('base')],
        [T`1`, w('is one', 1)],
      ]} />
      <Label x={960} y={450} start={w('sort by')} size={68} weight={900}>Sort <span style={{ color: GRN }}>by shape</span> or <span style={{ color: VIO }}>by shelf</span></Label>
      <SignOff start={at(scene, 1, 0.1)} text="Try a leaning triangle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-squares': Squares,
  'sol1-lean': Lean,
  'sol1-total': Total,
  'sol2-noshelf': NoShelf,
  'sol2-level': Level,
  'sol2-upright': Upright,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`, poster.jpg): the nine dots under a magnifying glass. No triangle, no shaded square, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Tiny', 'Triangle', <span key="t" style={{ color: RED }}>Hunt</span>]}>
    <svg width={640} height={640} viewBox="340 110 640 640">
      {D3.map((d, i) => <circle key={i} cx={G(d)[0]} cy={G(d)[1]} r={26} fill="#333" />)}
      <line x1={688} y1={556} x2={750} y2={697} stroke="#5b6270" strokeWidth={46} strokeLinecap="round" />
      <circle cx={620} cy={400} r={150} fill={BLU} fillOpacity={0.12} stroke="#5b6270" strokeWidth={26} />
      <circle cx={620} cy={400} r={44} fill="#333" />
      <path d="M 520 350 A 112 112 0 0 1 580 296" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" />
    </svg>
    <div style={{ position: 'absolute', right: 36, top: 30, display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: `5px solid ${BLU}`, borderRadius: 28, padding: '18px 30px', fontSize: 52, fontWeight: 900, color: BLU }}>area <Half size={52} color={BLU} /></div>
  </ThumbFrame>
);
