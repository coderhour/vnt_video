import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-perimeter-of-altitude-feet';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `off` frames added, `nth` = which occurrence). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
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

// ---------- geometry (maths coords, y up -> screen px; see verify.py) ----------
type G = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; F: Pt; sides: [string, string, string]; sl: [Pt, Pt, Pt] };
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const dot = (p: Pt, q: Pt) => p[0] * q[0] + p[1] * q[1];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const cen = (...p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const d = sub(b, a);
  return add(a, mul(d, dot(sub(p, a), d) / dot(d, d)));
};
/** p flipped over line ab; t = 0..1 is the fold (1 = mirror image). */
const flipPt = (p: Pt, a: Pt, b: Pt, t: number): Pt => {
  const d = unit(sub(b, a));
  const r = sub(p, a);
  const par = mul(d, dot(r, d));
  return add(a, add(par, mul(sub(r, par), 1 - 2 * t)));
};

/** m = maths coords of A, B, C (y up); screen X = ox + u x, Y = 780 - u y. */
const mk = (m: [Pt, Pt, Pt], u: number, sides: [string, string, string], caT: number, ox = 200, abT = 0.5): G => {
  const s = (p: Pt): Pt => [ox + u * p[0], 780 - u * p[1]];
  const A = s(m[0]), B = s(m[1]), C3 = s(m[2]);
  const D = foot(A, B, C3), E = foot(B, C3, A), F = foot(C3, A, B);
  const out = (p: Pt, q: Pt, t: number, k: number): Pt => {
    const dir = unit(sub(q, p));
    let n: Pt = [-dir[1], dir[0]];
    const mp = lerp(p, q, t);
    if (dot(n, sub(mp, cen(A, B, C3))) < 0) n = mul(n, -1);
    return add(mp, mul(n, k));
  };
  return { A, B, C: C3, D, E, F, sides, sl: [out(A, B, abT, 62), [ox + (C3[0] - ox) * 0.82, 822], out(A, C3, caT, 56)] };
};
const GM = mk([[5, 12], [0, 0], [14, 0]], 40, ['13', '14', '15'], 0.25);
const GV = mk([[5, 12], [0, 0], [21, 0]], 32, ['13', '21', '20'], 0.6, 120, 0.8);

const PURPLE = C.violet; // corner A, side EF
const GREEN = C.primary; // corner B, side FD
const AMB = C.amber; // corner C, side DE
const TEAL = '#14a3b5'; // flipped copy of ABD (D -> P)
const PINK = '#d6409f'; // flipped copy of ADC (D -> Q)
const CORNER = [PURPLE, GREEN, AMB];
const SCALE = [33 / 65, 5 / 13, 3 / 5]; // scale at A, B, C
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const rc = (s: string) => `\\textcolor{#ef4343}{${s}}`;
const Z3: [number, number, number] = [0, 0, 0];
const O3: [number, number, number] = [1, 1, 1];

const PP = flipPt(GM.D, GM.A, GM.B, 1); // P = D flipped over AB
const QQ = flipPt(GM.D, GM.A, GM.C, 1); // Q = D flipped over AC
const MM = mid(PP, QQ);

/** Ghost copy of ABC about vertex k: scale (t1) then flip across the bisector (t2). */
const ghost = (g: G, k: number, t1: number, t2: number): Pt[] => {
  const V = [g.A, g.B, g.C];
  const v = V[k];
  const u = unit(add(unit(sub(V[(k + 1) % 3], v)), unit(sub(V[(k + 2) % 3], v))));
  const n: Pt = [-u[1], u[0]];
  const s = 1 + (SCALE[k] - 1) * t1;
  return V.map((p) => {
    const d = sub(p, v);
    return add(v, add(mul(u, dot(d, u) * s), mul(n, dot(d, n) * s * (1 - 2 * t2))));
  });
};

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Tri: React.FC<{ pts: Pt[]; fill: string; o: number; stroke?: string; sw?: number; dash?: string; so?: number }> = ({ pts, fill, o, stroke, sw = 6, dash, so }) =>
  o <= 0 && !so ? null : (
    <path d={`M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`} fill={fill} fillOpacity={o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} strokeOpacity={so ?? Math.min(1, o * 2.5)} />
  );

const RightMark: React.FC<{ at: Pt; a: Pt; b: Pt; o: number; s?: number; color?: string }> = ({ at: t, a, b, o, s = 24, color = C.ink }) => {
  if (o <= 0) return null;
  const d1 = unit(sub(a, t)), d2 = unit(sub(b, t));
  const p1 = add(t, mul(d1, s)), p3 = add(t, mul(d2, s)), p2 = add(p1, mul(d2, s));
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number; w?: number }> = ({ v, a, b, r, color, o, w = 7 }) => {
  if (o <= 0) return null;
  const p = add(v, mul(unit(sub(a, v)), r)), q = add(v, mul(unit(sub(b, v)), r));
  const cross = sub(a, v)[0] * sub(b, v)[1] - sub(a, v)[1] * sub(b, v)[0];
  return <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};

const Tag: React.FC<{ p: Pt; text: string; color: string; o: number; size?: number }> = ({ p, text, color, o, size = 48 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={p[0] - text.length * size * 0.31 - 22} y={p[1] - size * 0.8} width={text.length * size * 0.62 + 44} height={size * 1.6} rx={size * 0.8} fill={color} />
      <text x={p[0]} y={p[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );

/** n equal tick marks across the middle of segment ab. */
const Ticks: React.FC<{ a: Pt; b: Pt; n: number; color: string; o: number }> = ({ a, b, n, color, o }) => {
  if (o <= 0) return null;
  const d = unit(sub(b, a));
  const nrm: Pt = [-d[1], d[0]];
  const m = mid(a, b);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const c = add(m, mul(d, (i - (n - 1) / 2) * 16));
        return <Seg key={i} a={add(c, mul(nrm, 18))} b={add(c, mul(nrm, -18))} color={color} w={7} o={o} />;
      })}
    </>
  );
};

/** The perimeter of DEF, drawn bold. p = draw progress (D -> E -> F -> D); sides = colour each side; hi = extra width per side (EF, FD, DE). */
const Outline: React.FC<{ g?: G; p?: number; w?: number; color?: string; sides?: boolean; hi?: [number, number, number]; o?: number }> = ({ g = GM, p = 1, w = 12, color = C.ink, sides = false, hi = Z3, o = 1 }) => {
  const segs: [Pt, Pt, string][] = [[g.E, g.F, PURPLE], [g.F, g.D, GREEN], [g.D, g.E, AMB]];
  return (
    <>
      {[2, 0, 1].map((k, j) => {
        const q = Math.max(0, Math.min(1, p * 3 - j));
        const [a, b, col] = segs[k];
        return <Seg key={k} a={a} b={lerp(a, b, q)} color={sides ? col : color} w={w * (1 + 0.7 * hi[k])} o={q > 0 ? o : 0} />;
      })}
    </>
  );
};

