import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage, Poly } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nine-dots-right-angle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // upright legs
const VIO = C.violet; // slanted legs
const OK = C.green;
const RED = C.red;
const AMB = '#f5a623';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- the dot grid: D = [column, row], row 0 = BOTTOM ----------
type D = [number, number];
type Pt = [number, number];
const mkP = (cx: number, cy: number, s: number) => (d: D): Pt => [cx + (d[0] - 1) * s, cy - (d[1] - 1) * s];
type PF = ReturnType<typeof mkP>;
const ALL: D[] = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c): D => [c, r]));
const upr = (a: D, b: D) => a[0] === b[0] || a[1] === b[1];
const key = (d: D) => `${d[0]},${d[1]}`;
const PD = mkP(560, 470, 220); // default figure
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

const GridDots: React.FC<{ P: PF; r?: number; skip?: D[]; start?: number; pulse?: Record<string, number>; shrink?: Record<string, number>; color?: string }> = ({
  P, r = 14, skip = [], start, pulse = {}, shrink = {}, color = INK,
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {ALL.filter((d) => !skip.some((s) => key(s) === key(d))).map((d, i) => {
        const [x, y] = P(d);
        let k = start === undefined ? 1 : Math.min(1, pop(f, start + i * 2));
        const ps = pulse[key(d)];
        if (ps !== undefined) k *= 1 + 0.7 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - ps) / 22)));
        const sh = shrink[key(d)];
        if (sh !== undefined) k *= 1 - ease(f, sh, 12);
        return k > 0.01 ? <circle key={key(d)} cx={x} cy={y} r={r * k} fill={color} /> : null;
      })}
    </g>
  );
};

const Glow: React.FC<{ P: PF; d: D; start: number; end?: number; color: string; r?: number }> = ({ P, d, start, end = INF, color, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = P(d);
  return <circle cx={x} cy={y} r={Math.max(0, r * pop(f, start))} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={6} opacity={1 - ease(f, end - 7, 7)} />;
};

const Seg: React.FC<{ P: PF; a: D; b: D; start: number; end?: number; color: string; width?: number; dash?: boolean; op?: number; dur?: number }> = ({
  P, a, b, start, end = INF, color, width = 8, dash = false, op = 1, dur = 14,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pa = P(a), pb = lerp(P(a), P(b), ease(f, start, dur));
  return <line x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash ? '4 16' : undefined} opacity={op * (1 - ease(f, end - 7, 7))} />;
};

const sqPts = (pc: Pt, pa: Pt, pb: Pt, k = 28) => {
  const u = unit(pc, pa), v = unit(pc, pb);
  return [[pc[0] + u[0] * k, pc[1] + u[1] * k], [pc[0] + (u[0] + v[0]) * k, pc[1] + (u[1] + v[1]) * k], [pc[0] + v[0] * k, pc[1] + v[1] * k]].map((p) => p.join(',')).join(' ');
};

/** A right triangle with its square corner at c; legs coloured by type (teal upright, purple slanted). */
const Tri: React.FC<{ P: PF; c: D; a: D; b: D; start: number; bStart?: number; markAt?: number; end?: number; ghostAt?: number; ghost?: number; color?: string; dur?: number; op?: number; mark?: boolean; k?: number }> = ({
  P, c, a, b, start, bStart, markAt, end = INF, ghostAt = INF, ghost = 0.28, color, dur = 14, op = 1, mark = true, k = 28,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pc = P(c), pa = P(a), pb = P(b);
  const ca = color ?? (upr(c, a) ? GRN : VIO), cb = color ?? (upr(c, b) ? GRN : VIO);
  const ra = ease(f, start, dur), rb = ease(f, bStart ?? start, dur);
  const rm = ease(f, markAt ?? Math.max(start, bStart ?? start) + dur - 4, 8);
  const o = op * (1 - ease(f, ghostAt, 10) * (1 - ghost)) * (1 - ease(f, end - 8, 8));
  const la = lerp(pc, pa, ra), lb = lerp(pc, pb, rb);
  return (
    <g opacity={o}>
      <polygon points={`${pc} ${pa} ${pb}`} fill={ca} fillOpacity={0.15 * rm} />
      <line x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={ca} strokeWidth={5} strokeOpacity={0.5 * rm} strokeLinecap="round" />
      <line x1={pc[0]} y1={pc[1]} x2={la[0]} y2={la[1]} stroke={ca} strokeWidth={8} strokeLinecap="round" />
      <line x1={pc[0]} y1={pc[1]} x2={lb[0]} y2={lb[1]} stroke={cb} strokeWidth={8} strokeLinecap="round" />
      {mark && <polyline points={sqPts(pc, pa, pb, k)} fill="none" stroke={INK} strokeWidth={4} opacity={rm} strokeLinejoin="round" />}
    </g>
  );
};

/** Amber rectangle (or tilted square) outline through the given dots. */
const Rect: React.FC<{ P: PF; pts: D[]; start: number; end?: number; ghostAt?: number; ghost?: number; dur?: number; dashed?: boolean; pad?: number }> = ({
  P, pts, start, end = INF, ghostAt = INF, ghost = 0.3, dur = 16, dashed = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = (1 - ease(f, ghostAt, 8) * (1 - ghost)) * (1 - ease(f, end - 8, 8));
  return <Poly pts={pts.map(P)} progress={ease(f, start, dur)} color={AMB} width={dashed ? 6 : 8} fill={AMB} fillOpacity={0.1} opacity={o} dashed={dashed} />;
};

/** Little x mark. */
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number }> = ({ x, y, start, end = INF, color = RED, size = 46 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = size / 2 * ease(f, start, 8);
  return (
    <g stroke={color} strokeWidth={10} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)}>
      <line x1={x - h} y1={y - h} x2={x + h} y2={y + h} />
      <line x1={x + h} y1={y - h} x2={x - h} y2={y + h} />
    </g>
  );
};

/** Five-point star sticker. */
const starPts = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI * i) / 5 - Math.PI / 2, q = i % 2 ? r * 0.48 : r;
    return `${x + q * Math.cos(a)},${y + q * Math.sin(a)}`;
  }).join(' ');
