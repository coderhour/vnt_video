import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-01-base-two-three-zeros';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const G2 = C.primary; // factor 2 / base 2
export const P3 = C.violet; // factor 3 / base 3 (5 in the variant)
export const RED = C.red;
export const OK = C.green;
export const AMB = C.amber;
export const BLU = C.blue;
export const SLATE = '#64748b';
export const GREY = '#e6e8ee';
export const NEVER = 1e9;

export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tG = (s: string) => cl(G2, s);
export const tP = (s: string) => cl(P3, s);
export const tR = (s: string) => cl(RED, s);
export const tS = (s: string) => cl(SLATE, s);

const vis = (f: number, start: number, out?: number, dur = 14) => {
  const s = fadeUp(f, start, dur);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return { o, tr: s.transform as string };
};

/** A group that fades up at `start` and out at `out`; children are positioned on the full frame. */
export const Fx: React.FC<{ start?: number; out?: number; children: React.ReactNode }> = ({ start = -100, out, children }) => {
  const f = useCurrentFrame();
  const { o, tr } = vis(f, start, out);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: tr, pointerEvents: 'none' }}>{children}</div>;
};

export const Row: React.FC<{ x: number; y: number; tex: string; start?: number; size?: number; out?: number; center?: boolean; color?: string }> = ({ x, y, tex, start = -100, size = 64, out, center, color }) => {
  const f = useCurrentFrame();
  const { o, tr } = vis(f, start, out);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - 900 : x, top: y, width: center ? 1800 : undefined, display: center ? 'flex' : undefined, justifyContent: center ? 'center' : undefined, whiteSpace: 'nowrap', transform: tr, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start?: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start = -100, out, w = 900, size = 48, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const { o, tr } = vis(f, start, out);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, transform: tr, opacity: o }}>
      {children}
    </div>
  );
};

export const Pl: React.FC<{ cx: number; y: number; start?: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ cx, y, start = -100, out, color = SLATE, size = 48, children }) => {
  const f = useCurrentFrame();
  const { o, tr } = vis(f, start, out);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', transform: tr, opacity: o }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; out?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start = -100, out, color, children }) => {
  const f = useCurrentFrame();
  const { o, tr } = vis(f, start, out);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${color ?? 'transparent'}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', transform: tr, opacity: o }}>
      {children}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round badge such as "=" or "≠", centred at (cx, cy). */
export const Badge: React.FC<{ cx: number; cy: number; start: number; color: string; text: string; d?: number; out?: number }> = ({ cx, cy, start, color, text, d = 84, out }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.66, fontWeight: 900, transform: `scale(${p})`, opacity: o }}>{text}</div>
  );
};

