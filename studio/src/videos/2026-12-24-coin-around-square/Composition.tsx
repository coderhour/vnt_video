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

export const SLUG = '2026-12-24-coin-around-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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


// ---------- geometry (px). G0 / GV are off-scale on purpose (verify.py), GT is true to scale: side = 2π × coin radius ----------
const PI = Math.PI;
type G = { cx: number; cy: number; w: number; h: number; rc: number };
const G0: G = { cx: 960, cy: 470, w: 320, h: 320, rc: 90 };
const GT: G = { cx: 960, cy: 470, w: 377, h: 377, rc: 60 };
const GV: G = { cx: 960, cy: 470, w: 480, h: 220, rc: 70 };
type View = { x: number; y: number; k: number };
const FULL: View = { x: 960, y: 470, k: 1 };
const lerpV = (a: View, b: View, t: number): View => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, k: a.k + (b.k - a.k) * t });
const mp = (g: G, v: View) => (px: number, py: number): [number, number] => [v.x + (px - g.cx) * v.k, v.y + (py - g.cy) * v.k];
const sides = (g: G) => ({ x0: g.cx - g.w / 2, x1: g.cx + g.w / 2, y0: g.cy - g.h / 2, y1: g.cy + g.h / 2 });

/** Path `off` px outside the rectangle (negative = inside), clockwise from the top middle. */
const loop = (g: G, off: number) => {
  const { x0, x1, y0, y1 } = sides(g);
  const r = Math.abs(off), sw = off > 0 ? 1 : 0;
  if (off < 0) return `M ${g.cx} ${y0 + r} H ${x1 - r} V ${y1 - r} H ${x0 + r} V ${y0 + r} H ${g.cx}`;
  return `M ${g.cx} ${y0 - r} H ${x1} A ${r} ${r} 0 0 ${sw} ${x1 + r} ${y0} V ${y1} A ${r} ${r} 0 0 ${sw} ${x1} ${y1 + r} H ${x0} A ${r} ${r} 0 0 ${sw} ${x0 - r} ${y1} V ${y0} A ${r} ${r} 0 0 ${sw} ${x0} ${y0 - r} H ${g.cx}`;
};
const plen = (g: G) => 2 * g.w + 2 * g.h + 2 * PI * g.rc;
/** Coin center after s px along its center path (start: top middle, going right). On a corner arc it pivots on the corner point. */
const pathPos = (g: G, s: number) => {
  const { x0, x1, y0, y1 } = sides(g);
  const r = g.rc, q = (PI / 2) * r;
  let u = ((s % plen(g)) + plen(g)) % plen(g);
  const arc = (cx: number, cy: number, from: number) => ({ x: cx + r * Math.cos(from + u / r), y: cy + r * Math.sin(from + u / r) });
  if (u < g.w / 2) return { x: g.cx + u, y: y0 - r };
  u -= g.w / 2;
  if (u < q) return arc(x1, y0, -PI / 2);
  u -= q;
  if (u < g.h) return { x: x1 + r, y: y0 + u };
  u -= g.h;
  if (u < q) return arc(x1, y1, 0);
  u -= q;
  if (u < g.w) return { x: x1 - u, y: y1 + r };
  u -= g.w;
  if (u < q) return arc(x0, y1, PI / 2);
  u -= q;
  if (u < g.h) return { x: x0 - r, y: y1 - u };
  u -= g.h;
  if (u < q) return arc(x0, y0, PI);
  u -= q;
  return { x: x0 + u, y: y0 - r };
};

const EDGE = '#333333';
const FILL = '#f1f3f5';

/** The square / rectangle figure; children are drawn in its own coordinates. */
const Fig: React.FC<{ g: G; v: View; start?: number; end?: number; glow?: number; children?: React.ReactNode }> = ({ g, v, start = 0, end = INF, glow = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const { x0, y0 } = sides(g);
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <g transform={`translate(${v.x - g.cx * v.k} ${v.y - g.cy * v.k}) scale(${v.k})`}>
        <rect x={x0} y={y0} width={g.w} height={g.h} fill={FILL} stroke={EDGE} strokeWidth={6} strokeLinejoin="round" />
        {glow > 0 && <rect x={x0} y={y0} width={g.w} height={g.h} fill="none" stroke={VIO} strokeWidth={14} opacity={glow} />}
        {children}
      </g>
    </svg>
  );
};

