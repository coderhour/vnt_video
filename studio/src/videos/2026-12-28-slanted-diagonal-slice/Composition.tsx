import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-slanted-diagonal-slice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const INK = C.ink;

const WMAP = new Map<string, [string, number][]>(Object.entries(WORDS).map(([k, v]) => [k, v.map((w): [string, number] => [String(w[0]), Number(w[1])])]));
const WS = (s: Scene, i: number): [string, number][] => {
  const r = WMAP.get(`${s.id}:${i}`);
  if (!r) throw new Error(`no words for ${s.id}:${i}`);
  return r;
};

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/\s+/).filter(Boolean);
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- geometry (reference frame = screen pixels, y down; A bottom-left of the slanted parallelogram) ----------
type P2 = [number, number];
type Mp = (p: P2) => P2;
type Geo = { A: P2; B: P2; C: P2; D: P2; E: P2; F: P2; P: P2; Q: P2 };
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** main figure (k slides the top side DC sideways); variant: area 80, AE = 1/3 AB. E, F, P, Q come from the true ratios. */
const geo = (variant = false, k = 0): Geo => {
  const A: P2 = variant ? [130, 660] : [110, 680];
  const B: P2 = variant ? [910, 660] : [890, 680];
  const C: P2 = variant ? [1060, 430] : [1060 + k, 390];
  const D: P2 = variant ? [280, 430] : [280 + k, 390];
  return { A, B, C, D, E: lerp2(A, B, variant ? 1 / 3 : 1 / 2), F: lerp2(B, C, 1 / 3), P: lerp2(A, C, variant ? 1 / 4 : 1 / 3), Q: lerp2(A, C, 3 / 5) };
};
const mapper = (cx: number, cy: number, s: number): Mp => (p) => [cx + (p[0] - 585) * s, cy + (p[1] - 535) * s];
const pts = (ps: P2[]) => ps.map((q) => `${q[0]},${q[1]}`).join(' ');
const inter = (p1: P2, p2: P2, p3: P2, p4: P2): P2 => {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const a = p1[0] * p2[1] - p1[1] * p2[0], b = p3[0] * p4[1] - p3[1] * p4[0];
  return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
};
/** two end points of a short tick across the segment a->b at its fraction t */
const crossTick = (a: P2, b: P2, t: number, half = 20): [P2, P2] => {
  const c = lerp2(a, b, t);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const px = -dy / l, py = dx / l;
  return [[c[0] - px * half, c[1] - py * half], [c[0] + px * half, c[1] + py * half]];
};
const G0 = geo();
const V0 = geo(true);

// ---------- svg pieces (frame-aware, used inside a figure) ----------
const win = (f: number, st: number, en: number, d = 8) => ease(f, st, d) * (1 - ease(f, en - 6, 6));

