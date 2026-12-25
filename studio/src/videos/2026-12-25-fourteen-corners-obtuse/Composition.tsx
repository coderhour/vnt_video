import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Line, type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-fourteen-corners-obtuse';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet; // neutral triangle
const OK = C.green; // acute / correct
const RED = C.red; // right / obtuse / traps
const BLUE = C.blue;
const AMB = C.amber;
const TEAL = '#14b8c4';
const INK = C.ink;
const FONT = 'Nunito, sans-serif';
const GAPC = [BLUE, AMB, TEAL];

const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, at_: number) => 1 + 0.25 * Math.max(0, 1 - Math.abs(f - at_ - 8) / 10);
const wp = (l: Line, w: string, off = 0) => Math.min(0.97, Math.max(0, l.text.indexOf(w)) / Math.max(1, l.text.length) + off);

// ---------- geometry: regular n-gon, corner 0 at the top, clockwise ----------
type Fig = { n: number; cx: number; cy: number; R: number };
const F14: Fig = { n: 14, cx: 560, cy: 450, R: 300 };
const F15: Fig = { n: 15, cx: 560, cy: 450, R: 300 };
const polar = (g: Fig, phi: number, r: number, dx = 0): Pt => [g.cx + dx + r * Math.sin(phi), g.cy - r * Math.cos(phi)];
const pt = (g: Fig, k: number, dx = 0, s = 1): Pt => polar(g, (2 * Math.PI * k) / g.n, g.R * s, dx);
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cen = (ps: Pt[]): Pt => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
const rot = (tri: number[], r: number, n = 14) => tri.map((k) => (k + r) % n);

// ---------- svg pieces ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, p = 1, o = 1, dash }) =>
  p <= 0.001 || o <= 0.001 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />
  );

const Lab: React.FC<{ x: number; y: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; s?: number; children: React.ReactNode }> = ({ x, y, color = INK, size = 52, anchor = 'middle', o = 1, s = 1, children }) =>
  o <= 0.001 ? null : (
    <text transform={`translate(${x} ${y}) scale(${s})`} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={o} fontFamily={FONT} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );

const Dot: React.FC<{ at: Pt; color: string; r?: number; o?: number }> = ({ at: p, color, r = 13, o = 1 }) => (o <= 0.001 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />);

