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

export const SLUG = '2026-12-21-square-on-tangent';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = '#333333';
const SQF = 'rgba(123, 97, 255, 0.18)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken token `tok` in line i (words.json, whisper-aligned). */
const w = (s: Scene, i: number, tok: string, nth = 0, off = 0) => {
  let n = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === tok) {
      if (n++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`token "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- text / layout building blocks (same family as the other builds) ----------
const Eq: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.86, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A label centred (or left/right aligned) on a point, optional pale pill so figure lines don't cross the text. */
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; pill?: boolean; align?: 'center' | 'left' | 'right'; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 900, pill = false, align = 'center', w: width, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width, transform: `translate(${tx}, -50%)`, whiteSpace: width ? 'normal' : 'nowrap', lineHeight: 1.2, textAlign: align, fontSize: size, fontWeight: weight, color,
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), background: pill ? 'rgba(246,247,251,0.94)' : undefined, padding: pill ? '0 12px' : undefined, borderRadius: pill ? 14 : undefined }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; dim?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 0, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - dim * ease(f, dimAt, 10));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- figure primitives (units: circle radius 5 = 5 units; y up) ----------
type Geo = { ox: number; oy: number; k: number };
type U = [number, number];
const px = (g: Geo, p: U): U => [g.ox + p[0] * g.k, g.oy - p[1] * g.k];
const G0: Geo = { ox: 0, oy: 0, k: 1 };
const pp = (X: number, Y: number): U => [X, -Y]; // pixel point for a G0 primitive
const pls = (f: number, ps: number[] = [], dur = 26) => Math.max(0, ...ps.map((p) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / dur)))));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);

const Circ: React.FC<{ g: Geo; r?: number }> = ({ g, r = 5 }) => <circle cx={g.ox} cy={g.oy} r={r * g.k} fill="none" stroke={INK} strokeWidth={4} />;

const Seg: React.FC<{ g: Geo; a: U; b: U; start?: number; end?: number; color?: string; w?: number; dash?: string; dur?: number; pulse?: number[]; op?: number }> = ({
  g, a, b, start = -99, end = INF, color = INK, w: sw = 6, dash, dur = 14, pulse, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const A = px(g, a), B = px(g, b);
  const p = ease(f, start, dur);
  const x2 = A[0] + (B[0] - A[0]) * p, y2 = A[1] + (B[1] - A[1]) * p;
  const pl = pls(f, pulse);
  const o = op * (1 - ease(f, end - 7, 7));
  return (
    <>
      {pl > 0.02 && <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={AMB} strokeWidth={sw + 16} strokeLinecap="round" opacity={0.5 * pl} />}
      <line x1={A[0]} y1={A[1]} x2={x2} y2={y2} stroke={color} strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round" opacity={o} />
    </>
  );
};

const Dt: React.FC<{ g: Geo; p: U; start?: number; end?: number; color?: string; r?: number; ring?: boolean }> = ({ g, p, start = -99, end = INF, color = INK, r = 9, ring = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = px(g, p);
  const s = Math.max(0, pop(f, start));
  return <circle cx={x} cy={y} r={r * s} fill={ring ? '#fff' : color} stroke={ring ? color : '#fff'} strokeWidth={ring ? 5 : 2} opacity={1 - ease(f, end - 7, 7)} />;
};
/** A ring that swells and fades on `ps` (corner / point flashes). */
const Flash: React.FC<{ g: Geo; p: U; ps: number[]; color?: string; r?: number }> = ({ g, p, ps, color = AMB, r = 14 }) => {
  const f = useCurrentFrame();
  const pl = pls(f, ps, 30);
  if (pl < 0.02) return null;
  const [x, y] = px(g, p);
  return <circle cx={x} cy={y} r={r * (1 + 1.2 * pl)} fill="none" stroke={color} strokeWidth={7} opacity={pl} />;
};

const Rc: React.FC<{ g: Geo; x0: number; y0: number; x1: number; y1: number; start?: number; end?: number; fill?: string; fillOp?: number; stroke?: string; w?: number; dash?: string; op?: number; pulse?: number[] }> = ({
  g, x0, y0, x1, y1, start = -99, end = INF, fill, fillOp = 0.18, stroke, w: sw = 5, dash, op = 1, pulse,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [ax, ay] = px(g, [x0, y1]);
  const pl = pls(f, pulse);
  return (
    <rect x={ax} y={ay} width={(x1 - x0) * g.k} height={(y1 - y0) * g.k} rx={2} fill={fill ?? 'none'} fillOpacity={fillOp + 0.3 * pl} stroke={stroke ?? 'none'} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round"
      opacity={op * ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />
  );
};

const Poly: React.FC<{ g: Geo; pts: U[]; start?: number; end?: number; fill: string; fillOp?: number; pulse?: number[] }> = ({ g, pts, start = -99, end = INF, fill, fillOp = 0.2, pulse }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pls(f, pulse);
  return <polygon points={pts.map((p) => px(g, p).join(',')).join(' ')} fill={fill} fillOpacity={(fillOp + 0.3 * pl) * ease(f, start, 10)} opacity={1 - ease(f, end - 7, 7)} />;
};

/** Right-angle mark at vertex v (units), arms along unit directions d1, d2 (y up). */
const Ra: React.FC<{ g: Geo; v: U; d1: U; d2: U; start?: number; end?: number; color?: string; s?: number }> = ({ g, v, d1, d2, start = -99, end = INF, color = INK, s = 24 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = px(g, v);
  const a: U = [x + d1[0] * s, y - d1[1] * s];
  const b: U = [x + (d1[0] + d2[0]) * s, y - (d1[1] + d2[1]) * s];
  const c: U = [x + d2[0] * s, y - d2[1] * s];
  return <polyline points={`${a.join(',')} ${b.join(',')} ${c.join(',')}`} fill="none" stroke={color} strokeWidth={4} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};

/** A short tick across a segment at unit point p (segment direction dir, y up). */
const Tk: React.FC<{ g: Geo; p: U; dir: U; start?: number; color?: string }> = ({ g, p, dir, start = -99, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x, y] = px(g, p);
  const nx = dir[1], ny = dir[0]; // perpendicular (screen: y flipped)
  return <line x1={x - nx * 14} y1={y - ny * 14} x2={x + nx * 14} y2={y + ny * 14} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={ease(f, start, 8)} />;
};

const TAN: [U, U] = [[-6.8, -5], [6.8, -5]];

// ---------- the question card and the choice row ----------
const CHOICES = ['25', '50', '64', '80', '100'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; width: number; sz?: number; start?: number; m?: { r?: number; tan?: number; bot?: number; cor?: number } }> = ({ x = 60, y = 150, width, sz = 48, start = 0, m = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      A circle has {mk(m.r ?? INF, <>radius <Tex tex="5" size={sz} /></>)}. A square has {mk(m.bot ?? INF, 'its bottom side on a line')} {mk(m.tan ?? INF, 'that touches the circle at one point')}, and {mk(m.cor ?? INF, 'its two top corners on the circle')}. What is the area of the shaded square?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; op?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', opacity: op, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap',
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** The problem figure: circle, tangent line, purple square, centre dot and ONE labelled radius up-left (112°). */
const Fig5: React.FC<{ g: Geo; sq?: number; rad?: number; lab?: number; linePulse?: number[]; cornerPulse?: number[]; labDx?: number }> = ({ g, sq = -99, rad = -99, lab = -99, linePulse, cornerPulse }) => {
  const tip: U = [-1.873, 4.636];
  const [mx, my] = px(g, [-0.94, 2.32]);
  return (
    <>
      <Svg>
        <Circ g={g} />
        <Rc g={g} x0={-4} y0={-5} x1={4} y1={3} start={sq} fill={VIO} fillOp={0.18} stroke={VIO} />
        <Seg g={g} a={TAN[0]} b={TAN[1]} color={INK} w={5} pulse={linePulse} />
        <Seg g={g} a={[0, 0]} b={tip} start={rad} color={GRN} w={6} />
        <Dt g={g} p={[0, 0]} color={INK} r={9} />
        <Flash g={g} p={[-4, 3]} ps={cornerPulse ?? []} />
        <Flash g={g} p={[4, 3]} ps={cornerPulse ?? []} />
      </Svg>
      <Tx x={mx - 36} y={my - 6} start={lab} color={GRN} size={56}>5</Tx>
    </>
  );
};

// ---------- intro ----------
const GB: Geo = { ox: 960, oy: 430, k: 50 };
const Intro: SceneComponent = ({ scene }) => {
  const q = w(scene, 0, 'area');
  return (
    <>
      <Fig5 g={GB} sq={q} rad={w(scene, 0, 'radius') - 4} lab={w(scene, 0, 'radius')} />
      <Tx x={960} y={560} start={q + 4} size={170} color={VIO}>?</Tx>
      <Chip x={1230} y={250} start={w(scene, 0, "tessa's")} color={VIO} soft size={52}>Tessa's square</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, 0, 26);
  const g: Geo = { ox: 960 + 490 * e, oy: 430 + 10 * e, k: 50 - 10 * e };
  const c0 = scene.lines[1].from;
  const tp = w(scene, 1, 'touches');
  return (
    <>
      <Fig5 g={g} sq={-99} rad={-99} lab={-99} linePulse={[tp, tp + 40]} cornerPulse={[w(scene, 2, 'top'), w(scene, 2, 'top') + 40]} />
      {/* the intro's tag and "?" fade away as the figure moves */}
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, 0, 14) }}>
        <Tx x={g.ox} y={g.oy + 130} start={-99} size={170} color={VIO}>?</Tx>
        <Chip x={1230} y={250} start={-99} color={VIO} soft size={52}>Tessa's square</Chip>
      </div>
      <QCard width={1130} start={c0} m={{ r: w(scene, 1, 'radius'), tan: tp, bot: w(scene, 2, 'bottom'), cor: w(scene, 2, 'corners') }} />
      <ChoiceRow x={60} y={600} start={c0 + 6} pulses={[w(scene, 3, 'twenty-five'), w(scene, 3, 'fifty'), w(scene, 3, 'sixty-four'), w(scene, 3, 'eighty'), w(scene, 3, 'one')]} />
    </>
  );
};

// ---------- asked ----------
const GA: Geo = { ox: 1500, oy: 640, k: 34 };
const Asked: SceneComponent = ({ scene }) => {
  const gz = w(scene, 1, 'grazes');
  return (
    <>
      <Fig5 g={GA} sq={-99} rad={-99} lab={-99} linePulse={[gz, w(scene, 1, 'tangent')]} />
      <QCard width={1800} sz={48} start={-99} />
      <ChoiceRow x={60} y={395} start={-99} />
      <Chip x={60} y={535} start={w(scene, 0, 'five')} color={GRN} soft size={56}>Know: radius = 5</Chip>
      <Chip x={60} y={640} start={w(scene, 0, 'need')} color={VIO} soft size={56}>Want: the square's side, then area</Chip>
      <Chip x={500} y={745} start={w(scene, 1, 'called')} color={AMB} soft size={48}>tangent: touches at one point</Chip>
      <Svg>
        <Seg g={G0} a={pp(1270, 765)} b={pp(1475, 803)} start={w(scene, 1, 'called') + 6} color={AMB} w={6} />
        <Seg g={G0} a={pp(1475, 803)} b={pp(1442, 775)} start={w(scene, 1, 'called') + 16} color={AMB} w={6} dur={6} />
        <Seg g={G0} a={pp(1475, 803)} b={pp(1432, 811)} start={w(scene, 1, 'called') + 16} color={AMB} w={6} dur={6} />
      </Svg>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig5 g={{ ox: 760, oy: 715, k: 21 }} sq={-99} rad={-99} lab={-99} />
    <QCard width={1240} sz={48} start={-99} y={160} />
    <ChoiceRow x={60} y={500} start={-99} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- the solution figure ----------
const GS: Geo = { ox: 520, oy: 420, k: 50 };
type ST = {
  O?: number; T?: number; OT?: number; rT?: number; five1?: number; mid1?: number; rQ?: number; tick?: number; mid2?: number;
  OP?: number; five2?: number; PQ?: number; shade?: number; shadeOp?: number;
  chord?: number; flashL?: number[]; flashR?: number[]; trPulse?: number[]; midPulse?: number[];
  dim?: [number, number];
};
const CEN: ST = { O: -99, T: -99, OT: -99, rT: -99, five1: -99, mid1: -99, rQ: -99, tick: -99, mid2: -99 };
const TRI: ST = { ...CEN, OP: -99, five2: -99, PQ: -99, shade: -99 };
const SolFig: React.FC<{ s: ST; chordEnd?: number }> = ({ s, chordEnd = INF }) => {
  const f = useCurrentFrame();
  const g = GS;
  const dimOp = s.dim ? 1 - 0.62 * (ease(f, s.dim[0], 8) - ease(f, s.dim[1], 8)) : 1;
  const I = INF;
  return (
    <>
      <Svg>
        <Circ g={g} />
        <Rc g={g} x0={-4} y0={-5} x1={4} y1={3} fill={VIO} fillOp={0.1 * dimOp} stroke={VIO} op={dimOp} />
        <Rc g={g} x0={-4} y0={-5} x1={0} y1={3} fill={VIO} fillOp={0} pulse={s.flashL} />
        <Rc g={g} x0={0} y0={-5} x1={4} y1={3} fill={VIO} fillOp={0} pulse={s.flashR} />
        <Seg g={g} a={TAN[0]} b={TAN[1]} color={INK} w={5} />
        <Poly g={g} pts={[[0, 0], [0, 3], [4, 3]]} start={s.shade ?? I} fill={GRN} fillOp={s.shadeOp ?? 0.22} pulse={s.trPulse} />
        <Seg g={g} a={[0, 0]} b={[0, -5]} start={s.OT ?? I} color={GRN} w={7} />
        <Seg g={g} a={[0, 0]} b={[4, 3]} start={s.OP ?? I} color={GRN} w={7} pulse={s.trPulse} />
        <Seg g={g} a={[0, 3]} b={[4, 3]} start={s.PQ ?? I} color={GRN} w={8} pulse={s.trPulse} />
        <Seg g={g} a={[-4, 3]} b={[4, 3]} start={s.chord ?? I} end={chordEnd} color={AMB} w={9} />
        <Seg g={g} a={[0, 0]} b={[0, 3]} start={s.mid1 ?? I} color={AMB} w={6} dash="14 10" pulse={s.midPulse} />
        <Seg g={g} a={[0, 0]} b={[0, -5]} start={s.mid2 ?? I} color={AMB} w={6} dash="14 10" pulse={s.midPulse} />
        <Ra g={g} v={[0, -5]} d1={[0, 1]} d2={[1, 0]} start={s.rT ?? I} color={INK} />
        <Ra g={g} v={[0, 3]} d1={[0, -1]} d2={[1, 0]} start={s.rQ ?? I} color={INK} />
        <Tk g={g} p={[-2, 3]} dir={[1, 0]} start={s.tick ?? I} color={AMB} />
        <Tk g={g} p={[2, 3]} dir={[1, 0]} start={s.tick ?? I} color={AMB} />
        <Dt g={g} p={[0, 0]} start={s.O ?? I} color={INK} r={10} />
        <Dt g={g} p={[0, -5]} start={s.T ?? I} color={INK} r={10} />
      </Svg>
      <Tx x={472} y={446} start={s.O ?? I} size={52}>O</Tx>
      <Tx x={520} y={728} start={s.T ?? I} size={52}>T</Tx>
      <Tx x={560} y={548} start={s.five1 ?? I} color={GRN} size={56} pill>5</Tx>
      <Tx x={520} y={218} start={s.chord ?? I} end={chordEnd} color={AMB} size={52} pill>chord</Tx>
      <Tx x={654} y={388} start={s.five2 ?? I} color={GRN} size={56} pill>5</Tx>
    </>
  );
};
const HALF = (t: number, end = INF) => <Tx x={620} y={222} start={t} end={end} size={48} color={GRN} pill>half the side</Tx>;
const UP = (t: number, end = INF) => <Tx x={405} y={318} start={t} end={end} size={48} color={GRN} pill>side − 5</Tx>;

// ---------- sol1-center ----------
const SolCenter: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const s: ST = {
    O: w(scene, 0, 'center'), T: w(scene, 0, 'point'),
    OT: w(scene, 1, 'radius'), rT: w(scene, 1, 'right'), five1: w(scene, 1, 'five'),
    chord: w(scene, 2, 'chord'), mid1: w(scene, 2, 'line'), rQ: w(scene, 2, 'right'), tick: w(scene, 2, 'cuts'),
    mid2: w(scene, 3, 'upright') + 4, flashL: [w(scene, 3, 'middle')], flashR: [w(scene, 3, 'square')],
  };
  const pm = w(scene, 2, 'chord');
  const chev = (y: number) => (
    <>
      <Seg g={GS} a={[-3.3, y + 0.35]} b={[-2.9, y]} start={pm} color={AMB} w={6} dur={6} />
      <Seg g={GS} a={[-2.9, y]} b={[-3.3, y - 0.35]} start={pm} color={AMB} w={6} dur={6} />
      <Seg g={GS} a={[-2.6, y + 0.35]} b={[-2.2, y]} start={pm + 3} color={AMB} w={6} dur={6} />
      <Seg g={GS} a={[-2.2, y]} b={[-2.6, y - 0.35]} start={pm + 3} color={AMB} w={6} dur={6} />
    </>
  );
  return (
    <>
      <SolFig s={s} chordEnd={L3} />
      <Svg>{chev(3.7)}{chev(-4.3)}</Svg>
    </>
  );
};

// ---------- sol1-triangle ----------
const SolTriangle: SceneComponent = ({ scene }) => {
  const s: ST = {
    ...CEN,
    OP: w(scene, 0, 'radius'), five2: w(scene, 0, 'five'),
    PQ: w(scene, 1, 'across'), shade: w(scene, 1, 'triangle') - 10,
    trPulse: [w(scene, 1, 'triangle')],
  };
  return (
    <>
      <SolFig s={s} />
      {HALF(w(scene, 2, 'half'))}
      {UP(w(scene, 3, 'five'))}
      <Svg>
        {/* bracket T->Q: "side" */}
        <Seg g={G0} a={pp(246, 670)} b={pp(246, 270)} start={w(scene, 3, 'side')} color={INK} w={5} />
        <Seg g={G0} a={pp(230, 670)} b={pp(262, 670)} start={w(scene, 3, 'side')} color={INK} w={5} dur={6} />
        <Seg g={G0} a={pp(230, 270)} b={pp(262, 270)} start={w(scene, 3, 'side')} color={INK} w={5} dur={6} />
      </Svg>
      <Tx x={160} y={470} start={w(scene, 3, 'side')} size={52}>side</Tx>
    </>
  );
};

// ---------- sol1-test ----------
const ROW = { pill: 146, hdr: 222, a1: 294, b1: 370, a2: 458, b2: 534, c2: 610, area: 690, chips: 772 };
const HX = 1042, SX = 1240, UX = 1500;
const SolTest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Ls = (i: number) => scene.lines[i].from;
  const eight = w(scene, 3, 'eight', 0);
  const six = w(scene, 1, 'six', 0);
  const end5 = Ls(6);
  const t3 = w(scene, 5, 'three'), t4 = w(scene, 5, 'four'), t5 = w(scene, 5, 'triangle');
  const dimAt = Ls(3);
  const s: ST = { ...TRI, dim: [six - 4, eight], shadeOp: 0.22 };
  const dotP = w(scene, 3, 'three', 0);
  const rowDim = 0.55 * ease(f, dimAt, 12);
  return (
    <>
      <SolFig s={s} />
      {HALF(-99, t3)}
      {UP(-99, t3)}
      <Tx x={620} y={222} start={t4} size={56} color={GRN} pill>4</Tx>
      <Tx x={470} y={345} start={t3} size={56} color={GRN} pill>3</Tx>
      <Chip x={410} y={520} center start={t5} color={GRN} size={52}>3-4-5</Chip>
      <Svg>
        <Rc g={GS} x0={-3} y0={-5} x1={3} y1={1} start={six} end={eight} stroke={AMB} w={6} dash="12 9" />
        <Dt g={GS} p={[-3, 1]} start={w(scene, 2, 'corner')} end={eight} color={RED} r={14} />
        <Dt g={GS} p={[3, 1]} start={w(scene, 2, 'corner')} end={eight} color={RED} r={14} />
        <Dt g={GS} p={[4, 3]} start={dotP} color={AMB} r={14} end={w(scene, 4, 'right')} />
        <Dt g={GS} p={[4, 3]} start={w(scene, 4, 'right')} color={OK} r={16} />
        <Dt g={GS} p={[-4, 3]} start={w(scene, 4, 'right')} color={OK} r={16} />
      </Svg>
      <Win from={-99} to={end5}>
        {/* target + headers */}
        <Chip x={940} y={126} start={w(scene, 0, 'twenty-five') - 6} color={VIO} soft size={52}>legs² added = 25</Chip>
        <Tx x={HX} y={ROW.hdr + 30} start={w(scene, 0, 'half')} size={48} color={C.muted}>half side</Tx>
        <Tx x={SX} y={ROW.hdr + 30} start={w(scene, 0, 'side')} size={48} color={C.muted}>side</Tx>
        <Tx x={UX} y={ROW.hdr + 30} start={w(scene, 0, 'legs')} size={48} color={C.muted}>upright leg</Tx>
        {/* try 3 */}
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - rowDim }}>
          <Eq x={HX} y={ROW.a1} center parts={[[T`3`, w(scene, 1, 'three')]]} />
          <Eq x={SX} y={ROW.a1} center parts={[[T`6`, six]]} />
          <Eq x={UX} y={ROW.a1} center parts={[[T`6 - 5 =`, w(scene, 1, 'six', 1)], [T`1`, w(scene, 1, 'one')]]} />
          <Eq x={940} y={ROW.b1} parts={[[T`3^2`, w(scene, 2, 'squared')], [T`{}+ 1^2`, w(scene, 2, 'squared', 1)], [T`= 10`, w(scene, 2, 'ten')]]} />
          <Tx x={1375} y={ROW.b1 + 34} start={w(scene, 2, 'not')} align="left" size={56} color={RED}>≠ 25</Tx>
        </div>
        {/* try 4 */}
        <Eq x={HX} y={ROW.a2} center parts={[[T`4`, w(scene, 3, 'four')]]} />
        <Eq x={SX} y={ROW.a2} center parts={[[T`8`, eight]]} />
        <Eq x={UX} y={ROW.a2} center parts={[[T`8 - 5 =`, w(scene, 3, 'eight', 1)], [T`3`, w(scene, 3, 'three')]]} />
        <Eq x={940} y={ROW.b2} parts={[[T`4^2`, w(scene, 4, 'squared')], [T`{}+ 3^2`, w(scene, 4, 'squared', 1)], [T`= 16`, w(scene, 4, 'sixteen')], [T`{}+ 9`, w(scene, 4, 'nine')]]} />
        <Eq x={940} y={ROW.c2} parts={[[T`= 25`, w(scene, 4, 'twenty-five')]]} color={OK} lastColor={OK} />
        <Tx x={1210} y={ROW.c2 + 34} start={w(scene, 4, 'twenty-five') + 4} align="left" size={64} color={OK}>✓</Tx>
      </Win>
        <Eq x={940} y={ROW.area} parts={[[W('area ='), w(scene, 5, 'area')], [T`8`, w(scene, 5, 'eight', 0)], [T`{}\times 8`, w(scene, 5, 'eight', 1)]]} />
      <ChoiceRow x={940} y={ROW.chips} start={-99} greenAt={Ls(6)} size={48} />
      <Confetti x={1400} y={400} start={Ls(6)} seed={5} />
      <Badge x={1400} y={400} value="64" start={Ls(6)} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const RX = 940;
  const s: ST = { ...TRI, shadeOp: 0.22 };
  const x1 = w(scene, 0, 'x');
  const cancelAt = w(scene, 3, 'cancel');
  return (
    <>
      <SolFig s={s} />
      <Tx x={620} y={222} start={x1} size={60} color={GRN} pill><Tex tex="x" size={60} color={GRN} /></Tx>
      <Tx x={495} y={318} start={w(scene, 0, 'two')} end={w(scene, 0, 'minus') + 6} align="right" size={52} color={GRN} pill><Tex tex="2x" size={52} color={GRN} /></Tx>
      <Tx x={495} y={318} start={w(scene, 0, 'minus') + 6} align="right" size={52} color={GRN} pill><Tex tex={T`2x - 5`} size={52} color={GRN} /></Tx>
      {/* L2 */}
      <Eq x={RX} y={150} parts={[[T`x^2`, w(scene, 1, 'squared')], [T`{}+ (2x - 5)^2`, w(scene, 1, 'five')], [T`= 25`, w(scene, 1, 'twenty-five')]]} />
      {/* L3: expand; L4: the 25s cancel */}
      <Win from={-99} to={cancelAt}>
        <Eq x={RX} y={226} parts={[[T`5x^2`, w(scene, 2, 'five')], [T`{}- 20x`, w(scene, 2, 'twenty')], [T`{}+ 25`, w(scene, 2, 'plus')], [T`= 25`, w(scene, 2, 'equals')]]} />
      </Win>
      <Win from={cancelAt}>
        <Eq x={RX} y={226} parts={[[T`5x^2 - 20x + \textcolor{#7b61ff}{\cancel{25}} = \textcolor{#7b61ff}{\cancel{25}}`, cancelAt]]} />
        <Eq x={RX} y={302} parts={[[T`5x^2`, w(scene, 3, 'squared')], [T`= 20x`, w(scene, 3, 'twenty')]]} />
      </Win>
      {/* L5 */}
      <Chip x={RX} y={380} start={w(scene, 4, 'real')} color={VIO} soft size={48}>x &gt; 0 (a real square)</Chip>
      <Chip x={1560} y={380} start={w(scene, 4, 'divide')} color={GRN} soft size={48}>÷ 5x</Chip>
      <Eq x={RX} y={470} parts={[[T`x =`, w(scene, 4, 'equals', 0, 0)], [T`4`, w(scene, 4, 'four')]]} lastColor={OK} />
      <Eq x={RX} y={540} parts={[[W('side ='), w(scene, 4, 'side')], [T`8`, w(scene, 4, 'eight')]]} lastColor={OK} />
      {/* L6 */}
      <div style={{ position: 'absolute', left: RX, top: 618, width: 940, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, padding: '12px 32px', fontSize: 48, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, w(scene, 5, 'when'), 10), transform: `translateY(${(1 - ease(f, w(scene, 5, 'when'), 12)) * 14}px)` }}>
        <span style={{ color: GRN, fontWeight: 900 }}>When to use it: </span>
        <span style={{ opacity: ease(f, w(scene, 5, 'no'), 10) }}>no neat triangle jumps out, or to prove there's just one.</span>
      </div>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; from: number; dimAt?: number; letter: string; value: string; children: React.ReactNode }> = ({ x, y, from, dimAt = INF, letter, value, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  const o = ease(f, from, 10) * (1 - 0.6 * ease(f, dimAt, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 920, height: 320, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 330, top: y + 16, background: RED, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>{letter} &nbsp;{value}</div>
      {children}
    </div>
  );
};
const MINI = 20; // px per unit in the mini figures

const Traps: SceneComponent = ({ scene }) => {
  const Ls = (i: number) => scene.lines[i].from;
  const cards = { A: { x: 30, y: 140 }, E: { x: 970, y: 140 }, B: { x: 30, y: 480 }, D: { x: 970, y: 480 } };
  const gm = (c: { x: number; y: number }): Geo => ({ ox: c.x + 160, oy: c.y + 175, k: MINI });
  const gA = gm(cards.A), gE = gm(cards.E), gB = gm(cards.B), gD = gm(cards.D);
  const rowX = (c: { x: number }) => c.x + 330;
  const rowY = (c: { y: number }, n: number) => c.y + 96 + n * 72;
  const base = (g: Geo) => (
    <>
      <Circ g={g} />
      <Seg g={g} a={[-6.2, -5]} b={[6.2, -5]} color={INK} w={5} />
      <Dt g={g} p={[0, 0]} color={INK} r={6} />
    </>
  );
  const dx = w(scene, 8, "isn't");
  return (
    <>
      {/* A: 25 */}
      <TCard x={cards.A.x} y={cards.A.y} from={-99} dimAt={Ls(1)} letter="A" value="25">
        <Svg>
          {base(gA)}
          <Rc g={gA} x0={-2.5} y0={-5} x1={2.5} y1={0} start={w(scene, 0, 'five', 1)} fill={RED} fillOp={0.12} stroke={RED} />
          <Dt g={gA} p={[-2.5, 0]} start={w(scene, 0, 'inside')} color={RED} r={11} />
          <Dt g={gA} p={[2.5, 0]} start={w(scene, 0, 'inside')} color={RED} r={11} />
        </Svg>
        <Eq x={rowX(cards.A)} y={rowY(cards.A, 0)} parts={[[T`5 \times 5 =`, w(scene, 0, 'five', 1)], [T`25`, w(scene, 0, 'square')]]} />
      </TCard>
      {/* E: 100 */}
      <TCard x={cards.E.x} y={cards.E.y} from={Ls(1)} dimAt={Ls(3)} letter="E" value="100">
        <Svg>
          {base(gE)}
          <Rc g={gE} x0={-5} y0={-5} x1={5} y1={5} start={w(scene, 1, 'diameter')} fill={RED} fillOp={0.1} stroke={RED} />
          <Seg g={gE} a={[0, 0]} b={[0, 5]} start={w(scene, 1, 'legs')} color={GRN} w={6} />
          <Seg g={gE} a={[0, 5]} b={[5, 5]} start={w(scene, 1, 'legs') + 6} color={GRN} w={6} />
          <Dt g={gE} p={[-5, 5]} start={w(scene, 2, 'poke')} color={RED} r={12} />
          <Dt g={gE} p={[5, 5]} start={w(scene, 2, 'poke')} color={RED} r={12} />
        </Svg>
        <Tx x={gE.ox - 26} y={gE.oy - 50} start={w(scene, 1, 'five')} size={48} color={GRN} pill>5</Tx>
        <Tx x={gE.ox + 50} y={gE.oy - 128} start={w(scene, 1, 'five', 1)} size={48} color={GRN} pill>5</Tx>
        <Eq x={rowX(cards.E)} y={rowY(cards.E, 0)} parts={[[W('side ='), w(scene, 1, 'diameter')], [T`10`, w(scene, 1, 'ten')]]} />
        <Eq x={rowX(cards.E)} y={rowY(cards.E, 1)} end={Ls(3)} parts={[[T`5^2`, w(scene, 2, 'squared')], [T`{}+ 5^2`, w(scene, 2, 'squared', 1)], [T`= 50`, w(scene, 2, 'fifty')]]} />
        <Tx x={rowX(cards.E) + 420} y={rowY(cards.E, 1) + 34} end={Ls(3)} start={w(scene, 2, 'twenty-five')} size={56} color={RED} align="left">&gt; 25</Tx>
      </TCard>
      {/* B: 50 */}
      <TCard x={cards.B.x} y={cards.B.y} from={Ls(3)} dimAt={Ls(6)} letter="B" value="50">
        <Svg>
          {base(gB)}
          <Rc g={gB} x0={-3.536} y0={-3.536} x1={3.536} y1={3.536} start={w(scene, 3, 'corners')} fill={RED} fillOp={0.1} stroke={RED} />
          <Seg g={gB} a={[-3.536, -3.536]} b={[3.536, 3.536]} start={w(scene, 4, 'diagonal')} color={RED} w={6} />
          <Rc g={gB} x0={-4} y0={-5} x1={4} y1={3} start={w(scene, 5, 'bottom')} stroke={VIO} fill={VIO} fillOp={0.08} dash="8 7" />
          <Dt g={gB} p={[-4, -5]} start={w(scene, 5, 'bottom')} color={RED} r={12} />
          <Dt g={gB} p={[4, -5]} start={w(scene, 5, 'bottom')} color={RED} r={12} />
          <Flash g={gB} p={[-4, -5]} ps={[w(scene, 5, 'bottom') + 6]} color={RED} />
          <Flash g={gB} p={[4, -5]} ps={[w(scene, 5, 'bottom') + 6]} color={RED} />
        </Svg>
        <Eq x={rowX(cards.B)} y={rowY(cards.B, 0)} parts={[[W('diagonal ='), w(scene, 4, 'diagonal')], [T`10`, w(scene, 4, 'ten')]]} />
        <Eq x={rowX(cards.B)} y={rowY(cards.B, 1)} parts={[[T`10 \times 10`, w(scene, 5, 'ten', 0)], [T`{}\div 2`, w(scene, 5, 'two')], [T`= 50`, w(scene, 5, 'fifty')]]} />
        <Tx x={rowX(cards.B)} y={rowY(cards.B, 2) + 34} start={w(scene, 5, 'not')} size={48} color={RED} align="left">not on the circle</Tx>
      </TCard>
      {/* D: 80 */}
      <TCard x={cards.D.x} y={cards.D.y} from={Ls(6)} letter="D" value="80">
        <Svg>
          {base(gD)}
          <Rc g={gD} x0={-4} y0={-5} x1={4} y1={3} start={w(scene, 6, 'touch')} stroke={VIO} fill={VIO} fillOp={0.08} dash="8 7" />
          <Seg g={gD} a={[0, -5]} b={[4, 3]} start={w(scene, 6, 'touch')} color={RED} w={6} />
          <Seg g={gD} a={[0, -5]} b={[0, 3]} start={w(scene, 7, 'side')} color={INK} w={5} dash="8 7" />
          <Seg g={gD} a={[0, 3]} b={[4, 3]} start={w(scene, 7, 'half')} color={INK} w={5} dash="8 7" />
          <Seg g={gD} a={[0, 0]} b={[4, 3]} start={w(scene, 8, 'center')} color={GRN} w={7} />
        </Svg>
        <Tx x={gD.ox + 40} y={gD.oy - 128} start={w(scene, 7, 'half')} size={48} color={INK} pill>½ side</Tx>
        <Tx x={gD.ox - 56} y={gD.oy + 24} start={w(scene, 7, 'full')} size={48} color={INK} pill>side</Tx>
        <Tx x={gD.ox + 100} y={gD.oy + 46} start={w(scene, 7, 'ten')} size={52} color={RED} pill>10</Tx>
        <Tx x={gD.ox + 46} y={gD.oy - 6} start={w(scene, 8, 'five')} size={52} color={GRN} pill>5</Tx>
        <Eq x={rowX(cards.D)} y={rowY(cards.D, 0)} parts={[[T`(\text{half side})^2`, w(scene, 7, 'half')]]} />
        <Eq x={rowX(cards.D)} y={rowY(cards.D, 1)} parts={[[T`{}+ \text{side}^2`, w(scene, 7, 'full')], [T`= 10^2`, w(scene, 7, 'ten')]]} />
        <Eq x={rowX(cards.D)} y={rowY(cards.D, 2)} parts={[[T`\text{side}^2 = 80`, w(scene, 7, 'ten', 0, 22)]]} />
      </TCard>
      {/* strike the false 10 */}
      <Win from={dx} to={INF}>
        <div style={{ position: 'absolute', left: gD.ox + 100 - 40, top: gD.oy + 46 - 6, width: 80, height: 10, background: RED, borderRadius: 5, transform: 'rotate(-12deg)' }} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const G17: Geo = { ox: 1420, oy: 455, k: 15 };
const Fig17: React.FC<{ g: Geo; rect?: number; rad?: number; lab?: number; dots?: number[]; labDx?: number }> = ({ g, rect = -99, rad = -99, lab = -99, dots }) => {
  const tip: U = [-15.4, 7.18];
  const [lx, ly] = px(g, [-10.8, 5.0]);
  return (
    <>
      <Svg>
        <Circ g={g} r={17} />
        <Rc g={g} x0={-8} y0={-17} x1={8} y1={15} start={rect} fill={VIO} fillOp={0.18} stroke={VIO} />
        <Seg g={g} a={[-26, -17]} b={[26, -17]} color={INK} w={5} />
        <Dt g={g} p={[0, 0]} color={INK} r={8} />
        <Seg g={g} a={[0, 0]} b={tip} start={rad} color={GRN} w={6} />
        <Flash g={g} p={[-8, 15]} ps={dots ?? []} />
        <Flash g={g} p={[8, 15]} ps={dots ?? []} />
      </Svg>
      <Tx x={lx - 4} y={ly - 40} start={lab} color={GRN} size={56}>17</Tx>
    </>
  );
};
const VCard: React.FC<{ width: number; x?: number; y?: number; start?: number; second?: number }> = ({ width, x = 60, y = 300, start = 0, second = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      A circle has radius <Tex tex="17" size={48} />. A rectangle has its bottom side on a tangent line and its top corners on the circle.
      <span style={{ opacity: ease(f, second, 10) }}> It is twice as tall as it is wide. What is its area?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const tw = w(scene, 1, 'twice');
  return (
    <>
      <Fig17 g={G17} rect={w(scene, 0, 'rectangle')} rad={w(scene, 0, 'seventeen') - 4} lab={w(scene, 0, 'seventeen')} dots={[w(scene, 1, 'top'), w(scene, 1, 'top') + 40]} />
      <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard width={1000} y={270} start={w(scene, 0, 'a', 0)} second={w(scene, 1, 'its')} />
      <Chip x={60} y={640} start={tw} color={VIO} soft size={52}>height = 2 × width</Chip>
      <Chip x={60} y={745} start={w(scene, 1, 'area')} color={GRN} size={52}>Area = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig17 g={{ ox: 420, oy: 700, k: 8.5 }} rect={-99} rad={-99} lab={-99} />
    <Chip x={60} y={165} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard width={1240} y={250} start={-99} second={-99} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const GV: Geo = { ox: 1400, oy: 420, k: 15 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const Ls = (i: number) => scene.lines[i].from;
  const end = lineEnd(scene, 6);
  const RX = 80;
  const x8 = w(scene, 3, 'eight');
  const t15 = w(scene, 4, 'fifteen');
  const e8 = w(scene, 4, 'eight', 0);
  return (
    <>
      <Svg>
        <Circ g={GV} r={17} />
        <Rc g={GV} x0={-8} y0={-17} x1={8} y1={15} fill={VIO} fillOp={0.14} stroke={VIO} />
        <Seg g={GV} a={[-26, -17]} b={[26, -17]} color={INK} w={5} />
        <Poly g={GV} pts={[[0, 0], [0, 15], [8, 15]]} start={w(scene, 1, 'plus')} fill={GRN} fillOp={0.22} />
        <Seg g={GV} a={[0, 15]} b={[8, 15]} start={w(scene, 0, 'x')} color={GRN} w={8} />
        <Seg g={GV} a={[0, 0]} b={[0, 15]} start={w(scene, 0, 'upright')} color={GRN} w={8} />
        <Seg g={GV} a={[0, 0]} b={[8, 15]} start={w(scene, 1, 'plus')} color={GRN} w={7} />
        <Dt g={GV} p={[0, 0]} color={INK} r={8} />
        {/* width bracket under the line, height bracket left */}
        <Seg g={G0} a={pp(1280, 705)} b={pp(1520, 705)} start={w(scene, 0, 'width', 1)} color={INK} w={5} />
        <Seg g={G0} a={pp(1280, 690)} b={pp(1280, 720)} start={w(scene, 0, 'width', 1)} color={INK} w={5} dur={6} />
        <Seg g={G0} a={pp(1520, 690)} b={pp(1520, 720)} start={w(scene, 0, 'width', 1)} color={INK} w={5} dur={6} />
        <Seg g={G0} a={pp(1245, 675)} b={pp(1245, 195)} start={w(scene, 0, 'height')} color={INK} w={5} />
        <Seg g={G0} a={pp(1230, 675)} b={pp(1260, 675)} start={w(scene, 0, 'height')} color={INK} w={5} dur={6} />
        <Seg g={G0} a={pp(1230, 195)} b={pp(1260, 195)} start={w(scene, 0, 'height')} color={INK} w={5} dur={6} />
        <Ra g={GV} v={[0, 15]} d1={[0, -1]} d2={[1, 0]} start={e8} color={INK} />
      </Svg>
      {/* leg labels: x, 4x - 17 -> 8, 15 */}
      <Tx x={1460} y={236} start={w(scene, 0, 'x')} end={w(scene, 3, 'eight')} size={56} color={GRN} pill><Tex tex="x" size={56} color={GRN} /></Tx>
      <Tx x={1460} y={236} start={x8} size={56} color={GRN} pill>8</Tx>
      <Tx x={1352} y={330} start={w(scene, 0, 'four', 1)} end={t15} size={52} color={GRN} pill align="right"><Tex tex={T`4x - 17`} size={52} color={GRN} /></Tx>
      <Tx x={1352} y={330} start={t15} size={56} color={GRN} pill align="right">15</Tx>
      <Tx x={1400} y={760} start={w(scene, 0, 'two')} end={w(scene, 3, 'sixteen')} size={52}><Tex tex="2x" size={52} /></Tx>
      <Tx x={1400} y={760} start={w(scene, 3, 'sixteen')} size={56}>16</Tx>
      <Tx x={1185} y={435} start={w(scene, 0, 'four')} end={w(scene, 3, 'thirty-two')} size={52} align="center" pill><Tex tex="4x" size={52} /></Tx>
      <Tx x={1180} y={435} start={w(scene, 3, 'thirty-two')} size={56} pill>32</Tx>
      <Tx x={1440} y={355} start={w(scene, 1, 'seventeen')} size={56} color={GRN} pill>17</Tx>
      {/* equations */}
      <Eq x={RX} y={150} parts={[[T`x^2`, w(scene, 1, 'squared')], [T`{}+ (4x - 17)^2`, w(scene, 1, 'seventeen')], [T`= 17^2`, w(scene, 1, 'seventeen', 1)]]} />
      <Eq x={RX} y={226} parts={[[T`17x^2`, w(scene, 2, 'squared')], [T`= 17 \times 8 \times x`, w(scene, 2, 'x')]]} />
      <Chip x={730} y={226} start={w(scene, 2, 'cancel')} color={VIO} soft size={48}>17² cancels</Chip>
      <Eq x={RX} y={316} parts={[[T`x =`, w(scene, 3, 'is')], [T`8`, x8]]} lastColor={OK} />
      <Eq x={RX} y={390} parts={[[W('width ='), w(scene, 3, 'rectangle')], [T`16`, w(scene, 3, 'sixteen')]]} lastColor={OK} />
      <Eq x={RX} y={464} parts={[[W('height ='), w(scene, 3, 'and')], [T`32`, w(scene, 3, 'thirty-two')]]} lastColor={OK} />
      <Eq x={RX} y={540} parts={[[T`32 - 17 =`, w(scene, 4, 'thirty-two')], [T`15`, t15]]} />
      <Chip x={620} y={548} start={w(scene, 4, 'right')} color={GRN} size={52}>8-15-17</Chip>
      <Eq x={RX} y={640} parts={[[W('area ='), w(scene, 5, 'is')], [T`16`, w(scene, 5, 'sixteen')], [T`{}\times 32`, w(scene, 5, 'thirty-two')]]} />
      <Confetti x={1770} y={300} start={Ls(6)} seed={9} />
      <Badge x={1770} y={300} value="512" start={Ls(6)} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const card = (txt: string, from: number, to: number) => (
    <div style={{ position: 'absolute', left: 940, top: 240, width: 940, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, padding: '20px 36px', fontSize: 56, fontWeight: 800, lineHeight: 1.3,
      opacity: ease(f, from, 12) * (1 - ease(f, to - 8, 8)), transform: `translateY(${(1 - ease(f, from, 14)) * 18}px)` }}>
      {txt}
    </div>
  );
  const s: ST = { ...TRI, midPulse: [w(scene, 0, 'straight')], trPulse: [w(scene, 1, 'triangle')], shadeOp: 0.2 };
  return (
    <>
      <SolFig s={s} />
      {card("The radius to the touch point stands straight up, on the square's middle line.", 0, L2)}
      {card('A radius to a corner makes the right triangle that gives the side.', L2, L3 + 6)}
      <SignOff start={at(scene, 2, 0.1)} text="Spot the hidden triangle. Take care!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-center': SolCenter,
  'sol1-triangle': SolTriangle,
  'sol1-test': SolTest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the circle, tangent line and purple square with one radius labelled 5 and a big "?".
export const Thumb: React.FC = () => {
  const ox = 330, oy = 245, k = 40;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['One Number', <span key="o" style={{ color: RED }}>Given</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={ox} cy={oy} r={5 * k} fill="none" stroke={INK} strokeWidth={8} />
          <rect x={ox - 4 * k} y={oy - 3 * k} width={8 * k} height={8 * k} fill={SQF} stroke={VIO} strokeWidth={8} rx={4} />
          <line x1={ox - 6.8 * k} y1={oy + 5 * k} x2={ox + 6.8 * k} y2={oy + 5 * k} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <line x1={ox} y1={oy} x2={ox - 1.873 * k} y2={oy - 4.636 * k} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
          <circle cx={ox} cy={oy} r={11} fill={INK} />
        </svg>
        <div style={{ position: 'absolute', left: ox - 150, top: oy + 5, width: 300, textAlign: 'center', fontSize: 190, fontWeight: 900, color: VIO, lineHeight: 1.1 }}>?</div>
        <div style={{ position: 'absolute', left: 196, top: 112, fontSize: 100, fontWeight: 900, color: GRN, lineHeight: 1.1 }}>5</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
