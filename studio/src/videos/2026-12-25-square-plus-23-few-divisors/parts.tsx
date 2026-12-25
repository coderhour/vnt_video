import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-square-plus-23-few-divisors';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const U = C.primary; // u = green
export const V = C.violet; // v = purple
export const K = C.amber; // k = orange
export const D = C.blue; // d = blue
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Piecewise value over frames: pts = [frame, value][], smooth-eased between neighbours. */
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

export const PINK = '#e8509a';
export const PC: Record<number, string> = { 2: C.blue, 3: C.amber };
/** Factorisation as coloured tex: 2 blue, 3 orange, any other prime pink. */
export const fac = (ps: [number, number][]) => ps.map(([p, e]) => col(PC[p] ?? PINK, e > 1 ? `${p}^{${e}}` : `${p}`)).join('\\times ');
export const DIV = '\\text{ divisors}';
export const CHOICES = ['10', '12', '15', '17', '28'];

/** Centered tex at (cx, y). */
export const Tc: React.FC<{ cx: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number }> = ({ cx, y, w = 700, ...r }) => <TexAt x={cx} y={y} w={w} {...r} />;

/** Highlight sweep behind inline content. */
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ background: `linear-gradient(${C.amber}66,${C.amber}66) no-repeat 0 92% / ${on * 100}% 42%`, borderRadius: 6 }}>{children}</span>
);

/** The question card. m1 = "sum of all prime numbers", m2 = "p² + 23", m3 = "at most 12 positive divisors" (frames; NEVER = off). */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m1?: number; m2?: number; m3?: number; k?: number; border?: string }> = ({ x, y, w, size = 52, m1 = NEVER, m2 = NEVER, m3 = NEVER, k = 23 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      What is the <Hl on={ease(f, m1, 20)}>sum of all prime numbers</Hl> <Tex tex="p" size={size + 4} /> for which{' '}
      <Hl on={ease(f, m2, 16)}><Tex tex={`p^2+${k}`} size={size + 4} /></Hl> has <Hl on={ease(f, m3, 20)}>at most 12 positive divisors</Hl>?
    </div>
  );
};

/** The five choices (all neutral unless `green` is a choice index and `gAt` has passed). */
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; show: (i: number) => number; green?: number; gAt?: number }> = ({ x, y, size = 64, w = 1700, show, green = -1, gAt = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const g = i === green ? ease(f, gAt, 10) : 0;
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${1 + 0.06 * g})`, background: g > 0 ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${g > 0 ? C.green : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: g > 0 ? C.green : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** A boxed number (divisor chip, prime tile). */
export const Box: React.FC<{ cx: number; y: number; start: number; end?: number; w?: number; h?: number; size?: number; color?: string; fill?: string; dashed?: boolean; dim?: number; children: React.ReactNode }> = ({ cx, y, start, end, w = 140, h = 84, size = 56, color = C.violet, fill = '#fff', dashed, dim = 1, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o * dim, transform: `translateY(${(1 - o) * 12}px)`, background: fill, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** Three spots p−1, p, p+1 on a line, with optional example numbers beneath. */
export const Spots: React.FC<{ y: number; xs?: number[]; start: number; ex?: number }> = ({ y, xs = [500, 960, 1420], start, ex = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  const e = ease(f, ex, 12);
  const labs = ['p − 1', 'p', 'p + 1'];
  const nums = ['10', '11', '12'];
  return (
    <>
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }} viewBox="0 0 1920 1080">
        <line x1={xs[0] - 200} y1={y} x2={xs[2] + 200} y2={y} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        {xs.map((x, i) => <circle key={i} cx={x} cy={y} r={22} fill={i === 1 ? C.violet : '#fff'} stroke={C.violet} strokeWidth={7} />)}
      </svg>
      {xs.map((x, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x - 150, top: y - 98, width: 300, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.violet, opacity: o }}>{labs[i]}</div>
          <div style={{ position: 'absolute', left: x - 150, top: y + 34, width: 300, textAlign: 'center', fontSize: 56, fontWeight: 900, opacity: e }}>{nums[i]}</div>
        </div>
      ))}
    </>
  );
};
