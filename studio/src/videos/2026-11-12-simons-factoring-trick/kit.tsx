import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);

export type T = {
  tex: string;
  show?: number; // 0..1
  tag?: { text: string; color: string; start: number };
  strike?: number;
  hl?: number; // green highlight 0..1
  amber?: number; // amber highlight 0..1
  red?: number; // red highlight 0..1
  color?: string;
};

/** A row of separately styled tokens; `center` centres it on the 1920 px frame, otherwise x is its left edge. */
export const TRow: React.FC<{ x?: number; y: number; toks: T[]; size?: number; out?: number; center?: boolean; gap?: number; bg?: boolean; w?: number; glow?: number }> = ({ x = 0, y, toks, size = 64, out, center, gap = 4, bg, w = 1920, glow = 0 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  const any = Math.max(...toks.map((t) => (t.show === undefined ? 1 : t.show)));
  if (fo <= 0 || any <= 0) return null;
  const inner = (
    <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: fo, ...(bg && { background: C.card, borderRadius: 24, padding: '8px 26px', boxShadow: glow > 0 ? `0 0 0 5px rgba(12,194,129,${glow}), 0 0 36px rgba(12,194,129,${glow * 0.45})` : '0 6px 22px rgba(30,40,80,0.08)' }) }}>
      {toks.map((t, i) => {
        const sh = t.show === undefined ? 1 : t.show;
        const hl = t.hl ?? 0;
        const am = t.amber ?? 0;
        const rd = t.red ?? 0;
        const st = t.strike ?? 0;
        const bgc = rd > 0 ? `rgba(239,67,67,${0.2 * rd})` : am > 0 ? `rgba(245,159,10,${0.3 * am})` : `rgba(12,194,129,${0.28 * hl})`;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', padding: '2px 8px', borderRadius: 14, background: bgc, opacity: sh * (1 - 0.6 * st), transform: `translateY(${(1 - sh) * 18}px)` }}>
            <Tex tex={t.tex.replace(/^(\s*)([+-])/, '$1{}$2')} size={size} color={t.color ?? C.ink} />
            {st > 0 && <span style={{ position: 'absolute', left: 4, top: '52%', height: 7, width: `calc(${st * 100}% - 8px)`, background: C.red, borderRadius: 4 }} />}
            {t.tag && <TagAbove {...t.tag} size={Math.max(34, Math.round(size * 0.52))} />}
          </span>
        );
      })}
    </div>
  );
  return center ? (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center' }}>{inner}</div>
  ) : (
    <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>
  );
};

const TagAbove: React.FC<{ text: string; color: string; start: number; size: number }> = ({ text, color, start, size }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <span style={{ position: 'absolute', left: '50%', bottom: '100%', transform: `translate(-50%, ${(1 - p) * 10 - 2}px)`, opacity: p, background: color, color: '#fff', borderRadius: 999, padding: '2px 18px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</span>
  );
};

/** A glowing green frame around a rectangle (the "boxed" answer row). */
export const GlowBox: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; out?: number }> = ({ x, y, w, h, start, color = '12,194,129', out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (0.7 + 0.3 * Math.sin(((f - start) / 30) * Math.PI * 2)) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 24, boxShadow: `0 0 0 5px rgba(${color},${o}), 0 0 36px rgba(${color},${o * 0.45})` }} />;
};

/** A pill with any content (text or Tex). */
export const Pil: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const inner = <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, ...s, opacity: op }}>{children}</div>;
  return center ? <div style={{ position: 'absolute', left: x, top: y, width: 1920, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

/** A white card behind content. */
export const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; out?: number }> = ({ x, y, w, h, start = -99, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o }} />;
};

/** Red rotated stamp. */
export const Stamp: React.FC<{ x: number; y: number; start: number; text: string; size?: number; rot?: number; color?: string; out?: number }> = ({ x, y, start, text, size = 80, rot = -8, color = C.red, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${1.5 - 0.5 * p})`, opacity: o, border: `8px solid ${color}`, color, borderRadius: 20, padding: '2px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', background: 'rgba(246,247,251,0.85)' }}>{text}</div>
  );
};

/** Curved arrow in svg px with a draw-on progress p. */
export const Arrow: React.FC<{ a: [number, number]; b: [number, number]; c: [number, number]; color: string; p: number; w?: number; o?: number }> = ({ a, b, c, color, p, w = 7, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const ang = Math.atan2(b[1] - c[1], b[0] - c[0]);
  const h = (s: number): string => `${b[0] - 24 * Math.cos(ang + s)} ${b[1] - 24 * Math.sin(ang + s)}`;
  return (
    <g stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o}>
      <path d={`M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.92 && <path d={`M ${h(0.5)} L ${b[0]} ${b[1]} L ${h(-0.5)}`} />}
    </g>
  );
};