const Sg: React.FC<{ a: P2; b: P2; col: string; w?: number; st: number; en?: number; dash?: string; op?: number }> = ({ a, b, col, w = 8, st, en = INF, dash, op = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, st, en) * op;
  if (o <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
const Pg: React.FC<{ ps: P2[]; fill: string; a?: number; st: number; en?: number; stroke?: string; sw?: number; dash?: string; pulse?: boolean }> = ({ ps, fill, a = 0.25, st, en = INF, stroke, sw = 0, dash, pulse = false }) => {
  const f = useCurrentFrame();
  const o = win(f, st, en) * (pulse ? 0.8 + 0.2 * Math.sin(f / 5) : 1);
  if (o <= 0) return null;
  return <polygon points={pts(ps)} fill={fill} fillOpacity={a * o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeOpacity={o} strokeLinejoin="round" strokeDasharray={dash} />;
};
const Ar: React.FC<{ c: P2; u: P2; v: P2; r: number; col: string; st: number; en?: number; w?: number }> = ({ c, u, v, r, col, st, en = INF, w = 6 }) => {
  const f = useCurrentFrame();
  const o = win(f, st, en);
  if (o <= 0) return null;
  const a1 = Math.atan2(u[1] - c[1], u[0] - c[0]);
  const a2 = Math.atan2(v[1] - c[1], v[0] - c[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const p1 = [c[0] + r * Math.cos(a1), c[1] + r * Math.sin(a1)];
  const p2 = [c[0] + r * Math.cos(a2), c[1] + r * Math.sin(a2)];
  return <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
const Tx: React.FC<{ x: number; y: number; t: string; col?: string; size?: number; st: number; en?: number; anchor?: 'start' | 'middle' | 'end'; italic?: boolean; weight?: number }> = ({ x, y, t, col = INK, size = 52, st, en = INF, anchor = 'middle', italic = false, weight = 900 }) => {
  const f = useCurrentFrame();
  const o = win(f, st, en, 10);
  if (o <= 0) return null;
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontFamily={NUNITO} fontSize={size} fontWeight={weight} fontStyle={italic ? 'italic' : 'normal'} fill={col} stroke={C.bg} strokeWidth={8} paintOrder="stroke" opacity={o}>{t}</text>
  );
};
const Ah: React.FC<{ a: P2; b: P2; col: string; st: number; dur?: number; en?: number; w?: number }> = ({ a, b, col, st, dur = 18, en = INF, w = 7 }) => {
  const f = useCurrentFrame();
  const t = ease(f, st, dur);
  const o = 1 - ease(f, en - 6, 6);
  if (t <= 0 || o <= 0) return null;
  const e: P2 = lerp2(a, b, t);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l, uy = dy / l;
  const px = -uy, py = ux;
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={col} strokeWidth={w} strokeLinecap="round" />
      <polygon points={pts([e, [e[0] - ux * 24 + px * 12, e[1] - uy * 24 + py * 12], [e[0] - ux * 24 - px * 12, e[1] - uy * 24 - py * 12]])} fill={col} />
    </g>
  );
};
const Ring: React.FC<{ x: number; y: number; r?: number; col: string; st: number; en?: number }> = ({ x, y, r = 34, col, st, en = INF }) => {
  const f = useCurrentFrame();
  const o = win(f, st, en);
  if (o <= 0) return null;
  const k = 0.5 + 0.5 * Math.sin((f - st) / 4);
  return <circle cx={x} cy={y} r={r + 6 * k} fill="none" stroke={col} strokeWidth={7} opacity={o} />;
};

// ---------- the figure ----------
type Flag = number | boolean | undefined;
type FigProps = {
  cx: number; cy: number; s: number;
  box?: [number, number]; still?: boolean; variant?: boolean; k?: number; lw?: number; fs?: number;
  de?: Flag; df?: Flag; ac?: Flag; shade?: Flag; shadeA?: number; pulse?: boolean; qm?: [number, number];
  tickE?: Flag; thirdsAB?: Flag; thirdsBC?: Flag; e?: Flag; f?: Flag; p?: Flag; q?: Flag; pl?: Flag; ql?: Flag;
  area?: [string, Flag, P2?]; under?: (m: Mp, g: Geo) => React.ReactNode; over?: (m: Mp, g: Geo) => React.ReactNode;
};
const FigSvg: React.FC<FigProps> = (p) => {
  const f = useCurrentFrame();
  const v = (st: Flag, dflt: boolean, dur = 10) => (st === undefined ? (dflt ? 1 : 0) : st === true ? 1 : st === false ? 0 : p.still ? 1 : ease(f, st, dur));
  const m = mapper(p.cx, p.cy, p.s);
  const g = geo(p.variant, p.k);
  const A = m(g.A), B = m(g.B), Cc = m(g.C), D = m(g.D), E = m(g.E), Fp = m(g.F), P = m(g.P), Q = m(g.Q);
  const lw = p.lw ?? 4;
  const fs = p.fs ?? 52;
  const [BW, BH] = p.box ?? [1920, 1080];
  const L = (a: P2, b: P2, op: number) => (op > 0 ? <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={lw} strokeLinecap="round" opacity={op} /> : null);
  const tickAt = (a: P2, b: P2, t: number, op: number, half = 15) => {
    const [u, w] = crossTick(a, b, t, half);
    return <line key={`${a[0]}${t}`} x1={u[0]} y1={u[1]} x2={w[0]} y2={w[1]} stroke={INK} strokeWidth={lw} strokeLinecap="round" opacity={op} />;
  };
  const te = v(p.tickE, false);
  const tab = v(p.thirdsAB, false);
  const tbc = v(p.thirdsBC, false);
  const shade = v(p.shade, false);
  const lab = (st: Flag, x: number, y: number, t: string, col = INK) => {
    const o = v(st, false);
    return o > 0 ? (
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontSize={fs} fontWeight={900} fontStyle="italic" fill={col} stroke={C.bg} strokeWidth={8} paintOrder="stroke" opacity={o}>{t}</text>
    ) : null;
  };
  const dot = (st: Flag, pt: P2) => {
    const o = v(st, false);
    return o > 0 ? <circle cx={pt[0]} cy={pt[1]} r={10 * Math.min(1.15, o)} fill={INK} stroke="#fff" strokeWidth={3} opacity={o} /> : null;
  };
  const cen: P2 = [(D[0] + P[0] + Q[0]) / 3, (D[1] + P[1] + Q[1]) / 3];
  const qm = p.qm ? win(f, p.qm[0], p.qm[1], 12) : 0;
  const ar = p.area ? v(p.area[1], false) : 0;
  const am = m(p.area?.[2] ?? (p.variant ? [770, 618] : [690, 622]));
  return (
    <svg width={BW} height={BH} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      {p.under?.(m, g)}
      {shade > 0 && <polygon points={pts([D, P, Q])} fill={GRN} fillOpacity={(p.shadeA ?? 0.25) * shade + (p.pulse ? 0.1 * (0.5 + 0.5 * Math.sin(f / 6)) : 0)} />}
      <polygon points={pts([A, B, Cc, D])} fill="none" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      {L(A, Cc, v(p.ac, true))}
      {L(D, E, v(p.de, true))}
      {L(D, Fp, v(p.df, true))}
      {p.over?.(m, g)}
      {te > 0 && !p.variant && <g>{tickAt(A, E, 0.5, te)}{tickAt(E, B, 0.5, te)}</g>}
      {/* the other third point is the dot E (or F) */}
      {tab > 0 && tickAt(A, B, 2 / 3, tab)}
      {tbc > 0 && tickAt(B, Cc, 2 / 3, tbc)}
      {dot(p.e, E)}{dot(p.f, Fp)}{dot(p.p, P)}{dot(p.q, Q)}
      {lab(true, A[0] - 30, A[1] + 44, 'A')}{lab(true, B[0] + 34, B[1] + 46, 'B')}{lab(true, Cc[0] + 34, Cc[1] - 26, 'C')}{lab(true, D[0] - 34, D[1] - 26, 'D')}
      {lab(p.e, E[0], E[1] + 48, 'E')}{lab(p.f, Fp[0] + 42, Fp[1] + 6, 'F')}
      {lab(p.pl ?? p.p, P[0] + (p.variant ? -46 : p.s <= 0.7 ? -52 : -16), P[1] + (p.variant ? -32 : p.s <= 0.7 ? -16 : 46), 'P', VIO)}{lab(p.ql ?? p.q, Q[0], Q[1] - 46, 'Q', VIO)}
      {qm > 0 && (
        <g opacity={qm}>
          <circle cx={cen[0]} cy={cen[1]} r={42} fill={VIO} />
          <text x={cen[0]} y={cen[1] + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontSize={64} fontWeight={900} fill="#fff">?</text>
        </g>
      )}
      {ar > 0 && p.area && <text x={am[0]} y={am[1]} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontSize={Math.max(48, 52 * p.s)} fontWeight={800} fill={INK} opacity={ar}>{p.area[0]}</text>}
    </svg>
  );
};

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = INK, center = false,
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
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

// ---------- question card and the five value chips (no letters: A-E are the figure's points) ----------
const MI: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontStyle: 'italic', fontWeight: 800 }}>{children}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const cardStyle = (x: number, y: number, w: number, sz: number, f: number): React.CSSProperties => ({
  position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px',
  boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8),
});
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardStyle(x, y, w, sz, f)}>
      {mk(m1, <>Parallelogram <MI>ABCD</MI> has area 120.</>)}{' '}
      {mk(m2, <><MI>E</MI> is the midpoint of <MI>AB</MI>, and <MI>F</MI> is on <MI>BC</MI> with <MI>BF</MI> : <MI>FC</MI> = 1 : 2.</>)}{' '}
      {mk(m3, <>Segments <MI>DE</MI> and <MI>DF</MI> meet diagonal <MI>AC</MI> at <MI>P</MI> and <MI>Q</MI>.</>)}{' '}
      {mk(m4, <>What is the area of triangle <MI>DPQ</MI>?</>)}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz?: number }> = ({ x, y, w, sz = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardStyle(x, y, w, sz, f)}>
      New parallelogram <MI>ABCD</MI> has area 80. <MI>BF</MI> : <MI>FC</MI> is still 1 : 2. <MI>E</MI> is on <MI>AB</MI> with <MI>AE</MI> = 1/3 of <MI>AB</MI>. <MI>DE</MI> and <MI>DF</MI> meet <MI>AC</MI> at <MI>P</MI> and <MI>Q</MI>. What is the area of triangle <MI>DPQ</MI>?
    </div>
  );
};
const CHOICES = ['12', '15', '16', '20', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, gap = 22, size = 52, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const PX = 1150; // right panel of the full-size solution scenes
const SF = { cx: 570, cy: 520, s: 1 } as const; // the solution figure
/** short ">>" parallel marks centred on (x, y) of a horizontal side */
const Par: React.FC<{ x: number; y: number; st: number; en?: number }> = ({ x, y, st, en = INF }) => (
  <>
    {[0, 20].map((o) => (
      <g key={o}>
        <Sg a={[x + o - 10, y - 16]} b={[x + o + 6, y]} col={VIO} w={7} st={st} en={en} />
        <Sg a={[x + o - 10, y + 16]} b={[x + o + 6, y]} col={VIO} w={7} st={st} en={en} />
      </g>
    ))}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = Math.min(1, f / (scene.lines[0].frames - 24));
  const k = 170 * Math.sin(f / 15) * (1 - t); // DC slides, then settles exactly on the main figure
  return <FigSvg cx={960} cy={470} s={1.15} k={k} shade pulse qm={[0, INF]} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 4, 'twelve fifteen sixteen twenty twenty-four');
  const lines = wf(scene, 3, 'segments');
  return (
    <>
      <FigSvg cx={960 - 510 * k} cy={470 + 30 * k} s={1.15 - 0.39 * k} shade de={lines} df={lines} ac={lines}
        area={['Area = 120', wf(scene, 1, 'one hundred twenty')]}
        tickE={wf(scene, 2, 'midpoint')} thirdsBC={wf(scene, 2, 'one to two')} e={wf(scene, 2, 'point e')} f={wf(scene, 2, 'point f')}
        p={wf(scene, 3, 'points p')} q={wf(scene, 3, 'and q', 1)} />
      <Chip x={450} y={725} center start={wf(scene, 2, 'one to two')} color={VIO} soft size={52}>BF : FC = 1 : 2</Chip>
      <QCard x={885} y={110} w={980} m1={wf(scene, 1, 'parallelogram')} m2={wf(scene, 2, 'point e')} m3={wf(scene, 3, 'segments')} m4={wf(scene, 4, 'what is')} />
      <ChoiceRow x={885} y={650} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const sh = wf(scene, 1, 'shaded triangle');
  const pq = wf(scene, 1, 'p and q');
  const th = wf(scene, 0, 'three equal');
  const onep = wf(scene, 0, 'one part');
  const twop = wf(scene, 0, 'is two');
  return (
    <>
      <FigSvg cx={490} cy={500} s={0.82} shade={sh} pulse={false} area={['Area = 120', true]} tickE e f p q thirdsBC={th}
        over={(m, g) => {
          const [P, Q] = [m(g.P), m(g.Q)];
          const u: P2 = [0.89, -0.45];
          const arrow = (c: P2) => <Ah key={c[0]} a={[c[0] - u[0] * 56, c[1] - u[1] * 56]} b={[c[0] + u[0] * 56, c[1] + u[1] * 56]} col={AMB} st={pq} w={8} />;
          return (
            <>
              <Pg ps={[m(g.D), P, Q]} fill={GRN} a={0.3} st={sh} pulse />
              <Sg a={m(g.B)} b={m(g.F)} col={VIO} w={12} st={onep} />
              <Sg a={m(g.F)} b={m(g.C)} col={AMB} w={12} st={twop} />
              {arrow(P)}{arrow(Q)}
              <Tx x={P[0] - 66} y={P[1] - 22} t="?" col={AMB} size={64} st={pq} />
              <Tx x={Q[0] + 30} y={Q[1] + 50} t="?" col={AMB} size={64} st={pq} />
            </>
          );
        }} />
      <EqSplit x={1000} y={170} size={64} parts={[[W('Area = 120'), 0]]} />
      <EqSplit x={1000} y={270} size={64} parts={[[W('BF : FC = 1 : 2'), th]]} />
      <EqSplit x={1000} y={370} size={64} parts={[[W('Find: area of'), sh], [W('DPQ'), sh + 8]]} lastColor={GRN} />
      <Chip x={1000} y={490} start={pq} color={AMB} size={54}>Where are P and Q?</Chip>
      <ChoiceRow x={1000} y={650} size={48} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <FigSvg cx={365} cy={560} s={0.57} shade area={['Area = 120', true, [585, 868]]} tickE thirdsBC e f p q />
    <QCard x={720} y={130} w={700} />
    <ChoiceRow x={720} y={730} size={48} />
    <Countdown scene={scene} seconds={5} x={1655} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: P ----------
const SolP: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const pae = wf(scene, 0, 'p a e'), pcd = wf(scene, 0, 'p c d');
  const sae = wf(scene, 1, 'side a e'), sam = wf(scene, 1, 'same angles'), par = wf(scene, 1, 'parallel');
  const shr = wf(scene, 2, 'shrunken copy'), bow = wf(scene, 2, 'bowtie'), back = wf(scene, 2, 'they form');
  const r1 = wf(scene, 3, 'a e is half'), r2 = wf(scene, 3, 'a b equals'), r3 = wf(scene, 3, 'a e is half', 0, 0, 1);
  const hab = wf(scene, 3, 'half of a b'), eqc = wf(scene, 3, 'equals c d', 2);
  const ap5 = wf(scene, 4, 'a p is half'), pc5 = wf(scene, 4, 'p c');
  const three = wf(scene, 5, 'three equal'), onep = wf(scene, 5, 'a p takes'), twop = wf(scene, 5, 'p c takes'), onet = wf(scene, 5, 'one third');
  return (
    <>
      <FigSvg {...SF} tickE e f p q
        under={(m, g) => (
          <>
            <Pg ps={[m(g.P), m(g.A), m(g.E)]} fill={VIO} a={0.22} st={pae} en={L5} />
            <Pg ps={[m(g.P), m(g.C), m(g.D)]} fill={VIO} a={0.22} st={pcd} en={L5} />
          </>
        )}
        over={(m, g) => {
          const [A, B, Cc, D, E, P] = [m(g.A), m(g.B), m(g.C), m(g.D), m(g.E), m(g.P)];
          const tk = (t: number): [P2, P2] => crossTick(A, Cc, t, 22);
          return (
            <>
              <Sg a={A} b={E} col={VIO} w={11} st={sae} en={L4} />
              <Sg a={D} b={Cc} col={VIO} w={11} st={sae + 14} en={L4} />
              <Par x={(E[0] + B[0]) / 2 + 40} y={A[1]} st={par} en={L4} />
              <Par x={(D[0] + Cc[0]) / 2} y={D[1]} st={par} en={L4} />
              <Ar c={P} u={A} v={E} r={44} col={AMB} st={sam} en={L4} />
              <Ar c={P} u={A} v={E} r={56} col={AMB} st={sam} en={L4} />
              <Ar c={P} u={Cc} v={D} r={44} col={AMB} st={sam} en={L4} />
              <Ar c={P} u={Cc} v={D} r={56} col={AMB} st={sam} en={L4} />
              <Ar c={A} u={E} v={P} r={70} col={GRN} st={sam + 8} en={L4} />
              <Ar c={Cc} u={D} v={P} r={70} col={GRN} st={sam + 8} en={L4} />
              <Ar c={E} u={A} v={P} r={50} col={BLU} st={sam + 16} en={L4} />
              <Ar c={D} u={Cc} v={P} r={50} col={BLU} st={sam + 16} en={L4} />
              <GhostTri c={P} ps={[P, A, E]} st={shr} back={back} />
              <Sg a={A} b={E} col={VIO} w={11} st={r1} en={L5} />
              <Sg a={A} b={B} col={GRN} w={9} st={hab} en={L5} op={0.6} />
              <Sg a={D} b={Cc} col={AMB} w={11} st={eqc} en={L5} />
              <Sg a={A} b={P} col={VIO} w={12} st={ap5} />
              <Sg a={P} b={Cc} col={BLU} w={12} st={pc5} />
              <Sg a={tk(1 / 3)[0]} b={tk(1 / 3)[1]} col={INK} w={6} st={three} />
              <Sg a={tk(2 / 3)[0]} b={tk(2 / 3)[1]} col={INK} w={6} st={three} />
            </>
          );
        }} />
      <Win from={0} to={L4}>
        <Chip x={PX} y={140} start={pae} color={VIO} soft>triangle PAE</Chip>
        <Chip x={PX} y={245} start={pcd} color={VIO} soft>triangle PCD</Chip>
        <Eq x={PX} y={340} start={par} tex={T`AB \parallel CD`} />
        <Chip x={PX} y={455} start={sam} color={GRN} soft>same angles</Chip>
        <Chip x={PX} y={562} start={bow} color={VIO}>bowtie</Chip>
        <Label x={PX} y={668} start={shr} center={false} size={52} color={VIO}>a shrunken copy</Label>
      </Win>
      <Win from={L4} to={L5}>
        <Eq x={PX} y={115} start={r1} tex={T`AE = \dfrac{1}{2}\,AB`} />
        <Eq x={PX} y={300} start={r2} tex={T`AB = CD`} />
        <Eq x={PX} y={400} start={r3} tex={T`AE = \dfrac{1}{2}\,CD`} />
      </Win>
      <Win from={L5} to={INF}>
        <Eq x={PX} y={115} start={ap5} tex={T`AP = \dfrac{1}{2}\,PC`} color={VIO} />
        <Label x={PX} y={300} start={three} center={false} size={52} color={INK}>AC: 3 equal parts</Label>
        <Chip x={PX} y={390} start={onep} color={VIO}>AP = 1 part</Chip>
        <Chip x={PX + 350} y={390} start={twop} color={BLU}>PC = 2 parts</Chip>
        <Eq x={PX} y={490} start={onet} tex={T`AP = \dfrac{1}{3}\,AC`} color={VIO} size={68} />
      </Win>
    </>
  );
};
const GhostTri: React.FC<{ c: P2; ps: P2[]; st: number; back: number }> = ({ c, ps, st, back }) => {
  const f = useCurrentFrame();
  const k = ease(f, st, 40) - ease(f, back, 40);
  const o = ease(f, st - 4, 6) * (1 - ease(f, back + 36, 8));
  if (o <= 0) return null;
  return (
    <g opacity={o} transform={`translate(${c[0]} ${c[1]}) rotate(${180 * k}) scale(${1 + k}) translate(${-c[0]} ${-c[1]})`}>
      <polygon points={pts(ps)} fill={VIO} fillOpacity={0.35} stroke={VIO} strokeWidth={4} strokeDasharray="10 8" />
    </g>
  );
};

// ---------- solution 1: Q ----------
const SolQ: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const qad = wf(scene, 0, 'q a d'), qcf = wf(scene, 0, 'q c f'), bow = wf(scene, 0, 'bowtie');
  const e1 = wf(scene, 1, 'a d equals'), e1b = wf(scene, 1, 'b c'), e2 = wf(scene, 1, 'three parts'), e3 = wf(scene, 1, 'f c is two'), e4 = wf(scene, 1, 'three to two');
  const q1 = wf(scene, 2, 'a q to q c'), q2 = wf(scene, 2, 'five parts'), q3 = wf(scene, 2, 'three fifths');
  return (
    <>
      <FigSvg {...SF} tickE e f p q
        under={(m, g) => (
          <>
            <Pg ps={[m(g.Q), m(g.A), m(g.D)]} fill={AMB} a={0.28} st={qad} />
            <Pg ps={[m(g.Q), m(g.C), m(g.F)]} fill={AMB} a={0.28} st={qcf} />
          </>
        )}
        over={(m, g) => {
          const [A, B, Cc, D, F, Q] = [m(g.A), m(g.B), m(g.C), m(g.D), m(g.F), m(g.Q)];
          const ad = (t: number) => crossTick(A, D, t, 22);
          const fc = crossTick(F, Cc, 0.5, 22);
          const ac = (t: number) => crossTick(A, Cc, t, 22);
          return (
            <>
              <Sg a={A} b={D} col={AMB} w={11} st={e1} />
              <Sg a={B} b={Cc} col={AMB} w={9} st={e1b} op={0.5} />
              {[1 / 3, 2 / 3].map((t) => <Sg key={t} a={ad(t)[0]} b={ad(t)[1]} col={INK} w={6} st={e2} />)}
              <Sg a={F} b={Cc} col={BLU} w={13} st={e3} />
              <Sg a={fc[0]} b={fc[1]} col={INK} w={6} st={e3 + 8} />
              {[1, 2, 3, 4].map((k) => <Sg key={k} a={ac(k / 5)[0]} b={ac(k / 5)[1]} col={INK} w={6} st={q2} />)}
              <Sg a={A} b={Q} col={AMB} w={13} st={q1} />
              <Sg a={Q} b={Cc} col={BLU} w={13} st={q1 + 10} />
            </>
          );
        }} />
      <Win from={0} to={at(scene, 1)}>
        <Chip x={PX} y={180} start={qad} color={AMB} soft>triangle QAD</Chip>
        <Chip x={PX} y={290} start={qcf} color={AMB} soft>triangle QCF</Chip>
        <Chip x={PX} y={400} start={bow} color={AMB}>another bowtie</Chip>
      </Win>
      <Win from={at(scene, 1)} to={INF}>
        <Eq x={PX} y={110} start={e1} tex={T`AD = BC`} />
        <Chip x={PX} y={198} start={e2} color={AMB} soft>AD = 3 parts</Chip>
        <Chip x={PX} y={300} start={e3} color={BLU} soft>FC = 2 parts</Chip>
        <Eq x={PX} y={405} start={e4} tex={T`AD : FC = 3 : 2`} color={AMB} />
      </Win>
      <Win from={L2} to={INF}>
        <Eq x={PX} y={515} start={q1} tex={T`AQ : QC = 3 : 2`} color={AMB} />
        <Eq x={PX} y={625} start={q3} tex={T`AQ = \dfrac{3}{5}\,AC`} color={AMB} size={68} />
      </Win>
    </>
  );
};

// ---------- solution 1: the area ----------
const SolArea: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L6 = at(scene, 6);
  const fif = wf(scene, 0, 'fifteen equal');
  const ap = wf(scene, 1, 'a p is five'), aq = wf(scene, 1, 'a q is nine'), th = wf(scene, 1, 'one third'), fi = wf(scene, 1, 'three fifths');
  const mn = wf(scene, 2, 'nine minus five'), fp = wf(scene, 2, 'four pieces');
  const dac = wf(scene, 3, 'triangle d a c'), d120 = wf(scene, 3, 'one hundred twenty over two'), d60 = wf(scene, 3, 'sixty');
  const join = wf(scene, 4, 'join d'), sh = wf(scene, 4, 'same height');
  const s15 = wf(scene, 5, 'sixty over fifteen'), ours = wf(scene, 5, 'ours is made'), tf = wf(scene, 5, 'four times four');
  const sx = wf(scene, 6, 'sixteen');
  const end = lineEnd(scene, 6);
  return (
    <>
      <FigSvg {...SF} tickE e f p q shade={fp}
        under={(m, g) => (
          <>
            <Pg ps={[m(g.D), m(g.A), m(g.C)]} fill={BLU} a={0.16} st={dac} />
            <Pg ps={[m(g.D), m(g.P), m(g.Q)]} fill={GRN} a={0.4} st={ours} />
            <Pg ps={[m(g.D), m(lerp2(g.A, g.C, 5 / 15)), m(lerp2(g.A, g.C, 6 / 15))]} fill={OK} a={0.7} st={s15} en={ours} />
          </>
        )}
        over={(m, g) => {
          const [A, Cc, D, P, Q] = [m(g.A), m(g.C), m(g.D), m(g.P), m(g.Q)];
          const T15 = (k: number) => lerp2(A, Cc, k / 15);
          // foot of the height from D onto AC
          const ux = Cc[0] - A[0], uy = Cc[1] - A[1];
          const tt = ((D[0] - A[0]) * ux + (D[1] - A[1]) * uy) / (ux * ux + uy * uy);
          const H = lerp2(A, Cc, tt);
          const l = Math.hypot(ux, uy);
          const v2: P2 = [ux / l, uy / l];
          const dl = Math.hypot(D[0] - H[0], D[1] - H[1]);
          const v1: P2 = [(D[0] - H[0]) / dl, (D[1] - H[1]) / dl];
          const s = 28;
          const tk = (k: number) => crossTick(A, Cc, k / 15, 16);
          return (
            <>
              {Array.from({ length: 14 }, (_, i) => i + 1).map((k) => <Sg key={`t${k}`} a={tk(k)[0]} b={tk(k)[1]} col={INK} w={5} st={fif + k * 2} />)}
              {Array.from({ length: 14 }, (_, i) => i + 1).map((k) => <Sg key={`d${k}`} a={D} b={T15(k)} col={INK} w={2.5} st={join + k * 2} op={0.45} />)}
              <Sg a={A} b={Q} col={AMB} w={13} st={aq} />
              <Sg a={A} b={P} col={VIO} w={15} st={ap} />
              <Sg a={P} b={Q} col={OK} w={17} st={fp} />
              <Sg a={D} b={H} col={INK} w={5} st={sh} dash="12 10" />
              <Sg a={[H[0] + v1[0] * s, H[1] + v1[1] * s]} b={[H[0] + (v1[0] + v2[0]) * s, H[1] + (v1[1] + v2[1]) * s]} col={INK} w={5} st={sh + 6} />
              <Sg a={[H[0] + (v1[0] + v2[0]) * s, H[1] + (v1[1] + v2[1]) * s]} b={[H[0] + v2[0] * s, H[1] + v2[1] * s]} col={INK} w={5} st={sh + 6} />
              <Tx x={(D[0] + H[0]) / 2 + 36} y={(D[1] + H[1]) / 2} t="h" col={INK} size={56} st={sh} italic />
            </>
          );
        }} />
      <Win from={0} to={d120 - 2}>
        <EqSplit x={PX} y={115} size={60} parts={[[T`AP = \dfrac{1}{3} =`, th], [T`\dfrac{5}{15}`, ap]]} />
        <EqSplit x={PX} y={290} size={60} parts={[[T`AQ = \dfrac{3}{5} =`, fi], [T`\dfrac{9}{15}`, aq]]} />
        <EqSplit x={PX} y={470} parts={[[T`9 - 5 =`, mn], [T`4`, fp]]} lastColor={OK} />
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={PX} y={115} parts={[[T`\dfrac{120}{2} =`, d120], [T`60`, d60]]} lastColor={GRN} />
        <EqSplit x={PX} y={290} parts={[[T`\dfrac{60}{15} =`, s15], [T`4`, s15 + 22]]} />
        <Eq x={PX} y={470} start={tf} end={L6} tex={T`4 \times 4 = {?}`} size={72} />
      </Win>
      <Win from={L6 - 1} to={INF}>
        <Eq x={PX} y={470} start={sx - 4} tex={T`4 \times 4 = 16`} size={72} color={OK} />
        <ChoiceRow x={PX} y={650} size={48} gap={14} greenAt={sx} />
        <Confetti x={1600} y={160} start={end} seed={4} />
      </Win>
      <Chime start={end} />
    </>
  );
};
// ---------- solution 2: trim a bigger triangle ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const def = wf(scene, 0, 'd e f'), dpq = wf(scene, 0, 'd p q');
  const three = wf(scene, 1, 'three corner'), s60 = wf(scene, 1, 'sixty');
  const dab = wf(scene, 2, 'd a b'), half2 = wf(scene, 2, 'halfway'), t30 = wf(scene, 2, 'thirty');
  const dcb = wf(scene, 3, 'd c b'), tt = wf(scene, 3, 'two thirds'), t40 = wf(scene, 3, 'forty');
  const abf = wf(scene, 4, 'a b f'), abc = wf(scene, 4, 'a b c'), t20 = wf(scene, 4, 'twenty'), ebf = wf(scene, 4, 'e b f'), hof = wf(scene, 4, 'half of that'), t10 = wf(scene, 4, 'ten');
  const [u30, u40, u10, u80] = sq(scene, 5, 'thirty forty ten eighty');
  const m120 = wf(scene, 5, 'one hundred twenty minus eighty'), r40 = wf(scene, 5, 'forty', 0, 0, 1);
  const bow6 = wf(scene, 6, 'bowtie'), dqf = wf(scene, 6, 'd q to q f'), ttw = wf(scene, 6, 'three to two'), tfi = wf(scene, 6, 'three fifths');
  const sl7 = wf(scene, 7, 'slide'), tf7 = wf(scene, 7, 'three fifths', 0, 0, 1), f40 = wf(scene, 7, 'forty'), t24 = wf(scene, 7, 'twenty-four');
  const bow8 = wf(scene, 8, 'bowtie'), dpt = wf(scene, 8, 'd p is twice'), tth = wf(scene, 8, 'two thirds');
  const sl9 = wf(scene, 9, 'slide'), tt9 = wf(scene, 9, 'two thirds', 0, 0, 1), s24 = wf(scene, 9, 'twenty-four'), s16 = wf(scene, 9, 'sixteen');
  const when = wf(scene, 10, 'pick this');
  const end = lineEnd(scene, 9);
  const k7 = ease(f, sl7, 40), k9 = ease(f, sl9, 40);
  return (
    <>
      <FigSvg {...SF} tickE e f p q shade={def}
        under={(m, g) => {
          const [A, B, Cc, D, E, F, P, Q] = [m(g.A), m(g.B), m(g.C), m(g.D), m(g.E), m(g.F), m(g.P), m(g.Q)];
          const F1 = lerp2(F, Q, k7), E1 = lerp2(E, P, k9);
          return (
            <>
              <Pg ps={[D, A, B]} fill={BLU} a={0.14} st={dab} en={L(3)} />
              <Pg ps={[D, Cc, B]} fill={AMB} a={0.14} st={dcb} en={L(4)} />
              <Pg ps={[A, B, Cc]} fill={VIO} a={0.12} st={abc} en={L(5)} />
              <Pg ps={[D, A, E]} fill={BLU} a={0.3} st={three} en={L(6)} />
              <Pg ps={[D, Cc, F]} fill={AMB} a={0.3} st={three} en={L(6)} />
              <Pg ps={[E, B, F]} fill={VIO} a={0.3} st={three} en={L(6)} />
              <Pg ps={[D, E, F]} fill="none" a={0} st={def} en={sl7 + 2} stroke={OK} sw={8} />
              <Pg ps={[D, E1, F1]} fill={GRN} a={0.18} st={sl7 - 2} stroke={OK} sw={8} />
              <Pg ps={[Q, A, D]} fill={AMB} a={0.3} st={bow6} en={bow6 + 50} pulse />
              <Pg ps={[Q, Cc, F]} fill={AMB} a={0.3} st={bow6} en={bow6 + 50} pulse />
              <Pg ps={[P, A, E]} fill={VIO} a={0.3} st={bow8} en={bow8 + 50} pulse />
              <Pg ps={[P, Cc, D]} fill={VIO} a={0.3} st={bow8} en={bow8 + 50} pulse />
            </>
          );
        }}
        over={(m, g) => {
          const [A, B, D, E, F, P, Q] = [m(g.A), m(g.B), m(g.D), m(g.E), m(g.F), m(g.P), m(g.Q)];
          const num = (ref: P2, t: string, col: string, st: number, en: number) => {
            const c = m(ref);
            return <Tx x={c[0]} y={c[1]} t={t} col={col} size={60} st={st} en={en} />;
          };
          return (
            <>
              <Sg a={E} b={F} col={OK} w={8} st={def} en={sl7 + 12} />
              <Sg a={D} b={B} col={INK} w={5} st={dab} en={L(4)} dash="14 10" />
              <Sg a={A} b={F} col={INK} w={5} st={abf} en={L(5)} dash="14 10" />
              {num([240, 585], '30', BLU, t30, L(6))}
              {num([790, 424], '40', AMB, t40, L(6))}
              {num([850, 645], '10', VIO, t10, L(6))}
              {num([600, 612], '40', OK, r40, sl7)}
              {[1, 2, 3, 4].map((k) => { const t = crossTick(D, F, k / 5, 18); return <Sg key={k} a={t[0]} b={t[1]} col={INK} w={6} st={dqf} en={L(8)} />; })}
              <Sg a={D} b={Q} col={AMB} w={13} st={dqf} en={L(8)} />
              <Sg a={Q} b={F} col={BLU} w={13} st={dqf + 8} en={L(8)} />
              {[1, 2].map((k) => { const t = crossTick(D, E, k / 3, 18); return <Sg key={k} a={t[0]} b={t[1]} col={INK} w={6} st={dpt} />; })}
              <Sg a={D} b={P} col={VIO} w={13} st={dpt} />
              <Sg a={P} b={E} col={BLU} w={13} st={dpt + 8} en={L(9)} />
            </>
          );
        }} />
      <Win from={0} to={L(1)}>
        <Chip x={PX} y={180} start={def} color={OK} soft>triangle DEF</Chip>
        <Chip x={PX} y={290} start={dpq} color={GRN}>trim it to DPQ</Chip>
      </Win>
      <Win from={L(1)} to={L(3)}>
        <Chip x={PX} y={125} start={three} color={VIO} soft>3 corner triangles</Chip>
        <Eq x={PX} y={235} start={s60} tex={T`\text{half} = 60`} />
        <Eq x={PX} y={335} start={dab} tex={T`DAB = 60`} />
        <EqSplit x={PX} y={440} parts={[[T`DAE = \dfrac{60}{2} =`, half2], [T`30`, t30]]} lastColor={BLU} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Eq x={PX} y={125} start={dcb} tex={T`DCB = 60`} />
        <EqSplit x={PX} y={235} parts={[[T`DCF = \dfrac{2}{3} \times 60 =`, tt], [T`40`, t40]]} lastColor={AMB} />
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Eq x={PX} y={115} start={abc} tex={T`ABC = 60`} />
        <EqSplit x={PX} y={220} parts={[[T`ABF = \dfrac{60}{3} =`, abf], [T`20`, t20]]} />
        <EqSplit x={PX} y={400} parts={[[T`EBF = \dfrac{20}{2} =`, Math.min(ebf, hof)], [T`10`, t10]]} lastColor={VIO} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <EqSplit x={PX} y={125} parts={[[T`30 + {}`, u30], [T`40 + {}`, u40], [T`10 =`, u10], [T`80`, u80]]} />
        <EqSplit x={PX} y={250} parts={[[T`120 - 80 =`, m120], [T`40`, r40]]} lastColor={OK} />
      </Win>
      <Win from={L(6)} to={dpt - 2}>
        <Eq x={PX} y={115} start={ttw} tex={T`DQ : QF = 3 : 2`} color={AMB} />
        <Eq x={PX} y={215} start={tfi} tex={T`DQ = \dfrac{3}{5}\,DF`} color={AMB} />
        <EqSplit x={PX} y={395} parts={[[T`\dfrac{3}{5} \times {}`, tf7], [T`40 =`, f40], [T`24`, t24]]} lastColor={OK} />
      </Win>
      <Win from={L(8)} to={INF}>
        <Eq x={PX} y={115} start={dpt} tex={T`DP = 2\,PE`} color={VIO} />
        <Eq x={PX} y={215} start={tth} tex={T`DP = \dfrac{2}{3}\,DE`} color={VIO} />
        <EqSplit x={PX} y={395} parts={[[T`\dfrac{2}{3} \times {}`, tt9], [T`24 =`, s24], [T`16`, s16]]} lastColor={OK} />
      </Win>
      <Win from={when - 2} to={INF}>
        <Card x={PX - 30} y={585} w={740} h={245} start={when} color={GRN} />
        <Label x={PX} y={603} start={when} center={false} size={56} color={GRN} weight={900}>When to use it</Label>
        <Label x={PX} y={680} start={when + 8} center={false} w={690} size={48} color={INK} weight={700}>Shares a corner with a bigger triangle? Trim it down.</Label>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ x: number; v: string; start: number; end: number; strike: number }> = ({ x, v, start, end, strike }) => {
  const f = useCurrentFrame();
  const on = f >= start && f < end;
  return (
    <div style={{ position: 'absolute', left: x, top: 128, minWidth: 110, textAlign: 'center', boxSizing: 'border-box', padding: '4px 24px', borderRadius: 22, border: `5px solid ${RED}`, background: on ? RED : '#fff', color: on ? '#fff' : RED, fontSize: 64, fontWeight: 900,
      opacity: ease(f, start, 8) * (on ? 1 : 0.4), transform: `scale(${on ? 1.08 : 1})` }}>
      {v}
      <Strike x={-6} y={42} w={130} start={strike} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const CX = 485, CY = 560, S = 0.74;
  const x = 940;
  const f = useCurrentFrame();
  const ce = (i: number) => lineEnd(scene, i);
  // 20: F as the midpoint
  const mid = wf(scene, 0, 'midpoint'), a3 = wf(scene, 1, 'a third'), clo = wf(scene, 1, 'closer to b');
  const back = clo + 36;
  // 24: triangle DQC
  const qc = wf(scene, 2, 'q c'), tf = wf(scene, 2, 'two fifths'), dqc = wf(scene, 2, 'triangle d q c'), inst = wf(scene, 2, 'instead');
  // 12: multiplied
  const mul = wf(scene, 3, 'multiplied'), o3 = wf(scene, 3, 'one third'), o5 = wf(scene, 3, 'three fifths'), fifth = wf(scene, 3, 'one fifth'), s60 = wf(scene, 3, 'sixty');
  const gap = wf(scene, 4, 'gap'), sub = wf(scene, 4, 'subtract');
  // 15: a quarter
  const qt = wf(scene, 5, 'quarter'), s604 = wf(scene, 5, 'sixty over four');
  const rp = wf(scene, 6, 'four pieces'), lm = wf(scene, 6, 'a little more');
  const BX = 940, CW = 46;
  const base = (g1: Flag, shade: Flag): FigProps => ({ cx: CX, cy: CY, s: S, shade, tickE: true, e: true, f: g1, p: true, q: g1, df: g1 });
  const kk = ease(f, clo, 36);
  return (
    <>
      <TrapChip x={680} v="20" start={0} end={L(2)} strike={ce(1)} />
      <TrapChip x={850} v="24" start={L(2)} end={L(3)} strike={ce(2)} />
      <TrapChip x={1020} v="12" start={L(3)} end={L(5)} strike={sub} />
      <TrapChip x={1190} v="15" start={L(5)} end={INF} strike={ce(6)} />
      <Card x={60} y={225} w={1800} h={620} start={0} />
      {/* 20 */}
      <Win from={0} to={L(2)}>
        <FigSvg {...base(back, undefined)}
          over={(m, g) => {
            const Ft = lerp2(g.B, g.C, 0.5 - (0.5 - 1 / 3) * kk);
            const Qt = inter(g.D, Ft, g.A, g.C);
            const [F, Q, D, P] = [m(Ft), m(Qt), m(g.D), m(g.P)];
            const o = (st: number) => win(f, st, back + 8);
            return (
              <>
                <Sg a={D} b={F} col={RED} w={6} st={mid} en={back + 8} />
                {o(mid) > 0 && <circle cx={F[0]} cy={F[1]} r={11} fill={RED} stroke="#fff" strokeWidth={3} opacity={o(mid)} />}
                <Tx x={F[0] + 42} y={F[1] + 6} t="F" col={RED} size={52} st={mid} en={back + 8} />
                <Sg a={P} b={Q} col={RED} w={13} st={a3} en={back + 8} />
                {o(a3) > 0 && <circle cx={Q[0]} cy={Q[1]} r={11} fill={RED} stroke="#fff" strokeWidth={3} opacity={o(a3)} />}
                <Tx x={Q[0]} y={Q[1] - 46} t="Q" col={RED} size={52} st={a3} en={back + 8} />
              </>
            );
          }} />
        <EqSplit x={x} y={260} size={72} parts={[[T`\dfrac{1}{3} \times 60 =`, a3], [rc(20), a3 + 4]]} />
        <Label x={x} y={490} start={mid} center={false} size={52} color={RED}>F taken as the midpoint of BC</Label>
        <Label x={x} y={575} start={a3} center={false} size={52} color={RED}>then PQ is 1/3 of AC</Label>
        <Label x={x} y={660} start={clo} center={false} size={52} color={OK}>but F is closer to B</Label>
      </Win>
      {/* 24 */}
      <Win from={L(2)} to={L(3)}>
        <FigSvg {...base(true, undefined)}
          under={(m, g) => <Pg ps={[m(g.D), m(g.Q), m(g.C)]} fill={RED} a={0.3} st={dqc} />}
          over={(m, g) => <Sg a={m(g.Q)} b={m(g.C)} col={RED} w={14} st={qc} />} />
        <EqSplit x={x} y={260} size={72} parts={[[T`\dfrac{2}{5} \times 60 =`, tf], [rc(24), tf + 4]]} />
        <Label x={x} y={490} start={qc} center={false} size={52} color={RED}>QC is 2/5 of AC</Label>
        <Label x={x} y={575} start={dqc} center={false} size={52} color={RED}>that is triangle DQC</Label>
        <Label x={x} y={660} start={inst} center={false} size={52} color={OK}>we need PQ, not QC</Label>
      </Win>
      {/* 12 */}
      <Win from={L(3)} to={L(5)}>
        <FigSvg {...base(true, undefined)}
          over={(m, g) => (
            <>
              <Sg a={m(g.A)} b={m(g.Q)} col={AMB} w={9} st={o5} />
              <Sg a={m(g.A)} b={m(g.P)} col={VIO} w={13} st={o3} />
              <Sg a={m(g.P)} b={m(g.Q)} col={OK} w={16} st={gap} />
            </>
          )} />
        <EqSplit x={x} y={250} size={60} parts={[[T`\dfrac{1}{3} \times \dfrac{3}{5} =`, mul], [T`\dfrac{1}{5}`, fifth]]} />
        <EqSplit x={x} y={415} size={60} parts={[[T`\dfrac{1}{5} \times 60 =`, s60], [rc(12), s60 + 4]]} />
        <Label x={x} y={580} start={gap} center={false} size={52} color={OK}>PQ is the gap: subtract</Label>
        <Eq x={x} y={655} start={wf(scene, 4, 'two cuts')} tex={T`\dfrac{3}{5} - \dfrac{1}{3} = \dfrac{4}{15}`} size={60} color={OK} />
      </Win>
      {/* 15 */}
      <Win from={L(5)} to={INF}>
        <FigSvg {...base(true, undefined)}
          under={(m, g) => <Pg ps={[m(g.D), m(g.A), m(g.C)]} fill={BLU} a={0.14} st={qt} en={L(6)} />}
          over={(m, g) => (
            <>
              {[0.25, 0.5, 0.75].map((t) => { const tk = crossTick(m(g.A), m(g.C), t, 24); return <Sg key={t} a={tk[0]} b={tk[1]} col={RED} w={7} st={qt} en={L(6)} />; })}
              <Sg a={lerp2(m(g.A), m(g.C), 0.25)} b={lerp2(m(g.A), m(g.C), 0.5)} col={RED} w={14} st={qt + 10} en={L(6)} />
            </>
          )} />
        <EqSplit x={x} y={250} size={60} parts={[[T`\dfrac{60}{4} =`, s604], [rc(15), s604 + 4]]} />
        <Label x={x} y={420} start={qt} end={L(6)} center={false} size={52} color={RED}>PQ taken as 1/4 of AC</Label>
        <Win from={L(6)} to={INF}>
          <div style={{ position: 'absolute', left: BX, top: 440, display: 'flex' }}>
            {Array.from({ length: 15 }, (_, i) => (
              <div key={i} style={{ width: CW, height: 64, boxSizing: 'border-box', border: `3px solid ${INK}`, background: i >= 5 && i < 9 && f >= rp ? OK : '#fff', opacity: ease(f, L(6) + i, 6) }} />
            ))}
          </div>
          <div style={{ position: 'absolute', left: BX + 5 * CW, top: 515, width: 3.75 * CW, height: 20, background: RED, borderRadius: 6, opacity: ease(f, rp, 10) }} />
          <Label x={BX + 5 * CW + 200} y={525} start={rp} center={false} size={52} color={RED}>a quarter</Label>
          <Label x={x} y={590} start={rp} center={false} size={52} color={OK}>4 pieces out of 15</Label>
          <Eq x={x} y={665} start={lm} tex={T`\dfrac{4}{15} > \dfrac{1}{4}`} size={60} color={OK} />
        </Win>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VFIG = { cx: 560, cy: 520, s: 1, variant: true } as const;
const Variant: SceneComponent = ({ scene }) => {
  const nin = wf(scene, 0, 'eighty'), bfc = wf(scene, 0, 'one to two');
  const pe = wf(scene, 1, 'point e'), th = wf(scene, 1, 'one third');
  const seg = wf(scene, 2, 'segments'), ap = wf(scene, 2, 'at p'), aq = wf(scene, 2, 'and q', 1), wi = wf(scene, 2, 'what is');
  return (
    <>
      <FigSvg {...VFIG} area={['Area = 80', nin]} thirdsBC={bfc} f={bfc} e={pe} thirdsAB={th} de={seg} df={seg} ac={seg} shade={wi} p={ap + 6} q={aq} />
      <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Chip x={PX} y={250} start={bfc} color={VIO} soft>BF : FC = 1 : 2</Chip>
      <Eq x={PX} y={360} start={th} tex={T`AE = \dfrac{1}{3}\,AB`} />
      <Chip x={PX} y={540} start={wi} color={GRN}>Area of DPQ = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <FigSvg cx={365} cy={560} s={0.57} variant area={['Area = 80', true, [585, 868]]} thirdsBC thirdsAB e f p q shade />
    <VCard x={720} y={130} w={700} />
    <Countdown scene={scene} seconds={5} x={1655} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 5);
  const q0 = wf(scene, 0, 'three fifths');
  const bow = wf(scene, 1, 'bowtie'), r13 = wf(scene, 1, 'one to three'), p4 = wf(scene, 1, 'one part of four'), fo = wf(scene, 1, 'one fourth');
  const tw = wf(scene, 2, 'twenty equal'), a12 = wf(scene, 2, 'a q is twelve'), a5 = wf(scene, 2, 'a p is five'), sev = wf(scene, 2, 'seven pieces');
  const hf = wf(scene, 3, 'half of eighty'), f40 = wf(scene, 3, 'forty'), fo20 = wf(scene, 3, 'forty over twenty'), two = wf(scene, 3, 'two', 0, 0, 0);
  const x4 = wf(scene, 4, 'seven times two');
  const fte = wf(scene, 5, 'fourteen');
  return (
    <>
      <FigSvg {...VFIG} thirdsBC thirdsAB e f p q shade={true}
        under={(m, g) => (
          <>
            <Pg ps={[m(g.P), m(g.A), m(g.E)]} fill={VIO} a={0.3} st={bow} en={L(2)} pulse />
            <Pg ps={[m(g.P), m(g.C), m(g.D)]} fill={VIO} a={0.3} st={bow} en={L(2)} pulse />
            <Pg ps={[m(g.D), m(g.A), m(g.C)]} fill={BLU} a={0.14} st={hf} />
          </>
        )}
        over={(m, g) => {
          const [A, Cc, D, E, P, Q] = [m(g.A), m(g.C), m(g.D), m(g.E), m(g.P), m(g.Q)];
          const tk = (k: number, n: number) => crossTick(A, Cc, k / n, 20);
          return (
            <>
              <Sg a={A} b={Q} col={AMB} w={13} st={q0} />
              <Sg a={A} b={E} col={VIO} w={12} st={r13} en={L(2)} />
              <Sg a={D} b={Cc} col={AMB} w={11} st={r13} en={L(2)} />
              {[1, 2, 3].map((k) => <Sg key={`q${k}`} a={tk(k, 4)[0]} b={tk(k, 4)[1]} col={INK} w={7} st={p4} en={L(2)} />)}
              <Sg a={A} b={P} col={VIO} w={15} st={fo} />
              {Array.from({ length: 19 }, (_, i) => i + 1).map((k) => <Sg key={`t${k}`} a={tk(k, 20)[0]} b={tk(k, 20)[1]} col={INK} w={4} st={tw + k * 2} op={0.8} />)}
              <Sg a={P} b={Q} col={OK} w={17} st={sev} />
            </>
          );
        }} />
      <Win from={0} to={L(2)}>
        <Eq x={PX} y={115} start={q0} tex={T`AQ = \dfrac{3}{5}\,AC`} color={AMB} />
        <Eq x={PX} y={295} start={r13} tex={T`AE : CD = 1 : 3`} />
        <Eq x={PX} y={390} start={fo} tex={T`AP = \dfrac{1}{4}\,AC`} color={VIO} />
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Eq x={PX} y={115} start={a12} tex={T`AQ = 12`} color={AMB} />
        <Eq x={PX} y={205} start={a5} tex={T`AP = 5`} color={VIO} />
        <EqSplit x={PX} y={295} parts={[[T`12 - 5 =`, sev - 20], [T`7`, sev]]} lastColor={OK} />
        <EqSplit x={PX} y={395} parts={[[T`\dfrac{80}{2} =`, hf], [T`40`, f40]]} lastColor={BLU} />
        <EqSplit x={PX} y={560} parts={[[T`\dfrac{40}{20} =`, fo20], [T`2`, two]]} />
      </Win>
      <Win from={L(4)} to={INF}>
        <Chip x={PX} y={130} start={L(4)} color={OK} soft>7 pieces</Chip>
        <Chip x={PX} y={240} start={L(4)} color={BLU} soft>2 each</Chip>
        <Eq x={PX} y={360} start={x4} end={L(5)} tex={T`7 \times 2 = {?}`} size={72} />
        <Eq x={PX} y={360} start={fte - 4} tex={T`7 \times 2 = 14`} size={72} color={OK} />
        <Confetti x={1600} y={560} start={end} seed={9} />
        <Badge x={1640} y={720} value="14" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const bow = wf(scene, 0, 'bowtie'), cuts = wf(scene, 0, 'cuts');
  const sub = wf(scene, 1, 'subtract'), st = wf(scene, 1, 'triangle on'), sf = wf(scene, 1, 'same fraction');
  return (
    <>
      <FigSvg cx={490} cy={500} s={0.82} tickE e f p q shade={st}
        under={(m, g) => (
          <>
            <Pg ps={[m(g.P), m(g.A), m(g.E)]} fill={VIO} a={0.25} st={bow} en={L2} />
            <Pg ps={[m(g.P), m(g.C), m(g.D)]} fill={VIO} a={0.25} st={bow} en={L2} />
            <Pg ps={[m(g.Q), m(g.A), m(g.D)]} fill={AMB} a={0.25} st={bow + 20} en={L2} />
            <Pg ps={[m(g.Q), m(g.C), m(g.F)]} fill={AMB} a={0.25} st={bow + 20} en={L2} />
            <Pg ps={[m(g.D), m(g.A), m(g.C)]} fill={BLU} a={0.14} st={st} />
          </>
        )}
        over={(m, g) => (
          <>
            <Sg a={m(g.A)} b={m(g.P)} col={VIO} w={13} st={cuts} />
            <Sg a={m(g.P)} b={m(g.Q)} col={OK} w={15} st={cuts + 8} />
            <Sg a={m(g.Q)} b={m(g.C)} col={AMB} w={13} st={cuts + 16} />
          </>
        )} />
      <Label x={980} y={200} start={bow} end={L2} center={false} w={880} size={60} weight={900}>Each bowtie tells you where a line cuts the diagonal.</Label>
      <Label x={980} y={200} start={st} end={L3 + 400} center={false} w={880} size={60} weight={900} color={GRN}>The triangle on PQ takes the same fraction of DAC.</Label>
      <Eq x={980} y={470} start={sub} tex={T`PQ = AQ - AP`} size={68} color={OK} />
      <Chip x={980} y={620} start={sf} end={L3 + 400} color={OK} size={56}>same fraction</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-p': SolP,
  'sol1-q': SolQ,
  'sol1-area': SolArea,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the slanted parallelogram, two lines from D and the shaded triangle. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["What's the", 'Shaded', <span key="a" style={{ color: RED }}>Area?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 520 }}>
      <FigSvg cx={330} cy={270} s={0.58} box={[660, 520]} still shade shadeA={0.6} lw={7} fs={56} tickE e f p q pl={false} ql={false} area={['Area = 120', true, [585, 850]]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
