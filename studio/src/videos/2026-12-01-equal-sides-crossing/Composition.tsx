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

export const SLUG = '2026-12-01-equal-sides-crossing';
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
const GREY = '#7a8194';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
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
const pl = (f: number, s: number, d = 34) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** "?" that turns into the answer at `at` (pop). */
const Swap: React.FC<{ a: string; at: number; size?: number; color?: string }> = ({ a, at: t, size = 60, color = OK }) => {
  const f = useCurrentFrame();
  if (f < t) return <Tex tex="?" size={size} color={RED} />;
  const p = pop(f, t);
  return (
    <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.18, p)})` }}>
      <Tex tex={a} size={size} color={color} />
    </span>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, pad = '6px 28px', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: pad, fontSize: size, lineHeight: 1.2, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- the figure ----------
type P2 = [number, number];
type Pts = Record<'A' | 'B' | 'C' | 'D' | 'P', P2>;
const KEYS = ['A', 'B', 'C', 'D', 'P'] as const;
const F1: Pts = { A: [662.6, 478.1], B: [560, 760], C: [860, 760], D: [1052.8, 530.2], P: [786.2, 654.5] }; // off-scale (drawn 70 / 130)
const F2: Pts = { A: [632.6, 468.9], B: [560, 760], C: [860, 760], D: [1114.4, 601.0], P: [805.1, 689.7] }; // true shape
const F3: Pts = { A: [710.0, 500.2], B: [560, 760], C: [860, 760], D: [1141.9, 657.4], P: [832.3, 712.0] }; // variant, off-scale
const F4: Pts = { A: [691.5, 490.4], B: [560, 760], C: [860, 760], D: [1075.8, 551.6], P: [799.5, 663.2] }; // variant, true
const mix = (a: Pts, b: Pts, t: number): Pts => {
  const o = {} as Pts;
  KEYS.forEach((k) => { o[k] = [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t]; });
  return o;
};
type Lay = { s: number; bx: number; by: number };
const proj = (p: Pts, l: Lay): Pts => {
  const o = {} as Pts;
  KEYS.forEach((k) => { o[k] = [l.bx + (p[k][0] - 560) * l.s, l.by + (p[k][1] - 760) * l.s]; });
  return o;
};
const lerpLay = (a: Lay, b: Lay, t: number): Lay => ({ s: a.s + (b.s - a.s) * t, bx: a.bx + (b.bx - a.bx) * t, by: a.by + (b.by - a.by) * t });
const L_I: Lay = { s: 1.7, bx: 542, by: 700 }; // intro, big
const L_Q: Lay = { s: 1.1, bx: 110, by: 650 }; // left half beside the card / rows
const L_T: Lay = { s: 0.8, bx: 940, by: 600 }; // pause cards
const zOf = (l: Lay) => Math.max(0.75, l.s / 1.1);

const ang = (v: P2, a: P2) => Math.atan2(a[1] - v[1], a[0] - v[0]);
const dAng = (v: P2, a: P2, b: P2) => {
  let d = ang(v, b) - ang(v, a);
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};
const polar = (v: P2, a0: number, r: number): P2 => [v[0] + r * Math.cos(a0), v[1] + r * Math.sin(a0)];
const bisAt = (v: P2, a: P2, b: P2, r: number): P2 => polar(v, ang(v, a) + dAng(v, a, b) / 2, r);
const fracAt = (v: P2, a: P2, b: P2, fr: number, r: number): P2 => polar(v, ang(v, a) + dAng(v, a, b) * fr, r);
const arcD = (v: P2, a: P2, b: P2, r: number) => {
  const a1 = ang(v, a);
  const d = dAng(v, a, b);
  const p1 = polar(v, a1, r);
  const p2 = polar(v, a1 + d, r);
  return `M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`;
};
const wedgeD = (v: P2, a: P2, b: P2, r: number) => {
  const a1 = ang(v, a);
  const d = dAng(v, a, b);
  const p1 = polar(v, a1, r);
  const p2 = polar(v, a1 + d, r);
  return `M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>{children}</svg>
);
const HALO = { paintOrder: 'stroke' as const, stroke: '#fff', strokeWidth: 10, strokeLinejoin: 'round' as const };

/** Text on the figure with a white halo. */
const Lab: React.FC<{ p: P2; text: string; color?: string; o?: number; size?: number; scale?: number; italic?: boolean }> = ({ p, text, color = INK, o = 1, size = 48, scale = 1, italic = false }) => {
  if (o <= 0.01) return null;
  return (
    <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fontStyle={italic ? 'italic' : 'normal'} fill={color} opacity={o} style={HALO}
      transform={scale !== 1 ? `translate(${p[0]} ${p[1]}) scale(${scale}) translate(${-p[0]} ${-p[1]})` : undefined}>{text}</text>
  );
};

/** Angle label at corner C placed outside the figure (below BC, left of the C letter) with a short leader to the arc. */
const CLab: React.FC<{ Q: Pts; text: string; color?: string; o?: number; scale?: number; r?: number; side?: 'below' | 'right' }> = ({ Q, text, color = INK, o = 1, scale = 1, r = 42, side = 'below' }) => {
  if (o <= 0.01) return null;
  const z = (Q.C[0] - Q.B[0]) / 300;
  const lp: P2 = side === 'below' ? [Q.C[0] - 100 * z, Q.C[1] + 62 * z] : [Q.C[0] + 135 * z, Q.C[1] + 2 * z];
  const ap: P2 = side === 'below' ? polar(Q.C, Math.PI * 0.82, r) : polar(Q.C, -Math.PI * 0.18, r);
  const e: P2 = side === 'below' ? [lp[0] + 30, lp[1] - 26] : [lp[0] - 62, lp[1]];
  return (
    <>
      <line x1={ap[0]} y1={ap[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={4} opacity={o} />
      <Lab p={lp} text={text} color={color} o={o} scale={scale} />
    </>
  );
};

/** Angle arc (n rings), optional soft wedge fill. */
const Arc: React.FC<{ v: P2; a: P2; b: P2; r: number; color: string; o?: number; w?: number; n?: number; fill?: number }> = ({ v, a, b, r, color, o = 1, w = 6, n = 1, fill = 0 }) => {
  if (o <= 0.01) return null;
  return (
    <g opacity={o}>
      {fill > 0 && <path d={wedgeD(v, a, b, r)} fill={color} opacity={fill} />}
      {Array.from({ length: n }, (_, i) => <path key={i} d={arcD(v, a, b, r + i * 14)} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />)}
    </g>
  );
};

const Tint: React.FC<{ pts: P2[]; color: string; o: number }> = ({ pts, color, o }) =>
  o > 0.01 ? <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} opacity={o} /> : null;

const Seg: React.FC<{ a: P2; b: P2; color?: string; w?: number; o?: number; dash?: string }> = ({ a, b, color = INK, w = 6, o = 1, dash }) =>
  o > 0.01 ? <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} /> : null;

