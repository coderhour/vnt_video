import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-18-pentagon-equilateral';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // the equilateral triangle, 60 degree marks
const VIO = C.violet; // the isosceles triangle FBC
const RED = C.red; // traps
const OK = C.green; // answers
const AMB = C.amber; // the asked angle
const INK = C.ink;
const FONT = 'Nunito, sans-serif';
const SOFT_G = 'rgba(12, 194, 129, 0.2)';
const SOFT_V = 'rgba(123, 97, 255, 0.2)';

// ---------- geometry: the bank's figure, y down ----------
const BP: Record<string, Pt> = {
  A: [60, 190],
  B: [160, 190],
  C: [190.9, 94.89],
  D: [110, 36.12],
  E: [29.1, 94.89],
  F: [110, 103.4],
};
/** Bank coords to pixels: bank point (110, 36.12) (top of the pentagon) lands on (ox, oy), k px per unit. */
const mk = (ox: number, oy: number, k: number) => {
  const t = (n: string | Pt): Pt => {
    const p = typeof n === 'string' ? BP[n] : n;
    return [ox + (p[0] - 110) * k, oy + (p[1] - 36.12) * k];
  };
  return t;
};
type Tf = ReturnType<typeof mk>;
/** Transform that puts bank point B at (bx, by). */
const mkB = (bx: number, by: number, k: number) => mk(bx - 50 * k, by - (190 - 36.12) * k, k);

const ang = (V: Pt, P: Pt) => Math.atan2(P[1] - V[1], P[0] - V[0]);
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cen3 = (a: Pt, b: Pt, c: Pt): Pt => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, at_: number) => 1 + 0.25 * Math.max(0, 1 - Math.abs(f - at_ - 8) / 10);

// ---------- svg pieces ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, p = 1, o = 1, dash }) =>
  p <= 0.001 || o <= 0.001 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />
  );

/** n tick marks across the middle of a segment ("these sides are equal"). */
const Ticks: React.FC<{ a: Pt; b: Pt; n?: number; color: string; o?: number; len?: number }> = ({ a, b, n = 1, color, o = 1, len = 26 }) => {
  if (o <= 0.001) return null;
  const m = lerpP(a, b, 0.5);
  const th = ang(a, b);
  const ux = Math.cos(th);
  const uy = Math.sin(th);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 15;
        const cx = m[0] + ux * off;
        const cy = m[1] + uy * off;
        return <line key={i} x1={cx - uy * len / 2} y1={cy + ux * len / 2} x2={cx + uy * len / 2} y2={cy - ux * len / 2} />;
      })}
    </g>
  );
};

