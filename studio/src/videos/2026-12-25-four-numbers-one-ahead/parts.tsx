import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-25-four-numbers-one-ahead';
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

/** y = the row's axis (fraction bar / equals sign level), so rows with \dfrac and plain rows line up. */
export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const top = y - (/\\dfrac/.test(tex) ? 1.25 : 0.67) * size;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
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

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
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

// ---------------------------------------------------------------- shared pieces for this video
import { Tex as TexK } from '../../lib/Tex';
export const GA = C.primary; // a, b and a+b
export const PU = C.violet; // c, d and c+d
export const tc = (col: string, t: string) => `\\textcolor{${col}}{${t}}`;

export const TChip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; tex: string; size?: number }> = ({ x, y, start, end, color, tex, size = 52 }) => (
  <Chip x={x} y={y} start={start} end={end} color={color}><TexK tex={tex} size={size} color={color} /></Chip>
);

export const CHOICES = ['\\dfrac{1+\\sqrt3}{2}', '\\sqrt2', '\\sqrt3', '\\sqrt6', '1+\\sqrt3'];
export const VALS = ['1.37', '1.41', '1.73', '2.45', '2.73'];
/** Answer choices. show(i) = frame choice i pops in; ok = frame choice C turns green; vals = small ≈ values (traps only); bad = the wrong choices being explained now. */
export const Choices5: React.FC<{ x: number; y: number; size?: number; show?: (i: number) => number; ok?: number; vals?: boolean; dim?: boolean; bad?: number[]; w?: number }> = ({ x, y, size = 48, show = () => 0, ok = NEVER, vals = false, dim = false, bad = [], w }) => {
  const f = useCurrentFrame();
  const g = ease(f, ok, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...(w ? { width: w, flexWrap: 'wrap' as const } : {}) }}>
      {CHOICES.map((c, i) => {
        const p = ease(f, show(i), 10);
        const green = i === 2 && g > 0;
        return (
          <div key={i} style={{ opacity: p * (dim && !green && !bad.includes(i) ? 0.55 : 1), transform: `scale(${0.9 + 0.1 * p})`, textAlign: 'center' }}>
            <div style={{ background: green ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${green ? C.green : bad.includes(i) ? C.red : C.line}`, borderRadius: 20, padding: i === 0 ? '6px 20px 14px' : '6px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: green ? C.green : C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
              <TexK tex={c} size={size} />
            </div>
            {vals && <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginTop: 4 }}>≈ {VALS[i]}</div>}
          </div>
        );
      })}
    </div>
  );
};

/** The question card. marks = frames the two rules and the goal get highlighted. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[] }> = ({ x, y, w, size = 52, marks = [NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', fontSize: size - 6, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Real numbers <TexK tex="a,b,c,d" size={size} /> satisfy <Mark on={marks[0]}><TexK tex="a^2+b^2+c^2+d^2=1" size={size} /></Mark> and <Mark on={marks[1]}><TexK tex="a+b=c+d+1" size={size} /></Mark>.
    {' '}What is the <Mark on={marks[2]}>largest possible value</Mark> of <TexK tex="a+b+c+d" size={size} />?
  </div>
);

/** A 2x2 block of square tiles, `s` px each. labels: what each tile says (tex). */
export const Tile: React.FC<{ x: number; y: number; s: number; color: string; o?: number; children?: React.ReactNode }> = ({ x, y, s, color, o = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: 18, background: color === GA ? 'rgba(12,194,129,0.22)' : 'rgba(123,97,255,0.2)', border: `6px solid ${color}`, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900 }}>{children}</div>
);

/** Horizontal pair bar (a+b green / c+d purple). */
export const Bar: React.FC<{ x: number; y: number; w: number; color: string; h?: number; o?: number }> = ({ x, y, w, color, h = 64, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: Math.max(0, w), height: h, background: color, borderRadius: 14, opacity: o }} />
);

/** The budget bar: length W, four cost parts (fractions of the bar), filled progressively by `fill` 0..1. */
export const Budget: React.FC<{ x: number; y: number; W: number; fill?: number; parts?: number[]; full?: boolean }> = ({ x, y, W, fill = 0, parts = [0.467, 0.467, 0.033, 0.033], full }) => {
  const cols = [GA, GA, PU, PU];
  let acc = 0;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: W, height: 64, border: `5px solid ${full ? C.green : C.muted}`, borderRadius: 16, boxSizing: 'border-box', background: '#fff' }} />
      {parts.map((p, i) => {
        const x0 = acc; acc += p;
        const vis = Math.max(0, Math.min(1, fill * 4 - i));
        return <div key={i} style={{ position: 'absolute', left: x + 5 + x0 * (W - 10), top: y + 5, width: Math.max(0, p * (W - 10) * vis - (i < 3 ? 5 : 0)), height: 54, background: cols[i], borderRadius: 10, opacity: 0.9 }} />;
      })}
    </>
  );
};
