import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-12-complementary-counting-zh';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per quantity, the whole video (figures AND KaTeX).
export const BLU = C.blue; // all
export const GRN = C.primary; // good
export const VIO = C.violet; // bad
export const GOLD = '#f5b50a';
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tAll = (s = '\\text{全部}') => cl('#3c83f6', s);
export const tGood = (s = '\\text{好的}') => cl('#0cc281', s);
export const tBad = (s = '\\text{坏的}') => cl('#7b61ff', s);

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
              <div style={{ position: 'absolute', left: -20, right: -20, top: 82 + (tags[i].dy ?? 0), textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, tags[i].start, 8) }}>{tags[i].text}</div>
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
export const TokRow: React.FC<{ x: number; y: number; toks: Tok[]; size?: number; out?: number }> = ({ x, y, toks, size = 52, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', opacity: fo }}>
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


/** Answer-choice chips with an optional small tag INSIDE the chip (so it never collides with captions). */
export type Chip2 = { label: string; start: number; right?: number; dim?: number; sub?: { text: string; start: number; color?: string } };
export const Chips2: React.FC<{ x: number; y: number; items: Chip2[]; out?: number; fw?: number }> = ({ x, y, items, out, fw }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: fo }}>
      {items.map((c, i) => {
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 ? '#fff' : dim > 0 ? '#7d8493' : C.ink;
        return (
          <div key={i} style={{ ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '8px 22px 6px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', textAlign: 'center', minHeight: 112, minWidth: fw ?? 130, ...(fw ? { width: fw, padding: '8px 4px 6px' } : {}) }}>
            <div>
              <span style={{ opacity: 0.6, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {c.label}
            </div>
            {c.sub && <div style={{ fontSize: 32, fontWeight: 900, color: c.sub.color ?? '#5b6170', opacity: ease(f, c.sub.start, 8), whiteSpace: 'nowrap', lineHeight: 1.1, marginTop: 2 }}>{c.sub.text}</div>}
          </div>
        );
      })}
    </div>
  );
};

/** Arrow with head between two pixel points. */
export const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number }> = ({ a, b, color, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (q: number) => `${b[0] - 26 * Math.cos(ang + q)} ${b[1] - 26 * Math.sin(ang + q)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${h(0.5)} L ${b[0]} ${b[1]} L ${h(-0.5)}`} />
    </g>
  );
};

/** Curly brace along a horizontal (dir 'h') or vertical (dir 'v') side; `out` = bulge direction in px (+/-). */
export const Brace: React.FC<{ a: Pt; b: Pt; out: number; color: string; o?: number; w?: number }> = ({ a, b, out, color, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const hz = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const d = hz
    ? `M ${a[0]} ${a[1]} Q ${a[0]} ${a[1] + out / 2} ${a[0] + 20} ${a[1] + out / 2} L ${m[0] - 20} ${m[1] + out / 2} Q ${m[0]} ${m[1] + out / 2} ${m[0]} ${m[1] + out} Q ${m[0]} ${m[1] + out / 2} ${m[0] + 20} ${m[1] + out / 2} L ${b[0] - 20} ${b[1] + out / 2} Q ${b[0]} ${b[1] + out / 2} ${b[0]} ${b[1]}`
    : `M ${a[0]} ${a[1]} Q ${a[0] + out / 2} ${a[1]} ${a[0] + out / 2} ${a[1] + 20} L ${a[0] + out / 2} ${m[1] - 20} Q ${a[0] + out / 2} ${m[1]} ${a[0] + out} ${m[1]} Q ${a[0] + out / 2} ${m[1]} ${a[0] + out / 2} ${m[1] + 20} L ${a[0] + out / 2} ${b[1] - 20} Q ${a[0] + out / 2} ${b[1]} ${b[0]} ${b[1]}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};


/** Narration lines that were split in two (for 2-line captions) keep their original cue indexes: logical line i = physical lines `groups[i]`. */
import type { Scene } from '../../lib/Explainer';
export const GROUPS: Record<string, number[][]> = {"intro": [[0], [1, 2, 3]], "formula": [[0], [1], [2, 3]], "proof2": [[0, 1], [2]], "ex1": [[0], [1], [2, 3]], "ex2": [[0, 1], [2], [3, 4]], "ex2-solve": [[0], [1], [2], [3], [4, 5], [6, 7], [8], [9], [10, 11], [12, 13], [14]], "ex3": [[0], [1], [2, 3]], "ex3-solve": [[0], [1], [2], [3], [4], [5], [6], [7, 8], [9, 10], [11, 12], [13], [14]], "traps": [[0], [1, 2], [3, 4], [5], [6, 7], [8]], "tips": [[0, 1]]};
export const mscene = (sc: Scene): Scene => {
  const g = GROUPS[sc.id];
  if (!g) return sc;
  return {
    ...sc,
    lines: g.filter((idx) => idx.every((i) => sc.lines[i])).map((idx) => {
      const a = sc.lines[idx[0]];
      const b = sc.lines[idx[idx.length - 1]];
      return { ...a, from: a.from, frames: b.from + b.frames - a.from };
    }),
  };
};
