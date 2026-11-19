import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-18-hexagon-diagonal-regions';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const GRN_DK = '#087a53';
export const VIO_DK = '#4b33c9';
export const Stg = Stage;

// ---------- geometry ----------
export const NAMES = 'ABCDEF';
export type V6 = Record<string, Pt>;
/** Solution hexagon: a regular one with A nudged right/down, so the three long diagonals do not meet. */
export const P: V6 = { A: [700, 150], B: [846, 285], C: [846, 615], D: [560, 780], E: [274, 615], F: [274, 285] };
export const P_REG: V6 = { ...P, A: [560, 120] };
export const CENTER: Pt = [560, 450];
export const LONG = ['AD', 'BE', 'CF'];
export const ORDER = ['AD', 'BE', 'CF', 'AC', 'CE', 'EA', 'BD', 'DF', 'FB'];
export const isLong = (n: string) => LONG.includes(n);
export const dcolor = (n: string) => (isLong(n) ? GRN : VIO);
export const ddark = (n: string) => (isLong(n) ? GRN_DK : VIO_DK);

const cr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
/** Proper crossing of segments pq and rs: parameter t along pq and the point. */
export const inter = (p: Pt, q: Pt, r: Pt, s: Pt): { t: number; pt: Pt } | null => {
  const d1 = cr(p, q, r), d2 = cr(p, q, s), d3 = cr(r, s, p), d4 = cr(r, s, q);
  if (d1 * d2 < 0 && d3 * d4 < 0) {
    const t = d3 / (d3 - d4);
    return { t, pt: [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])] };
  }
  return null;
};
export const ends = (n: string, V: V6 = P): [Pt, Pt] => [V[n[0]], V[n[1]]];
/** Crossing of two diagonals of a hexagon (null when they share a corner or do not cross). */
export const X = (a: string, b: string, V: V6 = P): Pt | null => {
  const [p, q] = ends(a, V);
  const [r, s] = ends(b, V);
  return inter(p, q, r, s)?.pt ?? null;
};
/** Diagonals of `names` that cross diagonal `n` (in the drawing V). */
export const crossers = (n: string, names: string[], V: V6 = P) => names.filter((m) => m !== n && X(n, m, V));

