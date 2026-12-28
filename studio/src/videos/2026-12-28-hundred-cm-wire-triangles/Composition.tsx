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

export const SLUG = '2026-12-28-hundred-cm-wire-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const MET = '#8d9ab3';
const INK = C.ink;
const WIRE = '#c98a4b';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not there. */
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
const rng = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A curved arc between two x positions on one baseline (up or down), drawn from `start`. */
const Arc: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; down?: boolean; k?: number; max?: number; w?: number }> = ({
  x1, x2, y, start, end = INF, color = VIO, down = false, k = 0.2, max = 320, w = 7,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const H = (down ? 1 : -1) * Math.min(k * Math.abs(x2 - x1), max);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + 2 * H} ${x2} ${y}`} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </svg>
  );
};

// ---------- wire triangles (drawn from their true side lengths) ----------
type Pt = [number, number];
const apex = (l: number, r: number, c: number): Pt => {
  const x = (l * l - r * r + c * c) / (2 * c);
  return [x, Math.sqrt(Math.max(0, l * l - x * x))];
};
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** Wire bent into a triangle with left side, right side, base (cm). `lab` = frames the three side labels show (left, right, base). */
const WT: React.FC<{ s: [number, number, number]; cx: number; by: number; u: number; start: number; end?: number; lab?: [number, number, number]; rot?: number; color?: string; fill?: string }> = ({
  s, cx, by, u, start, end = INF, lab, rot = 0, color = WIRE, fill = 'rgba(201,138,75,0.12)',
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [l, r, c] = s;
  const [px, h] = apex(l, r, c);
  let pts: Pt[] = [[0, 0], [c, 0], [px, h]].map(([x, y]): Pt => [cx + (x - c / 2) * u, by - y * u]);
  if (rot) {
    const ox = cx, oy = by - (h * u) / 2, a = (rot * Math.PI) / 180;
    pts = pts.map(([x, y]): Pt => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)]);
  }
  const [A, B, P] = pts;
  const cen: Pt = [(A[0] + B[0] + P[0]) / 3, (A[1] + B[1] + P[1]) / 3];
  const sides = [[A, P], [B, P], [A, B]];
  const vals = [l, r, c];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 6), transformOrigin: `${cx}px ${by}px`, transform: `scale(${Math.min(1.05, pop(f, start))})` }} width={1920} height={1080}>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={color} strokeWidth={13} strokeLinejoin="round" />
      {lab && sides.map(([p, q], i) => {
        const m = mid(p, q);
        let dx = p[1] - q[1], dy = q[0] - p[0];
        if (dx * (m[0] - cen[0]) + dy * (m[1] - cen[1]) < 0) [dx, dy] = [-dx, -dy];
        const d = Math.hypot(dx, dy) || 1;
        return <text key={i} x={m[0] + (dx / d) * 52} y={m[1] + (dy / d) * 52} textAnchor="middle" dominantBaseline="central" fontSize={54} fontWeight={900} fill={INK} opacity={ease(f, lab[i], 6)}>{vals[i]}</text>;
      })}
    </svg>
  );
};

// ---------- question card and the five value chips ----------
const VALUES = ['192', '204', '208', '216', '225'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 160, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A wire {mk(m1, '100 cm')} long is bent into a triangle whose sides are {mk(m2, 'whole numbers')} of centimeters. {mk(m3, 'How many different triangles')} are possible? ({mk(m4, 'Triangles with the same three side lengths count once.')})
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VALUES.map((v, i) => {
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t100 = wf(scene, 0, 'one hundred');
  const tMore = wf(scene, 0, 'more');
  const tOr = wf(scene, 0, 'or');
  const t2 = tMore - 8, t3 = tMore + 28;
  return (
    <>
      <Chip x={960} y={160} center start={t100} color={WIRE} size={60}>100 cm</Chip>
      <WT s={[30, 30, 40]} cx={960} by={640} u={16} start={t100 + 6} end={t2} lab={[t100 + 14, t100 + 14, t100 + 14]} />
      <WT s={[20, 38, 42]} cx={960} by={640} u={16} start={t2} end={t3} lab={[t2 + 8, t2 + 8, t2 + 8]} />
      <WT s={[25, 30, 45]} cx={960} by={640} u={16} start={t3} lab={[t3 + 8, t3 + 8, t3 + 8]} />
      <EqSplit x={960} y={770} center size={64} lastColor={RED} parts={[[W('more than 100,'), tMore], [W('or fewer?'), tOr]]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((i) => wf(scene, 3, 'five') + i * 7);
  return (
    <>
      <QCard y={170} w={1800} sz={52} m1={wf(scene, 1, 'one hundred')} m2={wf(scene, 1, 'whole number')} m3={wf(scene, 2, 'how many')} m4={wf(scene, 3, 'count once')} />
      <ChoiceRow x={120} y={560} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w1 = wf(scene, 1, 'thirty'), w1b = wf(scene, 1, 'thirty', 0, 0, 1);
  const w1c = wf(scene, 1, 'forty');
  const tSame = wf(scene, 1, 'same');
  return (
    <>
      <EqSplit x={960} y={145} center size={76} parts={[
        [T`\text{side}`, wf(scene, 0, 'three')], [T`+`, wf(scene, 0, 'whole')], [T`\text{side}`, wf(scene, 0, 'numbers')], [T`+`, wf(scene, 0, 'add')],
        [T`\text{side}`, wf(scene, 0, 'each one')], [T`= 100`, wf(scene, 0, 'one hundred')],
      ]} />
      <WT s={[30, 30, 40]} cx={500} by={640} u={12} start={L2 + 30} lab={[w1, w1b, w1c - 6]} />
      <Label x={960} y={460} start={tSame} size={110} weight={900}>=</Label>
      <WT s={[30, 30, 40]} cx={1420} by={640} u={12} rot={180} start={L2 + 100} lab={[wf(scene, 1, 'thirty', 0, 0, 2), wf(scene, 1, 'thirty', 0, 0, 3), wf(scene, 1, 'forty', 0, 0, 1)]} />
      <Chip x={960} y={750} center start={wf(scene, 1, 'triangle', 0, 0, 0)} color={GRN} size={56}>count once</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={620} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const Stick: React.FC<{ p: Pt; q: Pt; color: string; w?: number }> = ({ p, q, color, w = 16 }) => (
  <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
);

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  // L1: sticks 5, 6 over a long one of 8 swing up and meet
  const u = 62, bx = 160, by = 660;
  const a = 5, b = 6, c = 8;
  const px = (b * b + c * c - a * a) / (2 * c);
  const thL = Math.acos(px / b), thR = Math.acos((c - px) / a);
  const sw = ease(f, L[1] + 8, 40);
  const P: Pt = [bx, by], Q: Pt = [bx + c * u, by];
  const eL: Pt = [P[0] + Math.cos(thL * sw) * b * u, P[1] - Math.sin(thL * sw) * b * u];
  const eR: Pt = [Q[0] - Math.cos(thR * sw) * a * u, Q[1] - Math.sin(thR * sw) * a * u];
  // L2: two short sticks that tie
  const fu = 62, fx = 160, fy = 560;
  // L3-5 bar
  const barX = 200, bu = 15, lg = 38;
  const tHalf = wf(scene, 4, 'half');
  return (
    <>
      <Label x={960} y={170} start={wf(scene, 0, 'triangle rule')} end={L[1]} size={84} weight={900}>The triangle rule</Label>
      <Win from={L[1]} to={L[2]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <Stick p={P} q={Q} color={INK} w={20} />
          <Stick p={P} q={eL} color={BLU} />
          <Stick p={Q} q={eR} color={GRN} />
        </svg>
        <Label x={bx + (c * u) / 2} y={by + 34} start={L[1] + 4} size={52}>longest</Label>
        <Label x={(P[0] + eL[0]) / 2 - 130} y={(P[1] + eL[1]) / 2 - 60} start={wf(scene, 1, 'shorter')} size={52} color={BLU}>short</Label>
        <Label x={(Q[0] + eR[0]) / 2 + 130} y={(Q[1] + eR[1]) / 2 - 60} start={wf(scene, 1, 'shorter')} size={52} color={GRN}>short</Label>
        <EqSplit x={1000} y={330} size={64} color={OK} parts={[[T`\text{short}`, wf(scene, 1, 'shorter')], [T`+`, wf(scene, 1, 'add')], [T`\text{short}`, wf(scene, 1, 'sides')], [T`>`, wf(scene, 1, 'more')], [T`\text{longest}`, wf(scene, 1, 'longest')]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <Stick p={[fx, fy + 80]} q={[fx + 8 * fu, fy + 80]} color={INK} w={20} />
          <Stick p={[fx, fy]} q={[fx + 4 * fu, fy]} color={BLU} />
          <Stick p={[fx + 4 * fu, fy]} q={[fx + 8 * fu, fy]} color={GRN} />
          <line x1={fx - 20} y1={fy + 40} x2={fx + 8 * fu + 20} y2={fy + 40} stroke={RED} strokeWidth={8} strokeDasharray="14 12" opacity={ease(f, wf(scene, 2, 'flat'), 10)} />
        </svg>
        <Label x={fx + 2 * fu} y={fy - 80} start={L[2] + 4} size={52} color={BLU}>short</Label>
        <Label x={fx + 6 * fu} y={fy - 80} start={L[2] + 4} size={52} color={GRN}>short</Label>
        <Label x={fx + 4 * fu} y={fy + 110} start={L[2] + 4} size={52}>longest</Label>
        <EqSplit x={1000} y={330} size={64} color={RED} parts={[[T`\text{short}`, L[2] + 4], [T`+`, L[2] + 8], [T`\text{short}`, wf(scene, 2, 'only')], [T`=`, wf(scene, 2, 'tie')], [T`\text{longest}`, wf(scene, 2, 'tie', 0, 6)]]} />
        <Chip x={1000} y={470} start={wf(scene, 2, 'flat')} color={RED} size={56}>flat: not a triangle</Chip>
      </Win>
      <Win from={L[3]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={barX} y={340} width={lg * bu - 6} height={96} rx={22} fill={GRN} opacity={ease(f, L[3], 10)} />
          <rect x={barX + lg * bu} y={340} width={(100 - lg) * bu} height={96} rx={22} fill={BLU} opacity={0.85 * ease(f, wf(scene, 3, 'shorter'), 10)} />
          <line x1={barX + 50 * bu} y1={318} x2={barX + 50 * bu} y2={470} stroke={RED} strokeWidth={7} strokeDasharray="12 10" opacity={ease(f, tHalf, 10)} />
        </svg>
        <Label x={barX + 50 * bu} y={225} start={wf(scene, 3, 'perimeter')} size={60} color={VIO}>100</Label>
        <Label x={barX + (lg * bu) / 2} y={358} start={L[3] + 4} size={52} color="#fff">longest</Label>
        <Label x={barX + (lg + (100 - lg) / 2) * bu} y={358} start={wf(scene, 3, 'rest')} size={52} color="#fff">the rest</Label>
        <Label x={barX + 50 * bu} y={466} start={wf(scene, 4, 'fifty')} size={56} color={RED}>50</Label>
        <EqSplit x={barX} y={535} size={64} parts={[[T`\text{longest}`, wf(scene, 4, 'longest')], [T`<`, wf(scene, 4, 'shorter')], [T`\dfrac{100}{2}`, wf(scene, 4, 'half', 0, 0, 1)], [T`= 50`, wf(scene, 4, 'fifty')]]} />
        <Card x={barX} y={720} w={1500} h={100} start={wf(scene, 5, 'always')} color={OK} />
        <Label x={barX + 750} y={740} start={wf(scene, 5, 'always')} size={56} weight={900}>longest &lt; 50: always closes</Label>
      </Win>
    </>
  );
};

// ---------- floor ----------
const Floor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const bx = 200, bu = 15;
  const t33 = wf(scene, 0, 'thirty three');
  const tLo = wf(scene, 1, 'thirty four'), tHi = wf(scene, 1, 'forty nine');
  return (
    <>
      <Win from={0} to={L1}>
        <Label x={bx + 750} y={230} start={4} size={52} color={MET}>100</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={bx} y={320} width={100 * bu} height={96} rx={22} fill="none" stroke={MET} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, 4, 12)} />
          {[0, 1, 2].map((k) => {
            const p = ease(f, t33 + k * 10, 12);
            return (
              <g key={k}>
                <rect x={bx + k * 33 * bu + 4} y={324} width={Math.max(0, 33 * bu * p - 8)} height={88} rx={20} fill={[GRN, VIO, BLU][k]} />
                <text x={bx + k * 33 * bu + 16.5 * bu} y={370} fontSize={56} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" opacity={p}>33</text>
              </g>
            );
          })}
          <rect x={bx + 99 * bu} y={320} width={bu} height={96} fill="none" stroke={RED} strokeWidth={6} opacity={ease(f, wf(scene, 0, 'too'), 8)} />
        </svg>
        <EqSplit x={bx} y={470} size={72} parts={[[T`33 + 33 + 33`, t33], [T`= 99`, wf(scene, 0, 'ninety nine')]]} lastColor={RED} />
        <Chip x={bx} y={600} start={wf(scene, 0, 'too')} color={RED} size={60}>too short</Chip>
      </Win>
      <Win from={L1}>
        {rng(34, 49).map((n, k) => {
          const s = tLo + (k * (tHi - tLo)) / 15;
          const p = ease(f, s, 8);
          return (
            <div key={n} style={{ position: 'absolute', left: 140 + k * 104, top: 270, width: 100, height: 84, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, border: `5px solid ${p > 0.5 ? OK : '#cfd4e2'}`, background: p > 0.5 ? 'rgba(33,196,93,0.18)' : '#fff', transform: `scale(${1 + 0.12 * Math.sin(Math.PI * Math.min(1, p))})` }}>{n}</div>
          );
        })}
        <EqSplit x={960} y={430} center size={80} parts={[[T`49 - 34 + 1`, wf(scene, 1, "that's")], [T`= 16`, wf(scene, 1, 'sixteen')]]} lastColor={OK} />
        <Chip x={960} y={580} center start={wf(scene, 1, 'sixteen')} color={OK} size={64}>16 rows</Chip>
      </Win>
    </>
  );
};

// ---------- rows ----------
const HX = [140, 440, 740, 1240];
const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const tw = (l: number, p: string, k = 0, o = 0, n = 0) => wf(scene, l, p, k, o, n);
  const RY = [225, 315, 405];
  const hdr = ease(f, 4, 12);
  const sz = 64;
  const cells = (y: number, v: { a: [string, number]; b: [string, number]; c1: [string, number]; c2: [string, number]; n: [string, number] }) => (
    <>
      <EqSplit x={HX[0]} y={y} size={sz} parts={[[v.a[0], v.a[1]]]} color={VIO} />
      <EqSplit x={HX[1]} y={y} size={sz} parts={[[v.b[0], v.b[1]]]} />
      <EqSplit x={HX[2]} y={y} size={sz} parts={[[v.c1[0], v.c1[1]], [v.c2[0], v.c2[1]]]} />
      <EqSplit x={HX[3]} y={y} size={sz} parts={[[v.n[0], v.n[1]]]} color={OK} />
    </>
  );
  const sX = 210, sS = 125;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: hdr }}>
        {['longest', 'rest', 'smallest side', 'count'].map((h, i) => (
          <div key={h} style={{ position: 'absolute', left: HX[i], top: 140, fontSize: 52, fontWeight: 800, color: MET, whiteSpace: 'nowrap' }}>{h}</div>
        ))}
        <div style={{ position: 'absolute', left: 120, top: 212, width: 1500, height: 5, background: '#cfd4e2', borderRadius: 3 }} />
      </div>
      {cells(RY[0], { a: ['49', tw(0, 'forty nine')], b: ['51', tw(0, 'fifty one')], c1: ['2', tw(1, 'two')], c2: [T`\;\text{to}\;25`, tw(2, 'twenty five')], n: ['24', tw(3, 'twenty four')] })}
      {cells(RY[1], { a: ['48', tw(4, 'forty eight')], b: ['52', tw(4, 'fifty two')], c1: ['4', tw(4, 'four')], c2: [T`\;\text{to}\;26`, tw(4, 'twenty six')], n: ['23', tw(4, 'twenty three')] })}
      {cells(RY[2], { a: ['47', tw(5, 'forty seven')], b: ['53', tw(5, 'fifty three')], c1: ['6', tw(5, 'six')], c2: [T`\;\text{to}\;26`, tw(5, 'twenty six')], n: ['21', tw(5, 'twenty one')] })}
      <Win from={L[1]} to={L[3]}>
        <EqSplit x={140} y={530} size={64} parts={[[T`2 + 49`, tw(1, 'two')]]} />
        <EqSplit x={580} y={530} size={64} parts={[[T`25 + 26`, tw(2, 'twenty five')]]} />
        <EqSplit x={1020} y={530} size={64} color={MET} parts={[[T`26 + 25`, tw(2, 'after')]]} />
        <Chip x={1420} y={525} start={tw(2, 'swapped')} color={MET} size={52}>same pair</Chip>
      </Win>
      <Win from={L[3]} to={L[4]}>
        {rng(2, 25).map((n, k) => {
          const s = tw(3, 'two') + k * 0.9;
          const ring = (n === 2 && f >= tw(3, 'two')) || (n === 25 && f >= tw(3, 'twenty five'));
          return (
            <div key={n} style={{ position: 'absolute', left: sX + (k % 12) * sS, top: 500 + Math.floor(k / 12) * 88, width: sS - 8, height: 76, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, s, 6), border: `5px solid ${ring ? VIO : '#cfd4e2'}`, background: ring ? 'rgba(123,97,255,0.2)' : '#fff' }}>{n}</div>
          );
        })}
        <EqSplit x={960} y={690} center size={72} parts={[[T`25 - 2 + 1`, tw(3, 'counting')], [T`= 24`, tw(3, 'twenty four')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- pattern ----------
const Pattern: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const tw = (l: number, p: string, k = 0, o = 0, n = 0) => wf(scene, l, p, k, o, n);
  const CX = [760, 1060, 1360];
  const RY = [235, 375, 515];
  const num = (x: number, y: number, v: string, s: number, color: string) => <Label key={`${x}-${y}`} x={x} y={y} start={s} size={84} weight={900} color={color}>{v}</Label>;
  const arr = (x: number, y: number, v: string, s: number, color: string) => <Label key={`a${x}-${y}`} x={x} y={y + 92} start={s} size={52} weight={900} color={color}>{v}</Label>;
  const col = [24, 23, 21, 20, 18, 17, 15, 14, 12, 11, 9, 8, 6, 5, 3, 2];
  const t0 = tw(3, 'drops'), t1 = tw(3, 'down');
  const rowY = (k: number) => 160 + (k % 8) * 80;
  const colX = (k: number) => (k < 8 ? 300 : 1000);
  return (
    <>
      <Win from={0} to={L[3]}>
        {[49, 48, 47].map((v, i) => <Label key={v} x={CX[i]} y={150} start={6} size={52} color={MET}>{`longest ${v}`}</Label>)}
        <Label x={140} y={RY[0] + 14} start={4} center={false} size={56} color={MET}>count</Label>
        <Label x={140} y={RY[1] + 14} start={tw(1, 'starting')} center={false} size={56} color={MET}>starts</Label>
        <Label x={140} y={RY[2] + 14} start={tw(2, 'stopping')} center={false} size={56} color={MET}>stops</Label>
        {num(CX[0], RY[0], '24', 2, VIO)}{num(CX[1], RY[0], '23', tw(0, 'twenty three'), VIO)}{num(CX[2], RY[0], '21', tw(0, 'twenty one'), VIO)}
        {arr((CX[0] + CX[1]) / 2, RY[0], '−1', tw(0, 'one', 0, 0, 1), RED)}{arr((CX[1] + CX[2]) / 2, RY[0], '−2', tw(0, 'two'), RED)}
        {num(1700, RY[0], '?', tw(0, 'keep'), RED)}
        {num(CX[0], RY[1], '2', tw(1, 'starting'), GRN)}{num(CX[1], RY[1], '4', tw(1, 'starting', 0, 0), GRN)}{num(CX[2], RY[1], '6', tw(1, 'starting', 0, 0), GRN)}
        {arr((CX[0] + CX[1]) / 2, RY[1], '+2', tw(1, 'two'), GRN)}{arr((CX[1] + CX[2]) / 2, RY[1], '+2', tw(1, 'two', 0, 6), GRN)}
        <Chip x={1450} y={RY[1] + 14} start={tw(1, 'away')} color={RED} size={52}>−2 triangles</Chip>
        {num(CX[0], RY[2], '25', tw(2, 'stopping'), BLU)}{num(CX[1], RY[2], '26', tw(2, 'stopping', 0, 4), BLU)}{num(CX[2], RY[2], '26', tw(2, 'stopping', 0, 8), BLU)}
        {arr((CX[0] + CX[1]) / 2, RY[2], '+1', tw(2, 'up'), BLU)}{arr((CX[1] + CX[2]) / 2, RY[2], '+0', tw(2, 'other'), BLU)}
        <Chip x={1450} y={RY[2] + 14} start={tw(2, 'giving')} color={OK} size={52}>+1 back</Chip>
        <EqSplit x={760} y={650} size={60} parts={[[T`\dfrac{51}{2}`, tw(2, 'half')], [T`= 25.5`, tw(2, 'rounded')], [T`\to 25`, tw(2, 'down')]]} />
      </Win>
      <Win from={L[3]}>
        {col.map((v, k) => {
          const s = k < 3 ? t0 + k * 8 : t0 + 36 + ((k - 3) * (t1 - t0 - 36 + 10)) / 13;
          const drop = k === 0 ? '' : (col[k - 1] - v) === 1 ? '−1' : '−2';
          return (
            <div key={k}>
              <Label x={colX(k)} y={rowY(k)} start={s} size={64} weight={900} color={VIO}>{String(v)}</Label>
              {drop && <Label x={colX(k) + 140} y={rowY(k) + 6} start={s + 4} size={52} weight={900} color={RED}>{drop}</Label>}
            </div>
          );
        })}
      </Win>
      <Win from={L[4]}>
        <Chip x={1330} y={170} start={tw(4, 'thirty four')} color={BLU} size={52}>longest 34</Chip>
        <EqSplit x={1330} y={290} size={60} parts={[[T`32,\;34,\;34`, tw(4, 'thirty two')]]} />
        <EqSplit x={1330} y={400} size={60} parts={[[T`33,\;33,\;34`, tw(4, 'thirty three')]]} />
        <Label x={1250} y={rowY(15) - 6} start={tw(4, 'just')} size={72} color={OK} weight={900}>✓</Label>
      </Win>
    </>
  );
};

// ---------- total1 ----------
const Total1: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const tw = (l: number, p: string, k = 0, o = 0, n = 0) => wf(scene, l, p, k, o, n);
  const col = [24, 23, 21, 20, 18, 17, 15, 14, 12, 11, 9, 8, 6, 5, 3, 2];
  const X = (i: number) => 154 + i * 108;
  const NY = 530, AY = 500;
  const tStart = tw(0, 'sixteen');
  const arcT = (k: number) => (k === 0 ? tw(0, 'first') : tw(1, 'one') + (k - 1) * 12);
  const pairs = col.slice(0, 8).map((v, k) => [v, col[15 - k]] as [number, number]);
  const gx = (k: number) => 140 + (k % 4) * 440, gy = (k: number) => 620 + Math.floor(k / 4) * 100;
  const tc = tw(3, 'c');
  return (
    <>
      <Win from={0} to={L[2]}>
        {col.map((v, i) => <Label key={i} x={X(i)} y={NY} start={tStart + i * 1.2} size={64} weight={900} color={i === 0 || i === 15 ? VIO : INK}>{String(v)}</Label>)}
        {pairs.map(([a, b], k) => <Arc key={k} x1={X(k)} x2={X(15 - k)} y={AY} start={arcT(k)} color={k === 0 ? VIO : GRN} k={0.2} max={330} />)}
        <EqSplit x={gx(0)} y={gy(0)} size={56} parts={[[T`24 + 2`, tw(0, 'twenty four')], [T`= 26`, tw(0, 'twenty six')]]} lastColor={OK} />
        {pairs.slice(1).map(([a, b], j) => (
          <EqSplit key={j} x={gx(j + 1)} y={gy(j + 1)} size={56} parts={[[`${a} + ${b}`, arcT(j + 1) + 6], [T`= 26`, arcT(j + 1) + 14]]} lastColor={OK} />
        ))}
      </Win>
      <Win from={L[2]}>
        <EqSplit x={960} y={200} center size={84} parts={[[T`16 \text{ rows}`, tw(2, 'sixteen')], [T`= 8 \text{ pairs}`, tw(2, 'eight')]]} />
        <EqSplit x={960} y={360} center size={92} end={L[3]} parts={[[T`8 \times 26`, tw(2, 'eight', 0, 0, 1)], [T`= \;?`, tw(2, 'twenty six')]]} />
        <EqSplit x={960} y={360} center size={92} parts={[[T`8 \times 26`, L[3]], [T`= 208`, tw(3, 'two hundred eight')]]} lastColor={OK} />
        <ChoiceRow x={120} y={620} size={64} greenAt={tc} />
        <Confetti x={800} y={650} start={tc} seed={7} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- gaps ----------
const Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const tw = (l: number, p: string, k = 0, o = 0, n = 0) => wf(scene, l, p, k, o, n);
  const X0 = 200, U = 30;
  const bars = [{ v: 25, y: 210 }, { v: 26, y: 300 }, { v: 49, y: 390 }];
  const tBar = tw(0, 'measure');
  const tLine = tw(0, 'fifty');
  const tGap = tw(0, 'call');
  const tPlace = (k: number) => tw(3, 'put') + k;
  const cuts = [25, 49];
  const dots = rng(0, 49);
  const tGrp = tw(3, 'groups');
  const grp = (i: number) => (i < 25 ? 0 : i < 49 ? 1 : 2);
  const gc = [VIO, GRN, AMB];
  return (
    <>
      <Win from={0} to={L[3]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {bars.map(({ v, y }, k) => {
            const p = ease(f, tBar + k * 14, 14), gp = ease(f, tGap + k * 6, 14);
            return (
              <g key={v}>
                <rect x={X0} y={y} width={v * U * p} height={76} rx={16} fill={[VIO, GRN, BLU][k]} />
                <text x={X0 + (v * U) / 2} y={y + 40} fontSize={56} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" opacity={p}>{v}</text>
                <rect x={X0 + v * U} y={y} width={(50 - v) * U * gp} height={76} rx={10} fill="rgba(245,166,35,0.25)" stroke={AMB} strokeWidth={5} strokeDasharray="10 8" />
                {50 - v > 5 && <text x={X0 + (v + (50 - v) / 2) * U} y={y + 40} fontSize={56} fontWeight={900} fill={AMB} textAnchor="middle" dominantBaseline="central" opacity={gp}>{50 - v}</text>}
              </g>
            );
          })}
          <line x1={X0 + 50 * U} y1={190} x2={X0 + 50 * U} y2={480} stroke={RED} strokeWidth={6} strokeDasharray="12 10" opacity={ease(f, tLine, 10)} />
        </svg>
        <Label x={X0 + 50 * U + 70} y={410} start={tGap + 12} size={56} color={AMB} weight={900}>1</Label>
        <Label x={X0 + 50 * U} y={488} start={tLine} size={56} color={RED} weight={900}>50</Label>
        <Label x={X0 + 38 * U} y={125} start={tw(0, 'gap')} size={56} color={AMB} weight={900}>gap</Label>
        <EqSplit x={200} y={580} size={60} parts={[[T`3 \times 50`, tw(1, 'fifties')], [T`= 150`, tw(1, 'hundred')]]} />
        <EqSplit x={980} y={580} size={60} parts={[[T`150 - 100`, tw(1, 'use')], [T`= 50`, tw(1, 'fifty', 0, 0, 1)]]} />
        <EqSplit x={200} y={665} size={60} color={AMB} parts={[[T`25 + 24 + 1`, tw(1, 'gaps')], [T`= 50`, tw(1, 'fifty', 0, 0, 1)]]} />
        <EqSplit x={980} y={665} size={60} color={OK} parts={[[T`\text{gap} \ge 1`, tw(2, 'every')]]} />
        <EqSplit x={200} y={750} size={60} color={VIO} parts={[[T`\text{side} = 50 - \text{gap}`, tw(2, 'any')]]} />
      </Win>
      <Win from={L[3]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {dots.map((i) => {
            const gi = grp(i);
            const colr = f >= tGrp + gi * 6 ? gc[gi] : INK;
            return <circle key={i} cx={215 + i * 30} cy={340} r={11} fill={colr} opacity={ease(f, tPlace(0) + i * 0.7, 6)} />;
          })}
          {cuts.map((c, k) => <line key={c} x1={200 + c * 30} y1={280} x2={200 + c * 30} y2={410} stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={ease(f, tw(3, 'cut') + k * 18, 8)} />)}
          {rng(0, 48).map((i) => <line key={i} x1={230 + i * 30} y1={372} x2={230 + i * 30} y2={392} stroke={MET} strokeWidth={4} opacity={ease(f, tw(3, 'forty nine') + i * 0.6, 6)} />)}
        </svg>
        <Label x={575} y={440} start={tGrp} size={64} color={VIO} weight={900}>25</Label>
        <Label x={1310} y={440} start={tGrp + 6} size={64} color={GRN} weight={900}>24</Label>
        <Label x={1690} y={440} start={tGrp + 12} size={64} color={AMB} weight={900}>1</Label>
        <Chip x={960} y={580} center start={tw(3, 'places')} color={RED} size={60}>49 places to cut</Chip>
      </Win>
    </>
  );
};

// ---------- orders ----------
const Orders: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const tw = (l: number, p: string, k = 0, o = 0, n = 0) => wf(scene, l, p, k, o, n);
  const tup = (s: string, a: string, x: number, y: number, st: number, hi?: number, color = INK) => (
    <Label key={`${s}${x}${y}`} x={x} y={y} start={st} size={60} weight={900} color={color}>
      {s.split(', ').map((v, i, arr) => <span key={i} style={{ color: hi === i ? VIO : color }}>{v}{i < arr.length - 1 ? ', ' : ''}</span>)}{a}
    </Label>
  );
  const perms = ['25, 24, 1', '25, 1, 24', '24, 25, 1', '24, 1, 25', '1, 25, 24', '1, 24, 25'];
  return (
    <>
      <Win from={0} to={L[4]}>
        <EqSplit x={960} y={170} center size={84} parts={[[T`49 \times 48`, tw(0, 'forty nine')], [T`{}\div 2`, tw(0, 'halved')], [T`= 1176`, tw(0, 'one thousand')]]} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Label x={960} y={295} start={tw(1, 'two equal')} size={60} color={VIO}>two equal gaps</Label>
        {tup('1, 1, 48', '', 300, 400, tw(1, 'one'))}
        {tup('2, 2, 46', '', 720, 400, tw(1, 'two', 0, 0, 1))}
        <Label x={1090} y={400} start={tw(1, 'up')} size={60}>⋯</Label>
        {tup('24, 24, 2', '', 1450, 400, tw(1, 'twenty four'))}
        <Chip x={960} y={540} center start={tw(1, 'twenty four', 0, 14)} color={OK} size={60}>24 of these</Chip>
      </Win>
      <Win from={L[2]} to={L[3]}>
        {tup('1, 1, 48', '', 330, 320, tw(2, 'third'), 2)}
        {tup('1, 48, 1', '', 960, 320, tw(2, 'three'), 1)}
        {tup('48, 1, 1', '', 1590, 320, tw(2, 'spots'), 0)}
        <EqSplit x={960} y={460} center size={84} parts={[[T`24 \times 3`, tw(2, 'twenty four')], [T`= 72`, tw(2, 'seventy two')]]} />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Chip x={960} y={300} center start={tw(3, "can't")} color={RED} size={60}>no three equal gaps</Chip>
        <EqSplit x={960} y={440} center size={84} color={RED} parts={[[T`\cancel{50 \div 3}`, tw(3, 'fifty')]]} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <EqSplit x={960} y={170} center size={84} parts={[[T`1176 - 72`, tw(4, 'leaves')], [T`= 1104`, tw(4, 'thousand')]]} />
        {perms.map((p, i) => tup(p, '', 440 + (i % 3) * 520, 340 + Math.floor(i / 3) * 100, tw(4, 'three') + i * 10))}
        <Chip x={960} y={600} center start={tw(4, 'six')} color={VIO} size={60}>6 orders each</Chip>
      </Win>
      <Win from={L[5]}>
        <EqSplit x={960} y={230} center size={84} parts={[[T`1104 \div 6`, tw(5, 'divide')], [T`= 184`, tw(5, 'one hundred')]]} />
        <EqSplit x={960} y={370} center size={84} parts={[[T`184 + 24`, tw(5, 'add')], [T`= 208`, tw(5, 'two hundred')]]} lastColor={OK} />
      </Win>
      <Win from={L[6]}>
        <Card x={170} y={560} w={1580} h={130} start={tw(6, 'when')} color={GRN} />
        <Label x={960} y={590} start={tw(6, 'when')} size={56} weight={900}>too many rows? count orders, then fix repeats</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; letter: string; val: string; children: React.ReactNode }> = ({ from, to = INF, letter, val, children }) => (
  <Win from={from} to={to}>
    <Card x={100} y={160} w={1720} h={680} start={from} color={RED} />
    <Chip x={140} y={185} start={from} color={RED} size={60}>{letter} {val}</Chip>
    {children}
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const tw = (l: number, p: string, k = 0, o = 0, n = 0) => wf(scene, l, p, k, o, n);
  const counts = [24, 23, 21, 20, 18, 17, 15, 14, 12, 11, 9, 8, 6, 5, 3, 2, 0];
  const tDrop = tw(3, 'drop');
  const flatT = tw(4, 'twenty five', 0, 0, 1);
  const nine = ['49', '47', '45', '43', '41', '39', '37', '35'];
  return (
    <>
      <TrapCard from={L[0]} to={L[1]} letter="A" val="192">
        <EqSplit x={160} y={300} size={64} parts={[[T`2 \ldots 25`, tw(0, 'missed')]]} />
        <EqSplit x={160} y={410} size={64} color={RED} parts={[[T`25 - 2 = 23`, tw(0, 'one', 0, 0, 1)]]} />
        <Label x={1100} y={420} start={tw(0, 'end')} size={64} color={RED} weight={900}>✗ one end missed</Label>
        <EqSplit x={160} y={520} size={64} color={OK} parts={[[T`25 - 2 + 1 = 24`, tw(0, 'of')]]} />
        <EqSplit x={160} y={650} size={72} parts={[[T`208 - 16`, tw(0, 'sixteen')], [T`= 192`, tw(0, 'rows')]]} />
      </TrapCard>
      <TrapCard from={L[1]} to={L[2]} letter="D" val="216">
        <EqSplit x={160} y={300} size={72} parts={[[T`208 + 8`, tw(1, 'eight')], [T`= 216`, tw(1, 'rows')]]} />
        <Label x={160} y={420} start={tw(1, 'eight')} center={false} size={52}>{`8 rows with an odd rest: longest ${nine.join(', ')}`}</Label>
        <EqSplit x={160} y={560} size={64} parts={[[W('25, 26, 49'), tw(1, 'swapped')], [W('='), tw(1, 'middle')], [W('26, 25, 49'), tw(1, 'pair')]]} />
        <Chip x={1330} y={550} start={tw(1, 'pair', 0, 10)} color={RED} size={52}>same triangle</Chip>
      </TrapCard>
      <TrapCard from={L[2]} to={L[4]} letter="B" val="204">
        <EqSplit x={160} y={300} size={64} parts={[[T`49 \text{ down to } 33`, tw(2, 'seventeen')]]} />
        <Chip x={1000} y={295} start={tw(2, 'rows')} color={RED} size={52}>17 rows</Chip>
        <EqSplit x={160} y={430} size={72} parts={[[T`17 \times 12`, tw(2, 'average')], [T`= 204`, tw(2, 'twelve')]]} />
        <EqSplit x={1100} y={420} size={60} parts={[[T`\dfrac{24 + 0}{2} = 12`, tw(3, 'halfway')]]} />
        {counts.map((v, i) => <Label key={i} x={160 + i * 100} y={620} start={tw(3, 'but')} size={52} weight={900} color={VIO}>{String(v)}</Label>)}
        {counts.slice(1).map((v, i) => <Label key={i} x={210 + i * 100} y={685} start={tDrop + i * 2.5} size={48} weight={900} color={RED}>{counts[i] - v === 1 ? '−1' : '−2'}</Label>)}
        <Label x={960} y={750} start={tw(3, 'even')} size={56} color={RED} weight={900}>not even steps</Label>
      </TrapCard>
      <TrapCard from={L[4]} letter="E" val="225">
        <EqSplit x={160} y={290} size={64} parts={[[T`50 \text{ down to } 33`, tw(4, 'does')]]} />
        <Chip x={880} y={285} start={tw(4, 'does', 0, 6)} color={RED} size={52}>18 rows</Chip>
        <EqSplit x={160} y={410} size={72} parts={[[T`18 \times 12.5`, tw(4, 'too')], [T`= 225`, tw(4, 'too', 0, 10)]]} />
        <EqSplit x={1100} y={410} size={60} parts={[[T`\dfrac{25 + 0}{2} = 12.5`, tw(4, 'that')]]} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={160} y={640} width={820} height={70} rx={14} fill={MET} opacity={ease(f, flatT - 4, 10)} />
          {rng(0, 24).map((i) => <line key={i} x1={176 + i * 33} y1={560} x2={176 + i * 33} y2={620} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={ease(f, flatT + i * 1.2, 6)} />)}
        </svg>
        <Label x={570} y={646} start={flatT - 4} size={48} color="#fff">longest 50</Label>
        <Label x={1020} y={590} start={flatT} center={false} size={56} color={RED} weight={900}>25 flat ones</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const tS = wf(scene, 0, 'sixty');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <circle cx={480} cy={560} r={170} fill="rgba(201,138,75,0.1)" stroke={WIRE} strokeWidth={16} opacity={ease(f, 8, 12)} />
      </svg>
      <Chip x={480} y={508} center start={tS} color={WIRE} size={64}>60 cm</Chip>
      <div style={{ position: 'absolute', left: 840, top: 330, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, tS, 8) }}>
        A <span>60 cm</span> wire is bent into a triangle with <Mark on={wf(scene, 0, 'whole')}>whole-number sides</Mark>.
        <div style={{ marginTop: 14, ...fadeUp(f, L1, 8) }}>
          <Mark on={L1}>How many different triangles</Mark> are possible?
        </div>
      </div>
    </>
  );
};

const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A 60 cm wire is bent into a triangle with whole-number sides. How many different triangles are possible? (Triangles with the same three side lengths count once.)
    </div>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={270} w={1240} sz={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const tw = (l: number, p: string, k = 0, o = 0, n = 0) => wf(scene, l, p, k, o, n);
  const col = [14, 13, 11, 10, 8, 7, 5, 4, 2, 1];
  const CXs = (i: number) => 280 + i * 150;
  const PX = [200, 760, 1320, 200, 760];
  const names = ['', 'thirteen', 'eleven', 'ten', 'eight', 'seven', 'five', 'four', 'two', 'one'];
  const ts = col.map((_, i) => (i === 0 ? tw(1, 'fourteen') : tw(2, names[i], 0, 0, names[i] === 'two' || names[i] === 'one' ? 1 : 0)));
  const tLo = tw(0, 'twenty'), tHi = tw(0, 'twenty nine');
  const pairs = col.slice(0, 5).map((v, k) => [v, col[9 - k]] as [number, number]);
  const arcT = (k: number) => tw(4, 'pair') + 14 + k * 20;
  return (
    <>
      <Win from={0} to={L[1]}>
        <EqSplit x={140} y={170} size={72} parts={[[T`\dfrac{60}{2}`, tw(0, 'half')], [T`= 30`, tw(0, 'thirty')]]} />
        {rng(20, 29).map((n, k) => {
          const p = ease(f, tLo + (k * (tHi - tLo)) / 9, 8);
          return (
            <div key={n} style={{ position: 'absolute', left: 150 + k * 170, top: 380, width: 150, height: 90, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, border: `5px solid ${p > 0.5 ? OK : '#cfd4e2'}`, background: p > 0.5 ? 'rgba(33,196,93,0.18)' : '#fff' }}>{n}</div>
          );
        })}
        <EqSplit x={150} y={540} size={60} color={MET} parts={[[T`3 \times 20 = 60`, tw(0, 'twenty')]]} />
        <Chip x={1200} y={535} start={tw(0, 'ten')} color={OK} size={60}>10 rows</Chip>
      </Win>
      <Win from={L[1]}>
        {['longest', 'rest', 'smallest side', 'count'].map((h, i) => (
          <div key={h} style={{ position: 'absolute', left: HX[i], top: 140, fontSize: 52, fontWeight: 800, color: MET, whiteSpace: 'nowrap' }}>{h}</div>
        ))}
        <div style={{ position: 'absolute', left: 120, top: 212, width: 1500, height: 5, background: '#cfd4e2', borderRadius: 3 }} />
        <EqSplit x={HX[0]} y={225} size={64} color={VIO} parts={[[T`29`, tw(1, 'twenty nine')]]} />
        <EqSplit x={HX[1]} y={225} size={64} parts={[[T`31`, tw(1, 'thirty one')]]} />
        <EqSplit x={HX[2]} y={225} size={64} parts={[[T`2`, tw(1, 'two')], [T`\;\text{to}\;15`, tw(1, 'fifteen')]]} />
        <EqSplit x={HX[3]} y={225} size={64} color={OK} parts={[[T`14`, tw(1, 'fourteen')]]} />
        {col.map((v, i) => (
          <div key={i}>
            <Label x={CXs(i)} y={388} start={ts[i]} size={76} weight={900} color={VIO}>{String(v)}</Label>
            {i > 0 && <Label x={CXs(i) - 75} y={322} start={ts[i] + 2} size={48} weight={900} color={RED}>{col[i - 1] - v === 1 ? '−1' : '−2'}</Label>}
          </div>
        ))}
      </Win>
      <Win from={L[3]} to={L[4]}>
        <WT s={[20, 20, 20]} cx={1300} by={745} u={13} start={tw(3, 'twenty')} lab={[tw(3, 'twenty'), tw(3, 'twenty', 0, 0, 1), tw(3, 'twenty', 0, 8, 1)]} />
        <Chip x={560} y={650} center start={tw(3, 'equilateral')} color={OK} size={56}>still counts</Chip>
      </Win>
      <Win from={L[4]}>
        {pairs.map(([a, b], k) => <Arc key={k} x1={CXs(k)} x2={CXs(9 - k)} y={490} start={arcT(k)} down k={0.1} max={150} color={k === 0 ? VIO : GRN} />)}
        {pairs.map(([a, b], k) => <EqSplit key={k} x={PX[k]} y={k < 3 ? 642 : 722} size={56} parts={[[`${a} + ${b}`, arcT(k) + 6], [T`= 15`, arcT(k) + 12]]} lastColor={OK} />)}
        <EqSplit x={1320} y={728} size={76} parts={[[T`5 \times 15`, tw(4, 'five')], [T`= 75`, tw(4, 'seventy five')]]} lastColor={OK} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2].map((i) => at(scene, i));
  const tw = (l: number, p: string, k = 0, o = 0, n = 0) => wf(scene, l, p, k, o, n);
  const barX = 200, bu = 15, lg = 38;
  const items: [string, number][] = [['longest first', tw(1, 'longest')], ['count each row', tw(1, 'count')], ['find the pattern', tw(1, 'look')]];
  return (
    <>
      <Win from={0} to={L[2]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={barX} y={250} width={lg * bu - 6} height={96} rx={22} fill={GRN} opacity={ease(f, tw(0, 'longest'), 10)} />
          <rect x={barX + lg * bu} y={250} width={(100 - lg) * bu} height={96} rx={22} fill={BLU} opacity={0.85 * ease(f, tw(0, 'other'), 10)} />
          <line x1={barX + 50 * bu} y1={228} x2={barX + 50 * bu} y2={380} stroke={RED} strokeWidth={7} strokeDasharray="12 10" opacity={ease(f, tw(0, 'half'), 10)} />
        </svg>
        <Label x={barX + (lg * bu) / 2} y={268} start={tw(0, 'longest')} size={52} color="#fff">longest</Label>
        <Label x={barX + (lg + (100 - lg) / 2) * bu} y={268} start={tw(0, 'other')} size={52} color="#fff">other two</Label>
        <Label x={barX + 50 * bu} y={390} start={tw(0, 'half')} size={56} color={RED} weight={900}>half</Label>
        {items.map(([t, s], i) => (
          <Chip key={t} x={barX} y={440 + i * 110} start={s} color={[GRN, VIO, BLU][i]} size={60}>
            <span>{i + 1}</span> {t}
          </Chip>
        ))}
      </Win>
      <SignOff start={L[2] + 4} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  rule: Rule,
  floor: Floor,
  rows: Rows,
  pattern: Pattern,
  total1: Total1,
  gaps: Gaps,
  orders: Orders,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the wire as 30-30-40 with a faint 25-30-45 ghost, tag "100 cm". No answer, no counts.
const tp = (s: [number, number, number]) => {
  const [px, h] = apex(...s);
  return [[0, 0], [s[2], 0], [px, h]].map((p) => p.join(',')).join(' ');
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Bend It', 'Every', <span key="w" style={{ color: RED }}>Way</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <div style={{ background: WIRE, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: 64, fontWeight: 900 }}>100 cm</div>
      <svg width={660} height={420} viewBox="-3 -25 51 28">
        <g transform="scale(1,-1)">
          <polygon points={tp([25, 30, 45])} fill="none" stroke={WIRE} strokeWidth={1} strokeLinejoin="round" strokeDasharray="2 1.6" opacity={0.35} />
          <polygon points={tp([30, 30, 40])} fill="rgba(201,138,75,0.14)" stroke={WIRE} strokeWidth={1.3} strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  </ThumbFrame>
);