/** The coin at path distance s; the dot turns by s / coin radius (sides and corner pivots alike). */
const CoinSvg: React.FC<{ g: G; s?: number; opacity?: number; marker?: boolean }> = ({ g, s = 0, opacity = 1, marker = true }) => {
  if (opacity <= 0) return null;
  const p = pathPos(g, s);
  const a = PI / 2 + s / g.rc;
  const r = g.rc;
  const dx = p.x + 0.66 * r * Math.cos(a), dy = p.y + 0.66 * r * Math.sin(a);
  return (
    <g opacity={opacity}>
      <circle cx={p.x} cy={p.y} r={r} fill={VIO} stroke="#5b43dd" strokeWidth={r * 0.07} />
      {marker && <line x1={p.x} y1={p.y} x2={dx} y2={dy} stroke="#fff" strokeWidth={r * 0.1} strokeLinecap="round" />}
      {marker && <circle cx={dx} cy={dy} r={r * 0.2} fill="#fff" />}
    </g>
  );
};

/** Dashed center path, drawn on up to fraction p. */
const DPath: React.FC<{ g: G; p: number; id: string }> = ({ g, p, id }) => {
  if (p <= 0) return null;
  const len = plen(g);
  return (
    <g>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={-2000} y={-2000} width={6000} height={6000}>
          <path d={loop(g, g.rc)} fill="none" stroke="#fff" strokeWidth={30} strokeDasharray={`${p * len} ${len * 2}`} />
        </mask>
      </defs>
      <path d={loop(g, g.rc)} fill="none" stroke={GRN} strokeWidth={4} strokeDasharray="18 12" mask={`url(#${id})`} />
    </g>
  );
};

/** The four corner points with the start angle of their quarter arc: top right, bottom right, bottom left, top left. */
const corners = (g: G): [number, number, number][] => {
  const { x0, x1, y0, y1 } = sides(g);
  return [[x1, y0, -90], [x1, y1, 0], [x0, y1, 90], [x0, y0, 180]];
};
const quarter = (cx: number, cy: number, r: number, deg: number) => {
  const p = (d: number) => `${cx + r * Math.cos((d * PI) / 180)} ${cy + r * Math.sin((d * PI) / 180)}`;
  return `M ${p(deg)} A ${r} ${r} 0 0 1 ${p(deg + 90)}`;
};

/** The four corner arcs; from `join` they slide together into one circle centered at `to` (g-space), scaled by ts. */
const Arcs: React.FC<{ g: G; start: number; end?: number; join?: number; to?: [number, number]; ts?: number; w?: number }> = ({ g, start, end = INF, join = INF, to = [0, 0], ts = 1, w = 10 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = f >= join ? ease(f, join, 40) : 0;
  return (
    <g fill="none" stroke={GRN} strokeWidth={w} strokeLinecap="round" opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>
      {corners(g).map(([cx, cy, deg]) => (
        <g key={deg} transform={`translate(${cx + (to[0] - cx) * p} ${cy + (to[1] - cy) * p}) scale(${1 + (ts - 1) * p})`}>
          <path d={quarter(0, 0, g.rc, deg)} />
        </g>
      ))}
    </g>
  );
};

/** A line (g-space) that draws on from `start`. */
const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color: string; w?: number }> = ({ x1, y1, x2, y2, start, end = INF, color, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="butt" opacity={1 - ease(f, end - 7, 7)} />;
};

const CHOICES = ['3', '4', '5', '6', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number }> = ({ x, y, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const cardStyle = (x: number, y: number, w: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36 });
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
/** The bank prompt, verbatim. m = highlight frames: radius, outside, sides, touching, slipping, turns. */
const QCard: React.FC<{ m?: number[] }> = ({ m = [] }) => {
  const f = useCurrentFrame();
  const q = (i: number) => m[i] ?? INF;
  return (
    <div style={{ ...cardStyle(60, 140, 860), ...fadeUp(f, 0, 8) }}>
      A coin with a {mk(q(0), 'radius of 2 cm')} rolls {mk(q(4), 'without slipping')} once around the {mk(q(1), 'outside of a square')} with {mk(q(2), <>sides of <Tex tex={T`4\pi`} size={48} /> cm</>)}, {mk(q(3), 'always touching')} it. {mk(q(5), 'How many full turns')} does the coin make?
    </div>
  );
};
const QCardVar: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle(60, 140, 860), ...fadeUp(f, 0, 8) }}>
      Your turn! A coin with a radius of 5{'\u00a0'}cm rolls without slipping once around the outside of a rectangle, <Tex tex={T`20\pi`} size={48} /> cm by <Tex tex={T`10\pi`} size={48} /> cm. How many full turns does the coin make?
    </div>
  );
};

/** The rule chip of solution 1. */
const RuleChip: React.FC<{ x: number; start: number; pulse?: number; pad?: number }> = ({ x, start, pulse = INF, pad = 26 }) => {
  const f = useCurrentFrame();
  const p = f >= pulse && f < pulse + 36 ? Math.sin((PI * (f - pulse)) / 36) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: 135, opacity: ease(f, start, 10), transform: `scale(${1 + 0.06 * p})`, background: '#fff', border: `5px solid ${GRN}`, color: GRN, borderRadius: 999, padding: `4px ${pad}px`, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      1 turn ↔ center moves 4π
    </div>
  );
};