/** The three sides of ABC that pair with EF, FD, DE: BC, CA, AB. */
const Across: React.FC<{ g?: G; o?: [number, number, number]; hi?: [number, number, number] }> = ({ g = GM, o = Z3, hi = Z3 }) => {
  const segs: [Pt, Pt, string][] = [[g.B, g.C, PURPLE], [g.C, g.A, GREEN], [g.A, g.B, AMB]];
  return <>{segs.map(([a, b, col], k) => <Seg key={k} a={a} b={b} color={col} w={14 + 8 * hi[k]} o={o[k]} />)}</>;
};

type FigP = {
  g?: G; tri?: number; corners?: [number, number, number];
  hs?: [number, number, number]; hl?: [number, number, number]; hdim?: number; feet?: [number, number, number]; fl?: [number, number, number];
  letters?: number; unfolded?: boolean; sides?: [number, number, number]; sideSize?: number; children?: React.ReactNode;
};
const HC = [0, 1, 2];

/** The main figure. Layers: outline, corners, heights, feet, letters, side labels, children. */
const Fig: React.FC<FigP> = ({ g = GM, tri = 1, corners = Z3, hs = Z3, hl = Z3, hdim = 0.6, feet = Z3, fl, letters = 1, unfolded = false, sides = Z3, sideSize = 52, children }) => {
  const { A, B, C: Cc, D, E, F } = g;
  const V = [A, B, Cc];
  const S = [D, E, F];
  const fo = fl ?? feet;
  const cornerPts: Pt[][] = [[A, F, E], [B, D, F], [Cc, E, D]];
  const markDir: [Pt, Pt][] = [[Cc, A], [Cc, B], [A, Cc]];
  return (
    <>
      <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} />
      {cornerPts.map((t, i) => <Tri key={i} pts={t} fill={CORNER[i]} o={0.4 * corners[i]} stroke={CORNER[i]} />)}
      {HC.map((j) => <Seg key={j} a={V[j]} b={lerp(V[j], S[j], hs[j])} color={hl[j] > 0 ? C.red : C.ink} w={6 + 6 * hl[j]} o={hs[j] > 0 ? hdim + (1 - hdim) * hl[j] : 0} dash={hl[j] > 0 ? undefined : '14 10'} />)}
      {HC.map((j) => <RightMark key={j} at={S[j]} a={markDir[j][0]} b={markDir[j][1]} o={Math.min(feet[j], hs[j] >= 1 ? 1 : 0)} />)}
      {HC.map((j) => <Dot key={j} p={S[j]} o={feet[j]} />)}
      <Lbl p={off(A, 0, -50)} text="A" o={letters} />
      <Lbl p={off(B, -52, 28)} text="B" o={letters} />
      <Lbl p={off(Cc, 52, 18)} text="C" o={letters} />
      <Lbl p={off(D, 0, 42)} text="D" o={fo[0]} />
      {/* unfolded: E and F step off the line P-Q */}
      <Lbl p={unfolded ? off(E, 18, -52) : off(E, 48, -8)} text="E" o={fo[1]} />
      <Lbl p={unfolded ? off(F, -76, 65) : off(F, -48, 0)} text="F" o={fo[2]} />
      {[0, 1, 2].map((j) => <Lbl key={j} p={g.sl[j]} text={g.sides[j]} size={sideSize} o={sides[j]} />)}
      {children}
    </>
  );
};

/** Ghost ABC about corner k. t1 = scale, t2 = flip, o = opacity. */
const Ghost: React.FC<{ g?: G; k: number; t1: number; t2: number; o: number }> = ({ g = GM, k, t1, t2, o }) => {
  if (o <= 0) return null;
  const P = ghost(g, k, t1, t2);
  return (
    <g opacity={o}>
      <Tri pts={P} fill={CORNER[k]} o={0.25} stroke={CORNER[k]} sw={7} dash="16 9" so={1} />
      {[0, 1, 2].filter((j) => j !== k).map((j) => (
        <text key={j} x={P[j][0]} y={P[j][1]} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} opacity={Math.max(0, 1 - 1.5 * t1)} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke="#fff" strokeWidth={7}>
          {'ABC'[j]}
        </text>
      ))}
    </g>
  );
};

/** Run a copy animation in frame window [a, b]: scale over the first 45 %, flip over the last 45 %. Ghost fades after landing unless `keep`. */
const Copy: React.FC<{ g?: G; k: number; a: number; b: number; f: number; keep?: boolean }> = ({ g = GM, k, a, b, f, keep }) => {
  const d = b - a;
  const t1 = ease(f, a, d * 0.45);
  const t2 = ease(f, a + d * 0.55, d * 0.45);
  const o = f < a ? 0 : keep ? 1 : 1 - ease(f, b + 6, 14);
  return <Ghost g={g} k={k} t1={t1} t2={t2} o={o} />;
};

/** Triangle (a, b, p) with p folded over line ab; end state is the mirror image. */
const FlipTri: React.FC<{ a: Pt; b: Pt; p: Pt; t: number; color: string; o?: number }> = ({ a, b, p, t, color, o = 1 }) =>
  t <= 0 || o <= 0 ? null : <Tri pts={[a, b, flipPt(p, a, b, t)]} fill={color} o={0.18 * o} stroke={color} sw={7} dash="16 9" so={o} />;

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 920, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** One equation made of parts on one baseline; each part fades in at its own frame (a result shows only when it is said). Strings are KaTeX. */
const EqS: React.FC<{ y: number; parts: Part[]; x?: number; size?: number; color?: string; lastColor?: string; out?: number }> = ({ y, parts, x = 920, size = 56, color = C.ink, lastColor, out = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= out + 10) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', opacity: 1 - ease(f, out, 10) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', marginLeft: i ? 10 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={t} size={size} color={col} />
          </span>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 900, y, w = 980, start, out, border, children, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode }> = ({ x, y, start, color, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}>
      <div style={{ display: 'inline-block', background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900 }}>{children}</div>
    </div>
  );
};

const T = (s: string, size = 52) => <Tex tex={s} size={size} />;
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

