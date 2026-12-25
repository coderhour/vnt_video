import { Stage } from '../../lib/grid';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-25-after-three-four-five';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
/** Eased value through keyframes [frame, value] (the spinning line's slope). */
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));


export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};


// ---------------------------------------------------------------- figure: overlapping squares (maths coords, y UP)
export const QCHOICES = ['2', '3', '4', '5', '6'];
export type Fig = { a: number; c: number; s: number; ox: number; oy: number };
export const MAIN: Fig = { a: 20, c: 29, s: 20, ox: 200, oy: 780 };
export const TEST: Fig = { a: 3, c: 5, s: 100, ox: 260, oy: 780 };
export const small = (s: number, ox: number, oy: number): Fig => ({ a: 20, c: 29, s, ox, oy });

type SqP = { fig?: Fig; big?: number; g?: number; v?: number; ov?: number; corn?: number; grid?: number; bigC?: string; pulseOv?: number; pulseCorn?: number };
/** Big square c x c, short-leg square (green, bottom-left a x a), long-leg square (violet, top-right, side a+1), overlap, two empty corners. */
export const Squares: React.FC<SqP> = ({ fig = MAIN, big = 1, g = 1, v = 1, ov = 1, corn = 1, grid = 0, bigC = C.muted, pulseOv = 0, pulseCorn = 0 }) => {
  const { a, c, s, ox, oy } = fig;
  const b = a + 1, p = c - b;
  const X = (x: number) => ox + s * x, Y = (y: number) => oy - s * y;
  const R = (x0: number, y0: number, x1: number, y1: number) => ({ x: X(x0), y: Y(y1), width: s * (x1 - x0), height: s * (y1 - y0) });
  const sl = (t: number) => (1 - t) * 60;
  const hatch = `hat${s}`;
  return (
    <g>
      <defs>
        <pattern id={hatch} width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={14} height={14} fill="rgba(245,159,10,0.10)" /><line x1={0} y1={0} x2={0} y2={14} stroke={C.amber} strokeWidth={5} /></pattern>
      </defs>
      <rect {...R(0, 0, c, c)} fill="#fff" fillOpacity={big} stroke={bigC} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - big} />
      <g opacity={corn}>
        <rect {...R(0, a, p, c)} fill={`url(#${hatch})`} stroke={C.amber} strokeWidth={3 + 5 * pulseCorn} />
        <rect {...R(a, 0, c, p)} fill={`url(#${hatch})`} stroke={C.amber} strokeWidth={3 + 5 * pulseCorn} />
      </g>
      <g opacity={g} transform={`translate(${-sl(g)} ${sl(g)})`}><rect {...R(0, 0, a, a)} fill="rgba(33,196,93,0.22)" stroke={C.green} strokeWidth={5} /></g>
      <g opacity={v} transform={`translate(${sl(v)} ${-sl(v)})`}><rect {...R(p, p, c, c)} fill="rgba(123,97,255,0.22)" stroke={C.violet} strokeWidth={5} /></g>
      <rect {...R(p, p, a, a)} fill="rgba(60,40,200,0.38)" stroke={C.violet} strokeWidth={4 + 8 * pulseOv} opacity={ov} />
      {grid > 0 && Array.from({ length: c + 1 }, (_, i) => (
        <g key={i} opacity={grid} stroke={C.muted} strokeWidth={2} strokeOpacity={0.55}>
          <line x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(c)} /><line x1={X(0)} y1={Y(i)} x2={X(c)} y2={Y(i)} />
        </g>
      ))}
    </g>
  );
};
/** Pixel positions of the figure's labels. */
export const figPts = (fig: Fig) => {
  const { a, c, s, ox, oy } = fig;
  const p = c - a - 1;
  const X = (x: number) => ox + s * x, Y = (y: number) => oy - s * y;
  return { X, Y, p, cornTL: [X(p / 2), Y(c)] as const, cornLeft: X(0), cornMidY: Y((a + c) / 2), ovC: [X((p + a) / 2), Y((p + a) / 2)] as const };
};

export const Pulse: (f: number, a: number, dur?: number) => number = (f, a, dur = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / dur)));
