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

export const SLUG = '2026-12-14-pegboard-area-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#8a91a0';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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

// ---------- the pegboard: grid (gx, gy), (0,0) = bottom-left dot -> screen (ox + 100 s gx, oy - 100 s gy) ----------
type M = { ox: number; oy: number; s: number };
type Pt = [number, number];
const M1: M = { ox: 360, oy: 780, s: 1 };
const MS: M = { ox: 130, oy: 790, s: 0.8 };
const MM: M = { ox: 180, oy: 630, s: 0.7 };
const X = (m: M, g: number) => m.ox + 100 * m.s * g;
const Y = (m: M, g: number) => m.oy - 100 * m.s * g;
const PA: Pt = [1, 1];
const PB: Pt = [5, 3];
const VA: Pt = [0, 1];
const VB: Pt = [3, 2];
const TOP: [Pt, Pt] = [[-0.5, 3.25], [5.6, 6.3]]; // y = (x + 7) / 2
const BOT: [Pt, Pt] = [[4, -0.5], [7, 1]]; // y = (x - 5) / 2

const Lyr: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const HALO = { stroke: '#f6f7fb', strokeWidth: 10, paintOrder: 'stroke' } as const;

const SDots: React.FC<{ m: M; op?: number }> = ({ m, op = 1 }) => (
  <g opacity={op}>
    {range(7).flatMap((i) => range(7).map((j) => <circle key={`${i}-${j}`} cx={X(m, i)} cy={Y(m, j)} r={m.s < 0.75 ? 7 : 9} fill="#333" opacity={0.7} />))}
  </g>
);

const SSeg: React.FC<{ m: M; a: Pt; b: Pt; start: number; end?: number; color: string; w?: number; dash?: string; dur?: number; op?: number; head?: boolean }> = ({
  m, a, b, start, end = INF, color, w = 8, dash, dur = 14, op = 1, head = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const x1 = X(m, a[0]), y1 = Y(m, a[1]), x2 = X(m, b[0]), y2 = Y(m, b[1]);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hs = 24;
  return (
    <g opacity={op * (1 - ease(f, end - 7, 7))}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      {head && p > 0.6 && (
        <polygon
          fill={color}
          points={`${ex},${ey} ${ex - hs * Math.cos(ang - 0.45)},${ey - hs * Math.sin(ang - 0.45)} ${ex - hs * Math.cos(ang + 0.45)},${ey - hs * Math.sin(ang + 0.45)}`}
        />
      )}
    </g>
  );
};

const SRing: React.FC<{ m: M; p: Pt; start: number; end?: number; color: string; r?: number; w?: number; dash?: string; fill?: string }> = ({
  m, p, start, end = INF, color, r = 24, w = 7, dash, fill = 'none',
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sc = Math.min(1.15, pop(f, start));
  return <circle cx={X(m, p[0])} cy={Y(m, p[1])} r={r * sc} fill={fill} stroke={color} strokeWidth={w} strokeDasharray={dash} opacity={ease(f, start, 6) * (1 - ease(f, end - 7, 7))} />;
};

const SPeg: React.FC<{ m: M; p: Pt; start: number; end?: number; color: string; label?: string; dx?: number; dy?: number; r?: number }> = ({
  m, p, start, end = INF, color, label, dx = 34, dy = -20, r = 15,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sc = Math.min(1.2, pop(f, start));
  const o = ease(f, start, 6) * (1 - ease(f, end - 7, 7));
  return (
    <g opacity={o}>
      <circle cx={X(m, p[0])} cy={Y(m, p[1])} r={r * sc} fill={color} stroke="#fff" strokeWidth={3} />
      {label && <text x={X(m, p[0]) + dx} y={Y(m, p[1]) + dy} fontSize={52} fontWeight={900} fill={color} textAnchor="middle" {...HALO}>{label}</text>}
    </g>
  );
};

const STxt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, anchor = 'middle', weight = 900, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y - (1 - ease(f, start, 10)) * -10} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))} {...HALO}>
      {children}
    </text>
  );
};

const STri: React.FC<{ m: M; pts: Pt[]; start: number; end?: number; fill: string; op?: number }> = ({ m, pts, start, end = INF, fill, op = 0.2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => `${X(m, p[0])},${Y(m, p[1])}`).join(' ')} fill={fill} opacity={op * ease(f, start, 10) * (1 - ease(f, end - 7, 7))} />;
};

const SX: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 16 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sc = Math.min(1.15, pop(f, start));
  return (
    <g opacity={ease(f, start, 6) * (1 - ease(f, end - 7, 7))} stroke={RED} strokeWidth={9} strokeLinecap="round" transform={`translate(${x} ${y}) scale(${sc})`}>
      <line x1={-size} y1={-size} x2={size} y2={size} />
      <line x1={size} y1={-size} x2={-size} y2={size} />
    </g>
  );
};

type Stop = [number, number, number];
const hopPos = (stops: Stop[], f: number): { p: Pt; bump: number } | null => {
  if (f < stops[0][2]) return null;
  let idx = 0;
  stops.forEach((s, i) => { if (f >= s[2]) idx = i; });
  const cur = stops[idx];
  const prev = idx > 0 ? stops[idx - 1] : cur;
  const t = Math.min(1, (f - cur[2]) / 9);
  const e = t * t * (3 - 2 * t);
  return { p: [prev[0] + (cur[0] - prev[0]) * e, prev[1] + (cur[1] - prev[1]) * e], bump: idx > 0 ? Math.sin(Math.PI * t) * 24 : 0 };
};
/** The P peg: steps from dot to dot (a small hop each time, never a slow tween through off-dot spots). */
const Hop: React.FC<{ m: M; stops: Stop[]; end?: number; tri?: { a: Pt; b: Pt; start: number; fill?: string; op?: number } }> = ({ m, stops, end = INF, tri }) => {
  const f = useCurrentFrame();
  const h = hopPos(stops, f);
  if (!h || f >= end) return null;
  const sc = Math.min(1.2, pop(f, stops[0][2]));
  const x = X(m, h.p[0]), y = Y(m, h.p[1]) - h.bump;
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      {tri && f >= tri.start && (
        <polygon points={`${X(m, tri.a[0])},${Y(m, tri.a[1])} ${X(m, tri.b[0])},${Y(m, tri.b[1])} ${X(m, h.p[0])},${Y(m, h.p[1])}`} fill={tri.fill ?? GRN} opacity={(tri.op ?? 0.2) * ease(f, tri.start, 10)} />
      )}
      <circle cx={x} cy={y} r={17 * sc} fill={GRN} stroke="#fff" strokeWidth={3} />
      <text x={x + 36} y={y - 22} fontSize={52} fontWeight={900} fill={GRN} textAnchor="middle" {...HALO}>P</text>
    </g>
  );
};

