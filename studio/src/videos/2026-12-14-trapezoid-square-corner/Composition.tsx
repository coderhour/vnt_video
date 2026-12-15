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

export const SLUG = '2026-12-14-trapezoid-square-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // corner triangles
const OK = C.green; // correct answers
const VIO = C.violet; // middle triangle BPC
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const INK = '#333333';
const MET = '#8d9ab3';
const VDARK = '#4b36c9';
const GDARK = '#087f56';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from whisper alignment, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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

const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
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

/** Full-frame group, 0 before `from`, 1 until `to`, then `after` (0 hides it; 0.38 dims it). */
const Dim: React.FC<{ from: number; to?: number; after?: number; children: React.ReactNode }> = ({ from, to = INF, after = 0, children }) => {
  const f = useCurrentFrame();
  const o = f < from - 1 ? 0 : f < to ? ease(f, from, 8) : 1 - ease(f, to, 8) * (1 - after);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** The empty answer box that fills with a value. */
const Box: React.FC<{ fillAt: number; value: string }> = ({ fillAt, value }) => {
  const f = useCurrentFrame();
  const on = f >= fillAt;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 150, height: 84, boxSizing: 'border-box', borderRadius: 20, border: `5px ${on ? 'solid' : 'dashed'} ${on ? OK : MET}`, background: on ? OK : '#fff', color: '#fff', fontSize: 62, fontWeight: 900, transform: on ? `scale(${Math.min(1.1, pop(f, fillAt))})` : 'none' }}>
      {on ? value : ''}
    </span>
  );
};

// ---------- geometry ----------
type Pt = [number, number];
type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; P: Pt; M?: Pt };
const F1raw: Geo = { A: [240, 150], B: [432, 150], D: [240, 750], C: [672, 750], P: [240, 366] }; // off-scale: BPC looks smaller than the corners
const F2raw: Geo = { A: [240, 150], B: [440, 150], D: [240, 750], C: [690, 750], P: [240, 450], M: [565, 450] }; // to scale, 50 px per unit
const mapG = (g: Geo, sc = 1, ox = 240, oy = 170): Geo => {
  const m = (p: Pt): Pt => [ox + (p[0] - 240) * sc, oy + (p[1] - 150) * sc];
  return { A: m(g.A), B: m(g.B), C: m(g.C), D: m(g.D), P: m(g.P), M: g.M ? m(g.M) : undefined };
};
const sh = (g: Geo, dx: number, dy: number): Geo => {
  const m = (p: Pt): Pt => [p[0] + dx, p[1] + dy];
  return { A: m(g.A), B: m(g.B), C: m(g.C), D: m(g.D), P: m(g.P), M: g.M ? m(g.M) : undefined };
};
const G1 = mapG(F1raw);
const G2 = mapG(F2raw);
// the variant: AB = 2, DC = 8, AD = 8 (50 px... 1 unit = 50 px to scale; VF1 is off-scale)
const VF1 = sh({ A: [0, 0], B: [80, 0], D: [0, 360], C: [325, 360], P: [0, 100] }, 300, 240);
const VF2 = sh({ A: [0, 0], B: [100, 0], D: [0, 400], C: [400, 400], P: [0, 200], M: [250, 200] }, 300, 240);