// ---------- regions (exact: every diagonal is a chord of the convex hexagon) ----------
type Poly = Pt[];
const area = (poly: Poly) => Math.abs(poly.reduce((s, a, i) => { const b = poly[(i + 1) % poly.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
const split = (poly: Poly, p: Pt, q: Pt): [Poly, Poly] | null => {
  const EPS = 1e-7;
  const s = poly.map((v) => cr(p, q, v));
  const L: Poly = [], R: Poly = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    const sa = s[i], sb = s[(i + 1) % poly.length];
    if (sa >= -EPS) L.push(a);
    if (sa <= EPS) R.push(a);
    if ((sa > EPS && sb < -EPS) || (sa < -EPS && sb > EPS)) {
      const t = sa / (sa - sb);
      const x: Pt = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
      L.push(x);
      R.push(x);
    }
  });
  return L.length >= 3 && R.length >= 3 && area(L) > 1 && area(R) > 1 ? [L, R] : null;
};
/** STEPS[k] = regions after the first k diagonals of ORDER; `fresh` = one new piece per cut region (the +n of that diagonal). */
export const STEPS: { regions: Poly[]; fresh: Poly[] }[] = (() => {
  let regions: Poly[] = [NAMES.split('').map((c) => P[c])];
  const out = [{ regions, fresh: [] as Poly[] }];
  for (const n of ORDER) {
    const [p, q] = ends(n);
    const next: Poly[] = [];
    const fresh: Poly[] = [];
    for (const r of regions) {
      const sp = split(r, p, q);
      if (sp) { next.push(sp[0], sp[1]); fresh.push(sp[0]); } else next.push(r);
    }
    regions = next;
    out.push({ regions, fresh });
  }
  return out;
})();
export const freshOf = (...steps: number[]) => steps.flatMap((k) => STEPS[k].fresh);

// heptagon for the variant
export const H7: Pt[] = [[560, 130], [820, 264], [875, 507], [697, 739], [418, 737], [251, 533], [313, 247]];
export const H7_DIAGS: [number, number][] = range(7).flatMap((i) => range(7).filter((j) => j > i && (j - i) % 7 !== 1 && (j - i) % 7 !== 6).map((j): [number, number] => [i, j]));

// ---------- show/hide window ----------
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Same window for SVG content. */
export const SVis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <g opacity={o}>{children}</g>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** KaTeX line at (x, y); `center` puts x at the middle. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 52, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** Round answer badge with a small "Choice D" line above the value. */
export const Badge: React.FC<{ x: number; y: number; start: number; value: string; sub?: string; d?: number }> = ({ x, y, start, value, sub, d = 240 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime at={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', fontWeight: 900 }}>
          {sub && <div style={{ fontSize: d * 0.17, lineHeight: 1 }}>{sub}</div>}
          <div style={{ fontSize: d * 0.48, lineHeight: 1.05 }}>{value}</div>
        </div>
      )}
    </>
  );
};

// ---------- figure primitives (inside <Stg>) ----------
export const Hexagon: React.FC<{ V?: V6; o?: number; fill?: string; width?: number }> = ({ V = P, o = 1, fill = '#fff', width = 6 }) => (
  <path d={`M ${NAMES.split('').map((c) => V[c].join(' ')).join(' L ')} Z`} fill={fill} stroke={C.ink} strokeWidth={width} strokeLinejoin="round" opacity={o} />
);

export const Labels: React.FC<{ V?: V6; o?: number; size?: number }> = ({ V = P, o = 1, size = 54 }) => (
  <g opacity={o} fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={size} fill={C.ink} textAnchor="middle" dominantBaseline="central">
    {NAMES.split('').map((c) => {
      const [x, y] = V[c];
      const dx = x - CENTER[0], dy = y - CENTER[1];
      const d = Math.hypot(dx, dy) || 1;
      // D sits at the bottom, under the caption band: put its label beside the corner instead
      const [ox, oy] = c === 'D' ? [52, 28] : [(dx / d) * 56, (dy / d) * 56];
      return <text key={c} x={x + ox} y={y + oy}>{c}</text>;
    })}
  </g>
);

/** A diagonal drawing itself from its first corner to its second. `cutBy` splits it into pieces, shaded alternately. */
export const Diag: React.FC<{ n: string; p?: number; w?: number; color?: string; o?: number; cutBy?: string[]; V?: V6 }> = ({ n, p = 1, w = 6, color, o = 1, cutBy = [], V = P }) => {
  if (p <= 0 || o <= 0) return null;
  const [a, b] = ends(n, V);
  const col = color ?? dcolor(n);
  const dark = color ? color : ddark(n);
  const ts = [0, ...cutBy.map((m) => inter(a, b, ...ends(m, V))?.t).filter((t): t is number => t !== undefined).sort((u, v) => u - v), 1];
  const at = (t: number): Pt => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
  return (
    <g opacity={o} strokeLinecap="round" strokeWidth={w}>
      {ts.slice(0, -1).map((t0, i) => {
        const t1 = Math.min(ts[i + 1], p);
        if (t1 <= t0) return null;
        const [x0, y0] = at(t0), [x1, y1] = at(t1);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={i % 2 ? dark : col} />;
      })}
    </g>
  );
};

export const Dot: React.FC<{ pt: Pt; s?: number; r?: number; color?: string }> = ({ pt, s = 1, r = 8, color = C.ink }) =>
  s <= 0 ? null : <circle cx={pt[0]} cy={pt[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={2.5 * Math.min(1, s)} />;

export const Ring: React.FC<{ pt: Pt; r?: number; o?: number; color?: string; width?: number }> = ({ pt, r = 30, o = 1, color = GRN, width = 6 }) =>
  o <= 0 ? null : <circle cx={pt[0]} cy={pt[1]} r={r} fill="none" stroke={color} strokeWidth={width} opacity={o} />;

const d = (poly: Poly) => `M ${poly.map((q) => q.join(' ')).join(' L ')} Z`;
/** Soft tint of some regions: rises at `start`, fades ~0.6 s later. */
export const Flash: React.FC<{ polys: Poly[]; f: number; start: number; color?: string; hold?: number }> = ({ polys, f, start, color = GRN, hold = 20 }) => {
  const o = ease(f, start, 6) * (1 - ease(f, start + hold, 18));
  if (o <= 0.002) return null;
  return <g opacity={o * 0.4} fill={color}>{polys.map((q, i) => <path key={i} d={d(q)} />)}</g>;
};
export const Tint: React.FC<{ poly: Poly; o: number; color?: string }> = ({ poly, o, color = GRN }) => (o <= 0.002 ? null : <path d={d(poly)} fill={color} opacity={o} />);

/** A small regular hexagon icon (for traps / inset): optional three long diagonals through the centre, corner dots, crossing dots. */
export const MiniHex: React.FC<{ cx: number; cy: number; r: number; diags?: boolean; corners?: boolean; dots?: boolean }> = ({ cx, cy, r, diags, corners, dots }) => {
  const pts: Pt[] = range(6).map((i) => [cx + r * Math.sin((i * Math.PI) / 3), cy - r * Math.cos((i * Math.PI) / 3)]);
  return (
    <g>
      <path d={d(pts)} fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {diags && [0, 1, 2].map((i) => <line key={i} x1={pts[i][0]} y1={pts[i][1]} x2={pts[i + 3][0]} y2={pts[i + 3][1]} stroke={GRN} strokeWidth={5} strokeLinecap="round" />)}
      {diags && <circle cx={cx} cy={cy} r={8} fill={C.ink} />}
      {corners && pts.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={9} fill={ERR} />)}
      {dots && range(15).map((i) => {
        // 15 dots: the real crossings of the solution hexagon, scaled into this icon
        const cs = CROSSINGS[i];
        return <circle key={i} cx={cx + ((cs[0] - 560) / 286) * r * 0.866} cy={cy + ((cs[1] - 450) / 330) * r} r={5} fill={ERR} />;
      })}
    </g>
  );
};

/** All 15 crossing points of the solution hexagon, as [diagonal, diagonal, point]. */
export const CROSS_PAIRS: [string, string, Pt][] = ORDER.flatMap((a, i) => ORDER.slice(i + 1).map((b): [string, string, Pt | null] => [a, b, X(a, b)]).filter((t): t is [string, string, Pt] => t[2] !== null));
export const CROSSINGS: Pt[] = CROSS_PAIRS.map((t) => t[2]);

// ---------- DOM bits ----------
/** One tally row: name, crossings, pieces, +n pill (each part has its own start). */
export const TRow: React.FC<{ y: number; start: number; name: string; cross?: string; pieces?: string; plus?: string; plusAt?: number; pieceAt?: number; crossAt?: number; color?: string; x?: number; end?: number }> = ({ y, start, name, cross, pieces, plus, plusAt = start, pieceAt = start, crossAt = start, color = GRN, x = 1000, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const po = ease(f, plusAt, 10), qo = ease(f, pieceAt, 10), co = ease(f, crossAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 58, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ width: 130, fontSize: 46, fontWeight: 900, color }}>{name}</div>
      <div style={{ width: 250, fontSize: 40, fontWeight: 700, color: C.muted, opacity: co }}>{cross}</div>
      {pieces !== undefined && <div style={{ width: 190, fontSize: 40, fontWeight: 800, color: VIO, opacity: qo }}>{pieces}</div>}
      {plus && <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 44, fontWeight: 900, opacity: po, transform: `scale(${0.7 + 0.3 * po})` }}>{plus}</div>}
    </div>
  );
};

/** A round corner chip; `grey` = left out. */
export const Chip: React.FC<{ x: number; y: number; start: number; label?: string; grey?: boolean; greyAt?: number; size?: number }> = ({ x, y, start, label, grey, greyAt, size = 84 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const g = grey ? (greyAt === undefined ? 1 : ease(f, greyAt, 10)) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: g > 0.5 ? '#d4d8e2' : GRN, color: g > 0.5 ? '#9aa1b0' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.56, fontWeight: 900, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      {label}
    </div>
  );
};