/** Dashed height marker from the hopping P to its foot on line AB (A + t (2,1)). */
const HeightMark: React.FC<{ m: M; stops: Stop[]; start: number; end: number }> = ({ m, stops, start, end }) => {
  const f = useCurrentFrame();
  const h = hopPos(stops, f);
  if (!h || f < start || f >= end) return null;
  const px = h.p[0] - 1, py = h.p[1] - 1;
  const t = (px * 2 + py) / 5;
  const foot: Pt = [1 + 2 * t, 1 + t];
  return (
    <line x1={X(m, h.p[0])} y1={Y(m, h.p[1])} x2={X(m, foot[0])} y2={Y(m, foot[1])} stroke={AMB} strokeWidth={6} strokeDasharray="10 10" strokeLinecap="round" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />
  );
};

/** Dots + the rubber band AB + pegs A and B. */
const Board: React.FC<{ m: M; A?: Pt; B?: Pt; start?: number; op?: number }> = ({ m, A = PA, B = PB, start = -30, op = 1 }) => (
  <Lyr>
    <g opacity={op}>
      <SDots m={m} />
      <SSeg m={m} a={A} b={B} start={start} dur={16} color={VIO} w={8} />
      <SPeg m={m} p={A} start={start} color={VIO} label="A" r={14} dx={-34} dy={-22} />
      <SPeg m={m} p={B} start={start} color={VIO} label="B" r={14} dx={34} dy={-22} />
    </g>
  </Lyr>
);

// ---------- HTML helpers ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 56, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The five value chips (no letters: A, B, P are points). */
const CH = ['2', '3', '4', '6', '8'];
const Chips: React.FC<{ x: number; y: number; size?: number; start?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 56, start = 0, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The grid has {mk(m1, '7 rows of 7 dots, 1 unit apart')}. For how many dots <b style={{ color: GRN }}>P</b> in the grid does {mk(m2, <>triangle <span style={{ color: VIO }}>A</span><span style={{ color: VIO }}>B</span><b style={{ color: GRN }}>P</b></>)} have {mk(m3, 'area 6')}?
    </div>
  );
};
const CD: React.FC<{ scene: Scene; x: number; y: number }> = ({ scene, x, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.75)', transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

const Pt3: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontWeight: 900 }}>{children}</span>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = wf(scene, 0, 'third');
  const bob = Math.sin(f / 9) * 10;
  const px = 1150, py = 190 + bob;
  const o = ease(f, t3, 10);
  return (
    <>
      <Board m={M1} />
      <Lyr>
        {f >= t3 && (
          <g opacity={o}>
            <line x1={X(M1, 1)} y1={Y(M1, 1)} x2={px} y2={py} stroke={VIO} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" />
            <line x1={X(M1, 5)} y1={Y(M1, 3)} x2={px} y2={py} stroke={VIO} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" />
            <circle cx={px} cy={py} r={62 * Math.min(1.1, pop(f, t3))} fill={GRN} stroke="#fff" strokeWidth={5} />
            <text x={px} y={py + 18} fontSize={52} fontWeight={900} fill="#fff" textAnchor="middle">P ?</text>
          </g>
        )}
      </Lyr>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <Board m={MS} start={-30} />
    <QCard x={700} y={130} w={1180} m1={wf(scene, 1, 'seven rows')} m2={wf(scene, 2, 'triangle')} m3={wf(scene, 2, 'area')} />
    <Chips x={740} y={470} size={56} start={26} pulses={sq(scene, 3, 'two three four six eight')} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [o1, a1, o2, u2] = sq(scene, 0, 'one across one up');
  const [four, two] = sq(scene, 0, 'four two', 'is');
  const goal = wf(scene, 1, 'we want');
  const six = wf(scene, 1, 'six');
  return (
    <>
      <Board m={M1} />
      <Lyr>
        <SSeg m={M1} a={[0, 0]} b={[1, 0]} start={o1} color="#3c83f6" head />
        <SSeg m={M1} a={[1, 0]} b={[1, 1]} start={o2} color="#3c83f6" head />
        <STxt x={X(M1, 0.5)} y={Y(M1, 0) + 62} start={a1} color="#3c83f6">1 across</STxt>
        <STxt x={X(M1, 1) - 18} y={Y(M1, 0.5) + 18} start={u2} color="#3c83f6" anchor="end">1 up</STxt>
        <SSeg m={M1} a={[1, 1]} b={[5, 1]} start={four} color={AMB} head dur={22} />
        <SSeg m={M1} a={[5, 1]} b={[5, 3]} start={two} color={AMB} head />
        <STxt x={X(M1, 3.8)} y={Y(M1, 1) - 24} start={four + 6} color={AMB}>4 across</STxt>
        <STxt x={X(M1, 5) + 26} y={Y(M1, 2) - 40} start={two + 6} color={AMB} anchor="start">2 up</STxt>
      </Lyr>
      <Label x={1060} y={300} start={goal} size={60} w={820}>
        Goal: every dot <b style={{ color: GRN }}>P</b> with area <Pt3>ABP</Pt3> {f6(six)}
      </Label>
    </>
  );
};
const f6 = (start: number) => <SixTag start={start} />;
const SixTag: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, start, 8), fontWeight: 900 }}>= 6</span>;
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Board m={MS} />
    <QCard x={700} y={130} w={1180} />
    <Chips x={740} y={470} size={56} />
    <CD scene={scene} x={1680} y={640} />
  </>
);