/** Angle arc at V from ray VP to ray VQ (smaller sweep), growing with p. */
const Ang: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; color: string; w?: number; p?: number; o?: number }> = ({ V, P, Q, r, color, w = 9, p = 1, o = 1 }) => {
  if (p <= 0.01 || o <= 0.001) return null;
  const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]);
  let d = Math.atan2(Q[1] - V[1], Q[0] - V[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const a2 = a1 + d * p;
  return <path d={`M${V[0] + r * Math.cos(a1)} ${V[1] + r * Math.sin(a1)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${V[0] + r * Math.cos(a2)} ${V[1] + r * Math.sin(a2)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Right-angle square at V between rays to P and Q. */
const RightMark: React.FC<{ V: Pt; P: Pt; Q: Pt; color: string; size?: number; o?: number }> = ({ V, P, Q, color, size = 38, o = 1 }) => {
  if (o <= 0.001) return null;
  const u = (T: Pt): Pt => {
    const l = Math.hypot(T[0] - V[0], T[1] - V[1]);
    return [(T[0] - V[0]) / l, (T[1] - V[1]) / l];
  };
  const a = u(P), b = u(Q);
  const p1: Pt = [V[0] + a[0] * size, V[1] + a[1] * size];
  const p2: Pt = [p1[0] + b[0] * size, p1[1] + b[1] * size];
  const p3: Pt = [V[0] + b[0] * size, V[1] + b[1] * size];
  return <path d={`M${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} L${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={8} strokeLinejoin="round" opacity={o} />;
};

type Cor = Record<number, { c: string; r?: number; o?: number }>;

/** The polygon, circumcircle, centre dot and corner dots (coloured ones are bigger); children go between figure and dots. */
const Oct: React.FC<{ g?: Fig; p?: number; circ?: number; center?: number; cor?: Cor; base?: number; dx?: number; children?: React.ReactNode }> = ({ g = F14, p = 1, circ = 1, center = 1, cor = {}, base = 1, dx = 0, children }) => {
  const pts = range(g.n).map((k) => pt(g, k, dx));
  return (
    <>
      <Poly pts={pts} progress={p} color={INK} width={7} fill="#cfd6e6" fillOpacity={0.35} />
      {circ > 0.01 && <circle cx={g.cx + dx} cy={g.cy} r={g.R} fill="none" stroke="#a9b0bf" strokeWidth={4} pathLength={1} strokeDasharray={`${circ} 1.01`} transform={`rotate(-90 ${g.cx + dx} ${g.cy})`} />}
      {children}
      {center > 0.01 && <circle cx={g.cx + dx} cy={g.cy} r={9} fill={INK} opacity={center} />}
      {range(g.n).map((k) => {
        const c = cor[k];
        const P_ = pt(g, k, dx);
        return <g key={k}><circle cx={P_[0]} cy={P_[1]} r={11} fill={INK} opacity={base * Math.min(1, p * 3)} />{c && <Dot at={P_} color={c.c} r={c.r ?? 16} o={(c.o ?? 1) * Math.min(1, p * 3)} />}</g>;
      })}
    </>
  );
};

const Tri: React.FC<{ g?: Fig; k: number[]; color: string; p?: number; o?: number; w?: number; dashed?: boolean; dx?: number; fill?: boolean }> = ({ g = F14, k, color, p = 1, o = 1, w = 8, dashed = false, dx = 0, fill = true }) => (
  <Poly pts={k.map((i) => pt(g, i, dx))} progress={p} opacity={o} color={color} width={w} fill={fill ? color : undefined} fillOpacity={0.14} dashed={dashed} />
);

/** A gap: coloured arc on the circumcircle from corner k, `steps` steps clockwise, with its number outside the circle. */
const GapArc: React.FC<{ g?: Fig; k: number; steps: number; color: string; start: number; end?: number; num?: string | number; numStart?: number; w?: number; size?: number; lr?: number }> = ({ g = F14, k, steps, color, start, end, num, numStart, w = 14, size = 52, lr = 48 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (p <= 0.01 || o <= 0.01) return null;
  const a1 = (2 * Math.PI * k) / g.n + 0.03;
  const span = (2 * Math.PI * steps) / g.n - 0.06;
  const a2 = a1 + span * p;
  const A = polar(g, a1, g.R), B = polar(g, a2, g.R);
  const mid = polar(g, a1 - 0.03 + (2 * Math.PI * steps) / g.n / 2, g.R + lr);
  const no = numStart === undefined ? 0 : vis(f, numStart) * o;
  return (
    <>
      <path d={`M${A[0]} ${A[1]} A${g.R} ${g.R} 0 ${span * p > Math.PI ? 1 : 0} 1 ${B[0]} ${B[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />
      {num !== undefined && <Lab x={mid[0]} y={mid[1]} color={color} size={size} o={no} s={0.7 + 0.3 * Math.min(1, no * 1.5)}>{num}</Lab>}
    </>
  );
};

/** Little pin at a corner. */
const Pin: React.FC<{ at: Pt; color: string; o?: number }> = ({ at: p, color, o = 1 }) =>
  o <= 0.01 ? null : (
    <g transform={`translate(${p[0]} ${p[1] - 18})`} opacity={o}>
      <path d="M0 0 L-13 -26 A15 15 0 1 1 13 -26 Z" fill={color} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={0} cy={-34} r={5} fill="#fff" />
    </g>
  );

// ---------- html pieces ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: vis(f, start, end), ...style }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 46, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 48, color = INK, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: 800, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};
const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 60, color = INK, box }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const XCircle: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return (
    <svg width={64} height={64} viewBox="0 0 64 64" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <circle cx={32} cy={32} r={32} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};
const CheckC: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0.01) return null;
  return (
    <svg width={64} height={64} viewBox="0 0 64 64" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <circle cx={32} cy={32} r={32} fill={OK} />
      <path d="M17 33 L28 44 L47 21" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Answer badge "B · 1/7" with chime, placed after Confetti. */
const AnsBadge: React.FC<{ x: number; y: number; letter: string; tex: string; start: number }> = ({ x, y, letter, tex, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 230, top: y - 100, width: 460, height: 200, borderRadius: 100, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          <span>{letter}</span>
          <Tex tex={tex} size={64} color="#fff" />
        </div>
      )}
    </>
  );
};
const NumBadge: React.FC<{ x: number; y: number; tex: string; start: number }> = ({ x, y, tex, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 170, top: y - 100, width: 340, height: 200, borderRadius: 100, background: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          <Tex tex={tex} size={68} color="#fff" />
        </div>
      )}
    </>
  );
};

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- extra pieces ----------
const O14: Pt = [F14.cx, F14.cy];
const P = (k: number, g: Fig = F14): Pt => pt(g, k);
const PX = 1000; // right panel
const XC = BLUE, YC = TEAL;

/** Arc on the circle from step `from` spanning `span` steps clockwise. */
const ArcAt: React.FC<{ g?: Fig; from: number; span: number; color: string; w?: number; o?: number; sector?: boolean }> = ({ g = F14, from, span, color, w = 14, o = 1, sector }) => {
  if (o <= 0.01) return null;
  const a1 = (2 * Math.PI * from) / g.n, a2 = a1 + (2 * Math.PI * span) / g.n;
  const A = polar(g, a1, g.R), B = polar(g, a2, g.R);
  const arc = `A${g.R} ${g.R} 0 ${span > g.n / 2 ? 1 : 0} 1 ${B[0]} ${B[1]}`;
  return (
    <>
      {sector && <path d={`M${g.cx} ${g.cy} L${A[0]} ${A[1]} ${arc} Z`} fill={color} opacity={0.14 * o} />}
      <path d={`M${A[0]} ${A[1]} ${arc}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />
    </>
  );
};
/** Step numbers 1..n outside the circle (number s sits between corners s-1 and s). */
const StepNums: React.FC<{ g?: Fig; t0: number; t1: number; end?: number; color?: string }> = ({ g = F14, t0, t1, end, color = BLUE }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(g.n).map((i) => {
        const p = polar(g, (2 * Math.PI * (i + 0.5)) / g.n, g.R - 50);
        return <Lab key={i} x={p[0] + (g.n % 2 && i === (g.n - 1) / 2 ? 36 : 0)} y={p[1]} size={48} color={color} o={vis(f, t0 + ((t1 - t0) * i) / g.n, end)}>{i + 1}</Lab>;
      })}
    </>
  );
};
const Tick: React.FC<{ a: Pt; b: Pt; o?: number }> = ({ a, b, o = 1 }) => {
  const m = lerpP(a, b, 0.5);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n: Pt = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  return <Seg a={[m[0] - n[0] * 16, m[1] - n[1] * 16]} b={[m[0] + n[0] * 16, m[1] + n[1] * 16]} color={INK} w={7} o={o} />;
};
const inLab = (V: Pt, tri: Pt[], k = 0.4): Pt => lerpP(V, cen(tri), k);
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const pairs = (xs: number[]) => xs.flatMap((x, i) => xs.slice(i + 1).map((y) => [x, y]));
const Rule: React.FC<{ start: number }> = ({ start }) => (
  <Card x={PX} y={105} w={860} start={start} color={OK} style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.2, padding: '10px 26px' }}>
    Obtuse: all 3 corners fit in less than half the circle
  </Card>
);
/** Small circle picture: triangle on 14 dots and the stretch from corner arc[0] over arc[1] steps. */
const Sq: React.FC<{ cx: number; cy: number; R: number; tri: number[]; arc: [number, number]; color: string; start: number; label: string; sub: string }> = ({ cx, cy, R, tri, arc, color, start, label, sub }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0.01) return null;
  const g: Fig = { n: 14, cx, cy, R };
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#a9b0bf" strokeWidth={4} />
        <Poly pts={tri.map((k) => pt(g, k))} color={VIO} width={5} fill={VIO} fillOpacity={0.12} />
        <ArcAt g={g} from={arc[0]} span={arc[1]} color={color} w={12} />
        {range(14).map((k) => <circle key={k} cx={pt(g, k)[0]} cy={pt(g, k)[1]} r={tri.includes(k) ? 11 : 6} fill={tri.includes(k) ? VIO : INK} />)}
      </svg>
      <Txt x={cx} y={cy + R + 22} start={start} w={300} size={50} color={color} align="center">{label}</Txt>
      <Txt x={cx} y={cy + R + 80} start={start} w={300} size={44} color={C.muted} align="center">{sub}</Txt>
    </>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ marks?: number | false; text?: React.ReactNode; start?: number }> = ({ marks = false, text, start = 0 }) => (
  <Card x={PX} y={110} w={860} start={start} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px 20px' }}>
    <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 32, fontWeight: 800, marginBottom: 8 }}>AMC 10-style</div>
    <div>
      {text ?? (
        <>
          The vertices of a regular polygon with 14 sides are used to make triangles: a triangle is made by choosing 3 of the 14 vertices. How many of these triangles are{' '}
          {marks === false ? 'obtuse' : <Mark on={marks}>obtuse</Mark>}?
        </>
      )}
    </div>
  </Card>
);
const CH = ['70', '84', '210', '294', '364'];
const ChoiceRow: React.FC<{ y: number; starts: number[]; pulseAt?: (i: number) => number }> = ({ y, starts, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', gap: 10, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const fu = fadeUp(f, starts[i], 10);
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        return (
          <div key={i} style={{ ...fu, background: C.card, borderRadius: 18, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fu.transform} scale(${s})` }}>
            <span style={{ color: C.muted, fontSize: 36, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={52} />
          </div>
        );
      })}
    </div>
  );
};
const CHOICES_Y = 520;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tris = [[2, 6, 11], [0, 4, 9], [5, 8, 11]];
  const t = [a(1, 0.0), a(1, 0.34), a(1, 0.67), a(1, 1)];
  const tCross = a(0, wp(scene.lines[0], "It's"));
  return (
    <Bg>
      <Stage>
        <Oct p={ease(f, 0, 14)} circ={0} center={0}>
          <Tri k={[0, 2, 6]} color={VIO} p={ease(f, 4, 18)} o={1 - ease(f, t[0], 6)} />
          {tris.map((k, i) => <Tri key={i} k={k} color={VIO} o={vis(f, t[i], i === 2 ? undefined : t[i + 1])} />)}
        </Oct>
      </Stage>
      <Txt x={1430} y={250} w={860} start={a(0, 0.02)} size={230} align="center">294?</Txt>
      <Txt x={1380} y={560} w={600} start={tCross} size={96} color={RED} align="center">wrong</Txt>
      <XCircle x={1640} y={578} start={tCross} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const l3 = scene.lines[3];
  const cor: Cor = {};
  [[0, 0.45], [2, 0.6], [6, 0.75]].forEach(([k, t]) => {
    const o = ease(f, a(1, t), 8);
    if (o > 0.01) cor[k] = { c: VIO, r: 16 + 6 * Math.max(0, 1 - Math.abs(f - a(1, t) - 6) / 8), o };
  });
  const starts = ['seventy', 'eighty-four', 'two hundred ten', 'two hundred ninety-four', 'three hundred sixty-four'].map((w) => a(3, wp(l3, w) - 0.02));
  return (
    <Bg>
      <QCard start={0} marks={a(2, 0.55)} />
      <ChoiceRow y={CHOICES_Y} starts={starts} pulseAt={(i) => starts[i]} />
      <Stage>
        <Oct cor={cor} circ={0} center={0}>
          <Tri k={[0, 2, 6]} color={VIO} p={ease(f, a(2, 0.05), 24)} />
        </Oct>
      </Stage>
    </Bg>
  );
};

// ---------- asked ----------
const Corner: React.FC<{ V: Pt; deg: [number, number]; color: string; start: number; right?: boolean }> = ({ V, deg, color, start, right }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  const arm = (d: number): Pt => [V[0] + 190 * Math.cos((d * Math.PI) / 180), V[1] - 190 * Math.sin((d * Math.PI) / 180)];
  return (
    <>
      <Seg a={V} b={arm(deg[0])} color={INK} w={10} p={ease(f, start, 12)} o={o} />
      <Seg a={V} b={arm(deg[1])} color={INK} w={10} p={ease(f, start, 12)} o={o} />
      {right ? <RightMark V={V} P={arm(deg[0])} Q={arm(deg[1])} color={color} size={50} o={o} /> : <Ang V={V} P={arm(deg[0])} Q={arm(deg[1])} r={60} color={color} w={10} o={o} />}
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const V1: Pt = [1090, 460], V2: Pt = [1520, 460];
  const tE = a(0, wp(scene.lines[0], 'Exactly') - 0.02);
  const gone = a(1, 0.02);
  const io = 1 - ease(f, gone, 10);
  return (
    <Bg>
      <Stage>
        <Oct circ={ease(f, a(1, 0.25), 45)} center={ease(f, a(1, 0.85), 8)}>
          <Tri k={[0, 2, 5]} color={VIO} p={ease(f, a(2, 0.08), 20)} o={vis(f, a(2, 0.08))} />
          <Tri k={[3, 5, 8]} color={TEAL} p={ease(f, a(2, 0.5), 20)} o={vis(f, a(2, 0.5))} />
        </Oct>
        <g opacity={io}>
          <Corner V={V1} deg={[15, 140]} color={OK} start={a(0, 0.05)} />
          <Corner V={V2} deg={[25, 115]} color={RED} start={tE} right />
        </g>
      </Stage>
      <div style={{ opacity: io }}>
        <Txt x={V1[0]} y={500} w={400} start={a(0, 0.05)} size={56} color={OK} align="center">obtuse</Txt>
        <Txt x={V1[0]} y={565} w={400} start={a(0, 0.05)} size={44} color={C.muted} align="center">more than 90°</Txt>
        <Txt x={V2[0]} y={500} w={400} start={tE} size={56} color={RED} align="center">exactly 90°</Txt>
        <CheckC x={V1[0] - 32} y={250} start={a(0, 0.4)} />
        <XCircle x={V2[0] - 32} y={250} start={a(0, 0.85)} />
      </div>
      <Txt x={1430} y={200} w={760} start={a(2, 0.55)} size={80} color={INK} align="center">2 triangles</Txt>
    </Bg>
  );
};
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard />
    <ChoiceRow y={CHOICES_Y} starts={[0, 2, 4, 6, 8]} />
    <Stage>
      <Oct circ={1} center={0} />
    </Stage>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.42)', transformOrigin: '1440px 745px' }}>
      <Countdown scene={scene} seconds={5} x={1440} y={745} tick={TICK} />
    </div>
  </Bg>
);

// ---------- sol1-outside ----------
const Sol1Outside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ls = scene.lines;
  const A = P(12), B = P(0), Cc = P(3), O = O14;
  const tRad = a(0, wp(ls[0], 'Draw lines')), tTri = a(0, 0.04);
  const tTicks = a(1, 0.3), tTint = a(1, 0.6);
  const tX = a(2, wp(ls[2], 'two angles x')), tY = a(2, wp(ls[2], 'two angles y'));
  const tSum = a(3, wp(ls[3], 'x plus y'));
  const tPA = a(3, wp(ls[3], 'another x')), tPC = a(3, wp(ls[3], 'another y'));
  const tQ = a(4, 0.05), tRow = a(5, 0.35), tCmp = a(6, 0.05), tObt = a(6, 0.55);
  const T1 = [O, A, B], T2 = [O, B, Cc];
  const trCol = f >= tObt ? OK : VIO;
  return (
    <Bg>
      <Stage>
        <Oct circ={1} center={vis(f, tRad)} cor={{ 12: { c: trCol, o: vis(f, tTri) }, 0: { c: trCol, o: vis(f, tTri) }, 3: { c: trCol, o: vis(f, tTri) } }}>
          <Poly pts={T1} color={XC} width={2} opacity={vis(f, tTint)} fill={XC} fillOpacity={0.16 * vis(f, tTint)} />
          <Poly pts={T2} color={YC} width={2} opacity={vis(f, tTint)} fill={YC} fillOpacity={0.16 * vis(f, tTint)} />
          <Tri k={[12, 0, 3]} color={trCol} p={ease(f, tTri, 24)} />
          {[A, B, Cc].map((V, i) => <Seg key={i} a={O} b={V} color={INK} w={6} p={ease(f, tRad + i * 5, 14)} />)}
          {[A, B, Cc].map((V, i) => <Tick key={i} a={O} b={V} o={vis(f, tTicks + i * 6)} />)}
          <Ang V={A} P={O} Q={B} r={80} color={XC} p={ease(f, tX, 12)} />
          <Ang V={B} P={O} Q={A} r={80} color={XC} p={ease(f, tX + 6, 12)} />
          <Ang V={B} P={O} Q={Cc} r={80} color={YC} p={ease(f, tY, 12)} />
          <Ang V={Cc} P={O} Q={B} r={80} color={YC} p={ease(f, tY + 6, 12)} />
          <Ang V={B} P={A} Q={Cc} r={125} color={INK} w={7} p={ease(f, tSum, 14)} />
          {f >= tQ && <Poly pts={[O, A, B, Cc]} color={INK} width={9} fill={INK} fillOpacity={0.06} opacity={vis(f, tQ)} />}
          <Ang V={O} P={A} Q={Cc} r={85} color={AMB} w={11} p={ease(f, tQ + 6, 14)} />
        </Oct>
        <Lab x={inLab(A, T1)[0]} y={inLab(A, T1)[1]} color={XC} size={52} o={vis(f, tX)} s={pulse(f, tPA)}>x</Lab>
        <Lab x={inLab(B, T1)[0]} y={inLab(B, T1)[1]} color={XC} size={52} o={vis(f, tX + 6)}>x</Lab>
        <Lab x={inLab(B, T2)[0]} y={inLab(B, T2)[1]} color={YC} size={52} o={vis(f, tY)}>y</Lab>
        <Lab x={inLab(Cc, T2)[0]} y={inLab(Cc, T2)[1]} color={YC} size={52} o={vis(f, tY + 6)} s={pulse(f, tPC)}>y</Lab>
        <Lab x={760} y={110} color={INK} size={60} o={vis(f, tSum)}>x + y</Lab>
      </Stage>
      <Txt x={PX} y={210} w={860} start={tQ} size={72} color={INK}>sum = 360°</Txt>
      <TexAt x={PX} y={300} tex={'\\color{#f59f0a}{\\text{center angle}}'} start={tRow} size={58} />
      <TexAt x={PX} y={390} tex={'+\\, 2 \\times (x + y) = 360^\\circ'} start={tRow} size={58} />
      <TexAt x={PX} y={520} tex={'\\text{center angle} < 180^\\circ'} start={tCmp} size={62} />
      <TexAt x={PX} y={630} tex={'x + y > 90^\\circ'} start={a(6, 0.35)} size={66} color={OK} />
      <Tag x={PX + 440} y={625} start={tObt} color={OK} size={60}>obtuse</Tag>
    </Bg>
  );
};

// ---------- sol1-cases ----------
const Sol1Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ls = scene.lines;
  const hop1 = a(0, 0.2), hop2 = a(1, 0.0);
  const vi = f >= hop2 ? 2 : f >= hop1 ? 1 : 0;
  const view = [[12, 0, 3], [11, 0, 4], [11, 0, 5]][vi];
  const A = P(view[0]), B = P(0), Cc = P(view[2]), O = O14;
  const tX = a(1, 0.4), tY = a(1, 0.58), tZ = a(1, 0.76);
  const tR1 = a(0, wp(ls[0], 'our corner is exactly') - 0.02);
  const tRowA = a(2, 0.08), tRowB = a(2, 0.55);
  const tRule = a(4, wp(ls[4], 'Obtuse means') - 0.03);
  const T1 = [O, A, B], T2 = [O, B, Cc];
  const wedge = (V: Pt, W: Pt, r: number) => {
    const d1 = unit(V, O), d2 = unit(V, W);
    const l = Math.hypot(d1[0] + d2[0], d1[1] + d2[1]);
    const dd: Pt = [(d1[0] + d2[0]) / l, (d1[1] + d2[1]) / l];
    let n: Pt = [-dd[1], dd[0]];
    if (n[1] < 0) n = [-n[0], -n[1]];
    const m: Pt = [V[0] + dd[0] * r, V[1] + dd[1] * r];
    return { m, l: [m[0] + n[0] * 85, m[1] + n[1] * 85] as Pt };
  };
  const zA = wedge(A, Cc, 150), zC = wedge(Cc, A, 150);
  const tri = vi === 1 ? RED : VIO;
  const hl = (t: number) => ease(f, t, 6) * (1 - ease(f, t + 28, 8));
  const rowT = [a(3, 0.05), a(3, 0.38), a(3, 0.7)];
  return (
    <Bg>
      <Stage>
        <Oct circ={1} center={1} cor={{ [view[0]]: { c: tri }, 0: { c: tri }, [view[2]]: { c: tri } }}>
          <Tri k={view} color={tri} />
          {[A, B, Cc].map((V, i) => <Seg key={i} a={O} b={V} color={INK} w={6} />)}
          {vi === 1 && <RightMark V={B} P={A} Q={Cc} color={RED} size={46} o={vis(f, a(0, 0.6))} />}
          {vi === 2 && (
            <>
              <Ang V={A} P={O} Q={B} r={80} color={XC} p={ease(f, tX, 10)} />
              <Ang V={B} P={O} Q={A} r={80} color={XC} p={ease(f, tX + 4, 10)} />
              <Ang V={B} P={O} Q={Cc} r={80} color={YC} p={ease(f, tY, 10)} />
              <Ang V={Cc} P={O} Q={B} r={80} color={YC} p={ease(f, tY + 4, 10)} />
              <Ang V={A} P={O} Q={Cc} r={150} color={AMB} p={ease(f, tZ, 10)} />
              <Ang V={Cc} P={O} Q={A} r={150} color={AMB} p={ease(f, tZ + 4, 10)} />
              <Seg a={zA.m} b={zA.l} color={AMB} w={4} o={vis(f, tZ)} />
              <Seg a={zC.m} b={zC.l} color={AMB} w={4} o={vis(f, tZ + 4)} />
              <Dot at={B} color={AMB} r={26} o={hl(rowT[0])} />
              <Dot at={Cc} color={AMB} r={26} o={hl(rowT[1])} />
              <Dot at={A} color={AMB} r={26} o={hl(rowT[2])} />
            </>
          )}
        </Oct>
        {vi === 2 && (
          <>
            <Lab x={inLab(A, T1)[0]} y={inLab(A, T1)[1]} color={XC} size={52} o={vis(f, tX)}>x</Lab>
            <Lab x={inLab(B, T1)[0]} y={inLab(B, T1)[1]} color={XC} size={52} o={vis(f, tX + 4)}>x</Lab>
            <Lab x={inLab(B, T2)[0]} y={inLab(B, T2)[1]} color={YC} size={52} o={vis(f, tY)}>y</Lab>
            <Lab x={inLab(Cc, T2)[0]} y={inLab(Cc, T2)[1]} color={YC} size={52} o={vis(f, tY + 4)}>y</Lab>
            <Lab x={zA.l[0]} y={zA.l[1] + 8} color={AMB} size={52} o={vis(f, tZ)}>z</Lab>
            <Lab x={zC.l[0]} y={zC.l[1] + 8} color={AMB} size={52} o={vis(f, tZ + 4)}>z</Lab>
          </>
        )}
      </Stage>
      <TexAt x={PX} y={330} tex={'180^\\circ + 2 \\times 90^\\circ = 360^\\circ'} start={tR1} end={hop2} size={62} />
      <TexAt x={PX} y={330} tex={'x + x + y + y + z + z = 180^\\circ'} start={tRowA} end={tRule} size={52} />
      <TexAt x={PX} y={450} tex={'x + y + z = 90^\\circ'} start={tRowB} end={tRule} size={64} color={OK} />
      <TexAt x={PX} y={570} tex={'x + y < 90^\\circ'} start={rowT[0]} end={tRule} size={58} />
      <TexAt x={PX} y={660} tex={'y + z < 90^\\circ'} start={rowT[1]} end={tRule} size={58} />
      <TexAt x={PX} y={750} tex={'x + z < 90^\\circ'} start={rowT[2]} end={tRule} size={58} />
      <Rule start={tRule} />
      <Sq cx={1130} cy={520} R={95} tri={[12, 0, 3]} arc={[12, 5]} color={OK} start={a(4, 0.08)} label="obtuse" sub="< half" />
      <Sq cx={1430} cy={520} R={95} tri={[11, 0, 4]} arc={[11, 7]} color={RED} start={a(4, 0.42)} label="right" sub="= half" />
      <Sq cx={1730} cy={520} R={95} tri={[11, 0, 5]} arc={[11, 8]} color={BLUE} start={a(4, 0.58)} label="acute" sub="> half" />
    </Bg>
  );
};

// ---------- sol1-first ----------
const Sol1First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ls = scene.lines;
  const t0 = a(0, 0.04), t1 = a(0, 0.62);
  const tDia = a(0, wp(ls[0], 'seven steps'));
  const tArc = a(1, wp(ls[1], 'six steps') - 0.04), tTri = a(1, wp(ls[1], 'fits in'));
  const tWalk = a(2, 0.12), tFirst = a(2, wp(ls[2], 'Call'));
  const t4a = a(3, 0.05), t4b = a(3, 0.95);
  const t5 = a(4, 0.0), tSev = a(4, wp(ls[4], 'The seventh'));
  const L2 = a(1, 0), L3 = a(2, 0), L4 = a(3, 0);
  const walk = Math.min(1, Math.max(0, (f - tWalk) / 70));
  const inL4 = f >= L4 && f < t5;
  const k4 = Math.min(13, Math.floor(Math.max(0, (f - t4a) / (t4b - t4a)) * 14));
  const after5 = f >= t5;
  const first = inL4 ? k4 : 0;
  const wpos = polar(F14, (2 * Math.PI * 6 * walk) / 14, F14.R);
  const cor: Cor = {};
  if (f >= tTri && f < L3) [0, 2, 6].forEach((k) => (cor[k] = { c: OK, o: vis(f, tTri) }));
  if (f >= tFirst) cor[first] = { c: AMB, r: 22 };
  if (after5) {
    range(6).forEach((i) => (cor[i + 1] = { c: OK, o: vis(f, t5 + i * 4) }));
    cor[7] = { c: RED, r: 18, o: vis(f, tSev - 10) };
  }
  return (
    <Bg>
      <Stage>
        <Oct cor={cor}>
          <StepNums t0={t0} t1={t1} end={L2} />
          <Seg a={P(0)} b={P(7)} color={INK} w={7} dash="14 12" p={ease(f, tDia, 16)} o={after5 ? vis(f, t5 + 2) : vis(f, tDia, L2)} />
          <ArcAt from={0} span={7} color={BLUE} w={10} o={vis(f, tDia + 6, L2)} />
          <ArcAt from={0} span={6} color={OK} o={f < L3 ? ease(f, tArc, 16) : f < L4 ? 1 : after5 ? vis(f, t5) : 0} />
          <Tri k={[0, 2, 6]} color={OK} p={ease(f, tTri, 18)} o={vis(f, tTri, L3)} />
          {inL4 && <ArcAt from={first} span={6} color={OK} o={0.9} />}
          <Tri k={[0, 3, 7]} color={RED} dashed p={ease(f, tSev, 16)} o={vis(f, tSev)} />
          <RightMark V={P(3)} P={P(0)} Q={P(7)} color={RED} o={vis(f, tSev + 12)} size={44} />
        </Oct>
        {f >= tWalk && f < L4 && <Dot at={wpos} color={BLUE} r={15} />}
      </Stage>
      <Rule start={0} />
      <Txt x={PX} y={250} w={860} start={tDia} end={L2} size={72} color={BLUE}>7 steps = half</Txt>
      <Tag x={PX} y={260} start={tArc} end={a(2, 0.3)} color={OK} size={58}>6 steps or fewer</Tag>
      <Tag x={PX} y={260} start={tFirst} end={L4} color={AMB} size={58}>first corner</Tag>
      <Tag x={PX} y={260} start={a(3, 0.02)} end={t5} color={INK} size={72}>14 ways</Tag>
      <Txt x={PX} y={260} w={860} start={t5 + 6} size={56} color={OK}>dots 1 to 6: fine</Txt>
      <Txt x={PX} y={350} w={860} start={tSev} size={56} color={RED}>dot 7: right angle</Txt>
    </Bg>
  );
};

// ---------- sol1-count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ls = scene.lines;
  const ps = pairs([1, 2, 3, 4, 5, 6]);
  const tp0 = a(0, 0.3), tp1 = a(0, 0.98);
  const pi = Math.min(14, Math.floor(Math.max(0, (f - tp0) / (tp1 - tp0)) * 15));
  const L2 = a(1, 0), L3 = a(2, 0), L4 = a(3, 0), L5 = a(4, 0.08);
  const tTimes = a(0, wp(ls[0], 'Six times')), tHalf = a(0, wp(ls[0], 'Halve')), t15 = a(0, wp(ls[0], 'fifteen pairs'));
  const t2 = a(1, wp(ls[1], 'either other') - 0.02), t6 = a(1, wp(ls[1], 'either other') + 0.18), tGap = a(1, 0.72);
  const cor: Cor = { 0: { c: AMB, r: 20 } };
  if (f < L2 || f >= L4) range(6).forEach((i) => (cor[i + 1] = { c: OK }));
  else {
    [0, 2, 6].forEach((k) => (cor[k] = { c: OK }));
    cor[f >= t6 ? 6 : f >= t2 ? 2 : 0] = { c: AMB, r: 22 };
  }
  const tEnd = a(4, 1) - 24;
  const gm = polar(F14, (2 * Math.PI * 10) / 14, F14.R + 52);
  return (
    <Bg>
      <Stage>
        <Oct cor={cor}>
          {f >= tp0 && f < L2 && <Tri k={[0, ps[pi][0], ps[pi][1]]} color={VIO} />}
          <Tri k={[0, 2, 6]} color={OK} o={vis(f, L2, L4)} />
          <ArcAt from={6} span={8} color={RED} w={18} sector o={vis(f, tGap, L4)} />
        </Oct>
        <Lab x={gm[0]} y={gm[1]} color={RED} size={60} o={vis(f, L3, L4)}>8</Lab>
      </Stage>
      <Rule start={0} />
      <TexAt x={PX} y={300} tex={'6 \\times 5'} start={tTimes} end={tHalf} size={80} />
      <TexAt x={PX} y={280} tex={'\\dfrac{6 \\times 5}{2}'} start={tHalf} end={t15} size={80} />
      <TexAt x={PX} y={280} tex={'\\dfrac{6 \\times 5}{2} = 15'} start={t15} end={L2} size={80} color={OK} />
      <Txt x={PX} y={300} w={860} start={L3} end={L4} size={80} color={RED}>8 steps &gt; 7</Txt>
      <TexAt x={PX} y={330} tex={'14 \\times 15 = ?'} start={L4} end={L5} size={86} />
      <TexAt x={PX} y={330} tex={'14 \\times 15 = 210'} start={L5} size={86} color={OK} />
      <Confetti x={1430} y={640} start={tEnd} seed={7} />
      <AnsBadge x={1430} y={640} letter="C" tex="210" start={tEnd} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Col: React.FC<{ i: number; s: number; start: number; end?: number }> = ({ i, s, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  const cell = (y: number, v: number, c: string) => <div style={{ position: 'absolute', left: PX + 220 + i * 120, top: y, width: 100, textAlign: 'center', fontSize: 64, fontWeight: 900, color: c, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{v}</div>;
  return (
    <>
      {cell(270, s, INK)}
      {cell(360, s - 1, OK)}
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ls = scene.lines;
  const ts = [a(2, 0.15), a(3, wp(ls[3], 'Three')), a(3, wp(ls[3], 'Four')), a(3, wp(ls[3], 'five leave')), a(3, wp(ls[3], 'six leave'))];
  const L2 = a(1, 0), L3 = a(2, 0), L5 = a(4, 0), L6 = a(5, 0), L7 = a(6, 0), L8 = a(7, 0);
  const idx = ts.filter((t) => f >= t).length;
  const s = idx + 1;
  const mid = f >= L3 && f < L5 && idx > 0;
  const cor: Cor = {};
  if (f < L3) [0, 2, 6].forEach((k) => (cor[k] = { c: VIO }));
  if (mid) {
    cor[0] = { c: VIO };
    cor[s] = { c: VIO };
    range(s - 1).forEach((i) => (cor[i + 1] = { c: OK, r: 17 }));
  }
  if (f >= L5 && f < L6) [0, 3, 7].forEach((k) => (cor[k] = { c: RED }));
  if (f >= L6 && f < L7) range(5).forEach((i) => (cor[i + 1] = { c: OK, r: 17 }));
  const ta = a(6, 0.05), tb = a(6, 0.62);
  const r = Math.min(13, Math.floor(Math.max(0, (f - ta) / (tb - ta)) * 14));
  const sliding = f >= L7;
  const tFin = a(6, wp(ls[6], 'Fourteen times'));
  return (
    <Bg>
      <Stage>
        <Oct cor={cor}>
          {f < L3 && (
            <>
              <Tri k={[0, 2, 6]} color={VIO} p={ease(f, 4, 20)} />
              <Seg a={P(0)} b={P(6)} color={OK} w={14} p={ease(f, 10, 14)} />
              <Ang V={P(2)} P={P(0)} Q={P(6)} r={70} color={RED} p={ease(f, a(0, 0.5), 14)} />
              <ArcAt from={0} span={6} color={OK} o={vis(f, L2)} />
            </>
          )}
          {mid && (
            <>
              <ArcAt from={0} span={s} color={OK} />
              <Seg a={P(0)} b={P(s)} color={VIO} w={12} />
            </>
          )}
          {f >= L5 && f < L6 && (
            <>
              <Seg a={P(0)} b={P(7)} color={RED} w={9} dash="14 12" p={ease(f, L5, 14)} />
              <Tri k={[0, 3, 7]} color={RED} dashed p={ease(f, L5 + 10, 14)} />
              <RightMark V={P(3)} P={P(0)} Q={P(7)} color={RED} size={44} o={vis(f, L5 + 24)} />
            </>
          )}
          {f >= L6 && f < L7 && <ArcAt from={0} span={6} color={OK} />}
          {sliding && (
            <>
              {range(r).map((j) => <Seg key={j} a={P(j)} b={P((6 + j) % 14)} color={VIO} w={4} o={0.16} />)}
              <Tri k={rot([0, 2, 6], r)} color={VIO} o={1 - ease(f, L8, 10)} />
              <Seg a={P(r % 14)} b={P((6 + r) % 14)} color={OK} w={14} o={1 - ease(f, L8, 10)} />
            </>
          )}
        </Oct>
      </Stage>
      <Txt x={PX} y={270} w={200} start={ts[0]} end={L7} size={48} color={C.muted}>steps</Txt>
      <Txt x={PX} y={360} w={200} start={ts[0]} end={L7} size={48} color={C.muted}>dots</Txt>
      {ts.map((t, i) => <Col key={i} i={i} s={i + 2} start={t} end={L7} />)}
      <TexAt x={PX} y={470} tex={'1 + 2 + 3 + 4 + 5 = 15'} start={a(5, 0.05)} end={L7} size={72} color={OK} />
      <TexAt x={PX} y={270} tex={`\\times\\, ${r + 1}`} start={ta} end={tFin} size={76} />
      <TexAt x={PX} y={430} tex={'14 \\times 15 = 210'} start={tFin} size={72} color={OK} />
      <CheckC x={1640} y={445} start={tFin + 10} />
      <Tag x={PX} y={590} start={a(7, wp(ls[7], 'The first'))} color={OK} size={52}>first corner: fast</Tag>
      <Tag x={PX} y={690} start={a(7, wp(ls[7], 'The long side'))} color={VIO} size={52}>long side: check</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ls = scene.lines;
  const LB = a(2, 0), LE = a(3, 0), LA = a(4, 0);
  const tSev = a(0, wp(ls[0], 'seventh') - 0.03), tD2 = a(1, wp(ls[1], 'But that'));
  const tDia = a(2, wp(ls[2], 'seven diameters')), tTw = a(2, wp(ls[2], 'twelve corners'));
  const cor: Cor = {};
  if (f < LB) {
    cor[0] = { c: AMB, r: 20 };
    range(6).forEach((i) => (cor[i + 1] = { c: OK, o: vis(f, a(0, 0.7) + i * 3) }));
    cor[7] = { c: RED, r: 18, o: vis(f, tSev) };
  } else if (f < LE) {
    range(14).forEach((k) => { if (k !== 0 && k !== 7) cor[k] = { c: BLUE, r: 12 + 6 * Math.max(0, 1 - Math.abs(f - tTw - 8) / 12), o: vis(f, tTw) }; });
    cor[0] = { c: RED }; cor[7] = { c: RED };
  }
  const t6 = a(5, 0.1);
  const bar = [[70, BLUE, 'acute'], [84, RED, 'right'], [210, OK, 'obtuse']] as const;
  let bx = PX;
  return (
    <Bg>
      <Stage>
        <Oct cor={cor}>
          <Tri k={[0, 3, 7]} color={RED} dashed p={ease(f, tD2, 16)} o={vis(f, tD2, LB)} />
          <RightMark V={P(3)} P={P(0)} Q={P(7)} color={RED} size={44} o={vis(f, tD2 + 12, LB)} />
          {range(7).map((i) => <Seg key={i} a={P(i)} b={P(i + 7)} color={RED} w={6} p={ease(f, tDia + i * 9, 12)} o={1 - ease(f, LE, 8)} />)}
          <Tri k={[11, 0, 5]} color={BLUE} p={ease(f, t6, 18)} o={vis(f, t6)} />
        </Oct>
      </Stage>
      <Tag x={PX} y={110} start={0} end={LB} color={RED} size={52}>D · 294</Tag>
      <Tag x={PX} y={110} start={LB} end={LE} color={RED} size={52}>B · 84</Tag>
      <Tag x={PX} y={110} start={LE} end={LA} color={RED} size={52}>E · 364</Tag>
      <Tag x={PX} y={110} start={LA} color={RED} size={52}>A · 70</Tag>
      <TexAt x={PX} y={240} tex={'\\dfrac{7 \\times 6}{2} = 21'} start={a(0, wp(ls[0], 'Seven corners'))} end={LB} size={72} />
      <TexAt x={PX} y={440} tex={'14 \\times 21 = 294'} start={a(1, 0.03)} end={LB} size={72} color={RED} />
      <Tag x={PX} y={590} start={tD2} end={LB} color={RED} size={56}>right, not obtuse</Tag>
      <TexAt x={PX} y={240} tex={'7 \\times 12 = 84'} start={tDia} end={LE} size={76} />
      <TexAt x={PX} y={240} tex={'\\dfrac{14 \\times 13 \\times 12}{6} = 364'} start={a(3, wp(ls[3], 'fourteen times'))} end={LA} size={72} />
      <Txt x={PX} y={480} w={860} start={a(3, wp(ls[3], 'every'))} end={LA} size={72} color={INK}>every triangle</Txt>
      <TexAt x={PX} y={240} tex={'364 - 84 - 210 = 70'} start={a(4, wp(ls[4], 'Take away'))} size={72} />
      <Tag x={PX} y={370} start={a(5, 0.15)} color={BLUE} size={52}>acute</Tag>
      <div style={{ position: 'absolute', inset: 0 }}>
        {bar.map(([v, c, w], i) => {
          const x0 = bx;
          const wd = (v / 364) * 860;
          bx += wd;
          const o = vis(f, a(5, 0.4 + i * 0.1));
          return (
            <div key={i} style={{ opacity: o }}>
              <div style={{ position: 'absolute', left: x0, top: 480, width: wd - 4, height: 90, background: c, borderRadius: 14, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
              <div style={{ position: 'absolute', left: x0, top: 580, width: wd - 4, textAlign: 'center', fontSize: 44, fontWeight: 800, color: c }}>{w}</div>
            </div>
          );
        })}
      </div>
      <TexAt x={PX} y={680} tex={'70 + 84 + 210 = 364'} start={a(5, 0.75)} size={68} />
    </Bg>
  );
};

// ---------- variant ----------
const VText = <>A regular polygon has 15 sides. A triangle is made by choosing 3 of its 15 vertices. How many of these triangles are obtuse?</>;
const Variant: SceneComponent = () => (
  <Bg>
    <QCard text={VText} />
    <Stage>
      <Oct g={F15} />
    </Stage>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard text={VText} />
    <Stage>
      <Oct g={F15} />
    </Stage>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.42)', transformOrigin: '1440px 745px' }}>
      <Countdown scene={scene} seconds={5} x={1440} y={745} tick={TICK} />
    </div>
  </Bg>
);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ls = scene.lines;
  const g = F15;
  const tHalf = a(0, wp(ls[0], 'so half')), L2 = a(1, 0), L4 = a(3, 0);
  const tEnd = a(4, 1) - 24;
  const cor: Cor = { 0: { c: AMB, r: 22, o: ease(f, L2, 8) } };
  range(7).forEach((i) => (cor[i + 1] = { c: OK, o: vis(f, L2 + 4 + i * 3) }));
  return (
    <Bg>
      <Stage>
        <Oct g={g} cor={cor}>
          <StepNums g={g} t0={a(0, 0.04)} t1={a(0, 0.5)} end={L2} />
          <Seg a={P(0, g)} b={polar(g, Math.PI, g.R)} color={INK} w={7} dash="14 12" p={ease(f, tHalf, 16)} />
          <ArcAt g={g} from={0} span={7} color={OK} o={vis(f, L2 + 6)} />
        </Oct>
      </Stage>
      <Txt x={PX} y={250} w={860} start={tHalf} end={L4} size={68} color={BLUE}>half = 7½ steps</Txt>
      <TexAt x={PX} y={380} tex={'7 < 7\\tfrac{1}{2}'} start={a(1, 0.25)} end={L4} size={76} color={OK} />
      <Txt x={PX} y={520} w={860} start={a(2, 0.3)} end={L4} size={68} color={INK}>no right triangles</Txt>
      <TexAt x={PX} y={250} tex={'\\dfrac{7 \\times 6}{2} = 21'} start={a(3, wp(ls[3], 'Seven times'))} size={76} />
      <TexAt x={PX} y={440} tex={'15 \\times 21 = ?'} start={a(3, wp(ls[3], 'Fifteen first'))} end={a(4, 0.08)} size={80} />
      <TexAt x={PX} y={440} tex={'15 \\times 21 = 315'} start={a(4, 0.08)} size={80} color={OK} />
      <Confetti x={1430} y={700} start={tEnd} seed={9} />
      <AnsBadge x={1430} y={720} letter="" tex="315" start={tEnd} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cor: Cor = { 0: { c: AMB, r: 22, o: ease(f, a(1, 0), 8) } };
  range(6).forEach((i) => (cor[i + 1] = { c: OK, o: vis(f, a(1, 0.4 + i * 0.05)) }));
  return (
    <Bg>
      <Stage>
        <Oct>
          <ArcAt from={0} span={6} color={OK} o={vis(f, a(0, 0.3))} />
        </Oct>
        <Oct p={1} circ={0} center={0} cor={cor} />
      </Stage>
      <Card x={PX} y={230} w={860} start={a(0, 0.1)} end={a(2, 0)} color={OK} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
        Obtuse: all 3 corners fit in less than half the circle
      </Card>
      <Txt x={PX} y={540} w={900} start={a(1, 0.15)} end={a(2, 0)} size={50} color={INK}>first corner, then 2 of the next 6</Txt>
      <SignOff start={a(2, 0.1)} text="You have got this!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-outside': Sol1Outside,
  'sol1-cases': Sol1Cases,
  'sol1-first': Sol1First,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail: "Wide or Not?" ----------
export const Thumb: React.FC = () => {
  const g: Fig = { n: 14, cx: 340, cy: 330, R: 250 };
  const p2 = pt(g, 2);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Wide or', <span key="h" style={{ color: RED }}>Not?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <Oct g={g} circ={0} center={0} cor={{ 0: { c: VIO, r: 20 }, 2: { c: VIO, r: 20 }, 6: { c: VIO, r: 20 } }}>
          <Tri g={g} k={[0, 2, 6]} color={VIO} w={12} />
        </Oct>
        <circle cx={p2[0]} cy={p2[1]} r={44} fill="none" stroke={AMB} strokeWidth={10} />
        <Lab x={p2[0] + 85} y={p2[1] - 55} color={AMB} size={120}>?</Lab>
      </svg>
    </ThumbFrame>
  );
};
