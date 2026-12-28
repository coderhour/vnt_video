import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-outside-both-quarter-circles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const INF = 1e9;

const BIS = C.violet; // bisector of A and P
const BIS2 = C.amber; // bisector of B and P
const NA = C.blue; // end nearer the fixed point
const NP = C.green; // end nearer P
const CIRB = C.primary; // B's quarter circle
const CIRC = C.violet; // C's quarter circle
const GOOD = '#12843b';
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- word timing (words.json, frames relative to the line start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word of the phrase, `nth` = which occurrence). Throws when it isn't spoken. */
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

// ---------- geometry (maths coordinates, y up; A(0,0) B(1,0) C(1,1) D(0,1)) ----------
const OX = 180;
const OY = 800;
const K = 560;
const m = (p: Pt): Pt => [OX + p[0] * K, OY - p[1] * K];
const A_: Pt = [0, 0];
const B_: Pt = [1, 0];
const C_: Pt = [1, 1];
const D_: Pt = [0, 1];
const R3 = Math.sqrt(3);
const E_: Pt = [1 - R3 / 2, 0.5];
const P1: Pt = [0.15, 0.75];
const P2: Pt = [0.15, 0.25];
const P3: Pt = [0.035, 0.62]; // inside the wanted piece, clear of E
const P4: Pt = [0.5, 0.5];
const PI = Math.PI;
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const SQ: Pt[] = [A_, B_, C_, D_];
/** > 0: X is nearer P than Q. */
const gq = (X: Pt, Q: Pt, P: Pt) => 2 * (X[0] * (P[0] - Q[0]) + X[1] * (P[1] - Q[1])) - (P[0] * P[0] + P[1] * P[1] - Q[0] * Q[0] - Q[1] * Q[1]);
/** The point of side UV equally far from Q and P (null if none). */
const xOn = (U: Pt, V: Pt, Q: Pt, P: Pt): Pt | null => {
  const gu = gq(U, Q, P);
  const gv = gq(V, Q, P);
  return gu * gv < 0 ? lerp(U, V, gu / (gu - gv)) : null;
};
/** The bisector of QP clipped to the unit square. */
const bisSeg = (Q: Pt, P: Pt): [Pt, Pt] => {
  const hits: Pt[] = [];
  for (let i = 0; i < 4; i++) {
    const h = xOn(SQ[i], SQ[(i + 1) % 4], Q, P);
    if (h) hits.push(h);
  }
  if (hits.length < 2) return [Q, Q];
  return [hits[0], hits[1]];
};
/** Part of the square nearer Q (sign −1) or nearer P (sign +1). */
const clipHalf = (poly: Pt[], Q: Pt, P: Pt, sign: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const U = poly[i];
    const V = poly[(i + 1) % poly.length];
    const gu = sign * gq(U, Q, P);
    const gv = sign * gq(V, Q, P);
    if (gu >= 0) out.push(U);
    if (gu * gv < 0) out.push(lerp(U, V, gu / (gu - gv)));
  }
  return out;
};
const arc = (c: Pt, a0: number, a1: number, n = 36): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [c[0] + Math.cos(a), c[1] + Math.sin(a)] as Pt;
  });
const arcB = arc(B_, PI, PI / 2); // A → C, centre B
const arcC = arc(C_, -PI / 2, -PI); // B → D, centre C
const REG = {
  wanted: [...arc(B_, PI, (5 * PI) / 6, 24), ...arc(C_, (-5 * PI) / 6, -PI, 24)] as Pt[], // thin piece along AD
  covered: [A_, B_, C_, D_, ...arc(C_, -PI, (-5 * PI) / 6, 24), ...arc(B_, (5 * PI) / 6, PI, 24)] as Pt[],
  discB: [B_, ...arcB] as Pt[],
  discC: [C_, ...arcC] as Pt[],
  outB: [...arcB, D_] as Pt[], // outside B's circle: BC works
  outC: [A_, ...arcC] as Pt[], // outside C's circle: CD works
  overlap: [...arc(B_, (5 * PI) / 6, PI / 2, 24), ...arc(C_, -PI / 2, (-5 * PI) / 6, 24)] as Pt[],
  tri: [E_, B_, C_] as Pt[],
  sliceB: [B_, ...arc(B_, (5 * PI) / 6, PI / 2, 24)] as Pt[], // 60° at B, arc C to E
  sliceC: [C_, ...arc(C_, -PI / 2, (-5 * PI) / 6, 24)] as Pt[], // 60° at C, arc B to E
  sliceAB: [B_, ...arc(B_, PI, (5 * PI) / 6, 12)] as Pt[], // 30° at B, arc A to E
  sliceDC: [C_, ...arc(C_, (-5 * PI) / 6, -PI, 12)] as Pt[], // 30° at C, arc D to E
};

/** Piecewise-linear glide through keyframes [frame, point]. */
const glide = (f: number, kfs: [number, Pt][]): Pt => {
  if (f <= kfs[0][0]) return kfs[0][1];
  for (let i = 1; i < kfs.length; i++) {
    if (f <= kfs[i][0]) {
      const [f0, p0] = kfs[i - 1];
      const [f1, p1] = kfs[i];
      return lerp(p0, p1, ease(f, f0, f1 - f0));
    }
  }
  return kfs[kfs.length - 1][1];
};

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const pts2s = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ');
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; prog?: number }> = ({ a, b, color, w = 7, o = 1, dash, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const e = lerp(a, b, prog);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 12, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />);
const Shade: React.FC<{ pts: Pt[]; color: string; o: number; mm?: (p: Pt) => Pt }> = ({ pts, color, o, mm = m }) => (o <= 0 ? null : <polygon points={pts2s(pts.map(mm))} fill={color} opacity={o} />);
const Outline: React.FC<{ pts: Pt[]; color: string; w?: number; o?: number; dash?: string; mm?: (p: Pt) => Pt }> = ({ pts, color, w = 7, o = 1, dash, mm = m }) =>
  o <= 0 ? null : <polygon points={pts2s(pts.map(mm))} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeDasharray={dash} strokeLinejoin="round" />;
const Polyline: React.FC<{ pts: Pt[]; color: string; w?: number; o?: number; prog?: number; mm?: (p: Pt) => Pt }> = ({ pts, color, w = 7, o = 1, prog = 1, mm = m }) =>
  o <= 0 || prog <= 0 ? null : <polyline points={pts2s(pts.map(mm))} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} />;
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} />;
      })}
    </g>
  );
};
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const d1 = unit(t, toward);
  const d2 = unit(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};