/** One tick mark across the middle of a side; `p` = pulse 0..1. */
const TickMark: React.FC<{ a: P2; b: P2; p?: number; o?: number }> = ({ a, b, p = 0, o = 1 }) => {
  if (o <= 0.01) return null;
  const m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const th = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
  const h = 18 + 12 * p;
  return (
    <g opacity={o}>
      {p > 0.05 && <circle cx={m[0]} cy={m[1]} r={34 + 10 * p} fill={AMB} opacity={0.28 * p} />}
      <line x1={m[0] - h * Math.cos(th)} y1={m[1] - h * Math.sin(th)} x2={m[0] + h * Math.cos(th)} y2={m[1] + h * Math.sin(th)} stroke={p > 0.05 ? AMB : INK} strokeWidth={7 + 3 * p} strokeLinecap="round" />
    </g>
  );
};

const Base: React.FC<{ Q: Pts; far?: number; near?: number; tick?: [number, number, number]; tickO?: number; pdot?: boolean; pring?: number; vl?: boolean; glow?: [number, number, number] }> = ({
  Q, far = 1, near = 1, tick = [0, 0, 0], tickO = 1, pdot = true, pring = 0, vl = true, glow = [0, 0, 0],
}) => {
  const cx = (Q.A[0] + Q.B[0] + Q.C[0] + Q.D[0]) / 4;
  const cy = (Q.A[1] + Q.B[1] + Q.C[1] + Q.D[1]) / 4;
  const vp = (k: 'A' | 'B' | 'C' | 'D'): P2 => {
    const dx = Q[k][0] - cx, dy = Q[k][1] - cy, n = Math.hypot(dx, dy);
    return [Q[k][0] + (dx / n) * 46, Q[k][1] + (dy / n) * 46];
  };
  const oAD = Math.min(near, far);
  return (
    <>
      <Seg a={Q.D} b={Q.A} color={GREY} w={5} o={oAD} />
      <Seg a={Q.P} b={Q.A} color={GREY} w={5} o={near} />
      <Seg a={Q.P} b={Q.D} color={GREY} w={5} o={far} />
      <Seg a={Q.P} b={Q.B} color={GREY} w={5} />
      <Seg a={Q.P} b={Q.C} color={GREY} w={5} />
      {/* glow under the equal sides */}
      <Seg a={Q.A} b={Q.B} color={AMB} w={22} o={0.45 * glow[0]} />
      <Seg a={Q.B} b={Q.C} color={AMB} w={22} o={0.45 * glow[1]} />
      <Seg a={Q.C} b={Q.D} color={AMB} w={22} o={0.45 * glow[2]} />
      <Seg a={Q.A} b={Q.B} o={near} />
      <Seg a={Q.B} b={Q.C} />
      <Seg a={Q.C} b={Q.D} o={far} />
      <TickMark a={Q.A} b={Q.B} p={tick[0]} o={tickO * near} />
      <TickMark a={Q.B} b={Q.C} p={tick[1]} o={tickO} />
      <TickMark a={Q.C} b={Q.D} p={tick[2]} o={tickO * far} />
      {pdot && (
        <>
          {pring > 0 && <circle cx={Q.P[0]} cy={Q.P[1]} r={14 + 16 * pring} fill="none" stroke={AMB} strokeWidth={6} opacity={1 - pring} />}
          <circle cx={Q.P[0]} cy={Q.P[1]} r={10} fill={INK} />
        </>
      )}
      {vl && (
        <>
          <Lab p={vp('A')} text="A" size={52} italic o={near} />
          <Lab p={vp('B')} text="B" size={52} italic />
          <Lab p={vp('C')} text="C" size={52} italic />
          <Lab p={vp('D')} text="D" size={52} italic o={far} />
          <Lab p={bisAt(Q.P, Q.C, Q.D, 50)} text="P" size={52} italic />
        </>
      )}
    </>
  );
};