/** Angle arc at V from ray VP to ray VQ (the smaller sweep), growing with p. */
const Ang: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ V, P, Q, r, color, w = 9, p = 1, o = 1, dash }) => {
  if (p <= 0.01 || o <= 0.001) return null;
  const a1 = ang(V, P);
  let d = ang(V, Q) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const a2 = a1 + d * p;
  const x1 = V[0] + r * Math.cos(a1);
  const y1 = V[1] + r * Math.sin(a1);
  const x2 = V[0] + r * Math.cos(a2);
  const y2 = V[1] + r * Math.sin(a2);
  return <path d={`M${x1} ${y1} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

/** Label on the bisector of the angle at V between P and Q. */
const AngLab: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; color: string; size?: number; o?: number; s?: number; children: React.ReactNode }> = ({ V, P, Q, r, color, size = 52, o = 1, s = 1, children }) => {
  if (o <= 0.001) return null;
  const a1 = ang(V, P);
  let d = ang(V, Q) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const m = a1 + d / 2;
  const x = V[0] + r * Math.cos(m);
  const y = V[1] + r * Math.sin(m);
  return <Lab x={x} y={y} color={color} size={size} o={o} s={s}>{children}</Lab>;
};

const Lab: React.FC<{ x: number; y: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; s?: number; children: React.ReactNode }> = ({ x, y, color = INK, size = 52, anchor = 'middle', o = 1, s = 1, children }) =>
  o <= 0.001 ? null : (
    <text transform={`translate(${x} ${y}) scale(${s})`} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={o} fontFamily={FONT} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );

const Dot: React.FC<{ at: Pt; color: string; r?: number; o?: number }> = ({ at: p, color, r = 13, o = 1 }) => (o <= 0.001 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />);

const OFFS: Record<string, Pt> = { A: [-34, 36], B: [34, 36], C: [46, 4], D: [0, -42], E: [-48, 4], F: [-40, -22] };
const Letters: React.FC<{ t: Tf; o?: number; F?: boolean; size?: number; skip?: string }> = ({ t, o = 1, F = true, size = 48, skip = '' }) => (
  <>
    {'ABCDEF'.split('').map((n) => {
      if ((n === 'F' && !F) || skip.includes(n)) return null;
      const p = t(n);
      return <Lab key={n} x={p[0] + OFFS[n][0]} y={p[1] + OFFS[n][1]} size={size} o={o}>{n}</Lab>;
    })}
  </>
);

const penta = (t: Tf) => ['A', 'B', 'C', 'D', 'E'].map((n) => t(n));
const Pent: React.FC<{ t: Tf; p?: number; o?: number; w?: number; fill?: boolean }> = ({ t, p = 1, o = 1, w = 8, fill = true }) => (
  <Poly pts={penta(t)} progress={p} color={INK} width={w} opacity={o} fill={fill ? '#cfd6e6' : undefined} fillOpacity={0.35} />
);
const TriABF: React.FC<{ t: Tf; p?: number; o?: number; w?: number }> = ({ t, p = 1, o = 1, w = 9 }) => (
  <Poly pts={[t('A'), t('B'), t('F')]} progress={p} color={GREEN} width={w} fill={GREEN} fillOpacity={0.2} opacity={o} />
);

// ---------- html pieces ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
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
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>
  );
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = INK, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: 800, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};
const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 64, color = INK, box }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Answer choices as chips; `lit` turns one green from frame `litAt`; `pulseAt(i)` gives each chip's own pulse frame. */
const VALUES = ['48', '54', '60', '66', '72'];
const ChipRow: React.FC<{ x: number; y: number; start?: number; size?: number; lit?: number; litAt?: number; pulseAt?: (i: number) => number }> = ({ x, y, start = 4, size = 44, lit, litAt = 0, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {VALUES.map((v, i) => {
        const on = lit === i ? ease(f, litAt, 10) : 0;
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), background: on > 0.5 ? OK : C.card, color: on > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '12px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fadeUp(f, start + i * 3, 10).transform} scale(${s * (1 + 0.1 * on)})` }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

/** Round answer badge, placed after Confetti. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
      )}
    </>
  );
};

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- the question card (question / try1) ----------
const Q_X = 860;
const QCard: React.FC<{ scene: Scene; marks?: boolean }> = ({ scene, marks = true }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const M_ = (on: number, c: React.ReactNode) => (marks ? <Mark on={on}>{c}</Mark> : c);
  return (
    <Card x={Q_X} y={120} w={1000} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      ABCDE is a {M_(a(0, 0.55), 'regular pentagon')}. Triangle ABF is {M_(a(1, 0.4), 'equilateral')}, and {M_(a(1, 0.75), 'F is inside')} the pentagon. What is {M_(a(2, 0.1), 'angle BCF')}, in degrees?
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t = mk(960, 170, 3.8);
  const B = t('B');
  const trap = ease(f, a(0, 0.84), 6);
  const col = trap > 0.5 ? RED : VIO;
  const st = a(0, 0.1);
  return (
    <Bg>
      <Stage>
        <Pent t={t} />
        <TriABF t={t} />
        <Poly pts={[t('F'), t('B'), t('C')]} color={VIO} width={6} fill={VIO} fillOpacity={0.14} opacity={0.9} />
        <Seg a={t('C')} b={t('F')} color={VIO} w={9} />
        <Ang V={B} P={t('F')} Q={t('C')} r={95} color={col} w={11} p={ease(f, st, 14)} />
        <AngLab V={B} P={t('F')} Q={t('C')} r={185} color={col} size={64} o={vis(f, st + 4)} s={pulse(f, st + 6) * (1 + 0.1 * trap)}>
          48°
        </AngLab>
        <Letters t={t} />
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const FIG_Q = mk(440, 190, 3.2);
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t = FIG_Q;
  const l3 = scene.lines[2];
  const wt = (w: string) => Math.max(0, l3.text.indexOf(w)) / l3.text.length;
  return (
    <Bg>
      <QCard scene={scene} />
      <ChipRow x={Q_X} y={380} start={a(0, 0.1)} pulseAt={(i) => a(2, wt(['forty-eight', 'fifty-four', 'sixty,', 'sixty-six', 'seventy-two'][i]))} />
      <Stage>
        <Pent t={t} />
        <TriABF t={t} p={ease(f, a(0, 0), 22)} />
        <Seg a={t('C')} b={t('F')} color={VIO} w={9} p={ease(f, a(0, 0), 16)} />
        <Ang V={t('C')} P={t('B')} Q={t('F')} r={70} color={AMB} w={11} p={ease(f, a(2, 0.15), 16)} />
        <AngLab V={t('C')} P={t('B')} Q={t('F')} r={125} color={AMB} size={60} o={vis(f, a(2, 0.2))}>?</AngLab>
        <Letters t={t} F />
      </Stage>
    </Bg>
  );
};

// ---------- asked ----------
const FIG_A = mk(560, 325, 2.9);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t = FIG_A;
  const sides = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'A']];
  const corners = ['A', 'B', 'C', 'D', 'E'];
  const nxt = (n: string) => corners[(corners.indexOf(n) + 1) % 5];
  const prv = (n: string) => corners[(corners.indexOf(n) + 4) % 5];
  const tri = [['A', 'B'], ['B', 'F'], ['F', 'A']];
  const flash = vis(f, a(1, 0.12), a(1, 0.5)) ;
  return (
    <Bg>
      <Card x={80} y={125} w={1760} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>
        ABCDE is a regular pentagon. Triangle ABF is equilateral, and F is inside the pentagon. What is angle BCF, in degrees?
      </Card>
      <Stage>
        <Pent t={t} />
        {sides.map(([p, q], i) => (
          <Ticks key={p} a={t(p)} b={t(q)} color={INK} o={ease(f, a(0, 0.25 + i * 0.07), 8)} />
        ))}
        {corners.map((n, i) => (
          <Ang key={n} V={t(n)} P={t(prv(n))} Q={t(nxt(n))} r={52} color={AMB} w={9} p={ease(f, a(0, 0.62 + i * 0.05), 10)} o={1 - ease(f, a(1, 0.55), 10)} />
        ))}
        <TriABF t={t} p={ease(f, a(1, 0.12), 14)} o={1} />
        {tri.map(([p, q]) => (
          <Ticks key={p} a={t(p)} b={t(q)} n={3} color={GREEN} o={flash} />
        ))}
        <Seg a={t('C')} b={t('F')} color={VIO} w={9} p={ease(f, a(1, 0.55), 14)} />
        <Ang V={t('C')} P={t('B')} Q={t('F')} r={70} color={AMB} w={11} p={ease(f, a(1, 0.6), 14)} />
        <AngLab V={t('C')} P={t('B')} Q={t('F')} r={122} color={AMB} size={64} o={vis(f, a(1, 0.62))}>?</AngLab>
        <Letters t={t} F={f >= a(1, 0.12)} />
      </Stage>
      <Tag x={1000} y={330} start={a(0, 0.3)} color={INK}>5 equal sides</Tag>
      <Tag x={1000} y={430} start={a(0, 0.65)} color={AMB}>5 equal corners</Tag>
      <TexAt x={1000} y={560} tex="AB = BF = FA" start={a(1, 0.12)} size={64} color={GREEN} />
    </Bg>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => {
  const t = FIG_Q;
  return (
    <Bg>
      <QCard scene={scene} marks={false} />
      <ChipRow x={Q_X} y={380} start={0} />
      <Stage>
        <Pent t={t} />
        <TriABF t={t} />
        <Seg a={t('C')} b={t('F')} color={VIO} w={9} />
        <Ang V={t('C')} P={t('B')} Q={t('F')} r={70} color={AMB} w={11} />
        <AngLab V={t('C')} P={t('B')} Q={t('F')} r={125} color={AMB} size={60}>?</AngLab>
        <Letters t={t} />
      </Stage>
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '1360px 700px' }}>
        <Countdown scene={scene} seconds={5} x={1360} y={700} tick={TICK} />
      </div>
    </Bg>
  );
};

// ---------- Solution 1 shared figure (corner B at (880, 770)) ----------
const T1 = mkB(880, 770, 3.8);

const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t = T1;
  const [A, B, C, D, E] = ['A', 'B', 'C', 'D', 'E'].map((n) => t(n));
  const tris: { pts: Pt[]; c: string; cen: Pt }[] = [
    { pts: [A, B, C], c: 'rgba(12,194,129,0.22)', cen: cen3(A, B, C) },
    { pts: [A, C, D], c: 'rgba(123,97,255,0.2)', cen: cen3(A, C, D) },
    { pts: [A, D, E], c: 'rgba(245,159,10,0.24)', cen: cen3(A, D, E) },
  ];
  const corners = ['A', 'B', 'C', 'D', 'E'];
  const nxt = (n: string) => corners[(corners.indexOf(n) + 1) % 5];
  const prv = (n: string) => corners[(corners.indexOf(n) + 4) % 5];
  const dim = 0.35;
  const l4 = ease(f, a(3, 0.5), 12);
  return (
    <Bg>
      <Stage>
        {tris.map((q, i) => (
          <path key={i} d={`M${q.pts.map((p) => p.join(' ')).join(' L')} Z`} fill={q.c} opacity={ease(f, a(1, 0.3 + i * 0.18), 10)} />
        ))}
        <Pent t={t} fill={false} />
        <TriABF t={t} o={dim} />
        <Seg a={A} b={C} color={INK} w={7} p={ease(f, a(1, 0.2), 14)} />
        <Seg a={A} b={D} color={INK} w={7} p={ease(f, a(1, 0.4), 14)} />
        {/* L1: the unknown corner at B */}
        <Ang V={B} P={A} Q={C} r={80} color={AMB} w={12} p={ease(f, a(0, 0.35), 14)} o={1 - l4 * 0} />
        <AngLab V={B} P={A} Q={C} r={150} color={AMB} size={64} o={vis(f, a(0, 0.4), a(3, 0.52))}>?</AngLab>
        {/* L3: 180 on each triangle */}
        {tris.map((q, i) => (
          <Lab key={i} x={q.cen[0]} y={q.cen[1]} size={50} color={INK} o={vis(f, a(2, 0.12 + i * 0.12), a(2, 0.55 + i * 0.1))}>
            180°
          </Lab>
        ))}
        {/* L4: five equal corners, 108 at B */}
        {corners.map((n, i) => (
          <Ang key={n} V={t(n)} P={t(prv(n))} Q={t(nxt(n))} r={50} color={AMB} w={9} p={ease(f, a(3, 0.3 + i * 0.05), 10)} o={n === 'B' ? 0 : 1} />
        ))}
        <AngLab V={B} P={A} Q={C} r={150} color={AMB} size={56} o={l4}>108°</AngLab>
        <Letters t={t} F={false} />
      </Stage>
      <Tag x={1110} y={170} start={a(1, 0.3)} color={INK}>2 diagonals</Tag>
      <Tag x={1110} y={260} start={a(1, 0.55)} color={VIO}>3 triangles</Tag>
      <TexAt x={1110} y={410} tex="3 \times 180^\circ = 540^\circ" start={a(2, 0.35)} size={66} />
      <TexAt x={1110} y={540} tex="540^\circ \div 5 = 108^\circ" start={a(3, 0.25)} size={66} color={OK} />
    </Bg>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t = T1;
  const [A, B, C, F] = ['A', 'B', 'C', 'F'].map((n) => t(n));
  const l4 = scene.lines.length > 3;
  void l4;
  const fade1 = ease(f, a(0, 0.55), 10);
  const swing = ease(f, a(3, 0.3), 26);
  const arrowEnd = lerpP([B[0] + 80, B[1] - 110], [C[0] - 40, C[1] + 60], swing);
  return (
    <Bg>
      <Stage>
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
          </marker>
        </defs>
        <Pent t={t} />
        <TriABF t={t} o={ease(f, 0, 10)} />
        <Seg a={B} b={F} color={GREEN} w={9} />
        <Seg a={C} b={F} color={VIO} w={8} p={ease(f, a(2, 0.2), 14)} />
        <Poly pts={[F, B, C]} color={VIO} width={0.01} fill={VIO} fillOpacity={0.14} progress={ease(f, a(2, 0.2), 14)} opacity={0.01} />
        {/* L1: whole corner, then split */}
        <Ang V={B} P={A} Q={C} r={80} color={AMB} w={12} o={1 - fade1} />
        <AngLab V={B} P={A} Q={C} r={150} color={AMB} size={60} o={vis(f, 0, a(0, 0.5)) * (1 - fade1)}>108°</AngLab>
        <Ang V={B} P={A} Q={F} r={80} color={GREEN} w={12} o={fade1} />
        <Ang V={B} P={F} Q={C} r={80} color={VIO} w={12} o={fade1} />
        {/* L2 */}
        <AngLab V={B} P={A} Q={F} r={165} color={GREEN} size={56} o={vis(f, a(1, 0.45))}>60°</AngLab>
        {/* L3 */}
        <AngLab V={B} P={F} Q={C} r={185} color={f >= a(3, 0.05) ? VIO : VIO} size={58} s={pulse(f, a(3, 0.02)) * pulse(f, a(2, 0.7))} o={vis(f, a(2, 0.65))}>48°</AngLab>
        {/* L4: the asked angle is at C */}
        <Ang V={C} P={B} Q={F} r={70} color={AMB} w={12} p={ease(f, a(3, 0.25), 14)} o={1} />
        <AngLab V={C} P={B} Q={F} r={125} color={AMB} size={64} o={vis(f, a(3, 0.3))} s={pulse(f, a(3, 0.65))}>?</AngLab>
        <path
          d={`M${B[0] + 80} ${B[1] - 110} Q${(B[0] + C[0]) / 2 + 150} ${(B[1] + C[1]) / 2 - 20} ${arrowEnd[0]} ${arrowEnd[1]}`}
          fill="none"
          stroke={INK}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray="14 14"
          markerEnd="url(#ah)"
          opacity={vis(f, a(3, 0.25))}
        />
        <Letters t={t} />
      </Stage>
      <TexAt x={1110} y={250} tex="108^\circ - 60^\circ = 48^\circ" start={a(2, 0.45)} size={66} color={VIO} />
      <Tag x={1110} y={400} start={a(3, 0.05)} color={VIO}>angle at B</Tag>
      <Tag x={1110} y={500} start={a(3, 0.45)} color={AMB}>asked: angle at C</Tag>
    </Bg>
  );
};

