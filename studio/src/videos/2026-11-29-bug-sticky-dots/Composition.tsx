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

export const SLUG = '2026-11-29-bug-sticky-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const TEAL = '#14b8a6';
const GREY = '#c4c9d4';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken `word` of line i (words.json). */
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

// ---------- the lattice ----------
type G = { ox: number; oy: number; sp: number; n: number };
const GM: G = { ox: 220, oy: 770, sp: 110, n: 5 }; // main
const GQ: G = { ox: 160, oy: 740, sp: 80, n: 5 }; // question / asked
const GS: G = { ox: 300, oy: 800, sp: 120, n: 5 }; // solution 2
const GW: G = { ox: 300, oy: 780, sp: 120, n: 4 }; // variant
const GP: G = { ox: 180, oy: 790, sp: 100, n: 4 }; // try2
const PX = (g: G, x: number) => g.ox + g.sp * x;
const PY = (g: G, y: number) => g.oy - g.sp * y;
type Pt = [number, number];

const Lattice: React.FC<{ g: G; labels?: boolean; fade?: number }> = ({ g, labels = true, fade = 1 }) => {
  const idx = Array.from({ length: g.n + 1 }, (_, i) => i);
  return (
    <g opacity={fade}>
      {idx.map((i) => (
        <g key={i}>
          <line x1={PX(g, 0)} y1={PY(g, i)} x2={PX(g, g.n)} y2={PY(g, i)} stroke="#d9dde3" strokeWidth={3} />
          <line x1={PX(g, i)} y1={PY(g, 0)} x2={PX(g, i)} y2={PY(g, g.n)} stroke="#d9dde3" strokeWidth={3} />
        </g>
      ))}
      {idx.flatMap((x) => idx.map((y) => <circle key={`${x}-${y}`} cx={PX(g, x)} cy={PY(g, y)} r={8} fill={GREY} />))}
      {labels &&
        idx.map((i) => (
          <g key={`l${i}`}>
            {i === 0 && <text x={PX(g, 0) - 44} y={PY(g, 0) + 68} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">0</text>}
            {i > 0 && <text x={PX(g, i)} y={PY(g, 0) + 68} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">{i}</text>}
            {i > 0 && <text x={PX(g, 0) - 44} y={PY(g, i) + 17} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">{i}</text>}
          </g>
        ))}
    </g>
  );
};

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

const Flag: React.FC<{ g: G; at?: Pt; start?: number }> = ({ g, at: p = [g.n, g.n], start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <FlagShape x={PX(g, p[0])} y={PY(g, p[1])} k={g.sp >= 100 ? 1 : 0.8} />;
};
const Bug: React.FC<{ g: G; at?: Pt; rot?: number }> = ({ g, at: p = [0, 0], rot = 0 }) => (
  <BugShape x={PX(g, p[0])} y={PY(g, p[1])} rot={rot} k={g.sp >= 100 ? 1 : 0.8} />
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
      {bug && <BugShape x={hx} y={hy} rot={rot} k={g.sp >= 100 ? 1 : 0.8} />}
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

const Stamp: React.FC<{ x: number; y: number; start: number; end?: number; plus?: boolean; color?: string; r?: number }> = ({ x, y, start, end = INF, plus = false, color = RED, r = 26 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sc = pop(f, start);
  return (
    <g transform={`translate(${x},${y}) scale(${sc})`} opacity={1 - ease(f, end - 7, 7)}>
      <circle r={r} fill={color} />
      <rect x={-r * 0.5} y={-4} width={r} height={8} rx={4} fill="#fff" />
      {plus && <rect x={-4} y={-r * 0.5} width={8} height={r} rx={4} fill="#fff" />}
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
const CHOICES = ['12', '72', '84', '132', '168'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const q = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A bug walks from {mk(q(0), '(0, 0)')} to {mk(q(1), '(5, 5)')}. Each step moves it {mk(q(2), '1 unit right or 1 unit up')}. How many of its paths pass through neither {mk(q(3), '(2, 2)')} nor {mk(q(4), '(3, 3)')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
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

// ---------- intro ----------
const SAMPLE: Pt[] = [[0, 0], [4, 0], [4, 5], [5, 5]];
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Lattice g={GM} />
      <Sticky g={GM} pts={[[2, 2], [3, 3]]} />
      <Flag g={GM} />
      <Walk g={GM} pts={SAMPLE} start={20} step={10.5} color={GRN} width={8} dashed bug />
    </Svg>
    <Label x={1380} y={290} start={wd(scene, 0, 'many')} size={72} weight={900}>How many safe ways home?</Label>
    <Chip x={1380} y={470} center start={wd(scene, 0, 'sticky')} color={RED} size={56}>Don’t touch a sticky dot!</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const pulses = [wd(scene, 4, 'twelve'), wd(scene, 4, 'seventy-two'), wd(scene, 4, 'eighty-four'), wd(scene, 4, 'one'), wd(scene, 4, 'one', 1)];
  const z = wd(scene, 1, 'zero'), fv = wd(scene, 1, 'five');
  return (
    <>
      <Svg>
        <Lattice g={GQ} />
        <Sticky g={GQ} pts={[[2, 2], [3, 3]]} />
        <Flag g={GQ} />
        <Bug g={GQ} />
        <Ring g={GQ} at={[0, 0]} start={z} />
        <Ring g={GQ} at={[5, 5]} start={fv} color={OK} />
        <Arrow g={GQ} a={[0, 0]} b={[1, 0]} start={wd(scene, 2, 'right')} end={L4} trim={14} />
        <Arrow g={GQ} a={[0, 0]} b={[0, 1]} start={wd(scene, 2, 'up')} end={L4} trim={14} />
      </Svg>
      <Label x={PX(GQ, 2) + 10} y={PY(GQ, 2) + 4} center={false} start={wd(scene, 3, 'two')} size={48} color={RED}>(2, 2)</Label>
      <Label x={PX(GQ, 3) + 20} y={PY(GQ, 3) - 70} center={false} start={wd(scene, 3, 'three')} size={48} color={RED}>(3, 3)</Label>
      <QCard x={700} y={130} w={1180} m={[z, fv, wd(scene, 2, 'one'), wd(scene, 3, 'two'), wd(scene, 3, 'three')]} />
      <ChoiceRow x={700} y={390} pulses={pulses} />
      {f < 0 && null}
    </>
  );
};

// ---------- asked ----------
const SLOT = 64;
const Slots: React.FC<{ x: number; y: number; start: number; tile?: number; letters?: [string, number][]; hot?: [number, number][] }> = ({ x, y, start, tile = SLOT, letters = [], hot = [] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, opacity: ease(f, start, 8) }}>
      {Array.from({ length: 10 }, (_, i) => {
        const l = letters[i];
        const shown = l && f >= l[1] ? l[0] : '';
        const h = hot.find(([k, s]) => k === i && f >= s);
        return (
          <div key={i} style={{ width: tile, height: tile, boxSizing: 'border-box', borderRadius: 14, background: h ? 'rgba(123,97,255,0.18)' : '#fff', border: `5px solid ${h ? VIO : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: shown === 'U' ? VIO : C.blue }}>
            {shown}
          </div>
        );
      })}
    </div>
  );
};

const QPanelBase: React.FC<{ x: number; y: number; w: number; cy: number }> = ({ x, y, w, cy }) => (
  <>
    <QCard x={x} y={y} w={w} />
    <ChoiceRow x={x} y={cy} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const hit = wd(scene, 1, 'touching');
  const f = useCurrentFrame();
  const touch: Pt[] = [[0, 0], [2, 0], [2, 2], [5, 2], [5, 5]];
  const flash = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <>
      <Svg>
        <Lattice g={GQ} />
        <Sticky g={GQ} pts={[[2, 2], [3, 3]]} />
        <Flag g={GQ} />
        <Walk g={GQ} pts={touch} start={wd(scene, 1, 'want')} step={5} color={f >= hit ? RED : C.blue} bug />
        {f >= hit && f < hit + 60 && <circle cx={PX(GQ, 2)} cy={PY(GQ, 2)} r={36 + 8 * flash} fill="none" stroke={RED} strokeWidth={7} />}
        {f >= hit && (
          <g transform={`translate(${PX(GQ, 2) - 40},${PY(GQ, 2) - 40}) scale(${pop(f, hit)})`}>
            <circle r={26} fill={RED} />
            <path d="M-11 -11 L11 11 M11 -11 L-11 11" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
          </g>
        )}
      </Svg>
      <QPanelBase x={700} y={130} w={1180} cy={390} />
      <EqSplit x={700} y={500} size={64} parts={[[W('10 steps ='), wd(scene, 0, 'ten')], [W('5 rights +'), wd(scene, 0, 'five')], [W('5 ups'), wd(scene, 0, 'five', 1)]]} />
      <Slots x={700} y={600} start={wd(scene, 0, 'in')} />
      <EqSplit x={700} y={710} size={64} parts={[[W('Goal: miss'), wd(scene, 1, 'miss')], [<span key="b" style={{ color: RED }}>BOTH</span>, wd(scene, 1, 'both')], [W('red dots'), wd(scene, 1, 'red')]]} />
    </>
  );
};
function W(t: string) {
  return <span>{t}</span>;
}

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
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
        <Lattice g={GP} />
        <Sticky g={GP} pts={[[1, 1], [3, 3]]} />
        <Flag g={GP} />
        <Bug g={GP} />
      </Svg>
      <div style={{ position: 'absolute', left: 700, top: 150, width: 640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
        The bug goes from (0, 0) to (4, 4), dodging (1, 1) and (3, 3). How many paths work?
      </div>
      <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
    </>
  );
};

// ---------- solution 1: all ----------
const SolAll: SceneComponent = ({ scene }) => {
  const RU = 'RURRUURUUR'.split('');
  const t0 = wd(scene, 1, 'moves');
  const letters: [string, number][] = RU.map((c, i) => [c, t0 + i * 3]);
  const hot: [number, number][] = [1, 4, 5, 7, 8].map((k, i) => [k, wd(scene, 1, 'five') + i * 11]);
  return (
    <>
      <Svg>
        <Lattice g={GM} />
        <Sticky g={GM} pts={[[2, 2], [3, 3]]} />
        <Flag g={GM} />
        <Bug g={GM} />
      </Svg>
      <Chip x={1380} y={150} center start={wd(scene, 0, 'bad')} color={VIO} soft size={56}>good = all − bad</Chip>
      <Slots x={920} y={330} start={wd(scene, 1, 'row')} tile={80} letters={letters} hot={hot} />
      <Label x={1330} y={430} start={wd(scene, 1, 'ten')} size={48} color={C.muted}>10 moves in a row</Label>
      <Label x={1330} y={490} start={wd(scene, 1, 'five')} size={48} color={VIO}>5 of them are ups</Label>
      <EqSplit x={920} y={540} size={72} parts={[[T`\dbinom{10}{5} =`, wd(scene, 2, 'ten')], [T`252`, wd(scene, 2, 'two')]]} lastColor={C.ink} />
      <Label x={1010} y={775} start={wd(scene, 2, 'choose')} size={48} color={C.muted}>10 choose 5</Label>
      <Label x={1400} y={775} start={wd(scene, 2, 'paths')} size={48} color={C.muted}>paths in all</Label>
    </>
  );
};

// ---------- solution 1: through each dot ----------
const SolEach: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const tl = (a: string) => T`\text{${a}}`;
  return (
    <>
      <Svg>
        <Lattice g={GM} />
        <Box g={GM} a={[0, 0]} b={[2, 2]} color={TEAL} start={wd(scene, 0, 'getting')} end={L3} />
        <Box g={GM} a={[2, 2]} b={[5, 5]} color={VIO} start={wd(scene, 1, 'takes')} end={L3} />
        <Box g={GM} a={[0, 0]} b={[3, 3]} color={VIO} start={wd(scene, 3, 'flips')} />
        <Box g={GM} a={[3, 3]} b={[5, 5]} color={TEAL} start={wd(scene, 3, 'twenty')} />
        <Sticky g={GM} pts={[[2, 2], [3, 3]]} />
        <Flag g={GM} />
        <Bug g={GM} />
      </Svg>
      <EqSplit x={920} y={140} size={60} parts={[[T`\text{to }(2,2)\text{:}`, wd(scene, 0, 'two')], [T`\dbinom{4}{2} =`, wd(scene, 0, 'four')], [T`6`, wd(scene, 0, 'six')]]} lastColor={TEAL} />
      <EqSplit x={920} y={330} size={60} parts={[[T`\text{on to }(5,5)\text{:}`, wd(scene, 1, 'five')], [T`\dbinom{6}{3} =`, wd(scene, 1, 'six')], [T`20`, wd(scene, 1, 'twenty')]]} lastColor={VIO} />
      <EqSplit x={920} y={500} size={60} parts={[[tl('through ') + T`(2,2)\text{:}`, wd(scene, 2, 'any')], [T`6`, wd(scene, 2, 'six')], [T`{}\times 20`, wd(scene, 2, 'twenty')], [T`= 120`, wd(scene, 2, 'one')]]} lastColor={RED} />
      <EqSplit x={920} y={620} size={60} parts={[[tl('through ') + T`(3,3)\text{:}`, wd(scene, 3, 'three')], [T`20`, wd(scene, 3, 'twenty')], [T`{}\times 6`, wd(scene, 3, 'six')], [T`= 120`, wd(scene, 3, 'one')]]} lastColor={RED} />
    </>
  );
};

// ---------- solution 1: through both ----------
const STAIR: Pt[] = [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2], [3, 3], [4, 3], [4, 4], [5, 4], [5, 5]];
const SolBoth: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const s1 = wd(scene, 0, 'taken'), s2 = wd(scene, 0, 'twice');
  return (
    <>
      <Svg>
        <Lattice g={GM} />
        <Box g={GM} a={[0, 0]} b={[2, 2]} color={TEAL} start={wd(scene, 1, 'six')} />
        <Box g={GM} a={[2, 2]} b={[3, 3]} color={AMB} start={wd(scene, 1, 'two', 1)} />
        <Box g={GM} a={[3, 3]} b={[5, 5]} color={VIO} start={wd(scene, 1, 'six', 1)} />
        <Walk g={GM} pts={STAIR} start={wd(scene, 0, 'catch')} step={5} color={AMB} width={10} />
        <Walk g={GM} pts={[[2, 2], [3, 2], [3, 3]]} start={wd(scene, 1, 'two', 1)} step={6} color={AMB} width={5} />
        <Walk g={GM} pts={[[2, 2], [2, 3], [3, 3]]} start={wd(scene, 1, 'two', 1)} step={6} color={AMB} width={5} />
        <Sticky g={GM} pts={[[2, 2], [3, 3]]} />
        <Flag g={GM} />
        <Stamp x={PX(GM, 2) - 42} y={PY(GM, 2) - 42} start={s1} end={L1} />
        <Stamp x={PX(GM, 3) + 42} y={PY(GM, 3) + 42} start={s2} end={L1} />
        <Tag g={GM} at={[1, 1]} start={wd(scene, 1, 'six')} color={TEAL}>6</Tag>
        <Tag g={GM} at={[2.5, 2.5]} start={wd(scene, 1, 'two', 1)} color={AMB}>2</Tag>
        <Tag g={GM} at={[4, 4]} start={wd(scene, 1, 'six', 1)} color={VIO}>6</Tag>
      </Svg>
      <Label x={1380} y={290} start={s2} end={L1} size={72} weight={900} color={RED}>taken away twice!</Label>
      <Chip x={920} y={190} start={wd(scene, 1, 'six')} end={INF} color={TEAL} soft size={48}>6 ways to (2, 2)</Chip>
      <Chip x={920} y={290} start={wd(scene, 1, 'two', 1)} color={AMB} soft size={48}>2 ways on to (3, 3)</Chip>
      <Chip x={920} y={390} start={wd(scene, 1, 'six', 1)} color={VIO} soft size={48}>6 ways to finish</Chip>
      <EqSplit x={920} y={560} size={60} parts={[[T`\text{through both: }`, L2], [T`6`, wd(scene, 2, 'six')], [T`{}\times 2`, wd(scene, 2, 'two')], [T`{}\times 6`, wd(scene, 2, 'six', 1)], [T`= 72`, wd(scene, 2, 'seventy-two')]]} lastColor={RED} />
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
  const ans = at(scene, 2) + 3;
  const end = lineEnd(scene, 2);
  return (
    <>
      <Svg>
        <Lattice g={GM} />
        <Sticky g={GM} pts={[[2, 2], [3, 3]]} />
        <Flag g={GM} />
        <Bug g={GM} />
      </Svg>
      <EqSplit x={880} y={200} size={64} parts={[[T`\text{bad} =`, wd(scene, 0, 'bad')], [T`120`, wd(scene, 0, 'one')], [T`{}+ 120`, wd(scene, 0, 'one', 1)], [T`{}- 72`, wd(scene, 0, 'seventy-two')], [T`= 168`, wd(scene, 0, 'sixty-eight')]]} lastColor={RED} />
      <EqSplit x={880} y={390} size={64} parts={[[T`\text{good} =`, wd(scene, 1, 'take')], [T`252`, wd(scene, 1, 'two')], [T`{}- 168`, wd(scene, 1, 'paths')], [T`=`, wd(scene, 1, 'how')], [<Swap key="s" at={ans} q="?" a="84" />, wd(scene, 1, 'how')]]} />
      <ChoiceRow x={880} y={610} start={ans} greenAt={ans} />
      <Confetti x={1400} y={470} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: fill the grid ----------
const GV: Record<string, number> = {};
for (let x = 0; x <= 5; x++) {
  for (let y = 0; y <= 5; y++) {
    GV[`${x},${y}`] = (x === 2 && y === 2) || (x === 3 && y === 3) ? 0 : x === 0 || y === 0 ? 1 : GV[`${x - 1},${y}`] + GV[`${x},${y - 1}`];
  }
}
const PillN: React.FC<{ g: G; at: Pt; start: number; value?: number | string; color?: string; bg?: string }> = ({ g, at: p, start, value, color = C.ink, bg = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const sc = Math.min(1.12, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: PX(g, p[0]) - 48, top: PY(g, p[1]) - 32, width: 96, height: 64, boxSizing: 'border-box', borderRadius: 18, background: bg, border: `4px solid ${bg === '#fff' ? '#cfd4e2' : bg}`, color, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})`, boxShadow: '0 3px 10px rgba(30,40,80,0.14)' }}>
      {value ?? GV[`${p[0]},${p[1]}`]}
    </div>
  );
};

const Hl: React.FC<{ g: G; at: Pt; start: number; end?: number; color: string }> = ({ g, at: p, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: PX(g, p[0]) - 58, top: PY(g, p[1]) - 42, width: 116, height: 84, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: 24, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Bubble: React.FC<{ g: G; at: Pt; start: number; end?: number }> = ({ g, at: p, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: PX(g, p[0]) - 80, top: PY(g, p[1]) - 40, width: 160, height: 80, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `4px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 48, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      <span style={{ color: C.blue }}>1</span>+<span style={{ color: VIO }}>1</span>
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L8 = at(scene, 8);
  const edge: Pt[] = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5]];
  const one = wd(scene, 1, 'one');
  const zero = wd(scene, 3, 'zero');
  const c4 = sq(scene, 4, 'two three three four zero four');
  const r4: Pt[] = [[1, 1], [1, 2], [2, 1], [1, 3], [2, 2], [3, 1]];
  const c5 = sq(scene, 5, 'five four four five six nine zero nine six');
  const r5: Pt[] = [[1, 4], [2, 3], [3, 2], [4, 1], [1, 5], [2, 4], [3, 3], [4, 2], [5, 1]];
  const c6 = sq(scene, 6, 'fifteen nine nine fifteen twenty-four eighteen twenty-four forty-two forty-two');
  const r6: Pt[] = [[2, 5], [3, 4], [4, 3], [5, 2], [3, 5], [4, 4], [5, 3], [4, 5], [5, 4]];
  const c7 = sq(scene, 7, 'forty-two plus forty-two eighty-four');
  const all: [Pt, number][] = [
    ...edge.map((p, i): [Pt, number] => [p, one + i * 3]),
    ...r4.map((p, i): [Pt, number] => [p, c4[i]]),
    ...r5.map((p, i): [Pt, number] => [p, c5[i]]),
    ...r6.map((p, i): [Pt, number] => [p, c6[i]]),
  ].filter(([p]) => !(p[0] === p[1] && (p[0] === 2 || p[0] === 3)));
  return (
    <>
      <Svg>
        <Lattice g={GS} labels={false} />
        <Sticky g={GS} pts={[[2, 2], [3, 3]]} />
        <Ring g={GS} at={[2, 2]} start={c4[4]} color={RED} />
        <Ring g={GS} at={[3, 3]} start={c5[6]} color={RED} />
      </Svg>
      {all.map(([p, s], i) => <PillN key={i} g={GS} at={p} start={s} />)}
      <Hl g={GS} at={[0, 1]} start={wd(scene, 2, 'left')} end={at(scene, 3)} color={C.blue} />
      <Hl g={GS} at={[1, 0]} start={wd(scene, 2, 'below')} end={at(scene, 3)} color={VIO} />
      <Hl g={GS} at={[4, 5]} start={wd(scene, 7, 'far')} end={c7[3] + 60} color={C.blue} />
      <Hl g={GS} at={[5, 4]} start={wd(scene, 7, 'far', 0, 8)} end={c7[3] + 60} color={VIO} />
      <Bubble g={GS} at={[1, 1]} start={wd(scene, 2, 'bug')} end={at(scene, 3)} />
      <PillN g={GS} at={[2, 2]} start={zero} value={0} bg={RED} color="#fff" />
      <PillN g={GS} at={[3, 3]} start={zero + 4} value={0} bg={RED} color="#fff" />
      <PillN g={GS} at={[5, 5]} start={c7[3]} value={84} bg={OK} color="#fff" />
      <Win from={0} to={L8}>
        <Chip x={1000} y={170} start={wd(scene, 0, 'on')} color={VIO} soft size={48}>number on a dot = safe paths to it</Chip>
      </Win>
      <Win from={wd(scene, 2, 'adds')} to={L8}>
        <Chip x={1000} y={290} start={wd(scene, 2, 'adds')} color={GRN} soft size={48}>number = left + below</Chip>
      </Win>
      <Label x={1450} y={430} start={wd(scene, 2, 'bug')} end={at(scene, 3)} size={48} color={C.muted}>the bug came from one of those</Label>
      <EqSplit x={1000} y={540} size={72} end={L8} parts={[[T`42`, c7[0]], [T`{}+ 42`, c7[2]], [T`= 84`, c7[3]]]} lastColor={OK} />
      <Win from={L8} to={INF}>
        <Chip x={1380} y={250} center start={L8} color={GRN} size={56}>When to use it</Chip>
        <Label x={1380} y={360} start={wd(scene, 8, 'when', 1)} size={52} weight={800}>many blocked dots</Label>
        <Label x={1380} y={450} start={wd(scene, 8, 'filling')} size={52} weight={800} color={GRN}>fill the grid</Label>
        <Label x={1380} y={540} start={wd(scene, 8, 'never')} size={52} weight={800} color={VIO}>nothing counted twice</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const MiniLattice: React.FC<{ x: number; y: number; start: number; path: Pt[]; stamps?: boolean; sp?: number; pathStart: number }> = ({ x, y, start, path, stamps = false, sp = 38, pathStart }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g: G = { ox: x, oy: y, sp, n: 5 };
  const idx = [0, 1, 2, 3, 4, 5];
  return (
    <g opacity={ease(f, start, 10)}>
      {idx.map((i) => (
        <g key={i}>
          <line x1={PX(g, 0)} y1={PY(g, i)} x2={PX(g, 5)} y2={PY(g, i)} stroke="#d9dde3" strokeWidth={3} />
          <line x1={PX(g, i)} y1={PY(g, 0)} x2={PX(g, i)} y2={PY(g, 5)} stroke="#d9dde3" strokeWidth={3} />
        </g>
      ))}
      <Walk g={g} pts={path} start={pathStart} step={3} color={stamps ? AMB : RED} width={7} />
      <circle cx={PX(g, 2)} cy={PY(g, 2)} r={10} fill={RED} />
      <circle cx={PX(g, 3)} cy={PY(g, 3)} r={10} fill={RED} />
      {stamps && <Stamp x={PX(g, 2) - 24} y={PY(g, 2) - 20} start={pathStart + 40} r={17} />}
      {stamps && <Stamp x={PX(g, 3) + 24} y={PY(g, 3) + 20} start={pathStart + 52} r={17} />}
    </g>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; dimAt: number; head: string; headAt: number; struck: number; children?: React.ReactNode }> = ({ x, y, start, dimAt, head, headAt, struck, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (1 - 0.55 * ease(f, dimAt, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 310, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ position: 'absolute', left: 24, top: 14, height: 70, padding: '0 28px', display: 'flex', alignItems: 'center', background: RED, color: '#fff', borderRadius: 999, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, headAt, 8) }}>{head}</div>
      <Strike x={14} y={46} w={220} start={struck} />
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end4 = wd(scene, 4, 'dot');
  const X = [60, 980], Y = [125, 445];
  const row = (t: number, y: number, size: number, parts: Part[], color?: string) => <EqSplit x={0} y={y} size={size} parts={parts} color={color} />;
  void row;
  const inCard = (cx: number, cy: number, y: number, size: number, parts: Part[], lastColor?: string) => <EqSplit x={cx + 30} y={cy + y} size={size} parts={parts} lastColor={lastColor} />;
  const miss: Pt[] = [[0, 0], [0, 2], [2, 2], [5, 2], [5, 5]];
  return (
    <>
      {/* B 72 */}
      <TrapCard x={X[0]} y={Y[0]} start={L[0]} dimAt={L[1]} head="B  72" headAt={wd(scene, 0, 'seventy-two')} struck={end4 + 4}>
        {null}
      </TrapCard>
      {inCard(X[0], Y[0], 112, 64, [[W('72 ='), wd(scene, 0, 'seventy-two')], [W('paths through both'), wd(scene, 0, 'paths')]])}
      <Chip x={X[0] + 30} y={Y[0] + 200} start={wd(scene, 0, 'the', 1)} color={RED} soft size={48}>the add-back, not the answer</Chip>
      {/* D 132 */}
      <TrapCard x={X[1]} y={Y[0]} start={L[1]} dimAt={L[2]} head="D  132" headAt={wd(scene, 1, 'one')} struck={end4 + 10} />
      {inCard(X[1], Y[0], 112, 64, [[W('132 ='), wd(scene, 1, 'one')], [W('(2, 2) taken away'), wd(scene, 1, 'two')]])}
      <Win from={wd(scene, 1, 'stopped')}><svg width={60} height={60} style={{ position: 'absolute', left: X[1] + 30, top: Y[0] + 200 }}><circle cx={30} cy={30} r={20} fill={RED} /></svg></Win>
      <Label x={X[1] + 104} y={Y[0] + 202} center={false} start={wd(scene, 1, 'stopped')} size={48} color={RED}>(3, 3) forgotten</Label>
      {/* A 12 */}
      <TrapCard x={X[0]} y={Y[1]} start={L[2]} dimAt={L[4]} head="A  12" headAt={wd(scene, 2, 'twelve')} struck={end4 + 16} />
      {inCard(X[0], Y[1], 96, 64, [[W('both groups of'), wd(scene, 2, 'both')], [W('120'), wd(scene, 2, 'one')]])}
      {inCard(X[0], Y[1], 156, 64, [[W('nothing added back'), wd(scene, 2, 'never')]])}
      {inCard(X[0], Y[1], 216, 64, [[T`252`, wd(scene, 3, 'two')], [T`{}- 240`, wd(scene, 3, 'two', 1)], [T`= 12`, wd(scene, 3, 'twelve')]])}
      <Chip x={X[0] + 560} y={Y[1] + 14} start={wd(scene, 3, 'seventy-two')} color={VIO} soft size={48}>72 twice</Chip>
      {/* E 168 */}
      <TrapCard x={X[1]} y={Y[1]} start={L[4]} dimAt={INF} head="E  168" headAt={wd(scene, 4, 'one')} struck={end4 + 22} />
      {inCard(X[1], Y[1], 112, 64, [[W('168 ='), wd(scene, 4, 'is')], [W('bad paths'), wd(scene, 4, 'bad')]])}
      {inCard(X[1], Y[1], 180, 64, [[W('they DO touch a dot'), wd(scene, 4, 'ones')]])}
      <Svg>
        <MiniLattice x={X[0] + 630} y={Y[1] + 297} start={wd(scene, 3, 'but')} path={STAIR} stamps pathStart={wd(scene, 3, 'but')} />
        <MiniLattice x={X[1] + 630} y={Y[1] + 297} start={wd(scene, 4, 'ones')} path={miss} pathStart={wd(scene, 4, 'ones')} />
      </Svg>
      <Chip x={960} y={770} center start={end4 + 34} color={OK} size={56}>C  84 ✓</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Lattice g={GW} />
      <Flag g={GW} start={wd(scene, 0, 'four', 1)} />
      <Bug g={GW} />
      <Sticky g={GW} pts={[[1, 1]]} start={wd(scene, 1, 'one')} />
      <Sticky g={GW} pts={[[3, 3]]} start={wd(scene, 1, 'three')} />
    </Svg>
    <EqSplit x={1000} y={250} size={64} parts={[[W('from (0, 0)'), wd(scene, 0, 'zero')], [W('to (4, 4)'), wd(scene, 0, 'to', 0)]]} />
    <EqSplit x={1000} y={380} size={64} parts={[[<span key="d" style={{ color: RED }}>dodge</span>, wd(scene, 1, 'dodge')], [W('(1, 1)'), wd(scene, 1, 'one')], [W('and (3, 3)'), wd(scene, 1, 'and')]]} />
    <Chip x={1000} y={540} start={wd(scene, 1, 'how')} color={VIO} size={64}>How many paths?</Chip>
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const ans = L4 + 3;
  const tl = (a: string) => T`\text{${a}}`;
  return (
    <>
      <Svg>
        <Lattice g={GW} />
        <Box g={GW} a={[0, 0]} b={[1, 1]} color={TEAL} start={wd(scene, 1, 'one')} end={wd(scene, 1, 'three')} />
        <Box g={GW} a={[1, 1]} b={[4, 4]} color={VIO} start={wd(scene, 1, 'twenty')} end={wd(scene, 1, 'three')} />
        <Box g={GW} a={[0, 0]} b={[3, 3]} color={VIO} start={wd(scene, 1, 'three')} end={L2} />
        <Box g={GW} a={[3, 3]} b={[4, 4]} color={TEAL} start={wd(scene, 1, 'twenty', 1)} end={L2} />
        <Box g={GW} a={[0, 0]} b={[1, 1]} color={TEAL} start={wd(scene, 2, 'two')} end={L3} />
        <Box g={GW} a={[1, 1]} b={[3, 3]} color={AMB} start={wd(scene, 2, 'six')} end={L3} />
        <Box g={GW} a={[3, 3]} b={[4, 4]} color={VIO} start={wd(scene, 2, 'two', 1)} end={L3} />
        <Sticky g={GW} pts={[[1, 1], [3, 3]]} />
        <Flag g={GW} />
        <Bug g={GW} />
        <Tag g={GW} at={[0.5, 0.5]} start={wd(scene, 2, 'two')} end={L3} color={TEAL}>2</Tag>
        <Tag g={GW} at={[2, 2]} start={wd(scene, 2, 'six')} end={L3} color={AMB}>6</Tag>
        <Tag g={GW} at={[3.5, 3.5]} start={wd(scene, 2, 'two', 1)} end={L3} color={VIO}>2</Tag>
      </Svg>
      <EqSplit x={920} y={140} size={60} parts={[[T`\dbinom{8}{4} =`, wd(scene, 0, 'eight', 1)], [T`70`, wd(scene, 0, 'seventy')]]} />
      <EqSplit x={920} y={310} size={56} parts={[[tl('through ') + T`(1,1)\text{:}`, wd(scene, 1, 'one')], [T`2 \times 20`, wd(scene, 1, 'two')], [T`= 40`, wd(scene, 1, 'forty')]]} lastColor={RED} />
      <EqSplit x={920} y={405} size={56} parts={[[tl('through ') + T`(3,3)\text{:}`, wd(scene, 1, 'three')], [T`20 \times 2`, wd(scene, 1, 'twenty', 1)], [T`= 40`, wd(scene, 1, 'forty', 1)]]} lastColor={RED} />
      <EqSplit x={920} y={500} size={56} parts={[[T`\text{through both: }`, L2], [T`2`, wd(scene, 2, 'two')], [T`{}\times 6`, wd(scene, 2, 'six')], [T`{}\times 2`, wd(scene, 2, 'two', 1)], [T`= 24`, wd(scene, 2, 'twenty-four')]]} lastColor={RED} />
      <EqSplit x={920} y={625} size={64} parts={[[T`70`, wd(scene, 3, 'seventy')], [T`{}- 40`, wd(scene, 3, 'forty')], [T`{}- 40`, wd(scene, 3, 'forty', 1)], [T`{}+ 24`, wd(scene, 3, 'twenty-four')], [T`=`, wd(scene, 3, 'come')], [<Swap key="s" at={ans} q="?" a="14" />, wd(scene, 3, 'come')]]} />
      <Chip x={1370} y={750} center start={ans} color={OK} size={56}>14 safe paths</Chip>
      <Confetti x={1370} y={650} start={end} seed={7} />
      <Chime start={end} />
      {L1 < 0 && null}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const a = wd(scene, 1, 'taken'), b = wd(scene, 1, 'away');
  return (
    <>
      <Svg>
        <Lattice g={GM} />
        <Walk g={GM} pts={STAIR} start={L1 + 4} step={4} color={AMB} width={10} bug />
        <Sticky g={GM} pts={[[2, 2], [3, 3]]} />
        <Flag g={GM} />
        <Stamp x={PX(GM, 2) - 42} y={PY(GM, 2) - 42} start={a} />
        <Stamp x={PX(GM, 3) + 42} y={PY(GM, 3) + 42} start={b} />
        <Stamp x={PX(GM, 2.5)} y={PY(GM, 3.5)} start={wd(scene, 1, 'come')} plus color={OK} />
      </Svg>
      <Chip x={1000} y={170} start={wd(scene, 0, 'big')} color={GRN} size={56}>all paths</Chip>
      <Chip x={1000} y={290} start={wd(scene, 0, 'take')} color={RED} soft size={56}>− through dot 1</Chip>
      <Chip x={1000} y={410} start={wd(scene, 0, 'each')} color={RED} soft size={56}>− through dot 2</Chip>
      <Chip x={1000} y={530} start={wd(scene, 0, 'add')} color={OK} soft size={56}>+ through both</Chip>
      <Label x={1380} y={690} start={wd(scene, 1, 'once')} size={56} weight={900} color={GRN}>taken away just once</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun exploring!" />
      {L2 < 0 && null}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': SolAll,
  'sol1-each': SolEach,
  'sol1-both': SolBoth,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the big lattice with two glowing sticky dots and a path that dodges them. No answer, no numbers.
export const Thumb: React.FC = () => {
  const g: G = { ox: 70, oy: 590, sp: 100, n: 5 };
  const path: Pt[] = [[0, 0], [3, 0], [3, 2], [4, 2], [4, 5], [5, 5]];
  const V = expand(path);
  const d = V.map(([x, y], k) => `${k ? 'L' : 'M'}${PX(g, x)},${PY(g, y)}`).join(' ');
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Sticky', 'Dots', <span key="u" style={{ color: RED }}>Ahead!</span>]}>
      <svg width={640} height={660} viewBox="0 0 640 660">
        <Lattice g={g} labels={false} />
        <path d={d} fill="none" stroke={GRN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="22 16" />
        {[[2, 2], [3, 3]].map(([x, y]) => (
          <g key={x}>
            <circle cx={PX(g, x)} cy={PY(g, y)} r={46} fill={RED} opacity={0.28} />
            <circle cx={PX(g, x)} cy={PY(g, y)} r={26} fill={RED} />
          </g>
        ))}
        <FlagShape x={PX(g, 5)} y={PY(g, 5)} k={1.3} />
        <BugShape x={PX(g, 0)} y={PY(g, 0)} rot={90} k={1.5} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
