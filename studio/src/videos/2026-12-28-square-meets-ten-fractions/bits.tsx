import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chime } from './parts';

/** Eased 0..1 over d frames from a. */
export const F = (f: number, a: number, d = 12) => ease(f, a, d);

const vis = (f: number, start: number, out?: number) => {
  const s = fadeUp(f, start);
  return { s, op: (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)) };
};

/** Centred maths row at (cx, y); `strike` = frame a red bar crosses it out. */
export const EqC: React.FC<{ cx: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; strike?: number }> = ({ cx, y, tex, start, out, size = 72, color = C.ink, strike }) => {
  const f = useCurrentFrame();
  const { s, op } = vis(f, start, out);
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, whiteSpace: 'nowrap', transform: `translateX(-50%) ${s.transform ?? ''}`, opacity: op }}>
      <Tex tex={tex} size={size} color={color} />
      {strike !== undefined && <div style={{ position: 'absolute', left: -10, top: '50%', height: 9, width: `calc(${ease(f, strike, 10) * 100}% + 20px)`, background: C.red, borderRadius: 5 }} />}
    </div>
  );
};

/** Centred pill/tag at (cx, y). */
export const TagC: React.FC<{ cx: number; y: number; start: number; out?: number; color: string; size?: number; light?: boolean; children: React.ReactNode }> = ({ cx, y, start, out, color, size = 50, light, children }) => {
  const f = useCurrentFrame();
  const { s, op } = vis(f, start, out);
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: `translateX(-50%) ${s.transform ?? ''}`, opacity: op, background: light ? C.card : color, color: light ? color : '#fff', border: light ? `4px solid ${color}` : undefined, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** Plain text at (cx, y), centred. */
export const TxtC: React.FC<{ cx: number; y: number; start: number; out?: number; color?: string; size?: number; weight?: number; w?: number; children: React.ReactNode }> = ({ cx, y, start, out, color = C.ink, size = 52, weight = 800, w = 1200, children }) => {
  const f = useCurrentFrame();
  const { s, op } = vis(f, start, out);
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, textAlign: 'center', fontSize: size, fontWeight: weight, color, lineHeight: 1.2, opacity: op, transform: s.transform as string }}>
      {children}
    </div>
  );
};

/** Green answer chip that pops at `start` (with chime at `chime`). */
export const AnsChip: React.FC<{ x: number; y: number; start: number; chime?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, chime, children, size = 96 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <>
      {chime !== undefined && <Chime at={chime} />}
      {f >= start && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${p})`, background: C.green, color: '#fff', borderRadius: 36, padding: '4px 36px', fontSize: size, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {children}
        </div>
      )}
    </>
  );
};

/** Soft glow ring pulse around a point (SVG). */
export const Ring: React.FC<{ cx: number; cy: number; start: number; end: number; color: string; r?: number }> = ({ cx, cy, start, end, color, r = 30 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 5) * (1 - ease(f, end, 6));
  if (o <= 0) return null;
  const w = 0.5 + 0.5 * Math.sin(((f - start) / 12) * Math.PI);
  return <circle cx={cx} cy={cy} r={r + 6 * w} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};
