import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext } from 'react';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-parallel-pair-from-d';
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
const INK = '#333';
const COL = 1000; // right column x (width 880)

type V2 = [number, number];
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). `nth` = which occurrence. A phrase that isn't there throws. */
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

// ---------- geometry ----------
type G = { A: V2; B: V2; C: V2 };
const GM: G = { A: [235, 164.7], B: [160, 760], C: [910, 760] }; // AB = 12 and AC = 18 at 50 px a unit, BC = 15
const GV: G = { A: [160, 179.1], B: [310, 760], C: [710, 760] }; // variant: AB = 15, AC = 20, BC = 10 at 40 px a unit
const lerp = (P: V2, Q: V2, s: number): V2 => [P[0] + (Q[0] - P[0]) * s, P[1] + (Q[1] - P[1]) * s];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const unit = (P: V2, Q: V2): V2 => {
  const d = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  return [(Q[0] - P[0]) / d, (Q[1] - P[1]) / d];
};
type Pts = { A: V2; B: V2; C: V2; D: V2; E: V2; F: V2 };
/** D at fraction p of BC; E = A + p(C - A), F = B + p(A - B), so DE || AB and DF || AC for every p. */
const pts = (g: G, p: number): Pts => ({ ...g, D: lerp(g.B, g.C, p), E: lerp(g.A, g.C, p), F: lerp(g.B, g.A, p) });
const OFF = 0.43; // before the pause: off-scale on purpose
const TRUE = 1 / 3;
const VOFF = 0.6;
const VTRUE = 0.4;
const poly = (...P: V2[]) => P.map((q) => q.join(',')).join(' ');
const bump = (f: number, s: number, dur = 26) => (f < s ? 0 : Math.sin(Math.PI * Math.min(1, (f - s) / dur)));
/** Smooth keyframes [frame, value] (frames must rise). */
const kf = (f: number, k: [number, number][]) => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 0; i + 1 < k.length; i++) {
    if (f < k[i + 1][0]) {
      const t = (f - k[i][0]) / (k[i + 1][0] - k[i][0]);
      return k[i][1] + (k[i + 1][1] - k[i][1]) * t * t * (3 - 2 * t);
    }
  }
  return k[k.length - 1][1];
};

// text on a scaled figure keeps its rendered size >= 48 px
const Sc = createContext(1);
const fsz = (sc: number, px = 58) => px / sc;

const Svg: React.FC<{ children: React.ReactNode; op?: number }> = ({ children, op = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080} viewBox="0 0 1920 1080">
    {children}
  </svg>
);
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

type PtName = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const LOFF: Record<PtName, V2> = { A: [-50, -6], B: [-52, 14], C: [50, 14], D: [0, 54], E: [52, -8], F: [-52, 2] };
type Side = 'AF' | 'FD' | 'DE' | 'EA';
const ends = (p: Pts, s: Side): [V2, V2] => (s === 'AF' ? [p.A, p.F] : s === 'FD' ? [p.F, p.D] : s === 'DE' ? [p.D, p.E] : [p.E, p.A]);
const cen = (p: Pts): V2 => [(p.A[0] + p.F[0] + p.D[0] + p.E[0]) / 4, (p.A[1] + p.F[1] + p.D[1] + p.E[1]) / 4];

