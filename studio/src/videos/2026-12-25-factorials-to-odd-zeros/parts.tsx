import { Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-factorials-to-odd-zeros';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
/** Eased value through keyframes [frame, value] (the spinning line's slope). */
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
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

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; col?: string }> = ({ x, y, ok, start, size = 56, col: colour }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = colour ?? (ok ? C.green : C.red);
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

// ---------------------------------------------------------------- the step board: 5 x 5 tiles (one per block of five n)
export const tc = (k: number): [number, number] => [220 + 196 * (k % 5), 230 + 116 * Math.floor(k / 5)];
export const cnt = (k: number) => k + Math.floor(k / 5); // zeros of n! for n = 5k..5k+4 (k = 0 is n = 1-4)
export const rng = (k: number) => (k === 0 ? '1-4' : `${5 * k}-${5 * k + 4}`);
export const isOdd = (k: number) => cnt(k) % 2 === 1;
export const ODD_TILES = [1, 3, 7, 9, 13, 15, 19, 21, 25, 27].map((c) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].find((k) => cnt(k) === c) as number);

type TileOver = { count?: string; range?: string };
export const Board: React.FC<{
  tiles?: number; // how many tiles (default all 25)
  show?: (k: number) => number; // frame the empty tile appears
  fill?: (k: number) => number; // frame its count appears
  green?: (k: number) => number; // frame it turns green (odd count)
  pulse?: (k: number) => number; // frame it pulses once
  dim?: number; // 0..1 opacity of the whole board
  over?: Record<number, TileOver>;
}> = ({ tiles = 25, show = () => 0, fill = () => 0, green = () => NEVER, pulse = () => NEVER, dim = 1, over = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: dim }}>
      {Array.from({ length: tiles }, (_, k) => {
        const [cx, cy] = tc(k);
        const o = ease(f, show(k), 10);
        if (o <= 0) return null;
        const g = ease(f, green(k), 12);
        const p = Math.max(0, 1 - Math.abs(f - pulse(k) - 12) / 12);
        const fl = ease(f, fill(k), 10);
        return (
          <div key={k} style={{ position: 'absolute', left: cx - 90, top: cy - 50, width: 180, height: 100, boxSizing: 'border-box', opacity: o, transform: `scale(${1 + 0.1 * p})`, borderRadius: 20, background: g > 0 ? `rgba(12,194,129,${0.1 + 0.2 * g})` : '#fff', border: `5px solid ${g > 0 ? C.primary : p > 0 ? C.amber : C.line}`, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.06)' }}>
            <div style={{ fontSize: 48, fontWeight: 900, lineHeight: '48px', height: 48, color: g > 0.5 ? '#0a9a66' : C.ink, opacity: fl }}>{over[k]?.count ?? cnt(k)}</div>
            <div style={{ fontSize: 38, fontWeight: 700, lineHeight: '40px', color: C.ink }}>{over[k]?.range ?? rng(k)}</div>
          </div>
        );
      })}
    </div>
  );
};

