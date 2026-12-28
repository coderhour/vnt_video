import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { AMB, BLU, NEVER, RED } from './parts';

export const PLUS = C.primary;
export const MINUS = C.violet;
export const V6 = [243, 81, 27, 9, 3, 1];
export const V4 = [729, 81, 9, 1];
export const isPlus = (i: number, n: number) => (n - 1 - i) % 2 === 0;

type Iv = [number, number?];
/** A spec is one interval or a list: ease(start) - ease(end), clamped to 0..1. */
export type Spec = Iv | Iv[];
export const amt = (f: number, sp: Spec | undefined) => {
  if (!sp) return 0;
  const list: Iv[] = Array.isArray(sp[0]) ? (sp as Iv[]) : [sp as Iv];
  let r = 0;
  for (const [a, b] of list) r += ease(f, a, 8) - (b !== undefined ? ease(f, b, 8) : 0);
  return Math.max(0, Math.min(1, r));
};

export const Brush: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 40 40" style={{ position: 'absolute', right: 6, top: 6 }}>
    <g transform="rotate(45 20 20)">
      <rect x="17" y="-4" width="6" height="20" rx="3" fill="#8a5a00" />
      <rect x="11" y="14" width="18" height="8" rx="2" fill="#64748b" />
      <path d="M11 22 h18 v14 l-4.5 -3 l-4.5 5 l-4.5 -5 l-4.5 3z" fill="#8a5a00" />
    </g>
  </svg>
);

/** A row of 0/1 tiles. y = tile centre. `on`, `paint`, `ban` are per-tile specs by index (0 = leftmost). */
export const Tiles: React.FC<{
  vals?: number[]; cy: number; size?: number; pitch?: number; start?: number; out?: number;
  popAt?: (i: number) => number; labelAt?: (i: number) => number;
  on?: (i: number) => Spec | undefined; paint?: (i: number) => Spec | undefined;
  badgeAt?: (i: number) => number; tag?: string; tagAt?: number; digitSize?: number;
}> = ({ vals = V6, cy, size = 160, pitch = 200, start = -100, out, popAt, labelAt, on, paint, badgeAt, tag, tagAt = NEVER, digitSize }) => {
  const f = useCurrentFrame();
  const n = vals.length;
  const g = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (g <= 0.01) return null;
  const x0 = 960 - ((n - 1) * pitch) / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: g, pointerEvents: 'none' }}>
      {vals.map((v, i) => {
        const p = popAt ? ease(f, popAt(i), 12) : 1;
        if (p <= 0.01) return null;
        const o = amt(f, on?.(i));
        const pa = amt(f, paint?.(i));
        const cx = x0 + i * pitch;
        const lp = labelAt ? ease(f, labelAt(i), 10) : 1;
        const ba = badgeAt ? ease(f, badgeAt(i), 12) : 0;
        const plus = isPlus(i, n);
        const bc = plus ? PLUS : MINUS;
        return (
          <div key={v}>
            <div style={{ position: 'absolute', left: cx - pitch / 2, width: pitch, top: cy - size / 2 - 66, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: lp * p }}>{v}</div>
            <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2 + (1 - p) * 24, width: size, height: size, boxSizing: 'border-box', borderRadius: 22, background: pa > 0 ? `color-mix(in srgb, ${AMB} ${Math.round(pa * 45)}%, #e6e8ee)` : '#e6e8ee', border: `${o > 0.5 ? 9 : 4}px solid ${pa > 0.5 ? AMB : o > 0.5 ? C.ink : '#b9bfcc'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: digitSize ?? Math.round(size * 0.6), fontWeight: 900, color: o > 0.5 ? C.ink : '#9aa0ad', opacity: p, boxShadow: o > 0.5 ? '0 10px 20px rgba(30,40,80,0.18)' : '0 4px 10px rgba(30,40,80,0.08)' }}>
              {o > 0.5 ? '1' : '0'}
              {pa > 0.4 && <Brush s={Math.round(size * 0.26)} />}
            </div>
            {ba > 0.01 && (
              <div style={{ position: 'absolute', left: cx - 40, top: cy + size / 2 + 20, width: 80, height: 80, borderRadius: '50%', background: bc, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, lineHeight: 1, transform: `scale(${ba}) translateX(${(1 - ba) * 60}px)`, opacity: ba }}>{plus ? '+' : '−'}</div>
            )}
          </div>
        );
      })}
      {tag && (
        <div style={{ position: 'absolute', left: x0 + (n - 1) * pitch + size / 2 - 330, width: 330, top: cy + size / 2 + (badgeAt ? 120 : 24), textAlign: 'right', fontSize: 52, fontWeight: 900, color: BLU, opacity: ease(f, tagAt, 10) }}>{tag}</div>
      )}
    </div>
  );
};

/** A red ring around the whole row of tiles. */
export const RowRing: React.FC<{ cy: number; n?: number; size?: number; pitch?: number; start: number; color?: string }> = ({ cy, n = 6, size = 160, pitch = 200, start, color = RED }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 12);
  if (e <= 0.01) return null;
  const w = (n - 1) * pitch + size + 30;
  return <div style={{ position: 'absolute', left: 960 - w / 2, top: cy - size / 2 - 9, width: w, height: size + 18, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: 40, opacity: e }} />;
};

/** The text of the latest entry whose frame has been reached. */
export const latest = (f: number, list: [number, string][]) => {
  let r = '';
  for (const [a, s] of list) if (f >= a) r = s;
  return r;
};