// ---------- sol1-find ----------
const Find: SceneComponent = ({ scene }) => {
  const tp = wf(scene, 0, 'straight');
  const sits = wf(scene, 3, 'sits'), dots = wf(scene, 3, 'dots'), above = wf(scene, 3, 'above');
  const stops: Stop[] = [[1, 2, tp], [1, 3, sits], [1, 4, dots]];
  const [b, one, times1, four] = [wf(scene, 2, 'the base', 1), wf(scene, 2, 'one'), wf(scene, 2, 'times'), wf(scene, 2, 'four')];
  return (
    <>
      <Board m={M1} />
      <Lyr>
        <SSeg m={M1} a={PA} b={[1, 5]} start={tp - 8} color={GREY} w={4} dash="10 12" op={0.6} />
        <Hop m={M1} stops={stops} tri={{ a: PA, b: PB, start: above }} />
        <SSeg m={M1} a={PA} b={[1, 2]} start={wf(scene, 1, 'side')} color={GRN} w={10} />
        <SSeg m={M1} a={[1, 2]} b={[1, 4]} start={dots} color={GRN} w={10} />
        <STxt x={X(M1, 1) - 24} y={Y(M1, 1.5) - 8} start={wf(scene, 1, 'base', 0, 0)} end={wf(scene, 3, 'three')} anchor="end" color={GRN}>base</STxt>
        <STxt x={X(M1, 1) - 24} y={Y(M1, 2.5) + 18} start={wf(scene, 3, 'three')} anchor="end" color={GRN}>base 3</STxt>
        <SSeg m={M1} a={[1, 3]} b={PB} start={wf(scene, 1, 'b is')} color={AMB} w={6} dash="12 10" head dur={20} />
        <STxt x={X(M1, 3) - 14} y={Y(M1, 3) - 22} start={wf(scene, 1, 'height')} anchor="end" color={AMB}>height</STxt>
        <STxt x={X(M1, 3) + 4} y={Y(M1, 3) - 22} start={wf(scene, 1, 'four', 0, 0, 1)} anchor="start" color={AMB}>4</STxt>
        <SRing m={M1} p={[1, 4]} start={above} color={OK} />
      </Lyr>
      <EqSplit x={1060} y={250} parts={[[T`\dfrac{1}{2}`, one], [T`\times \text{base}`, times1], [T`\times 4`, four], [T`= 6`, wf(scene, 2, 'six')]]} size={64} />
      <EqSplit x={1060} y={440} parts={[[T`\text{base} =`, b], [T`3`, wf(scene, 2, 'three')]]} size={64} lastColor={GRN} />
    </>
  );
};

// ---------- sol1-slide ----------
const Slide: SceneComponent = ({ scene }) => {
  const dist = wf(scene, 1, 'distance');
  const L3 = at(scene, 2);
  const stops: Stop[] = [
    [1, 4, 0], [3, 5, dist], [1, 4, L3 + 6],
    [3, 5, wf(scene, 3, 'up')], [5, 6, wf(scene, 3, 'again')],
  ];
  const par = wf(scene, 0, 'parallel');
  const [sOne, sUp, sTwo] = [wf(scene, 2, 'one'), wf(scene, 2, 'up'), wf(scene, 2, 'two')];
  const our = wf(scene, 2, 'our');
  return (
    <>
      <Board m={M1} />
      <Lyr>
        <SSeg m={M1} a={TOP[0]} b={TOP[1]} start={par} color={GRN} w={7} dur={30} op={0.85} />
        <Hop m={M1} stops={stops} tri={{ a: PA, b: PB, start: 0 }} />
        <HeightMark m={M1} stops={stops} start={dist - 6} end={L3} />
        {/* staircase on AB, copied on the top rail */}
        <SSeg m={M1} a={[1, 1]} b={[3, 1]} start={sOne} end={at(scene, 3)} color={AMB} head />
        <SSeg m={M1} a={[3, 1]} b={[3, 2]} start={sOne + 10} end={at(scene, 3)} color={AMB} head />
        <STxt x={X(M1, 2)} y={Y(M1, 1) + 70} start={sTwo} end={at(scene, 3)} color={AMB}>2 across</STxt>
        <STxt x={X(M1, 3) + 20} y={Y(M1, 1.5) + 18} start={sUp} end={at(scene, 3)} color={AMB} anchor="start">1 up</STxt>
        <SSeg m={M1} a={[1, 4]} b={[3, 4]} start={our} end={at(scene, 3)} color={AMB} head />
        <SSeg m={M1} a={[3, 4]} b={[3, 5]} start={our + 10} end={at(scene, 3)} color={AMB} head />
        {/* rings and the dots that leave the grid */}
        <SRing m={M1} p={[1, 4]} start={0} color={OK} />
        <SRing m={M1} p={[3, 5]} start={wf(scene, 3, 'dot')} color={OK} />
        <SRing m={M1} p={[5, 6]} start={wf(scene, 3, 'dot', 0, 0, 1)} color={OK} />
        <SSeg m={M1} a={[5, 6]} b={[7, 7]} start={wf(scene, 3, 'one more')} color={RED} w={6} dash="12 10" head />
        <SSeg m={M1} a={[1, 4]} b={[-1, 3]} start={wf(scene, 3, 'one more')} color={RED} w={6} dash="12 10" head />
        <SX x={X(M1, 7) + 6} y={Y(M1, 7) + 22} start={wf(scene, 3, 'leaves')} />
        <SX x={X(M1, -1) - 30} y={Y(M1, 3) + 14} start={wf(scene, 3, 'leaves')} />
      </Lyr>
      <Chip x={1100} y={240} start={wf(scene, 1, 'base', 0, 0)} color={GRN} soft>same base</Chip>
      <Chip x={1100} y={330} start={wf(scene, 1, 'same height')} color={GRN} soft>same height</Chip>
      <Chip x={1100} y={420} start={wf(scene, 1, 'same area')} color={GRN} soft>same area</Chip>
      <Chip x={1100} y={560} start={wf(scene, 4, 'three')} color={OK}>top rail: 3</Chip>
    </>
  );
};