const pts = (...ps: Pt[]) => ps.map((p) => `${p[0]},${p[1]}`).join(' ');
const unit = (a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  return [dx / l, dy / l];
};
const ang = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const cen = (a: Pt, b: Pt, c: Pt): Pt => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** A pie wedge at c from angle a0 to a1 (shortest way round). */
const Wedge: React.FC<{ c: Pt; a0: number; a1: number; r: number; color: string; start: number; end?: number; a?: number }> = ({ c, a0, a1, r, color, start, end = INF, a = 0.5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let da = a1 - a0;
  while (da > Math.PI) da -= 2 * Math.PI;
  while (da <= -Math.PI) da += 2 * Math.PI;
  const x0 = c[0] + r * Math.cos(a0), y0 = c[1] + r * Math.sin(a0);
  const x1 = c[0] + r * Math.cos(a0 + da), y1 = c[1] + r * Math.sin(a0 + da);
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return <path d={`M ${c[0]} ${c[1]} L ${x0} ${y0} A ${r} ${r} 0 ${Math.abs(da) > Math.PI ? 1 : 0} ${da > 0 ? 1 : 0} ${x1} ${y1} Z`} fill={color} fillOpacity={a * o} stroke={color} strokeWidth={4} strokeOpacity={o} />;
};

type FillSpec = { k: 'top' | 'bot' | 'mid' | 'bpm' | 'mpc'; c: string; s: number; e?: number; a?: number; pulse?: number };

const Fig: React.FC<{
  g: Geo; op?: number; pAt?: number; lineAt?: number; mkA?: number; mkP?: number;
  sides?: { ab?: [string, number]; dc?: [string, number]; ad?: [string, number] };
  fills?: FillSpec[]; glow?: [number, number]; tag?: number; ticks?: number; ticksPulse?: number; ticksM?: number;
  letters?: boolean; fs?: number; svg?: React.ReactNode; html?: React.ReactNode;
}> = ({ g, op = 1, pAt = 0, lineAt, mkA = 0, mkP, sides, fills = [], glow, tag, ticks = INF, ticksPulse = INF, ticksM = INF, letters = true, fs = 52, svg, html }) => {
  const f = useCurrentFrame();
  const { A, B, C, D, P, M } = g;
  const la = lineAt ?? pAt;
  const mp = mkP ?? pAt;
  const lk = ease(f, la, 16);
  const poly = (k: FillSpec['k']) => (k === 'top' ? pts(A, B, P) : k === 'bot' ? pts(P, D, C) : k === 'mid' ? pts(B, P, C) : k === 'bpm' ? pts(B, P, M!) : pts(M!, P, C));
  const s = 34;
  const uB = unit(P, B), uC = unit(P, C);
  const ps = 42;
  const tk = (p: Pt, q: Pt, len: number, c: string, w: number) => {
    const m = mid(p, q);
    const u = unit(p, q);
    return <line x1={m[0] - u[1] * len} y1={m[1] + u[0] * len} x2={m[0] + u[1] * len} y2={m[1] - u[0] * len} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  };
  const tp = f >= ticksPulse ? Math.sin(Math.PI * Math.min(1, (f - ticksPulse) / 28)) : 0;
  const letter = (t: string, x: number, y: number, c = INK, show = 0) => (
    <div key={t} style={{ position: 'absolute', left: x - 36, top: y - 32, width: 72, textAlign: 'center', fontSize: fs, fontWeight: 900, lineHeight: '64px', color: c, opacity: ease(f, show, 8) }}>{t}</div>
  );
  const side = (spec: [string, number] | undefined, x: number, y: number) =>
    spec && f >= spec[1] ? (
      <div style={{ position: 'absolute', left: x - 90, top: y, width: 180, textAlign: 'center', fontSize: fs, fontWeight: 900, lineHeight: '58px', color: INK, opacity: ease(f, spec[1], 8), transform: `scale(${0.85 + 0.15 * ease(f, spec[1], 10)})` }}>{spec[0]}</div>
    ) : null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {fills.map((fl, i) => {
          if (f < fl.s || f >= (fl.e ?? INF)) return null;
          const bump = fl.pulse !== undefined && f >= fl.pulse ? 0.3 * Math.sin(Math.PI * Math.min(1, (f - fl.pulse) / 26)) : 0;
          const o = ease(f, fl.s, 10) * (1 - ease(f, (fl.e ?? INF) - 8, 8)) * ((fl.a ?? 0.22) + bump) / 0.22;
          return <polygon key={i} points={poly(fl.k)} fill={fl.c} fillOpacity={0.22 * o} stroke={fl.c} strokeOpacity={Math.min(1, o * 0.9)} strokeWidth={4} strokeLinejoin="round" />;
        })}
        {glow && f >= glow[0] && f < glow[1] && <polygon points={pts(A, B, C, D)} fill="none" stroke={AMB} strokeWidth={18} strokeOpacity={0.55 * ease(f, glow[0], 10) * (1 - ease(f, glow[1] - 8, 8))} strokeLinejoin="round" />}
        <polygon points={pts(A, B, C, D)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {f >= mkA && <g opacity={ease(f, mkA, 8)}>
          <polyline points={pts([A[0] + s, A[1]], [A[0] + s, A[1] + s], [A[0], A[1] + s])} fill="none" stroke={INK} strokeWidth={5} />
          <polyline points={pts([D[0] + s, D[1]], [D[0] + s, D[1] - s], [D[0], D[1] - s])} fill="none" stroke={INK} strokeWidth={5} />
        </g>}
        {f >= pAt && <>
          <line x1={P[0]} y1={P[1]} x2={P[0] + (B[0] - P[0]) * lk} y2={P[1] + (B[1] - P[1]) * lk} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <line x1={P[0]} y1={P[1]} x2={P[0] + (C[0] - P[0]) * lk} y2={P[1] + (C[1] - P[1]) * lk} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <circle cx={P[0]} cy={P[1]} r={10 * Math.min(1, pop(f, pAt))} fill={INK} />
        </>}
        {f >= mp && <polygon points={pts(P, [P[0] + uB[0] * ps, P[1] + uB[1] * ps], [P[0] + (uB[0] + uC[0]) * ps, P[1] + (uB[1] + uC[1]) * ps], [P[0] + uC[0] * ps, P[1] + uC[1] * ps])} fill={VIO} fillOpacity={0.3 * ease(f, mp, 8)} stroke={VIO} strokeWidth={5} strokeOpacity={ease(f, mp, 8)} />}
        {f >= ticks && <g opacity={ease(f, ticks, 8)}>
          {tk(A, P, 16 + 12 * tp, AMB, 6 + 4 * tp)}
          {tk(P, D, 16 + 12 * tp, AMB, 6 + 4 * tp)}
        </g>}
        {f >= ticksM && M && <g opacity={ease(f, ticksM, 8)}>
          {tk(B, M, 16, AMB, 6)}
          {tk(M, C, 16, AMB, 6)}
          <circle cx={M[0]} cy={M[1]} r={10} fill={VIO} />
        </g>}
        {svg}
      </svg>
      {letters && <>
        {letter('A', A[0] - 38, A[1] - 34)}
        {letter('B', B[0] + 38, B[1] - 34)}
        {letter('D', D[0] - 38, D[1] + 34)}
        {letter('C', C[0] + 38, C[1] + 34)}
        {f >= pAt && letter('P', P[0] - 38, P[1], VIO, pAt)}
        {M && f >= ticksM && letter('M', M[0] + 40, M[1] - 8, VIO, ticksM)}
      </>}
      {side(sides?.ab, (A[0] + B[0]) / 2, A[1] - 74)}
      {side(sides?.dc, (D[0] + C[0]) / 2, D[1] + 16)}
      {sides?.ad && f >= sides.ad[1] && (
        <>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, sides.ad[1], 8) }}>
            <polyline points={pts([A[0] - 90, A[1]], [A[0] - 108, A[1]], [A[0] - 108, D[1]], [A[0] - 90, D[1]])} fill="none" stroke={MET} strokeWidth={5} strokeLinejoin="round" />
          </svg>
          {side(sides.ad, A[0] - 190, (A[1] + D[1]) / 2 - 29)}
        </>
      )}
      {tag !== undefined && f >= tag && (
        <div style={{ position: 'absolute', left: B[0] + 100, top: A[1] + 6, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: C.muted, transform: `scale(${Math.min(1.12, pop(f, tag))})`, transformOrigin: '0 50%', opacity: ease(f, tag, 8) }}>not to scale</div>
      )}
      {html}
    </div>
  );
};