const Iso: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t = T1;
  const [A, B, C, F] = ['A', 'B', 'C', 'F'].map((n) => t(n));
  const reveal = a(4, 0.7);
  const rev = ease(f, reveal, 10);
  const share = vis(f, a(3, 0.35), a(4, 0.1));
  return (
    <Bg>
      <Stage>
        <Poly pts={[F, B, C]} color={VIO} width={0.01} fill={VIO} fillOpacity={0.26} progress={ease(f, a(2, 0.15), 16)} opacity={0.01} />
        <Pent t={t} />
        <TriABF t={t} o={0.55} />
        <Seg a={C} b={F} color={VIO} w={9} />
        <Seg a={B} b={F} color={VIO} w={11} o={vis(f, a(0, 0.1))} />
        <Ticks a={A} b={B} color={GREEN} o={vis(f, a(0, 0.35))} />
        <Ticks a={B} b={F} color={GREEN} o={vis(f, a(0, 0.35))} />
        <Ticks a={B} b={C} color={GREEN} o={vis(f, a(1, 0.4))} />
        <Seg a={B} b={C} color={VIO} w={11} o={vis(f, a(1, 0.45))} />
        {/* L3 base angles (at C and at F), L4 share, L5 reveal */}
        <Ang V={C} P={B} Q={F} r={70} color={AMB} w={12} p={ease(f, a(2, 0.55), 14)} />
        <Ang V={F} P={B} Q={C} r={70} color={AMB} w={12} p={ease(f, a(2, 0.55), 14)} />
        <AngLab V={C} P={B} Q={F} r={128} color={AMB} size={64} o={vis(f, a(2, 0.6), reveal)}>?</AngLab>
        <AngLab V={C} P={B} Q={F} r={128} color={OK} size={58} o={rev} s={1 + 0.2 * Math.max(0, 1 - Math.abs(f - reveal - 8) / 10)}>66°</AngLab>
        <Lab x={(F[0] + C[0]) / 2 - 10} y={(F[1] + C[1]) / 2 + 135} size={44} color={AMB} o={share}>share 132°</Lab>
        <Letters t={t} />
      </Stage>
      <TexAt x={1110} y={150} tex="BF = AB" start={a(0, 0.3)} size={62} color={GREEN} />
      <TexAt x={1110} y={235} tex="AB = BC" start={a(1, 0.35)} size={62} color={GREEN} />
      <TexAt x={1110} y={320} tex="BF = BC" start={a(1, 0.65)} size={62} color={VIO} box={VIO} />
      <TexAt x={1110} y={470} tex="180^\circ - 48^\circ = 132^\circ" start={a(3, 0.25)} size={64} />
      <TexAt x={1110} y={575} tex="132^\circ \div 2 = 66^\circ" start={a(4, 0.1)} size={64} color={OK} />
      <ChipRow x={1110} y={740} start={a(4, 0.1)} size={40} lit={3} litAt={a(4, 0.88)} />
      <Confetti x={1700} y={420} start={a(4, 0.9)} seed={7} />
      <Badge x={1700} y={420} value="66°" start={a(4, 0.9)} />
    </Bg>
  );
};

