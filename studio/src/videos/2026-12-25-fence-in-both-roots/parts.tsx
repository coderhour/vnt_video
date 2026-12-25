import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-fence-in-both-roots';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const GOLD = '#f2a900';
export const Svg = Stage;
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- text helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

/** KaTeX row; default left-aligned at the right panel (x = 860). */
export const TexAt: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x = 860, y, start, end, tex, size = 56, color = C.ink, w = 1020, align = 'left' }) => {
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

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- the graph: x in [-1, xm], height in [-18, 28]
export const GX = (x: number, xm = 12) => 40 + (760 / (xm + 1)) * (x + 1);
export const GY = (h: number) => 130 + (28 - h) * 14;
/** Roots of x^2 - b x + c = 0 (null if none). */
export const rootsOf = (b: number, c: number): [number, number] | null => {
  const d = b * b - 4 * c;
  return d < 0 ? null : [(b - Math.sqrt(d)) / 2, (b + Math.sqrt(d)) / 2];
};
export const rootsK = (k: number, c = 2) => rootsOf(k, c * k);

export const Plane: React.FC<{ xm?: number; ticks?: number[] }> = ({ xm = 12, ticks }) => {
  const tk = ticks ?? (xm === 12 ? [0, 2, 4, 6, 8, 10] : [0, 2, 4, 6, 8, 10, 12]);
  const x0 = GX(-1, xm), x1 = GX(xm, xm);
  return (
    <g>
      <defs><clipPath id="plane"><rect x={x0} y={GY(28)} width={x1 - x0} height={GY(-18) - GY(28)} /></clipPath></defs>
      <rect x={x0} y={GY(28)} width={x1 - x0} height={GY(-18) - GY(28)} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} />
      <line x1={x0} y1={GY(0)} x2={x1} y2={GY(0)} stroke={C.muted} strokeWidth={4} />
      {tk.map((t) => (
        <g key={t}>
          <line x1={GX(t, xm)} y1={GY(0) - 9} x2={GX(t, xm)} y2={GY(0) + 9} stroke={C.muted} strokeWidth={4} />
          <text x={GX(t, xm)} y={GY(-18) - 14} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.muted}>{t}</text>
        </g>
      ))}
    </g>
  );
};

/** y = x^2 - b x + c, clipped to the plane. */
export const Curve: React.FC<{ b: number; c: number; xm?: number; color?: string; w?: number; o?: number; dash?: boolean }> = ({ b, c, xm = 12, color = C.violet, w = 9, o = 1, dash }) => {
  if (o <= 0) return null;
  const pts: string[] = [];
  for (let x = -1; x <= xm + 1e-9; x += 0.1) pts.push(`${GX(x, xm).toFixed(1)},${GY(x * x - b * x + c).toFixed(1)}`);
  return <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? '14 12' : undefined} opacity={o} clipPath="url(#plane)" />;
};
/** y = x^2 - k x + c k */
export const CurveK: React.FC<{ k: number; c?: number; xm?: number; color?: string; w?: number; o?: number; dash?: boolean }> = ({ k, c = 2, ...p }) => <Curve b={k} c={c * k} {...p} />;

export const Post: React.FC<{ x: number; xm?: number; start?: number; glow?: number; color?: string }> = ({ x, xm = 12, start = 0, glow = NEVER, color = GOLD }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 16);
  if (e <= 0) return null;
  const top = GY(28), bot = GY(-18) - 56, px = GX(x, xm);
  const g = ease(f, glow, 8);
  return (
    <g>
      {g > 0 && <rect x={px - 17} y={bot - (bot - top) * e} width={34} height={(bot - top) * e} rx={10} fill={color} opacity={0.3 * g} />}
      <rect x={px - 6} y={bot - (bot - top) * e} width={12} height={(bot - top) * e} rx={5} fill={color} />
    </g>
  );
};
export const Band: React.FC<{ x0: number; x1: number; xm?: number; start: number }> = ({ x0, x1, xm = 12, start }) => {
  const f = useCurrentFrame();
  return <rect x={GX(x0, xm)} y={GY(28)} width={GX(x1, xm) - GX(x0, xm)} height={GY(-18) - 56 - GY(28)} fill={GOLD} opacity={0.1 * ease(f, start, 16)} />;
};
export const Dot: React.FC<{ x: number; h?: number; xm?: number; start?: number; color?: string; r?: number; open?: boolean }> = ({ x, h = 0, xm = 12, start = 0, color = C.primary, r = 13, open }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return open
    ? <circle cx={GX(x, xm)} cy={GY(h)} r={r + 2} fill="#fff" stroke={color} strokeWidth={6} opacity={o} />
    : <circle cx={GX(x, xm)} cy={GY(h)} r={r * (0.4 + 0.6 * o)} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};
