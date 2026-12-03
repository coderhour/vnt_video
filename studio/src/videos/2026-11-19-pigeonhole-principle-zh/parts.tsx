import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO, ZH_FONT } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-19-pigeonhole-principle-zh';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per quantity, the whole video (figures AND KaTeX).
export const GRN = C.primary; // pigeons / N
export const GRN_D = '#089a66';
export const VIO = C.violet; // holes / k
export const AMB = C.amber; // m
export const BLU = C.blue; // the +1 pigeon
export const BLU_D = '#2563c9';
export const RED = C.red;
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tN = (s = 'N') => cl(GRN, s);
export const tK = (s = 'k') => cl(VIO, s);
export const tM = (s = 'm') => cl(AMB, s);
export const tP = (s = '1') => cl(BLU, s);

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
/** fade in at a, out at b */
export const win = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));
/** pulse 0 -> 1 -> 0 */
export const pulse = (f: number, a: number, len = 40) => ease(f, a, 6) * (1 - ease(f, a + len, 14));

export const Chime: React.FC<{ at: number; v?: number }> = ({ at, v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={v} />
  </Sequence>
);

// ---------- polyline flight ----------
export const plen = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export const polyAt = (pts: Pt[], s: number): Pt => {
  let rest = s;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (rest <= l || i === pts.length - 1) {
      const t = l === 0 ? 1 : Math.min(1, rest / l);
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
    }
    rest -= l;
  }
  return pts[pts.length - 1];
};
export type Fl = { x: number; y: number; moving: boolean; done: boolean; started: boolean; dur: number };
/** Eased flight along pts from frame t0 (duration from the path length unless given). */
export const fly = (f: number, t0: number, pts: Pt[], dur?: number): Fl => {
  const L = plen(pts);
  const d = dur ?? Math.round(Math.max(20, Math.min(40, L / 55)));
  const p = ease(f, t0, d);
  const [x, y] = polyAt(pts, p * L);
  return { x, y, moving: f >= t0 && f < t0 + d, done: f >= t0 + d, started: f >= t0, dur: d };
};
export const flyDur = (pts: Pt[]) => Math.round(Math.max(20, Math.min(40, plen(pts) / 55)));

// ---------- Figure P: 12 month boxes ----------
export const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
export const boxLT = (m: number): Pt => [120 + 186 * (m % 6), 170 + 196 * Math.floor(m / 6)];
export const slotPos = (m: number, i: number): Pt => {
  const [l, t] = boxLT(m);
  return [l + 35 + 50 * i, t + 122];
};
export const qPos = (j: number, row = 0, y0 = 660): Pt => [150 + 58 * j, y0 + 60 * row];
/** route from `from` (queue or anywhere below the boxes) into slot i of month m; row 0 goes round the right-hand corridor */
export const toBox = (from: Pt, m: number, slot: number): Pt[] => {
  const [tx, ty] = slotPos(m, slot);
  if (m >= 6) return [from, [tx, 604], [tx, ty]];
  return [from, [1262, 604], [1262, 128], [tx, 128], [tx, ty]];
};

export const Kid: React.FC<{ x: number; y: number; color?: string; moving?: boolean; o?: number; r?: number }> = ({ x, y, color = GRN, moving = false, o = 1, r = 22 }) => {
  if (o <= 0) return null;
  const dark = color === BLU ? BLU_D : GRN_D;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={moving ? r + 3 : r} fill={color} fillOpacity={moving ? 1 : 0.85} stroke={moving ? dark : dark} strokeWidth={moving ? 4 : 3} />
      <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.28} fill="#fff" opacity={0.5} />
    </g>
  );
};

export const FigBoxes: React.FC<{
  o?: number;
  amber?: (m: number) => number; // amber pulse
  flash?: (m: number) => number; // violet flash
  full?: (m: number) => number; // "full" badge
  months?: number;
}> = ({ o = 1, amber, flash, full, months = 12 }) => (
  <g opacity={o}>
    {Array.from({ length: months }, (_, m) => {
      const [l, t] = boxLT(m);
      const a = amber?.(m) ?? 0;
      const fl = flash?.(m) ?? 0;
      const fu = full?.(m) ?? 0;
      return (
        <g key={m}>
          <rect x={l} y={t} width={170} height={176} rx={18} fill="#fff" />
          <rect x={l} y={t} width={170} height={176} rx={18} fill={C.violetSoft} stroke={VIO} strokeWidth={4} />
          {fl > 0 && <rect x={l} y={t} width={170} height={176} rx={18} fill={VIO} opacity={0.3 * fl} />}
          {a > 0 && <rect x={l - 6 * a} y={t - 6 * a} width={170 + 12 * a} height={176 + 12 * a} rx={22} fill="none" stroke={AMB} strokeWidth={4 + 6 * a} opacity={a} />}
          <text x={l + 85} y={t + 44} fontFamily={ZH_FONT} fontWeight={900} fontSize={48} fill={VIO} textAnchor="middle" dominantBaseline="central">
            {MONTHS[m]}
          </text>
          {fu > 0 && (
            <g opacity={fu}>
              <rect x={l + 100} y={t + 108} width={62} height={34} rx={17} fill={VIO} />
              <text x={l + 131} y={t + 126} fontFamily={ZH_FONT} fontWeight={900} fontSize={24} fill="#fff" textAnchor="middle" dominantBaseline="central">
                满
              </text>
            </g>
          )}
        </g>
      );
    })}
  </g>
);

