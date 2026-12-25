import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-24-2026ab-multiple-of-99';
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


// ---------------------------------------------------------------- shared question card + choices
export const CHOICES = ['4', '8', '10', '12', '17'];
export const PUR = C.violet, AMB = C.amber, GRN = C.green;
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; show?: number; light?: (i: number) => number }> = ({ x, y, size = 50, show = 0, light = () => NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: ease(f, show, 10) }}>
      {CHOICES.map((c, i) => {
        const lit = ease(f, light(i), 8);
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.05 * lit})`, background: '#fff', border: `5px solid ${lit > 0 ? C.violet : C.line}`, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: lit > 0 ? C.violet : C.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 800 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

/** The question card: tex = the number, marks = [multiple, A+B] frames. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; five?: boolean; marks?: { mult?: number; sum?: number } }> = ({ x, y, w, size = 54, five, marks = {} }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    The {five ? 'five' : 'six'}-digit number <Tex tex={five ? '718AB' : '2026AB'} size={size} /> is a <Mark on={marks.mult ?? NEVER}>multiple of {Tex99(size)}</Mark>. What is <Mark on={marks.sum ?? NEVER}><Tex tex={'A+B'} size={size} /></Mark>?
  </div>
);
const Tex99 = (size: number) => <Tex tex={'99'} size={size} />;

/** Digit tiles. cells: text, colour, start frame (visible from), optional end. */
export type TileSpec = { t: string; color?: string; start?: number; end?: number };
export const Tiles: React.FC<{ x: number; y: number; size?: number; gap?: number; tiles: TileSpec[] }> = ({ x, y, size = 120, gap = 14, tiles }) => {
  const f = useCurrentFrame();
  return (
    <>
      {tiles.map((s, i) => {
        const o = win(f, s.start ?? 0, s.end);
        if (o <= 0) return null;
        const col = s.color ?? C.ink;
        const hi = col !== C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (size + gap), top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.17, background: hi ? '#fff' : '#fff', border: `6px solid ${hi ? col : C.line}`, color: col, fontSize: size * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.8 + 0.2 * o})` }}>
            {s.t}
          </div>
        );
      })}
    </>
  );
};

/** A bracket under tiles i..j (inclusive) of a Tiles row. */
export const Bracket: React.FC<{ x: number; y: number; size?: number; gap?: number; i: number; j: number; color: string; start: number; end?: number; label?: string }> = ({ x, y, size = 120, gap = 14, i, j, color, start, end, label }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = x + i * (size + gap), w = (j - i + 1) * size + (j - i) * gap;
  return (
    <div style={{ position: 'absolute', left, top: y + size + 14, width: w, opacity: o, textAlign: 'center' }}>
      <div style={{ height: 14, borderRadius: 7, background: color }} />
      {label && <div style={{ fontSize: 56, fontWeight: 900, color, marginTop: 6 }}>{label}</div>}
    </div>
  );
};

/** Number line 0..198 (x = x0 + v * k): multiples of 99 + marked values, optional band. */
export const Bar: React.FC<{ y: number; x0?: number; k?: number; ticks: { v: number; label: string; start: number; color?: string; cross?: number }[]; band?: { from: number; to: number; start: number }; start?: number }> = ({ y, x0 = 300, k = 6, ticks, band, start = 0 }) => {
  const f = useCurrentFrame();
  const X = (v: number) => x0 + v * k;
  return (
    <>
      <div style={{ position: 'absolute', left: x0, top: y, width: 198 * k, height: 12, borderRadius: 6, background: C.line, opacity: win(f, start) }} />
      {band && ease(f, band.start, 20) > 0.02 && (
        <div style={{ position: 'absolute', left: X(band.from), top: y - 12, width: (band.to - band.from) * k * ease(f, band.start, 20), height: 36, borderRadius: 10, background: C.violetSoft, border: `4px solid ${PUR}`, boxSizing: 'border-box' }} />
      )}
      {ticks.map((t, i) => {
        const o = win(f, t.start);
        if (o <= 0) return null;
        const col = t.color ?? C.ink;
        const cr = t.cross ? ease(f, t.cross, 8) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: X(t.v) - 70, top: y - 28, width: 140, textAlign: 'center', opacity: o }}>
            <div style={{ margin: '0 auto', width: 8, height: 64, borderRadius: 4, background: col }} />
            <div style={{ fontSize: 52, fontWeight: 900, color: cr > 0 ? C.red : col, marginTop: 8, textDecoration: cr > 0 ? 'line-through' : undefined }}>{t.label}</div>
          </div>
        );
      })}
    </>
  );
};