const Chev: React.FC<{ P: V2; Q: V2; n: number; start: number; end: number }> = ({ P, Q, n, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = lerp(P, Q, 0.5);
  const d = unit(P, Q);
  return (
    <g transform={`translate(${m[0]} ${m[1]}) rotate(${(Math.atan2(d[1], d[0]) * 180) / Math.PI}) scale(${pop(f, start)})`} opacity={ease(f, start, 6) * (1 - ease(f, end - 6, 6))}>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d="M -8 -15 L 8 0 L -8 15" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${(i - (n - 1) / 2) * 20} 0)`} />
      ))}
    </g>
  );
};
const Tick: React.FC<{ P: V2; Q: V2; n: number; start: number }> = ({ P, Q, n, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m = lerp(P, Q, 0.5);
  const d = unit(P, Q);
  return (
    <g transform={`translate(${m[0]} ${m[1]}) rotate(${(Math.atan2(d[1], d[0]) * 180) / Math.PI})`} opacity={ease(f, start, 10)}>
      {Array.from({ length: n }, (_, i) => <line key={i} x1={(i - (n - 1) / 2) * 16} y1={-18} x2={(i - (n - 1) / 2) * 16} y2={18} stroke={RED} strokeWidth={7} strokeLinecap="round" />)}
    </g>
  );
};

type FigProps = {
  g?: G;
  p: number;
  de?: number; // frame DE starts drawing (default: already there)
  df?: number;
  fill?: number; // grey AFDE
  sides?: number; // AF and AE take their colours
  names?: Partial<Record<PtName, number>>;
  par?: number; // parallel chevrons from..
  parEnd?: number;
  eq?: number; // equal-side ticks from
  hl?: number[]; // amber glow on AF, FD, DE, EA at these frames
  half?: number; // AF and FD glow (the half-way trap)
  halfEnd?: number;
};
const Fig: React.FC<FigProps> = ({ g = GM, p, de = -INF, df = -INF, fill = INF, sides = -INF, names = {}, par = INF, parEnd = INF, eq = INF, hl = [], half = INF, halfEnd = INF }) => {
  const f = useCurrentFrame();
  const sc = useContext(Sc);
  const q = pts(g, p);
  const { A, B, C: Cc, D, E, F } = q;
  const pe = Math.max(0, Math.min(1, (f - de) / 20));
  const pf = Math.max(0, Math.min(1, (f - df) / 20));
  const sOn = f >= sides;
  const Dd = lerp(D, E, pe);
  const Fd = lerp(D, F, pf);
  const all = Object.keys(LOFF) as PtName[];
  return (
    <>
      <Svg>
        <polygon points={poly(A, F, D, E)} fill="rgba(138,145,160,0.22)" opacity={ease(f, fill, 12)} />
        <polygon points={poly(A, B, Cc)} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {(['AF', 'FD', 'DE', 'EA'] as Side[]).map((s, i) => {
          const [P, Q] = ends(q, s);
          const b = bump(f, hl[i] ?? INF);
          return b > 0 ? <line key={s} x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} stroke={AMB} strokeWidth={10 + 26 * b} strokeOpacity={0.5 * b} strokeLinecap="round" /> : null;
        })}
        {(() => {
          const h = ease(f, half, 10) * (1 - ease(f, halfEnd - 8, 8));
          return h > 0 ? (
            <>
              <line x1={A[0]} y1={A[1]} x2={F[0]} y2={F[1]} stroke={AMB} strokeWidth={22} strokeOpacity={0.55 * h} strokeLinecap="round" />
              <line x1={F[0]} y1={F[1]} x2={D[0]} y2={D[1]} stroke={AMB} strokeWidth={22} strokeOpacity={0.55 * h} strokeLinecap="round" />
            </>
          ) : null;
        })()}
        {sOn && <line x1={A[0]} y1={A[1]} x2={F[0]} y2={F[1]} stroke={GRN} strokeWidth={9} strokeLinecap="round" opacity={ease(f, sides, 10)} />}
        {sOn && <line x1={A[0]} y1={A[1]} x2={E[0]} y2={E[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={ease(f, sides, 10)} />}
        {pe > 0 && <line x1={D[0]} y1={D[1]} x2={Dd[0]} y2={Dd[1]} stroke={GRN} strokeWidth={9} strokeLinecap="round" />}
        {pf > 0 && <line x1={D[0]} y1={D[1]} x2={Fd[0]} y2={Fd[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />}
        {names.D !== undefined && f >= names.D && <circle cx={D[0]} cy={D[1]} r={12} fill={INK} stroke="#fff" strokeWidth={3} />}
        {names.E !== undefined && f >= names.E && pe >= 1 && <circle cx={E[0]} cy={E[1]} r={12} fill={INK} stroke="#fff" strokeWidth={3} />}
        {names.F !== undefined && f >= names.F && pf >= 1 && <circle cx={F[0]} cy={F[1]} r={12} fill={INK} stroke="#fff" strokeWidth={3} />}
        <Chev P={D} Q={E} n={1} start={par} end={parEnd} />
        <Chev P={B} Q={A} n={1} start={par} end={parEnd} />
        <Chev P={D} Q={F} n={2} start={par} end={parEnd} />
        <Chev P={Cc} Q={A} n={2} start={par} end={parEnd} />
        <Tick P={A} Q={F} n={1} start={eq} />
        <Tick P={D} Q={E} n={1} start={eq} />
        <Tick P={A} Q={E} n={2} start={eq} />
        <Tick P={D} Q={F} n={2} start={eq} />
      </Svg>
      {all.map((n) => {
        const s = names[n];
        if (s === undefined || f < s) return null;
        const P = q[n];
        const o = LOFF[n];
        return (
          <div key={n} style={{ position: 'absolute', left: P[0] + o[0] / sc, top: P[1] + o[1] / sc, transform: 'translate(-50%, -50%)', fontSize: fsz(sc, 58), fontWeight: 900, fontStyle: 'italic', color: VIO, opacity: ease(f, s, 8), lineHeight: 1 }}>{n}</div>
        );
      })}
    </>
  );
};

/** A number beside one side of AFDE (outside it; DF's goes inside so it clears the base labels). */
const SideLab: React.FC<{ g?: G; p: number; side: Side; at: number; end?: number; text: React.ReactNode; color?: string }> = ({ g = GM, p, side, at: s, end = INF, text, color = INK }) => {
  const f = useCurrentFrame();
  const sc = useContext(Sc);
  if (f < s || f >= end) return null;
  const q = pts(g, p);
  const [P, Q] = ends(q, side);
  const m = lerp(P, Q, 0.5);
  const d = unit(P, Q);
  let n: V2 = [-d[1], d[0]];
  const c = cen(q);
  const out = (m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] > 0;
  const want = side === 'FD' ? false : true; // true = outside
  if (out !== want) n = [-n[0], -n[1]];
  const off = want ? 64 : g === GV ? 40 : 56; // the variant's shape is narrow
  return (
    <div style={{ position: 'absolute', left: m[0] + n[0] * off, top: m[1] + n[1] * off, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, s))})`, fontSize: fsz(sc, 60), fontWeight: 900, color, lineHeight: 1, opacity: ease(f, s, 6) * (1 - ease(f, end - 6, 6)), whiteSpace: 'nowrap' }}>{text}</div>
  );
};