/** A number written in a base: a row of digit tiles, a subscript base, and a coloured bracket under the trailing zeros. */
export const NumRow: React.FC<{
  x: number; y: number; digits: string; base: string | number; zeros: number; zc: string; start?: number; tw?: number;
  lead?: string; brStart?: number; label?: string; out?: number; lsize?: number; labelSize?: number;
}> = ({ x, y, digits, base, zeros, zc, start = -100, tw = 90, lead, brStart = NEVER, label, out, lsize, labelSize = 40 }) => {
  const f = useCurrentFrame();
  const gap = Math.round(tw * 0.09);
  const h = Math.round(tw * 1.08);
  const n = digits.length;
  const br = ease(f, brStart, 14);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0.01) return null;
  const zx = x + (n - zeros) * (tw + gap);
  const zw = zeros * (tw + gap) - gap;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>
      {lead && (
        <div style={{ position: 'absolute', left: x - 420, width: 400, top: y, height: h, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: lsize ?? tw * 0.7, fontWeight: 800, color: C.ink, opacity: ease(f, start, 12), whiteSpace: 'nowrap' }}>{lead}</div>
      )}
      {digits.split('').map((d, i) => {
        const isZ = i >= n - zeros;
        const p = ease(f, start + i * 3, 12);
        const tint = isZ ? br : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (tw + gap), top: y + (1 - p) * 18, width: tw, height: h, boxSizing: 'border-box', borderRadius: tw * 0.16, background: tint > 0 ? `color-mix(in srgb, ${zc} ${Math.round(tint * 18)}%, #fff)` : '#fff', border: `${Math.max(3, tw * 0.05)}px solid ${tint > 0.5 ? zc : '#cfd4de'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: tw * 0.7, fontWeight: 900, color: C.ink, opacity: p, boxShadow: '0 4px 12px rgba(30,40,80,0.06)' }}>{d}</div>
        );
      })}
      <div style={{ position: 'absolute', left: x + n * (tw + gap) - gap + 8, top: y + h - tw * 0.3, fontSize: tw * 0.42, fontWeight: 900, color: C.muted, opacity: ease(f, start + n * 3, 10) }}>{base}</div>
      {zeros > 0 && br > 0 && <div style={{ position: 'absolute', left: zx, top: y + h + 10, width: zw * br, height: 12, borderRadius: 6, background: zc }} />}
      {label && br > 0 && (
        <div style={{ position: 'absolute', left: zx + zw / 2 - 200, width: 400, top: y + h + 26, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color: zc, opacity: br, whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </div>
  );
};

/** Factor chip: a green 2, a purple 3 (or 5), or a neutral 6 / 10 for a merged pair. Centred at (x, y). */
export const FChip: React.FC<{ x: number; y: number; v: string; color?: string; start?: number; out?: number; d?: number }> = ({ x, y, v, color, start = -100, out, d = 84 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const merged = !color;
  return (
    <div style={{ position: 'absolute', left: x - d / 2 - (merged ? 8 : 0), top: y - d / 2, width: d + (merged ? 16 : 0), height: d, boxSizing: 'border-box', borderRadius: merged ? 24 : '50%', background: merged ? '#eef0f5' : color, border: merged ? `5px solid ${C.ink}` : 'none', color: merged ? C.ink : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.62, fontWeight: 900, transform: `scale(${p})`, opacity: o }}>{v}</div>
  );
};

/** Straight line (svg) from a to b, drawn in over `dur` frames. */
export const Link: React.FC<{ a: [number, number]; b: [number, number]; color: string; start: number; out?: number; dash?: boolean }> = ({ a, b, color, start, out, dash }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0.01) return null;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>
      <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={6} strokeLinecap="round" strokeDasharray={dash ? '4 12' : undefined} />
    </svg>
  );
};

/** A small number tile that can be lit, or struck by a green (factor 2) and/or purple (factor 3) line. */
export const NTile: React.FC<{ x: number; y: number; v: string; w?: number; h?: number; size?: number; start?: number; strikes?: { color: string; at: number }[]; lit?: string; litAt?: number; out?: number }> = ({ x, y, v, w = 110, h = 110, size = 56, start = -100, strikes = [], lit, litAt = NEVER, out }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const sk = strikes.length ? Math.max(...strikes.map((s) => ease(f, s.at, 10))) : 0;
  const l = lit ? ease(f, litAt, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${p})`, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 20, background: l > 0 ? 'rgba(245,159,10,0.16)' : '#fff', border: `${l > 0 ? 6 : 4}px solid ${l > 0 ? lit : '#cfd4de'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: sk > 0.5 ? '#9aa0ad' : C.ink, boxShadow: '0 4px 12px rgba(30,40,80,0.06)' }}>{v}</div>
      {strikes.length > 0 && (
        <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
          {strikes.map((s, i) => {
            const pr = ease(f, s.at, 10);
            if (pr <= 0.01) return null;
            const dn = i % 2 === 0; // alternate diagonals so two strikes make an X
            const [x1, y1, x2, y2] = dn ? [10, 10, w - 10, h - 10] : [w - 10, 10, 10, h - 10];
            return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * pr} y2={y1 + (y2 - y1) * pr} stroke={s.color} strokeWidth={8} strokeLinecap="round" />;
          })}
        </svg>
      )}
    </div>
  );
};

export type TRow = { cells: React.ReactNode[]; start: number; cellAt?: number; grey?: boolean; hl?: string; dim?: number; out?: number };

/** Layer table: header + rows; the LAST cell of a row appears at `cellAt` (when given). */
export const LTable: React.FC<{ x: number; y: number; widths: number[]; heads: string[]; rows: TRow[]; rowH?: number; size?: number; headStart?: number; out?: number }> = ({ x, y, widths, heads, rows, rowH = 80, size = 50, headStart = -100, out }) => {
  const f = useCurrentFrame();
  const tw = widths.reduce((a, b) => a + b, 0);
  const go = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (go <= 0.01) return null;
  const hp = fadeUp(f, headStart);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: go, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: x, top: y, width: tw, height: 62, display: 'flex', alignItems: 'center', fontSize: size * 0.72, fontWeight: 900, color: C.muted, ...hp, borderBottom: `4px solid ${C.line}` }}>
        {heads.map((h, i) => (
          <div key={i} style={{ width: widths[i], textAlign: 'center' }}>{h}</div>
        ))}
      </div>
      {rows.map((r, ri) => {
        const rs = fadeUp(f, r.start);
        const o = (rs.opacity as number) * (r.dim ?? 1) * (r.out === undefined ? 1 : 1 - ease(f, r.out, 10));
        if (o <= 0.01) return null;
        return (
          <div key={ri} style={{ position: 'absolute', left: x, top: y + 66 + ri * rowH, width: tw, height: rowH - 8, display: 'flex', alignItems: 'center', boxSizing: 'border-box', borderRadius: 16, background: r.hl ?? (r.grey ? '#eef0f5' : '#fff'), border: `3px solid ${r.hl ? 'transparent' : C.line}`, fontSize: size, fontWeight: 800, color: r.grey ? '#9aa0ad' : C.ink, opacity: o, transform: rs.transform, whiteSpace: 'nowrap' }}>
            {r.cells.map((c, ci) => {
              const last = ci === r.cells.length - 1;
              const co = last && r.cellAt !== undefined ? ease(f, r.cellAt, 10) : 1;
              return (
                <div key={ci} style={{ width: widths[ci], textAlign: 'center', opacity: co }}>
                  {c}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/** The shared question prompt. */
export const QPrompt: React.FC<{ size?: number; mark?: number }> = ({ size = 52, mark = NEVER }) => {
  const f = useCurrentFrame();
  const a = ease(f, mark, 18);
  const hl: React.CSSProperties = { backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 };
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      For how many integers <i>n</i> with <Tex tex="1 \le n \le 2024" size={size} />, does <i>n</i> end in the <span style={hl}>same number of zeros</span> when written in{' '}
      <span style={{ color: G2, fontWeight: 900 }}>base 2</span> as when written in <span style={{ color: P3, fontWeight: 900 }}>base 3</span>?
    </div>
  );
};

export const CHOICES = ['675', '788', '807', '810', '811'];

export const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; w?: number; out?: number; right?: number }> = ({ x, y, start, size = 64, gap = 22, w = 200, out, right }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: fo }}>
      {CHOICES.map((c, i) => {
        const ok = right !== undefined && i === 4 ? ease(f, right, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: ok > 0 ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${ok > 0 ? OK : 'transparent'}`, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
