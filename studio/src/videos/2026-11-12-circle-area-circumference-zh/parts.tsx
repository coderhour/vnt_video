import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { NUNITO, ZH_FONT } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-12-circle-area-circumference-zh';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per variable, the whole video.
export const VIO = C.violet; // a
export const AMB = C.amber; // b
export const GRN = C.primary; // c
export const PINK = '#e056a8';
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tA = (s = 'a') => cl('#7b61ff', s);
export const tB = (s = 'b') => cl('#f59f0a', s);
export const tC = (s = 'c') => cl('#0cc281', s);
export const BLU = C.blue; // area A
export const SKY = '#0ea5e9'; // diameter d
export const tr = (s = 'r') => cl('#7b61ff', s); // radius r
export const tR = (s = 'R') => cl('#f59f0a', s); // big radius R
export const td = (s = 'd') => cl('#0ea5e9', s);
export const tCc = (s = 'C') => cl('#0cc281', s); // circumference
export const tAa = (s = 'A') => cl('#3c83f6', s); // area
export const SLATE = '#475569';
export const TOPT = 'rgba(60,131,246,0.40)';
export const BOTT = 'rgba(60,131,246,0.18)';
export const DISC = 'rgba(60,131,246,0.22)';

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

export type ChipState = { label: React.ReactNode; start: number; wrong?: number; right?: number; dim?: number };
export const Chips: React.FC<{ x: number; y: number; items: ChipState[]; out?: number; tags?: Record<number, { text: string; start: number; dy?: number }>; off?: number }> = ({ x, y, items, out, tags, off = 0 }) => {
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
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i + off]}</span>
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

/** A KaTeX label centred on pixel point p. */
export const TexAt: React.FC<{ p: Pt; tex: string; size?: number; o?: number; color?: string; dy?: number }> = ({ p, tex, size = 52, o = 1, color = C.ink }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0] - 400, width: 800, top: p[1] - size * 0.75, height: size * 1.5, display: 'flex', justifyContent: 'center', alignItems: 'center', whiteSpace: 'nowrap', opacity: o, pointerEvents: 'none' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** Answer chip that pops at `start`. */
export const Chip: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string; size?: number; out?: number }> = ({ x, y, start, children, color = C.green, size = 84, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - 200, width: 400, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${s})`, opacity: Math.min(1, s * 2) }}>
      <div style={{ background: color, color: '#fff', borderRadius: 40, padding: '2px 36px', fontSize: size, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.30)', whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

/** Grey (or coloured) pill + maths row, for the wrong-choice stories. */
export const WrongRow: React.FC<{ x: number; y: number; start: number; chip: React.ReactNode; tex?: string; note?: string; ok?: boolean; out?: number; size?: number }> = ({ x, y, start, chip, tex, note, ok, out, size = 46 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...s, opacity: op }}>
      <div style={{ background: ok ? C.green : '#d9dce4', color: ok ? '#fff' : '#7d8493', borderRadius: 18, padding: '4px 24px', fontSize: 46, fontWeight: 800 }}>{chip}</div>
      {tex && <Tex tex={tex} size={size} />}
      {note && <span style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>{note}</span>}
    </div>
  );
};