const CHOICES = ['\\dfrac{336}{65}', '\\dfrac{672}{65}', '\\dfrac{1344}{65}', '\\dfrac{2688}{65}', '\\dfrac{5376}{65}'];
/** Answer choices in one row. hi = the right one (green from `hs`); marks = wrong ones struck out in red at [index, frame]. */
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; hs?: number; marks?: [number, number][]; x?: number }> = ({ y, start, hi, hs = 0, marks = [], x = 900 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8 }}>
      {CHOICES.map((c, i) => {
        const ok = i === hi ? ease(f, hs, 10) : 0;
        const bad = ease(f, marks.find((m) => m[0] === i)?.[1] ?? INF, 10);
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), position: 'relative', background: ok > 0 ? C.green : bad > 0 ? C.red : C.card, color: ok > 0 || bad > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 10px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <span style={{ opacity: 0.75, fontSize: 48, marginRight: 6 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} />
            {bad > 0 && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 7, marginTop: -3, background: '#fff', borderRadius: 4, transform: `rotate(-8deg) scaleX(${bad})` }} />}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = (
  <>Triangle {T('ABC', 48)} has {T('AB=13', 48)}, {T('BC=14', 48)} and {T('CA=15', 48)}. The feet of its three altitudes are joined to form a triangle. What is the perimeter of that triangle?</>
);
const QCard: React.FC<{ start?: number }> = ({ start = 0 }) => <Card y={125} start={start}>{QTEXT}</Card>;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cs: [number, number, number] = [ease(f, wf(scene, 0, 'cut'), 12), ease(f, wf(scene, 0, 'these'), 12), ease(f, wf(scene, 0, 'corners'), 12)];
  const flipped = wf(scene, 1, 'flipped');
  const r = (j: number) => ease(f, [flipped, wf(scene, 1, 'but'), wf(scene, 1, 'true')][j], 12);
  const cp: Pt[][] = [[GM.A, GM.F, GM.E], [GM.B, GM.D, GM.F], [GM.C, GM.E, GM.D]];
  const fit = (pts: Pt[], cx: number, cy: number, w: number): Pt[] => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const k = w / (Math.max(...xs) - Math.min(...xs));
    const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
    return pts.map((p): Pt => [cx + (p[0] - mx) * k, cy + (p[1] - my) * k]);
  };
  return (
    <>
      <Stage>
        <Fig corners={cs} hs={O3} feet={O3}>
          <Outline sides />
          <Copy k={1} a={wf(scene, 0, 'tiny')} b={flipped + 14} f={f} keep />
        </Fig>
      </Stage>
      {[0, 1, 2].map((j) => (
        <svg key={j} viewBox="0 0 1000 200" style={{ position: 'absolute', left: 920, top: 130 + j * 230, width: 900, height: 180, opacity: r(j) }}>
          <Tri pts={fit([GM.A, GM.B, GM.C], 150, 100, 230)} fill={C.card} o={1} stroke={C.ink} sw={6} />
          <text x={380} y={100} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.muted} dominantBaseline="central">shrink + flip</text>
          <text x={690} y={100} fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={C.muted} dominantBaseline="central" textAnchor="middle">=</text>
          <Tri pts={fit(cp[j], 850, 100, 190)} fill={CORNER[j]} o={0.4} stroke={CORNER[j]} sw={6} />
        </svg>
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sd: [number, number, number] = [ease(f, wf(scene, 0, 'thirteen', 0, -6), 10), ease(f, wf(scene, 0, 'fourteen', 0, -6), 10), ease(f, wf(scene, 0, 'fifteen', 0, -6), 10)];
  const ft: [number, number, number] = [ease(f, wf(scene, 1, 'feet'), 12), ease(f, wf(scene, 1, 'three'), 12), ease(f, wf(scene, 1, 'altitudes'), 12)];
  const op = ease(f, wf(scene, 1, 'joined'), 30);
  const q = wf(scene, 2, 'perimeter');
  const gl = pulse(f, q, c(2, 0.95));
  return (
    <>
      <QCard start={-30} />
      <ChoiceRow y={470} start={-40} />
      <Chip x={920} y={700} start={q} color={C.red}>perimeter = ?</Chip>
      <Stage>
        <Fig tri={ease(f, 4, 24)} sides={sd} hs={ft} feet={ft} fl={Z3}>
          <Outline p={op} w={12 + 6 * gl} />
          <Lbl p={cen(GM.D, GM.E, GM.F)} text="?" color={C.red} size={90} o={ease(f, q, 12)} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const d = pulse(f, wf(scene, 0, 'foot'), wf(scene, 0, 'at a right angle'));
  const [dd, ee, ff] = [wf(scene, 1, 'd'), wf(scene, 1, 'e'), wf(scene, 1, 'f')];
  const [s0, , s2, s3, s4, s5, s6, s7] = sq(scene, 1, 'd e plus e f plus f d', 'want');
  const hi: [number, number, number] = [pulse(f, s3, s5), pulse(f, s6, s7 + 20), pulse(f, s0, s2)];
  return (
    <>
      <QCard />
      <ChoiceRow y={470} start={4} />
      <Card y={650} start={c(0, 0.3)} out={c(1, 0)}>
        <div><b>altitude</b> = height</div>
        <div><b style={{ color: C.red }}>foot</b> = lands at a right angle</div>
      </Card>
      <EqS y={670} parts={[
        ['DE', s0], ['+', s2], ['EF', s4], ['+', s5], ['FD', s7], ['=?', s7 + 14],
      ]} />
      <Stage>
        <Fig hs={O3} sides={O3} feet={[1, ease(f, ee, 10), ease(f, ff, 10)]} fl={[ease(f, dd, 10), ease(f, ee, 10), ease(f, ff, 10)]}>
          {d > 0 && <circle cx={GM.D[0]} cy={GM.D[1]} r={34 + 14 * d} fill="none" stroke={C.red} strokeWidth={7} opacity={d} />}
          <RightMark at={GM.D} a={GM.A} b={GM.C} o={d} s={24 + 14 * d} color={C.red} />
          <Outline p={ease(f, wf(scene, 1, 'e'), 20)} sides hi={hi} />
        </Fig>
      </Stage>
    </>
  );
};

const makePause = (g: G, q: React.ReactNode, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card y={125} start={0}>{q}</Card>
      {choices && <ChoiceRow y={470} start={4} />}
      <div style={{ position: 'absolute', left: 920, top: 640, fontSize: 60, fontWeight: 900, ...fadeUp(f, 6) }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></div>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.55)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={2800} y={1366} tick={TICK} label="" />
      </div>
      <Stage>
        <Fig g={g} hs={O3} feet={O3} sides={O3}>
          <Outline g={g} />
          <Lbl p={cen(g.D, g.E, g.F)} text="?" color={C.red} size={choices ? 90 : 70} o={1} />
        </Fig>
      </Stage>
    </>
  );
};

const SolD: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D } = GM;
  const hD = ease(f, wf(scene, 0, 'height'), 16);
  const tint = ease(f, wf(scene, 0, 'two right'), 14);
  const lab = ease(f, wf(scene, 3, 'five'), 10);
  const lab2 = ease(f, wf(scene, 3, 'nine'), 10);
  const [b1, d1, e1] = [wf(scene, 2, 'b d'), wf(scene, 2, 'thirteen'), wf(scene, 2, 'minus fifty six')];
  return (
    <>
      <Eq y={100} start={wf(scene, 1, 'bottom')} tex={'BD^2=13^2-h^2'} />
      <Eq y={180} start={wf(scene, 1, 'minus the height')} tex={'DC^2=15^2-h^2'} />
      <EqS y={265} parts={[['BD^2-DC^2', b1], ['=13^2-15^2', d1], ['=-56', e1]]} />
      <Eq y={350} start={at(scene, 3, 0)} tex={'(DC-BD)(DC+BD)=56'} />
      <Eq y={435} start={wf(scene, 3, 'fourteen')} tex={'BD+DC=14'} />
      <EqS y={520} parts={[['DC-BD=\\dfrac{56}{14}', wf(scene, 3, 'd c minus')], ['=4', wf(scene, 3, 'four')]]} />
      <EqS y={700} color={C.green} parts={[['BD=5', wf(scene, 3, 'five')], [',\\ DC=9', wf(scene, 3, 'nine')]]} />
      <Stage>
        <Fig hs={[hD, 0, 0]} hl={[hD, 0, 0]} feet={[ease(f, wf(scene, 0, 'd', 0, 0, 0), 10), 0, 0]} sides={O3}>
          <Tri pts={[A, B, D]} fill={C.blue} o={0.2 * tint} />
          <Tri pts={[A, D, Cc]} fill={C.red} o={0.14 * tint} />
          <Lbl p={off(A, 34, 120)} text="h" color={C.red} o={ease(f, wf(scene, 0, 'height'), 10)} />
          <Lbl p={off(mid(B, D), 0, -34)} text="5" color={C.green} o={lab} size={56} />
          <Lbl p={off(mid(D, Cc), 0, -34)} text="9" color={C.green} o={lab2} size={56} />
        </Fig>
      </Stage>
    </>
  );
};