const NotToScale: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <Chip x={x} y={y} center start={0} color={C.muted} soft>Not to scale</Chip>
);

/** The off-scale question figure with its two labels (radius 2, side 4π). */
const PreFig: React.FC<{ v: View; s?: number; two?: number; four?: number; ghost?: number; children?: React.ReactNode }> = ({ v, s = 0, two = 0, four = 0, ghost = 1, children }) => {
  const g = G0;
  const { y0, y1 } = sides(g);
  const m = mp(g, v);
  const [tx, ty] = m(g.cx + s + g.rc, y0 - g.rc);
  const [fx, fy] = m(g.cx, y1);
  return (
    <>
      <Fig g={g} v={v}>
        <CoinSvg g={g} s={s} opacity={ghost} />
        <Seg x1={g.cx + s} y1={y0 - g.rc} x2={g.cx + s + g.rc} y2={y0 - g.rc} start={two} color={AMB} w={8} />
        {children}
      </Fig>
      <Label x={tx + 16} y={ty - 34} start={two} center={false} size={56} weight={900} color={AMB}>2</Label>
      <Eq x={fx} y={fy + 10} center start={four} tex={T`4\pi`} size={60} />
    </>
  );
};

const Wd = (scene: Scene) => (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const roll = wf(scene, 0, 'rolls');
  const s = 80 * ease(f, roll, 45);
  const back = ease(f, roll + 55, 12);
  return (
    <>
      <PreFig v={FULL} s={s * (1 - back)} />
      <NotToScale x={960} y={725} />
      <Chip x={1180} y={180} start={wf(scene, 0, 'spins')} color={VIO} size={64}>↻ ?</Chip>
    </>
  );
};

