import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-shaded-corner-parallelogram';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const ALW = -100; // "always on" start frame (stills such as the thumbnail render frame 0)
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a524';
const RED = C.red;
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, f]) =>
    w.includes('-') ? w.split('-').map((x, k) => [x, f + k * 8] as [string, number]) : [[w, f] as [string, number]],
  );

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#e08a00}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks (html) ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.85, fontWeight: 800, color: INK }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center && w ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the figure (svg, 1920x1080 space), OFF-SCALE on purpose ----------
type Pt = [number, number];
type L = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
type Pts = Record<L, Pt> & { u: number };
/** Math coords (y up) -> px. E is drawn at 0.55 of AB (6.6) and, in the variant, 0.6 (7.2); F = AC ∩ DE follows. */
const mkP = (s: number, ox: number, oy: number, ex = 6.6): Pts => {
  const u = 70 * s;
  const m = (x: number, y: number): Pt => [ox + u * x, oy - u * y];
  const t = ex / (ex + 12);
  return { A: m(0, 0), B: m(12, 0), C: m(14, 4), D: m(2, 4), E: m(ex, 0), F: m(14 * t, 4 * t), u };
};
const pts = (p: Pts, k: string): Pt[] => k.split('').map((n) => p[n as L]);
const poly = (ps: Pt[]) => ps.map((q) => `${q[0]},${q[1]}`).join(' ');
const mid = (a: Pt, b: Pt, t = 0.5): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const vis = (f: number, from: number, to: number, d = 10) => ease(f, from, d) * (1 - ease(f, to - 7, 7));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>{children}</svg>
);

const Fill: React.FC<{ p: Pts; k: string; color: string; op?: number; from?: number; to?: number; stroke?: string; sw?: number; dash?: string }> = ({ p, k, color, op = 0.35, from = ALW, to = INF, stroke, sw = 0, dash }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const o = from <= ALW ? 1 : vis(f, from, to);
  return <polygon points={poly(pts(p, k))} fill={color} fillOpacity={op * o} stroke={stroke} strokeWidth={sw} strokeOpacity={o} strokeDasharray={dash} strokeLinejoin="round" />;
};

const Seg: React.FC<{ p: Pts; k: string; color?: string; w?: number; from?: number; to?: number; dash?: string; draw?: number; op?: number }> = ({ p, k, color = INK, w = 5, from = ALW, to = INF, dash, draw = 0, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const [a, b] = pts(p, k);
  const t = draw > 0 ? ease(f, from, draw) : 1;
  const o = from <= ALW ? 1 : vis(f, from, to);
  const e = mid(a, b, t);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o * op} />;
};

