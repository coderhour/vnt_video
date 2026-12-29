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

export const SLUG = '2026-12-24-paths-dodge-one-dot';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // right = teal
const OK = C.green;
const VIO = C.violet; // up = purple
const RED = C.red;
const AMB = C.amber;
const GREY = '#c4c9d4';
const RT = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const UP = (s: string) => T`\textcolor{#7b61ff}{${s}}`;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken `word` of line i (words.json). Throws when the word is missing. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === word && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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

// ---------- text / layout blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are used as they are. */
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
const W = (t: string) => <span>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: C.ink, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

// ---------- the lattice: 5 dots across (x 0..4), 4 dots up (y 0..3), origin bottom left ----------
type G = { ox: number; oy: number; sp: number; nx: number; ny: number };
const GM: G = { ox: 160, oy: 720, sp: 150, nx: 4, ny: 3 }; // intro
const GQ: G = { ox: 160, oy: 740, sp: 100, nx: 4, ny: 3 }; // question / asked
const GP: G = { ox: 180, oy: 800, sp: 85, nx: 4, ny: 3 }; // try1
const GL: G = { ox: 200, oy: 740, sp: 130, nx: 4, ny: 3 }; // solution 1
const GS: G = { ox: 180, oy: 790, sp: 170, nx: 4, ny: 3 }; // solution 2
const GW: G = { ox: 160, oy: 700, sp: 130, nx: 5, ny: 2 }; // variant (6 dots across, 3 up)
const GV: G = { ox: 180, oy: 780, sp: 100, nx: 5, ny: 2 }; // try2
const PX = (g: G, x: number) => g.ox + g.sp * x;
const PY = (g: G, y: number) => g.oy - g.sp * y;
type Pt = [number, number];
const DOT: Pt = [2, 1];
const DOT2: Pt = [3, 1]; // the variant's red dot

