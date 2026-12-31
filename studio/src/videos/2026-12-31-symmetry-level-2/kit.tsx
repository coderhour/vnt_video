import { interpolateColors, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import FIG from './figures.json';
import { Snap } from './parts';

// Purple = the mirror / the swap. Green = you (and the straight path). Orange = your friend. verify.py checks figures.json.
export const PUR = '#7b61ff';
export const PUR_T = '#e4deff';
export const YOU = '#0cc281';
export const DKG = '#0a9f6a';
export const FRI = '#f59e0b';
export const DKO = '#b86e00';
export const REDC = '#ef4343';
export const BLU = '#3b82f6';
export const RED = C.red;
export { FIG };

export type P = [number, number];
const xy = (p: P) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
export const map = (ox: number, oy: number, k: number) => (p: P): P => [ox + k * p[0], oy - k * p[1]];
export const line = (pts: P[]) => `M ${pts.map(xy).join(' L ')}`;
export const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const mid = (a: P, b: P): P => lerp(a, b, 0.5);
export const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const unit = (a: P, b: P): P => { const l = dist(a, b); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
/** The point t of the way along ab, moved d px to its left (seen on screen, walking a → b). */
export const beside = (a: P, b: P, t: number, d: number): P => { const u = unit(a, b); const p = lerp(a, b, t); return [p[0] + u[1] * d, p[1] - u[0] * d]; };
/** The point a fraction t along a polyline. */
export const along = (pts: P[], t: number): P => {
  let s = t * pts.slice(1).reduce((a, p, i) => a + dist(pts[i], p), 0);
  for (let i = 1; i < pts.length; i++) { const d = dist(pts[i - 1], pts[i]); if (s <= d) return lerp(pts[i - 1], pts[i], s / d); s -= d; }
  return pts[pts.length - 1];
};
export const mix = (p: number, a: string, b: string) => interpolateColors(p, [0, 1], [a, b]);
/** 1 from frame a to frame b, with short fades. */
export const span = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
/** 0 → 1 → 0 bump of `d` frames from t. */
export const pulse = (f: number, t: number, d = 24) => (f <= t || f >= t + d ? 0 : Math.sin((Math.PI * (f - t)) / d));

export const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => <Stage>{children}</Stage>;
export const T: React.FC<{ x?: number; y?: number; at?: P; s?: number; c?: string; o?: number; halo?: string; children: React.ReactNode }> = ({ x = 0, y = 0, at, s = 50, c = C.ink, o = 1, halo = C.bg, children }) =>
  o <= 0 ? null : (
    <text x={at ? at[0] : x} y={at ? at[1] : y} fontSize={s} fontWeight={900} fill={c} opacity={o} textAnchor="middle" dominantBaseline="central" stroke={halo} strokeWidth={halo === 'none' ? 0 : 8} strokeLinejoin="round" style={{ paintOrder: 'stroke' }}>{children}</text>
  );
export const Seg: React.FC<{ a: P; b: P; p?: number; c?: string; w?: number; dash?: boolean; o?: number }> = ({ a, b, p = 1, c = C.ink, w = 5, dash, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <path d={line([a, lerp(a, b, p)])} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '16 13' : undefined} opacity={o} />;
export const Poly: React.FC<{ pts: P[]; c?: string; w?: number; dash?: boolean; o?: number }> = ({ pts, c = C.ink, w = 6, dash, o = 1 }) =>
  o <= 0 ? null : <path d={line(pts)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? '16 13' : undefined} opacity={o} />;
export const Dot: React.FC<{ p: P; o?: number; c?: string; r?: number; ring?: number }> = ({ p, o = 1, c = C.ink, r = 12, ring = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {ring > 0 && <circle cx={p[0]} cy={p[1]} r={r + 26 * ring} fill="none" stroke={c} strokeWidth={6} opacity={0.7 * ring} />}
      <circle cx={p[0]} cy={p[1]} r={r} fill={c} />
    </g>
  );
export const Tick: React.FC<{ a: P; b: P; o?: number; c?: string; n?: number }> = ({ a, b, o = 1, c = PUR, n = 2 }) => {
  const u = unit(a, b);
  const m = mid(a, b);
  return o <= 0 ? null : (
    <g opacity={o}>
      {range(n).map((i) => {
        const [x, y] = [m[0] + u[0] * (i - (n - 1) / 2) * 13, m[1] + u[1] * (i - (n - 1) / 2) * 13];
        return <line key={i} x1={x - u[1] * 15} y1={y + u[0] * 15} x2={x + u[1] * 15} y2={y - u[0] * 15} stroke={c} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};
/** Angle at v between the directions to a and b (the short way). */
export const Wedge: React.FC<{ v: P; a: P; b: P; r: number; c: string; o?: number }> = ({ v, a, b, r, c, o = 1 }) => {
  const [p, q] = [unit(v, a), unit(v, b)];
  return o <= 0 ? null : <path d={`M ${xy(v)} L ${xy([v[0] + r * p[0], v[1] + r * p[1]])} A ${r} ${r} 0 0 ${p[0] * q[1] - p[1] * q[0] > 0 ? 1 : 0} ${xy([v[0] + r * q[0], v[1] + r * q[1]])} Z`} fill={c} opacity={o} />;
};
/** Arc from a to b that bulges `h` px up (or down, h < 0), drawn with p; arrow heads at both ends when `two`. */
export const Arc: React.FC<{ a: P; b: P; h: number; p?: number; c?: string; w?: number; o?: number; two?: boolean }> = ({ a, b, h, p = 1, c = PUR, w = 6, o = 1, two }) => {
  if (p <= 0 || o <= 0) return null;
  const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2 * h];
  const head = (e: P) => { const u = unit(m, e); const q = (s: number): P => [e[0] - 22 * u[0] + s * 13 * u[1], e[1] - 22 * u[1] - s * 13 * u[0]]; return <path d={`${line([q(1), e, q(-1)])}`} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />; };
  return (
    <g opacity={o}>
      <path d={`M ${xy(a)} Q ${xy(m)} ${xy(b)}`} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} />
      {two && p >= 1 && <>{head(a)}{head(b)}</>}
    </g>
  );
};
export const Pill: React.FC<{ x: number; y: number; w?: number; t: React.ReactNode; color: string; o?: number; size?: number; solid?: boolean; k?: number }> = ({ x, y, w, t, color, o = 1, size = 50, solid = true, k = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', opacity: o, transform: `scale(${k})`, background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '0 28px', fontSize: size, fontWeight: 900, lineHeight: 1.3 }}>{t}</div>
  );

/** The signature motion: children turn over the vertical line x = `at` (or the horizontal line y = `at`); p = 1 is the exact mirror image. */
export const Flip: React.FC<{ at: number; p: number; axis?: 'x' | 'y'; children: React.ReactNode }> = ({ at, p, axis = 'x', children }) => {
  const c = Math.cos(Math.PI * p);
  return <g transform={axis === 'x' ? `translate(${at} 0) scale(${c} 1) translate(${-at} 0)` : `translate(0 ${at}) scale(1 ${c}) translate(0 ${-at})`}>{children}</g>;
};
export const Mirror: React.FC<{ x?: number; y0?: number; y1?: number; t: number; o?: number; glow?: number }> = ({ x = 960, y0 = 300, y1 = 640, t, o = 1, glow = 0 }) => {
  const p = ease(useCurrentFrame(), t, 22);
  return <><Seg a={[x, y0]} b={[x, y1]} p={p} c={PUR} w={26} o={0.35 * glow * o} /><Seg a={[x, y0]} b={[x, y1]} p={p} c={PUR} dash o={o} /></>;
};
export const HandMirror: React.FC<{ x: number; y: number; k?: number; shine: number }> = ({ x, y, k = 1, shine }) => (
  <g transform={`translate(${x} ${y}) rotate(14) scale(${k})`}>
    <rect x={-13} y={92} width={26} height={90} rx={13} fill={PUR} />
    <ellipse rx={82} ry={98} fill={PUR} />
    <ellipse rx={66} ry={82} fill={PUR_T} />
    <g transform={`translate(${-50 + 100 * shine} 0) rotate(25)`} opacity={Math.sin(Math.PI * shine)}><rect x={-12} y={-58} width={24} height={116} fill="#fff" /></g>
  </g>
);

// ================= the crossing-out game
export type Who = 'you' | 'friend';
const COL = { you: YOU, friend: FRI };
const TINT = { you: '#c9f1e1', friend: '#fde6bf' };
/** Centres and size of a row of n squares; ten = 276 + 152k at 140 px, eleven = 300 + 132k at 120 px (brief.md). */
export const row = (n: number) => {
  const d = n === 11 ? 132 : Math.min(152, 1520 / n);
  return { x: (k: number) => 960 + (k - (n + 1) / 2) * d, s: n === 11 ? 120 : d * (140 / 152) };
};
export type Move = { s: number[]; who: Who; t: number; copy?: boolean };
/** The moves of a game in figures.json with their frames; the players alternate. `copy` marks a move that unfolds over the middle. */
export const play = (g: { n: number; first: string; moves: number[][] }, ts: number[], copies: number[] = []): Move[] =>
  ts.map((t, i) => ({ s: g.moves[i], who: (i % 2 === 0) === (g.first === 'you') ? 'you' : 'friend', t, copy: copies.includes(i) }));

const Cross: React.FC<{ n: number; y: number; sq: number[]; p?: number; c: string; tint: string }> = ({ n, y, sq, p = 1, c, tint }) => {
  const { x, s } = row(n);
  const [a, b] = [x(Math.min(...sq)) - s / 2, x(Math.max(...sq)) + s / 2];
  const q = s * 0.27;
  const w = Math.max(5, s / 11);
  return p <= 0 ? null : (
    <>
      <rect x={a} y={y - s / 2} width={b - a} height={s} rx={s / 8} fill={tint} stroke={c} strokeWidth={w / 2} opacity={Math.min(1, 3 * p)} />
      {sq.map((k) => (
        <g key={k} stroke={c} strokeWidth={w} strokeLinecap="round">
          <Seg a={[x(k) - q, y - q]} b={[x(k) + q, y + q]} p={Math.min(1, 2 * p)} c={c} w={w} />
          <Seg a={[x(k) + q, y - q]} b={[x(k) - q, y + q]} p={Math.max(0, 2 * p - 1)} c={c} w={w} />
        </g>
      ))}
    </>
  );
};
export const Squares: React.FC<{ n?: number; y?: number; moves?: Move[]; nums?: number; o?: number; hl?: (k: number) => number; quiet?: boolean }> = ({ n = 10, y = 500, moves = [], nums = 1, o = 1, hl, quiet }) => {
  const f = useCurrentFrame();
  const { x, s } = row(n);
  return o <= 0 ? null : (
    <g opacity={o}>
      {range(n).map((i) => (
        <g key={i}>
          <rect x={x(i + 1) - s / 2} y={y - s / 2} width={s} height={s} rx={s / 8} fill={hl ? mix(hl(i + 1), '#ffffff', '#d9d1ff') : C.card} stroke={C.ink} strokeWidth={Math.max(3, s / 28)} />
          <T x={x(i + 1)} y={y + s / 2 + 32} s={40} c={C.muted} o={nums}>{i + 1}</T>
        </g>
      ))}
      {moves.map((m, i) => {
        if (f < m.t) return null;
        if (!m.copy) return <g key={i}><Cross n={n} y={y} sq={m.s} p={ease(f, m.t, 12)} c={COL[m.who]} tint={TINT[m.who]} />{!quiet && <Snap at={m.t + 6} />}</g>;
        const p = ease(f, m.t, 25);
        return (
          <g key={i}>
            <g transform={`translate(0 ${-70 * Math.sin(Math.PI * p)})`}><Flip at={960} p={p}><Cross n={n} y={y} sq={m.s.map((k) => n + 1 - k)} c={mix(p, FRI, YOU)} tint={mix(p, TINT.friend, TINT.you)} /></Flip></g>
            {!quiet && <Snap at={m.t + 23} />}
          </g>
        );
      })}
    </g>
  );
};
/** "you" and "friend" tags; `on` = whose turn it is, `stuck` = the friend has no move. */
export const Tags: React.FC<{ y?: number; on?: Who; o?: number; stuck?: number }> = ({ y = 180, on, o = 1, stuck = 0 }) => (
  <div style={{ opacity: o }}>
    <Pill x={610} y={y} w={300} t="you" color={DKG} size={54} solid={on === 'you'} k={on === 'you' ? 1.08 : 1} />
    <Pill x={1010} y={y} w={300} t={stuck > 0.5 ? 'stuck' : 'friend'} color={DKO} size={54} solid={on === 'friend'} k={on === 'friend' ? 1.08 : 1} />
  </div>
);

// ================= cards
export const CX = (k: number) => 180 + 120 * k;
export const reds = (r: string) => [...r].flatMap((c, i) => (c === 'R' ? [i] : []));
/** The five gaps of a card row: first and last card index (from > to = empty gap, between two reds). */
export const gaps = (r: string) => { const e = [-1, ...reds(r), r.length]; return range(5).map((i) => ({ from: e[i] + 1, to: e[i + 1] - 1, n: e[i + 1] - e[i] - 1, x: (CX(e[i] + 1) + CX(e[i + 1] - 1)) / 2 })); };
/** `up`: 0 = face down, 1 = face up. */
export const Card: React.FC<{ x: number; y: number; c: string; up?: number; k?: number; o?: number; ring?: number; rc?: string }> = ({ x, y, c, up = 1, k = 1, o = 1, ring = 0, rc = PUR }) => {
  const face = up > 0.5;
  const col = c === 'R' ? REDC : BLU;
  return o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k * Math.max(0.03, Math.abs(1 - 2 * up))} ${k})`} opacity={o}>
      {ring > 0 && <rect x={-61} y={-82} width={122} height={164} rx={20} fill="none" stroke={rc} strokeWidth={9} opacity={ring} />}
      <rect x={-52} y={-73} width={104} height={146} rx={14} fill={face ? col : '#5b6478'} stroke="#fff" strokeWidth={5} />
      {face ? <text fontSize={72} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{c}</text> : <path d="M 0 -42 L 26 0 L 0 42 L -26 0 Z" fill="none" stroke="#a9b0c0" strokeWidth={6} />}
    </g>
  );
};
/** Bracket under a gap (a small one under an empty gap). */
export const Bracket: React.FC<{ g: { from: number; to: number; x: number; n: number }; y?: number; p?: number; c?: string; w?: number }> = ({ g, y = 572, p = 1, c = PUR, w = 7 }) => {
  const h = (g.n ? g.n * 60 - 8 : 24) * p;
  return p <= 0 ? null : <path d={`M ${g.x - h} ${y} v 20 H ${g.x + h} v -20`} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
};

// ================= the gym: left wall x = 0, bottom wall y = 0. Everything but R and F is computed.
const g0 = FIG.gym;
export const gm = map(g0.o[0], g0.o[1], g0.k);
export const R = g0.R as P;
export const F = g0.F as P;
export const flipX = (p: P): P => [-p[0], p[1]];
export const flipY = (p: P): P => [p[0], -p[1]];
export const MR = flipX(R);
export const MF = flipY(F);
const cut = (t: number): P => lerp(MR, MF, t);
export const U = cut((0 - MR[0]) / (MF[0] - MR[0])); // the straight line meets the left wall
export const V = cut(MR[1] / (MR[1] - MF[1])); // … and the bottom wall
const folded = dist(R, U) + dist(U, V) + dist(V, F);
if (Math.abs(folded - dist(MR, MF)) > 1e-9 || dist(U, g0.U as P) + dist(V, g0.V as P) > 1e-9) throw new Error('gym: folded path is not the straight one');
export const [sR, sF, sMR, sMF, sU, sV, sO] = [R, F, MR, MF, U, V, [0, 0] as P].map(gm);
/** The touch points of a run that is not the best one, swinging with the frame. */
export const trial = (f: number): [P, P] => [[0, g0.trial[0][1] + g0.swing[0] * Math.sin(f / 13)], [g0.trial[1][0] + g0.swing[1] * Math.sin(f / 17), 0]];

export const Ruby: React.FC<{ p: P; o?: number; k?: number; ghost?: boolean }> = ({ p, o = 1, k = 1, ghost }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${k})`} opacity={o * (ghost ? 0.45 : 1)}>
      <ellipse cx={34} cy={-14} rx={15} ry={22} fill="#7a4a2b" transform="rotate(-30 34 -14)" />
      <circle r={32} fill="#7a4a2b" />
      <circle cy={5} r={25} fill="#f6cfa8" />
      <circle cx={-9} cy={3} r={3.6} fill={C.ink} /><circle cx={9} cy={3} r={3.6} fill={C.ink} />
      <path d="M -8 14 Q 0 21 8 14" fill="none" stroke={C.ink} strokeWidth={3.5} strokeLinecap="round" />
      {ghost && <circle r={36} fill="none" stroke={PUR} strokeWidth={5} strokeDasharray="10 8" />}
    </g>
  );
export const Flag: React.FC<{ p: P; o?: number; ghost?: boolean }> = ({ p, o = 1, ghost }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o * (ghost ? 0.45 : 1)}>
      <path d="M 0 -66 L 48 -48 L 0 -30 Z" fill={REDC} stroke={ghost ? PUR : REDC} strokeWidth={4} strokeLinejoin="round" strokeDasharray={ghost ? '10 8' : undefined} />
      <path d="M 0 0 V -66" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <circle r={9} fill={C.ink} />
    </g>
  );
export const Gym: React.FC<{ l?: number; b?: number; ext?: number; o?: number }> = ({ l = 0, b = 0, ext = 0, o = 1 }) => (
  <g opacity={o}>
    <rect x={460} y={180} width={620} height={330} fill="#fbf1df" />
    <Seg a={sO} b={[460, 840]} c={C.muted} w={3} dash o={ext} />
    <Seg a={sO} b={[230, 510]} c={C.muted} w={3} dash o={ext} />
    <Seg a={[460, 180]} b={sO} c={mix(l, C.ink, PUR)} w={10 + 6 * l} />
    <Seg a={sO} b={[1080, 510]} c={mix(b, C.ink, PUR)} w={10 + 6 * b} />
  </g>
);

export const Avatar: React.FC<{ x: number; y: number; i: number; k?: number }> = ({ x, y, i, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle r={58} fill={['#5b3a29', '#2f2f3a', '#c98b4b', '#8a4b2a'][i]} />
    <circle cy={9} r={46} fill={['#f6cfa8', '#c98d62', '#fadcc0', '#a8704a'][i]} />
    <circle cx={-16} cy={5} r={6} fill={C.ink} /><circle cx={16} cy={5} r={6} fill={C.ink} />
    <path d="M -14 26 Q 0 38 14 26" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
  </g>
);