// ---------- sol1-other ----------
const Other: SceneComponent = ({ scene }) => {
  const stops: Stop[] = [[5, 2, wf(scene, 1, 'three')], [5, 1, wf(scene, 1, 'dots')], [5, 0, wf(scene, 1, 'below')]];
  const [two1, one1, two2, one2] = sq(scene, 2, 'two one two one', 'slide along this bottom line');
  const tri = wf(scene, 1, 'below');
  return (
    <>
      <Board m={M1} />
      <Lyr>
        {/* the top rail, dimmed */}
        <SSeg m={M1} a={TOP[0]} b={TOP[1]} start={-30} color={GRN} w={7} op={0.3} />
        <SRing m={M1} p={[1, 4]} start={-30} color={OK} />
        <SRing m={M1} p={[3, 5]} start={-30} color={OK} />
        <SRing m={M1} p={[5, 6]} start={-30} color={OK} />
        {/* flip across AB */}
        <SSeg m={M1} a={[2.4, 3.2]} b={[3.6, 0.8]} start={wf(scene, 0, 'two')} end={at(scene, 1)} color={AMB} w={9} head />
        {/* P drops below B */}
        <Hop m={M1} stops={stops} tri={{ a: PA, b: PB, start: tri }} />
        <SSeg m={M1} a={PB} b={[5, 0]} start={tri} color={GRN} w={10} />
        <SSeg m={M1} a={PA} b={[5, 1]} start={wf(scene, 1, 'four')} color={AMB} w={6} dash="12 10" head dur={20} />
        <STxt x={X(M1, 5) + 28} y={Y(M1, 1.5) + 18} start={wf(scene, 1, 'three')} anchor="start" color={GRN}>3</STxt>
        <STxt x={X(M1, 3)} y={Y(M1, 1) + 74} start={wf(scene, 1, 'four', 0, 0, 0)} color={AMB}>4 across</STxt>
        <SRing m={M1} p={[5, 0]} start={tri + 6} color={OK} />
        {/* bottom rail + the two steps that leave the grid */}
        <SSeg m={M1} a={BOT[0]} b={BOT[1]} start={wf(scene, 2, 'bottom')} color={GRN} w={7} dur={26} op={0.85} />
        <SSeg m={M1} a={[5, 0]} b={[3, 0]} start={two1} color={RED} w={6} dash="12 10" head />
        <SSeg m={M1} a={[3, 0]} b={[3, -0.25]} start={one1 + 4} color={RED} w={6} dash="12 10" head dur={8} />
        <SX x={X(M1, 3)} y={Y(M1, -0.25) + 16} start={wf(scene, 2, 'both')} />
        <SSeg m={M1} a={[5, 0]} b={[7, 0]} start={two2} color={RED} w={6} dash="12 10" head />
        <SSeg m={M1} a={[7, 0]} b={[7, 1]} start={one2 + 4} color={RED} w={6} dash="12 10" head dur={8} />
        <SX x={X(M1, 7) + 36} y={Y(M1, 1)} start={wf(scene, 2, 'both')} />
        {/* too close / too far */}
        <SRing m={M1} p={[3, 4]} start={wf(scene, 3, 'too close')} end={wf(scene, 3, 'or too')} color={AMB} r={26} />
        <SRing m={M1} p={[1, 6]} start={wf(scene, 3, 'too far')} color={AMB} r={26} />
      </Lyr>
      <Chip x={1100} y={240} start={-30} color={OK}>top rail: 3</Chip>
      <Label x={1060} y={330} start={wf(scene, 0, 'two sides')} end={at(scene, 2)} size={64} color={AMB} weight={900}>two sides!</Label>
      <Label x={1060} y={430} start={wf(scene, 1, 'six')} end={at(scene, 2)} size={60} w={820}>area = 6 again</Label>
      <Label x={1060} y={330} start={two1} size={52} color={RED}>2 back, 1 down</Label>
      <Label x={1060} y={410} start={two2} size={52} color={RED}>2 over, 1 up</Label>
      <Chip x={1100} y={530} start={wf(scene, 3, 'one')} color={OK}>bottom rail: 1</Chip>
      <Label x={X(M1, 3) + 60} y={Y(M1, 4) - 40} start={wf(scene, 3, 'too close')} end={wf(scene, 3, 'or too')} size={52} color={AMB} weight={900}>too close</Label>
      <Label x={X(M1, 1) + 50} y={Y(M1, 6) - 40} start={wf(scene, 3, 'too far')} size={52} color={AMB} weight={900}>too far</Label>
    </>
  );
};

