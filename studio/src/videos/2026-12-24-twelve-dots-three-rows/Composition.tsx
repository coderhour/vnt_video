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

export const SLUG = '2026-12-24-twelve-dots-three-rows';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const DOT = '#333333';
const CARD_FILL = '#fbeed3'; // the sewing card
const CARD_EDGE = '#dcb978';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth exact spoken word of line i (word timing from words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, t] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + t + off;
  }
  throw new Error(`word "${word}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- grid geometry ----------
type G = { cx: number; cy: number; sp: number; cols: number; rows: number };
const P = (g: G, c: number, r: number): [number, number] => [g.cx + (c - (g.cols - 1) / 2) * g.sp, g.cy + (r - (g.rows - 1) / 2) * g.sp];
const g43 = (cx: number, cy: number, sp: number): G => ({ cx, cy, sp, cols: 4, rows: 3 });
const g44 = (cx: number, cy: number, sp: number): G => ({ cx, cy, sp, cols: 4, rows: 4 });
type Pt = [number, number];

const Fig: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

type DS = { fill?: string; rad?: number; op?: number; ring?: string };
const Dots: React.FC<{ g: G; rad: number; start?: number; hole?: number; style?: (c: number, r: number, f: number) => DS | undefined }> = ({ g, rad, start = -12, hole = 0, style }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 10);
  const els: React.ReactNode[] = [];
  for (let r = 0; r < g.rows; r++) {
    for (let c = 0; c < g.cols; c++) {
      const [x, y] = P(g, c, r);
      const s = style?.(c, r, f) ?? {};
      const rr = s.rad ?? rad;
      els.push(
        <g key={`${c}-${r}`} opacity={(s.op ?? 1) * a}>
          <circle cx={x} cy={y} r={rr} fill={s.fill ?? DOT} />
          {hole > 0 && <circle cx={x} cy={y} r={rr} fill="#fff" stroke="#8a6a35" strokeWidth={6} opacity={hole} />}
          {s.ring && <circle cx={x} cy={y} r={rr + 9} fill="none" stroke={s.ring} strokeWidth={6} />}
        </g>,
      );
    }
  }
  return <>{els}</>;
};

/** A line between two grid points (fractional/off-grid allowed), drawn progressively; `ext` px beyond both ends. */
const Seg: React.FC<{ g: G; a: Pt; b: Pt; color: string; w?: number; start: number; end?: number; dur?: number; dash?: string; ext?: number; op?: number; head?: boolean }> = ({
  g, a, b, color, w = 8, start, end = INF, dur = 14, dash, ext = 0, op = 1, head = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = P(g, a[0], a[1]);
  const [x2, y2] = P(g, b[0], b[1]);
  const L = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
  const p = ease(f, start, dur);
  const sx = x1 - ux * ext, sy = y1 - uy * ext;
  const ex = sx + (x2 + ux * ext - sx) * p, ey = sy + (y2 + uy * ext - sy) * p;
  const hs = 22;
  return (
    <g opacity={op * (1 - ease(f, end - 7, 7))}>
      <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      {head && p > 0.9 && (
        <polygon points={`${ex},${ey} ${ex - ux * hs - uy * hs * 0.6},${ey - uy * hs + ux * hs * 0.6} ${ex - ux * hs + uy * hs * 0.6},${ey - uy * hs - ux * hs * 0.6}`} fill={color} />
      )}
    </g>
  );
};

const Poly: React.FC<{ g: G; pts: Pt[]; start: number; end?: number; fill?: string; fillOp?: number; stroke: string; w?: number; pulse?: number }> = ({
  g, pts, start, end = INF, fill, fillOp = 0.22, stroke, w = 8, pulse,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse === undefined ? 1 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * (pulse === undefined ? 1 : pl);
  const s = pts.map((p) => P(g, p[0], p[1]).join(',')).join(' ');
  return <polygon points={s} fill={fill ?? stroke} fillOpacity={fillOp} stroke={stroke} strokeWidth={w} strokeLinejoin="round" opacity={o} />;
};

const Circ: React.FC<{ g: G; at: Pt; rad: number; color: string; start: number; end?: number; dash?: string; fill?: string; w?: number }> = ({ g, at: p, rad, color, start, end = INF, dash, fill = 'none', w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = P(g, p[0], p[1]);
  return <circle cx={x} cy={y} r={rad * (0.6 + 0.4 * pop(f, start))} fill={fill} stroke={color} strokeWidth={w} strokeDasharray={dash} opacity={ease(f, start, 6) * (1 - ease(f, end - 7, 7))} />;
};

const Band: React.FC<{ g: G; r: number; color: string; start: number; end?: number; pulse?: number }> = ({ g, r, color, start, end = INF, pulse }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = P(g, 0, r);
  const half = g.sp * 0.5 + 6;
  const w = (g.cols - 1) * g.sp + g.sp * 0.9;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  return <rect x={x - g.sp * 0.45} y={y - half + 14} width={w} height={g.sp - 28 + 12} rx={22} fill={color} opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * (0.9 + 0.1 * pl)} stroke={pl > 0.05 ? DOT : 'none'} strokeWidth={4 * pl} />;
};

// ---------- text / card pieces (HTML) ----------
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => {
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t.replace(/^(\+|-|=|\\times)\s*/, '\\;$1\\;')} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One KaTeX row whose layout is fixed (later pieces are \phantom): shows the last stage whose frame has come. */
const Stg: React.FC<{ x: number; y: number; stages: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, stages, size = 60, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < stages[0][1] || f >= end) return null;
  let cur = stages[0][0];
  for (const [t, s] of stages) if (f >= s) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, stages[0][1], 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={cur} size={size} color={color} />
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

/** "220 groups" pinned top-right for the rest of Solution 1. */
const Pin: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', right: 60, top: 118, background: '#fff', border: `4px solid ${VIO}`, color: VIO, borderRadius: 999, padding: '8px 28px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '100% 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      220 groups
    </div>
  );
};

// ---------- the question card and the choice row ----------
const PROMPT = ['Twelve dots are arranged in ', '3 rows of 4', ', with neighboring dots 1 unit apart, across and up. ', 'How many triangles', ' have all three corners at these dots?'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; start?: number; text?: React.ReactNode }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, start = 0, text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 14) }}>
      {text ?? (
        <>
          {PROMPT[0]}{mk(m1, PROMPT[1])}{PROMPT[2]}{mk(m2, PROMPT[3])}{PROMPT[4]}
        </>
      )}
    </div>
  );
};
const CHOICES = ['192', '196', '200', '204', '220'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; hot?: [number, number][]; start?: number; end?: number }> = ({
  x, y, size = 48, pulses = [], greenAt = INF, hot = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const h = hot.find(([k, s]) => k === i && f >= s);
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : h ? 'rgba(239,67,67,0.14)' : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : h ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${gp * (1 + 0.06 * p)})` }}>
            <span style={{ color: green ? '#fff' : h ? RED : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <span style={{ textDecoration: h && !green ? 'line-through' : 'none' }}>{c}</span>
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- shared figure bits ----------
const TOP: Pt[] = [[0, 0], [3, 0], [1, 2]];
/** The four slanted flat lines of the 3x4 grid: two lean right, two lean left. */
const SLANTS: [Pt, Pt][] = [[[0, 0], [2, 2]], [[1, 0], [3, 2]], [[3, 0], [1, 2]], [[2, 0], [0, 2]]];
/** The sewing card behind a 3x4 grid of holes. */
const SewCard: React.FC<{ g: G; op?: number }> = ({ g, op = 1 }) => (
  <g opacity={op}>
    <rect x={g.cx - g.sp * 1.93} y={g.cy - g.sp * 1.48} width={g.sp * 3.86} height={g.sp * 2.96} rx={36} fill={CARD_FILL} stroke={CARD_EDGE} strokeWidth={6} />
  </g>
);
/** A needle with its eye at (x, y), pointing along `ang` (degrees). */
const Needle: React.FC<{ x: number; y: number; ang: number; k?: number }> = ({ x, y, ang, k = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${ang}) scale(${k})`}>
    <path d="M -10 0 Q -6 -9 8 -8 L 118 0 L 8 8 Q -6 9 -10 0 Z" fill="#8f99ab" stroke="#5f6878" strokeWidth={3} strokeLinejoin="round" />
    <ellipse cx={7} cy={0} rx={9} ry={3.5} fill="#fff" />
  </g>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g43(960, 450, 150);
  const t0 = wd(scene, 0, 'how');
  const legs = TOP.map((a, i) => [a, TOP[(i + 1) % 3], t0 + i * 14] as [Pt, Pt, number]);
  const cur = [...legs].reverse().find((l) => f >= l[2]);
  const done = wd(scene, 0, 'stitch') + 6;
  let needle: React.ReactNode = null;
  if (cur && f < done) {
    const [x1, y1] = P(g, ...cur[0]);
    const [x2, y2] = P(g, ...cur[1]);
    const p = ease(f, cur[2], 14);
    needle = <Needle x={x1 + (x2 - x1) * p} y={y1 + (y2 - y1) * p} ang={(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI} />;
  }
  return (
    <Fig>
      <SewCard g={g} op={ease(f, 0, 10)} />
      <Dots g={g} rad={16} hole={1} />
      {legs.map(([a, b, s], i) => <Seg key={i} g={g} a={a} b={b} color={OK} w={8} start={s} dur={14} />)}
      <Poly g={g} pts={TOP} start={wd(scene, 0, 'stitch')} stroke={OK} fillOp={0.28} w={8} />
      {needle}
    </Fig>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  const g = g43(960 - 480 * k, 450, 150);
  const hole = 1 - ease(f, wd(scene, 1, 'twelve'), 20);
  // offsets: words.json is late on 196 and 204 (checked against the pauses in the audio)
  const pulses = [wd(scene, 3, 'ninety-two'), wd(scene, 3, 'ninety-six', 0, -37), wd(scene, 3, 'two', 0), wd(scene, 3, 'two', 1, -23), wd(scene, 3, 'twenty')];
  const flash = wd(scene, 2, 'triangles');
  return (
    <>
      <Fig>
        <SewCard g={g} op={hole} />
        <Dots g={g} rad={16} hole={hole} />
        <Poly g={g} pts={TOP} start={-12} end={46} stroke={OK} fillOp={0.28} w={6} />
        <Poly g={g} pts={TOP} start={flash} end={flash + 40} stroke={OK} fillOp={0.28} w={8} pulse={flash} />
      </Fig>
      <QCard x={800} y={150} w={1080} sz={48} start={18} m1={wd(scene, 1, 'twelve')} m2={flash} />
      <ChoiceRow x={60} y={700} start={12} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const GQ = g43(480, 450, 150);
const Asked: SceneComponent = ({ scene }) => {
  const tri: Pt[] = [[0, 0], [2, 1], [1, 2]];
  const l2 = at(scene, 1);
  const dts = [wd(scene, 0, 'pick'), wd(scene, 0, 'three'), wd(scene, 0, 'dots')];
  const join = wd(scene, 0, 'join');
  const bad = wd(scene, 1, 'sit');
  const sel = (c: number, r: number) => (c === 0 && r === 0 ? 0 : c === 2 && r === 1 ? 1 : c === 1 && r === 2 ? 2 : -1);
  return (
    <>
      <QCard x={800} y={150} w={1080} sz={48} start={0} />
      <ChoiceRow x={60} y={700} start={0} />
      <Fig>
        <Dots g={GQ} rad={16} style={(c, r, ff) => {
          const k = sel(c, r);
          if (k >= 0 && ff >= dts[k] && ff < l2 + 4) return { rad: 16 + 4 * ease(ff, dts[k], 8), ring: OK };
          if (r === 0 && c <= 2 && ff >= bad) return { ring: RED };
          return undefined;
        }} />
        <Poly g={GQ} pts={tri} start={join} end={l2 + 6} stroke={OK} fillOp={0.28} />
        <Seg g={GQ} a={[0, 0]} b={[2, 0]} color={RED} w={9} start={bad} dur={14} ext={34} />
      </Fig>
      <Chip x={480} y={176} center start={bad + 8} color={RED} soft size={48}>✗ not a triangle</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g = g43(330, 400, 120);
  return (
    <>
      <QCard x={640} y={150} w={740} sz={48} start={0} />
      <ChoiceRow x={60} y={700} start={0} />
      <Fig><Dots g={g} rad={14} /></Fig>
      <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const GS = g43(420, 450, 100);
const SMALL = 12;

const Sol1All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slots = [wd(scene, 1, 'twelve'), wd(scene, 1, 'eleven'), wd(scene, 1, 'ten')];
  const slotDots: Pt[] = [[0, 0], [2, 1], [3, 2]];
  const cols = [VIO, OK, AMB];
  const nums = ['12', '11', '10'];
  const labs = ['1st dot', '2nd dot', '3rd dot'];
  const six = wd(scene, 2, 'six');
  const divide = wd(scene, 2, 'divide', 0, -2);
  const tri: Pt[] = [[1, 0], [3, 1], [0, 2]];
  const lblPos: [number, number][] = [[-30, -22], [36, 14], [-34, 56]];
  const order = f >= wd(scene, 2, 'one') + 4 ? ['C', 'B', 'A'] : ['A', 'B', 'C'];
  return (
    <>
      <Pin start={wd(scene, 2, 'two', 1)} />
      <Fig>
        <Poly g={GS} pts={tri} start={wd(scene, 2, 'three')} stroke={C.muted} fillOp={0.12} w={5} />
        <Dots g={GS} rad={SMALL} style={(c, r, ff) => {
          for (let k = 0; k < 3; k++) if (c === slotDots[k][0] && r === slotDots[k][1] && ff >= slots[k] && ff < wd(scene, 2, 'three')) return { fill: cols[k], rad: SMALL + 5 };
          if (ff >= wd(scene, 0, 'all') && ff < wd(scene, 0, 'then')) return { ring: OK };
          return undefined;
        }} />
        {f >= wd(scene, 2, 'three') && tri.map((q, i) => {
          const [x, y] = P(GS, q[0], q[1]);
          return <text key={i} x={x + lblPos[i][0]} y={y + lblPos[i][1]} fontSize={48} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily="Nunito, sans-serif">{order[i]}</text>;
        })}
      </Fig>
      <Chip x={820} y={190} start={wd(scene, 0, 'first')} color={OK} size={52}>All groups − flat groups</Chip>
      {[0, 1, 2].map((k) => (
        <div key={k}>
          <Label x={820 + k * 330} y={290} start={slots[k]} end={divide} size={48} color={cols[k]} weight={800}>{labs[k]}</Label>
          <Chip x={820 + k * 330} y={360} start={slots[k]} end={divide} color={cols[k]} soft size={60}>{nums[k]}</Chip>
          {k < 2 && <Label x={1000 + k * 330 + 40} y={372} start={slots[k + 1]} end={divide} size={60} color={C.muted}>×</Label>}
        </div>
      ))}
      <Stg x={820} y={330} end={INF} stages={[
        ['\\dfrac{12 \\times 11 \\times 10}{\\phantom{6}}', divide],
        ['\\dfrac{12 \\times 11 \\times 10}{6}', wd(scene, 2, 'six', 1)],
        ['\\dfrac{12 \\times 11 \\times 10}{6} = 220', wd(scene, 2, 'two', 1)],
      ]} />
      <EqSplit x={820} y={640} parts={[['3', wd(scene, 2, 'three')], ['\\times 2', wd(scene, 2, 'two', 0)], ['\\times 1', wd(scene, 2, 'one')], ['= 6', six]]} size={64} color={VIO} />
    </>
  );
};

const Sol1Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const lv = wd(scene, 0, 'leave');
  const omit = [0, 2, 1, 3].map((k, i) => ({ k, t: lv + 4 + i * 18 }));
  const cur = omit.filter((o) => f >= o.t).slice(-1)[0];
  const counted = omit.filter((o) => f >= o.t + 14).length;
  const colT = wd(scene, 1, 'column');
  const colStarts = [0, 1, 2, 3].map((c) => colT + 12 + c * 17);
  return (
    <>
      <Pin start={0} />
      <Fig>
        <Band g={GS} r={0} color="rgba(12,194,129,0.16)" start={wd(scene, 0, 'row')} end={L2 + 10} />
        <Band g={GS} r={1} color="rgba(239,67,67,0.14)" start={wd(scene, 1, 'rows')} end={wd(scene, 1, 'rows') + 40} />
        <Band g={GS} r={2} color="rgba(239,67,67,0.14)" start={wd(scene, 1, 'rows') + 6} end={wd(scene, 1, 'rows') + 46} />
        <Dots g={GS} rad={SMALL} style={(c, r, ff) => {
          if (r === 0 && cur && ff >= cur.t && ff < cur.t + 16 && c === cur.k) return { op: 0.25 };
          return undefined;
        }} />
        {omit.map((o) => {
          const pts = [0, 1, 2, 3].filter((c) => c !== o.k);
          return <Seg key={o.k} g={GS} a={[pts[0], 0]} b={[pts[2], 0]} color={RED} w={9} start={o.t} end={o.t + 16} dur={8} ext={22} />;
        })}
        {[0, 1, 2, 3].map((c) => (
          <Seg key={c} g={GS} a={[c, 0]} b={[c, 2]} color={RED} w={9} start={colStarts[c]} end={colStarts[c] + 15} dur={8} ext={22} />
        ))}
      </Fig>
      <Chip x={820} y={200} start={wd(scene, 0, 'four', 1)} color={RED} soft size={52}>4 flat groups in this row</Chip>
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 830 + k * 40, top: 318, width: 14, height: 70, borderRadius: 7, background: RED, opacity: counted > k ? 1 : 0 }} />
      ))}
      <EqSplit x={820} y={420} parts={[['3 \\times 4', wd(scene, 1, 'three')], ['= 12', wd(scene, 1, 'twelve')]]} size={64} />
      <EqSplit x={820} y={560} parts={[['4 \\text{ columns: } 4', wd(scene, 1, 'four')]]} size={64} />
    </>
  );
};

const Sol1Slant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  // L1: a slanted line through one dot in each row
  const sw0 = wd(scene, 0, 'crosses');
  const sw = Math.min(1, Math.max(0, (f - sw0) / 46));
  const A: Pt = [0.4, -0.6], B: Pt = [3.6, 2.6];
  const along = (rr: number): Pt => [A[0] + (B[0] - A[0]) * ((rr - A[1]) / (B[1] - A[1])), rr];
  const tickAt = [0, 1, 2].map((r) => sw0 + ((r - A[1]) / (B[1] - A[1])) * 46);
  const one = wd(scene, 0, 'one', 0);
  const nearest: Pt[] = [[1, 0], [2, 1], [3, 2]];
  // L2: two equal steps on the diagonal
  const s1 = wd(scene, 1, 'sit');
  const s2 = wd(scene, 1, 'halfway');
  // L3: ONE line slides through its four spots
  const t3 = [wd(scene, 2, 'step'), wd(scene, 2, 'right') + 6, wd(scene, 2, 'and', 1), wd(scene, 2, 'slant', 1)];
  const k = t3.filter((t) => f >= t).length - 1;
  // L4: step of two across falls off the grid
  const l4 = wd(scene, 3, 'two');
  return (
    <>
      <Pin start={0} />
      <Fig>
        <Dots g={GS} rad={SMALL} />
        {/* L1 */}
        <Seg g={GS} a={A} b={[A[0] + (B[0] - A[0]) * sw, A[1] + (B[1] - A[1]) * sw]} color={VIO} w={8} start={sw0} end={L2 - 4} dur={2} />
        {[0, 1, 2].map((r) => {
          const [tx, ty] = P(GS, along(r)[0], r);
          return f >= tickAt[r] && f < L2 - 4 ? <circle key={`t${r}`} cx={tx} cy={ty} r={14} fill="#fff" stroke={VIO} strokeWidth={7} /> : null;
        })}
        {nearest.map((p, i) => <Circ key={i} g={GS} at={p} rad={SMALL + 8} color={VIO} start={one + i * 8} end={L2 - 4} />)}
        {/* L2 */}
        <Seg g={GS} a={[0, 0]} b={[1, 0]} color={VIO} w={8} start={s1} end={L3} dur={8} head />
        <Seg g={GS} a={[1, 0]} b={[1, 1]} color={VIO} w={8} start={s1 + 8} end={L3} dur={8} head />
        <Seg g={GS} a={[1, 1]} b={[2, 1]} color={VIO} w={8} start={s2} end={L3} dur={8} head />
        <Seg g={GS} a={[2, 1]} b={[2, 2]} color={VIO} w={8} start={s2 + 8} end={L3} dur={8} head />
        <Circ g={GS} at={[1, 1]} rad={SMALL + 8} color={OK} start={wd(scene, 1, 'middle')} end={L3} />
        {/* L3 */}
        {SLANTS.map(([a, b], i) => {
          const isCur = i === k;
          const prevSame = i === 1 || i === 3;
          const slide = isCur && prevSame ? 1 - ease(f, t3[i], 14) : 0;
          const sh = i === 1 ? -slide : slide;
          const ghost = i < k;
          return (
            <g key={i}>
              {ghost && <Seg g={GS} a={a} b={b} color={VIO} w={8} start={t3[i]} end={L4 - 3} dur={1} ext={26} op={0.3} />}
              {isCur && <Seg g={GS} a={[a[0] + sh, a[1]]} b={[b[0] + sh, b[1]]} color={VIO} w={10} start={t3[i]} end={L4 - 3} dur={i === 0 ? 14 : 1} ext={26} />}
            </g>
          );
        })}
        {/* L4 */}
        <Seg g={GS} a={[0, 0]} b={[2, 1]} color={VIO} w={8} start={l4} end={INF} dur={12} head />
        <Seg g={GS} a={[2, 1]} b={[4, 2]} color={RED} w={8} start={l4 + 14} end={INF} dur={12} dash="14 12" />
        <Circ g={GS} at={[4, 2]} rad={SMALL + 4} color={RED} start={wd(scene, 3, 'five')} dash="10 8" w={7} />
      </Fig>
      {/* L3 tally (no number) and labels */}
      <Label x={820} y={190} start={wd(scene, 2, 'step')} end={L4} size={52} color={VIO}>step: 1 across, 1 down</Label>
      <Label x={820} y={330} start={wd(scene, 2, 'two')} end={L4} size={52} color={VIO}>2 slant right</Label>
      <Label x={820} y={440} start={wd(scene, 2, 'two', 1)} end={L4} size={52} color={VIO}>2 slant left</Label>
      {/* L2 labels */}
      <Label x={820} y={290} start={s1} end={L3} size={52} color={VIO}>1 across, 1 down</Label>
      <Label x={820} y={380} start={s2} end={L3} size={52} color={VIO}>1 across, 1 down</Label>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 830 + i * 40, top: 560, width: 14, height: 70, borderRadius: 7, background: VIO, opacity: f >= t3[i] + 10 && f < L4 ? 1 : 0 }} />
      ))}
      {/* L4 labels */}
      <Label x={820} y={230} start={l4} size={52} color={VIO}>step: 2 across, 1 down</Label>
      <Chip x={820} y={340} start={wd(scene, 3, 'five')} color={RED} soft size={52}>needs 5 columns</Chip>
      <Chip x={820} y={450} start={wd(scene, 3, 'four')} color={OK} soft size={52}>we only have 4</Chip>
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const ans = L3 + 10;
  return (
    <>
      <Pin start={0} end={L3 + 6} />
      <Fig>
        {[0, 1, 2].map((r) => <Band key={r} g={GS} r={r} color="rgba(239,67,67,0.16)" start={wd(scene, 0, 'twelve') + r * 5} end={wd(scene, 0, 'four', 0)} />)}
        {[0, 1, 2, 3].map((c) => <Seg key={`c${c}`} g={GS} a={[c, 0]} b={[c, 2]} color={RED} w={8} start={wd(scene, 0, 'four', 0) + c * 4} end={wd(scene, 0, 'four', 1)} dur={6} ext={20} />)}
        {SLANTS.map(([a, b], i) => (
          <Seg key={`s${i}`} g={GS} a={a} b={b} color={VIO} w={8} start={wd(scene, 0, 'four', 1) + i * 4} end={wd(scene, 0, 'twenty')} dur={6} ext={20} />
        ))}
        <Dots g={GS} rad={SMALL} />
      </Fig>
      <EqSplit x={820} y={190} parts={[['12', wd(scene, 0, 'twelve')], ['+ 4', wd(scene, 0, 'four', 0)], ['+ 4', wd(scene, 0, 'four', 1)], ['= 20', wd(scene, 0, 'twenty')]]} size={64} />
      <EqSplit x={820} y={330} parts={[['220', wd(scene, 1, 'two')], ['- 20', wd(scene, 1, 'minus')]]} size={64} />
      <Tx x={820} y={450} start={ans} tex="= 200" size={120} color={OK} />
      <Confetti x={1130} y={500} start={ans + 6} seed={7} />
      <ChoiceRow x={60} y={700} greenAt={wd(scene, 2, 'choice')} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2 ----------
const BAND = ['rgba(12,194,129,0.14)', 'rgba(123,97,255,0.12)', 'rgba(138,145,160,0.16)'];
/** The six ways to pick two of a row's four dots, shown one after another. */
const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4), L6 = at(scene, 6), L7 = at(scene, 7);
  const three = wd(scene, 1, 'three');
  const two = wd(scene, 1, 'two');
  const row = wd(scene, 3, 'row');
  const rowP = wd(scene, 3, 'three');
  const twoDots = wd(scene, 3, 'two');
  const lone = wd(scene, 3, 'lone');
  const eight = wd(scene, 3, 'eight');
  const five = wd(scene, 5, 'one');
  const cols = wd(scene, 6, 'columns');
  const slants = wd(scene, 6, 'slanted');
  return (
    <>
      <Fig>
        {[0, 1, 2].map((r) => <Band key={r} g={GS} r={r} color={BAND[r]} start={3} pulse={r === 0 ? rowP : r === 1 ? five : undefined} />)}
        <Dots g={GS} rad={SMALL} style={(c, r, ff) => {
          if (ff >= twoDots && ff < lone && r === 0 && PAIRS[Math.min(5, Math.floor((ff - twoDots) / 13))].includes(c)) return { fill: VIO, rad: SMALL + 5, ring: VIO };
          if (ff >= lone && ff < L4 && r > 0) return { ring: AMB };
          if (ff >= eight && ff < L4 && r === 2 && c === 3) return { fill: AMB, rad: SMALL + 5 };
          if (ff >= five && ff < L6 && ((r === 0 && c === 1) || (r === 1 && c === 3) || (r === 2 && c === 0))) return { fill: OK, rad: SMALL + 5 };
          return undefined;
        }} />
        {/* L2: flat example then the 2+1 triangle */}
        <Seg g={GS} a={[0, 0]} b={[2, 0]} color={RED} w={9} start={three} end={two - 6} dur={12} ext={24} />
        <Poly g={GS} pts={[[0, 0], [2, 0], [1, 2]]} start={two + 14} end={L3} stroke={OK} fillOp={0.28} />
        <Seg g={GS} a={[0, 0]} b={[2, 0]} color={VIO} w={8} start={wd(scene, 2, 'line')} end={L3} dur={12} ext={60} />
        <Circ g={GS} at={[1, 2]} rad={SMALL + 8} color={AMB} start={wd(scene, 2, 'third')} end={L3} />
        {/* L6: flash the 4 columns and the 4 slanted lines (what leaves 56) */}
        {[0, 1, 2, 3].map((c) => <Seg key={c} g={GS} a={[c, 0]} b={[c, 2]} color={RED} w={8} start={cols + c * 5} end={cols + 36} dur={6} ext={20} />)}
        {SLANTS.map(([a, b], i) => (
          <Seg key={i} g={GS} a={a} b={b} color={VIO} w={8} start={slants + 4 + i * 6} end={slants + 46} dur={6} ext={20} />
        ))}
      </Fig>
      <Chip x={820} y={190} start={wd(scene, 0, 'sort')} end={L2} color={OK} size={52}>Sort by rows used</Chip>
      {/* L2 cards */}
      <Chip x={820} y={190} start={three} end={L3} color={RED} soft size={52}>3 in one row → flat</Chip>
      <Chip x={820} y={320} start={two} end={L3} color={OK} soft size={52}>2 + 1 → always a triangle</Chip>
      {/* L3 slots */}
      {[0, 1, 2].map((k) => {
        const t = [rowP, wd(scene, 3, 'six'), eight][k];
        const nums = ['3', '6', '8'];
        const labs = ['the row', '2 of 4 dots', 'lone dot'];
        const lt = [row, twoDots, lone][k];
        const cx = 940 + k * 360;
        return (
          <div key={k}>
            <Label x={cx} y={312} center start={lt} end={L4} size={48} color={C.muted}>{labs[k]}</Label>
            <Chip x={cx} y={190} center start={t} end={L4} color={[VIO, VIO, AMB][k]} soft size={64}>{nums[k]}</Chip>
            {k < 2 && <Label x={cx + 180} y={198} center start={[wd(scene, 3, 'six'), eight][k]} end={L4} size={60} color={C.muted}>×</Label>}
          </div>
        );
      })}
      <EqSplit x={820} y={190} parts={[['3', wd(scene, 4, 'three')], ['\\times 6', wd(scene, 4, 'three')], ['\\times 8', wd(scene, 4, 'three')], ['= 144', wd(scene, 4, 'forty-four')]]} size={64} end={L7} />
      <EqSplit x={820} y={330} parts={[['4', wd(scene, 5, 'four', 0)], ['\\times 4', wd(scene, 5, 'four', 1)], ['\\times 4', wd(scene, 5, 'four', 2)], ['= 64', wd(scene, 5, 'sixty-four')]]} size={64} end={L7} />
      <EqSplit x={820} y={470} parts={[['64', wd(scene, 6, 'minus')], ['- 4', wd(scene, 6, 'four', 0)], ['- 4', wd(scene, 6, 'four', 1)], ['= 56', wd(scene, 6, 'fifty-six')]]} size={64} end={L7} />
      <EqSplit x={820} y={610} parts={[['144 + 56', wd(scene, 6, 'add')], ['= 200', wd(scene, 6, 'two')]]} size={64} lastColor={OK} />
      <Chip x={820} y={190} start={L7 + 6} color={VIO} soft size={56}>Few rows? Sort by rows.</Chip>
    </>
  );
};

// ---------- traps ----------
const GT = g43(560, 520, 70);
const TrapCard: React.FC<{ start: number; end: number }> = ({ start, end }) => <Card x={160} y={290} w={1600} h={400} start={start} end={end} />;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Ls = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const E1 = wd(scene, 0, 'two');
  const D1 = wd(scene, 1, 'two');
  const B1 = wd(scene, 2, 'one');
  const A1 = wd(scene, 5, 'one');
  // L4/L5: arrows from every top dot, two steps down-left / down-right (4 are valid, 4 leave the grid)
  const GA = g43(430, 600, 90);
  const eightT = wd(scene, 3, 'eight');
  const arrows: { c: number; d: number }[] = [];
  for (let c = 0; c < 4; c++) for (const d of [-1, 1]) arrows.push({ c, d });
  const arrT = (i: number) => wd(scene, 3, 'every') + 6 + i * 7;
  const off = (c: number, d: number) => c + 2 * d < 0 || c + 2 * d > 3;
  const fade5 = wd(scene, 4, 'room');
  // L6/L7: all seven rows and columns badged "4", then one column alone
  const GB = g43(470, 555, 110);
  const rowsT = wd(scene, 5, 'rows');
  const colsT = wd(scene, 5, 'columns');
  const badgeT = wd(scene, 5, 'four');
  const solo = wd(scene, 6, 'column');
  const badge = (x: number, y: number, s: number, key: string) => <Label key={key} x={x} y={y - 29} center start={s} end={solo} size={48} color={RED} weight={900}>4</Label>;
  return (
    <>
      <ChoiceRow x={60} y={160} hot={[[4, E1], [3, D1], [1, B1], [0, A1]]} />
      {/* L1, L2 */}
      <TrapCard start={Ls[0] + 4} end={Ls[2] + 8} />
      <Fig>
        {f < Ls[2] + 6 && <Dots g={GT} rad={9} start={Ls[0] + 4} />}
        {[0, 1, 2].map((r) => <Seg key={`r${r}`} g={GT} a={[0, r]} b={[3, r]} color={RED} w={7} start={wd(scene, 1, 'rows') + r * 4} end={Ls[2]} dur={8} ext={16} />)}
        {[0, 1, 2, 3].map((c) => <Seg key={`c${c}`} g={GT} a={[c, 0]} b={[c, 2]} color={RED} w={7} start={wd(scene, 1, 'columns') + c * 4} end={Ls[2]} dur={8} ext={16} />)}
        {SLANTS.map(([a, b], i) => (
          <Seg key={`s${i}`} g={GT} a={a} b={b} color={VIO} w={7} start={wd(scene, 1, 'forgets') + i * 4} end={Ls[2]} dur={8} ext={16} op={0.6 + 0.4 * Math.sin(f / 4)} />
        ))}
        {/* L4/L5: arrows */}
        {arrows.map(({ c, d }, i) => {
          const gone = off(c, d) && f >= fade5;
          return (
            <g key={i}>
              <Seg g={GA} a={[c, 0]} b={[c + 2 * d, 2]} color={gone ? RED : VIO} w={8} start={arrT(i)} end={Ls[5]} dur={10} head dash={gone ? '12 10' : undefined} op={gone ? 0.35 : 1} />
              {gone && <Circ g={GA} at={[c + 2 * d, 2]} rad={12} color={RED} start={fade5 + 6} end={Ls[5]} dash="8 6" w={6} />}
            </g>
          );
        })}
        {f >= Ls[3] && f < Ls[5] && <Dots g={GA} rad={11} start={Ls[3]} />}
        {/* L6/L7: seven lines, then one column */}
        {[0, 1, 2].map((r) => <Seg key={`ar${r}`} g={GB} a={[0, r]} b={[3, r]} color={RED} w={8} start={rowsT + r * 5} end={solo} dur={8} ext={26} op={0.45} />)}
        {[0, 1, 2, 3].map((c) => <Seg key={`ac${c}`} g={GB} a={[c, 0]} b={[c, 2]} color={RED} w={8} start={colsT + c * 5} end={solo} dur={8} ext={26} op={0.45} />)}
        <Seg g={GB} a={[1, 0]} b={[1, 2]} color={RED} w={10} start={solo} dur={10} ext={26} />
        {f >= Ls[5] && <Dots g={GB} rad={13} start={Ls[5]} />}
      </Fig>
      {/* L1 */}
      <Tx x={760} y={340} start={E1} end={Ls[1]} tex="220" size={110} color={RED} />
      <Label x={760} y={510} start={wd(scene, 0, 'keeps')} end={Ls[1]} size={52} color={RED}>flat groups kept in</Label>
      {/* L2 */}
      <EqSplit x={760} y={340} parts={[['220', wd(scene, 1, 'crosses')], ['- 12', wd(scene, 1, 'rows')], ['- 4', wd(scene, 1, 'columns')], ['= 204', wd(scene, 1, 'but')]]} size={80} end={Ls[2]} color={RED} />
      <Label x={760} y={500} start={wd(scene, 1, 'forgets')} end={Ls[2]} size={52} color={VIO}>slanted lines forgotten</Label>
      {/* L3 */}
      <Card x={160} y={290} w={1600} h={440} start={Ls[2] + 4} end={Ls[3]} />
      <Tx x={960} y={360} start={B1} end={Ls[3]} tex="196" size={150} color={RED} center />
      <Label x={960} y={600} center start={wd(scene, 2, 'too')} end={Ls[3]} size={56} color={RED}>takes away too many</Label>
      {/* L4 / L5 */}
      <Label x={820} y={300} start={wd(scene, 3, 'two')} end={Ls[5]} size={52} color={VIO}>2 slants per top dot?</Label>
      <EqSplit x={820} y={400} parts={[['220 - 12 - 4', wd(scene, 3, "that's")], ['- 8', eightT], ['= 196', wd(scene, 3, 'all')]]} size={64} end={Ls[5]} />
      <Chip x={820} y={540} start={wd(scene, 4, 'four')} end={Ls[5]} color={OK} size={56}>4 lines, not 8</Chip>
      {/* L6 / L7 */}
      {[0, 1, 2].map((r) => badge(P(GB, 0, r)[0] - 75, P(GB, 0, r)[1], badgeT + r * 4, `br${r}`))}
      {[0, 1, 2, 3].map((c) => badge(P(GB, c, 0)[0], P(GB, c, 0)[1] - 70, badgeT + 12 + c * 4, `bc${c}`))}
      <Label x={820} y={320} start={badgeT} size={52} color={RED}>4 flat groups on every line?</Label>
      <EqSplit x={820} y={420} parts={[['7', wd(scene, 6, 'seven')], ['\\times 4', wd(scene, 6, 'four')], ['= 28', wd(scene, 6, 'twenty-eight')]]} size={64} />
      <EqSplit x={820} y={530} parts={[['220 - 28', wd(scene, 6, 'twenty-eight') + 14], ['= 192', wd(scene, 6, 'twenty-eight') + 24]]} size={64} color={RED} />
      <Chip x={820} y={650} start={wd(scene, 6, 'one')} color={OK} size={56}>a column: 1, not 4</Chip>
    </>
  );
};

// ---------- variant ----------
const GV = g44(960, 600, 130);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const add = wd(scene, 0, 'add');
  const drop = (1 - ease(f, add, 24)) * 30;
  const last: G = { ...GV, cy: P(GV, 0, 3)[1] + drop, rows: 1 };
  return (
    <>
      <QCard x={180} y={150} w={1560} sz={52} start={wd(scene, 0, 'so')} text={<>{mk(wd(scene, 0, 'four'), '4 rows of 4 dots, equally spaced.')} How many triangles have all three corners at these dots?</>} />
      <Fig>
        <Dots g={{ ...GV, cy: GV.cy - GV.sp / 2, rows: 3 }} rad={16} start={0} />
        <Dots g={last} rad={16} start={add} style={() => ({ fill: OK })} />
      </Fig>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={680} y={150} w={700} sz={48} text="4 rows of 4 dots, equally spaced. How many triangles have all three corners at these dots?" />
    <Fig><Dots g={g44(370, 420, 110)} rad={14} /></Fig>
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

const GVS = g44(420, 470, 110);
const LONG: [Pt, Pt][] = [[[0, 0], [3, 3]], [[3, 0], [0, 3]]];
/** Short diagonals: the two beside the first long one, then the two beside the second. */
const SHORT: [Pt, Pt][] = [[[1, 0], [3, 2]], [[0, 1], [2, 3]], [[2, 0], [0, 2]], [[3, 1], [1, 3]]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const rowsT = wd(scene, 1, 'rows');
  const colsT = wd(scene, 1, 'columns');
  // L3: on one long diagonal, leave out each dot in turn
  const longT = wd(scene, 2, 'long');
  const outT = [0, 1, 2, 3].map((i) => wd(scene, 2, 'hold') + 8 + i * 22);
  const out = f < L[3] - 6 ? outT.filter((s) => f >= s).length - 1 : -1;
  const shortT = [wd(scene, 3, 'two'), wd(scene, 3, 'short'), wd(scene, 3, 'three'), wd(scene, 3, 'dots')];
  const across = wd(scene, 4, 'two');
  const down = wd(scene, 4, 'down');
  const rowY = [325, 425, 525, 625];
  const Lb = (i: number, s: string, st: number) => <Label x={820} y={rowY[i] + 14} start={st} size={48} color={VIO}>{s}</Label>;
  const ans = L[7] + 4;
  return (
    <>
      <Fig>
        {/* L2: four rows, then four columns */}
        {[0, 1, 2, 3].map((k) => <Seg key={`r${k}`} g={GVS} a={[0, k]} b={[3, k]} color={RED} w={8} start={rowsT + k * 7} end={colsT - 2} dur={8} ext={22} />)}
        {[0, 1, 2, 3].map((k) => <Seg key={`c${k}`} g={GVS} a={[k, 0]} b={[k, 3]} color={RED} w={8} start={colsT + k * 7} end={L[2] - 2} dur={8} ext={22} />)}
        {/* L3: both long diagonals (faint again behind the short ones) */}
        {LONG.map(([a, b], i) => <Seg key={`l${i}`} g={GVS} a={a} b={b} color={VIO} w={10} start={longT + i * 12} end={L[3]} dur={12} ext={26} op={out >= 0 && i === 1 ? 0.3 : 1} />)}
        {/* L4: the two short ones beside each long one */}
        {LONG.map(([a, b], i) => <Seg key={`g${i}`} g={GVS} a={a} b={b} color={VIO} w={8} start={i === 0 ? wd(scene, 3, 'long') : shortT[2] - 8} end={L[4] - 2} dur={8} ext={26} op={0.25} />)}
        {SHORT.map(([a, b], i) => <Seg key={`s${i}`} g={GVS} a={a} b={b} color={OK} w={10} start={shortT[i]} end={L[4] - 2} dur={10} ext={26} />)}
        {/* L5: longer steps leave the grid */}
        <Seg g={GVS} a={[0, 0]} b={[2, 1]} color={VIO} w={8} start={across} end={L[5]} dur={12} head />
        <Seg g={GVS} a={[2, 1]} b={[4, 2]} color={RED} w={8} start={across + 14} end={L[5]} dur={12} dash="14 12" />
        <Circ g={GVS} at={[4, 2]} rad={SMALL + 6} color={RED} start={across + 24} end={L[5]} dash="10 8" w={7} />
        <Seg g={GVS} a={[0, 0]} b={[1, 2]} color={VIO} w={8} start={down} end={L[5]} dur={12} head />
        <Seg g={GVS} a={[1, 2]} b={[2, 4]} color={RED} w={8} start={down + 14} end={L[5]} dur={12} dash="14 12" />
        <Circ g={GVS} at={[2, 4]} rad={SMALL + 6} color={RED} start={down + 24} end={L[5]} dash="10 8" w={7} />
        <Dots g={GVS} rad={SMALL} style={(c, r, ff) => {
          if (ff < L[1] - 6) return { ring: OK };
          if (out >= 0 && c === r) return c === out ? { fill: '#c3c8d2' } : { ring: VIO };
          return undefined;
        }} />
      </Fig>
      <Stg x={820} y={140} stages={[
        ['\\dfrac{16}{\\phantom{6}}', wd(scene, 0, 'sixteen')],
        ['\\dfrac{16 \\times 15}{\\phantom{6}}', wd(scene, 0, 'fifteen')],
        ['\\dfrac{16 \\times 15 \\times 14}{\\phantom{6}}', wd(scene, 0, 'fourteen')],
        ['\\dfrac{16 \\times 15 \\times 14}{6}', wd(scene, 0, 'six')],
        ['\\dfrac{16 \\times 15 \\times 14}{6} = 560', wd(scene, 0, 'five')],
      ]} size={64} />
      {Lb(0, 'rows', rowsT)}
      <EqSplit x={1250} y={rowY[0]} parts={[['4', rowsT], ['\\times 4', wd(scene, 1, 'four', 1)], ['= 16', wd(scene, 1, 'sixteen')]]} />
      {Lb(1, 'columns', colsT)}
      <EqSplit x={1250} y={rowY[1]} parts={[['4', wd(scene, 1, 'four', 2)], ['\\times 4', wd(scene, 1, 'four', 2)], ['= 16', wd(scene, 1, 'sixteen', 1)]]} />
      {Lb(2, 'long diagonals', longT)}
      <EqSplit x={1250} y={rowY[2]} parts={[['2', wd(scene, 2, 'diagonals')], ['\\times 4', wd(scene, 2, 'four', 1)], ['= 8', wd(scene, 2, 'eight')]]} />
      {Lb(3, 'short diagonals', wd(scene, 3, 'short'))}
      <EqSplit x={1250} y={rowY[3]} parts={[['4', wd(scene, 3, 'four')]]} />
      <Chip x={820} y={735} start={wd(scene, 4, 'five')} end={L[5]} color={RED} soft size={52}>needs a grid 5 dots long</Chip>
      <EqSplit x={820} y={740} parts={[['16', wd(scene, 5, 'sixteen')], ['+ 16', wd(scene, 5, 'sixteen', 1)], ['+ 8', wd(scene, 5, 'eight')], ['+ 4', wd(scene, 5, 'four')], ['= 44', wd(scene, 5, 'forty-four')]]} size={64} end={L[6]} />
      <EqSplit x={820} y={740} parts={[['560', L[6]], ['- 44', wd(scene, 6, 'minus')], ['= 516', ans]]} size={72} lastColor={f >= ans ? OK : undefined} />
      <Confetti x={1500} y={770} start={ans + 4} seed={11} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const r = wd(scene, 1, 'rows'), c = wd(scene, 1, 'columns'), s = wd(scene, 1, 'slant'), st = wd(scene, 1, 'step');
  const mini = (cx: number, kind: 'row' | 'col' | 'slant', start: number) => {
    const pts: Pt[] = kind === 'row' ? [[-1, 0], [0, 0], [1, 0]] : kind === 'col' ? [[0, -1], [0, 0], [0, 1]] : [[-1, -1], [0, 0], [1, 1]];
    const g: G = { cx, cy: 430, sp: 80, cols: 1, rows: 1 };
    return (
      <Fig key={kind}>
        <Seg g={g} a={[pts[0][0] + 0, pts[0][1]]} b={[pts[2][0], pts[2][1]]} color={kind === 'slant' ? VIO : RED} w={9} start={start} dur={14} ext={24} />
        {pts.map((p, i) => <Circ key={i} g={g} at={p} rad={14} color={DOT} fill={DOT} start={start - 4} />)}
      </Fig>
    );
  };
  return (
    <>
      <Chip x={960} y={250} center end={at(scene, 1)} start={wd(scene, 0, 'all')} color={OK} soft size={56}>All groups of three</Chip>
      <Label x={960} y={370} center end={at(scene, 1)} start={wd(scene, 0, 'minus')} size={96} color={RED} weight={900}>−</Label>
      <Chip x={960} y={500} center end={at(scene, 1)} start={wd(scene, 0, 'minus') + 6} color={RED} soft size={56}>groups on one straight line</Chip>
      {mini(420, 'row', r)}
      {mini(960, 'col', c)}
      {mini(1500, 'slant', s)}
      <Label x={420} y={540} center start={r} end={L3} size={56} color={C.ink}>rows</Label>
      <Label x={960} y={540} center start={c} end={L3} size={56} color={C.ink}>columns</Label>
      <Label x={1500} y={540} center start={s} end={L3} size={56} color={C.ink}>slants</Label>
      <Chip x={1500} y={650} center start={st} end={L3} color={AMB} soft size={52}>step size?</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Watch out for flat ones!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': Sol1All,
  'sol1-rows': Sol1Rows,
  'sol1-slant': Sol1Slant,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sewing card, a needle and thread, three ringed holes not in line. No numbers, no flat line.
export const Thumb: React.FC = () => {
  const g = g43(330, 350, 148);
  const picked: Pt[] = [[0, 0], [2, 1], [1, 2]];
  const [x, y] = P(g, 2, 1);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Pick Any', 'Three', <span key="h" style={{ color: RED }}>Holes</span>]}>
      <svg width={660} height={600}>
        <SewCard g={g} />
        <Dots g={g} rad={22} hole={1} />
        {picked.map((p, i) => <circle key={i} cx={P(g, ...p)[0]} cy={P(g, ...p)[1]} r={38} fill="none" stroke={OK} strokeWidth={10} />)}
        <path d={`M ${x} ${y} C ${x - 40} ${y - 130}, ${x - 190} ${y - 60}, ${x - 130} ${y - 190} S ${x - 20} ${y - 330}, ${x + 40} ${y - 255}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
        <Needle x={x + 40} y={y - 255} ang={28} k={1.7} />
      </svg>
    </ThumbFrame>
  );
};
