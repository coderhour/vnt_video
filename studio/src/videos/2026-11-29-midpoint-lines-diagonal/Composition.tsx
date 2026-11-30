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

export const SLUG = '2026-11-29-midpoint-lines-diagonal';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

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

// ---------- geometry (reference frame: rectangle 760 x 380, A bottom-left) ----------
type P2 = [number, number];
const RA: P2 = [200, 700], RB: P2 = [960, 700], RC: P2 = [960, 320], RD: P2 = [200, 320], RE: P2 = [960, 510];
const RP: P2 = [706.667, 573.333];
const FM: P2 = [580, 320], QM: P2 = [453.333, 446.667]; // F midpoint of CD, Q
const FV: P2 = [453.333, 320], QV: P2 = [390, 415]; // variant: F one third of the way from D
type Mp = (p: P2) => P2;
const mapper = (cx: number, cy: number, s: number): Mp => (p) => [cx + (p[0] - 580) * s, cy + (p[1] - 510) * s];
/** grid box units (A = (0,0), B = (3,0), D = (0,3)) -> reference */
const bu = (u: number, v: number): P2 => [200 + u * 253.333, 700 - v * 126.667];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pts = (ps: P2[]) => ps.map((q) => `${q[0]},${q[1]}`).join(' ');
/** point at fraction t from B toward D, in the same frame as the inputs */
const bd = (B: P2, D: P2, t: number) => lerp2(B, D, t);
/** two end points of a short tick across the segment a->b at its fraction t */
const crossTick = (a: P2, b: P2, t: number, half = 20): [P2, P2] => {
  const c = lerp2(a, b, t);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const px = -dy / l, py = dx / l;
  return [[c[0] - px * half, c[1] - py * half], [c[0] + px * half, c[1] + py * half]];
};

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

/** Grid of 3 x 3 equal boxes over the rectangle, with a dot at every crossing. */
const GridOv: React.FC<{ m: Mp; st: number; en?: number; a?: number }> = ({ m, st, en = INF, a = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, st, en, 14) * a;
  if (o <= 0) return null;
  const g = (u: number, v: number) => m(bu(u, v));
  return (
    <g opacity={o}>
      {[1, 2].map((k) => (
        <g key={k}>
          <line x1={g(k, 0)[0]} y1={g(k, 0)[1]} x2={g(k, 3)[0]} y2={g(k, 3)[1]} stroke="#aeb5c7" strokeWidth={3} />
          <line x1={g(0, k)[0]} y1={g(0, k)[1]} x2={g(3, k)[0]} y2={g(3, k)[1]} stroke="#aeb5c7" strokeWidth={3} />
        </g>
      ))}
      {[0, 1, 2, 3].flatMap((u) => [0, 1, 2, 3].map((v) => <circle key={`${u}${v}`} cx={g(u, v)[0]} cy={g(u, v)[1]} r={8} fill={INK} />))}
    </g>
  );
};