const Lattice: React.FC<{ g: G; labels?: boolean }> = ({ g, labels = true }) => {
  const xs = Array.from({ length: g.nx + 1 }, (_, i) => i);
  const ys = Array.from({ length: g.ny + 1 }, (_, i) => i);
  return (
    <g>
      {ys.map((y) => <line key={`h${y}`} x1={PX(g, 0)} y1={PY(g, y)} x2={PX(g, g.nx)} y2={PY(g, y)} stroke="#d9dde3" strokeWidth={3} />)}
      {xs.map((x) => <line key={`v${x}`} x1={PX(g, x)} y1={PY(g, 0)} x2={PX(g, x)} y2={PY(g, g.ny)} stroke="#d9dde3" strokeWidth={3} />)}
      {xs.flatMap((x) => ys.map((y) => <circle key={`${x}-${y}`} cx={PX(g, x)} cy={PY(g, y)} r={8} fill={GREY} />))}
      {labels && (
        <>
          <text x={PX(g, 0) - 44} y={PY(g, 0) + 68} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">0</text>
          {xs.filter((x) => x > 0).map((x) => <text key={`lx${x}`} x={PX(g, x)} y={PY(g, 0) + 68} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">{x}</text>)}
          {ys.filter((y) => y > 0).map((y) => <text key={`ly${y}`} x={PX(g, 0) - 44} y={PY(g, y) + 17} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">{y}</text>)}
        </>
      )}
    </g>
  );
};

/** The red blocked dot, pulsing. */
const Sticky: React.FC<{ g: G; pts: Pt[]; start?: number; r?: number }> = ({ g, pts, start = 0, r }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const rr = (r ?? Math.max(14, g.sp * 0.165)) * pop(f, start);
  const glow = 0.18 + 0.14 * Math.sin(f / 9);
  return (
    <>
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={PX(g, x)} cy={PY(g, y)} r={rr * 1.9} fill={RED} opacity={glow} />
          <circle cx={PX(g, x)} cy={PY(g, y)} r={rr} fill={RED} />
        </g>
      ))}
    </>
  );
};

/** Ladybug-style bug (head up at rot 0, head right at rot 90). */
const BugShape: React.FC<{ x: number; y: number; rot?: number; k?: number }> = ({ x, y, rot = 0, k = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
    {[-14, 4, 20].flatMap((ly) => [-1, 1].map((s) => <line key={`${ly}${s}`} x1={s * 18} y1={ly} x2={s * 34} y2={ly + (ly > 0 ? 8 : -6)} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />))}
    <line x1={-6} y1={-34} x2={-16} y2={-50} stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
    <line x1={6} y1={-34} x2={16} y2={-50} stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
    <ellipse cx={0} cy={4} rx={24} ry={30} fill={AMB} stroke={C.ink} strokeWidth={4} />
    <line x1={0} y1={-24} x2={0} y2={34} stroke={C.ink} strokeWidth={3} />
    <circle cx={-11} cy={-4} r={5} fill={C.ink} />
    <circle cx={11} cy={-4} r={5} fill={C.ink} />
    <circle cx={-10} cy={16} r={5} fill={C.ink} />
    <circle cx={10} cy={16} r={5} fill={C.ink} />
    <circle cx={0} cy={-28} r={13} fill={C.ink} />
    <circle cx={-5} cy={-31} r={3.5} fill="#fff" />
    <circle cx={5} cy={-31} r={3.5} fill="#fff" />
  </g>
);

const FlagShape: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <line x1={0} y1={10} x2={0} y2={-62} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    <polygon points="0,-62 46,-46 0,-30" fill={OK} stroke="#169a45" strokeWidth={2} />
  </g>
);

const kk = (g: G) => (g.sp >= 100 ? 1 : 0.8);
const Flag: React.FC<{ g: G; at?: Pt; start?: number }> = ({ g, at: p = [g.nx, g.ny], start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <FlagShape x={PX(g, p[0])} y={PY(g, p[1])} k={kk(g)} />;
};
const Bug: React.FC<{ g: G; at?: Pt; rot?: number }> = ({ g, at: p = [0, 0], rot = 0 }) => (
  <BugShape x={PX(g, p[0])} y={PY(g, p[1])} rot={rot} k={kk(g)} />
);

const expand = (pts: Pt[]): Pt[] => {
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = out[out.length - 1];
    const [tx, ty] = pts[i];
    while (x !== tx || y !== ty) {
      if (x < tx) x++;
      else if (x > tx) x--;
      else if (y < ty) y++;
      else y--;
      out.push([x, y]);
    }
  }
  return out;
};

/** A path drawn one unit step at a time (dot to dot); the bug rides the head. */
const Walk: React.FC<{ g: G; pts: Pt[]; start: number; step?: number; color?: string; width?: number; dashed?: boolean; bug?: boolean; end?: number; opacity?: number }> = ({
  g, pts, start, step = 4, color = C.blue, width = 8, dashed = false, bug = false, end = INF, opacity = 1,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const V = expand(pts);
  const s = Math.max(0, Math.min(V.length - 1, (f - start) / step));
  const i = Math.min(V.length - 2, Math.floor(s));
  const fr = s - i;
  const a = V[i], b = V[i + 1];
  const hx = PX(g, a[0] + (b[0] - a[0]) * fr), hy = PY(g, a[1] + (b[1] - a[1]) * fr);
  const d = V.slice(0, i + 1).map(([x, y], k) => `${k ? 'L' : 'M'}${PX(g, x)},${PY(g, y)}`).join(' ') + ` L${hx},${hy}`;
  const rot = b[0] > a[0] ? 90 : 0;
  return (
    <g opacity={opacity * (1 - ease(f, end - 7, 7))}>
      {s > 0 && <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? '16 14' : undefined} />}
      {bug && <BugShape x={hx} y={hy} rot={rot} k={kk(g)} />}
    </g>
  );
};

const Box: React.FC<{ g: G; a: Pt; b: Pt; color: string; start: number; end?: number }> = ({ g, a, b, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  return (
    <rect x={PX(g, a[0])} y={PY(g, b[1])} width={g.sp * (b[0] - a[0])} height={g.sp * (b[1] - a[1])} fill={color} fillOpacity={0.2 * o} stroke={color} strokeOpacity={o} strokeWidth={5} rx={6} />
  );
};

/** A number in a box at a lattice point or box centre. */
const Tag: React.FC<{ g: G; at: [number, number]; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ g, at: p, start, end = INF, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sc = pop(f, start);
  const cx = PX(g, p[0]), cy = PY(g, p[1]);
  return (
    <g transform={`translate(${cx},${cy}) scale(${sc})`} opacity={1 - ease(f, end - 7, 7)}>
      <rect x={-34} y={-32} width={68} height={64} rx={16} fill="#fff" stroke={color} strokeWidth={4} />
      <text x={0} y={17} fontSize={48} fontWeight={900} fill={color} textAnchor="middle">{children}</text>
    </g>
  );
};

const Ring: React.FC<{ g: G; at: Pt; start: number; color?: string }> = ({ g, at: p, start, color = VIO }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 34;
  if (t < 0 || t > 2) return null;
  const k = t % 1;
  return <circle cx={PX(g, p[0])} cy={PY(g, p[1])} r={16 + 40 * k} fill="none" stroke={color} strokeWidth={6} opacity={1 - k} />;
};

const Arrow: React.FC<{ g: G; a: Pt; b: Pt; start: number; end?: number; color?: string; trim?: number }> = ({ g, a, b, start, end = INF, color = C.blue, trim = 18 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = PX(g, a[0]), y1 = PY(g, a[1]), x2 = PX(g, b[0]), y2 = PY(g, b[1]);
  const L = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
  const sx = x1 + ux * trim, sy = y1 + uy * trim;
  const p = ease(f, start, 10);
  const ex = sx + (x2 - ux * trim - sx) * p, ey = sy + (y2 - uy * trim - sy) * p;
  const hx = ex - ux * 20, hy = ey - uy * 20;
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <line x1={sx} y1={sy} x2={hx} y2={hy} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${hx - uy * 15},${hy + ux * 15} ${hx + uy * 15},${hy - ux * 15}`} fill={color} />
    </g>
  );
};

// ---------- question card and the five answer chips ----------
const CHOICES = ['12', '17', '18', '20', '35'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const q = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Paths go from {mk(q(0), '(0, 0)')} to {mk(q(1), '(4, 3)')}. Each step moves {mk(q(2), '1 unit right or 1 unit up')}. How many of the paths never pass through {mk(q(3), '(2, 1)')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A row of letter slots (R = right, U = up); `hot` slots are outlined, letters show when their frame is reached. */
const SLOT = 64;
const Slots: React.FC<{ x: number; y: number; start: number; n: number; tile?: number; letters?: [string, number][]; hot?: [number, number][] }> = ({ x, y, start, n, tile = SLOT, letters = [], hot = [] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, opacity: ease(f, start, 8) }}>
      {Array.from({ length: n }, (_, i) => {
        const l = letters[i];
        const shown = l && f >= l[1] ? l[0] : '';
        const h = hot.find(([k, s]) => k === i && f >= s);
        return (
          <div key={i} style={{ width: tile, height: tile, boxSizing: 'border-box', borderRadius: 14, background: h ? 'rgba(123,97,255,0.18)' : '#fff', border: `5px solid ${h ? VIO : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: shown === 'U' ? VIO : GRN }}>
            {shown}
          </div>
        );
      })}
    </div>
  );
};

