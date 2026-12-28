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

export const SLUG = '2026-12-28-snip-corners-7-8-9';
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
const COL = [GRN, VIO, AMB]; // corner colors: top (across 7), lower-left (across 8), lower-right (across 9)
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

/** Corners V[0] = top (across side a[0]), V[1] = lower-left, V[2] = lower-right. a[k] = side across corner k. */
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
const tri = (a: number, b: number, c: number): P[] => {
  const x = (a * a + c * c - b * b) / (2 * a);
  return [[x, Math.sqrt(c * c - x * x)], [0, 0], [a, 0]];
}; // top corner across a, lower-left B at the origin, lower-right C at (a, 0)
const TRUE_U = tri(7, 8, 9);
const VAR_U = tri(9, 10, 11);
const REC_U: P[] = [[3, 7], [0, 0], [11, 0]];

const TV = unitV(TRUE_U, 72, 200, 760); // the one figure, true scale, used all through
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
  tintOp?: number; labSize?: number; qSize?: number; qOff?: P[]; qEnd?: number[];
  outline?: number; dim?: number;
};
/** The triangle, its (soft) incircle, the three cut lines with tinted corner triangles, "?" marks and the small circles. */
const Fig: React.FC<FigProps> = ({ V, inc = INF, incEnd = INF, cut = [INF, INF, INF], tint = [INF, INF, INF], q = [INF, INF, INF], sm = [INF, INF, INF], smEnd = INF, lab = [], tintOp = 0.26, labSize = 52, qSize = 56, qOff, qEnd = [INF, INF, INF], outline = OFFL, dim = 1 }) => {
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
        return <Txt key={i} p={[sc.c[0] + o[0], sc.c[1] + o[1]]} start={q[i]} end={qEnd[i]} size={qSize} color={COL[i]}>?</Txt>;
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
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 78 : 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const LAB: [string, number][] = [['7', OFFL], ['8', OFFL], ['9', OFFL]];
const ALL = [OFFL, OFFL, OFFL];
const w3 = (s: Scene, i: number, p: string, sk = 0, off = 0, nth = 0) => wf(s, i, p, sk, off, nth);

/** Where a corner's scale tag sits (px), for a figure V. */
const tagPos = (V: P[]): P[] => [[V[0][0] + 72, V[0][1] + 130], [V[1][0] + 80, V[1][1] + 52], [V[2][0] - 80, V[2][1] + 52]];
const Tags: React.FC<{ V: P[]; texts: string[]; starts: number[]; size?: number }> = ({ V, texts, starts, size = 52 }) => {
  const tp = tagPos(V);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Txt key={i} p={tp[i]} start={starts[i]} size={size} color={COL[i]} anchor={i === 0 ? 'start' : 'middle'}>{texts[i]}</Txt>
      ))}
    </>
  );
};

