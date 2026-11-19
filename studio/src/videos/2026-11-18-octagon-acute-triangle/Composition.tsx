import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Line, type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-18-octagon-acute-triangle';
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
const F8: Fig = { n: 8, cx: 560, cy: 480, R: 290 };
const F10: Fig = { n: 10, cx: 560, cy: 480, R: 290 };
const polar = (g: Fig, phi: number, r: number, dx = 0): Pt => [g.cx + dx + r * Math.sin(phi), g.cy - r * Math.cos(phi)];
const pt = (g: Fig, k: number, dx = 0, s = 1): Pt => polar(g, (2 * Math.PI * k) / g.n, g.R * s, dx);
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cen = (ps: Pt[]): Pt => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
const rot = (tri: number[], r: number, n = 8) => tri.map((k) => (k + r) % n);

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
const Oct: React.FC<{ g?: Fig; p?: number; circ?: number; center?: number; cor?: Cor; base?: number; dx?: number; children?: React.ReactNode }> = ({ g = F8, p = 1, circ = 1, center = 1, cor = {}, base = 1, dx = 0, children }) => {
  const pts = range(g.n).map((k) => pt(g, k, dx));
  return (
    <>
      <Poly pts={pts} progress={p} color={INK} width={7} fill="#cfd6e6" fillOpacity={0.35} />
      {circ > 0.01 && <circle cx={g.cx + dx} cy={g.cy} r={g.R} fill="none" stroke="#a9b0bf" strokeWidth={4} opacity={circ} />}
      {children}
      {center > 0.01 && <circle cx={g.cx + dx} cy={g.cy} r={9} fill={INK} opacity={center} />}
      {range(g.n).map((k) => {
        const c = cor[k];
        const P_ = pt(g, k, dx);
        return c ? <Dot key={k} at={P_} color={c.c} r={c.r ?? 16} o={(c.o ?? 1) * Math.min(1, p * 3)} /> : <circle key={k} cx={P_[0]} cy={P_[1]} r={11} fill={INK} opacity={base * Math.min(1, p * 3)} />;
      })}
    </>
  );
};

const Tri: React.FC<{ g?: Fig; k: number[]; color: string; p?: number; o?: number; w?: number; dashed?: boolean; dx?: number; fill?: boolean }> = ({ g = F8, k, color, p = 1, o = 1, w = 8, dashed = false, dx = 0, fill = true }) => (
  <Poly pts={k.map((i) => pt(g, i, dx))} progress={p} opacity={o} color={color} width={w} fill={fill ? color : undefined} fillOpacity={0.14} dashed={dashed} />
);

/** A gap: coloured arc on the circumcircle from corner k, `steps` steps clockwise, with its number outside the circle. */
const GapArc: React.FC<{ g?: Fig; k: number; steps: number; color: string; start: number; end?: number; num?: string | number; numStart?: number; w?: number; size?: number; lr?: number }> = ({ g = F8, k, steps, color, start, end, num, numStart, w = 14, size = 52, lr = 48 }) => {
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

/** Small octagon/decagon in the panel: outline, optional triangle, optional marked corner 0. */
const Mini: React.FC<{ n: number; cx: number; cy: number; R: number; tri?: number[]; color?: string; start: number; end?: number; hi?: [number, number]; mark?: string }> = ({ n, cx, cy, R, tri, color = OK, start, end, hi, mark }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  const g: Fig = { n, cx, cy, R };
  const P = (k: number) => pt(g, k);
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <Poly pts={range(n).map(P)} color={INK} width={5} fill="#cfd6e6" fillOpacity={0.35} />
      {tri && <Poly pts={tri.map(P)} color={color} width={6} fill={color} fillOpacity={0.18} />}
      {hi && <Seg a={P(hi[0])} b={P(hi[1])} color={color} w={12} />}
      {range(n).map((k) => <circle key={k} cx={P(k)[0]} cy={P(k)[1]} r={7} fill={tri && tri.includes(k) ? color : INK} />)}
      <Dot at={P(0)} color={VIO} r={12} />
      {mark && <Lab x={P(0)[0]} y={P(0)[1] - 36} size={48} color={VIO}>{mark}</Lab>}
    </svg>
  );
};