const SolB: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, F } = GM;
  const tri2 = ease(f, wf(scene, 0, 'right triangles'), 14) * (1 - ease(f, at(scene, 2, 0), 12));
  const arc = ease(f, wf(scene, 0, 'share'), 12) * (1 - ease(f, at(scene, 2, 0), 12));
  const cn = ease(f, wf(scene, 2, 'flipped', 0, 14), 10);
  const [p1, p2, p3] = [wf(scene, 1, 'b d over'), wf(scene, 1, 'equals'), wf(scene, 1, 'five')];
  const shrunk = wf(scene, 2, 'shrunk');
  return (
    <>
      <EqS y={190} parts={[['\\dfrac{BD}{BA}', p1], ['=\\dfrac{BF}{BC}', p2], ['=\\dfrac{5}{13}', p3]]} />
      <Chip x={920} y={420} start={wf(scene, 2, 'five over thirteen')} color={GREEN}>scale at B: 5/13</Chip>
      <Stage>
        <Fig hs={O3} hdim={0.35} feet={O3} sides={O3} corners={[0, cn, 0]}>
          <Tri pts={[A, B, D]} fill={C.blue} o={0.2 * tri2} stroke={C.blue} sw={7} />
          <Tri pts={[Cc, B, F]} fill={C.red} o={0.16 * tri2} stroke={C.red} sw={7} />
          <Arc v={B} a={A} b={Cc} r={60} color={C.ink} o={arc} />
          <Copy k={1} a={shrunk} b={wf(scene, 2, 'flipped', 0, 14)} f={f} keep />
        </Fig>
      </Stage>
    </>
  );
};

const SolAC: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, Cc, D } = { A: GM.A, Cc: GM.C, D: GM.D };
  const cEnd = wf(scene, 0, 'three over five', 2, 12);
  const tc = ease(f, wf(scene, 0, 'c d over'), 12) * (1 - ease(f, wf(scene, 0, 'nine', 0, 0), 10));
  const cC = ease(f, cEnd, 10);
  const aStart = wf(scene, 2, 'the scale at a');
  const cA = ease(f, aStart + 70, 10);
  return (
    <>
      <EqS y={140} parts={[['\\dfrac{CD}{CA}', wf(scene, 0, 'c d over')], ['=\\dfrac{9}{15}', wf(scene, 0, 'nine')], ['=\\dfrac{3}{5}', wf(scene, 0, 'three over five')]]} />
      <EqS y={320} parts={[['EC=14\\cdot\\dfrac{3}{5}', wf(scene, 1, 'e c')], ['=\\dfrac{42}{5}', wf(scene, 1, 'forty two')]]} />
      <EqS y={490} parts={[['AE=15-\\dfrac{42}{5}', wf(scene, 2, 'a e')], ['=\\dfrac{33}{5}', wf(scene, 2, 'thirty three over five')]]} />
      <EqS y={650} color={C.green} parts={[['\\dfrac{AE}{AB}', aStart], ['=\\dfrac{33}{65}', wf(scene, 2, 'thirty three over sixty five')]]} />
      <Stage>
        <Fig hs={O3} hdim={0.35} feet={O3} sides={O3} corners={[cA, 1, cC]}>
          <Tri pts={[Cc, D, A]} fill={AMB} o={0.25 * tc} />
          <Copy k={2} a={wf(scene, 0, 'its scale')} b={cEnd} f={f} />
          <Copy k={0} a={aStart} b={aStart + 70} f={f} />
        </Fig>
      </Stage>
    </>
  );
};