// ---------- sol1-count ----------
const Count: SceneComponent = ({ scene }) => {
  const [three, one] = [wf(scene, 0, 'three'), wf(scene, 0, 'one')];
  const four = wf(scene, 1, 'four');
  const end = lineEnd(scene, 1);
  return (
    <>
      <Board m={M1} />
      <Lyr>
        <SSeg m={M1} a={TOP[0]} b={TOP[1]} start={-30} color={GRN} w={7} op={0.85} />
        <SSeg m={M1} a={BOT[0]} b={BOT[1]} start={-30} color={GRN} w={7} op={0.85} />
        {([[1, 4], [3, 5], [5, 6]] as Pt[]).map((p, i) => <SRing key={i} m={M1} p={p} start={three + i * 6} color={OK} r={26} />)}
        <SRing m={M1} p={[5, 0]} start={one} color={OK} r={26} />
      </Lyr>
      <EqSplit x={1060} y={250} parts={[[T`3`, three], [T`+ 1`, one], [T`= 4`, four]]} size={80} lastColor={OK} />
      <Chips x={1060} y={450} size={60} start={four - 4} greenAt={four} />
      <Confetti x={1700} y={330} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const [colsOn] = [wf(scene, 0, 'check', 0, -12)];
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const [c2, c4, c6] = sq(scene, 2, 'two four six', 'columns');
  const bold = (k: number) => (k === 1 ? c2 : k === 3 ? c4 : k === 5 ? c6 : INF);
  const [th, un, ab, be] = [wf(scene, 1, 'three'), wf(scene, 1, 'units'), wf(scene, 1, 'above'), wf(scene, 1, 'below')];
  const els = [wf(scene, 2, 'elsewhere'), wf(scene, 2, 'it'), wf(scene, 2, 'passes'), wf(scene, 2, 'halfway')];
  const up = wf(scene, 3, 'up'), down = wf(scene, 3, 'down');
  const [u5, d5, six5] = [wf(scene, 4, 'three up'), wf(scene, 4, 'three down'), wf(scene, 4, 'six')];
  const hs = [0, 2, 4, 6];
  return (
    <>
      <Board m={M1} />
      <Lyr>
        {/* column stripes: all of them, left to right; then 2, 4, 6 come back lit */}
        {range(7).map((k) => <ColStripe key={k} k={k} on={colsOn + k * 3} off={L2 - 2} on2={bold(k)} off2={L6} />)}
        {range(7).map((k) => <ColNum key={k} k={k} on={colsOn + k * 3} bold={bold(k)} />)}
        {/* line AB across the whole grid */}
        <SSeg m={M1} a={[0, 0.5]} b={[6, 3.5]} start={-30} color={VIO} w={4} op={0.7} />
        {/* both rails and the 3-brackets */}
        <SSeg m={M1} a={TOP[0]} b={TOP[1]} start={wf(scene, 1, 'lines')} end={L4} color={GRN} w={7} op={0.85} />
        <SSeg m={M1} a={BOT[0]} b={BOT[1]} start={wf(scene, 1, 'lines')} end={L4} color={GRN} w={7} op={0.85} />
        <SSeg m={M1} a={TOP[0]} b={TOP[1]} start={L4} color={GRN} w={7} op={0.35} />
        <SSeg m={M1} a={BOT[0]} b={BOT[1]} start={L4} color={GRN} w={7} op={0.35} />
        <Bracket m={M1} gx={2} y1={1.5} y2={4.5} start={th} end={L3} />
        <Bracket m={M1} gx={4} y1={2.5} y2={5.5} start={un} end={L3} />
        <Bracket m={M1} gx={6} y1={3.5} y2={0.5} start={be} end={L3} />
        {/* L3: dots on AB in columns 2, 4, 6; halfway markers elsewhere */}
        <SRing m={M1} p={[1, 1]} start={c2} color={OK} r={26} />
        <SRing m={M1} p={[3, 2]} start={c4} color={OK} r={26} fill="rgba(33,196,93,0.25)" />
        <SRing m={M1} p={[5, 3]} start={c6} color={OK} r={26} />
        {hs.map((g, i) => <SRing key={g} m={M1} p={[g, g / 2 + 0.5]} start={els[i]} end={up + 40} color={AMB} r={15} w={6} />)}
        {/* L4: halfway stays halfway */}
        {hs.map((g, i) => <SRing key={`u${g}`} m={M1} p={[g, g / 2 + 3.5]} start={up + 6 + i * 4} end={wf(scene, 3, 'so')} color={AMB} r={15} w={6} />)}
        {[4, 6].map((g, i) => <SRing key={`d${g}`} m={M1} p={[g, g / 2 - 2.5]} start={down + 6 + i * 4} end={wf(scene, 3, 'so')} color={AMB} r={15} w={6} />)}
        <SSeg m={M1} a={[6, 3.5]} b={[6, 0.5]} start={down} end={wf(scene, 3, 'so')} color={AMB} w={4} dash="8 8" head />
        {/* L5: 3 up / 3 down from the three dots */}
        {([[1, 1], [3, 2], [5, 3]] as Pt[]).map((p, i) => (
          <g key={i}>
            <SSeg m={M1} a={p} b={[p[0], p[1] + 3]} start={u5 + i * 5} color={OK} w={6} head />
            <SRing m={M1} p={[p[0], p[1] + 3]} start={u5 + 14 + i * 5} color={OK} r={26} />
          </g>
        ))}
        <SSeg m={M1} a={[1, 1]} b={[1, -0.2]} start={d5} color={RED} w={6} dash="10 10" head dur={12} />
        <SSeg m={M1} a={[3, 2]} b={[3, -0.2]} start={d5 + 5} color={RED} w={6} dash="10 10" head dur={12} />
        <SSeg m={M1} a={[5, 3]} b={[5, 0]} start={d5 + 10} color={OK} w={6} head dur={12} />
        <SX x={X(M1, 1)} y={Y(M1, -0.2) + 18} start={d5 + 16} />
        <SX x={X(M1, 3)} y={Y(M1, -0.2) + 18} start={d5 + 21} />
        <SRing m={M1} p={[5, 0]} start={d5 + 24} color={OK} r={26} />
      </Lyr>
      <Label x={1060} y={250} start={th} end={L3} size={56} w={820}>3 units from line <Pt3>AB</Pt3>, every column</Label>
      <Label x={1060} y={250} start={els[3]} end={L4} size={56} w={820}>on the line in columns <b>2</b>, <b>4</b>, <b>6</b></Label>
      <Label x={1060} y={250} start={wf(scene, 3, 'halfway')} end={L5} size={60} color={AMB} weight={900} w={820}>halfway stays halfway</Label>
      <Chip x={1060} y={400} start={wf(scene, 3, 'those three')} end={L5} color={OK}>only columns 2, 4, 6</Chip>
      <EqSplit x={1060} y={250} parts={[[<span key="a">3 up:</span>, u5], [<span key="b">all 3 on the grid</span>, wf(scene, 4, 'all')]]} size={64} />
      <EqSplit x={1060} y={350} parts={[[<span key="a">3 down:</span>, d5], [<span key="b">only column</span>, wf(scene, 4, 'only')], [<span key="c">6</span>, six5]]} size={64} />
      <EqSplit x={1060} y={560} parts={[[T`3`, wf(scene, 5, 'three')], [T`+ 1`, wf(scene, 5, 'one')], [T`= 4`, wf(scene, 5, 'four')]]} size={80} lastColor={OK} />
    </>
  );
};
const ColStripe: React.FC<{ k: number; on: number; off: number; on2: number; off2: number }> = ({ k, on, off, on2, off2 }) => {
  const f = useCurrentFrame();
  const a = ease(f, on, 8) * (1 - ease(f, off, 12));
  const b = ease(f, on2, 10) * (1 - ease(f, off2 - 8, 8));
  const o = Math.max(a, b);
  if (o <= 0.01) return null;
  return <rect x={X(M1, k) - 44} y={Y(M1, 6) - 40} width={88} height={Y(M1, 0) - Y(M1, 6) + 80} rx={20} fill={GRN} opacity={0.14 * o} />;
};
const ColNum: React.FC<{ k: number; on: number; bold: number }> = ({ k, on, bold }) => {
  const f = useCurrentFrame();
  const b = f >= bold;
  return (
    <text x={X(M1, k)} y={Y(M1, 6) - 24} fontSize={48} fontWeight={b ? 900 : 700} fill={b ? C.ink : GREY} textAnchor="middle" opacity={ease(f, on, 8)} {...HALO}>
      {k + 1}
    </text>
  );
};
const Bracket: React.FC<{ m: M; gx: number; y1: number; y2: number; start: number; end: number }> = ({ m, gx, y1, y2, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const x = X(m, gx) + 16;
  const ya = Y(m, y1), yb = Y(m, y2);
  return (
    <g opacity={o}>
      <path d={`M${x - 8} ${ya} H${x} V${yb} H${x - 8}`} fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" />
      <text x={x + 12} y={(ya + yb) / 2 + 18} fontSize={52} fontWeight={900} fill={AMB} {...HALO}>3</text>
    </g>
  );
};

// ---------- traps ----------
const CARD = { x: 120, y: 130, w: 1680, h: 690 };
const MiniBoard: React.FC = () => (
  <Lyr>
    <SDots m={MM} />
    <SSeg m={MM} a={PA} b={PB} start={-30} color={VIO} w={6} />
    <SPeg m={MM} p={PA} start={-30} color={VIO} label="A" r={10} dx={-30} dy={-16} />
    <SPeg m={MM} p={PB} start={-30} color={VIO} label="B" r={10} dx={30} dy={-16} />
  </Lyr>
);
const BigNum: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end = INF, children }) => (
  <Label x={720} y={150} start={start} end={end} size={170} weight={900} color={RED}>{children}</Label>
);
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5);
  const end = scene.frames;
  const mTop: [Pt, Pt] = [[-0.4, 3.3], [5.6, 6.3]];
  const mBot: [Pt, Pt] = [[0.6, -2.2], [7, 1]];
  const topDots: Pt[] = [[1, 4], [3, 5], [5, 6]];
  return (
    <>
      {/* card 3: forgot the side below AB */}
      <Card {...CARD} start={0} end={L3} />
      <Win from={0} to={L3}>
        <MiniBoard />
        <Lyr>
          <SSeg m={MM} a={mTop[0]} b={mTop[1]} start={wf(scene, 0, 'three')} color={GRN} w={6} />
          {topDots.map((p, i) => <SRing key={i} m={MM} p={p} start={wf(scene, 0, 'three') + 8 + i * 6} color={OK} r={22} w={6} />)}
          <STri m={MM} pts={[[0, 0.5], [6, 3.5], [6, 0], [0, 0]]} start={wf(scene, 0, 'forgot')} end={wf(scene, 1, 'two')} fill={GREY} op={0.5} />
          <STxt x={X(MM, 4)} y={Y(MM, 1) + 22} start={wf(scene, 0, 'forgot')} end={wf(scene, 1, 'two')} size={90} color={C.ink}>?</STxt>
          <SSeg m={MM} a={BOT[0]} b={BOT[1]} start={wf(scene, 1, 'two')} color={GRN} w={6} />
          <SRing m={MM} p={[5, 0]} start={wf(scene, 1, 'sides')} color={OK} r={22} w={6} />
        </Lyr>
        <BigNum start={wf(scene, 0, 'three')}>3</BigNum>
        <Label x={720} y={380} start={wf(scene, 0, 'forgot')} size={56} w={1040}>Forgot that <b style={{ color: GRN }}>P</b> can sit below <Pt3>AB</Pt3></Label>
        <Label x={720} y={540} start={wf(scene, 1, 'two')} size={64} color={AMB} weight={900}>2 sides!</Label>
        <Label x={720} y={630} start={wf(scene, 1, 'always')} size={56}>Check both.</Label>
      </Win>
      {/* card 2 */}
      <Card {...CARD} start={L3} end={L4} />
      <Win from={L3} to={L4}>
        <MiniBoard />
        <Lyr>
          <SSeg m={MM} a={mTop[0]} b={mTop[1]} start={L3} color={GRN} w={6} op={0.35} />
          <SSeg m={MM} a={BOT[0]} b={BOT[1]} start={L3} color={GRN} w={6} op={0.35} />
          <SRing m={MM} p={[1, 4]} start={wf(scene, 2, 'above')} color={OK} r={22} w={6} />
          <SRing m={MM} p={[5, 0]} start={wf(scene, 2, 'below')} color={OK} r={22} w={6} />
          <SRing m={MM} p={[3, 5]} start={wf(scene, 2, 'stopped')} color={GREY} r={22} w={6} dash="6 6" />
          <SRing m={MM} p={[5, 6]} start={wf(scene, 2, 'stopped')} color={GREY} r={22} w={6} dash="6 6" />
        </Lyr>
        <BigNum start={wf(scene, 2, 'two')}>2</BigNum>
        <Label x={720} y={380} start={wf(scene, 2, 'found')} size={56} w={1040}>One dot on each side, then stopped</Label>
        <Label x={720} y={540} start={wf(scene, 2, 'stopped')} size={60} color={RED} weight={900}>missed the rest!</Label>
      </Win>
      {/* card 6 */}
      <Card {...CARD} start={L4} end={L6} />
      <Win from={L4} to={L6}>
        <MiniBoard />
        <Lyr>
          <SSeg m={MM} a={mTop[0]} b={mTop[1]} start={L4} color={GRN} w={6} />
          {topDots.map((p, i) => <SRing key={i} m={MM} p={p} start={L4 + 10 + i * 6} color={OK} r={22} w={6} />)}
          <SSeg m={MM} a={mBot[0]} b={mBot[1]} start={wf(scene, 3, 'bottom')} color={GRN} w={6} op={0.7} />
          <SRing m={MM} p={[5, 0]} start={wf(scene, 3, 'three')} color={GREY} r={22} w={6} dash="6 6" />
          <SRing m={MM} p={[3, -1]} start={wf(scene, 3, 'three') + 6} end={wf(scene, 4, 'off') + 4} color={GREY} r={22} w={6} dash="6 6" />
          <SRing m={MM} p={[1, -2]} start={wf(scene, 3, 'three') + 12} end={wf(scene, 4, 'off') + 4} color={GREY} r={22} w={6} dash="6 6" />
          <SX x={X(MM, 3)} y={Y(MM, -1)} start={wf(scene, 4, 'off')} size={14} />
          <SX x={X(MM, 1)} y={Y(MM, -2)} start={wf(scene, 4, 'off') + 5} size={14} />
          <SRing m={MM} p={[5, 0]} start={wf(scene, 4, 'one')} color={OK} r={22} w={6} />
        </Lyr>
        <BigNum start={wf(scene, 3, 'six')}>6</BigNum>
        <EqSplit x={720} y={370} parts={[[<span key="a">Assumed the bottom line holds</span>, wf(scene, 3, 'assumed')], [<span key="b">3 dots</span>, wf(scene, 3, 'three')]]} size={72} />
        <EqSplit x={720} y={480} parts={[[<span key="a" style={{ color: RED }}>But it runs off the grid after just</span>, wf(scene, 4, 'runs')], [<span key="b" style={{ color: RED }}>1 dot</span>, wf(scene, 4, 'one')]]} size={72} />
      </Win>
      {/* card 8 */}
      <Card {...CARD} start={L6} end={end} />
      <Win from={L6} to={end}>
        <MiniBoard />
        <Lyr>
          <SSeg m={MM} a={mTop[0]} b={mTop[1]} start={L6} color={GRN} w={6} op={0.6} />
          <SSeg m={MM} a={mBot[0]} b={mBot[1]} start={L6} color={GRN} w={6} op={0.6} />
          {range(6).map((g) => <Cross key={`t${g}`} m={MM} p={[g, (g + 7) / 2]} start={wf(scene, 5, 'cross') + g * 3} halfAt={(g + 7) / 2 % 1 ? wf(scene, 6, 'between') : INF} />)}
          {[5, 6].map((g) => <Cross key={`b${g}`} m={MM} p={[g, (g - 5) / 2]} start={wf(scene, 5, 'cross') + 20 + g} halfAt={(g - 5) / 2 % 1 ? wf(scene, 6, 'between') : INF} />)}
        </Lyr>
        <BigNum start={wf(scene, 5, 'eight')}>8</BigNum>
        <Label x={720} y={380} start={wf(scene, 5, 'counted')} size={56} w={1040}>Counted every place the lines cross a column</Label>
        <EqSplit x={720} y={540} parts={[[<span key="a">6 on top</span>, wf(scene, 6, 'six')], [<span key="b">and 2 below</span>, wf(scene, 6, 'two')]]} size={72} />
        <Label x={720} y={625} start={wf(scene, 6, 'some')} size={56} color={RED} weight={900}>some sit between dots</Label>
        <Label x={720} y={705} start={wf(scene, 6, 'p must')} size={56} w={1040}><b style={{ color: GRN }}>P</b> must sit on a dot</Label>
      </Win>
    </>
  );
};
/** A rail/column crossing: amber blob; the halfway ones (between dots) get a red X later. */
const Cross: React.FC<{ m: M; p: Pt; start: number; halfAt: number }> = ({ m, p, start, halfAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const half = halfAt < INF;
  const x = X(m, p[0]), y = Y(m, p[1]);
  return (
    <g>
      <circle cx={x} cy={y} r={12 * Math.min(1.1, pop(f, start))} fill={AMB} stroke="#fff" strokeWidth={2} />
      {half && f >= halfAt && (
        <g stroke={RED} strokeWidth={7} strokeLinecap="round" transform={`translate(${x} ${y}) scale(${Math.min(1.1, pop(f, halfAt))})`}>
          <line x1={-17} y1={-17} x2={17} y2={17} />
          <line x1={17} y1={-17} x2={-17} y2={17} />
        </g>
      )}
    </g>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ q: number; three: number }> = ({ q, three }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1060, top: 170, width: 820, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, q, 10) }}>
      How many dots <b style={{ color: GRN }}>P</b> make triangle <Pt3>AB</Pt3><b style={{ color: GRN }}>P</b> with area <span style={{ opacity: ease(f, three, 8), fontWeight: 900 }}>3</span>?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const colT = wf(scene, 0, 'column');
  const [three, one] = sq(scene, 1, 'three one', 'b is');
  return (
    <>
      <Lyr>
        <SDots m={M1} />
        <SPeg m={M1} p={VA} start={colT} color={VIO} label="A" r={14} dx={-34} dy={-22} />
        <STxt x={X(M1, 0)} y={Y(M1, 6) - 24} start={colT} color={GREY} size={48}>column 1</STxt>
        <SPeg m={M1} p={VB} start={wf(scene, 1, 'b')} color={VIO} label="B" r={14} dx={34} dy={-22} />
        <SSeg m={M1} a={VA} b={VB} start={wf(scene, 1, 'b') + 6} color={VIO} w={8} />
        <SSeg m={M1} a={VA} b={[3, 1]} start={three} color={AMB} head />
        <SSeg m={M1} a={[3, 1]} b={VB} start={one} color={AMB} head />
        <STxt x={X(M1, 1.5)} y={Y(M1, 1) + 74} start={three + 6} color={AMB}>3 across</STxt>
        <STxt x={X(M1, 3) + 24} y={Y(M1, 1.5) + 18} start={one + 6} color={AMB} anchor="start">1 up</STxt>
      </Lyr>
      <VCard q={wf(scene, 1, 'how')} three={wf(scene, 1, 'three', 0, 0, 1)} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Board m={M1} A={VA} B={VB} />
    <VCard q={0} three={0} />
    <CD scene={scene} x={1470} y={640} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const sa = wf(scene, 0, 'straight');
  const stops: Stop[] = [[0, 2, sa], [0, 3, wf(scene, 1, 'two', 0, 0, 1)]];
  const [across3, up1] = sq(scene, 2, 'three one', 'step');
  const [across3b, up1b] = sq(scene, 3, 'three one', 'step');
  const end = lineEnd(scene, 5);
  return (
    <>
      <Board m={M1} A={VA} B={VB} />
      <Lyr>
        <SSeg m={M1} a={VA} b={[0, 5]} start={sa - 6} color={GREY} w={4} dash="10 12" op={0.6} />
        <Hop m={M1} stops={stops} tri={{ a: VA, b: VB, start: wf(scene, 1, 'two', 0, 0, 1) }} />
        <SSeg m={M1} a={[0, 2]} b={VB} start={wf(scene, 0, 'b is')} end={L2} color={AMB} w={6} dash="12 10" head dur={20} />
        <STxt x={X(M1, 2) + 60} y={Y(M1, 2) - 22} start={wf(scene, 0, 'height')} end={L2} anchor="end" color={AMB}>height</STxt>
        <STxt x={X(M1, 2) + 78} y={Y(M1, 2) - 22} start={wf(scene, 0, 'three', 0, 0, 1)} end={L2} anchor="start" color={AMB}>3</STxt>
        {/* top rail through (0,3) */}
        <SSeg m={M1} a={[-0.3, 2.9]} b={[6.4, 5.133]} start={wf(scene, 2, 'top')} color={GRN} w={7} op={0.85} dur={24} />
        <SSeg m={M1} a={[0, 3]} b={[3, 3]} start={across3} end={L4} color={AMB} head />
        <SSeg m={M1} a={[3, 3]} b={[3, 4]} start={up1} end={L4} color={AMB} head />
        <SSeg m={M1} a={[3, 4]} b={[6, 4]} start={across3 + 10} end={L4} color={AMB} head />
        <SSeg m={M1} a={[6, 4]} b={[6, 5]} start={up1 + 10} end={L4} color={AMB} head />
        {([[0, 3], [3, 4], [6, 5]] as Pt[]).map((p, i) => <SRing key={i} m={M1} p={p} start={wf(scene, 2, 'dots') + i * 5} color={OK} r={26} />)}
        {/* bottom rail through (3,0) */}
        <SSeg m={M1} a={[2.4, -0.2]} b={[6.4, 1.133]} start={wf(scene, 3, 'bottom')} color={GRN} w={7} op={0.85} dur={24} />
        <SSeg m={M1} a={[3, 0]} b={[6, 0]} start={across3b} end={L5} color={AMB} head />
        <SSeg m={M1} a={[6, 0]} b={[6, 1]} start={up1b} end={L5} color={AMB} head />
        <SRing m={M1} p={[3, 0]} start={wf(scene, 3, 'dots')} color={OK} r={26} />
        <SRing m={M1} p={[6, 1]} start={wf(scene, 3, 'dots') + 5} color={OK} r={26} />
        <PulseRing m={M1} p={[3, 0]} start={wf(scene, 5, 'five')} />
        <PulseRing m={M1} p={[6, 1]} start={wf(scene, 5, 'five')} />
      </Lyr>
      <EqSplit x={1060} y={230} end={L3} parts={[[T`\dfrac{1}{2}`, wf(scene, 1, 'one')], [T`\times \text{base}`, wf(scene, 1, 'times')], [T`\times 3`, wf(scene, 1, 'three')], [T`= 3`, wf(scene, 1, 'three', 0, 0, 1)]]} size={64} />
      <EqSplit x={1060} y={430} end={L3} parts={[[T`\text{base} =`, wf(scene, 1, 'the base', 1)], [T`2`, wf(scene, 1, 'two')]]} size={64} lastColor={GRN} />
      <EqSplit x={1060} y={230} end={L4} parts={[[<span key="a">3 across,</span>, across3], [<span key="b">1 up</span>, up1]]} size={72} />
      <EqSplit x={1060} y={230} parts={[[<span key="a">3 across,</span>, across3b], [<span key="b">1 up</span>, up1b]]} size={72} end={L5} />
      <Chip x={1100} y={380} start={wf(scene, 2, 'three', 0, 0, 1)} color={OK}>top: 3</Chip>
      <Chip x={1100} y={470} start={wf(scene, 3, 'two', 0, 0, 1)} color={OK}>bottom: 2</Chip>
      <EqSplit x={1060} y={600} parts={[[T`3`, wf(scene, 4, 'three')], [T`+ 2`, wf(scene, 4, 'plus', 0, 4)], [T`= 5`, wf(scene, 5, 'five')]]} size={80} lastColor={OK} />
      <Confetti x={1700} y={420} start={end} seed={7} />
      <Badge x={1700} y={420} value="5" start={wf(scene, 5, 'five')} />
      <Chime start={end} />
    </>
  );
};
const PulseRing: React.FC<{ m: M; p: Pt; start: number }> = ({ m, p, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const t = ((f - start) % 30) / 30;
  return <circle cx={X(m, p[0])} cy={Y(m, p[1])} r={26 + t * 26} fill="none" stroke={OK} strokeWidth={6} opacity={1 - t} />;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const par = wf(scene, 0, 'two parallel');
  const stops: Stop[] = [[1, 4, par], [3, 5, par + 30], [5, 6, par + 60], [3, 5, par + 95], [1, 4, par + 130], [3, 5, par + 165], [5, 6, par + 200], [3, 5, par + 235], [1, 4, par + 270]];
  const cnt = sq(scene, 1, 'count', 'then');
  const c0 = cnt[0];
  const endL = at(scene, 2);
  const eachBot = wf(scene, 1, 'each', 0, 0, 1);
  return (
    <>
      <Board m={M1} />
      <Lyr>
        <SSeg m={M1} a={TOP[0]} b={TOP[1]} start={par} color={GRN} w={9} dur={20} />
        <SSeg m={M1} a={BOT[0]} b={BOT[1]} start={par + 8} color={GRN} w={9} dur={20} />
        <Hop m={M1} stops={stops} tri={{ a: PA, b: PB, start: par }} />
        {([[1, 4], [3, 5], [5, 6]] as Pt[]).map((p, i) => <SRing key={i} m={M1} p={p} start={c0 + i * 9} color={OK} r={26} />)}
        <SRing m={M1} p={[5, 0]} start={eachBot} color={OK} r={26} />
        {([[1, 4], [3, 5], [5, 6]] as Pt[]).map((p, i) => <Tick key={i} x={X(M1, p[0]) + 40} y={Y(M1, p[1]) + 52} start={c0 + i * 9} n={i + 1} />)}
        <Tick x={X(M1, 5) + 64} y={Y(M1, 0) - 30} start={eachBot} n={1} />
      </Lyr>
      <Label x={1060} y={230} start={wf(scene, 0, 'a fixed', 1)} end={endL} size={64} weight={900} w={820}>Fixed base + fixed area</Label>
      <Label x={1060} y={320} start={wf(scene, 0, 'two parallel')} end={endL} size={64} weight={900} color={GRN} w={820}>→ two parallel rails</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy pegging!" />
    </>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; n: number }> = ({ x, y, start, n }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1.1, pop(f, start))})`}>
      <circle r={28} fill="#fff" stroke={OK} strokeWidth={6} />
      <text y={17} fontSize={48} fontWeight={900} fill={OK} textAnchor="middle">{n}</text>
    </g>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-find': Find,
  'sol1-slide': Slide,
  'sol1-other': Other,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the pegboard, band AB and a floating "P ?" peg. No answer, no rails.
export const Thumb: React.FC = () => {
  const m = { ox: 60, oy: 520, s: 0.62 };
  const px = 560, py = 80;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Pegs', <span key="w" style={{ color: RED }}>Work?</span>]}>
      <svg width={640} height={620} viewBox="0 0 640 620">
        <SDotsStatic m={m} />
        <line x1={X(m, 1)} y1={Y(m, 1)} x2={px} y2={py} stroke={VIO} strokeWidth={8} strokeDasharray="16 12" strokeLinecap="round" />
        <line x1={X(m, 5)} y1={Y(m, 3)} x2={px} y2={py} stroke={VIO} strokeWidth={8} strokeDasharray="16 12" strokeLinecap="round" />
        <line x1={X(m, 1)} y1={Y(m, 1)} x2={X(m, 5)} y2={Y(m, 3)} stroke={VIO} strokeWidth={13} strokeLinecap="round" />
        <circle cx={X(m, 1)} cy={Y(m, 1)} r={19} fill={VIO} stroke="#fff" strokeWidth={4} />
        <circle cx={X(m, 5)} cy={Y(m, 3)} r={19} fill={VIO} stroke="#fff" strokeWidth={4} />
        <text x={X(m, 1) - 38} y={Y(m, 1) - 18} fontSize={64} fontWeight={900} fill={VIO} textAnchor="middle" {...HALO}>A</text>
        <text x={X(m, 5) + 40} y={Y(m, 3) + 40} fontSize={64} fontWeight={900} fill={VIO} textAnchor="middle" {...HALO}>B</text>
        <circle cx={px} cy={py} r={66} fill={GRN} stroke="#fff" strokeWidth={6} />
        <text x={px} y={py + 22} fontSize={64} fontWeight={900} fill="#fff" textAnchor="middle">P ?</text>
        <g transform="translate(440 560) rotate(-4)">
          <rect x={-150} y={-44} width={300} height={88} rx={44} fill={AMB} />
          <text y={22} fontSize={60} fontWeight={900} fill="#fff" textAnchor="middle">Area = 6</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};
const SDotsStatic: React.FC<{ m: M }> = ({ m }) => (
  <g>{range(7).flatMap((i) => range(7).map((j) => <circle key={`${i}-${j}`} cx={X(m, i)} cy={Y(m, j)} r={9} fill="#333" opacity={0.7} />))}</g>
);

export type { Scene };
