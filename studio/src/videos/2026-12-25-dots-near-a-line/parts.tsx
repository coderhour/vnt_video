import React from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-dots-near-a-line';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const GREY = '#bcc3d0';
export const LINE = C.primary;
export const VIO = C.violet;
export const GRN = C.green;
export const RED = C.red;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [a, va] = pts[i - 1], [b, vb] = pts[i];
      const t = (f - a) / Math.max(1, b - a);
      return va + (vb - va) * (t * t * (3 - 2 * t));
    }
  }
  return pts[pts.length - 1][1];
};
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;
export const caught = (x: number, y: number, d = 1) => Math.abs(3 * x + 4 * y) <= 5 * d;
export const cnt = (x: number) => (((x % 4) + 4) % 4 === 2 ? 2 : 3);
export const yl = (x: number) => -0.75 * x;

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 800, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 60, color = C.ink, w = 900, align = 'left' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 50 }) => {
  const s = ease(useCurrentFrame(), start, 10);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

// ---------------------------------------------------------------- plots
export type Cfg = { ox: number; oy: number; s: number; xs: [number, number]; ys: [number, number]; h: number; lx: [number, number]; r: number; clip: [number, number, number, number] };
export const FULL: Cfg = { ox: 480, oy: 450, s: 38, xs: [-10, 10], ys: [-9, 9], h: 1.25, lx: [-10.4, 10.4], r: 5.5, clip: [64, 100, 832, 740] };
export const ZOOM: Cfg = { ox: 200, oy: 310, s: 110, xs: [0, 4], ys: [-4, 1], h: 1.25, lx: [-0.5, 4.5], r: 13, clip: [120, 100, 640, 708] };
export const VZOOM: Cfg = { ox: 200, oy: 390, s: 85, xs: [0, 3], ys: [-5, 2], h: 2.5, lx: [-0.3, 3.3], r: 11, clip: [120, 100, 440, 740] };
export const VFULL: Cfg = { ox: 150, oy: 260, s: 56, xs: [0, 10], ys: [-10, 2], h: 2.5, lx: [-0.3, 10.3], r: 8, clip: [90, 100, 640, 740] };
export const THUMB: Cfg = { ox: 320, oy: 320, s: 76, xs: [-3, 3], ys: [-4, 4], h: 1.25, lx: [-4.2, 4.2], r: 12, clip: [0, 0, 640, 640] };
export const X = (c: Cfg, x: number) => c.ox + c.s * x;
export const Y = (c: Cfg, y: number) => c.oy - c.s * y;

export type DotFn = (x: number, y: number) => { c: string; ring?: boolean } | undefined;

export const Plot: React.FC<{ c: Cfg; dot?: DotFn; strip?: number; edge?: number; glow?: number; line?: number; lineW?: number; xl?: boolean; xv?: number[]; back?: React.ReactNode; children?: React.ReactNode }> = ({ c, dot, strip = 1, edge = 1, glow = 0, line = 1, lineW = 6, xl, xv = [-10, 0, 10], back, children }) => {
  const id = `clip-${c.ox}-${c.oy}-${c.s}`;
  const [a, b] = c.lx;
  const poly = `${X(c, a)},${Y(c, yl(a) + c.h)} ${X(c, b)},${Y(c, yl(b) + c.h)} ${X(c, b)},${Y(c, yl(b) - c.h)} ${X(c, a)},${Y(c, yl(a) - c.h)}`;
  const ln = (d: number) => ({ x1: X(c, a), y1: Y(c, yl(a) + d), x2: X(c, b), y2: Y(c, yl(b) + d) });
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <defs><clipPath id={id}><rect x={c.clip[0]} y={c.clip[1]} width={c.clip[2]} height={c.clip[3]} /></clipPath></defs>
        <g clipPath={`url(#${id})`}>
          <polygon points={poly} fill={C.primarySoft} opacity={strip} />
          {back}
          {glow > 0 && [c.h, -c.h].map((d) => <line key={d} {...ln(d)} stroke={LINE} strokeWidth={18} opacity={0.35 * glow} strokeLinecap="round" />)}
          {[c.h, -c.h].map((d) => <line key={d} {...ln(d)} stroke={LINE} strokeWidth={4} opacity={edge} />)}
          <line {...ln(0)} stroke={LINE} strokeWidth={lineW} strokeLinecap="round" opacity={line} />
        </g>
        {xl && (
          <g stroke={C.muted} strokeWidth={2} opacity={0.5}>
            <line x1={X(c, c.lx[0])} y1={Y(c, 0)} x2={X(c, c.lx[1])} y2={Y(c, 0)} />
            <line x1={X(c, 0)} y1={Y(c, c.ys[0] - 0.5)} x2={X(c, 0)} y2={Y(c, c.ys[1] + 0.5)} />
          </g>
        )}
        {range(c.xs[1] - c.xs[0] + 1).flatMap((i) => range(c.ys[1] - c.ys[0] + 1).map((j) => {
          const x = c.xs[0] + i, y = c.ys[0] + j;
          const d = dot?.(x, y);
          return (
            <g key={`${x},${y}`}>
              {d?.ring && <circle cx={X(c, x)} cy={Y(c, y)} r={c.r + c.r * 0.75} fill="none" stroke={GRN} strokeWidth={Math.max(3, c.r / 3)} />}
              <circle cx={X(c, x)} cy={Y(c, y)} r={d ? c.r * 1.25 : c.r} fill={d?.c ?? GREY} />
            </g>
          );
        }))}
        {children}
        {xl && xv.map((x) => (
          <text key={x} x={X(c, x) - (x === 0 ? 20 : 0)} y={Y(c, 0) + 50} textAnchor={x === 0 ? 'end' : 'middle'} fontSize={48} fontWeight={800} fill={C.muted} stroke="#f6f7fb" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">{x < 0 ? `−${-x}` : x}</text>
        ))}
      </svg>
    </>
  );
};