/** The two given angles at B and C (outer arcs + labels). `t` = [shown-at B, shown-at C], `pu` = pulses. */
const Given: React.FC<{ Q: Pts; f: number; z: number; v: [string, string]; tB?: number; tC?: number; pB?: number; pC?: number; oB?: number; oC?: number }> = ({
  Q, f, z, v, tB = 0, tC = 0, pB = 0, pC = 0, oB = 1, oC = 1,
}) => {
  const R = 110 * z, LR = 160 * z;
  const eB = ease(f, tB, 10) * oB, eC = ease(f, tC, 10) * oC;
  return (
    <>
      <Arc v={Q.B} a={Q.A} b={Q.C} r={R} color={INK} o={eB} w={6 + 4 * pB} fill={0.1 * pB} />
      <Lab p={bisAt(Q.B, Q.A, Q.C, LR)} text={v[0] + '°'} o={eB} scale={1 + 0.14 * pB} />
      <Arc v={Q.C} a={Q.B} b={Q.D} r={55 * z} color={INK} o={eC} w={6 + 4 * pC} fill={0.1 * pC} />
      <CLab Q={Q} side="right" r={55 * z} text={v[1] + '°'} o={eC} scale={1 + 0.14 * pC} />
    </>
  );
};

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 740, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In quadrilateral <Tex tex="ABCD" size={sz} />, <span style={{ whiteSpace: 'nowrap' }}>{mk(m1, <Tex tex="AB = BC = CD" size={sz} />)},</span> {mk(m2, <Tex tex={T`\angle ABC = 76^\circ`} size={sz} />)} and {mk(m5, <Tex tex={T`\angle BCD = 148^\circ`} size={sz} />)}. {mk(m3, <>Diagonals <Tex tex="AC" size={sz} /> and <Tex tex="BD" size={sz} /> meet at <Tex tex="P" size={sz} /></>)}. What is {mk(m4, <Tex tex={T`\angle BPC`} size={sz} />)} in degrees?
    </div>
  );
};
const NOTE = 'Not drawn to scale';
const Note: React.FC<{ x: number; y: number; pulse?: number }> = ({ x, y, pulse = INF }) => {
  const f = useCurrentFrame();
  const p = pl(f, pulse, 40);
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 800, color: p > 0.05 ? AMB : C.muted, transform: `scale(${1 + 0.06 * p})`, transformOrigin: '0 50%', ...fadeUp(f, 0, 8) }}>{NOTE}</div>;
};
const CH = [52, 68, 76, 104, 112];
const Opts: React.FC<{ x: number; y: number; w: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, w, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pl(f, pulses[i], 26);
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 20px 4px 8px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ width: 62, height: 62, borderRadius: '50%', background: green ? '#fff' : '#e8eaf1', color: green ? OK : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span>{c}°{green ? ' ✓' : ''}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Q = proj(F1, L_I);
  const z = zOf(L_I);
  const pr = (f % 50) / 50;
  const guess = wf(scene, 0, 'what angle');
  return (
    <>
      <Svg>
        <Base Q={Q} tick={[0, 0, 0]} pdot pring={pr} />
        <Given Q={Q} f={f} z={z} v={['76', '148']} />
      </Svg>
      <div style={{ position: 'absolute', left: Q.P[0] - 40, top: Q.P[1] + 40, width: 80, height: 80, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, wf(scene, 0, 'crossing at p'))})`, boxShadow: '0 6px 16px rgba(245,159,10,0.4)' }}>?</div>
      <Chip x={1560} y={640} center start={guess} color={VIO} size={60}>What angle?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const lay = lerpLay(L_I, L_Q, k);
  const Q = proj(F1, lay);
  const eq = wf(scene, 1, 'all equal');
  const s76 = wf(scene, 2, 'seventy-six');
  const s148 = wf(scene, 2, 'forty-eight');
  const ns = wf(scene, 3, 'not to scale');
  const pulses = [wf(scene, 4, 'fifty-two'), wf(scene, 4, 'sixty-eight'), wf(scene, 4, 'seventy-six'), wf(scene, 4, 'one hundred four'), wf(scene, 4, 'one hundred twelve')];
  const sd = wf(scene, 1, 'sides');
  return (
    <>
      <Svg>
        <Base Q={Q} tick={[pl(f, sd, 44), pl(f, sd + 8, 44), pl(f, sd + 16, 44)]} />
        <Given Q={Q} f={f} z={zOf(lay)} v={['76', '148']} pB={pl(f, s76, 40)} pC={pl(f, s148, 40)} />
      </Svg>
      <QCard w={1140} m1={eq} m2={s76} m5={s148} m3={wf(scene, 3, 'meet at')} m4={wf(scene, 3, 'b p c')} />
      <Note x={760} y={478} pulse={ns} />
      <Opts x={740} y={555} w={1140} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Q = proj(F1, L_Q);
  const g0 = wf(scene, 0, 'equal sides');
  const rB = wf(scene, 0, 'either b', 1);
  const rC = wf(scene, 0, 'or c', 1);
  const goal = wf(scene, 1, 'goal');
  const wd = wf(scene, 1, 'angle at p');
  return (
    <>
      <Svg>
        <Base Q={Q} glow={[pl(f, g0, 40), pl(f, g0 + 20, 40), pl(f, g0 + 40, 40)]} />
        <Given Q={Q} f={f} z={zOf(L_Q)} v={['76', '148']} />
        {f >= rB && <circle cx={Q.B[0]} cy={Q.B[1]} r={50 * ease(f, rB, 10) + 6} fill="none" stroke={GRN} strokeWidth={8} opacity={ease(f, rB, 8)} />}
        {f >= rC && <circle cx={Q.C[0]} cy={Q.C[1]} r={50 * ease(f, rC, 10) + 6} fill="none" stroke={VIO} strokeWidth={8} opacity={ease(f, rC, 8)} />}
        <Arc v={Q.P} a={Q.B} b={Q.C} r={96} color={AMB} o={ease(f, wd, 12)} fill={0.4} />
        <Lab p={bisAt(Q.P, Q.B, Q.C, 62)} text="?" color={AMB} o={ease(f, wd, 12)} size={60} />
      </Svg>
      <QCard w={1140} />
      <Note x={760} y={478} />
      <Opts x={740} y={555} w={1140} />
      <Label x={60} y={745} center={false} size={48} color={GRN} start={rB}>AB, BC meet at B</Label>
      <Label x={560} y={745} center={false} size={48} color={VIO} start={rC}>BC, CD meet at C</Label>
      <Chip x={1020} y={668} start={goal} color={AMB} soft size={56}>Find <Tex tex={T`\angle BPC`} size={56} color={AMB} /></Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => {
  const Q = proj(F1, L_T);
  return (
    <>
      <Svg>
        <Base Q={Q} tick={[0, 0, 0]} />
        <Given Q={Q} f={999} z={zOf(L_T)} v={['76', '148']} />
      </Svg>
      <QCard x={60} y={150} w={820} />
      <Note x={80} y={540} />
      <Opts x={60} y={620} w={820} />
      <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const SolABC: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, wf(scene, 0, 'true shape'), 34);
  const Q = proj(mix(F1, F2, t), L_Q);
  const z = zOf(L_Q);
  const tri = ease(f, wf(scene, 0, 'triangle a b c'), 18);
  const eq = wf(scene, 1, 'sides');
  const fa = wf(scene, 1, 'equal angles');
  const l3 = wf(scene, 2, 'one hundred eighty');
  const l4 = wf(scene, 3, 'fifty-two');
  const RB = 70;
  return (
    <>
      <Svg>
        <Tint pts={[Q.A, Q.B, Q.C]} color={GRN} o={0.2 * tri} />
        <Base Q={Q} tick={[pl(f, eq + 6, 44), pl(f, eq + 6, 44), 0]} />
        <Given Q={Q} f={f} z={z} v={['76', '148']} oC={1 - 0.6 * ease(f, fa, 12)} />
        <Arc v={Q.A} a={Q.B} b={Q.C} r={RB} color={GRN} o={ease(f, fa, 12)} fill={0.25} />
        <Arc v={Q.C} a={Q.B} b={Q.A} r={42} color={GRN} o={ease(f, fa, 12)} fill={0.25} />
        <Lab p={bisAt(Q.A, Q.B, Q.C, 128)} text="52°" color={GRN} o={ease(f, l4, 10)} scale={1 + 0.12 * pl(f, l4, 24)} />
        <CLab Q={Q} text="52°" color={GRN} o={ease(f, l4, 10)} scale={1 + 0.12 * pl(f, l4, 24)} />
      </Svg>
      <Chip x={880} y={180} start={wf(scene, 0, 'triangle a b c')} color={GRN} soft size={56}><Tex tex={T`\triangle ABC`} size={56} color={GRN} /></Chip>
      <Chip x={880} y={285} start={wf(scene, 1, 'isosceles')} color={GRN} size={52}>isosceles: AB = BC</Chip>
      <EqSplit x={880} y={420} parts={[[T`180 - 76 =`, l3], [T`104`, wf(scene, 2, 'is one hundred four', 1)]]} />
      <EqSplit x={880} y={525} parts={[[T`104 \div 2 =`, wf(scene, 3, 'equal angles')], [T`52`, l4]]} lastColor={GRN} />
    </>
  );
};

const SolBCD: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Q = proj(F2, L_Q);
  const z = zOf(L_Q);
  const tri = ease(f, wf(scene, 0, 'triangle b c d'), 18);
  const eq = wf(scene, 0, 'sides');
  const dbl = wf(scene, 0, 'are equal');
  const l3 = wf(scene, 2, 'sixteen');
  return (
    <>
      <Svg>
        <Tint pts={[Q.A, Q.B, Q.C]} color={GRN} o={0.1} />
        <Tint pts={[Q.B, Q.C, Q.D]} color={VIO} o={0.2 * tri} />
        <Base Q={Q} tick={[0, pl(f, eq, 44), pl(f, eq + 10, 44)]} />
        <Given Q={Q} f={f} z={z} v={['76', '148']} oB={0.35} />
        <Arc v={Q.A} a={Q.B} b={Q.C} r={70} color={GRN} o={0.6} />
        <Arc v={Q.C} a={Q.B} b={Q.A} r={70} color={GRN} o={0.6} />
        <Arc v={Q.B} a={Q.C} b={Q.D} r={60} n={2} color={VIO} o={ease(f, dbl, 12)} fill={0.25} />
        <Arc v={Q.D} a={Q.C} b={Q.B} r={60} n={2} color={VIO} o={ease(f, dbl, 12)} fill={0.25} />
        <Lab p={bisAt(Q.B, Q.C, Q.D, 170)} text="16°" color={VIO} o={ease(f, l3, 10)} scale={1 + 0.12 * pl(f, l3, 24)} />
        <Lab p={bisAt(Q.D, Q.C, Q.B, 170)} text="16°" color={VIO} o={ease(f, l3, 10)} scale={1 + 0.12 * pl(f, l3, 24)} />
      </Svg>
      <Chip x={880} y={180} start={wf(scene, 0, 'triangle b c d')} color={VIO} soft size={56}><Tex tex={T`\triangle BCD`} size={56} color={VIO} /></Chip>
      <Chip x={880} y={285} start={wf(scene, 0, 'isosceles')} color={VIO} size={52}>isosceles: BC = CD</Chip>
      <EqSplit x={880} y={420} parts={[[T`180 - 148 =`, wf(scene, 1, 'one hundred eighty')], [T`32`, wf(scene, 1, 'thirty-two')]]} />
      <EqSplit x={880} y={525} parts={[[T`32 \div 2 =`, wf(scene, 2, 'half')], [T`16`, l3]]} lastColor={VIO} />
    </>
  );
};

const SolBPC: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z1 = wf(scene, 0, 'zoom');
  const k = ease(f, z1, 36);
  const lay: Lay = { s: 1.1 * (1 + 0.9 * k), bx: 110, by: 650 };
  const Q = proj(F2, lay);
  const far = 1 - k, near = 1 - k;
  const c52 = wf(scene, 1, 'fifty-two');
  const b16 = wf(scene, 1, 'sixteen');
  const sum = wf(scene, 1, 'sixty-eight');
  const l4 = at(scene, 3);
  const flash = pl(f, l4, 40);
  const end = lineEnd(scene, 3);
  return (
    <>
      <Svg>
        <Tint pts={[Q.A, Q.B, Q.C]} color={GRN} o={0.2 * near} />
        <Tint pts={[Q.B, Q.C, Q.D]} color={VIO} o={0.2 * far} />
        <Tint pts={[Q.B, Q.P, Q.C]} color={AMB} o={0.3 * ease(f, z1, 20)} />
        <Base Q={Q} far={far} near={near} tickO={far} />
        <Seg a={Q.C} b={Q.P} color={GRN} w={12} o={0.85 * pl(f, c52 - 4, 56)} />
        <Arc v={Q.C} a={Q.B} b={Q.P} r={42} color={GRN} o={ease(f, c52, 10)} fill={0.25} />
        <CLab Q={Q} text="52°" color={GRN} o={ease(f, c52, 10)} />
        <Arc v={Q.B} a={Q.C} b={Q.P} r={80} color={VIO} o={ease(f, b16, 10)} fill={0.25} />
        <Lab p={bisAt(Q.B, Q.C, Q.P, 250)} text="16°" color={VIO} o={ease(f, b16, 10)} />
        <Arc v={Q.P} a={Q.B} b={Q.C} r={52 + 6 * flash} color={OK} o={ease(f, l4 + 2, 8)} w={7 + 4 * flash} fill={0.25} />
        <Lab p={fracAt(Q.P, Q.B, Q.C, 0.3, 125)} text="112°" color={OK} o={ease(f, l4 + 2, 8)} scale={Math.min(1.3, pop(f, l4 + 2))} />
      </Svg>
      <EqSplit x={920} y={170} parts={[[T`52 + 16 =`, wf(scene, 1, 'fifty-two')], [T`68`, sum]]} />
      <EqSplit x={920} y={290} parts={[[T`180 - 68 =`, wf(scene, 2, 'one hundred eighty', 0, -6)], [<Swap key="s" a={T`112^\circ`} at={l4 + 2} size={60} />, wf(scene, 2, 'angle b p c')]]} />
      <Label x={920} y={415} center={false} size={52} color={AMB} start={wf(scene, 2, 'b p c')} end={l4}>this is angle BPC</Label>
      <EqSplit x={920} y={420} parts={[[T`52 + 16 + 112 =`, wf(scene, 4, 'fifty-two')], [T`180`, wf(scene, 4, 'one hundred eighty')]]} lastColor={OK} />
      <Opts x={820} y={640} w={1100} greenAt={end} />
      <Confetti x={1700} y={670} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const Q = proj(F2, L_Q);
  const z = zOf(L_Q);
  const eqTop = pl(f, L7 + 40, 60);
  const apex: P2 = [1500, 270], bl: P2 = [1230, 640], br: P2 = [1770, 640];
  const gen = f < L3;
  const strikeAt = wf(scene, 4, 'two nineties');
  return (
    <>
      {/* L1-L2: the generic triangle and the rule */}
      <Win from={0} to={L3}>
        <Panel x={90} y={170} w={1000} h={140} start={0} color={VIO} />
        <EqSplit x={130} y={200} parts={[[T`\text{base} = 90 - (\text{top} \div 2)`, wf(scene, 0, 'each base angle')]]} lastColor={VIO} />
        <EqSplit x={130} y={400} parts={[[T`\text{base} + \text{base} = 180 - \text{top}`, wf(scene, 1, 'share')]]} />
        <EqSplit x={130} y={520} parts={[[T`\text{base} = 90 - (\text{top} \div 2)`, wf(scene, 1, 'half of that')]]} lastColor={GRN} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <polygon points={[apex, bl, br].map((p) => p.join(',')).join(' ')} fill="rgba(123,97,255,0.10)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <TickMark a={apex} b={bl} />
          <TickMark a={apex} b={br} />
          <Arc v={apex} a={bl} b={br} r={80} color={AMB} o={ease(f, wf(scene, 0, 'top angle'), 10)} fill={0.3} />
          <Arc v={bl} a={apex} b={br} r={80} color={GRN} o={ease(f, wf(scene, 0, 'base angle'), 10)} fill={0.3} />
          <Arc v={br} a={bl} b={apex} r={80} color={GRN} o={ease(f, wf(scene, 0, 'base angle'), 10)} fill={0.3} />
          <Lab p={[1500, 200]} text="top" color={AMB} o={ease(f, wf(scene, 0, 'top angle'), 10)} />
          <Lab p={[1230, 700]} text="base" color={GRN} o={ease(f, wf(scene, 0, 'base angle'), 10)} />
          <Lab p={[1770, 700]} text="base" color={GRN} o={ease(f, wf(scene, 0, 'base angle'), 10)} />
        </svg>
      </Win>
      {/* L3-L7: back to the quadrilateral */}
      {!gen && (
        <>
          <Svg>
            <Tint pts={[Q.A, Q.B, Q.C]} color={GRN} o={0.2 * ease(f, L3, 14)} />
            <Tint pts={[Q.B, Q.C, Q.D]} color={VIO} o={0.2 * ease(f, L4, 14)} />
            <Tint pts={[Q.B, Q.P, Q.C]} color={AMB} o={0.35 * ease(f, L5 + 70, 14)} />
            <Base Q={Q} tickO={ease(f, L7 - 4, 8)} tick={[eqTop, eqTop, eqTop]} glow={[0, f >= L7 ? pl(f, L7 + 40, 70) : 0, 0]} />
            <Arc v={Q.B} a={Q.A} b={Q.C} r={130} color={INK} o={ease(f, L3, 10)} />
            <Lab p={bisAt(Q.B, Q.A, Q.C, 195)} text="76°" o={ease(f, L3, 10)} />
            <Arc v={Q.C} a={Q.B} b={Q.A} r={70} color={GRN} o={ease(f, wf(scene, 2, 'angle b c a'), 10)} fill={0.25} />
            <Arc v={Q.C} a={Q.B} b={Q.D} r={150} color={INK} o={ease(f, L4, 10)} />
            <Lab p={bisAt(Q.C, Q.B, Q.D, 225)} text="148°" o={ease(f, L4, 10)} />
            <Arc v={Q.B} a={Q.C} b={Q.D} r={70} n={2} color={VIO} o={ease(f, wf(scene, 3, 'angle c b d'), 10)} fill={0.25} />
            <Arc v={Q.P} a={Q.B} b={Q.C} r={52} color={OK} o={ease(f, L6, 10)} fill={0.25} />
            <Seg a={bisAt(Q.P, Q.B, Q.C, 52)} b={[bisAt(Q.P, Q.B, Q.C, 112)[0], bisAt(Q.P, Q.B, Q.C, 112)[1] - 28]} color={OK} w={4} o={ease(f, L6, 10)} />
        <Lab p={bisAt(Q.P, Q.B, Q.C, 112)} text="112°" color={OK} o={ease(f, L6, 10)} />
          </Svg>
          <Win from={L3} to={L7 - 4}>
            <EqSplit x={860} y={150} size={56} parts={[[T`76 \div 2 =`, wf(scene, 2, 'half of')], [T`38`, wf(scene, 2, 'thirty-eight')]]} />
            <EqSplit x={860} y={225} size={56} parts={[[T`\angle BCA = 90 - 38`, wf(scene, 2, 'ninety')]]} lastColor={GRN} />
            <EqSplit x={860} y={320} size={56} parts={[[T`148 \div 2 =`, wf(scene, 3, 'half of')], [T`74`, wf(scene, 3, 'seventy-four')]]} />
            <EqSplit x={860} y={395} size={56} parts={[[T`\angle CBD = 90 - 74`, wf(scene, 3, 'ninety')]]} lastColor={VIO} />
            <EqSplit x={860} y={485} size={56} parts={[[T`\angle BPC = 180 - (90 - 38)`, wf(scene, 4, 'take both')]]} />
            <EqSplit x={860} y={560} size={56} parts={[[T`\phantom{\angle BPC = 180 }- (90 - 74)`, wf(scene, 4, 'one hundred eighty')]]} />
            <EqSplit x={860} y={645} size={56} end={strikeAt + 4} parts={[[T`\angle BPC = 180 - 90 + 38 - 90 + 74`, wf(scene, 4, 'the two nineties')]]} />
            <EqSplit x={860} y={645} size={56} parts={[[T`\angle BPC = \textcolor{#ef4343}{\cancel{180 - 90 - 90}} + 38 + 74`, strikeAt + 4]]} />
            <EqSplit x={860} y={735} size={56} parts={[[T`38 + 74 =`, wf(scene, 5, 'thirty-eight')], [T`112`, wf(scene, 5, 'one hundred twelve')], [<span key="c" style={{ color: OK, fontWeight: 900 }}>✓</span>, wf(scene, 5, 'again')]]} lastColor={OK} />
          </Win>
          <Panel x={860} y={250} w={1000} h={290} start={L7} color={VIO} />
          <Label x={1360} y={290} start={L7 + 6} size={60} weight={900} color={VIO}>When to use it</Label>
          <Label x={890} y={400} center={false} w={940} start={wf(scene, 6, 'when equal sides')} size={56} weight={800}>equal sides hang off both ends of one side (BC)</Label>
        </>
      )}
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ y: number; start: number; dimAt?: number; letter: string; val: string; children: React.ReactNode }> = ({ y, start, dimAt = INF, letter, val, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 8) * (1 - 0.4 * ease(f, dimAt, 10));
  return (
    <div style={{ position: 'absolute', left: 860, top: y, width: 1020, height: 170, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ position: 'absolute', left: 18, top: 14, display: 'flex', alignItems: 'center', gap: 10, background: RED, color: '#fff', borderRadius: 999, padding: '4px 24px 4px 8px', fontSize: 52, fontWeight: 900 }}>
        <span style={{ width: 62, height: 62, borderRadius: '50%', background: '#fff', color: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>{letter}</span>
        <span>{val}°</span>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Q = proj(F2, L_Q);
  const L = (i: number) => at(scene, i);
  const aT = wf(scene, 0, 'fifty-two', 0, 6);
  const apb = wf(scene, 2, 'angle a p b');
  const cArc = L(3) + 4;
  const arrow = wf(scene, 3, 'copied');
  const struck = wf(scene, 4, 'nothing copies');
  const glow112 = wf(scene, 4, 'angle sum');
  const dArcs = wf(scene, 5, 'both equal angles');
  const pP = Q.P;
  const lbB = fracAt(Q.B, Q.A, Q.C, 0.45, 160);
  const ax1: P2 = [lbB[0] + 40, lbB[1] + 12];
  const ang1 = Math.atan2(pP[1] - ax1[1], pP[0] - ax1[0]);
  const ax2: P2 = [pP[0] - 30 * Math.cos(ang1), pP[1] - 30 * Math.sin(ang1)];
  const g112 = pl(f, glow112, 50);
  const win = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b - 6, 6));
  const oA = win(aT, L(1));
  const o68 = win(apb, L(3));
  const oC = win(cArc, L(5) + 30);
  const o112 = Math.max(win(apb, L(3)), win(glow112, L(5)));
  const oD = ease(f, dArcs, 10);
  return (
    <>
      <Svg>
        <Base Q={Q} tickO={0} />
        {/* A: 52 at C */}
        <Arc v={Q.C} a={Q.B} b={Q.A} r={42} color={RED} o={oA} fill={0.25} />
        <CLab Q={Q} text="52°" color={RED} o={oA} />
        {/* B: the neighbour angle APB (68) and the real 112 */}
        <Arc v={Q.P} a={Q.A} b={Q.B} r={64} color={RED} o={o68} fill={0.25} />
        <Lab p={bisAt(Q.P, Q.A, Q.B, 118)} text="68°" color={RED} o={o68} />
        <Arc v={Q.P} a={Q.B} b={Q.C} r={52 + 8 * g112} color={OK} o={o112} w={6 + 5 * g112} fill={0.2 + 0.2 * g112} />
        <Seg a={bisAt(Q.P, Q.B, Q.C, 52)} b={[bisAt(Q.P, Q.B, Q.C, 112)[0], bisAt(Q.P, Q.B, Q.C, 112)[1] - 28]} color={OK} w={4} o={o112} />
        <Lab p={bisAt(Q.P, Q.B, Q.C, 112)} text="112°" color={OK} o={o112} scale={1 + 0.12 * g112} />
        {/* C: 76 at B, dashed arrow to P */}
        <Arc v={Q.B} a={Q.A} b={Q.C} r={110} color={RED} o={oC} fill={0.2} />
        <Lab p={lbB} text="76°" color={RED} o={oC} />
        {f >= arrow && f < L(5) + 40 && (
          <g opacity={ease(f, arrow, 10) * (1 - ease(f, struck + 20, 14))}>
            <Seg a={ax1} b={ax2} color={RED} w={7} dash="16 12" />
            <polygon points={`${pP[0]},${pP[1]} ${pP[0] - 34 * Math.cos(ang1 - 0.45)},${pP[1] - 34 * Math.sin(ang1 - 0.45)} ${pP[0] - 34 * Math.cos(ang1 + 0.45)},${pP[1] - 34 * Math.sin(ang1 + 0.45)}`} fill={RED} />
            <Lab p={[(ax1[0] + pP[0]) / 2, (ax1[1] + pP[1]) / 2 - 46]} text="?" color={RED} size={60} />
          </g>
        )}
        {f >= struck && f < struck + 34 && (
          <g opacity={1 - ease(f, struck + 20, 14)}>
            <line x1={ax1[0] - 8} y1={ax1[1] - 8} x2={ax1[0] + (pP[0] - ax1[0]) * ease(f, struck, 12)} y2={ax1[1] + (pP[1] - ax1[1]) * ease(f, struck, 12)} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={0.5} />
          </g>
        )}
        {/* D: the two 52s */}
        <Arc v={Q.A} a={Q.B} b={Q.C} r={70} color={GRN} o={oD} w={6 + 4 * pl(f, dArcs, 50)} fill={0.25} />
        <Arc v={Q.C} a={Q.B} b={Q.A} r={42} color={GRN} o={oD} w={6 + 4 * pl(f, dArcs, 50)} fill={0.25} />
        <Lab p={bisAt(Q.A, Q.B, Q.C, 128)} text="52°" color={GRN} o={oD} />
        <CLab Q={Q} text="52°" color={GRN} o={oD} />
      </Svg>
      <TCard y={140} start={0} dimAt={L(1)} letter="A" val="52">
        <EqSplit x={290} y={8} size={56} parts={[[T`\angle BCA = 52^\circ`, wf(scene, 0, 'angle b c a')]]} />
        <Label x={24} y={92} center={false} size={50} color={RED} start={wf(scene, 0, 'not at p')}>at C, not at P</Label>
      </TCard>
      <TCard y={318} start={L(1)} dimAt={L(3)} letter="B" val="68">
        <EqSplit x={290} y={8} size={56} parts={[[T`52 + 16 =`, wf(scene, 1, 'add')], [T`68`, wf(scene, 1, 'and sixteen', 1)]]} />
        <Chip x={24} y={92} start={wf(scene, 1, 'forget')} color={RED} soft size={48} pad="0 20px">forgot 180 −</Chip>
        <EqSplit x={440} y={84} size={52} parts={[[T`\angle APB = 68^\circ`, apb + 8]]} color={C.muted} />
      </TCard>
      <TCard y={496} start={L(3)} dimAt={L(5)} letter="C" val="76">
        <EqSplit x={290} y={8} size={56} parts={[[T`\angle ABC = 76^\circ`, wf(scene, 3, 'angle a b c')]]} />
        <Chip x={24} y={92} start={arrow} color={RED} soft size={48} pad="0 20px">copied to P?</Chip>
        <Strike x={20} y={120} w={310} start={struck} />
      </TCard>
      <TCard y={674} start={L(5)} letter="D" val="104">
        <EqSplit x={290} y={8} size={56} parts={[[T`180 - 76 =`, wf(scene, 5, 'one hundred eighty')], [T`104`, wf(scene, 5, 'seventy-six', 0, 16)]]} />
        <EqSplit x={24} y={80} size={56} parts={[[T`52 + 52 =`, wf(scene, 6, 'fifty-two')], [T`104`, wf(scene, 6, "that's")]]} />
        <Chip x={470} y={92} start={wf(scene, 6, 'step')} color={AMB} soft size={48} pad="0 20px">a step on the way</Chip>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; s2?: number; s3?: number; sz?: number }> = ({ x, y, w, s2 = 0, s3 = 0, sz = 48 }) => {
  const f = useCurrentFrame();
  const v = (s: number) => ({ opacity: ease(f, s, 10) });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In quadrilateral <Tex tex="ABCD" size={sz} />,{' '}
      <span style={{ whiteSpace: 'nowrap' }}><Tex tex="AB = BC = CD" size={sz} />,</span>{' '}
      <span style={v(s2)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\angle ABC = 64^\circ`} size={sz} /></span> and <Tex tex={T`\angle BCD = 136^\circ`} size={sz} />.</span>{' '}
      <span style={v(s3)}>Find <Tex tex={T`\angle BPC`} size={sz} />.</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Q = proj(F3, L_Q);
  const z = zOf(L_Q);
  const tk = wf(scene, 0, 'sides');
  const s64 = wf(scene, 1, 'sixty-four');
  const s136 = wf(scene, 1, 'one hundred thirty-six');
  const fnd = wf(scene, 1, 'find');
  return (
    <>
      <Svg>
        <Base Q={Q} tick={[pl(f, tk, 44), pl(f, tk + 8, 44), pl(f, tk + 16, 44)]} />
        <Given Q={Q} f={f} z={z} v={['64', '136']} tB={s64} tC={s136} pB={pl(f, s64, 40)} pC={pl(f, s136, 40)} />
      </Svg>
      <Chip x={880} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={880} y={290} w={1000} s2={s64} s3={fnd} />
      <Chip x={880} y={650} start={fnd} color={AMB} soft size={56}><Tex tex={T`\angle BPC = \;?`} size={56} color={AMB} /></Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const Q = proj(F3, L_T);
  return (
    <>
      <Svg>
        <Base Q={Q} />
        <Given Q={Q} f={999} z={zOf(L_T)} v={['64', '136']} />
      </Svg>
      <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={60} y={280} w={820} s2={0} s3={0} />
      <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const t = ease(f, 6, 34);
  const k = ease(f, at(scene, 2), 34);
  const lay: Lay = { s: 1.1 * (1 + 0.9 * k), bx: 110, by: 650 };
  const Q = proj(mix(F3, F4, t), lay);
  const z = zOf(L_Q);
  const far = 1 - k, near = 1 - k;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const c58 = w(0, 'fifty-eight', 0, 0, 0);
  const b22 = w(1, 'twenty-two', 0, 0, 0);
  const flash = pl(f, L4 + 2, 40);
  return (
    <>
      <Svg>
        <Tint pts={[Q.A, Q.B, Q.C]} color={GRN} o={0.2 * ease(f, 4, 14) * near} />
        <Tint pts={[Q.B, Q.C, Q.D]} color={VIO} o={0.2 * ease(f, at(scene, 1), 14) * far} />
        <Tint pts={[Q.B, Q.P, Q.C]} color={AMB} o={0.35 * ease(f, at(scene, 2), 14)} />
        <Base Q={Q} far={far} near={near} tickO={far} />
        <Given Q={Q} f={f} z={z} v={['64', '136']} oB={near} oC={far} />
        <Arc v={Q.C} a={Q.B} b={Q.P} r={42} color={GRN} o={ease(f, c58, 10)} fill={0.25} />
        <CLab Q={Q} text="58°" color={GRN} o={ease(f, c58, 10)} />
        <Arc v={Q.B} a={Q.C} b={Q.P} r={80} color={VIO} o={ease(f, b22, 10)} fill={0.25} />
        <Lab p={bisAt(Q.B, Q.C, Q.P, 150 + 80 * k)} text="22°" color={VIO} o={ease(f, b22, 10)} />
        <Arc v={Q.P} a={Q.B} b={Q.C} r={52 + 6 * flash} color={OK} o={ease(f, L4 + 2, 8)} w={7 + 4 * flash} fill={0.25} />
        <Lab p={fracAt(Q.P, Q.B, Q.C, 0.3, 125)} text="100°" color={OK} o={ease(f, L4 + 2, 8)} scale={Math.min(1.3, pop(f, L4 + 2))} />
      </Svg>
      <Win from={0} to={L5}>
        <EqSplit x={880} y={160} parts={[[T`180 - 64 =`, w(0, 'one hundred eighty')], [T`116`, w(0, 'one hundred sixteen')]]} />
        <EqSplit x={880} y={235} parts={[[T`116 \div 2 =`, w(0, 'half')], [T`58`, c58]]} lastColor={GRN} />
        <EqSplit x={880} y={340} parts={[[T`180 - 136 =`, w(1, 'one hundred eighty')], [T`44`, w(1, 'forty-four')]]} />
        <EqSplit x={880} y={415} parts={[[T`44 \div 2 =`, w(1, 'half')], [T`22`, b22]]} lastColor={VIO} />
        <EqSplit x={880} y={520} parts={[[T`58 + 22 =`, w(2, 'fifty-eight')], [T`80`, w(2, 'eighty')]]} />
        <EqSplit x={880} y={610} parts={[[T`180 - 80 =`, w(2, 'take that')], [<Swap key="s" a={T`100^\circ`} at={L4 + 2} size={60} />, w(2, 'angle b p c')]]} />
        <Confetti x={1620} y={700} start={end} seed={9} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={880} y={200} size={56} parts={[[T`64 \div 2 + 136 \div 2 =`, w(4, 'half of')], [T`32 + 68`, w(4, 'thirty-two')]]} />
        <EqSplit x={880} y={320} size={64} parts={[[T`32 + 68 =`, w(4, 'sixty-eight', 0, 10)], [T`100`, w(4, 'one hundred')], [<span key="c" style={{ color: OK, fontWeight: 900 }}>✓</span>, w(4, 'again')]]} lastColor={OK} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Q = proj(F2, L_Q);
  const L2 = at(scene, 1);
  return (
    <>
      <Svg>
        <Tint pts={[Q.A, Q.B, Q.C]} color={GRN} o={(0.2 - 0.12 * ease(f, L2, 12)) * ease(f, wf(scene, 0, 'isosceles'), 14)} />
        <Tint pts={[Q.B, Q.C, Q.D]} color={VIO} o={(0.2 - 0.12 * ease(f, L2, 12)) * ease(f, wf(scene, 0, 'isosceles'), 14)} />
        <Tint pts={[Q.B, Q.P, Q.C]} color={AMB} o={0.4 * ease(f, L2, 14)} />
        <Base Q={Q} tick={[0, 0, 0]} />
      </Svg>
      <Panel x={860} y={170} w={1020} h={300} start={0} color={GRN} />
      <Label x={890} y={190} center={false} start={wf(scene, 0, 'equal sides')} size={56} weight={900}>Equal sides at a corner</Label>
      <Label x={890} y={285} center={false} start={wf(scene, 0, 'isosceles')} size={56} weight={900} color={GRN}>→ isosceles triangle</Label>
      <Label x={890} y={380} center={false} start={wf(scene, 0, 'equal base')} size={56} weight={900} color={VIO}>→ equal base angles</Label>
      <Panel x={860} y={520} w={1020} h={230} start={L2} color={AMB} />
      <Label x={890} y={540} center={false} start={wf(scene, 1, 'then')} size={56} weight={900}>Then: angle sum</Label>
      <Label x={890} y={635} center={false} start={wf(scene, 1, 'small triangle')} size={56} weight={900} color={AMB}>in the small triangle</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep those pencils busy!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-abc': SolABC,
  'sol1-bcd': SolBCD,
  'sol1-bpc': SolBPC,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure with a glowing "?" at P. No answer, no choices.
export const Thumb: React.FC = () => {
  const Q = proj(F1, { s: 1.1, bx: 30, by: 480 });
  const q = Q.P;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['What\u2019s at', <span key="u">the <span style={{ color: AMB }}>X</span>?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <Base Q={Q} pdot />
          <Given Q={Q} f={999} z={1} v={['76', '148']} />
          <circle cx={q[0]} cy={q[1] + 60} r={42} fill={AMB} opacity={0.95} />
          <text x={q[0]} y={q[1] + 62} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill="#fff">?</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
