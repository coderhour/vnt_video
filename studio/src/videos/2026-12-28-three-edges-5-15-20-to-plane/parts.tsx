import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-edges-5-15-20-to-plane';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const GREEN = '#0cc281';
export const PURPLE = C.violet;
export const ORANGE = C.amber;
export const BLUE = C.blue;
export const RED = C.red;
export const INK = C.ink;
export type XY = [number, number];
export type V3 = [number, number, number];

// ---------------------------------------------------------------- html / svg bits
export const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
    <defs>
      <clipPath id="stageclip"><rect x={0} y={0} width={1920} height={870} /></clipPath>
    </defs>
    <g clipPath="url(#stageclip)">{children}</g>
  </svg>
);
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 52, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};
export const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; glow?: number; o?: number }> = ({ x, y, tex, start, end, size = 56, color, glow, o: oo = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * oo;
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, transformOrigin: 'left center' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
export const Card: React.FC<{ x: number; y: number; w?: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 44, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.35, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: w ? 'normal' : 'nowrap', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};
export const Reveal: React.FC<{ x: number; y: number; w: number; text: string; start: number; chimeAt: number; size?: number }> = ({ x, y, w, text, start, chimeAt, size = 80 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x, top: y, width: w, height: size * 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.green, color: '#fff', borderRadius: 28, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900 }}>
          {text}
        </div>
      )}
    </>
  );
};
const CH = ['\\dfrac{60}{19}', '\\dfrac{60}{17}', '\\dfrac{60}{13}', '\\dfrac{60}{11}', '\\dfrac{60}{7}'];
/** the five answer chips; every one looks the same until `green` / `red` say otherwise. `w` wraps them (3 + 2) */
export const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; w?: number; red?: number[]; green?: number; always?: boolean }> = ({ x, y, start, size = 56, gap = 14, w, red = [], green, always }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: 'wrap', gap, width: w }}>
      {CH.map((c, i) => {
        const isR = red.includes(i);
        const isG = green === i;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), display: 'flex', alignItems: 'center', background: isR ? RED : isG ? C.green : C.card, color: isR || isG ? '#fff' : C.ink, borderRadius: 18, padding: '14px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', minHeight: 100 }}>
            <span style={{ color: isR || isG ? '#fff' : C.muted, fontSize: 48, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; variant?: boolean }> = ({ x, y, w, size, variant }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.38, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {variant
      ? 'Three perpendicular segments from a point P have lengths 18, 30 and 40. What is the distance from P to the plane through their other three ends?'
      : 'Segments PA, PB and PC are perpendicular to each other, with PA = 5, PB = 15 and PC = 20. What is the distance from P to the plane through A, B and C? The figure is not drawn to scale.'}
  </div>
);

// ---------------------------------------------------------------- word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; throws when it isn't there. `skip` = word of the phrase, `nth` = which occurrence. */
export const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
export const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, end = 1e9 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};
/** the "every length ÷ 5" chip, on screen from sol1-plan L3 to sol1-solve L3 (top centre, clear of the chapter pill and the badge) */
export const DivChip: React.FC<{ start: number; end?: number; times?: boolean }> = ({ start, end, times }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 840, top: 36, opacity: o, whiteSpace: 'nowrap', background: '#fff', color: PURPLE, border: `4px solid ${PURPLE}`, borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900 }}>
      every length {times ? '× 5' : '÷ 5'}
    </div>
  );
};

/** the bank's figure (not to scale): P (70,190) A (210,190) B (70,50) C (22,232) in its 260 x 250 box, mapped to the screen with its top-left at (ox, oy) */
export const bankFig = (s: number, ox: number, oy: number) => {
  const m = (x: number, y: number): XY => [ox + (x - 22) * s, oy + (y - 50) * s];
  return { P: m(70, 190), A: m(210, 190), B: m(70, 50), C: m(22, 232), N: m(135, 172.5) };
};
export type BankPts = ReturnType<typeof bankFig>;