// ---------- HTML helpers ----------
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

/** one equation row revealed in two steps on the same baseline: `left` at `start`, `right` at `start2` (phantom keeps the width) */
export const EqSplit: React.FC<{ y: number; left: string; right: string; start: number; start2: number; x?: number; size?: number; out?: number }> = ({ y, left, right, start, start2, x = 940, size = 56, out }) => (
  <>
    <Eq x={x} y={y} start={start} out={out} size={size} tex={`${left}\\phantom{${right}}`} />
    <Eq x={x} y={y} start={start2} out={out} size={size} tex={`\\phantom{${left}}${right}`} />
  </>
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

/** coloured pill; `outline` = white pill with a coloured border */
export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; outline?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 42, outline, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const tr = `${s.transform ?? ''}${center ? ' translateX(-50%)' : ''}`;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, background: outline ? '#fff' : color, color: outline ? color : '#fff', border: outline ? `5px solid ${color}` : 'none',
        borderRadius: 999, padding: outline ? '5px 26px' : '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, transform: tr, opacity: op,
      }}
    >
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; size?: number }> = ({ x, y, ok, start, out, size = 54 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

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

export const Cross: React.FC<{ at: Pt; size?: number; o?: number; color?: string }> = ({ at, size = 70, o = 1, color = C.red }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={color} strokeWidth={14} strokeLinecap="round">
      <line x1={at[0] - size / 2} y1={at[1] - size / 2} x2={at[0] + size / 2} y2={at[1] + size / 2} />
      <line x1={at[0] + size / 2} y1={at[1] - size / 2} x2={at[0] - size / 2} y2={at[1] + size / 2} />
    </g>
  );

export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central">
      {text}
    </text>
  );

/** A formula row of tokens, each optionally labelled (above or below). Hidden tokens keep their space. */
export type LTok = { tex: string; show: number; label?: string; lc?: string; above?: boolean };
export const LabRow: React.FC<{ x: number; y: number; w: number; toks: LTok[]; size?: number; lsize?: number }> = ({ x, y, w, toks, size = 96, lsize = 36 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', alignItems: 'center', whiteSpace: 'nowrap' }}>
    {toks.map((t, i) => (
      <span key={i} style={{ position: 'relative', display: 'inline-block', padding: '0 6px', opacity: t.show, transform: `translateY(${(1 - t.show) * 18}px)` }}>
        <Tex tex={t.tex} size={size} />
        {t.label && (
          <span style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', [t.above ? 'bottom' : 'top']: '100%', marginTop: t.above ? 0 : -6, marginBottom: t.above ? -6 : 0, fontSize: lsize, fontWeight: 800, color: t.lc ?? C.ink, whiteSpace: 'nowrap' }}>{t.label}</span>
        )}
      </span>
    ))}
  </div>
);

/** Shared formula card contents: N = k(m - 1) + 1 */
export const FORMULA_TEX = `${tN('N')}=${tK('k')}\\,(${tM('m')}-1)${cl(BLU, '\\;+\\;1')}`;

/** Question card (centred or strip). */
export const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; o?: number; pad?: string; children: React.ReactNode }> = ({ x = 160, y = 180, w = 1600, size = 52, o = 1, pad = '34px 44px', children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, background: C.card, borderRadius: 26, padding: pad, fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{children}</div>
);

export type Choice = { label: string; start: number; right?: number; dim?: number };
export const ChoiceRow: React.FC<{ x: number; y: number; items: Choice[]; size?: number; gap?: number }> = ({ x, y, items, size = 56, gap = 18 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap' }}>
      {items.map((c, i) => {
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 ? '#fff' : dim > 0 ? '#7d8493' : C.ink;
        return (
          <div key={i} style={{ ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c.label}
          </div>
        );
      })}
    </div>
  );
};

/** Joins consecutive scenes into one, so a figure carries on across a split. */
export const joinScenes = (list: Scene[]): Scene => {
  const a = list[0];
  const last = list[list.length - 1];
  return { ...a, frames: last.from + last.frames - a.from, lines: list.flatMap((s) => s.lines.map((l) => ({ ...l, from: l.from + s.from - a.from }))) };
};
