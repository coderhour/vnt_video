import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-three-corner-incircles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281';
const VIO = '#7b61ff';
const AMB = '#f5a524';
const OK = C.green;
const RED = C.red;
const BLU = '#3c83f6';
const PNK = '#e0449a';
const INK = '#333333';
const COL = [GRN, VIO, AMB]; // corner colors: top (across 21), lower-left (across 20), lower-right (across 13)
const OFFL = -1000; // "already there"

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json; tokens keep hyphens, e.g. "twenty-one"). */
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

const cc = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;

// ---------- geometry ----------
type P = [number, number];
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dst = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Corners V[0] = top (across the long side 21), V[1] = lower-left, V[2] = lower-right. a[k] = side across corner k. */
const geo = (V: P[]) => {
  const a = [dst(V[1], V[2]), dst(V[2], V[0]), dst(V[0], V[1])];
  const per = a[0] + a[1] + a[2];
  const s = per / 2;
  const I: P = [(a[0] * V[0][0] + a[1] * V[1][0] + a[2] * V[2][0]) / per, (a[0] * V[0][1] + a[1] * V[1][1] + a[2] * V[2][1]) / per];
  const area = Math.abs((V[1][0] - V[0][0]) * (V[2][1] - V[0][1]) - (V[2][0] - V[0][0]) * (V[1][1] - V[0][1])) / 2;
  const r = area / s;
  const small = [0, 1, 2].map((i) => {
    const k = (s - a[i]) / s;
    return { k, c: mix(V[i], I, k), r: k * r, A: mix(V[i], V[(i + 1) % 3], k), B: mix(V[i], V[(i + 2) % 3], k) };
  });
  // touch points of the big circle: tp[i][0] on the side from corner i to the next corner, tp[i][1] to the previous one
  const tp = [0, 1, 2].map((i) => {
    const t = s - a[i];
    const toward = (j: number): P => mix(V[i], V[j], t / dst(V[i], V[j]));
    return [toward((i + 1) % 3), toward((i + 2) % 3)] as [P, P];
  });
  // where the cut line of corner i touches the big circle
  const tc = [0, 1, 2].map((i) => {
    const p = V[(i + 1) % 3], q = V[(i + 2) % 3];
    let nx = -(q[1] - p[1]), ny = q[0] - p[0];
    const l = Math.hypot(nx, ny);
    nx /= l; ny /= l;
    if ((V[i][0] - I[0]) * nx + (V[i][1] - I[1]) * ny < 0) { nx = -nx; ny = -ny; }
    return [I[0] + r * nx, I[1] + r * ny] as P;
  });
  const cen: P = [(V[0][0] + V[1][0] + V[2][0]) / 3, (V[0][1] + V[1][1] + V[2][1]) / 3];
  return { a, s, I, r, small, tp, tc, cen };
};

/** Triangle from unit coordinates (y up): top, lower-left, lower-right. */
const unitV = (u: P[], S: number, ox: number, oy: number): P[] => u.map(([x, y]) => [ox + S * x, oy - S * y] as P);
const TRUE_U: P[] = [[5, 12], [0, 0], [21, 0]];
const VAR_U: P[] = [[5.6, 4.2], [0, 0], [20, 0]];
const VAR_OFF: P[] = [[5.6, 3.0], [0, 0], [20, 0]]; // off-scale variant figure (pre-pause), no ruler leak
const REC_U: P[] = [[3, 7], [0, 0], [11, 0]];
const OFF_N: P[] = [[800, 450], [380, 760], [1500, 760]]; // off-scale pre-pause triangle (px)
const offV = (s: number, ox: number, oy: number): P[] => OFF_N.map(([x, y]) => [ox + (x - 380) * s, oy + (y - 500) * s] as P);

const TV = unitV(TRUE_U, 36, 130, 760); // true-scale figure used from the solutions on
const TG = geo(TV);

// ---------- svg primitives ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const Seg: React.FC<{ a: P; b: P; color: string; w?: number; start: number; end?: number; dur?: number; dash?: string; op?: number }> = ({ a, b, color, w = 10, start, end = INF, dur = 14, dash, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const o = op * (1 - ease(f, end - 6, 6));
  const q = mix(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

/** Sweeping highlight along a segment: opacity pulses once. */
const Flash: React.FC<{ a: P; b: P; color: string; w?: number; start: number; len?: number }> = ({ a, b, color, w = 16, start, len = 34 }) => {
  const f = useCurrentFrame();
  const u = (f - start) / len;
  if (u < 0 || u > 1) return null;
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={Math.sin(Math.PI * u)} />;
};

const Dot: React.FC<{ p: P; r?: number; color: string; start: number; end?: number }> = ({ p, r = 11, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.15, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} />;
};

const Txt: React.FC<{ p: P; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ p, start, end = INF, size = 52, color = INK, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={p[0]} y={p[1]} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">
      {children}
    </text>
  );
};