const SolSides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const own = wf(scene, 0, 'one side');
  const across = wf(scene, 0, 'across');
  const pr = (j: number) => ease(f, across + 18 * j, 10);
  const hi: [number, number, number] = [pulse(f, c(1, 0), c(3, 0)), pulse(f, c(3, 0), c(4, 0)), pulse(f, c(4, 0), c(4, 1))];
  const dEF = ease(f, wf(scene, 0, 'one side'), 24);
  return (
    <>
      {[['EF', 'BC', PURPLE], ['FD', 'CA', GREEN], ['DE', 'AB', AMB]].map(([a, b, col], j) => (
        <Eq key={j} y={100 + j * 70} start={across + 18 * j} tex={cl(col, `${a}\\ \\leftrightarrow\\ ${b}`)} />
      ))}
      <EqS y={330} parts={[['EF', wf(scene, 1, 'e f')], ['=14', wf(scene, 1, 'fourteen')], ['\\cdot\\dfrac{33}{65}', wf(scene, 1, 'thirty three')], ['=\\dfrac{462}{65}', wf(scene, 2, 'four hundred')]]} />
      <EqS y={500} parts={[['FD', wf(scene, 3, 'f d')], ['=15', wf(scene, 3, 'fifteen')], ['\\cdot\\dfrac{5}{13}', wf(scene, 3, 'five')], ['=\\dfrac{75}{13}', wf(scene, 3, 'seventy five')]]} />
      <EqS y={670} parts={[['DE', wf(scene, 4, 'd e')], ['=13', wf(scene, 4, 'thirteen')], ['\\cdot\\dfrac{3}{5}', wf(scene, 4, 'three')], ['=\\dfrac{39}{5}', wf(scene, 4, 'thirty nine')]]} />
      <Stage>
        <Fig hs={O3} hdim={0.3} feet={O3} sides={O3} corners={[ease(f, own + 6, 12), ease(f, own + 14, 12), ease(f, own + 22, 12)]}>
          <Outline p={dEF} sides hi={hi} />
          <Across o={[pr(0), pr(1), pr(2)]} hi={hi} />
        </Fig>
      </Stage>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 1);
  const gr = ease(f, end, 12);
  return (
    <>
      <EqS y={120} parts={[['\\dfrac{75}{13}', wf(scene, 0, 'over')], ['=\\dfrac{75\\cdot5}{13\\cdot5}', wf(scene, 0, 'f d')], ['=\\dfrac{375}{65}', wf(scene, 0, 'three hundred')]]} />
      <EqS y={300} parts={[['\\dfrac{39}{5}', wf(scene, 0, 'and')], ['=\\dfrac{39\\cdot13}{5\\cdot13}', wf(scene, 0, 'd e')], ['=\\dfrac{507}{65}', wf(scene, 0, 'five hundred')]]} />
      <EqS y={495} parts={[[`\\dfrac{${cl(PURPLE, '462')}+${cl(GREEN, '375')}+${cl(AMB, '507')}}{65}`, wf(scene, 1, 'add')], ['=\\dfrac{1344}{65}', wf(scene, 1, 'one thousand')]]} lastColor={C.green} />
      <Answer x={1720} y={310} value="C" start={end} chime={CHIME} />
      <Stage>
        <Fig hs={O3} hdim={0.35} feet={O3} sides={O3} corners={O3}>
          <Outline sides w={14} />
          <Outline color={C.green} w={16} o={gr} />
        </Fig>
      </Stage>
    </>
  );
};

/** Everything of the unfolded picture: the two flipped triangles, P and Q. */
const Unfold: React.FC<{ o?: number; t1?: number; t2?: number; labels?: [number, number] }> = ({ o = 1, t1 = 1, t2 = 1, labels = [1, 1] }) => (
  <>
    <FlipTri a={GM.A} b={GM.B} p={GM.D} t={t1} color={TEAL} o={o} />
    <FlipTri a={GM.A} b={GM.C} p={GM.D} t={t2} color={PINK} o={o} />
    <Lbl p={off(PP, 4, 48)} text="P" color={TEAL} o={labels[0] * o} />
    <Lbl p={off(QQ, 0, -50)} text="Q" color={PINK} o={labels[1] * o} />
  </>
);

const Sol2Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E, F } = GM;
  const fl = wf(scene, 1, 'flip');
  const gp = wf(scene, 1, 'get p', 1);
  const gq = wf(scene, 1, 'get q', 1);
  const t1 = ease(f, fl, gp - fl);
  const t2 = ease(f, wf(scene, 1, 'and over'), gq - wf(scene, 1, 'and over') + 6);
  const [fp, eq] = [wf(scene, 2, 'equals'), wf(scene, 2, 'equals', 0, 0, 1)];
  const fd = wf(scene, 2, 'f d');
  const ed = wf(scene, 2, 'e d');
  const pf = wf(scene, 2, 'p to f'), fe = wf(scene, 2, 'f to e'), eqq = wf(scene, 2, 'e to q');
  const lit = (a: number) => ease(f, a, 12);
  return (
    <>
      <EqS y={105} parts={[['DE+EF+FD', wf(scene, 0, 'whole perimeter')], ['=\\text{perimeter}', wf(scene, 0, 'whole perimeter', 1)]]} />
      <Eq y={205} start={gp} tex={cl(TEAL, 'P') + '=D\\text{ flipped over }AB'} />
      <Eq y={290} start={gq} tex={cl(PINK, 'Q') + '=D\\text{ flipped over }AC'} />
      <EqS y={480} parts={[['FP', wf(scene, 2, 'f p')], ['=FD', fd]]} />
      <EqS y={590} parts={[['EQ', wf(scene, 2, 'e q')], ['=ED', ed]]} />
      <EqS y={720} parts={[['PF', pf], ['{}+FE', fe], ['{}+EQ', eqq], ['=\\text{perimeter}', wf(scene, 2, 'whole')]]} lastColor={C.blue} />
      <Stage>
        <Fig unfolded feet={O3} sides={O3}>
          <Outline sides w={14} />
          <Unfold t1={t1} t2={t2} labels={[ease(f, gp, 8), ease(f, gq, 8)]} />
          <Seg a={PP} b={F} color={TEAL} w={8} o={ease(f, fp, 8)} />
          <Seg a={E} b={QQ} color={PINK} w={8} o={ease(f, eq, 8)} />
          <Ticks a={PP} b={F} n={1} color={TEAL} o={ease(f, fp, 8)} />
          <Ticks a={F} b={D} n={1} color={GREEN} o={ease(f, fd, 8)} />
          <Ticks a={E} b={QQ} n={2} color={PINK} o={ease(f, eq, 8)} />
          <Ticks a={D} b={E} n={2} color={AMB} o={ease(f, ed, 8)} />
          <Seg a={PP} b={lerp(PP, F, lit(pf))} color={C.blue} w={13} o={lit(pf)} />
          <Seg a={F} b={lerp(F, E, lit(fe))} color={C.blue} w={13} o={lit(fe)} />
          <Seg a={E} b={lerp(E, QQ, lit(eqq))} color={C.blue} w={13} o={lit(eqq)} />
        </Fig>
      </Stage>
    </>
  );
};

