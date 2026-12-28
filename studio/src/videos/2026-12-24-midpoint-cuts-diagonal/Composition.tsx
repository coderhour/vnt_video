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

export const SLUG = '2026-12-24-midpoint-cuts-diagonal';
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

// ---------- geometry (reference frame: rectangle 760 x 380, D top-left; drawn 2 : 1, tagged "not to scale") ----------
type P2 = [number, number];
const RA: P2 = [200, 700], RB: P2 = [960, 700], RC: P2 = [960, 320], RD: P2 = [200, 320];
const EM: P2 = [580, 700], FM: P2 = [960, 510], XM: P2 = [453.333, 573.333], YM: P2 = [706.667, 446.667]; // midpoints
const EV: P2 = [453.333, 700], FV: P2 = [960, 446.667], XV: P2 = [390, 605], YV: P2 = [770, 415]; // variant: AE = AB/3, CF = CB/3
type Mp = (p: P2) => P2;
const mapper = (cx: number, cy: number, s: number): Mp => (p) => [cx + (p[0] - 580) * s, cy + (p[1] - 510) * s];
/** grid box units counted from D: u across, v down */
const bu = (u: number, v: number): P2 => [200 + u * 253.333, 320 + v * 126.667];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pts = (ps: P2[]) => ps.map((q) => `${q[0]},${q[1]}`).join(' ');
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
  lines?: Flag; shade?: Flag; shadeA?: number; pulse?: boolean; qm?: [number, number];
  ticks?: Flag; tickF?: Flag; e?: Flag; f?: Flag; x?: Flag; y?: Flag; w?: Flag; h?: Flag; ae?: Flag; cf?: Flag; tag?: boolean; xo?: P2; yo?: P2;
  under?: (m: Mp) => React.ReactNode; over?: (m: Mp) => React.ReactNode;
};
const FigSvg: React.FC<FigProps> = (p) => {
  const f = useCurrentFrame();
  const v = (st: Flag, dflt = false, dur = 10) => (st === undefined ? (dflt ? 1 : 0) : st === true ? 1 : st === false ? 0 : p.still ? 1 : ease(f, st, dur));
  const m = mapper(p.cx, p.cy, p.s);
  const A = m(RA), B = m(RB), Cc = m(RC), D = m(RD);
  const E = m(p.variant ? EV : EM), Fp = m(p.variant ? FV : FM), X = m(p.variant ? XV : XM), Y = m(p.variant ? YV : YM);
  const lw = p.lw ?? 4;
  const fs = p.fs ?? 52;
  const [BW, BH] = p.box ?? [1920, 1080];
  const L = (a: P2, b: P2, op: number) => (op > 0 ? <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={lw} strokeLinecap="round" opacity={op} /> : null);
  const tickMid = (a: P2, b: P2, n: number, op: number) => Array.from({ length: n }, (_, i) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [q, r] = crossTick(a, b, 0.5 + ((i - (n - 1) / 2) * 12) / l, 14);
    return <g key={i}>{L(q, r, op)}</g>;
  });
  const lab = (st: Flag, x: number, y: number, t: string, col = INK, italic = true) => {
    const o = v(st);
    return o > 0 ? (
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontSize={fs} fontWeight={900} fontStyle={italic ? 'italic' : 'normal'} fill={col} stroke={C.bg} strokeWidth={8} paintOrder="stroke" opacity={o}>{t}</text>
    ) : null;
  };
  const dot = (st: Flag, pt: P2) => {
    const o = v(st);
    return o > 0 ? <circle cx={pt[0]} cy={pt[1]} r={10} fill={INK} stroke="#fff" strokeWidth={3} opacity={o} /> : null;
  };
  const cen: P2 = [(D[0] + X[0] + Y[0]) / 3, (D[1] + X[1] + Y[1]) / 3];
  const qm = p.qm ? win(f, p.qm[0], p.qm[1], 12) : 0;
  const shade = v(p.shade), lo = v(p.lines, true), te = v(p.ticks), tf = v(p.tickF ?? p.ticks), wo = v(p.w);
  const dy = A[1] + 96; // the bottom side's dimension line, below E's label
  const mid = (A[0] + B[0]) / 2;
  const xo = p.xo ?? (p.variant ? [-52, -14] : [-4, 46]), yo = p.yo ?? [4, 46];
  return (
    <svg width={BW} height={BH} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      {p.under?.(m)}
      {shade > 0 && <polygon points={pts([D, X, Y])} fill={GRN} fillOpacity={(p.shadeA ?? 0.25) * shade + (p.pulse ? 0.1 * (0.5 + 0.5 * Math.sin(f / 6)) : 0)} />}
      <polygon points={pts([A, B, Cc, D])} fill="none" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      {L(A, Cc, lo)}{L(D, E, lo)}{L(D, Fp, lo)}
      {p.over?.(m)}
      {te > 0 && <g>{tickMid(A, E, 1, te)}{tickMid(E, B, 1, te)}</g>}
      {tf > 0 && <g>{tickMid(Cc, Fp, 2, tf)}{tickMid(Fp, B, 2, tf)}</g>}
      {dot(p.e, E)}{dot(p.f, Fp)}{dot(p.x, X)}{dot(p.y, Y)}
      {lab(true, A[0] - 34, A[1] + 40, 'A')}{lab(true, B[0] + 34, B[1] + 40, 'B')}{lab(true, Cc[0] + 34, Cc[1] - 28, 'C')}{lab(true, D[0] - 34, D[1] - 28, 'D')}
      {lab(p.e, E[0], E[1] + 40, 'E')}{lab(p.f, Fp[0] + 38, Fp[1] + (p.variant ? 12 : 0), 'F')}
      {lab(p.x, X[0] + xo[0], X[1] + xo[1], 'X', VIO)}{lab(p.y, Y[0] + yo[0], Y[1] + yo[1], 'Y', VIO)}
      {wo > 0 && (
        <g opacity={wo}>
          {L([A[0], dy], [mid - 48, dy], 0.5)}{L([mid + 48, dy], [B[0], dy], 0.5)}
          {L([A[0], dy - 14], [A[0], dy + 14], 0.5)}{L([B[0], dy - 14], [B[0], dy + 14], 0.5)}
        </g>
      )}
      {lab(p.w, mid, dy, p.variant ? '15' : '12', INK, false)}
      {lab(p.h, A[0] - (p.variant ? 46 : 36), (A[1] + D[1]) / 2, p.variant ? '12' : '8', INK, false)}
      {lab(p.ae, (A[0] + E[0]) / 2, A[1] + 40, '5', VIO, false)}
      {lab(p.cf, Cc[0] + 38, (Cc[1] + Fp[1]) / 2 - 4, '4', '#d98200', false)}
      {(p.tag ?? true) && wo > 0 && <text x={mid} y={D[1] - 44} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontSize={48} fontWeight={700} fill={C.muted} opacity={wo}>not to scale</text>}
      {qm > 0 && (
        <g opacity={qm}>
          <circle cx={cen[0]} cy={cen[1]} r={42} fill={VIO} />
          <text x={cen[0]} y={cen[1] + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontSize={64} fontWeight={900} fill="#fff">?</text>
        </g>
      )}
    </svg>
  );
};
const PTS = { ticks: true, e: true, f: true, x: true, y: true } as const;
const LEN = { w: true, h: true } as const;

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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
const Paper: React.FC<{ x: number; y: number; w: number; children: React.ReactNode }> = ({ x, y, w, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>{children}</div>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => (
  <Paper x={x} y={y} w={w}>
    {mk(m1, <>Rectangle <MI>ABCD</MI> is 12 by 8.</>)}{' '}
    {mk(m2, <><MI>E</MI> and <MI>F</MI> are the midpoints of <MI>AB</MI> and <MI>BC</MI>.</>)}{' '}
    {mk(m3, <>Diagonal <MI>AC</MI> meets <MI>DE</MI> at <MI>X</MI> and <MI>DF</MI> at <MI>Y</MI>.</>)}{' '}
    {mk(m4, <>What is the area of the shaded triangle <MI>DXY</MI>?</>)}
  </Paper>
);
const CHOICES = ['16', '18', '20', '24', '32'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number }> = ({ x, y, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.08, gp)})` }}>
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
  const sh = wf(scene, 0, 'shaded');
  return (
    <>
      <FigSvg cx={960} cy={440} s={1.2} shade pulse qm={[0, INF]}
        over={(m) => <Pg ps={[m(RD), m(XM), m(YM)]} fill="none" st={sh} stroke={GRN} sw={10} a={0} />} />
      <Chip x={960} y={730} center start={wf(scene, 0, 'make a guess')} color={GRN} size={56}>How much is shaded?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const ac = wf(scene, 3, 'diagonal a c'), de = wf(scene, 3, 'd e'), df = wf(scene, 3, 'd f'), sh = wf(scene, 4, 'shaded triangle');
  return (
    <>
      <FigSvg cx={960 - 420 * k} cy={440 + 80 * k} s={1.2 - 0.3 * k} shade
        w={wf(scene, 1, 'twelve')} h={wf(scene, 1, 'eight')}
        ticks={wf(scene, 2, 'midpoint')} tickF={wf(scene, 2, 'midpoint', 0, 0, 1)} e={wf(scene, 2, 'point e')} f={wf(scene, 2, 'point f')}
        x={wf(scene, 3, 'point x')} y={wf(scene, 3, 'point y')}
        over={(m) => (
          <>
            <Ah a={m(RA)} b={m(RC)} col={VIO} st={ac} en={at(scene, 4)} />
            <Ah a={m(RD)} b={m(EM)} col={BLU} st={de} en={at(scene, 4)} />
            <Ah a={m(RD)} b={m(FM)} col={AMB} st={df} en={at(scene, 4)} />
            <Pg ps={[m(RD), m(XM), m(YM)]} fill={GRN} a={0.35} st={sh} stroke={GRN} sw={8} pulse />
          </>
        )} />
      <QCard x={960} y={150} w={900} m1={wf(scene, 1, 'rectangle a b c d')} m2={wf(scene, 2, 'point e')} m3={wf(scene, 3, 'diagonal')} m4={wf(scene, 4, 'what is')} />
      <ChoiceRow x={960} y={610} pulses={CHOICES.map((_, i) => wf(scene, 4, ['sixteen', 'eighteen', 'twenty', 'twenty-four', 'thirty-two'][i]))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const sh = wf(scene, 0, 'shaded triangle'), cd = wf(scene, 0, 'corner d'), wh = wf(scene, 1, 'where'), xx = wf(scene, 1, 'x and'), yy = wf(scene, 1, 'y land');
  return (
    <>
      <FigSvg cx={540} cy={520} s={0.9} shade {...PTS} {...LEN}
        over={(m) => {
          const D = m(RD);
          const slide = (c: P2, st: number) => (
            <g key={c[0]}>
              <Ah a={[c[0] + 12, c[1] - 6]} b={[c[0] + 74, c[1] - 37]} col={AMB} st={st} w={8} />
              <Ah a={[c[0] - 12, c[1] + 6]} b={[c[0] - 74, c[1] + 37]} col={AMB} st={st} w={8} />
              <Tx x={c[0] - 4} y={c[1] - 50} t="?" col={AMB} size={64} st={st} />
            </g>
          );
          return (
            <>
              <Pg ps={[D, m(XM), m(YM)]} fill={GRN} a={0.3} st={sh} stroke={GRN} sw={8} pulse />
              <Ring x={D[0]} y={D[1]} r={26} col={VIO} st={cd} en={at(scene, 1)} />
              {slide(m(XM), xx)}{slide(m(YM), yy)}
            </>
          );
        }} />
      <QCard x={960} y={150} w={900} />
      <ChoiceRow x={960} y={610} />
      <Chip x={960} y={725} start={wh} color={AMB} size={54}>Where are X and Y?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <FigSvg cx={350} cy={500} s={0.62} shade {...PTS} {...LEN} />
    <QCard x={690} y={140} w={730} />
    <ChoiceRow x={690} y={730} />
    <Countdown scene={scene} seconds={5} x={1665} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: X ----------
const SolX: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const xae = wf(scene, 0, 'x a e'), xcd = wf(scene, 0, 'x c d');
  const sae = wf(scene, 1, 'side a e'), par = wf(scene, 1, 'parallel'), dc = wf(scene, 1, 'd c'), sam = wf(scene, 1, 'same angles');
  const shr = wf(scene, 2, 'shrunken copy'), back = wf(scene, 2, 'they form'), bow = wf(scene, 2, 'bowtie');
  const r1 = wf(scene, 3, 'a e is half'), hab = wf(scene, 3, 'half of a b'), r2 = wf(scene, 3, 'a b equals'), r3 = wf(scene, 3, 'a e is half', 0, 0, 1);
  const ax = wf(scene, 4, 'a x is half'), xc = wf(scene, 4, 'x c');
  const three = wf(scene, 5, 'three equal'), one = wf(scene, 5, 'a x takes'), two = wf(scene, 5, 'x c takes');
  return (
    <>
      <FigSvg cx={580} cy={510} s={1} {...PTS} {...LEN}
        under={(m) => (
          <>
            <Pg ps={[m(XM), m(RA), m(EM)]} fill={VIO} a={0.22} st={xae} en={L5} />
            <Pg ps={[m(XM), m(RC), m(RD)]} fill={VIO} a={0.22} st={xcd} en={L5} />
          </>
        )}
        over={(m) => {
          const A = m(RA), B = m(RB), Cc = m(RC), D = m(RD), E = m(EM), X = m(XM);
          // parallel marks: two chevrons pointing right
          const chev = (c: P2, st: number) => [0, 18].map((o) => (
            <g key={`${c[1]}${o}`}>
              <Sg a={[c[0] + o - 10, c[1] - 14]} b={[c[0] + o + 4, c[1]]} col={VIO} w={6} st={st} en={L4} />
              <Sg a={[c[0] + o - 10, c[1] + 14]} b={[c[0] + o + 4, c[1]]} col={VIO} w={6} st={st} en={L4} />
            </g>
          ));
          return (
            <>
              <Sg a={A} b={E} col={VIO} w={11} st={sae} en={L4} />
              <Sg a={D} b={Cc} col={VIO} w={11} st={dc} en={L4} />
              {chev([A[0] + 270, A[1]], par)}{chev([D[0] + 440, D[1]], dc)}
              <Ar c={X} u={A} v={E} r={40} col={AMB} st={sam} en={L4} />
              <Ar c={X} u={D} v={Cc} r={40} col={AMB} st={sam} en={L4} />
              <Ar c={A} u={E} v={X} r={80} col={GRN} st={sam + 8} en={L4} />
              <Ar c={Cc} u={D} v={X} r={80} col={GRN} st={sam + 8} en={L4} />
              <Ar c={E} u={A} v={X} r={50} col={BLU} st={sam + 16} en={L4} />
              <Ar c={D} u={Cc} v={X} r={50} col={BLU} st={sam + 16} en={L4} />
              <GhostTri c={X} ps={[X, A, E]} st={shr} back={back} />
              <Sg a={A} b={B} col={GRN} w={9} st={hab} en={L5} />
              <Sg a={A} b={E} col={VIO} w={12} st={r1} en={L5} />
              <Sg a={D} b={Cc} col={AMB} w={11} st={r2} en={L5} />
              <Sg a={A} b={X} col={VIO} w={13} st={ax} />
              <Sg a={X} b={Cc} col={BLU} w={13} st={xc} />
              {[1 / 3, 2 / 3].map((t) => <Sg key={t} a={crossTick(A, Cc, t, 24)[0]} b={crossTick(A, Cc, t, 24)[1]} col={INK} w={7} st={three} />)}
            </>
          );
        }} />
      <Win from={0} to={L4}>
        <Chip x={PX} y={190} start={xae} color={VIO} soft>triangle XAE</Chip>
        <Chip x={PX} y={285} start={xcd} color={VIO} soft>triangle XCD</Chip>
        <Eq x={PX} y={395} start={par} tex={T`AE \parallel DC`} />
        <Chip x={PX} y={500} start={sam} color={GRN} soft>same angles</Chip>
        <Label x={PX} y={605} start={shr} center={false} size={52} color={VIO}>a shrunken copy</Label>
        <Chip x={PX} y={700} start={bow} color={VIO}>a bowtie</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <Eq x={PX} y={115} start={r1} tex={T`AE = \dfrac{1}{2}\,AB`} />
        <Eq x={PX + 460} y={146} start={r2} tex={T`AB = DC`} />
        <Eq x={PX} y={290} start={r3} tex={T`AE = \dfrac{1}{2}\,DC`} />
        <Eq x={PX} y={465} start={ax} tex={T`AX = \dfrac{1}{2}\,XC`} color={VIO} />
        <Label x={PX} y={657} start={three} center={false} size={52}>AC: 3 equal parts</Label>
        <Chip x={PX} y={734} start={one} color={VIO}>AX = 1 part</Chip>
        <Chip x={PX + 380} y={734} start={two} color={BLU}>XC = 2 parts</Chip>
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

// ---------- solution 1: Y ----------
const SolY: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const ycf = wf(scene, 0, 'y c f'), yad = wf(scene, 0, 'y a d'), bow = wf(scene, 0, 'bowtie');
  const e1 = wf(scene, 1, 'c f is half'), hcb = wf(scene, 1, 'half of c b'), e2 = wf(scene, 1, 'which equals'), e3 = wf(scene, 1, 'c y is half'), ya = wf(scene, 1, 'y a');
  const e4 = wf(scene, 2, 'one third');
  return (
    <>
      <FigSvg cx={580} cy={510} s={1} {...PTS} {...LEN}
        under={(m) => (
          <>
            <Pg ps={[m(YM), m(RC), m(FM)]} fill={AMB} a={0.28} st={ycf} />
            <Pg ps={[m(YM), m(RA), m(RD)]} fill={AMB} a={0.28} st={yad} />
          </>
        )}
        over={(m) => {
          const A = m(RA), Cc = m(RC), Y = m(YM);
          return (
            <>
              <Sg a={Cc} b={m(RB)} col={GRN} w={9} st={hcb} />
              <Sg a={Cc} b={m(FM)} col={AMB} w={12} st={e1} />
              <Sg a={A} b={m(RD)} col={GRN} w={11} st={e2} />
              <Sg a={Cc} b={Y} col={AMB} w={13} st={e3} />
              <Sg a={Y} b={A} col={BLU} w={13} st={ya} />
              {[1 / 3, 2 / 3].map((t) => <Sg key={t} a={crossTick(A, Cc, t, 24)[0]} b={crossTick(A, Cc, t, 24)[1]} col={INK} w={7} st={e4} />)}
            </>
          );
        }} />
      <Win from={0} to={L2}>
        <Chip x={PX} y={190} start={ycf} color={AMB} soft>triangle YCF</Chip>
        <Chip x={PX} y={285} start={yad} color={AMB} soft>triangle YAD</Chip>
        <Chip x={PX} y={380} start={bow} color={AMB}>another bowtie</Chip>
      </Win>
      <Win from={L2} to={INF}>
        <Eq x={PX} y={160} start={e1} tex={T`CF = \dfrac{1}{2}\,CB`} />
        <Eq x={PX} y={315} start={e2} tex={T`CB = AD`} />
        <Eq x={PX} y={405} start={e3} tex={T`CY = \dfrac{1}{2}\,YA`} />
        <Eq x={PX} y={580} start={e4} tex={T`CY = \dfrac{1}{3}\,AC`} color="#d98200" size={68} />
      </Win>
    </>
  );
};

// ---------- solution 1: the area ----------
const SolArea: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4);
  const thr = wf(scene, 0, 'three equal'), mid = wf(scene, 0, 'x y');
  const r = sq(scene, 1, 'twelve eight ninety-six'), dac = wf(scene, 1, 'triangle d a c'), hf = wf(scene, 1, 'half'), n48 = wf(scene, 1, 'forty-eight');
  const dxy = wf(scene, 2, 'triangle d x y'), cd = wf(scene, 2, 'corner d'), sh = wf(scene, 2, 'same height');
  const bs = wf(scene, 3, 'a third of the base'), a3 = wf(scene, 3, 'one third'), a48 = wf(scene, 3, 'forty-eight'), is = wf(scene, 3, 'is');
  const x16 = wf(scene, 4, 'sixteen'), end = lineEnd(scene, 4);
  return (
    <>
      <FigSvg cx={580} cy={510} s={1} shade={dxy} {...PTS} {...LEN}
        under={(m) => <Pg ps={[m(RD), m(RA), m(RC)]} fill={BLU} a={0.18} st={dac} />}
        over={(m) => {
          const A = m(RA), Cc = m(RC), D = m(RD), X = m(XM), Y = m(YM), H = m([352, 624]);
          const u: P2 = [0.8944, -0.4472], w: P2 = [-0.4472, -0.8944]; // along AC, and from AC toward D
          const q = (a: number, b: number): P2 => [H[0] + u[0] * a + w[0] * b, H[1] + u[1] * a + w[1] * b];
          return (
            <>
              <Sg a={A} b={X} col={VIO} w={14} st={thr} en={L3} />
              <Sg a={X} b={Y} col={OK} w={14} st={thr + 6} />
              <Sg a={Y} b={Cc} col={AMB} w={14} st={thr + 12} en={L3} />
              <Sg a={X} b={Y} col={OK} w={20} st={mid} en={L2} />
              {[1 / 3, 2 / 3].map((t) => <Sg key={t} a={crossTick(A, Cc, t, 24)[0]} b={crossTick(A, Cc, t, 24)[1]} col={INK} w={7} st={0} en={sh} />)}
              <Ring x={D[0]} y={D[1]} r={26} col={VIO} st={cd} en={sh + 20} />
              <Sg a={D} b={H} col={INK} w={5} st={sh} dash="12 10" />
              <Sg a={q(28, 0)} b={q(28, 28)} col={INK} w={5} st={sh + 6} />
              <Sg a={q(28, 28)} b={q(0, 28)} col={INK} w={5} st={sh + 6} />
              <Tx x={(D[0] + H[0]) / 2 - 34} y={(D[1] + H[1]) / 2 + 14} t="h" size={56} st={sh} italic />
              <Sg a={X} b={Y} col={OK} w={20} st={bs} />
            </>
          );
        }} />
      <Chip x={PX} y={190} start={thr} end={L2} color={VIO} soft>3 equal pieces</Chip>
      <Chip x={PX} y={290} start={mid} end={L2} color={OK}>XY = middle third</Chip>
      <EqSplit x={PX} y={140} parts={[[T`12`, r[0]], [T`\times\, 8`, r[1]], [T`= 96`, r[2]]]} />
      <EqSplit x={PX} y={230} parts={[[T`96 \div 2`, hf], [T`= 48`, n48]]} />
      <Chip x={PX} y={335} start={sh} color={VIO} soft>same height h</Chip>
      <Chip x={PX} y={430} start={bs} color={OK} soft>XY = 1/3 of AC</Chip>
      <EqSplit x={PX} y={535} size={64} parts={[[T`\dfrac{1}{3} \times`, a3], [T`48 =`, a48]]} />
      <Eq x={PX + 316} y={567} start={is} end={x16} tex={T`\square`} size={64} />
      <Eq x={PX + 316} y={548} start={x16} tex={T`16`} size={92} color={OK} />
      <Win from={L5 - 40} to={INF}>
        <ChoiceRow x={PX} y={720} greenAt={x16} />
      </Win>
      <Confetti x={1600} y={180} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: a grid of dots ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 620, CY = 500, S = 1.1, QX = 1200;
  const m = mapper(CX, CY, S);
  const g = (u: number, v: number) => m(bu(u, v));
  const L = (i: number) => at(scene, i);
  const grid = wf(scene, 0, 'three-by-three'), nine = wf(scene, 0, 'nine equal');
  const pe = wf(scene, 1, 'point e'), e1 = wf(scene, 1, 'one and a half'), e2 = wf(scene, 1, 'three down'), so2 = wf(scene, 1, 'so d e'), dr2 = wf(scene, 1, 'drops two'), ev2 = wf(scene, 1, 'one across');
  const d3 = wf(scene, 2, 'one across'), hit = wf(scene, 2, 'hits a dot'), a3 = sq(scene, 2, 'one one', 'the diagonal goes'), same3 = wf(scene, 2, 'same dot'), isX = wf(scene, 2, "that's x");
  const pf = wf(scene, 3, 'point f'), f1 = wf(scene, 3, 'three across'), f2 = wf(scene, 3, 'one and a half'), so4 = wf(scene, 3, 'so d f'), dr4 = wf(scene, 3, 'drops one'), ev4 = wf(scene, 3, 'two across');
  const d5 = wf(scene, 4, 'two across'), a5 = sq(scene, 4, 'two two', 'from a'), same5 = wf(scene, 4, 'same dot'), isY = wf(scene, 4, "that's y");
  const fen = wf(scene, 5, 'fence in'), blk = wf(scene, 5, 'two-by-two'), four = wf(scene, 5, 'four boxes');
  const cut = wf(scene, 6, 'three corner'), cs = sq(scene, 6, 'one half one', 'half a rectangle');
  const left = wf(scene, 7, 'one and a half'), n9 = wf(scene, 7, 'nine'), s1 = wf(scene, 7, 'one sixth'), s2 = wf(scene, 7, 'one sixth', 0, 0, 1), n96 = wf(scene, 7, 'ninety-six'), n16 = wf(scene, 7, 'sixteen');
  const when = wf(scene, 8, 'when the points') - 4; // the 16 stays up ≥ 2 s
  /** arrow between grid points with its box count */
  const go = (a: P2, b: P2, n: string, d: P2, col: string, st: number, en: number) => {
    const p = g(a[0], a[1]), q = g(b[0], b[1]);
    return (
      <g key={`${n}${st}${a}${b}`}>
        <Ah a={p} b={q} col={col} st={st} en={en} dur={14} />
        <Tx x={(p[0] + q[0]) / 2 + d[0]} y={(p[1] + q[1]) / 2 + d[1]} t={n} col={col} size={54} st={st + 6} en={en} />
      </g>
    );
  };
  const UP: P2 = [0, -42], DN: P2 = [0, 44], RT: P2 = [32, 0];
  /** a corner triangle: shown as half of its (dashed) rectangle, then it slides off with its size */
  const corner = (k: number, ps: P2[], rect: [P2, P2], d: P2, num: string) => {
    const dd = ease(f, cs[k] + 24, 14);
    const cc = g((ps[0][0] + ps[1][0] + ps[2][0]) / 3, (ps[0][1] + ps[1][1] + ps[2][1]) / 3);
    const [[u0, v0], [u1, v1]] = rect;
    return (
      <g key={k}>
        <Pg ps={[g(u0, v0), g(u1, v0), g(u1, v1), g(u0, v1)]} fill={AMB} a={0.18} st={cs[k] - 6} en={cs[k] + 28} stroke={AMB} sw={7} dash="16 12" />
        <g opacity={win(f, cut + k * 6, when)} transform={`translate(${d[0] * dd} ${d[1] * dd})`}>
          <polygon points={pts(ps.map((q) => g(q[0], q[1])))} fill={RED} fillOpacity={0.32} stroke={RED} strokeWidth={4} strokeLinejoin="round" />
          <Tx x={cc[0]} y={cc[1]} t={num} col={RED} size={60} st={cs[k]} />
        </g>
      </g>
    );
  };
  return (
    <>
      <FigSvg cx={CX} cy={CY} s={S} shade e={pe} f={pf} x={isX} y={isY} xo={[-36, 50]} yo={[38, -50]}
        over={() => (
          <>
            <GridOv m={m} st={grid} />
            {go([0, 0], [1.5, 0], '1½', UP, BLU, e1, so2)}
            {go([1.5, 0], [1.5, 3], '3', RT, BLU, e2, so2)}
            {go([0, 0], [1, 0], '1', UP, VIO, dr2 - 14, L(3))}
            {go([1, 0], [1, 2], '2', RT, VIO, dr2, L(3))}
            {go([0, 3], [1, 3], '1', DN, '#d98200', a3[0], L(3))}
            {go([1, 3], [1, 2], '1', RT, '#d98200', a3[1], L(3))}
            <Ring x={g(1, 2)[0]} y={g(1, 2)[1]} r={24} col={VIO} st={hit} en={L(3)} />
            {go([0, 0], [3, 0], '3', UP, BLU, f1, so4)}
            {go([3, 0], [3, 1.5], '1½', [62, 0], BLU, f2, so4)}
            {go([0, 0], [2, 0], '2', UP, VIO, dr4 - 14, L(5))}
            {go([2, 0], [2, 1], '1', [-32, 0], VIO, dr4, L(5))}
            {go([0, 3], [2, 3], '2', DN, '#d98200', a5[0], L(5))}
            {go([2, 3], [2, 1], '2', RT, '#d98200', a5[1], L(5))}
            <Ring x={g(2, 1)[0]} y={g(2, 1)[1]} r={24} col={VIO} st={same5} en={L(5)} />
            <Pg ps={[g(0, 0), g(2, 0), g(2, 2), g(0, 2)]} fill="none" a={0} st={blk} en={when} stroke={VIO} sw={9} />
            <Pg ps={[g(0, 0), g(1, 2), g(2, 1)]} fill={GRN} a={0.2} st={fen} stroke={GRN} sw={7} />
            {corner(0, [[0, 0], [0, 2], [1, 2]], [[0, 0], [1, 2]], [-70, 20], '1')}
            {corner(1, [[1, 2], [2, 2], [2, 1]], [[1, 1], [2, 2]], [40, 36], '½')}
            {corner(2, [[0, 0], [2, 0], [2, 1]], [[0, 0], [2, 1]], [0, -62], '1')}
          </>
        )} />
      <Chip x={QX} y={190} start={nine} end={L(1)} color={VIO} soft>9 equal boxes</Chip>
      <Win from={L(1)} to={L(3)}>
        <Chip x={QX} y={190} start={e1} end={L(2)} color={BLU} soft>E: 1½ across, 3 down</Chip>
        <Chip x={QX} y={300} start={ev2} end={L(2)} color={VIO} soft>DE: 1 across, 2 down</Chip>
        <Chip x={QX} y={190} start={d3} color={VIO}>From D: 1 across, 2 down</Chip>
        <Chip x={QX} y={300} start={a3[0]} color={AMB}>From A: 1 across, 1 up</Chip>
        <Chip x={QX} y={410} start={same3} color={OK}>same dot!</Chip>
      </Win>
      <Win from={L(3)} to={L(5)}>
        <Chip x={QX} y={190} start={f1} end={L(4)} color={BLU} soft>F: 3 across, 1½ down</Chip>
        <Chip x={QX} y={300} start={ev4} end={L(4)} color={VIO} soft>DF: 2 across, 1 down</Chip>
        <Chip x={QX} y={190} start={d5} color={VIO}>From D: 2 across, 1 down</Chip>
        <Chip x={QX} y={300} start={a5[0]} color={AMB}>From A: 2 across, 2 up</Chip>
        <Chip x={QX} y={410} start={same5} color={OK}>same dot!</Chip>
      </Win>
      <Win from={L(5)} to={when}>
        <Chip x={QX} y={150} start={blk} color={VIO} soft>2 × 2 block</Chip>
        <Label x={QX + 352} y={160} start={four} center={false}>= 4 boxes</Label>
        <Label x={QX} y={295} start={cut} center={false} color={RED}>cut away:</Label>
        <EqSplit x={QX + 260} y={260} color={RED} parts={[[T`1`, cs[0]], [T`+\, \dfrac{1}{2}`, cs[1]], [T`+\, 1`, cs[2]]]} />
        <Chip x={QX} y={420} start={left} color={GRN}>1½ boxes left</Chip>
        <EqSplit x={QX} y={512} parts={[[T`1\dfrac{1}{2} \div 9`, n9], [T`= \dfrac{1}{6}`, s1]]} />
        <EqSplit x={QX} y={688} parts={[[T`\dfrac{1}{6}`, s2], [T`\times\, 96`, n96], [T`= 16`, n16]]} lastColor={OK} />
      </Win>
      <Win from={when} to={INF}>
        <Card x={QX} y={230} w={660} h={330} start={when} color={GRN} />
        <Label x={QX + 36} y={256} start={when} center={false} size={56} color={GRN} weight={900}>Pick this when…</Label>
        <Label x={QX + 36} y={346} start={when + 8} center={false} w={590} size={50} weight={700}>the points sit at nice fractions of the sides, like midpoints</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ x: number; v: string; start: number; end: number; strike: number }> = ({ x, v, start, end, strike }) => {
  const f = useCurrentFrame();
  const on = f >= start && f < end;
  return (
    <div style={{ position: 'absolute', left: x, top: 128, minWidth: 120, textAlign: 'center', boxSizing: 'border-box', padding: '4px 20px', borderRadius: 22, border: `5px solid ${RED}`, background: on ? RED : '#fff', color: on ? '#fff' : RED, fontSize: 60, fontWeight: 900,
      opacity: ease(f, start, 8) * (on ? 1 : 0.4) }}>
      {v}
      <div style={{ position: 'absolute', left: -10, top: 38, width: 130 * ease(f, strike, 12), height: 10, borderRadius: 5, background: INK, transform: 'rotate(-8deg)' }} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const fig = { cx: 484, cy: 520, s: 0.88, ...PTS } as const;
  const m = mapper(fig.cx, fig.cy, fig.s);
  const A = m(RA), Cc = m(RC), D = m(RD), X = m(XM), Y = m(YM);
  const ac = (t: number) => lerp2(A, Cc, t);
  const n24 = wf(scene, 0, 'twenty-four'), hf = wf(scene, 0, 'half'), xh = wf(scene, 1, 'x y as half'), mt = wf(scene, 1, 'middle third');
  const n32 = wf(scene, 2, 'thirty-two'), tt = wf(scene, 2, 'two thirds'), wh = wf(scene, 2, 'two white'), nt = wf(scene, 2, 'not the');
  const n18 = wf(scene, 3, 'eighteen'), n20 = wf(scene, 3, 'twenty'), th = wf(scene, 3, 'three equal'), fill = wf(scene, 3, 'must fill');
  const a18 = wf(scene, 4, 'three times'), a54 = wf(scene, 4, 'fifty-four'), a20 = wf(scene, 4, 'three times', 0, 0, 1), a60 = wf(scene, 4, 'sixty'), both = wf(scene, 4, 'both');
  const TXX = 990;
  return (
    <>
      <TrapChip x={680} v="24" start={n24} end={L(2)} strike={mt} />
      <TrapChip x={840} v="32" start={n32} end={L(3)} strike={nt} />
      <TrapChip x={1000} v="18" start={n18} end={INF} strike={a54 + 14} />
      <TrapChip x={1160} v="20" start={n20} end={INF} strike={a60 + 14} />
      <Card x={60} y={225} w={1800} h={605} start={0} />
      <Win from={0} to={L(2)}>
        <FigSvg {...fig} shade under={() => <Pg ps={[D, A, Cc]} fill={BLU} a={0.18} st={wf(scene, 0, 'triangle d a c')} />}
          over={() => (
            <>
              <Sg a={ac(0.25)} b={ac(0.75)} col={RED} w={14} st={xh} en={mt} dash="14 12" />
              <Sg a={X} b={Y} col={OK} w={16} st={mt} />
            </>
          )} />
        <EqSplit x={TXX} y={300} size={72} parts={[[T`48 \div 2 =`, hf], [rc(24), hf + 6]]} />
        <Label x={TXX} y={410} start={hf} center={false}>half of triangle DAC</Label>
        <Label x={TXX} y={530} start={xh} center={false} color={RED}>XY taken as ½ of AC</Label>
        <Label x={TXX} y={620} start={mt} center={false} color={OK}>XY is only 1/3 of AC</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <FigSvg {...fig} shade under={() => <Pg ps={[D, A, Cc]} fill={BLU} a={0.18} st={tt} en={wh} />}
          over={() => (
            <>
              <Pg ps={[D, A, X]} fill="none" a={0} st={wh} stroke={RED} sw={8} />
              <Pg ps={[D, Y, Cc]} fill="none" a={0} st={wh + 6} stroke={RED} sw={8} />
              <Pg ps={[D, X, Y]} fill={GRN} a={0.3} st={nt} stroke={GRN} sw={8} />
            </>
          )} />
        <EqSplit x={TXX} y={290} size={72} parts={[[T`\dfrac{2}{3} \times 48 =`, tt], [rc(32), tt + 6]]} />
        <Label x={TXX} y={510} start={wh} center={false} color={RED}>the 2 white pieces</Label>
        <Label x={TXX} y={600} start={nt} center={false} color={GRN}>not the shaded one</Label>
      </Win>
      <Win from={L(3)} to={INF}>
        <FigSvg {...fig} under={() => (
          <>
            <Pg ps={[D, A, X]} fill={VIO} a={0.35} st={th} />
            <Pg ps={[D, X, Y]} fill={GRN} a={0.4} st={th + 6} />
            <Pg ps={[D, Y, Cc]} fill={AMB} a={0.4} st={th + 12} />
          </>
        )} />
        <Label x={TXX} y={270} start={th} center={false}>3 equal triangles</Label>
        <Label x={TXX} y={345} start={fill} center={false} color={OK}>must fill 48</Label>
        <EqSplit x={TXX} y={460} size={72} parts={[[T`3 \times 18`, a18], [T`= 54`, a54]]} lastColor={RED} />
        <EqSplit x={TXX} y={570} size={72} parts={[[T`3 \times 20`, a20], [T`= 60`, a60]]} lastColor={RED} />
        <Chip x={TXX} y={700} start={both} color={RED}>both are too much</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VFIG = { cx: 580, cy: 510, s: 1, variant: true } as const;
const VALL = { e: true, f: true, x: true, y: true, w: true, h: true, ae: true, cf: true } as const;
const Variant: SceneComponent = ({ scene }) => {
  const ab = wf(scene, 0, 'fifteen'), bc = wf(scene, 0, 'twelve');
  const pe = wf(scene, 1, 'point e'), five = wf(scene, 1, 'five'), pf = wf(scene, 1, 'point f'), four = wf(scene, 1, 'four');
  const dia = wf(scene, 2, 'diagonal'), wi = wf(scene, 2, 'what is');
  return (
    <>
      <FigSvg {...VFIG} w={ab} h={bc} e={pe} f={pf} ae={five} cf={four} lines={dia} x={wf(scene, 2, 'x and')} y={wf(scene, 2, 'y what')} shade={wi} />
      <Chip x={PX + 40} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Eq x={PX + 40} y={280} start={ab} tex={T`AB = 15`} />
      <Eq x={PX + 40} y={365} start={bc} tex={T`BC = 12`} />
      <Eq x={PX + 40} y={480} start={five} tex={T`AE = 5`} color={VIO} />
      <Eq x={PX + 40} y={565} start={four} tex={T`CF = 4`} color="#d98200" />
      <Chip x={PX + 40} y={690} start={wi} color={GRN}>Area of DXY = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <FigSvg cx={360} cy={500} s={0.64} variant {...VALL} shade />
    <Paper x={700} y={140} w={720}>
      In a new rectangle <MI>ABCD</MI>, <MI>AB</MI> = 15 and <MI>BC</MI> = 12. <MI>E</MI> is on <MI>AB</MI> with <MI>AE</MI> = 5. <MI>F</MI> is on <MI>BC</MI> with <MI>CF</MI> = 4. Diagonal <MI>AC</MI> meets <MI>DE</MI> at <MI>X</MI> and <MI>DF</MI> at <MI>Y</MI>. What is the area of triangle <MI>DXY</MI>?
    </Paper>
    <Countdown scene={scene} seconds={5} x={1665} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 5);
  const bow = wf(scene, 0, 'bowtie'), ae = wf(scene, 0, 'a e'), dc = wf(scene, 0, 'd c'), r1 = wf(scene, 0, 'one to three');
  const ax = wf(scene, 1, 'a x'), q1 = wf(scene, 1, 'one part'), f1 = wf(scene, 1, 'one fourth');
  const bow2 = wf(scene, 2, 'bowtie'), cf = wf(scene, 2, 'c f'), ad = wf(scene, 2, 'a d'), r2 = wf(scene, 2, 'one to three'), cy = wf(scene, 2, 'c y'), f2 = wf(scene, 2, 'one fourth');
  const xy = wf(scene, 3, 'x y is');
  const n15 = wf(scene, 4, 'fifteen'), n12 = wf(scene, 4, 'twelve'), n90 = wf(scene, 4, 'ninety'), h90 = wf(scene, 4, 'half of ninety'), is = wf(scene, 4, 'is', 0, 0, 1);
  const x45 = wf(scene, 5, 'forty-five');
  return (
    <>
      <FigSvg {...VFIG} {...VALL} shade={xy}
        under={(m) => (
          <>
            <Pg ps={[m(XV), m(RA), m(EV)]} fill={VIO} a={0.28} st={bow} en={L(1)} />
            <Pg ps={[m(XV), m(RC), m(RD)]} fill={VIO} a={0.28} st={bow} en={L(1)} />
            <Pg ps={[m(YV), m(RC), m(FV)]} fill={AMB} a={0.3} st={bow2} en={L(3)} />
            <Pg ps={[m(YV), m(RA), m(RD)]} fill={AMB} a={0.3} st={bow2} en={L(3)} />
            <Pg ps={[m(RD), m(RA), m(RC)]} fill={BLU} a={0.18} st={L(4)} />
          </>
        )}
        over={(m) => {
          const A = m(RA), Cc = m(RC), D = m(RD), X = m(XV), Y = m(YV);
          return (
            <>
              <Sg a={A} b={m(EV)} col={VIO} w={12} st={ae} en={L(1)} />
              <Sg a={D} b={Cc} col={VIO} w={12} st={dc} en={L(1)} />
              <Sg a={Cc} b={m(FV)} col={AMB} w={12} st={cf} en={L(3)} />
              <Sg a={A} b={D} col={AMB} w={12} st={ad} en={L(3)} />
              <Sg a={A} b={X} col={VIO} w={14} st={ax} en={L(4)} />
              <Sg a={Cc} b={Y} col={AMB} w={14} st={cy} en={L(4)} />
              <Sg a={X} b={Y} col={OK} w={17} st={xy} />
              {[0.25, 0.5, 0.75].map((t) => <Sg key={t} a={crossTick(A, Cc, t, 24)[0]} b={crossTick(A, Cc, t, 24)[1]} col={INK} w={7} st={q1} />)}
            </>
          );
        }} />
      <Win from={0} to={L(4)}>
        <EqSplit x={PX + 40} y={130} parts={[[T`5`, ae + 19], [T`{:}\;15`, dc + 19], [T`= 1 : 3`, r1]]} />
        <Eq x={PX + 40} y={215} start={f1} tex={T`AX = \dfrac{1}{4}\,AC`} color={VIO} />
        <EqSplit x={PX + 40} y={385} parts={[[T`4`, cf + 17], [T`{:}\;12`, ad + 15], [T`= 1 : 3`, r2]]} />
        <Eq x={PX + 40} y={470} start={f2} tex={T`CY = \dfrac{1}{4}\,AC`} color="#d98200" />
        <Eq x={PX + 40} y={650} start={xy} tex={T`XY = \dfrac{1}{2}\,AC`} color={OK} size={68} />
      </Win>
      <Win from={L(4)} to={INF}>
        <Eq x={PX} y={150} start={L(4)} tex={T`XY = \dfrac{1}{2}\,AC`} color={OK} />
        <EqSplit x={PX} y={320} parts={[[T`15`, n15], [T`\times\, 12 \div 2`, n12], [T`= 90`, n90]]} />
        <EqSplit x={PX} y={430} parts={[[T`90 \div 2 =`, h90]]} />
        <Eq x={PX + 300} y={430} start={is} end={x45} tex={T`\square`} />
        <Eq x={PX + 300} y={414} start={x45} tex={T`45`} size={84} color={OK} />
        <Confetti x={1500} y={600} start={end} seed={9} />
        <Badge x={1500} y={690} value="45" start={x45} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const bow = wf(scene, 0, 'bowtie'), spl = wf(scene, 0, 'splits'), st = wf(scene, 1, 'standing'), sf = wf(scene, 1, 'same fraction');
  return (
    <>
      <FigSvg cx={540} cy={510} s={0.9} {...PTS} shade={L2}
        under={(m) => (
          <>
            <Pg ps={[m(XM), m(RA), m(EM)]} fill={VIO} a={0.28} st={bow} en={L2} />
            <Pg ps={[m(XM), m(RC), m(RD)]} fill={VIO} a={0.28} st={bow} en={L2} />
            <Pg ps={[m(RD), m(RA), m(RC)]} fill={BLU} a={0.16} st={sf} />
          </>
        )}
        over={(m) => (
          <>
            <Sg a={m(RA)} b={m(XM)} col={VIO} w={14} st={spl} en={L2} />
            <Sg a={m(XM)} b={m(RC)} col={BLU} w={14} st={spl + 6} en={L2} />
            <Sg a={m(XM)} b={m(YM)} col={OK} w={17} st={st} />
          </>
        )} />
      <Label x={980} y={250} start={bow} end={L2} center={false} w={860} size={60} weight={900}>A bowtie on the diagonal tells you how it splits.</Label>
      <Label x={980} y={250} start={st} end={L3 + 400} center={false} w={860} size={60} weight={900}>A triangle from D on one piece takes the same fraction of DAC.</Label>
      <Chip x={980} y={540} start={sf} end={L3 + 400} color={OK} size={52}>1/3 of AC → 1/3 of the area</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun drawing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-x': SolX,
  'sol1-y': SolY,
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

// YouTube thumbnail (`<slug>-thumb`): the rectangle, its two lengths and the green triangle. No answer, no choices, no thirds.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's the", 'Green', <span key="p" style={{ color: RED }}>Part?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 520 }}>
      <FigSvg cx={360} cy={230} s={0.76} box={[700, 520]} still shade shadeA={0.65} lw={7} fs={60} ticks e f {...LEN} tag={false} />
    </div>
  </ThumbFrame>
);