/** Equal-length tick marks (n strokes) across the middle of a segment. */
const Ticks: React.FC<{ a: P; b: P; n: number; color: string; start: number }> = ({ a, b, n, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m = mix(a, b, 0.5);
  const d = [(b[0] - a[0]) / dst(a, b), (b[1] - a[1]) / dst(a, b)];
  const nrm = [-d[1], d[0]];
  const o = ease(f, start, 8);
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 14;
        const cx = m[0] + d[0] * off, cy = m[1] + d[1] * off;
        return <line key={i} x1={cx - nrm[0] * 14} y1={cy - nrm[1] * 14} x2={cx + nrm[0] * 14} y2={cy + nrm[1] * 14} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** An angle arc at vertex v between the directions to p1 and p2. */
const Arc: React.FC<{ v: P; p1: P; p2: P; rad: number; color: string; start: number; w?: number }> = ({ v, p1, p2, rad, color, start, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0]);
  let a2 = Math.atan2(p2[1] - v[1], p2[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  a2 = a1 + d * ease(f, start, 14);
  const x1 = v[0] + rad * Math.cos(a1), y1 = v[1] + rad * Math.sin(a1);
  const x2 = v[0] + rad * Math.cos(a2), y2 = v[1] + rad * Math.sin(a2);
  return <path d={`M ${x1} ${y1} A ${rad} ${rad} 0 ${Math.abs(d * ease(f, start, 14)) > Math.PI ? 1 : 0} ${d > 0 ? 1 : 0} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
};

type FigProps = {
  V: P[];
  inc?: number; incEnd?: number;
  cut?: number[]; tint?: number[]; q?: number[]; sm?: number[]; smEnd?: number;
  lab?: [string, number][];
  tintOp?: number; labSize?: number; qSize?: number; qOff?: P[];
  outline?: number; dim?: number;
};
/** The triangle, its (soft) incircle, the three cut lines with tinted corner triangles, "?" marks and the small circles. */
const Fig: React.FC<FigProps> = ({ V, inc = INF, incEnd = INF, cut = [INF, INF, INF], tint = [INF, INF, INF], q = [INF, INF, INF], sm = [INF, INF, INF], smEnd = INF, lab = [], tintOp = 0.26, labSize = 52, qSize = 56, qOff, outline = OFFL, dim = 1 }) => {
  const f = useCurrentFrame();
  const g = geo(V);
  const circ = 2 * Math.PI * g.r;
  const ip = ease(f, inc, 26);
  return (
    <g opacity={dim * ease(f, outline, 10)}>
      <polygon points={V.map((p) => p.join(',')).join(' ')} fill="#ffffff" stroke="#5b647d" strokeWidth={7} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => {
        const sc = g.small[i];
        const tp = ease(f, tint[i], 14);
        return tp > 0 ? <polygon key={i} points={[V[i], sc.A, sc.B].map((p) => p.join(',')).join(' ')} fill={COL[i]} opacity={tp * tintOp} /> : null;
      })}
      {f >= inc && f < incEnd && (
        <circle cx={g.I[0]} cy={g.I[1]} r={g.r} fill="none" stroke="#9aa4bd" strokeWidth={7} strokeDasharray={circ} strokeDashoffset={circ * (1 - ip)} transform={`rotate(-90 ${g.I[0]} ${g.I[1]})`} opacity={1 - ease(f, incEnd - 6, 6)} />
      )}
      {[0, 1, 2].map((i) => {
        const sc = g.small[i];
        return <Seg key={i} a={sc.A} b={sc.B} color={COL[i]} w={7} start={cut[i]} dur={18} />;
      })}
      {[0, 1, 2].map((i) => {
        const sc = g.small[i];
        if (f < sm[i] || f >= smEnd) return null;
        const cr = 2 * Math.PI * sc.r;
        const p = ease(f, sm[i], 20);
        return (
          <g key={i} opacity={1 - ease(f, smEnd - 6, 6)}>
            <circle cx={sc.c[0]} cy={sc.c[1]} r={sc.r} fill={COL[i]} fillOpacity={0.18 * p} />
            <circle cx={sc.c[0]} cy={sc.c[1]} r={sc.r} fill="none" stroke={COL[i]} strokeWidth={7} strokeDasharray={cr} strokeDashoffset={cr * (1 - p)} transform={`rotate(-90 ${sc.c[0]} ${sc.c[1]})`} />
          </g>
        );
      })}
      {[0, 1, 2].map((i) => {
        const sc = g.small[i];
        const o = qOff ? qOff[i] : ([0, 0] as P);
        return <Txt key={i} p={[sc.c[0] + o[0], sc.c[1] + o[1]]} start={q[i]} size={qSize} color={COL[i]}>?</Txt>;
      })}
      {lab.map(([t, s], k) => {
        if (!t) return null;
        const p = V[(k + 1) % 3], qq = V[(k + 2) % 3];
        const m = mix(p, qq, 0.5);
        let nx = -(qq[1] - p[1]), ny = qq[0] - p[0];
        const l = Math.hypot(nx, ny);
        nx /= l; ny /= l;
        if ((m[0] - g.cen[0]) * nx + (m[1] - g.cen[1]) * ny < 0) { nx = -nx; ny = -ny; }
        const off = 26 + Math.abs(nx) * (t.length * labSize * 0.32) + Math.abs(ny) * labSize * 0.5;
        return <Txt key={k} p={[m[0] + nx * off, m[1] + ny * off]} start={s} size={labSize} color={INK}>{t}</Txt>;
      })}
    </g>
  );
};

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One KaTeX row whose text is swapped stage by stage (unspoken terms are \phantom): [frame, tex][]. */
const Prog: React.FC<{ x: number; y: number; stages: [number, string][]; size?: number; end?: number; color?: string }> = ({ x, y, stages, size = 60, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < stages[0][0] || f >= end) return null;
  let cur = stages[0];
  for (const s of stages) if (f >= s[0]) cur = s;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, stages[0][0], 10)) * 16}px)`, opacity: ease(f, stages[0][0], 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={cur[1]} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, children }) => {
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 84 : 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- the question card and choices ----------
const CARD_X = 880, CARD_Y = 150, CARD_W = 980, CH_Y = 672;
const frac = (n: number, d: number) => T`\dfrac{${n}}{${d}}`;
const CH: [number, number][] = [[7, 9], [14, 9], [7, 3], [28, 9], [14, 3]];
const QCard: React.FC<{ m1?: number; m2?: number; m3?: number; m4?: number }> = ({ m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: CARD_X, top: CARD_Y, width: CARD_W, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A triangle has side lengths 13, 20, and 21. Three lines are drawn tangent to its {mk(m1, 'inscribed circle')}, {mk(m2, 'one parallel to each side')}. Each line {mk(m3, 'cuts off a small triangle')} at a corner. {mk(m4, 'What is the sum of the radii')} of the inscribed circles of the three small triangles?
    </div>
  );
};
const ChoiceRow: React.FC<{ x?: number; y?: number; pulses?: number[]; greenAt?: number; start?: number; fadeStart?: number }> = ({ x = CARD_X, y = CH_Y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map(([n, d], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={frac(n, d)} size={48} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};
const SmallChoices: React.FC<{ x: number; y: number; start: number; red?: Record<number, number>; greenAt?: number }> = ({ x, y, start, red = {}, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map(([n, d], i) => {
        const rd = red[i] !== undefined && f >= red[i];
        const green = i === 4 && f >= greenAt;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, background: green ? OK : C.card, color: green ? '#fff' : rd ? RED : C.ink, border: `4px solid ${rd ? RED : green ? OK : 'transparent'}`, borderRadius: 18, padding: '4px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: rd ? RED : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={frac(n, d)} size={48} color={green ? '#fff' : rd ? RED : C.ink} />
            {rd ? <div style={{ position: 'absolute', left: 6, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)', width: `calc(${ease(f, red[i], 10) * 100}% - 12px)` }} /> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const V = offV(1.25, 260, 380);
  return (
    <>
      <Svg>
        <Fig V={V} lab={[['21', wf(scene, 0, 'twenty-one')], ['20', wf(scene, 0, 'twenty')], ['13', wf(scene, 0, 'thirteen')]]} />
      </Svg>
      <Chip x={960} y={190} center soft color={VIO} start={wf(scene, 0, 'whole-number')} size={56}>Area = whole number?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const V = offV(lerp(1.25, 0.72, k), lerp(260, 40, k), lerp(380, 400, k));
  const pulses = [wf(scene, 4, 'seven'), wf(scene, 4, 'fourteen'), wf(scene, 4, 'seven', 0, 0, 1), wf(scene, 5, 'twenty-eight'), wf(scene, 5, 'fourteen')];
  return (
    <>
      <Svg>
        <Fig V={V} lab={[['21', OFFL], ['20', OFFL], ['13', OFFL]]}
          inc={wf(scene, 1, 'inscribed')}
          cut={[wf(scene, 2, 'line'), wf(scene, 2, 'parallel'), wf(scene, 2, 'each', 0, 0, 1)]}
          tint={[wf(scene, 2, 'cuts'), wf(scene, 2, 'small'), wf(scene, 2, 'corner')]}
          q={[wf(scene, 3, 'three'), wf(scene, 3, 'small'), wf(scene, 3, 'triangles')]} qOff={[[0, -44], [0, 0], [0, 0]]} />
      </Svg>
      <QCard m1={wf(scene, 1, 'inscribed')} m2={wf(scene, 2, 'parallel')} m3={wf(scene, 2, 'cuts')} m4={wf(scene, 3, 'sum')} />
      <ChoiceRow pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const V = offV(0.72, 40, 400);
  const g = geo(V);
  const pf = [wf(scene, 0, 'corner'), wf(scene, 0, 'own', 0, 0, 1), wf(scene, 0, 'circle')];
  const tcS = wf(scene, 2, 'touches');
  return (
    <>
      <Svg>
        <Fig V={V} lab={[['21', OFFL], ['20', OFFL], ['13', OFFL]]} inc={OFFL} cut={[OFFL, OFFL, OFFL]} tint={[OFFL, OFFL, OFFL]} q={[OFFL, OFFL, OFFL]} qOff={[[0, -44], [0, 0], [0, 0]]} />
        {[0, 1, 2].map((i) => (
          <PulsePoly key={i} pts={[V[i], g.small[i].A, g.small[i].B]} color={COL[i]} start={pf[i]} />
        ))}
        <Seg a={g.small[1].A} b={g.small[1].B} color={COL[1]} w={16} start={tcS} />
        <Dot p={g.tc[1]} r={14} color={COL[1]} start={tcS + 8} />
      </Svg>
      <QCard />
      <ChoiceRow />
      <Eq x={60} y={700} start={wf(scene, 1, 'add')} tex={T`r_1 + r_2 + r_3 = \;?`} size={64} />
    </>
  );
};
const PulsePoly: React.FC<{ pts: P[]; color: string; start: number }> = ({ pts, color, start }) => {
  const f = useCurrentFrame();
  const u = (f - start) / 34;
  if (u < 0 || u > 1) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={14} strokeLinejoin="round" opacity={Math.sin(Math.PI * u)} />;
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 20);
  const V = offV(lerp(0.72, 0.35, k), lerp(40, 360, k), lerp(400, 150, k));
  return (
    <>
      <Svg>
        <Fig V={V} lab={[['21', OFFL], ['20', OFFL], ['13', OFFL]]} inc={OFFL} cut={[OFFL, OFFL, OFFL]} tint={[OFFL, OFFL, OFFL]} q={[OFFL, OFFL, OFFL]} qOff={[[0, -40], [0, 0], [0, 0]]} labSize={50} qSize={50} />
      </Svg>
      <QCard />
      <ChoiceRow />
      <Countdown scene={scene} seconds={5} x={430} y={610} tick={TICK} />
    </>
  );
};

// ---------- solution 1: tangent pieces ----------
const piecePts = (g: ReturnType<typeof geo>, i: number): [P, P] => [g.tp[i][0], g.tp[i][1]];
const PieceSegs: React.FC<{ V: P[]; g: ReturnType<typeof geo>; i: number; start: number; ticks?: boolean; w?: number }> = ({ V, g, i, start, ticks = false, w = 12 }) => {
  const [p1, p2] = piecePts(g, i);
  return (
    <>
      <Seg a={V[i]} b={p1} color={COL[i]} w={w} start={start} />
      <Seg a={V[i]} b={p2} color={COL[i]} w={w} start={start} />
      {ticks && <Ticks a={V[i]} b={p1} n={1} color={COL[i]} start={start + 12} />}
      {ticks && <Ticks a={V[i]} b={p2} n={1} color={COL[i]} start={start + 12} />}
    </>
  );
};
const wedge = (V: P[], g: ReturnType<typeof geo>, i: number, t = 0.4): P => mix(V[i], g.I, t);

const SolPieces: SceneComponent = ({ scene }) => {
  const V = TV, g = TG;
  const L = (i: number) => at(scene, i);
  const t1 = wf(scene, 0, 'tangent');
  const t2 = wf(scene, 1, 'two', 0, 0, 0);
  const six = wf(scene, 2, 'six'), sev = wf(scene, 2, 'seven'), fou = wf(scene, 2, 'fourteen');
  const flash = [wf(scene, 3, 'thirteen'), wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty-one')];
  return (
    <>
      <Svg>
        <Fig V={V} inc={OFFL} lab={[['21', OFFL], ['20', OFFL], ['13', OFFL]]} />
        {[0, 1, 2].flatMap((i) => [g.tp[i][0], g.tp[i][1]]).map((p, k) => <Dot key={k} p={p} r={10} color="#5b647d" start={OFFL} />)}
        <PieceSegs V={V} g={g} i={0} start={t1} ticks />
        <PieceSegs V={V} g={g} i={1} start={t2} />
        <PieceSegs V={V} g={g} i={2} start={t2 + 4} />
        <Txt p={wedge(V, g, 0, 0.36)} start={six} color={COL[0]} size={56}>6</Txt>
        <Txt p={wedge(V, g, 1, 0.42)} start={sev} color={COL[1]} size={56}>7</Txt>
        <Txt p={wedge(V, g, 2, 0.4)} start={fou} color={COL[2]} size={56}>14</Txt>
        <Flash a={V[0]} b={V[1]} color="#ff6b3d" start={flash[0]} />
        <Flash a={V[0]} b={V[2]} color="#ff6b3d" start={flash[1]} />
        <Flash a={V[1]} b={V[2]} color="#ff6b3d" start={flash[2]} />
      </Svg>
      <EqSplit x={1000} y={190} parts={[[T`13 + 20 + 21 =`, wf(scene, 1, 'all')], ['54', wf(scene, 1, 'half')]]} />
      <EqSplit x={1000} y={290} parts={[[T`\dfrac{54}{2} =`, wf(scene, 1, 'perimeter')], ['27', wf(scene, 1, 'twenty-seven')]]} />
      <EqSplit x={1000} y={450} parts={[[T`27 - 21 =`, wf(scene, 2, 'minus')], [cc(GRN, '6'), six]]} />
      <EqSplit x={1000} y={540} parts={[[T`27 - 20 =`, six + 10], [cc(VIO, '7'), sev]]} />
      <EqSplit x={1000} y={630} parts={[[T`27 - 13 =`, sev + 10], [cc(AMB, '14'), fou]]} />
      <EqSplit x={1450} y={450} parts={[[T`6 + 7 =`, wf(scene, 3, 'six')], ['13', flash[0]]]} />
      <EqSplit x={1450} y={540} parts={[[T`6 + 14 =`, wf(scene, 3, 'six', 0, 0, 1)], ['20', flash[1]]]} />
      <EqSplit x={1450} y={630} parts={[[T`7 + 14 =`, wf(scene, 3, 'seven', 0, 0, 1)], ['21', flash[2]]]} />
      <Label x={1450} y={380} start={L(3)} size={50} color={C.muted} center={false}>check</Label>
    </>
  );
};

// ---------- solution 1: perimeter ----------
const SolPerimeter: SceneComponent = ({ scene }) => {
  const V = TV, g = TG;
  const sc = g.small[0];
  const Pp = sc.A, Qq = sc.B;
  const tpL = g.tp[0][0], tpR = g.tp[0][1], Tc = g.tc[0];
  const l1 = wf(scene, 0, 'top');
  const l2 = wf(scene, 1, 'from', 0, 0);
  const swap = wf(scene, 2, 'swap');
  const u = ease(useCurrentFrame(), swap + 6, 40);
  const Z1 = mix(Tc, tpL, u), Z2 = mix(Tc, tpR, u);
  return (
    <>
      <Svg>
        <Fig V={V} inc={OFFL} lab={[['21', OFFL], ['20', OFFL], ['13', OFFL]]}
          cut={[l1, wf(scene, 3, 'two'), wf(scene, 3, 'two', 0, 0, 1)]}
          tint={[l1, wf(scene, 3, 'two'), wf(scene, 3, 'two', 0, 0, 1)]} tintOp={0.3} />
        <Flash a={V[1]} b={V[2]} color="#ff6b3d" start={wf(scene, 0, 'twenty-one')} len={50} />
        {/* the two ends of the cut line: equal tangent pieces */}
        <Seg a={Pp} b={tpL} color={BLU} w={13} start={l2} end={swap} />
        <Seg a={Pp} b={Tc} color={BLU} w={13} start={l2 + 4} end={swap + 6} />
        <Seg a={Qq} b={tpR} color={PNK} w={13} start={l2 + 10} end={swap} />
        <Seg a={Qq} b={Tc} color={PNK} w={13} start={l2 + 14} end={swap + 6} />
        <Ticks a={Pp} b={tpL} n={1} color={BLU} start={l2 + 20} />
        <Ticks a={Pp} b={Tc} n={1} color={BLU} start={l2 + 24} />
        <Ticks a={Qq} b={tpR} n={2} color={PNK} start={l2 + 30} />
        <Ticks a={Qq} b={Tc} n={2} color={PNK} start={l2 + 34} />
        {/* swap: the cut-line pieces swing onto the sides */}
        <Seg a={Pp} b={Z1} color={BLU} w={13} start={swap + 6} />
        <Seg a={Qq} b={Z2} color={PNK} w={13} start={swap + 6} />
        <Seg a={V[0]} b={tpL} color={GRN} w={13} start={swap + 50} />
        <Seg a={V[0]} b={tpR} color={GRN} w={13} start={swap + 50} />
        <Txt p={mix(V[0], tpL, 0.5)} start={wf(scene, 2, 'six')} color={GRN} size={52}>6</Txt>
        <Txt p={mix(V[0], tpR, 0.5)} start={wf(scene, 2, 'six')} color={GRN} size={52}>6</Txt>
      </Svg>
      <Chip x={1000} y={170} start={wf(scene, 0, 'small')} color={GRN} soft size={50}>top corner triangle</Chip>
      <EqSplit x={1000} y={290} parts={[[T`2 \times 6 =`, wf(scene, 2, 'two', 0, 0, 1)], [cc(GRN, '12'), wf(scene, 2, 'twelve')]]} />
      <EqSplit x={1000} y={400} parts={[[T`2 \times 7 =`, wf(scene, 3, 'two')], [cc(VIO, '14'), wf(scene, 3, 'fourteen')]]} />
      <EqSplit x={1000} y={510} parts={[[T`2 \times 14 =`, wf(scene, 3, 'two', 0, 0, 1)], [cc(AMB, '28'), wf(scene, 3, 'twenty-eight')]]} />
    </>
  );
};

// ---------- solution 1: scale ----------
const RBar: React.FC<{ g: ReturnType<typeof geo>; from: P; start: number; dur?: number; showLine?: number }> = ({ g, from, start, dur = 34, showLine = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const x0 = lerp(from[0], g.I[0], p), y0 = lerp(from[1], g.I[1], p);
  let off = 0;
  return (
    <g>
      {f >= showLine && <line x1={g.I[0]} y1={g.I[1]} x2={g.I[0] + g.r} y2={g.I[1]} stroke="#333" strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" opacity={ease(f, showLine, 8)} />}
      {f >= showLine && <circle cx={g.I[0]} cy={g.I[1]} r={7} fill="#333" opacity={ease(f, showLine, 8)} />}
      {f >= start && g.small.map((s, i) => {
        const x = x0 + off;
        off += s.r;
        return <line key={i} x1={x} y1={y0} x2={x + s.r} y2={y0} stroke={COL[i]} strokeWidth={18} strokeLinecap="butt" />;
      })}
    </g>
  );
};

const SolScale: SceneComponent = ({ scene }) => {
  const V = TV, g = TG;
  const cp = wf(scene, 0, 'parallel');
  const sm = [wf(scene, 3, 'radius'), wf(scene, 3, 'radius', 0, 10), wf(scene, 3, 'radius', 0, 20)];
  const barS = wf(scene, 4, 'add');
  const fr = (n: number, c: string) => cc(c, T`\dfrac{${n}}{54}`);
  const frS = (n: number, c: string) => cc(c, T`\dfrac{${n}}{\phantom{54}}`);
  const n12 = wf(scene, 1, 'twelve'), n14 = wf(scene, 1, 'fourteen'), n28 = wf(scene, 1, 'twenty-eight'), n54 = wf(scene, 1, 'fifty-four');
  const t12 = wf(scene, 2, 'twelve'), t14 = wf(scene, 2, 'fourteen'), t28 = wf(scene, 2, 'twenty-eight'), t54 = wf(scene, 2, 'fifty-four');
  const sc = wf(scene, 2, 'scales');
  return (
    <>
      <Svg>
        <Fig V={V} inc={OFFL} cut={[OFFL, OFFL, OFFL]} tint={[OFFL, OFFL, OFFL]} lab={[['21', OFFL], ['20', OFFL], ['13', OFFL]]} sm={sm} />
        <Arc v={V[1]} p1={V[0]} p2={V[2]} rad={70} color={GRN} start={cp} />
        <Arc v={g.small[0].A} p1={V[0]} p2={g.small[0].B} rad={46} color={GRN} start={cp + 6} />
        <RBar g={g} from={[1060, 700]} start={barS} showLine={barS + 30} />
      </Svg>
      <Eq x={1000} y={200} start={n12} end={n54} tex={frS(12, GRN)} size={72} />
      <Eq x={1230} y={200} start={n14} end={n54} tex={frS(14, VIO)} size={72} />
      <Eq x={1460} y={200} start={n28} end={n54} tex={frS(28, AMB)} size={72} />
      <Eq x={1000} y={200} start={n54} tex={fr(12, GRN)} size={72} />
      <Eq x={1230} y={200} start={n54} tex={fr(14, VIO)} size={72} />
      <Eq x={1460} y={200} start={n54} tex={fr(28, AMB)} size={72} />
      <EqSplit x={1000} y={400} parts={[[T`12 +`, t12], [T`14 +`, t14], [T`28 =`, t28], ['54', t54]]} />
      <EqSplit x={1000} y={520} parts={[[T`\dfrac{12}{54} + \dfrac{14}{54} + \dfrac{28}{54} =`, sc], ['1', wf(scene, 2, 'one')]]} size={60} lastColor={OK} />
      <Chip x={1000} y={720} start={wf(scene, 2, 'one')} color={OK} size={52}>the scales add to 1</Chip>
    </>
  );
};

// ---------- solution 1: radius ----------
/** "Area = sqrt(a x b x ...)" with only the first n factors visible (the rest are \phantom, so nothing shows early). */
const sqStages = (t: string[], n: number) => {
  const shown = t.slice(0, n).join(' \\times ');
  const hid = t.slice(n).map((x, i) => (n + i === 0 ? x : `\\times ${x}`)).join(' ');
  const body = n >= t.length ? shown : `${shown} \\phantom{${hid}}`;
  return T`\text{Area} = \sqrt{${body}}`;
};
const SQ1 = ['27', '6', '7', '14'];
const SolRadius: SceneComponent = ({ scene }) => {
  const V = TV, g = TG;
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Svg>
        <Fig V={V} inc={OFFL} cut={[OFFL, OFFL, OFFL]} tint={[OFFL, OFFL, OFFL]} sm={[OFFL, OFFL, OFFL]} lab={[['21', OFFL], ['20', OFFL], ['13', OFFL]]} />
        <RBar g={g} from={g.I} start={OFFL} showLine={OFFL} />
      </Svg>
      <Win from={0} to={L3 + 40}>
        <Prog x={1000} y={200} end={INF} stages={[[w(0, 'area'), sqStages(SQ1, 0)], [w(0, 'twenty-seven'), sqStages(SQ1, 1)], [w(0, 'six'), sqStages(SQ1, 2)], [w(0, 'seven'), sqStages(SQ1, 3)], [w(0, 'fourteen'), sqStages(SQ1, 4)]]} />
        <EqSplit x={1000} y={310} parts={[[T`=\;\sqrt{15876}`, w(1, 'seventy-six')]]} />
        <EqSplit x={1000} y={410} parts={[[T`=\;126`, w(1, 'exactly')]]} />
        <Chip x={1000} y={510} start={w(1, 'whole')} color={OK} soft size={52}>whole number ✓</Chip>
      </Win>
      <Win from={L3 + 10} to={INF}>
        <EqSplit x={1000} y={200} parts={[[T`\text{Area} =`, w(2, 'area')], [T`r \times`, w(2, 'radius')], ['27', w(2, 'perimeter')]]} />
        <EqSplit x={1000} y={330} parts={[[T`r_1 + r_2 + r_3 =`, w(2, 'radii')], [T`r =`, w(2, 'one')], [T`\dfrac{126}{27}`, w(2, 'twenty-six')]]} />
        <EqSplit x={1000} y={480} parts={[[T`=\;\dfrac{14}{3}`, w(3, 'fourteen')]]} size={84} lastColor={OK} />
        <ChoiceRow x={1000} y={690} greenAt={end} start={w(3, 'fourteen')} />
        <Confetti x={1700} y={540} start={end} seed={4} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: heights ----------
const Sol2: SceneComponent = ({ scene }) => {
  const V = TV, g = TG;
  const sc = g.small[0];
  const base = V[1][1];
  const hx = V[0][0];
  const foot: P = [hx, base];
  const dx = g.I[0];
  const top: P = [dx, base - 2 * g.r];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cutY = sc.A[1];
  return (
    <>
      <Svg>
        <Fig V={V} inc={OFFL} lab={[['21', OFFL], ['20', OFFL], ['13', OFFL]]} cut={[w(3, 'top'), INF, INF]} tint={[w(3, 'top'), INF, INF]} />
        <Seg a={V[1]} b={V[2]} color="#ff6b3d" w={14} start={w(0, 'side')} end={w(1, 'its')} />
        <Seg a={V[0]} b={foot} color={INK} w={7} dash="14 12" start={w(1, 'height')} />
        <Seg a={[dx, base]} b={top} color={AMB} w={12} start={w(2, 'diameter')} />
        <Txt p={[hx - 44, (V[0][1] + base) / 2]} start={w(1, 'twelve')} size={52} color={INK}>12</Txt>
        <Seg a={[hx + 36, V[0][1]]} b={[hx + 36, cutY]} color={GRN} w={10} start={w(3, 'eight')} />
        <Txt p={[dx + g.r + 12, base - g.r]} start={w(2, 'diameter')} size={48} color={AMB} anchor="start">diameter</Txt>
        <Txt p={[hx + 100, (V[0][1] + cutY) / 2 - 4]} start={w(3, 'eight')} size={50} color={GRN}>8/3</Txt>
        <Txt p={mix(V[0], g.tp[0][0], 0.5)} start={OFFL} color={GRN} size={52}>6</Txt>
        <Txt p={[mix(V[0], g.tp[0][0], 0.5)[0] - 60, mix(V[0], g.tp[0][0], 0.5)[1] - 4]} start={w(4, 'same')} color={OK} size={60}>✓</Txt>
      </Svg>
      <EqSplit x={1000} y={170} end={w(5, 'when')} parts={[[T`h =`, w(1, 'height')], [T`2 \times 126 / 21 =`, w(1, 'two')], ['12', w(1, 'twelve')]]} />
      <EqSplit x={1000} y={285} end={w(5, 'when')} parts={[[T`\text{diameter} =`, w(2, 'diameter')], [T`28/3`, w(2, 'twenty-eight')]]} />
      <EqSplit x={1000} y={400} end={w(5, 'when')} parts={[[T`12 - 28/3 =`, w(3, 'twelve')], [T`8/3`, w(3, 'eight')]]} />
      <EqSplit x={1000} y={515} end={w(5, 'when')} parts={[[T`(8/3) \div 12 =`, w(3, 'that\'s')], [T`2/9`, w(3, 'two')]]} />
      <EqSplit x={1000} y={630} end={w(5, 'when')} parts={[[T`2/9 =`, w(4, 'and')], [T`6/27`, w(4, 'six')]]} lastColor={OK} />
      <div style={{ position: 'absolute', left: 1000, top: 300, display: 'flex', flexDirection: 'column', gap: 40 }}>
        <Pick start={w(5, 'heights')} color={VIO}>one corner → heights</Pick>
        <Pick start={w(5, 'tangent')} color={GRN}>all three → tangent pieces</Pick>
      </div>
    </>
  );
};
const Pick: React.FC<{ start: number; color: string; children: React.ReactNode }> = ({ start, color, children }) => {
  const f = useCurrentFrame();
  if (f < start) return <div style={{ height: 90 }} />;
  const p = pop(f, start);
  return <div style={{ alignSelf: 'flex-start', whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${color}`, color, borderRadius: 24, padding: '14px 36px', fontSize: 56, fontWeight: 900, transform: `scale(${p})`, transformOrigin: '0 50%', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>{children}</div>;
};

// ---------- traps ----------
const TRV = unitV(TRUE_U, 28, 1130, 680);
const TRG = geo(TRV);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3);
  const sT = TRG.small[0];
  const topR = sT.r;
  const topC = sT.c;
  const kk = (i: number) => TRG.small[i].k;
  // the copies of the top circle: same radius, centre by the same homothety factor 2/9 from each corner
  const cp = (i: number): P => mix(TRV[i], TRG.I, kk(0));
  const slide = ease(f, w(3, 'matched'), 22);
  const real = w(5, 'scales');
  return (
    <>
      <SmallChoices x={60} y={165} start={0} red={{ 1: w(0, 'b'), 2: w(1, 'c'), 0: w(2, 'a'), 3: w(3, 'd') }} />
      <EqSplit x={60} y={300} size={56} parts={[[T`(r_1 + r_2 + r_3) \div 3 =`, w(0, 'averaging')], [T`14/9`, w(0, 'adding')]]} />
      <EqSplit x={60} y={405} size={56} parts={[[T`126 \div 54 =`, w(1, 'divided')], [T`7/3`, w(1, 'perimeter')]]} />
      <EqSplit x={60} y={510} size={56} parts={[[T`7/3 \div 3 =`, w(2, 'then')], [T`7/9`, w(2, 'averaged')]]} />
      <EqSplit x={60} y={615} size={56} parts={[[T`2/9 \times 14/3 =`, w(4, 'two')], [T`28/27`, w(4, 'twenty-eight')]]} />
      <EqSplit x={60} y={720} size={56} parts={[[T`3 \times 28/27 =`, w(4, 'three', 0, 0, 1)], [T`28/9`, w(4, 'twenty-eight', 0, 0, 1)]]} />
      <Svg>
        <Win2 from={L4}>
          <Fig V={TRV} inc={OFFL} cut={[OFFL, OFFL, OFFL]} tint={[OFFL, OFFL, OFFL]} outline={OFFL} sm={[real, real + 6, real + 12]} smEnd={INF} />
          {f >= w(3, 'every') && f < real && (
            <g>
              <circle cx={topC[0]} cy={topC[1]} r={topR} fill={GRN} fillOpacity={0.2} stroke={GRN} strokeWidth={7} />
              {[1, 2].map((i) => {
                const to = cp(i);
                const c = mix(topC, to, slide);
                return <circle key={i} cx={c[0]} cy={c[1]} r={topR} fill={GRN} fillOpacity={0.2} stroke={GRN} strokeWidth={7} strokeDasharray={slide < 1 ? '10 8' : undefined} />;
              })}
            </g>
          )}
          <Txt p={[TRV[1][0] + 40, TRV[1][1] + 56]} start={real + 14} size={50} color={VIO}>7/27</Txt>
          <Txt p={[TRV[0][0], TRV[0][1] - 50]} start={real + 8} size={50} color={GRN}>6/27</Txt>
          <Txt p={[TRV[2][0] - 40, TRV[2][1] + 56]} start={real + 20} size={50} color={AMB}>14/27</Txt>
        </Win2>
      </Svg>
    </>
  );
};
const Win2: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  return <g opacity={ease(f, from, 12)}>{children}</g>;
};

// ---------- variant ----------
const VV = unitV(VAR_OFF, 50, 160, 770);
const VQ: React.FC<{ y?: number; start?: number }> = ({ y = 160, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1140, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 800, ...fadeUp(f, start, 8) }}>
      Sides 7, 15, 20. What is the sum of the three small radii?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Svg>
        <Fig V={VV}
          lab={[['20', w(0, 'twenty')], ['15', w(0, 'fifteen')], ['7', w(0, 'seven')]]}
          inc={w(0, 'same')}
          cut={[w(0, 'cut'), w(0, 'lines'), w(0, 'lines', 0, 12)]}
          tint={[w(0, 'corners'), w(0, 'corners', 0, 6), w(0, 'corners', 0, 12)]}
          q={[w(1, 'little'), w(1, 'little', 0, 8), w(1, 'radii')]} qOff={[[0, -44], [0, 0], [0, 0]]} />
      </Svg>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VQ y={270} start={w(1, 'what')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig V={VV} lab={[['20', OFFL], ['15', OFFL], ['7', OFFL]]} inc={OFFL} cut={[OFFL, OFFL, OFFL]} tint={[OFFL, OFFL, OFFL]} q={[OFFL, OFFL, OFFL]} qOff={[[0, -44], [0, 0], [0, 0]]} />
    </Svg>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ y={270} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VAV = unitV(VAR_U, 28, 60, 360);
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const SQ2 = ['21', '14', '6', '1'];
  const heron = (n: number) => sqStages(SQ2, n);
  return (
    <>
      <Svg>
        <Fig V={VAV} lab={[['', 0], ['', 0], ['', 0]]} inc={OFFL} cut={[OFFL, OFFL, OFFL]} tint={[OFFL, OFFL, OFFL]} />
      </Svg>
      <EqSplit x={60} y={400} size={56} parts={[[T`7 + 15 + 20 =`, w(0, 'plus')], ['42', w(0, 'forty-two')]]} />
      <EqSplit x={60} y={485} size={56} parts={[[T`42 / 2 =`, w(0, 'half')], ['21', w(0, 'twenty-one')]]} />
      <EqSplit x={620} y={400} size={56} parts={[[T`21 - 7 =`, w(1, 'fourteen')], [cc(AMB, '14'), w(1, 'fourteen')]]} />
      <EqSplit x={620} y={485} size={56} parts={[[T`21 - 15 =`, w(1, 'six')], [cc(VIO, '6'), w(1, 'six')]]} />
      <EqSplit x={620} y={570} size={56} parts={[[T`21 - 20 =`, w(1, 'one')], [cc(GRN, '1'), w(1, 'one')]]} />
      <Prog x={60} y={670} size={56} stages={[[w(2, 'heron'), heron(0)], [w(2, 'twenty-one'), heron(1)], [w(2, 'fourteen'), heron(2)], [w(2, 'six'), heron(3)], [w(2, 'one'), heron(4)]]} />
      <EqSplit x={60} y={755} size={56} parts={[[T`=\;\sqrt{1764}`, w(3, 'sixty-four')], [T`=\;42`, w(3, 'forty-two')]]} />
      <EqSplit x={1000} y={230} parts={[[T`r_1 + r_2 + r_3 =`, w(4, 'radii')], [T`r =`, w(4, 'big')], [T`\dfrac{42}{21}`, w(4, 'forty-two')]]} />
      <EqSplit x={1000} y={420} parts={[[T`=\;2`, w(5, 'two')]]} size={130} lastColor={OK} />
      <Confetti x={1500} y={600} start={end} seed={7} />
      <Badge x={1560} y={720} value="2" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const RV = unitV(REC_U, 62, 1040, 760);
const RG = geo(RV);
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const U = 14; // px per perimeter unit
  const merge = ease(f, w(0, 'whole'), 24);
  const bars: [number, string, number][] = [[12, GRN, w(0, 'corner')], [14, VIO, w(0, 'perimeters')], [28, AMB, w(0, 'add')]];
  const starts = [0, 12, 26];
  return (
    <>
      <Win from={0} to={L3}>
        <Svg>
          {bars.map(([n, c, s], i) => {
            const y0 = 260 + i * 90, y1 = 560;
            const x0 = 80, x1 = 80 + starts[i] * U;
            const x = lerp(x0, x1, merge), y = lerp(y0, y1, merge);
            return f >= s ? (
              <g key={i}>
                <rect x={x} y={y} width={n * U * Math.min(1, ease(f, s, 10))} height={64} rx={8} fill={c} />
                <text x={x + (n * U) / 2} y={y + 32} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" opacity={ease(f, s + 6, 8)}>{n}</text>
              </g>
            ) : null;
          })}
          {f >= w(0, 'whole') + 20 && <rect x={80} y={500} width={54 * U} height={14} rx={7} fill="#5b647d" opacity={ease(f, w(0, 'whole') + 20, 10)} />}
        </Svg>
        <Label x={80} y={170} start={w(0, 'corner')} size={52} center={false} color={C.muted}>corner perimeters</Label>
        <Label x={80 + 27 * U} y={420} start={w(0, 'whole') + 24} size={52} color={INK}>54 = the whole</Label>
        <Chip x={80} y={680} start={w(0, 'scales')} color={OK} size={54}>scales add to 1</Chip>
      </Win>
      <Win from={at(scene, 1)} to={L3}>
        <Svg>
          <Fig V={RV} inc={w(1, 'every')} cut={[w(1, 'triangle'), w(1, 'triangle', 0, 6), w(1, 'triangle', 0, 12)]} tint={[w(1, 'triangle'), w(1, 'triangle', 0, 6), w(1, 'triangle', 0, 12)]}
            sm={[w(1, 'little'), w(1, 'little', 0, 8), w(1, 'little', 0, 16)]} />
        </Svg>
        <EqSplit x={1040} y={170} parts={[[T`r_1 + r_2 + r_3 = r`, w(1, 'always')]]} size={64} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Draw any triangle tonight, trim its three corners, and compare the circles. See you around!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pieces': SolPieces,
  'sol1-perimeter': SolPerimeter,
  'sol1-scale': SolScale,
  'sol1-radius': SolRadius,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a balanced triangle, tinted corners, a "?" circle in each. No answer, no choices.
const THV: P[] = [[330, 40], [20, 470], [650, 470]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Tiny +', 'Tiny +', <span key="u" style={{ color: RED }}>Tiny?</span>]}>
    <svg width={680} height={540} viewBox="0 0 680 540">
      <Fig V={THV} inc={-100} cut={[-100, -100, -100]} tint={[-100, -100, -100]} q={[-100, -100, -100]} sm={[-100, -100, -100]} qSize={64} tintOp={0.3} qOff={[[0, 4], [0, 4], [0, 4]]} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void piecePts;
