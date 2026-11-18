import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-12-expected-value-zh';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per quantity, the whole video: results x amber, chances p violet, expected value / averages green, totals + scores blue.
export const VIO = C.violet; // chances p
export const AMB = C.amber; // results x
export const GRN = C.primary; // E and averages
export const PINK = '#e056a8';
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tA = (s = 'a') => cl('#7b61ff', s);
export const tB = (s = 'b') => cl('#f59f0a', s);
export const tC = (s = 'c') => cl('#0cc281', s);
export const BLU = C.blue;
export const tM = (s = 'm') => cl('#0cc281', s); // mean / level lines
export const tN = (s = 'n') => cl('#7b61ff', s); // count
export const tV = (s = 'v') => cl('#f59f0a', s); // new value / extra
export const tS = (s = '\\text{总和}') => cl('#3c83f6', s); // sum / total

export const view = (ox: number, oy: number, k: number) => (p: Pt): Pt => [ox + p[0] * k, oy - p[1] * k];
export type Map = (p: Pt) => Pt;
export const kOf = (m: Map) => m([1, 0])[0] - m([0, 0])[0];

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
/** Fade in at a, out at b (b optional). */
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

const pts = (ps: Pt[], m: Map) => ps.map((p) => m(p).join(',')).join(' ');

export const Pg: React.FC<{ p: Pt[]; m: Map; fill?: string; fo?: number; stroke?: string; w?: number; o?: number; dash?: string }> = ({ p, m, fill = 'none', fo = 1, stroke = 'none', w = 6, o = 1, dash }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {fill !== 'none' && <polygon points={pts(p, m)} fill={fill} fillOpacity={fo} />}
      <polygon points={pts(p, m)} fill="none" stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} />
    </g>
  );

export const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end'; rot?: number; pill?: boolean }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle', rot = 0, pill = false }) =>
  o <= 0 ? null : pill ? (
    <g opacity={o} transform={rot ? `rotate(${rot} ${p[0]} ${p[1]})` : undefined}>
      <rect x={p[0] - (text.length * size * 0.3 + 26)} y={p[1] - size * 0.7} width={text.length * size * 0.6 + 52} height={size * 1.4} rx={size * 0.4} fill="#fff" stroke={C.line} strokeWidth={3} />
      <text x={p[0]} y={p[1]} fill={color} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
        {text}
      </text>
    </g>
  ) : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" transform={rot ? `rotate(${rot} ${p[0]} ${p[1]})` : undefined} paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

export const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

/** Right-angle mark at t between the directions toward `toward` and `along` (pixel points). */
export const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o?: number; s?: number; color?: string }> = ({ at: t, toward, along, o = 1, s = 24, color = C.ink }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

/** Arc around pixel centre c, radius r, from maths angle a0 to a1 (degrees, counter-clockwise on screen). */
export const Arc: React.FC<{ c: Pt; r: number; a0: number; a1: number; color: string; o?: number; w?: number }> = ({ c, r, a0, a1, color, o = 1, w = 9 }) => {
  if (o <= 0) return null;
  const P = (a: number): Pt => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] - r * Math.sin((a * Math.PI) / 180)];
  const s = P(a0);
  const e = P(a1);
  return <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 0 0 ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Point `d` px from the middle of pq, on the side away from `from`. */
export const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

