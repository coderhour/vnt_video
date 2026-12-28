import { createContext, useContext } from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-corner-c-meets-midpoint-m';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, t]) => w.split('-').map((x) => [x, t] as [string, number]));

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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

/** A group that fades in at `from` and out at `to`. */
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ======================= geometry (units: side 24, 28 px per unit, y up) =======================
type P2 = [number, number];
type Pts = { M: P2; E: P2; F: P2; G: P2; Dp: P2; T: P2 };
// Off-scale before the pause on purpose (an exact fold always measures 2 x side), exact after.
const MAIN_PRE: Pts = { M: [12, 0], E: [24, 10.8], F: [0, 21.49], G: [0, 13.33], Dp: [-4.06, 17.84], T: [4.8, 9.6] };
const MAIN_EX: Pts = { M: [12, 0], E: [24, 9], F: [0, 21], G: [0, 16], Dp: [-2.4, 19.2], T: [4.8, 9.6] };
// The variant (side 18) is drawn in the same 24-unit frame: its units times 4/3.
const k43 = (x: number, y: number): P2 => [(x * 4) / 3, (y * 4) / 3];
const VAR_PRE: Pts = { M: k43(12, 0), E: k43(18, 6.66), F: k43(0, 13.57), G: k43(0, 10.8), Dp: k43(-1.38, 12.04), T: [0, 0] };
const VAR_EX: Pts = { M: k43(12, 0), E: k43(18, 8), F: k43(0, 14), G: k43(0, 9), Dp: k43(-2.4, 10.8), T: [0, 0] };
const U = (p: P2): P2 => [260 + 28 * p[0], 780 - 28 * p[1]];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

type PF = (q: Pts) => P2;
const fixU = (p: P2): PF => () => U(p);
const fixPx = (x: number, y: number): PF => () => [x, y];
const cA = fixU([0, 0]);
const cB = fixU([24, 0]);
const cC = fixU([24, 24]);
const cD = fixU([0, 24]);
const pM: PF = (q) => U(q.M);
const pE: PF = (q) => U(q.E);
const pF: PF = (q) => U(q.F);
const pG: PF = (q) => U(q.G);
const pDp: PF = (q) => U(q.Dp);
const pT: PF = (q) => U(q.T);
const mid = (a: PF, b: PF, t = 0.5): PF => (q) => lerp2(a(q), b(q), t);
const EX = -100; // morph start: already exact
const TEAL = '#0aa5a5';
const CREAM = '#fff8e8';
const FLAP = '#ece8ff';
const RX = 1100;

type Cfg = { v: 'main' | 'var'; m0: number; s: number };
const Ctx = createContext<Cfg>({ v: 'main', m0: INF, s: 1 });

const usePts = (): Pts => {
  const f = useCurrentFrame();
  const { v, m0 } = useContext(Ctx);
  const m = ease(f, m0, 18);
  const a = v === 'main' ? MAIN_PRE : VAR_PRE;
  const b = v === 'main' ? MAIN_EX : VAR_EX;
  const o = {} as Pts;
  (Object.keys(a) as (keyof Pts)[]).forEach((k) => {
    o[k] = lerp2(a[k], b[k], m);
  });
  return o;
};

