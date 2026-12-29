import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-four-square-on-diamond';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` in line i (words.json, whisper-aligned). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let c = 0;
  for (const [t, f] of ws) {
    if (t === word && c++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
type P = [number, number];
type M = (x: number, y: number) => P;
const mp = (ox: number, oy: number, s: number): M => (x, y) => [ox + s * x, oy - s * y];
const MAIN = mp(160, 820, 84); // main figure, dots 0..8
const VAR = mp(200, 818, 55); // variant figure, dots 0..12
const TILT: P[] = [[4, 0], [8, 4], [4, 8], [0, 4]];
const FLAT: P[] = [[3, 3], [7, 3], [7, 7], [3, 7]];
const SHADE: P[] = [[3, 3], [7, 3], [7, 5], [5, 7], [3, 7]];
const OUT: P[] = [[7, 5], [7, 7], [5, 7]];
const VTILT: P[] = [[6, 0], [12, 6], [6, 12], [0, 6]];
const VFLAT: P[] = [[5, 5], [11, 5], [11, 11], [5, 11]];
const VSHADE: P[] = [[5, 5], [11, 5], [11, 7], [7, 11], [5, 11]];
const VOUT: P[] = [[11, 7], [11, 11], [7, 11]];
const rect = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

const clampf = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const bump = (f: number, at0: number, d = 28) => Math.sin(Math.PI * clampf((f - at0) / d, 0, 1));
const vis = (f: number, s: number, e: number, d = 10) => ease(f, s, d) * (1 - ease(f, e - 8, 8));

// ---------- svg primitives (everything in one full-frame svg per scene) ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

const Poly: React.FC<{ m: M; pts: P[]; fill?: string; fo?: number; stroke?: string; sw?: number; dash?: string; start?: number; end?: number; op?: number; clip?: string }> = ({
  m, pts, fill, fo = 0.35, stroke, sw = 4, dash, start = 0, end = INF, op = 1, clip,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pts.map((p) => m(p[0], p[1]).join(',')).join(' ');
  return <polygon points={s} fill={fill ?? 'none'} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" opacity={vis(f, start, end) * op} clipPath={clip} />;
};

const Ln: React.FC<{ m: M; a: P; b: P; color?: string; sw?: number; dash?: string; start: number; end?: number; dur?: number; arrow?: boolean; op?: number }> = ({
  m, a, b, color = INK, sw = 6, dash, start, end = INF, dur = 14, arrow = false, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const [x1, y1] = m(a[0], a[1]);
  const [x2, y2] = m(b[0], b[1]);
  const x = x1 + (x2 - x1) * p;
  const y = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hd = 22;
  return (
    <g opacity={(1 - ease(f, end - 8, 8)) * op}>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={color} strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round" />
      {arrow && p > 0.98 && (
        <polygon points={`${x2},${y2} ${x2 - hd * Math.cos(ang - 0.45)},${y2 - hd * Math.sin(ang - 0.45)} ${x2 - hd * Math.cos(ang + 0.45)},${y2 - hd * Math.sin(ang + 0.45)}`} fill={color} />
      )}
    </g>
  );
};

const Dot: React.FC<{ m: M; p: P; color?: string; r?: number; start: number; end?: number }> = ({ m, p, color = INK, r = 13, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = m(p[0], p[1]);
  return <circle cx={x} cy={y} r={r * Math.min(1.15, pop(f, start))} fill={color} stroke="#fff" strokeWidth={4} opacity={vis(f, start, end, 6)} />;
};

const Ring: React.FC<{ m: M; p: P; color?: string; r?: number; start: number; end?: number }> = ({ m, p, color = AMB, r = 30, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = m(p[0], p[1]);
  const k = 1 + 0.25 * Math.sin((f - start) / 5) * ease(f, start, 6);
  return <circle cx={x} cy={y} r={r * k * Math.min(1.1, pop(f, start))} fill="none" stroke={color} strokeWidth={8} opacity={vis(f, start, end, 6)} />;
};

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = INK, anchor = 'start', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={800} fill={color} textAnchor={anchor} opacity={vis(f, start, end)} stroke={C.bg} strokeWidth={10} strokeLinejoin="round" paintOrder="stroke">
      {children}
    </text>
  );
};
/** Text anchored at a world point plus a pixel offset. */
const Tw: React.FC<{ m: M; p: P; dx?: number; dy?: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({
  m, p, dx = 0, dy = 0, ...rest
}) => {
  const [x, y] = m(p[0], p[1]);
  return <Tx x={x + dx} y={y + dy} {...rest} />;
};

/** Right-angle mark at world point c between unit directions u and v (world coordinates), `len` in world units. */
const RA: React.FC<{ m: M; c: P; u: P; v: P; len: number; color?: string; start: number; end?: number }> = ({ m, c, u, v, len, color = INK, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = (a: number, b: number): P => m(c[0] + len * (a * u[0] + b * v[0]), c[1] + len * (a * u[1] + b * v[1]));
  const p1 = q(1, 0), p2 = q(1, 1), p3 = q(0, 1);
  return <polyline points={`${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" opacity={vis(f, start, end, 8)} />;
};

// ---------- the figure ----------
const Fig: React.FC<{ m: M; variant?: boolean; shadeOp?: number; tiltOp?: number; flatOp?: number; hlS?: number; hlT?: number; pulse?: number; dots?: number; ok?: boolean; th?: number }> = ({
  m, variant = false, shadeOp = 1, tiltOp = 1, flatOp = 1, hlS = 0, hlT = 0, pulse = 0, dots = 0, ok = false, th = 1,
}) => {
  const n = variant ? 12 : 8;
  const pts = (a: P[]) => a.map((p) => m(p[0], p[1]).join(',')).join(' ');
  const tilt = pts(variant ? VTILT : TILT), flat = pts(variant ? VFLAT : FLAT), shade = pts(variant ? VSHADE : SHADE);
  return (
    <g>
      <polygon points={tilt} fill={VIO} fillOpacity={0.06 + 0.18 * hlT} opacity={tiltOp} />
      <polygon points={flat} fill={INK} fillOpacity={0.14 * hlS} opacity={flatOp} />
      <polygon points={shade} fill={ok ? OK : GRN} fillOpacity={(ok ? 0.55 : 0.35) + 0.35 * pulse} opacity={shadeOp} />
      {range((n + 1) * (n + 1)).map((k) => {
        const [x, y] = m(k % (n + 1), Math.floor(k / (n + 1)));
        return <circle key={k} cx={x} cy={y} r={(5 + 5 * dots) * th} fill={dots > 0.01 ? VIO : '#8d9ab3'} />;
      })}
      <polygon points={tilt} fill="none" stroke={VIO} strokeWidth={(5 + 5 * hlT) * th} strokeLinejoin="round" opacity={tiltOp} />
      <polygon points={flat} fill="none" stroke={INK} strokeWidth={(5 + 5 * hlS) * th} strokeLinejoin="round" opacity={flatOp} />
    </g>
  );
};

/** Green tick or red cross badge on a corner. */
const Tick: React.FC<{ m: M; p: P; start: number; end?: number; bad?: boolean }> = ({ m, p, start, end = INF, bad = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = m(p[0], p[1]);
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`} opacity={vis(f, start, end, 6)}>
      <circle r={25} fill={bad ? RED : OK} stroke="#fff" strokeWidth={4} />
      <path d={bad ? 'M-9,-9 L9,9 M-9,9 L9,-9' : 'M-11,1 L-3,9 L12,-8'} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

type Lab = { t: string; p: P; dx: number; dy: number; a: 'start' | 'end'; onRow?: boolean };
const LABS: Lab[] = [
  { t: '(6, 0)', p: [6, 0], dx: 44, dy: 14, a: 'start', onRow: true },
  { t: '(12, 6)', p: [12, 6], dx: 18, dy: 16, a: 'start' },
  { t: '(6, 12)', p: [6, 12], dx: 44, dy: 14, a: 'start', onRow: true },
  { t: '(0, 6)', p: [0, 6], dx: -18, dy: 16, a: 'end' },
  { t: '(5, 5)', p: [5, 5], dx: -20, dy: 45, a: 'end' },
  { t: '(11, 11)', p: [11, 11], dx: 46, dy: -4, a: 'start' },
];
const Labels: React.FC<{ starts: number[] }> = ({ starts }) => (
  <>
    {/* onRow: hide the 3 dots behind the label, or they show between its characters */}
    {LABS.map((l, i) => l.onRow && <Poly key={`d${i}`} m={VAR} pts={rect(6.8, l.p[1] - 0.15, 2.4, 0.3)} fill={C.bg} fo={1} start={starts[i]} />)}
    {LABS.map((l, i) => <Tw key={i} m={VAR} p={l.p} dx={l.dx} dy={l.dy} anchor={l.a} start={starts[i]}>{l.t}</Tw>)}
  </>
);

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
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
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = INK, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = RED }) => {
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
const NB: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const cardStyle = (x: number, y: number, w: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.3 });
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const [a = INF, b = INF, c = INF, d = INF] = m;
  return (
    <div style={{ ...cardStyle(x, y, w), ...fadeUp(f, 0, 8) }}>
      The dots are {mk(a, <NB>1 unit</NB>)} apart. A {mk(b, '4 by 4 square')} overlaps a {mk(c, 'tilted square')}. What is the area of the {mk(d, 'shaded region inside both')}?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; start?: number }> = ({ x, y, w, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ ...cardStyle(x, y, w), ...fadeUp(f, start, 10) }}>
      A tilted square has corners at <NB>(6, 0)</NB>, <NB>(12, 6)</NB>, <NB>(6, 12)</NB> and <NB>(0, 6)</NB>. A 6 by 6 flat square has opposite corners at <NB>(5, 5)</NB> and <NB>(11, 11)</NB>. What is the area of the region inside both?
    </div>
  );
};
const CH = ['12', '13', '14', '16', '18'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; okAt?: number }> = ({ x, y, pulses = [], okAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : bump(f, pulses[i], 26);
        const green = i === 2 && f >= okAt;
        const gp = green ? Math.min(1.1, pop(f, okAt)) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flat = wd(scene, 0, 'flat'), corner = wd(scene, 0, 'corner'), over = wd(scene, 0, 'overlaps');
  return (
    <>
      <Svg><Fig m={MAIN} hlS={bump(f, flat)} hlT={bump(f, corner)} pulse={bump(f, over)} /></Svg>
      <Chip x={960} y={250} start={flat} color={INK} soft size={56}>One sits flat</Chip>
      <Chip x={960} y={400} start={corner} color={VIO} soft size={56}>One stands on its corner</Chip>
      <Chip x={960} y={550} start={over} color={GRN} size={56}>How much overlaps?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dots = wd(scene, 1, 'dots'), four = wd(scene, 2, 'four'), sq = wd(scene, 2, 'square'), tilt = wd(scene, 2, 'tilted'), sh = wd(scene, 3, 'shaded');
  return (
    <>
      <Svg><Fig m={MAIN} dots={bump(f, dots, 50)} hlS={bump(f, sq, 34)} hlT={bump(f, tilt, 34)} pulse={bump(f, sh, 40)} /></Svg>
      <QCard x={900} y={130} w={980} m={[wd(scene, 1, 'one'), four, tilt, sh]} />
      <ChoiceRow x={900} y={500} pulses={['twelve', 'thirteen', 'fourteen', 'sixteen', 'eighteen'].map((w) => wd(scene, 4, w))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flat = wd(scene, 0, 'flat'), tilt = wd(scene, 0, 'tilted'), both = wd(scene, 0, 'both');
  const alone = wd(scene, 1, 'which');
  const d = 1 - 0.85 * ease(f, alone, 14);
  return (
    <>
      <Svg>
        <Fig m={MAIN} hlS={Math.max(bump(f, flat, 40), ease(f, alone, 14))} hlT={bump(f, tilt, 40)} pulse={Math.max(bump(f, both), bump(f, tilt + 40, 40))} shadeOp={d} tiltOp={d} />
        <Tw m={MAIN} p={[5, 5]} dy={50} size={150} anchor="middle" start={alone + 4}>?</Tw>
      </Svg>
      <QCard x={900} y={130} w={980} />
      <ChoiceRow x={900} y={480} />
      <Chip x={900} y={600} start={flat} color={INK} soft>in the flat square</Chip>
      <Chip x={900} y={710} start={tilt} color={VIO} soft>and in the tilted square</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig m={mp(90, 820, 60)} th={0.85} /></Svg>
    <QCard x={60} y={125} w={1800} />
    <ChoiceRow x={595} y={620} />
    <Countdown scene={scene} seconds={5} x={1655} y={600} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig m={mp(90, 830, 37)} variant th={0.75} /></Svg>
    <VCard x={60} y={125} w={1800} />
    <Chip x={700} y={540} start={4} color={GRN} size={56}>Your turn!</Chip>
    <Countdown scene={scene} seconds={5} x={1620} y={612} tick={TICK} />
  </>
);

// ---------- solution 1: the four corners ----------
const Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MAIN;
  const t1 = wd(scene, 1, 'inside'), br = wd(scene, 2, 'right'), tl = wd(scene, 2, 'left'), edge = wd(scene, 2, 'edges');
  const btw = wd(scene, 3, 'between'), out = wd(scene, 4, 'outside'), poke = wd(scene, 4, 'pokes');
  const c0 = wd(scene, 0, 'four');
  return (
    <>
      <Svg>
        <Fig m={m} />
        <Poly m={m} pts={[[3, 3], [7, 3], [3, 7]]} fill={OK} fo={0.45} start={btw} end={at(scene, 4)} />
        <Poly m={m} pts={OUT} fill={RED} fo={0.3 + 0.25 * bump(f, poke, 40)} start={out} />
        <Ln m={m} a={[4, 0]} b={[8, 4]} color={AMB} sw={10} start={wd(scene, 2, 'exactly')} end={at(scene, 3)} />
        <Ln m={m} a={[0, 4]} b={[4, 8]} color={AMB} sw={10} start={wd(scene, 2, 'exactly')} end={at(scene, 3)} />
        {FLAT.map((p, i) => <Ring key={i} m={m} p={p} start={c0 + i * 10} end={at(scene, 1)} />)}
        <Ring m={m} p={[3, 3]} start={wd(scene, 1, 'bottom')} end={t1} />
        <Ring m={m} p={[7, 3]} start={br} end={edge} />
        <Ring m={m} p={[3, 7]} start={tl} end={edge} />
        <Ring m={m} p={[7, 7]} color={RED} r={42} start={wd(scene, 4, 'top')} />
        <Tick m={m} p={[3, 3]} start={t1} />
        <Tick m={m} p={[7, 3]} start={edge} />
        <Tick m={m} p={[3, 7]} start={edge + 5} />
        <Tick m={m} p={[7, 7]} bad start={out} />
      </Svg>
      <Label x={960} y={150} start={c0} size={60} color={VIO}>Check all 4 corners</Label>
      <Label x={960} y={270} start={t1}>bottom left: inside <span style={{ color: OK }}>✓</span></Label>
      <Label x={960} y={370} start={edge}>bottom right: on the edge <span style={{ color: OK }}>✓</span></Label>
      <Label x={960} y={470} start={edge + 5}>top left: on the edge <span style={{ color: OK }}>✓</span></Label>
      <Label x={960} y={570} start={out} color={RED}>top right: outside ✗</Label>
    </>
  );
};

// ---------- solution 1: the piece that sticks out ----------
const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, 4, 26);
  const m = mp(160 - 672 * z, 820 + 672 * z, 84 + 84 * z); // zoom: (4, 4) ends at (160, 820), 168 px per unit
  const left = wd(scene, 0, 'left'), up = wd(scene, 0, 'up'), dd = wd(scene, 0, 'dot');
  const b2 = wd(scene, 1, 'two'), l2 = wd(scene, 1, 'two', 1);
  const tri = wd(scene, 2, 'triangle'), ra = wd(scene, 2, 'right');
  const four = wd(scene, 3, 'four'), half = wd(scene, 3, 'half'), two = wd(scene, 3, 'two', 2);
  const e = at(scene, 2);
  return (
    <>
      <Svg>
        <defs><clipPath id="cut-view"><rect x={125} y={128} width={750} height={712} /></clipPath></defs>
        <g clipPath="url(#cut-view)">
          <Fig m={m} />
          <Poly m={m} pts={OUT} fill={RED} fo={0.3} start={0} />
          <Poly m={m} pts={OUT} fill={RED} fo={0.25} start={tri} />
          <Poly m={m} pts={rect(5, 5, 2, 2)} stroke={AMB} sw={8} dash="16 12" start={four} />
          <Ln m={m} a={[8, 4]} b={[4, 8]} color={AMB} sw={11} start={wd(scene, 0, 'edge')} end={at(scene, 1)} />
          <Ln m={m} a={[7, 5]} b={[6, 5]} color={INK} start={left} end={e} arrow />
          <Ln m={m} a={[6, 5]} b={[6, 6]} color={INK} start={up} end={e} arrow />
          <Ln m={m} a={[6, 6]} b={[5, 6]} color={INK} start={dd} end={e} arrow />
          <Ln m={m} a={[5, 6]} b={[5, 7]} color={INK} start={dd + 12} end={e} arrow />
          <Tw m={m} p={[6.5, 5]} dy={48} anchor="middle" start={left} end={e}>1</Tw>
          <Tw m={m} p={[6, 5.5]} dx={-20} dy={16} anchor="end" start={up} end={e}>1</Tw>
          <Tw m={m} p={[5.5, 6]} dy={48} anchor="middle" start={dd} end={e}>1</Tw>
          <Tw m={m} p={[5, 6.5]} dx={-20} dy={16} anchor="end" start={dd + 12} end={e}>1</Tw>
          <Ln m={m} a={[7, 7]} b={[7, 5]} color={RED} sw={10} start={b2} />
          <Ln m={m} a={[7, 7]} b={[5, 7]} color={RED} sw={10} start={l2} />
          <Tw m={m} p={[7, 6]} dx={28} dy={20} size={64} color={RED} start={b2}>2</Tw>
          <Tw m={m} p={[6, 7]} dy={-24} size={64} color={RED} anchor="middle" start={l2}>2</Tw>
          <Dot m={m} p={[7, 5]} color={RED} start={wd(scene, 1, 'crosses')} />
          <Dot m={m} p={[5, 7]} color={RED} start={wd(scene, 1, 'top')} />
          <RA m={m} c={[7, 7]} u={[-1, 0]} v={[0, -1]} len={0.28} start={ra} />
        </g>
      </Svg>
      <Label x={960} y={150} start={left}>1 left for every 1 up</Label>
      <Label x={960} y={250} start={b2}>2 below the corner</Label>
      <Label x={960} y={340} start={l2}>2 left of the corner</Label>
      <EqSplit x={960} y={460} size={72} parts={[[T`2 \times 2 =`, wd(scene, 3, 'two')], [T`4`, four]]} />
      <EqSplit x={960} y={570} size={72} lastColor={RED} parts={[[T`4 \div 2 =`, half], [T`2`, two]]} />
      <Label x={960} y={700} start={two + 4} color={RED}>2 square units outside</Label>
    </>
  );
};

// ---------- solution 1: subtract ----------
const AreaS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MAIN;
  const whole = wd(scene, 0, 'whole'), away = wd(scene, 1, 'away');
  const done = wd(scene, 2, 'fourteen'), end = lineEnd(scene, 2);
  return (
    <>
      <Svg>
        <Fig m={m} hlS={bump(f, whole, 50)} ok={f >= done} pulse={bump(f, done)} />
        <Poly m={m} pts={OUT} fill={RED} fo={0.5} start={0} end={away + 18} />
        <Poly m={m} pts={OUT} stroke={RED} sw={5} dash="12 10" start={away} />
      </Svg>
      <EqSplit x={960} y={200} size={80} parts={[[T`4 \times 4 =`, wd(scene, 0, 'four')], [T`16`, wd(scene, 0, 'sixteen')]]} />
      <EqSplit x={960} y={350} size={80} lastColor={OK} parts={[[T`16 - 2 =`, wd(scene, 1, 'two')], [T`14`, done]]} />
      <ChoiceRow x={940} y={560} okAt={done} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: build it up ----------
const Piece: React.FC<{ pts: P[]; color: string; start: number }> = ({ pts, color, start }) => {
  const f = useCurrentFrame();
  const d = 3 * (1 - ease(f, start, 22));
  return <Poly m={MAIN} pts={pts.map(([x, y]): P => [x + d, y])} fill={color} fo={0.5} stroke={color} sw={4} start={start} />;
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MAIN;
  const p1 = wd(scene, 1, 'rectangle'), p2 = at(scene, 2), p3 = wd(scene, 3, 'half');
  const e8 = wd(scene, 1, 'eight'), e4 = wd(scene, 2, 'four'), e2 = wd(scene, 3, 'two', 2);
  const sum = wd(scene, 4, 'eight'), done = wd(scene, 4, 'fourteen');
  const split = wd(scene, 5, 'splits');
  return (
    <>
      <Svg>
        <Fig m={m} shadeOp={1 - 0.7 * ease(f, p1 - 14, 14)} pulse={bump(f, wd(scene, 0, 'shaded'))} />
        <Piece pts={rect(3, 3, 4, 2)} color={GRN} start={p1} />
        <Piece pts={rect(3, 5, 2, 2)} color={VIO} start={p2} />
        <Piece pts={[[5, 5], [7, 5], [5, 7]]} color={AMB} start={p3} />
        <Poly m={m} pts={rect(5, 5, 2, 2)} stroke={AMB} sw={6} dash="14 10" start={p3 + 22} end={at(scene, 4)} />
        <Tw m={m} p={[5, 3]} dy={52} anchor="middle" start={wd(scene, 1, 'four')} end={wd(scene, 2, 'two')}>4</Tw>
        <Tw m={m} p={[7, 4]} dx={22} dy={16} start={wd(scene, 1, 'two')} end={wd(scene, 2, 'two')}>2</Tw>
        <Tw m={m} p={[5, 4]} dy={22} size={64} anchor="middle" start={e8}>8</Tw>
        <Tw m={m} p={[4, 6]} dy={22} size={64} anchor="middle" start={e4}>4</Tw>
        <Tw m={m} p={[5.6, 5.6]} dy={22} size={60} anchor="middle" start={e2}>2</Tw>
        <Ln m={m} a={[3, 5]} b={[7, 5]} color={INK} sw={9} start={split} />
        <Ln m={m} a={[5, 5]} b={[5, 7]} color={INK} sw={9} start={split + 10} />
      </Svg>
      <EqSplit x={960} y={170} size={68} lastColor={GRN} parts={[[T`4 \times 2 =`, wd(scene, 1, 'four')], [T`8`, e8]]} />
      <EqSplit x={960} y={280} size={68} lastColor={VIO} parts={[[T`2 \times 2 =`, wd(scene, 2, 'two')], [T`4`, e4]]} />
      <EqSplit x={960} y={390} size={68} parts={[[T`4 \div 2 =`, wd(scene, 3, 'half')], [T`2`, e2]]} />
      <EqSplit x={960} y={530} size={80} lastColor={OK} parts={[[T`8 + 4 + 2 =`, sum], [T`14`, done]]} />
      <Chip x={960} y={680} start={split} color={VIO} soft>splits nicely along the dots</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MAIN;
  const L = (i: number) => wd(scene, i, 'what'); // each trap stays up into the next line, so its last label can be read
  const hdr = (txt: string, s: number, e: number, strike: number) => (
    <>
      <Chip x={1000} y={170} start={s} end={e} color={RED} soft size={56}>{txt}</Chip>
      <Strike x={1000} y={220} w={218} start={strike} end={e} />
    </>
  );
  const att = wd(scene, 0, 'corner'), two = wd(scene, 1, 'two'), but = wd(scene, 1, 'but');
  const full = wd(scene, 2, 'full'), three = wd(scene, 3, 'three');
  const h = wd(scene, 4, 'half'), one = wd(scene, 4, 'one'), halves = wd(scene, 4, 'halves');
  const add = wd(scene, 5, 'added');
  const [cx, cy] = m(6.4, 3.6);
  return (
    <>
      <Svg>
        <Fig m={m} hlS={Math.max(bump(f, wd(scene, 0, 'whole'), 50), bump(f, wd(scene, 5, 'flat'), 50))} pulse={bump(f, wd(scene, 5, 'overlap'), 40)} />
        {/* D: the outside corner is still there */}
        <Poly m={m} pts={OUT} fill={RED} fo={0.5} start={att} end={full} />
        {/* A: a second triangle that isn't there */}
        <Poly m={m} pts={[[5, 3], [7, 3], [7, 5]]} fill={RED} fo={0.5} start={two} end={L(2)} />
        {f >= but && f < L(2) && <path d={`M${cx - 45},${cy - 45} l90,90 m0,-90 l-90,90`} stroke={INK} strokeWidth={12} strokeLinecap="round" opacity={vis(f, but, L(2))} />}
        {/* A again: the full 2 by 2 corner */}
        <Poly m={m} pts={rect(5, 5, 2, 2)} fill={RED} fo={0.5} stroke={RED} sw={6} start={full} end={L(3)} />
        {/* B: three small squares */}
        {([[6, 6], [5, 6], [6, 5]] as P[]).map(([x, y], i) => <Poly key={i} m={m} pts={rect(x, y, 1, 1)} fill={RED} fo={0.25} stroke={RED} sw={6} start={three + i * 6} end={L(5)} />)}
        <Tw m={m} p={[6.5, 6.5]} dy={18} anchor="middle" start={one} end={L(5)}>1</Tw>
        <Tw m={m} p={[5.5, 6.5]} dy={18} size={56} anchor="middle" start={h} end={L(5)}>½</Tw>
        <Tw m={m} p={[6.5, 5.5]} dy={18} size={56} anchor="middle" start={h + 5} end={L(5)}>½</Tw>
        {/* E: added */}
        <Poly m={m} pts={OUT} fill={RED} fo={0.5} start={add} />
      </Svg>
      <Card x={960} y={140} w={900} h={580} />
      {hdr('D · 16', wd(scene, 0, 'sixteen'), L(1), att)}
      {hdr('A · 12', L(1), L(3), but)}
      {hdr('B · 13', L(3), L(5), wd(scene, 4, 'but'))}
      {hdr('E · 18', L(5), INF, wd(scene, 5, 'bigger'))}
      <Label x={1000} y={330} start={wd(scene, 0, 'whole')} end={L(1)}>the whole flat square</Label>
      <Label x={1000} y={450} start={att} end={L(1)} color={RED}>corner still attached</Label>
      <Eq x={1000} y={330} start={two} end={L(2)} tex={T`16 - 2 - 2 = 12`} size={72} />
      <Label x={1000} y={450} start={wd(scene, 1, 'one')} end={L(2)} color={RED}>only 1 corner pokes out</Label>
      <Eq x={1000} y={330} start={full} end={L(3)} tex={T`16 - 4 = 12`} size={72} />
      <Label x={1000} y={450} start={wd(scene, 2, 'forgot')} end={L(3)} color={RED}>forgot to take half</Label>
      <Eq x={1000} y={330} start={three} end={L(5)} tex={T`16 - 3 = 13`} size={72} />
      <EqSplit x={1000} y={440} end={L(5)} size={64} parts={[[T`1`, one], [T`+\; \dfrac{1}{2} + \dfrac{1}{2}`, halves], [T`= 2`, wd(scene, 4, 'two', 2)]]} />
      <Label x={1000} y={620} start={wd(scene, 4, 'two', 2, 6)} end={L(5)} color={RED}>2 outside, not 3</Label>
      <Eq x={1000} y={330} start={add} tex={T`16 + 2 = 18`} size={72} />
      <Label x={1000} y={450} start={wd(scene, 5, 'bigger')} color={RED}>bigger than the flat square!</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ask = at(scene, 2), flat = wd(scene, 1, 'flat'), tilt = wd(scene, 0, 'tilted');
  const starts = [wd(scene, 0, 'six'), wd(scene, 0, 'twelve'), wd(scene, 0, 'six', 2), wd(scene, 0, 'zero', 1), wd(scene, 1, 'five'), wd(scene, 1, 'eleven')];
  return (
    <>
      <Svg>
        <Fig m={VAR} variant tiltOp={ease(f, tilt, 12)} flatOp={ease(f, flat, 12)} shadeOp={ease(f, ask, 12)} pulse={bump(f, ask + 10, 40)} />
        <Labels starts={starts} />
      </Svg>
      <Chip x={1090} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={1080} y={250} w={800} start={ask} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = VAR;
  const ins = wd(scene, 0, 'inside'), land = wd(scene, 0, 'land'), out = wd(scene, 0, 'pokes');
  const b4 = wd(scene, 1, 'four'), l4 = wd(scene, 1, 'four', 1);
  const done = wd(scene, 3, 'twenty-eight'), end = lineEnd(scene, 3);
  return (
    <>
      <Svg>
        <Fig m={m} variant ok={f >= done} pulse={bump(f, done)} />
        <Poly m={m} pts={VOUT} fill={RED} fo={0.45} start={out} />
        <Labels starts={LABS.map((_, i) => (i === 2 ? INF : 0))} />
        <Ln m={m} a={[11, 11]} b={[11, 7]} color={RED} sw={9} start={b4} />
        <Ln m={m} a={[11, 11]} b={[7, 11]} color={RED} sw={9} start={l4} />
        <Tw m={m} p={[11, 9]} dx={26} dy={18} size={60} color={RED} start={b4}>4</Tw>
        <Tw m={m} p={[9, 11]} dy={-20} size={60} color={RED} anchor="middle" start={l4}>4</Tw>
        <Dot m={m} p={[11, 7]} color={RED} start={wd(scene, 1, 'crosses')} />
        <Dot m={m} p={[7, 11]} color={RED} start={l4} />
        <Tick m={m} p={[5, 5]} start={ins} />
        <Tick m={m} p={[11, 5]} start={land} />
        <Tick m={m} p={[5, 11]} start={land + 6} />
        <Ring m={m} p={[11, 11]} color={RED} r={26} start={out} />
      </Svg>
      <EqSplit x={1090} y={230} size={72} lastColor={RED} parts={[[T`4 \times 4 \div 2 =`, wd(scene, 2, 'half')], [T`8`, wd(scene, 2, 'eight')]]} />
      <EqSplit x={1090} y={370} size={72} parts={[[T`6 \times 6 =`, wd(scene, 2, 'flat')], [T`36`, wd(scene, 2, 'thirty-six')]]} />
      <EqSplit x={1090} y={510} size={88} lastColor={OK} parts={[[T`36 - 8 =`, wd(scene, 2, 'thirty-six', 1)], [T`28`, done]]} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MAIN;
  const tri = wd(scene, 0, 'triangle'), sub = wd(scene, 0, 'subtract'), l2 = at(scene, 1), four = wd(scene, 1, 'four');
  const d = 0.8 * ease(f, sub, 26);
  return (
    <>
      <Svg>
        <Fig m={m} />
        <Poly m={m} pts={OUT.map(([x, y]): P => [x + d, y + d * 0.6])} fill={RED} fo={0.5} stroke={RED} sw={4} start={tri} end={l2} />
        <Tick m={m} p={[3, 3]} start={four} />
        <Tick m={m} p={[7, 3]} start={four + 8} />
        <Tick m={m} p={[3, 7]} start={four + 16} />
        <Tick m={m} p={[7, 7]} bad start={four + 24} />
      </Svg>
      <Label x={960} y={260} start={wd(scene, 0, 'find')} size={60} color={VIO}>1. Find the outside triangle</Label>
      <Label x={960} y={360} start={sub} size={60} color={VIO}>2. Subtract it</Label>
      <Label x={960} y={500} start={four} size={60} color={GRN}>Check all 4 corners!</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-corners': Corners,
  'sol1-cut': Cut,
  'sol1-area': AreaS,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): the figure, no lengths, no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Inside', <span key="b" style={{ color: RED }}>Both?</span>]}>
    <svg width={660} height={660}><Fig m={mp(18, 642, 78)} th={1.7} /></svg>
  </ThumbFrame>
);