/** A vertical bar in column x spanning [lo, hi] (maths y). */
export const Bar: React.FC<{ c: Cfg; x: number; lo: number; hi: number; o?: number; w?: number; color?: string }> = ({ c, x, lo, hi, o = 1, w = 18, color = VIO }) =>
  o <= 0 ? null : <rect x={X(c, x) - w / 2} y={Y(c, hi)} width={w} height={c.s * (hi - lo)} rx={w / 2} fill={color} opacity={0.4 * o} stroke={color} strokeWidth={4} strokeOpacity={o} />;

export const Seg: React.FC<{ a: [number, number]; b: [number, number]; t?: number; color: string; w?: number; dash?: string; o?: number }> = ({ a, b, t = 1, color, w = 7, dash, o = 1 }) =>
  t <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * t} y2={a[1] + (b[1] - a[1]) * t} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;

export const Txt: React.FC<{ x: number; y: number; o?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, o = 1, color = C.ink, size = 44, anchor = 'middle', children }) =>
  o <= 0 ? null : <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={900} fill={color} opacity={o} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke" strokeLinejoin="round">{children}</text>;

export const RightAngle: React.FC<{ at: [number, number]; d1: [number, number]; d2: [number, number]; size?: number; color?: string; o?: number; w?: number }> = ({ at: p, d1, d2, size = 30, color = C.ink, o = 1, w = 5 }) => {
  const n = (d: [number, number]) => { const l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; };
  const [a, b] = [n(d1), n(d2)];
  const p1 = [p[0] + a[0] * size, p[1] + a[1] * size], p2 = [p[0] + (a[0] + b[0]) * size, p[1] + (a[1] + b[1]) * size], p3 = [p[0] + b[0] * size, p[1] + b[1] * size];
  return o <= 0 ? null : <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};

// ---------------------------------------------------------------- question card
export const CHOICES = ['42', '55', '57', '60', '63'];
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number }> = ({ x, y, size = 56, w = 940 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
    {CHOICES.map((c, i) => (
      <div key={i} style={{ background: '#fff', border: `5px solid ${C.line}`, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <span style={{ color: C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
        <span style={{ fontSize: size, fontWeight: 800 }}>{c}</span>
      </div>
    ))}
  </div>
);

const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft},${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>{children}</span>;
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; variant?: boolean; sweeps?: [number, number, number, number] }> = ({ x, y, w, size = 46, variant, sweeps = [NEVER, NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    How many points (<i>x</i>, <i>y</i>) with <Hi on={sweeps[0]}>integer coordinates</Hi> and <Hi on={sweeps[1]}>{variant ? '0 ≤ x ≤ 10' : '−10 ≤ x ≤ 10'}</Hi> are at <Hi on={sweeps[2]}>distance at most {variant ? 2 : 1}</Hi> from the line <Hi on={sweeps[3]}><span style={{ whiteSpace: 'nowrap', display: 'inline-block' }}><Tex tex="3x+4y=0" size={size + 4} /></span></Hi>?
  </div>
);
