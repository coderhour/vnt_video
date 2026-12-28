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

export const SLUG = '2026-12-28-fifteen-dot-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const DOT = '#333333';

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
const g53 = (cx: number, cy: number, sp: number): G => ({ cx, cy, sp, cols: 5, rows: 3 });
const g63 = (cx: number, cy: number, sp: number): G => ({ cx, cy, sp, cols: 6, rows: 3 });
type Pt = [number, number];

const Fig: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

type DS = { fill?: string; rad?: number; op?: number; ring?: string };
const Dots: React.FC<{ g: G; rad: number; start?: number; style?: (c: number, r: number, f: number) => DS | undefined }> = ({ g, rad, start = -12, style }) => {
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

/** The count of all groups, pinned top-right while the flat ones are hunted. */
const Pin: React.FC<{ n: number; start: number; end?: number }> = ({ n, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', right: 60, top: 118, background: '#fff', border: `4px solid ${VIO}`, color: VIO, borderRadius: 999, padding: '8px 28px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '100% 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {n} groups
    </div>
  );
};

// ---------- the question card and the choice row ----------
const PROMPT = ['The figure shows ', '15 points in 3 rows of 5.', ' How many triangles have ', 'all three vertices among these points', '?'];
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
const CHOICES = ['410', '412', '414', '420', '425'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; hot?: [number, number][]; start?: number; end?: number }> = ({
  x, y, size = 48, pulses = [], greenAt = INF, hot = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const h = hot.find(([k, s]) => k === i && f >= s);
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : h ? 'rgba(239,67,67,0.14)' : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : h ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${gp * (1 + 0.06 * p)})` }}>
            <span style={{ color: green ? '#fff' : h ? RED : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};


// ---------- shared figure bits ----------
const TOP: Pt[] = [[0, 0], [4, 0], [1, 2]];
const NARROW: [Pt, Pt][] = [[[0, 0], [2, 2]], [[1, 0], [3, 2]], [[2, 0], [4, 2]], [[2, 0], [0, 2]], [[3, 0], [1, 2]], [[4, 0], [2, 2]]];
const WIDE: [Pt, Pt][] = [[[0, 0], [4, 2]], [[4, 0], [0, 2]]];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = g53(960, 430, 150);
  return (
    <>
      <Fig>
        <Dots g={g} rad={18} />
        <Poly g={g} pts={TOP} start={wd(scene, 0, 'triangles')} stroke={OK} fillOp={0.28} w={7} />
      </Fig>
      <Chip x={960} y={700} center start={wd(scene, 0, 'hundred')} color={VIO} soft size={56}>more than 400</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 4, 34);
  const g = g53(960 - 520 * k, 450, 150);
  const pulses = [wd(scene, 3, 'ten'), wd(scene, 3, 'twelve'), wd(scene, 3, 'fourteen'), wd(scene, 3, 'twenty'), wd(scene, 3, 'twenty-five')];
  const flash = wd(scene, 2, 'triangles');
  return (
    <>
      <Fig>
        <Dots g={g} rad={18 - 2 * k} />
        <Poly g={g} pts={TOP} start={-12} end={46} stroke={OK} fillOp={0.28} w={6} />
        <Poly g={g} pts={TOP} start={flash} end={flash + 40} stroke={OK} fillOp={0.28} w={8} pulse={flash} />
      </Fig>
      <QCard x={820} y={150} w={1060} sz={48} start={6} m1={wd(scene, 1, 'fifteen')} m2={wd(scene, 2, 'all')} />
      <Chip x={1350} y={530} center start={wd(scene, 2, 'corners')} color={VIO} soft size={52}>vertices = corners</Chip>
      <ChoiceRow x={60} y={700} start={12} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const GQ = g53(440, 450, 150);
const Asked: SceneComponent = ({ scene }) => {
  const tri: Pt[] = [[0, 0], [2, 1], [1, 2]];
  const tri2: Pt[] = [[1, 0], [3, 1], [2, 2]];
  const l2 = at(scene, 1);
  const l3 = at(scene, 2);
  const dts = [wd(scene, 0, 'pick'), wd(scene, 0, 'three'), wd(scene, 0, 'dots')];
  const join = wd(scene, 0, 'join');
  const bad = wd(scene, 1, 'sit');
  const spot = wd(scene, 2, 'spot');
  const sel = (c: number, r: number) => (c === 0 && r === 0 ? 0 : c === 2 && r === 1 ? 1 : c === 1 && r === 2 ? 2 : -1);
  const isNew = (c: number, r: number) => tri2.some((q) => q[0] === c && q[1] === r);
  return (
    <>
      <QCard x={820} y={150} w={1060} sz={48} start={0} />
      <ChoiceRow x={60} y={700} start={0} />
      <Fig>
        <Dots g={GQ} rad={16} style={(c, r, ff) => {
          const k = sel(c, r);
          if (k >= 0 && ff >= dts[k] && ff < l2 + 4) return { rad: 16 + 4 * ease(ff, dts[k], 8), ring: OK };
          if (r === 0 && c <= 2 && ff >= bad && ff < l3) return { ring: RED };
          if (isNew(c, r) && ff >= spot) return { rad: 16 + 4 * ease(ff, spot, 8), ring: OK };
          return undefined;
        }} />
        <Poly g={GQ} pts={tri} start={join} end={l2 + 6} stroke={OK} fillOp={0.28} />
        <Seg g={GQ} a={[0, 0]} b={[2, 0]} color={RED} w={9} start={bad} end={l3} dur={14} ext={34} />
        <Poly g={GQ} pts={tri} start={l3} stroke={C.muted} fillOp={0.1} w={5} />
        <Poly g={GQ} pts={tri2} start={spot} stroke={OK} fillOp={0.28} />
      </Fig>
      <Chip x={440} y={150} center start={bad + 8} end={l3} color={RED} soft size={48}>✗ not a triangle</Chip>
      <Chip x={440} y={150} center start={wd(scene, 2, 'counts')} color={OK} soft size={48}>2 triangles</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g = g53(320, 400, 110);
  return (
    <>
      <QCard x={600} y={150} w={780} sz={48} start={0} />
      <ChoiceRow x={60} y={700} start={0} />
      <Fig><Dots g={g} rad={14} /></Fig>
      <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const GS = g53(420, 450, 100);
const SMALL = 12;

const Sol1All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const slots = [wd(scene, 1, 'fifteen'), wd(scene, 1, 'fourteen'), wd(scene, 1, 'thirteen')];
  const slotDots: Pt[] = [[0, 0], [2, 1], [3, 2]];
  const cols = [VIO, OK, AMB];
  const nums = ['15', '14', '13'];
  const labs = ['1st dot', '2nd dot', '3rd dot'];
  const six = wd(scene, 2, 'six');
  const tri: Pt[] = [[1, 0], [3, 1], [0, 2]];
  const lblPos: [number, number][] = [[-30, -22], [36, 14], [-34, 56]];
  const order = f >= wd(scene, 2, 'one') + 4 ? ['C', 'B', 'A'] : ['A', 'B', 'C'];
  return (
    <>
      <Pin n={455} start={wd(scene, 3, 'fifty-five')} />
      <Fig>
        <Poly g={GS} pts={tri} start={wd(scene, 2, 'three')} end={L3} stroke={C.muted} fillOp={0.12} w={5} />
        <Dots g={GS} rad={SMALL} style={(c, r, ff) => {
          for (let k = 0; k < 3; k++) if (c === slotDots[k][0] && r === slotDots[k][1] && ff >= slots[k] && ff < at(scene, 2)) return { fill: cols[k], rad: SMALL + 5 };
          if (ff >= wd(scene, 0, 'all') && ff < wd(scene, 0, 'then')) return { ring: OK };
          return undefined;
        }} />
        {f >= wd(scene, 2, 'three') && f < L3 && tri.map((q, i) => {
          const [x, y] = P(GS, q[0], q[1]);
          return <text key={i} x={x + lblPos[i][0]} y={y + lblPos[i][1]} fontSize={48} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily="Nunito, sans-serif">{order[i]}</text>;
        })}
      </Fig>
      <Chip x={820} y={150} start={wd(scene, 0, 'first')} color={OK} size={52}>All groups − flat groups</Chip>
      {[0, 1, 2].map((k) => (
        <div key={k}>
          <Label x={820 + k * 330} y={270} start={slots[k]} end={L3} size={48} color={cols[k]} weight={800}>{labs[k]}</Label>
          <Chip x={820 + k * 330} y={340} start={slots[k]} end={L3} color={cols[k]} soft size={60}>{nums[k]}</Chip>
          {k < 2 && <Label x={1000 + k * 330 + 40} y={352} start={slots[k + 1]} end={L3} size={60} color={C.muted}>×</Label>}
        </div>
      ))}
      <EqSplit x={820} y={500} parts={[['3', wd(scene, 2, 'three')], ['\\times 2', wd(scene, 2, 'two')], ['\\times 1', wd(scene, 2, 'one')], ['= 6\\text{ orders}', six]]} size={64} color={VIO} end={L3} />
      <Stg x={820} y={330} stages={[
        ['\\dfrac{15 \\times 14 \\times 13}{\\phantom{6}}', wd(scene, 3, 'multiply')],
        ['\\dfrac{15 \\times 14 \\times 13}{6}', wd(scene, 3, 'six')],
        ['\\dfrac{15 \\times 14 \\times 13}{6} = 455', wd(scene, 3, 'fifty-five')],
      ]} />
    </>
  );
};

const Sol1Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const AB = [3, 4]; // the two left-out dots
  const abT = wd(scene, 1, 'order');
  const abNames = f >= wd(scene, 1, 'matter') ? 'BA' : 'AB';
  const lv = wd(scene, 0, 'leave');
  const colT = wd(scene, 3, 'column');
  const colStarts = [0, 1, 2, 3, 4].map((c) => colT + 8 + c * 12);
  const counted = colStarts.filter((t) => f >= t + 6).length;
  const rowsT = wd(scene, 2, 'rows');
  return (
    <>
      <Pin n={455} start={0} />
      <Fig>
        <Band g={GS} r={0} color="rgba(12,194,129,0.16)" start={wd(scene, 0, 'row')} end={at(scene, 2) + 10} />
        {[1, 2].map((r) => <Band key={r} g={GS} r={r} color="rgba(239,67,67,0.14)" start={rowsT + (r - 1) * 6} end={rowsT + 40 + (r - 1) * 6} />)}
        <Band g={GS} r={0} color="rgba(239,67,67,0.14)" start={rowsT} end={rowsT + 40} />
        <Dots g={GS} rad={SMALL} style={(c, r, ff) => {
          if (r === 0 && AB.includes(c) && ff >= lv && ff < L2) return { op: 0.25 };
          return undefined;
        }} />
        <Seg g={GS} a={[0, 0]} b={[2, 0]} color={RED} w={9} start={lv + 6} end={L2} dur={8} ext={22} />
        {f >= abT && f < L2 && AB.map((c, i) => (
          <text key={`ab${c}`} x={P(GS, c, 0)[0]} y={294} fontSize={48} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily="Nunito, sans-serif">{abNames[i]}</text>
        ))}
        {[0, 1, 2, 3, 4].map((c) => (
          <Seg key={c} g={GS} a={[c, 0]} b={[c, 2]} color={RED} w={9} start={colStarts[c]} dur={8} ext={22} />
        ))}
      </Fig>
      <Label x={820} y={190} start={lv} end={L1} size={52} color={VIO}>leave out 2 of 5</Label>
      <Stg x={820} y={150} stages={[
        ['\\dfrac{5 \\times 4}{\\phantom{2}}', wd(scene, 1, 'four')],
        ['\\dfrac{5 \\times 4}{2}', wd(scene, 1, 'two')],
        ['\\dfrac{5 \\times 4}{2} = 10', wd(scene, 1, 'ten')],
      ]} size={64} />
      <Chip x={820} y={350} start={abT} color={VIO} soft size={48}>leave out A then B = B then A</Chip>
      <EqSplit x={820} y={475} parts={[['3', wd(scene, 2, 'three')], ['\\times 10', rowsT], ['= 30', wd(scene, 2, 'thirty')]]} size={64} />
      {[0, 1, 2, 3, 4].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 830 + k * 40, top: 600, width: 14, height: 70, borderRadius: 7, background: RED, opacity: counted > k ? 1 : 0 }} />
      ))}
      <Label x={820} y={700} start={wd(scene, 3, 'five')} end={INF} size={52} color={RED}>5 columns, 5 flat groups</Label>
    </>
  );
};

const Sol1Slant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  const L4 = at(scene, 4);
  const L5 = at(scene, 5);
  // L0: a slanted line through one dot per row, each dot ringed as the line crosses its row
  const sw0 = wd(scene, 0, 'crosses');
  const sw = Math.min(1, Math.max(0, (f - sw0) / 46));
  const A: Pt = [-0.4, -0.4], B: Pt = [2.4, 2.4];
  const along = (rr: number): Pt => [A[0] + (B[0] - A[0]) * ((rr - A[1]) / (B[1] - A[1])), rr];
  const tickAt = [0, 1, 2].map((r) => sw0 + ((r - A[1]) / (B[1] - A[1])) * 46);
  // L1: two equal steps on the diagonal
  const s1 = wd(scene, 1, 'must');
  const s2 = wd(scene, 1, 'halfway');
  // L2: ONE narrow line slides through its six spots (three right, three left)
  const t2 = [wd(scene, 2, 'step'), wd(scene, 2, 'lines'), wd(scene, 2, 'right') + 4, wd(scene, 2, 'three', 1), wd(scene, 2, 'slant', 1), wd(scene, 2, 'left') + 4];
  const k = t2.filter((t) => f >= t).length - 1;
  // L3..L5
  const w1 = wd(scene, 3, 'two');
  const w2 = wd(scene, 3, 'with');
  const r4 = wd(scene, 4, 'right');
  const l4 = wd(scene, 4, 'left');
  return (
    <>
      <Pin n={455} start={0} />
      <Fig>
        <Dots g={GS} rad={SMALL} />
        {/* L0 */}
        <Seg g={GS} a={A} b={[A[0] + (B[0] - A[0]) * sw, A[1] + (B[1] - A[1]) * sw]} color={VIO} w={8} start={sw0} end={L1 - 4} dur={2} />
        {[0, 1, 2].map((r) => {
          const [tx, ty] = P(GS, along(r)[0], r);
          return f >= tickAt[r] && f < L1 - 4 ? <circle key={`t${r}`} cx={tx} cy={ty} r={SMALL + 9} fill="none" stroke={OK} strokeWidth={6} /> : null;
        })}
        {/* L1 */}
        <Seg g={GS} a={[0, 0]} b={[1, 0]} color={VIO} w={8} start={s1} end={L2} dur={8} head />
        <Seg g={GS} a={[1, 0]} b={[1, 1]} color={VIO} w={8} start={s1 + 8} end={L2} dur={8} head />
        <Seg g={GS} a={[1, 1]} b={[2, 1]} color={VIO} w={8} start={s2} end={L2} dur={8} head />
        <Seg g={GS} a={[2, 1]} b={[2, 2]} color={VIO} w={8} start={s2 + 8} end={L2} dur={8} head />
        <Circ g={GS} at={[1, 1]} rad={SMALL + 8} color={OK} start={wd(scene, 1, 'middle')} end={L2} />
        {/* L2: the line slides one column at a time; ghosts stay (dimmer once L3 starts) */}
        {NARROW.map(([a, b], i) => {
          if (i > k) return null;
          const dim = f >= L3;
          const cur = i === k && !dim;
          const sh = cur && i !== 0 && i !== 3 ? (1 - ease(f, t2[i], 12)) * (i < 3 ? -1 : -1) : 0;
          return <Seg key={i} g={GS} a={[a[0] + sh, a[1]]} b={[b[0] + sh, b[1]]} color={VIO} w={cur ? 10 : 8} start={t2[i]} end={INF} dur={i === 0 || i === 3 ? 14 : 1} ext={26} op={cur ? 1 : dim ? 0.15 : 0.3} />;
        })}
        {/* L3: step of two across */}
        <Seg g={GS} a={[0, 0]} b={[2, 1]} color={VIO} w={8} start={w1} end={L4} dur={12} head />
        <Seg g={GS} a={[2, 1]} b={[4, 2]} color={VIO} w={8} start={w2} end={L4} dur={12} head />
        {/* L4: both wide lines */}
        {WIDE.map(([a, b], i) => <Seg key={`w${i}`} g={GS} a={a} b={b} color={OK} w={10} start={i === 0 ? r4 : l4} end={L5} dur={14} ext={26} />)}
        {/* L5: a step of three falls off the grid */}
        <Seg g={GS} a={[0, 0]} b={[3, 1]} color={VIO} w={8} start={L5} dur={12} head />
        <Seg g={GS} a={[3, 1]} b={[6, 2]} color={RED} w={8} start={L5 + 14} dur={12} dash="14 12" />
        <Circ g={GS} at={[6, 2]} rad={SMALL + 4} color={RED} start={wd(scene, 5, 'seven')} dash="10 8" w={7} />
      </Fig>
      {/* L1 labels */}
      <Label x={820} y={290} start={s1} end={L2} size={52} color={VIO}>1 across, 1 down</Label>
      <Label x={820} y={380} start={s2} end={L2} size={52} color={VIO}>1 across, 1 down</Label>
      {/* L2 */}
      <Label x={820} y={190} start={t2[0]} end={L3} size={52} color={VIO}>step: 1 across, 1 down</Label>
      <EqSplit x={820} y={300} parts={[['\\text{narrow: }3 \\text{ right}', wd(scene, 2, 'three', 0)], ['+ 3 \\text{ left}', t2[3]], ['= 6', t2[5]]]} size={64} color={VIO} />
      {/* L3 */}
      <Label x={820} y={190} start={wd(scene, 3, 'wider')} end={L4} size={52} color={VIO}>step: 2 across, 1 down</Label>
      <Chip x={820} y={420} start={wd(scene, 3, 'five')} end={L4} color={OK} soft size={52}>needs 5 columns: fits</Chip>
      {/* L4 */}
      <EqSplit x={820} y={410} parts={[['\\text{wide: }1 \\text{ right}', r4], ['+ 1 \\text{ left}', l4], ['= 2', wd(scene, 4, 'two')]]} size={64} color={OK} />
      {/* L5 */}
      <Label x={820} y={190} start={L5} size={52} color={VIO}>step: 3 across, 1 down</Label>
      <Chip x={880} y={540} start={wd(scene, 5, 'seven')} color={RED} soft size={52}>needs 7 columns, we have 5</Chip>
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const ans = wd(scene, 2, 'twelve');
  const t = [wd(scene, 0, 'thirty'), wd(scene, 0, 'five'), wd(scene, 0, 'six'), wd(scene, 0, 'two')];
  const e = wd(scene, 0, 'forty-three') + 16;
  return (
    <>
      <Pin n={455} start={0} end={L2 + 6} />
      <Fig>
        {[0, 1, 2].map((r) => <Band key={r} g={GS} r={r} color="rgba(239,67,67,0.16)" start={t[0] + r * 5} end={e} />)}
        {[0, 1, 2, 3, 4].map((c) => <Seg key={`c${c}`} g={GS} a={[c, 0]} b={[c, 2]} color={AMB} w={8} start={t[1] + c * 4} end={e} dur={6} ext={20} />)}
        {NARROW.map(([a, b], i) => <Seg key={`s${i}`} g={GS} a={a} b={b} color={VIO} w={8} start={t[2] + i * 4} end={e} dur={6} ext={20} />)}
        {WIDE.map(([a, b], i) => <Seg key={`w${i}`} g={GS} a={a} b={b} color={OK} w={8} start={t[3] + i * 5} end={e} dur={6} ext={20} />)}
        <Dots g={GS} rad={SMALL} />
      </Fig>
      <EqSplit x={820} y={215} parts={[[`\\textcolor{${RED}}{30}`, t[0]], [`+ \\textcolor{${AMB}}{5}`, t[1]], [`+ \\textcolor{${VIO}}{6}`, t[2]], [`+ \\textcolor{${OK}}{2}`, t[3]], ['= 43', wd(scene, 0, 'forty-three')]]} size={64} />
      <Label x={820} y={300} start={t[0]} size={48} color={RED}>rows</Label>
      <Label x={1050} y={300} start={t[1]} size={48} color={AMB}>columns</Label>
      <Label x={820} y={365} start={t[2]} size={48} color={VIO}>narrow slants</Label>
      <Label x={1200} y={365} start={t[3]} size={48} color={OK}>wide slants</Label>
      <Stg x={820} y={440} size={80} stages={[
        ['455', wd(scene, 1, 'fifty-five')],
        ['455 - 43', wd(scene, 1, 'forty-three')],
        ['455 - 43 = {?}', wd(scene, 1, 'leaves')],
        ['455 - 43', ans],
      ]} />
      <Tx x={820} y={545} start={ans} tex="= 412" size={100} color={OK} />
      <Confetti x={1130} y={600} start={ans + 6} seed={7} />
      <ChoiceRow x={60} y={700} greenAt={wd(scene, 2, 'b')} />
      <Chime start={lineEnd(scene, 2)} />
      <div style={{ display: 'none' }}>{L1}</div>
    </>
  );
};

// ---------- solution 2 ----------
const BAND = ['rgba(12,194,129,0.14)', 'rgba(123,97,255,0.12)', 'rgba(138,145,160,0.16)'];
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L8 = at(scene, 8);
  const three = wd(scene, 1, 'three');
  const two = wd(scene, 1, 'two');
  const pairT = wd(scene, 3, 'two');
  const lone = wd(scene, 3, 'lone');
  const ten0 = wd(scene, 3, 'ten', 0);
  const ten1 = wd(scene, 3, 'ten', 1);
  const dotT = wd(scene, 5, 'dot');
  const cols = wd(scene, 6, 'columns');
  const slants = wd(scene, 6, 'slanted');
  return (
    <>
      <Fig>
        {[0, 1, 2].map((r) => <Band key={r} g={GS} r={r} color={BAND[r]} start={3} />)}
        <Dots g={GS} rad={SMALL} style={(c, r, ff) => {
          if (ff >= wd(scene, 2, 'two') && ff < L3 && r === 0 && (c === 0 || c === 2)) return { ring: VIO };
          if (ff >= pairT && ff < L5 && r === 0 && (c === 0 || c === 2)) return { fill: VIO, rad: SMALL + 5, ring: VIO };
          if (ff >= ten1 && ff < L5 && r === 2 && c === 3) return { fill: AMB, rad: SMALL + 5 };
          if (ff >= lone && ff < L5 && r > 0) return { ring: AMB };
          if (ff >= dotT && ff < L6 && ((r === 0 && c === 1) || (r === 1 && c === 3) || (r === 2 && c === 0))) return { fill: OK, rad: SMALL + 5 };
          return undefined;
        }} />
        {/* L1: flat example, then the 2 + 1 triangle */}
        <Seg g={GS} a={[0, 0]} b={[2, 0]} color={RED} w={9} start={three} end={two - 6} dur={12} ext={24} />
        <Poly g={GS} pts={[[0, 0], [2, 0], [1, 2]]} start={two + 14} end={L3} stroke={OK} fillOp={0.28} />
        {/* L2: the row line, the third dot off it */}
        <Seg g={GS} a={[0, 0]} b={[4, 0]} color={VIO} w={8} start={wd(scene, 2, 'line')} end={L3} dur={12} ext={30} />
        <Circ g={GS} at={[1, 2]} rad={SMALL + 8} color={AMB} start={wd(scene, 2, 'third')} end={L3} />
        {/* L6: flash the 5 columns and the 8 slanted lines */}
        {[0, 1, 2, 3, 4].map((c) => <Seg key={c} g={GS} a={[c, 0]} b={[c, 2]} color={RED} w={8} start={cols + c * 5} end={cols + 40} dur={6} ext={20} />)}
        {[...NARROW, ...WIDE].map(([a, b], i) => (
          <Seg key={i} g={GS} a={a} b={b} color={VIO} w={8} start={slants + 4 + i * 5} end={slants + 50} dur={6} ext={20} />
        ))}
      </Fig>
      <Chip x={820} y={190} start={wd(scene, 0, 'sort')} end={L1} color={OK} size={52}>Sort by rows used</Chip>
      <Chip x={820} y={190} start={three} end={L2} color={RED} soft size={52}>3 in one row: flat</Chip>
      <Chip x={820} y={320} start={two} end={L3} color={OK} soft size={52}>2 + 1: always a triangle</Chip>
      {/* L3 slots */}
      {[0, 1, 2].map((k) => {
        const t = [wd(scene, 3, 'three'), ten0, ten1][k];
        const nums = ['3', '10', '10'];
        const labs = ['3 rows', '2 of 5 dots', 'lone dot'];
        const lt = [wd(scene, 3, 'row'), pairT, lone][k];
        const cx = 940 + k * 360;
        return (
          <div key={k}>
            <Label x={cx} y={312} center start={lt} end={L4} size={48} color={C.muted}>{labs[k]}</Label>
            <Chip x={cx} y={190} center start={t} end={L4} color={[VIO, VIO, AMB][k]} soft size={64}>{nums[k]}</Chip>
            {k < 2 && <Label x={cx + 180} y={198} center start={[ten0, ten1][k]} end={L4} size={60} color={C.muted}>×</Label>}
          </div>
        );
      })}
      <Stg x={820} y={430} end={L5} stages={[['\\dfrac{5 \\times 4}{2}', wd(scene, 3, 'five')], ['\\dfrac{5 \\times 4}{2} = 10', ten0]]} color={VIO} />
      <Label x={820} y={620} start={ten1} end={L5} size={52} color={AMB}>10 dots in the other 2 rows</Label>
      <EqSplit x={820} y={190} parts={[['3', wd(scene, 4, 'three', 0)], ['\\times 10', wd(scene, 4, 'ten', 0)], ['\\times 10', wd(scene, 4, 'ten', 1)], ['= 300', wd(scene, 4, 'hundred')]]} size={64} end={L8} />
      <EqSplit x={820} y={330} parts={[['5', wd(scene, 5, 'five', 0)], ['\\times 5', wd(scene, 5, 'five', 1)], ['\\times 5', wd(scene, 5, 'five', 2)], ['= 125', wd(scene, 5, 'twenty-five')]]} size={64} end={L8} />
      <EqSplit x={820} y={470} parts={[['125', wd(scene, 6, 'minus')], ['- 5', wd(scene, 6, 'five')], ['- 8', wd(scene, 6, 'eight')], ['= 112', wd(scene, 6, 'twelve')]]} size={64} end={L8} />
      <Tx x={820} y={575} start={wd(scene, 6, 'eight')} end={L8} tex={'6 \\text{ narrow} + 2 \\text{ wide} = 8'} size={60} color={VIO} />
      <EqSplit x={820} y={700} parts={[['112 + 300', wd(scene, 7, 'add')], ['= 412', wd(scene, 7, 'twelve')]]} size={64} lastColor={OK} />
      <Chip x={820} y={190} start={L8 + 6} color={VIO} soft size={56}>Few rows? Sort by rows.</Chip>
      <div style={{ display: 'none' }}>{L5 + L1 + L2}</div>
    </>
  );
};

// ---------- traps ----------
const GT = g53(450, 500, 105);
const TrapCard: React.FC<{ start: number; end: number }> = ({ start, end }) => <Card x={160} y={290} w={1600} h={400} start={start} end={end} />;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Ls = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const E1 = wd(scene, 0, 'e');
  const D1 = wd(scene, 1, 'd');
  const C1 = wd(scene, 2, 'c');
  const A1 = wd(scene, 3, 'a');
  // L4/L5: one wide arrow leaves each corner dot, then they pair up
  const GA = g53(430, 600, 90);
  const corner: { from: Pt; to: Pt }[] = [
    { from: [0, 0], to: [2, 1] }, { from: [4, 0], to: [2, 1] }, { from: [0, 2], to: [2, 1] }, { from: [4, 2], to: [2, 1] },
  ];
  const arrT = (i: number) => wd(scene, 4, 'each') + 6 + i * 14;
  const join = wd(scene, 5, 'joins');
  return (
    <>
      <ChoiceRow x={60} y={160} hot={[[4, E1], [3, D1], [2, C1], [0, A1]]} />
      <TrapCard start={Ls[0] + 4} end={Ls[3] + 8} />
      <Fig>
        <g opacity={f >= Ls[0] && f < Ls[3] + 6 ? 1 : 0}>
          <Dots g={GT} rad={12} start={Ls[0] + 4} />
        </g>
        {[0, 1, 2].map((r) => <Seg key={`r${r}`} g={GT} a={[0, r]} b={[4, r]} color={RED} w={7} start={wd(scene, 0, 'row') + r * 6} end={Ls[3]} dur={8} ext={16} />)}
        {[0, 1, 2, 3, 4].map((c) => <Seg key={`c${c}`} g={GT} a={[c, 0]} b={[c, 2]} color={RED} w={7} start={wd(scene, 1, 'columns') + c * 4} end={Ls[3]} dur={8} ext={16} />)}
        {/* D: all slanted lines unstruck; C: the narrow ones struck, the wide ones still pulse */}
        {NARROW.map(([a, b], i) => (
          <g key={`n${i}`}>
            <Seg g={GT} a={a} b={b} color={VIO} w={7} start={wd(scene, 1, 'forgets') + i * 4} end={wd(scene, 2, 'six')} dur={8} ext={16} op={0.75 + 0.25 * Math.sin(f / 4)} />
            <Seg g={GT} a={a} b={b} color={RED} w={7} start={wd(scene, 2, 'six') + i * 4} end={Ls[3]} dur={8} ext={16} />
          </g>
        ))}
        {WIDE.map(([a, b], i) => (
          <Seg key={`w${i}`} g={GT} a={a} b={b} color={VIO} w={7} start={wd(scene, 1, 'forgets') + 8 + i * 4} end={Ls[3]} dur={8} ext={16} op={0.75 + 0.25 * Math.sin(f / 4)} />
        ))}
        {/* L4 / L5 */}
        {f >= Ls[4] && <Dots g={GA} rad={11} start={Ls[4]} />}
        {corner.map(({ from, to }, i) => <Seg key={i} g={GA} a={from} b={to} color={VIO} w={8} start={arrT(i)} end={join} dur={10} head />)}
        {WIDE.map(([a, b], i) => <Seg key={`j${i}`} g={GA} a={a} b={b} color={OK} w={10} start={join + i * 6} dur={12} ext={18} />)}
      </Fig>
      {/* L0: E */}
      <EqSplit x={760} y={340} parts={[['425', wd(scene, 0, 'twenty-five')], ['= 455', wd(scene, 0, 'crosses')], ['- 30', wd(scene, 0, 'thirty')]]} size={80} end={Ls[1]} color={RED} />
      <Label x={760} y={500} start={wd(scene, 0, 'only')} end={Ls[1]} size={52} color={RED}>only the rows crossed out</Label>
      {/* L1: D */}
      <EqSplit x={760} y={340} parts={[['420', wd(scene, 1, 'twenty')], ['= 455 - 30', wd(scene, 1, 'rows')], ['- 5', wd(scene, 1, 'columns')]]} size={80} end={Ls[2]} color={RED} />
      <Label x={760} y={500} start={wd(scene, 1, 'forgets')} end={Ls[2]} size={52} color={VIO}>all slanted lines missed</Label>
      {/* L2: C */}
      <EqSplit x={760} y={340} parts={[['414', wd(scene, 2, 'fourteen')], ['= 455 - 30 - 5', wd(scene, 2, 'finds')], ['- 6', wd(scene, 2, 'six')]]} size={72} end={Ls[3]} color={RED} />
      <Label x={760} y={500} start={wd(scene, 2, 'wide')} end={Ls[3]} size={52} color={VIO}>the 2 wide slants missed</Label>
      {/* L3: A */}
      <Card x={160} y={290} w={1600} h={440} start={Ls[3] + 4} end={Ls[4]} />
      <Tx x={960} y={360} start={wd(scene, 3, 'ten')} end={Ls[4]} tex="410" size={150} color={RED} center />
      <Label x={960} y={600} center start={wd(scene, 3, 'two')} end={Ls[4]} size={56} color={RED}>takes away 2 too many</Label>
      {/* L4 / L5 */}
      <Label x={820} y={490} start={wd(scene, 4, 'corner')} end={Ls[5]} size={48} color={VIO}>1 wide slant per corner dot</Label>
      <EqSplit x={820} y={340} parts={[['410', Ls[4]], ['= 455 - 30 - 5 - 6', wd(scene, 4, 'get')], ['- 4', wd(scene, 4, 'four')]]} size={64} color={C.ink} />
      <Chip x={820} y={480} start={wd(scene, 5, 'lines')} color={OK} size={56}>2 lines, not 4</Chip>
    </>
  );
};

// ---------- variant ----------
const GV = g63(960, 600, 150);
const VCARD = '3 rows of 6 dots, equally spaced. How many triangles have all three corners at these dots?';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120} y={150} w={1680} sz={52} text={<>{mk(wd(scene, 0, 'three'), '3 rows of 6 dots, equally spaced.')} How many triangles have all three corners at these dots?</>} />
    <Fig><Dots g={GV} rad={16} start={4} /></Fig>
  </>
);
const Pause2: SceneComponent = ({ scene }) => {
  const g = g63(370, 420, 100);
  return (
    <>
      <QCard x={680} y={150} w={700} sz={48} text={VCARD} />
      <Fig><Dots g={g} rad={14} /></Fig>
      <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
    </>
  );
};

const GVS = g63(420, 450, 100);
const VX = 1330; // x of the value column
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => at(scene, i));
  // L1: three of six dots of the top row
  const pk = wd(scene, 1, 'pick');
  const colF = wd(scene, 3, 'columns');
  // L4: one narrow line slides through 8 spots; L5: one wide line through 4
  const sixR = wd(scene, 4, 'four', 0) + 4;
  const sixL = wd(scene, 4, 'four', 1) + 4;
  const t4 = [0, 1, 2, 3].map((i) => sixR + i * 14).concat([0, 1, 2, 3].map((i) => sixL + i * 14));
  const spots4: [Pt, Pt][] = [[[0, 0], [2, 2]], [[1, 0], [3, 2]], [[2, 0], [4, 2]], [[3, 0], [5, 2]], [[2, 0], [0, 2]], [[3, 0], [1, 2]], [[4, 0], [2, 2]], [[5, 0], [3, 2]]];
  const k4 = t4.filter((t) => f >= t).length - 1;
  const wR = wd(scene, 5, 'two', 1) + 2;
  const wL = wd(scene, 5, 'two', 2) + 2;
  const t5 = [wR, wR + 16, wL, wL + 16];
  const spots5: [Pt, Pt][] = [[[0, 0], [4, 2]], [[1, 0], [5, 2]], [[4, 0], [0, 2]], [[5, 0], [1, 2]]];
  const k5 = t5.filter((t) => f >= t).length - 1;
  const rowY = [250, 365, 480, 595];
  const Lb = (i: number, t: string, st: number, color = C.ink) => <Label x={820} y={rowY[i] + 6} start={st} size={48} color={color}>{t}</Label>;
  const t738 = wd(scene, 9, 'thirty-eight');
  return (
    <>
      <Pin n={816} start={wd(scene, 0, 'sixteen', 1)} />
      <Fig>
        <Dots g={GVS} rad={SMALL} style={(c, r, ff) => {
          if (ff >= L[0] && ff < L[1] - 6) return { ring: OK };
          if (r === 0 && ff >= pk && ff < L[2] - 4 && (c === 1 || c === 3 || c === 4)) return { fill: VIO, rad: SMALL + 5 };
          return undefined;
        }} />
        {/* L1 */}
        <Seg g={GVS} a={[0, 0]} b={[5, 0]} color={RED} w={9} start={pk + 8} end={L[2] - 4} dur={10} ext={22} />
        {/* L2 */}
        {[0, 1, 2].map((r) => <Seg key={`rw${r}`} g={GVS} a={[0, r]} b={[5, r]} color={RED} w={7} start={wd(scene, 2, 'three') + 3 + r * 7} end={L[3] - 4} dur={8} ext={20} />)}
        {/* L3 columns */}
        {[0, 1, 2, 3, 4, 5].map((c) => <Seg key={`cc${c}`} g={GVS} a={[c, 0]} b={[c, 2]} color={RED} w={8} start={colF + c * 6} end={L[4] - 4} dur={6} ext={20} />)}
        {/* L4 */}
        {spots4.map(([a, b], i) => {
          if (i > k4) return null;
          const cur = i === k4 && f < L[5];
          const slide = cur && i !== 0 && i !== 4 ? 1 - ease(f, t4[i], 10) : 0;
          return <Seg key={i} g={GVS} a={[a[0] - slide, a[1]]} b={[b[0] - slide, b[1]]} color={VIO} w={cur ? 10 : 8} start={t4[i]} end={L[5] - 3} dur={i === 0 || i === 4 ? 14 : 1} ext={26} op={cur ? 1 : 0.3} />;
        })}
        {/* L5 */}
        {spots5.map(([a, b], i) => {
          if (i > k5) return null;
          const cur = i === k5 && f < L[6];
          const slide = cur && i !== 0 && i !== 2 ? 1 - ease(f, t5[i], 10) : 0;
          return <Seg key={`w${i}`} g={GVS} a={[a[0] - slide, a[1]]} b={[b[0] - slide, b[1]]} color={OK} w={cur ? 10 : 8} start={t5[i]} end={L[6] + 6} dur={i === 0 || i === 2 ? 14 : 1} ext={26} op={cur ? 1 : 0.3} />;
        })}
        {/* L6 */}
        <Seg g={GVS} a={[0, 0]} b={[3, 1]} color={VIO} w={8} start={L[6]} end={L[7]} dur={12} head />
        <Seg g={GVS} a={[3, 1]} b={[6, 2]} color={RED} w={8} start={L[6] + 14} end={L[7]} dur={12} dash="14 12" />
        <Circ g={GVS} at={[6, 2]} rad={SMALL + 4} color={RED} start={wd(scene, 6, 'seven')} end={L[7]} dash="10 8" w={7} />
      </Fig>
      {/* L0 */}
      <Stg x={820} y={150} stages={[
        ['\\dfrac{18}{\\phantom{6}}', wd(scene, 0, 'eighteen')],
        ['\\dfrac{18 \\times 17}{\\phantom{6}}', wd(scene, 0, 'seventeen')],
        ['\\dfrac{18 \\times 17 \\times 16}{\\phantom{6}}', wd(scene, 0, 'sixteen', 0)],
        ['\\dfrac{18 \\times 17 \\times 16}{6}', wd(scene, 0, 'six')],
        ['\\dfrac{18 \\times 17 \\times 16}{6} = 816', wd(scene, 0, 'sixteen', 1)],
      ]} size={64} end={L[1]} />
      {/* L1 */}
      {Lb(0, 'rows', pk, VIO)}
      <Stg x={VX} y={rowY[0] - 16} end={L[2]} stages={[
        ['\\dfrac{6}{\\phantom{6}}', wd(scene, 1, 'six', 1)],
        ['\\dfrac{6 \\times 5}{\\phantom{6}}', wd(scene, 1, 'five')],
        ['\\dfrac{6 \\times 5 \\times 4}{\\phantom{6}}', wd(scene, 1, 'four')],
        ['\\dfrac{6 \\times 5 \\times 4}{6}', wd(scene, 1, 'six', 2)],
        ['\\dfrac{6 \\times 5 \\times 4}{6} = 20', wd(scene, 1, 'twenty')],
      ]} size={60} />
      <Label x={820} y={rowY[0] + 62} start={pk} end={L[2]} size={48} color={C.muted}>choose 3 of 6</Label>
      <EqSplit x={VX} y={rowY[0]} parts={[['20', L[2]], ['\\times 3', wd(scene, 2, 'three')], ['= 60', wd(scene, 2, 'sixty')]]} size={60} />
      {/* L3..L5 */}
      {Lb(1, 'columns', colF, VIO)}
      <EqSplit x={VX} y={rowY[1]} parts={[['6', wd(scene, 3, 'six', 1)]]} size={60} />
      {Lb(2, 'narrow: 1 across', wd(scene, 4, 'slants'), VIO)}
      <EqSplit x={VX} y={rowY[2]} parts={[['4', wd(scene, 4, 'right')], ['+ 4', wd(scene, 4, 'left')], ['= 8', wd(scene, 4, 'eight')]]} size={60} />
      {Lb(3, 'wide: 2 across', wd(scene, 5, 'slants'), OK)}
      <EqSplit x={VX} y={rowY[3]} parts={[['2', wd(scene, 5, 'right')], ['+ 2', wd(scene, 5, 'left')], ['= 4', wd(scene, 5, 'four')]]} size={60} />
      {/* L6 */}
      <Chip x={820} y={720} start={wd(scene, 6, 'seven')} end={L[7]} color={RED} soft size={52}>needs 7 columns, we have 6</Chip>
      {/* L7 */}
      <EqSplit x={820} y={720} parts={[['60', wd(scene, 7, 'sixty')], ['+ 6', wd(scene, 7, 'six')], ['+ 8', wd(scene, 7, 'eight')], ['+ 4', wd(scene, 7, 'four')], ['= 78', wd(scene, 7, 'seventy-eight')]]} size={64} end={L[8]} />
      {/* L8 / L9 */}
      <Stg x={820} y={720} size={64} stages={[
        ['816', wd(scene, 8, 'sixteen')],
        ['816 - 78', wd(scene, 8, 'seventy-eight')],
        ['816 - 78 = {?}', wd(scene, 8, 'leaves')],
        [`816 - 78 = \\textcolor{${OK}}{738}`, t738],
      ]} />
      <Confetti x={1500} y={780} start={t738 + 4} seed={11} />
      <Chime start={lineEnd(scene, 9)} />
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
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the dot grid with two overlapping triangles. No flat line, no numbers except the hook.
export const Thumb: React.FC = () => {
  const g = g53(330, 300, 140);
  const tris: { p: Pt[]; c: string }[] = [
    { p: [[0, 0], [4, 1], [1, 2]], c: OK },
    { p: [[4, 0], [0, 1], [3, 2]], c: VIO },
  ];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span key="u" style={{ color: RED }}>400?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg width={660} height={600} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {tris.map((t, i) => (
            <polygon key={i} points={t.p.map((q) => P(g, q[0], q[1]).join(',')).join(' ')} fill={t.c} fillOpacity={0.22} stroke={t.c} strokeWidth={10} strokeLinejoin="round" />
          ))}
          <Dots g={g} rad={22} />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