// ---------- the question card and choices ----------
const CARD_X = 880, CARD_Y = 150, CARD_W = 980, CH_Y = 672;
const CH = [T`\dfrac{\sqrt{5}}{3}`, T`\dfrac{\sqrt{5}}{2}`, T`\sqrt{5}`, T`2\sqrt{5}`, T`3\sqrt{5}`];
const ANS = 2; // choice C
const QCard: React.FC<{ m1?: number; m2?: number; m3?: number; m4?: number }> = ({ m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat' }}>{c}</span>); // constant weight: the card never re-wraps
  return (
    <div style={{ position: 'absolute', left: CARD_X, top: CARD_Y, width: CARD_W, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Triangle ABC has side lengths 7, 8 and 9. For each side, a line {mk(m2, 'parallel to that side')} is drawn touching the {mk(m1, 'inscribed circle')}, {mk(m3, 'cutting off a small triangle')} at the opposite corner. {mk(m4, 'What is the sum of the radii')} of the circles inscribed in the three small triangles?
    </div>
  );
};
const ChoiceRow: React.FC<{ x?: number; y?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x = CARD_X, y = CH_Y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((tex, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === ANS && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={tex} size={48} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};
const SmallChoices: React.FC<{ x: number; y: number; start: number; red?: Record<number, number> }> = ({ x, y, start, red = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((tex, i) => {
        const rd = red[i] !== undefined && f >= red[i];
        const green = i === ANS;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, background: C.card, color: rd ? RED : C.ink, border: `4px solid ${rd ? RED : green ? OK : 'transparent'}`, borderRadius: 18, padding: '4px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: rd ? RED : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={tex} size={48} color={rd ? RED : C.ink} />
            {rd ? <div style={{ position: 'absolute', left: 6, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)', width: `calc(${ease(f, red[i], 10) * 100}% - 12px)` }} /> : null}
          </div>
        );
      })}
    </div>
  );
};

const IV = (k: number): P[] => unitV(TRUE_U, lerp(84, 72, k), lerp(660, 200, k), 760); // intro pose -> the figure's place

/** The three corner triangles, each copy pushed out along its cut line's normal and back (a bell over 46 frames). */
const Snip: React.FC<{ V: P[]; starts: number[]; amp?: number }> = ({ V, starts, amp = 26 }) => {
  const f = useCurrentFrame();
  const g = geo(V);
  return (
    <>
      {[0, 1, 2].map((i) => {
        const u = (f - starts[i]) / 46;
        if (u < 0 || u > 1) return null;
        const d = dst(V[i], g.I);
        const o = amp * Math.sin(Math.PI * u);
        const sh: P = [((V[i][0] - g.I[0]) / d) * o, ((V[i][1] - g.I[1]) / d) * o];
        const sc = g.small[i];
        return <polygon key={i} points={[V[i], sc.A, sc.B].map((p) => `${p[0] + sh[0]},${p[1] + sh[1]}`).join(' ')} fill={COL[i]} fillOpacity={0.55} stroke={COL[i]} strokeWidth={7} strokeLinejoin="round" />;
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const V = IV(0);
  const cs = [w3(scene, 0, 'three'), w3(scene, 0, 'straight'), w3(scene, 0, 'snips')];
  const lo = w3(scene, 0, 'loses');
  return (
    <>
      <Svg>
        <Fig V={V} lab={LAB} labSize={56} cut={cs} tint={cs.map((c) => c + 14)} />
        <Snip V={V} starts={[lo, lo + 8, lo + 16]} />
      </Svg>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V = IV(ease(f, 0, 26));
  const g = geo(V);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => w3(scene, i, p, sk, off, nth);
  const pulses = [w(4, 'a'), w(4, 'b'), w(4, 'c'), w(5, 'd'), w(5, 'e')];
  const fl = [w(2, 'one'), w(2, 'parallel'), w(2, 'each')];
  return (
    <>
      <Svg>
        <Fig V={V} lab={LAB}
          inc={w(1, 'inscribed')}
          cut={[w(1, 'touch'), w(1, 'touch', 0, 8), w(1, 'touch', 0, 16)]}
          tint={[w(2, 'cuts'), w(2, 'small'), w(2, 'corner')]}
          q={[w(3, 'three'), w(3, 'small'), w(3, 'triangles')]} />
        {[0, 1, 2].map((i) => <Flash key={i} a={V[(i + 1) % 3]} b={V[(i + 2) % 3]} color={COL[i]} w={18} start={fl[i]} len={40} />)}
        {[0, 1, 2].map((i) => <Seg key={i} a={g.small[i].A} b={g.small[i].B} color={COL[i]} w={14} start={fl[i] + 14} dur={10} />)}
      </Svg>
      <QCard m1={w(1, 'inscribed')} m2={w(2, 'parallel')} m3={w(2, 'cuts')} m4={w(3, 'sum')} />
      <ChoiceRow pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const PulsePoly: React.FC<{ pts: P[]; color: string; start: number }> = ({ pts, color, start }) => {
  const f = useCurrentFrame();
  const u = (f - start) / 34;
  if (u < 0 || u > 1) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={14} strokeLinejoin="round" opacity={Math.sin(Math.PI * u)} />;
};
const Asked: SceneComponent = ({ scene }) => {
  const V = TV, g = TG;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => w3(scene, i, p, sk, off, nth);
  const pf = [w(0, 'corner'), w(0, 'triangle'), w(0, 'circle')];
  const tcS = w(2, 'touches');
  return (
    <>
      <Svg>
        <Fig V={V} lab={LAB} inc={OFFL} cut={ALL} tint={ALL} q={ALL} />
        {[0, 1, 2].map((i) => <PulsePoly key={i} pts={[V[i], g.small[i].A, g.small[i].B]} color={COL[i]} start={pf[i]} />)}
        {[0, 1, 2].map((i) => <Seg key={i} a={g.small[i].A} b={g.small[i].B} color={COL[i]} w={16} start={tcS + i * 16} />)}
        {[0, 1, 2].map((i) => <Dot key={i} p={g.tc[i]} r={14} color={COL[i]} start={tcS + 8 + i * 16} />)}
      </Svg>
      <QCard />
      <ChoiceRow />
      <Eq x={60} y={122} start={w(1, 'add')} tex={T`r_1 + r_2 + r_3 = \;?`} size={56} />
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => {
  const V = unitV(TRUE_U, 44, 90, 660);
  return (
    <>
      <Svg>
        <Fig V={V} lab={LAB} inc={OFFL} cut={ALL} tint={ALL} />
      </Svg>
      <QCard />
      <ChoiceRow />
      <Countdown scene={scene} seconds={5} x={628} y={500} tick={TICK} />
    </>
  );
};

// ---------- solution 1: tangent pieces ----------
const PieceSegs: React.FC<{ V: P[]; g: ReturnType<typeof geo>; i: number; start: number; ticks?: boolean; w?: number }> = ({ V, g, i, start, ticks = false, w = 12 }) => (
  <>
    <Seg a={V[i]} b={g.tp[i][0]} color={COL[i]} w={w} start={start} />
    <Seg a={V[i]} b={g.tp[i][1]} color={COL[i]} w={w} start={start} />
    {ticks && <Ticks a={V[i]} b={g.tp[i][0]} n={1} color={COL[i]} start={start + 12} />}
    {ticks && <Ticks a={V[i]} b={g.tp[i][1]} n={1} color={COL[i]} start={start + 12} />}
  </>
);
const wedge = (V: P[], g: ReturnType<typeof geo>, i: number, t = 0.4): P => mix(V[i], g.I, t);

const SolPieces: SceneComponent = ({ scene }) => {
  const V = TV, g = TG;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => w3(scene, i, p, sk, off, nth);
  const t1 = w(0, 'tangent');
  const half = w(1, 'half');
  const five = w(2, 'five'), fou = w(2, 'four'), thr = w(2, 'three');
  const fl = [w(3, 'nine'), w(3, 'eight'), w(3, 'seven')];
  return (
    <>
      <Svg>
        <Fig V={V} inc={OFFL} lab={LAB} />
        <PieceSegs V={V} g={g} i={0} start={t1} ticks />
        <PieceSegs V={V} g={g} i={1} start={w(0, 'big')} ticks />
        <PieceSegs V={V} g={g} i={2} start={w(0, 'equal')} ticks />
        {/* "one of each makes half": the second piece of every corner fades, three solid ones are left */}
        {[0, 1, 2].map((i) => <Seg key={i} a={V[i]} b={g.tp[i][1]} color="#ffffff" w={16} op={0.7} start={half} dur={10} />)}
        <Txt p={wedge(V, g, 0, 0.36)} start={five} color={COL[0]} size={56}>5</Txt>
        <Txt p={wedge(V, g, 1, 0.42)} start={fou} color={COL[1]} size={56}>4</Txt>
        <Txt p={wedge(V, g, 2, 0.28)} start={thr} color={COL[2]} size={56}>3</Txt>
        {/* "minus the side across": each side flashes with its subtraction */}
        {[w(2, 'minus'), five + 10, fou + 10].map((s, i) => <Flash key={i} a={V[(i + 1) % 3]} b={V[(i + 2) % 3]} color="#ff6b3d" start={s} />)}
        <Flash a={V[0]} b={V[1]} color="#ff6b3d" start={fl[0]} />
        <Flash a={V[0]} b={V[2]} color="#ff6b3d" start={fl[1]} />
        <Flash a={V[1]} b={V[2]} color="#ff6b3d" start={fl[2]} />
      </Svg>
      <EqSplit x={900} y={190} parts={[[T`7 + 8 + 9 =`, w(1, 'perimeter')], ['24', w(1, 'twenty-four')]]} />
      <EqSplit x={900} y={290} parts={[[T`24 / 2 =`, half], ['12', w(1, 'twelve')]]} />
      <EqSplit x={900} y={450} parts={[[T`12 - 7 =`, w(2, 'minus')], [cc(GRN, '5'), five]]} />
      <EqSplit x={900} y={540} parts={[[T`12 - 8 =`, five + 10], [cc(VIO, '4'), fou]]} />
      <EqSplit x={900} y={630} parts={[[T`12 - 9 =`, fou + 10], [cc(AMB, '3'), thr]]} />
      <Label x={1450} y={380} start={at(scene, 3)} size={50} color={C.muted} center={false}>check</Label>
      <EqSplit x={1450} y={450} parts={[[T`5 + 4 =`, w(3, 'five')], ['9', fl[0]]]} />
      <EqSplit x={1450} y={540} parts={[[T`5 + 3 =`, w(3, 'five', 0, 0, 1)], ['8', fl[1]]]} />
      <EqSplit x={1450} y={630} parts={[[T`4 + 3 =`, w(3, 'four', 0, 0, 1)], ['7', fl[2]]]} />
    </>
  );
};

// ---------- solution 1: perimeter ----------
const SolPerimeter: SceneComponent = ({ scene }) => {
  const V = TV, g = TG;
  const sc = g.small[0];
  const Pp = sc.A, Qq = sc.B;
  const tpL = g.tp[0][0], tpR = g.tp[0][1], Tc = g.tc[0];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => w3(scene, i, p, sk, off, nth);
  const l1 = w(0, 'top');
  const l2 = w(1, 'from');
  const swap = w(2, 'swap');
  const u = ease(useCurrentFrame(), swap + 6, 40);
  const Z1 = mix(Tc, tpL, u), Z2 = mix(Tc, tpR, u);
  const c2 = w(3, 'two'), c3 = w(3, 'two', 0, 0, 1);
  return (
    <>
      <Svg>
        <Fig V={V} inc={OFFL} lab={LAB} cut={[l1, c2, c3]} tint={[l1, c2, c3]} tintOp={0.3} />
        <Flash a={V[1]} b={V[2]} color="#ff6b3d" start={w(0, 'seven')} len={50} />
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
        <Txt p={mix(V[0], tpL, 0.5)} start={w(2, 'five')} color={GRN} size={52}>5</Txt>
        <Txt p={mix(V[0], tpR, 0.5)} start={w(2, 'five')} color={GRN} size={52}>5</Txt>
      </Svg>
      <Chip x={900} y={170} start={w(0, 'small')} end={at(scene, 3)} color={GRN} soft size={50}>top corner triangle</Chip>
      <Chip x={900} y={170} start={at(scene, 3)} color={INK} soft size={50}>corner perimeters</Chip>
      <EqSplit x={900} y={290} parts={[[T`2 \times 5 =`, w(2, 'two', 0, 0, 1)], [cc(GRN, '10'), w(2, 'ten')]]} />
      <EqSplit x={900} y={400} parts={[[T`2 \times 4 =`, c2], [cc(VIO, '8'), w(3, 'eight')]]} />
      <EqSplit x={900} y={510} parts={[[T`2 \times 3 =`, c3], [cc(AMB, '6'), w(3, 'six')]]} />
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
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => w3(scene, i, p, sk, off, nth);
  const cp = w(0, 'parallel');
  const sm = [w(4, 'little'), w(4, 'little', 0, 10), w(4, 'little', 0, 20)];
  const barS = w(4, 'add');
  const fr = (n: number, c: string) => cc(c, T`\dfrac{${n}}{24}`);
  const frS = (n: number, c: string) => cc(c, T`\dfrac{${n}}{\phantom{24}}`);
  const n10 = w(1, 'ten'), n8 = w(1, 'eight'), n6 = w(1, 'six'), n24 = w(1, 'twenty-four');
  const t10 = w(2, 'ten'), t8 = w(2, 'eight'), t6 = w(2, 'six'), t24 = w(2, 'twenty-four');
  const tg = [w(3, 'radius'), w(3, 'scale'), w(3, 'triangle')];
  return (
    <>
      <Svg>
        <Fig V={V} inc={OFFL} cut={ALL} tint={ALL} lab={LAB} q={ALL} qEnd={sm} sm={sm} />
        <Arc v={V[1]} p1={V[0]} p2={V[2]} rad={70} color={GRN} start={cp} />
        <Arc v={g.small[0].A} p1={V[0]} p2={g.small[0].B} rad={46} color={GRN} start={cp + 6} />
        <RBar g={g} from={[960, 700]} start={barS} showLine={barS + 30} />
        <Tags V={V} texts={['10/24', '8/24', '6/24']} starts={tg} />
      </Svg>
      <Eq x={900} y={200} start={n10} end={n24} tex={frS(10, GRN)} size={72} />
      <Eq x={1130} y={200} start={n8} end={n24} tex={frS(8, VIO)} size={72} />
      <Eq x={1360} y={200} start={n6} end={n24} tex={frS(6, AMB)} size={72} />
      <Eq x={900} y={200} start={n24} tex={fr(10, GRN)} size={72} />
      <Eq x={1130} y={200} start={n24} tex={fr(8, VIO)} size={72} />
      <Eq x={1360} y={200} start={n24} tex={fr(6, AMB)} size={72} />
      <EqSplit x={900} y={400} parts={[[T`10 + {}`, t10], [T`8 + {}`, t8], [T`6 =`, t6], ['24', t24]]} />
      <EqSplit x={900} y={520} parts={[[T`\dfrac{10}{24} + \dfrac{8}{24} + \dfrac{6}{24} =`, w(2, 'scales')], ['1', w(2, 'one')]]} size={60} lastColor={OK} />
      <Chip x={900} y={720} start={w(2, 'one')} color={OK} size={52}>the scales add to 1</Chip>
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
const SQ1 = ['12', '5', '4', '3'];
const SolRadius: SceneComponent = ({ scene }) => {
  const V = TV, g = TG;
  const L3 = at(scene, 3), L5 = at(scene, 5);
  const end = lineEnd(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => w3(scene, i, p, sk, off, nth);
  const joins = w(3, 'join');
  const rads = w(3, 'tall');
  const radP: P[] = [g.tp[0][0], g.tp[0][1], g.tp[1][0]];
  return (
    <>
      <Svg>
        <Fig V={V} inc={OFFL} cut={ALL} tint={ALL} lab={LAB} sm={[w(5, 'little'), w(5, 'little', 0, 8), w(5, 'little', 0, 16)]} />
        {[0, 1, 2].map((i) => <Seg key={i} a={V[i]} b={g.I} color={INK} w={7} dash="14 10" start={joins + i * 8} end={L5} />)}
        {radP.map((p, i) => <Seg key={i} a={g.I} b={p} color="#ff6b3d" w={9} start={rads + i * 8} end={L5} />)}
        <Txt p={[g.I[0] - 34, g.I[1] + 84]} start={rads + 16} end={L5} size={52} color="#ff6b3d">r</Txt>
      </Svg>
      <Win from={0} to={L3 + 10}>
        <Prog x={900} y={190} stages={[[w(0, 'area'), sqStages(SQ1, 0)], [w(0, 'twelve'), sqStages(SQ1, 1)], [w(0, 'five'), sqStages(SQ1, 2)], [w(0, 'four'), sqStages(SQ1, 3)], [w(0, 'three'), sqStages(SQ1, 4)]]} />
        <Label x={1185} y={268} start={w(0, 'twelve')} size={48} color={C.muted}>half the perimeter</Label>
        <Label x={1535} y={268} start={w(0, 'five')} size={48} color={C.muted}>pieces</Label>
        <EqSplit x={900} y={340} parts={[[T`=\;\sqrt{720}`, w(1, 'twenty')]]} />
        <EqSplit x={900} y={430} parts={[[T`720 =`, w(1, 'twenty', 0, 0, 1)], [T`144`, w(1, 'forty-four')], [T`{} \times 5`, w(1, 'times')]]} />
        <EqSplit x={900} y={520} parts={[[T`\sqrt{144} =`, w(2, 'root')], ['12', w(2, 'twelve')]]} />
        <EqSplit x={900} y={610} parts={[[T`\text{Area} =`, w(2, 'area')], [T`12`, w(2, 'twelve', 0, 0, 1)], [T`\sqrt{5}`, w(2, 'five')]]} />
      </Win>
      <Win from={L3 + 10} to={L5 + 10}>
        <EqSplit x={900} y={170} parts={[[T`\text{Area} = \dfrac{1}{2} \cdot 7r + \dfrac{1}{2} \cdot 8r + \dfrac{1}{2} \cdot 9r`, w(3, 'tall')]]} size={56} />
        <EqSplit x={900} y={330} parts={[[T`\text{Area} =`, w(4, 'area')], [T`r \times {}`, w(4, 'radius')], ['12', w(4, 'twelve')]]} />
        <EqSplit x={900} y={440} parts={[[T`\text{Area} = 12\sqrt{5}`, L3 + 14]]} />
      </Win>
      <Win from={L5 + 10} to={INF}>
        <EqSplit x={900} y={170} parts={[[T`r_1 + r_2 + r_3 =`, w(5, 'radii')], [T`r`, w(5, 'big')]]} />
        <EqSplit x={900} y={290} parts={[[T`=\;\dfrac{12\sqrt{5}}{12}`, w(5, 'twelve')], [T`=\;?`, w(5, 'which')]]} />
        <EqSplit x={900} y={470} parts={[[T`=\;\sqrt{5}`, w(6, 'root')]]} size={100} lastColor={OK} />
        <ChoiceRow x={900} y={690} greenAt={end} start={w(6, 'root')} />
        <Confetti x={1700} y={540} start={end} seed={4} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: heights ----------
const foot = (p: P, a: P, b: P): P => {
  const d: P = [b[0] - a[0], b[1] - a[1]];
  const t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
  return [a[0] + t * d[0], a[1] + t * d[1]];
};
const Pick: React.FC<{ start: number; color: string; children: React.ReactNode }> = ({ start, color, children }) => {
  const f = useCurrentFrame();
  if (f < start) return <div style={{ height: 90 }} />;
  const p = pop(f, start);
  return <div style={{ alignSelf: 'flex-start', whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${color}`, color, borderRadius: 24, padding: '14px 36px', fontSize: 56, fontWeight: 900, transform: `scale(${p})`, transformOrigin: '0 50%', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>{children}</div>;
};
const Sol2: SceneComponent = ({ scene }) => {
  const V = TV, g = TG;
  const sc = g.small[0];
  const base = V[1][1];
  const ft: P = [V[0][0], base];
  const dx = g.I[0];
  const top: P = [dx, base - 2 * g.r];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => w3(scene, i, p, sk, off, nth);
  const cutY = sc.A[1];
  const f4 = w(5, 'four'), f3 = w(5, 'three');
  const hB = foot(V[1], V[0], V[2]), hC = foot(V[2], V[0], V[1]);
  const gone = w(6, 'when');
  return (
    <>
      <Svg>
        <Fig V={V} inc={OFFL} lab={LAB} cut={[w(2, 'cut'), INF, INF]} tint={[w(3, 'top'), INF, INF]} />
        <Seg a={V[1]} b={V[2]} color="#ff6b3d" w={14} start={w(0, 'side')} end={w(1, 'its')} />
        <Seg a={V[0]} b={ft} color={INK} w={7} dash="14 12" start={w(1, 'height')} />
        <Seg a={[dx, base]} b={top} color={AMB} w={12} start={w(2, 'diameter')} />
        <Txt p={[V[0][0] + 32, 520]} start={w(1, 'height')} color={INK}>h</Txt>
        <g transform={`rotate(-90 ${dx - 36} ${base - g.r})`}><Txt p={[dx - 36, base - g.r]} start={w(2, 'diameter')} end={f4} size={48} color={AMB}>diameter</Txt></g>
        <Seg a={V[0]} b={[V[0][0], cutY]} color={GRN} w={14} start={w(3, 'leaves')} />
        <Txt p={[V[0][0] - 130, 300]} start={w(3, 'ten')} size={50} color={GRN} anchor="end">10√5/7</Txt>
        <Seg a={[V[0][0] - 118, 300]} b={[V[0][0] - 10, 300]} color={GRN} w={5} dash="2 12" start={w(3, 'ten')} />
        <Seg a={V[1]} b={hB} color={INK} w={5} dash="10 12" op={0.4} start={f4} />
        <Seg a={V[2]} b={hC} color={INK} w={5} dash="10 12" op={0.4} start={f3} />
        <Tags V={V} texts={['5/12', '4/12', '3/12']} starts={[w(4, 'five'), f4, f3]} />
      </Svg>
      <EqSplit x={900} y={170} end={gone} parts={[[T`h =`, w(1, 'height')], [T`2 \times 12\sqrt{5} / 7 =`, w(1, 'two')], [T`24\sqrt{5} / 7`, w(1, 'twenty-four')]]} size={56} />
      <EqSplit x={900} y={275} end={gone} parts={[[T`\text{diameter} =`, w(2, 'diameter')], [T`2\sqrt{5}`, w(2, 'two')], [T`= 14\sqrt{5} / 7`, w(2, 'fourteen')]]} size={56} />
      <EqSplit x={900} y={380} end={gone} parts={[[T`24\sqrt{5} / 7 - 14\sqrt{5} / 7 =`, w(3, 'leaves')], [T`10\sqrt{5} / 7`, w(3, 'ten')]]} size={56} />
      <EqSplit x={900} y={485} end={gone} parts={[[T`10 / 24 =`, w(4, 'ten')], [T`5 / 12`, w(4, 'five')]]} size={56} lastColor={OK} />
      <Label x={1360} y={488} start={w(4, 'same')} end={gone} size={56} color={OK} center={false}>✓</Label>
      <EqSplit x={900} y={590} end={gone} parts={[[T`4 / 12 \;\;\text{and}\;\; 3 / 12`, f4]]} size={56} />
      <EqSplit x={900} y={695} end={gone} parts={[[T`5/12 + 4/12 + 3/12 =`, w(5, 'together')], ['1', w(5, 'one')]]} size={56} lastColor={OK} />
      <div style={{ position: 'absolute', left: 900, top: 300, display: 'flex', flexDirection: 'column', gap: 40 }}>
        <Pick start={w(6, 'heights')} color={VIO}>one corner → heights</Pick>
        <Pick start={w(6, 'tangent')} color={GRN}>all three → tangent pieces</Pick>
      </div>
    </>
  );
};

// ---------- traps ----------
const Bars: React.FC<{ x: number; y: number; lens: number[]; colors: string[]; start: number; label: string; labelColor: string }> = ({ x, y, lens, colors, start, label, labelColor }) => {
  const f = useCurrentFrame();
  let off = 0;
  const total = lens.reduce((a, b) => a + b, 0);
  return (
    <g>
      {lens.map((l, i) => {
        const x0 = x + off;
        off += l;
        const p = ease(f, start + i * 10, 12);
        return p > 0 ? <rect key={i} x={x0} y={y} width={l * p} height={26} rx={4} fill={colors[i]} stroke="#fff" strokeWidth={3} /> : null;
      })}
      <Txt p={[x + total + 30, y + 13]} start={start + 30} size={48} color={labelColor} anchor="start">{label}</Txt>
    </g>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const V = TV, g = TG;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => w3(scene, i, p, sk, off, nth);
  const L4 = at(scene, 4);
  const real = w(4, 'circle');
  const cp = w(4, 'copy');
  return (
    <>
      <Svg>
        <Fig V={V} inc={OFFL} cut={ALL} tint={ALL} lab={LAB} sm={[real, real + 6, real + 12]} />
        <Win2 from={w(2, 'three')}>
          <g opacity={1 - ease(useCurrentFrame(), w(3, 'choice') - 4, 6)}>
            <Bars x={900} y={742} lens={g.small.map((s) => 2 * s.r)} colors={COL} start={w(2, 'three')} label="3 small diameters" labelColor={RED} />
          </g>
        </Win2>
        <Win2 from={w(3, 'every')}>
          <g opacity={1 - ease(useCurrentFrame(), L4 - 4, 6)}>
            <Bars x={900} y={742} lens={[g.r, g.r, g.r]} colors={[BLU, BLU, BLU]} start={w(3, 'every')} label="3 big radii" labelColor={RED} />
          </g>
        </Win2>
        <Tags V={V} texts={['5/12', '4/12', '3/12']} starts={[cp, cp + 8, cp + 16]} />
      </Svg>
      <SmallChoices x={900} y={165} start={0} red={{ 0: w(0, 'averaged'), 1: w(1, 'divided'), 3: w(2, 'added'), 4: w(3, 'every') }} />
      <EqSplit x={900} y={340} parts={[[T`\sqrt{5} \div 3 =`, w(0, 'averaged')], [T`\sqrt{5} / 3`, w(0, 'adding')]]} lastColor={RED} />
      <EqSplit x={900} y={435} parts={[[T`12\sqrt{5} \div 24 =`, w(1, 'divided')], [T`\sqrt{5} / 2`, w(1, 'perimeter')]]} lastColor={RED} />
      <EqSplit x={900} y={530} parts={[[T`2 \times \sqrt{5} =`, w(2, 'diameters')], [T`2\sqrt{5}`, w(2, 'radii')]]} lastColor={RED} />
      <EqSplit x={900} y={625} parts={[[T`\sqrt{5} + \sqrt{5} + \sqrt{5} =`, w(3, 'every')], [T`3\sqrt{5}`, w(3, 'radius')]]} lastColor={RED} />
    </>
  );
};
const Win2: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  return <g opacity={ease(f, from, 12)}>{children}</g>;
};

// ---------- variant ----------
const VV = unitV(VAR_U, 60, 200, 760);
const VQ: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 900, top: 190, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 800, ...fadeUp(f, start, 8) }}>
      Sides 9, 10 and 11. What is the sum of the three small radii?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => w3(scene, i, p, sk, off, nth);
  return (
    <>
      <Svg>
        <Fig V={VV}
          lab={[['9', w(0, 'nine')], ['10', w(0, 'ten')], ['11', w(0, 'eleven')]]}
          inc={w(0, 'same')}
          cut={[w(0, 'cut'), w(0, 'lines'), w(0, 'lines', 0, 12)]}
          tint={[w(0, 'corners'), w(0, 'corners', 0, 6), w(0, 'corners', 0, 12)]}
          q={[w(1, 'three'), w(1, 'little'), w(1, 'radii')]} />
      </Svg>
      <Chip x={900} y={190} start={0} end={w(1, 'what')} color={GRN} size={56}>Your turn!</Chip>
      <VQ start={w(1, 'what')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig V={VV} lab={[['9', OFFL], ['10', OFFL], ['11', OFFL]]} inc={OFFL} cut={ALL} tint={ALL} q={ALL} />
    </Svg>
    <VQ start={0} />
    <Countdown scene={scene} seconds={5} x={1380} y={640} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VAV = unitV(VAR_U, 22, 640, 330);
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => w3(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 6);
  const SQ2 = ['15', '6', '5', '4'];
  const heron = (n: number) => sqStages(SQ2, n);
  return (
    <>
      <Svg>
        <Fig V={VAV} lab={[['9', OFFL], ['10', OFFL], ['11', OFFL]]} labSize={48} inc={OFFL} cut={ALL} tint={ALL} />
      </Svg>
      <EqSplit x={60} y={400} size={56} parts={[[T`9 + 10 + 11 =`, w(0, 'plus')], ['30', w(0, 'thirty')]]} />
      <EqSplit x={60} y={485} size={56} parts={[[T`30 / 2 =`, w(0, 'half')], ['15', w(0, 'fifteen')]]} />
      <EqSplit x={620} y={400} size={56} parts={[[T`15 - 9 =`, w(1, 'minus')], [cc(GRN, '6'), w(1, 'six')]]} />
      <EqSplit x={620} y={485} size={56} parts={[[T`15 - 10 =`, w(1, 'six')], [cc(VIO, '5'), w(1, 'five')]]} />
      <EqSplit x={620} y={570} size={56} parts={[[T`15 - 11 =`, w(1, 'five')], [cc(AMB, '4'), w(1, 'four')]]} />
      <Prog x={60} y={670} size={56} stages={[[w(2, 'heron'), heron(0)], [w(2, 'fifteen'), heron(1)], [w(2, 'six'), heron(2)], [w(2, 'five'), heron(3)], [w(2, 'four'), heron(4)]]} />
      <EqSplit x={60} y={755} size={56} parts={[[T`=\;\sqrt{1800}`, w(3, 'eight')]]} />
      <EqSplit x={1060} y={190} size={56} parts={[[T`1800 =`, w(4, 'eight')], [T`900 \times 2`, w(4, 'nine')]]} />
      <EqSplit x={1060} y={290} size={56} parts={[[T`\text{Area} =`, w(4, 'area')], [T`30`, w(4, 'thirty')], [T`\sqrt{2}`, w(4, 'two', 0, 0, 1)]]} />
      <EqSplit x={1060} y={420} parts={[[T`r_1 + r_2 + r_3 =`, w(5, 'radii')], [T`r =`, w(5, 'big')], [T`\dfrac{30\sqrt{2}}{15}`, w(5, 'thirty')]]} size={56} />
      <EqSplit x={1060} y={600} parts={[[T`=\;2\sqrt{2}`, w(6, 'two')]]} size={120} lastColor={OK} />
      <Confetti x={1700} y={650} start={end} seed={7} />
      <Badge x={1700} y={725} value="2√2" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const RV = unitV(REC_U, 62, 1040, 760);
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => w3(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const U = 24; // px per perimeter unit
  const merge = ease(f, w(0, 'whole'), 24);
  const bars: [number, string, number][] = [[10, GRN, w(0, 'corner')], [8, VIO, w(0, 'perimeters')], [6, AMB, w(0, 'add')]];
  const starts = [0, 10, 18];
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
          {f >= w(0, 'whole') + 20 && <rect x={80} y={500} width={24 * U} height={14} rx={7} fill="#5b647d" opacity={ease(f, w(0, 'whole') + 20, 10)} />}
        </Svg>
        <Label x={80} y={170} start={w(0, 'corner')} size={52} center={false} color={C.muted}>corner perimeters</Label>
        <Label x={80 + 12 * U} y={420} start={w(0, 'whole') + 24} size={52} color={INK}>24 = the whole</Label>
        <Chip x={80} y={680} start={w(0, 'scales')} color={OK} size={54}>scales add to 1</Chip>
      </Win>
      <Win from={at(scene, 1)} to={L3}>
        <Svg>
          <Fig V={RV} inc={w(1, 'every')} cut={[w(1, 'triangle'), w(1, 'triangle', 0, 6), w(1, 'triangle', 0, 12)]} tint={[w(1, 'triangle'), w(1, 'triangle', 0, 6), w(1, 'triangle', 0, 12)]}
            sm={[w(1, 'little'), w(1, 'little', 0, 8), w(1, 'little', 0, 16)]} />
        </Svg>
        <EqSplit x={1040} y={170} parts={[[T`r_1 + r_2 + r_3 = r`, w(1, 'always')]]} size={64} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 7-8-9 triangle with its circle, the three corners pulled out along the cut lines, a "?" in each. No answer, no choices.
const THV = unitV(TRUE_U, 54, 151, 470);
const ThumbFig: React.FC = () => {
  const g = geo(THV);
  const hex = [g.small[0].A, g.small[1].B, g.small[1].A, g.small[2].B, g.small[2].A, g.small[0].B];
  const lab: [string, P][] = [['7', [0, 0]], ['8', [0, 0]], ['9', [0, 0]]];
  return (
    <svg width={680} height={540} viewBox="0 0 680 540">
      <polygon points={hex.map((p) => p.join(',')).join(' ')} fill="#fff" stroke="#5b647d" strokeWidth={7} strokeLinejoin="round" />
      <circle cx={g.I[0]} cy={g.I[1]} r={g.r} fill="none" stroke="#9aa4bd" strokeWidth={7} />
      {[0, 1, 2].map((i) => {
        const d = dst(THV[i], g.I);
        const sh: P = [((THV[i][0] - g.I[0]) / d) * 16, ((THV[i][1] - g.I[1]) / d) * 16];
        const sc = g.small[i];
        const pts = [THV[i], sc.A, sc.B].map((p) => [p[0] + sh[0], p[1] + sh[1]] as P);
        const m: P = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
        return (
          <g key={i}>
            <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={COL[i]} fillOpacity={0.4} stroke={COL[i]} strokeWidth={7} strokeLinejoin="round" />
            <text x={m[0]} y={m[1] + 4} fontSize={64} fontWeight={900} fill={COL[i]} textAnchor="middle" dominantBaseline="central">?</text>
          </g>
        );
      })}
      {[0, 1, 2].map((k) => {
        const p = THV[(k + 1) % 3], q = THV[(k + 2) % 3];
        const m = mix(p, q, 0.5);
        let nx = -(q[1] - p[1]), ny = q[0] - p[0];
        const l = Math.hypot(nx, ny);
        nx /= l; ny /= l;
        if ((m[0] - g.cen[0]) * nx + (m[1] - g.cen[1]) * ny < 0) { nx = -nx; ny = -ny; }
        return <text key={k} x={m[0] + nx * 36} y={m[1] + ny * 36} fontSize={60} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">{lab[k][0]}</text>;
      })}
    </svg>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Snip,', 'Snip,', <span key="u" style={{ color: RED }}>Snip!</span>]}>
    <ThumbFig />
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