// ---------- Solution 2: the hidden circle (B at (780, 590), k = 2.6) ----------
const K2 = 2.45;
const T2 = mkB(780, 570, K2);
const CircleFig: React.FC<{ f: number; scene: Scene; p?: number; o?: number }> = ({ p = 1, o = 1 }) => {
  const B = T2('B');
  const r = 100 * K2;
  const circ = 2 * Math.PI * r;
  return <circle cx={B[0]} cy={B[1]} r={r} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray={circ} strokeDashoffset={circ * (1 - p)} opacity={o} transform={`rotate(-90 ${B[0]} ${B[1]})`} />;
};

const Circle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t = T2;
  const [A, B, C, F] = ['A', 'B', 'C', 'F'].map((n) => t(n));
  const fl = (s: number, e: number) => vis(f, s, e);
  const l3 = a(2, 0.35);
  const l5 = a(4, 0.45);
  // generic rule diagram (centre O, points P and Q, corner R)
  const O: Pt = [1290, 435];
  const rr = 95;
  const P: Pt = [O[0] - rr * Math.sin(1.0), O[1] + rr * Math.cos(1.0)];
  const Q: Pt = [O[0] + rr * Math.sin(1.0), O[1] + rr * Math.cos(1.0)];
  const R: Pt = [O[0], O[1] - rr];
  return (
    <Bg>
      <Card x={1120} y={140} w={740} start={l3 - 4} style={{ fontSize: 44, fontWeight: 700, padding: '20px 30px 0', height: 470 }}>
        Corner on the circle = half the center angle
      </Card>
      <Stage>
        <Pent t={t} o={0.9} />
        <TriABF t={t} o={f < a(4, 0.05) ? 0.4 : 1} />
        <Seg a={C} b={F} color={VIO} w={8} o={f < a(4, 0.3) ? 0.5 : 1} />
        <CircleFig f={f} scene={scene} p={ease(f, a(1, 0.1), 40)} o={f < a(4, 0.05) ? 1 : 1} />
        <Seg a={B} b={A} color={GREEN} w={10} o={fl(a(0, 0.3), a(0, 0.78))} />
        <Seg a={B} b={F} color={GREEN} w={10} o={fl(a(0, 0.5), a(0, 0.9))} />
        <Seg a={B} b={C} color={GREEN} w={10} o={fl(a(0, 0.7), a(1, 0.0))} />
        <Ticks a={B} b={A} n={2} color={GREEN} o={fl(a(0, 0.35), a(1, 0.5))} />
        <Ticks a={B} b={F} n={2} color={GREEN} o={fl(a(0, 0.55), a(1, 0.5))} />
        <Ticks a={B} b={C} n={2} color={GREEN} o={fl(a(0, 0.75), a(1, 0.5))} />
        <Dot at={B} color={VIO} r={16} o={vis(f, a(1, 0.3))} />
        {/* L4: the short arc from A to F, and C on the other part */}
        <Ang V={B} P={A} Q={F} r={100 * K2} color={AMB} w={22} o={vis(f, a(3, 0.05), a(4, 0.0)) * 0.9} />
        <Dot at={C} color={OK} r={17} o={vis(f, a(3, 0.5))} />
        <Dot at={A} color={AMB} r={15} o={vis(f, a(3, 0.05))} />
        <Dot at={F} color={AMB} r={15} o={vis(f, a(3, 0.05))} />
        {/* L5: centre angle and the corner at C */}
        <Ang V={B} P={A} Q={F} r={70} color={GREEN} w={12} p={ease(f, l5, 14)} />
        <AngLab V={B} P={A} Q={F} r={125} color={GREEN} size={54} o={vis(f, l5 + 4)}>60°</AngLab>
        <Seg a={C} b={A} color={INK} w={7} p={ease(f, l5 + 20, 14)} />
        <Ang V={C} P={A} Q={F} r={80} color={AMB} w={12} p={ease(f, l5 + 26, 14)} />
        <AngLab V={C} P={A} Q={F} r={105} color={AMB} size={50} o={vis(f, l5 + 34)}>30°</AngLab>
        <Letters t={t} />
        {/* the rule's tiny picture */}
        <g opacity={vis(f, l3)}>
          <circle cx={O[0]} cy={O[1]} r={rr} fill="none" stroke={VIO} strokeWidth={5} />
          <line x1={O[0]} y1={O[1]} x2={P[0]} y2={P[1]} stroke={GREEN} strokeWidth={6} />
          <line x1={O[0]} y1={O[1]} x2={Q[0]} y2={Q[1]} stroke={GREEN} strokeWidth={6} />
          <line x1={R[0]} y1={R[1]} x2={P[0]} y2={P[1]} stroke={AMB} strokeWidth={6} />
          <line x1={R[0]} y1={R[1]} x2={Q[0]} y2={Q[1]} stroke={AMB} strokeWidth={6} />
          <circle cx={O[0]} cy={O[1]} r={9} fill={VIO} />
        </g>
        <Lab x={O[0]} y={O[1] + rr + 34} size={36} color={GREEN} o={vis(f, l3)}>big center angle</Lab>
        <Lab x={R[0]} y={R[1] - 34} size={36} color={AMB} o={vis(f, l3)}>half</Lab>
      </Stage>
      <Tag x={1120} y={200} start={a(0, 0.3)} end={a(2, 0.3)} color={GREEN} size={46}>each: 1 side</Tag>
      <Tag x={1120} y={640} start={a(3, 0.5)} color={OK} size={42}>C is not on the short arc</Tag>
      <TexAt x={1120} y={725} tex="60^\circ \div 2 = 30^\circ" start={a(4, 0.6)} size={64} color={OK} />
    </Bg>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t = T1;
  const [A, B, C, F] = ['A', 'B', 'C', 'F'].map((n) => t(n));
  return (
    <Bg>
      <Stage>
        <Poly pts={[A, B, C]} color={INK} width={0.01} fill={GREEN} fillOpacity={0.14} progress={ease(f, a(0, 0.15), 14)} opacity={0.01} />
        <Pent t={t} o={0.9} />
        <Seg a={A} b={C} color={INK} w={9} p={ease(f, a(0, 0.2), 16)} />
        <Seg a={C} b={F} color={VIO} w={8} p={ease(f, a(2, 0.05), 10)} o={0.9} />
        <Ticks a={B} b={A} n={2} color={GREEN} o={vis(f, a(0, 0.4))} />
        <Ticks a={B} b={C} n={2} color={GREEN} o={vis(f, a(0, 0.4))} />
        <Ang V={B} P={A} Q={C} r={80} color={AMB} w={12} p={ease(f, a(0, 0.65), 14)} />
        <AngLab V={B} P={A} Q={C} r={150} color={AMB} size={56} o={vis(f, a(0, 0.7))}>108°</AngLab>
        <Ang V={C} P={B} Q={A} r={85} color={GREEN} w={12} p={ease(f, a(1, 0.65), 12)} />
        <AngLab V={C} P={B} Q={A} r={195} color={GREEN} size={50} o={vis(f, a(1, 0.75))}>36°</AngLab>
        <Ang V={C} P={A} Q={F} r={85} color={AMB} w={12} p={ease(f, a(2, 0.3), 14)} />
        <AngLab V={C} P={A} Q={F} r={215} color={AMB} size={50} o={vis(f, a(2, 0.35))}>30°</AngLab>
        <Letters t={t} />
      </Stage>
      <TexAt x={1110} y={170} tex="180^\circ - 108^\circ = 72^\circ" start={a(1, 0.12)} size={62} />
      <TexAt x={1110} y={265} tex="72^\circ \div 2 = 36^\circ" start={a(1, 0.45)} size={62} />
      <TexAt x={1110} y={390} tex="36^\circ + 30^\circ = 66^\circ" start={a(2, 0.55)} size={66} color={OK} />
      <div style={{ position: 'absolute', left: 1110, top: 495, display: 'flex', alignItems: 'center', gap: 20, fontSize: 42, fontWeight: 800, color: OK, opacity: vis(f, a(2, 0.7)) }}>
        <svg width={50} height={50} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={OK} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        same as Solution 1
      </div>
      <Card x={1110} y={580} w={750} start={a(4, 0.3)} color={VIO} style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.3 }}>
        Equal distances from one point? Look for a circle!
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const KT = 3.6;
const TT = mk(830, 195, KT);
const TrapChip: React.FC<{ letter: string; value: string; start: number; end?: number }> = ({ letter, value, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: 130, top: 330, width: 250, boxSizing: 'border-box', textAlign: 'center', background: C.card, border: `8px solid ${RED}`, borderRadius: 28, padding: '10px 0', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>Choice {letter}</div>
      <div style={{ fontSize: 104, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{value}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t = TT;
  const [A, B, C, D, F] = ['A', 'B', 'C', 'D', 'F'].map((n) => t(n));
  const bis: Pt = [C[0] + 78 * KT * Math.cos((162 * Math.PI) / 180), C[1] + 78 * KT * Math.sin((162 * Math.PI) / 180)];
  const L = (i: number) => a(i, 0);
  const E = (i: number) => a(i + 1, 0);
  const l2on = f >= L(1) && f < L(3);
  void l2on;
  return (
    <Bg>
      <TrapChip letter="A" value="48" start={L(0)} end={E(0)} />
      <TrapChip letter="B" value="54" start={L(1)} end={E(2)} />
      <TrapChip letter="C" value="60" start={L(3)} end={E(3)} />
      <TrapChip letter="E" value="72" start={L(4)} end={E(5)} />
      <Stage>
        <g opacity={1 - vis(f, a(6, 0))}>
        <Pent t={t} o={0.9} />
        <TriABF t={t} o={f >= L(3) && f < L(5) ? 0.3 : f >= L(5) ? 1 : 0.35} w={8} />
        {/* triangle FBC for the C and E cards */}
        <Poly pts={[F, B, C]} color={VIO} width={8} fill={VIO} fillOpacity={0.2} opacity={vis(f, L(3), L(5))} progress={ease(f, L(3), 14)} />
        <Seg a={C} b={F} color={VIO} w={9} o={f >= L(2) ? 1 : 0.55} />
        {/* A: 48 at B, empty arc at C */}
        <Ang V={B} P={F} Q={C} r={80} color={RED} w={12} o={vis(f, L(0), L(3)) } />
        <AngLab V={B} P={F} Q={C} r={190} color={RED} size={56} o={vis(f, a(0, 0.3), a(1, 0))}>48°</AngLab>
        <Ang V={C} P={B} Q={F} r={70} color={AMB} w={11} dash="4 12" o={vis(f, a(0, 0.5), a(1, 0))} />
        <AngLab V={C} P={B} Q={F} r={125} color={AMB} size={56} o={vis(f, a(0, 0.55), a(1, 0))}>?</AngLab>
        {/* B: the false bisector */}
        <Seg a={C} b={bis} color={RED} w={9} dash="16 14" o={vis(f, a(1, 0.35), a(3, 0))} />
        <Ang V={C} P={B} Q={bis} r={62} color={RED} w={10} o={vis(f, a(1, 0.5), a(2, 0.0))} />
        {/* L3: the real arcs at C */}
        <Ang V={C} P={B} Q={F} r={78} color={OK} w={12} o={vis(f, a(2, 0.35), a(3, 0))} />
        <Ang V={C} P={F} Q={D} r={78} color={AMB} w={12} o={vis(f, a(2, 0.5), a(3, 0))} />
        <AngLab V={C} P={B} Q={F} r={130} color={OK} size={50} o={vis(f, a(2, 0.38), a(3, 0))}>66°</AngLab>
        <AngLab V={C} P={F} Q={D} r={125} color={AMB} size={50} o={vis(f, a(2, 0.55), a(3, 0))}>42°</AngLab>
        {/* C card: 60 at all three corners, then the real 48 at B */}
        {[
          { V: B, P: F, Q: C, r: 190 },
          { V: C, P: B, Q: F, r: 110 },
          { V: F, P: B, Q: C, r: 100 },
        ].map((q, i) => (
          <g key={i}>
            <Ang V={q.V} P={q.P} Q={q.Q} r={56} color={RED} w={10} o={vis(f, a(3, 0.3 + i * 0.1), i === 0 ? a(3, 0.68) : a(4, 0))} />
            <AngLab V={q.V} P={q.P} Q={q.Q} r={q.r} color={RED} size={46} o={vis(f, a(3, 0.32 + i * 0.1), i === 0 ? a(3, 0.68) : a(4, 0))}>60°</AngLab>
          </g>
        ))}
        <Ang V={B} P={F} Q={C} r={80} color={VIO} w={12} o={vis(f, a(3, 0.72), a(4, 0))} />
        <AngLab V={B} P={F} Q={C} r={190} color={VIO} size={54} o={vis(f, a(3, 0.74), a(4, 0))}>48°</AngLab>
        {/* E card: the wrong 60 at F */}
        <Ang V={B} P={F} Q={C} r={80} color={VIO} w={12} o={vis(f, a(4, 0.45), a(5, 0))} />
        <AngLab V={B} P={F} Q={C} r={190} color={VIO} size={52} o={vis(f, a(4, 0.5), a(5, 0))}>48°</AngLab>
        <Ang V={F} P={B} Q={C} r={56} color={RED} w={11} o={vis(f, a(4, 0.1), a(5, 0))} />
        <AngLab V={F} P={B} Q={C} r={105} color={RED} size={46} o={vis(f, a(4, 0.15), a(5, 0))}>60°</AngLab>
        {/* L6: the real 60 at F is AFB, BFC is its neighbour */}
        <Ang V={F} P={A} Q={B} r={64} color={GREEN} w={13} o={vis(f, a(5, 0.2))} />
        <AngLab V={F} P={A} Q={B} r={112} color={GREEN} size={50} o={vis(f, a(5, 0.28))}>60°</AngLab>
        <Ang V={F} P={B} Q={C} r={64} color={AMB} w={13} o={vis(f, a(5, 0.62))} />
        <Letters t={t} />
        </g>
      </Stage>
      <TexAt x={1170} y={190} tex="\angle FBC = 48^\circ" start={a(0, 0.3)} end={a(1, 0)} size={64} color={RED} />
      <Tag x={1170} y={310} start={a(0, 0.5)} end={a(1, 0)} color={RED}>wrong corner</Tag>
      <TexAt x={1170} y={190} tex="108^\circ \div 2 = 54^\circ" start={a(1, 0.5)} end={a(2, 0)} size={64} color={RED} />
      <TexAt x={1170} y={190} tex="108^\circ - 66^\circ = 42^\circ" start={a(2, 0.6)} end={a(3, 0)} size={64} />
      <Tag x={1170} y={310} start={a(2, 0.6)} end={a(3, 0)} color={AMB}>CF does not cut it in half</Tag>
      <TexAt x={1170} y={190} tex="\text{top angle} = 48^\circ" start={a(3, 0.74)} end={a(4, 0)} size={62} color={VIO} />
      <TexAt x={1170} y={190} tex="180^\circ - 48^\circ - 60^\circ = 72^\circ" start={a(4, 0.45)} end={a(5, 0)} size={58} color={RED} />
      <Tag x={F[0] + 55} y={F[1] + 55} start={a(5, 0.55)} end={a(6, 0)} color={AMB} size={36}>its neighbor</Tag>
      <Card x={140} y={300} w={1640} start={a(6, 0.2)} color={VIO} style={{ fontSize: 66, fontWeight: 900, textAlign: 'center', lineHeight: 1.3, padding: '40px 40px', background: '#fff' }}>
        Check WHICH corner the question names
        <div style={{ marginTop: 28, fontSize: 60, color: AMB }}>
          <span style={{ borderBottom: `8px solid ${AMB}`, paddingBottom: 4 }}>angle BCF</span> {'→'} corner C
        </div>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VQ = (ox: number, oy: number, k: number) => (n: string): Pt => {
  const p: Record<string, Pt> = { A: [60, 190], B: [160, 190], C: [160, 90], D: [60, 90], E: [110, 103.4] };
  return [ox + (p[n][0] - 60) * k, oy + (p[n][1] - 90) * k];
};
const VOFF: Record<string, Pt> = { A: [-34, 36], B: [34, 36], C: [38, -30], D: [-38, -30], E: [-44, -10] };

const SquareFig: React.FC<{ v: (n: string) => Pt; f: number; showE?: number; cE?: number; children?: React.ReactNode }> = ({ v, showE = 1, children }) => (
  <>
    <Poly pts={['A', 'B', 'C', 'D'].map(v)} color={INK} width={8} fill="#cfd6e6" fillOpacity={0.35} />
    <Poly pts={['A', 'B', 'E'].map(v)} color={GREEN} width={9} fill={GREEN} fillOpacity={0.2} opacity={showE} />
    <Seg a={v('E')} b={v('C')} color={VIO} w={9} o={showE} />
    {children}
    {['A', 'B', 'C', 'D', 'E'].map((n) => (n === 'E' && showE < 0.5 ? null : <Lab key={n} x={v(n)[0] + VOFF[n][0]} y={v(n)[1] + VOFF[n][1]} size={48}>{n}</Lab>))}
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const v = VQ(1230, 260, 4);
  return (
    <Bg>
      <Card x={80} y={160} w={940} start={0} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.32, padding: '26px 38px' }}>
        ABCD is a square. Triangle ABE is equilateral, with E inside the square. What is angle BCE, in degrees?
      </Card>
      <Stage>
        <SquareFig v={v} f={f} showE={ease(f, a(0, 0.5), 16)}>
          <Ang V={v('C')} P={v('B')} Q={v('E')} r={70} color={AMB} w={12} p={ease(f, a(1, 0.2), 14)} />
          <AngLab V={v('C')} P={v('B')} Q={v('E')} r={130} color={AMB} size={64} o={vis(f, a(1, 0.3))}>?</AngLab>
        </SquareFig>
      </Stage>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = VQ(1230, 260, 4);
  return (
    <Bg>
      <Card x={80} y={160} w={940} start={0} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.32, padding: '26px 38px' }}>
        ABCD is a square. Triangle ABE is equilateral, with E inside the square. What is angle BCE, in degrees?
      </Card>
      <Stage>
        <SquareFig v={v} f={f}>
          <Ang V={v('C')} P={v('B')} Q={v('E')} r={70} color={AMB} w={12} />
          <AngLab V={v('C')} P={v('B')} Q={v('E')} r={130} color={AMB} size={64}>?</AngLab>
        </SquareFig>
      </Stage>
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '500px 700px' }}>
        <Countdown scene={scene} seconds={5} x={500} y={700} tick={TICK} />
      </div>
    </Bg>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const v = VQ(330, 270, 4);
  const [B, C, E, A] = ['B', 'C', 'E', 'A'].map(v);
  const reveal = a(2, 0.72);
  const rev = ease(f, reveal, 10);
  return (
    <Bg>
      <Stage>
        <SquareFig v={v} f={f}>
          {/* L1: 90 at B splits into 60 + 30 */}
          <Ang V={B} P={A} Q={C} r={64} color={AMB} w={11} o={vis(f, 0, a(0, 0.45))} />
          <AngLab V={B} P={A} Q={C} r={120} color={AMB} size={50} o={vis(f, a(0, 0.05), a(0, 0.45))}>90°</AngLab>
          <Ang V={B} P={A} Q={E} r={64} color={GREEN} w={11} o={vis(f, a(0, 0.45))} />
          <AngLab V={B} P={A} Q={E} r={125} color={GREEN} size={46} o={vis(f, a(0, 0.5))}>60°</AngLab>
          <Ang V={B} P={E} Q={C} r={64} color={VIO} w={11} o={vis(f, a(0, 0.6))} />
          <Lab x={B[0] + 80} y={B[1] - 95} color={VIO} size={50} o={vis(f, a(0, 0.78))}>30°</Lab>
          {/* L2: three equal sides, EBC violet */}
          <Poly pts={[E, B, C]} color={VIO} width={0.01} fill={VIO} fillOpacity={0.24} progress={ease(f, a(1, 0.3), 14)} opacity={0.01} />
          <Ticks a={B} b={E} color={GREEN} o={vis(f, a(1, 0.15))} />
          <Ticks a={A} b={B} color={GREEN} o={vis(f, a(1, 0.3))} />
          <Ticks a={B} b={C} color={GREEN} o={vis(f, a(1, 0.45))} />
          {/* L3: the asked angle */}
          <Ang V={C} P={B} Q={E} r={70} color={AMB} w={12} o={vis(f, a(1, 0.5))} />
          <AngLab V={C} P={B} Q={E} r={125} color={AMB} size={60} o={vis(f, a(1, 0.55), reveal)}>?</AngLab>
          <AngLab V={C} P={B} Q={E} r={125} color={OK} size={52} o={rev} s={1 + 0.2 * Math.max(0, 1 - Math.abs(f - reveal - 8) / 10)}>75°</AngLab>
        </SquareFig>
      </Stage>
      <TexAt x={1000} y={230} tex="90^\circ - 60^\circ = 30^\circ" start={a(0, 0.62)} size={66} />
      <TexAt x={1000} y={400} tex="180^\circ - 30^\circ = 150^\circ" start={a(2, 0.12)} size={66} />
      <TexAt x={1000} y={520} tex="150^\circ \div 2 = ?" start={a(2, 0.4)} end={reveal} size={66} />
      <TexAt x={1000} y={520} tex="150^\circ \div 2 = 75^\circ" start={reveal} size={66} color={OK} />
      <Confetti x={1560} y={700} start={a(2, 0.9)} seed={11} />
      <Badge x={1560} y={700} value="75°" start={a(2, 0.9)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t = mk(430, 160, 2.4);
  const Fo: Pt = t([110, 190 + (190 - 103.4)]); // triangle ABF flipped below AB
  const A = t('A');
  const B = t('B');
  const C = t('C');
  const flip = ease(f, a(2, 0.08), 20);
  const Fm = lerpP(t('F'), Fo, flip);
  return (
    <Bg>
      <Stage>
        <Pent t={t} />
        <Poly pts={[A, B, Fm]} color={GREEN} width={9} fill={GREEN} fillOpacity={0.2} />
        <Seg a={C} b={Fm} color={VIO} w={8} o={f >= a(2, 0.3) ? 1 : 0} />
        <Ang V={C} P={B} Q={Fm} r={60} color={AMB} w={11} o={vis(f, a(2, 0.35))} />
        <Lab x={C[0] + 55} y={C[1] + 75} color={AMB} size={54} o={vis(f, a(2, 0.4))}>?</Lab>
        <Letters t={t} F={false} />
        <Lab x={Fm[0] + 44} y={Fm[1] + 22} size={46} o={1}>F</Lab>
      </Stage>
      <Card x={960} y={150} w={880} start={a(0, 0.25)} end={a(1, 0)} color={GREEN} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>
        Triangle inside: take 60° out of the polygon's corner
        <div style={{ marginTop: 14 }}>
          <Tex tex="\text{corner} - 60^\circ" size={62} color={GREEN} />
        </div>
      </Card>
      <Card x={960} y={150} w={880} start={a(1, 0.2)} end={a(2, 0)} color={VIO} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>
        Two equal sides: the base angles share what's left of 180° after the top angle
      </Card>
      <Card x={960} y={150} w={880} start={a(2, 0.2)} color={GREEN} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>
        Flipped outside: add the 60°
        <div style={{ marginTop: 14 }}>
          <Tex tex="\text{corner} + 60^\circ" size={62} color={GREEN} />
        </div>
      </Card>
      <SignOff start={a(2, 0.64)} text="Happy angle hunting!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-corner': Corner,
  'sol1-split': Split,
  'sol1-iso': Iso,
  'sol2-circle': Circle,
  'sol2-add': Add,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: "Think It's 48°?" with the red trap arc at B and the "?" arc at C ----------
export const Thumb: React.FC = () => {
  const t = mk(345, 55, 3.4);
  const [A, B, C, F] = ['A', 'B', 'C', 'F'].map((n) => t(n));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Think', "it's", <span key="h" style={{ color: RED }}>48°?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <Pent t={t} w={10} />
        <TriABF t={t} w={11} />
        <Seg a={C} b={F} color={VIO} w={12} />
        <Ang V={B} P={F} Q={C} r={80} color={RED} w={15} />
        <AngLab V={B} P={F} Q={C} r={160} color={RED} size={70}>48°</AngLab>
        <Ang V={C} P={B} Q={F} r={60} color={AMB} w={14} />
        <AngLab V={C} P={B} Q={F} r={115} color={AMB} size={72}>?</AngLab>
        <Letters t={t} size={50} />
        <Dot at={A} color={GREEN} r={0} />
      </svg>
    </ThumbFrame>
  );
};
void clamp;