const STxt: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; italic?: boolean; weight?: number; halo?: boolean; pulse?: number; children: React.ReactNode }> = ({
  x, y, start = ALW, end = INF, size = 48, color = INK, italic = false, weight = 800, halo = false, pulse = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = start <= ALW ? 1 : vis(f, start, end, 8);
  const pl = f >= pulse ? 1 + 0.35 * Math.sin(Math.PI * Math.min(1, (f - pulse) / 26)) : 1;
  const pp = start <= ALW ? 1 : 0.8 + 0.2 * ease(f, start, 10);
  return (
    <text x={0} y={0} transform={`translate(${x} ${y}) scale(${pl * pp})`} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={weight} fontStyle={italic ? 'italic' : 'normal'} fill={color} opacity={o}
      stroke={halo ? '#fff' : undefined} strokeWidth={halo ? 9 : 0} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
};

/** Round number chip on the figure (a part count, not a length). */
const PartChip: React.FC<{ c: Pt; v: string; color: string; start: number; end?: number; r?: number; size?: number }> = ({ c, v, color, start, end = INF, r = 32, size = 48 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = vis(f, start, end, 6);
  const s = pop(f, start);
  return (
    <g transform={`translate(${c[0]} ${c[1]}) scale(${Math.min(1.1, s)})`} opacity={o}>
      <circle r={r} fill={color} stroke="#fff" strokeWidth={4} />
      <text textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill="#fff">{v}</text>
    </g>
  );
};

const Dot: React.FC<{ c: Pt; color: string; r?: number; start?: number; end?: number }> = ({ c, color, r = 11, start = ALW, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = start <= ALW ? 1 : vis(f, start, end, 8);
  return <circle cx={c[0]} cy={c[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};

const Ring: React.FC<{ c: Pt; color: string; start: number; end?: number; r?: number }> = ({ c, color, start, end = INF, r = 40 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = 1 + 0.25 * Math.sin((f - start) / 5);
  return <circle cx={c[0]} cy={c[1]} r={r * k} fill="none" stroke={color} strokeWidth={6} opacity={vis(f, start, end, 8)} />;
};

/** Angle mark at `at` between the directions towards `a` and `b` (one or two arcs). */
const Arc: React.FC<{ at: Pt; a: Pt; b: Pt; color: string; r?: number; two?: boolean; start: number }> = ({ at: o, a, b, color, r = 52, two = false, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const u1 = unit(o, a), u2 = unit(o, b);
  const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
  const arc = (rr: number) => `M ${o[0] + u1[0] * rr} ${o[1] + u1[1] * rr} A ${rr} ${rr} 0 0 ${sweep} ${o[0] + u2[0] * rr} ${o[1] + u2[1] * rr}`;
  return (
    <g opacity={ease(f, start, 10)}>
      <path d={arc(r)} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
      {two && <path d={arc(r + 14)} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />}
    </g>
  );
};

/** Parallel-arrow marks (two chevrons) at c. */
const Chev: React.FC<{ c: Pt; color: string; start: number }> = ({ c, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g opacity={ease(f, start, 10)} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
      {[-12, 10].map((dx) => <path key={dx} d={`M ${c[0] + dx - 9} ${c[1] - 17} L ${c[0] + dx + 7} ${c[1]} L ${c[0] + dx - 9} ${c[1] + 17}`} />)}
    </g>
  );
};

const LOFF: Record<L, Pt> = { A: [-38, 40], B: [38, 40], C: [40, -16], D: [-40, -18], E: [0, 56], F: [8, -52] };
/** The parallelogram with DE and AC, point labels and the shaded corner (grey until a scene colours it). */
const FigBase: React.FC<{
  p: Pts; deFrom?: number; acFrom?: number; labels?: boolean; lab?: Partial<Record<L, number>>; pulse?: Partial<Record<L, number>>; aefColor?: string; aefOp?: number; fLabel?: boolean; dim?: number;
}> = ({ p, deFrom = ALW, acFrom = ALW, labels = true, lab = {}, pulse = {}, aefColor = '#d9d9d9', aefOp = 1, fLabel = true, dim = 1 }) => (
  <g opacity={dim}>
    <polygon points={poly(pts(p, 'ABCD'))} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <polygon points={poly(pts(p, 'AEF'))} fill="#d9d9d9" />
    {aefColor !== '#d9d9d9' && <polygon points={poly(pts(p, 'AEF'))} fill={aefColor} fillOpacity={aefOp} />}
    <polygon points={poly(pts(p, 'AEF'))} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <Seg p={p} k="DE" w={5} from={deFrom} draw={deFrom > ALW ? 22 : 0} />
    <Seg p={p} k="AC" w={5} from={acFrom} draw={acFrom > ALW ? 22 : 0} />
    <Dot c={p.E} color={INK} r={9} />
    {labels &&
      (['A', 'B', 'C', 'D', 'E', 'F'] as L[]).map((n) =>
        n === 'F' && !fLabel ? null : (
          <STxt key={n} x={p[n][0] + LOFF[n][0]} y={p[n][1] + LOFF[n][1]} start={lab[n] ?? ALW} italic color={INK} pulse={pulse[n] ?? INF}>{n}</STxt>
        ),
      )}
  </g>
);

// ---------- question card and the five value chips (no letters: A-E are points of the figure) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.42, ...fadeUp(f, 0, 8) }}>
      In parallelogram {t('ABCD')}, point {t('E')} is on {t('AB')} with {mk(m1, t(T`AE = 2 \times EB`))}. Segment {t('DE')} crosses diagonal {t('AC')} at {t('F')}. The shaded triangle {t('AEF')} has {mk(m2, 'area 6')}. What is {mk(m3, <>the area of {t('ABCD')}</>)}?
    </div>
  );
};
const CHOICES = ['27', '36', '45', '54', '90'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; hot?: boolean; pad?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, hot = false, pad = 26 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const keep = i === 2 && hot && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: `6px ${pad}px`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, boxShadow: keep ? `0 0 0 6px rgba(33,196,93,0.35)` : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A bar of equal cells; cells appear one by one from `start`. */
const Bar: React.FC<{ x: number; y: number; colors: string[]; cw?: number; ch?: number; start: number; step?: number; end?: number }> = ({ x, y, colors, cw = 120, ch = 56, start, step = 7, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 6, opacity: 1 - ease(f, end - 7, 7) }}>
      {colors.map((c, i) => (
        <div key={i} style={{ width: cw, height: ch, borderRadius: 12, background: c, opacity: ease(f, start + i * step, 8), transform: `scaleX(${0.6 + 0.4 * ease(f, start + i * step, 10)})`, transformOrigin: '0 50%' }} />
      ))}
    </div>
  );
};

// ---------- figure placements ----------
const PF = mkP(1, 100, 480); // solution scenes (left, big)
const PF2 = mkP(1, 100, 480, 7.2); // variant answer

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = mkP(1.15, 396, 640);
  const six = wf(scene, 0, 'six');
  const whole = wf(scene, 0, 'whole');
  const c = mid(p.A, mid(p.E, p.F, 1 / 3), 2 / 3);
  const cen = pts(p, 'AEF').reduce((a, q) => [a[0] + q[0] / 3, a[1] + q[1] / 3] as Pt, [0, 0] as Pt);
  const qc: Pt = [mid(p.B, p.D)[0] + 60, mid(p.B, p.D)[1] - 50];
  void c;
  return (
    <>
      <Svg>
        <FigBase p={p} labels={false} deFrom={INF} acFrom={INF} />
        <STxt x={cen[0]} y={cen[1] + 8} start={six} size={64} color={INK} weight={900} halo>6</STxt>
        {f >= whole && <polygon points={poly(pts(p, 'ABCD'))} fill="none" stroke={VIO} strokeWidth={8} strokeLinejoin="round" opacity={0.5 + 0.5 * Math.sin((f - whole) / 7) ** 2} />}
        {f >= whole && (
          <g transform={`translate(${qc[0]} ${qc[1]}) scale(${pop(f, whole)})`}>
            <circle r={78} fill={VIO} stroke="#fff" strokeWidth={6} />
            <text textAnchor="middle" dominantBaseline="central" fontSize={112} fontWeight={900} fill="#fff">?</text>
          </g>
        )}
      </Svg>
    </>
  );
};

// ---------- question ----------
const QFIG = mkP(0.75, 100, 580);
const Question: SceneComponent = ({ scene }) => {
  const choice = [wf(scene, 4, 'twenty seven'), wf(scene, 4, 'thirty six'), wf(scene, 4, 'forty five'), wf(scene, 4, 'fifty four'), wf(scene, 4, 'ninety')];
  const aeMark = wf(scene, 1, 'two times');
  const cen = pts(QFIG, 'AEF').reduce((a, q) => [a[0] + q[0] / 3, a[1] + q[1] / 3] as Pt, [0, 0] as Pt);
  const a6 = wf(scene, 3, 'area six');
  const dl = wf(scene, 2, 'segment');
  const al = wf(scene, 2, 'diagonal');
  return (
    <>
      <Svg>
        <FigBase p={QFIG} deFrom={dl} acFrom={al}
          lab={{ A: wf(scene, 1, 'parallelogram', 0, 6), B: wf(scene, 1, 'parallelogram', 0, 6), C: wf(scene, 1, 'parallelogram', 0, 6), D: wf(scene, 1, 'parallelogram', 0, 6), E: wf(scene, 1, 'point e', 1), F: wf(scene, 2, 'point f', 1) }}
          pulse={{ E: wf(scene, 1, 'two times'), F: wf(scene, 2, 'point f', 1) }} />
        <STxt x={cen[0]} y={cen[1] + 6} size={56} weight={900} halo pulse={a6}>6</STxt>
      </Svg>
      <QCard x={950} y={140} w={930} sz={48} m1={aeMark} m2={a6} m3={wf(scene, 3, 'what is the area')} />
      <ChoiceRow x={950} y={640} size={54} start={12} pulses={choice} />
    </>
  );
};

// ---------- asked ----------
const AFIG = mkP(0.58, 110, 770);
const Asked: SceneComponent = ({ scene }) => {
  const three = wf(scene, 0, 'three equal parts');
  const two = wf(scene, 0, 'two of them');
  const one = wf(scene, 0, 'one makes');
  const BX = 800, BY = 560, CW = 135;
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={385} size={48} />
      <Svg><FigBase p={AFIG} /></Svg>
      <Label x={BX} y={492} center={false} size={48} color={INK} start={three}>AB: 3 equal parts</Label>
      <Bar x={BX} y={BY} colors={[GRN, GRN, VIO]} cw={CW} start={three + 4} step={9} />
      <Label x={BX + CW} y={BY + 66} size={48} color={GRN} start={two} w={2 * CW}>AE: 2</Label>
      <Label x={BX + 2.5 * CW + 6} y={BY + 66} size={48} color={VIO} start={one}>EB: 1</Label>
      <EqSplit x={1270} y={540} parts={[[T`\text{Know: } [AEF] = 6`, wf(scene, 1, 'we know')]]} size={56} />
      <EqSplit x={1270} y={660} parts={[[T`\text{Want: } [ABCD] = ?`, wf(scene, 1, 'we want')]]} size={56} />
    </>
  );
};

// ---------- pause cards ----------
const PFIG = mkP(0.65, 100, 770);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} />
    <ChoiceRow x={60} y={470} size={48} />
    <Svg><FigBase p={PFIG} /></Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the bowtie ----------
const Bowtie: SceneComponent = ({ scene }) => {
  const p = PF;
  const a = wf(scene, 0, 'a e f');
  const c = wf(scene, 0, 'c d f');
  const par = wf(scene, 1, 'parallel');
  const ang = wf(scene, 1, 'matching angles');
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const cmp = wf(scene, 2, 'compare');
  const bx = 100, by1 = 585, by2 = 725;
  const CW = 114;
  const two = wf(scene, 3, 'two parts');
  const sidePt = (a_: Pt, b_: Pt, d: number, k: number): Pt => {
    const m = mid(a_, b_, k);
    const u = unit(a_, b_);
    return [m[0] + u[1] * d, m[1] - u[0] * d]; // left-hand normal of a->b (screen)
  };
  return (
    <>
      <Svg>
        <FigBase p={p} aefColor={GRN} aefOp={0.35} lab={{}} />
        <Fill p={p} k="AEF" color={GRN} op={0.35} from={a} />
        <Fill p={p} k="CDF" color={VIO} op={0.28} from={c} />
        {/* L2: parallel sides, matching angles */}
        <Seg p={p} k="AB" color={AMB} w={9} from={par} to={L3} />
        <Seg p={p} k="DC" color={AMB} w={9} from={par} to={L3} />
        <Chev c={mid(p.A, p.B, 0.8)} color={AMB} start={par} />
        <Chev c={mid(p.D, p.C, 0.5)} color={AMB} start={par} />
        <Arc at={p.A} a={p.B} b={p.C} color={AMB} start={ang} r={120} />
        <Arc at={p.C} a={p.D} b={p.A} color={AMB} start={ang} r={120} />
        <Arc at={p.E} a={p.A} b={p.D} color="#e0457b" two start={ang + 10} r={60} />
        <Arc at={p.D} a={p.C} b={p.E} color="#e0457b" two start={ang + 10} r={60} />
        {/* L3: compare AE with CD */}
        <Seg p={p} k="AE" color={GRN} w={12} from={cmp} to={L4} />
        <Seg p={p} k="DC" color={VIO} w={12} from={cmp + 14} to={L4} />
        {/* L5: part chips */}
        <PartChip c={sidePt(p.A, p.F, 52, 0.5)} v="2" color={GRN} start={wf(scene, 4, 'is two', 1)} />
        <PartChip c={sidePt(p.F, p.C, 52, 0.5)} v="3" color={VIO} start={wf(scene, 4, 'two to three', 2)} />
        <PartChip c={sidePt(p.F, p.E, 52, 0.5)} v="2" color={GRN} start={wf(scene, 4, 'is two', 1, 0, 1)} />
        <PartChip c={sidePt(p.D, p.F, 52, 0.5)} v="3" color={VIO} start={wf(scene, 4, 'two to three', 2, 0, 1)} />
      </Svg>
      <Chip x={1200} y={170} start={wf(scene, 0, 'bowtie')} color={VIO} size={52}>bowtie</Chip>
      <Chip x={1200} y={300} start={wf(scene, 1, 'same shape')} end={L3} color={AMB} soft size={52}>same shape!</Chip>
      <Chip x={1200} y={300} start={cmp} end={L4} color={INK} soft size={52}><span style={{ color: GRN }}>AE</span> ⟷ <span style={{ color: VIO }}>CD</span></Chip>
      {/* L4: the bars */}
      <Label x={bx} y={by1 + 2} center={false} size={48} start={wf(scene, 3, 'as long as')}>AB</Label>
      <Bar x={bx + 90} y={by1} colors={[GRN, GRN, VIO]} cw={CW} start={wf(scene, 3, 'as long as')} step={8} />
      <Label x={bx + 90 + CW + 3} y={by1 + 62} size={48} color={GRN} start={two}>AE: 2</Label>
      <Label x={bx} y={by2 + 2} center={false} size={48} start={wf(scene, 3, 'as long as')}>CD</Label>
      <Bar x={bx + 90} y={by2} colors={[VIO, VIO, VIO]} cw={CW} start={wf(scene, 3, 'three parts')} step={8} />
      <Label x={bx + 90 + 3 * CW + 40} y={by2 + 2} center={false} size={48} color={VIO} start={wf(scene, 3, 'three parts', 0, 8)}>CD: 3</Label>
      <EqSplit x={1180} y={420} parts={[[T`${gc('AE')} : ${vc('CD')} =`, wf(scene, 3, 'compare')], [T`2 : 3`, wf(scene, 3, 'compare two to three', 1)]]} size={60} lastColor={INK} />
      {/* L5: rows */}
      <EqSplit x={1180} y={540} parts={[[T`AF : FC =`, wf(scene, 4, 'a f to f c')], [T`2 : 3`, wf(scene, 4, 'two to three', 0)]]} size={60} />
      <EqSplit x={1180} y={660} parts={[[T`EF : FD =`, wf(scene, 4, 'e f to f d')], [T`2 : 3`, wf(scene, 4, 'two to three', 0, 0, 1)]]} size={60} />
    </>
  );
};

// ---------- solution 1: areas ----------
const Areas: SceneComponent = ({ scene }) => {
  const p = PF;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const a = wf(scene, 0, 'a e f');
  const d = wf(scene, 0, 'a f d');
  const bases = wf(scene, 0, 'bases');
  const dir = unit(p.E, p.D);
  const t = ((p.A[0] - p.E[0]) * dir[0] + (p.A[1] - p.E[1]) * dir[1]);
  const foot: Pt = [p.E[0] + dir[0] * t, p.E[1] + dir[1] * t];
  const hh = wf(scene, 1, 'same height');
  const cenAEF = pts(p, 'AEF').reduce((q, r) => [q[0] + r[0] / 3, q[1] + r[1] / 3] as Pt, [0, 0] as Pt);
  const six = wf(scene, 2, 'is six');
  const each = wf(scene, 2, 'each part is three', 3);
  const three = wf(scene, 2, 'three parts');
  const nine = wf(scene, 2, 'nine');
  const ae = pts(p, 'AED').reduce((q, r) => [q[0] + r[0] / 3, q[1] + r[1] / 3] as Pt, [0, 0] as Pt);
  return (
    <>
      <Svg>
        <FigBase p={p} aefColor={GRN} aefOp={0.35} />
        <Fill p={p} k="AEF" color={GRN} op={0.35} from={a} />
        <Fill p={p} k="AFD" color={AMB} op={0.3} from={d} />
        <Seg p={p} k="EF" color={GRN} w={12} from={bases} to={L2} />
        <Seg p={p} k="FD" color={AMB} w={12} from={bases + 20} to={L2} />
        {/* L2: shared height from A to line DE */}
        <Seg p={{ ...p, E: foot } as Pts} k="AE" color={INK} w={5} dash="14 10" from={hh} to={L3} />
        <Fill p={p} k="AED" color="none" op={0} stroke={INK} sw={8} from={wf(scene, 3, 'a e d')} />
        {/* L3: part chips */}
        <STxt x={cenAEF[0]} y={cenAEF[1] + 6} start={six} end={each} size={56} weight={900} halo>6</STxt>
        <PartChip c={[cenAEF[0] - 70, cenAEF[1] + 6]} v="3" color={GRN} start={each} end={L4} />
        <PartChip c={[cenAEF[0] + 70, cenAEF[1] + 6]} v="3" color={GRN} start={each + 6} end={L4} />
        {[0, 1, 2].map((k) => (
          <PartChip key={k} c={[205 + k * 70, 372]} v="3" color={AMB} start={three + k * 8} end={L4} />
        ))}
        <STxt x={290} y={290} start={nine} end={L4} size={64} weight={900} color={INK} halo>9</STxt>
        <STxt x={ae[0]} y={ae[1] + 20} start={wf(scene, 3, 'fifteen')} size={72} weight={900} halo>15</STxt>
      </Svg>
      <Chip x={1180} y={440} start={hh} end={L3} color={AMB} soft size={52}>same height</Chip>
      <EqSplit x={1180} y={300} parts={[[T`${gc('AEF')} : ${ac('AFD')} =`, wf(scene, 1, 'their areas')], [T`2 : 3`, wf(scene, 1, 'two to three')]]} size={60} />
      <EqSplit x={1180} y={440} parts={[[T`6 +{}`, wf(scene, 3, 'six')], [T`9 =`, wf(scene, 3, 'nine')], [T`15`, wf(scene, 3, 'fifteen')]]} size={64} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: the whole ----------
const Whole: SceneComponent = ({ scene }) => {
  const p = PF;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const aed = wf(scene, 0, 'a e d');
  const hh = wf(scene, 0, 'same height');
  const foot: Pt = [p.D[0], p.A[1]];
  const end = lineEnd(scene, 4);
  return (
    <>
      <Svg>
        <FigBase p={p} />
        <Fill p={p} k="AED" color={GRN} op={0.3} from={aed} stroke={GRN} sw={6} />
        <Seg p={{ ...p, A: p.D, B: foot } as Pts} k="AB" color={INK} w={5} dash="14 10" from={hh} />
        <STxt x={p.D[0] + 34} y={(p.D[1] + foot[1]) / 2} start={hh} size={52} italic>h</STxt>
        <Seg p={p} k="AE" color={GRN} w={12} from={wf(scene, 1, 'its base')} />
      </Svg>
      <ChoiceRow x={1180} y={140} size={48} pad={18} start={wf(scene, 0, 'now')} greenAt={L5 + 2} hot />
      <EqSplit x={1180} y={250} end={L3} parts={[[T`AE = \dfrac{2}{3}\,AB`, wf(scene, 1, 'two thirds')]]} size={60} />
      <EqSplit x={100} y={620} end={L3} parts={[[T`\text{triangle} =`, wf(scene, 1, 'a triangle')], [T`\dfrac12`, wf(scene, 1, 'one half')], [T`{}\times \text{base} \times \text{height}`, wf(scene, 1, 'base times height')]]} size={56} />
      <EqSplit x={100} y={620} parts={[[T`AED =`, wf(scene, 2, 'a e d')], [T`\dfrac12`, wf(scene, 2, 'one half')], [T`{}\times \dfrac23`, wf(scene, 2, 'two thirds')], [T`{}= \dfrac13 \text{ of } ABCD`, wf(scene, 2, 'one third')]]} size={60} />
      <EqSplit x={1180} y={250} parts={[[T`\dfrac13 \text{ of } ABCD =`, wf(scene, 3, 'one third')], [T`15`, wf(scene, 3, 'fifteen')]]} size={56} />
      <EqSplit x={1180} y={410} parts={[[T`ABCD =`, wf(scene, 3, 'so the whole')], [T`3 \times{}`, wf(scene, 3, 'three times')], [T`15`, wf(scene, 3, 'times fifteen', 1)], [T`={}`, L5 + 2], [T`45`, L5 + 4]]} size={56} lastColor={OK} />
      <Badge x={1560} y={640} value="45" start={L5 + 2} />
      <Confetti x={1560} y={640} start={L5 + 2} seed={45} />
      <Chime start={end} />
      <Label x={1560} y={790} start={at(scene, 5)} size={52} color={OK} weight={900}>the third choice</Label>
    </>
  );
};

// ---------- solution 2: fractions of the whole ----------
const P2 = mkP(0.8, 80, 470);
const Sol2: SceneComponent = ({ scene }) => {
  const p = P2;
  const L6 = at(scene, 5);
  const L7 = at(scene, 6);
  const l = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const abc = l(1, 'triangle a b c', 1);
  const aec = l(2, 'a e c');
  const foot: Pt = [p.C[0], p.A[1]];
  const cp = (a: Pt, b: Pt, d: number): Pt => {
    const m = mid(a, b);
    const u = unit(a, b);
    return [m[0] + u[1] * d, m[1] - u[0] * d];
  };
  return (
    <>
      <Svg>
        <FigBase p={p} />
        <Fill p={p} k="ABC" color={VIO} op={0.2} from={abc} />
        <Seg p={p} k="AC" color={VIO} w={10} from={l(1, 'diagonal')} />
        <Fill p={p} k="AEC" color={GRN} op={0.3} from={aec} />
        <Seg p={{ ...p, A: p.C, B: foot } as Pts} k="AB" color={INK} w={5} dash="14 10" from={l(2, 'height from c')} />
        <Seg p={{ ...p, A: p.B, B: foot } as Pts} k="AB" color={INK} w={5} dash="14 10" from={l(2, 'height from c')} />
        <PartChip c={cp(p.A, p.F, 52)} v="2" color={GRN} start={l(3, 'a f is')} />
        <PartChip c={cp(p.F, p.C, 52)} v="3" color={VIO} start={l(3, 'a f is', 0, 24)} />
        <Fill p={p} k="AEF" color={GRN} op={0.45} from={l(3, 'so triangle')} />
      </Svg>
      <Label x={980} y={110} center={false} w={880} size={48} color={INK} start={l(0, 'second way')} end={L6}>What fraction of the whole is <span style={{ color: GRN }}>AEF</span>?</Label>
      <EqSplit x={980} y={190} end={L6} parts={[[T`ABC =`, abc], [T`\dfrac12 \text{ of } ABCD`, l(1, 'is one half', 2)]]} size={56} />
      <EqSplit x={980} y={340} end={L6} parts={[[T`AEC =`, aec], [T`\dfrac23 \text{ of } ABC`, l(2, 'two thirds', 0, 0, 1)]]} size={56} />
      <EqSplit x={980} y={490} end={L6} parts={[[T`AF = \dfrac25\,AC`, l(3, 'two fifths')]]} size={56} />
      <EqSplit x={980} y={640} end={L6} parts={[[T`AEF = \dfrac25 \text{ of } AEC`, l(3, 'two fifths', 0, 0, 1)]]} size={56} />
      <EqSplit x={100} y={650} end={L6} parts={[[T`\dfrac12`, l(4, 'one half')], [T`{}\times \dfrac23`, l(4, 'two thirds')], [T`{}\times \dfrac25`, l(4, 'two fifths')], [T`{}= \dfrac{2}{15}`, l(4, 'two over fifteen')]]} size={60} />
      <EqSplit x={980} y={190} parts={[[T`\dfrac{2}{15} \text{ of whole} =`, l(5, 'two fifteenths')], [T`6`, l(5, 'is six', 1)]]} size={56} />
      <EqSplit x={980} y={350} parts={[[T`\dfrac{1}{15} =`, l(5, 'one fifteenth')], [T`3`, l(5, 'is three', 1)]]} size={56} />
      <EqSplit x={980} y={520} parts={[[T`15 \times 3 =`, l(5, 'and fifteen')], [T`45`, l(5, 'forty five')]]} size={64} lastColor={OK} />
      <Chip x={960} y={660} center start={L7} color={VIO} soft size={52}>When to use it</Chip>
      <Label x={960} y={750} start={l(6, 'one fraction chain')} size={52} color={INK}>one fraction chain: shaded piece → whole</Label>
    </>
  );
};

// ---------- traps ----------
const P3 = mkP(0.75, 60, 400);
const TRAP_VALS = ['36', '27', '54', '90'];
const TrapIdx: React.FC<{ active: [number, number][]; strike: number[] }> = ({ active, strike }) => {
  const f = useCurrentFrame();
  return (
    <>
      {TRAP_VALS.map((v, i) => {
        const [a, b] = active[i];
        const on = f >= a && f < b;
        const struck = f >= strike[i];
        return (
          <div key={v} style={{ position: 'absolute', left: 60 + i * 190, top: 640, opacity: ease(f, a, 8) * (on ? 1 : 0.5), background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '6px 30px', fontSize: 56, fontWeight: 900, transform: `scale(${on ? 1.06 : 1})` }}>
            {v}
          </div>
        );
      })}
      {TRAP_VALS.map((v, i) => <Strike key={v} x={60 + i * 190 - 6} y={678} w={130} start={strike[i]} />)}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const p = P3;
  const l = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const mAC = mid(p.A, p.C);
  const hd = (c: Pt, v: string, s: number, e: number) => <Chip x={c[0]} y={c[1]} start={s} end={e} color={RED} soft size={64}>{v}</Chip>;
  const X = 980;
  const cbar = [GRN, GRN, VIO];
  return (
    <>
      <Svg>
        <FigBase p={p} />
        {/* L1-L3: the middle of AC */}
        <Dot c={mAC} color={RED} r={14} start={l(0, 'middle')} end={L(2) + 30} />
        <STxt x={mAC[0] + 70} y={mAC[1] + 52} start={l(0, 'middle')} end={L(2) + 30} size={48} color={RED}>middle?</STxt>
        <Ring c={p.F} color={OK} start={l(2, 'two fifths')} end={L(3)} r={30} />
        <STxt x={mid(p.A, p.F)[0] - 35} y={mid(p.A, p.F)[1] - 75} start={l(2, 'two fifths')} end={L(3)} size={48} color={OK} halo>2/5 of AC</STxt>
      </Svg>
      <TrapIdx active={[[l(0, 'thirty six', 0, -4), L(3)], [L(3), L(5)], [L(5), L(6)], [L(7), INF]]} strike={[l(2, 'but', 0, 4), l(6, 'not'), l(6, 'not', 0, 10), l(7, 'two over fifteen', 0, 4)]} />
      {/* 36 card */}
      <Card x={X - 30} y={150} w={920} h={640} start={l(0, 'thirty six', 0, -4)} end={L(3)} />
      {hd([X, 165], '36', l(0, 'thirty six'), L(3))}
      <EqSplit x={X} y={250} end={L(3)} parts={[[T`AF = \dfrac12\,AC`, l(0, 'one half')]]} size={56} />
      <EqSplit x={X} y={405} end={L(3)} parts={[[T`\dfrac12`, l(1, 'one half')], [T`{}\times \dfrac23`, l(1, 'two thirds')], [T`{}\times \dfrac12`, l(1, 'is one half', 2)], [T`{}= \dfrac16`, l(1, 'one over six')]]} size={56} />
      <EqSplit x={X} y={580} end={L(3)} parts={[[T`6 \times 6 =`, l(1, 'six times six')], [rc('36'), l(1, 'thirty six')]]} size={60} />
      {/* 27 card */}
      <Card x={X - 30} y={150} w={920} h={700} start={l(3, 'twenty seven', 0, -4)} end={L(5)} />
      {hd([X, 165], '27', l(3, 'twenty seven'), L(5))}
      <Bar x={X} y={262} colors={cbar} cw={100} ch={50} start={l(3, 'just like')} end={L(5)} />
      <Label x={X + 330} y={259} center={false} size={48} start={l(3, 'a b')} end={L(5)}>AE : EB = 2 : 1</Label>
      <EqSplit x={X} y={335} end={L(5)} parts={[[T`${rc('AF : FC = 2 : 1\\ ?')}`, l(3, 'two to one')]]} size={56} />
      <EqSplit x={X} y={425} end={L(5)} parts={[[T`\dfrac12 \times \dfrac23 \times \dfrac23`, l(4, 'shaded part')], [T`= \dfrac29`, l(4, 'two ninths')]]} size={56} />
      <EqSplit x={X} y={610} end={L(5)} parts={[[T`\dfrac19 =`, l(4, 'one ninth')], [T`3`, l(4, 'is three', 1)]]} size={56} />
      <EqSplit x={X} y={750} end={L(5)} parts={[[T`9 \times 3 =`, l(4, 'and nine')], [rc('27'), l(4, 'twenty seven')]]} size={60} />
      {/* 54 card */}
      <Card x={X - 30} y={150} w={920} h={640} start={l(5, 'fifty four', 0, -4)} end={L(6)} />
      {hd([X, 165], '54', l(5, 'fifty four'), L(6))}
      <EqSplit x={X} y={250} end={L(6)} parts={[[T`AF = \dfrac13\,AC`, l(5, 'one third')], [rc('?'), l(5, 'one third', 0, 10)]]} size={56} />
      <EqSplit x={X} y={405} end={L(6)} parts={[[T`\dfrac12 \times \dfrac23 \times \dfrac13`, l(5, 'that gives')], [T`= \dfrac19`, l(5, 'one over nine')]]} size={56} />
      <EqSplit x={X} y={580} end={L(6)} parts={[[T`9 \times 6 =`, l(5, 'nine times six')], [rc('54'), l(5, 'fifty four', 0, 0, 1)]]} size={60} />
      {/* L7: the right comparison */}
      <Win from={l(6, 'comparing') - 6} to={L(7)}>
        <Bar x={X} y={190} colors={[GRN, GRN]} cw={110} ch={50} start={l(6, 'comparing')} />
        <Bar x={X} y={260} colors={[VIO, VIO, VIO]} cw={110} ch={50} start={l(6, 'comparing', 0, 12)} />
        <EqSplit x={X} y={330} parts={[[T`${gc('AE')} : ${vc('CD')} = 2 : 3 \;\checkmark`, l(6, 'two to three', 2)]]} size={56} lastColor={OK} />
        <Bar x={X} y={500} colors={[GRN, GRN]} cw={110} ch={50} start={l(6, 'and not')} />
        <Bar x={X} y={570} colors={[VIO]} cw={110} ch={50} start={l(6, 'and not', 0, 12)} />
        <EqSplit x={X} y={640} parts={[[T`${gc('AE')} : ${vc('EB')} \;${rc('\\times')}`, l(6, 'with e b')]]} size={56} />
      </Win>
      {/* 90 card */}
      <Card x={X - 30} y={150} w={920} h={640} start={l(7, 'ninety', 0, -4)} />
      {hd([X, 165], '90', l(7, 'ninety'), INF)}
      <EqSplit x={X} y={265} parts={[[rc('6'), l(7, 'six')], [rc('\\times 15'), l(7, 'fifteen')], [rc('= 90'), l(7, 'fifteen', 0, 12)]]} size={60} />
      <EqSplit x={X} y={380} parts={[[rc(T`\text{as if } AEF = \dfrac{1}{15}`), l(7, 'one over fifteen')]]} size={56} />
      <EqSplit x={X} y={540} parts={[[T`AEF = \dfrac{2}{15}`, l(7, 'two over fifteen')]]} size={60} lastColor={OK} color={OK} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ marks: number[]; w?: number }> = ({ marks, w = 900 }) => {
  const f = useCurrentFrame();
  const row = (i: number, children: React.ReactNode) => (
    <div style={{ opacity: ease(f, marks[i], 10), transform: `translateY(${(1 - ease(f, marks[i], 12)) * 14}px)`, height: 78, display: 'flex', alignItems: 'center', gap: 14, fontSize: 56, fontWeight: 800 }}>
      {children}
    </div>
  );
  const t = (s_: string) => <Tex tex={s_} size={56} />;
  return (
    <div style={{ position: 'absolute', left: 100, top: 130, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, -5, 8), minWidth: w }}>
      {row(0, <span>Same parallelogram.</span>)}
      {row(1, t(T`AE = 3 \times EB`))}
      {row(2, <><span>Shaded</span>{t(T`[AEF] = 9`)}</>)}
      {row(3, <><span>Area of</span>{t('ABCD')}<span>= ?</span></>)}
    </div>
  );
};
const VP = (ex: number) => mkP(0.8, 560, 740, ex);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = wf(scene, 0, 'three times');
  const ex = 6.6 + 0.6 * ease(f, three, 28);
  const p = VP(ex);
  const nine = wf(scene, 0, 'area nine');
  const cen = pts(p, 'AEF').reduce((q, r) => [q[0] + r[0] / 3, q[1] + r[1] / 3] as Pt, [0, 0] as Pt);
  const L2 = at(scene, 1);
  const q = wf(scene, 1, 'what is');
  return (
    <>
      <Svg>
        <FigBase p={p} />
        <STxt x={cen[0]} y={cen[1] + 6} start={nine} size={64} weight={900} halo>9</STxt>
        {f >= q && (
          <g transform={`translate(${p.B[0] - 60} ${p.C[1] + 60}) scale(${pop(f, q)})`}>
            <circle r={72} fill={VIO} stroke="#fff" strokeWidth={6} />
            <text textAnchor="middle" dominantBaseline="central" fontSize={104} fontWeight={900} fill="#fff">?</text>
          </g>
        )}
      </Svg>
      <VCard marks={[wf(scene, 0, 'same parallelogram'), three, nine, L2]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const p = mkP(0.8, 100, 770, 7.2);
  const cen = pts(p, 'AEF').reduce((q, r) => [q[0] + r[0] / 3, q[1] + r[1] / 3] as Pt, [0, 0] as Pt);
  return (
    <>
      <Svg>
        <FigBase p={p} />
        <STxt x={cen[0]} y={cen[1] + 6} size={56} weight={900} halo>9</STxt>
      </Svg>
      <VCard marks={[ALW, ALW, ALW, ALW]} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const p = PF2;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const l = (i: number, ph: string, sk = 0, off = 0, nth = 0) => wf(scene, i, ph, sk, off, nth);
  const bow = l(0, 'bowtie');
  const end = lineEnd(scene, 4);
  const aed = pts(p, 'AED').reduce((q, r) => [q[0] + r[0] / 3, q[1] + r[1] / 3] as Pt, [0, 0] as Pt);
  const cp = (a: Pt, b: Pt, d: number): Pt => {
    const m = mid(a, b);
    const u = unit(a, b);
    return [m[0] + u[1] * d, m[1] - u[0] * d];
  };
  const CW = 86;
  const cenAEF = pts(p, 'AEF').reduce((q, r) => [q[0] + r[0] / 3, q[1] + r[1] / 3] as Pt, [0, 0] as Pt);
  return (
    <>
      <Svg>
        <FigBase p={p} aefColor={GRN} aefOp={0.35} />
        <Fill p={p} k="AEF" color={GRN} op={0.35} from={bow} />
        <Fill p={p} k="CDF" color={VIO} op={0.28} from={bow} />
        <PartChip c={cp(p.F, p.E, -62)} v="3" color={GRN} start={l(1, 'every three')} end={L3} />
        <PartChip c={cp(p.D, p.F, -52)} v="4" color={VIO} start={l(1, 'four parts')} end={L3} />
        <STxt x={cenAEF[0]} y={cenAEF[1] + 6} end={l(1, 'twenty one')} size={56} weight={900} halo>9</STxt>
        <Fill p={p} k="AED" color="none" op={0} stroke={INK} sw={8} from={l(1, 'twenty one')} />
        <STxt x={aed[0]} y={aed[1] + 20} start={l(1, 'twenty one')} size={72} weight={900} halo>21</STxt>
      </Svg>
      <Win from={l(0, 'three parts') - 6} to={L3}>
        <Label x={100} y={582} center={false} size={48} start={l(0, 'three parts')}>AB</Label>
        <Bar x={190} y={580} colors={[GRN, GRN, GRN, VIO]} cw={CW} start={l(0, 'three parts')} step={8} />
        <Label x={190 + 1.5 * CW + 6} y={645} size={48} color={GRN} start={l(0, 'three parts', 0, 10)}>AE: 3</Label>
        <Label x={100} y={722} center={false} size={48} start={l(0, 'four')}>CD</Label>
        <Bar x={190} y={720} colors={[VIO, VIO, VIO, VIO]} cw={CW} start={l(0, 'four')} step={8} />
        <Label x={190 + 4 * CW + 40} y={722} center={false} size={48} color={VIO} start={l(0, 'four', 0, 8)}>CD: 4</Label>
      </Win>
      <EqSplit x={1180} y={200} end={L3} parts={[[T`${gc('AE')} : ${vc('CD')} =`, l(0, 'so the bowtie')], [T`3 : 4`, l(0, 'three to four', 0, 0)]]} size={60} />
      <EqSplit x={1180} y={290} end={L3} parts={[[T`AFD =`, l(1, 'triangle a f d')], [T`\dfrac43`, l(1, 'four thirds')], [T`{}\times 9`, l(1, 'of nine')], [T`{}= 12`, l(1, 'twelve')]]} size={56} />
      <EqSplit x={1180} y={450} end={L3} parts={[[T`9 +{}`, l(1, 'nine plus', 0, 0, 0)], [T`12 =`, l(1, 'plus twelve')], [T`21`, l(1, 'twenty one')]]} size={60} lastColor={OK} />
      <EqSplit x={1180} y={250} end={L4} parts={[[T`AE = \dfrac34\,AB`, l(2, 'three quarters')]]} size={56} />
      <EqSplit x={100} y={640} parts={[[T`AED =`, l(2, 'one half of three quarters', 0, 0)], [T`\dfrac12 \times \dfrac34`, l(2, 'one half')], [T`= \dfrac38 \text{ of } ABCD`, l(2, 'three eighths')]]} size={56} />
      <EqSplit x={1250} y={180} parts={[[T`\dfrac38 =`, l(3, 'three over eight')], [T`21`, l(3, 'twenty one')]]} size={60} />
      <EqSplit x={1250} y={385} parts={[[T`\dfrac18 =`, l(3, 'one over eight')], [T`7`, l(3, 'is seven', 1)]]} size={60} />
      <EqSplit x={1250} y={570} parts={[[T`8 \times 7 =`, l(3, 'eight of those')], [T`56`, L5 + 2]]} size={64} lastColor={OK} />
      <Badge x={1600} y={790} value="56" start={L5 + 2} />
      <Confetti x={1600} y={790} start={L5 + 2} seed={56} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const b = wf(scene, 0, "bowtie's");
  const bt = (cx: number, cy: number) => (
    <g opacity={ease(f, b, 12)} transform={`translate(${cx} ${cy}) scale(${pop(f, b)})`}>
      <polygon points="0,0 -170,-90 -170,90" fill={GRN} fillOpacity={0.55} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
      <polygon points="0,0 170,-90 170,90" fill={VIO} fillOpacity={0.45} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
  return (
    <>
      <Win from={0} to={L2 + 6}>
        <Label x={960} y={200} w={1500} size={64} weight={900} start={wf(scene, 0, 'big idea')} end={L2}>Compare the bowtie's parallel sides → you know where F cuts the diagonal.</Label>
        <Svg>{bt(960, 600)}</Svg>
      </Win>
      <Label x={960} y={250} w={1500} size={68} weight={900} color={GRN} start={wf(scene, 1, 'grow')} end={L3 + 400}>Grow the small piece into the whole, one shared height at a time.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Slide E, watch the bowtie. Happy shading!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-bowtie': Bowtie,
  'sol1-areas': Areas,
  'sol1-whole': Whole,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure, AEF shaded with a big 6. No answer, no choices.
export const Thumb: React.FC = () => {
  const p = mkP(0.64, 40, 300);
  const cen = pts(p, 'AEF').reduce((q, r) => [q[0] + r[0] / 3, q[1] + r[1] / 3] as Pt, [0, 0] as Pt);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Whole', <span key="u">Shape <span style={{ color: RED }}>= ?</span></span>]}>
      <svg width={660} height={396} viewBox="0 0 700 420">
        <g transform="translate(0 30)">
          <FigBase p={p} labels={false} aefColor={GRN} aefOp={0.55} />
          <STxt x={cen[0] - 4} y={cen[1] + 4} size={64} weight={900} color={INK} halo>6</STxt>
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