const Sol2Straight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E, F } = GM;
  const c = (i: number, t = 0) => at(scene, i, t);
  const afe = ease(f, wf(scene, 0, 'a f e'), 12);
  const bfd = ease(f, wf(scene, 0, 'b f d'), 12);
  const tagC = ease(f, wf(scene, 0, 'match angle c'), 10);
  const bfp = ease(f, wf(scene, 1, 'b f p'), 12);
  const line1 = pulse(f, wf(scene, 1, 'a f b'), wf(scene, 1, 'so p'));
  const aef = ease(f, wf(scene, 2, 'at e'), 12);
  const ruler = ease(f, wf(scene, 2, 'p q'), 30);
  const tagB = ease(f, wf(scene, 2, 'angle at b', 2), 10);
  const out2 = c(2, 0);
  return (
    <>
      <EqS y={130} out={out2} parts={[['\\angle AFE', wf(scene, 0, 'a f e')], ['=\\angle BFD', wf(scene, 0, 'b f d')], ['=\\angle C', wf(scene, 0, 'match angle c')]]} />
      <EqS y={290} out={out2} parts={[['\\angle BFP', wf(scene, 1, 'b f p')], ['=\\angle BFD', wf(scene, 1, 'match')]]} />
      <EqS y={440} out={out2} parts={[['\\angle AFE=\\angle BFP', wf(scene, 1, 'a f b')]]} />
      <EqS y={570} out={out2} parts={[['\\Rightarrow\\ P,F,E\\text{ in a line}', wf(scene, 1, 'so p')]]} lastColor={C.green} />
      <EqS y={130} parts={[['\\angle AEF', wf(scene, 2, 'at e')], ['=\\angle CEQ', wf(scene, 2, 'angle at b')], ['=\\angle B', wf(scene, 2, 'angle at b', 2)]]} />
      <EqS y={290} color={C.green} parts={[['PQ', wf(scene, 2, 'p q')], ['\\text{ is one straight line}', wf(scene, 2, 'straight')]]} />
      <Stage>
        <Fig unfolded feet={O3} sides={O3}>
          <Outline sides w={14} />
          <Unfold o={0.5} />
          <Arc v={F} a={A} b={E} r={64} color={AMB} o={afe} />
          <Arc v={F} a={B} b={D} r={64} color={AMB} o={bfd} />
          <Arc v={F} a={B} b={PP} r={64} color={AMB} o={bfp} />
          <Tag p={[110, 480]} text="= C" color={AMB} o={tagC * (1 - ease(f, c(2, 0), 10))} />
          <Seg a={A} b={B} color={C.blue} w={16} o={line1 * 0.8} />
          <Arc v={E} a={A} b={F} r={64} color={GREEN} o={aef} />
          <Arc v={E} a={Cc} b={QQ} r={64} color={GREEN} o={aef} />
          <Tag p={[725, 592]} text="= B" color={GREEN} o={tagB} />
          <Seg a={PP} b={lerp(PP, QQ, ruler)} color={C.blue} w={10} o={ruler > 0 ? 1 : 0} />
        </Fig>
      </Stage>
    </>
  );
};