/** n tick marks across the middle of pq. */
export const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o?: number }> = ({ p, q, n, color, o = 1 }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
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

export const Cross: React.FC<{ at: Pt; size?: number; o?: number }> = ({ at, size = 70, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.red} strokeWidth={14} strokeLinecap="round">
      <line x1={at[0] - size / 2} y1={at[1] - size / 2} x2={at[0] + size / 2} y2={at[1] + size / 2} />
      <line x1={at[0] + size / 2} y1={at[1] - size / 2} x2={at[0] - size / 2} y2={at[1] + size / 2} />
    </g>
  );

// ---------- panel helpers (HTML over the stage) ----------

export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; bg?: boolean }> = ({ y, tex, start, x = 940, size = 56, color = C.ink, out, bg }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const op = (s.opacity as number) * o;
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: op, ...(bg && { background: C.card, borderRadius: 22, padding: '8px 28px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 50, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...s, opacity: op }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, out, color, size = 42, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style, ...s, opacity: op }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number }> = ({ x, y, ok, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export type ChipState = { label: React.ReactNode; start: number; wrong?: number; right?: number; dim?: number };
export const Chips: React.FC<{ x: number; y: number; items: ChipState[]; out?: number; minW?: number; tags?: Record<number, { text: React.ReactNode; start: number; dy?: number; color?: string }> }> = ({ x, y, items, out, tags, minW = 168 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'flex-start', gap: 30, opacity: fo }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '12px 26px', minWidth: minW, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34 }}>{'ABCDE'[i]}</span>
            {c.label}
            {tags?.[i] && (
              <div style={{ position: 'absolute', left: -20, right: -20, top: 82 + (tags[i].dy ?? 0), textAlign: 'center', fontSize: 40, fontWeight: 800, color: tags[i].color ?? C.muted, whiteSpace: 'nowrap', opacity: ease(f, tags[i].start, 8) }}>{tags[i].text}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A formula row built from separately styled tokens (so parts can be highlighted and struck out). */
export type Tok = { tex: string; hl?: number; strike?: number; show?: number; color?: string };
export const TokRow: React.FC<{ x: number; y: number; toks: Tok[]; size?: number; out?: number; pad?: number; gap?: number }> = ({ x, y, toks, size = 52, out, pad = 10, gap = 6 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: fo }}>
      {toks.map((t, i) => {
        const sh = t.show === undefined ? 1 : t.show;
        const hl = t.hl ?? 0;
        const st = t.strike ?? 0;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', padding: `2px ${pad}px`, borderRadius: 14, background: `rgba(12,194,129,${0.28 * hl})`, opacity: sh * (1 - 0.7 * st), transform: `translateY(${(1 - sh) * 20}px)` }}>
            <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
            {st > 0 && <span style={{ position: 'absolute', left: 4, top: '50%', height: 7, width: `calc(${st * 100}% - 8px)`, background: C.red, borderRadius: 4 }} />}
          </span>
        );
      })}
    </div>
  );
};

export const tX = (s = 'x') => cl('#f59f0a', s);
export const tP = (s = 'p') => cl('#7b61ff', s);
export const tE = (s = 'E') => cl('#0cc281', s);
export const tT = (s: string) => cl('#3c83f6', s);
export const tR = (s: string) => cl('#ef4343', s);
export const SLATE_C = '#64748b';

/** Frame (scene-relative) where `phrase` starts being spoken in line i (end = where it ends). Estimated from character position. */
export const cw = (scene: Scene, i: number, phrase: string, end = false, nth = 0) => {
  const l = scene.lines[i];
  let k = l.text.indexOf(phrase);
  for (let n = 0; n < nth && k >= 0; n++) k = l.text.indexOf(phrase, k + 1);
  if (k < 0) throw new Error(`cw: "${phrase}" not in line ${i}: ${l.text}`);
  const frac = (k + (end ? phrase.length : 0)) / l.text.length;
  return at(scene, i, Math.min(0.97, 0.04 + 0.9 * frac));
};
void clamp;

// ---------- the spinner (Figure S) ----------
export const SP0 = '#eef1f5';
export const SP4 = '#fde7c2';
export const SP12 = '#f8c66d';
const rad = (a: number) => (a * Math.PI) / 180;
const sector = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${cx + r * Math.cos(rad(a))} ${cy + r * Math.sin(rad(a))}`;
  return `M ${cx} ${cy} L ${p(a0)} A ${r} ${r} 0 0 1 ${p(a1)} Z`;
};
export const Spinner: React.FC<{
  cx: number;
  cy: number;
  r?: number;
  rot?: number;
  prize?: number;
  chance?: number;
  lit?: [number, number, number];
  size?: number;
  csize?: number;
}> = ({ cx, cy, r = 260, rot = 0, prize = 1, chance = 0, lit = [0, 0, 0], size, csize }) => {
  const k = r / 260;
  const ps = size ?? 72 * k;
  const cs = csize ?? 48 * k;
  const rotp = (dx: number, dy: number): [number, number] => {
    const a = rad(rot);
    return [cx + (dx * Math.cos(a) - dy * Math.sin(a)) * k, cy + (dx * Math.sin(a) + dy * Math.cos(a)) * k];
  };
  const secs: [number, number, string, number, [number, number], [number, number], string][] = [
    [90, 270, SP0, lit[0], [-150, 0], [-150, 62], '0元'],
    [270, 360, SP4, lit[1], [105, -105], [105, -45], '4元'],
    [0, 90, SP12, lit[2], [105, 105], [105, 162], '12元'],
  ];
  return (
    <g>
      <g transform={`rotate(${rot} ${cx} ${cy})`}>
        {secs.map(([a0, a1, fill, l], i) => (
          <path key={i} d={sector(cx, cy, r, a0, a1)} fill={fill} />
        ))}
        {secs.map(([a0, a1, , l], i) => l > 0 && <path key={`l${i}`} d={sector(cx, cy, r - 4, a0, a1)} fill="none" stroke={C.amber} strokeWidth={9} strokeLinejoin="round" opacity={l} />)}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={SLATE_C} strokeWidth={4} />
        <line x1={cx} y1={cy} x2={cx} y2={cy + r} stroke={SLATE_C} strokeWidth={3} />
        <line x1={cx} y1={cy} x2={cx} y2={cy - r} stroke={SLATE_C} strokeWidth={3} />
        <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke={SLATE_C} strokeWidth={3} />
      </g>
      {prize > 0 && secs.map(([, , , , d, , t], i) => {
        const [x, y] = rotp(d[0], d[1]);
        return <Lbl key={t} p={[x, y]} text={t} size={ps} color={C.amber} o={prize} />;
      })}
      {chance > 0 && secs.map(([, , , , , d, ], i) => {
        const [x, y] = rotp(d[0], d[1]);
        return <Lbl key={`c${i}`} p={[x, y]} text={['1/2', '1/4', '1/4'][i]} size={cs} color={C.violet} o={chance} />;
      })}
      <polygon points={`${cx - 22 * k} ${cy - r - 34 * k} ${cx + 22 * k} ${cy - r - 34 * k} ${cx} ${cy - r + 4 * k}`} fill={SLATE_C} />
    </g>
  );
};

/** Slate "$5 a spin" pill as an HTML element centred on (x, y). */
export const PriceTag: React.FC<{ x: number; y: number; size?: number; o?: number }> = ({ x, y, size = 56, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - 200, width: 400, top: y - size * 0.8, display: 'flex', justifyContent: 'center', opacity: o }}>
    <div style={{ background: SLATE_C, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>转一次 5元</div>
  </div>
);