const Stars: React.FC<{ P: PF; r: number }> = ({ P, r }) => (
  <g>{ALL.map((d) => <polygon key={key(d)} points={starPts(...P(d), r)} fill={AMB} stroke="#d98a0b" strokeWidth={r * 0.1} strokeLinejoin="round" />)}</g>
);

// ---------- HTML building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; wcolor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, wcolor = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: wcolor }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** ×n counter: n = number of `starts` already passed. */
const Counter: React.FC<{ x: number; y: number; starts: number[]; end?: number; color?: string }> = ({ x, y, starts, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  const n = starts.filter((s) => f >= s).length;
  if (n === 0 || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 96, fontWeight: 900, color, transform: `scale(${Math.min(1.15, pop(f, starts[n - 1]))})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>×{n}</div>;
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

/** Small number badge next to a dot. */
const Num: React.FC<{ P: PF; d: D; value: string; start: number; end?: number; color?: string }> = ({ P, d, value, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = P(d);
  return (
    <div style={{ position: 'absolute', left: x + 8, top: y - 78, width: 64, height: 64, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 3px 10px rgba(30,40,80,0.2)' }}>{value}</div>
  );
};

// ---------- question card and choices ----------
const QTEXT = (m1: number, m2: number) => (
  <>
    A grid has 3 rows of 3 dots, 1 unit apart. How many <Mark on={m1}>right triangles</Mark> have <Mark on={m2}>all three corners</Mark> at these dots?
  </>
);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; fade?: boolean }> = ({ x, y, w, m1 = -100, m2 = -100, fade = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...(fade ? fadeUp(f, 0, 8) : {}) }}>
      {QTEXT(m1, m2)}
    </div>
  );
};
const CHOICES = ['32', '36', '40', '44', '48'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 16px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro: star stickers on a page ----------
const PI = mkP(960, 510, 200);
const Page: React.FC = () => (
  <rect x={640} y={140} width={640} height={690} rx={28} fill="#fffdf2" stroke={C.line} strokeWidth={5} />
);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = wf(scene, 0, 'right triangles'), q = wf(scene, 0, 'how many');
  return (
    <>
      <Stage>
        <Page />
        <Stars P={PI} r={46} />
        {f >= c && (
          <g opacity={ease(f, c, 10)} fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1480,440 1480,270 1650,270" strokeWidth={14} />
            <polyline points="1480,320 1530,320 1530,270" strokeWidth={8} />
          </g>
        )}
      </Stage>
      <Label x={960} y={165} start={-20} color={VIO} weight={900} size={56}>Nadia’s stars</Label>
      <Label x={1580} y={540} start={q} color={VIO} weight={900} size={92}>How many?</Label>
    </>
  );
};

// ---------- question ----------
const QX = 1010, QY = 130, QW = 860;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const P = mkP(960 + (560 - 960) * k, 510 + (470 - 510) * k, 200 + (220 - 200) * k);
  const d0 = wf(scene, 0, 'nine dots');
  const pulse: Record<string, number> = {};
  ALL.forEach((d) => { pulse[key(d)] = d0 + d[1] * 10; });
  const u0 = wf(scene, 0, 'one unit');
  const a = PD([0, 0]), b = PD([1, 0]);
  const pulses = ['thirty-two', 'thirty-six', 'forty', 'forty-four', 'forty-eight'].map((p) => wf(scene, 2, p));
  return (
    <>
      <Stage>
        {k < 1 && <g opacity={1 - k}><g transform={`translate(${-400 * k}, 0)`}><Page /></g><Stars P={P} r={46} /></g>}
        <g opacity={k}><GridDots P={P} pulse={pulse} /></g>
        {f >= u0 && (
          <g stroke={AMB} strokeWidth={7} strokeLinecap="round" opacity={ease(f, u0, 10)}>
            <line x1={a[0]} y1={a[1] + 52} x2={b[0]} y2={b[1] + 52} />
            <line x1={a[0]} y1={a[1] + 40} x2={a[0]} y2={a[1] + 64} />
            <line x1={b[0]} y1={b[1] + 40} x2={b[0]} y2={b[1] + 64} />
          </g>
        )}
      </Stage>
      <Chip x={560} y={128} center soft color={VIO} start={wf(scene, 0, 'three by three')}>3 × 3</Chip>
      <Label x={(a[0] + b[0]) / 2} y={a[1] + 70} start={u0 + 4} color={AMB} weight={900}>1 unit</Label>
      <QCard x={QX} y={QY} w={QW} fade m1={wf(scene, 1, 'right triangles')} m2={wf(scene, 1, 'all three corners')} />
      <ChoiceRow x={QX} y={QY + 400} start={40} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = wf(scene, 0, 'ninety');
  return (
    <>
      <Stage><GridDots P={PD} /></Stage>
      <QCard x={QX} y={QY} w={QW} />
      <ChoiceRow x={QX} y={QY + 400} />
      <Stage>
        {f >= wf(scene, 0, 'square corner') && (
          <g opacity={ease(f, wf(scene, 0, 'square corner'), 10)}>
            <polyline points="1050,728 1050,628 1150,628" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="1050,660 1082,660 1082,628" fill="none" stroke={INK} strokeWidth={5} />
          </g>
        )}
      </Stage>
      <Chip x={1210} y={638} start={n} color={GRN}>90°</Chip>
      <Chip x={1010} y={742} start={wf(scene, 1, 'tilted')} soft color={VIO}>tilted ones count too</Chip>
    </>
  );
};

// ---------- pause cards ----------
const PP = mkP(330, 440, 150);
const GONE: D = [2, 2]; // the variant's missing dot
const VTEXT = 'Take away the top right corner dot. How many right triangles have all three corners at the other 8 dots?';
const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    <Stage><GridDots P={PP} r={11} skip={variant ? [GONE] : []} /></Stage>
    {variant ? (
      <div style={{ position: 'absolute', left: 640, top: 150, width: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>
        {VTEXT}
      </div>
    ) : (
      <>
        <QCard x={640} y={130} w={740} />
        <ChoiceRow x={640} y={640} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1630} y={590} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} variant />;

// ---------- solution 1: upright ----------
const RX = 1000;
const CENTER: D = [1, 1];
const UP4: [D, D][] = [[[0, 1], [1, 0]], [[0, 1], [1, 2]], [[2, 1], [1, 0]], [[2, 1], [1, 2]]];
const Upright: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const P = PD;
  const st = [w(3, 'two times two'), w(3, 'two times two', 0, 18), w(3, 'two times two', 0, 36), w(3, 'four')];
  const nine = ALL.map((d, i) => w(4, 'four each') + i * 4);
  const [bx, by] = P([0, 0]);
  return (
    <>
      <Stage>
        {/* L1 */}
        <Tri P={P} c={[0, 0]} a={[1, 0]} b={[0, 1]} start={w(0, 'two sides')} markAt={w(0, 'square corner')} end={L(1) + 10} />
        {/* L2: row and column bars */}
        {[[[0, 0], [2, 0], w(1, 'row')], [[0, 0], [0, 2], w(1, 'column')]].map(([a, b, s], i) => (
          <Seg key={i} P={P} a={a as D} b={b as D} start={s as number} end={L(2) + 20} color={GRN} width={26} op={0.28} dur={16} />
        ))}
        {/* L3 */}
        <Glow P={P} d={CENTER} start={w(2, 'square corner')} end={st[0]} color={AMB} />
        {[[0, 1], [2, 1]].map((d) => <Glow key={key(d as D)} P={P} d={d as D} start={w(2, 'two other')} end={st[0]} color={GRN} r={30} />)}
        {[[1, 0], [1, 2]].map((d) => <Glow key={key(d as D)} P={P} d={d as D} start={w(2, 'and two')} end={st[0]} color={GRN} r={30} />)}
        {/* L4 */}
        {UP4.map(([a, b], i) => <Tri key={i} P={P} c={CENTER} a={a} b={b} start={st[i]} ghostAt={st[i + 1] ?? INF} end={L(4)} dur={10} />)}
        {/* L7: a slanted leg and its slanted partner */}
        <Seg P={P} a={[0, 0]} b={[1, 1]} start={w(6, 'one leg')} color={VIO} dash />
        <Seg P={P} a={[1, 1]} b={[0, 2]} start={w(6, 'its partner')} color={VIO} dash />
        <Sq P={P} c={CENTER} a={[0, 0]} b={[0, 2]} start={w(6, 'must')} />
        <GridDots P={P} />
      </Stage>
      {/* L1 labels */}
      <Label x={(bx + P([1, 0])[0]) / 2} y={by + 30} start={w(0, 'legs')} end={L(1) + 10} color={GRN}>leg</Label>
      <Label x={bx - 70} y={(by + P([0, 1])[1]) / 2 - 24} start={w(0, 'legs')} end={L(1) + 10} color={GRN}>leg</Label>
      {/* L2 */}
      <Chip x={1000} y={160} soft color={GRN} start={w(1, 'upright')} end={L(4)}>upright: row leg + column leg</Chip>
      {/* L3 */}
      <Chip x={RX} y={270} soft color={GRN} start={w(2, 'two other')} end={L(3)}>row: 2 others</Chip>
      <Chip x={RX} y={365} soft color={GRN} start={w(2, 'two in')} end={L(3)}>column: 2 others</Chip>
      {/* L4 */}
      <EqSplit x={RX} y={270} end={INF} parts={[[T`2 \times 2 =`, w(3, 'times')], [T`4`, w(3, 'four')]]} />
      {/* L5 */}
      {ALL.map((d, i) => <Num key={key(d)} P={P} d={d} value="4" start={nine[i]} end={L(6)} />)}
      <EqSplit x={RX} y={380} lastColor={OK} parts={[[T`9 \times 4 =`, w(4, 'nine times')], [T`36`, w(4, 'thirty-six')]]} />
      {/* L6 */}
      <Chip x={1000} y={510} soft color={GRN} start={w(5, 'just one')}>1 square corner per triangle</Chip>
      <Label x={1000} y={600} center={false} color={OK} start={w(5, 'never count')}>→ no repeats</Label>
      <Chip x={1000} y={160} soft color={GRN} start={L(5)}>upright: 36</Chip>
      {/* L7 */}
      <Chip x={1000} y={720} soft color={VIO} start={w(6, 'must')}>slanted leg → slanted partner</Chip>
    </>
  );
};

// ---------- solution 1: slanted ----------
const CORNERS: D[] = [[0, 0], [2, 0], [2, 2], [0, 2]];
const CEN4: [D, D][] = [[[0, 0], [2, 0]], [[2, 0], [2, 2]], [[2, 2], [0, 2]], [[0, 2], [0, 0]]]; // the center's slanted four
const SIDEM: [D, D, D][] = [[[1, 0], [0, 1], [2, 1]], [[0, 1], [1, 0], [1, 2]], [[1, 2], [0, 1], [2, 1]], [[2, 1], [1, 0], [1, 2]]];
const Slanted: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  // from L7 the grid shrinks and moves right, so the partner legs that leave the grid fit on screen
  const k = ease(f, w(6, 'gets'), 18);
  const P = mkP(560 + 120 * k, 470 - 45 * k, 220 - 30 * k);
  const b5 = L(5), s3 = w(3, 'same side'), opp = w(3, 'center');
  const cs = [s3, s3 + 26, s3 + 52, w(3, 'four')];
  const sm = [w(4, 'up left'), w(5, 'one per'), w(5, 'side'), w(5, 'four')];
  const end = lineEnd(scene, 10);
  const ans = L(10);
  const [cx0, cy0] = P([0, 0]);
  return (
    <>
      <Stage>
        {/* L1 */}
        <CellDiag P={P} start={w(0, 'little square')} dstart={0} end={w(1, 'leans')} />
        {/* L2 V shape */}
        <Seg P={P} a={CENTER} b={[0, 2]} start={w(1, 'leans')} end={w(2, 'center')} color={VIO} />
        <Seg P={P} a={CENTER} b={[2, 2]} start={w(1, 'the other')} end={w(2, 'center')} color={VIO} />
        <Sq P={P} c={CENTER} a={[0, 2]} b={[2, 2]} start={w(1, 'right')} end={w(2, 'center')} />
        {/* L3 */}
        <Glow P={P} d={CENTER} start={w(2, 'center')} end={L(3)} color={AMB} />
        {CORNERS.map((c, i) => <Seg key={i} P={P} a={CENTER} b={c} start={w(2, 'reach') + i * 8} end={L(3)} color={VIO} width={7} dash dur={10} />)}
        {/* L4 */}
        {CEN4.map(([a, b], i) => <Tri key={i} P={P} c={CENTER} a={a} b={b} start={cs[i]} ghostAt={cs[i + 1] ?? INF} end={L(4)} dur={10} />)}
        <Seg P={P} a={[0, 0]} b={[2, 2]} start={opp} end={cs[3]} color={RED} dur={8} />
        {/* L5-L6 */}
        <Glow P={P} d={[1, 0]} start={w(4, 'bottom')} end={L(5) + 20} color={AMB} />
        <Glow P={P} d={[0, 1]} start={w(5, 'left')} end={sm[1]} color={VIO} r={30} />
        <Glow P={P} d={[2, 1]} start={w(5, 'right')} end={sm[1]} color={VIO} r={30} />
        {SIDEM.map(([c, a, b], i) => (
          <Tri key={i} P={P} c={c} a={a} b={b} start={i === 0 ? sm[0] : sm[i]} bStart={i === 0 ? w(4, 'up right') : undefined} markAt={i === 0 ? b5 + 10 : undefined} ghostAt={sm[i + 1] ?? INF} end={w(6, 'gets')} dur={12} />
        ))}
        {/* L7 */}
        <Glow P={P} d={[0, 0]} start={w(6, 'gets')} end={L(7)} color={AMB} />
        <Seg P={P} a={[0, 0]} b={[1, 1]} start={w(6, 'legs', 0, 0, 0) + 14} end={L(7)} color={VIO} op={0.45} width={7} dur={14} />
        <Seg P={P} a={[0, 0]} b={[-1, 1]} start={w(6, 'no partner')} end={L(7)} color="#9aa3b5" dash width={7} dur={12} />
        <Seg P={P} a={[0, 0]} b={[1, -1]} start={w(6, 'no partner')} end={L(7)} color="#9aa3b5" dash width={7} dur={12} />
        <Cross x={P([-1, 1])[0]} y={P([-1, 1])[1]} start={w(6, 'no partner', 0, 12)} end={L(7)} />
        <Cross x={P([1, -1])[0]} y={P([1, -1])[1]} start={w(6, 'no partner', 0, 12)} end={L(7)} />
        {/* L8: longer slants */}
        <Seg P={P} a={[0, 0]} b={[1, 2]} start={w(7, 'one across')} end={L(9)} color={VIO} width={8} dur={14} />
        {/* L9: its two quarter turns, both off the grid */}
        {([[[-2, 1], w(8, 'two across')], [[2, -1], w(8, 'or down')]] as [D, number][]).map(([b, s]) => (
          <g key={key(b)}>
            <Seg P={P} a={[0, 0]} b={b} start={s} end={L(9)} color="#9aa3b5" dash width={8} dur={16} />
            <Sq P={P} c={[0, 0]} a={[1, 2]} b={b} start={s + 12} end={L(9)} />
            <Cross x={P(b)[0]} y={P(b)[1]} start={w(8, 'leaves')} end={L(9)} />
          </g>
        ))}
        <GridDots P={P} />
      </Stage>
      {/* L1 label */}
      <Label x={cx0 + 150} y={cy0 + 50} start={w(0, 'one across')} end={w(1, 'leans')} color={VIO} weight={900}>1 across, 1 up</Label>
      {/* L2 labels */}
      <Label x={265} y={310} start={w(1, 'left')} end={w(2, 'center')} color={VIO}>leans left</Label>
      <Label x={860} y={310} start={w(1, 'the other', 0, 8)} end={w(2, 'center')} color={VIO}>leans right</Label>
      {/* L3 */}
      <Chip x={560} y={745} center soft color={VIO} start={w(2, 'four')} end={L(3)}>4 corner dots</Chip>
      {/* L4 */}
      <Counter x={830} y={430} starts={[cs[0], cs[1], cs[2], w(3, 'four')]} end={L(4)} />
      <Label x={560} y={745} start={opp} end={cs[3]} color={RED} weight={900}>a line, not a triangle</Label>
      {/* L6 */}
      <Counter x={830} y={430} starts={[b5 + 10, sm[1], sm[2], sm[3]]} end={w(6, 'gets')} />
      <Label x={760} y={125} start={w(7, 'one across')} end={L(8)} color={VIO} weight={900}>1 across, 2 up</Label>
      <Label x={290} y={700} start={w(8, 'leaves')} end={L(9)} color={RED} weight={900}>off the grid</Label>
      {/* tally */}
      <EqSplit x={RX} y={130} wcolor={GRN} parts={[[W('upright:'), 0], [T`36`, 0]]} />
      <EqSplit x={RX} y={218} wcolor={VIO} parts={[[W('center:'), w(3, 'four')], [T`4`, w(3, 'four')]]} />
      <EqSplit x={RX} y={306} wcolor={VIO} parts={[[W('side middles:'), w(5, 'four more')], [T`4`, w(5, 'four more')]]} />
      <EqSplit x={RX} y={394} wcolor={VIO} parts={[[W('corners:'), w(6, 'none')], [T`0`, w(6, 'none')]]} />
      <EqSplit x={RX} y={482} wcolor={VIO} parts={[[W('longer slants:'), w(8, 'leaves')], [T`0`, w(8, 'leaves')]]} />
      {/* L10-L11 */}
      <EqSplit x={RX} y={585} parts={[[T`36`, w(9, 'thirty-six')], [T`+\,4`, w(9, 'plus')], [T`+\,4`, w(9, 'plus', 0, 0, 1)]]} />
      <EqSplit x={RX} y={675} lastColor={OK} parts={[[T`= 44`, ans]]} />
      <ChoiceRow x={1000} y={780} start={L(9)} greenAt={w(10, 'choice d', 1)} />
      <Confetti x={1650} y={600} start={end} seed={44} />
      <Chime start={end} />
    </>
  );
};

const CellDiag: React.FC<{ P: PF; start: number; dstart: number; end: number }> = ({ P, start, end }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cell = [P([0, 0]), P([1, 0]), P([1, 1]), P([0, 1])];
  const d0 = Math.max(0, start - 30);
  const b = lerp(P([0, 0]), P([1, 1]), ease(f, d0, 16));
  const a = P([0, 0]);
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <polygon points={cell.map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.12 * ease(f, start, 10)} />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

/** Square-corner mark only. */
const Sq: React.FC<{ P: PF; c: D; a: D; b: D; start: number; end?: number }> = ({ P, c, a, b, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polyline points={sqPts(P(c), P(a), P(b))} fill="none" stroke={INK} strokeWidth={4} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};

// ---------- solution 2: rectangles ----------
const PS = mkP(560, 400, 180);
const COLP: [number, number][] = [[0, 1], [1, 2], [0, 2]];
const bandPts = (P: PF, ax: 'c' | 'r', p: [number, number]): Pt[] => {
  const pad = 36;
  if (ax === 'c') { const x0 = P([p[0], 0])[0] - pad, x1 = P([p[1], 0])[0] + pad, y0 = P([0, 2])[1] - pad, y1 = P([0, 0])[1] + pad; return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
  const y0 = P([0, p[1]])[1] - pad, y1 = P([0, p[0]])[1] + pad, x0 = P([0, 0])[0] - pad, x1 = P([2, 0])[0] + pad;
  return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
};
const Band: React.FC<{ P: PF; ax: 'c' | 'r'; p: [number, number]; start: number; end: number }> = ({ P, ax, p, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <Poly pts={bandPts(P, ax, p)} progress={1} color={VIO} width={6} fill={VIO} fillOpacity={0.14} opacity={ease(f, start, 6) * (1 - ease(f, end - 6, 6))} />;
};
const R12: D[] = [[0, 0], [2, 0], [2, 1], [0, 1]];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const t4 = wf(scene, 1, 'every');
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const P = PS;
  const b1 = L(1), b3 = L(3);
  const tr4: [D, D, D][] = [[[2, 0], [0, 0], [2, 1]], [[0, 0], [2, 0], [0, 1]], [[2, 1], [2, 0], [0, 1]], [[0, 1], [0, 0], [2, 1]]];
  const ts = [t4, t4 + 26, t4 + 52, t4 + 78];
  const rects: D[][] = [];
  COLP.forEach((rp) => COLP.forEach((cp) => rects.push([[cp[0], rp[0]], [cp[1], rp[0]], [cp[1], rp[1]], [cp[0], rp[1]]])));
  const rs = rects.map((_, k) => b3 + 8 + 10 * k);
  const end7 = L(6);
  const pOff = P([1, -1]);
  return (
    <>
      <Stage>
        {/* L1: rectangle, drop one corner, triangle */}
        <Rect P={P} pts={R12} start={w(0, 'another')} end={L(1) + 30} ghostAt={w(0, 'the other three')} dur={30} />
        <Glow P={P} d={[0, 1]} start={w(0, 'one corner')} end={w(0, 'make')} color={AMB} r={30} />
        <Cross x={P([0, 1])[0]} y={P([0, 1])[1]} start={w(0, 'corner')} end={w(0, 'make')} />
        <Tri P={P} c={[2, 0]} a={[0, 0]} b={[2, 1]} start={w(0, 'make')} end={ts[0] + 10} dur={16} />
        {/* L2 */}
        <Rect P={P} pts={R12} start={b1} end={L(2) + 36} ghost={0.45} dur={2} />
        {tr4.map(([c, a, b], i) => <Tri key={i} P={P} c={c} a={a} b={b} start={ts[i]} end={ts[i + 1] === undefined ? L(2) + 36 : ts[i + 1] + 6} dur={8} />)}
        {/* L3 */}
        {COLP.map((p, i) => <Band key={`c${i}`} P={P} ax="c" p={p} start={w(2, 'three ways') + 6 + i * 22} end={w(2, 'three ways') + 6 + (i + 1) * 22} />)}
        {COLP.map((p, i) => <Band key={`r${i}`} P={P} ax="r" p={p} start={w(2, 'three ways', 0, 6, 1) + i * 20} end={w(2, 'three ways', 0, 6, 1) + (i + 1) * 20} />)}
        {/* L4 */}
        {rects.map((pts, k) => <Rect key={k} P={P} pts={pts} start={rs[k]} ghostAt={rs[k + 1] ?? INF} ghost={0.13} end={L(4)} dur={6} />)}
        {/* L5 tilted square */}
        <Rect P={P} pts={[[1, 0], [2, 1], [1, 2], [0, 1]]} start={w(4, 'tilted')} end={L(5)} dur={24} />
        {/* L6 */}
        <Tri P={P} c={CENTER} a={[0, 0]} b={[2, 0]} start={w(5, 'need')} end={end7} dur={10} />
        <Rect P={P} pts={[[0, 0], [1, 1], [2, 0], [1, -1]]} start={w(5, 'fourth')} end={end7} dashed dur={20} ghost={1} />
        {CEN4.map(([a, b], i) => <Tri key={i} P={P} c={CENTER} a={a} b={b} start={w(5, 'four')} end={w(5, 'need') + 6} dur={10} />)}
        <OffPoint x={pOff[0]} y={pOff[1]} start={w(5, 'fourth')} end={end7} />
        <g opacity={1 - ease(f, L(7) + 18, 6)}><GridDots P={P} /></g>
      </Stage>
      {/* L3 labels */}
      <EqSplit x={RX} y={200} end={L(3)} parts={[[W('3 ways'), w(2, 'three ways')], [W('to pick 2 columns'), w(2, 'pick')]]} />
      <EqSplit x={RX} y={300} end={L(3)} parts={[[W('3 ways'), w(2, 'three ways', 0, 0, 1)], [W('to pick 2 rows'), w(2, 'pick', 0, 0, 1)]]} />
      {/* L2 */}
      <Counter x={800} y={360} starts={ts} end={L(2) + 36} color={GRN} />
      <EqSplit x={RX} y={200} end={L(2) + 36} parts={[[W('1 rectangle →'), w(1, 'rectangle')], [W('4 triangles'), w(1, 'four')]]} />
      {/* L4 */}
      <Counter x={800} y={360} starts={rs} end={L(4)} color={AMB} />
      <EqSplit x={RX} y={200} end={end7} parts={[[T`3 \times 3 =`, w(3, 'three')], [T`9`, w(3, 'nine')]]} />
      <EqSplit x={RX} y={300} end={end7} lastColor={OK} parts={[[T`9 \times 4 =`, w(3, 'nine', 0, 0, 1)], [T`36`, w(3, 'thirty-six')]]} />
      {/* L5 */}
      <EqSplit x={RX} y={400} end={end7} parts={[[T`1 \times 4 =`, w(4, 'four', 0, 0, 1)], [T`4`, w(4, 'triangles')]]} />
      {/* L6 */}
      <Label x={pOff[0] + 40} y={pOff[1] - 34} center={false} start={w(5, 'off the grid')} end={end7} color={RED} weight={900}>off the grid</Label>
      <EqSplit x={RX} y={500} end={end7} parts={[[W('center ones:'), w(5, 'add')], [T`+\,4`, w(5, 'those')]]} />
      {/* L7 */}
      <EqSplit x={RX} y={250} end={L(7) + 24} parts={[[T`36`, w(6, 'thirty-six')], [T`+\,4`, w(6, 'plus')], [T`+\,4`, w(6, 'plus', 0, 0, 1)]]} />
      <EqSplit x={RX} y={350} end={L(7) + 24} lastColor={OK} parts={[[T`= 44`, w(6, 'forty-four')]]} />
      {/* L8 */}
      <Label x={960} y={230} start={w(7, 'pick', 0, 6)} size={64} weight={900} color={VIO}>When to use it</Label>
      <Chip x={960} y={350} center soft color={GRN} start={w(7, 'rectangles')} size={56}>rectangles easier to spot than triangles</Chip>
    </>
  );
};
const OffPoint: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={x} cy={y} r={18} fill="none" stroke={AMB} strokeWidth={7} strokeDasharray="8 7" opacity={ease(f, start, 8)} />;
};

// ---------- traps ----------
const CARD_W = 900, CARD_H = 330;
const TrapCard: React.FC<{ x: number; y: number; letter: string; value: string; start: number; active: [number, number]; letterAt: number; valueAt: number }> = ({ x, y, letter, value, start, active, letterAt, valueAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= active[0] && f < active[1];
  const o = ease(f, start, 8) * (on ? 1 : 0.45);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CARD_W, height: CARD_H, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `scale(${0.96 + 0.04 * ease(f, start, 10)})` }}>
      <div style={{ position: 'absolute', left: 30, top: 8, fontSize: 64, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
        <span style={{ opacity: ease(f, letterAt, 6) }}>{letter}</span> <span style={{ opacity: ease(f, valueAt, 6) }}>{value}</span>
      </div>
    </div>
  );
};
const MINI = (x: number, y: number) => mkP(x + 160, y + 176, 62);
/** The four triangles with their square corner at the center dot, dashed (= left out). */
const DashFour: React.FC<{ P: PF; set: [D, D][]; start: number; end: number; color: string }> = ({ P, set, start, end, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <g>{set.map(([a, b], i) => <polygon key={i} points={`${P(CENTER)} ${P(a)} ${P(b)}`} fill="none" stroke={color} strokeWidth={4} strokeDasharray="6 7" opacity={ease(f, start + i * 3, 8) * (1 - ease(f, end - 7, 7))} />)}</g>;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const XA = 50, XB = 970, YA = 128, YB = 480;
  const PA = mkP(XA + 160, YA + 200, 78), PB = MINI(XB, YA), PC = MINI(XA, YB), PE = MINI(XB, YB);
  const rx = (x: number) => x + 300;
  const g4 = w(0, 'four');
  return (
    <>
      <TrapCard x={XA} y={YA} letter="A" value="32" start={0} active={[0, L(1)]} letterAt={w(0, 'a')} valueAt={w(0, 'thirty-two')} />
      <TrapCard x={XB} y={YA} letter="B" value="36" start={L(1)} active={[L(1), L(3)]} letterAt={w(1, 'b')} valueAt={w(1, 'thirty-six')} />
      <TrapCard x={XA} y={YB} letter="C" value="40" start={L(3)} active={[L(3), L(4)]} letterAt={w(3, 'c')} valueAt={w(3, 'forty')} />
      <TrapCard x={XB} y={YB} letter="E" value="48" start={L(4)} active={[L(4), INF]} letterAt={w(4, 'e')} valueAt={w(4, 'forty-eight')} />
      <Stage>
        {/* A: a 4 on each outside dot, nothing at the center */}
        {ALL.map((d, i) => {
          const [x, y] = PA(d);
          const four = key(d) !== '1,1' && f >= g4 + i * 4;
          return four
            ? <text key={key(d)} x={x} y={y + 18} textAnchor="middle" fontSize={52} fontWeight={900} fill={GRN}>4</text>
            : <circle key={key(d)} cx={x} cy={y} r={7} fill={INK} />;
        })}
        {f >= w(0, 'none') && <circle cx={PA(CENTER)[0]} cy={PA(CENTER)[1]} r={24} fill="none" stroke={RED} strokeWidth={5} opacity={ease(f, w(0, 'none'), 8)} />}
        {/* B: the center's 4 upright, then its 4 slanted; then upright ones only */}
        <Vis from={L(1)}>
          <DashFour P={PB} set={UP4} start={w(1, 'center')} end={w(1, 'corner', 0, 8)} color={GRN} />
          <DashFour P={PB} set={CEN4} start={w(1, 'corner', 0, 8)} end={L(2)} color={VIO} />
          {UP4.map(([a, b], i) => <Tri key={i} P={PB} c={CENTER} a={a} b={b} start={w(2, 'upright') + i * 4} dur={8} op={0.7} k={14} />)}
          <GridDots P={PB} r={7} skip={f >= w(1, 'leaves') && f < L(2) ? [CENTER] : []} />
          {f >= w(1, 'leaves') && f < L(2) && <circle cx={PB(CENTER)[0]} cy={PB(CENTER)[1]} r={9} fill="#c3c9d6" stroke={RED} strokeWidth={4} />}
        </Vis>
        {/* C: side middles counted, the center's slanted ones forgotten */}
        <Vis from={L(3)}>
          {SIDEM.map(([c, a, b], i) => <Tri key={i} P={PC} c={c} a={a} b={b} start={w(3, 'side') + i * 4} end={w(3, 'forgets')} dur={8} op={0.7} k={14} />)}
          {CEN4.map(([a, b], i) => <Tri key={i} P={PC} c={CENTER} a={a} b={b} start={w(3, "center's")} dur={8} color={RED} k={14} />)}
          <GridDots P={PC} r={7} />
        </Vis>
        {/* E: one side-middle triangle outlined twice */}
        <Vis from={L(4)}>
          <Tri P={PE} c={[1, 0]} a={[0, 1]} b={[2, 1]} start={w(4, 'side middle')} dur={10} k={14} />
          <g transform="translate(0, 14)"><Tri P={PE} c={[1, 0]} a={[0, 1]} b={[2, 1]} start={w(4, 'twice')} dur={10} color={RED} k={14} /></g>
          <GridDots P={PE} r={7} />
        </Vis>
      </Stage>
      {/* A */}
      <EqSplit x={rx(XA)} y={YA + 95} parts={[[T`8 \times 4 =`, w(0, 'outside')], [T`32`, w(0, 'outside', 0, 10)]]} />
      <Label x={rx(XA)} y={YA + 205} center={false} start={w(0, 'none')} color={RED} weight={900}>none at the center?</Label>
      {/* B */}
      <EqSplit x={rx(XB)} y={YA + 95} end={L(2)} parts={[[T`44`, w(1, 'leaves')], [T`-\,8`, w(1, 'eight')], [T`= 36`, w(1, 'triangles')]]} />
      <Label x={rx(XB)} y={YA + 205} center={false} start={w(1, 'center')} end={L(2)} color={RED} weight={900}>center left out</Label>
      <EqSplit x={rx(XB)} y={YA + 95} parts={[[T`9 \times 4 =`, w(2, 'get')], [T`36`, w(2, 'get', 0, 10)]]} />
      <Label x={rx(XB)} y={YA + 205} center={false} start={w(2, 'stopped')} color={RED} weight={900}>stopped at upright</Label>
      {/* C */}
      <EqSplit x={rx(XA)} y={YB + 95} parts={[[T`36`, w(3, 'adds')], [T`+\,4`, w(3, 'four')], [T`= 40`, w(3, 'four', 0, 12)]]} />
      <Label x={rx(XA)} y={YB + 205} center={false} start={w(3, 'forgets')} color={RED} weight={900}>center’s 4 forgotten</Label>
      {/* E */}
      <EqSplit x={rx(XB)} y={YB + 95} parts={[[T`36`, w(4, 'thirty-six')], [T`+\,4`, w(4, 'plus')], [T`+\,8`, w(4, 'plus', 0, 0, 1)], [T`= 48`, w(4, 'plus', 0, 6, 1)]]} />
      <Label x={rx(XB)} y={YB + 205} center={false} start={w(4, 'twice')} color={RED} weight={900}>side middles twice</Label>
    </>
  );
};
const Vis: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => (useCurrentFrame() >= from ? <>{children}</> : null);

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const top = wf(scene, 0, 'top right'), ask = wf(scene, 0, 'how many');
  const k = ease(f, ask - 18, 22);
  const P = mkP(960 + (560 - 960) * k, 480 + (470 - 480) * k, 220);
  return (
    <>
      <Stage>
        <Glow P={P} d={GONE} start={top - 14} end={top + 34} color={AMB} />
        <GridDots P={P} r={15} shrink={{ [key(GONE)]: top + 24 }} />
      </Stage>
      <div style={{ position: 'absolute', left: 1010, top: 200, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, ask, 10) }}>
        {VTEXT}
      </div>
      <Chip x={1010} y={580} start={wf(scene, 0, 'eight')} color={GRN} size={56}>8 dots left</Chip>
    </>
  );
};

// ---------- variant answer ----------
const HIT: D[] = [[0, 2], [1, 2], [2, 0], [2, 1]]; // shared a row or a column with the missing dot
const KEEP: D[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const P = PD;
  const [gx, gy] = P(GONE);
  const ringEnd = w(1, 'have');
  const cAt = w(3, 'center'), lost = [w(3, 'right pair'), w(3, 'top pair')]; // CEN4[1] = right pair, CEN4[2] = top pair
  const s4 = w(4, 'four');
  const chime = L(6) + scene.lines[6].frames;
  return (
    <>
      <Stage>
        <circle cx={gx} cy={gy} r={26} fill="none" stroke="#9aa3b5" strokeWidth={5} strokeDasharray="7 7" />
        {/* L1 */}
        <Glow P={P} d={GONE} start={w(0, 'missing')} end={L(1)} color="#9aa3b5" r={40} />
        {HIT.map((d, i) => <Glow key={key(d)} P={P} d={d} start={i < 2 ? w(0, 'two dots') + i * 6 : w(0, 'two more') + (i - 2) * 6} end={ringEnd} color={AMB} r={30} />)}
        {/* L2: the top middle dot as the square corner */}
        <Glow P={P} d={[1, 2]} start={ringEnd} end={w(1, 'each')} color={AMB} />
        <Glow P={P} d={[0, 2]} start={w(1, 'one partner')} end={w(1, 'each')} color={GRN} r={30} />
        {KEEP.filter((d) => d[0] === 1).map((d) => <Glow key={key(d)} P={P} d={d} start={w(1, 'two the')} end={w(1, 'each')} color={GRN} r={30} />)}
        {/* L4: the center's slanted four; the right and top pairs go */}
        {CEN4.map(([a, b], i) => {
          const gone = i === 1 || i === 2 ? lost[i - 1] : INF;
          return (
            <g key={i}>
              <Tri P={P} c={CENTER} a={a} b={b} start={cAt} end={gone === INF ? L(4) : gone + 6} dur={10} mark={gone === INF} />
              {gone !== INF && <Tri P={P} c={CENTER} a={a} b={b} start={gone} end={gone + 36} dur={2} color={RED} mark={false} />}
            </g>
          );
        })}
        {/* L5: the four at the side middles */}
        {SIDEM.map(([c, a, b], i) => <Tri key={i} P={P} c={c} a={a} b={b} start={s4 + i * 18} ghostAt={i < 3 ? s4 + (i + 1) * 18 : INF} ghost={0.45} dur={10} />)}
        <GridDots P={P} skip={[GONE]} />
      </Stage>
      {/* L1 */}
      <Chip x={RX} y={200} soft color={AMB} start={w(0, 'two dots')} end={L(1)}>same row: 2 dots</Chip>
      <Chip x={RX} y={305} soft color={AMB} start={w(0, 'two more')} end={L(1)}>same column: 2 dots</Chip>
      {/* L2 */}
      {HIT.map((d) => <Num key={key(d)} P={P} d={d} value="2" start={w(1, 'each')} end={L(3)} color={AMB} />)}
      <EqSplit x={RX} y={130} parts={[[T`1`, w(1, 'one partner')], [T`\times\,2`, w(1, 'two the')], [T`= 2`, w(1, 'two triangles')]]} />
      <EqSplit x={RX} y={220} parts={[[T`4 \times 2 =`, w(1, 'each')], [T`8`, w(1, 'eight')]]} />
      {/* L3 */}
      {KEEP.map((d) => <Num key={key(d)} P={P} d={d} value="4" start={w(2, 'four triangles')} end={L(3)} />)}
      <EqSplit x={RX} y={310} parts={[[T`4`, w(2, 'four')], [T`\times\,4 =`, w(2, 'four triangles')], [T`16`, w(2, 'sixteen')]]} />
      <EqSplit x={RX} y={400} parts={[[W('upright:'), w(2, "that's")], [T`8 + 16 =`, w(2, "that's")], [T`24`, w(2, 'twenty-four')]]} wcolor={GRN} />
      {/* L4-L5 */}
      <EqSplit x={RX} y={500} wcolor={VIO} parts={[[W('center:'), w(3, 'two of')], [T`2`, w(3, 'two of')]]} />
      <EqSplit x={RX} y={590} wcolor={VIO} parts={[[W('side middles:'), s4], [T`4`, s4]]} />
      {/* L6-L7 */}
      <EqSplit x={RX} y={710} size={76} lastColor={OK} parts={[[T`24`, w(5, 'twenty-four')], [T`+\,2`, w(5, 'plus')], [T`+\,4`, w(5, 'plus', 0, 0, 1)], [T`= 30`, L(6)]]} />
      <Confetti x={1770} y={580} start={chime} seed={30} />
      <Chime start={chime} />
    </>
  );
};

// ---------- recap ----------
const LegIcon: React.FC<{ x: number; y: number; color: string; slant?: boolean; start: number }> = ({ x, y, color, slant = false, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', overflow: 'visible', left: x, top: y, opacity: ease(f, start, 10), transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '50% 50%' }} width={200} height={200} viewBox="-100 -100 200 200">
      <g transform={slant ? 'rotate(45)' : ''}>
        <polyline points="-70,70 -70,-70" fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" />
        <polyline points="-70,70 70,70" fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" />
        <polyline points="-70,34 -34,34 -34,70" fill="none" stroke={INK} strokeWidth={6} />
      </g>
    </svg>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 260, top: 170, width: 1400, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 48px', fontSize: 62, fontWeight: 800, lineHeight: 1.25, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Sort right triangles by their legs: <span style={{ color: GRN }}>upright first</span>, then <span style={{ color: VIO }}>slanted</span>.
        </div>
      </Win>
      <LegIcon x={560} y={440} color={GRN} start={wf(scene, 0, 'upright')} />
      <Label x={660} y={650} start={wf(scene, 0, 'upright')} end={L2} color={GRN} weight={900} size={60}>upright</Label>
      <LegIcon x={1160} y={440} color={VIO} slant start={wf(scene, 0, 'slanted')} />
      <Label x={1260} y={650} start={wf(scene, 0, 'slanted')} end={L2} color={VIO} weight={900} size={60}>slanted</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Find every square corner!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-upright': Upright,
  'sol1-slanted': Slanted,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 9 star stickers and one loose square-corner mark. No triangle, no number.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Where’s", 'the', <span key="c" style={{ color: RED }}>Corner?</span>]}>
    <svg width={660} height={600} viewBox="0 0 660 600">
      <Stars P={mkP(220, 300, 165)} r={56} />
      <text x={565} y={300} textAnchor="middle" fontSize={260} fontWeight={900} fill={VIO}>?</text>
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <polyline points="510,370 510,500 640,500" strokeWidth={18} />
        <polyline points="510,455 555,455 555,500" strokeWidth={9} />
      </g>
    </svg>
  </ThumbFrame>
);