// ---------- the question card and the five value chips (no letters: the vertices already use A-E) ----------
const CHOICES = ['27', '36', '39', '42', '78'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      In trapezoid ABCD (not drawn to scale), AB is {mk(m2, 'parallel')} to DC, angles A and D are {mk(m1, 'right angles')}, AB = 4, DC = 9 and AD = 12. Point P is on AD so that angle BPC is a right angle. What is the area of triangle BPC?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const cornersAt = wf(scene, 0, 'both corners');
  const midAt = wf(scene, 0, 'middle');
  return (
    <>
      <Fig g={G1} mkA={0} pAt={0} fills={[
        { k: 'top', c: GRN, s: 0, a: 0.22, pulse: cornersAt },
        { k: 'bot', c: GRN, s: 0, a: 0.22, pulse: cornersAt },
        { k: 'mid', c: VIO, s: 0, a: 0.22, pulse: midAt },
      ]} />
      <Chip x={1280} y={300} center start={wf(scene, 0, 'triangles')} color={VIO} size={80}>Guess first!</Chip>
      <Chip x={1280} y={460} center start={wf(scene, 0, 'three')} color={GRN} soft size={64}>3 triangles</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['twenty-seven', 'thirty-six', 'thirty-nine', 'forty-two', 'seventy-eight'].map((w) => wf(scene, 4, w));
  return (
    <>
      <Fig g={G1} mkA={wf(scene, 0, 'right angles')} pAt={wf(scene, 2, 'point p')} lineAt={wf(scene, 2, 'on a d')} mkP={wf(scene, 2, 'right angle')}
        sides={{ ab: ['4', wf(scene, 1, 'four')], dc: ['9', wf(scene, 1, 'nine')], ad: ['12', wf(scene, 1, 'twelve')] }}
        fills={[{ k: 'mid', c: VIO, s: wf(scene, 3, 'triangle') }]} />
      <QCard x={900} y={125} w={960} sz={48} m1={wf(scene, 0, 'right angles')} m2={wf(scene, 1, 'parallel')} />
      <ChoiceRow x={900} y={650} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const r = wf(scene, 0, 'sides');
  const f = useCurrentFrame();
  const noMeas = wf(scene, 0, 'no measuring');
  return (
    <>
      <Fig g={G1} pAt={0} mkA={0} sides={{ ab: ['4', 0], dc: ['9', 0], ad: ['12', 0] }} tag={wf(scene, 0, 'not drawn')}
        fills={[
          { k: 'top', c: GRN, s: wf(scene, 1, "hester's"), a: 0.18 },
          { k: 'bot', c: GRN, s: wf(scene, 1, "hester's"), a: 0.18 },
          { k: 'mid', c: VIO, s: wf(scene, 1, "hester's"), a: 0.18 },
        ]} />
      {f >= noMeas && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 50, opacity: ease(f, noMeas, 10) }}>
          <rect x={540} y={250} width={190} height={50} rx={8} fill="#fff" stroke={MET} strokeWidth={5} />
          {[0, 1, 2, 3, 4, 5, 6].map((k) => <line key={k} x1={560 + k * 25} y1={250} x2={560 + k * 25} y2={k % 2 ? 272 : 285} stroke={MET} strokeWidth={4} />)}
          <line x1={525} y1={235} x2={745} y2={315} stroke={RED} strokeWidth={10} strokeLinecap="round" />
          <line x1={745} y1={235} x2={525} y2={315} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </svg>
      )}
      <Label x={900} y={120} start={wf(scene, 0, 'three')} size={60} weight={900} color={GRN}>3 sides</Label>
      <Eq x={900} y={215} start={r} tex={T`AB = 4`} size={64} />
      <Eq x={900} y={310} start={r + 10} tex={T`DC = 9`} size={64} />
      <Eq x={900} y={405} start={r + 20} tex={T`AD = 12`} size={64} />
      <Eq x={900} y={500} start={wf(scene, 0, 'square')} tex={T`\angle BPC = 90^\circ`} size={64} color={VDARK} />
      <Eq x={900} y={640} start={wf(scene, 1, 'we want')} tex={T`\text{Goal: area of } \triangle BPC`} size={60} color={VDARK} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig g={mapG(F1raw, 0.55, 280, 200)} pAt={0} mkA={0} letters sides={{ ab: ['4', 0], dc: ['9', 0], ad: ['12', 0] }} fills={[{ k: 'mid', c: VIO, s: 0 }]} />
    <QCard x={580} y={105} w={770} sz={48} />
    <ChoiceRow x={580} y={690} size={52} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: matching triangles ----------
const Angles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C, D, P } = G1;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const apb = wf(scene, 1, 'three angles');
  const dpc = apb + 6;
  const aha = wf(scene, 3, 'both triangles');
  const landed = wf(scene, 3, 'same shape');
  const t = ease(f, aha, landed - aha);
  const copy: Pt[] = [A, B, P].map((p) => [p[0] - A[0], p[1] - A[1]] as Pt);
  const end = scene.frames - 24;
  const co = f >= aha && f < end ? 0.55 * ease(f, aha, 8) * (1 - ease(f, end - 8, 8)) : 0;
  const svg = (
    <>
      <Wedge c={P} a0={ang(P, A)} a1={ang(P, B)} r={96} color={GRN} start={apb} a={0.55} />
      <Wedge c={P} a0={ang(P, C)} a1={ang(P, D)} r={96} color={AMB} start={dpc} end={L3} a={0.55} />
      <Wedge c={B} a0={ang(B, A)} a1={ang(B, P)} r={80} color={BLU} start={wf(scene, 2, 'angles at b')} end={wf(scene, 3, 'equals')} a={0.55} />
      <Wedge c={B} a0={ang(B, A)} a1={ang(B, P)} r={80} color={AMB} start={wf(scene, 3, 'equals')} a={0.55} />
      <Wedge c={P} a0={ang(P, C)} a1={ang(P, D)} r={96} color={AMB} start={wf(scene, 3, 'bottom angle')} a={0.55} />
      <line x1={A[0]} y1={A[1]} x2={P[0]} y2={P[1]} stroke={GRN} strokeWidth={14} strokeLinecap="round" strokeOpacity={ease(f, wf(scene, 0, 'a p'), 8) * (1 - ease(f, L2, 8))} />
      <line x1={P[0]} y1={P[1]} x2={D[0]} y2={D[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" strokeOpacity={ease(f, wf(scene, 0, 'p d is'), 8) * (1 - ease(f, L2, 8))} />
      {co > 0 && (
        <g transform={`translate(${A[0] + t * (D[0] - A[0])} ${A[1] + t * (D[1] - A[1])}) rotate(${-90 * t}) scale(${1 + t})`} opacity={co}>
          <polygon points={pts(...copy)} fill={GRN} fillOpacity={0.35} stroke={GDARK} strokeWidth={4 / (1 + t)} strokeLinejoin="round" />
        </g>
      )}
    </>
  );
  const html = (
    <>
      <Label x={P[0] + 30} y={(A[1] + P[1]) / 2 - 29} start={wf(scene, 0, 'x')} end={L2} color={GDARK} weight={900}>x</Label>
      <Label x={P[0] + 30} y={(P[1] + D[1]) / 2 - 29} start={wf(scene, 0, 'twelve')} end={L2} color="#b36f00" weight={900}>12 − x</Label>
    </>
  );
  return (
    <>
      <Fig g={G1} pAt={0} mkA={0} sides={{ ab: ['4', 0], dc: ['9', 0], ad: ['12', 0] }} svg={svg} html={html} />
      <EqSplit x={900} y={130} parts={[[T`AP = x`, wf(scene, 0, 'x')]]} />
      <EqSplit x={900} y={220} parts={[[T`PD =`, wf(scene, 0, 'p d is')], [T`12 -`, wf(scene, 0, 'twelve')], [T`x`, wf(scene, 0, 'minus x', 1)]]} />
      <EqSplit x={900} y={330} size={56} parts={[[T`${col(GRN, T`\angle APB`)} + 90^\circ + ${col(AMB, T`\angle DPC`)} = 180^\circ`, wf(scene, 1, 'ninety')]]} />
      <EqSplit x={900} y={420} size={56} parts={[[T`${col(GRN, T`\angle APB`)} + ${col(AMB, T`\angle DPC`)} = 90^\circ`, wf(scene, 1, 'add to ninety')]]} />
      <EqSplit x={900} y={535} size={56} parts={[[T`${col(BLU, T`\angle ABP`)} + ${col(GRN, T`\angle APB`)} = 90^\circ`, wf(scene, 2, 'add to ninety')]]} />
      <EqSplit x={900} y={635} size={56} parts={[[T`${col(AMB, T`\angle ABP`)} = ${col(AMB, T`\angle DPC`)}`, wf(scene, 3, 'equals')]]} />
      <Chip x={900} y={745} start={wf(scene, 3, 'same shape')} color={OK} size={60}>Same shape!</Chip>
      {void L4}
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const cf = wf(scene, 4, 'halfway', 0, -8);
  const f = useCurrentFrame();
  const half = wf(scene, 4, 'halfway');
  const o2 = ease(f, cf, 12);
  const g2 = G2;
  const six = (y: number) => (
    <Label key={y} x={g2.A[0] + 36} y={y} start={half} color={GDARK} weight={900}>6</Label>
  );
  const mt = wf(scene, 0, 'matching');
  const seg = (p: Pt, q: Pt, c: string) => <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={c} strokeWidth={10} strokeLinecap="round" strokeOpacity={0.9 * ease(f, mt, 10)} />;
  const matchSvg = (<>{seg(G1.A, G1.B, AMB)}{seg(G1.P, G1.D, AMB)}{seg(G1.A, G1.P, BLU)}{seg(G1.D, G1.C, BLU)}</>);
  const guess = (y: number, a: string, b: string, p: string, wa: string, wr: string, last = false) => (
    <EqSplit x={900} y={y} parts={[[`${a} \\times ${b} =`, wf(scene, 2, wa)], [`${p}`, wf(scene, 2, wr)], ...(last ? ([[<span key="ck" style={{ color: OK, fontWeight: 900, fontSize: 56 }}>✓</span>, wf(scene, 2, wr)]] as Part[]) : [])]} lastColor={last ? OK : undefined} />
  );
  return (
    <>
      <Fig g={G1} op={1 - o2} pAt={0} mkA={0} sides={{ ab: ['4', 0], dc: ['9', 0], ad: ['12', 0] }} tag={0} svg={matchSvg} />
      <Fig g={g2} op={o2} pAt={0} mkA={0} sides={{ ab: ['4', 0], dc: ['9', 0], ad: ['12', 0] }} ticks={half}
        html={<>{six((g2.A[1] + g2.P[1]) / 2 - 29)}{six((g2.P[1] + g2.D[1]) / 2 - 29)}</>} />
      <EqSplit x={900} y={105} size={64} parts={[[T`\dfrac{${col(AMB, 'AB')}}{${col(AMB, 'PD')}} = \dfrac{${col(BLU, 'AP')}}{${col(BLU, 'DC')}}`, wf(scene, 0, 'matching')]]} />
      <EqSplit x={900} y={280} parts={[[T`AP \times PD =`, wf(scene, 0, 'so')], [T`4 \times`, wf(scene, 0, 'four')], [T`9`, wf(scene, 0, 'nine')]]} />
      <EqSplit x={900} y={370} parts={[[T`x(12 - x) =`, wf(scene, 1, 'x')], [T`36`, wf(scene, 1, 'thirty-six')]]} />
      {guess(470, '5', '7', '35', 'five', 'thirty-five')}
      {guess(550, '4', '8', '32', 'four', 'thirty-two')}
      {guess(630, '6', '6', '36', 'six', 'thirty-six', true)}
      <Label x={1400} y={465} w={460} start={wf(scene, 3, 'add to twelve')} size={48} color={VDARK} weight={800}>add to 12 → product at most 36 → only 6 and 6</Label>
      <Chip x={900} y={740} start={half} color={VIO} soft size={56}>P is the midpoint of AD</Chip>
    </>
  );
};

// ---------- solution 1: areas ----------
const Area: SceneComponent = ({ scene }) => {
  const { A, B, C, D, P } = G2;
  const L4 = wf(scene, 3, 'take away');
  const L6 = at(scene, 5);
  const ans = wf(scene, 4, 'thirty-nine');
  const end = lineEnd(scene, 4);
  const cTop = cen(A, B, P), cBot = cen(P, D, C), cMid = cen(B, P, C);
  const num = (c: Pt, v: string, s: number, e: number, color: string, size = 64) => (
    <Label x={c[0] - 60} y={c[1] - 36} start={s} end={e} size={size} color={color} weight={900} w={120}>
      <div style={{ textAlign: 'center' }}>{v}</div>
    </Label>
  );
  const bothAt = wf(scene, 5, 'both corners');
  return (
    <>
      <Fig g={G2} pAt={0} mkA={0} sides={{ ab: ['4', 0], dc: ['9', 0], ad: ['12', 0] }} ticks={0}
        fills={[
          { k: 'top', c: GRN, s: wf(scene, 0, 'triangle'), e: L4 },
          { k: 'bot', c: GRN, s: wf(scene, 1, 'triangle'), e: L4 },
          { k: 'mid', c: VIO, s: at(scene, 4), a: 0.3 },
          { k: 'top', c: GRN, s: bothAt },
          { k: 'bot', c: GRN, s: bothAt },
        ]}
        glow={[wf(scene, 2, 'whole'), wf(scene, 2, 'half', 0, -6)]}
        html={<>
          {num(cTop, '12', wf(scene, 0, 'twelve'), L4, GDARK, 56)}
          {num(cBot, '27', wf(scene, 1, 'twenty-seven'), L4, GDARK)}
          {num(cMid, '39', ans, INF, VDARK, 88)}
        </>} />
      <EqSplit x={900} y={80} end={L6} parts={[[T`\dfrac{1}{2} \times`, wf(scene, 0, 'one over two')], [T`4 \times`, wf(scene, 0, 'four')], [T`6 =`, wf(scene, 0, 'six')], [T`12`, wf(scene, 0, 'twelve')]]} lastColor={GDARK} />
      <EqSplit x={900} y={250} end={L6} parts={[[T`\dfrac{1}{2} \times`, wf(scene, 1, 'one over two')], [T`6 \times`, wf(scene, 1, 'six')], [T`9 =`, wf(scene, 1, 'nine')], [T`27`, wf(scene, 1, 'twenty-seven')]]} lastColor={GDARK} />
      <EqSplit x={900} y={405} end={L6} parts={[[T`4 +`, wf(scene, 2, 'four')], [T`9 =`, wf(scene, 2, 'nine')], [T`13`, wf(scene, 2, 'thirteen')]]} />
      <EqSplit x={900} y={490} end={L6} parts={[[T`\dfrac{13}{2} \times`, wf(scene, 2, 'half')], [T`12 =`, wf(scene, 2, 'twelve')], [T`78`, wf(scene, 2, 'seventy-eight')]]} />
      <EqSplit x={900} y={645} end={L6} parts={[[T`78 -`, wf(scene, 3, 'seventy-eight')], [T`12 -`, wf(scene, 3, 'twelve')], [T`27 =`, wf(scene, 3, 'twenty-seven')], [<Box key="b" fillAt={ans} value="39" />, wf(scene, 3, 'leaves')]]} />
      <ChoiceRow x={900} y={760} size={54} greenAt={ans} end={L6} />
      <Confetti x={1500} y={750} start={end} seed={7} />
      <Chime start={end} />
      {/* L6: the tie */}
      <Label x={900} y={130} start={bothAt} size={56} color={GDARK} weight={900}>Both corners</Label>
      <EqSplit x={900} y={215} parts={[[T`12 +`, wf(scene, 5, 'twelve')], [T`27 =`, wf(scene, 5, 'twenty-seven')], [T`39`, wf(scene, 5, 'thirty-nine')]]} lastColor={GDARK} />
      <Label x={900} y={360} start={bothAt} size={56} color={VDARK} weight={900}>Middle triangle</Label>
      <EqSplit x={900} y={445} parts={[[T`39`, bothAt + 12]]} lastColor={VDARK} />
      <Chip x={900} y={590} start={wf(scene, 5, 'tie')} color={AMB} size={96}>TIE!</Chip>
    </>
  );
};

// ---------- solution 2: the halfway line ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C, D, P, M } = G2;
  const m = M as Pt;
  const L6 = at(scene, 5), L7 = at(scene, 6);
  const guide = wf(scene, 1, 'halfway');
  const runs = wf(scene, 1, 'runs');
  const level = wf(scene, 1, 'level');
  const arrow = (c: Pt) => <polygon points={pts([c[0] - 10, c[1] - 14], [c[0] + 14, c[1]], [c[0] - 10, c[1] + 14])} fill="#fff" stroke={MET} strokeWidth={4} strokeLinejoin="round" opacity={ease(f, level, 10)} />;
  const hL = wf(scene, 3, 'height');
  const dim = (x: number, y0: number, y1: number, s: number) => (
    <line x1={x} y1={y0} x2={x} y2={y1} stroke={VDARK} strokeWidth={6} strokeDasharray="12 10" strokeLinecap="round" strokeOpacity={ease(f, s, 12)} />
  );
  const fb = wf(scene, 2, 'four'), fn = wf(scene, 2, 'nine');
  const ao = (s: number) => ease(f, s, 10) * (1 - ease(f, hL - 6, 8));
  const across = (
    <>
      <line x1={B[0]} y1={B[1]} x2={B[0]} y2={P[1]} stroke={AMB} strokeWidth={5} strokeDasharray="10 10" strokeOpacity={ao(fb)} />
      <polyline points={pts([P[0], P[1] - 18], [B[0], P[1] - 18])} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeOpacity={ao(fb)} />
      <line x1={C[0]} y1={C[1]} x2={C[0]} y2={P[1]} stroke={AMB} strokeWidth={5} strokeDasharray="10 10" strokeOpacity={ao(fn)} />
      <polyline points={pts([P[0], P[1] + 18], [C[0], P[1] + 18])} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeOpacity={ao(fn)} />
      <circle cx={m[0]} cy={m[1]} r={14 + 8 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - wf(scene, 2, 'halfway')) / 28)))} fill={VIO} fillOpacity={ao(wf(scene, 2, 'halfway'))} />
    </>
  );
  const svg = (
    <>
      {/* L2: faint level guide, then the PM line */}
      <line x1={P[0]} y1={P[1]} x2={D[0] + 640} y2={P[1]} stroke={MET} strokeWidth={3} strokeDasharray="4 12" strokeOpacity={0.7 * ease(f, guide, 12) * (1 - ease(f, runs, 6))} />
      <line x1={P[0]} y1={P[1]} x2={P[0] + (m[0] - P[0]) * ease(f, runs, 16)} y2={P[1]} stroke={VDARK} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" />
      {arrow(mid(A, B))}{arrow(mid(P, m))}{arrow(mid(D, C))}
      {/* L3: the 4 and the 9 across, the middle of them is M */}
      <line x1={A[0]} y1={A[1] - 4} x2={B[0]} y2={B[1] - 4} stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeOpacity={ease(f, wf(scene, 2, 'four'), 10) * (1 - ease(f, L6, 8))} />
      <line x1={D[0]} y1={D[1] + 4} x2={C[0]} y2={C[1] + 4} stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeOpacity={ease(f, wf(scene, 2, 'nine'), 10) * (1 - ease(f, L6, 8))} />
      {/* L3 across: feet of B and C on the PM line */}
      {across}
      {/* L4: two pieces, heights */}
      {dim(B[0], B[1], P[1], hL)}
      {dim(C[0], C[1], P[1], hL + 4)}
      <line x1={m[0]} y1={P[1]} x2={C[0]} y2={P[1]} stroke={VDARK} strokeWidth={4} strokeDasharray="4 10" strokeOpacity={ease(f, hL + 4, 12)} />
    </>
  );
  const html = (
    <>
      <Label x={(P[0] + B[0]) / 2 - 12} y={P[1] - 78} start={fb} end={hL - 6} color="#b36f00" weight={900}>4</Label>
      <Label x={(P[0] + C[0]) / 2 - 12} y={P[1] + 24} start={fn} end={hL - 6} color="#b36f00" weight={900}>9</Label>
      <Label x={B[0] - 52} y={(B[1] + P[1]) / 2 - 29} start={wf(scene, 3, 'six')} color={VDARK} weight={900}>6</Label>
      <Label x={C[0] + 20} y={(C[1] + P[1]) / 2 - 29} start={wf(scene, 3, 'six') + 4} color={VDARK} weight={900}>6</Label>
    </>
  );
  const pieces = wf(scene, 4, 'two of');
  return (
    <>
      <Fig g={G2} pAt={0} mkA={0} sides={{ ab: ['4', 0], dc: ['9', 0], ad: ['12', 0] }} ticks={0} ticksPulse={wf(scene, 0, 'halfway')} ticksM={wf(scene, 1, 'middle')}
        fills={[
          { k: 'bpm', c: VIO, s: wf(scene, 3, 'into') },
          { k: 'mpc', c: '#a99bff', s: wf(scene, 3, 'into'), a: 0.3 },
          { k: 'mid', c: VIO, s: wf(scene, 6, 'triangle'), a: 0.3 },
        ]}
        glow={[wf(scene, 6, 'trapezoid'), INF]}
        svg={svg} html={html} />
      <EqSplit x={900} y={105} end={L6} parts={[[T`PM =`, wf(scene, 2, 'so')], [T`\dfrac{4 + 9}{2}`, wf(scene, 2, 'four plus nine')]]} />
      <EqSplit x={900} y={265} end={L6} parts={[[T`PM = \dfrac{13}{2}`, wf(scene, 2, 'thirteen over two')]]} />
      <EqSplit x={900} y={420} end={L6} parts={[[col(VDARK, T`\dfrac{1}{2} \times`), wf(scene, 4, 'one over two')], [col(VDARK, T`\dfrac{13}{2} \times`), wf(scene, 4, 'thirteen')], [col(VDARK, T`6`), wf(scene, 4, 'six')]]} />
      <EqSplit x={1350} y={420} end={L6} parts={[[col('#7a68e0', T`\dfrac{1}{2} \times \dfrac{13}{2} \times 6`), pieces]]} />
      <EqSplit x={900} y={600} end={L6} parts={[[W('two pieces:'), pieces + 4], [T`39`, wf(scene, 4, 'thirty-nine')]]} lastColor={OK} />
      <Label x={900} y={160} start={L6} end={L7 + 400} size={56} color={C.muted} weight={800}>When to use it</Label>
      <Chip x={900} y={250} start={wf(scene, 5, 'halfway')} color={VIO} soft size={52}>P at the midpoint of a side</Chip>
      <Chip x={900} y={375} start={wf(scene, 6, 'joins')} color={GRN} soft size={52}>of a side joining the two bases</Chip>
      <EqSplit x={900} y={510} parts={[[T`\triangle BPC = \dfrac{1}{2} \times \text{trapezoid}`, wf(scene, 6, 'half')]]} lastColor={VDARK} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const g = mapG(F2raw, 0.55, 150, 250);
  const cards = [0, 1, 2, 3].map((k) => ({ y: 125 + k * 180, from: at(scene, k), to: at(scene, k + 1) }));
  const hdr = (k: number, v: string) => <Chip x={690} y={cards[k].y + 34} start={cards[k].from} color={RED} size={64}>{v}</Chip>;
  const tc = (k: number, children: React.ReactNode) => (
    <Dim from={cards[k].from} to={k === 3 ? INF : cards[k].to} after={0.38}>
      <Card x={640} y={cards[k].y} w={1220} h={160} start={cards[k].from} color={RED} />
      {children}
    </Dim>
  );
  return (
    <>
      <Fig g={g} pAt={0} mkA={0}
        fills={[
          { k: 'bot', c: GRN, s: wf(scene, 0, 'triangle'), e: cards[1].from },
          { k: 'top', c: GRN, s: wf(scene, 2, 'two corners'), e: cards[3].from },
          { k: 'bot', c: GRN, s: wf(scene, 2, 'two corners'), e: cards[3].from },
        ]}
        glow={[wf(scene, 3, 'whole'), INF]} />
      {tc(0, <>
        {hdr(0, '27')}
        <Eq x={880} y={cards[0].y + 18} start={wf(scene, 0, 'triangle')} tex={T`\triangle CDP = 27`} size={56} />
        <Label x={880} y={cards[0].y + 94} start={wf(scene, 0, 'wrong triangle')} color={RED} weight={900}>wrong triangle</Label>
      </>)}
      {tc(1, <>
        {hdr(1, '36')}
        <Eq x={880} y={cards[1].y + 18} start={wf(scene, 1, 'four')} tex={T`4 \times 9 = 36`} size={56} />
        <Label x={880} y={cards[1].y + 94} start={wf(scene, 1, 'finds')} color={VDARK} weight={900}>finds P</Label>
        <Label x={1130} y={cards[1].y + 94} start={wf(scene, 1, "isn't")} color={C.muted} weight={900}>→ area</Label>
        <Strike x={1125} y={cards[1].y + 116} w={185} start={wf(scene, 1, "isn't")} />
      </>)}
      {tc(2, <>
        {hdr(2, '42')}
        <Eq x={880} y={cards[2].y + 18} start={wf(scene, 2, 'seventy-eight')} tex={T`78 - 36 = 42`} size={56} />
        <Label x={880} y={cards[2].y + 94} start={wf(scene, 2, 'instead')} color={RED} weight={900}>36 isn't the corners</Label>
      </>)}
      {tc(3, <>
        {hdr(3, '78')}
        <Label x={880} y={cards[3].y + 40} start={wf(scene, 3, 'whole')} color={C.ink} weight={900} size={56}>= the whole trapezoid</Label>
      </>)}
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ x: number; s: number[]; sz?: number }> = ({ x, s, sz = 52 }) => (
  <>
    <Label x={x} y={125} start={s[0]} size={sz} weight={800}>Right angles at A and D</Label>
    <Eq x={x} y={210} start={s[1]} tex={T`AB = 2`} size={64} />
    <Eq x={x} y={300} start={s[2]} tex={T`DC = 8`} size={64} />
    <Eq x={x} y={390} start={s[3]} tex={T`AD = 8`} size={64} />
    <Label x={x} y={500} start={s[4]} size={sz} weight={800} color={VDARK}>P on AD, ∠BPC = 90°</Label>
    <Label x={x} y={600} start={s[5]} size={sz + 4} weight={900} color={VDARK}>Area of △BPC = ?</Label>
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const two = wf(scene, 0, 'two');
  const dc = wf(scene, 0, 'eight');
  const adAt = wf(scene, 0, 'eight', 0, 0, 1);
  return (
    <>
      <Fig g={VF1} pAt={wf(scene, 1, 'point p')} lineAt={wf(scene, 1, 'makes')} mkA={wf(scene, 0, 'right angles')} mkP={wf(scene, 1, 'right angle')}
        sides={{ ab: ['2', wf(scene, 0, 'two')], dc: ['8', dc], ad: ['8', wf(scene, 0, 'eight', 0, 0, 1)] }} />
      <VarCard x={900} s={[wf(scene, 0, 'right angles'), two, dc, adAt, wf(scene, 1, 'point'), wf(scene, 1, 'what')]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={VF1} pAt={0} mkA={0} sides={{ ab: ['2', 0], dc: ['8', 0], ad: ['8', 0] }} />
    <VarCard x={780} s={[0, 0, 0, 0, 0, 0]} sz={50} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cf = w(1, 'so', 0, -8);
  const o2 = ease(f, cf, 12);
  const half = w(1, 'halfway');
  const { P, B, C, M } = VF2;
  const m = M as Pt;
  const pm = w(2, 'halfway line');
  const hh = w(2, 'height');
  const svg = (
    <>
      <line x1={P[0]} y1={P[1]} x2={P[0] + (m[0] - P[0]) * ease(f, pm, 16)} y2={P[1]} stroke={VDARK} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" />
      <line x1={B[0]} y1={B[1]} x2={B[0]} y2={P[1]} stroke={VDARK} strokeWidth={6} strokeDasharray="12 10" strokeLinecap="round" strokeOpacity={ease(f, hh, 12)} />
      <line x1={C[0]} y1={C[1]} x2={C[0]} y2={P[1]} stroke={VDARK} strokeWidth={6} strokeDasharray="12 10" strokeLinecap="round" strokeOpacity={ease(f, hh, 12)} />
      <line x1={m[0]} y1={P[1]} x2={C[0]} y2={P[1]} stroke={VDARK} strokeWidth={4} strokeDasharray="4 10" strokeOpacity={ease(f, hh, 12)} />
    </>
  );
  const html2 = (
    <>
      <Label x={VF2.A[0] - 62} y={(VF2.A[1] + P[1]) / 2 - 29} start={half} color={GDARK} weight={900}>4</Label>
      <Label x={VF2.A[0] - 62} y={(P[1] + VF2.D[1]) / 2 - 29} start={half} color={GDARK} weight={900}>4</Label>
      <Label x={B[0] + 8} y={(B[1] + P[1]) / 2 - 29} start={hh + 4} color={VDARK} weight={900}>4</Label>
      <Label x={C[0] + 20} y={(C[1] + P[1]) / 2 - 29} start={hh + 8} color={VDARK} weight={900}>4</Label>
    </>
  );
  return (
    <>
      <Fig g={VF1} op={1 - o2} pAt={0} mkA={0} sides={{ ab: ['2', 0], dc: ['8', 0], ad: ['8', 0] }} />
      <Fig g={VF2} op={o2} pAt={0} mkA={0} sides={{ ab: ['2', 0], dc: ['8', 0], ad: ['8', 0] }} ticks={half} ticksM={pm}
        fills={[
          { k: 'bpm', c: VIO, s: hh },
          { k: 'mpc', c: '#a99bff', s: hh, a: 0.3 },
          { k: 'mid', c: VIO, s: end, a: 0.3 },
        ]}
        svg={svg} html={html2} />
      {/* L1-L3 */}
      <EqSplit x={900} y={125} end={L4} parts={[[T`AP \times PD =`, w(0, 'a p')], [T`2 \times`, w(0, 'two', 0, 0, 0)], [T`8`, w(0, 'eight', 0, 0, 0)]]} />
      <EqSplit x={900} y={215} end={L4} parts={[[T`2 \times 8 =`, w(0, 'eight', 0, 0, 0) + 10], [T`16`, w(0, 'sixteen')]]} />
      <EqSplit x={900} y={305} end={L4} parts={[[T`AP + PD =`, w(0, 'add up')], [T`8`, w(0, 'to eight', 1)]]} />
      <EqSplit x={900} y={405} end={L4} parts={[[T`4 \times 4 = 16`, w(1, 'four')], [<span key="ck" style={{ color: OK, fontWeight: 900, fontSize: 52 }}>✓</span>, w(1, 'only pair')]]} />
      <EqSplit x={900} y={500} end={L4} parts={[[T`PM =`, w(2, 'two plus eight')], [T`\dfrac{2 + 8}{2}`, w(2, 'two plus eight')]]} />
      <EqSplit x={900} y={635} end={L4} parts={[[T`PM = 5`, w(2, 'five')]]} />
      {/* L4-L6 */}
      <EqSplit x={900} y={115} parts={[[T`\dfrac{1}{2} \times`, w(3, 'one over two')], [T`5 \times`, w(3, 'five')], [T`4 =`, w(3, 'four')], [T`10`, w(3, 'ten')]]} />
      <EqSplit x={900} y={265} parts={[[T`10 + 10 =`, w(3, 'two pieces')], [<Box key="b" fillAt={end} value="20" />, w(3, 'make')]]} />
      <Confetti x={1620} y={430} start={end} seed={11} />
      <Badge x={1620} y={430} value="20" start={end} />
      <EqSplit x={900} y={420} parts={[[T`5 \times 8 = 40`, w(5, 'five times eight')]]} />
      <Label x={900} y={490} start={w(5, 'five times eight')} size={48} color={C.muted} weight={800}>halfway line × height</Label>
      <EqSplit x={900} y={570} parts={[[T`40 \div 2 = 20`, w(5, 'forty')]]} lastColor={OK} />
      <Chip x={900} y={680} start={w(5, 'tie')} color={AMB} size={60}>tie again!</Chip>
      <Chime start={end} />
      {void L4}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Fig g={mapG(F2raw, 0.75, 250, 200)} pAt={0} mkA={0} letters fills={[
        { k: 'top', c: GRN, s: wf(scene, 0, 'two corner'), e: L3 },
        { k: 'bot', c: GRN, s: wf(scene, 0, 'two corner'), e: L3 },
      ]} />
      <Label x={900} y={180} start={wf(scene, 0, 'a right angle')} end={L2} size={64} weight={900}>A right angle on a side</Label>
      <Label x={900} y={290} start={wf(scene, 0, 'two corner')} end={L2} size={64} weight={900} color={GDARK}>→ 2 corner triangles</Label>
      <Label x={900} y={400} start={wf(scene, 0, 'same shape')} end={L2} size={64} weight={900} color={VDARK}>with the same shape</Label>
      <Label x={900} y={220} start={wf(scene, 1, 'matching')} end={L3} size={64} weight={900}>Matching sides</Label>
      <Label x={900} y={330} start={wf(scene, 1, 'product')} end={L3} size={64} weight={900} color={GDARK}>→ a product</Label>
      <Label x={900} y={440} start={wf(scene, 1, 'pins')} end={L3} size={64} weight={900} color={VDARK}>→ pins down the point</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy sketching!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-angles': Angles,
  'sol1-solve': Solve,
  'sol1-area': Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure, corners teal, middle purple with "?".
// No answer, no choices, no "tie".
export const Thumb: React.FC = () => {
  const g = mapG(F1raw, 0.8, 190, 90);
  const c = cen(g.B, g.P, g.C);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Middle or', <span key="u" style={{ color: RED }}>Corners?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <Fig g={g} letters={false} fs={64} pAt={-30} mkA={-30}
          sides={{ ab: ['4', -30], dc: ['9', -30], ad: ['12', -30] }}
          fills={[{ k: 'top', c: GRN, s: -30, a: 0.4 }, { k: 'bot', c: GRN, s: -30, a: 0.4 }, { k: 'mid', c: VIO, s: -30, a: 0.4 }]}
          html={<div style={{ position: 'absolute', left: c[0] - 20, top: c[1] - 70, width: 100, textAlign: 'center', fontSize: 130, fontWeight: 900, color: VDARK }}>?</div>} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
