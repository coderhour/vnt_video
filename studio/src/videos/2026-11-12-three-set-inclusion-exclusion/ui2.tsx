import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

/** Content centred on x (top at y); fades up at `start`, out at `out`. */
export const Ctr: React.FC<{ x: number; y: number; start: number; out?: number; popIn?: boolean; children: React.ReactNode }> = ({ x, y, start, out, popIn, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  const op = (s.opacity as number) * fo;
  if (op <= 0) return null;
  const sc = popIn ? pop(f, start) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, display: 'flex', justifyContent: 'center', overflow: 'visible' }}>
      <div style={{ whiteSpace: 'nowrap', opacity: op, transform: popIn ? `scale(${sc})` : s.transform }}>{children}</div>
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; popIn?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 48, popIn, children }) => (
  <Ctr x={x} y={y} start={start} out={out} popIn={popIn}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </Ctr>
);

/** A centred KaTeX row. `res` = the result part (after "="), shown at frame `resAt` (the word that says it); its space is reserved. */
export const Row: React.FC<{ x: number; y: number; start: number; out?: number; tex: string; size?: number; color?: string; bg?: boolean; res?: string; resAt?: number }> = ({ x, y, start, out, tex, size = 64, color = C.ink, bg, res, resAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <Ctr x={x} y={y} start={start} out={out}>
      <div style={{ display: 'flex', alignItems: 'center', gap: res ? size * 0.2 : 0, ...(bg ? { background: C.card, borderRadius: 22, padding: '6px 26px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' } : {}) }}>
        <Tex tex={tex} size={size} color={color} />
        {res && (
          <span style={{ opacity: ease(f, resAt, 8), transform: `scale(${1 + 0.12 * (1 - ease(f, resAt, 8))})` }}>
            <Tex tex={res} size={size} color={color} />
          </span>
        )}
      </div>
    </Ctr>
  );
};

export const ring = (f: number, start: number) => ease(f, start, 6);
/** 0..1..0 bump between a and b. */
export const bump = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
/** A pulsing scale 1..1+amp while a<=f<b. */
export const beat = (f: number, a: number, b: number, amp = 0.3, per = 14) => (f >= a && f < b ? 1 + amp * Math.abs(Math.sin(((f - a) / per) * Math.PI)) : 1);

import type { Scene } from '../../lib/Explainer';
import { at } from '../../lib/Explainer';
export const F = (f: number, a: number, d = 12) => ease(f, a, d);
/** Line-time helper for a scene that continues an earlier scene: lines before `base` are long past. */
export const mkT = (scene: Scene, base = 0) => (i: number, t = 0) => (i < base ? -9999 : at(scene, i - base, t));

import { interpolate } from 'remotion';
/** One KaTeX row revealed left to right by a wipe. stops = [frame, fraction] pairs (frames increasing); `after` sits right behind the row. */
export const WipeRow: React.FC<{ x: number; y: number; tex: string; size: number; stops: [number, number][]; before?: React.ReactNode; after?: React.ReactNode }> = ({ x, y, tex, size, stops, before, after }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, stops.map((s, i) => s[0] + i * 0.01), stops.map((s) => s[1]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
      {before}
      <div style={{ clipPath: `inset(-12px ${(1 - p) * 100}% -12px -6px)` }}>
        <Tex tex={tex} size={size} />
      </div>
      {after}
    </div>
  );
};