/** A move word such as "URR": ups violet, rights teal. */
const MoveWord: React.FC<{ word: string }> = ({ word }) => (
  <span style={{ letterSpacing: 8 }}>{word.split('').map((c, i) => <span key={i} style={{ color: c === 'U' ? VIO : GRN }}>{c}</span>)}</span>
);

// ---------- intro ----------
const SAFE: Pt[] = [[0, 0], [1, 0], [1, 2], [3, 2], [3, 3], [4, 3]]; // R U U R R U R, misses (2, 1)
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Lattice g={GM} />
      <Sticky g={GM} pts={[DOT]} />
      <Flag g={GM} />
      <Walk g={GM} pts={SAFE} start={12} step={13} color={GRN} width={8} dashed bug />
    </Svg>
    <Label x={1380} y={290} start={wd(scene, 0, 'grid')} size={72} weight={900}>A grid of paths</Label>
    <Chip x={1380} y={470} center start={wd(scene, 0, 'one')} color={RED} size={56}>Don’t touch the red dot!</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 4, 'twelve'), wd(scene, 4, 'seventeen'), wd(scene, 4, 'eighteen'), wd(scene, 4, 'twenty'), wd(scene, 4, 'thirty-five')];
  const z = wd(scene, 1, 'zero'), fv = wd(scene, 1, 'four');
  return (
    <>
      <Svg>
        <Lattice g={GQ} />
        <Sticky g={GQ} pts={[DOT]} />
        <Flag g={GQ} />
        <Arrow g={GQ} a={[0, 0]} b={[1, 0]} start={wd(scene, 2, 'right')} trim={14} color={GRN} />
        <Arrow g={GQ} a={[0, 0]} b={[0, 1]} start={wd(scene, 2, 'up')} trim={14} color={VIO} />
        <Bug g={GQ} />
        <Ring g={GQ} at={[0, 0]} start={z} />
        <Ring g={GQ} at={[4, 3]} start={fv} color={OK} />
      </Svg>
      <Label x={PX(GQ, 2) + 24} y={PY(GQ, 1) - 76} center={false} start={wd(scene, 3, 'two')} size={48} color={RED}><span style={{ background: C.bg, borderRadius: 10 }}>(2, 1)</span></Label>
      <QCard x={700} y={130} w={1180} m={[z, fv, wd(scene, 2, 'one'), wd(scene, 3, 'two')]} />
      <ChoiceRow x={700} y={390} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = wd(scene, 1, 'touching');
  const L1 = at(scene, 1);
  const flash = 0.5 + 0.5 * Math.sin(f / 4);
  const t0 = 24, st = 15;
  const word = 'RUURRUR'.split('');
  const letters: [string, number][] = word.map((c, i) => [c, t0 + i * st]);
  const ruined: [string, number][] = 'RRU'.split('').map((c, i) => [c, hit - 150 + i * 50]);
  return (
    <>
      <Svg>
        <Lattice g={GQ} />
        <Sticky g={GQ} pts={[DOT]} />
        <Flag g={GQ} />
        <Walk g={GQ} pts={SAFE} start={t0} step={st} color={C.blue} bug end={L1} />
        {f >= L1 && <Walk g={GQ} pts={[[0, 0], [2, 0], [2, 1]]} start={hit - 150} step={50} color={f >= hit ? RED : C.blue} bug />}
        {f >= hit && f < hit + 60 && <circle cx={PX(GQ, 2)} cy={PY(GQ, 1)} r={36 + 8 * flash} fill="none" stroke={RED} strokeWidth={7} />}
        {f >= hit && (
          <g transform={`translate(${PX(GQ, 2) - 40},${PY(GQ, 1) - 40}) scale(${pop(f, hit)})`}>
            <circle r={26} fill={RED} />
            <path d="M-11 -11 L11 11 M11 -11 L-11 11" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
          </g>
        )}
      </Svg>
      <QCard x={700} y={130} w={1180} />
      <ChoiceRow x={700} y={390} />
      <EqSplit x={700} y={500} size={64} parts={[[W('7 steps ='), wd(scene, 0, 'seven')], [<span key="r" style={{ color: GRN }}>4 rights +</span>, wd(scene, 0, 'four')], [<span key="u" style={{ color: VIO }}>3 ups</span>, wd(scene, 0, 'three')]]} />
      <Slots x={700} y={600} n={7} start={t0 - 4} letters={f < L1 ? letters : ruined} />
      <EqSplit x={700} y={710} size={64} parts={[[W('Touch'), hit], [<span key="d" style={{ color: RED }}>(2, 1)</span>, hit + 6], [W('= ruined path'), wd(scene, 1, 'ruins')]]} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Lattice g={GP} labels={false} />
      <Sticky g={GP} pts={[DOT]} />
      <Flag g={GP} />
      <Bug g={GP} />
    </Svg>
    <QCard x={60} y={130} w={1180} />
    <ChoiceRow x={60} y={390} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Lattice g={GV} labels={false} />
        <Sticky g={GV} pts={[DOT2]} />
        <Flag g={GV} />
        <Bug g={GV} />
      </Svg>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
        Paths go from (0, 0) to (5, 2), 1 unit right or 1 unit up per step, never through (3, 1). How many paths are there?
      </div>
      <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
    </>
  );
};