/** Angle arc at a vertex (screen px) between two directions, drawn inside the angle. */
const AngleArc: React.FC<{ v: Pt; to1: Pt; to2: Pt; r: number; color: string; o: number }> = ({ v, to1, to2, r, color, o }) => {
  if (o <= 0) return null;
  const d1 = unit(v, to1);
  const d2 = unit(v, to2);
  const p1: Pt = [v[0] + d1[0] * r, v[1] + d1[1] * r];
  const p2: Pt = [v[0] + d2[0] * r, v[1] + d2[1] * r];
  const sweep = d1[0] * d2[1] - d1[1] * d2[0] > 0 ? 1 : 0;
  return <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]}`} fill="none" stroke={color} strokeWidth={7} opacity={o} strokeLinecap="round" />;
};

/** The unit square: card fill, outline and the letters A B C D. `k` = 1 / figure scale (labels keep their screen size). */
const Base: React.FC<{ o?: number; k?: number }> = ({ o = 1, k = 1 }) => (
  <g opacity={o}>
    <polygon points={pts2s(SQ.map(m))} fill="#fff" />
    <polygon points={pts2s(SQ.map(m))} fill="none" stroke={C.ink} strokeWidth={7 * k} strokeLinejoin="round" />
    <Lbl p={[m(A_)[0] - 52 * k, m(A_)[1] + 8 * k]} text="A" size={52 * k} />
    <Lbl p={[m(B_)[0] + 52 * k, m(B_)[1] + 8 * k]} text="B" size={52 * k} />
    <Lbl p={[m(C_)[0] + 52 * k, m(C_)[1] - 45 * k]} text="C" size={52 * k} />
    <Lbl p={[m(D_)[0] - 50 * k, m(D_)[1] - 45 * k]} text="D" size={52 * k} />
  </g>
);
/** A side marked with a dotted amber line. */
const SideMark: React.FC<{ a: Pt; b: Pt; color?: string; o: number; w?: number }> = ({ a, b, color = C.amber, o, w = 14 }) =>
  o <= 0 ? null : <line x1={m(a)[0]} y1={m(a)[1]} x2={m(b)[0]} y2={m(b)[1]} stroke={color} strokeWidth={w} opacity={o} strokeLinecap="round" strokeDasharray="2 22" />;
/** A side glowing (soft wide line + core). */
const Glow: React.FC<{ a: Pt; b: Pt; color: string; o: number }> = ({ a, b, color, o }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      <line x1={m(a)[0]} y1={m(a)[1]} x2={m(b)[0]} y2={m(b)[1]} stroke={color} strokeWidth={34} opacity={0.3} strokeLinecap="round" />
      <line x1={m(a)[0]} y1={m(a)[1]} x2={m(b)[0]} y2={m(b)[1]} stroke={color} strokeWidth={14} strokeLinecap="round" />
    </g>
  );
const PPt: React.FC<{ P: Pt; o?: number; k?: number }> = ({ P, o = 1, k = 1 }) => (
  <>
    <Dot p={m(P)} color={C.ink} r={13} o={o} />
    <Lbl p={[m(P)[0] + 30 * k, m(P)[1] - 32 * k]} text="P" size={52 * k} o={o} />
  </>
);
/** The bisector of QP (+ optionally the segment QP with its midpoint tick marks and the right-angle mark). */
const Bis: React.FC<{ Q: Pt; P: Pt; color?: string; o?: number; prog?: number; qp?: number; mark?: number }> = ({ Q, P, color = BIS, o = 1, prog = 1, qp = 0, mark = 0 }) => {
  const [s, e] = bisSeg(Q, P);
  const M = mid(Q, P);
  return (
    <g>
      <Seg a={m(s)} b={m(e)} color={color} w={8} o={o} prog={prog} />
      <Seg a={m(Q)} b={m(P)} color={C.ink} w={5} dash="14 10" o={qp * o} />
      <Ticks p={m(Q)} q={m(M)} n={1} color={C.ink} o={mark * o} />
      <Ticks p={m(M)} q={m(P)} n={1} color={C.ink} o={mark * o} />
      <Dot p={m(M)} color={color} r={11} o={mark * o} />
      <RightMark at={m(M)} toward={m(Q)} along={m(e)} o={mark * o} />
    </g>
  );
};

// ---------- panel helpers (HTML, right side) ----------
const PX = 960;
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const Eq: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; color?: string; end?: number; center?: boolean }> = ({ x = PX, y, parts, size = 56, color = C.ink, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'baseline', transform: center ? 'translate(-50%, -50%)' : undefined, opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Rw: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string; x?: number; end?: number; center?: boolean }> = ({ y, start, tex, size = 56, color = C.ink, x = PX, end, center }) => (
  <Eq x={x} y={y} parts={[[tex, start]]} size={size} color={color} end={end} center={center} />
);
const Note: React.FC<{ from: number; to?: number; y?: number; x?: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ from, to, y = 300, x = PX, w = 900, size = 52, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>{children}</div>;
};
const Box: React.FC<{ x?: number; y: number; w: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x = PX, y, w, start, end, color = C.violet, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '14px 28px', textAlign: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
/** A piece of KaTeX centred on a figure point (maths coords). */
const TexAt: React.FC<{ p: Pt; start: number; tex: string; color?: string; size?: number; end?: number }> = ({ p, start, tex, color = C.ink, size = 56, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  const q = m(p);
  return (
    <div style={{ position: 'absolute', left: q[0], top: q[1], transform: 'translate(-50%, -50%)', opacity: o, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const CH = [T`1-\dfrac{\pi}{6}-\dfrac{\sqrt{3}}{4}`, T`1-\dfrac{\pi}{4}`, T`1+\dfrac{\pi}{6}-\dfrac{\sqrt{3}}{2}`, T`1-\dfrac{\pi}{6}+\dfrac{\sqrt{3}}{4}`, T`\dfrac{\pi}{6}+\dfrac{\sqrt{3}}{4}`];
const Chip: React.FC<{ i: number; x: number; y: number; start: number; glow?: number; w?: number; h?: number }> = ({ i, x, y, start, glow = 0, w = 470, h = 146 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', paddingBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, background: glow > 0 ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${glow > 0 ? C.green : C.line}`, borderRadius: 22, boxShadow: glow > 0 ? `0 0 ${30 * glow}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)', ...(glow > 0 ? {} : fadeUp(f, start, 10)) }}>
      <span style={{ fontSize: 48, color: glow > 0 ? GOOD : C.muted, fontWeight: 900 }}>{glow > 0 ? '✓' : 'ABCDE'[i]}</span>
      <Tex tex={CH[i]} size={44} />
    </div>
  );
};
const ChipGrid: React.FC<{ x: number; y: number; w: number; pitch?: number; start?: number; glowIndex?: number; glow?: number }> = ({ x, y, w, pitch = 156, start = 0, glowIndex = -1, glow = 0 }) => (
  <>
    {CH.map((_, i) => (
      <Chip key={i} i={i} x={x + (i % 2) * (w + 20)} y={y + Math.floor(i / 2) * pitch} w={w} start={start + i * 3} glow={i === glowIndex ? glow : 0} />
    ))}
  </>
);

/** The question and its choices, right side (`start` < 0 = already there). */
const QCard: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Note from={start} x={900} y={110} w={970} size={48}>
      Square <b>ABCD</b>, side <b>1</b>. Random point <b>P</b>.
    </Note>
    <Note from={start} x={900} y={170} w={970} size={48}>
      Probability that side <b>BC</b> contains a point equally far from <b>A</b> and <b>P</b>, and side <b>CD</b> contains one equally far from <b>B</b> and <b>P</b>?
    </Note>
    <ChipGrid x={900} y={365} w={470} start={start} />
  </>
);

/** Pause card: small figure (left), the question, the choices and the countdown ring (right). */
const S_P = 0.56;
const Pause = (opts: { P: Pt; sides: [Pt, Pt][]; choices: boolean; text: React.ReactNode }): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const k = 1 / S_P;
  return (
    <>
      <Stage>
        <g transform={`translate(${110 - S_P * 180} ${440 - S_P * 240}) scale(${S_P})`}>
          <Base k={k} />
          <PPt P={opts.P} k={k} />
          {opts.sides.map(([a, b], i) => (
            <SideMark key={i} a={a} b={b} o={0.9} w={14 * k} />
          ))}
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 515, top: 110, width: 960, fontSize: 48, fontWeight: 800, lineHeight: 1.25, ...fadeUp(f, 4) }}>{opts.text}</div>
      {opts.choices && <ChipGrid x={515} y={365} w={425} start={4} />}
      <Countdown scene={scene} seconds={5} x={1655} y={560} tick={TICK} />
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = ease(f, wf(scene, 0, 'both'), 12);
  const tL = wf(scene, 1, 'likely');
  const tCard = wf(scene, 1, 'guess', 0, -12); // the full card is up by frame 240
  return (
    <>
      <Stage>
        <Base />
        <Glow a={B_} b={C_} color={C.amber} o={ease(f, 0, 10)} />
        <Glow a={C_} b={D_} color={C.amber} o={ease(f, 0, 10)} />
        <PPt P={P1} />
        <Lbl p={[812, 520]} text="?" size={110} color={C.red} o={q} />
        <Lbl p={[460, 160]} text="?" size={110} color={C.red} o={q} />
      </Stage>
      <div style={{ position: 'absolute', left: PX + 40, top: 250, display: 'flex', gap: 24, ...fadeUp(f, 6), ...(f >= tCard - 8 ? { opacity: 1 - ease(f, tCard - 8, 8) } : {}) }}>
        {['side BC', 'side CD'].map((t) => (
          <div key={t} style={{ fontSize: 56, fontWeight: 900, padding: '14px 34px', borderRadius: 24, border: `6px solid ${C.amber}`, background: C.card, color: C.ink }}>
            {t}
          </div>
        ))}
      </div>
      <Box x={PX + 40} y={440} w={760} start={tL} end={tCard - 10} color={C.violet}>
        Likely or rare<span style={{ color: C.red }}>?</span>
      </Box>
      {f >= tCard && <QCard start={tCard} />}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const so = ease(f, wf(scene, 0, 'one'), 12);
  const bc = ease(f, wf(scene, 2, 'b c'), 12);
  const cd = ease(f, wf(scene, 3, 'c d'), 12);
  return (
    <>
      <Stage>
        <Base />
        <Lbl p={[460, 760]} text="1" size={52} color={C.muted} o={so} />
        <Lbl p={[108, 520]} text="1" size={52} color={C.muted} o={so} />
        <PPt P={P1} o={pop(f, wf(scene, 1, 'point'))} />
        <SideMark a={B_} b={C_} o={0.9 * bc} />
        <SideMark a={C_} b={D_} o={0.9 * cd} />
        <Ring r={22} p={m(A_)} color={C.red} o={pulse(f, wf(scene, 2, 'from a', 1), at(scene, 3) - 6)} />
        <Ring r={22} p={m(P1)} color={C.red} o={pulse(f, wf(scene, 2, 'and p', 1), at(scene, 3) - 6)} />
        <Ring r={22} p={m(B_)} color={C.red} o={ease(f, wf(scene, 3, 'b and'), 8)} />
        <Ring r={22} p={m(P1)} color={C.red} o={ease(f, wf(scene, 3, 'and p', 1), 8)} />
      </Stage>
      <QCard start={-30} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Xs = xOn(B_, C_, A_, P1) as Pt;
  const t0 = wf(scene, 0, 'spot');
  const X = lerp(B_, Xs, ease(f, t0, 38));
  const dA = ease(f, wf(scene, 0, 'to a', 1), 10);
  const dP = ease(f, wf(scene, 0, 'to p', 1), 10);
  const eq = ease(f, wf(scene, 0, 'equals'), 10);
  const tBoth = wf(scene, 1, 'both');
  const oX = 1 - ease(f, at(scene, 1), 10); // the BC example leaves before CD's turn
  return (
    <>
      <Stage>
        <Base />
        <PPt P={P1} />
        <SideMark a={B_} b={C_} o={0.9 * ease(f, wf(scene, 0, 'b c'), 12)} />
        <Seg a={m(X)} b={m(A_)} color={C.ink} w={5} dash="12 10" o={dA * oX} />
        <Seg a={m(X)} b={m(P1)} color={C.ink} w={5} dash="12 10" o={dP * oX} />
        <Ticks p={m(X)} q={m(A_)} n={2} color={C.ink} o={eq * oX} />
        <Ticks p={m(X)} q={m(P1)} n={2} color={C.ink} o={dP * oX} />
        <Dot p={m(X)} color={BIS} r={12} o={ease(f, t0 - 6, 8) * oX} />
        <Lbl p={[m(X)[0] + 40, m(X)[1] + 6]} text="X" size={48} color={BIS} o={ease(f, t0 - 6, 8) * oX} />
        <SideMark a={C_} b={D_} o={0.9 * ease(f, wf(scene, 1, 'c d'), 12)} />
        <Ring r={22} p={m(B_)} color={C.red} o={ease(f, wf(scene, 1, 'b and p'), 8)} />
        <Ring r={22} p={m(P1)} color={C.red} o={ease(f, wf(scene, 1, 'and p', 1), 8)} />
        <Lbl p={[460, 290]} text="B and P" size={48} o={ease(f, wf(scene, 1, 'b and p'), 10)} />
      </Stage>
      <QCard start={-30} />
      <Rw x={1420} y={705} start={wf(scene, 0, 'to p', 1)} tex={T`XA=XP`} end={at(scene, 1)} />
      <Rw x={1420} y={705} start={wf(scene, 1, 'with')} tex={T`XB=XP`} end={tBoth} />
      <Box x={1390} y={677} w={470} start={tBoth} color={C.violet}>
        <div style={{ fontSize: 48, lineHeight: 1.1 }}>
          BC works
          <br />
          <span style={{ color: C.violet }}>AND</span> CD works
        </div>
      </Box>
    </>
  );
};
const Try1 = Pause({
  P: P1,
  sides: [
    [B_, C_],
    [C_, D_],
  ],
  choices: true,
  text: (
    <>
      Square <b>ABCD</b>, side <b>1</b>. Random point <b>P</b>. Probability that <b>BC</b> contains a point equally far from <b>A</b> and <b>P</b>, and <b>CD</b> contains one equally far from <b>B</b> and <b>P</b>?
    </>
  ),
});

const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = mid(A_, P1);
  const v = unit(A_, [P1[1], -P1[0]]);
  const X: Pt = [M[0] + v[0] * 0.4, M[1] + v[1] * 0.4];
  const tLine = wf(scene, 0, 'make');
  const tEq = wf(scene, 0, 'equally far');
  const tint = ease(f, wf(scene, 1, 'nearer'), 16);
  const tNA = wf(scene, 1, 'nearer a');
  const tNP = wf(scene, 1, 'nearer p');
  const tRule = wf(scene, 2, 'ends');
  const dots = at(scene, 3);
  return (
    <>
      <Stage>
        <Base />
        <Shade pts={clipHalf(SQ, A_, P1, -1)} color={NA} o={0.22 * tint} />
        <Shade pts={clipHalf(SQ, A_, P1, 1)} color={NP} o={0.2 * tint} />
        <Bis Q={A_} P={P1} prog={ease(f, tLine, 22)} qp={ease(f, wf(scene, 0, 'a and p'), 12)} mark={ease(f, wf(scene, 0, 'perpendicular'), 10)} />
        <PPt P={P1} />
        <Seg a={m(X)} b={m(A_)} color={C.ink} w={5} dash="12 10" o={ease(f, tEq, 12)} />
        <Seg a={m(X)} b={m(P1)} color={C.ink} w={5} dash="12 10" o={ease(f, tEq, 12)} />
        <Ticks p={m(X)} q={m(A_)} n={2} color={C.ink} o={ease(f, tEq, 12)} />
        <Ticks p={m(X)} q={m(P1)} n={2} color={C.ink} o={ease(f, tEq, 12)} />
        <Dot p={m(X)} color={BIS} r={12} o={ease(f, tEq, 12)} />
        <Lbl p={[m(X)[0] + 6, m(X)[1] - 36]} text="X" size={48} color={BIS} o={ease(f, tEq, 12)} />
        <SideMark a={B_} b={C_} o={0.85 * ease(f, dots, 12)} />
        <Dot p={m(B_)} color={NA} r={18} o={ease(f, wf(scene, 3, 'nearer a'), 10)} />
        <Dot p={m(C_)} color={NP} r={18} o={ease(f, wf(scene, 3, 'nearer p'), 10)} />
      </Stage>
      <Rw y={125} start={tEq} tex={T`XA=XP`} />
      <div style={{ position: 'absolute', left: PX, top: 270, display: 'flex', flexDirection: 'column', gap: 14, fontSize: 52, fontWeight: 900 }}>
        <div style={{ opacity: ease(f, tNA, 10) }}>
          <span style={{ color: NA }}>●</span> nearer A
        </div>
        <div style={{ opacity: ease(f, tNP, 10) }}>
          <span style={{ color: NP }}>●</span> nearer P
        </div>
      </div>
      <Box y={470} w={880} start={tRule} color={C.violet}>
        A side is crossed <span style={{ color: C.violet }}>⇔</span> its ends are on different sides
      </Box>
      <Note from={wf(scene, 3, 'one end')} y={760} size={48} color={C.muted}>
        <span style={{ color: NA }}>B: nearer A</span> · <span style={{ color: NP }}>C: nearer P</span>
      </Note>
    </>
  );
};

const BC: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const tCirc = wf(scene, 5, 'circle');
  const MF = m([0.75, 0.75]);
  return (
    <>
      <Stage>
        <Base />
        <Shade pts={REG.outB} color={C.primary} o={0.26 * ease(f, tCirc, 16)} />
        <Polyline pts={arcB} color={CIRB} w={8} prog={ease(f, tCirc, 26)} />
        <Bis Q={A_} P={P1} o={0.85} />
        <Seg a={m(A_)} b={m(C_)} color={C.ink} w={5} dash="14 10" prog={ease(f, wf(scene, 0, 'distance'), 22)} />
        <Lbl p={[MF[0] + 50, MF[1] + 50]} text="√2" size={52} o={ease(f, wf(scene, 0, 'root two'), 10)} />
        <Seg a={m(C_)} b={m(P1)} color={C.red} w={6} prog={ease(f, wf(scene, 1, 'c p'), 18)} o={1 - ease(f, l(3), 8)} />
        <PPt P={P1} />
        <SideMark a={B_} b={C_} o={0.85 * ease(f, wf(scene, 3, 'side b c'), 12)} />
        <Dot p={m(C_)} color={NP} r={19} o={ease(f, wf(scene, 2, 'c always'), 10)} />
        <Dot p={m(B_)} color={NA} r={19} o={ease(f, wf(scene, 4, 'nearer'), 10)} />
        <Seg a={m(A_)} b={m(B_)} color={C.ink} w={5} dash="14 10" o={ease(f, wf(scene, 4, 'b a'), 10)} />
        <Lbl p={[m(mid(A_, B_))[0], m(A_)[1] - 44]} text="1" size={52} o={ease(f, wf(scene, 4, 'one'), 10)} />
        <Seg a={m(B_)} b={m(P1)} color={C.ink} w={5} dash="14 10" o={ease(f, wf(scene, 4, 'b p'), 10)} />
      </Stage>
      <Rw y={125} start={wf(scene, 1, 'less')} tex={T`CP<\sqrt{2}=CA`} />
      <Note from={wf(scene, 2, 'never')} y={250} size={52} color={GOOD}>
        C is always nearer P
      </Note>
      <Note from={wf(scene, 3, 'crossed')} to={l(4)} y={370} size={52}>
        Side BC: crossed when
        <br />B is on A's side
      </Note>
      <Rw y={365} start={wf(scene, 4, 'nearer')} tex={T`B\text{ nearer }A\iff`} />
      <Eq
        y={445}
        parts={[
          [T`BP`, wf(scene, 4, 'b p')],
          [T`>BA`, wf(scene, 4, 'more')],
          [T`=1`, wf(scene, 4, 'one')],
        ]}
      />
      <Box y={560} w={820} start={wf(scene, 5, 'around')} color={C.primary}>
        <Tex tex={T`BC\text{ works}\iff BP>1`} size={56} />
      </Box>
    </>
  );
};

const CD: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'next');
  const P = glide(f, [
    [t0 + 4, P1],
    [t0 + 30, P2],
  ]);
  const tCirc = wf(scene, 2, 'circle');
  const MF = m([0.75, 0.25]);
  return (
    <>
      <Stage>
        <Base />
        <Shade pts={REG.outC} color={C.violet} o={0.2 * ease(f, tCirc, 16)} />
        <Polyline pts={arcC} color={CIRC} w={8} prog={ease(f, tCirc, 26)} />
        <Bis Q={A_} P={P} o={1 - ease(f, t0 + 6, 22)} />
        <Bis Q={B_} P={P} color={BIS2} prog={ease(f, wf(scene, 0, 'and p', 1), 22)} qp={ease(f, wf(scene, 0, 'and p', 1), 12)} />
        <PPt P={P} />
        <Ring r={22} p={m(B_)} color={C.red} o={pulse(f, wf(scene, 0, 'b and'), wf(scene, 0, 'b and', 0, 28))} />
        <SideMark a={C_} b={D_} o={0.85 * ease(f, wf(scene, 0, 'c d'), 12)} />
        <Seg a={m(D_)} b={m(B_)} color={C.ink} w={5} dash="14 10" prog={ease(f, wf(scene, 1, 'root two'), 22)} />
        <Lbl p={[MF[0] + 50, MF[1] - 50]} text="√2" size={52} o={ease(f, wf(scene, 1, 'root two'), 10)} />
        <Dot p={m(D_)} color={NP} r={19} o={ease(f, wf(scene, 1, 'd always'), 10)} />
        <Dot p={m(C_)} color={NA} r={19} o={ease(f, wf(scene, 2, 'nearer'), 10)} />
        <Seg a={m(B_)} b={m(C_)} color={C.ink} w={5} dash="14 10" o={ease(f, wf(scene, 2, 'c is'), 10)} />
        <Lbl p={[m(B_)[0] + 40, m(mid(B_, C_))[1]]} text="1" size={52} o={ease(f, wf(scene, 2, 'one'), 10)} />
        <Seg a={m(C_)} b={m(P)} color={C.ink} w={5} dash="14 10" o={ease(f, wf(scene, 2, 'c p'), 10)} />
      </Stage>
      <Note from={wf(scene, 0, 'c d')} y={125} size={52}>
        Side CD: use B and P
      </Note>
      <Note from={wf(scene, 1, 'always')} y={250} size={52} color={GOOD}>
        D is always nearer P
      </Note>
      <Rw y={365} start={wf(scene, 2, 'nearer')} tex={T`C\text{ nearer }B\iff`} />
      <Eq
        y={445}
        parts={[
          [T`CP`, wf(scene, 2, 'c p')],
          [T`>CB`, wf(scene, 2, 'more')],
          [T`=1`, wf(scene, 2, 'one')],
        ]}
      />
      <Box y={560} w={820} start={wf(scene, 2, 'around')} color={C.violet}>
        <Tex tex={T`CD\text{ works}\iff CP>1`} size={56} />
      </Box>
    </>
  );
};

const Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tB = wf(scene, 0, 'both');
  const tC = wf(scene, 0, 'circles');
  const tThin = wf(scene, 0, 'thin');
  const tOv = wf(scene, 1, 'overlap');
  const tE = wf(scene, 2, 'e', 0, 0, 0);
  const tEB = wf(scene, 2, 'e b');
  const tEC = wf(scene, 2, 'e c');
  const tOne = wf(scene, 2, 'one');
  const tBC = wf(scene, 2, 'is b c', 2);
  const tEq = wf(scene, 3, 'equilateral');
  const tSix = wf(scene, 3, 'sixty');
  const tSliceB = wf(scene, 4, 'slice');
  const tSliceC = wf(scene, 4, 'slice', 0, 0, 1);
  const tTwice = wf(scene, 5, 'twice');
  const tH = wf(scene, 6, 'height');
  const F: Pt = [1, 0.5];
  const sliceB = ease(f, tSliceB, 14);
  const sliceC = ease(f, tSliceC, 14);
  const both5 = ease(f, at(scene, 5), 12);
  const sBo = Math.max(sliceB * (1 - 0.35 * (1 - both5)), 0);
  const ang = ease(f, tSix, 12);
  const bP = m(B_);
  const cP = m(C_);
  const eP = m(E_);
  return (
    <>
      <Stage>
        <Base />
        <Shade pts={REG.wanted} color={C.green} o={0.5 * ease(f, tThin, 16)} />
        <Shade pts={REG.overlap} color={C.blue} o={0.24 * ease(f, tOv, 16)} />
        <Shade pts={REG.tri} color={C.amber} o={0.3 * ease(f, tEq, 16) + 0.25 * pulse(f, tTwice, tTwice + 24)} />
        <Shade pts={REG.sliceB} color={CIRB} o={0.34 * sBo} />
        <Shade pts={REG.sliceC} color={CIRC} o={0.34 * sliceC} />
        <Polyline pts={arcB} color={CIRB} w={8} prog={ease(f, tB, 28)} />
        <Polyline pts={arcC} color={CIRC} w={8} prog={ease(f, tC, 28)} />
        <Seg a={eP} b={bP} color={C.ink} w={6} prog={ease(f, tEB, 14)} />
        <Seg a={eP} b={cP} color={C.ink} w={6} prog={ease(f, tEC, 14)} />
        <Seg a={bP} b={cP} color={C.ink} w={6} o={ease(f, tBC - 12, 8)} />
        <Dot p={eP} color={C.red} r={14} o={ease(f, tE, 8)} />
        <Lbl p={[eP[0] + 3, eP[1] + 68]} text="E" size={52} color={C.red} o={ease(f, tE, 8)} />
        <Lbl p={[484, 700]} text="1" size={52} o={ease(f, tOne, 8)} />
        <Lbl p={[484, 340]} text="1" size={52} o={ease(f, tOne, 8)} />
        <Lbl p={[804, 520]} text="1" size={52} o={ease(f, tBC, 8)} />
        <AngleArc v={bP} to1={cP} to2={eP} r={80} color={C.red} o={ang} />
        <AngleArc v={cP} to1={bP} to2={eP} r={80} color={C.red} o={ang} />
        <AngleArc v={eP} to1={bP} to2={cP} r={50} color={C.red} o={ang} />
        <Seg a={eP} b={m(F)} color={C.ink} w={5} dash="12 10" prog={ease(f, tH, 18)} />
        <Lbl p={[m(P3)[0] - 64, m(P3)[1]]} text="P" size={52} o={ease(f, tThin, 10)} />
        <Dot p={m(P3)} color={C.ink} r={13} o={pop(f, tThin)} />
        <Lbl p={[bP[0] - 70, bP[1] - 110]} text="60°" size={48} color={C.red} o={ang} />
        <Lbl p={[cP[0] - 70, cP[1] + 110]} text="60°" size={48} color={C.red} o={ang} />
        <Lbl p={[eP[0] + 200, eP[1] + 4]} text="60°" size={48} color={C.red} o={ang * (1 - ease(f, tH, 10))} />
        <Lbl p={[578, 520]} text="×2" size={64} color={C.red} o={ease(f, tTwice, 10) * (1 - ease(f, at(scene, 6), 10))} />
      </Stage>
      <TexAt p={[0.2, 0.17]} start={wf(scene, 1, 'pi')} tex={T`\dfrac{\pi}{4}`} color={CIRB} end={at(scene, 2)} />
      <TexAt p={[0.2, 0.83]} start={wf(scene, 1, 'four')} tex={T`\dfrac{\pi}{4}`} color={CIRC} end={at(scene, 2)} />
      <Rw y={115} start={tOne} tex={T`EB=EC=BC=1`} end={at(scene, 4)} />
      <Rw y={200} start={tEq} tex={T`\text{equilateral}\Rightarrow 60^\circ`} end={at(scene, 4)} />
      <Eq
        y={115}
        parts={[
          [T`\dfrac{60}{360}\pi`, wf(scene, 4, 'sixth')],
          [T`=\dfrac{\pi}{6}`, wf(scene, 4, 'six')],
        ]}
      />
      <Eq
        y={290}
        parts={[
          [T`\sqrt{1^2-0.5^2}`, tH],
          [T`=\dfrac{\sqrt{3}}{2}`, wf(scene, 6, 'root')],
        ]}
      />
      <Eq
        y={480}
        parts={[
          [T`\dfrac{1}{2}\cdot 1\cdot\dfrac{\sqrt{3}}{2}`, wf(scene, 6, 'area')],
          [T`=\dfrac{\sqrt{3}}{4}`, wf(scene, 6, 'root', 0, 0, 1)],
        ]}
      />
      <Eq
        y={650}
        parts={[
          [T`\dfrac{\pi}{6}+\dfrac{\pi}{6}-\dfrac{\sqrt{3}}{4}`, wf(scene, 7, 'overlap')],
          [T`=\dfrac{\pi}{3}-\dfrac{\sqrt{3}}{4}`, wf(scene, 7, 'pi')],
        ]}
        color={C.ink}
      />
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3);
  const tCover = wf(scene, 1, 'cover');
  const tLeft = wf(scene, 2, 'left');
  const reveal = wf(scene, 3, 'answer is a', 2);
  const glow = ease(f, reveal, 14);
  const endChime = Math.max(reveal + 10, lineEnd(scene, 3));
  const wp = pulse(f, tLeft, tLeft + 40);
  return (
    <>
      <Stage>
        <Base />
        <Shade pts={REG.covered} color={C.blue} o={0.2 * ease(f, tCover, 16) * (1 - 0.6 * ease(f, tLeft, 10))} />
        <Shade pts={REG.wanted} color={C.green} o={0.35 * ease(f, wf(scene, 2, 'part'), 12) + 0.35 * wp + 0.3 * glow} />
        <Polyline pts={arcB} color={CIRB} w={8} />
        <Polyline pts={arcC} color={CIRC} w={8} />
      </Stage>
      <Eq
        y={105}
        end={l3}
        parts={[
          [T`\dfrac{\pi}{4}+\dfrac{\pi}{4}`, wf(scene, 0, 'quarter')],
          [T`=\dfrac{\pi}{2}`, wf(scene, 0, 'two', 0, 0, 1)],
        ]}
      />
      <Rw y={240} start={wf(scene, 1, 'overlap')} tex={T`\dfrac{\pi}{2}-\bigg(\dfrac{\pi}{3}-\dfrac{\sqrt{3}}{4}\bigg)`} end={l3} />
      <Eq
        y={430}
        end={l3}
        parts={[
          [T`=\dfrac{\pi}{6}`, wf(scene, 1, 'pi')],
          [T`{}+\dfrac{\sqrt{3}}{4}`, wf(scene, 1, 'root')],
        ]}
      />
      <Rw y={610} start={wf(scene, 2, 'one')} tex={T`\text{square}=1`} end={l3} />
      <Rw y={695} start={wf(scene, 2, 'part')} tex={T`\text{wanted}=1-\text{covered}`} end={l3} />
      <Eq
        y={110}
        parts={[
          [T`1`, wf(scene, 3, 'one')],
          [T`{}-\dfrac{\pi}{6}`, wf(scene, 3, 'pi')],
          [T`{}-\dfrac{\sqrt{3}}{4}`, wf(scene, 3, 'root')],
        ]}
        color={GOOD}
      />
      {f >= l3 && <ChipGrid x={900} y={300} w={470} start={l3} glowIndex={0} glow={glow} />}
      <Rw x={1400} y={645} start={wf(scene, 4, 'percent')} tex={T`\approx 0.043\approx 4\%`} color={C.muted} />
      <Sequence from={endChime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCov = wf(scene, 0, 'covered');
  const tTri = wf(scene, 1, 'triangle');
  const tNin = wf(scene, 2, 'ninety');
  const tSix = wf(scene, 2, 'sixty');
  const tThi = wf(scene, 2, 'thirty');
  const tS1 = wf(scene, 3, 'thirty');
  const tS2 = wf(scene, 3, 'slice');
  const tTip = at(scene, 5);
  const bP = m(B_);
  const cP = m(C_);
  const eP = m(E_);
  const aP = m(A_);
  return (
    <>
      <Stage>
        <Base />
        <Shade pts={REG.tri} color={C.amber} o={0.32 * ease(f, tTri, 14)} />
        <Shade pts={REG.sliceAB} color={CIRB} o={0.34 * ease(f, tS1, 14)} />
        <Shade pts={REG.sliceDC} color={CIRC} o={0.34 * ease(f, tS2, 14)} />
        <Polyline pts={arcB} color={CIRB} w={8} />
        <Polyline pts={arcC} color={CIRC} w={8} />
        <Shade pts={REG.covered} color={C.blue} o={0.2 * ease(f, tCov, 14) * (1 - ease(f, tTri, 12))} />
        <Seg a={eP} b={bP} color={C.ink} w={6} o={ease(f, tTri, 10)} />
        <Seg a={eP} b={cP} color={C.ink} w={6} o={ease(f, tTri, 10)} />
        <Seg a={bP} b={cP} color={C.ink} w={6} o={ease(f, tTri, 10)} />
        <RightMark at={bP} toward={aP} along={cP} o={ease(f, tNin, 10)} s={34} />
        <AngleArc v={bP} to1={cP} to2={eP} r={90} color={C.red} o={ease(f, tSix, 10)} />
        <AngleArc v={bP} to1={eP} to2={aP} r={90} color={C.blue} o={ease(f, tThi, 10)} />
        <Lbl p={[bP[0] - 150, bP[1] - 150]} text="60°" size={48} color={C.red} o={ease(f, tSix, 10)} />
        <Lbl p={[bP[0] - 190, bP[1] - 58]} text="30°" size={48} color={C.blue} o={ease(f, tThi, 10)} />
        <Dot p={eP} color={C.red} r={14} o={ease(f, tTri, 10)} />
        <Lbl p={[eP[0] + 3, eP[1] + 68]} text="E" size={52} color={C.red} o={ease(f, tTri, 10)} />
        <Ring p={eP} color={C.red} o={pulse(f, wf(scene, 5, 'equilateral'), wf(scene, 5, 'equilateral', 0, 24))} r={34} />
      </Stage>
      <TexAt p={[0.68, 0.55]} start={wf(scene, 1, 'root')} tex={T`\dfrac{\sqrt{3}}{4}`} />
      <Eq
        y={120}
        end={tTip}
        parts={[
          [T`90^\circ`, tNin],
          [T`{}-60^\circ`, tSix],
          [T`=30^\circ`, tThi],
        ]}
      />
      <Eq
        y={220}
        end={tTip}
        parts={[
          [T`\dfrac{30}{360}\pi`, wf(scene, 3, 'twelfth')],
          [T`=\dfrac{\pi}{12}`, wf(scene, 3, 'twelve')],
        ]}
      />
      <Eq
        y={390}
        end={tTip}
        parts={[
          [T`2\cdot\dfrac{\pi}{12}`, wf(scene, 4, 'two')],
          [T`=\dfrac{\pi}{6}`, wf(scene, 4, 'six')],
        ]}
      />
      <Eq
        y={600}
        parts={[
          [T`1-\bigg(\dfrac{\pi}{6}+\dfrac{\sqrt{3}}{4}\bigg)`, wf(scene, 4, 'from one')],
          [<span key="ok" style={{ color: GOOD, fontSize: 64, fontWeight: 900 }}>✓</span>, wf(scene, 4, 'same')],
        ]}
        color={GOOD}
      />
      <Box y={240} w={880} start={tTip} color={C.violet}>
        <div style={{ lineHeight: 1.25 }}>
          Two equal circles, each through the other's center <span style={{ color: C.violet }}>→</span> equilateral triangle
        </div>
      </Box>
    </>
  );
};

/** A mini square for the trap cards. */
const Mini: React.FC<{ x: number; y: number; s: number; start: number; children?: React.ReactNode }> = ({ x, y, s, start, children }) => {
  const f = useCurrentFrame();
  const mm = (p: Pt): Pt => [x + p[0] * s, y + s - p[1] * s];
  return (
    <g opacity={ease(f, start, 10)}>
      <polygon points={pts2s(SQ.map(mm))} fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {children}
      <polygon points={pts2s(SQ.map(mm))} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};
const Card: React.FC<{ x: number; y: number; start: number; letter: string; tex: string; note: string }> = ({ x, y, start, letter, tex, note }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 340, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, transform: `scale(${p})`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      <div style={{ position: 'absolute', left: 28, top: 14, display: 'flex', alignItems: 'center', gap: 16, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ color: C.muted }}>{letter}</span>
        <Tex tex={tex} size={48} />
        <span style={{ color: C.red }}>✗</span>
      </div>
      <div style={{ position: 'absolute', left: 320, top: 185, width: 540, fontSize: 48, fontWeight: 800, color: C.red, lineHeight: 1.15 }}>{note}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const S = 140;
  const CX = [60, 980];
  const CY = [130, 487];
  const mini = (cx: number, cy: number) => (p: Pt): Pt => [cx + 30 + p[0] * S, cy + 180 + S - p[1] * S];
  const redO = 0.5;
  const tB = wf(scene, 0, 'choice b');
  const tC = wf(scene, 1, 'choice c');
  const tD = wf(scene, 2, 'choice d');
  const tE = wf(scene, 3, 'choice e');
  const mirror = REG.overlap.map((p): Pt => [2 - p[0], p[1]]);
  const mB = mini(CX[0], CY[0]);
  const mC = mini(CX[1], CY[0]);
  const mD = mini(CX[0], CY[1]);
  const mE = mini(CX[1], CY[1]);
  return (
    <>
      <Card x={CX[0]} y={CY[0]} start={tB} letter="B" tex={T`1-\dfrac{\pi}{4}`} note="Only side BC: side CD is forgotten" />
      <Card x={CX[1]} y={CY[0]} start={tC} letter="C" tex={T`1+\dfrac{\pi}{6}-\dfrac{\sqrt{3}}{2}`} note="Full lens: half is outside the square" />
      <Card x={CX[0]} y={CY[1]} start={tD} letter="D" tex={T`1-\dfrac{\pi}{6}\textcolor{#ef4343}{+}\dfrac{\sqrt{3}}{4}`} note="The triangle is added, not taken away" />
      <Card x={CX[1]} y={CY[1]} start={tE} letter="E" tex={T`\dfrac{\pi}{6}+\dfrac{\sqrt{3}}{4}`} note="The covered part: a side fails" />
      <Stage>
        <defs>
          <pattern id="hatch-out" patternUnits="userSpaceOnUse" width="16" height="16" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="16" stroke={C.red} strokeWidth={5} />
          </pattern>
        </defs>
        <Mini x={CX[0] + 30} y={CY[0] + 180} s={S} start={tB}>
          <Shade pts={REG.outB} color={C.red} o={redO} mm={mB} />
          <Polyline pts={arcB} color={C.red} w={5} mm={mB} />
        </Mini>
        <Mini x={CX[1] + 30} y={CY[0] + 180} s={S} start={tC}>
          <Shade pts={REG.overlap} color={C.red} o={redO} mm={mC} />
          <polygon points={pts2s(mirror.map(mC))} fill="url(#hatch-out)" opacity={0.8} />
          <Polyline pts={arcB} color={C.red} w={5} mm={mC} />
          <Polyline pts={arcC} color={C.red} w={5} mm={mC} />
        </Mini>
        <Mini x={CX[0] + 30} y={CY[1] + 180} s={S} start={tD}>
          <Shade pts={REG.overlap} color={C.red} o={redO} mm={mD} />
          <Shade pts={REG.tri} color={C.red} o={0.45} mm={mD} />
          <Polyline pts={arcB} color={C.red} w={5} mm={mD} />
          <Polyline pts={arcC} color={C.red} w={5} mm={mD} />
        </Mini>
        <Mini x={CX[1] + 30} y={CY[1] + 180} s={S} start={tE}>
          <Shade pts={REG.covered} color={C.red} o={redO} mm={mE} />
          <Polyline pts={arcB} color={C.red} w={5} mm={mE} />
          <Polyline pts={arcC} color={C.red} w={5} mm={mE} />
        </Mini>
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Base />
        <PPt P={P1} />
        <SideMark a={A_} b={B_} o={0.9 * ease(f, wf(scene, 1, 'a b'), 12)} />
        <SideMark a={B_} b={C_} o={0.9 * ease(f, wf(scene, 2, 'b c'), 12)} />
      </Stage>
      <Note from={wf(scene, 0, 'same')} y={140} size={52}>
        Same square, same random point P.
      </Note>
      <Box y={270} w={880} start={wf(scene, 1, 'a b')} color={C.amber}>
        <Tex tex={T`\text{side }AB:\ XA=XP`} size={56} />
      </Box>
      <Box y={410} w={880} start={wf(scene, 2, 'b c')} color={C.amber}>
        <Tex tex={T`\text{side }BC:\ XB=XP`} size={56} />
      </Box>
      <Rw y={580} start={wf(scene, 2, 'and p', 1)} tex={T`P(\text{both work})=\ ?`} />
    </>
  );
};
const Try2 = Pause({
  P: P1,
  sides: [
    [A_, B_],
    [B_, C_],
  ],
  choices: false,
  text: (
    <>
      Same square and random point <b>P</b>. What is the probability that <b>AB</b> contains a point equally far from <b>A</b> and <b>P</b>, and <b>BC</b> contains a point equally far from <b>B</b> and <b>P</b>?
    </>
  ),
});

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 0, 'corner a');
  const tBg = wf(scene, 0, 'so b');
  const tIn = wf(scene, 0, 'inside');
  const t1 = at(scene, 1);
  const tB2 = wf(scene, 1, 'corner b');
  const tC2 = wf(scene, 1, 'so c');
  const tIn2 = wf(scene, 1, 'inside');
  const t2 = at(scene, 2);
  const tOv = wf(scene, 2, 'overlap');
  const reveal = wf(scene, 3, 'pi');
  const endChime = Math.max(reveal + 10, lineEnd(scene, 3));
  const o1 = 1 - ease(f, t1, 10);
  const ov = ease(f, tOv, 14);
  const glow = pulse(f, tOv, tOv + 50);
  return (
    <>
      <Stage>
        <Base />
        <Shade pts={REG.discB} color={C.primary} o={0.28 * ease(f, tIn, 16) * (1 - 0.5 * ease(f, t2, 10))} />
        <Shade pts={REG.discC} color={C.violet} o={0.24 * ease(f, tIn2, 16) * (1 - 0.5 * ease(f, t2, 10))} />
        <Shade pts={REG.overlap} color={C.green} o={0.45 * ov + 0.25 * glow} />
        <Bis Q={A_} P={P4} o={o1} />
        <Bis Q={B_} P={P4} color={BIS2} o={ease(f, t1, 10)} prog={ease(f, t1, 22)} />
        <Polyline pts={arcB} color={CIRB} w={8} prog={ease(f, tIn, 24)} />
        <Polyline pts={arcC} color={CIRC} w={8} prog={ease(f, tIn2, 24)} />
        <PPt P={P4} />
        <SideMark a={A_} b={B_} o={0.9 * ease(f, at(scene, 0), 12) * o1} />
        <SideMark a={B_} b={C_} o={0.9 * ease(f, t1, 12)} />
        <Dot p={m(A_)} color={NA} r={19} o={ease(f, tA, 10) * o1} />
        <Dot p={m(B_)} color={NP} r={19} o={ease(f, tBg, 10) * o1} />
        <Dot p={m(B_)} color={NA} r={19} o={ease(f, tB2, 10)} />
        <Dot p={m(C_)} color={NP} r={19} o={ease(f, tC2, 10)} />
      </Stage>
      <Rw y={120} start={tIn} tex={T`AB:\ BP<1`} end={t1} />
      <Rw y={120} start={tIn2} tex={T`BC:\ CP<1`} end={t2} />
      <Note from={tIn + 10} y={230} size={52} color={CIRB} to={t1}>
        P inside B's circle
      </Note>
      <Note from={tIn2 + 10} y={230} size={52} color={CIRC} to={t2}>
        P inside C's circle
      </Note>
      <Note from={tOv} y={150} size={52} color={GOOD}>
        Inside both circles: the overlap
      </Note>
      <Eq
        y={380}
        parts={[
          [T`\dfrac{\pi}{3}`, wf(scene, 3, 'three')],
          [T`{}-\dfrac{\sqrt{3}}{4}`, wf(scene, 3, 'root')],
        ]}
        color={GOOD}
      />
      <Sequence from={endChime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dots = ease(f, wf(scene, 0, 'nearer'), 10);
  const chip = (i: number, text: string, color: string, start: number) => (
    <div key={i} style={{ position: 'absolute', left: PX + 40, top: 430 + i * 120, width: 780, boxSizing: 'border-box', textAlign: 'center', fontSize: 52, fontWeight: 900, padding: '12px 20px', background: C.card, border: `6px solid ${color}`, borderRadius: 26, ...fadeUp(f, start) }}>
      {text}
    </div>
  );
  return (
    <>
      <Stage>
        <Base />
        <Bis Q={A_} P={P1} qp={1} mark={1} />
        <PPt P={P1} />
        <SideMark a={B_} b={C_} o={0.9} />
        <Dot p={m(B_)} color={NA} r={18} o={dots} />
        <Dot p={m(C_)} color={NP} r={18} o={dots} />
      </Stage>
      <Box x={PX + 40} y={130} w={780} start={wf(scene, 0, 'test')} color={C.violet}>
        one end <span style={{ color: NA }}>nearer A</span>, the other <span style={{ color: NP }}>nearer P</span>
      </Box>
      {chip(0, 'test the corners', C.blue, wf(scene, 1, 'corners'))}
      {chip(1, 'draw the circles', C.primary, wf(scene, 1, 'circles'))}
      {chip(2, 'area = probability', C.violet, wf(scene, 1, 'area'))}
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-test': Test,
  'sol1-bc': BC,
  'sol1-cd': CD,
  'sol1-overlap': Overlap,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null);

// YouTube thumbnail (`<slug>-thumb`): square, P at P1, sides BC and CD glowing, each with a "?". No circles, no E, no bisector.
export const Thumb: React.FC = () => {
  const s = 440;
  const tm = (p: Pt): Pt => [100 + p[0] * s, 560 - p[1] * s];
  const sq = SQ.map(tm);
  const side = (a: Pt, b: Pt) => (
    <>
      <line x1={tm(a)[0]} y1={tm(a)[1]} x2={tm(b)[0]} y2={tm(b)[1]} stroke={C.amber} strokeWidth={46} opacity={0.3} strokeLinecap="round" />
      <line x1={tm(a)[0]} y1={tm(a)[1]} x2={tm(b)[0]} y2={tm(b)[1]} stroke={C.amber} strokeWidth={18} strokeLinecap="round" />
    </>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Likely', 'or', <span key="r">Rare<span style={{ color: C.red }}>?</span></span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <polygon points={pts2s(sq)} fill="#fff" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        {side(B_, C_)}
        {side(C_, D_)}
        <circle cx={tm(P1)[0]} cy={tm(P1)[1]} r={15} fill={C.ink} />
        <Lbl p={[tm(P1)[0] + 40, tm(P1)[1] - 6]} text="P" size={52} />
        <Lbl p={[58, 590]} text="A" size={52} />
        <Lbl p={[598, 590]} text="B" size={52} />
        <Lbl p={[598, 100]} text="C" size={52} />
        <Lbl p={[58, 100]} text="D" size={52} />
        <Lbl p={[640, 340]} text="?" size={90} color={C.red} />
        <Lbl p={[330, 40]} text="?" size={90} color={C.red} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
