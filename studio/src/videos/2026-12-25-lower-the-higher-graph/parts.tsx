import { staticFile } from 'remotion';
import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-lower-the-higher-graph';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const PUR = C.violet, GRN = C.primary, ORG = '#f59e0b';
export const TS = (-1 + Math.sqrt(21)) / 2; // crossing t* = (-1+sqrt21)/2
export const HS = TS - 1; // its height (sqrt21-3)/2

export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- text helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 44, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' | 'right' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w = 760, align = 'left' }) => {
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

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- graph views (x = t, y = height; axes use different scales)
export type View = { id: string; X: (t: number) => number; Y: (h: number) => number; t0: number; t1: number; box: [number, number, number, number]; ticks: number[]; hticks: number[] };
export const FULL: View = { id: 'f', X: (t) => 600 + 150 * t, Y: (h) => 800 - 110 * h, t0: -3, t1: 3, box: [130, 150, 940, 700], ticks: [-3, -2, -1, 0, 1, 2, 3], hticks: [1, 2, 3, 4, 5] };
export const ZOOM: View = { id: 'z', X: (t) => 160 + 550 * (t - 0.8), Y: (h) => 800 - 200 * h, t0: 0.8, t1: 2.4, box: [140, 150, 920, 700], ticks: [1, 2], hticks: [1, 2, 3] };
export const VAR: View = { id: 'v', X: (t) => 160 + 490 * (t - 1.8), Y: (h) => 800 - 200 * h, t0: 1.8, t1: 3.6, box: [140, 150, 920, 700], ticks: [], hticks: [] };

export type Fn = (t: number) => number;
export const FA: Fn = (t) => Math.abs(t - 1);
export const FB: Fn = (t) => Math.abs(t * t - 4);
export const VA: Fn = (t) => Math.abs(t - 2);
export const VB: Fn = (t) => Math.abs(t * t - 10);
export const KINK = [-2.79, -2, -1.3, 1, 1.79, 2, 2.3];
export const VKINK = [2, Math.sqrt(10), 3, 3.372];

const pathD = (v: View, fn: Fn, ta: number, tb: number, kinks: number[]) => {
  const ts: number[] = [];
  for (let i = 0; i <= 240; i++) ts.push(ta + ((tb - ta) * i) / 240);
  kinks.forEach((k) => k > ta && k < tb && ts.push(k));
  ts.sort((a, b) => a - b);
  return 'M' + ts.map((t) => `${v.X(t).toFixed(1)},${v.Y(fn(t)).toFixed(1)}`).join('L');
};

