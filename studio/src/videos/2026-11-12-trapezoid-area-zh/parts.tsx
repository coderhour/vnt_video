import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { NUNITO, ZH_FONT } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-12-trapezoid-area-zh';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per variable, the whole video.
export const VIO = C.violet; // height h
export const AMB = C.amber; // base b
export const GRN = C.primary; // area A
export const PINK = '#e0559b';
export const BLUE = '#3c83f6';
export const SLATE = '#64748b';
export const TEAL = '#14b8a6';
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tH = (s = 'h') => cl('#7b61ff', s);
export const tB = (s = 'b') => cl('#f59f0a', s);
export const tA = (s = 'A') => cl('#0cc281', s);
export const tE = (s = 'e') => cl('#14b8a6', s);

export const view = (ox: number, oy: number, k: number) => (p: Pt): Pt => [ox + p[0] * k, oy - p[1] * k];
export type Map = (p: Pt) => Pt;
export const kOf = (m: Map) => m([1, 0])[0] - m([0, 0])[0];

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

/** Text with an optional subscript digit: "b1" renders b with a small 1 under it. */
const sub = (text: string, size: number) => {
  const m = /^([a-zA-Z])(\d)$/.exec(text);
  return m ? (
    <>
      {m[1]}
      <tspan dy={size * 0.2} fontSize={size * 0.64}>{m[2]}</tspan>
    </>
  ) : (
    text
  );
};

export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end'; rot?: number; pill?: boolean }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle', rot = 0, pill = false }) =>
  o <= 0 ? null : pill ? (
    <g opacity={o} transform={rot ? `rotate(${rot} ${p[0]} ${p[1]})` : undefined}>
      <rect x={p[0] - (text.length * size * 0.3 + 26)} y={p[1] - size * 0.7} width={text.length * size * 0.6 + 52} height={size * 1.4} rx={size * 0.4} fill="#fff" stroke={C.line} strokeWidth={3} />
      <text x={p[0]} y={p[1]} fill={color} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
        {sub(text, size)}
      </text>
    </g>
  ) : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" transform={rot ? `rotate(${rot} ${p[0]} ${p[1]})` : undefined} paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {sub(text, size)}
    </text>
  );

/** "b1 + b2" in the two base colours, centred on p. */
export const SumLbl: React.FC<{ p: Pt; size?: number; o?: number }> = ({ p, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} opacity={o} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      <tspan fill={AMB}>b<tspan dy={size * 0.2} fontSize={size * 0.64}>1</tspan></tspan>
      <tspan fill={C.ink} dy={-size * 0.2}> + </tspan>
      <tspan fill={TEAL}>b<tspan dy={size * 0.2} fontSize={size * 0.64}>2</tspan></tspan>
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

export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color, size = 42, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: op }}>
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

export type ChipState = { label: string; start: number; wrong?: number; right?: number; dim?: number };
export const Chips: React.FC<{ x: number; y: number; items: ChipState[]; out?: number; tags?: Record<number, { text: string; start: number; dy?: number }> }> = ({ x, y, items, out, tags }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: fo }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c.label}
            {tags?.[i] && (
              <div style={{ position: 'absolute', left: -20, right: -20, top: 82 + (tags[i].dy ?? 0), textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, tags[i].start, 8) }}>{tags[i].text}</div>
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
export const TokRow: React.FC<{ x: number; y: number; toks: Tok[]; size?: number; out?: number; center?: number }> = ({ x, y, toks, size = 52, out, center }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: center === undefined ? x : 0, width: center === undefined ? undefined : center * 2, justifyContent: center === undefined ? undefined : 'center', top: y, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', opacity: fo }}>
      {toks.map((t, i) => {
        const sh = t.show === undefined ? 1 : t.show;
        const hl = t.hl ?? 0;
        const st = t.strike ?? 0;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', padding: '2px 10px', borderRadius: 14, background: `rgba(12,194,129,${0.28 * hl})`, opacity: sh * (1 - 0.7 * st), transform: `translateY(${(1 - sh) * 20}px)` }}>
            <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
            {st > 0 && <span style={{ position: 'absolute', left: 4, top: '50%', height: 7, width: `calc(${st * 100}% - 8px)`, background: C.red, borderRadius: 4 }} />}
          </span>
        );
      })}
    </div>
  );
};

export const Dotc: React.FC<{ c: string; s?: number }> = ({ c, s = 36 }) => <span style={{ display: 'inline-block', width: s, height: s, borderRadius: s, background: c, border: '4px solid #fff' }} />;

