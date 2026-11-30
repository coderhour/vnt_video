import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-thirty-degree-slice';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;
const R3 = T`\sqrt3`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 58, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 50, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

// ---------- geometry ----------
type Pt = [number, number];
const RAD = Math.PI / 180;
/** Square of side S, A bottom-left at (ax, ay). m = 0: the 30 degree angles drawn at 37 degrees (off-scale); m = 1: true 30 degrees. */
const geo = (ax: number, ay: number, S: number, m = 1) => {
  const th = 37 - 7 * m;
  const t = Math.tan(th * RAD);
  const A: Pt = [ax, ay], B: Pt = [ax + S, ay], C: Pt = [ax + S, ay - S], D: Pt = [ax, ay - S];
  const E: Pt = [ax + S, ay - S * t], F: Pt = [ax + S * t, ay - S];
  // foot of the height from F on AE
  const u: Pt = [Math.cos(th * RAD), -Math.sin(th * RAD)];
  const af = (F[0] - A[0]) * u[0] + (F[1] - A[1]) * u[1];
  const H: Pt = [A[0] + af * u[0], A[1] + af * u[1]];
  return { S, th, A, B, C, D, E, F, H };
};
type Geo = ReturnType<typeof geo>;
const pol = (c: Pt, r: number, deg: number): Pt => [c[0] + r * Math.cos(deg * RAD), c[1] - r * Math.sin(deg * RAD)];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const poly = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ');
const HALO: React.CSSProperties = { paintOrder: 'stroke', stroke: '#f6f7fb', strokeWidth: 10, strokeLinejoin: 'round' };

/** SVG text with a halo; shows from `start` to `end`. */
const Tx: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; a?: 'start' | 'middle' | 'end'; weight?: number; children: React.ReactNode }> = ({
  x, y, start = -20, end = INF, size = 48, color = INK, a = 'middle', weight = 900, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y + size * 0.35} fontSize={size} fontWeight={weight} fill={color} textAnchor={a} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} style={HALO}>{children}</text>;
};

const Seg: React.FC<{ p: Pt; q: Pt; color: string; w?: number; start?: number; end?: number; dash?: boolean; op?: number; dur?: number }> = ({ p, q, color, w = 7, start = 0, end = INF, dash = false, op = 1, dur = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = ease(f, start, dur);
  const e = lerp(p, q, k);
  return <line x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '16 12' : undefined} opacity={op * (1 - ease(f, end - 7, 7))} />;
};

const Shade: React.FC<{ pts: Pt[]; color: string; a?: number; start?: number; end?: number; stroke?: boolean }> = ({ pts, color, a = 0.22, start = 0, end = INF, stroke = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  return <polygon points={poly(pts)} fill={color} fillOpacity={a * o} stroke={stroke ? color : 'none'} strokeWidth={stroke ? 6 : 0} strokeOpacity={o} strokeLinejoin="round" />;
};

/** Glow: a fat translucent line under a segment, pulsing once. */
const Glow: React.FC<{ p: Pt; q: Pt; color: string; start: number; len?: number }> = ({ p, q, color, start, len = 56 }) => {
  const f = useCurrentFrame();
  const k = (f - start) / len;
  if (k < 0 || k > 1) return null;
  return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={26} strokeLinecap="round" opacity={0.45 * Math.sin(Math.PI * k)} />;
};

const Dot: React.FC<{ p: Pt; color: string; start: number; end?: number; r?: number }> = ({ p, color, start, end = INF, r = 15 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.2, pop(f, start))} fill={color} stroke="#fff" strokeWidth={4} />;
};

/** An angle arc at `c` from a0 to a1 degrees (counter-clockwise), with an optional label placed on its bisector. */
const Ang: React.FC<{ c: Pt; r: number; a0: number; a1: number; color: string; start: number; end?: number; label?: React.ReactNode; labelR?: number; labelStart?: number; size?: number }> = ({
  c, r, a0, a1, color, start, end = INF, label, labelR, labelStart, size = 48,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p0 = pol(c, r, a0), p1 = pol(c, r, a1);
  const k = ease(f, start, 14);
  const mid = (a0 + a1) / 2;
  const lp = pol(c, labelR ?? r * 1.9, mid);
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 0 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      {label !== undefined && <Tx x={lp[0]} y={lp[1]} start={labelStart ?? start} color={color} size={size}>{label}</Tx>}
    </g>
  );
};