// ---------------------------------------------------------------- svg primitives (screen coordinates)
export const Seg: React.FC<{ a: XY; b: XY; color: string; w?: number; start: number; end?: number; dur?: number; dash?: string; op?: number }> = ({ a, b, color, w = 8, start, end, dur = 14, dash, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const o = (end === undefined ? 1 : 1 - ease(f, end, 8)) * op;
  if (p <= 0 || o <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
export const Dot: React.FC<{ p: XY; color: string; start: number; end?: number; r?: number }> = ({ p, color, start, end, r = 11 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={3} />;
};
export const Pulse: React.FC<{ p: XY; color: string; start: number }> = ({ p, color, start }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 26;
  if (t < 0 || t > 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={14 + 46 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;
};
export const Poly: React.FC<{ pts: XY[]; fill: string; op: number; start: number; end?: number; stroke?: string; w?: number; dash?: string }> = ({ pts, fill, op, start, end, stroke, w = 5, dash }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} fillOpacity={op} opacity={o} stroke={stroke} strokeWidth={stroke ? w : 0} strokeDasharray={dash} strokeLinejoin="round" />;
};
export const Tx: React.FC<{ p: XY; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode }> = ({ p, dx = 0, dy = 0, start, end, color = C.ink, size = 56, anchor = 'middle', o: oo = 1, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * oo;
  if (o <= 0) return null;
  return (
    <text x={p[0] + dx} y={p[1] + dy} textAnchor={anchor} dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" opacity={o}>
      {children}
    </text>
  );
};
/** right-angle mark at screen point `p`, arms along screen directions u, v */
export const Rt: React.FC<{ p: XY; u: XY; v: XY; size?: number; color?: string; start: number; end?: number }> = ({ p, u, v, size = 24, color = C.ink, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const n = (d: XY): XY => [d[0] / Math.hypot(...d), d[1] / Math.hypot(...d)];
  const a = n(u), b = n(v);
  const p1: XY = [p[0] + a[0] * size, p[1] + a[1] * size];
  const p2: XY = [p[0] + b[0] * size, p[1] + b[1] * size];
  const p3: XY = [p1[0] + b[0] * size, p1[1] + b[1] * size];
  return <polyline points={`${p1} ${p3} ${p2}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

// ---------------------------------------------------------------- the pyramid in 3D (true orthographic: azimuth 65, elevation 28)
// P = the corner, A B C = the tips; floor axes x y, height z.
const AZ = (65 * Math.PI) / 180, EL = (28 * Math.PI) / 180;
const sa = Math.sin(AZ), ca = Math.cos(AZ), se = Math.sin(EL), ce = Math.cos(EL);
const proj = (p: V3): XY => [-p[0] * sa + p[1] * ca, -se * (p[0] * ca + p[1] * sa) + p[2] * ce];
const VIEW: V3 = [ca * ce, sa * ce, se];
export type Pts = Record<string, V3>;
/** foot of the perpendicular from P onto the plane through (a,0,0), (0,b,0), (0,0,c) */
const foot = (a: number, b: number, c: number): V3 => {
  const n: V3 = [1 / a, 1 / b, 1 / c], k = 1 / (n[0] ** 2 + n[1] ** 2 + n[2] ** 2);
  return [n[0] * k, n[1] * k, n[2] * k];
};
/** lengths divided by 5: 1, 3, 4 (x = PA, y = PB, z = PC) */
export const BASE: Pts = { P: [0, 0, 0], A: [1, 0, 0], B: [0, 3, 0], C: [0, 0, 4], N: foot(1, 3, 4) };
/** real lengths on the floor PBC (x = PB, y = PC, z = PA); H is the foot of the distance */
export const REAL: Pts = { P: [0, 0, 0], B: [15, 0, 0], C: [0, 20, 0], A: [0, 0, 5], F: [9.6, 7.2, 0], H: [240 / 169, 180 / 169, 720 / 169], N: [240 / 169, 180 / 169, 720 / 169] };
/** variant 18, 30, 40 (x = 30, y = 40, z = 18) */
export const VAR: Pts = { P: [0, 0, 0], A: [30, 0, 0], B: [0, 40, 0], C: [0, 0, 18], F: [19.2, 14.4, 0], H: [6.912, 5.184, 11.52], N: foot(30, 40, 18) };
// BASE resting on the slanted face: rotate the direction (face -> P) onto "up"
const A0: V3 = [-12 / 13, -4 / 13, -3 / 13];
const KU: V3 = [A0[1] / Math.hypot(A0[0], A0[1]), -A0[0] / Math.hypot(A0[0], A0[1]), 0];
const THETA = Math.acos(A0[2]);
export const rotAt = (t: number): number[][] => {
  const ph = THETA * t, c = Math.cos(ph), s = Math.sin(ph), [x, y, z] = KU, v = 1 - c;
  return [
    [c + x * x * v, x * y * v - z * s, x * z * v + y * s],
    [y * x * v + z * s, c + y * y * v, y * z * v - x * s],
    [z * x * v - y * s, z * y * v + x * s, c + z * z * v],
  ];
};
const mv = (M: number[][], p: V3): V3 => [M[0][0] * p[0] + M[0][1] * p[1] + M[0][2] * p[2], M[1][0] * p[0] + M[1][1] * p[1] + M[1][2] * p[2], M[2][0] * p[0] + M[2][1] * p[1] + M[2][2] * p[2]];
export type FaceKey = 'ABC' | 'PAB' | 'PAC' | 'PBC';
export type EdgeKey = 'PA' | 'PB' | 'PC' | 'AB' | 'BC' | 'CA';
const FACES: Record<FaceKey, [string, string, string, string]> = { ABC: ['A', 'B', 'C', 'P'], PAB: ['P', 'A', 'B', 'C'], PAC: ['P', 'A', 'C', 'B'], PBC: ['P', 'B', 'C', 'A'] };
const EDGES: [EdgeKey, string, string, FaceKey, FaceKey][] = [
  ['PA', 'P', 'A', 'PAB', 'PAC'], ['PB', 'P', 'B', 'PAB', 'PBC'], ['PC', 'P', 'C', 'PAC', 'PBC'],
  ['AB', 'A', 'B', 'ABC', 'PAB'], ['BC', 'B', 'C', 'ABC', 'PBC'], ['CA', 'C', 'A', 'ABC', 'PAC'],
];
export type PieceProps = {
  pts?: Pts; t?: number; solid?: boolean; cx: number; cy: number; sc: number; o?: number;
  fills?: Partial<Record<FaceKey, [string, number]>>;
  edge?: Partial<Record<EdgeKey, [string, number]>>;
  labels?: { p: string; text: string; dx?: number; dy?: number; o?: number; color?: string; size?: number }[];
  rts?: { at: string; a: string; b: string; o: number; color?: string; size?: number }[];
  segs?: { a: string; b: string; color: string; w?: number; dash?: string; p?: number; o?: number }[];
  polys?: { pts: string[]; c: string; o: number }[];
  dots?: { p: string; c: string; o: number; r?: number }[];
};
/** screen position of a named point (or the middle of a two-letter edge) of the pyramid, for labels placed by the caller */
export const piecePos = (pp: Pick<PieceProps, 'pts' | 't' | 'cx' | 'cy' | 'sc'>, name: string): XY => {
  const pts = pp.pts ?? BASE, M = rotAt(pp.t ?? 0);
  const P2 = (n: string) => proj(mv(M, pts[n]));
  const m = ['P', 'A', 'B', 'C'].map(P2);
  const mx = (Math.min(...m.map((p) => p[0])) + Math.max(...m.map((p) => p[0]))) / 2, my = (Math.min(...m.map((p) => p[1])) + Math.max(...m.map((p) => p[1]))) / 2;
  const q = name.length === 2 ? ((a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as XY)(P2(name[0]), P2(name[1])) : P2(name);
  return [pp.cx + (q[0] - mx) * pp.sc, pp.cy - (q[1] - my) * pp.sc];
};
export const Piece: React.FC<PieceProps> = (pp) => {
  const { pts = BASE, t = 0, solid = false, o = 1, fills = {}, edge = {}, labels = [], rts = [], segs = [], polys = [], dots = [] } = pp;
  if (o <= 0) return null;
  const M = rotAt(t);
  const S = (n: string) => piecePos(pp, n);
  const R3 = (n: string) => mv(M, pts[n]);
  const vis: Record<FaceKey, boolean> = { ABC: false, PAB: false, PAC: false, PBC: false };
  (Object.keys(FACES) as FaceKey[]).forEach((k) => {
    const [a, b, c, opp] = FACES[k].map(R3);
    const u: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w: V3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n: V3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const d = [a[0] - opp[0], a[1] - opp[1], a[2] - opp[2]];
    if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0) n = [-n[0], -n[1], -n[2]];
    vis[k] = n[0] * VIEW[0] + n[1] * VIEW[1] + n[2] * VIEW[2] > 0;
  });
  const pt = (n: string) => S(n).join(',');
  const unit = (a: V3, b: V3): V3 => { const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...d); return [d[0] / l, d[1] / l, d[2] / l]; };
  return (
    <g opacity={o}>
      {(Object.keys(fills) as FaceKey[]).map((k) => (
        <polygon key={k} points={FACES[k].slice(0, 3).map(pt).join(' ')} fill={fills[k]![0]} opacity={fills[k]![1]} />
      ))}
      {polys.map((q, i) => <polygon key={i} points={q.pts.map(pt).join(' ')} fill={q.c} opacity={q.o} />)}
      {EDGES.map(([k, a, b, f1, f2]) => {
        const hidden = !solid && !vis[f1] && !vis[f2];
        const [col, w] = edge[k] ?? [INK, 6];
        const A = S(a), B = S(b);
        return <line key={k} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={hidden ? '14 14' : undefined} opacity={hidden ? 0.6 : 1} />;
      })}
      {segs.map((g, i) => {
        const A = S(g.a), B = S(g.b), p = g.p ?? 1;
        return <line key={i} x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p} stroke={g.color} strokeWidth={g.w ?? 9} strokeLinecap="round" strokeDasharray={g.dash} opacity={g.o ?? 1} />;
      })}
      {rts.map((r, i) => {
        const V = R3(r.at), u = unit(V, R3(r.a)), v = unit(V, R3(r.b)), k = r.size ?? 0.2;
        const q = (a: number, b: number): V3 => [V[0] + u[0] * a + v[0] * b, V[1] + u[1] * a + v[1] * b, V[2] + u[2] * a + v[2] * b];
        const T = (p: V3): XY => { const o0 = S(r.at), z = proj(V); const s = proj(p); return [o0[0] + (s[0] - z[0]) * pp.sc, o0[1] - (s[1] - z[1]) * pp.sc]; };
        const pts3 = [T(q(k, 0)), T(q(k, k)), T(q(0, k))];
        return <polyline key={i} points={pts3.map((p) => p.join(',')).join(' ')} fill="none" stroke={r.color ?? INK} strokeWidth={5} opacity={r.o} />;
      })}
      {dots.map((d, i) => { const q = S(d.p); return <circle key={i} cx={q[0]} cy={q[1]} r={(d.r ?? 11) * d.o} fill={d.c} stroke="#fff" strokeWidth={3} opacity={d.o} />; })}
      {labels.map((l, i) => {
        const q = S(l.p);
        return (
          <text key={i} x={q[0] + (l.dx ?? 0)} y={q[1] + (l.dy ?? 0)} textAnchor="middle" dominantBaseline="central" fontSize={l.size ?? 56} fontWeight={900} fill={l.color ?? INK} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" opacity={(l.o ?? 1) * o}>
            {l.text}
          </text>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- 2D helper
export const m2 = (ox: number, oy: number, s: number) => (p: XY): XY => [ox + p[0] * s, oy - p[1] * s];
export const lerp2 = (p: XY, q: XY, t: number): XY => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
