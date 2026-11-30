import { createContext, useContext } from 'react';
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

export const SLUG = '2026-11-29-trapezoid-line-gap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // EH
const VIO = C.violet; // EG
const AMB = C.amber; // HF / GF
const BLU = C.blue; // the gap, before the reveal
const OK = C.green; // the gap, after the reveal
const RED = C.red;
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ================= page-level building blocks =================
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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; op?: (f: number) => number; children: React.ReactNode }> = ({ from = 0, to = INF, op, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (op ? op(f) : 1);
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ================= question card and the five chips (no letters: A-H are the figure's points) =================
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: Partial<Record<'ab' | 'dc' | 'de' | 'ef' | 'dg' | 'gh', number>> }> = ({ x = 60, y = 130, w, sz = 48, m = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In trapezoid ABCD, {mk(m.ab ?? INF, 'AB = 20')} is parallel to {mk(m.dc ?? INF, 'DC = 12')}. Point E is on DA with {mk(m.de ?? INF, 'DE = 1/4 DA')}, and segment {mk(m.ef ?? INF, 'EF')} is parallel to AB with F on BC.{' '}
      {mk(m.dg ?? INF, 'Diagonals AC and BD')} cross EF at {mk(m.dg ?? INF, 'G and H')}. What is {mk(m.gh ?? INF, 'GH')}?
    </div>
  );
};

const CH = ['4', '5', '9', '14', '16'];
const CW = 116;
const CP = 130;
const Chips: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; check?: number; cross?: number }> = ({ x, y, start = 0, pulses = [], check = INF, cross = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CP * 5, height: 84, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const ok = i === 0 && f >= check;
        const gp = ok ? Math.min(1.12, pop(f, check)) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: i * CP, top: 0, width: CW, height: 78, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: ok ? OK : C.card, color: ok ? '#fff' : INK,
            border: `4px solid ${ok ? OK : p > 0.05 ? VIO : '#e3e6ee'}`, borderRadius: 18, fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})`, whiteSpace: 'nowrap' }}>
            {c}{ok ? ' ✓' : ''}
          </div>
        );
      })}
      {f >= cross && <div style={{ position: 'absolute', left: 4 * CP - 8, top: 36, width: (CW + 16) * ease(f, cross, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

// ================= the figure (OFF-SCALE on purpose; the bank SVG is to scale) =================
type Pt = readonly [number, number];
const P: Record<'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H', Pt> = { A: [40, 500], B: [840, 500], D: [150, 140], C: [750, 140], E: [122.5, 230], F: [772.5, 230], H: [322.5, 230], G: [572.5, 230] };
const SC = createContext(1);
const useU = () => 1 / useContext(SC);
const HALO = (u: number): React.CSSProperties => ({ paintOrder: 'stroke', stroke: '#fff', strokeWidth: 8 * u, strokeLinejoin: 'round', fontFamily: 'inherit' });

const Fig: React.FC<{ x: number; y: number; s: number; children: React.ReactNode }> = ({ x, y, s, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 1040 * s, height: 550 * s }}>
    <SC.Provider value={s}>
      <svg width={1040 * s} height={550 * s} viewBox="-70 60 1040 550" style={{ overflow: 'visible', position: 'absolute', left: 0, top: 0 }}>{children}</svg>
    </SC.Provider>
  </div>
);

const Tg: React.FC<{ x: number; y: number; t: string; color?: string; a?: 'start' | 'end' | 'middle'; size?: number; start?: number; end?: number; weight?: number; scale?: number }> = ({ x, y, t, color = INK, a = 'middle', size = 56, start = -100, end = INF, weight = 900, scale = 1 }) => {
  const f = useCurrentFrame();
  const u = useU();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 6, 6));
  const k = scale;
  return <text x={x} y={y} textAnchor={a} fontSize={size * u * k} fontWeight={weight} fill={color} opacity={o} style={HALO(u)}>{t}</text>;
};

const Hl: React.FC<{ a: Pt; b: Pt; color: string; w?: number; start: number; end?: number; dur?: number; dash?: boolean; op?: number; pulse?: boolean }> = ({ a, b, color, w = 10, start, end = INF, dur = 14, dash = false, op = 1, pulse = false }) => {
  const f = useCurrentFrame();
  const u = useU();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const o = (1 - ease(f, end - 6, 6)) * op * (pulse ? 0.65 + 0.35 * Math.sin((f - start) / 3) : 1);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w * u} strokeLinecap="round" strokeDasharray={dash ? `${14 * u} ${12 * u}` : undefined} opacity={o} />;
};

const Fill: React.FC<{ pts: Pt[]; color: string; start: number; end?: number; op?: number }> = ({ pts, color, start, end = INF, op = 0.2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} opacity={op * ease(f, start, 12) * (1 - ease(f, end - 6, 6))} />;
};

/** A shrunk copy slides out of a big triangle (apex stays put). */
const Shrink: React.FC<{ apex: Pt; q1: Pt; q2: Pt; k0: number; k1: number; start: number; dur?: number; color: string; end?: number }> = ({ apex, q1, q2, k0, k1, start, dur = 36, color, end = INF }) => {
  const f = useCurrentFrame();
  const u = useU();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const k = k0 + (k1 - k0) * p;
  const m = (q: Pt): Pt => [apex[0] + k * (q[0] - apex[0]), apex[1] + k * (q[1] - apex[1])];
  const pts = [apex, m(q1), m(q2)].map((q) => q.join(',')).join(' ');
  const done = p >= 1;
  return <polygon points={pts} fill={color} fillOpacity={done ? 0.3 : 0.12} stroke={color} strokeWidth={7 * u} strokeDasharray={done ? undefined : `${16 * u} ${10 * u}`} strokeLinejoin="round" opacity={ease(f, start, 6) * (1 - ease(f, end - 6, 6))} />;
};

/** Bracket over / under EF with an optional label. */
const Br: React.FC<{ x1: number; x2: number; y: number; side: 'above' | 'below'; color: string; label?: string; start: number; lstart?: number; end?: number; pulses?: number[]; lx?: number }> = ({ x1, x2, y, side, color, label, start, lstart, end = INF, pulses = [], lx }) => {
  const f = useCurrentFrame();
  const u = useU();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const t = side === 'above' ? 1 : -1; // tick direction toward EF
  const xm = x1 + (x2 - x1) * p;
  const pu = pulses.reduce((m, s) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 22)))), 0);
  const w = (7 + 6 * pu) * u;
  const o = 1 - ease(f, end - 6, 6);
  const ly = side === 'above' ? y - 22 * u : y + 66 * u;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y} x2={xm} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <line x1={x1} y1={y} x2={x1} y2={y + t * 16 * u} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <line x1={xm} y1={y} x2={xm} y2={y + t * 16 * u} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={p > 0.95 ? 1 : 0} />
      {label !== undefined && lstart !== undefined && f >= lstart && (
        <text x={lx ?? (x1 + x2) / 2} y={ly} textAnchor="middle" fontSize={60 * u * (1 + 0.18 * pu)} fontWeight={900} fill={color} opacity={ease(f, lstart, 8)} style={HALO(u)}>{label}</text>
      )}
    </g>
  );
};

const Ring: React.FC<{ p: Pt; color: string; start: number; dur?: number; r1?: number }> = ({ p, color, start, dur = 26, r1 = 46 }) => {
  const f = useCurrentFrame();
  const u = useU();
  const t = (f - start) / dur;
  if (t < 0 || t >= 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={(10 + (r1 - 10) * t) * u} fill="none" stroke={color} strokeWidth={6 * u} opacity={1 - t} />;
};

const Dt: React.FC<{ p: Pt; color: string; start?: number; end?: number; r?: number }> = ({ p, color, start = -100, end = INF, r = 8 }) => {
  const f = useCurrentFrame();
  const u = useU();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * u * Math.min(1.15, pop(f, start))} fill={color} />;
};

/** Parallel marks (two small chevrons) on a horizontal segment. */
const Pm: React.FC<{ x: number; y: number; color?: string; start: number; end?: number }> = ({ x, y, color = INK, start, end = INF }) => {
  const f = useCurrentFrame();
  const u = useU();
  if (f < start || f >= end) return null;
  const chev = (dx: number) => `${x + dx * u - 7 * u},${y - 12 * u} ${x + dx * u + 5 * u},${y} ${x + dx * u - 7 * u},${y + 12 * u}`;
  return (
    <g opacity={ease(f, start, 8)} fill="none" stroke={color} strokeWidth={5 * u} strokeLinecap="round" strokeLinejoin="round">
      <polyline points={chev(-9)} />
      <polyline points={chev(9)} />
    </g>
  );
};

const Scissors: React.FC<{ x: number; y: number; flip?: boolean; start: number; end?: number }> = ({ x, y, flip = false, start, end = INF }) => {
  const f = useCurrentFrame();
  const u = useU();
  if (f < start || f >= end) return null;
  const s = (flip ? -1 : 1) * u;
  const snip = 14 + 10 * Math.sin((f - start) / 3);
  return (
    <g transform={`translate(${x},${y}) scale(${s * pop(f, start) * (flip ? 1 : 1)}, ${u * pop(f, start)})`} opacity={0.95}>
      <circle cx={-34} cy={-17} r={11} fill="none" stroke={RED} strokeWidth={6} />
      <circle cx={-34} cy={17} r={11} fill="none" stroke={RED} strokeWidth={6} />
      <line x1={-24} y1={-14} x2={snip * 3} y2={8} stroke={RED} strokeWidth={6} strokeLinecap="round" />
      <line x1={-24} y1={14} x2={snip * 3} y2={-8} stroke={RED} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

const Slide: React.FC<{ start: number; dx: number; children: React.ReactNode }> = ({ start, dx, children }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 22);
  return <g transform={`translate(${dx * e},0)`} opacity={1 - ease(f, start + 10, 14)}>{children}</g>;
};

const QTag: React.FC<{ start?: number; end?: number }> = ({ start = -100, end }) => <Tg x={120} y={184} a="end" t="1/4" color={INK} start={start} end={end} size={52} />;

/** The trapezoid, its diagonals, EF, points and labels. */
const LAB: Record<string, { p: Pt; dx: number; dy: number; a: 'start' | 'end' | 'middle' }> = {
  A: { p: P.A, dx: -8, dy: 46, a: 'end' }, B: { p: P.B, dx: 8, dy: 46, a: 'start' }, C: { p: P.C, dx: 10, dy: -14, a: 'start' }, D: { p: P.D, dx: -10, dy: -14, a: 'end' },
  E: { p: P.E, dx: -16, dy: 30, a: 'end' }, F: { p: P.F, dx: 16, dy: 22, a: 'start' }, H: { p: P.H, dx: 0, dy: 64, a: 'middle' }, G: { p: P.G, dx: 0, dy: 64, a: 'middle' },
};
const Base: React.FC<{ labels?: string[]; dim?: Record<string, number>; diag?: number; ef?: number; dots?: string[]; nums?: [string, string]; numAt?: [number, number]; numSize?: number; letterSize?: number; fill?: string; pop12?: boolean }> = ({
  labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], dim = {}, diag = 1, ef = 1, dots = ['E', 'F', 'G', 'H'], nums = ['20', '12'], numAt = [-100, -100], numSize = 56, letterSize = 52, fill = '#fff',
}) => {
  const f = useCurrentFrame();
  const u = useU();
  const poly = [P.A, P.B, P.C, P.D].map((p) => p.join(',')).join(' ');
  return (
    <g>
      <polygon points={poly} fill={fill} stroke={INK} strokeWidth={5 * u} strokeLinejoin="round" />
      <line x1={P.A[0]} y1={P.A[1]} x2={P.C[0]} y2={P.C[1]} stroke="#555" strokeWidth={2.8 * u} opacity={diag} />
      <line x1={P.B[0]} y1={P.B[1]} x2={P.D[0]} y2={P.D[1]} stroke="#555" strokeWidth={2.8 * u} opacity={diag} />
      <line x1={P.E[0]} y1={P.E[1]} x2={P.F[0]} y2={P.F[1]} stroke={INK} strokeWidth={4.5 * u} opacity={ef} />
      {dots.map((k) => <circle key={k} cx={(P as Record<string, Pt>)[k][0]} cy={(P as Record<string, Pt>)[k][1]} r={6.5 * u} fill={INK} opacity={Math.min(ef, dim[k] ?? 1)} />)}
      {labels.map((k) => {
        const l = LAB[k];
        return <text key={k} x={l.p[0] + l.dx * u} y={l.p[1] + l.dy * u} textAnchor={l.a} fontSize={letterSize * u} fontWeight={900} fill={INK} opacity={dim[k] ?? 1} style={HALO(u)}>{k}</text>;
      })}
      <text x={440} y={500 + (numSize + 6) * u} textAnchor="middle" fontSize={numSize * u} fontWeight={900} fill={INK} opacity={ease(f, numAt[0], 8)} style={HALO(u)}>{nums[0]}</text>
      <text x={450} y={140 - numSize * 0.4 * u} textAnchor="middle" fontSize={numSize * u} fontWeight={900} fill={INK} opacity={ease(f, numAt[1], 8)} style={HALO(u)}>{nums[1]}</text>
    </g>
  );
};

// geometry shortcuts
const TRI_DAB: Pt[] = [P.D, P.A, P.B];
const TRI_ADC: Pt[] = [P.A, P.D, P.C];
const TRI_BDC: Pt[] = [P.B, P.D, P.C];
const TRI_CBA: Pt[] = [P.C, P.B, P.A];
const EYA = 205; // brackets above EF
const EYB = 345; // brackets below EF
const GAP_Q = (start: number, lstart = start + 8) => <Br x1={P.H[0]} x2={P.G[0]} y={EYA} side="above" color={BLU} label="?" start={start} lstart={lstart} />;

// ================= intro =================
const Intro: SceneComponent = ({ scene }) => {
  const q = wf(scene, 0, 'piece');
  return (
    <Fig x={440} y={200} s={1}>
      <Base nums={['20', '12']} />
      <Hl a={P.E} b={P.F} color={BLU} w={13} start={wf(scene, 0, 'slice')} end={wf(scene, 0, 'how')} op={0.5} pulse />
      {GAP_Q(q, q + 6)}
    </Fig>
  );
};

// ================= question =================
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const s = 1 - 0.2 * k;
  const x = 440 + (30 - 440) * k;
  const y = 200 + (150 - 200) * k;
  const pulses = ['four', 'five', 'nine', 'fourteen', 'sixteen'].map((w) => wf(scene, 4, w));
  const ab = wf(scene, 1, 'a b'), dc = wf(scene, 1, 'd c'), de = wf(scene, 2, 'one quarter');
  const ef = wf(scene, 3, 'e f'), dg = wf(scene, 3, 'diagonals'), gg = wf(scene, 3, 'g'), gh = wf(scene, 4, 'g h');
  return (
    <>
      <Fig x={x} y={y} s={s}>
        <Base />
        <QTag start={de} />
        <Br x1={P.H[0]} x2={P.G[0]} y={EYA} side="above" color={BLU} label="?" start={-100} lstart={-100} end={22} />
        <Hl a={P.A} b={P.B} color={BLU} w={13} start={ab} end={dc} op={0.55} />
        <Hl a={P.D} b={P.C} color={BLU} w={13} start={dc} end={at(scene, 2)} op={0.55} />
        <Hl a={P.D} b={P.E} color={BLU} w={13} start={de} end={at(scene, 3)} op={0.6} />
        <Ring p={P.E} color={BLU} start={de} />
        <Hl a={P.E} b={P.F} color={BLU} w={13} start={ef} end={dg} op={0.5} />
        <Hl a={P.A} b={P.C} color={VIO} w={9} start={dg} end={at(scene, 4)} op={0.6} />
        <Hl a={P.B} b={P.D} color={GRN} w={9} start={dg + 10} end={at(scene, 4)} op={0.6} />
        <Ring p={P.G} color={VIO} start={gg} />
        <Ring p={P.H} color={GRN} start={wf(scene, 3, 'h')} />
        {GAP_Q(gh, gh + 6)}
      </Fig>
      <QCard x={930} y={130} w={950} m={{ ab, dc, de, ef, dg, gh }} />
      <Chips x={60} y={650} pulses={pulses} />
    </>
  );
};

// ================= asked =================
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wf(scene, 1, 'g'), h = wf(scene, 1, 'h');
  const gap = wf(scene, 2, 'gap');
  return (
    <>
      <Fig x={30} y={150} s={0.8}>
        <Base />
        <QTag />
        <Hl a={P.E} b={P.F} color={BLU} w={13} start={wf(scene, 0, 'third')} end={at(scene, 1)} op={0.5} />
        <Hl a={P.A} b={P.C} color={VIO} w={9} start={g - 10} end={at(scene, 2)} op={0.6} />
        <Hl a={P.B} b={P.D} color={GRN} w={9} start={h - 10} end={at(scene, 2)} op={0.6} />
        <Ring p={P.G} color={VIO} start={g} />
        <Ring p={P.H} color={GRN} start={h} />
        {GAP_Q(gap)}
      </Fig>
      <Chips x={60} y={650} />
      <Label x={960} y={140} start={0} size={56} weight={900} color={C.muted}>What we know</Label>
      <Eq x={960} y={230} start={wf(scene, 0, 'third')} tex={T`EF \parallel AB \parallel DC`} />
      <div style={{ position: 'absolute', left: 960, top: 330, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, opacity: ease(f, wf(scene, 0, 'quarter'), 10) }}>
        <Tex tex={T`\dfrac14`} size={64} /> of the way down from the top
      </div>
      <Eq x={960} y={500} start={g} tex={T`AC \rightarrow ${vc('G')}`} />
      <Eq x={960} y={590} start={h} tex={T`BD \rightarrow ${gc('H')}`} />
      <Eq x={960} y={710} start={gap} tex={T`\text{Find } GH \text{ (the gap)}`} />
    </>
  );
};

// ================= pause cards =================
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={128} w={1840} />
    <Fig x={30} y={455} s={0.68}>
      <Base />
      <QTag />
    </Fig>
    <Chips x={770} y={500} />
    <Countdown scene={scene} seconds={5} x={1670} y={600} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig x={20} y={170} s={0.85}>
      <Base nums={['24', '16']} />
      <QTag />
      {GAP_Q(-100)}
    </Fig>
    <Eq x={950} y={170} start={0} tex={T`AB = 24`} />
    <Eq x={950} y={260} start={0} tex={T`DC = 16`} />
    <Eq x={950} y={350} start={0} tex={T`DE = \dfrac14\, DA`} />
    <Eq x={950} y={520} start={0} tex={T`EF \parallel AB`} />
    <Eq x={950} y={610} start={0} tex={T`GH = \,?`} />
    <Countdown scene={scene} seconds={5} x={1660} y={620} tick={TICK} />
  </>
);

// ================= solution 1: EH =================
const FS = { x: 20, y: 140, s: 0.85 };
const Sol1H: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const eh = wf(scene, 2, 'e h'), db = wf(scene, 1, 'd a b');
  const fiveL = wf(scene, 4, 'five');
  return (
    <>
      <Fig {...FS}>
        <Base diag={0.22} ef={0.3} dim={{ G: 0.3, F: 0.3, C: 0.3 }} />
        <QTag />
        <Hl a={P.B} b={P.D} color={GRN} w={10} start={wf(scene, 1, 'diagonal')} />
        <Fill pts={TRI_DAB} color={GRN} start={db} op={0.2} />
        <Ring p={P.D} color={GRN} start={wf(scene, 1, 'tip')} />
        <Tg x={190} y={104} a="start" t="tip" color={GRN} start={wf(scene, 1, 'tip')} end={at(scene, 2)} size={52} />
        <Tg x={440} y={450} t="base" color={GRN} start={wf(scene, 1, 'base')} end={at(scene, 2)} size={52} />
        <Hl a={P.E} b={P.H} color={GRN} w={12} start={eh} />
        <Pm x={222} y={230} color={GRN} start={wf(scene, 2, 'parallel')} />
        <Pm x={440} y={500} color={GRN} start={wf(scene, 2, 'parallel')} />
        <Ring p={P.E} color={BLU} start={wf(scene, 2, 'quarter')} />
        <Shrink apex={P.D} q1={P.A} q2={P.B} k0={1} k1={0.25} start={wf(scene, 3, 'shrunk')} dur={44} color={GRN} end={L4 + 9999} />
        <Br x1={P.E[0]} x2={P.H[0]} y={EYB} lx={170} side="below" color={GRN} label="5" start={wf(scene, 4, 'e h')} lstart={fiveL} />
      </Fig>
      <Eq x={960} y={190} start={db} end={L4} tex={T`\text{triangle } ${gc('DAB')}`} />
      <Eq x={960} y={290} start={wf(scene, 2, 'parallel')} end={L4} tex={T`${gc('EH')} \parallel AB`} />
      <Eq x={960} y={390} start={wf(scene, 2, 'quarter')} end={L4} tex={T`\dfrac14 \text{ of the way down}`} />
      <Eq x={960} y={190} start={wf(scene, 3, 'd e h')} tex={T`\triangle ${gc('DEH')}: \text{ copy of } \triangle DAB`} />
      <Eq x={960} y={290} start={wf(scene, 3, 'one quarter')} tex={T`\text{shrunk to } \dfrac14`} />
      <EqSplit x={960} y={480} parts={[[T`${gc('EH')} =`, wf(scene, 4, 'e h')], [T`\dfrac14`, wf(scene, 4, 'one quarter')], [T`\times 20 =`, wf(scene, 4, 'twenty')], [T`5`, fiveL]]} lastColor={GRN} />
    </>
  );
};

// ================= solution 1: EG =================
const Sol1G: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const ad = wf(scene, 0, 'a d c');
  const nineL = wf(scene, 3, 'nine');
  return (
    <>
      <Fig {...FS}>
        <Base diag={0.22} ef={0.3} dim={{ G: 0.3, F: 0.3, C: 0.3 }} />
        <QTag />
        <Br x1={P.E[0]} x2={P.H[0]} y={EYB} lx={170} side="below" color={GRN} label="5" start={-100} lstart={-100} />
        <Hl a={P.E} b={P.H} color={GRN} w={12} start={-100} />
        <Hl a={P.A} b={P.C} color={VIO} w={10} start={wf(scene, 0, 'diagonal')} />
        <Fill pts={TRI_ADC} color={VIO} start={ad} op={0.18} />
        <Ring p={P.A} color={VIO} start={wf(scene, 0, 'tip')} />
        <Tg x={450} y={196} t="base" color={VIO} start={wf(scene, 0, 'base')} end={at(scene, 1)} size={52} />
        <Hl a={P.A} b={P.E} color={VIO} w={12} start={wf(scene, 1, 'point')} end={L3} />
        <Tg x={64} y={380} a="end" t="3/4" color={VIO} start={wf(scene, 1, 'three quarters')} end={L3} size={56} />
        <Shrink apex={P.A} q1={P.D} q2={P.C} k0={1} k1={0.75} start={wf(scene, 2, 'shrunk')} dur={36} color={VIO} end={at(scene, 3)} />
        <Hl a={P.E} b={P.G} color={VIO} w={12} start={wf(scene, 3, 'e g')} />
        <Br x1={P.E[0]} x2={P.G[0]} y={EYA} side="above" color={VIO} label="9" start={wf(scene, 3, 'e g')} lstart={nineL} />
      </Fig>
      <Eq x={960} y={190} start={ad} end={L3} tex={T`\text{triangle } ${vc('ADC')}`} />
      <Eq x={960} y={290} start={wf(scene, 1, 'three quarters')} end={L3} tex={T`\dfrac34 \text{ of the way up}`} />
      <Eq x={960} y={190} start={wf(scene, 2, 'a e g')} tex={T`\triangle ${vc('AEG')}: \text{ copy of } \triangle ADC`} />
      <Eq x={960} y={290} start={wf(scene, 2, 'three quarters')} tex={T`\text{shrunk to } \dfrac34`} />
      <EqSplit x={960} y={480} parts={[[T`${vc('EG')} =`, wf(scene, 3, 'e g')], [T`\dfrac34`, wf(scene, 3, 'three quarters')], [T`\times 12 =`, wf(scene, 3, 'twelve')], [T`9`, nineL]]} lastColor={VIO} />
    </>
  );
};

// ================= solution 1: the gap =================
const Sol1Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const w0 = wf(scene, 1, 'walking'), wH = wf(scene, 1, 'h'), wG = wf(scene, 1, 'then');
  const px = P.E[0] + (P.H[0] - P.E[0]) * ease(f, w0 + 8, wH - w0 - 8) + (P.G[0] - P.H[0]) * ease(f, wG, 20);
  const five = wf(scene, 0, 'five'), nine = wf(scene, 0, 'nine');
  return (
    <>
      <Fig {...FS}>
        <Base diag={0.35} ef={0.6} dim={{ F: 0.3, C: 0.3 }} />
        <QTag />
        <Br x1={P.E[0]} x2={P.H[0]} y={EYB} lx={170} side="below" color={GRN} label="5" start={-100} lstart={-100} pulses={[five]} />
        <Hl a={P.E} b={P.H} color={GRN} w={12} start={-100} />
        <Br x1={P.E[0]} x2={P.G[0]} y={EYA} side="above" color={VIO} label="9" start={-100} lstart={-100} pulses={[nine]} />
        {f >= w0 && f < L4 && <circle cx={px} cy={P.E[1]} r={14 * (1 / 0.85)} fill={BLU} stroke="#fff" strokeWidth={3} />}
        <Hl a={P.H} b={P.G} color={BLU} w={14} start={wf(scene, 2, 'five')} end={L4} pulse />
        <Hl a={P.H} b={P.G} color={OK} w={16} start={L4} />
      </Fig>
      <Chips x={60} y={650} start={wf(scene, 2, 'gap')} check={L4} />
      <EqSplit x={960} y={260} size={72} parts={[[T`GH =`, wf(scene, 2, 'gap')], [T`9`, wf(scene, 2, 'nine')], [T`{}- 5`, wf(scene, 2, 'five')], [T`= 4`, L4]]} lastColor={OK} />
      <Confetti x={1560} y={620} start={end} seed={4} />
      <Badge x={1560} y={620} value="4" start={end} />
      <Chime start={end} />
    </>
  );
};

// ================= solution 2: trim both ends =================
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const nineL = wf(scene, 2, 'nine'), five4 = wf(scene, 3, 'five');
  const gF = wf(scene, 4, 'g f'), five5 = wf(scene, 4, 'five');
  const trim = wf(scene, 5, 'off');
  const green = wf(scene, 5, 'leaves');
  const f = useCurrentFrame();
  const flash = (s: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 26)));
  const same = wf(scene, 4, 'same');
  const fl = flash(same);
  return (
    <>
      <Fig {...FS}>
        <Base diag={0.4} ef={0.7} />
        <QTag end={L(3)} />
        {/* L1 */}
        <Hl a={P.E} b={P.F} color={BLU} w={14} start={wf(scene, 0, 'whole line')} end={L(1)} op={0.5} />
        <Scissors x={P.E[0] + 62} y={P.E[1]} start={wf(scene, 0, 'trim')} end={L(1)} />
        <Scissors x={P.F[0] - 62} y={P.F[1]} flip start={wf(scene, 0, 'trim')} end={L(1)} />
        {/* L2 */}
        <Ring p={P.F} color={BLU} start={wf(scene, 1, 'f')} />
        <Hl a={P.C} b={P.F} color={BLU} w={13} start={wf(scene, 1, 'quarter')} end={L(2)} op={0.6} />
        <Tg x={738} y={196} a="end" t="1/4" color={INK} start={wf(scene, 1, 'quarter')} end={L(2)} size={52} />
        <Pm x={300} y={140} start={wf(scene, 1, 'parallel')} end={L(2)} />
        <Pm x={447} y={230} start={wf(scene, 1, 'parallel')} end={L(2)} />
        <Pm x={440} y={500} start={wf(scene, 1, 'parallel')} end={L(2)} />
        {/* L3 */}
        <Fill pts={TRI_BDC} color={AMB} start={wf(scene, 2, 'b d c')} end={L(4)} op={0.22} />
        <Ring p={P.B} color={AMB} start={wf(scene, 2, 'tip')} />
        <Br x1={P.H[0] + 6} x2={P.F[0]} y={EYB} side="below" color={AMB} label="9" start={wf(scene, 2, 'h f')} lstart={nineL} end={L(4)} />
        {/* L4 */}
        <Slide start={trim} dx={-110}>
          <Hl a={P.E} b={P.H} color={GRN} w={12} start={five4 - 6} />
          <Br x1={P.E[0]} x2={P.H[0] - 6} y={EYB} side="below" color={GRN} label="5" start={five4 - 6} lstart={five4} pulses={[same]} />
        </Slide>
        <Br x1={P.E[0]} x2={P.F[0]} y={EYA} side="above" color={INK} label="14" start={wf(scene, 3, 'e f')} lstart={wf(scene, 3, 'fourteen')} lx={545} />
        {/* L5 */}
        <Fill pts={TRI_CBA} color={AMB} start={wf(scene, 4, 'c b a')} op={0.22} />
        <Slide start={trim} dx={110}>
          <Hl a={P.G} b={P.F} color={AMB} w={12} start={gF} />
          <Br x1={P.G[0] + 6} x2={P.F[0]} y={EYB} side="below" color={AMB} label="5" start={gF} lstart={five5} pulses={[same]} />
        </Slide>
        <Tg x={447} y={EYB + 66 * (1 / 0.85)} t="=" color={INK} start={same} end={trim} size={60} scale={1 + 0.2 * fl} />
        <Hl a={P.H} b={P.G} color={OK} w={16} start={green} />
      </Fig>
      <EqSplit x={960} y={190} parts={[[T`${ac('HF')} =`, wf(scene, 2, 'h f')], [T`\dfrac34`, wf(scene, 2, 'three quarters')], [T`\times 12 =`, wf(scene, 2, 'twelve')], [T`9`, nineL]]} lastColor={AMB} end={L(6)} />
      <EqSplit x={960} y={350} parts={[[T`EF =`, wf(scene, 3, 'e f')], [T`5`, five4], [T`{}+ 9 =`, wf(scene, 3, 'nine')], [T`14`, wf(scene, 3, 'fourteen')]]} end={L(6)} />
      <EqSplit x={960} y={480} parts={[[T`${ac('GF')} =`, gF], [T`\dfrac14`, wf(scene, 4, 'one quarter')], [T`\times 20 =`, wf(scene, 4, 'twenty')], [T`5`, five5]]} lastColor={AMB} end={L(6)} />
      <EqSplit x={960} y={650} parts={[[T`14`, wf(scene, 5, 'fourteen')], [T`{}- 5`, wf(scene, 5, 'five', 0, 0, 1)], [T`{}- 5`, wf(scene, 5, 'five', 0, 0, 2)], [T`= 4`, wf(scene, 5, 'four')]]} lastColor={OK} end={L(6)} />
      <Card x={960} y={250} w={900} h={360} start={L(6)} color={VIO} />
      <Label x={1010} y={290} start={L(6) + 8} size={56} weight={900}>When to use it</Label>
      <Label x={1010} y={380} start={wf(scene, 6, 'need')} size={52} w={800}>Need the whole line anyway,</Label>
      <Label x={1010} y={460} start={wf(scene, 6, 'or want')} size={52} w={800} color={VIO}>or want a quick check</Label>
    </>
  );
};

// ================= traps =================
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const CX = 670, CWD = 1210, CHH = 166;
  const cy = [125, 303, 481, 659];
  const act = (a: number, b: number) => (f >= a && f < b ? 1 : 0.38);
  const card = (k: number, from: number) => <Card x={CX} y={cy[k]} w={CWD} h={CHH} start={from} />;
  const hdr = (k: number, v: string, from: number) => <Chip x={CX + 40} y={cy[k] + 42} start={from} color={RED} size={56}>{v}</Chip>;
  const mid = 320;
  const dashY = mid + (230 - mid) * ease(f, wf(scene, 5, 'but'), 24);
  const ghostX = (y: number) => 150 + (y - 140) * (40 - 150) / 360;
  const eAt = dashY;
  const hg = f >= wf(scene, 4, 'halfway') && f < wf(scene, 5, 'but') + 12 ? 0.12 : 1;
  return (
    <>
      <Fig x={20} y={300} s={0.6}>
        <Base labels={['E', 'F', 'G', 'H']} dim={{ H: hg, G: hg }} diag={0.5} nums={['', '']} />
        {/* L1 */}
        <Br x1={P.E[0]} x2={P.H[0]} y={EYB} lx={170} side="below" color={RED} label="5" start={wf(scene, 0, 'e h')} lstart={wf(scene, 0, 'five')} end={L(1)} />
        {/* L2 */}
        <Br x1={P.E[0]} x2={P.G[0]} y={EYA} side="above" color={RED} label="9" start={wf(scene, 1, 'e g')} lstart={wf(scene, 1, 'nine')} end={L(2)} />
        {/* L4 */}
        <Br x1={P.E[0]} x2={P.F[0]} y={EYA} side="above" color={INK} label="14" start={wf(scene, 3, 'e f')} lstart={wf(scene, 3, 'e f') + 6} end={L(4)} />
        <Hl a={P.H} b={P.G} color={OK} w={16} start={wf(scene, 3, 'gap')} end={L(4)} pulse />
        {/* L5-L6 */}
        <Hl a={[ghostX(dashY), dashY]} b={[P.F[0] + (dashY - 230) * (840 - 772.5) / 270, dashY]} color={RED} w={8} dash start={wf(scene, 4, 'halfway')} dur={16} op={dashY > 231 ? 1 : 0} />
        <Dt p={[ghostX(eAt), eAt]} color={RED} start={wf(scene, 4, 'halfway')} r={11} />
        <Tg x={450} y={dashY + 125} t="middle line?" color={RED} start={wf(scene, 4, 'middle line')} end={wf(scene, 5, 'but')} size={52} />
      </Fig>
      {/* card 5 */}
      <div style={{ opacity: act(L(0), L(1)) }}>
        {card(0, wf(scene, 0, 'five'))}
        {hdr(0, '5', wf(scene, 0, 'five'))}
        <Label x={CX + 190} y={cy[0] + 48} start={wf(scene, 0, 'starts')} size={54} color={RED}>starts at E, not at H</Label>
      </div>
      {/* card 9 */}
      <div style={{ opacity: f < L(1) ? 0 : act(L(1), L(2)) }}>
        {card(1, wf(scene, 1, 'nine'))}
        {hdr(1, '9', wf(scene, 1, 'nine'))}
        <Label x={CX + 190} y={cy[1] + 48} start={wf(scene, 1, 'starts')} size={54} color={RED}>starts at E too</Label>
      </div>
      {/* card 14 */}
      <div style={{ opacity: f < L(2) ? 0 : act(L(2), L(4)) }}>
        {card(2, wf(scene, 2, 'fourteen'))}
        {hdr(2, '14', wf(scene, 2, 'fourteen'))}
        <EqSplit x={CX + 190} y={cy[2] + 46} parts={[[T`GH =`, wf(scene, 2, 'adding')], [T`9`, wf(scene, 2, 'nine')], [T`{}+ 5`, wf(scene, 2, 'five')]]} size={60} />
        <Strike x={CX + 180} y={cy[2] + 86} w={330} start={wf(scene, 2, 'subtracting')} />
        <EqSplit x={CX + 640} y={cy[2] + 46} parts={[[T`EF = 14`, wf(scene, 3, 'e f')]]} size={60} />
      </div>
      {/* card 16 */}
      <div style={{ opacity: f < L(4) ? 0 : act(L(4), INF) }}>
        {card(3, wf(scene, 4, 'sixteen'))}
        {hdr(3, '16', wf(scene, 4, 'sixteen'))}
        <EqSplit x={CX + 190} y={cy[3] + 6} parts={[[T`(20`, wf(scene, 5, 'twenty')], [T`{}+ 12)`, wf(scene, 5, 'twelve')], [T`\div 2 =`, wf(scene, 5, 'two')], [T`16`, wf(scene, 5, 'sixteen')]]} size={60} />
        <Label x={CX + 190} y={cy[3] + 96} start={wf(scene, 5, 'but')} size={50} color={RED}>but E is only 1/4 down</Label>
        <Strike x={CX + 36} y={cy[3] + 80} w={130} start={wf(scene, 5, 'only')} />
      </div>
    </>
  );
};

// ================= variant =================
const Variant: SceneComponent = ({ scene }) => {
  const de = wf(scene, 1, 'quarter');
  const gh = wf(scene, 1, 'g h');
  return (
    <>
      <Fig x={20} y={170} s={0.85}>
        <Base nums={['24', '16']} numAt={[wf(scene, 0, 'twenty-four'), wf(scene, 0, 'sixteen')]} />
        <QTag start={de} />
        <Ring p={P.E} color={BLU} start={de} />
        <Hl a={P.E} b={P.F} color={BLU} w={13} start={wf(scene, 1, 'e f')} end={wf(scene, 1, 'how')} op={0.5} />
        {GAP_Q(wf(scene, 1, 'how'), gh)}
      </Fig>
      <Chip x={960} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Eq x={960} y={230} start={wf(scene, 0, 'twenty-four')} tex={T`AB = 24`} />
      <Eq x={960} y={320} start={wf(scene, 0, 'sixteen')} tex={T`DC = 16`} />
      <Eq x={960} y={410} start={de} tex={T`DE = \dfrac14\, DA`} />
      <Eq x={960} y={590} start={wf(scene, 1, 'parallel')} tex={T`EF \parallel AB`} />
      <Eq x={960} y={680} start={gh} tex={T`GH = \,?`} />
    </>
  );
};

// ================= variant answer =================
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const six = wf(scene, 0, 'six'), twelve = wf(scene, 1, 'twelve');
  return (
    <>
      <Fig {...FS}>
        <Base nums={['24', '16']} diag={0.4} ef={0.7} />
        <QTag />
        <Fill pts={TRI_DAB} color={GRN} start={wf(scene, 0, 'd a b')} end={L2} op={0.2} />
        <Hl a={P.E} b={P.H} color={GRN} w={12} start={wf(scene, 0, 'e h')} />
        <Br x1={P.E[0]} x2={P.H[0]} y={EYB} lx={285} side="below" color={GRN} label="6" start={wf(scene, 0, 'e h')} lstart={six} />
        <Fill pts={TRI_ADC} color={VIO} start={wf(scene, 1, 'a d c')} end={L3} op={0.18} />
        <Hl a={P.E} b={P.G} color={VIO} w={10} start={wf(scene, 1, 'e g')} />
        <Br x1={P.E[0]} x2={P.G[0]} y={EYA} side="above" color={VIO} label="12" start={wf(scene, 1, 'e g')} lstart={twelve} />
        <Hl a={P.H} b={P.G} color={BLU} w={14} start={wf(scene, 2, 'six')} end={L4} pulse />
        <Hl a={P.H} b={P.G} color={OK} w={16} start={L4} />
      </Fig>
      <EqSplit x={960} y={180} parts={[[T`${gc('EH')} =`, wf(scene, 0, 'e h')], [T`\dfrac14`, wf(scene, 0, 'one quarter')], [T`\times 24 =`, wf(scene, 0, 'twenty-four')], [T`6`, six]]} lastColor={GRN} />
      <EqSplit x={960} y={340} parts={[[T`${vc('EG')} =`, wf(scene, 1, 'e g')], [T`\dfrac34`, wf(scene, 1, 'three quarters')], [T`\times 16 =`, wf(scene, 1, 'sixteen')], [T`12`, twelve]]} lastColor={VIO} />
      <EqSplit x={960} y={540} size={72} parts={[[T`GH =`, wf(scene, 2, 'gap')], [T`12`, wf(scene, 2, 'twelve')], [T`{}- 6`, wf(scene, 2, 'six')], [T`= 6`, L4]]} lastColor={OK} />
      <Confetti x={1700} y={730} start={end} seed={6} />
      <Badge x={1700} y={730} value="6" start={end} />
      <Chime start={end} />
    </>
  );
};

// ================= recap =================
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'line');
  const tri = [[110, 20], [20, 190], [200, 190]];
  return (
    <>
      <Card x={140} y={170} w={1640} h={340} start={a} end={L2 + 600} color={VIO} />
      <svg style={{ position: 'absolute', left: 200, top: 240, opacity: ease(f, a, 10) }} width={220} height={210} viewBox="0 0 220 210">
        <polygon points={tri.map((p) => p.join(',')).join(' ')} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <line x1={65} y1={105} x2={155} y2={105} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
        <polygon points="110,20 65,105 155,105" fill={VIO} opacity={0.28} />
      </svg>
      <Label x={470} y={200} start={a} size={58} weight={900}>A line parallel to a triangle's base</Label>
      <Label x={470} y={290} start={wf(scene, 0, 'cuts')} size={58} weight={900} color={VIO}>cuts off a shrunk copy</Label>
      <Label x={470} y={400} start={wf(scene, 0, 'each')} size={58} weight={900} color={GRN}>each piece = a fraction of a base</Label>
      <Card x={140} y={570} w={1640} h={220} start={wf(scene, 1, 'piece')} end={at(scene, 2)} color={GRN} />
      <Chip x={190} y={640} start={wf(scene, 1, 'piece')} end={at(scene, 2)} color={GRN} soft size={56}>Piece from each diagonal</Chip>
      <Label x={1010} y={645} start={wf(scene, 1, 'then')} end={at(scene, 2)} size={64} weight={900}>→</Label>
      <Chip x={1090} y={640} start={wf(scene, 1, 'subtract')} end={at(scene, 2)} color={VIO} soft size={56}>subtract</Chip>
      <Label x={1380} y={645} start={wf(scene, 1, 'gap')} end={at(scene, 2)} size={64} weight={900}>→</Label>
      <Chip x={1460} y={640} start={wf(scene, 1, 'gap')} end={at(scene, 2)} color={OK} size={56}>the gap</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep sketching!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-h': Sol1H,
  'sol1-g': Sol1G,
  'sol1-gap': Sol1Gap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trapezoid with a "?" over the gap. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Mind the', <span key="g" style={{ color: RED }}>Gap?</span>]}>
    <div style={{ position: 'relative', width: 655, height: 347 }}>
      <Fig x={0} y={0} s={0.63}>
        <Base labels={[]} dots={[]} nums={['20', '12']} numSize={110} diag={0.9} ef={1} />
        <Hl a={P.E} b={P.F} color={INK} w={13} start={-100} dur={1} />
        <Hl a={P.H} b={P.G} color={BLU} w={30} start={-100} dur={1} />
        <Br x1={P.H[0]} x2={P.G[0]} y={300} side="below" color={BLU} label="?" start={-100} lstart={-100} />
      </Fig>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