// ---------- solution 1: all paths ----------
const SolAll: SceneComponent = ({ scene }) => {
  const RU = 'RUURRUR'.split('');
  const t0 = wd(scene, 1, 'moves');
  const letters: [string, number][] = RU.map((c, i) => [c, t0 + i * 3]);
  const th = wd(scene, 1, 'three');
  const hot: [number, number][] = [1, 2, 5].map((k, i) => [k, th + i * 14]);
  const t3 = wd(scene, 3, 'three', 1);
  return (
    <>
      <Svg>
        <Lattice g={GL} />
        <Sticky g={GL} pts={[DOT]} />
        <Flag g={GL} />
        <Bug g={GL} />
      </Svg>
      <Chip x={1380} y={150} center start={wd(scene, 0, 'bad')} color={VIO} soft size={56}>safe = all − bad</Chip>
      <Slots x={920} y={270} n={7} start={wd(scene, 1, 'row')} tile={80} letters={letters} hot={hot} />
      <Label x={1228} y={365} start={wd(scene, 1, 'seven')} end={th} size={48} color={C.muted}>7 moves in a row</Label>
      <Label x={1228} y={365} start={th} size={48} color={VIO}>3 of them are ups</Label>
      <EqSplit x={920} y={450} size={72} parts={[[T`7`, wd(scene, 2, 'seven')], [T`{}\times 6`, wd(scene, 2, 'six')], [T`{}\times 5`, wd(scene, 2, 'five')], [T`{}= 210`, wd(scene, 2, 'two')]]} />
      <Label x={1230} y={552} start={wd(scene, 2, 'one')} size={48} color={C.muted}>one spot at a time</Label>
      <EqSplit x={920} y={630} size={64} parts={[[T`3`, t3], [T`{}\times 2`, wd(scene, 3, 'two')], [T`{}= 6`, wd(scene, 3, 'six')], [W('orders'), wd(scene, 3, 'orders')]]} />
      <EqSplit x={920} y={730} size={72} parts={[[T`210 \div 6 =`, wd(scene, 3, 'divide')], [T`35`, wd(scene, 3, 'thirty-five')]]} lastColor={C.ink} />
    </>
  );
};

// ---------- solution 1: through the red dot ----------
const BOX1: [Pt, Pt] = [[0, 0], [2, 1]];
const BOX2: [Pt, Pt] = [[2, 1], [4, 3]];
const SolThrough: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const mul = wd(scene, 4, 'three'); // the 6 ways stay up until 3 × 6
  const [first, second, third] = [wd(scene, 1, 'first'), wd(scene, 1, 'second'), wd(scene, 1, 'third')];
  const f = useCurrentFrame();
  const wk = (pts: Pt[], s: number, e: number) => f >= s && <Walk g={GL} pts={pts} start={s} step={8} color={AMB} width={9} bug end={e} />;
  const slotsAt = wd(scene, 2, 'pick');
  const s2 = wd(scene, 2, 'two', 1);
  const ups: [number, number][] = [[0, wd(scene, 2, 'two', 2)], [2, wd(scene, 2, 'those')]];
  return (
    <>
      <Svg>
        <Lattice g={GL} />
        <Box g={GL} a={BOX1[0]} b={BOX1[1]} color={GRN} start={wd(scene, 0, 'getting')} />
        <Box g={GL} a={BOX2[0]} b={BOX2[1]} color={VIO} start={wd(scene, 2, 'four')} />
        <Sticky g={GL} pts={[DOT]} />
        {f < first && <Bug g={GL} />}
        {wk([[0, 0], [0, 1], [2, 1]], first, second)}
        {wk([[0, 0], [1, 0], [1, 1], [2, 1]], second, third)}
        {wk([[0, 0], [2, 0], [2, 1]], third, L2)}
        <Flag g={GL} />
        <Tag g={GL} at={[1, 0.5]} start={wd(scene, 1, 'three')} color={GRN}>3</Tag>
        <Tag g={GL} at={[3, 2]} start={wd(scene, 3, 'six')} color={VIO}>6</Tag>
      </Svg>
      <EqSplit x={920} y={130} size={60} parts={[[T`\text{to }(2,1)\text{:}`, wd(scene, 0, 'two')], [RT(T`2\text{ rights,}`), wd(scene, 0, 'two', 1)], [UP(T`1\text{ up}`), wd(scene, 0, 'one', 1)]]} />
      <Label x={920} y={215} center={false} start={first} size={56}><MoveWord word="URR" /></Label>
      <Label x={1180} y={215} center={false} start={second} size={56}><MoveWord word="RUR" /></Label>
      <Label x={1440} y={215} center={false} start={third} size={56}><MoveWord word="RRU" /></Label>
      <Chip x={920} y={300} start={wd(scene, 1, 'three')} color={GRN} soft size={56}>3 ways</Chip>
      <Win from={wd(scene, 2, 'four')} to={mul}>
        <EqSplit x={920} y={420} size={60} parts={[[T`\text{to }(4,3)\text{:}`, wd(scene, 2, 'four')], [RT(T`2\text{ rights,}`), wd(scene, 2, 'two')], [UP(T`2\text{ ups}`), s2]]} />
        <Slots x={920} y={512} n={4} start={slotsAt} tile={80} letters={[['U', ups[0][1]], ['R', wd(scene, 2, 'for')], ['U', ups[1][1]], ['R', wd(scene, 2, 'for')]]} hot={ups} />
        <EqSplit x={920} y={618} size={64} parts={[[T`4`, wd(scene, 3, 'four')], [T`{}\times 3`, wd(scene, 3, 'three')], [T`{}= 12`, wd(scene, 3, 'twelve')]]} />
        <EqSplit x={920} y={705} size={64} parts={[[T`12 \div 2 =`, wd(scene, 3, 'halve')], [T`6`, wd(scene, 3, 'six')]]} />
      </Win>
      <Label x={1520} y={715} start={wd(scene, 3, 'six', 0, 8)} end={mul} size={48} color={VIO}>6 ways to finish</Label>
      <Label x={1200} y={316} center={false} start={wd(scene, 4, 'any')} size={52} color={C.muted}>any start, any finish</Label>
      <EqSplit x={920} y={470} size={80} parts={[[T`3`, mul], [T`{}\times 6`, wd(scene, 4, 'six')], [T`{}= 18`, wd(scene, 4, 'eighteen')]]} lastColor={RED} />
      <Chip x={920} y={620} start={wd(scene, 4, 'bad')} color={RED} soft size={56}>18 bad paths</Chip>
    </>
  );
};