/** Right-angle mark at `v`, between directions d1 and d2 (degrees). */
const RightMark: React.FC<{ v: Pt; d1: number; d2: number; s?: number; color?: string; start: number; end?: number }> = ({ v, d1, d2, s = 30, color = INK, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = pol(v, s, d1), b = pol(v, s, d2), c = pol(a, s, d2);
  return <polyline points={poly([a, c, b])} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="miter" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};

/** The square, AE, AF, the shaded triangle, the letters A–F and the side label under AB. */
const Base: React.FC<{ g: Geo; tri?: number; triColor?: string; side?: string | null; lines?: boolean; letters?: boolean; sq?: number; stroke?: boolean }> = ({ g, tri = 1, triColor = GRN, side = '6', lines = true, letters = true, sq = 1, stroke = false }) => {
  const { A, B, C, D, E, F } = g;
  return (
    <>
      <polygon points={poly([A, E, F])} fill={triColor} fillOpacity={0.25 * tri} stroke={stroke ? triColor : 'none'} strokeWidth={8} strokeLinejoin="round" />
      <polygon points={poly([A, B, C, D])} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={sq} />
      {lines && <polyline points={poly([E, A, F])} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />}
      {letters && (
        <>
          <Tx x={A[0] - 36} y={A[1] + 40}>A</Tx>
          <Tx x={B[0] + 36} y={B[1] + 40}>B</Tx>
          <Tx x={C[0] + 38} y={C[1] - 30}>C</Tx>
          <Tx x={D[0] - 36} y={D[1] - 30}>D</Tx>
          <Tx x={E[0] + 40} y={E[1]}>E</Tx>
          <Tx x={F[0]} y={F[1] - 40}>F</Tx>
        </>
      )}
      {side && <Tx x={(A[0] + B[0]) / 2} y={A[1] + 52}>{side}</Tx>}
    </>
  );
};

/** The two 30° arcs at A (BAE, DAF). Pre-pause they sit on a 37° drawing. */
const Arcs30: React.FC<{ g: Geo; start: number; color?: string; end?: number; lab?: boolean; rk?: number }> = ({ g, start, color = VIO, end = INF, lab = true, rk = 1 }) => {
  const r = g.S * 0.2 * rk;
  const lr = Math.max(g.S * 0.4, 175);
  const lrU = g.th === 30 ? g.S * 0.5 : lr;
  return (
    <>
      <Ang c={g.A} r={r} a0={0} a1={g.th} color={color} start={start} end={end} label={lab ? '30°' : undefined} labelR={lr} />
      <Ang c={g.A} r={r} a0={90 - g.th} a1={90} color={color} start={start} end={end} label={lab ? '30°' : undefined} labelR={lrU} />
    </>
  );
};

// ---------- question card, choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Square {t('ABCD')} has {mk(m1, <>side length {t('6')}</>)}. {mk(m2, <>Point {t('E')} is on {t('BC')} and point {t('F')} is on {t('CD')}</>)}, with {mk(m3, t(T`\angle BAE = \angle DAF = 30^\circ`))}. What is the {mk(m4, <>area of triangle {t('AEF')}</>)}?
    </div>
  );
};
const CHOICES = [6, 12, 18, 24, 48];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; greenAt?: number; end?: number }> = ({ x, y, start = 0, pulses = [], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 48, opacity: 0.55, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const RX = 740; // left edge of the working rows
const pulseK = (f: number, start: number, len = 40) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / len)));
const cen = (...p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(660, 740, 520, 0);
  const tPulse = wf(scene, 0, 'area');
  const tri = 1 + 1.2 * pulseK(f, tPulse - 6, 44);
  const c = cen(g.A, g.E, g.F);
  return (
    <>
      <Stage>
        <Base g={g} tri={tri} />
        <Arcs30 g={g} start={-20} />
        <Tx x={c[0] + 40} y={c[1]} size={110} color={GRN} start={tPulse - 4}>?</Tx>
      </Stage>
      <Chip x={1500} y={430} center start={wf(scene, 0, 'guess')} color={VIO} size={60}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const QFIG = { x: 1180, y: 740, S: 440 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = geo(660 + (QFIG.x - 660) * k, 740 + (QFIG.y - 740) * k, 520 + (QFIG.S - 520) * k, 0);
  const pulses = [wf(scene, 3, 'six'), wf(scene, 3, 'twelve'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'twenty-four'), wf(scene, 3, 'forty-eight')];
  const tA = wf(scene, 2, 'angle');
  const tT = wf(scene, 2, 'area');
  const tri = 1 + 1.2 * pulseK(f, tT, 44);
  return (
    <>
      <QCard w={860} sz={48} m1={wf(scene, 1, 'side length')} m2={wf(scene, 1, 'point')} m3={tA} m4={tT} />
      <ChoiceRow x={60} y={560} pulses={pulses} />
      <Stage>
        <Base g={g} tri={tri} />
        <Arcs30 g={g} start={-20} />
        <Arcs30 g={g} start={tA} end={tA + 50} color={AMB} lab={false} rk={1.3} />
        <Dot p={g.E} color={VIO} start={wf(scene, 1, 'point e', 1)} />
        <Dot p={g.F} color={VIO} start={wf(scene, 1, 'point f', 1)} />
      </Stage>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = geo(QFIG.x, QFIG.y, QFIG.S, 0);
  const tAE = wf(scene, 0, 'two lines');
  const tAF = tAE + 56;
  const f = useCurrentFrame();
  const tri = 1 + 1.2 * pulseK(f, wf(scene, 1, 'shaded triangle'), 44);
  return (
    <>
      <QCard w={860} sz={48} />
      <ChoiceRow x={60} y={560} />
      <Stage>
        <Base g={g} tri={tri} />
        <Arcs30 g={g} start={-20} />
        <Glow p={g.A} q={g.E} color={GRN} start={tAE} />
        <Glow p={g.A} q={g.F} color={GRN} start={tAF} />
        <Ang c={g.A} r={g.S * 0.26} a0={0} a1={g.th} color={AMB} start={tAE} end={tAE + 50} />
        <Ang c={g.A} r={g.S * 0.26} a0={90 - g.th} a1={90} color={AMB} start={tAF} end={tAF + 50} />
        <Dot p={g.E} color={VIO} start={wf(scene, 1, 'stop')} />
        <Dot p={g.F} color={VIO} start={wf(scene, 1, 'stop') + 14} />
      </Stage>
      <Chip x={1700} y={150} center start={wf(scene, 1, 'area')} color={GRN} size={56}>Area = ?</Chip>
    </>
  );
};

// ---------- try1 / try2 ----------
const Pause: SceneComponent = ({ scene }) => {
  const g = geo(990, 740, 340, 0);
  return (
    <>
      <QCard w={860} sz={48} />
      <ChoiceRow x={60} y={560} />
      <Stage>
        <Base g={g} />
        <Arcs30 g={g} start={-20} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1650} y={450} tick={TICK} />
    </>
  );
};

// ---------- solution 1: plan ----------
const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 10, 26);
  const g = geo(130, 770, 440, m);
  const tC = [wf(scene, 0, 'minus'), wf(scene, 0, 'right'), wf(scene, 0, 'around')];
  return (
    <>
      <Stage>
        <Shade pts={[g.A, g.B, g.E]} color={VIO} a={0.3} start={tC[0]} />
        <Shade pts={[g.A, g.D, g.F]} color={VIO} a={0.3} start={tC[1]} />
        <Shade pts={[g.E, g.C, g.F]} color={AMB} a={0.35} start={tC[2]} />
        <Base g={g} />
        <Arcs30 g={g} start={-20} />
      </Stage>
      <Label x={350} y={215} start={8} end={at(scene, 0) + 100} size={48} color={MUTED}>drawn to scale</Label>
      <EqSplit x={RX} y={250} parts={[[T`AEF`, wf(scene, 0, 'shaded triangle')], [T`= \text{square}`, wf(scene, 0, 'whole square')], [T`- ${vc('ABE')}`, tC[0]], [T`- ${vc('ADF')}`, tC[1]], [T`- ${ac('ECF')}`, tC[2]]]} />
      <EqSplit x={RX} y={400} parts={[[T`6 \times 6 =`, wf(scene, 1, 'six times six')], [T`36`, wf(scene, 1, 'thirty-six')]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: the 30-60-90 legs ----------
const Flip: React.FC<{ g: Geo; start: number; dur?: number }> = ({ g, start, dur = 36 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const tf = (P: Pt): Pt => {
    const x = P[0] - g.A[0], y = g.A[1] - P[1]; // math coordinates, A at the origin
    const u = (x + y) / Math.SQRT2, v = ((x - y) / Math.SQRT2) * Math.cos(Math.PI * p);
    return [g.A[0] + (u + v) / Math.SQRT2, g.A[1] - (u - v) / Math.SQRT2];
  };
  return <polygon points={poly([g.A, g.B, g.E].map(tf))} fill={VIO} fillOpacity={0.3} stroke={VIO} strokeWidth={5} strokeLinejoin="round" />;
};

const Legs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(130, 770, 440, 1);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5);
  const tRight = wf(scene, 0, 'right angle');
  const t30 = wf(scene, 0, 'thirty degrees');
  const t60 = wf(scene, 0, 'thirty-sixty-ninety') + 8;
  // the equilateral triangle, side 2 (300 px), split by its altitude
  const P: Pt = [1590, 440], Lb: Pt = [1440, 700], Rb: Pt = [1740, 700], Mb: Pt = [1590, 700];
  const e = wf(scene, 1, 'equilateral');
  const eEnd = L4;
  const bmid = mid(g.B, g.E);
  return (
    <>
      <Stage>
        <Shade pts={[g.A, g.B, g.E]} color={VIO} a={0.3} start={0} />
        <Base g={g} tri={0.25} side="6" />
        <RightMark v={g.B} d1={180} d2={90} start={tRight} color={VIO} />
        <Ang c={g.A} r={g.S * 0.2} a0={0} a1={30} color={VIO} start={t30} label="30°" labelR={200} />
        <Ang c={g.E} r={g.S * 0.15} a0={210} a1={270} color={VIO} start={t60} label="60°" labelR={150} />
        <Tx x={g.B[0] - 105} y={g.B[1] - 52} start={wf(scene, 0, 'thirty-sixty-ninety') + 22} color={VIO}>90°</Tx>
        {/* side picture */}
        <g opacity={ease(f, e, 12) * (1 - ease(f, eEnd - 7, 7))}>
          <polygon points={poly([Lb, Rb, P])} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={0.5} />
          <polygon points={poly([Lb, Mb, P])} fill={VIO} fillOpacity={0.3} stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
          <Tx x={Lb[0] - 40} y={(Lb[1] + P[1]) / 2 - 10} start={wf(scene, 2, 'is two')} color={VIO}>2</Tx>
          <Tx x={(Lb[0] + Mb[0]) / 2} y={Lb[1] + 50} start={wf(scene, 2, 'is one')} color={VIO}>1</Tx>
          <Tx x={Mb[0] + 78} y={(Mb[1] + P[1]) / 2} start={wf(scene, 3, 'root three')} color={GRN}>{'√3'}</Tx>
        </g>
        <g opacity={1 - ease(f, L5 - 7, 7)}>
          <Tx x={g.B[0] + 100} y={bmid[1]} start={wf(scene, 4, 'two root three')} color={VIO}>{'2√3'}</Tx>
        </g>
        <Flip g={g} start={L5 + 12} />
        <Tx x={(g.D[0] + g.F[0]) / 2} y={g.D[1] - 50} start={wf(scene, 5, 'two root three')} color={VIO}>{'2√3'}</Tx>
      </Stage>
      <Chip x={RX} y={200} start={wf(scene, 0, 'thirty-sixty-ninety')} end={L2} color={VIO} size={56}>30-60-90</Chip>
      {/* L2 */}
      <EqSplit x={RX} y={200} end={L4} parts={[[T`\text{longest} =`, wf(scene, 1, 'twice')], [T`2 \times \text{short}`, wf(scene, 1, 'twice')]]} />
      {/* L3 */}
      <EqSplit x={RX} y={320} end={L4} parts={[[T`2^2 - 1^2 =`, wf(scene, 2, 'two squared')], [T`3`, wf(scene, 2, 'is three')]]} />
      <EqSplit x={RX} y={440} end={L4} parts={[[T`\text{long} =`, wf(scene, 3, 'long leg')], [T`\sqrt3 \times \text{short}`, wf(scene, 3, 'root three', 0, 0, 1)]]} />
      {/* L4 */}
      <EqSplit x={820} y={150} start={L4} parts={[[T`BE = \dfrac{6}{\sqrt3}`, wf(scene, 4, 'six over root three')]]} />
      <EqSplit x={820} y={310} parts={[[T`= \dfrac{6\sqrt3}{3}`, wf(scene, 4, 'six over root three') + 22]]} />
      <EqSplit x={820} y={470} parts={[[T`= 2\sqrt3`, wf(scene, 4, 'two root three')]]} lastColor={VIO} />
    </>
  );
};

// ---------- solution 1: the three corners ----------
const Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(130, 770, 440, 1);
  const L4 = at(scene, 3);
  const bx = g.C[0] + 80;
  const tBrace = wf(scene, 2, 'legs of six', 2);
  const tSplit = wf(scene, 2, 'two root three');
  const cLab = (start: number) => start;
  void cLab;
  return (
    <>
      <Stage>
        <Shade pts={[g.A, g.B, g.E]} color={VIO} a={0.25} start={0} />
        <Shade pts={[g.A, g.D, g.F]} color={VIO} a={0.25} start={0} />
        <Shade pts={[g.E, g.C, g.F]} color={AMB} a={0.3} start={wf(scene, 2, 'last corner')} />
        <Base g={g} tri={0.2} />
        <Tx x={g.B[0] + 100} y={mid(g.B, g.E)[1]} start={0} end={wf(scene, 2, 'last corner')} color={VIO}>{'2√3'}</Tx>
        {/* L3: brace BC = 6 split into BE and EC */}
        <g opacity={1 - ease(f, L4 - 7, 7)}>
          <Seg p={g.B} q={g.C} color={MUTED} w={8} start={tBrace} />
          <Seg p={g.B} q={g.E} color={VIO} w={8} start={tSplit} />
          <Seg p={g.E} q={g.C} color={AMB} w={8} start={tSplit} />
        </g>
        <Tx x={bx + 22} y={mid(g.B, g.E)[1]} a="start" start={tSplit} end={L4} color={VIO}>{'2√3'}</Tx>
        <Tx x={bx + 22} y={mid(g.E, g.C)[1]} a="start" start={tSplit} end={L4} color={AMB}>{'6 − 2√3'}</Tx>
        <Tx x={mid(g.F, g.C)[0]} y={g.C[1] - 100} start={tSplit + 8} end={L4} color={AMB}>{'6 − 2√3'}</Tx>
      </Stage>
      {/* L1, L2 */}
      <EqSplit x={RX} y={150} parts={[[T`${vc('ABE')} =`, at(scene, 0, 0.05)], [T`\dfrac12`, wf(scene, 0, 'one over two')], [T`\times 6`, wf(scene, 0, 'times six')], [T`\times 2\sqrt3`, wf(scene, 0, 'times two root three')], [T`= 6\sqrt3`, wf(scene, 0, 'six root three')]]} />
      <EqSplit x={RX} y={300} parts={[[T`${vc('ADF')} =`, wf(scene, 1, 'matches')], [T`6\sqrt3`, wf(scene, 1, 'six root three')]]} />
      {/* L4 */}
      <EqSplit x={RX} y={400} parts={[[T`(6 - 2\sqrt3)^2 = 6^2 - 2 \cdot 6 \cdot 2\sqrt3 + (2\sqrt3)^2`, L4 + 4]]} size={56} />
      <EqSplit x={RX} y={490} parts={[[T`= 36`, wf(scene, 3, 'thirty-six')], [T`- 24\sqrt3`, wf(scene, 3, 'twenty-four')], [T`+ 12`, wf(scene, 3, 'plus twelve')]]} />
      {/* L5 */}
      <EqSplit x={RX} y={580} parts={[[T`= 48 - 24\sqrt3`, at(scene, 4) + 4]]} />
      <EqSplit x={RX} y={670} parts={[[T`${ac('ECF')} = \dfrac12 (48 - 24\sqrt3) =`, wf(scene, 4, 'cut that')], [T`24 - 12\sqrt3`, wf(scene, 4, 'twenty-four')]]} lastColor={AMB} />
    </>
  );
};

// ---------- solution 1: the answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const g = geo(130, 770, 440, 1);
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const t12 = wf(scene, 2, 'twelve');
  const rEnd = L3;
  const glow = 1 + 1.4 * pulseK(f, t12, 50);
  return (
    <>
      <Stage>
        <Base g={g} tri={f >= t12 ? glow : 1} stroke={f >= t12} triColor={f >= t12 ? OK : GRN} />
        <Shade pts={[g.A, g.B, g.E]} color={VIO} a={0.18} start={0} />
        <Shade pts={[g.A, g.D, g.F]} color={VIO} a={0.18} start={0} />
        <Shade pts={[g.E, g.C, g.F]} color={AMB} a={0.22} start={0} />
        <Arcs30 g={g} start={-20} />
      </Stage>
      <EqSplit x={RX} y={190} parts={[[T`6\sqrt3 + 6\sqrt3 = 12\sqrt3`, at(scene, 0, 0.04)]]} />
      <EqSplit x={RX} y={310} parts={[[T`36`, wf(scene, 0, 'thirty-six')], [T`- 12\sqrt3`, wf(scene, 0, 'minus twelve')], [T`- (24 - 12\sqrt3)`, wf(scene, 0, 'minus twenty-four')]]} />
      <EqSplit x={RX} y={420} end={wf(scene, 1, 'cancel')} parts={[[T`= 36 - 12\sqrt3 - 24 + 12\sqrt3`, wf(scene, 0, 'plus twelve root three', 2)]]} />
      <EqSplit x={RX} y={420} start={0} parts={[[T`= 36 - ${rc('\\cancel{12\\sqrt3}')} - 24 + ${rc('\\cancel{12\\sqrt3}')}`, wf(scene, 1, 'cancel')]]} />
      <EqSplit x={RX} y={530} parts={[[T`= 36 - 24`, wf(scene, 1, 'thirty-six')]]} />
      <EqSplit x={RX} y={630} size={84} parts={[[T`= 12`, t12]]} lastColor={OK} />
      <ChoiceRow x={RX} y={760} start={wf(scene, 2, 'choice')} greenAt={wf(scene, 2, 'choice b', 1)} />
      <Chime start={end} />
    </>
  );
};
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const MUTED = '#8d9ab3';

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(130, 770, 480, 1);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const { A, E, F, H } = g;
  const ang = sq(scene, 0, 'ninety minus thirty minus thirty');
  const tEAF = wf(scene, 0, 'angle');
  const tDone = wf(scene, 0, 'thirty degrees too');
  const nAE = (): Pt => { const M = mid(A, E); return [M[0] + 84 * 0.5, M[1] + 84 * 0.866]; };
  const nAF = (): Pt => { const M = mid(A, F); return [M[0] - 84 * 0.866, M[1] - 84 * 0.5]; };
  const tFH = wf(scene, 2, 'drop');
  const tH90 = wf(scene, 2, 'right angle');
  const hh = mid(F, H);
  const done6 = wf(scene, 5, 'twelve');
  const glow = 1 + 1.4 * pulseK(f, done6, 50);
  return (
    <>
      <Stage>
        <Base g={g} tri={f >= done6 ? glow : 1} side={null} />
        <Shade pts={[A, F, H]} color={VIO} a={0.3} start={L4} />
        <Arcs30 g={g} start={tEAF - 30} end={INF} color={VIO} />
        <Ang c={A} r={g.S * 0.27} a0={30} a1={60} color={VIO} start={tEAF} />
        <Tx x={pol(A, g.S * 0.5, 45)[0]} y={pol(A, g.S * 0.5, 45)[1]} start={tEAF + 6} end={tDone} color={VIO}>?</Tx>
        <Tx x={pol(A, g.S * 0.5, 45)[0]} y={pol(A, g.S * 0.5, 45)[1]} start={tDone} color={VIO}>30°</Tx>
        {/* L2 */}
        <Glow p={A} q={E} color={GRN} start={at(scene, 1)} len={50} />
        <Tx x={nAE()[0]} y={nAE()[1]} start={wf(scene, 1, 'four root three')} color={GRN}>{'4√3'}</Tx>
        <Tx x={nAF()[0]} y={nAF()[1]} start={wf(scene, 1, 'so is')} color={GRN}>{'4√3'}</Tx>
        {/* L3 */}
        <Seg p={A} q={E} color={VIO} w={14} start={L3} />
        <Seg p={F} q={H} color={VIO} w={8} dash start={tFH} />
        <RightMark v={H} d1={210} d2={120} color={VIO} start={tH90} />
        <Seg p={hh} q={[E[0] + 10, hh[1] - 20]} color={MUTED} w={4} start={wf(scene, 2, 'height')} end={L7} />
        <Tx x={E[0] + 22} y={hh[1] - 20} a="start" start={wf(scene, 2, 'height')} end={wf(scene, 4, 'two root three')} color={VIO}>height</Tx>
        {/* L4 */}
        <Glow p={F} q={H} color={VIO} start={wf(scene, 3, 'across')} len={60} />
        {/* L5 */}
        <Tx x={E[0] + 22} y={hh[1] - 20} a="start" start={wf(scene, 4, 'two root three')} end={L7} color={VIO}>{'2√3'}</Tx>
      </Stage>
      <Win from={0} to={L3}>
        <EqSplit x={RX} y={200} parts={[[T`90^\circ`, ang[0]], [T`- 30^\circ`, ang[2]], [T`- 30^\circ`, ang[4]], [T`= 30^\circ`, tDone]]} lastColor={VIO} />
        <EqSplit x={RX} y={330} start={L2} parts={[[T`AE =`, at(scene, 1, 0.1)], [T`2 \times 2\sqrt3`, wf(scene, 1, 'twice')], [T`= 4\sqrt3`, wf(scene, 1, 'four root three')]]} lastColor={GRN} />
      </Win>
      <Chip x={RX} y={220} start={wf(scene, 3, 'thirty-sixty-ninety')} end={L5} color={VIO} size={56}>30-60-90</Chip>
      <Win from={L5} to={L6}>
        <EqSplit x={RX} y={190} parts={[[T`\text{height} =`, wf(scene, 4, 'height')], [T`\dfrac{AF}{2}`, wf(scene, 4, 'half of')]]} />
        <EqSplit x={RX} y={370} parts={[[T`\dfrac{4\sqrt3}{2} =`, wf(scene, 4, 'four root three')], [T`2\sqrt3`, wf(scene, 4, 'two root three')]]} lastColor={VIO} />
      </Win>
      <Win from={L6} to={L7}>
        <EqSplit x={RX} y={150} parts={[[T`\dfrac12`, wf(scene, 5, 'one over two')], [T`\times 4\sqrt3`, wf(scene, 5, 'four root three')], [T`\times 2\sqrt3`, wf(scene, 5, 'two root three')]]} />
        <EqSplit x={RX} y={310} parts={[[T`= \dfrac12 \times 8 \times 3`, wf(scene, 5, 'two root three') + 24]]} />
        <Label x={RX} y={490} center={false} size={48} color={MUTED} start={wf(scene, 5, 'two root three') + 34}>{'4 × 2 = 8 and √3 × √3 = 3'}</Label>
        <EqSplit x={RX} y={570} size={84} parts={[[T`= 12`, done6]]} lastColor={OK} />
      </Win>
      <Win from={L6} to={L7}>
        <Check at={done6} />
      </Win>
      <Chime start={lineEnd(scene, 5)} />
      <Win from={L7} to={INF}>
        <div style={{ position: 'absolute', left: RX, top: 250, width: 1120, boxSizing: 'border-box', background: C.card, border: `6px solid ${GRN}`, borderRadius: 30, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 800, lineHeight: 1.35, ...fadeUp(f, L7 + 8) }}>
          <div style={{ color: GRN, fontWeight: 900 }}>When to use it:</div>
          <div>two sides meet at 30°</div>
          <div>{'→ the height is half of one side'}</div>
        </div>
      </Win>
    </>
  );
};
const Check: React.FC<{ at: number }> = ({ at: s }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return (
    <div style={{ position: 'absolute', left: 1300, top: 580, transform: `scale(${pop(f, s)})` }}>
      <svg width={110} height={110} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// ---------- traps ----------
const TCARD = { x: 60, w: 900, h: 160, y0: 130, gap: 178 };
const TrapCard: React.FC<{ k: number; letter: string; value: string; start: number; active: [number, number]; strike: number; children: React.ReactNode }> = ({ k, letter, value, start, active, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= active[0] && f < active[1];
  const y = TCARD.y0 + k * TCARD.gap;
  const o = ease(f, start, 10) * (on ? 1 : 0.45);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: TCARD.x, top: y, width: TCARD.w, height: TCARD.h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: TCARD.x + 24, top: y + 40, background: '#fff', border: `4px solid ${RED}`, color: RED, borderRadius: 999, padding: '2px 22px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{letter} · {value}</div>
      {f >= strike && <div style={{ position: 'absolute', left: TCARD.x + 14, top: y + 68, width: 200 * ease(f, strike, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />}
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const g = geo(1130, 760, 400, 1);
  const { A, B, C, D, E, F, H } = g;
  const nrm: Pt = [-0.5, -0.866]; // unit normal on the F side of AE
  const h = Math.hypot(F[0] - H[0], F[1] - H[1]);
  const A2: Pt = [A[0] + nrm[0] * h, A[1] + nrm[1] * h], E2: Pt = [E[0] + nrm[0] * h, E[1] + nrm[1] * h];
  const rc2 = cen(A, E, E2, A2);
  const rx = TCARD.x + 250;
  const cy = (k: number) => TCARD.y0 + k * TCARD.gap + 8;
  const mD = [L(0), L(2)] as [number, number], mE = [L(2), L(3)] as [number, number], mC = [L(3), L(5)] as [number, number], mA = [L(5), INF] as [number, number];
  return (
    <>
      {/* right-hand figure */}
      <Stage>
        {f >= L(0) && f < L(2) && (
          <g opacity={1 - ease(f, L(2) - 7, 7)}>
            <Base g={g} side={null} />
            <Seg p={A} q={E} color={VIO} w={14} start={L(0) + 4} />
            <Seg p={F} q={H} color={VIO} w={8} dash start={L(0) + 14} />
            <polygon points={poly([A, E, E2, A2])} fill="none" stroke={AMB} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, wf(scene, 1, 'rectangle'), 10)} />
            <Tx x={1190} y={560} start={wf(scene, 1, 'twenty-four')} color={AMB} size={64}>24</Tx>
            <Tx x={cen(A, E, F)[0] + 20} y={cen(A, E, F)[1] + 20} start={wf(scene, 1, 'half')} color={GRN}>½</Tx>
          </g>
        )}
        {f >= L(2) && f < L(3) && (
          <>
            <Base g={g} side={null} />
            <Seg p={A} q={E} color={RED} w={14} start={L(2) + 4} />
            <Seg p={A} q={F} color={RED} w={14} start={L(2) + 4} />
            <Tx x={mid(A, E)[0] + 40} y={mid(A, E)[1] + 55} start={wf(scene, 2, 'four root three')} color={RED}>{'4√3'}</Tx>
            <Tx x={mid(A, F)[0] - 60} y={mid(A, F)[1] - 40} start={wf(scene, 2, 'four root three', 0, 0, 1)} color={RED}>{'4√3'}</Tx>
          </>
        )}
        {f >= L(3) && f < L(5) && (
          <g opacity={1 - ease(f, L(5) - 7, 7)}>
            <Base g={g} side={null} tri={0} lines={false} />
            <Shade pts={[A, B, D]} color={RED} a={0.35} start={wf(scene, 3, 'half')} />
            <Seg p={B} q={D} color={RED} w={8} start={wf(scene, 3, 'half')} />
            <Shade pts={[A, E, F]} color={OK} a={0.6} start={L(4) + 14} />
            <polyline points={poly([E, A, F])} fill="none" stroke={OK} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, L(4) + 14, 10)} />
          </g>
        )}
        {f >= L(5) && (
          <>
            <Base g={g} side={null} tri={0.2} />
            <Shade pts={[A, B, E]} color={VIO} a={0.3} start={L(5)} />
            <Tx x={B[0] + 100} y={mid(B, E)[1]} start={wf(scene, 5, 'two root three')} color={VIO}>{'2√3'}</Tx>
            <Seg p={A} q={E} color={RED} w={12} start={wf(scene, 6, 'side a e')} />
            <Tx x={mid(A, E)[0] - 10} y={mid(A, E)[1] + 62} start={wf(scene, 6, 'four root three')} color={RED}>{'4√3'}</Tx>
          </>
        )}
      </Stage>
      <Label x={1130} y={190} center={false} size={56} color={OK} start={wf(scene, 4, 'one third')} end={L(5)}>{'AEF = ⅓ of the square'}</Label>
      <Chip x={1500} y={190} center start={wf(scene, 6, 'twice')} color={RED} soft size={52}>twice as long</Chip>
      {/* the four cards */}
      <TrapCard k={0} letter="D" value="24" start={L(0)} active={mD} strike={wf(scene, 1, 'half')}>
        <EqSplit x={rx} y={cy(0) + 4} parts={[[T`${rc('\\square')}\,4\sqrt3 \times 2\sqrt3 =`, wf(scene, 0, 'one over two')], [T`24`, wf(scene, 0, 'twenty-four')]]} size={56} />
      </TrapCard>
      <TrapCard k={1} letter="E" value="48" start={L(2)} active={mE} strike={wf(scene, 2, 'no one over two')}>
        <EqSplit x={rx} y={cy(1) + 4} parts={[[T`4\sqrt3 \times 4\sqrt3 =`, wf(scene, 2, 'four root three')], [T`48`, wf(scene, 2, 'forty-eight')]]} size={56} />
      </TrapCard>
      <TrapCard k={2} letter="C" value="18" start={L(3)} active={mC} strike={wf(scene, 4, 'thinner')}>
        <EqSplit x={rx} y={cy(2) + 24} parts={[[T`\text{half the square} =`, wf(scene, 3, 'half')], [T`18`, wf(scene, 3, 'eighteen')]]} size={56} />
      </TrapCard>
      <TrapCard k={3} letter="A" value="6" start={L(5)} active={mA} strike={wf(scene, 6, 'twice')}>
        <EqSplit x={rx} y={cy(3) + 8} parts={[[T`\dfrac12 \times 2\sqrt3 \times 2\sqrt3 =`, wf(scene, 5, 'two root three')], [T`6`, wf(scene, 5, 'six')]]} size={56} />
      </TrapCard>
      <Label x={rx} y={cy(0) + 88} center={false} size={48} color={RED} start={wf(scene, 0, 'one over two')} end={L(2)}>{'no ½'}</Label>
      <Label x={rx} y={cy(1) + 88} center={false} size={48} color={RED} start={wf(scene, 2, 'slanted')} end={L(3)}>{'no ½, slanted sides'}</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: 60, top: 130, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Same picture, but now the square has {mk(m1, <>side length {t('9')}</>)}. {mk(m2, t(T`\angle BAE = \angle DAF = 30^\circ`))}. What is the {mk(m3, <>area of triangle {t('AEF')}</>)}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(QFIG.x, QFIG.y, QFIG.S, 1);
  const t9 = wf(scene, 0, 'nine');
  const tA = wf(scene, 1, 'angle');
  const tQ = wf(scene, 1, 'area');
  return (
    <>
      <VCard w={860} sz={48} m1={t9} m2={tA} m3={tQ} />
      <Stage>
        <Base g={g} side={f >= t9 ? '9' : null} tri={1 + 1.2 * pulseK(f, tQ, 44)} />
        <Arcs30 g={g} start={-20} />
        <Arcs30 g={g} start={tA} end={tA + 50} color={AMB} lab={false} rk={1.3} />
      </Stage>
      <Chip x={1700} y={150} center start={tQ} color={GRN} size={56}>Area = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = geo(990, 740, 340, 1);
  return (
    <>
      <VCard w={860} sz={48} />
      <Stage>
        <Base g={g} side="9" />
        <Arcs30 g={g} start={-20} />
      </Stage>
      <Chip x={1650} y={170} center start={0} color={GRN} size={56}>Area = ?</Chip>
      <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VX = 800;
const VX1 = 880;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(130, 770, 480, 1);
  const { A, B, E, F, H } = g;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const t3 = wf(scene, 0, 'three root three');
  const hh = mid(F, H);
  const nAE: Pt = [mid(A, E)[0] + 31, mid(A, E)[1] + 54];
  const nAF: Pt = [mid(A, F)[0] - 54, mid(A, F)[1] - 31];
  return (
    <>
      <Stage>
        <Base g={g} side="9" tri={0.8} />
        <Shade pts={[A, F, H]} color={VIO} a={0.3} start={L2 + 30} />
        <Tx x={B[0] + 100} y={mid(B, E)[1]} start={t3} color={VIO} end={L2}>{'3√3'}</Tx>
        <Seg p={A} q={E} color={VIO} w={12} start={wf(scene, 0, 'twice')} />
        <Tx x={nAE[0]} y={nAE[1]} start={wf(scene, 0, 'six root three')} color={VIO}>{'6√3'}</Tx>
        <Tx x={nAF[0]} y={nAF[1]} start={wf(scene, 1, 'six root three')} color={VIO}>{'6√3'}</Tx>
        <Seg p={F} q={H} color={VIO} w={8} dash start={wf(scene, 1, 'height')} />
        <RightMark v={H} d1={210} d2={120} color={VIO} start={wf(scene, 1, 'height') + 10} />
        <Seg p={hh} q={[E[0] + 10, hh[1] - 20]} color={MUTED} w={4} start={wf(scene, 1, 'height')} />
        <Tx x={E[0] + 22} y={hh[1] - 20} a="start" start={wf(scene, 1, 'three root three')} color={VIO}>{'3√3'}</Tx>
      </Stage>
      <Win from={0} to={L2}>
        <EqSplit x={VX1} y={170} parts={[[T`BE = \dfrac{9}{\sqrt3}`, wf(scene, 0, 'nine over root three')]]} />
        <EqSplit x={VX1} y={330} parts={[[T`= \dfrac{9\sqrt3}{3}`, wf(scene, 0, 'which')]]} />
        <EqSplit x={VX1} y={490} parts={[[T`= 3\sqrt3`, t3]]} lastColor={VIO} />
        <EqSplit x={VX1} y={610} parts={[[T`AE = 2 \times 3\sqrt3`, wf(scene, 0, 'twice')], [T`= 6\sqrt3`, wf(scene, 0, 'six root three')]]} lastColor={VIO} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={VX} y={220} parts={[[T`\text{height} = \dfrac{6\sqrt3}{2}`, wf(scene, 1, 'half of')], [T`= 3\sqrt3`, wf(scene, 1, 'three root three')]]} lastColor={VIO} />
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={VX} y={200} parts={[[T`6\sqrt3 \times 3\sqrt3`, wf(scene, 2, 'six root three')], [T`= 18 \times 3`, wf(scene, 2, 'three root three') + 20], [T`= 54`, wf(scene, 2, 'fifty-four')]]} />
        <EqSplit x={VX} y={340} end={L4} parts={[[T`\dfrac12 \times 54 = ?`, wf(scene, 2, 'one over two')]]} />
        <EqSplit x={VX} y={340} parts={[[T`\dfrac12 \times 54 =`, L4 + 1], [T`27`, wf(scene, 3, 'twenty-seven')]]} size={72} lastColor={OK} />
      </Win>
      <Confetti x={1560} y={640} start={end} seed={11} />
      <Badge x={1560} y={640} value="27" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const R: Pt = [900, 740], Pp: Pt = [1350, 740], Q: Pt = [900, 480];
  const tTri = wf(scene, 1, 'thirty-sixty-ninety');
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'pick')} end={L2} size={74} weight={900}>Pick a side as the base</Label>
      <Label x={960} y={360} start={wf(scene, 0, 'find the')} end={L2} size={62} weight={800} color={GRN}>find the height with a 30-60-90 triangle</Label>
      <Stage>
        <g opacity={ease(f, tTri, 12)}>
          <polygon points={poly([R, Pp, Q])} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
          <RightMark v={R} d1={0} d2={90} start={tTri} color={VIO} />
        </g>
        <Ang c={Pp} r={90} a0={150} a1={180} color={VIO} start={tTri + 8} />
        <Tx x={Pp[0] - 190} y={Pp[1] - 50} start={tTri + 8} color={VIO}>30°</Tx>
        <Tx x={Q[0] + 62} y={Q[1] + 115} start={wf(scene, 1, 'across') + 30} color={VIO}>60°</Tx>
        <Tx x={Q[0] - 150} y={(Q[1] + R[1]) / 2} start={wf(scene, 1, 'half')} color={GRN}>short</Tx>
        <Tx x={(Q[0] + Pp[0]) / 2 + 100} y={(Q[1] + Pp[1]) / 2 - 40} start={wf(scene, 1, 'longest')} color={VIO}>longest</Tx>
      </Stage>
      <EqSplit x={960} y={250} center start={L2} end={L3 + 400} parts={[[T`\text{short} = \dfrac12 \times \text{longest}`, wf(scene, 1, 'half')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep slicing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-plan': Plan,
  'sol1-legs': Legs,
  'sol1-corners': Corners,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the OFF-SCALE square, the shaded slice and the two 30° arcs. No answer, no choices.
export const Thumb: React.FC = () => {
  const g = geo(70, 560, 440, 0);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Big', <span key="u" style={{ color: GRN }}>a Slice?</span>]}>
      <svg viewBox="0 0 660 640" width={660} height={640}>
        <Base g={g} tri={1.3} />
        <Arcs30 g={g} start={-40} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