// ---------- question / asked / pause ----------
const SIDE: View = { x: 1400, y: 420, k: 0.85 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = G0;
  const v = lerpV(FULL, SIDE, ease(f, 0, 26));
  const two = w(1, 'two centimeters'), four = w(2, 'four pi');
  const pulses = [w(3, 'three'), w(3, 'four'), w(3, 'five'), w(3, 'six'), w(3, 'eight')];
  const m = [two, w(1, 'outside'), four, w(2, 'always'), w(2, 'never slips'), w(3, 'how many')];
  return (
    <>
      <PreFig v={v} two={two} four={four} />
      <NotToScale x={1400} y={690} />
      <QCard m={m} />
      <ChoiceRow x={60} y={725} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = G0;
  const lap = ease(f, w(1, 'in one'), 60);
  const len = 4 * (g.w - 100);
  return (
    <>
      <PreFig v={SIDE}>
        {lap > 0 && <path d={loop(g, -50)} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" opacity={0.35} strokeDasharray={`${lap * len} ${len * 2}`} />}
      </PreFig>
      <NotToScale x={1400} y={690} />
      <QCard />
      <ChoiceRow x={60} y={725} />
      <Chip x={60} y={525} start={w(0, "coin's radius")} color={GRN} soft>coin: radius 2</Chip>
      <Chip x={500} y={525} start={w(0, 'each side')} color={C.blue} soft>each side: 4π</Chip>
      <Chip x={60} y={620} start={w(1, 'we want')} color={VIO} size={52}>Goal: full turns in one lap</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <PreFig v={{ x: 1190, y: 460, k: 0.7 }} />
    <NotToScale x={1190} y={690} />
    <QCard />
    <ChoiceRow x={60} y={725} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: flat road ----------
const Flat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const R = 100, Y = 640, X0 = 646;
  const X1 = X0 + 2 * PI * R;
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const t0 = L2 + 6, t1 = L2 + 66;
  const x = X0 + (X1 - X0) * ease(f, t0, t1 - t0);
  const cy = Y - R;
  const a = PI / 2 + (x - X0) / R;
  const dot = ease(f, w(0, 'dot'), 10);
  const dx = x + 0.66 * R * Math.cos(a), dy = cy + 0.66 * R * Math.sin(a);
  const mid = (X0 + X1) / 2;
  const seg = ease(f, w(2, 'unrolled'), 24);
  const arrow = ease(f, w(3, 'moved'), 22);
  return (
    <>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={300} y1={Y} x2={1620} y2={Y} stroke={EDGE} strokeWidth={10} strokeLinecap="round" />
        {f >= L4 && <circle cx={X0} cy={cy} r={R} fill={VIO} opacity={0.18} />}
        <circle cx={x} cy={cy} r={R} fill={VIO} stroke="#5b43dd" strokeWidth={7} />
        {dot > 0 && (
          <g opacity={dot}>
            <line x1={x} y1={cy} x2={dx} y2={dy} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
            <circle cx={dx} cy={dy} r={20 * dot} fill="#fff" />
          </g>
        )}
        {f >= t0 && <line x1={X0} y1={Y - 22} x2={X0} y2={Y + 22} stroke={GRN} strokeWidth={9} strokeLinecap="round" />}
        {f >= t1 && <line x1={X1} y1={Y - 22} x2={X1} y2={Y + 22} stroke={GRN} strokeWidth={9} strokeLinecap="round" />}
        {seg > 0 && <line x1={X0} y1={Y} x2={X0 + (X1 - X0) * seg} y2={Y} stroke={VIO} strokeWidth={16} opacity={0.85} />}
        {f >= L4 && arrow > 0 && (
          <g stroke={GRN} fill={GRN} strokeWidth={9} strokeLinecap="round">
            <line x1={X0} y1={cy} x2={X0} y2={380} strokeDasharray="6 12" strokeWidth={5} />
            <line x1={X1} y1={cy} x2={X1} y2={380} strokeDasharray="6 12" strokeWidth={5} />
            <line x1={X0} y1={380} x2={X0 + (X1 - X0 - 26) * arrow} y2={380} />
            {arrow > 0.95 && <polygon points={`${X1},380 ${X1 - 34},362 ${X1 - 34},398`} stroke="none" />}
          </g>
        )}
      </svg>
      <Chip x={mid} y={445} center start={w(1, 'one full')} end={L4} color={GRN} soft size={56}>1 turn</Chip>
      <EqSplit x={mid} y={690} center parts={[[T`2\pi \times 2 =`, w(2, 'two pi')], [T`4\pi`, w(2, 'which is four', 2)]]} />
      <Eq x={mid} y={285} center start={w(3, 'four pi')} tex={T`4\pi`} size={64} color={GRN} />
      <RuleChip x={60} start={w(3, 'one turn')} />
    </>
  );
};

// ---------- solution 1: the path ----------
const SolPath: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = GT;
  const { x0, x1, y0, y1 } = sides(g);
  const r = g.rc;
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4);
  const lap = ease(f, 12, 140);
  const tip0 = w(2, 'tips'), tip1 = w(2, 'side', 0, 8);
  const ZOOM: View = { x: 1100 - 188.5 * 1.1, y: 340 + 188.5 * 1.1, k: 1.1 };
  const zoom = ease(f, L3, 26) * (1 - ease(f, L5, 24));
  const v = lerpV(FULL, ZOOM, zoom);
  const s = f < L3 ? plen(g) * lap : (g.w / 2) * ease(f, L3, tip0 - L3 - 4) + (PI / 2) * r * ease(f, tip0, tip1 - tip0);
  const lit = [w(1, 'along'), w(1, 'four sides'), w(1, 'four sides', 0, 8), w(1, 'four sides', 0, 16)];
  const lines = [[x0, y0 - r, x1, y0 - r], [x1 + r, y0, x1 + r, y1], [x1, y1 + r, x0, y1 + r], [x0 - r, y1, x0 - r, y0]];
  const one = w(0, 'two centimeters');
  const m = mp(g, v);
  const c45 = Math.SQRT1_2;
  const [tx, ty] = m(x1 + r * c45 * 1.2, y0 - r * c45 * 1.2);
  const to: [number, number] = [1640, 440];
  return (
    <>
      <Fig g={g} v={v}>
        <DPath g={g} p={lap} id="dp1" />
        {lines.map((l, i) => <g key={i} opacity={0.8}><Seg x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} start={lit[i]} end={L3} color={GRN} w={12} /></g>)}
        <Seg x1={g.cx + 100} y1={y0 - r} x2={g.cx + 100} y2={y0} start={one} end={L3} color={AMB} w={8} />
        {f >= w(3, 'swings') && f < L5 + 20 && <path d={quarter(x1, y0, r, -90)} fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" opacity={ease(f, w(3, 'swings'), 12)} />}
        <Seg x1={x1} y1={y0} x2={x1 + r * c45} y2={y0 - r * c45} start={w(3, 'radius')} end={L5 + 30} color={AMB} w={8} />
        {f >= L3 && f < L5 && <circle cx={x1} cy={y0} r={12} fill={RED} />}
        <CoinSvg g={g} s={s} marker={f >= L3} opacity={f >= w(3, 'swings') ? 0.35 : 1} />
        <Arcs g={g} start={w(4, 'four')} join={w(4, 'one full')} to={to} ts={1.3} />
        <Seg x1={to[0]} y1={to[1]} x2={to[0] + r * 1.3} y2={to[1]} start={w(4, 'radius two', 1, 6)} color={AMB} w={8} />
      </Fig>
      <Label x={g.cx + 122} y={y0 - r + 2} start={one + 8} end={L3} center={false} size={52} weight={900} color={AMB}>2</Label>
      <Eq x={g.cx} y={y0 + 20} center start={w(1, 'four pi')} end={L3} tex={T`4\pi`} size={60} color={GRN} />
      <Win from={0} to={L3}>
        <EqSplit x={60} y={320} parts={[[T`4 \times 4\pi`, w(1, 'four sides')], [T`= 16\pi`, w(1, 'sixteen')]]} />
      </Win>
      <Label x={tx + 14} y={ty - 56} start={w(3, 'radius two', 1)} end={L5 + 30} size={56} weight={900} color={AMB}>2</Label>
      <Eq x={60} y={320} start={L5 + 20} tex={T`4 \times 4\pi = 16\pi`} size={60} />
      <Label x={to[0] + 34} y={to[1] - 60} start={w(4, 'radius two', 1, 6)} size={52} weight={900} color={AMB}>2</Label>
      <EqSplit x={1640} y={570} center parts={[[T`2\pi \times 2`, w(4, 'two pi')], [T`= 4\pi`, w(4, 'four pi')]]} />
      <RuleChip x={1240} start={0} pad={12} />
    </>
  );
};

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = GT;
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 2);
  const r = w(2, 'five');
  const beat = f >= r ? Math.sin(PI * Math.min(1, (f - r) / 20)) : 0;
  return (
    <>
      <Fig g={g} v={{ x: 1420, y: 420, k: 0.85 + 0.05 * beat }}>
        <DPath g={g} p={1} id="dp2" />
        <CoinSvg g={g} />
      </Fig>
      <RuleChip x={60} start={0} pulse={L2 + 10} />
      <EqSplit x={100} y={260} size={64} parts={[[T`16\pi`, w(0, 'sixteen')], [T`+\;4\pi`, w(0, 'four pi')], [T`= 20\pi`, w(0, 'twenty')]]} />
      <EqSplit x={100} y={400} size={64} parts={[[T`20\pi`, w(1, 'twenty')], [T`\div\;4\pi`, w(1, 'divided')]]} />
      {f >= r && (
        <div style={{ position: 'absolute', left: 100, top: 530, transform: `scale(${pop(f, r)})`, transformOrigin: '0 50%', whiteSpace: 'nowrap' }}>
          <Tex tex={T`= 5`} size={150} color={OK} />
        </div>
      )}
      <ChoiceRow x={60} y={760} greenAt={r} />
      <Confetti x={700} y={600} start={r} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the bonus turn ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = GT;
  const { x0, x1, y0, y1 } = sides(g);
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const r0 = w(1, 'four pi'), r1 = w(1, 'own edge', 1);
  const roll = ease(f, r0, r1 - r0);
  const t0 = w(3, 'swings'), t1 = w(3, 'the side', 1, 8);
  const tip = ease(f, t0, t1 - t0);
  // coin: top middle -> left end of the top side (fades) -> rolls the whole top side (1 turn) -> tips round the corner
  const s = f < r0 - 10 ? -g.w / 2 : -g.w / 2 + g.w * roll + (PI / 2) * g.rc * tip;
  const p = pathPos(g, s);
  const ang = -PI / 2 + (PI / 2) * tip;
  const glow = 0.4 + 0.2 * Math.sin(f / 7);
  const c4 = w(2, 'four sides');
  const q = w(4, 'quarter');
  const tags: [number, number][] = [[g.cx, y0 + 30], [x1 + 110, g.cy - 30], [g.cx, y1 + 8], [x0 - 110, g.cy - 30]];
  return (
    <>
      <Fig g={g} v={FULL} glow={glow}>
        {roll > 0 && <line x1={x0} y1={y0} x2={x0 + g.w * roll} y2={y0} stroke={VIO} strokeWidth={18} />}
        <CoinSvg g={g} s={s} opacity={ease(f, L2, 10)} />
        {f >= L4 && (
          <g stroke="#4b5563" fill="#4b5563" opacity={ease(f, L4, 10) * (1 - ease(f, at(scene, 5), 10))}>
            <line x1={p.x} y1={p.y} x2={p.x + 100 * Math.cos(ang)} y2={p.y + 100 * Math.sin(ang)} strokeWidth={9} strokeLinecap="round" />
            <polygon points={[[126, 0], [94, -18], [94, 18]].map(([a, b]) => `${p.x + a * Math.cos(ang) - b * Math.sin(ang)},${p.y + a * Math.sin(ang) + b * Math.cos(ang)}`).join(' ')} stroke="none" />
          </g>
        )}
        {f >= L4 && <circle cx={x1} cy={y0} r={12} fill={RED} />}
      </Fig>
      {tags.map(([x, y], i) => (
        <Chip key={i} x={x} y={y} center start={i === 0 ? w(1, 'one turn') : c4 + i * 6} color={VIO}>1 turn</Chip>
      ))}
      <EqSplit x={60} y={300} size={72} parts={[[W('4 turns'), w(2, 'four turns')]]} />
      {[[1370, 172], [1270, 668], [650, 668], [550, 172]].map(([x, y], i) => (
        <Chip key={i} x={x} y={y} center start={q + i * 8} color={AMB}>¼ turn</Chip>
      ))}
      <EqSplit x={60} y={385} size={64} parts={[[T`4 \times \dfrac{1}{4}`, w(4, 'four corners')]]} />
      <EqSplit x={60} y={545} size={64} parts={[[W('= 1 bonus turn'), w(4, 'one whole')]]} />
      <EqSplit x={60} y={660} size={76} lastColor={OK} parts={[[T`4 + 1`, w(5, 'four plus')], [T`= 5`, w(5, 'five')]]} />
      <Label x={1430} y={390} w={450} center={false} start={w(6, 'edge')} size={52} weight={900} color={GRN}>Edge is easy to measure? Use this way, and add the bonus turn!</Label>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const TW = 660, TH = 345;
const TX = [40, 720, 40, 720];
const TY = [130, 130, 495, 495];
const TLET = ['B', 'D', 'E', 'A'];
const TVAL = ['4', '6', '8', '3'];
const TrapCard: React.FC<{ i: number; start: number; active: boolean }> = ({ i, start, active }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 8) * (active ? 1 : 0.35);
  return (
    <>
      <div style={{ position: 'absolute', left: TX[i], top: TY[i], width: TW, height: TH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }} />
      <div style={{ position: 'absolute', left: TX[i] + 30, top: TY[i] + 16, fontSize: 56, fontWeight: 900, color: RED, opacity: o }}>{TLET[i]} · {TVAL[i]}</div>
    </>
  );
};
/** The wrong idea in words, struck through when it is refuted. */
const Idea: React.FC<{ i: number; start: number; strike: number; act: boolean; children: React.ReactNode }> = ({ i, start, strike, act, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: TX[i] + 30, top: TY[i] + 225, fontSize: 52, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (act ? 1 : 0.35) }}>
      {children}
      <div style={{ position: 'absolute', left: -6, top: 32, width: `calc((100% + 12px) * ${ease(f, strike, 12)})`, height: f >= strike ? 9 : 0, borderRadius: 5, background: RED }} />
    </div>
  );
};
const TRow: React.FC<{ i: number; parts: Part[]; act: boolean; end?: number }> = ({ i, parts, act, end }) => (
  <div style={{ opacity: act ? 1 : 0.35 }}>
    <EqSplit x={TX[i] + 30} y={TY[i] + 118} parts={parts} size={60} end={end} />
  </div>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = GT;
  const { x1, y0 } = sides(g);
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const cur = [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => f >= L[k]).pop() ?? 0;
  const act = (i: number) => Math.floor(cur / 2) === i;
  const V: View = { x: 1630, y: 390, k: 0.65 };
  const m = mp(g, V);
  const [qx, qy] = m(x1 + 40, y0 - 40);
  const flip = w(7, 'add the');
  const minus = w(6, 'four minus');
  const sum = w(4, 'four plus');
  return (
    <>
      {[0, 1, 2, 3].map((i) => <TrapCard key={i} i={i} start={i ? L[2 * i] - 4 : 0} active={act(i)} />)}
      <TRow i={0} act={act(0)} parts={[[T`16\pi`, w(0, 'sixteen')], [T`\div\;4\pi`, w(0, 'over')], [T`= 4`, w(0, 'over', 0, 24)]]} />
      <Idea i={0} act={act(0)} start={w(0, 'only')} strike={w(1, 'skips')}>sides only</Idea>
      <TRow i={1} act={act(1)} parts={[[T`5`, w(2, 'five')], [T`+\;1`, w(2, 'plus')], [T`= 6`, w(2, 'bonus', 0, 14)]]} />
      <Idea i={1} act={act(1)} start={w(3, 'already')} strike={w(3, 'only')}>bonus counted twice</Idea>
      <TRow i={2} act={act(2)} parts={[[T`4`, sum], [T`+\;4`, sum + 18], [T`= 8`, sum + 32]]} />
      <Idea i={2} act={act(2)} start={w(4, 'every corner')} strike={w(5, 'only')}>1 turn per corner</Idea>
      <TRow i={3} act={act(3)} end={flip} parts={[[T`4 - 1`, minus], [T`= 3`, minus + 20]]} />
      {f >= flip && <TRow i={3} act={act(3)} parts={[[T`4`, flip], [T`\textcolor{#21c45d}{+}\;1`, flip + 4]]} />}
      <Idea i={3} act={act(3)} start={w(6, 'took')} strike={flip}>bonus taken away</Idea>
      <Fig g={g} v={V}>
        <DPath g={g} p={f >= L[2] ? 1 : 0} id="dp3" />
        <CoinSvg g={g} />
        <Arcs g={g} start={w(1, 'corners')} end={L[2]} w={14} />
        <Arcs g={g} start={w(3, 'swing')} end={L[4]} w={14} />
        {f >= w(5, 'quarter') && f < L[6] && <path d={quarter(x1, y0, g.rc, -90)} fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" />}
        <Arcs g={g} start={w(5, 'all four')} end={L[6]} w={14} />
        <Arcs g={g} start={w(7, 'corners add')} w={14} />
      </Fig>
      <Label x={1640} y={620} w={470} start={w(1, 'turning')} end={L[2]} size={52} weight={900} color={OK}>corners turn it too</Label>
      <Label x={1640} y={620} w={470} start={w(3, 'includes')} end={L[4]} size={52} weight={900} color={OK}>center path = sides + swing</Label>
      <Chip x={qx + 46} y={qy - 78} center start={w(5, 'quarter')} end={L[6]} color={AMB}>¼</Chip>
      <Win from={w(5, 'all four')} to={L[6]}>
        <EqSplit x={1630} y={620} center size={64} parts={[[T`4 \times \dfrac{1}{4}`, w(5, 'all four')], [T`= 1`, w(5, 'whole')]]} />
      </Win>
      <Label x={1640} y={620} w={470} start={w(7, 'outside')} size={52} weight={900} color={OK}>outside: corners add turning</Label>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ v: View; five?: number; twenty?: number; ten?: number }> = ({ v, five = 0, twenty = 0, ten = 0 }) => {
  const g = GV;
  const { x1, y0, y1 } = sides(g);
  const m = mp(g, v);
  const [rx, ry] = m(g.cx + g.rc, y0 - g.rc);
  const [bx, by] = m(g.cx, y1);
  const [sx, sy] = m(x1, g.cy);
  return (
    <>
      <Fig g={g} v={v}>
        <CoinSvg g={g} />
        <Seg x1={g.cx} y1={y0 - g.rc} x2={g.cx + g.rc} y2={y0 - g.rc} start={five} color={AMB} w={8} />
      </Fig>
      <Label x={rx + 16} y={ry - 34} start={five} center={false} size={56} weight={900} color={AMB}>5</Label>
      <Eq x={bx} y={by + 10} center start={twenty} tex={T`20\pi`} size={60} />
      <Eq x={sx + 20} y={sy - 40} start={ten} tex={T`10\pi`} size={60} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = Wd(scene);
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VarFig v={{ x: 960, y: 430, k: 1 }} five={w(0, 'five')} twenty={w(1, 'twenty pi')} ten={w(1, 'ten pi')} />
      <NotToScale x={960} y={640} />
      <Chip x={960} y={742} center start={w(1, 'how many')} color={GRN} size={56}>How many full turns?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig v={{ x: 1150, y: 450, k: 0.65 }} />
    <NotToScale x={1150} y={650} />
    <QCardVar />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = GV;
  const L6 = at(scene, 5);
  const V2: View = { x: 1450, y: 410, k: 0.9 };
  const to: [number, number] = [g.cx + (1140 - V2.x) / V2.k, g.cy + (690 - V2.y) / V2.k];
  const pth = ease(f, w(0, 'along'), 60);
  const side = sq(scene, 0, 'twenty ten twenty ten sixty');
  const r = w(4, 'seven');
  return (
    <>
      <Fig g={g} v={V2}>
        <DPath g={g} p={pth} id="dp4" />
        <CoinSvg g={g} />
        <Seg x1={g.cx} y1={g.cy - g.h / 2 - g.rc} x2={g.cx + g.rc} y2={g.cy - g.h / 2 - g.rc} start={0} color={AMB} w={8} />
        <Arcs g={g} start={w(1, 'four corners')} join={w(1, 'one full')} to={to} />
        <Seg x1={to[0]} y1={to[1]} x2={to[0] + g.rc} y2={to[1]} start={w(1, 'radius five', 1, 4)} color={AMB} w={8} />
      </Fig>
      <Label x={V2.x + g.rc * V2.k + 16} y={V2.y - (g.h / 2 + g.rc) * V2.k - 80} start={0} center={false} size={56} weight={900} color={AMB}>5</Label>
      <Label x={1140 + g.rc * V2.k + 16} y={656} start={w(1, 'radius five', 1, 4)} center={false} size={56} weight={900} color={AMB}>5</Label>
      <NotToScale x={1450} y={592} />
      <Win from={0} to={L6}>
        <EqSplit x={60} y={180} size={56} parts={[[T`20\pi`, side[0]], [T`+\,10\pi`, side[1]], [T`+\,20\pi`, side[2]], [T`+\,10\pi`, side[3]], [T`= 60\pi`, side[4]]]} />
        <EqSplit x={60} y={285} parts={[[T`2\pi \times 5`, w(1, 'two pi')], [T`= 10\pi`, w(1, 'is ten')]]} />
        <EqSplit x={60} y={390} parts={[[T`60\pi + 10\pi`, w(2, 'total')], [T`= 70\pi`, w(2, 'seventy')]]} />
        <Chip x={60} y={495} start={w(2, 'one turn')} color={GRN} soft size={52}>1 turn: 2π × 5 = 10π</Chip>
        <EqSplit x={60} y={620} parts={[[T`70\pi`, w(3, 'seventy')], [T`\div\;10\pi`, w(3, 'over')]]} />
        <EqSplit x={60} y={715} size={100} lastColor={OK} parts={[[T`= 7`, r]]} />
      </Win>
      <Win from={L6} to={INF}>
        <EqSplit x={60} y={240} size={68} parts={[[T`60\pi`, w(5, 'sixty')], [W('of edge'), w(5, 'sixty', 0, 14)], [T`\to`, w(5, 'six turns')], [W('6 turns'), w(5, 'six turns')]]} />
        <EqSplit x={60} y={390} size={68} parts={[[T`6`, w(5, 'six turns', 0, 10)], [T`+\,1`, w(5, 'plus')], [T`= 7`, w(5, 'makes')], [<span key="c" style={{ color: OK }}>✓</span>, w(5, 'seven')]]} />
      </Win>
      <Chip x={1600} y={690} center start={r} color={OK} size={64}>7 full turns</Chip>
      <Confetti x={1500} y={620} start={r} seed={5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = GT;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Fig g={g} v={{ x: 1400, y: 440, k: 0.95 }} end={L3}>
        <DPath g={g} p={ease(f, w(0, 'center'), 50)} id="dp5" />
        <CoinSvg g={g} />
        <Arcs g={g} start={w(0, 'swings')} w={14} />
      </Fig>
      <Label x={60} y={230} center={false} w={980} start={w(0, 'big')} end={L2} size={64} weight={900}>A coin's center travels along the sides and swings around the corners</Label>
      <Label x={60} y={300} center={false} w={820} start={w(1, 'measure')} end={L3} size={68} weight={900} color={GRN}>Turns = center path ÷ coin's circumference</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Follow the center. Happy rolling!" />
    </>
  );
};
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flat': Flat,
  'sol1-path': SolPath,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the off-scale square, the coin and a spin arrow. No center path, no answer, no choices.
export const Thumb: React.FC = () => {
  const g = G0;
  const { x0, x1, y0, y1 } = sides(g);
  const cy = y0 - g.rc;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Spins?</span>]}>
      <svg width={640} height={640} viewBox="750 100 500 640">
        <rect x={x0} y={y0} width={g.w} height={g.h} fill={FILL} stroke={EDGE} strokeWidth={9} strokeLinejoin="round" />
        <circle cx={g.cx} cy={cy} r={g.rc} fill={VIO} stroke="#5b43dd" strokeWidth={6} />
        <line x1={g.cx} y1={cy} x2={g.cx} y2={cy + 60} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
        <circle cx={g.cx} cy={cy + 60} r={17} fill="#fff" />
        <line x1={g.cx} y1={cy} x2={g.cx - g.rc} y2={cy} stroke={AMB} strokeWidth={9} />
        <text x={g.cx - g.rc - 16} y={cy + 22} fontSize={66} fontWeight={900} textAnchor="end" fill={AMB}>2</text>
        <path d={`M ${g.cx + 70} ${cy - 85} A 110 110 0 0 1 ${g.cx + 110} ${cy + 5}`} fill="none" stroke={AMB} strokeWidth={11} strokeLinecap="round" />
        <polygon points={`${g.cx + 82},${cy + 2} ${g.cx + 138},${cy - 2} ${g.cx + 112},${cy + 46}`} fill={AMB} />
        <text x={g.cx + 150} y={cy - 30} fontSize={104} fontWeight={900} fill={AMB} fontFamily="inherit">?</text>
        <text x={(x0 + x1) / 2} y={y1 + 80} fontSize={72} fontWeight={900} textAnchor="middle" fill={C.ink}>4π</text>
      </svg>
    </ThumbFrame>
  );
};