// ---------- extra helpers for this video ----------

export const D = '16 12';
export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const rot = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
export const rotAll = (ps: Pt[], c: Pt, deg: number): Pt[] => ps.map((p) => rot(p, c, deg));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** n chevrons ">" (parallel marks) at pixel p, pointing along the maths direction from a to b. */
export const Par: React.FC<{ p: Pt; a: Pt; b: Pt; n?: number; color?: string; o?: number }> = ({ p, a, b, n = 1, color = C.ink, o = 1 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const deg = (ang * 180) / Math.PI;
  return (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) rotate(${deg})`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => {
        const x = (i - (n - 1) / 2) * 24;
        return <path key={i} d={`M ${x - 8} -13 L ${x + 6} 0 L ${x - 8} 13`} />;
      })}
    </g>
  );
};

/** Bracket under (dir=1) or over (dir=-1) a segment, pixel coords. */
export const Brace: React.FC<{ x0: number; x1: number; y: number; dir?: 1 | -1; color?: string; o?: number }> = ({ x0, x1, y, dir = 1, color = C.ink, o = 1 }) =>
  o <= 0 ? null : (
    <path d={`M ${x0} ${y} L ${x0} ${y + 16 * dir} L ${x1} ${y + 16 * dir} L ${x1} ${y} M ${(x0 + x1) / 2} ${y + 16 * dir} L ${(x0 + x1) / 2} ${y + 30 * dir}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
  );

/** Double-headed arrow, pixel coords. */
export const DArrow: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number }> = ({ a, b, color, w = 8, o = 1 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (p: Pt, d: number, s: number) => `${p[0] - 24 * Math.cos(ang + d + s)} ${p[1] - 24 * Math.sin(ang + d + s)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${hd(b, 0, 0.5)} L ${b[0]} ${b[1]} L ${hd(b, 0, -0.5)}`} />
      <path d={`M ${hd(a, Math.PI, 0.5)} L ${a[0]} ${a[1]} L ${hd(a, Math.PI, -0.5)}`} />
    </g>
  );
};

/** Centred formula row (full width). */
export const CEq: React.FC<{ y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ y, tex, start, out, size = 80, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...s, opacity: op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Row of Tex in the right panel, optional check / cross mark. */
export const Row: React.FC<{ x?: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; ok?: boolean; bad?: boolean; mx?: number }> = ({ x = 900, y, tex, start, out, size = 56, color = C.ink, ok, bad, mx = 720 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const op = (s.opacity as number) * o;
  if (op <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: op }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
      {(ok || bad) && <Mk x={x + mx} y={y + 8} ok={!!ok} start={start + 14} out={out} />}
    </>
  );
};

/** Centred pill. */
export const CTag: React.FC<{ y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ y, start, out, color, size = 46, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', ...s, opacity: op }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20 }}>{children}</div>
    </div>
  );
};

export const AnsChip: React.FC<{ x: number; y: number; tex: string; start: number; size?: number }> = ({ x, y, tex, start, size = 80 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, p * 2), transform: `scale(${p})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 36, padding: '8px 40px', boxShadow: '0 14px 36px rgba(33,196,93,0.35)' }}>
      <Tex tex={tex} size={size} color="#fff" />
    </div>
  );
};

export const Ring: React.FC<{ p: Pt; o: number; r?: number; color?: string }> = ({ p, o, r = 40, color = C.primary }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r + 14 * (1 - o)} fill="none" stroke={color} strokeWidth={8} opacity={o} />;

/** Wrong-choice card: grey chip with the value, the sum behind it, and a short tag. */
export const WrongRow: React.FC<{ x: number; y: number; value: string; tex: string; tag: string; start: number; out?: number }> = ({ x, y, value, tex, tag, start, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', ...s, opacity: op }}>
      <div style={{ background: '#d9dce4', color: '#6b7280', borderRadius: 18, padding: '4px 26px', fontSize: 52, fontWeight: 900, minWidth: 130, textAlign: 'center' }}>{value}</div>
      <Tex tex={tex} size={50} />
      <div style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>{tag}</div>
    </div>
  );
};

export const SfxAt: React.FC<{ at: number; src: string; volume?: number }> = ({ at: a, src, volume = 0.25 }) => (
  <Sequence from={Math.max(0, Math.round(a))} durationInFrames={30} layout="none">
    <Audio src={src} volume={volume} />
  </Sequence>
);
