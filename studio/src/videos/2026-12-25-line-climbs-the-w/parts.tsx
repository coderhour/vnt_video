import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-line-climbs-the-w';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;

export type Pt = [number, number];
export type Pf = (x: number, y: number) => Pt;
/** Figure A: y up; the ONE helper for every scene. */
export const P: Pf = (x, y) => [480 + 95 * x, 690 - 70 * y];
/** sol1-graph start (room for the cup that reaches y = -4). */
export const P2: Pf = (x, y) => [480 + 95 * x, 560 - 55 * y];
/** Solution 2 (flattened W): room below for the right corner at y = -2. */
export const P5: Pf = (x, y) => [480 + 95 * x, 620 - 70 * y];
export const P3: Pf = (x, y) => [480 + 62 * x, 740 - 34 * y];
export const P4: Pf = (x, y) => [480 + 62 * x, 560 - 38 * y];
export const lerpPf = (a: Pf, b: Pf, t: number): Pf => (x, y) => { const p = a(x, y), q = b(x, y); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
export const BOX = { x: 100, y: 95, w: 760, h: 735 };
export const BOX3 = { x: 100, y: 100, w: 760, h: 745 };

/** Eased value through keyframes [frame, value]. */
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
/** 0 -> 1 -> 0 pulse over `dur` frames from `start`. */
export const pulse = (f: number, start: number, dur = 34) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur))));

/** Real hits of y = x + k with y = |x^2 - 4|, from the formulas in the brief (x values, ascending, merged). */
export const hits = (k: number): number[] => {
  const e = 1e-9;
  const xs: number[] = [];
  const d1 = 17 - 4 * k;
  if (d1 >= -e) for (const x of [(-1 - Math.sqrt(Math.max(0, d1))) / 2, (-1 + Math.sqrt(Math.max(0, d1))) / 2]) if (x >= -2 - e && x <= 2 + e) xs.push(x);
  const d2 = 17 + 4 * k;
  if (d2 >= -e) for (const x of [(1 - Math.sqrt(Math.max(0, d2))) / 2, (1 + Math.sqrt(Math.max(0, d2))) / 2]) if (Math.abs(x) >= 2 - e) xs.push(x);
  xs.sort((a, b) => a - b);
  return xs.filter((x, i) => i === 0 || x - xs[i - 1] > 1e-7);
};
export const Wf = (x: number) => Math.abs(x * x - 4);

// ---------------------------------------------------------------- text pieces
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w = 900, align = 'left' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
/** A row in the right panel. */
export const Row: React.FC<{ y: number; start: number; end?: number; tex: string; color?: string; size?: number; x?: number }> = ({ y, start, end, tex, color, size = 56, x = 960 }) => <TexAt x={x} y={y} start={start} end={end} tex={tex} color={color} size={size} />;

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

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 46, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- plot pieces (inside <Svg>)
const TICK_INK = '#5b6472';
export const Plot: React.FC<{ pf?: Pf; box?: typeof BOX; xt?: number[]; yt?: number[]; negDx?: number; children?: React.ReactNode }> = ({ pf = P, box = BOX, xt = [-2, 2], yt = [2, 4, 6], negDx = 18, children }) => {
  const [ox, oy] = pf(0, 0);
  return (
    <g>
      <defs><clipPath id="pc"><rect x={box.x} y={box.y} width={box.w} height={box.h} rx={14} /></clipPath></defs>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g clipPath="url(#pc)">
        <line x1={box.x} y1={oy} x2={box.x + box.w} y2={oy} stroke={C.muted} strokeWidth={3} />
        <line x1={ox} y1={box.y} x2={ox} y2={box.y + box.h} stroke={C.muted} strokeWidth={3} />
        {children}
      </g>
      {xt.map((v) => <text key={v} x={pf(v, 0)[0] + (v < 0 ? negDx : 2)} y={oy + 52} textAnchor="middle" fontSize={48} fontWeight={800} fill={TICK_INK}>{v < 0 ? `−${-v}` : v}</text>)}
      {yt.map((v) => <text key={v} x={box.x + 12} y={pf(0, v)[1] + 17} fontSize={48} fontWeight={800} fill={TICK_INK} stroke="#fff" strokeWidth={10} paintOrder="stroke">{v}</text>)}
    </g>
  );
};

const samples = (lo: number, hi: number, corners: number[], n = 160) => {
  const xs = Array.from({ length: n + 1 }, (_, i) => lo + ((hi - lo) * i) / n);
  for (const c of corners) if (c > lo && c < hi) xs.push(c);
  return xs.sort((a, b) => a - b);
};
export const Curve: React.FC<{ pf?: Pf; fn: (x: number) => number; lo: number; hi: number; prog?: number; corners?: number[]; color?: string; w?: number; dash?: boolean; o?: number }> = ({ pf = P, fn, lo, hi, prog = 1, corners = [-2, 2], color = C.primary, w = 9, dash, o = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const end = lo + (hi - lo) * prog;
  const d = samples(lo, end, corners).map((x, i) => { const p = pf(x, fn(x)); return `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`; }).join(' ');
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? '4 16' : undefined} opacity={o} />;
};