// ---------- question card (question / try1 / variant) ----------
const Q_X = 1000;
const QCard: React.FC<{ scene: Scene; marks?: boolean }> = ({ scene, marks = true }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Card x={Q_X} y={125} w={880} start={0} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px 20px' }}>
      <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 32, fontWeight: 800, marginBottom: 8 }}>AMC 8-style</div>
      <div>
        Three different vertices of a regular octagon are chosen at random. What is the probability that they form a triangle in which{' '}
        {marks ? <Mark on={a(1, 0.3)}>all three angles are less than 90°</Mark> : 'all three angles are less than 90°'}?
      </div>
    </Card>
  );
};
const CH = ['\\dfrac{1}{14}', '\\dfrac{1}{7}', '\\dfrac{3}{14}', '\\dfrac{2}{7}', '\\dfrac{3}{7}'];
const ChoiceRow: React.FC<{ y: number; start: number; pulseAt?: (i: number) => number }> = ({ y, start, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: Q_X, top: y, display: 'flex', gap: 12, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        const fu = fadeUp(f, start + i * 2, 10);
        return (
          <div key={i} style={{ ...fu, background: C.card, borderRadius: 18, padding: '8px 18px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fu.transform} scale(${s})` }}>
            <span style={{ color: C.muted, fontSize: 32, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={52} />
          </div>
        );
      })}
    </div>
  );
};
const CHOICES_Y = 455;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const l0 = scene.lines[0];
  const g = F8;
  const dx = 400;
  const draw = ease(f, 0, 16);
  const tD = a(0, wp(l0, 'diameter') - 0.02), tT = a(0, wp(l0, 'triangle side')), tN = a(0, wp(l0, 'ninety') - 0.03), tA = a(0, wp(l0, 'angle across'));
  const third = [2, 6, 3, 5, 1, 7];
  const k3 = f < tA ? 2 : third[Math.min(third.length - 1, Math.floor((f - tA) / 9))];
  const P0 = pt(g, 0, dx), P4 = pt(g, 4, dx), P3 = pt(g, k3, dx);
  const swap = f < tA ? 1 : 0.85 + 0.15 * ((f - tA) % 9) / 9;
  return (
    <Bg>
      <Stage>
        <Oct g={g} p={draw} dx={dx} circ={0.7 * draw} cor={{ 0: { c: RED, o: ease(f, tD, 8) }, 4: { c: RED, o: ease(f, tD, 8) }, [k3]: { c: OK, o: ease(f, tT, 8) } }}>
          <Seg a={P0} b={P4} color={RED} w={12} p={ease(f, tD, 14)} />
          <Seg a={P0} b={P3} color={OK} w={8} p={ease(f, tT, 12)} o={swap} />
          <Seg a={P4} b={P3} color={OK} w={8} p={ease(f, tT, 12)} o={swap} />
          <RightMark V={P3} P={P0} Q={P4} color={RED} o={vis(f, tN)} />
        </Oct>
        <Lab x={lerpP(P3, [g.cx + dx, g.cy], 0.36)[0]} y={lerpP(P3, [g.cx + dx, g.cy], 0.36)[1]} color={RED} size={54} o={vis(f, tN)}>90°</Lab>
      </Stage>
      <Txt x={110} y={400} start={tD} size={64} w={520} color={RED}>diameter</Txt>
      <Txt x={1330} y={400} start={tN} size={64} w={520} color={INK}>always 90°!</Txt>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F8;
  const dx = 400 * (1 - ease(f, 0, 20));
  const l2 = scene.lines[2], l3 = scene.lines[3];
  const picks = [a(2, wp(l2, 'one over fourteen')), a(2, wp(l2, 'one over seven')), a(2, wp(l2, 'three over fourteen')), a(3, wp(l3, 'two over seven')), a(3, wp(l3, 'three over seven'))];
  const cor: Cor = {};
  [[1, 0.42], [3, 0.52], [0, 0.62]].forEach(([k, t]) => {
    const o = ease(f, a(0, t), 8);
    if (o > 0.01) cor[k] = { c: VIO, r: 16 + 6 * Math.max(0, 1 - Math.abs(f - a(0, t) - 6) / 8), o };
  });
  return (
    <Bg>
      <QCard scene={scene} />
      <ChoiceRow y={CHOICES_Y} start={0} pulseAt={(i) => picks[i]} />
      <Stage>
        <Oct g={g} dx={dx} cor={cor}>
          <Tri g={g} k={[0, 1, 3]} color={VIO} dx={dx} p={ease(f, a(0, 0.7), 24)} />
        </Oct>
      </Stage>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const l0 = scene.lines[0];
  const tAc = a(0, wp(l0, 'acute') - 0.04);
  const cor: Cor = { 1: { c: OK }, 4: { c: OK }, 7: { c: OK } };
  return (
    <Bg>
      <Stage>
        <Oct cor={cor} base={0.5}>
          <Tri k={[1, 4, 7]} color={OK} p={ease(f, a(0, 0.3), 20)} />
        </Oct>
      </Stage>
      <Tag x={Q_X} y={170} start={a(0, 0.08)} end={tAc} color={VIO} size={56}>every angle &lt; 90°</Tag>
      <Tag x={Q_X} y={170} start={tAc} color={OK} size={56}>acute triangle</Tag>
      <Card x={Q_X} y={360} w={760} start={a(1, 0.3)} color={VIO} style={{ padding: '10px 40px' }}>
        <Tex tex="\dfrac{\text{acute triangles}}{\text{ALL triangles}}" size={64} />
      </Card>
    </Bg>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard scene={scene} marks={false} />
    <ChoiceRow y={CHOICES_Y} start={0} />
    <Stage>
      <Oct />
    </Stage>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.46)', transformOrigin: '1440px 710px' }}>
      <Countdown scene={scene} seconds={5} x={1440} y={710} tick={TICK} />
    </div>
  </Bg>
);

// ---------- Solution 1: total triangles ----------
const SLOT_COL = [BLUE, AMB, TEAL];
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const l0 = scene.lines[0], l1 = scene.lines[1], l2 = scene.lines[2];
  const slotT = [a(0, wp(l0, 'eight') - 0.05), a(0, wp(l0, 'seven') - 0.07), a(0, wp(l0, 'six') - 0.09)];
  const nums = ['8', '7', '6'];
  const picks = [2, 5, 7];
  const cor: Cor = {};
  picks.forEach((k, i) => {
    const o = ease(f, slotT[i], 8);
    if (o > 0.01) cor[k] = { c: SLOT_COL[i], o };
  });
  const dim = ease(f, a(1, 0), 12);
  return (
    <Bg>
      <Stage>
        <Oct cor={cor} base={1 - 0.45 * dim}>
          <Tri k={picks} color={VIO} p={ease(f, slotT[2] + 6, 20)} o={0.9 * (1 - dim)} />
        </Oct>
      </Stage>
      {['1st corner', '2nd corner', '3rd corner'].map((lab, i) => {
        const o = vis(f, a(0, 0.08 + i * 0.05));
        const filled = ease(f, slotT[i], 8);
        return (
          <div key={i} style={{ position: 'absolute', left: 1000 + i * 290, top: 140, width: 260, height: 150, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${SLOT_COL[i]}`, background: C.card, opacity: o, textAlign: 'center' }}>
            <div style={{ fontSize: 38, fontWeight: 800, color: C.muted, marginTop: 6 }}>{lab}</div>
            <div style={{ fontSize: 76, fontWeight: 900, color: SLOT_COL[i], lineHeight: 1, opacity: filled, transform: `scale(${0.6 + 0.4 * filled})` }}>{nums[i]}</div>
          </div>
        );
      })}
      {PERMS.map((p, i) => {
        const o = vis(f, a(1, 0.08 + i * 0.07));
        return (
          <div key={i} style={{ position: 'absolute', left: 1020 + (i % 3) * 290, top: 305 + Math.floor(i / 3) * 66, display: 'flex', gap: 14, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
            {p.map((c, j) => <div key={j} style={{ width: 44, height: 44, borderRadius: 22, background: SLOT_COL[c] }} />)}
          </div>
        );
      })}
      <TexAt x={1000} y={450} tex="3 \times 2 \times 1 = 6" start={a(1, wp(l1, 'three times'))} />
      <TexAt x={1000} y={550} tex="8 \times 7 \times 6 = 336" start={a(2, 0.05)} />
      <TexAt x={1000} y={640} tex="\dfrac{336}{6} = 56" start={a(2, wp(l2, 'Divide'))} box={OK} />
      <Txt x={1400} y={690} start={a(2, wp(l2, 'fifty-six'))} size={52} color={OK}>triangles</Txt>
    </Bg>
  );
};

// ---------- Solution 1: angles ----------
const Sol1Angle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F8;
  const O: Pt = [g.cx, g.cy];
  const P0 = pt(g, 0), P1 = pt(g, 1), P5 = pt(g, 5), P7 = pt(g, 7);
  const tW = a(1, 0.1);
  const bis5 = polar(g, (2 * Math.PI * 0.5) / 8, g.R);
  const dir: Pt = [(bis5[0] - P5[0]) / Math.hypot(bis5[0] - P5[0], bis5[1] - P5[1]), (bis5[1] - P5[1]) / Math.hypot(bis5[0] - P5[0], bis5[1] - P5[1])];
  const L5: Pt = [P5[0] + dir[0] * 330, P5[1] + dir[1] * 330];
  const tHalf = a(2, wp(scene.lines[2], 'HALF') - 0.05);
  const tick = (i: number) => a(1, 0.45 + i * 0.065);
  const sixT = a(6, 0.1);
  const tWhy = a(3, 0.12), tRad = a(3, wp(scene.lines[3], 'radii') - 0.05), tEq = a(4, 0.05);
  const tk = (p: Pt, q: Pt, u: number): Pt[] => {
    const m = lerpP(p, q, u);
    const d = [q[0] - p[0], q[1] - p[1]];
    const l = Math.hypot(d[0], d[1]);
    return [[m[0] - (d[1] / l) * 16, m[1] + (d[0] / l) * 16], [m[0] + (d[1] / l) * 16, m[1] - (d[0] / l) * 16]];
  };
  return (
    <Bg>
      <Stage>
        <Oct circ={ease(f, 0, 30)} center={ease(f, a(1, 0), 10)} cor={{ 0: { c: VIO, o: ease(f, a(1, 0), 10) }, 1: { c: VIO, o: ease(f, a(1, 0), 10) } }}>
          <Seg a={O} b={P0} color={INK} w={5} p={ease(f, tW, 12)} o={vis(f, tW, a(5, 0))} />
          <Seg a={O} b={P1} color={INK} w={5} p={ease(f, tW, 12)} o={vis(f, tW, a(5, 0))} />
          <Ang V={O} P={P0} Q={P1} r={80} color={BLUE} w={12} p={ease(f, tW + 8, 12)} o={vis(f, 0, a(5, 0))} />
          <Lab x={O[0] + 150 * Math.sin(Math.PI / 8)} y={O[1] - 150 * Math.cos(Math.PI / 8)} color={BLUE} size={52} o={vis(f, tW + 14, a(5, 0))}>45°</Lab>
          {range(8).map((i) => (
            <GapArc key={i} k={i} steps={1} color={i % 2 ? '#9db8e8' : BLUE} start={tick(i)} end={i === 0 ? undefined : a(2, 0)} w={14} />
          ))}
          <GapArc k={0} steps={1} color={VIO} w={22} start={a(2, 0.05)} />
          <Seg a={P5} b={P0} color={AMB} w={7} p={ease(f, a(2, 0.35), 14)} o={vis(f, 0, a(6, 0))} />
          <Seg a={P5} b={P1} color={AMB} w={7} p={ease(f, a(2, 0.35), 14)} o={vis(f, 0, a(6, 0))} />
          <Ang V={P5} P={P0} Q={P1} r={120} color={AMB} w={11} p={ease(f, a(2, 0.45), 14)} o={vis(f, 0, a(6, 0))} />
          <Seg a={O} b={P5} color={INK} w={5} p={ease(f, tWhy, 12)} o={vis(f, tWhy, a(5, 0))} />
          {[tk(O, P0, 0.78), tk(O, P5, 0.5)].map((t, i) => <Seg key={'tk' + i} a={t[0]} b={t[1]} color={RED} w={7} o={vis(f, tRad, a(5, 0))} />)}
          {/* the octagon's own corner 0 */}
          {range(6).map((i) => <GapArc key={'s' + i} k={1 + i} steps={1} color={i % 2 ? '#e0a2a2' : RED} start={a(6, 0.1 + i * 0.07)} w={14} />)}
          <Ang V={P0} P={P1} Q={P7} r={70} color={RED} w={11} p={ease(f, a(6, 0.03), 14)} />
        </Oct>
        <Lab x={L5[0]} y={L5[1]} color={AMB} size={50} o={vis(f, tHalf, a(5, 0.0))}>half</Lab>
        <Lab x={L5[0]} y={L5[1]} color={AMB} size={50} o={vis(f, a(5, 0.45), a(6, 0))}>22.5°</Lab>
        <Lab x={polar(g, (2 * Math.PI * 4) / 8, g.R + 52)[0]} y={polar(g, (2 * Math.PI * 4) / 8, g.R + 52)[1]} color={RED} size={56} o={vis(f, sixT)}>6</Lab>
      </Stage>
      <Tag x={Q_X} y={160} start={a(0, 0.5)} end={tW} color={INK} size={50}>8 corners</Tag>
      <TexAt x={Q_X} y={160} tex="360^\circ \div 8 = 45^\circ" start={tW + 6} size={64} />
      <Card x={Q_X} y={290} w={880} start={a(2, wp(scene.lines[2], 'HALF') - 0.04)} color={AMB} style={{ padding: '6px 30px' }}>
        <div style={{ fontSize: 48, fontWeight: 800 }}>corner angle = ½ × center angle</div>
      </Card>
      <Txt x={Q_X} y={385} start={tRad} end={a(5, 0)} size={46} color={RED} w={880}>two radii: equal sides</Txt>
      <TexAt x={Q_X} y={445} tex="x + x = 45^\circ" start={tEq} end={a(5, 0)} size={64} />
      <TexAt x={Q_X} y={430} tex="45^\circ \div 2 = 22.5^\circ" start={a(5, 0.35)} size={64} />
      <Txt x={1560} y={455} start={a(5, wp(scene.lines[5], 'twenty-two'))} size={48} color={C.muted} w={300}>per step</Txt>
      <TexAt x={Q_X} y={570} tex="6 \times 22.5^\circ = 135^\circ" start={a(6, wp(scene.lines[6], 'Six times'))} size={64} color={RED} />
      <CheckC x={1000} y={685} start={a(6, wp(scene.lines[6], 'one hundred'))} />
      <Txt x={1085} y={685} start={a(6, wp(scene.lines[6], 'one hundred'))} size={46} color={OK} w={700}>= the octagon's angle</Txt>
    </Bg>
  );
};

// ---------- Solution 1: gaps ----------
const Sol1Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F8;
  const ls = scene.lines;
  const K = [0, 1, 4];
  const P0 = pt(g, 0), P1 = pt(g, 1), P4 = pt(g, 4);
  const tD = a(1, wp(ls[1], 'diameter') - 0.1);
  const tR = a(2, 0.05);
  const clear = a(3, 0);
  const keep = 1 - ease(f, clear, 12);
  const gaps = [{ k: 0, s: 1, w: 'one' }, { k: 1, s: 3, w: 'three' }, { k: 4, s: 4, w: 'four' }];
  const cp = cen(K.map((k) => pt(g, k)));
  return (
    <Bg>
      <Stage>
        <Oct cor={{ 0: { c: VIO, o: keep }, 1: { c: VIO, o: keep }, 4: { c: VIO, o: keep } }}>
          <Tri k={K} color={VIO} p={ease(f, a(0, 0.05), 20)} o={keep} />
          {gaps.map((q, i) => (
            <GapArc key={i} k={q.k} steps={q.s} color={GAPC[i]} start={a(0, 0.3 + i * 0.12)} end={clear} num={q.s} numStart={a(1, wp(ls[1], q.w, 0.0) + 0.02)} />
          ))}
          <Seg a={P0} b={P4} color={RED} w={14} p={ease(f, tD, 14)} o={keep} />
          <Seg a={P0} b={P4} color="#fff" w={4} dash="12 14" p={ease(f, tD, 14)} o={keep} />
          <Dot at={[g.cx, g.cy]} color={AMB} r={13 + 9 * Math.max(0, 1 - Math.abs(f - tD - 14) / 10)} o={vis(f, tD) * keep} />
          <RightMark V={P1} P={P0} Q={P4} color={RED} o={vis(f, tR) * keep} />
          <XMark at={cp} size={70} opacity={ease(f, a(2, 0.65), 8) * keep} />
        </Oct>
        <Lab x={g.cx - 36} y={g.cy - 70} anchor="end" color={RED} size={46} o={vis(f, tD + 6) * keep}>diameter</Lab>
      </Stage>
      <Tag x={Q_X} y={160} start={a(0, 0.72)} color={INK} size={52}>gaps add up to 8</Tag>
      <TexAt x={Q_X} y={290} tex="4 \times 22.5^\circ = 90^\circ" start={a(2, wp(ls[2], 'Four times'))} color={RED} size={64} />
      <Tag x={Q_X} y={440} start={a(3, 0.3)} color={OK} size={56}>every gap ≤ 3</Tag>
      <TexAt x={Q_X} y={570} tex="3 + 3 + 3 = 9" start={a(4, 0.04)} size={64} />
      <TexAt x={Q_X} y={680} tex="2 + 3 + 3 = 8" start={a(4, wp(ls[4], 'We need'))} size={64} color={OK} />
      <Txt x={Q_X} y={785} start={a(4, wp(ls[4], 'exactly'))} size={44} color={C.muted} w={600}>one gap drops to 2</Txt>
    </Bg>
  );
};

// ---------- Solution 1: counting ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F8;
  const ls = scene.lines;
  const K = [1, 4, 7];
  const c3 = cen(K.map((k) => pt(g, k)));
  const angLab = (k: number, fr: number) => lerpP(pt(g, k), c3, fr);
  const l2end = a(2, 0);
  const tSide = a(1, 0.04), tSkip = a(1, wp(ls[1], 'skips')), tOpp = a(1, wp(ls[1], 'third corner'));
  const t0 = a(2, 0.1);
  const dt = Math.round(ls[2].frames * 0.075);
  const idx = f < t0 ? -1 : Math.min(7, Math.floor((f - t0) / dt));
  const cur = rot(K, Math.max(0, idx));
  const cor: Cor = {};
  cur.forEach((k) => (cor[k] = { c: OK }));
  const tFrac = a(3, wp(ls[3], 'one over seven') - 0.02);
  const tEnd = a(3, 1) - 28;
  const sk = vis(f, tSkip, l2end);
  return (
    <Bg>
      <Stage>
        <Oct cor={cor} base={0.8}>
          {range(8).map((r) => (idx > r ? <Tri key={r} k={rot(K, r)} color={OK} o={0.12} w={5} fill={false} /> : null))}
          <Tri k={cur} color={OK} p={idx < 0 ? ease(f, a(0, 0.05), 20) : 1} />
          {[[7, 2, 'two'], [1, 3, 'three'], [4, 3, 'three']].map(([k, s], i) => (
            <GapArc key={i} k={k as number} steps={s as number} color={GAPC[i]} start={a(0, 0.3 + i * 0.1)} end={l2end} num={s as number} numStart={a(0, 0.34 + i * 0.1)} />
          ))}
          <Seg a={pt(g, 7)} b={pt(g, 1)} color={OK} w={22} o={0.55 * vis(f, tSide, l2end)} />
          <Seg a={pt(g, 0)} b={pt(g, 4)} color={INK} w={6} dash="14 12" p={ease(f, tOpp, 14)} o={vis(f, tOpp, l2end)} />
          <Dot at={pt(g, 0)} color={AMB} r={16 + 10 * Math.max(0, 1 - Math.abs(f - tSkip - 8) / 10)} o={sk} />
          <Dot at={pt(g, 4)} color={OK} r={16 + 10 * Math.max(0, 1 - Math.abs(f - tOpp - 8) / 10)} o={vis(f, tOpp, l2end)} />
        </Oct>
        <Lab x={angLab(4, 0.5)[0]} y={angLab(4, 0.5)[1]} size={46} color={OK} o={vis(f, a(0, 0.5), l2end)}>45°</Lab>
        <Lab x={angLab(1, 0.5)[0]} y={angLab(1, 0.5)[1]} size={46} color={OK} o={vis(f, a(0, 0.62), l2end)}>67.5°</Lab>
        <Lab x={angLab(7, 0.5)[0]} y={angLab(7, 0.5)[1]} size={46} color={OK} o={vis(f, a(0, 0.72), l2end)}>67.5°</Lab>
      </Stage>
      <Tag x={Q_X} y={160} start={a(0, 0.8)} end={a(1, 0)} color={OK} size={56}>All sharp!</Tag>
      <Txt x={Q_X} y={160} start={tSide} end={l2end} size={50} w={880}>the short side skips one corner</Txt>
      <Txt x={Q_X} y={250} start={tOpp} end={l2end} size={50} w={880} color={OK}>the third corner faces the skipped one</Txt>
      {idx >= 0 && (
        <div style={{ position: 'absolute', left: Q_X, top: 280, fontSize: 130, fontWeight: 900, color: OK, opacity: vis(f, t0, a(3, 0.05)) }}>×{idx + 1}</div>
      )}
      <TexAt x={Q_X} y={170} tex="\dfrac{8}{56}" start={a(3, wp(ls[3], 'Eight'))} end={tFrac} size={76} />
      <TexAt x={Q_X} y={170} tex="\dfrac{8}{56} = \dfrac{1}{7}" start={tFrac} size={76} />
      <Confetti x={1450} y={520} start={tEnd} seed={18} />
      <AnsBadge x={1450} y={520} letter="B" tex="\dfrac{1}{7}" start={tEnd} />
    </Bg>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F8;
  const ls = scene.lines;
  const K = [0, 3, 5];
  const cor: Cor = { 0: { c: VIO, r: 20 } };
  range(7).forEach((i) => {
    const k = i + 1;
    const o = ease(f, a(1, 0.03 + i * 0.05), 8);
    if (o > 0.01) cor[k] = { c: BLUE, r: 14, o };
  });
  const on3 = ease(f, a(2, 0.05), 10);
  K.forEach((k) => (cor[k] = { c: k === 0 ? VIO : OK, r: 18, o: k === 0 ? 1 : Math.max(on3, cor[k]?.o ?? 0) }));
  const dim = ease(f, a(0, 0.2), 14);
  return (
    <Bg>
      <Stage>
        <Oct cor={cor} base={1 - 0.65 * dim}>
          <Tri k={K} color={OK} p={ease(f, a(2, 0.05), 20)} />
          {[[0, 3], [3, 2], [5, 3]].map(([k, s], i) => (
            <GapArc key={i} k={k} steps={s} color={GAPC[i]} start={a(2, 0.2 + i * 0.1)} end={a(3, 0)} num={s} numStart={a(2, 0.28 + i * 0.1)} />
          ))}
        </Oct>
        <Pin at={pt(g, 0)} color={VIO} o={ease(f, a(0, 0.25), 10)} />
        <Lab x={pt(g, 0)[0] + 96} y={pt(g, 0)[1] - 52} color={VIO} size={52} o={vis(f, a(2, wp(ls[2], 'tip')), a(3, 0))}>tip</Lab>
      </Stage>
      <TexAt x={Q_X} y={125} tex="\dfrac{7 \times 6}{2} = 21" start={a(1, wp(ls[1], 'seven times'))} size={68} />
      <Txt x={1470} y={165} start={a(1, wp(ls[1], 'pairs'))} size={52} color={BLUE} w={300}>pairs</Txt>
      <Tag x={1650} y={135} start={a(2, 0.7)} color={OK} size={54}>2, 3, 3</Tag>
      <Mini n={8} cx={1170} cy={480} R={76} tri={[0, 2, 5]} hi={[0, 2]} mark="end" start={a(3, 0.12)} />
      <Mini n={8} cx={1560} cy={480} R={76} tri={[0, 3, 6]} hi={[6, 0]} mark="end" start={a(3, 0.25)} />
      <TexAt x={Q_X} y={595} tex="1 + 2 = 3" start={a(3, wp(ls[3], 'One plus'))} size={60} />
      <TexAt x={1330} y={575} tex="\dfrac{3}{21} = \dfrac{1}{7}" start={a(3, wp(ls[3], 'three of'))} size={64} color={OK} />
      <CheckC x={1800} y={605} start={a(3, wp(ls[3], 'one over seven'))} />
      <Tag x={Q_X} y={745} start={a(4, 0.35)} color={VIO} size={40}>every corner looks the same → fix one</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; start: number; end?: number; h: number; children?: React.ReactNode }> = ({ letter, start, end, h, children }) => (
  <>
    <Card x={Q_X} y={150} w={880} start={start} end={end} color={RED} style={{ height: h }} />
    <Tag x={1030} y={166} start={start} end={end} color={RED} size={44}>Choice {letter}</Tag>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F8;
  const ls = scene.lines;
  const K = [1, 4, 7];
  const tK = a(1, 0.04), tOut = a(4, 0), tBack = a(5, 0);
  const kOn = ease(f, tK, 12) * (1 - ease(f, tOut, 10)) + ease(f, tBack, 12);
  const cor: Cor = {};
  range(8).forEach((k) => {
    const o = ease(f, a(0, 0.3 + k * 0.07), 8) * (1 - ease(f, a(1, 0), 10));
    if (o > 0.01) cor[k] = { c: AMB, r: 15, o };
  });
  K.forEach((k) => { if (kOn > 0.01) cor[k] = { c: OK, r: 16, o: kOn }; });
  const redOn = ease(f, a(4, 0.04), 10) * (1 - ease(f, tBack, 10));
  [0, 2, 4].forEach((k) => { if (redOn > 0.01) cor[k] = { c: RED, r: 16, o: redOn }; });
  const pinT = [a(1, 0.4), a(1, 0.55), a(1, 0.7)];
  const P0 = pt(g, 0), P2 = pt(g, 2), P4 = pt(g, 4);
  return (
    <Bg>
      <Stage>
        <Oct cor={cor} base={0.9}>
          {range(8).map((r) => (r > 0 ? <Tri key={r} k={rot(K, r)} color={OK} o={0.1 * vis(f, a(1, 0), a(2, 0))} w={5} fill={false} /> : null))}
          <Tri k={K} color={OK} o={kOn} p={1} />
          <Tri k={[0, 2, 4]} color={RED} o={redOn} p={1} />
          {[[0, 2, 2], [2, 2, 2], [4, 4, 4]].map(([k, s, n], i) => (
            <GapArc key={i} k={k} steps={s} color={GAPC[i]} start={a(4, 0.14 + i * 0.1)} end={tBack} num={n} numStart={a(4, 0.2 + i * 0.1)} />
          ))}
          <Seg a={P0} b={P4} color={INK} w={6} dash="14 12" p={ease(f, a(4, 0.5), 14)} o={vis(f, a(4, 0.5), tBack)} />
          <RightMark V={P2} P={P0} Q={P4} color={RED} o={vis(f, a(4, wp(ls[4], 'But')), tBack)} />
        </Oct>
        {K.map((k, i) => <Pin key={k} at={pt(g, k)} color={AMB} o={vis(f, pinT[i], a(2, 0))} />)}
      </Stage>
      {/* E */}
      <TrapCard letter="E" start={0} end={a(2, 0)} h={480}>
        <TexAt x={1030} y={245} tex="3 \times 8 = 24" start={a(0, 0.22)} end={a(2, 0)} />
        <TexAt x={1030} y={340} tex="\dfrac{24}{56} = \dfrac{3}{7}" start={a(0, wp(ls[0], 'Over'))} end={a(2, 0)} color={RED} />
        <XCircle x={1790} y={170} start={a(0, 0.75)} end={a(2, 0)} />
        <TexAt x={1030} y={495} tex="24 \div 3 = 8" start={a(1, wp(ls[1], 'Twenty-four over'))} end={a(2, 0)} color={OK} />
      </TrapCard>
      {/* C */}
      <TrapCard letter="C" start={a(2, 0)} end={a(3, 0)} h={420}>
        <Tag x={1330} y={166} start={a(2, wp(ls[2], 'like'))} end={a(3, 0)} color={VIO} size={40}>like handshakes</Tag>
        <TexAt x={1030} y={245} tex="24 \div 2 = 12" start={a(2, 0.08)} end={a(3, 0)} />
        <TexAt x={1030} y={335} tex="\dfrac{12}{56} = \dfrac{3}{14}" start={a(2, wp(ls[2], 'out of')) } end={a(3, 0)} color={RED} />
        <XCircle x={1790} y={170} start={a(2, 0.8)} end={a(3, 0)} />
      </TrapCard>
      {/* D */}
      <TrapCard letter="D" start={a(3, 0)} end={a(5, 0)} h={580}>
        <TexAt x={1030} y={255} tex="\dfrac{16}{56} = \dfrac{2}{7}" start={a(3, 0.05)} end={a(5, 0)} color={RED} />
        <Txt x={1030} y={420} start={a(3, wp(ls[3], 'Where'))} end={a(5, 0)} size={52} color={AMB} w={700}>where from?</Txt>
        <TexAt x={1030} y={498} tex="8 + 8 = 16" start={a(4, wp(ls[4], 'eight more'))} end={a(5, 0)} />
        <TexAt x={1030} y={590} tex="4 \times 22.5^\circ = 90^\circ" start={a(4, wp(ls[4], 'But'))} end={a(5, 0)} color={RED} />
        <XCircle x={1790} y={170} start={a(4, 0.9)} end={a(5, 0)} />
      </TrapCard>
      {/* A */}
      <TrapCard letter="A" start={a(5, 0)} h={545}>
        <TexAt x={1030} y={258} tex="\dfrac{336}{3} = 112" start={a(5, wp(ls[5], 'Divide'))} size={56} color={RED} />
        <TexAt x={1440} y={258} tex="\dfrac{336}{6} = 56" start={a(5, wp(ls[5], 'not six'))} size={56} color={OK} />
        <TexAt x={1030} y={420} tex="\dfrac{8}{112} = \dfrac{1}{14}" start={a(6, 0.05)} color={RED} />
        <XCircle x={1790} y={170} start={a(6, 0.55)} />
        <Tag x={1030} y={590} start={a(6, wp(ls[6], 'But three'))} color={INK} size={44}>3 corners → 6 orders</Tag>
      </TrapCard>
      <Tag x={Q_X} y={745} start={a(1, 0.8)} color={OK} size={50}>8 acute triangles</Tag>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={Q_X} y={125} w={880} start={start} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px 20px' }}>
    <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 32, fontWeight: 800, marginBottom: 8 }}>Your turn</div>
    <div>Three different corners of a regular decagon are chosen at random. What is the probability that their triangle is acute?</div>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F10;
  const K = [0, 3, 7];
  const cor: Cor = {};
  K.forEach((k, i) => {
    const o = ease(f, a(1, 0.1 + i * 0.12), 8);
    if (o > 0.01) cor[k] = { c: VIO, o };
  });
  const c3 = cen(K.map((k) => pt(g, k)));
  return (
    <Bg>
      <VCard start={0} />
      <Tag x={Q_X} y={480} start={a(0, wp(scene.lines[0], 'ten sides') - 0.03)} color={INK} size={56}>10 sides</Tag>
      <Stage>
        <Oct g={g} p={ease(f, 0, 20)} cor={cor}>
          <Tri g={g} k={K} color={VIO} dashed p={ease(f, a(1, 0.45), 14)} w={9} />
        </Oct>
        <Lab x={c3[0]} y={c3[1]} color={VIO} size={110} o={vis(f, a(1, 0.5))}>?</Lab>
      </Stage>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard start={0} />
    <Tag x={Q_X} y={480} start={0} color={INK} size={56}>10 sides</Tag>
    <Stage>
      <Oct g={F10} />
    </Stage>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.5)', transformOrigin: '1440px 700px' }}>
      <Countdown scene={scene} seconds={5} x={1440} y={700} tick={TICK} />
    </div>
  </Bg>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F10;
  const ls = scene.lines;
  const P0 = pt(g, 0), P2 = pt(g, 2), P5 = pt(g, 5);
  const clear = a(4, 0);
  const keepFig = 1 - ease(f, a(1, 0.6), 12);
  const t1 = a(1, wp(ls[1], 'Three gaps') - 0.02), t2 = a(1, wp(ls[1], 'two too many') - 0.04);
  const tA = a(2, 0), tB = a(2, wp(ls[2], 'Or one off') - 0.03), tD = a(4, 0), tTen = a(3, wp(ls[3], 'ten places'));
  const cor: Cor = {};
  const addC = (ks: number[], c: string, o: number) => ks.forEach((k) => { if (o > 0.01 && (cor[k]?.o ?? 0) < o) cor[k] = { c, o, r: 17 }; });
  addC([0, 5], VIO, keepFig);
  addC([0, 4, 8], VIO, vis(f, t1, tA));
  addC([0, 2, 6], OK, vis(f, tA, tB));
  addC([0, 3, 6], OK, vis(f, tB, tD));
  const lab90 = polar(g, (2 * Math.PI * 2) / 10, g.R + 70);
  const tFrac = a(5, wp(ls[5], 'one over six') - 0.02);
  const tEnd = a(5, 1) - 24;
  return (
    <Bg>
      <Stage>
        <Oct g={g} cor={cor}>
          <Seg a={P0} b={P5} color={INK} w={6} dash="14 12" p={ease(f, a(0, 0.3), 16)} o={keepFig} />
          <GapArc g={g} k={0} steps={5} color={BLUE} start={a(0, wp(ls[0], 'Five steps') - 0.05)} end={a(1, 0.6)} num={5} numStart={a(0, wp(ls[0], 'Five steps'))} />
          <Tri g={g} k={[0, 2, 5]} color={RED} dashed p={ease(f, a(0, wp(ls[0], 'diameter')), 14)} o={keepFig} w={7} />
          <RightMark V={P2} P={P0} Q={P5} color={RED} o={vis(f, a(0, wp(ls[0], 'right angle'))) * keepFig} />
          <Tri g={g} k={[0, 2, 6]} color={OK} p={ease(f, tA + 4, 16)} o={vis(f, tA, tB)} w={8} />
          <Tri g={g} k={[0, 3, 6]} color={OK} p={ease(f, tB + 4, 16)} o={vis(f, tB, tD)} w={8} />
          {range(10).map((r) => (r > 0 ? <Tri key={r} g={g} k={rot([0, 3, 6], r, 10)} color={OK} o={0.1 * vis(f, tTen + 6 + r * 3, tD)} w={5} fill={false} /> : null))}
        {[[0, 4], [4, 4]].map(([k, s_], i) => <GapArc key={'p1' + i} g={g} k={k} steps={s_} color={GAPC[i]} start={t1 + i * 10} end={tA} num={s_} numStart={t1 + 6 + i * 10} />)}
        <GapArc g={g} k={8} steps={2} color={GAPC[2]} start={t2} end={tA} num={2} numStart={t2 + 6} />
        {[[0, 2], [2, 4], [6, 4]].map(([k, s_], i) => <GapArc key={'p2' + i} g={g} k={k} steps={s_} color={GAPC[i]} start={tA + 6 + i * 8} end={tB} num={s_} numStart={tA + 12 + i * 8} />)}
        {[[0, 3], [3, 3], [6, 4]].map(([k, s_], i) => <GapArc key={'p3' + i} g={g} k={k} steps={s_} color={GAPC[i]} start={tB + 6 + i * 8} end={tD} num={s_} numStart={tB + 12 + i * 8} />)}
        </Oct>
        <Lab x={lab90[0]} y={lab90[1]} color={RED} size={50} o={vis(f, a(0, wp(ls[0], 'right angle'))) * keepFig}>90°</Lab>
      </Stage>
      <Txt x={905} y={512} start={a(0, wp(ls[0], 'half way'))} end={a(1, 0.6)} size={44} w={260} color={BLUE}>half way</Txt>
      <Tag x={Q_X} y={140} start={a(0, 0.05)} end={clear} color={INK} size={52}>10 steps around</Tag>
      <Tag x={Q_X} y={225} start={a(1, 0.05)} end={clear} color={OK} size={52}>every gap ≤ 4</Tag>
      <TexAt x={Q_X} y={310} tex="4 + 4 + 4 = 12" start={a(1, wp(ls[1], 'Three gaps'))} end={clear} />
      <Txt x={1500} y={335} start={a(1, wp(ls[1], 'two too many') - 0.02)} end={clear} size={48} color={RED} w={420}>2 too many</Txt>
      <Mini n={10} cx={1085} cy={500} R={62} tri={[0, 2, 6]} start={a(2, 0.08)} end={clear} />
      <TexAt x={1200} y={463} tex="2 + 4 + 4 = 10" start={a(2, wp(ls[2], 'two, four')) } end={a(3, 0.02)} />
      <TexAt x={1200} y={463} tex="{\color{#f59f0a}2} + 4 + 4 = 10" start={a(3, 0.02)} end={clear} />
      <Mini n={10} cx={1085} cy={640} R={62} tri={[0, 3, 6]} start={a(2, 0.4)} end={clear} />
      <TexAt x={1200} y={603} tex="3 + 3 + 4 = 10" start={a(2, wp(ls[2], 'three, three'))} end={a(3, 0.02)} />
      <TexAt x={1200} y={603} tex="3 + 3 + {\color{#f59f0a}4} = 10" start={a(3, 0.02)} end={clear} />
      <TexAt x={1690} y={463} tex="\times 10" start={a(3, wp(ls[3], 'ten places'))} end={clear} />
      <TexAt x={1690} y={603} tex="\times 10" start={a(3, wp(ls[3], 'ten places') + 0.03)} end={clear} />
      <TexAt x={Q_X} y={735} tex="10 + 10 = 20" start={a(3, wp(ls[3], 'Ten plus'))} end={clear} color={OK} />
      <TexAt x={Q_X} y={250} tex="\dfrac{10 \times 9 \times 8}{6} = 120" start={a(4, 0.12)} size={68} />
      <TexAt x={Q_X} y={470} tex="\dfrac{20}{120}" start={a(5, 0.02)} end={tFrac} size={72} />
      <TexAt x={Q_X} y={470} tex="\dfrac{20}{120} = \dfrac{1}{6}" start={tFrac} size={72} color={OK} />
      <Confetti x={1650} y={680} start={tEnd} seed={7} />
      <NumBadge x={1650} y={680} tex="\dfrac{1}{6}" start={tEnd} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F8;
  const K = [1, 4, 7];
  const cor: Cor = { 1: { c: OK }, 4: { c: OK }, 7: { c: OK } };
  return (
    <Bg>
      <Stage>
        <Oct cor={cor}>
          <Tri k={K} color={OK} p={ease(f, a(0, 0.05), 20)} />
          {[[7, 2], [1, 3], [4, 3]].map(([k, s], i) => (
            <GapArc key={i} k={k} steps={s} color={GAPC[i]} start={a(0, 0.3 + i * 0.12)} num={s} numStart={a(0, 0.36 + i * 0.12)} />
          ))}
          <Seg a={pt(g, 0)} b={pt(g, 4)} color={INK} w={6} dash="14 12" p={ease(f, a(1, 0.5), 16)} o={vis(f, a(1, 0.5), a(2, 0))} />
        </Oct>
      </Stage>
      <Card x={Q_X} y={230} w={880} start={a(1, 0.08)} end={a(2, 0)} color={OK} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
        Acute exactly when every gap is less than half the way around
      </Card>
      <SignOff start={a(2, 0.1)} text="Go find sharp triangles!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': Sol1Total,
  'sol1-angle': Sol1Angle,
  'sol1-gaps': Sol1Gaps,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: "All angles under 90°?" ----------
export const Thumb: React.FC = () => {
  const g: Fig = { n: 8, cx: 350, cy: 322, R: 236 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['All angles', 'under', <span key="h" style={{ color: RED }}>90°?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <Oct g={g} cor={{ 0: { c: VIO, r: 22 }, 1: { c: VIO, r: 22 }, 3: { c: VIO, r: 22 } }}>
          <Tri g={g} k={[0, 1, 3]} color={VIO} dashed w={12} />
        </Oct>
        <Lab x={g.cx} y={g.cy + 8} color={VIO} size={170}>?</Lab>
      </svg>
    </ThumbFrame>
  );
};