/** The lone tile for n = 125 (amber border), centre (220, 806), 180 x 88. */
export const Tile125: React.FC<{ start: number; end?: number; count: string; count2?: string; swap?: number; green?: number; x?: number; y?: number }> = ({ start, end, count, count2, swap = NEVER, green = NEVER, x = 220, y = 806 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = ease(f, green, 12);
  const drop = (1 - ease(f, start, 14)) * -60;
  return (
    <div style={{ position: 'absolute', left: x - 90, top: y - 44 + drop, width: 180, height: 88, boxSizing: 'border-box', opacity: o, borderRadius: 20, background: g > 0 ? `rgba(12,194,129,${0.1 + 0.2 * g})` : '#fff', border: `5px solid ${g > 0 ? C.primary : C.amber}`, textAlign: 'center' }}>
      <div style={{ fontSize: 42, fontWeight: 900, lineHeight: '42px', color: g > 0.5 ? '#0a9a66' : C.ink }}>{f >= swap && count2 ? count2 : count}</div>
      <div style={{ fontSize: 34, fontWeight: 700, lineHeight: '34px', color: g > 0.5 ? '#0a9a66' : C.ink }}>125</div>
    </div>
  );
};

// ---------------------------------------------------------------- the step chart: one dot per n, flat bar inside every step
export type Geo = { ox: number; sx: number; oy: number; sy: number; r: number };
export const BIG: Geo = { ox: 160, sx: 50, oy: 760, sy: 80, r: 14 };
export const zeros = (n: number) => Math.floor(n / 5) + Math.floor(n / 25);
export const Chart: React.FC<{ appear: (n: number) => number; g?: Geo; axes?: boolean; color?: string; labels?: boolean }> = ({ appear, g = BIG, axes = true, color = C.blue, labels = true }) => {
  const f = useCurrentFrame();
  const X = (n: number) => g.ox + g.sx * n;
  const Y = (c: number) => g.oy - g.sy * c;
  const ns = Array.from({ length: 32 }, (_, i) => i + 1);
  return (
    <Svg>
      {axes && (
        <g>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((c) => (
            <g key={c}>
              <line x1={g.ox - 30} x2={X(33)} y1={Y(c)} y2={Y(c)} stroke={C.line} strokeWidth={2} strokeDasharray="4 8" />
              {labels && <text x={g.ox - 50} y={Y(c) + 13} fontSize={38} fontWeight={800} fill={C.muted} textAnchor="end">{c}</text>}
            </g>
          ))}
          <line x1={g.ox - 30} x2={X(33)} y1={g.oy + 34} y2={g.oy + 34} stroke={C.muted} strokeWidth={4} />
          {labels && [5, 10, 15, 20, 25, 30].map((n) => <text key={n} x={X(n)} y={g.oy + 78} fontSize={38} fontWeight={800} fill={C.muted} textAnchor="middle">{n}</text>)}
          {labels && <text x={X(33) + 24} y={g.oy + 46} fontSize={42} fontWeight={800} fill={C.muted}>n</text>}
        </g>
      )}
      {ns.map((n) => {
        const a = ease(f, appear(n), 10);
        if (a <= 0) return null;
        const pop = 0.6 + 0.4 * a;
        return (
          <g key={n} opacity={a}>
            {n > 1 && zeros(n - 1) === zeros(n) && <line x1={X(n - 1)} x2={X(n)} y1={Y(zeros(n))} y2={Y(zeros(n))} stroke={color} strokeWidth={g.r * 0.6} strokeLinecap="round" />}
            <circle cx={X(n)} cy={Y(zeros(n))} r={g.r * pop} fill={color} />
          </g>
        );
      })}
    </Svg>
  );
};

// ---------------------------------------------------------------- the question card (+ choices)
export const CHOICES = ['50', '51', '55', '60', '63'];
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; end?: number; to?: string; changed?: number }> = ({ x, y, w, size = 52, marks = [NEVER], to = '125', changed }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div><Tex tex={'n!=1\\times2\\times\\cdots\\times n'} size={size} /> <span style={{ color: C.muted }}>(n factorial)</span></div>
    <div>
      For how many integers <Tex tex="n" size={size} /> from 1 to <ToTag v={to} changed={changed} />, does <Tex tex="n!" size={size} /> end in <Mark on={marks[0]}>an odd number of zeros</Mark>?
    </div>
  </div>
);
const ToTag: React.FC<{ v: string; changed?: number }> = ({ v, changed }) => {
  const f = useCurrentFrame();
  const a = changed === undefined ? 0 : ease(f, changed, 12);
  return <span style={{ background: a > 0 ? C.amber : undefined, color: a > 0 ? '#fff' : undefined, borderRadius: 14, padding: '0 14px', fontWeight: 900 }}>{v}</span>;
};

export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; show?: (i: number) => number; markB?: number; gap?: number }> = ({ x, y, size = 52, w = 960, show = () => 0, markB = NEVER, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const mk = i === 1 ? ease(f, markB, 10) : 0;
        return (
          <div key={i} style={{ opacity: ease(f, show(i), 10), transform: `scale(${1 + 0.07 * mk})`, background: mk > 0 ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${mk > 0 ? C.green : C.line}`, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: mk > 0 ? C.green : C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** Soft chime from frame `start` (put it at the END of the reveal line, so it never covers the number). */
export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