/** Figure layer in 1920x1080 px, drawn at 90 % so corner D stays below the chapter pill. */
const Fig: React.FC<{ v?: 'main' | 'var'; m0?: number; s?: number; tx?: number; ty?: number; children?: React.ReactNode }> = ({ v = 'main', m0 = INF, s = 0.9, tx = 60, ty = 78, children }) => (
  <Ctx.Provider value={{ v, m0, s }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0' }}>{children}</div>
  </Ctx.Provider>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    {children}
  </svg>
);

const mixc = (a: [number, number, number], b: [number, number, number], t: number) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(',')})`;

/** The origami sheet (cream), the folded flap (purple), the dashed ghost of the folded-away corner, the crease, the folded edge. */
const Paper: React.FC<{ fold?: number; dur?: number }> = ({ fold = -1000, dur = 30 }) => {
  const f = useCurrentFrame();
  const q = usePts();
  const p = ease(f, fold, dur);
  const { E, F } = q;
  const dx = F[0] - E[0];
  const dy = F[1] - E[1];
  const L2 = dx * dx + dy * dy;
  const move = (P: P2, target: P2): P2 => {
    const t = ((P[0] - E[0]) * dx + (P[1] - E[1]) * dy) / L2;
    const fx = E[0] + t * dx;
    const fy = E[1] + t * dy;
    const d0 = P[0] - fx;
    const d1 = P[1] - fy;
    const k = Math.cos(Math.PI * p);
    return [fx + d0 * k + (target[0] - (fx - d0)) * p, fy + d1 * k + (target[1] - (fy - d1)) * p];
  };
  const Cp = move([24, 24], q.M);
  const Dq = move([0, 24], q.Dp);
  const pl = (pts: P2[]) => pts.map((a) => U(a).join(',')).join(' ');
  const b = Math.min(1, Math.max(0, (p - 0.4) / 0.2));
  const m = U(q.M);
  const dd = U(q.Dp);
  return (
    <Svg>
      <polygon points={pl([[0, 0], [24, 0], E, F])} fill={CREAM} stroke="#333" strokeWidth={5} strokeLinejoin="round" />
      <polygon points={pl([E, [24, 24], [0, 24], F])} fill="none" stroke="#9aa3b8" strokeWidth={3} strokeDasharray="12 10" opacity={ease(f, fold + dur * 0.5, 14) * 0.8} />
      <polygon points={pl([E, Cp, Dq, F])} fill={mixc([255, 248, 232], [236, 232, 255], b)} stroke={b > 0.5 ? VIO : '#333'} strokeWidth={5} strokeLinejoin="round" />
      <line x1={U(E)[0]} y1={U(E)[1]} x2={U(F)[0]} y2={U(F)[1]} stroke={VIO} strokeWidth={4} strokeDasharray="16 10" opacity={0.35 + 0.65 * p} />
      <line x1={m[0]} y1={m[1]} x2={dd[0]} y2={dd[1]} stroke="#5b3fe0" strokeWidth={5} strokeLinecap="round" opacity={ease(f, fold + dur - 6, 8)} />
      <circle cx={m[0]} cy={m[1]} r={10} fill="#6b7280" stroke="#fff" strokeWidth={3} />
    </Svg>
  );
};

const Ring: React.FC<{ at: PF; start: number; color?: string }> = ({ at, start, color = AMB }) => {
  const f = useCurrentFrame();
  const q = usePts();
  const t = (f - start) / 26;
  if (t < 0 || t > 1) return null;
  const [x, y] = at(q);
  return (
    <Svg>
      <circle cx={x} cy={y} r={12 + 46 * t} fill="none" stroke={color} strokeWidth={6} opacity={1 - t} />
    </Svg>
  );
};

/** A segment that draws itself; optional equal-tick marks, arrow heads, a dash pattern. */
const Sg: React.FC<{ a: PF; b: PF; start?: number; end?: number; color?: string; w?: number; dash?: string; ticks?: number; arrow?: 'end' | 'both'; dur?: number; op?: number }> = ({
  a, b, start = -100, end = INF, color = VIO, w = 6, dash, ticks = 0, arrow, dur = 14, op = 1,
}) => {
  const f = useCurrentFrame();
  const q = usePts();
  if (f < start || f >= end) return null;
  const A = a(q);
  const B = b(q);
  const p = ease(f, start, dur);
  const X: P2 = [A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p];
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
  const u: P2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
  const n: P2 = [-u[1], u[0]];
  const o = op * ease(f, start, 6) * (1 - ease(f, end - 7, 7));
  const md: P2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const head = (P: P2, d: number) => `${P[0]},${P[1]} ${P[0] - u[0] * 26 * d + n[0] * 13},${P[1] - u[1] * 26 * d + n[1] * 13} ${P[0] - u[0] * 26 * d - n[0] * 13},${P[1] - u[1] * 26 * d - n[1] * 13}`;
  return (
    <Svg>
      <g opacity={o}>
        <line x1={A[0]} y1={A[1]} x2={X[0]} y2={X[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
        {p > 0.7 &&
          ticks > 0 &&
          Array.from({ length: ticks }, (_, k) => {
            const off = (k - (ticks - 1) / 2) * 16;
            const cx = md[0] + u[0] * off;
            const cy = md[1] + u[1] * off;
            return <line key={k} x1={cx + n[0] * 17} y1={cy + n[1] * 17} x2={cx - n[0] * 17} y2={cy - n[1] * 17} stroke={color} strokeWidth={6} strokeLinecap="round" />;
          })}
        {arrow && p > 0.9 && <polygon points={head(B, 1)} fill={color} />}
        {arrow === 'both' && p > 0.9 && <polygon points={head(A, -1)} fill={color} />}
      </g>
    </Svg>
  );
};

const Poly: React.FC<{ pts: PF[]; to?: PF[]; mstart?: number; mdur?: number; fill?: string; fo?: number; stroke?: string; sw?: number; dash?: string; closed?: boolean; start?: number; end?: number }> = ({
  pts, to, mstart = 0, mdur = 30, fill = 'none', fo = 0.25, stroke = 'none', sw = 5, dash, closed = true, start = -100, end = INF,
}) => {
  const f = useCurrentFrame();
  const q = usePts();
  if (f < start || f >= end) return null;
  const k = to ? ease(f, mstart, mdur) : 0;
  const P = pts.map((pf, i) => (to ? lerp2(pf(q), to[i](q), k) : pf(q)));
  const s = P.map((a) => a.join(',')).join(' ');
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <Svg>
      {closed ? (
        <polygon points={s} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" opacity={o} />
      ) : (
        <polyline points={s} fill="none" stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" opacity={o} />
      )}
    </Svg>
  );
};

const Dt: React.FC<{ at: PF; start?: number; end?: number; color?: string; r?: number; hollow?: boolean }> = ({ at, start = -100, end = INF, color = VIO, r = 10, hollow }) => {
  const f = useCurrentFrame();
  const q = usePts();
  if (f < start || f >= end) return null;
  const [x, y] = at(q);
  return (
    <Svg>
      <circle cx={x} cy={y} r={r * Math.min(1, pop(f, start))} fill={hollow ? 'none' : color} stroke={hollow ? color : '#fff'} strokeWidth={hollow ? 4 : 3} strokeDasharray={hollow ? '6 6' : undefined} opacity={1 - ease(f, end - 7, 7)} />
    </Svg>
  );
};

const unit = (a: P2, b: P2): P2 => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
};
/** Square-corner mark at vertex v between the rays toward a and b. */
const RA: React.FC<{ v: PF; a: PF; b: PF; size?: number; color?: string; start?: number; end?: number }> = ({ v, a, b, size = 34, color = VIO, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  const q = usePts();
  if (f < start || f >= end) return null;
  const V0 = v(q);
  const u1 = unit(V0, a(q));
  const u2 = unit(V0, b(q));
  const pts = [[V0[0] + u1[0] * size, V0[1] + u1[1] * size], [V0[0] + (u1[0] + u2[0]) * size, V0[1] + (u1[1] + u2[1]) * size], [V0[0] + u2[0] * size, V0[1] + u2[1] * size]];
  return (
    <Svg>
      <polyline points={pts.map((a2) => a2.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="miter" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />
    </Svg>
  );
};
/** Angle arc at vertex v between the rays toward a and b. */
const Arc: React.FC<{ v: PF; a: PF; b: PF; r?: number; color?: string; start?: number; end?: number; w?: number }> = ({ v, a, b, r = 90, color = GRN, start = -100, end = INF, w = 8 }) => {
  const f = useCurrentFrame();
  const q = usePts();
  if (f < start || f >= end) return null;
  const V0 = v(q);
  const u1 = unit(V0, a(q));
  const u2 = unit(V0, b(q));
  const cross = u1[0] * u2[1] - u1[1] * u2[0];
  const d = `M ${V0[0] + u1[0] * r} ${V0[1] + u1[1] * r} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${V0[0] + u2[0] * r} ${V0[1] + u2[1] * r}`;
  return (
    <Svg>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />
    </Svg>
  );
};

/** A label on the figure: its point plus an offset, always drawn at >= 48 px on screen whatever the zoom. */
const Lbl: React.FC<{ at: PF; dx?: number; dy?: number; start?: number; end?: number; size?: number; color?: string; weight?: number; tex?: string; children?: React.ReactNode }> = ({
  at, dx = 0, dy = 0, start = -100, end = INF, size = 52, color = C.ink, weight = 900, tex, children,
}) => {
  const f = useCurrentFrame();
  const q = usePts();
  const { s } = useContext(Ctx);
  if (f < start || f >= end) return null;
  const [x, y] = at(q);
  const sz = size / s;
  return (
    <div style={{ position: 'absolute', left: x + dx / s, top: y + dy / s, transform: 'translate(-50%, -50%)', fontSize: sz, fontWeight: weight, color, whiteSpace: 'nowrap', lineHeight: 1, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {tex ? <Tex tex={tex} size={sz} color={color} /> : children}
    </div>
  );
};

type LabOpts = { A?: number; B?: number; C?: number; D?: number; M?: number; E?: number; G?: number; F?: number; Dp?: number; ab?: number; am?: number; nts?: boolean; end?: number };
const Labels: React.FC<LabOpts> = ({ A, B, C: Cc, D, M, E, G, F, Dp, ab, am, nts, end = INF }) => {
  const { v } = useContext(Ctx);
  const ll = (st: number | undefined, at: PF, dx: number, dy: number, t: string, color = C.ink) =>
    st === undefined ? null : (
      <Lbl at={at} dx={dx} dy={dy} start={st} end={end} color={color}>
        {t}
      </Lbl>
    );
  return (
    <>
      {ll(A, cA, -38, 38, 'A')}
      {ll(B, cB, 38, 38, 'B')}
      {ll(Cc, cC, 40, -30, 'C')}
      {ll(D, cD, -36, -18, 'D')}
      {ll(M, pM, 0, 38, 'M')}
      {ll(E, pE, 46, 0, 'E')}
      {ll(G, pG, -46, 0, 'G')}
      {ll(F, pF, 34, 56, 'F')}
      {ll(Dp, pDp, -48, -6, 'D′')}
      {nts && (
        <Lbl at={fixPx(660, 178)} size={48} weight={700} color="#7d879c">
          not to scale
        </Lbl>
      )}
      {ll(ab, fixPx(596, 108), 0, -38, v === 'var' ? '18' : '24', '#333')}
      {ll(am, fixPx(v === 'var' ? 484 : 428, 818), 0, 0, '12', '#333')}
    </>
  );
};

// ---------- the question card and the five value chips (no letters: A-E are also points of the figure) ----------
/** Highlight with a fixed font weight, so the card never re-wraps while it is read. */
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ background: `rgba(12, 194, 129, ${0.2 * ease(useCurrentFrame(), on, 10)})`, borderRadius: 8 }}>{children}</span>
);
const mk = (on: number, children: React.ReactNode) => <Hi on={on}>{children}</Hi>;
type QK = 'side' | 'fold' | 'clm' | 'mid' | 'dp' | 'seg' | 'perim';
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; start?: number; m?: Partial<Record<QK, number>> }> = ({ x, y, w, sz = 48, start = 0, m = {} }) => {
  const f = useCurrentFrame();
  const g = (k: QK) => m[k] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, start, 8) }}>
      <span style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 48, fontWeight: 800, marginRight: 14 }}>AMC 10-style</span>
      Square ABCD has {mk(g('side'), 'side 24')}. It is {mk(g('fold'), 'folded along EF')} so that {mk(g('clm'), 'C lands on M')}, {mk(g('mid'), 'the midpoint of AB')}, and {mk(g('dp'), 'D lands on D′')}, as shown.{' '}
      {mk(g('seg'), 'Segment MD′ crosses AD at G.')} What is the {mk(g('perim'), 'perimeter of triangle AMG')}?
    </div>
  );
};

const CH = ['36', '40', '44', '48', '54'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; w?: number; gap?: number; pad?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF, w, gap = 16, pad = 24 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, ...fadeUp(f, start, 8), opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: `8px ${pad}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.25, gp)})` }}>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ======================= scenes =======================
const w = wf;
const SHOW = -100; // a label that is on from the first frame of the scene

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const fold = w(scene, 0, 'top corner');
  return (
    <Fig m0={INF}>
      <Paper fold={fold + 4} dur={30} />
      <Ring at={pM} start={w(scene, 0, 'middle')} />
    </Fig>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const abcd = sq(scene, 0, 'a b c d');
  const sideAt = w(scene, 0, 'side twenty four');
  const mid = w(scene, 0, 'midpoint');
  const mAt = w(scene, 0, 'and m', 1);
  const fold = w(scene, 1, 'fold it');
  const eAt = w(scene, 1, 'along e', 1);
  const fAt = w(scene, 1, 'along e f', 2);
  const clm = w(scene, 1, 'corner c lands');
  const dAt = w(scene, 1, 'corner d');
  const dpAt = w(scene, 1, 'd prime');
  const edge = w(scene, 2, 'the folded edge');
  const gAt = w(scene, 2, 'at g', 1);
  const tri = w(scene, 3, 'triangle a m g');
  const pulses = [w(scene, 3, 'thirty six'), w(scene, 3, 'forty'), w(scene, 3, 'forty four'), w(scene, 3, 'forty eight'), w(scene, 3, 'fifty four')];
  return (
    <>
      <Fig m0={INF}>
        <Paper />
        <Poly pts={[cA, pM, pG]} fill={GRN} fo={0.25} start={tri} />
        <Sg a={cA} b={pM} start={mid} color={VIO} w={6} ticks={1} />
        <Sg a={pM} b={cB} start={mid + 10} color={VIO} w={6} ticks={1} />
        <Sg a={pE} b={pF} start={fold} end={fold + 44} color={VIO} w={16} op={0.4} />
        <Sg a={cC} b={pM} start={clm} end={clm + 90} color={VIO} w={6} dash="14 10" arrow="end" dur={26} />
        <Sg a={cD} b={pDp} start={dAt} end={dAt + 90} color={VIO} w={6} dash="14 10" arrow="end" dur={26} />
        <Sg a={pM} b={pDp} start={edge} end={edge + 60} color={VIO} w={16} op={0.4} />
        <Labels A={abcd[0]} B={abcd[1]} C={abcd[2]} D={abcd[3]} ab={sideAt} M={mAt} E={eAt} G={gAt} F={fAt} Dp={dpAt} nts />
      </Fig>
      <QCard x={1040} y={110} w={840} m={{ side: sideAt, fold: fold, clm, mid, dp: dpAt, seg: edge, perim: w(scene, 3, 'perimeter') }} />
      <ChoiceRow x={1040} y={712} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = w(scene, 0, 'c flips');
  const p = ease(f, c0, 50);
  const sides = w(scene, 0, 'three sides');
  return (
    <>
      <Fig m0={INF}>
        <Paper />
        <Poly pts={[cA, pM, pG]} fill={GRN} fo={0.25} />
        <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} F={SHOW} Dp={SHOW} ab={SHOW} nts />
        <Svg>
          <path d="M 932 108 Q 720 300 596 770" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - p} pathLength={1} opacity={ease(f, c0, 6)} />
          {p > 0.95 && <polygon points="596,780 570,742 622,746" fill={VIO} />}
        </Svg>
        <Sg a={cA} b={pM} start={sides} end={sides + 60} color={GRN} w={14} op={0.9} />
        <Sg a={pM} b={pG} start={sides + 26} end={sides + 60} color={GRN} w={14} op={0.9} />
        <Sg a={pG} b={cA} start={sides + 52} end={sides + 70} color={GRN} w={14} op={0.9} />
      </Fig>
      <Chip x={780} y={300} center start={c0 + 24} color={VIO} soft size={56}>
        C → M
      </Chip>
      <QCard x={1040} y={110} w={840} start={-100} />
      <Chip x={1040} y={594} start={w(scene, 0, 'add up')} color={GRN} soft size={56}>
        AM + MG + GA = ?
      </Chip>
      <ChoiceRow x={1040} y={712} start={-100} />
    </>
  );
};

// ---------- try1 (pause) ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig m0={INF} s={0.56} tx={34} ty={240}>
      <Paper />
      <Poly pts={[cA, pM, pG]} fill={GRN} fo={0.25} />
      <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} F={SHOW} Dp={SHOW} ab={SHOW} nts />
    </Fig>
    <QCard x={640} y={110} w={760} />
    <ChoiceRow x={1395} y={650} size={50} gap={8} pad={11} w={500} />
    <Countdown scene={scene} seconds={5} x={1650} y={400} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolCrease: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const Q: PF = fixU([18, 12]);
  const yAt = w(scene, 1, 'b e y', 2);
  const nineAt = w(scene, 5, 'y is nine', 2);
  const cancel = w(scene, 5, 'cancel');
  return (
    <>
      <Fig m0={0}>
        <Paper />
        <Dt at={cC} hollow color="#9aa3b8" r={16} />
        <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} />
        {/* L0: any crease point is as far from C as from M */}
        <Dt at={Q} start={w(scene, 0, 'crease point')} end={L2} color={AMB} r={13} />
        <Sg a={Q} b={cC} start={w(scene, 0, 'far from c')} end={L2} color={AMB} w={6} dash="14 10" ticks={1} />
        <Sg a={Q} b={pM} start={w(scene, 0, 'and m')} end={L2} color={AMB} w={6} dash="14 10" ticks={1} />
        {/* L1: the same for E */}
        <Sg a={pE} b={cC} start={w(scene, 1, 'e c')} color={AMB} w={7} dash="14 10" ticks={2} />
        <Sg a={pE} b={pM} start={w(scene, 1, 'e m')} color={AMB} w={7} dash="14 10" ticks={2} />
        <Sg a={cB} b={pE} start={yAt} color={VIO} w={12} op={0.7} />
        <Lbl at={mid(cB, pE)} dx={-46} start={yAt} end={nineAt} color={VIO}>
          <span style={{ fontStyle: 'italic' }}>y</span>
        </Lbl>
        <Lbl at={mid(pE, cC)} dx={-140} start={w(scene, 1, 'twenty four')} tex={T`24 - y`} size={56} />
        <Lbl at={mid(pE, pM)} dx={-60} dy={-72} start={w(scene, 1, 'e m', 0, 0, 1)} tex={T`24 - y`} size={56} />
        <Lbl at={mid(cB, pE)} dx={-46} start={nineAt} color={VIO}>
          9
        </Lbl>
        {/* L2: triangle BEM */}
        <Poly pts={[cB, pE, pM]} fill={AMB} fo={0.25} start={L3} />
        <RA v={cB} a={pE} b={pM} start={w(scene, 2, 'square corner')} color={AMB} />
        <Lbl at={mid(cB, pM)} dy={40} start={w(scene, 2, 'which is twelve', 2)} color={AMB}>
          12
        </Lbl>
      </Fig>
      <EqSplit x={RX} y={190} parts={[[T`EC`, w(scene, 1, 'e c')], [T`=`, w(scene, 1, 'equals')], [T`EM`, w(scene, 1, 'e m')]]} />
      <EqSplit x={RX} y={285} parts={[[T`24 \div 2`, w(scene, 2, 'half of')], [T`= 12`, w(scene, 2, 'which is twelve', 2)]]} />
      <Eq x={RX} y={385} start={w(scene, 3, 'y squared')} tex={T`y^2 + 12^2 = (24 - y)^2`} />
      <EqSplit x={1060} y={480} end={cancel + 6} parts={[[T`y^2 +`, w(scene, 4, 'y squared')], [T`144`, w(scene, 4, 'one hundred forty four')], [T`= 576`, w(scene, 4, 'five hundred')], [T`- 48y`, w(scene, 4, 'minus forty eight')], [T`+ y^2`, w(scene, 4, 'plus y')]]} />
      <Eq x={1060} y={480} start={cancel} tex={T`\cancel{y^2} + 144 = 576 - 48y + \cancel{y^2}`} />
      <Eq x={RX} y={585} start={cancel + 10} tex={T`48y = 576 - 144`} />
      <EqSplit x={RX} y={675} parts={[[T`48y`, w(scene, 5, 'forty eight')], [T`= 432`, w(scene, 5, 'four hundred')]]} />
      <EqSplit x={RX} y={765} parts={[[T`y =`, w(scene, 5, 'and y is', 1)], [T`9`, nineAt]]} />
    </>
  );
};

const SolBem: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const notIt = w(scene, 1, 'not the one');
  return (
    <>
      <Fig m0={EX}>
        <Paper />
        <Poly pts={[cB, pE, pM]} fill={AMB} fo={0.25} />
        <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} />
        <Lbl at={mid(cB, pE)} dx={-46} color={VIO}>
          9
        </Lbl>
        <Lbl at={mid(cB, pM)} dy={40} color={AMB}>
          12
        </Lbl>
        <Lbl at={mid(pE, pM)} dx={-34} dy={-56} start={w(scene, 0, 'fifteen')} color={AMB}>
          15
        </Lbl>
        <Poly pts={[cA, pM, pG]} fill={GRN} fo={0.3} start={notIt} />
        <Sg a={fixPx(450, 500)} b={fixPx(398, 500)} start={notIt} color={RED} w={8} arrow="end" dur={10} />
      </Fig>
      <Chip x={470} y={490} start={notIt} color={RED} size={52}>
        not AMG!
      </Chip>
      <EqSplit x={RX} y={190} end={L2} parts={[[T`EM =`, w(scene, 0, 'and e m', 1)], [T`24 - 9`, w(scene, 0, 'twenty four minus')], [T`= 15`, w(scene, 0, 'fifteen')]]} />
      <EqSplit x={RX} y={200} color={AMB} lastColor={AMB} parts={[[T`9`, w(scene, 1, 'nine')], [T`+ 12`, w(scene, 1, 'twelve')], [T`+ 15`, w(scene, 1, 'fifteen')], [T`= 36`, w(scene, 1, 'thirty six')]]} />
    </>
  );
};

const SolAngles: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const soThat = w(scene, 2, 'so angle');
  const AMG = w(scene, 1, 'a m g');
  return (
    <>
      <Fig m0={EX}>
        <Paper />
        <Poly pts={[cB, pE, pM]} fill={AMB} fo={0.25} />
        <Poly pts={[cA, pM, pG]} fill={GRN} fo={0.25} start={AMG} />
        <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} />
        {/* L0 */}
        <RA v={pM} a={pE} b={pG} size={44} start={w(scene, 0, "flap's")} color={VIO} />
        <Lbl at={pM} dx={54} dy={-185} start={w(scene, 0, 'corner c')} end={L4} color={VIO} size={52}>
          was corner C
        </Lbl>
        {/* L1 */}
        <Sg a={cA} b={cB} start={w(scene, 1, 'straight')} end={L3} color="#3c83f6" w={12} op={0.55} />
        <Arc v={pM} a={cA} b={pG} r={95} color={GRN} start={AMG} />
        <Arc v={pM} a={cB} b={pE} r={150} color={AMB} start={w(scene, 1, 'b m e')} />
        {/* L2 */}
        <Arc v={pE} a={cB} b={pM} r={100} color={AMB} start={w(scene, 2, 'angle b e m')} end={soThat} />
        <Arc v={pE} a={cB} b={pM} r={100} color={GRN} start={soThat} />
        {/* L3 */}
        <RA v={cB} a={pE} b={pM} start={w(scene, 3, 'square corner')} color={AMB} />
        <RA v={cA} a={cB} b={pG} start={w(scene, 3, 'square corner')} color={GRN} />
        <Poly pts={[cB, pE, pM]} to={[cA, pM, pG]} mstart={w(scene, 3, 'same shape')} mdur={40} fill={VIO} fo={0.12} stroke={VIO} sw={5} dash="12 8" start={w(scene, 3, 'same shape')} />
        <Sg a={cA} b={pM} start={w(scene, 3, 'a m matches')} color={VIO} w={14} op={0.6} />
        <Sg a={cB} b={pE} start={w(scene, 3, 'matches b e', 1)} color={VIO} w={14} op={0.6} />
      </Fig>
      <EqSplit x={1100} y={200} parts={[[T`\angle AMG`, AMG], [T`+ \angle BME`, w(scene, 1, 'b m e')], [T`= 90^\circ`, w(scene, 1, 'ninety')]]} />
      <EqSplit x={1100} y={330} parts={[[T`\angle BEM`, w(scene, 2, 'angle b e m')], [T`+ \angle BME`, w(scene, 2, 'plus angle')], [T`= 90^\circ`, w(scene, 2, 'ninety')]]} />
      <EqSplit x={1100} y={460} parts={[[T`\angle AMG`, w(scene, 2, 'a m g')], [T`=`, w(scene, 2, 'equals')], [T`\angle BEM`, w(scene, 2, 'b e m', 0, 0, 2)]]} />
      <Chip x={1100} y={590} start={w(scene, 3, 'same shape')} color={VIO} size={52}>
        same shape
      </Chip>
      <Chip x={1100} y={700} start={w(scene, 3, 'a m matches')} color={VIO} soft size={52}>
        AM matches BE
      </Chip>
    </>
  );
};

const SolScale: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const g = w(scene, 2, 'forty eight');
  const t12 = w(scene, 3, 'twelve', 0, 0, 1);
  return (
    <>
      <Fig m0={EX}>
        <Paper />
        <Poly pts={[cB, pE, pM]} fill={AMB} fo={0.25} />
        <Poly pts={[cA, pM, pG]} fill={GRN} fo={0.25} />
        <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} />
        <Sg a={cA} b={pM} color={VIO} w={12} op={0.55} />
        <Sg a={cB} b={pE} color={VIO} w={12} op={0.55} />
        <Lbl at={mid(cB, pE)} dx={-46} color={VIO}>
          9
        </Lbl>
        <Lbl at={mid(cB, pM)} dy={40} color={AMB}>
          12
        </Lbl>
        <Lbl at={mid(pE, pM)} dx={-34} dy={-56} color={AMB}>
          15
        </Lbl>
        <Lbl at={mid(cA, pM)} dy={40} start={w(scene, 0, 'a m is twelve', 3)} color={GRN}>
          12
        </Lbl>
        <Lbl at={mid(cA, pG)} dx={-52} start={w(scene, 3, 'sixteen')} color={GRN}>
          16
        </Lbl>
        <Lbl at={mid(pM, pG)} dx={78} dy={-14} start={w(scene, 3, 'twenty')} color={GRN}>
          20
        </Lbl>
      </Fig>
      <EqSplit x={RX} y={110} size={64} end={L1} parts={[[T`12 \div 9 =`, w(scene, 0, 'twelve divided')], [T`\dfrac{4}{3}`, w(scene, 0, 'four over three')]]} />
      <EqSplit x={RX} y={110} size={64} end={L2} parts={[[T`36 \times`, w(scene, 1, 'thirty six')], [T`\dfrac{4}{3}`, w(scene, 1, 'four over three')], [T`= ?`, w(scene, 1, 'which is')]]} />
      <Eq x={RX} y={110} start={g} size={64} color={OK} tex={T`36 \times \dfrac{4}{3} = 48`} />
      <ChoiceRow x={RX} y={285} start={L2 - 8} greenAt={g + 2} />
      <Confetti x={RX + 200} y={320} start={g + 2} seed={48} />
      <EqSplit x={RX} y={410} parts={[[T`9 \times 4/3`, w(scene, 3, 'nine')], [T`= 12`, t12]]} />
      <EqSplit x={RX} y={510} parts={[[T`12 \times 4/3`, w(scene, 3, 'twelve')], [T`= 16`, w(scene, 3, 'sixteen')]]} />
      <EqSplit x={RX} y={610} parts={[[T`15 \times 4/3`, w(scene, 3, 'fifteen')], [T`= 20`, w(scene, 3, 'twenty')]]} />
      <EqSplit x={RX} y={730} parts={[[T`12`, w(scene, 4, 'twelve')], [T`+ 16`, w(scene, 4, 'sixteen')], [T`+ 20`, w(scene, 4, 'twenty')], [T`= 48`, w(scene, 4, 'forty eight')]]} lastColor={OK} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the hidden circle ----------
const ARC = 'M 932 780 A 672 672 0 0 1 260 108';
const CircleArc: React.FC<{ start: number; dur?: number }> = ({ start, dur = 70 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  if (f < start) return null;
  return (
    <Svg>
      <path d={ARC} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
    </Svg>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Fig m0={EX}>
        <Paper />
        <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} />
        {/* L0 */}
        <Sg a={cC} b={pM} start={w(scene, 0, 'swaps')} end={L2} color={VIO} w={6} dash="16 10" arrow="both" dur={20} />
        <Sg a={cD} b={cC} start={w(scene, 0, 'old top edge')} color={AMB} w={8} dash="16 10" op={0.9} />
        <Sg a={pM} b={pDp} start={w(scene, 0, 'folded edge')} color={AMB} w={9} op={0.9} />
        {/* L1 */}
        <Sg a={pM} b={fixPx(596, 108)} start={w(scene, 1, 'twenty four below')} color={AMB} w={6} arrow="end" dur={22} />
        <Lbl at={fixPx(656, 464)} start={w(scene, 1, 'twenty four below')} color={AMB}>
          24
        </Lbl>
        <Sg a={cC} b={pT} start={w(scene, 1, 'c sits')} color={VIO} w={6} dash="14 10" dur={22} />
        <Lbl at={mid(cC, pT)} dy={-52} start={w(scene, 1, 'sits twenty four', 1, 0, 1)} color={VIO}>
          24
        </Lbl>
        {/* L2 */}
        <CircleArc start={w(scene, 2, 'quarter circle')} />
        <Dt at={cB} start={w(scene, 2, 'through b', 1)} r={13} />
        <Dt at={cD} start={w(scene, 2, 'through d', 1)} r={13} />
        <Poly pts={[fixPx(1045, 108), fixPx(1060, 108), fixPx(1060, 780), fixPx(1045, 780)]} closed={false} stroke={VIO} sw={6} start={w(scene, 2, 'radius twenty four')} />
        <Lbl at={mid(cC, cB)} dx={62} start={w(scene, 2, 'radius twenty four')} color={VIO}>
          24
        </Lbl>
        {/* L3 */}
        <Dt at={pT} start={w(scene, 3, 'touches')} r={12} />
        <RA v={pT} a={cC} b={pM} size={26} start={w(scene, 3, 'one point')} />
        <Lbl at={pT} dx={-34} dy={24} start={w(scene, 3, 'point t', 1)} color={VIO}>
          T
        </Lbl>
      </Fig>
      <Chip x={RX} y={190} start={w(scene, 0, 'swaps')} color={VIO} soft size={52}>
        C ↔ M
      </Chip>
      <Chip x={RX} y={290} start={w(scene, 0, 'old top edge')} color={AMB} soft size={52}>
        top edge ↔ folded edge
      </Chip>
      <Chip x={RX} y={390} start={w(scene, 1, 'twenty four below')} color={AMB} soft size={50}>
        M: 24 below the top edge
      </Chip>
      <Chip x={RX} y={490} start={w(scene, 1, 'c sits')} color={VIO} soft size={50}>
        C: 24 from the folded edge
      </Chip>
      <Chip x={RX} y={590} start={w(scene, 2, 'radius twenty four')} color={VIO} size={50}>
        circle: center C, radius 24
      </Chip>
      <Chip x={RX} y={690} start={w(scene, 3, 'touches')} color={VIO} size={50}>
        touches the folded edge at T
      </Chip>
    </>
  );
};

const Sol2b: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5);
  const f = useCurrentFrame();
  const endA = lineEnd(scene, 4);
  const e1 = w(scene, 2, 'perimeter');
  const rA = w(scene, 2, 'a m');
  const rB = w(scene, 2, 'm b');
  const rC = w(scene, 2, 'a g');
  const t24a = w(scene, 3, 'twenty four');
  const t24b = w(scene, 3, 'twenty four', 0, 0, 1);
  // inset: circle + a point outside it + two equal touching lines
  const P0: P2 = [1720, 330];
  const Cc: P2 = [1380, 330];
  const t1: P2 = [1380 + 31.25, 330 - 95];
  const t2: P2 = [1380 + 31.25, 330 + 95];
  const inset = (st: number, node: React.ReactNode) => (f >= st && f < L2 ? node : null);
  const io = ease(f, 0, 10) * (1 - ease(f, L2 - 8, 8));
  return (
    <>
      <Fig m0={EX}>
        <Paper />
        <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} />
        <Svg>
          <path d={ARC} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
        </Svg>
        <Dt at={cB} r={13} />
        <Dt at={cD} r={13} />
        <Dt at={pT} r={12} />
        <Sg a={cC} b={pT} color={VIO} w={5} dash="14 10" op={0.6} />
        <RA v={pT} a={cC} b={pM} size={26} />
        <Lbl at={pT} dx={-34} dy={24} color={VIO}>
          T
        </Lbl>
        {/* L1 */}
        <Sg a={pM} b={pT} start={w(scene, 1, 'm t')} end={L3 + 20} color={VIO} w={11} ticks={2} />
        <Sg a={pM} b={cB} start={w(scene, 1, 'm b')} end={L3 + 20} color={VIO} w={11} ticks={2} />
        <Sg a={pG} b={pT} start={w(scene, 1, 'g t')} end={L3 + 20} color={TEAL} w={11} ticks={1} />
        <Sg a={pG} b={cD} start={w(scene, 1, 'g d')} end={L3 + 20} color={TEAL} w={11} ticks={1} />
        <RA v={cB} a={cC} b={cA} size={26} start={w(scene, 1, 'm b')} />
        <RA v={cD} a={cC} b={cA} size={26} start={w(scene, 1, 'g d')} color={TEAL} />
        {/* L2-L3 */}
        <Sg a={cA} b={cB} start={rB} color={VIO} w={14} op={0.5} />
        <Sg a={cA} b={cD} start={w(scene, 2, 'g d')} color={TEAL} w={14} op={0.5} />
        <Lbl at={fixPx(428, 822)} start={t24a} color={VIO}>
          AB = 24
        </Lbl>
        <Lbl at={fixPx(128, 480)} start={t24b} color={TEAL}>
          AD = 24
        </Lbl>
      </Fig>
      {/* L0 inset */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: io }}>
        {inset(w(scene, 0, 'a circle'), <circle cx={Cc[0]} cy={Cc[1]} r={100} fill="#fff" stroke={VIO} strokeWidth={6} />)}
        {inset(w(scene, 0, 'point'), <circle cx={P0[0]} cy={P0[1]} r={13} fill={AMB} />)}
        {inset(w(scene, 0, 'touching lines'), (
          <g stroke={AMB} strokeWidth={7} strokeLinecap="round">
            <line x1={P0[0]} y1={P0[1]} x2={t1[0]} y2={t1[1]} />
            <line x1={P0[0]} y1={P0[1]} x2={t2[0]} y2={t2[1]} />
          </g>
        ))}
        {inset(w(scene, 0, 'equally long'), (
          <g stroke={AMB} strokeWidth={6} strokeLinecap="round">
            <line x1={(P0[0] + t1[0]) / 2 - 10} y1={(P0[1] + t1[1]) / 2 - 16} x2={(P0[0] + t1[0]) / 2 + 10} y2={(P0[1] + t1[1]) / 2 + 16} />
            <line x1={(P0[0] + t2[0]) / 2 + 10} y1={(P0[1] + t2[1]) / 2 - 16} x2={(P0[0] + t2[0]) / 2 - 10} y2={(P0[1] + t2[1]) / 2 + 16} />
          </g>
        ))}
      </svg>
      {/* L1 rows */}
      <EqSplit x={RX} y={200} end={L3} parts={[[T`MT`, w(scene, 1, 'm t')], [T`=`, w(scene, 1, 'equals')], [T`MB`, w(scene, 1, 'm b')]]} />
      <EqSplit x={RX} y={310} end={L3} parts={[[T`GT`, w(scene, 1, 'g t')], [T`=`, w(scene, 1, 'equals', 0, 0, 1)], [T`GD`, w(scene, 1, 'g d')]]} />
      {/* L2: the perimeter, regrouped */}
      <Eq x={1040} y={190} start={e1} end={rA + 4} tex={T`AM + MG + GA`} />
      <Eq x={1040} y={190} start={rA + 4} end={rB} tex={T`AM + MT + TG + GA`} />
      <Eq x={1040} y={190} start={rB} end={rC + 10} tex={T`AM + MB + GD + GA`} />
      <Eq x={1040} y={190} start={rC + 10} tex={T`(AM + MB) + (GD + GA)`} />
      {/* L3-L4 */}
      <Eq x={1040} y={285} start={w(scene, 3, 'side a b')} tex={T`AB + AD`} />
      <EqSplit x={1040} y={375} end={L4} size={66} parts={[[T`24`, t24a], [T`+ 24`, t24b], [T`= ?`, w(scene, 3, 'which is')]]} />
      <Eq x={1040} y={375} start={w(scene, 4, 'forty eight')} size={72} color={OK} tex={T`24 + 24 = 48`} />
      {/* L5 */}
      <Card x={1040} y={520} w={830} h={310} start={L5} color={VIO} />
      <Label x={1075} y={535} center={false} start={w(scene, 5, 'use it', 1)} size={56} weight={900} color={VIO}>
        When to use it
      </Label>
      <Label x={1075} y={603} center={false} w={780} start={w(scene, 5, 'corner')} size={48} weight={800}>
        a square’s corner folds
        <br />
        onto a far side
      </Label>
      <EqSplit x={1075} y={735} size={64} parts={[[W('perimeter ='), w(scene, 5, 'perimeter')], [W('2 × side'), w(scene, 5, 'twice')]]} lastColor={OK} />
      <Chime start={endA} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; off?: number; l1: string; l2?: string }> = ({ x, y, w: ww, h, start, off = INF, l1, l2 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, padding: '10px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - 0.62 * ease(f, off, 10)) }}>
      <div style={{ fontSize: 54, fontWeight: 900, color: RED, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{l1}</div>
      {l2 && <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{l2}</div>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const c40 = w(scene, 3, 'forty is');
  const c44 = w(scene, 3, 'forty four is');
  const c54 = w(scene, 4, 'fifty four');
  const cant = w(scene, 5, 'those three');
  const am12 = w(scene, 5, 'a m is twelve', 3);
  return (
    <>
      <Fig m0={EX}>
        <Paper />
        <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} />
        <Poly pts={[cB, pE, pM]} fill={AMB} fo={0.5} stroke={AMB} sw={6} start={w(scene, 0, 'triangle b e m')} end={L3} />
        <Sg a={cB} b={pE} start={w(scene, 1, 'times b e', 1)} color={AMB} w={14} op={0.85} />
        <Lbl at={mid(cB, pE)} dx={-46} start={w(scene, 1, 'four nines', 1)} color={AMB}>
          9
        </Lbl>
        <Poly pts={[cA, pM, pG]} fill={GRN} fo={0.3} start={w(scene, 2, 'a m g')} />
        <Sg a={cA} b={pM} start={w(scene, 2, 'times a m', 1)} color={GRN} w={14} />
        <Lbl at={fixPx(410, 822)} start={am12} color={GRN}>
          AM = 12
        </Lbl>
      </Fig>
      <TrapCard x={1060} y={140} w={820} h={140} start={0} off={L3} l1="36: perimeter of BEM" l2="right shape, wrong triangle" />
      <EqSplit x={1060} y={300} parts={[[T`36`, w(scene, 1, 'thirty six')], [T`= 4 \times 9`, w(scene, 1, 'four nines')]]} color={AMB} />
      <EqSplit x={1060} y={385} size={56} parts={[[T`\text{perimeter AMG} =`, w(scene, 2, 'perimeter')], [T`4 \times AM`, w(scene, 2, 'four times')]]} />
      <TrapCard x={1060} y={500} w={400} h={140} start={c40} l1="40 = 4 × 10" l2="needs AM = 10" off={cant} />
      <TrapCard x={1480} y={500} w={400} h={140} start={c44} l1="44 = 4 × 11" l2="needs AM = 11" off={cant} />
      <TrapCard x={1060} y={660} w={820} h={140} start={c54} l1="54 = 4 × 13½" l2="needs AM = 13½" off={cant} />
      <Strike x={1088} y={606} w={330} start={cant} />
      <Strike x={1508} y={606} w={330} start={cant + 6} />
      <Strike x={1088} y={766} w={370} start={cant + 12} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s18 = w(scene, 0, 'side eighteen', 1);
  const am = w(scene, 0, 'equal to twelve', 2);
  const fold = w(scene, 1, 'fold corner');
  const ag = w(scene, 1, 'a g');
  return (
    <>
      <Fig v="var" m0={INF}>
        <Paper />
        <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} ab={s18} am={am} nts />
        <Sg a={cA} b={pG} start={ag} color={GRN} w={14} op={0.85} />
      </Fig>
      <Label x={RX} y={150} center={false} start={0} size={88} weight={900} color={GRN}>
        Your turn!
      </Label>
      <Chip x={RX} y={300} start={s18} color={VIO} soft size={52}>
        square, side 18
      </Chip>
      <Chip x={RX} y={410} start={am} color={VIO} soft size={52}>
        AM = 12
      </Chip>
      <Chip x={RX} y={520} start={fold} color={AMB} soft size={52}>
        fold C onto M
      </Chip>
      <Chip x={RX} y={650} start={ag} color={GRN} size={72}>
        AG = ?
      </Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig v="var" m0={INF}>
      <Paper />
      <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} ab={SHOW} am={SHOW} nts />
      <Sg a={cA} b={pG} color={GRN} w={14} op={0.85} />
    </Fig>
    <Label x={RX} y={150} center={false} start={0} size={80} weight={900} color={GRN}>
      AG = ?
    </Label>
    <Label x={RX} y={255} center={false} start={0}>
      side 18, AM = 12, C folds onto M
    </Label>
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 6);
  const yAt = w(scene, 0, 'b e y', 2);
  const eight = w(scene, 2, 'is eight', 1);
  const nine = w(scene, 6, 'nine');
  const ten = w(scene, 7, 'is ten', 1);
  const arcs = w(scene, 4, 'matching angle');
  return (
    <>
      <Fig v="var" m0={0}>
        <Paper />
        <Poly pts={[cB, pE, pM]} fill={AMB} fo={0.25} start={w(scene, 0, 'b m')} />
        <Poly pts={[cA, pM, pG]} fill={GRN} fo={0.25} start={L3} />
        <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} ab={SHOW} am={SHOW} />
        <Lbl at={mid(cB, pM)} dy={40} start={w(scene, 0, 'is six', 1)} color={AMB}>
          6
        </Lbl>
        <Lbl at={mid(cB, pE)} dx={-46} start={yAt} end={eight} color={VIO}>
          <span style={{ fontStyle: 'italic' }}>y</span>
        </Lbl>
        <Lbl at={mid(cB, pE)} dx={-46} start={eight} color={VIO}>
          8
        </Lbl>
        <Lbl at={mid(pE, pM)} dx={-70} dy={-70} start={w(scene, 0, 'eighteen minus', 0, 0, 1)} end={ten} tex={T`18 - y`} size={56} />
        <Lbl at={mid(pE, pM)} dx={-40} dy={-56} start={ten} color={AMB}>
          10
        </Lbl>
        <Sg a={cA} b={pM} start={w(scene, 3, 'a m twelve', 2)} end={L4} color={VIO} w={14} op={0.6} />
        <Sg a={cB} b={pE} start={w(scene, 3, 'matching b e', 1)} end={L4} color={VIO} w={14} op={0.6} />
        <Arc v={pE} a={cB} b={pM} r={100} color={VIO} start={arcs} />
        <Arc v={pM} a={cA} b={pG} r={95} color={VIO} start={arcs} />
        <Sg a={cA} b={pG} start={w(scene, 4, 'a g')} color={VIO} w={14} op={0.6} />
        <Sg a={cB} b={pM} start={w(scene, 4, 'b m')} color={VIO} w={14} op={0.6} />
        <Lbl at={mid(cA, pG)} dx={-52} start={nine} color={OK}>
          9
        </Lbl>
        <Lbl at={mid(pM, pG)} dx={78} dy={-14} start={w(scene, 7, 'fifteen')} color={OK}>
          15
        </Lbl>
      </Fig>
      <Win from={0} to={L3}>
        <EqSplit x={RX} y={150} parts={[[T`18 - 12`, w(scene, 0, 'eighteen minus')], [T`= 6`, w(scene, 0, 'is six', 1)]]} />
        <EqSplit x={RX} y={250} parts={[[T`EM =`, w(scene, 0, 'so e m', 1)], [T`18 - y`, w(scene, 0, 'eighteen minus', 0, 0, 1)]]} />
        <EqSplit x={RX} y={360} parts={[[T`y^2 +`, w(scene, 1, 'y squared')], [T`36`, w(scene, 1, 'thirty six')], [T`= 324`, w(scene, 1, 'three hundred')], [T`- 36y`, w(scene, 1, 'minus thirty six')], [T`+ y^2`, w(scene, 1, 'plus y')]]} />
        <EqSplit x={RX} y={470} parts={[[T`36y`, w(scene, 2, 'thirty six')], [T`= 288`, w(scene, 2, 'two hundred')]]} />
        <EqSplit x={RX} y={580} parts={[[T`BE =`, w(scene, 2, 'and b e', 1)], [T`8`, eight]]} />
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={RX} y={70} parts={[[T`12 \div 8 =`, w(scene, 3, 'twelve matching')], [T`\dfrac{3}{2}`, w(scene, 3, 'three over two')]]} />
        <EqSplit x={RX} y={250} end={nine + 12} parts={[[T`AG = 6 \times`, w(scene, 5, 'six')], [T`\dfrac{3}{2}`, w(scene, 5, 'three over two')], [T`= ?`, w(scene, 5, 'which is')]]} />
        <EqSplit x={RX} y={250} lastColor={OK} parts={[[T`AG = 6 \times`, nine], [T`\dfrac{3}{2}`, nine], [T`= 9`, nine]]} />
        <EqSplit x={RX} y={400} parts={[[T`EM = 18 - 8`, w(scene, 7, 'eighteen minus')], [T`= 10`, ten]]} />
        <EqSplit x={RX} y={500} parts={[[T`MG = 10 \times`, w(scene, 7, 'm g')], [T`\dfrac{3}{2}`, w(scene, 7, 'three over two')], [T`= 15`, w(scene, 7, 'fifteen')]]} />
        <EqSplit x={RX} y={650} parts={[[T`12`, w(scene, 8, 'twelve')], [T`+ 9`, w(scene, 8, 'nine')], [T`+ 15`, w(scene, 8, 'fifteen')], [T`= 36`, w(scene, 8, 'thirty six')]]} lastColor={OK} />
        <Chip x={RX} y={760} start={w(scene, 8, 'twice')} color={OK} size={56}>
          = 2 × 18
        </Chip>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const Q: PF = fixU([18, 12]);
  const base = 620;
  const tri = (x: number, y: number) => `${x},${y}`;
  const f = useCurrentFrame();
  const t2 = w(scene, 1, 'matching triangles');
  const o2 = ease(f, w(scene, 1, 'square corner'), 10);
  return (
    <>
      <Fig m0={EX}>
        <Paper />
        <Labels A={SHOW} B={SHOW} C={SHOW} D={SHOW} M={SHOW} E={SHOW} G={SHOW} />
        <Sg a={pE} b={pF} start={2} end={L2} color={VIO} w={14} op={0.45} />
        <Dt at={cC} hollow color="#9aa3b8" r={16} />
        <Dt at={Q} start={w(scene, 0, 'crease point')} end={L2} color={AMB} r={13} />
        <Sg a={Q} b={cC} start={w(scene, 0, 'equally far')} end={L2} color={AMB} w={6} dash="14 10" ticks={1} />
        <Sg a={Q} b={pM} start={w(scene, 0, 'equally far') + 14} end={L2} color={AMB} w={6} dash="14 10" ticks={1} />
        <Poly pts={[cB, pE, pM]} fill={AMB} fo={0.25} start={w(scene, 1, 'square corner')} />
        <Poly pts={[cA, pM, pG]} fill={GRN} fo={0.25} start={w(scene, 1, 'square corner')} />
        <RA v={cB} a={pE} b={pM} start={w(scene, 1, 'square corner')} color={AMB} />
        <RA v={cA} a={cB} b={pG} start={w(scene, 1, 'square corner')} color={GRN} />
      </Fig>
      <Label x={RX} y={170} center={false} start={2} end={L2} size={72} weight={900}>
        A fold is a mirror
      </Label>
      <Chip x={RX} y={310} start={w(scene, 0, 'mirror images')} end={L2} color={VIO} soft size={52}>
        C and M are mirror twins
      </Chip>
      <Chip x={RX} y={420} start={w(scene, 0, 'equally far')} end={L2} color={AMB} soft size={52}>
        equally far from both
      </Chip>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o2 }}>
        <polygon points={`${tri(1120, base)} ${tri(1300, base)} ${tri(1120, base - 240)}`} fill={GRN} fillOpacity={0.3} stroke={GRN} strokeWidth={5} strokeLinejoin="round" />
        <polygon points={`${tri(1725, base)} ${tri(1860, base)} ${tri(1860, base - 180)}`} fill={AMB} fillOpacity={0.3} stroke={AMB} strokeWidth={5} strokeLinejoin="round" />
        <polyline points={`${tri(1120, base - 34)} ${tri(1154, base - 34)} ${tri(1154, base)}`} fill="none" stroke={GRN} strokeWidth={6} />
        <polyline points={`${tri(1826, base)} ${tri(1826, base - 34)} ${tri(1860, base - 34)}`} fill="none" stroke={AMB} strokeWidth={6} />
      </svg>
      <Chip x={RX} y={170} start={t2} end={L3} color={VIO} size={60}>
        same shape
      </Chip>
      <Chip x={1560} y={680} start={w(scene, 2, 'you can solve')} color={AMB} soft size={48}>
        solve this
      </Chip>
      <Chip x={RX} y={680} start={w(scene, 2, 'scale it')} color={GRN} soft size={48}>
        scale to this
      </Chip>
      <SignOff start={at(scene, 2, 0.8)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-crease': SolCrease,
  'sol1-bem': SolBem,
  'sol1-angles': SolAngles,
  'sol1-scale': SolScale,
  sol2: Sol2,
  sol2b: Sol2b,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the folded square drawn OFF-scale (like the pre-pause figure), triangle AMG with "?". No answer, no choices, no circle.
const THUMB_S = 23;
export const Thumb: React.FC = () => {
  const o: P2 = [105, 626];
  const X = (p: P2): P2 => [o[0] + THUMB_S * p[0], o[1] - THUMB_S * p[1]];
  const pl = (pts: P2[]) => pts.map((a) => X(a).join(',')).join(' ');
  const q = MAIN_PRE;
  const m = X(q.M);
  const dd = X(q.Dp);
  const tick = (p: P2) => <line x1={X(p)[0]} y1={X(p)[1] - 16} x2={X(p)[0]} y2={X(p)[1] + 16} stroke={VIO} strokeWidth={7} strokeLinecap="round" />;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Corner Meets', <span key="u" style={{ color: RED }}>Midpoint</span>]}>
      <svg width={700} height={680} viewBox="0 0 700 680">
        <polygon points={pl([[0, 0], [24, 0], q.E, q.F])} fill={CREAM} stroke="#333" strokeWidth={6} strokeLinejoin="round" />
        <polygon points={pl([q.E, [24, 24], [0, 24], q.F])} fill="none" stroke="#9aa3b8" strokeWidth={4} strokeDasharray="12 10" />
        <polygon points={pl([q.E, q.M, q.Dp, q.F])} fill={FLAP} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
        <polygon points={pl([[0, 0], q.M, q.G])} fill={GRN} fillOpacity={0.45} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
        <line x1={m[0]} y1={m[1]} x2={dd[0]} y2={dd[1]} stroke="#5b3fe0" strokeWidth={7} strokeLinecap="round" />
        <circle cx={m[0]} cy={m[1]} r={13} fill="#6b7280" stroke="#fff" strokeWidth={4} />
        {tick([6, 0])}
        {tick([18, 0])}
        <text x={X([2.4, 4.6])[0]} y={X([2.4, 4.6])[1]} fontSize={84} fontWeight={900} fill={GRN} textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>
        <text x={X([12, 24])[0]} y={X([12, 24])[1] - 14} fontSize={64} fontWeight={900} fill={C.ink} textAnchor="middle" fontFamily="Nunito, sans-serif">24</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void Badge;
void Audio;
void vc;
void gc;
void rc;
void V;
void Eq;
void VT;
void MET;
void NEU;