/** The four given lengths: AB and AC beside their sides, BD and DC below the base. */
const Givens: React.FC<{ g?: G; p: number; ab: string; ac: string; bd: string; dc: string; at: [number, number, number, number]; end?: number }> = ({ g = GM, p, ab, ac, bd, dc, at: s, end = INF }) => {
  const f = useCurrentFrame();
  const sc = useContext(Sc);
  if (f >= end) return null;
  const q = pts(g, p);
  const nrm = (P: V2, Q: V2, left: boolean): V2 => {
    const d = unit(P, Q);
    return left ? [d[1], -d[0]] : [-d[1], d[0]];
  };
  const nab = nrm(g.A, g.B, false); // outward (left of AB)
  const nac = nrm(g.A, g.C, true); // outward (right of AC)
  const mab = lerp(g.A, g.B, sc < 1 ? 0.28 : 0.12); // the scaled pause figure needs room under A
  const mac = lerp(g.A, g.C, 0.85);
  const items: [V2, string, number, string][] = [
    [[mab[0] + (nab[0] * 70) / sc, mab[1] + (nab[1] * 70) / sc], ab, s[0], INK],
    [[mac[0] + (nac[0] * 62) / sc, mac[1] + (nac[1] * 62) / sc], ac, s[1], INK],
    [[(g.B[0] + q.D[0]) / 2, g.B[1] + 46 / sc], bd, s[2], VIO],
    [[(q.D[0] + g.C[0]) / 2, g.B[1] + 46 / sc], dc, s[3], VIO],
  ];
  return (
    <>
      {items.map(([P, t, st, col], i) => (f < st ? null : (
        <div key={i} style={{ position: 'absolute', left: P[0], top: P[1], transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, st))})`, fontSize: fsz(sc, 60), fontWeight: 900, color: col, lineHeight: 1, opacity: ease(f, st, 6) * (1 - ease(f, end - 6, 6)) }}>{t}</div>
      )))}
    </>
  );
};

const Shade: React.FC<{ pts: V2[]; color: string; start: number; end?: number }> = ({ pts: P, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg op={ease(f, start, 12) * (1 - ease(f, end - 8, 8))}>
      <polygon points={poly(...P)} fill={color} />
    </Svg>
  );
};
/** A line highlight (e.g. the base BC or DC). */
const Hi: React.FC<{ P: V2; Q: V2; color: string; start: number; end?: number; w?: number }> = ({ P, Q, color, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = ease(f, start, 14);
  const R = lerp(P, Q, k);
  return (
    <Svg op={1 - ease(f, end - 8, 8)}>
      <line x1={P[0]} y1={P[1]} x2={R[0]} y2={R[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeOpacity={0.9} />
    </Svg>
  );
};
/** A faint copy of a triangle that shrinks about `pivot` onto its small copy. */
const Ghost: React.FC<{ g: G; pivot: V2; k: number; start: number; dur?: number; end?: number; color: string }> = ({ g, pivot, k, start, dur = 32, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = mix(1, k, ease(f, start, dur));
  const q = [g.A, g.B, g.C].map((X) => lerp(pivot, X, s));
  return (
    <Svg op={ease(f, start, 6) * (1 - ease(f, end - 8, 8))}>
      <polygon points={poly(q[0], q[1], q[2])} fill="none" stroke={color} strokeWidth={6} strokeDasharray="16 10" strokeLinejoin="round" />
    </Svg>
  );
};
/** Angle arc at vertex P between the directions to Q1 and Q2. */
const Arc: React.FC<{ P: V2; Q1: V2; Q2: V2; r: number; color: string; start: number; end?: number }> = ({ P, Q1, Q2, r, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a1 = Math.atan2(Q1[1] - P[1], Q1[0] - P[0]);
  let d = Math.atan2(Q2[1] - P[1], Q2[0] - P[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const p1: V2 = [P[0] + r * Math.cos(a1), P[1] + r * Math.sin(a1)];
  const p2: V2 = [P[0] + r * Math.cos(a1 + d), P[1] + r * Math.sin(a1 + d)];
  return (
    <Svg op={ease(f, start, 10) * (1 - ease(f, end - 8, 8))}>
      <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
    </Svg>
  );
};

/** Dot walking A -> F -> D -> E -> A, the walked part lit amber. */
const Walk: React.FC<{ g?: G; p: number; start: number; dur: number }> = ({ g = GM, p, start, dur }) => {
  const f = useCurrentFrame();
  const q = pts(g, p);
  const path: V2[] = [q.A, q.F, q.D, q.E, q.A];
  const L = path.slice(1).map((P, i) => Math.hypot(P[0] - path[i][0], P[1] - path[i][1]));
  const tot = L.reduce((a, b) => a + b, 0);
  let u = Math.max(0, Math.min(1, (f - start) / dur)) * tot;
  if (f < start - 2 || f > start + dur + 50) return null;
  const segs: [V2, V2][] = [];
  let pos: V2 = path[0];
  for (let i = 0; i < 4; i++) {
    const take = Math.min(u, L[i]);
    const e = lerp(path[i], path[i + 1], take / L[i]);
    if (take > 0) segs.push([path[i], e]);
    pos = e;
    u -= take;
    if (u <= 0) break;
  }
  return (
    <Svg op={ease(f, start - 2, 6) * (1 - ease(f, start + dur + 30, 20))}>
      {segs.map(([P, Q], i) => <line key={i} x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" />)}
      <circle cx={pos[0]} cy={pos[1]} r={18} fill={AMB} stroke="#fff" strokeWidth={5} />
    </Svg>
  );
};

// ---------- text blocks ----------
type Part = [string, number];
const Row: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x = COL, y, parts, size = 58, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};
/** One equation whose text changes (a ? becomes the answer). */
const Flip: React.FC<{ x?: number; y: number; a: string; b: string; aAt: number; bAt: number; size?: number; color?: string; colorB?: string }> = ({ x = COL, y, a, b, aAt, bAt, size = 62, color = C.ink, colorB = OK }) => {
  const f = useCurrentFrame();
  if (f < aAt) return null;
  const on = f >= bAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, aAt, 8), transform: `translateY(${(1 - ease(f, aAt, 10)) * 14}px)` }}>
      <Tex tex={on ? b : a} size={size} color={on ? colorB : color} />
    </div>
  );
};
const Say: React.FC<{ x?: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; weight?: number; children: React.ReactNode }> = ({ x = COL, y, start, end = INF, size = 52, color = C.ink, w = 860, weight = 800, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>{children}</div>
  );
};
const Chip: React.FC<{ x?: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x = COL, y, start, end = INF, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const Eq: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const QCard: React.FC<{ x?: number; y?: number; w?: number; m?: number[]; start?: number }> = ({ x = 940, y = 118, w = 940, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, start, 8) }}>
      In triangle <I>ABC</I>, {mk(g(0), <><I>AB</I> = 12</>)} and {mk(g(1), <><I>AC</I> = 18</>)}. Point <I>D</I> is on <I>BC</I> with {mk(g(2), <><I>BD</I> = 5</>)} and {mk(g(3), <Eq><I>DC</I> = 10</Eq>)}. Segment {mk(g(4), <><I>DE</I> is parallel to <I>AB</I></>)} with <I>E</I> on <I>AC</I>, and {mk(g(5), <><I>DF</I> is parallel to <I>AC</I></>)} with <I>F</I> on <I>AB</I>. {mk(g(6), <>What is the perimeter of <I>AFDE</I>?</>)}
    </div>
  );
};
const CHOICES = ['14', '24', '28', '30', '32'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x?: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x = 940, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const pl = pulses[i] === undefined ? 0 : bump(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : pl > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * pl) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ opacity: 0.55, marginRight: 10 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = wf(scene, 0, 'shaded');
  const q = wf(scene, 0, 'how');
  return (
    <>
      <Fig p={OFF} fill={sh} />
      <Walk p={OFF} start={wf(scene, 0, 'walk')} dur={86} />
      {f >= q && (
        <div style={{ position: 'absolute', left: 330, top: 470, transform: `translate(-50%, -50%) scale(${1 + 0.25 * bump(f, q, 40)})`, fontSize: 150, fontWeight: 900, color: VIO, opacity: ease(f, q, 8) }}>?</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = wf(scene, 1, 'a b c', 0);
  const b = wf(scene, 1, 'a b c', 1);
  const c = wf(scene, 1, 'a b c', 2);
  const tw = wf(scene, 1, 'twelve');
  const eg = wf(scene, 1, 'eighteen');
  const five = wf(scene, 2, 'five');
  const ten = wf(scene, 2, 'ten');
  const p1 = wf(scene, 3, 'parallel');
  const p2 = wf(scene, 3, 'parallel', 0, 0, 1);
  const per = wf(scene, 4, 'perimeter');
  const afde = wf(scene, 4, 'a f d e');
  const marks = [tw, eg, five, ten, p1, p2, per];
  const pulses = [wf(scene, 5, 'fourteen'), wf(scene, 5, 'twenty four'), wf(scene, 5, 'twenty eight'), wf(scene, 5, 'thirty'), wf(scene, 5, 'thirty two')];
  return (
    <>
      <Fig p={OFF} de={p1} df={p2} fill={afde} sides={afde} names={{ A: a, B: b, C: c, D: wf(scene, 2, 'point d', 1), E: wf(scene, 3, 'e on'), F: wf(scene, 3, 'f is') }} hl={[afde, afde + 12, afde + 24, afde + 36]} />
      <Givens p={OFF} ab="12" ac="18" bd="5" dc="10" at={[tw, eg, five, ten]} />
      <QCard m={marks} />
      <ChoiceRow y={566} pulses={pulses} />
      <Say x={940} y={672} start={at(scene, 2)} size={50} color={C.muted}>Not drawn to scale</Say>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = [wf(scene, 0, 'a to f'), wf(scene, 0, 'f to d'), wf(scene, 0, 'd to e'), wf(scene, 0, 'back to a')];
  const q = wf(scene, 1, 'given');
  const dp = wf(scene, 1, 'where');
  const D = pts(GM, OFF).D;
  return (
    <>
      <Fig p={OFF} fill={0} sides={0} names={{ A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 }} hl={s} />
      <Givens p={OFF} ab="12" ac="18" bd="5" dc="10" at={[0, 0, 0, 0]} />
      {(['AF', 'FD', 'DE', 'EA'] as Side[]).map((sd, i) => <SideLab key={sd} p={OFF} side={sd} at={q + i * 6} text="?" color={VIO} />)}
      {f >= dp && <Svg op={bump(f, dp, 40)}><circle cx={D[0]} cy={D[1]} r={26 + 20 * bump(f, dp, 40)} fill="none" stroke={AMB} strokeWidth={7} /></Svg>}
      <QCard start={-30} />
      <ChoiceRow y={566} start={-30} />
      <Say x={940} y={672} start={0} size={50} color={C.muted}>Not drawn to scale</Say>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={130} w={1840} start={-30} />
    <ChoiceRow x={500} y={26} start={-30} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(40px, 272px) scale(0.64)', transformOrigin: '0 0' }}>
      <Sc.Provider value={0.64}>
        <Fig p={OFF} fill={0} sides={0} names={{ A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 }} />
        <Givens p={OFF} ab="12" ac="18" bd="5" dc="10" at={[0, 0, 0, 0]} />
      </Sc.Provider>
    </div>
    <Say x={940} y={360} start={0} size={50} color={C.muted} w={470}>Not drawn to scale</Say>
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const NAMES = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = mix(OFF, TRUE, ease(f, 0, 34));
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const q = pts(GM, TRUE);
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const par = l(0, 'parallel');
  const equal = l(1, 'equal');
  const eight = l(5, 'eight');
  return (
    <>
      <Shade pts={[q.E, q.D, q.C]} color="rgba(12,194,129,0.22)" start={l(2, 'triangle')} />
      <Fig p={p} fill={0} sides={0} names={NAMES} par={par} parEnd={equal} eq={equal} />
      <Givens p={p} ab="12" ac="18" bd="5" dc="10" at={[0, 0, 0, 0]} />
      <Chip y={130} start={10} end={L1} color={VIO} soft>to scale</Chip>
      <Arc P={q.D} Q1={q.E} Q2={q.C} r={80} color={AMB} start={l(2, 'angles')} />
      <Arc P={q.B} Q1={q.A} Q2={q.C} r={80} color={AMB} start={l(2, 'angles')} />
      <Arc P={q.C} Q1={q.A} Q2={q.B} r={96} color={BLU} start={l(3, 'same') + 14} />
      <Arc P={q.C} Q1={q.A} Q2={q.B} r={114} color={BLU} start={l(3, 'same') + 14} />
      <Ghost g={GM} pivot={q.C} k={10 / 15} start={l(3, 'shrunken')} color={GRN} />
      <Hi P={q.B} Q={q.C} color={AMB} start={l(4, 'b c')} end={L5} />
      <Hi P={q.D} Q={q.C} color={VIO} start={l(4, 'd c')} end={L5} w={18} />
      <SideLab p={TRUE} side="DE" at={eight} text="8" color={OK} />
      <Win from={par - 6} to={L1}>
        <Row y={250} parts={[[T`DE \parallel AB`, par]]} />
        <Row y={340} parts={[[T`DF \parallel AC`, par]]} />
        <Say y={460} start={l(0, 'parallelogram')} color={VIO} weight={900}><I>AFDE</I> is a parallelogram</Say>
      </Win>
      <Win from={equal} to={L2}>
        <Row y={250} parts={[[T`AF = DE`, equal]]} />
        <Row y={340} parts={[[T`AE = DF`, equal]]} />
        <Say y={460} start={l(1, 'two')} color={VIO} weight={900}>Need only <I>DE</I> and <I>DF</I></Say>
      </Win>
      <Win from={l(2, 'angles')} to={L4}>
        <Row y={250} parts={[[T`\angle EDC = \angle ABC`, l(2, 'angles')]]} />
        <Say y={400} start={l(3, 'shrunken')} color={GRN} weight={900}><I>EDC</I> is a shrunken copy of <I>ABC</I></Say>
      </Win>
      <Win from={l(4, 'b c')} to={L5}>
        <Row y={250} parts={[[T`BC =`, l(4, 'b c')], [T`5 \,+`, l(4, 'five')], [T`10 =`, l(4, 'ten')], [T`15`, l(4, 'fifteen')]]} />
        <Row y={360} parts={[[T`DC =`, l(4, 'd c')], [T`10`, l(4, 'ten', 0, 1)]]} color={VIO} />
      </Win>
      <Row y={250} parts={[[T`\dfrac{DC}{BC} = \dfrac{10}{15} =`, l(5, 'ten')], [T`\dfrac{2}{3}`, l(5, 'two')]]} />
      <Row y={430} parts={[[T`DE = \dfrac{2}{3} \times 12 =`, l(5, 'so')], [T`8`, eight]]} lastColor={OK} />
    </>
  );
};

const Sol1Other: SceneComponent = ({ scene }) => {
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const q = pts(GM, TRUE);
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const six = l(2, 'six');
  return (
    <>
      <Shade pts={[q.F, q.B, q.D]} color="rgba(123,97,255,0.22)" start={l(0, 'triangle')} />
      <Fig p={TRUE} fill={0} sides={0} names={NAMES} />
      <Givens p={TRUE} ab="12" ac="18" bd="5" dc="10" at={[0, 0, 0, 0]} />
      <SideLab p={TRUE} side="DE" at={0} text="8" color={OK} />
      <Arc P={q.D} Q1={q.F} Q2={q.B} r={70} color={AMB} start={l(0, 'since')} />
      <Arc P={q.C} Q1={q.A} Q2={q.B} r={90} color={AMB} start={l(0, 'since')} />
      <Arc P={q.B} Q1={q.A} Q2={q.C} r={64} color={BLU} start={l(0, 'shrunken')} />
      <Arc P={q.B} Q1={q.A} Q2={q.C} r={80} color={BLU} start={l(0, 'shrunken')} />
      <Ghost g={GM} pivot={q.B} k={5 / 15} start={l(0, 'shrunken')} color={VIO} />
      <Hi P={q.B} Q={q.D} color={VIO} start={l(1, 'b d')} end={L2} w={18} />
      <Hi P={q.B} Q={q.C} color={AMB} start={l(1, 'fifteen')} end={L2} />
      <SideLab p={TRUE} side="FD" at={six} text="6" color={OK} />
      <Win from={l(0, 'shrunken')} to={L1}>
        <Say y={250} start={l(0, 'shrunken')} color={VIO} weight={900}><I>FBD</I> is another shrunken copy</Say>
      </Win>
      <Win from={l(1, 'b d')} to={L2}>
        <Row y={250} parts={[[T`BD =`, l(1, 'b d')], [T`5`, l(1, 'five')]]} color={VIO} />
        <Row y={360} parts={[[T`\dfrac{BD}{BC} = \dfrac{5}{15} =`, l(1, 'five', 0, 0)], [T`\dfrac{1}{3}`, l(1, 'one')]]} />
      </Win>
      <Row y={250} parts={[[T`DF = \dfrac{1}{3} \times 18 =`, l(2, 'so')], [T`6`, six]]} lastColor={OK} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const end = lineEnd(scene, 1);
  const t28 = l(1, 'twenty');
  const c = l(1, 'c');
  return (
    <>
      <Fig p={TRUE} fill={0} sides={0} names={NAMES} />
      <Givens p={TRUE} ab="12" ac="18" bd="5" dc="10" at={[0, 0, 0, 0]} />
      <SideLab p={TRUE} side="DE" at={0} text="8" color={OK} />
      <SideLab p={TRUE} side="FD" at={0} text="6" color={OK} />
      <SideLab p={TRUE} side="AF" at={l(0, 'eight')} text="8" color={OK} />
      <SideLab p={TRUE} side="EA" at={l(0, 'six')} text="6" color={OK} />
      <Row y={250} parts={[[T`8 \,+`, l(0, 'eight', 0, 1)], [T`6 =`, l(0, 'plus')], [T`14`, l(0, 'fourteen')]]} />
      <Flip y={380} a={T`2 \times 14 = \;?`} b={T`2 \times 14 = 28`} aAt={l(0, 'doubling')} bAt={t28} />
      <ChoiceRow x={960} y={560} start={at(scene, 1)} greenAt={c} />
      <Confetti x={1500} y={460} start={end} seed={12} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const X = (p: number) => 1100 + 690 * p;
const Y = (p: number) => 735 - 235 * p;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const sl = l(0, 'slide');
  const up = l(3, 'climbs'); // D is back at B, then climbs to C
  const keys: [number, number][] = [[0, TRUE], [sl, TRUE], [sl + 36, 0.85], [sl + 76, 0.12], [L1 + 2, 0.12], [l(1, 'b') + 10, 0], [L2 + 2, 0], [l(2, 'c') + 20, 1], [L3 - 4, 1], [up - 1, 0], [up, 0], [L4 - 12, 1], [L4 + 6, 1], [l(4, 'third', 0, 0) + 30, TRUE]];
  const p = kf(f, keys.map(([a, b], i) => [Math.max(a, i ? keys[i - 1][0] + 1 : a), b] as [number, number]));
  const tr = f < L4 - 12 ? p : 1;
  const x24 = l(1, 'twenty');
  const x36 = l(2, 'thirty');
  const four = l(4, 'four');
  const t28b = l(5, 'eight');
  return (
    <>
      <Fig p={p} fill={0} sides={0} names={{ A: 0, B: 0, C: 0, D: 0 }} />
      <Win from={L1} to={INF}>
        <Svg>
          <line x1={1070} y1={Y(0) + 24} x2={1820} y2={Y(0) + 24} stroke={C.muted} strokeWidth={5} />
          <line x1={1070} y1={Y(1) - 50} x2={1070} y2={Y(0) + 24} stroke={C.muted} strokeWidth={5} />
          <line x1={X(0)} y1={Y(0)} x2={X(tr)} y2={Y(tr)} stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={f >= up ? 1 : 0} />
          {f >= L4 && <line x1={X(TRUE)} y1={Y(0)} x2={X(TRUE)} y2={Y(TRUE)} stroke={OK} strokeWidth={10} strokeLinecap="round" opacity={ease(f, four - 12, 10)} />}
          <circle cx={X(p)} cy={Y(p)} r={16} fill={AMB} stroke="#fff" strokeWidth={4} />
        </Svg>
        <Say x={1100} y={Y(0) + 36} start={L1} size={50} color={C.muted} w={120}>B</Say>
        <Say x={X(1) - 30} y={Y(0) + 36} start={L1} size={50} color={C.muted} w={120}>C</Say>
        <Say x={1090} y={Y(1) - 130} start={L1} size={50} color={C.muted} w={500}>perimeter</Say>
        <Say x={X(0) + 20} y={Y(0) - 100} start={x24} size={56} color={INK} w={110} weight={900}>24</Say>
        <Say x={X(1) - 40} y={Y(1) - 90} start={x36} size={56} color={INK} w={110} weight={900}>36</Say>
        <Say x={X(TRUE) + 28} y={Y(0) - 70} start={four} size={56} color={OK} w={140} weight={900}>+4</Say>
        <Say x={X(TRUE) - 118} y={Y(TRUE) - 84} start={t28b} size={60} color={OK} w={110} weight={900}>28</Say>
      </Win>
      <Win from={l(1, 'two')} to={l(2, 'two')}>
        <Row y={130} parts={[[T`2 \times 12 =`, l(1, 'two')], [T`24`, x24]]} />
      </Win>
      <Win from={l(2, 'two')} to={up + 30}>
        <Row y={130} parts={[[T`2 \times 18 =`, l(2, 'two')], [T`36`, x36]]} />
      </Win>
      <Win from={l(4, 'one')} to={L5}>
        <Row y={120} parts={[[T`BD : BC = 1 : 3`, l(4, 'one')]]} />
        <Row y={215} parts={[[T`\dfrac{1}{3} \times 12 =`, l(4, 'one', 0, 1)], [T`4`, four]]} />
      </Win>
      <Row y={130} parts={[[T`24 + 4 =`, l(5, 'twenty')], [T`28`, t28b]]} lastColor={OK} />
      <Say y={230} start={l(3, 'steadily')} end={L4} size={52} color={VIO} weight={900}>steady climb</Say>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; h: number; start: number; end: number; value: string; strike: number; children?: React.ReactNode }> = ({ y, h, start, end, value, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 8) * (1 - 0.5 * ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: COL, top: y, width: 880, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: COL + 28, top: y + 12, fontSize: 64, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{value}</div>
      <Strike x={COL + 22} y={y + 44} w={84} start={strike} />
      {children}
    </div>
  );
};
const Note: React.FC<{ x?: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x = COL + 130, y, start, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 800, color, whiteSpace: 'nowrap', opacity: ease(f, start, 8) }}>{children}</div>;
};

/** Part of a Note that waits for its own word. */
const On: React.FC<{ start: number; color?: string; children: React.ReactNode }> = ({ start, color, children }) => <span style={{ color, opacity: ease(useCurrentFrame(), start, 8) }}>{children}</span>;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const mid = l(3, 'middle');
  const p = kf(f, [[0, TRUE], [mid - 18, TRUE], [mid + 22, 0.5], [l(4, 'all'), 0.5], [l(4, 'all') + 28, TRUE]]);
  const q = pts(GM, TRUE);
  return (
    <>
      <Shade pts={[q.E, q.D, q.C]} color="rgba(12,194,129,0.22)" start={l(2, 'small')} end={L3} />
      <Fig p={p} fill={0} sides={0} names={NAMES} half={l(0, 'eight')} halfEnd={L1} />
      <Givens p={p} ab="12" ac="18" bd="5" dc="10" at={[0, 0, 0, 0]} end={L3} />
      <Hi P={q.D} Q={q.C} color={VIO} start={l(2, 'd c')} end={L3} w={18} />
      <SideLab p={TRUE} side="AF" at={l(0, 'eight')} end={L1} text="8" color={OK} />
      <SideLab p={TRUE} side="FD" at={l(0, 'six')} end={L1} text="6" color={OK} />
      <SideLab p={0.5} side="DE" at={l(3, 'six')} end={l(4, 'all')} text="6" color={RED} />
      <SideLab p={0.5} side="FD" at={l(3, 'nine')} end={l(4, 'all')} text="9" color={RED} />
      <SideLab p={TRUE} side="FD" at={l(4, 'six')} text="6" color={RED} />
      <SideLab p={TRUE} side="DE" at={l(4, 'eight')} text="8" color={OK} />
      <TrapCard y={120} h={90} start={l(0, 'fourteen') - 6} end={L1} value="14" strike={l(0, 'that\'s')}>
        <Note y={134} start={l(0, 'only')}>only halfway around</Note>
      </TrapCard>
      <TrapCard y={225} h={245} start={l(1, 'thirty') - 6} end={L3} value="32" strike={l(1, 'that\'s')}>
        <Note y={236} start={l(1, 'swapped')}>fractions swapped</Note>
        <Row x={COL + 36} y={314} size={56} color={RED} parts={[[T`\dfrac{1}{3} \times 12 = 4`, l(1, 'four')]]} />
        <Row x={COL + 460} y={314} size={56} color={RED} parts={[[T`\dfrac{2}{3} \times 18 = 12`, l(1, 'twelve')]]} />
      </TrapCard>
      <Say y={500} start={l(2, 'side')} end={L3} size={48} w={880} color={GRN} weight={900}><I>DE</I> is in the triangle with bottom <I>DC</I></Say>
      <TrapCard y={595} h={90} start={l(3, 'thirty') - 6} end={L4} value="30" strike={l(3, 'that\'s')}>
        <Note y={609} start={mid}>D in the middle<On start={l(3, 'six')}>: 6</On><On start={l(3, 'nine')}> and 9</On></Note>
      </TrapCard>
      <TrapCard y={700} h={90} start={l(4, 'twenty') - 6} end={INF} value="24" strike={l(4, 'that\'s')}>
        <Note y={714} start={l(4, 'all')}>all four sides 6<On start={l(4, 'but')} color={OK}>, but <I>DE</I> is 8</On></Note>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VG = GV;
const VNAMES = NAMES;
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const t = [l(0, 'fifteen'), l(0, 'twenty'), l(0, 'four'), l(0, 'six')];
  return (
    <>
      <Fig g={VG} p={VOFF} fill={0} sides={0} names={VNAMES} par={l(1, 'parallel')} />
      <Givens g={VG} p={VOFF} ab="15" ac="20" bd="4" dc="6" at={[t[0], t[1], t[2], t[3]]} />
      <Chip y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Row y={240} parts={[[T`AB = 15`, t[0]]]} />
      <Row y={325} parts={[[T`AC = 20`, t[1]]]} />
      <Row y={410} parts={[[T`BD = 4`, t[2]]]} color={VIO} />
      <Row y={495} parts={[[T`DC = 6`, t[3]]]} color={VIO} />
      <Say y={600} start={l(1, 'perimeter')} size={58} color={VIO} weight={900}>Perimeter of <I>AFDE</I> = ?</Say>
      <Say y={700} start={t[2]} size={50} color={C.muted}>Not drawn to scale</Say>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={VG} p={VOFF} fill={0} sides={0} names={VNAMES} />
    <Givens g={VG} p={VOFF} ab="15" ac="20" bd="4" dc="6" at={[0, 0, 0, 0]} />
    <Chip y={110} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Row y={225} parts={[[T`AB = 15, \; AC = 20`, 0]]} />
    <Row y={305} parts={[[T`BD = 4, \; DC = 6`, 0]]} color={VIO} />
    <Say y={400} start={0} size={52} color={VIO} weight={900} w={430}>Perimeter of <I>AFDE</I> = ?</Say>
    <Say y={540} start={0} size={50} color={C.muted} w={430}>Not drawn to scale</Say>
    <Countdown scene={scene} seconds={5} x={1650} y={640} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = mix(VOFF, VTRUE, ease(f, 0, 30));
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const end = lineEnd(scene, 4);
  const q = pts(GV, VTRUE);
  const nine = l(1, 'nine');
  const eight = l(2, 'eight');
  const t34 = l(4, 'thirty');
  return (
    <>
      <Fig g={VG} p={p} fill={0} sides={0} names={VNAMES} />
      <Givens g={VG} p={p} ab="15" ac="20" bd="4" dc="6" at={[0, 0, 0, 0]} />
      <Hi P={q.B} Q={q.C} color={AMB} start={l(0, 'bottom')} end={l(1, 'six')} />
      <SideLab g={VG} p={VTRUE} side="DE" at={nine} text="9" color={OK} />
      <SideLab g={VG} p={VTRUE} side="FD" at={eight} text="8" color={OK} />
      <Win from={l(0, 'bottom')} to={l(1, 'six')}>
        <Row y={250} parts={[[T`BC =`, l(0, 'bottom')], [T`4 \,+`, l(0, 'four')], [T`6 =`, l(0, 'six')], [T`10`, l(0, 'ten')]]} />
      </Win>
      <Win from={l(1, 'six')} to={L2}>
        <Row y={250} parts={[[T`DE = \dfrac{6}{10} \times 15`, l(1, 'six')]]} />
        <Row y={430} parts={[[T`= \dfrac{3}{5} \times 15 =`, l(1, 'three')], [T`9`, nine]]} lastColor={OK} />
      </Win>
      <Row y={250} parts={[[T`DE = 9`, L2]]} />
      <Win from={l(2, 'four')} to={L3}>
        <Row y={380} parts={[[T`DF = \dfrac{4}{10} \times 20`, l(2, 'four')]]} />
        <Row y={560} parts={[[T`= \dfrac{2}{5} \times 20 =`, l(2, 'two')], [T`8`, eight]]} lastColor={OK} />
      </Win>
      <Row y={380} parts={[[T`DF = 8`, L3]]} />
      <Row y={510} parts={[[T`9 \,+`, l(3, 'nine')], [T`8 =`, l(3, 'eight')], [T`17`, l(3, 'seventeen')]]} />
      <Flip y={640} a={T`2 \times 17 = \;?`} b={T`2 \times 17 = 34`} aAt={l(3, 'doubling')} bAt={t34} />
      <Confetti x={1560} y={760} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const slide = l(2, 'spot');
  const p = kf(f, [[0, TRUE], [slide - 4, TRUE], [slide + 40, 0.7]]);
  const q = pts(GM, p);
  return (
    <>
      <Shade pts={[q.E, q.D, q.C]} color="rgba(12,194,129,0.22)" start={l(0, 'cuts')} />
      <Fig p={p} fill={0} sides={0} names={NAMES} />
      <Ghost g={GM} pivot={q.C} k={1 - p} start={l(0, 'cuts')} end={L1} color={GRN} />
      <Hi P={q.D} Q={q.C} color={VIO} start={l(1, 'bottom')} end={L2} w={18} />
      <Hi P={q.A} Q={q.B} color={AMB} start={l(1, 'side', 0, 1)} end={L2} />
      <Walk p={0.7} start={l(2, 'walk')} dur={40} />
      <Win from={l(0, 'idea')} to={L1}>
        <Say y={240} start={l(0, 'idea')} color={GRN} size={60} weight={900}>The big idea</Say>
        <Say y={340} start={l(0, 'cuts')} size={56}>A line parallel to one side cuts off a small copy</Say>
      </Win>
      <Win from={l(1, 'fraction')} to={L2}>
        <Row y={250} parts={[[T`\dfrac{DC}{BC} = \dfrac{2}{3}`, l(1, 'fraction')]]} />
        <Row y={430} parts={[[T`DE = \dfrac{2}{3} \times AB`, l(1, 'then')]]} />
      </Win>
      <SignOff start={l(2, 'see')} text="Walk around again!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  'sol1-other': Sol1Other,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure with 12, 18, 5, 10 and AFDE shaded. No lengths on the shape, no answer, no choices.
export const Thumb: React.FC = () => {
  const q = pts(GM, OFF);
  const lab = (t: string, x: number, y: number, col: string) => (
    <text x={x} y={y} fontSize={120} fontWeight={900} fill={col} textAnchor="middle" dominantBaseline="central" stroke="#f6f7fb" strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How far', <span key="a" style={{ color: RED }}>around?</span>]}>
      <svg width={700} height={600} viewBox="40 110 940 800" style={{ overflow: 'visible' }}>
        <polygon points={poly(q.A, q.F, q.D, q.E)} fill="rgba(123,97,255,0.22)" />
        <polygon points={poly(q.A, q.B, q.C)} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <polyline points={poly(q.A, q.F, q.D, q.E, q.A)} fill="none" stroke={GRN} strokeWidth={20} strokeLinejoin="round" strokeLinecap="round" />
        {lab('12', 100, 300, INK)}
        {lab('18', 825, 535, INK)}
        {lab('5', (q.B[0] + q.D[0]) / 2, 850, VIO)}
        {lab('10', (q.D[0] + q.C[0]) / 2, 850, VIO)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
