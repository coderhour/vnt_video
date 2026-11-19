import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-19-am-gm';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// Colours, fixed for the whole video: a blue, b amber, AM green, GM violet, hole slate.
export const BLU = C.blue;
export const AMB = C.amber;
export const GRN = C.primary;
export const VIO = C.violet;
export const OK = C.green;
export const RD = C.red;
export const HOLE = '#e3e6ee';
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const A = (s = 'a') => cl(BLU, s);
export const Bq = (s = 'b') => cl(AMB, s);
export const AMc = (s: string) => cl(GRN, s);
export const GMc = (s: string) => cl(VIO, s);
export const RED = (s: string) => cl(RD, s);
export const OKc = (s: string) => cl(OK, s);

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

export const Tk: React.FC<{ at: number; v?: number }> = ({ at, v = 0.22 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={20} layout="none">
    <Audio src={TICK} volume={v} />
  </Sequence>
);
export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** One part of a maths row: fades in at `start`, may swap to `tex2` (green, popping) at `swap`. */
export type Part = { tex: string; start: number; tex2?: string; swap?: number; color?: string; bg?: string; border?: string; dx?: number; dy?: number; out?: number };
export const Parts: React.FC<{ x?: number; centre?: number; y: number; parts: Part[]; size?: number; out?: number; gap?: number; card?: boolean; color?: string }> = ({
  x = 0, centre, y, parts, size = 56, out, gap = 8, card, color = C.ink,
}) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  const first = Math.min(...parts.map((p) => p.start));
  if (fo <= 0 || f < first - 1) return null;
  const row = (
    <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: fo, ...(card && { background: C.card, borderRadius: 24, padding: '10px 28px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }) }}>
      {parts.map((p, i) => {
        const e = ease(f, p.start, 12);
        const swapped = p.swap !== undefined && p.tex2 !== undefined && f >= p.swap;
        const sp = swapped ? pop(f, p.swap as number) : 1;
        const tx = (1 - e) * (p.dx ?? 0);
        const ty = (1 - e) * (p.dy ?? 24);
        const bgBox = p.bg ? { background: p.bg, border: `4px ${p.border ? 'solid' : 'dashed'} ${p.border ?? C.muted}`, borderRadius: 16, padding: '0 12px' } : {};
        return (
          <span key={i} style={{ display: 'inline-block', opacity: e, transform: `translate(${tx}px, ${ty}px) scale(${swapped ? 0.85 + 0.15 * sp : 1})`, ...bgBox }}>
            <Tex tex={swapped ? (p.tex2 as string) : p.tex} size={size} color={swapped ? OK : p.color ?? color} />
          </span>
        );
      })}
    </div>
  );
  if (centre !== undefined) return <div style={{ position: 'absolute', left: centre - 1000, width: 2000, top: y, display: 'flex', justifyContent: 'center' }}>{row}</div>;
  return <div style={{ position: 'absolute', left: x, top: y }}>{row}</div>;
};

/** A single row, shorthand. */
export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; centre?: number; size?: number; color?: string; out?: number; card?: boolean }> = ({ y, tex, start, x = 0, centre, size = 56, color, out, card }) => (
  <Parts x={x} centre={centre} y={y} size={size} out={out} card={card} color={color} parts={[{ tex, start }]} />
);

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

export const Tag: React.FC<{ x?: number; centre?: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x = 0, centre, y, start, out, color, size = 42, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const op = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const el = <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: op, transform: `scale(${0.8 + 0.2 * p})` }}>{children}</div>;
  if (centre !== undefined) return <div style={{ position: 'absolute', left: centre - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center' }}>{el}</div>;
  return <div style={{ position: 'absolute', left: x, top: y }}>{el}</div>;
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

export const CardBg: React.FC<{ x: number; y: number; w: number; h: number; start?: number; out?: number }> = ({ x, y, w, h, start = 0, out }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }} />;
};

export type ChipState = { label: React.ReactNode; start: number; wrong?: number; right?: number; dim?: number };
export const Chips: React.FC<{ x: number; y: number; items: ChipState[]; out?: number; tags?: Record<number, { text: React.ReactNode; start: number }> }> = ({ x, y, items, out, tags }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: fo }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '8px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ opacity: 0.6, fontSize: 34 }}>{'ABCDE'[i]}</span>
            {c.label}
            {tags?.[i] && (
              <div style={{ position: 'absolute', left: -20, right: -20, top: '100%', marginTop: 10, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, tags[i].start, 8) }}>{tags[i].text}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- SVG helpers ----------
export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

export const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

export const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

/** Bracket over (or under) the span x0..x1 at height y; label centred beyond it. */
export const Brace: React.FC<{ x0: number; x1: number; y: number; color: string; o?: number; down?: boolean; label?: string; size?: number }> = ({ x0, x1, y, color, o = 1, down = false, label, size = 48 }) => {
  if (o <= 0) return null;
  const d = down ? -14 : 14;
  return (
    <g opacity={o}>
      <path d={`M ${x0} ${y + d} V ${y} H ${x1} V ${y + d}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      {label && <Lbl p={[(x0 + x1) / 2, down ? y + 38 : y - 34]} text={label} color={color} size={size} />}
    </g>
  );
};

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

/** Arc(s) at vertex v between the directions to p and q (pixel coords), radius r. */
export const AngleArc: React.FC<{ v: Pt; p: Pt; q: Pt; r: number; n?: number; color: string; o?: number; w?: number }> = ({ v, p, q, r, n = 1, color, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const ang = (t: Pt) => Math.atan2(t[1] - v[1], t[0] - v[0]);
  const a0 = ang(p);
  let a1 = ang(q);
  let d = a1 - a0;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  a1 = a0 + d;
  const sweep = d > 0 ? 1 : 0;
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const rr = r + i * 14;
        const s: Pt = [v[0] + rr * Math.cos(a0), v[1] + rr * Math.sin(a0)];
        const e: Pt = [v[0] + rr * Math.cos(a1), v[1] + rr * Math.sin(a1)];
        return <path key={i} d={`M ${s[0]} ${s[1]} A ${rr} ${rr} 0 0 ${sweep} ${e[0]} ${e[1]}`} />;
      })}
    </g>
  );
};

export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);