const Sol2Length: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, F } = GM;
  const c = (i: number, t = 0) => at(scene, i, t);
  const ap = ease(f, wf(scene, 0, 'a p'), 12);
  const dbl = ease(f, wf(scene, 0, 'double'), 12);
  const am = ease(f, wf(scene, 1, 'cut'), 24);
  const rm = ease(f, wf(scene, 1, 'right angle'), 10);
  const t1 = ease(f, wf(scene, 1, 'each half'), 12);
  const t2 = ease(f, wf(scene, 1, 'just like'), 12);
  const cf = ease(f, wf(scene, 2, 'height'), 16);
  const half = ease(f, wf(scene, 4, 'half'), 12);
  const full = ease(f, wf(scene, 5, 'one thousand'), 12);
  const end5 = lineEnd(scene, 5);
  const ph1 = c(2, 0), ph2a = c(4, 0), ph2 = c(6, 0);
  return (
    <>
      <EqS y={110} out={ph1} parts={[['AD^2=13^2-5^2', wf(scene, 0, 'a d')], ['=144', wf(scene, 0, 'twelve')]]} />
      <Eq y={195} out={ph1} start={wf(scene, 0, 'twelve')} tex={'AD=12'} />
      <Eq y={280} out={ph1} start={wf(scene, 0, 'double')} tex={'\\angle PAQ=2\\cdot\\angle A'} />
      <Eq y={450} out={ph1} start={wf(scene, 1, 'a c f')} tex={'\\triangle APM\\sim\\triangle ACF'} />
      <EqS y={95} out={ph2a} parts={[['14\\cdot12\\div2', wf(scene, 2, 'a b c')], ['=84', wf(scene, 2, 'eighty four')]]} />
      <EqS y={185} out={ph2a} parts={[['CF=\\dfrac{2\\cdot84}{13}', wf(scene, 2, 'height')], ['=\\dfrac{168}{13}', wf(scene, 2, 'one hundred')]]} />
      <EqS y={345} out={ph2a} parts={[['\\dfrac{CF}{CA}', wf(scene, 3, 'divide')], ['=\\dfrac{168}{195}', wf(scene, 3, 'which is')], ['=\\dfrac{56}{65}', wf(scene, 3, 'fifty six')]]} />
      <EqS y={130} out={ph2} parts={[['PM=12\\cdot\\dfrac{56}{65}', wf(scene, 4, 'twelve')], ['=\\dfrac{672}{65}', wf(scene, 4, 'six hundred')]]} />
      <EqS y={300} out={ph2} lastColor={C.green} parts={[['PQ=2\\cdot\\dfrac{672}{65}', wf(scene, 5, 'double')], ['=\\dfrac{1344}{65}', wf(scene, 5, 'one thousand')]]} />
      <Answer x={1740} y={640} value="C" start={end5} chime={CHIME} />
      <Card y={170} start={wf(scene, 6, 'shrunk')} border={GREEN}>
        <div><b style={{ color: PURPLE }}>Shrunk copies:</b> every side</div>
        <div style={{ opacity: ease(f, wf(scene, 6, 'unfolding'), 10) }}><b style={{ color: C.blue }}>Unfolding:</b> the total, in one line</div>
      </Card>
      <Stage>
        <Fig unfolded hs={Z3} feet={O3} sides={O3}>
          <Outline sides w={14} />
          <Unfold o={0.6} />
          <Seg a={A} b={PP} color={TEAL} w={8} o={ap} />
          <Seg a={A} b={QQ} color={PINK} w={8} o={ap} />
          <Seg a={A} b={D} color={C.ink} w={6} o={ap} dash="14 10" />
          <Lbl p={off(mid(A, PP), -52, -34)} text="12" color={TEAL} o={ap} size={52} />
          <Lbl p={off(mid(A, QQ), 8, -46)} text="12" color={PINK} o={ap} size={52} />
          <Arc v={A} a={PP} b={B} r={86} color={TEAL} o={dbl * (1 - ease(f, ph1, 10))} />
          <Arc v={A} a={B} b={D} r={86} color={TEAL} o={dbl * (1 - ease(f, ph1, 10))} />
          <Arc v={A} a={D} b={Cc} r={86} color={PINK} o={dbl * (1 - ease(f, ph1, 10))} />
          <Arc v={A} a={Cc} b={QQ} r={86} color={PINK} o={dbl * (1 - ease(f, ph1, 10))} />
          <Tag p={[640, 215]} text="2 × angle A" color={C.blue} o={dbl * (1 - ease(f, ph1, 10))} />
          <Seg a={PP} b={QQ} color={C.blue} w={9} o={ease(f, wf(scene, 0, 'p a q'), 10)} />
          <Seg a={A} b={lerp(A, MM, am)} color={C.ink} w={8} o={am > 0 ? 1 : 0} />
          <Dot p={MM} o={rm} />
          <RightMark at={MM} a={A} b={QQ} o={rm} color={C.red} />
          <Lbl p={off(MM, 0, 40)} text="M" o={rm} />
          <Tri pts={[A, PP, MM]} fill={C.blue} o={0.2 * t1} />
          <Tri pts={[A, Cc, F]} fill={AMB} o={0.22 * t2} />
          <Arc v={A} a={PP} b={MM} r={50} color={C.ink} o={t1} w={6} />
          <Arc v={A} a={Cc} b={F} r={50} color={C.ink} o={t2} w={6} />
          <Seg a={Cc} b={lerp(Cc, F, cf)} color={AMB} w={11} o={cf > 0 ? 1 : 0} />
          <Seg a={PP} b={MM} color={C.green} w={16} o={half} />
          <Seg a={MM} b={QQ} color={C.muted} w={16} o={half * (1 - full)} />
          <Seg a={MM} b={QQ} color={C.green} w={16} o={full} />
        </Fig>
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const un = ease(f, 4, 14) * (1 - ease(f, c(3, 0), 10));
  const e = ease(f, c(3, 0), 14);
  const [mB, mA, mD, mE] = [wf(scene, 0, 'choice b'), wf(scene, 1, 'choice a'), wf(scene, 2, 'choice d'), wf(scene, 2, 'choice e')];
  const half = ease(f, wf(scene, 0, 'half'), 12);
  const chipRow = (tex: string, col: string, tagText?: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ background: col, borderRadius: 40, padding: '10px 26px', color: '#fff' }}><Tex tex={tex} size={56} color="#fff" /></div>
      {tagText && <b style={{ fontSize: 48, color: col }}>{tagText}</b>}
    </div>
  );
  return (
    <>
      <Card y={110} start={c(0, 0.25)} out={c(1, 0)} border={C.red}>
        <b style={{ color: C.red }}>Choice B</b>: {T('\\dfrac{672}{65}', 56)} is only <b>half of PQ</b>
      </Card>
      <Card y={110} start={c(1, 0.25)} out={c(2, 0)} border={C.red}>
        <b style={{ color: C.red }}>Choice A</b>: {T('6\\cdot\\dfrac{56}{65}=\\dfrac{336}{65}', 56)}
        <div>{T('12', 56)} halved, never doubled</div>
      </Card>
      <Card y={110} start={mD - 10} out={c(3, 0)} border={C.red}>
        <div><b style={{ color: C.red }}>Choice D</b>: {T('2\\cdot\\dfrac{1344}{65}', 56)}</div>
        <div style={{ opacity: ease(f, mE - 10, 10), marginTop: 22 }}><b style={{ color: C.red }}>Choice E</b>: {T('4\\cdot\\dfrac{1344}{65}', 56)}</div>
      </Card>
      <Card y={110} start={wf(scene, 3, 'check')} out={c(4, 0)} border={C.red}>
        <div>{T('13+14+15=42', 56)}</div>
        <div style={{ opacity: ease(f, wf(scene, 3, 'every'), 10), display: 'flex', gap: 14, marginTop: 10, alignItems: 'center' }}>
          {chipRow('\\dfrac{33}{65}', PURPLE)}{chipRow('\\dfrac{5}{13}', GREEN)}{chipRow('\\dfrac{3}{5}', AMB, 'biggest')}
        </div>
      </Card>
      <Card y={110} start={c(4, 0.1)} border={C.red}>
        <div>{T('\\dfrac{3}{5}\\cdot42=25.2', 56)}</div>
        <div style={{ opacity: ease(f, wf(scene, 4, 'less than'), 10) }}>{T('\\text{perimeter}<25.2<26', 56)}</div>
        <div style={{ display: 'flex', gap: 60 }}>
          <div style={{ opacity: ease(f, wf(scene, 4, 'd', 0, 0, 1), 10) }}>{T(`D\\approx${rc('\\cancel{41.4}')}`, 56)}</div>
          <div style={{ opacity: ease(f, wf(scene, 4, 'e', 0, 0, 1), 10) }}>{T(`E\\approx${rc('\\cancel{82.7}')}`, 56)}</div>
        </div>
      </Card>
      <ChoiceRow y={700} start={0} marks={[[1, mB], [0, mA], [3, mD], [4, mE]]} />
      <Stage>
        <Fig unfolded hs={Z3} feet={O3} sides={O3} corners={[e, e, e]}>
          <Outline sides w={13} />
          <Unfold o={0.5 * un} />
          <Seg a={PP} b={MM} color={C.green} w={16} o={half * un} />
          <Seg a={MM} b={QQ} color={C.muted} w={16} o={half * un} />
          <Dot p={MM} o={half * un} />
        </Fig>
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ft: [number, number, number] = [ease(f, wf(scene, 1, 'feet'), 10), ease(f, wf(scene, 1, 'feet', 0, 10), 10), ease(f, wf(scene, 1, 'feet', 0, 20), 10)];
  const sd: [number, number, number] = [ease(f, wf(scene, 0, 'thirteen'), 10), ease(f, wf(scene, 0, 'twenty one'), 10), ease(f, wf(scene, 0, 'twenty', 0, 0, 1), 10)];
  return (
    <>
      <Card y={170} start={0}>
        In triangle {T('ABC', 48)}, {T('AB=13', 48)}, {T('BC=21', 48)} and {T('CA=20', 48)}. The feet of its altitudes are joined. What is the perimeter of that triangle?
      </Card>
      <Stage>
        <Fig g={GV} tri={ease(f, 4, 24)} hs={ft} feet={ft} sides={sd}>
          <Outline g={GV} p={ease(f, wf(scene, 1, 'join'), 40)} />
          <Lbl p={cen(GV.D, GV.E, GV.F)} text="?" color={C.red} size={70} o={ease(f, c(1, 0.6), 12)} />
        </Fig>
      </Stage>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D } = GV;
  const c = (i: number, t = 0) => at(scene, i, t);
  const t0 = ease(f, wf(scene, 0, 'thirteen'), 14);
  const lb = ease(f, wf(scene, 1, 'five'), 10), lc = ease(f, wf(scene, 1, 'sixteen'), 10);
  const cB = ease(f, wf(scene, 2, 'five over thirteen', 2, 6), 12);
  const cC = ease(f, wf(scene, 2, 'four over five', 2, 6), 12);
  const cA = ease(f, wf(scene, 4, 'sixteen over sixty five', 2, 6), 12);
  const end = lineEnd(scene, 7);
  const gr = ease(f, end, 12);
  const A1 = c(2, 0), A2 = c(5, 0);
  return (
    <>
      <EqS x={890} y={110} out={A1} parts={[['BD^2-DC^2=13^2-20^2', wf(scene, 0, 'thirteen')], ['=-231', wf(scene, 0, 'minus two hundred')]]} />
      <Eq x={890} y={200} out={A1} start={c(1, 0)} tex={'(DC-BD)(DC+BD)=231'} />
      <Eq x={890} y={290} out={A1} start={wf(scene, 1, 'twenty one')} tex={'BD+DC=21'} />
      <EqS x={890} y={380} out={A1} parts={[['DC-BD=\\dfrac{231}{21}', wf(scene, 1, 'd c minus')], ['=11', wf(scene, 1, 'eleven')]]} />
      <EqS x={890} y={560} out={A1} color={C.green} parts={[['BD=5', wf(scene, 1, 'five')], [',\\ DC=16', wf(scene, 1, 'sixteen')]]} />
      <EqS y={95} out={A2} parts={[['\\text{scale at }B=\\dfrac{5}{13}', wf(scene, 2, 'five over thirteen')]]} />
      <EqS y={245} out={A2} parts={[['\\text{scale at }C=\\dfrac{16}{20}', wf(scene, 2, 'sixteen over twenty')], ['=\\dfrac{4}{5}', wf(scene, 2, 'four over five')]]} />
      <EqS y={395} out={A2} parts={[['EC=21\\cdot\\dfrac{4}{5}', wf(scene, 3, 'e c')], ['=\\dfrac{84}{5}', wf(scene, 3, 'eighty four')]]} />
      <EqS y={545} out={A2} parts={[['AE=20-\\dfrac{84}{5}', wf(scene, 3, 'a e')], ['=\\dfrac{16}{5}', wf(scene, 3, 'sixteen over five')]]} />
      <EqS y={695} out={A2} parts={[['\\text{scale at }A=\\dfrac{16}{5}\\div13', wf(scene, 4, 'divide')], ['=\\dfrac{16}{65}', wf(scene, 4, 'sixteen over sixty five')]]} />
      <EqS y={120} parts={[['EF=21\\cdot\\dfrac{16}{65}', wf(scene, 5, 'twenty one')], ['=\\dfrac{336}{65}', wf(scene, 6, 'three hundred')]]} />
      <EqS y={290} parts={[['FD=20\\cdot\\dfrac{5}{13}', wf(scene, 5, 'twenty', 0, 0, 1)], ['=\\dfrac{500}{65}', wf(scene, 6, 'five hundred')]]} />
      <EqS y={460} parts={[['DE=13\\cdot\\dfrac{4}{5}', wf(scene, 5, 'thirteen')], ['=\\dfrac{676}{65}', wf(scene, 6, 'six hundred')]]} />
      <EqS y={640} lastColor={C.green} parts={[['\\dfrac{336+500+676}{65}', wf(scene, 7, 'add')], ['=\\dfrac{1512}{65}', wf(scene, 7, 'one thousand')]]} />
      <Answer x={1720} y={370} value="✓" start={end} chime={CHIME} />
      <Stage>
        <Fig g={GV} hs={O3} hdim={0.35} feet={O3} sides={O3} corners={[cA, cB, cC]}>
          <Tri pts={[A, B, D]} fill={C.blue} o={0.2 * t0} />
          <Outline g={GV} sides w={13} />
          <Outline g={GV} color={C.green} w={15} o={gr} />
          <Lbl p={off(mid(B, D), 0, -34)} text="5" color={C.green} o={lb} size={56} />
          <Lbl p={off(mid(D, Cc), 0, -34)} text="16" color={C.green} o={lc} size={56} />
        </Fig>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cs: [number, number, number] = [ease(f, wf(scene, 0, 'three'), 12), ease(f, wf(scene, 0, 'shrunk'), 12), ease(f, wf(scene, 0, 'copies'), 12)];
  const [r1, r2, r3] = [wf(scene, 1, 'each inside'), wf(scene, 1, 'big'), wf(scene, 1, 'times')];
  const hi: [number, number, number] = [pulse(f, r1, r2), pulse(f, r2, r3), pulse(f, r3, c(1, 0.9))];
  return (
    <>
      <Eq y={150} start={r1} tex={cl(PURPLE, 'EF=14\\cdot\\dfrac{33}{65}')} />
      <Eq y={330} start={r2} tex={cl(GREEN, 'FD=15\\cdot\\dfrac{5}{13}')} />
      <Eq y={510} start={r3} tex={cl(AMB, 'DE=13\\cdot\\dfrac{3}{5}')} />
      <Stage>
        <Fig hs={O3} hdim={0.35} feet={O3} corners={cs} sides={O3}>
          <Outline sides hi={hi} />
        </Fig>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const QV = (
  <>In triangle {T('ABC', 48)}, {T('AB=13', 48)}, {T('BC=21', 48)} and {T('CA=20', 48)}. Find the perimeter of the triangle joining the feet of the altitudes.</>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(GM, QTEXT, true),
  'sol1-d': SolD,
  'sol1-b': SolB,
  'sol1-ac': SolAC,
  'sol1-sides': SolSides,
  'sol1-total': SolTotal,
  'sol2-flip': Sol2Flip,
  'sol2-straight': Sol2Straight,
  'sol2-length': Sol2Length,
  traps: Traps,
  variant: Variant,
  try2: makePause(GV, QV, false),
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook + the figure with its heights and the bold outline of DEF, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Walk the', <span style={{ color: C.red }}>Loop</span>]}>
    <svg viewBox="130 220 720 680" style={{ width: '100%', height: '100%' }}>
      <Fig hs={O3} hdim={0.7} feet={O3} fl={Z3} letters={0} sides={O3} sideSize={60}>
        <Outline w={16} />
        <Lbl p={cen(GM.D, GM.E, GM.F)} text="?" color={C.red} size={110} />
      </Fig>
    </svg>
  </ThumbFrame>
);

export type { Scene };