/** A curve drawn from its formula, clipped to the view's panel. `p` = draw progress (0..1) across [ta, tb]. */
export const Curve: React.FC<{ v: View; fn: Fn; color: string; w?: number; ta?: number; tb?: number; p?: number; o?: number; kinks?: number[]; dash?: boolean }> = ({ v, fn, color, w = 10, ta = v.t0, tb = v.t1, p = 1, o = 1, kinks = KINK, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const [bx, by, bw, bh] = v.box;
  const cid = `clip-${v.id}`;
  return (
    <g opacity={o}>
      <clipPath id={cid}><rect x={bx} y={by} width={bw} height={bh} /></clipPath>
      <path d={pathD(v, fn, ta, ta + (tb - ta) * p, kinks)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" clipPath={`url(#${cid})`} strokeDasharray={dash ? '10 12' : undefined} />
    </g>
  );
};
export const MAXF: Fn = (t) => Math.max(FA(t), FB(t));
export const VMAXF: Fn = (t) => Math.max(VA(t), VB(t));

export const Axes: React.FC<{ v: View; nums?: boolean; o?: number }> = ({ v, nums = true, o = 1 }) => {
  const [bx, by, bw, bh] = v.box;
  const y0 = v.Y(0);
  return (
    <g opacity={o}>
      <rect x={bx} y={by} width={bw} height={bh} rx={18} fill="#fff" stroke={C.line} strokeWidth={3} />
      <line x1={bx} y1={y0} x2={bx + bw} y2={y0} stroke={C.muted} strokeWidth={3} />
      {v.t0 < 0 && <line x1={v.X(0)} y1={by} x2={v.X(0)} y2={by + bh} stroke={C.line} strokeWidth={3} />}
      {nums && v.ticks.map((k) => <text key={k} x={v.X(k)} y={y0 + 36} textAnchor="middle" fontSize={32} fontWeight={800} fill={C.muted}>{k < 0 ? `−${-k}` : k}</text>)}
      {nums && v.hticks.map((k) => <text key={'h' + k} x={bx - 14} y={v.Y(k) + 12} textAnchor="end" fontSize={34} fontWeight={800} fill={C.muted}>{k}</text>)}
      {nums && <text x={bx + bw - 10} y={y0 - 12} textAnchor="end" fontSize={34} fontWeight={800} fill={C.muted}>t</text>}
    </g>
  );
};

export const Dt: React.FC<{ v: View; t: number; h: number; color?: string; r?: number; o?: number }> = ({ v, t, h, color = C.red, r = 13, o = 1 }) => {
  if (o <= 0) return null;
  return <circle cx={v.X(t)} cy={v.Y(h)} r={r * (0.4 + 0.6 * Math.min(1, o))} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};
export const Ring: React.FC<{ v: View; t: number; h: number; color?: string; r?: number; o?: number; pulse?: number }> = ({ v, t, h, color = C.red, r = 30, o = 1, pulse = 0 }) => {
  if (o <= 0) return null;
  return <circle cx={v.X(t)} cy={v.Y(h)} r={r * (1 + 0.25 * pulse)} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
};
/** Segment between two data points; `p` = draw progress. */
export const Seg: React.FC<{ v: View; a: [number, number]; b: [number, number]; color?: string; w?: number; dash?: boolean; o?: number; p?: number }> = ({ v, a, b, color = C.muted, w = 5, dash, o = 1, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  return <line x1={v.X(a[0])} y1={v.Y(a[1])} x2={v.X(a[0] + (b[0] - a[0]) * p)} y2={v.Y(a[1] + (b[1] - a[1]) * p)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '10 12' : undefined} opacity={o} />;
};
/** Small arrowhead at pixel (x, y) pointing along direction (dx, dy) px. */
export const Arrow: React.FC<{ x: number; y: number; dx: number; dy: number; color: string; o?: number; size?: number }> = ({ x, y, dx, dy, color, o = 1, size = 26 }) => {
  if (o <= 0) return null;
  const a = (Math.atan2(dy, dx) * 180) / Math.PI;
  return <path d={`M ${size} 0 L ${-size * 0.6} ${size * 0.7} L ${-size * 0.6} ${-size * 0.7} Z`} fill={color} opacity={o} transform={`translate(${x} ${y}) rotate(${a})`} />;
};

export const Pill: React.FC<{ x: number; y: number; color: string; lit: number; size?: number; children: React.ReactNode }> = ({ x, y, color, lit, size = 56, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: lit > 0.5 ? color : '#fff', color: lit > 0.5 ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '6px 34px', fontSize: size, fontWeight: 900, opacity: 0.55 + 0.45 * lit, transform: `scale(${1 + 0.06 * lit})` }}>{children}</div>
);

// ---------------------------------------------------------------- question card + choices
export const CHOICES = ['\\dfrac{\\sqrt{13}-3}{2}', '\\dfrac{\\sqrt{17}-3}{2}', '\\dfrac{\\sqrt{21}-3}{2}', '1', '\\dfrac{\\sqrt{13}-1}{2}'];
export const ChoiceRow: React.FC<{ x: number; y: number; w: number; size?: number; gap?: number }> = ({ x, y, w, size = 48, gap = 14 }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, alignItems: 'center' }}>
      {CHOICES.map((c, i) => (
          <div key={i} style={{ boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 20, padding: '4px 18px', display: 'flex', alignItems: 'center', gap: 10, minHeight: 90 }}>
            <span style={{ color: C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
      ))}
    </div>
);

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; colorAt?: number }> = ({ x, y, w, size = 54, marks = [NEVER, NEVER, NEVER], colorAt = NEVER }) => {
  const f = useCurrentFrame();
  const c = f >= colorAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>For each real number <Tex tex="t" size={size} />, let <Tex tex="M(t)" size={size} /> be <Mark on={marks[0]}>the larger</Mark> of <Tex tex="|t-1|" size={size} color={c ? PUR : C.ink} /> and <Tex tex="|t^2-4|" size={size} color={c ? GRN : C.ink} />.</div>
      <div>What is the <Mark on={marks[1]}>smallest possible value</Mark> of <Tex tex="M(t)" size={size} />?</div>
    </div>
  );
};
