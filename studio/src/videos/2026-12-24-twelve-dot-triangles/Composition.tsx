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

export const SLUG = '2026-12-24-twelve-dot-triangles';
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
const g43 = (cx: number, cy: number, sp: number): G => ({ cx, cy, sp, cols: 4, rows: 3 });
const g53 = (cx: number, cy: number, sp: number): G => ({ cx, cy, sp, cols: 5, rows: 3 });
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
const PROMPT = ['The figure shows ', '12 points in 3 rows of 4, 1 unit apart.', ' How many triangles have ', 'all three vertices among these points', '?'];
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
const CHOICES = ['196', '200', '204', '208', '220'];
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
const TOP: Pt[] = [[0, 0], [3, 0], [1, 2]];

/** The two "1 unit" brackets: one across (bottom row), one down (left column). */
const Units: React.FC<{ g: G; across?: number; down?: number }> = ({ g, across = -12, down = -12 }) => {
  const f = useCurrentFrame();
  const [x1, y1] = P(g, 2, 2);
  const [x2] = P(g, 3, 2);
  const [vx, vy1] = P(g, 0, 1);
  const [, vy2] = P(g, 0, 2);
  const by = y1 + 30, bx = vx - 34;
  const st = { stroke: C.muted, strokeWidth: 5, fill: 'none', strokeLinecap: 'round' as const };
  const tx = { fontSize: 48, fontWeight: 900, fill: C.ink, textAnchor: 'middle' as const, fontFamily: 'Nunito, sans-serif' };
  return (
    <>
      <g opacity={ease(f, across, 10)}>
        <path d={`M ${x1} ${by - 9} V ${by + 9} M ${x1} ${by} H ${x2} M ${x2} ${by - 9} V ${by + 9}`} {...st} />
        <text x={(x1 + x2) / 2} y={by + 50} {...tx}>1</text>
      </g>
      <g opacity={ease(f, down, 10)}>
        <path d={`M ${bx - 9} ${vy1} H ${bx + 9} M ${bx} ${vy1} V ${vy2} M ${bx - 9} ${vy2} H ${bx + 9}`} {...st} />
        <text x={bx - 34} y={(vy1 + vy2) / 2 + 17} {...tx}>1</text>
      </g>
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = g43(960, 450, 170);
  return (
    <Fig>
      <Dots g={g} rad={18} />
      <Units g={g} across={wd(scene, 0, 'one')} down={wd(scene, 0, 'unit')} />
      <Poly g={g} pts={TOP} start={wd(scene, 0, 'how')} stroke={OK} fillOp={0.28} w={7} />
    </Fig>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 4, 34);
  const g = g43(960 - 480 * k, 450, 170 - 20 * k);
  const pulses = [wd(scene, 3, 'ninety-six'), wd(scene, 3, 'two', 0), wd(scene, 3, 'two', 1), wd(scene, 3, 'two', 2), wd(scene, 3, 'twenty')];
  const flash = wd(scene, 2, 'triangles');
  return (
    <>
      <Fig>
        <Dots g={g} rad={18 - 2 * k} />
        <Units g={g} />
        <Poly g={g} pts={TOP} start={-12} end={46} stroke={OK} fillOp={0.28} w={6} />
        <Poly g={g} pts={TOP} start={flash} end={flash + 40} stroke={OK} fillOp={0.28} w={8} pulse={flash} />
      </Fig>
      <QCard x={800} y={150} w={1080} sz={48} start={6} m1={wd(scene, 1, 'twelve')} m2={flash} />
      <Chip x={1340} y={530} center start={wd(scene, 2, 'corners')} color={VIO} soft size={52}>vertices = corners</Chip>
      <ChoiceRow x={60} y={700} start={12} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const GQ = g43(480, 450, 150);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri: Pt[] = [[0, 0], [2, 1], [1, 2]];
  const l2 = at(scene, 1);
  const dts = [wd(scene, 0, 'pick'), wd(scene, 0, 'three'), wd(scene, 0, 'dots')];
  const join = wd(scene, 0, 'join');
  const bad = wd(scene, 1, 'sit');
  const sel = (c: number, r: number) => (c === 0 && r === 0 ? 0 : c === 2 && r === 1 ? 1 : c === 1 && r === 2 ? 2 : -1);
  void f;
  return (
    <>
      <QCard x={800} y={150} w={1080} sz={48} start={0} />
      <ChoiceRow x={60} y={700} start={0} />
      <Fig>
        <Units g={GQ} />
        <Dots g={GQ} rad={16} style={(c, r, ff) => {
          const k = sel(c, r);
          if (k >= 0 && ff >= dts[k] && ff < l2 + 4) return { rad: 16 + 4 * ease(ff, dts[k], 8), ring: OK };
          if (r === 0 && c <= 2 && ff >= bad) return { ring: RED };
          return undefined;
        }} />
        <Poly g={GQ} pts={tri} start={join} end={l2 + 6} stroke={OK} fillOp={0.28} />
        <Seg g={GQ} a={[0, 0]} b={[2, 0]} color={RED} w={9} start={bad} dur={14} ext={34} />
      </Fig>
      <Chip x={480} y={150} center start={bad + 8} color={RED} soft size={48}>✗ not a triangle</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g = g43(330, 400, 120);
  return (
    <>
      <QCard x={560} y={150} w={820} sz={48} start={0} />
      <ChoiceRow x={60} y={700} start={0} />
      <Fig><Dots g={g} rad={14} /><Units g={g} /></Fig>
      <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const GS = g43(420, 450, 100);
const SMALL = 12;

const Sol1All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const slots = [wd(scene, 1, 'twelve'), wd(scene, 1, 'eleven'), wd(scene, 1, 'ten')];
  const slotDots: Pt[] = [[0, 0], [2, 1], [3, 2]];
  const cols = [VIO, OK, AMB];
  const nums = ['12', '11', '10'];
  const labs = ['1st dot', '2nd dot', '3rd dot'];
  const six = wd(scene, 2, 'six');
  const tri: Pt[] = [[1, 0], [3, 1], [0, 2]];
  const lblPos: [number, number][] = [[-30, -22], [36, 14], [-34, 56]];
  const order = f >= wd(scene, 2, 'one') + 4 ? ['C', 'B', 'A'] : ['A', 'B', 'C'];
  return (
    <>
      <Pin start={wd(scene, 2, 'two', 1)} />
      <Fig>
        <Poly g={GS} pts={tri} start={wd(scene, 2, 'three')} stroke={C.muted} fillOp={0.12} w={5} />
        <Dots g={GS} rad={SMALL} style={(c, r, ff) => {
          for (let k = 0; k < 3; k++) if (c === slotDots[k][0] && r === slotDots[k][1] && ff >= slots[k] && ff < L3 + 70) return { fill: cols[k], rad: SMALL + 5 };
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
          <Label x={820 + k * 330} y={290} start={slots[k]} end={L3 + 60} size={48} color={cols[k]} weight={800}>{labs[k]}</Label>
          <Chip x={820 + k * 330} y={360} start={slots[k]} end={L3 + 60} color={cols[k]} soft size={60}>{nums[k]}</Chip>
          {k < 2 && <Label x={1000 + k * 330 + 40} y={372} start={slots[k + 1]} end={L3 + 60} size={60} color={C.muted}>×</Label>}
        </div>
      ))}
      <Stg x={820} y={330} end={INF} stages={[
        ['\\dfrac{12 \\times 11 \\times 10}{\\phantom{6}}', wd(scene, 2, 'divide', 0, -2)],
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
  // L1: a slanted line through one dot per row, each dot ringed as the line crosses its row
  const sw0 = wd(scene, 0, 'crosses');
  const sw = Math.min(1, Math.max(0, (f - sw0) / 46));
  const A: Pt = [-0.4, -0.4], B: Pt = [2.4, 2.4];
  const along = (rr: number): Pt => [A[0] + (B[0] - A[0]) * ((rr - A[1]) / (B[1] - A[1])), rr];
  const tickAt = [0, 1, 2].map((r) => sw0 + ((r - A[1]) / (B[1] - A[1])) * 46);
  // L2: two equal steps on the diagonal
  const s1 = wd(scene, 1, 'sit');
  const s2 = wd(scene, 1, 'halfway');
  // L3: ONE line slides through its four spots
  const t3 = [wd(scene, 2, 'step'), wd(scene, 2, 'right') + 6, wd(scene, 2, 'two', 1) + 4, wd(scene, 2, 'left') + 4];
  const spots: [Pt, Pt][] = [[[0, 0], [2, 2]], [[1, 0], [3, 2]], [[3, 0], [1, 2]], [[2, 0], [0, 2]]];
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
          return f >= tickAt[r] && f < L2 - 4 ? <circle key={`t${r}`} cx={tx} cy={ty} r={SMALL + 9} fill="none" stroke={OK} strokeWidth={6} /> : null;
        })}
        {/* L2 */}
        <Seg g={GS} a={[0, 0]} b={[1, 0]} color={VIO} w={8} start={s1} end={L3} dur={8} head />
        <Seg g={GS} a={[1, 0]} b={[1, 1]} color={VIO} w={8} start={s1 + 8} end={L3} dur={8} head />
        <Seg g={GS} a={[1, 1]} b={[2, 1]} color={VIO} w={8} start={s2} end={L3} dur={8} head />
        <Seg g={GS} a={[2, 1]} b={[2, 2]} color={VIO} w={8} start={s2 + 8} end={L3} dur={8} head />
        <Circ g={GS} at={[1, 1]} rad={SMALL + 8} color={OK} start={wd(scene, 1, 'middle')} end={L3} />
        {/* L3 */}
        {spots.map(([a, b], i) => {
          const isCur = i === k;
          const prevSame = i === 1 || i === 3;
          const slide = isCur && prevSame ? 1 - ease(f, t3[i], 14) : 0;
          const sh = i === 1 ? -slide : slide;
          const ghost = i < k || (i === k && false);
          return (
            <g key={i}>
              {ghost && <Seg g={GS} a={a} b={b} color={VIO} w={8} start={t3[i]} end={l4} dur={1} ext={26} op={0.3} />}
              {isCur && <Seg g={GS} a={[a[0] + sh, a[1]]} b={[b[0] + sh, b[1]]} color={VIO} w={10} start={t3[i]} end={l4} dur={i === 0 ? 14 : 1} ext={26} />}
            </g>
          );
        })}
        {/* L4 */}
        <Seg g={GS} a={[0, 0]} b={[2, 1]} color={VIO} w={8} start={l4} end={INF} dur={12} head />
        <Seg g={GS} a={[2, 1]} b={[4, 2]} color={RED} w={8} start={l4 + 14} end={INF} dur={12} dash="14 12" />
        <Circ g={GS} at={[4, 2]} rad={SMALL + 4} color={RED} start={wd(scene, 3, 'five')} dash="10 8" w={7} />
      </Fig>
      {/* L3 tally (no number) and labels */}
      <Label x={820} y={190} start={wd(scene, 2, 'step')} end={l4} size={52} color={VIO}>step: 1 across, 1 down</Label>
      <Label x={820} y={330} start={wd(scene, 2, 'two')} end={l4} size={52} color={VIO}>2 slant right</Label>
      <Label x={820} y={440} start={wd(scene, 2, 'two', 1)} end={l4} size={52} color={VIO}>2 slant left</Label>
      {/* L2 labels */}
      <Label x={820} y={290} start={s1} end={L3} size={52} color={VIO}>1 across, 1 down</Label>
      <Label x={820} y={380} start={s2} end={L3} size={52} color={VIO}>1 across, 1 down</Label>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 830 + i * 40, top: 560, width: 14, height: 70, borderRadius: 7, background: VIO, opacity: f >= t3[i] + 10 && f < l4 ? 1 : 0 }} />
      ))}
      {/* L4 labels */}
      <Label x={820} y={230} start={l4} size={52} color={VIO}>step: 2 across, 1 down</Label>
      <Chip x={820} y={340} start={wd(scene, 3, 'five')} color={RED} soft size={52}>needs 5 columns</Chip>
      <Chip x={820} y={450} start={wd(scene, 3, 'four')} color={OK} soft size={52}>we only have 4</Chip>
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const ans = L3 + 10;
  return (
    <>
      <Pin start={0} end={L3 + 6} />
      <Fig>
        {[0, 1, 2].map((r) => <Band key={r} g={GS} r={r} color="rgba(239,67,67,0.16)" start={wd(scene, 0, 'twelve') + r * 5} end={wd(scene, 0, 'four', 0)} />)}
        {[0, 1, 2, 3].map((c) => <Seg key={`c${c}`} g={GS} a={[c, 0]} b={[c, 2]} color={RED} w={8} start={wd(scene, 0, 'four', 0) + c * 4} end={wd(scene, 0, 'four', 1)} dur={6} ext={20} />)}
        {([[[0, 0], [2, 2]], [[1, 0], [3, 2]], [[3, 0], [1, 2]], [[2, 0], [0, 2]]] as [Pt, Pt][]).map(([a, b], i) => (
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
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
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
          if (ff >= twoDots && ff < L4 && r === 0 && (c === 0 || c === 2)) return { fill: VIO, rad: SMALL + 5, ring: VIO };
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
        {([[[0, 0], [2, 2]], [[1, 0], [3, 2]], [[3, 0], [1, 2]], [[2, 0], [0, 2]]] as [Pt, Pt][]).map(([a, b], i) => (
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
        const labs = ['3 rows', '2 of 4 dots', 'lone dot'];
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
      <Tx x={820} y={430} start={wd(scene, 3, 'six')} end={L4} tex={'\\dfrac{4 \\times 3}{2} = 6'} size={60} color={VIO} />
      <Label x={820} y={620} start={eight} end={L4} size={52} color={AMB}>8 dots in the other 2 rows</Label>
      <EqSplit x={820} y={190} parts={[['3', wd(scene, 4, 'three')], ['\\times 6', wd(scene, 4, 'six')], ['\\times 8', wd(scene, 4, 'eight')], ['= 144', wd(scene, 4, 'forty-four')]]} size={64} end={L7} />
      <EqSplit x={820} y={330} parts={[['4', wd(scene, 5, 'four', 0)], ['\\times 4', wd(scene, 5, 'four', 1)], ['\\times 4', wd(scene, 5, 'four', 2)], ['= 64', wd(scene, 5, 'sixty-four')]]} size={64} end={L7} />
      <EqSplit x={820} y={470} parts={[['64', wd(scene, 6, 'minus')], ['- 8', wd(scene, 6, 'four', 1)], ['= 56', wd(scene, 6, 'fifty-six')]]} size={64} end={L7} />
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
  const Ls = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const E1 = wd(scene, 0, 'two');
  const D1 = wd(scene, 1, 'two');
  const C1 = wd(scene, 2, 'two');
  const A1 = wd(scene, 3, 'one');
  // L5: arrows from every top dot, two steps down-left / down-right (4 are valid, 4 leave the grid)
  const GA = g43(430, 600, 90);
  const eightT = wd(scene, 4, 'eight');
  const arrows: { c: number; d: number }[] = [];
  for (let c = 0; c < 4; c++) for (const d of [-1, 1]) arrows.push({ c, d });
  const arrT = (i: number) => wd(scene, 4, 'every') + 6 + i * 7;
  const off = (c: number, d: number) => c + 2 * d < 0 || c + 2 * d > 3;
  const fade6 = wd(scene, 5, 'room');
  return (
    <>
      <ChoiceRow x={60} y={160} hot={[[4, E1], [3, D1], [2, C1], [0, A1]]} />
      {/* L1..L4 cards */}
      <TrapCard start={Ls[0] + 4} end={Ls[3] + 8} />
      <Fig>
        {/* mini grid used in L1..L3 */}
        <g opacity={f >= Ls[0] && f < Ls[3] + 6 ? 1 : 0}>
          <Dots g={GT} rad={9} start={Ls[0] + 4} />
        </g>
        {/* D, C: rows (and columns) struck */}
        {[0, 1, 2].map((r) => <Seg key={`r${r}`} g={GT} a={[0, r]} b={[3, r]} color={RED} w={7} start={wd(scene, 1, 'twelve') + r * 6} end={Ls[3] + 4} dur={8} ext={16} />)}
        {[0, 1, 2].map((r) => <Seg key={`rc${r}`} g={GT} a={[0, r]} b={[3, r]} color={RED} w={7} start={wd(scene, 2, 'rows') + r * 4} end={Ls[3]} dur={8} ext={16} />)}
        {[0, 1, 2, 3].map((c) => <Seg key={`c${c}`} g={GT} a={[c, 0]} b={[c, 2]} color={RED} w={7} start={wd(scene, 2, 'columns') + c * 4} end={Ls[3]} dur={8} ext={16} />)}
        {([[[0, 0], [2, 2]], [[1, 0], [3, 2]], [[3, 0], [1, 2]], [[2, 0], [0, 2]]] as [Pt, Pt][]).map(([a, b], i) => (
          <Seg key={`s${i}`} g={GT} a={a} b={b} color={VIO} w={7} start={wd(scene, 2, 'slanted') + i * 4} end={Ls[3]} dur={8} ext={16} op={0.6 + 0.4 * Math.sin(f / 4)} />
        ))}
        {/* L5/L6: arrows */}
        {arrows.map(({ c, d }, i) => {
          const bad = off(c, d);
          const gone = bad && f >= fade6;
          return (
            <g key={i}>
              <Seg g={GA} a={[c, 0]} b={[c + 2 * d, 2]} color={gone ? RED : VIO} w={8} start={arrT(i)} end={INF} dur={10} head dash={gone ? '12 10' : undefined} op={gone ? 0.55 : 1} />
              {gone && <Circ g={GA} at={[c + 2 * d, 2]} rad={12} color={RED} start={fade6 + 6} dash="8 6" w={6} />}
            </g>
          );
        })}
        {f >= Ls[4] && <Dots g={GA} rad={11} start={Ls[4]} />}
      </Fig>
      {/* L1 */}
      <Tx x={760} y={340} start={wd(scene, 0, 'two')} end={Ls[1]} tex="220 - 0" size={96} color={RED} />
      <Label x={760} y={500} start={wd(scene, 0, 'keeps')} end={Ls[1]} size={52} color={RED}>flat groups kept in</Label>
      {/* L2 */}
      <EqSplit x={760} y={340} parts={[['220', wd(scene, 1, 'crosses')], ['- 12', wd(scene, 1, 'twelve')], ['= 208', wd(scene, 1, 'groups')]]} size={80} end={Ls[2]} color={RED} />
      <Label x={760} y={500} start={wd(scene, 1, 'only')} end={Ls[2]} size={52} color={RED}>only the rows struck</Label>
      {/* L3 */}
      <EqSplit x={760} y={340} parts={[['220', wd(scene, 2, 'crosses')], ['- 12', wd(scene, 2, 'rows')], ['- 4', wd(scene, 2, 'columns')], ['= 204', wd(scene, 2, 'but')]]} size={80} end={Ls[3]} color={RED} />
      <Label x={760} y={500} start={wd(scene, 2, 'forgets')} end={Ls[3]} size={52} color={VIO}>slanted lines unstruck</Label>
      {/* L4 */}
      <Card x={160} y={290} w={1600} h={440} start={Ls[3] + 4} end={Ls[4]} />
      <Tx x={960} y={360} start={wd(scene, 3, 'one')} end={Ls[4]} tex="196" size={150} color={RED} center />
      <Label x={960} y={600} center start={wd(scene, 3, 'too')} end={Ls[4]} size={56} color={RED}>takes away too many</Label>
      {/* L5 / L6 */}
      <Label x={820} y={262} start={wd(scene, 4, 'two')} end={Ls[5]} size={48} color={VIO}>2 slants per top dot</Label>
      <EqSplit x={820} y={340} parts={[['220 - 12 - 4', wd(scene, 4, 'that\'s')], ['- 8', eightT], ['= 196', wd(scene, 4, 'all')]]} size={64} color={C.ink} />
      <Chip x={820} y={480} start={wd(scene, 5, 'four', 0)} color={OK} size={56}>4 lines, not 8</Chip>
    </>
  );
};

// ---------- variant ----------
const GV = g53(960, 600, 150);
const VCARD = '3 rows of 5 dots, equally spaced. How many triangles have all three corners at these dots?';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={150} w={1600} sz={52} text={<>{mk(wd(scene, 0, 'three'), '3 rows of 5 dots, equally spaced.')} How many triangles have all three corners at these dots?</>} />
    <Fig><Dots g={GV} rad={16} start={4} /></Fig>
  </>
);
const Pause2: SceneComponent = ({ scene }) => {
  const g = g53(370, 420, 110);
  return (
    <>
      <QCard x={680} y={150} w={700} sz={48} text={VCARD} />
      <Fig><Dots g={g} rad={14} /></Fig>
      <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
    </>
  );
};

const GVS = g53(420, 450, 100);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => at(scene, i));
  // L2: leave out two dots of the top row (three different pairs)
  const lo = wd(scene, 1, 'leave');
  const pairs: [number, number][] = [[3, 4], [0, 4], [0, 1]];
  const pT = pairs.map((_, i) => lo + 4 + i * 28);
  const pi = pT.filter((t) => f >= t).length - 1;
  const colF = wd(scene, 3, 'columns');
  // L4: 1-across slide, three each way; L5: 2-across lines
  const t4 = [wd(scene, 4, 'one'), wd(scene, 4, 'three') + 6, wd(scene, 4, 'right') + 8, wd(scene, 4, 'three', 1) + 4, wd(scene, 4, 'slanting', 1) + 8, wd(scene, 4, 'left') + 8];
  const spots4: [Pt, Pt][] = [[[0, 0], [2, 2]], [[1, 0], [3, 2]], [[2, 0], [4, 2]], [[4, 0], [2, 2]], [[3, 0], [1, 2]], [[2, 0], [0, 2]]];
  const k4 = t4.filter((t) => f >= t).length - 1;
  const t5 = [wd(scene, 5, 'step'), wd(scene, 5, 'right') + 6, wd(scene, 5, 'left') + 6];
  const w5: [Pt, Pt][] = [[[0, 0], [4, 2]], [[4, 0], [0, 2]]];
  const L6 = L[6], L7 = L[7], L8 = L[8];
  const rowY = [230, 350, 470, 590];
  const Lb = (i: number, t: string, st: number, color = C.ink) => <Label x={820} y={rowY[i] + 6} start={st} size={48} color={color}>{t}</Label>;
  return (
    <>
      <Fig>
        <Dots g={GVS} rad={SMALL} style={(c, r, ff) => {
          if (ff >= L[0] && ff < L[1] - 6) return { ring: OK };
          if (pi >= 0 && ff >= pT[0] && ff < L[2] - 4 && r === 0) {
            if (pairs[pi].includes(c)) return { op: 0.25 };
          }
          return undefined;
        }} />
        {/* L2 */}
        {pairs.map(([a, b], i) => {
          const keep = [0, 1, 2, 3, 4].filter((c) => c !== a && c !== b);
          return <Seg key={i} g={GVS} a={[keep[0], 0]} b={[keep[2], 0]} color={RED} w={9} start={pT[i] + 4} end={pT[i] + 26} dur={8} ext={22} />;
        })}
        {[0, 1, 2].map((r) => <Seg key={`rw${r}`} g={GVS} a={[0, r]} b={[4, r]} color={RED} w={7} start={wd(scene, 2, 'three', 0) + 3 + r * 7} end={L[3] - 4} dur={8} ext={20} />)}
        {/* L3 columns */}
        {[0, 1, 2, 3, 4].map((c) => <Seg key={`cc${c}`} g={GVS} a={[c, 0]} b={[c, 2]} color={RED} w={8} start={colF + c * 6} end={colF + c * 6 + 22} dur={6} ext={20} />)}
        {/* L4 */}
        {spots4.map(([a, b], i) => {
          const cur = i === k4;
          const sg = i < 3 ? -1 : 1;
          const slide = cur && (i === 1 || i === 2 || i === 4 || i === 5) ? 1 - ease(f, t4[i], 14) : 0;
          return (
            <g key={i}>
              {i < k4 && <Seg g={GVS} a={a} b={b} color={VIO} w={8} start={t4[i]} end={L[5] - 3} dur={1} ext={26} op={0.3} />}
              {cur && <Seg g={GVS} a={[a[0] + sg * slide, a[1]]} b={[b[0] + sg * slide, b[1]]} color={VIO} w={10} start={t4[i]} end={L[5] - 3} dur={i === 0 ? 14 : 1} ext={26} />}
            </g>
          );
        })}
        {/* L5: the 2-across lines, now they fit */}
        {w5.map(([a, b], i) => (
          <g key={i}>
            <Seg g={GVS} a={a} b={b} color={OK} w={10} start={t5[i + 1]} end={L6 + 6} dur={14} ext={26} />
          </g>
        ))}
        <Circ g={GVS} at={[2, 1]} rad={SMALL + 8} color={OK} start={t5[0] + 4} end={L6 + 6} />
      </Fig>
      {/* L1 */}
      <Stg x={820} y={150} stages={[
        ['\\dfrac{15}{\\phantom{6}}', wd(scene, 0, 'fifteen')],
        ['\\dfrac{15 \\times 14}{\\phantom{6}}', wd(scene, 0, 'fourteen')],
        ['\\dfrac{15 \\times 14 \\times 13}{\\phantom{6}}', wd(scene, 0, 'thirteen')],
        ['\\dfrac{15 \\times 14 \\times 13}{6}', wd(scene, 0, 'six')],
        ['\\dfrac{15 \\times 14 \\times 13}{6} = 455', wd(scene, 0, 'four')],
      ]} size={64} end={L[1]} />
      {/* L2..L5: one labelled row each */}
      {Lb(0, 'rows', lo, VIO)}
      <Stg x={1230} y={rowY[0] - 16} end={L[2]} stages={[
        ['\\dfrac{5 \\times 4}{\\phantom{2}}', wd(scene, 1, 'four')],
        ['\\dfrac{5 \\times 4}{2}', wd(scene, 1, 'two', 1)],
        ['\\dfrac{5 \\times 4}{2} = 10', wd(scene, 1, 'ten')],
      ]} size={60} />
      <Label x={820} y={rowY[0] + 62} start={lo + 24} end={L[2]} size={48} color={C.muted}>leave out 2 of 5</Label>
      <EqSplit x={1180} y={rowY[0]} parts={[['10', L[2]], ['\\times 3', wd(scene, 2, 'three')], ['= 30', wd(scene, 2, 'thirty')]]} size={60} />
      {Lb(1, 'columns', colF, VIO)}
      <EqSplit x={1180} y={rowY[1]} parts={[['5', wd(scene, 3, 'five', 1)]]} size={60} />
      {Lb(2, 'slants', wd(scene, 4, 'slants'), VIO)}
      <EqSplit x={1180} y={rowY[2]} parts={[['6', wd(scene, 4, 'six')]]} size={60} />
      {Lb(3, 'wide slants', wd(scene, 5, 'two'), VIO)}
      <EqSplit x={1180} y={rowY[3]} parts={[['2', wd(scene, 5, 'two', 1)]]} size={60} />
      <Label x={1400} y={rowY[2] + 6} start={t4[0]} end={L[5]} size={48} color={VIO}>1 across, 1 down</Label>
      <Label x={1400} y={rowY[3] + 6} start={t5[0]} end={L6} size={48} color={OK}>2 across, 1 down</Label>
      {/* L6 */}
      <EqSplit x={820} y={720} parts={[['30', wd(scene, 6, 'thirty')], ['+ 5', wd(scene, 6, 'five')], ['+ 6', wd(scene, 6, 'six')], ['+ 2', wd(scene, 6, 'two')], ['= 43', wd(scene, 6, 'forty-three')]]} size={64} end={L7} />
      {/* L7 / L8 */}
      <EqSplit x={820} y={720} parts={[['455', wd(scene, 7, 'four')], ['- 43', wd(scene, 7, 'forty-three')], ['= 412', wd(scene, 8, 'four', 0, 10)]]} size={64} lastColor={OK} />
      <Confetti x={1400} y={760} start={wd(scene, 8, 'four', 0, 10) + 4} seed={11} />
      <Chime start={lineEnd(scene, 8)} />
      <div style={{ display: 'none' }}>{L8}</div>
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
      <SignOff start={at(scene, 2, 0.1)} text="Line up three buttons tonight. Happy hunting!" />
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

// YouTube thumbnail (`<slug>-thumb`): the dot grid with two overlapping triangles. No numbers, no answer, no choices.
export const Thumb: React.FC = () => {
  const g = g43(330, 320, 180);
  const tris: { p: Pt[]; c: string }[] = [
    { p: [[0, 0], [3, 1], [1, 2]], c: OK },
    { p: [[3, 0], [0, 1], [2, 2]], c: VIO },
  ];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Join Any', <span key="u"><span style={{ color: RED }}>Three?</span></span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg width={660} height={600} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {tris.map((t, i) => (
            <polygon key={i} points={t.p.map((q) => P(g, q[0], q[1]).join(',')).join(' ')} fill={t.c} fillOpacity={0.22} stroke={t.c} strokeWidth={10} strokeLinejoin="round" />
          ))}
          <Dots g={g} rad={24} />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