// ---------- the figure ----------
type Flag = number | boolean | undefined;
type FigProps = {
  cx: number; cy: number; s: number;
  box?: [number, number]; still?: boolean; variant?: boolean; lw?: number; fs?: number;
  ae?: Flag; af?: Flag; bd?: Flag; shade?: Flag; shadeA?: number; pulse?: boolean; qm?: [number, number];
  ticks?: Flag; ticksBC?: Flag; thirds?: Flag; e?: Flag; f?: Flag; p?: Flag; q?: Flag; pl?: Flag; ql?: Flag;
  area?: [string, Flag]; under?: (m: Mp) => React.ReactNode; over?: (m: Mp) => React.ReactNode;
};
const FigSvg: React.FC<FigProps> = (p) => {
  const f = useCurrentFrame();
  const v = (st: Flag, dflt: boolean, dur = 10) => (st === undefined ? (dflt ? 1 : 0) : st === true ? 1 : st === false ? 0 : p.still ? 1 : ease(f, st, dur));
  const m = mapper(p.cx, p.cy, p.s);
  const Fr = p.variant ? FV : FM;
  const Qr = p.variant ? QV : QM;
  const A = m(RA), B = m(RB), Cc = m(RC), D = m(RD), E = m(RE), P = m(RP), Q = m(Qr), Fp = m(Fr);
  const lw = p.lw ?? 4;
  const fs = p.fs ?? 52;
  const [BW, BH] = p.box ?? [1920, 1080];
  const L = (a: P2, b: P2, op: number) => (op > 0 ? <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={lw} strokeLinecap="round" opacity={op} /> : null);
  const tickMid = (a: P2, b: P2, n: number, op: number) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dx, dy);
    const ux = dx / l, uy = dy / l;
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    return Array.from({ length: n }, (_, i) => {
      const off = (i - (n - 1) / 2) * 12;
      const cx = mx + ux * off, cy = my + uy * off;
      return <line key={i} x1={cx - uy * 14} y1={cy + ux * 14} x2={cx + uy * 14} y2={cy - ux * 14} stroke={INK} strokeWidth={lw} strokeLinecap="round" opacity={op} />;
    });
  };
  const tk = v(p.ticks, false);
  const tbc = Math.max(tk, v(p.ticksBC, false));
  const th = v(p.thirds, false);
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
  const cen: P2 = [(A[0] + P[0] + Q[0]) / 3, (A[1] + P[1] + Q[1]) / 3];
  const qm = p.qm ? win(f, p.qm[0], p.qm[1], 12) : 0;
  const ar = p.area ? v(p.area[1], false) : 0;
  const am = m([740, 410]);
  return (
    <svg width={BW} height={BH} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      {p.under?.(m)}
      {shade > 0 && <polygon points={pts([A, P, Q])} fill={GRN} fillOpacity={(p.shadeA ?? 0.25) * shade + (p.pulse ? 0.1 * (0.5 + 0.5 * Math.sin(f / 6)) : 0)} />}
      <polygon points={pts([A, B, Cc, D])} fill="none" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      {L(B, D, v(p.bd, true))}
      {L(A, E, v(p.ae, true))}
      {L(A, Fp, v(p.af, true))}
      {p.over?.(m)}
      {tbc > 0 && <g>{tickMid(B, E, 2, tbc)}{tickMid(E, Cc, 2, tbc)}</g>}
      {tk > 0 && !p.variant && <g>{tickMid(D, Fp, 2, tk)}{tickMid(Fp, Cc, 2, tk)}</g>}
      {th > 0 && p.variant && [1 / 3, 2 / 3].map((t) => {
        const [a, b] = crossTick(D, Cc, t, 15);
        return <line key={t} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={lw} strokeLinecap="round" opacity={th} />;
      })}
      {dot(p.e, E)}{dot(p.f, Fp)}{dot(p.p, P)}{dot(p.q, Q)}
      {lab(true, A[0] - 34, A[1] + 46, 'A')}{lab(true, B[0] + 34, B[1] + 46, 'B')}{lab(true, Cc[0] + 34, Cc[1] - 26, 'C')}{lab(true, D[0] - 34, D[1] - 26, 'D')}
      {lab(p.e, E[0] + 36, E[1] + 2, 'E')}{lab(p.f, Fp[0], Fp[1] - 38, 'F')}
      {lab(p.pl ?? p.p, P[0], P[1] - 44, 'P', VIO)}{lab(p.ql ?? p.q, Q[0] + (p.variant ? -30 : 0), Q[1] - 44, 'Q', VIO)}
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
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {mk(m1, <>Rectangle <MI>ABCD</MI> has area 72.</>)}{' '}
      {mk(m2, <><MI>E</MI> is the midpoint of <MI>BC</MI> and <MI>F</MI> is the midpoint of <MI>CD</MI>.</>)}{' '}
      {mk(m3, <>Segments <MI>AE</MI> and <MI>AF</MI> cross diagonal <MI>BD</MI> at <MI>P</MI> and <MI>Q</MI>.</>)}{' '}
      {mk(m4, <>What is the area of triangle <MI>APQ</MI>?</>)}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz?: number }> = ({ x, y, w, sz = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      New rectangle <MI>ABCD</MI> has area 96. <MI>E</MI> is the midpoint of <MI>BC</MI>. <MI>F</MI> is on <MI>CD</MI>, one third of the way from <MI>D</MI> to <MI>C</MI>. <MI>AE</MI> and <MI>AF</MI> cross <MI>BD</MI> at <MI>P</MI> and <MI>Q</MI>. What is the area of triangle <MI>APQ</MI>?
    </div>
  );
};
const CHOICES = ['8', '9', '12', '16', '18'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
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

const PX = 1060; // right panel of the full-size solution scenes

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const two = wf(scene, 0, 'two lines');
  const fence = wf(scene, 0, 'fence in');
  return (
    <>
      <FigSvg cx={960} cy={470} s={1.2} shade pulse qm={[0, INF]}
        over={(m) => (
          <>
            <Sg a={m(RA)} b={m(RE)} col={VIO} w={12} st={two} en={two + 50} op={0.4} />
            <Sg a={m(RA)} b={m(FM)} col={VIO} w={12} st={two + 6} en={two + 56} op={0.4} />
            <Pg ps={[m(RA), m(RP), m(QM)]} fill="none" st={fence} stroke={GRN} sw={10} a={0} />
          </>
        )} />
      <Chip x={960} y={735} center start={fence} color={GRN} size={56}>How much area?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'eight'), wf(scene, 4, 'nine'), wf(scene, 4, 'twelve'), wf(scene, 4, 'sixteen'), wf(scene, 4, 'eighteen')];
  return (
    <>
      <FigSvg cx={960 - 420 * k} cy={470 + 50 * k} s={1.2 - 0.3 * k} shade
        area={['Area = 72', wf(scene, 1, 'seventy-two')]}
        ticks={wf(scene, 2, 'midpoint')} e={wf(scene, 2, 'point e')} f={wf(scene, 2, 'point f')}
        p={wf(scene, 3, 'points p')} q={wf(scene, 3, 'and q', 1)} />
      <QCard x={960} y={150} w={900} m1={wf(scene, 1, 'rectangle a b c d')} m2={wf(scene, 2, 'point e')} m3={wf(scene, 3, 'segments')} m4={wf(scene, 4, 'what is')} />
      <ChoiceRow x={960} y={650} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const sh = wf(scene, 0, 'shaded triangle');
  const L2 = at(scene, 1);
  const a = wf(scene, 1, 'corner a');
  const pq = wf(scene, 1, 'p and q');
  return (
    <>
      <FigSvg cx={560} cy={520} s={0.9} shade={true} pulse={false} area={['Area = 72', true]} ticks e f p q
        over={(m) => {
          const A = m(RA), P = m(RP), Q = m(QM), B = m(RB), D = m(RD);
          const u: P2 = [-0.894, -0.447];
          const arrow = (c: P2) => <Ah key={c[0]} a={[c[0] - u[0] * 60, c[1] - u[1] * 60]} b={[c[0] + u[0] * 60, c[1] + u[1] * 60]} col={AMB} st={pq} en={INF} w={8} />;
          return (
            <>
              <Pg ps={[A, P, Q]} fill={GRN} a={0.3} st={sh} pulse />
              <Ring x={A[0]} y={A[1]} r={40} col={VIO} st={a} en={L2 + 400} />
              {arrow(P)}{arrow(Q)}
              <Tx x={P[0] + 56} y={P[1] + 40} t="?" col={AMB} size={64} st={pq} />
              <Tx x={Q[0] + 56} y={Q[1] + 40} t="?" col={AMB} size={64} st={pq} />
            </>
          );
        }} />
      <EqSplit x={980} y={170} size={64} parts={[[W('Rectangle = 72'), wf(scene, 0, 'seventy-two')]]} />
      <EqSplit x={980} y={270} size={64} parts={[[W('E, F: midpoints'), wf(scene, 0, 'two midpoints')]]} />
      <EqSplit x={980} y={370} size={64} parts={[[W('Find: area of'), sh], [W('APQ'), sh + 8]]} lastColor={GRN} />
      <Chip x={980} y={500} start={pq} color={AMB} size={54}>Where are P and Q?</Chip>
      <ChoiceRow x={980} y={650} size={48} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <FigSvg cx={350} cy={580} s={0.72} shade area={['Area = 72', true]} ticks e f p q />
    <QCard x={700} y={140} w={720} />
    <ChoiceRow x={700} y={700} size={48} />
    <Countdown scene={scene} seconds={5} x={1665} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: P ----------
const SolP: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const pbe = wf(scene, 0, 'p b e'), pda = wf(scene, 0, 'p d a');
  const sbe = wf(scene, 1, 'side b e'), sam = wf(scene, 1, 'same angles'), par = wf(scene, 1, 'parallel');
  const shr = wf(scene, 2, 'shrunken copy'), bow = wf(scene, 2, 'bowtie'), back = wf(scene, 2, 'they form');
  const r1 = wf(scene, 3, 'b e is half'), r2 = wf(scene, 3, 'b c equals'), r3 = wf(scene, 3, 'b e is half', 0, 0, 1);
  const hbc = wf(scene, 3, 'half of b c'), had = wf(scene, 3, 'equals');
  const bp5 = wf(scene, 4, 'b p is half'), pd5 = wf(scene, 4, 'p d');
  const three = wf(scene, 5, 'three equal'), onep = wf(scene, 5, 'b p takes'), twop = wf(scene, 5, 'p d takes');
  return (
    <>
      <FigSvg cx={580} cy={520} s={1} ticks e f p q
        under={(m) => {
          const B = m(RB), E = m(RE), P = m(RP), D = m(RD), A = m(RA);
          return (
            <>
              <Pg ps={[P, B, E]} fill={VIO} a={0.22} st={pbe} en={L5} />
              <Pg ps={[P, D, A]} fill={VIO} a={0.22} st={pda} en={L5} />
            </>
          );
        }}
        over={(m) => {
          const A = m(RA), B = m(RB), Cc = m(RC), D = m(RD), E = m(RE), P = m(RP), Q = m(QM);
          const chev = (c: P2, st: number) => (
            <g key={c[0]}>
              {[0, -16].map((o) => (
                <Sg key={o} a={[c[0] - 13, c[1] + o + 10]} b={[c[0], c[1] + o - 6]} col={VIO} w={6} st={st} en={L4} />
              ))}
              {[0, -16].map((o) => (
                <Sg key={`b${o}`} a={[c[0] + 13, c[1] + o + 10]} b={[c[0], c[1] + o - 6]} col={VIO} w={6} st={st} en={L4} />
              ))}
            </g>
          );
          const tk = (t: number): [P2, P2] => crossTick(B, D, t, 22);
          return (
            <>
              <Sg a={B} b={E} col={VIO} w={11} st={sbe} en={L4} />
              <Sg a={A} b={D} col={VIO} w={11} st={sbe + 14} en={L4} />
              {chev([B[0], B[1] - 64], par)}{chev([A[0], A[1] - 64], par)}
              <Ar c={P} u={B} v={E} r={44} col={AMB} st={sam} en={L4} />
              <Ar c={P} u={B} v={E} r={56} col={AMB} st={sam} en={L4} />
              <Ar c={P} u={D} v={A} r={44} col={AMB} st={sam} en={L4} />
              <Ar c={P} u={D} v={A} r={56} col={AMB} st={sam} en={L4} />
              <Ar c={B} u={E} v={P} r={70} col={GRN} st={sam + 8} en={L4} />
              <Ar c={D} u={A} v={P} r={70} col={GRN} st={sam + 8} en={L4} />
              <Ar c={E} u={B} v={P} r={50} col={BLU} st={sam + 16} en={L4} />
              <Ar c={A} u={D} v={P} r={50} col={BLU} st={sam + 16} en={L4} />
              <GhostTri c={P} ps={[P, B, E]} st={shr} back={back} />
              <Sg a={B} b={E} col={VIO} w={11} st={r1} en={L5} />
              <Sg a={B} b={Cc} col={GRN} w={9} st={hbc} en={L5} />
              <Sg a={A} b={D} col={AMB} w={11} st={had} en={L5} />
              <Sg a={B} b={P} col={VIO} w={12} st={bp5} />
              <Sg a={P} b={D} col={BLU} w={12} st={pd5} />
              <Sg a={tk(1 / 3)[0]} b={tk(1 / 3)[1]} col={INK} w={6} st={three} />
              <Sg a={tk(2 / 3)[0]} b={tk(2 / 3)[1]} col={INK} w={6} st={three} />
            </>
          );
        }} />
      <Win from={0} to={L4}>
        <Chip x={PX} y={190} start={pbe} color={VIO} soft>triangle PBE</Chip>
        <Chip x={PX} y={285} start={pda} color={VIO} soft>triangle PDA</Chip>
        <Eq x={PX} y={395} start={par} tex={T`BC \parallel AD`} />
        <Chip x={PX} y={500} start={sam} color={GRN} soft>same angles</Chip>
        <Chip x={PX} y={610} start={bow} color={VIO}>bowtie</Chip>
        <Label x={PX} y={700} start={shr} center={false} size={52} color={VIO}>a shrunken copy</Label>
      </Win>
      <Win from={L4} to={INF}>
        <Eq x={PX} y={120} start={r1} tex={T`BE = \dfrac{1}{2}\,BC`} />
        <Eq x={PX} y={290} start={r2} tex={T`BC = AD`} />
        <Eq x={PX} y={375} start={r3} tex={T`BE = \dfrac{1}{2}\,AD`} />
        <Eq x={PX} y={540} start={bp5} tex={T`BP = \dfrac{1}{2}\,PD`} color={VIO} />
        <Label x={PX} y={690} start={three} center={false} size={52} color={INK}>BD: 3 equal parts</Label>
        <Chip x={PX} y={750} start={onep} color={VIO}>BP = 1 part</Chip>
        <Chip x={PX + 350} y={750} start={twop} color={BLU}>PD = 2 parts</Chip>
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
  const qdf = wf(scene, 0, 'q d f'), qba = wf(scene, 0, 'q b a'), bow = wf(scene, 0, 'bowtie');
  const L3 = at(scene, 2);
  const e1 = wf(scene, 1, 'd f is half'), e2 = wf(scene, 1, 'which equals'), e3 = wf(scene, 1, 'd q is half');
  const e4 = wf(scene, 2, 'one third');
  return (
    <>
      <FigSvg cx={580} cy={520} s={1} ticks e f p q
        under={(m) => (
          <>
            <Pg ps={[m(QM), m(RD), m(FM)]} fill={AMB} a={0.28} st={qdf} />
            <Pg ps={[m(QM), m(RB), m(RA)]} fill={AMB} a={0.28} st={qba} />
          </>
        )}
        over={(m) => {
          const B = m(RB), D = m(RD), Q = m(QM);
          const tk = crossTick(B, D, 2 / 3, 22);
          const tk1 = crossTick(B, D, 1 / 3, 22);
          return (
            <>
              <Sg a={D} b={m(FM)} col={AMB} w={11} st={e1} />
              <Sg a={m(RC)} b={m(FM)} col={AMB} w={11} st={e1} op={0.5} />
              <Sg a={m(RA)} b={B} col={AMB} w={11} st={e2} />
              <Sg a={D} b={Q} col={AMB} w={13} st={e3} />
              <Sg a={Q} b={B} col={BLU} w={13} st={e3} />
              <Sg a={tk[0]} b={tk[1]} col={INK} w={6} st={e4} />
              <Sg a={tk1[0]} b={tk1[1]} col={INK} w={6} st={e4} />
            </>
          );
        }} />
      <Win from={0} to={at(scene, 1)}>
        <Chip x={PX} y={190} start={qdf} color={AMB} soft>triangle QDF</Chip>
        <Chip x={PX} y={285} start={qba} color={AMB} soft>triangle QBA</Chip>
        <Chip x={PX} y={380} start={bow} color={AMB}>another bowtie</Chip>
      </Win>
      <Win from={at(scene, 1)} to={INF}>
        <Eq x={PX} y={160} start={e1} tex={T`DF = \dfrac{1}{2}\,DC`} />
        <Eq x={PX} y={300} start={e2} tex={T`DC = AB`} />
        <Eq x={PX} y={390} start={e3} tex={T`DQ = \dfrac{1}{2}\,QB`} color={AMB} />
      </Win>
      <Win from={L3} to={INF}>
        <Eq x={PX} y={560} start={e4} tex={T`DQ = \dfrac{1}{3}\,BD`} color={AMB} size={68} />
      </Win>
    </>
  );
};

// ---------- solution 1: the area ----------
const SolArea: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const piece = sq(scene, 0, 'b p p q q d', 'pieces');
  const thr = wf(scene, 0, 'three equal'), mid = wf(scene, 0, 'middle third');
  const d72 = wf(scene, 1, 'seventy-two over two'), d36 = wf(scene, 1, 'thirty-six');
  const sh = wf(scene, 2, 'same height'), bs = wf(scene, 2, 'base is shorter');
  const apq = wf(scene, 2, 'triangle a p q');
  const a3 = wf(scene, 3, 'one third'), a36 = wf(scene, 3, 'thirty-six');
  const tw = wf(scene, 4, 'twelve');
  const end = lineEnd(scene, 4);
  return (
    <>
      <FigSvg cx={580} cy={520} s={1} shade={apq} ticks e f p q
        under={(m) => <Pg ps={[m(RA), m(RB), m(RD)]} fill={BLU} a={0.16} st={d72} />}
        over={(m) => {
          const A = m(RA), B = m(RB), D = m(RD), P = m(RP), Q = m(QM);
          const H = m([352, 396]);
          const l1 = Math.hypot(A[0] - H[0], A[1] - H[1]);
          const v1: P2 = [(A[0] - H[0]) / l1, (A[1] - H[1]) / l1];
          const l2 = Math.hypot(D[0] - B[0], D[1] - B[1]);
          const v2: P2 = [(D[0] - B[0]) / l2, (D[1] - B[1]) / l2];
          const s = 30;
          return (
            <>
              <Sg a={B} b={P} col={VIO} w={14} st={piece[1]} en={L2} />
              <Sg a={P} b={Q} col={OK} w={16} st={piece[3]} en={L3} />
              <Sg a={Q} b={D} col={AMB} w={14} st={piece[5]} en={L2} />
              <Sg a={A} b={H} col={INK} w={5} st={L3 + 6} dash="12 10" />
              <Sg a={H} b={[H[0] + v1[0] * s, H[1] + v1[1] * s]} col={INK} w={5} st={L3 + 14} />
              <Sg a={[H[0] + v1[0] * s, H[1] + v1[1] * s]} b={[H[0] + (v1[0] + v2[0]) * s, H[1] + (v1[1] + v2[1]) * s]} col={INK} w={5} st={L3 + 14} />
              <Sg a={[H[0] + (v1[0] + v2[0]) * s, H[1] + (v1[1] + v2[1]) * s]} b={[H[0] + v2[0] * s, H[1] + v2[1] * s]} col={INK} w={5} st={L3 + 14} />
              <Sg a={P} b={Q} col={OK} w={16} st={bs} />
              <Tx x={(A[0] + H[0]) / 2 - 36} y={(A[1] + H[1]) / 2} t="h" col={INK} size={56} st={sh} italic />
            </>
          );
        }} />
      <Chip x={PX} y={190} start={thr} end={L2} color={VIO} soft>3 equal pieces</Chip>
      <Chip x={PX} y={285} start={mid} end={L2} color={OK}>PQ = middle third</Chip>
      <EqSplit x={PX} y={190} parts={[[T`\dfrac{72}{2} =`, d72], [T`36`, d36]]} lastColor={GRN} />
      <Chip x={PX} y={380} start={sh} end={L4} color={VIO} soft>same height h</Chip>
      <Chip x={PX} y={470} start={bs} end={L4} color={OK} soft>shorter base PQ</Chip>
      <EqSplit x={PX} y={340} parts={[[T`\text{area } APQ = \dfrac{1}{3} \times`, a3], [T`36`, a36]]} />
      <Win from={L5 - 1} to={INF}>
        <Eq x={PX} y={490} start={tw - 4} tex={T`= 12`} size={96} color={OK} />
        <ChoiceRow x={PX} y={680} size={52} greenAt={tw} />
        <Confetti x={1600} y={180} start={end} seed={4} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: a grid of dots ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 700, CY = 500, S = 1.1;
  const m = mapper(CX, CY, S);
  const g = (u: number, v: number) => m(bu(u, v));
  const L = (i: number) => at(scene, i);
  const grid = wf(scene, 0, 'three-by-three');
  const box = wf(scene, 1, 'each box'), nine = wf(scene, 1, 'seventy-two over nine'), eight = wf(scene, 1, 'nine eight', 1);
  const pe = wf(scene, 2, 'point e'), onehalf = wf(scene, 2, 'one and a half'), climb = wf(scene, 2, 'climbs');
  const fa = wf(scene, 3, 'from a'), fb = wf(scene, 3, 'from b'), thatp = wf(scene, 3, "that's p", 1);
  const fa5 = wf(scene, 4, 'from a'), fb5 = wf(scene, 4, 'from b'), sd = wf(scene, 4, 'same dot');
  const blk = wf(scene, 5, 'two-by-two'), fb4 = wf(scene, 5, 'four boxes'), t32 = wf(scene, 5, 'thirty-two');
  const corners = sq(scene, 6, 'eight four eight', 'triangles');
  const m32 = wf(scene, 6, 'thirty-two'), m20 = wf(scene, 6, 'twenty'), m12 = wf(scene, 6, 'twelve');
  const when = wf(scene, 7, 'when would');
  const lab = (x: number, y: number, t: string, col: string, st: number, en = INF) => <Tx x={x} y={y} t={t} col={col} size={52} st={st} en={en} />;
  const corner = (k: number, ps: [number, number][], d: P2, num: string, col: string) => {
    const dd = ease(f, corners[k] + 8, 24);
    const o = win(f, corners[k], L(7) + 4);
    const c: P2 = [(ps[0][0] + ps[1][0] + ps[2][0]) / 3, (ps[0][1] + ps[1][1] + ps[2][1]) / 3];
    const mp = ps.map((q) => g(q[0], q[1])) as P2[];
    const cc = g(c[0], c[1]);
    return (
      <g key={k} opacity={o} transform={`translate(${d[0] * dd} ${d[1] * dd})`}>
        <polygon points={pts(mp)} fill={RED} fillOpacity={0.32} stroke={RED} strokeWidth={4} strokeLinejoin="round" />
        <text x={cc[0]} y={cc[1]} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontSize={56} fontWeight={900} fill={RED} stroke={C.bg} strokeWidth={8} paintOrder="stroke" opacity={ease(f, corners[k] + 14, 8)}>{num}</text>
        <g />
        {col === '' && null}
      </g>
    );
  };
  const boxFill = [g(2, 2), g(3, 2), g(3, 3), g(2, 3)] as P2[];
  const bc = g(2.5, 2.5);
  return (
    <>
      <FigSvg cx={CX} cy={CY} s={S} shade e={pe} f={fa5 - 10} p={thatp} q={sd} pl={thatp} ql={sd}
        under={() => (
          <>
            <Pg ps={boxFill} fill={AMB} a={0.4} st={box} en={L(2)} />
            <text x={bc[0]} y={bc[1]} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontSize={64} fontWeight={900} fill={INK} opacity={win(f, eight, L(2))}>8</text>
          </>
        )}
        over={() => (
          <>
            <GridOv m={m} st={grid} />
            {/* L3: the staircase from A along AE */}
            <Ah a={g(0, 0)} b={g(2, 0)} col={VIO} st={climb - 20} en={L(5)} />
            <Ah a={g(2, 0)} b={g(2, 1)} col={VIO} st={climb} en={L(5)} />
            {lab(g(1, 0)[0], g(1, 0)[1] + 46, '2', VIO, climb - 14, L(5))}
            {lab(g(2, 0.5)[0] + 36, g(2, 0.5)[1], '1', VIO, climb + 6, L(5))}
            {/* L4: from B to the same dot */}
            <Ah a={g(3, 0)} b={g(3, 1)} col={AMB} st={fb} en={L(4)} />
            <Ah a={g(3, 1)} b={g(2, 1)} col={AMB} st={fb + 18} en={L(4)} />
            {lab(g(3, 0.5)[0] + 38, g(3, 0.5)[1], '1', AMB, fb + 6, L(4))}
            {lab(g(2.5, 1)[0], g(2.5, 1)[1] - 40, '1', AMB, fb + 24, L(4))}
            <Ring x={g(2, 1)[0]} y={g(2, 1)[1]} r={26} col={VIO} st={thatp - 20} en={L(4) + 200} />
            {/* L5: Q */}
            <Ah a={g(0, 0)} b={g(1, 0)} col={VIO} st={fa5} en={L(5)} />
            <Ah a={g(1, 0)} b={g(1, 2)} col={VIO} st={fa5 + 16} en={L(5)} />
            {lab(g(0.5, 0)[0], g(0.5, 0)[1] + 46, '1', VIO, fa5 + 4, L(5))}
            {lab(g(1, 1)[0] + 36, g(1, 1)[1], '2', VIO, fa5 + 20, L(5))}
            <Ah a={g(3, 0)} b={g(3, 2)} col={AMB} st={fb5} en={L(5)} />
            <Ah a={g(3, 2)} b={g(1, 2)} col={AMB} st={fb5 + 18} en={L(5)} />
            {lab(g(3, 1)[0] + 38, g(3, 1)[1], '2', AMB, fb5 + 6, L(5))}
            {lab(g(2, 2)[0], g(2, 2)[1] - 40, '2', AMB, fb5 + 24, L(5))}
            <Ring x={g(1, 2)[0]} y={g(1, 2)[1]} r={26} col={VIO} st={sd - 10} en={L(5) + 200} />
            {/* L6: the 2 x 2 block */}
            <Pg ps={[g(0, 0), g(2, 0), g(2, 2), g(0, 2)]} fill={GRN} a={0.0} st={blk} stroke={OK} sw={8} />
            {/* L7: the three corners */}
            {corner(0, [[0, 0], [2, 0], [2, 1]], [25, 40], '8', '')}
            {corner(1, [[2, 1], [2, 2], [1, 2]], [45, -30], '4', '')}
            {corner(2, [[1, 2], [0, 2], [0, 0]], [-40, -40], '8', '')}
          </>
        )}
      />
      {/* E label in boxes */}
      <Chip x={g(3, 1.5)[0] + 70} y={g(3, 1.5)[1] - 38} start={pe + 14} end={L(3)} color={VIO} soft size={52}>E = (3, 1½)</Chip>
      <Chip x={g(1.5, 3)[0] + 60} y={g(1.5, 3)[1] - 90} start={fa5 - 10} end={L(5)} color={VIO} soft size={52}>F = (1½, 3)</Chip>
      <Win from={nine - 4} to={when - 4}>
        <EqSplit x={1240} y={190} parts={[[T`\dfrac{72}{9} =`, nine], [T`8`, eight]]} lastColor={GRN} />
      </Win>
      <Win from={blk - 4} to={when - 4}>
        <Chip x={1240} y={340} start={blk} color={GRN} soft>2 × 2 block</Chip>
        <EqSplit x={1240} y={440} parts={[[T`4 \text{ boxes} \to`, fb4], [T`32`, t32]]} />
        <EqSplit x={1240} y={580} parts={[[T`32 \,-`, m32], [T`20`, m20], [T`= 12`, m12]]} lastColor={OK} />
      </Win>
      <Win from={when - 2} to={INF}>
        <Card x={1230} y={210} w={650} h={330} start={when} color={GRN} />
        <Label x={1260} y={236} start={when} center={false} size={56} color={GRN} weight={900}>When to use it</Label>
        <Label x={1260} y={320} start={when + 8} center={false} w={590} size={48} color={INK} weight={700}>Points at nice fractions of the sides (like midpoints) → a grid</Label>
      </Win>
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
  const CX = 440, CY = 560, S = 0.8;
  const m = mapper(CX, CY, S);
  const g = (u: number, v: number) => m(bu(u, v));
  const bdp = (t: number) => m(bd(RB, RD, t));
  const perp = (t: number, off: number): P2 => { const c = bdp(t); return [c[0] + 0.447 * off, c[1] - 0.894 * off]; };
  const x = 560;
  // group 1: 18
  const e18 = wf(scene, 0, 'eighteen'), abd = wf(scene, 0, 'triangle a b d'), hf = wf(scene, 1, 'as half'), mt = wf(scene, 1, 'middle third');
  // group 2: 16
  const s16 = wf(scene, 2, 'sixteen'), bl = wf(scene, 2, 'two-by-two'), sq16 = wf(scene, 2, 'square corner');
  const thr = wf(scene, 3, 'three corner'), n1 = wf(scene, 3, 'not one');
  // group 3: 9
  const qt = wf(scene, 4, 'quarter'), t36 = wf(scene, 4, 'thirty-six');
  // group 4: 8
  const og = wf(scene, 5, 'one grid box'), oh = wf(scene, 5, 'one and a half');
  const ce = (i: number) => lineEnd(scene, i);
  const f = useCurrentFrame();
  const flash = (st: number) => 0.25 + 0.2 * Math.sin((f - st) / 4);
  const base = (shade: Flag) => ({ cx: CX, cy: CY, s: S, shade, ticks: true, e: true, f: true, p: true, q: true } as FigProps);
  return (
    <>
      <TrapChip x={680} v="18" start={0} end={L(2)} strike={ce(1)} />
      <TrapChip x={850} v="16" start={L(2)} end={L(4)} strike={ce(3)} />
      <TrapChip x={1020} v="9" start={L(4)} end={L(5)} strike={ce(4)} />
      <TrapChip x={1160} v="8" start={L(5)} end={INF} strike={ce(5)} />
      <Card x={60} y={225} w={1800} h={620} start={0} />
      {/* 18 */}
      <Win from={0} to={L(2)}>
        <FigSvg {...base(true)} under={() => <Pg ps={[m(RA), m(RB), m(RD)]} fill={BLU} a={0.18} st={abd} />}
          over={() => (
            <>
              <Sg a={bdp(0.25)} b={bdp(0.75)} col={RED} w={14} st={hf} en={mt} dash="14 10" />
              <Sg a={bdp(1 / 3)} b={bdp(2 / 3)} col={OK} w={16} st={mt} />
              <Tx x={perp(0.5, 62)[0]} y={perp(0.5, 62)[1]} t="½" col={RED} size={64} st={hf} en={mt} />
              <Tx x={perp(0.5, -62)[0]} y={perp(0.5, -62)[1]} t="⅓" col={OK} size={64} st={mt} />
            </>
          )} />
        <EqSplit x={x + 360} y={300} size={72} parts={[[T`\dfrac{36}{2} =`, e18], [rc(18), e18 + 4]]} />
        <Label x={x + 360} y={500} start={abd} center={false} size={52} color={INK}>half of triangle ABD</Label>
        <Label x={x + 360} y={590} start={hf} center={false} size={52} color={RED}>PQ taken as ½ of BD</Label>
        <Label x={x + 360} y={680} start={mt} center={false} size={52} color={OK}>PQ is only ⅓ of BD</Label>
      </Win>
      {/* 16 */}
      <Win from={L(2)} to={L(4)}>
        <FigSvg {...base(L(3) - 4 > 0 ? L(3) : true)}
          under={() => (
            <>
              <Pg ps={[g(0, 0), g(2, 0), g(2, 2)]} fill={RED} a={0.3} st={s16} en={L(3) + 16} />
              <Pg ps={[g(0, 0), g(2, 0), g(2, 1)]} fill={RED} a={flash(thr)} st={thr} />
              <Pg ps={[g(2, 1), g(2, 2), g(1, 2)]} fill={RED} a={flash(thr + 6)} st={thr} />
              <Pg ps={[g(1, 2), g(0, 2), g(0, 0)]} fill={RED} a={flash(thr + 12)} st={thr} />
            </>
          )}
          over={() => (
            <>
              <GridOv m={m} st={bl} a={0.8} />
              <Pg ps={[g(0, 0), g(2, 0), g(2, 2), g(0, 2)]} fill="none" a={0} st={bl} stroke={OK} sw={7} />
              <Sg a={g(2, 0)} b={[g(2, 0)[0] - 28, g(2, 0)[1]]} col={RED} w={5} st={sq16} en={L(3)} />
              <Sg a={[g(2, 0)[0] - 28, g(2, 0)[1]]} b={[g(2, 0)[0] - 28, g(2, 0)[1] - 28]} col={RED} w={5} st={sq16} en={L(3)} />
              <Sg a={[g(2, 0)[0] - 28, g(2, 0)[1] - 28]} b={[g(2, 0)[0], g(2, 0)[1] - 28]} col={RED} w={5} st={sq16} en={L(3)} />
            </>
          )} />
        <EqSplit x={x + 360} y={300} size={72} parts={[[T`\dfrac{32}{2} =`, s16], [rc(16), s16 + 4]]} />
        <Chip x={x + 360} y={520} start={bl} color={VIO} soft>2 × 2 block</Chip>
        <Label x={x + 360} y={620} start={sq16} end={L(3)} center={false} size={52} color={RED}>a right angle? No!</Label>
        <Chip x={x + 360} y={620} start={thr} color={RED}>3 pieces cut away</Chip>
        <Chip x={x + 360} y={710} start={n1} color={RED} soft>not 1</Chip>
      </Win>
      {/* 9 */}
      <Win from={L(4)} to={L(5)}>
        <FigSvg {...base(true)} under={() => <Pg ps={[m(RA), m(RB), m(RD)]} fill={BLU} a={0.18} st={qt} />}
          over={() => (
            <>
              {[0.25, 0.5, 0.75].map((t) => {
                const tk = crossTick(m(RB), m(RD), t, 24);
                return <Sg key={t} a={tk[0]} b={tk[1]} col={RED} w={7} st={qt} />;
              })}
              <Sg a={bdp(0.25)} b={bdp(0.5)} col={RED} w={14} st={qt + 10} />
              <Tx x={perp(0.375, -70)[0]} y={perp(0.375, -70)[1]} t="¼" col={RED} size={64} st={qt + 10} />
            </>
          )} />
        <EqSplit x={x + 360} y={300} size={72} parts={[[T`\dfrac{36}{4} =`, t36], [rc(9), t36 + 20]]} />
        <Label x={x + 360} y={500} start={qt} center={false} size={52} color={RED}>BD cut in 4 equal parts</Label>
        <Label x={x + 360} y={590} start={qt + 10} center={false} size={52} color={RED}>PQ taken as ¼ of BD</Label>
      </Win>
      {/* 8 */}
      <Win from={L(5)} to={INF}>
        <FigSvg {...base(true)}
          under={() => (
            <>
              <Pg ps={[g(0, 0), g(1, 0), g(1, 1), g(0, 1)]} fill={RED} a={0.3} st={og} stroke={RED} sw={6} />
            </>
          )}
          over={() => (
            <>
              <GridOv m={m} st={og - 10} a={0.8} />
              <Tx x={g(0.5, 0.5)[0]} y={g(0.5, 0.5)[1]} t="8" col={RED} size={64} st={og} />
            </>
          )} />
        <EqSplit x={x + 360} y={300} size={72} parts={[[T`1 \text{ box} =`, og], [rc(8), og + 6]]} />
        <Label x={x + 360} y={440} start={og} center={false} size={52} color={RED}>not the whole triangle</Label>
        <EqSplit x={x + 360} y={560} size={72} parts={[[T`APQ =`, oh], [gc(T`1\dfrac{1}{2}`), oh + 4], [W('boxes'), oh + 8]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VFIG = { cx: 580, cy: 520, s: 1, variant: true } as const;
const Variant: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const nin = wf(scene, 0, 'ninety-six'), pe = wf(scene, 0, 'point e'), pf = wf(scene, 1, 'point f'), th = wf(scene, 1, 'one third');
  const ab = wf(scene, 2, 'at p'), aq = wf(scene, 2, 'and q', 1), wi = wf(scene, 2, 'what is');
  return (
    <>
      <FigSvg {...VFIG} area={['Area = 96', nin]} ticksBC={pe} e={pe} f={pf} thirds={th} ae={L3} af={L3} bd={L3} shade={wi} p={ab} q={aq} />
      <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Chip x={PX + 40} y={250} start={pe} color={VIO} soft>E = midpoint of BC</Chip>
      <Eq x={PX + 40} y={360} start={pf} tex={T`DF = \dfrac{1}{3}\,DC`} />
      <Chip x={PX + 40} y={540} start={wi} color={GRN}>Area of APQ = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <FigSvg cx={350} cy={580} s={0.72} variant area={['Area = 96', true]} ticksBC e f thirds p q shade />
    <VCard x={700} y={140} w={720} />
    <Countdown scene={scene} seconds={5} x={1665} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const m = mapper(560, 520, 1);
  void m;
  const bp = wf(scene, 0, 'b p is still'), th = wf(scene, 0, 'one third');
  const bow = wf(scene, 1, 'bowtie compares'), r13 = wf(scene, 1, 'one to three'), dq = wf(scene, 1, 'd q is'), fo = wf(scene, 1, 'one fourth');
  const t1 = wf(scene, 2, 'one third'), t2 = wf(scene, 2, 'one fourth'), t3 = wf(scene, 2, 'five twelfths');
  const n96 = wf(scene, 3, 'ninety-six'), n48 = wf(scene, 3, 'forty-eight'), f512 = wf(scene, 3, 'five twelfths'), n48b = wf(scene, 3, 'forty-eight', 0, 0, 1);
  const tw = wf(scene, 4, 'twenty');
  return (
    <>
      <FigSvg {...VFIG} ticksBC e f thirds p q shade area={['Area = 96', true]}
        under={(mm) => (
          <>
            <Pg ps={[mm(RP), mm(RB), mm(RE)]} fill={VIO} a={0.3} st={bp - 4} en={L(1)} pulse />
            <Pg ps={[mm(RP), mm(RD), mm(RA)]} fill={VIO} a={0.3} st={bp - 4} en={L(1)} pulse />
            <Pg ps={[mm(QV), mm(RD), mm(FV)]} fill={AMB} a={0.3} st={bow} en={L(2)} pulse />
            <Pg ps={[mm(QV), mm(RB), mm(RA)]} fill={AMB} a={0.3} st={bow} en={L(2)} pulse />
          </>
        )}
        over={(mm) => {
          const B = mm(RB), D = mm(RD), P = mm(RP), Q = mm(QV);
          const qt = (t: number) => crossTick(B, D, t, 24);
          return (
            <>
              {/* L2: quarters from D */}
              {[0.25, 0.5, 0.75].map((t) => <Sg key={t} a={qt(t)[0]} b={qt(t)[1]} col={AMB} w={7} st={fo - 20} en={L(2)} />)}
              <Sg a={D} b={Q} col={AMB} w={15} st={dq} />
              {/* L3: thirds from B */}
              <Sg a={B} b={P} col={VIO} w={15} st={t1} en={L(3)} />
              <Sg a={D} b={Q} col={AMB} w={15} st={t2} en={L(3)} />
              <Sg a={P} b={Q} col={OK} w={17} st={t3} />
            </>
          );
        }} />
      <Win from={0} to={L(2)}>
        <Eq x={PX + 40} y={160} start={th} tex={T`BP = \dfrac{1}{3}\,BD`} color={VIO} />
        <Eq x={PX + 40} y={320} start={r13} tex={T`DF : AB = 1 : 3`} />
        <Eq x={PX + 40} y={420} start={fo} tex={T`DQ = \dfrac{1}{4}\,BD`} color={AMB} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={PX + 10} y={240} size={60} parts={[[T`PQ = 1 - `, t1 - 8], [T`\dfrac{1}{3}`, t1], [T`- \dfrac{1}{4}`, t2], [T`= \dfrac{5}{12}`, t3]]} />
      </Win>
      <Win from={L(3)} to={INF}>
        <EqSplit x={PX} y={200} parts={[[T`\dfrac{96}{2} =`, n96], [T`48`, n48]]} />
        <EqSplit x={PX} y={380} parts={[[T`\dfrac{5}{12} \times`, f512], [T`48`, n48b]]} />
        <Eq x={PX} y={550} start={tw - 4} tex={T`= 20`} size={96} color={OK} />
        <Confetti x={1600} y={520} start={end} seed={9} />
        <Badge x={1640} y={720} value="20" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const bow = wf(scene, 0, 'bowtie'), spl = wf(scene, 0, 'splits');
  const st = wf(scene, 1, 'standing'), sf = wf(scene, 1, 'same fraction');
  return (
    <>
      <FigSvg cx={560} cy={520} s={0.9} ticks e f p q shade={L2}
        under={(m) => (
          <>
            <Pg ps={[m(RP), m(RB), m(RE)]} fill={VIO} a={0.25} st={bow} en={L2} />
            <Pg ps={[m(RP), m(RD), m(RA)]} fill={VIO} a={0.25} st={bow} en={L2} />
            <Pg ps={[m(QM), m(RD), m(FM)]} fill={AMB} a={0.25} st={bow + 20} en={L2} />
            <Pg ps={[m(QM), m(RB), m(RA)]} fill={AMB} a={0.25} st={bow + 20} en={L2} />
            <Pg ps={[m(RA), m(RB), m(RD)]} fill={BLU} a={0.14} st={st} />
          </>
        )}
        over={(m) => {
          const B = m(RB), D = m(RD), P = m(RP), Q = m(QM);
          return (
            <>
              <Sg a={B} b={P} col={VIO} w={13} st={spl} />
              <Sg a={P} b={Q} col={OK} w={15} st={spl + 8} />
              <Sg a={Q} b={D} col={AMB} w={13} st={spl + 16} />
              <Sg a={P} b={Q} col={OK} w={16} st={st} />
            </>
          );
        }} />
      <Label x={980} y={250} start={bow} end={L2} center={false} w={880} size={60} weight={900}>A bowtie on the diagonal tells you how it splits.</Label>
      <Label x={980} y={250} start={st} end={L3 + 400} center={false} w={880} size={60} weight={900} color={GRN}>A triangle from A on one piece = the same fraction of ABD</Label>
      <Chip x={980} y={560} start={sf} end={L3 + 400} color={OK} size={56}>piece = 1/3, area = 1/3</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun drawing!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the rectangle, two lines from A and the shaded triangle. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Much', 'Is Shaded?']}>
    <div style={{ position: 'relative', width: 700, height: 520 }}>
      <FigSvg cx={350} cy={270} s={0.8} box={[700, 520]} still shade shadeA={0.6} lw={7} fs={60} ticks e f p q pl={false} ql={false} area={['Area = 72', true]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