/** The W = |x^2 - 4|: two arms, and the middle (the cup x^2 - 4 flips to the arch with `flip` 0 -> 1). `t` morphs it to |x^2 - 4| - t x. */
export const WGraph: React.FC<{ pf?: Pf; arms?: number; mid?: number; flip?: number; t?: number; glow?: number; w?: number }> = ({ pf = P, arms = 1, mid = 1, flip = 1, t = 0, glow = 0, w = 9 }) => {
  const a = 4, g = (x: number) => Math.abs(x * x - a) - t * x;
  const cup = (x: number) => (x * x - a) * (1 - 2 * flip) - t * x;
  const armL = (col: string, ww: number, o = 1) => <Curve pf={pf} fn={g} lo={-2} hi={-4} prog={arms} color={col} w={ww} o={o} />;
  const armR = (col: string, ww: number, o = 1) => <Curve pf={pf} fn={g} lo={2} hi={4} prog={arms} color={col} w={ww} o={o} />;
  const midC = (col: string, ww: number, o = 1, dash?: boolean) => <Curve pf={pf} fn={cup} lo={-2} hi={2} color={col} w={ww} o={o * mid} dash={dash} />;
  return (
    <g>
      {glow > 0 && <g>{armL(C.amber, w + 16, glow * 0.4)}{armR(C.amber, w + 16, glow * 0.4)}{midC(C.amber, w + 16, glow * 0.4)}</g>}
      {armL(C.primary, w)}{armR(C.primary, w)}
      {flip < 0.02 ? midC(C.muted, 7, 1, true) : midC(C.primary, w)}
    </g>
  );
};

/** The line y = s x + k. */
export const Ln: React.FC<{ pf?: Pf; k: number; s?: number; color?: string; w?: number; o?: number; dash?: boolean; fn?: (x: number) => number }> = ({ pf = P, k, s = 1, color = C.violet, w = 8, o = 1, dash, fn }) => {
  if (o <= 0) return null;
  const f = fn ?? ((x: number) => s * x + k);
  const a = pf(-7, f(-7)), b = pf(7, f(7));
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '10 12' : undefined} opacity={o} />;
};

export const Dot: React.FC<{ pf?: Pf; x: number; y: number; o?: number; color?: string; r?: number }> = ({ pf = P, x, y, o = 1, color = C.red, r = 10 }) => {
  if (o <= 0) return null;
  const [cx, cy] = pf(x, y);
  return <circle cx={cx} cy={cy} r={r * (0.4 + 0.6 * Math.min(1, o))} fill={color} stroke="#fff" strokeWidth={3} opacity={Math.min(1, o)} />;
};
export const HitDots: React.FC<{ k: number; pf?: Pf; color?: string; o?: number }> = ({ k, pf = P, color = C.red, o = 1 }) => (
  <>{hits(k).map((x, i) => <Dot key={i} pf={pf} x={x} y={x + k} color={color} o={o} />)}</>
);
/** Expanding ring pulse (twice) around a point. */
export const Ring: React.FC<{ pf?: Pf; x: number; y: number; start: number; color?: string; r?: number }> = ({ pf = P, x, y, start, color = C.amber, r = 16 }) => {
  const f = useCurrentFrame() - start;
  if (f < 0 || f > 70) return null;
  const t = (f % 35) / 35;
  const [cx, cy] = pf(x, y);
  return <circle cx={cx} cy={cy} r={r + 34 * t} fill="none" stroke={color} strokeWidth={7} opacity={1 - t} />;
};
export const Seg: React.FC<{ pf?: Pf; a: Pt; b: Pt; color?: string; w?: number; dash?: boolean; o?: number }> = ({ pf = P, a, b, color = C.muted, w = 5, dash, o = 1 }) => {
  if (o <= 0) return null;
  const s = pf(a[0], a[1]), e = pf(b[0], b[1]);
  return <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '10 12' : undefined} opacity={o} />;
};
/** Screen-space arrow. */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; o?: number }> = ({ x1, y1, x2, y2, color = C.violet, w = 8, o = 1 }) => {
  if (o <= 0) return null;
  const a = Math.atan2(y2 - y1, x2 - x1), h = 22;
  const p = (d: number): string => `${x2 - h * Math.cos(a + d)},${y2 - h * Math.sin(a + d)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polyline points={`${p(0.5)} ${x2},${y2} ${p(-0.5)}`} />
    </g>
  );
};

// ---------------------------------------------------------------- question card + choices
export const CHOICES = ['\\dfrac94', '\\dfrac{17}4', '\\dfrac{21}4', '\\dfrac{25}4', '\\dfrac{33}4'];
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; lit?: (i: number) => number; litColor?: string; show?: number }> = ({ x, y, size = 50, w = 950, gap = 16, lit = () => NEVER, litColor = C.red, show = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: ease(f, show, 10) }}>
      {CHOICES.map((c, i) => {
        const l = ease(f, lit(i), 8);
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.05 * l})`, background: l > 0 ? 'rgba(239,67,67,0.10)' : '#fff', border: `5px solid ${l > 0 ? litColor : C.line}`, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: l > 0 ? litColor : C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; tight?: boolean; marks?: number[] }> = ({ x, y, w, size = 46, tight, marks = [NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div>Graph: <Mark on={marks[0]}><Tex tex={'y=|x^2-4|'} size={size} /></Mark></div>
    <div style={{ display: tight ? 'inline' : 'block' }}>The line <Mark on={marks[1]}><Tex tex="y=x+k" size={size} /> meets it at exactly three points</Mark>. </div>
    <div style={{ display: tight ? 'inline' : 'block' }}>What is the <Mark on={marks[2]}>sum of all real numbers <Tex tex="k" size={size} /></Mark> that make this happen?</div>
  </div>
);
