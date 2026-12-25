import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-24-fives-with-a-double';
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
export const CHOICES = ['504', '792', '848', '952', '1296'];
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

/** The question card. `three` = the variant (three-digit even numbers). */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; three?: boolean; marks?: { mult?: number; same?: number } }> = ({ x, y, w, size = 54, three, marks = {} }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    How many {three ? 'three' : 'four'}-digit <Mark on={marks.mult ?? NEVER}>{three ? 'even numbers' : 'multiples of 5'}</Mark> have <Mark on={marks.same ?? NEVER}>at least two digits that are the same</Mark>?
  </div>
);

/** Digit tiles. `pos` = slot (default: index), `strike` = frame a red bar crosses it, `bg` fills it. */
export type TileSpec = { t: string; color?: string; bg?: string; start?: number; end?: number; pos?: number; strike?: number };
export const Tiles: React.FC<{ x: number; y: number; size?: number; gap?: number; tiles: TileSpec[] }> = ({ x, y, size = 120, gap = 14, tiles }) => {
  const f = useCurrentFrame();
  return (
    <>
      {tiles.map((s, i) => {
        const o = win(f, s.start ?? 0, s.end);
        if (o <= 0) return null;
        const col = s.color ?? C.ink;
        const st = s.strike === undefined ? 0 : ease(f, s.strike, 8);
        return (
          <div key={i} style={{ position: 'absolute', left: x + (s.pos ?? i) * (size + gap), top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.17, background: s.bg ?? '#fff', border: `6px solid ${s.color ? col : C.line}`, color: col, fontSize: size * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.8 + 0.2 * o})` }}>
            {s.t}
            {st > 0 && <div style={{ position: 'absolute', left: 8, top: size / 2 - 5, width: (size - 28) * st, height: 10, borderRadius: 5, background: C.red, transform: 'rotate(-18deg)', transformOrigin: 'left center' }} />}
          </div>
        );
      })}
    </>
  );
};

/** A count under slot `pos` of a Tiles row (same x, y, size, gap). */
export const Cnt: React.FC<{ x: number; y: number; size?: number; gap?: number; pos: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, size = 120, gap = 14, pos, start, end, color = C.ink, children }) => (
  <Lbl x={x + pos * (size + gap) + size / 2} y={y + size + 12} w={size + gap} start={start} end={end} color={color} size={56} weight={900} align="center">{children}</Lbl>
);

/** Small banned tiles (struck out), left edge at x. */
export const Ban: React.FC<{ x: number; y: number; items: { t: string; start: number; end?: number }[] }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((s, i) => {
        const o = win(f, s.start, s.end), st = ease(f, s.start + 10, 8);
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 112, top: y, width: 104, height: 84, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${C.red}`, background: '#fff', color: C.red, fontSize: s.t.length > 1 ? 44 : 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
            {s.t}
            <div style={{ position: 'absolute', left: 8, top: 37, width: 84 * st, height: 9, borderRadius: 5, background: C.red, transform: 'rotate(-14deg)', transformOrigin: 'left center' }} />
          </div>
        );
      })}
    </>
  );
};

/** Outline shapes: four empty squares, `on` = the matching ones (amber). Never numbers. */
export const Shape: React.FC<{ x: number; y: number; on: number[]; size?: number; start: number; end?: number }> = ({ x, y, on, size = 80, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.14, opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, border: `${Math.max(4, size / 14)}px solid ${on.includes(i) ? AMB : C.line}`, background: on.includes(i) ? 'rgba(245,159,10,0.22)' : '#fff' }} />
      ))}
    </div>
  );
};

/** "all multiples of 5" split into a repeat / all different (sizes not to scale). `lit` = frame the second half lights up. */
export const SplitBar: React.FC<{ x: number; y: number; start: number; lit: number; end?: number }> = ({ x, y, start, lit, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end), l = ease(f, lit, 12);
  if (o <= 0) return null;
  const half = (bg: string, bd: string, label: string, dim: number) => (
    <div style={{ width: 560, height: 120, boxSizing: 'border-box', background: bg, border: `6px solid ${bd}`, opacity: dim, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: bd }}>{label}</div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: C.muted, textAlign: 'center', marginBottom: 14 }}>all multiples of 5</div>
      <div style={{ display: 'flex', borderRadius: 24, overflow: 'hidden', transform: `scale(${1 + 0.03 * l})` }}>
        {half('rgba(245,159,10,0.2)', AMB, 'a repeat', 1 - 0.55 * l)}
        {half('rgba(33,196,93,0.22)', GRN, 'all different', 0.45 + 0.55 * l)}
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, textAlign: 'center', marginTop: 12 }}>not to scale</div>
    </div>
  );
};
