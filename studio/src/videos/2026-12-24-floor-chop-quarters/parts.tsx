import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-floor-chop-quarters';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const GR = C.primary; // floor / left side
export const PU = C.violet; // line / right side
export const RD = C.red; // traps
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

/** Tex colour helper */
export const tc = (col: string, s: string) => `\\textcolor{${col}}{${s}}`;
export const FL = (s: string) => `\\left\\lfloor ${s}\\right\\rfloor`;

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' | 'right' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return (
    <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, strike = NEVER, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
      {s > 0 && <div style={{ position: 'absolute', left: 8, top: '50%', height: 8, borderRadius: 4, background: C.ink, width: `calc(${s * 100}% - 16px)` }} />}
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const CHOICES = ['4', '6', '7', '8', '10'];

export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show: (i: number) => number; markD?: number }> = ({ x, y, size = 64, w = 1700, gap = 22, show, markD = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const mk = i === 3 ? ease(f, markD, 10) : 0;
        const col = mk > 0 ? C.green : PU;
        return (
          <div key={i} style={{ opacity: (0.55 + 0.45 * mk) * o, transform: `scale(${1 + 0.06 * mk})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${mk > 0 ? col : C.line}`, borderRadius: 20, padding: '8px 30px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: mk > 0 ? col : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number }> = ({ x, y, w, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={fadeUp(f, 0)}>What is the sum of all real numbers <Tex tex="x" size={size + 6} /> with</div>
      <div style={{ textAlign: 'center' }}><Tex tex={`${tc(GR, FL('x^2'))}=${tc(PU, '4x-3')}`} size={size + 20} /> ?</div>
    </div>
  );
};

/** Staircase y = floor(x^2) and the line y = 4x - 3 (shared by sol1-sum and the Thumb). Pixel mapping: (px, py) of the origin and units. */
export const Graph: React.FC<{ ox: number; oy: number; ux: number; uy: number; xmax: number; ymin: number; ymax: number; sw?: number; dots: [number, number][]; dotR?: number; dotColor?: string; progress?: number; lineProg?: number; labels?: boolean }> = ({ ox, oy, ux, uy, xmax, ymin, ymax, sw = 6, dots, dotR = 11, dotColor = C.ink, progress = 1, lineProg = 1, labels = true }) => {
  const X = (x: number) => ox + x * ux;
  const Y = (y: number) => oy - y * uy;
  const steps = Array.from({ length: 13 }, (_, k) => k);
  return (
    <g>
      <line x1={X(0)} y1={Y(ymin)} x2={X(0)} y2={Y(ymax)} stroke={C.muted} strokeWidth={3} />
      <line x1={X(0)} y1={Y(0)} x2={X(xmax)} y2={Y(0)} stroke={C.muted} strokeWidth={3} />
      {labels && [0, 3, 6, 9, 12].map((v) => <text key={v} x={X(0) - 12} y={Y(v) + 14} textAnchor="end" fontSize={36} fontWeight={800} fill={C.muted}>{v}</text>)}
      {labels && [1, 2, 3].map((v) => <line key={v} x1={X(v)} y1={Y(0) - 6} x2={X(v)} y2={Y(0) + 6} stroke={C.muted} strokeWidth={3} />)}
      {steps.map((k, i) => {
        const a = Math.sqrt(k);
        const b = Math.sqrt(k + 1);
        const e = Math.min(b, xmax);
        const clipped = b > xmax;
        const vis = Math.max(0, Math.min(1, progress * steps.length - i));
        if (vis <= 0) return null;
        return (
          <g key={k} opacity={vis}>
            <line x1={X(a)} y1={Y(k)} x2={X(e)} y2={Y(k)} stroke={GR} strokeWidth={sw} strokeLinecap="butt" />
            <circle cx={X(a)} cy={Y(k)} r={sw * 0.95} fill={GR} />
            {!clipped && <circle cx={X(b)} cy={Y(k)} r={sw * 0.95} fill="#fff" stroke={GR} strokeWidth={sw * 0.5} />}
          </g>
        );
      })}
      <line x1={X(0)} y1={Y(-3)} x2={X(0) + (X(xmax) - X(0)) * lineProg} y2={Y(-3) + (Y(4 * xmax - 3) - Y(-3)) * lineProg} stroke={PU} strokeWidth={sw} strokeLinecap="round" />
      {dots.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r={dotR} fill={dotColor} stroke="#fff" strokeWidth={3} />)}
    </g>
  );
};
