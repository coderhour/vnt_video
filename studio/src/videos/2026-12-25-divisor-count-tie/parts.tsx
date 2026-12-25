import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-divisor-count-tie';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// colours: a green, b violet, primes 2 blue / 3 orange / 5 pink / 7 teal
export const A = C.primary;
export const B = C.violet;
export const PC: Record<number, string> = { 2: C.blue, 3: C.amber, 5: '#ec4899', 7: '#14b8a6' };
export const tc = (col: string, s: string) => `\\textcolor{${col}}{${s}}`;
export const ta = (s: string) => tc(A, s);
export const tb = (s: string) => tc(B, s);
export const tp = (p: number, s: string = String(p)) => tc(PC[p], s);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center'; o?: number }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center', o: oo = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * oo;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; dashed?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, dashed, w, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; o?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', o: oo = 1, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * oo;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: border ? `5px solid ${border}` : undefined, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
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

/** A box that holds one value (a slot). */
export const Slot: React.FC<{ cx: number; y: number; w?: number; h?: number; start: number; end?: number; tex?: string; color?: string; size?: number; border?: string }> = ({ cx, y, w = 220, h = 110, start, end, tex, color = C.ink, size = 64, border = C.line }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${border}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
      {tex && <Tex tex={tex} size={size} color={color} />}
    </div>
  );
};

/** Prime tile. */
export const Tile: React.FC<{ x: number; y: number; p: number; o?: number; s?: number }> = ({ x, y, p, o = 1, s = 84 }) => (
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: 20, background: PC[p], color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>{p}</div>
  )
);

export const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.violet, size = 42, w, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, ...fadeUp(f, start, 10), opacity: o }}>{children}</div>;
};

/** Double-headed swap arrow, centred at (cx, y). */
export const SwapArrow: React.FC<{ cx: number; y: number; start: number; end?: number; w?: number }> = ({ cx, y, start, end, w = 150 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const h = w / 2;
  return (
    <svg style={{ position: 'absolute', left: cx - h, top: y - 24, opacity: o }} width={w} height={48} viewBox={`0 0 ${w} 48`}>
      <path d={`M16 24 H${w - 16} M${w - 34} 8 L${w - 14} 24 L${w - 34} 40 M34 8 L14 24 L34 40`} stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** The question card. `marks` = frames where "ab = 30^4", "same number ..." and "ordered pairs" get highlighted. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; start?: number }> = ({ x, y, w, size = 52, marks = [NEVER, NEVER, NEVER], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 6) }}>
      How many <Mark on={marks[2]}>ordered pairs</Mark> <Tex tex={`(${ta('a')}, ${tb('b')})`} size={size} /> of positive integers satisfy{' '}
      <Mark on={marks[0]}><Tex tex={`${ta('a')}${tb('b')} = 30^4`} size={size} /></Mark>, where <Tex tex={ta('a')} size={size} /> and <Tex tex={tb('b')} size={size} /> have{' '}
      <Mark on={marks[1]}>the same number of positive divisors</Mark>?
    </div>
  );
};

export const CH = ['1', '6', '7', '12', '13'];
/** Five answer chips, neutral; `good` = frame when E turns green (others dim). */
export const Choices5: React.FC<{ x: number; y: number; start: (i: number) => number; good?: number; size?: number }> = ({ x, y, start, good = NEVER, size = 48 }) => {
  const f = useCurrentFrame();
  const g = ease(f, good, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const o = ease(f, start(i), 10);
        const e = i === 4 ? g : 0;
        return (
          <div key={i} style={{ opacity: o * (1 - 0.5 * g * (i === 4 ? 0 : 1)), transform: `translateY(${(1 - o) * 24}px) scale(${1 + 0.08 * e})`, background: e > 0 ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${e > 0 ? C.green : C.line}`, borderRadius: 20, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: e > 0 ? C.green : C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** The score strips: scores 1/5, 1/2, 1, 2, 5 as chips. */
export const SCORES = ['\\dfrac15', '\\dfrac12', '1', '2', '5'];