// ---------- solution 1: answer ----------
const Swap: React.FC<{ at: number; q: string; a: string }> = ({ at: t, q, a }) => {
  const f = useCurrentFrame();
  if (f < t) {
    return <span style={{ display: 'inline-block', minWidth: 80, textAlign: 'center', border: `5px dashed ${VIO}`, borderRadius: 16, padding: '0 14px', color: VIO, fontSize: 64, fontWeight: 900 }}>{q}</span>;
  }
  return <span style={{ display: 'inline-block', color: OK, fontSize: 84, fontWeight: 900, transform: `scale(${Math.min(1.15, pop(f, t))})` }}>{a}</span>;
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const ans = at(scene, 1) + 3;
  const end = lineEnd(scene, 1);
  return (
    <>
      <Svg>
        <Lattice g={GL} />
        <Sticky g={GL} pts={[DOT]} />
        <Flag g={GL} />
        <Bug g={GL} />
      </Svg>
      <EqSplit x={920} y={200} size={64} parts={[[T`\text{bad} =`, wd(scene, 0, 'bad')], [T`18`, wd(scene, 0, 'eighteen')]]} lastColor={RED} />
      <EqSplit x={920} y={390} size={64} parts={[[T`\text{safe} =`, wd(scene, 0, 'from')], [T`35`, wd(scene, 0, 'thirty-five')], [T`{}- 18`, wd(scene, 0, 'thirty-five', 0, 14)], [T`=`, wd(scene, 0, 'how')], [<Swap key="s" at={ans} q="?" a="17" />, wd(scene, 0, 'how')]]} />
      <ChoiceRow x={920} y={610} start={ans} greenAt={ans} />
      <Confetti x={1400} y={470} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: fill the grid ----------
const GVAL: Record<string, number> = {};
for (let x = 0; x <= 4; x++) {
  for (let y = 0; y <= 3; y++) {
    GVAL[`${x},${y}`] = x === 2 && y === 1 ? 0 : x === 0 || y === 0 ? 1 : GVAL[`${x - 1},${y}`] + GVAL[`${x},${y - 1}`];
  }
}
const PillN: React.FC<{ g: G; at: Pt; start: number; value?: number | string; color?: string; bg?: string }> = ({ g, at: p, start, value, color = C.ink, bg = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const sc = Math.min(1.12, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: PX(g, p[0]) - 48, top: PY(g, p[1]) - 32, width: 96, height: 64, boxSizing: 'border-box', borderRadius: 18, background: bg, border: `4px solid ${bg === '#fff' ? '#cfd4e2' : bg}`, color, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})`, boxShadow: '0 3px 10px rgba(30,40,80,0.14)' }}>
      {value ?? GVAL[`${p[0]},${p[1]}`]}
    </div>
  );
};

const Hl: React.FC<{ g: G; at: Pt; start: number; end?: number; color: string }> = ({ g, at: p, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: PX(g, p[0]) - 58, top: PY(g, p[1]) - 42, width: 116, height: 84, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: 24, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L8 = at(scene, 8);
  const edge: Pt[] = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1], [0, 2], [0, 3]];
  const one = wd(scene, 1, 'one');
  const zero = wd(scene, 3, 'zero');
  const c4 = sq(scene, 4, 'two one two');
  const r4: Pt[] = [[1, 1], [3, 1], [4, 1]];
  const c5 = sq(scene, 5, 'three three four six');
  const r5: Pt[] = [[1, 2], [2, 2], [3, 2], [4, 2]];
  const c6 = sq(scene, 6, 'four seven eleven');
  const r6: Pt[] = [[1, 3], [2, 3], [3, 3]];
  const c7 = sq(scene, 7, 'eleven six seventeen');
  const all: [Pt, number][] = [
    ...edge.map((p, i): [Pt, number] => [p, one + i * 3]),
    ...r4.map((p, i): [Pt, number] => [p, c4[i]]),
    ...r5.map((p, i): [Pt, number] => [p, c5[i]]),
    ...r6.map((p, i): [Pt, number] => [p, c6[i]]),
  ];
  return (
    <>
      <Svg>
        <Lattice g={GS} labels={false} />
        <Sticky g={GS} pts={[DOT]} />
        <Ring g={GS} at={DOT} start={zero} color={RED} />
        <Arrow g={GS} a={[0, 1]} b={[1, 1]} start={wd(scene, 2, 'left')} end={L3} trim={56} color={GRN} />
        <Arrow g={GS} a={[1, 0]} b={[1, 1]} start={wd(scene, 2, 'below')} end={L3} trim={40} color={VIO} />
      </Svg>
      {all.map(([p, s], i) => <PillN key={i} g={GS} at={p} start={s} />)}
      <PillN g={GS} at={DOT} start={zero} value={0} bg={RED} color="#fff" />
      <Hl g={GS} at={[3, 3]} start={wd(scene, 7, 'far')} end={c7[2] + 60} color={GRN} />
      <Hl g={GS} at={[4, 2]} start={wd(scene, 7, 'far', 0, 8)} end={c7[2] + 60} color={VIO} />
      <PillN g={GS} at={[4, 3]} start={c7[2]} value={17} bg={OK} color="#fff" />
      <Win from={0} to={L8}>
        <Chip x={1400} y={170} center start={wd(scene, 0, 'on')} color={VIO} soft size={52}>safe paths to each dot</Chip>
      </Win>
      <Win from={wd(scene, 2, 'adds')} to={L8}>
        <Chip x={1400} y={290} center start={wd(scene, 2, 'adds')} color={GRN} soft size={52}>number = left + below</Chip>
      </Win>
      <Label x={1400} y={430} start={wd(scene, 2, 'bug')} end={L3} size={48} color={C.muted}>the bug came from one of those</Label>
      <EqSplit x={1000} y={540} size={72} end={L8} parts={[[T`11`, c7[0]], [T`{}+ 6`, c7[1]], [T`= 17`, c7[2]]]} lastColor={OK} />
      <Win from={L8} to={INF}>
        <Chip x={1400} y={250} center start={L8} color={GRN} size={56}>When to use it</Chip>
        <Label x={1400} y={360} start={wd(scene, 8, 'when', 1)} size={52} weight={800}>many blocked dots</Label>
        <Label x={1400} y={450} start={wd(scene, 8, 'filling')} size={52} weight={800} color={GRN}>fill the grid</Label>
        <Label x={1400} y={540} start={wd(scene, 8, 'never')} size={52} weight={800} color={VIO}>nothing counted twice</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const MiniLattice: React.FC<{ x: number; y: number; start: number; path?: Pt[]; pathStart?: number; pathColor?: string; nx?: number; ghost?: boolean; ghostAt?: number; boxes?: [Pt, Pt, string][]; dots?: [Pt, string, number][]; diag?: boolean; blocked?: boolean }> = ({
  x, y, start, path, pathStart = 0, pathColor = RED, nx = 4, ghost = false, ghostAt = 0, boxes = [], dots = [], diag = false, blocked = true,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const sp = 36;
  const g: G = { ox: x, oy: y, sp, nx, ny: 3 };
  const xs = Array.from({ length: nx + 1 }, (_, i) => i);
  const ys = [0, 1, 2, 3];
  return (
    <g opacity={ease(f, start, 10)}>
      {boxes.map(([a, b, col], i) => <rect key={i} x={PX(g, a[0])} y={PY(g, b[1])} width={sp * (b[0] - a[0])} height={sp * (b[1] - a[1])} fill={col} fillOpacity={0.25} stroke={col} strokeWidth={3} />)}
      {ys.map((i) => <line key={`h${i}`} x1={PX(g, 0)} y1={PY(g, i)} x2={PX(g, nx)} y2={PY(g, i)} stroke="#d9dde3" strokeWidth={3} />)}
      {xs.map((i) => <line key={`v${i}`} x1={PX(g, i)} y1={PY(g, 0)} x2={PX(g, i)} y2={PY(g, 3)} stroke="#d9dde3" strokeWidth={3} />)}
      {ghost && f >= ghostAt && (
        <g opacity={ease(f, ghostAt, 10)}>
          {ys.map((i) => <line key={i} x1={PX(g, nx)} y1={PY(g, i)} x2={PX(g, nx + 1)} y2={PY(g, i)} stroke="#b9bfcc" strokeWidth={3} strokeDasharray="6 6" />)}
          <line x1={PX(g, nx + 1)} y1={PY(g, 0)} x2={PX(g, nx + 1)} y2={PY(g, 3)} stroke="#b9bfcc" strokeWidth={3} strokeDasharray="6 6" />
          <circle cx={PX(g, nx + 1)} cy={PY(g, 3)} r={9} fill="none" stroke={OK} strokeWidth={4} />
        </g>
      )}
      {diag && <line x1={PX(g, 0)} y1={PY(g, 3)} x2={PX(g, 3)} y2={PY(g, 0)} stroke="#b9bfcc" strokeWidth={3} strokeDasharray="6 6" />}
      {path && <Walk g={g} pts={path} start={pathStart} step={3} color={pathColor} width={7} />}
      {blocked && <circle cx={PX(g, 2)} cy={PY(g, 1)} r={10} fill={RED} />}
      {dots.map(([p, col, s], i) => f >= s && <circle key={i} cx={PX(g, p[0])} cy={PY(g, p[1])} r={12 * Math.min(1.1, pop(f, s))} fill={col} />)}
    </g>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; dimAt: number; head: string; headAt: number; struck: number; children?: React.ReactNode }> = ({ x, y, start, dimAt, head, headAt, struck, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (1 - 0.55 * ease(f, dimAt, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 286, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ position: 'absolute', left: 24, top: 12, height: 66, padding: '0 28px', display: 'flex', alignItems: 'center', background: RED, color: '#fff', borderRadius: 999, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, headAt, 8) }}>{head}</div>
      <Strike x={14} y={46} w={190} start={struck} />
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const stop = wd(scene, 4, 'stops');
  const X = [60, 980], Y = [135, 434];
  const inCard = (cx: number, cy: number, y: number, size: number, parts: Part[], lastColor?: string) => <EqSplit x={cx + 30} y={cy + y} size={size} parts={parts} lastColor={lastColor} />;
  const mx = (cx: number) => cx + 700, my = (cy: number) => cy + 255;
  return (
    <>
      {/* C 18 */}
      <TrapCard x={X[0]} y={Y[0]} start={L[0]} dimAt={L[1]} head="C  18" headAt={wd(scene, 0, 'eighteen')} struck={stop} />
      {inCard(X[0], Y[0], 90, 64, [[W('18 ='), wd(scene, 0, 'eighteen')], [W('paths through (2, 1)'), wd(scene, 0, 'through')]])}
      <Chip x={X[0] + 30} y={Y[0] + 174} start={wd(scene, 0, 'those')} color={RED} soft size={48}>these get taken away</Chip>
      {/* E 35 */}
      <TrapCard x={X[1]} y={Y[0]} start={L[1]} dimAt={L[2]} head="E  35" headAt={wd(scene, 1, 'thirty-five')} struck={stop + 8} />
      {inCard(X[1], Y[0], 90, 64, [[W('35 ='), wd(scene, 1, 'thirty-five')], [W('all paths'), wd(scene, 1, 'every')]])}
      <Chip x={X[1] + 30} y={Y[0] + 174} start={wd(scene, 1, 'never')} color={RED} soft size={48}>bad ones stay in</Chip>
      {/* A 12 */}
      <TrapCard x={X[0]} y={Y[1]} start={L[2]} dimAt={L[4]} head="A  12" headAt={wd(scene, 2, 'twelve')} struck={stop + 16} />
      {inCard(X[0] + 200, Y[1], 19, 64, [[W('only through (1, 2)'), wd(scene, 2, 'through')]])}
      {inCard(X[0], Y[1], 88, 64, [[T`3`, wd(scene, 3, 'three')], [T`{}\times 4`, wd(scene, 3, 'four')], [T`{}= 12`, wd(scene, 3, 'out')]])}
      {inCard(X[0], Y[1], 178, 64, [[<span key="a" style={{ color: VIO }}>also</span>, wd(scene, 3, 'also')], [<span key="b" style={{ color: VIO }}>(0, 3)</span>, wd(scene, 3, 'zero')], [<span key="c" style={{ color: VIO }}>or (3, 0)</span>, wd(scene, 3, 'three', 2)]])}
      {/* D 20 */}
      <TrapCard x={X[1]} y={Y[1]} start={L[4]} dimAt={INF} head="D  20" headAt={wd(scene, 4, 'twenty')} struck={stop + 24} />
      {inCard(X[1], Y[1], 90, 64, [[W('20 ='), wd(scene, 4, 'twenty')], [W('paths to (3, 3)'), wd(scene, 4, 'three')]])}
      <Chip x={X[1] + 30} y={Y[1] + 174} start={wd(scene, 4, 'with')} end={wd(scene, 4, 'one')} color={RED} soft size={48}>nothing blocked</Chip>
      <Chip x={X[1] + 30} y={Y[1] + 174} start={wd(scene, 4, 'one')} color={RED} soft size={48}>one unit short</Chip>
      <Svg>
        <MiniLattice x={mx(X[0])} y={my(Y[0])} start={wd(scene, 0, 'those')} boxes={[[[0, 0], [2, 1], GRN], [[2, 1], [4, 3], VIO]]} />
        <MiniLattice x={mx(X[1])} y={my(Y[0])} start={wd(scene, 1, 'bad')} path={[[0, 0], [2, 0], [2, 1], [4, 1], [4, 3]]} pathStart={wd(scene, 1, 'bad')} />
        <MiniLattice x={mx(X[0])} y={my(Y[1])} start={wd(scene, 2, 'only')} diag
          dots={[[[1, 2], GRN, wd(scene, 2, 'two')], [[0, 3], AMB, wd(scene, 3, 'three', 1)], [[3, 0], AMB, wd(scene, 3, 'zero', 1)]]} />
        <MiniLattice x={mx(X[1])} y={my(Y[1])} start={wd(scene, 4, 'three')} nx={3} blocked={false} ghost ghostAt={stop} path={[[0, 0], [3, 0], [3, 3]]} pathStart={wd(scene, 4, 'every')} />
      </Svg>
      <Chip x={960} y={738} center start={wd(scene, 4, 'short')} color={OK} size={52}>B  17 ✓</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Lattice g={GW} />
      <Flag g={GW} start={wd(scene, 0, 'five')} />
      <Bug g={GW} />
      <Sticky g={GW} pts={[DOT2]} start={wd(scene, 1, 'three')} />
    </Svg>
    <EqSplit x={920} y={250} size={64} parts={[[W('from (0, 0)'), wd(scene, 0, 'zero')], [W('to (5, 2)'), wd(scene, 0, 'five')]]} />
    <EqSplit x={920} y={380} size={64} parts={[[<span key="d" style={{ color: RED }}>blocked</span>, wd(scene, 1, 'blocked')], [W('(3, 1)'), wd(scene, 1, 'one')]]} />
    <Chip x={920} y={540} start={wd(scene, 1, 'how')} color={VIO} size={64}>How many safe paths?</Chip>
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const ans = L4 + 3;
  const sp = wd(scene, 1, 'has');
  const hot: [number, number][] = [0, 1, 2, 3].map((k) => [k, sp + k * 12]);
  const up2 = wd(scene, 2, 'up');
  return (
    <>
      <Svg>
        <Lattice g={GW} />
        <Box g={GW} a={[0, 0]} b={[3, 1]} color={GRN} start={wd(scene, 1, 'getting')} />
        <Box g={GW} a={[3, 1]} b={[5, 2]} color={VIO} start={wd(scene, 2, 'from')} />
        <Sticky g={GW} pts={[DOT2]} />
        <Flag g={GW} />
        <Bug g={GW} />
        <Tag g={GW} at={[1.5, 0.5]} start={wd(scene, 1, 'four', 1)} color={GRN}>4</Tag>
        <Tag g={GW} at={[4, 1.5]} start={wd(scene, 2, 'three')} color={VIO}>3</Tag>
      </Svg>
      <Label x={920} y={120} center={false} start={wd(scene, 0, 'seven')} size={48} color={C.muted}>7 steps, 2 of them ups</Label>
      <EqSplit x={920} y={190} size={64} parts={[[T`7`, wd(scene, 0, 'seven', 1)], [T`{}\times 6`, wd(scene, 0, 'six')], [T`{}\div 2`, wd(scene, 0, 'halved')], [T`{}= 21`, wd(scene, 0, 'twenty-one')]]} />
      <Slots x={920} y={290} n={4} start={wd(scene, 1, 'up', 1)} tile={80} hot={hot} />
      <Chip x={1330} y={290} start={wd(scene, 1, 'four', 1)} color={GRN} soft size={52}>4 ways</Chip>
      <Slots x={920} y={410} n={3} start={up2} tile={80} hot={[0, 1, 2].map((k): [number, number] => [k, up2 + k * 12])} />
      <Chip x={1330} y={410} start={wd(scene, 2, 'three')} color={VIO} soft size={52}>3 ways</Chip>
      <EqSplit x={920} y={520} size={64} parts={[[T`4`, wd(scene, 3, 'four')], [T`{}\times 3`, wd(scene, 3, 'three')], [T`{}= 12`, wd(scene, 3, 'twelve')]]} lastColor={RED} />
      <EqSplit x={920} y={620} size={64} parts={[[T`21`, wd(scene, 3, 'twenty-one')], [T`{}- 12`, wd(scene, 3, 'minus')], [T`=`, wd(scene, 3, 'leaves')], [<Swap key="s" at={ans} q="?" a="9" />, wd(scene, 3, 'leaves')]]} />
      <Chip x={1370} y={750} center start={ans} color={OK} size={56}>9 safe paths</Chip>
      <Confetti x={1370} y={650} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Svg>
        <Lattice g={GL} />
        <Walk g={GL} pts={SAFE} start={L1 + 4} step={14} color={GRN} width={10} bug />
        <Sticky g={GL} pts={[DOT]} />
        <Flag g={GL} />
      </Svg>
      <Chip x={920} y={170} start={wd(scene, 0, 'ways')} color={GRN} size={56}>ways to the dot</Chip>
      <Chip x={920} y={290} start={wd(scene, 0, 'times')} color={VIO} soft size={56}>× ways from the dot</Chip>
      <Chip x={920} y={410} start={wd(scene, 0, 'bad')} color={RED} soft size={56}>= bad paths</Chip>
      <Chip x={920} y={560} start={wd(scene, 1, 'take')} color={GRN} soft size={56}>all − bad = safe</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': SolAll,
  'sol1-through': SolThrough,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the dot grid, one red dot, the bug at the start. No numbers, no answer.
export const Thumb: React.FC = () => {
  const g: G = { ox: 90, oy: 550, sp: 120, nx: 4, ny: 3 };
  const path: Pt[] = [[0, 0], [1, 0], [1, 2], [3, 2], [3, 3], [4, 3]];
  const d = expand(path).map(([x, y], k) => `${k ? 'L' : 'M'}${PX(g, x)},${PY(g, y)}`).join(' ');
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Don’t', 'Touch', <span key="u" style={{ color: RED }}>Red!</span>]}>
      <svg width={640} height={660} viewBox="0 0 640 660">
        <Lattice g={g} labels={false} />
        <path d={d} fill="none" stroke={GRN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="22 16" />
        <circle cx={PX(g, 2)} cy={PY(g, 1)} r={52} fill={RED} opacity={0.28} />
        <circle cx={PX(g, 2)} cy={PY(g, 1)} r={30} fill={RED} />
        <FlagShape x={PX(g, 4)} y={PY(g, 3)} k={1.3} />
        <BugShape x={PX(g, 0)} y={PY(g, 0)} rot={90} k={1.5} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