export const VLine: React.FC<{ x: number; h0?: number; h1?: number; xm?: number; start: number; end?: number; color?: string; w?: number }> = ({ x, h0 = -18, h1 = 28, xm = 12, start, end, color = C.muted, w = 5 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <line x1={GX(x, xm)} y1={GY(h0)} x2={GX(x, xm)} y2={GY(h1)} stroke={color} strokeWidth={w} strokeDasharray="12 12" strokeLinecap="round" opacity={o} />;
};
/** The fixed point (2, 4): dark pin with a gold ring. */
export const Pin: React.FC<{ start: number; pulse?: number }> = ({ start, pulse = NEVER }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 10);
  if (e <= 0) return null;
  const s = f >= pulse ? 1 + 0.18 * Math.sin((f - pulse) / 4.5) : 1;
  return (
    <g>
      <circle cx={GX(2)} cy={GY(4)} r={32 * e * s} fill="none" stroke={GOLD} strokeWidth={8} />
      <circle cx={GX(2)} cy={GY(4)} r={11 * e} fill="#333" />
    </g>
  );
};
export const GL: React.FC<{ x: number; h: number; xm?: number; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ x, h, xm = 12, dx = 0, dy = 0, ...p }) => (
  <Lbl x={GX(x, xm) + dx} y={GY(h) + dy} {...p} />
);

// ---------------------------------------------------------------- three-slot checklist (right panel top)
export const Checklist: React.FC<{ labels: [string, string, string]; lit: [number, number, number]; fill: [number, number, number]; texts: [string, string, string] }> = ({ labels, lit, fill, texts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 860, top: 100, width: 1020, display: 'flex', gap: 12 }}>
      {labels.map((l, i) => {
        const lt = ease(f, lit[i], 8), fl = ease(f, fill[i], 10);
        const col = fl > 0 ? C.green : lt > 0 ? C.violet : C.line;
        return (
          <div key={i} style={{ flex: 1, height: 130, boxSizing: 'border-box', background: fl > 0 ? 'rgba(33,196,93,0.12)' : '#fff', border: `5px solid ${col}`, borderRadius: 22, textAlign: 'center', paddingTop: 8 }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: lt > 0 || fl > 0 ? C.ink : C.muted }}>{l}</div>
            <div style={{ opacity: fl, transform: `translateY(${(1 - fl) * -30}px)`, marginTop: 4 }}><Tex tex={texts[i]} size={54} color={C.green} /></div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- the question card
const CH = ['3', '4', '5', '6', '12'];
export const ChoiceRow: React.FC<{ x: number; y: number; start?: number; light?: (i: number) => number; mark?: number; w?: number; size?: number }> = ({ x, y, start = 0, light = () => NEVER, mark = NEVER, w = 1020, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', gap: 10, opacity: ease(f, start, 10) }}>
      {CH.map((c, i) => {
        const lit = ease(f, light(i), 8);
        const ok = i === 1 && ease(f, mark, 10) > 0;
        const col = ok ? C.green : C.violet;
        return (
          <div key={i} style={{ flex: i === 4 ? 1.25 : 1, textAlign: 'center', background: ok ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${lit > 0 || ok ? col : C.line}`, borderRadius: 18, padding: '4px 0', transform: `scale(${1 + 0.05 * Math.max(lit, ok ? 1 : 0)})`, fontSize: size, fontWeight: 900, color: lit > 0 || ok ? col : C.ink }}>
            <span style={{ fontSize: size * 0.7, color: lit > 0 || ok ? col : C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
export const QCard: React.FC<{ x?: number; y?: number; w?: number; variant?: boolean; marks?: [number, number]; light?: (i: number) => number; size?: number }> = ({ x = 860, y = 120, w = 1020, variant, marks = [NEVER, NEVER], light, size = 44 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px 22px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div style={{ marginBottom: 6 }}><Tex tex={variant ? 'x^2-kx+3k=0' : 'x^2-kx+2k=0'} size={60} /></div>
    <div>For how many integers <i>k</i> are there <Mark on={marks[0]}>two different real roots</Mark>, both <Mark on={marks[1]}>greater than 0 and less than {variant ? 12 : 10}</Mark>?</div>
    {!variant && <div style={{ position: 'relative', height: 84, marginTop: 14 }}><ChoiceRow x={0} y={0} w={w - 60} light={light} /></div>}
  </div>
);

/** Number line from min to max over [x0, x1] at y; `children(px)` draws on top. */
export const NumLine: React.FC<{ x0: number; x1: number; y: number; min: number; max: number; ticks: number[]; o?: number; children?: (px: (v: number) => number) => React.ReactNode }> = ({ x0, x1, y, min, max, ticks, o = 1, children }) => {
  const px = (v: number) => x0 + ((x1 - x0) * (v - min)) / (max - min);
  return (
    <g opacity={o}>
      <line x1={x0 - 14} y1={y} x2={x1 + 14} y2={y} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
      {ticks.map((k) => (
        <g key={k}>
          <line x1={px(k)} y1={y - 10} x2={px(k)} y2={y + 10} stroke={C.muted} strokeWidth={4} />
          <text x={px(k)} y={y + 52} textAnchor="middle" fontSize={36} fontWeight={800} fill={C.muted}>{k}</text>
        </g>
      ))}
      {children?.(px)}
    </g>
  );
};
export const Circ: React.FC<{ cx: number; cy: number; start: number; color?: string; open?: boolean; r?: number }> = ({ cx, cy, start, color = C.violet, open, r = 17 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return <circle cx={cx} cy={cy} r={r * (0.5 + 0.5 * o)} fill={open ? '#fff' : color} stroke={color} strokeWidth={7} opacity={o} />;
};
