import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-base-two-four-sums-match';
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

export type TRow = { cells: React.ReactNode[]; start: number; cellAt?: number; midAt?: number; grey?: boolean; hl?: string; dim?: number; dimAt?: number; out?: number };

/** Layer table: header + rows; the LAST cell of a row appears at `cellAt` (when given). */
export const LTable: React.FC<{ x: number; y: number; widths: number[]; heads: string[]; rows: TRow[]; rowH?: number; size?: number; headStart?: number; out?: number }> = ({ x, y, widths, heads, rows, rowH = 80, size = 50, headStart = -100, out }) => {
  const f = useCurrentFrame();
  const tw = widths.reduce((a, b) => a + b, 0);
  const go = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (go <= 0.01) return null;
  const hp = fadeUp(f, headStart);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: go, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: x, top: y, width: tw, height: 62, display: 'flex', alignItems: 'center', fontSize: Math.max(48, size * 0.72), fontWeight: 900, color: C.muted, ...hp, borderBottom: `4px solid ${C.line}` }}>
        {heads.map((h, i) => (
          <div key={i} style={{ width: widths[i], textAlign: 'center' }}>{h}</div>
        ))}
      </div>
      {rows.map((r, ri) => {
        const rs = fadeUp(f, r.start);
        const o = (rs.opacity as number) * (r.dimAt === undefined ? (r.dim ?? 1) : 1 - 0.65 * ease(f, r.dimAt, 12)) * (r.out === undefined ? 1 : 1 - ease(f, r.out, 10));
        if (o <= 0.01) return null;
        return (
          <div key={ri} style={{ position: 'absolute', left: x, top: y + 66 + ri * rowH, width: tw, height: rowH - 8, display: 'flex', alignItems: 'center', boxSizing: 'border-box', borderRadius: 16, background: r.hl ?? (r.grey ? '#eef0f5' : '#fff'), border: `3px solid ${r.hl ? 'transparent' : C.line}`, fontSize: size, fontWeight: 800, color: r.grey ? '#9aa0ad' : C.ink, opacity: o, transform: rs.transform, whiteSpace: 'nowrap' }}>
            {r.cells.map((c, ci) => {
              const last = ci === r.cells.length - 1;
              const co = last && r.cellAt !== undefined ? ease(f, r.cellAt, 10) : ci === 2 && r.midAt !== undefined ? ease(f, r.midAt, 10) : 1;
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

