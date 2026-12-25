import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-multiply-two-add-one';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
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

// ---------------------------------------------------------------- the SPOT STRIP
export type Geo = { x: number; y: number; w: number; gap: number; h?: number };
export const tx = (g: Geo, i: number) => g.x + i * (g.w + g.gap);
export const tc = (g: Geo, i: number) => tx(g, i) + g.w / 2; // tile centre x
export const TH = 110;

export type TileSpec = {
  v?: React.ReactNode; // content
  k?: 'num' | 'rem' | 'red'; // white / light violet / red outline
  show?: number; // slot (dashed) appears
  fill?: number; // content appears (default = show)
  hit?: number; // turns green with a check
  spot?: React.ReactNode; // grey spot number above
  dim?: number; // 0..1 faded
  w?: number; // override width (intro)
  size?: number;
  box?: string; // outline colour
};

export const Tile: React.FC<{ g: Geo; i: number; t: TileSpec; end?: number }> = ({ g, i, t, end }) => {
  const f = useCurrentFrame();
  const show = t.show ?? 0;
  const fill = t.fill ?? show;
  const hit = ease(f, t.hit ?? NEVER, 10);
  const o = win(f, show, end) * (t.dim ?? 1);
  if (o <= 0) return null;
  const filled = f >= fill;
  const w = t.w ?? g.w;
  const h = g.h ?? TH;
  const kind = t.k ?? 'num';
  const pop = filled ? 1 + 0.08 * Math.max(0, 1 - Math.abs(f - fill - 4) / 6) : 1;
  const bg = hit > 0 ? C.primary : !filled ? 'transparent' : kind === 'rem' ? C.violetSoft : '#fff';
  const bd = hit > 0 ? C.primary : t.box ? t.box : kind === 'red' ? C.red : !filled ? C.muted : kind === 'rem' ? C.violet : C.line;
  return (
    <div style={{ position: 'absolute', left: t.w ? i : tx(g, i), top: g.y, width: w, height: h, opacity: o, transform: `scale(${pop})` }}>
      {t.spot !== undefined && <div style={{ position: 'absolute', left: 0, width: w, top: -58, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted }}>{t.spot}</div>}
      <div style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: bg, border: `${t.box || kind === 'red' ? 7 : 5}px ${filled ? 'solid' : 'dashed'} ${bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: t.size ?? 60, fontWeight: 900, color: hit > 0 ? '#fff' : C.ink, whiteSpace: 'nowrap', boxShadow: filled ? '0 4px 14px rgba(30,40,80,0.08)' : undefined }}>
        {filled ? t.v : null}
      </div>
      {hit > 0 && (
        <svg overflow="visible" style={{ position: 'absolute', right: -14, top: -16, transform: `scale(${hit})` }} width={46} height={46} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill="#fff" stroke={C.primary} strokeWidth={4} />
          <path d="M15 28 L24 37 L40 19" stroke={C.primary} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

export const Strip: React.FC<{ g: Geo; tiles: TileSpec[]; end?: number }> = ({ g, tiles, end }) => (
  <>{tiles.map((t, i) => <Tile key={i} g={g} i={i} t={t} end={end} />)}</>
);

/** Curved arc (inside <Svg>) from (x1,y1) down and over to (x2,y2); bulge = how far below it hangs. */
export const Arc: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; bulge?: number; w?: number; arrow?: boolean }> = ({ x1, y1, x2, y2, start, end, color = C.violet, bulge = 60, w = 6, arrow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 18);
  const mx = (x1 + x2) / 2;
  const len = 1400;
  return (
    <g opacity={o}>
      <path d={`M${x1} ${y1} Q${mx} ${(y1 + y2) / 2 + bulge * 2} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      {arrow && <path d={`M${x2 - 14} ${y2 - 22} L${x2} ${y2} L${x2 + 14} ${y2 - 22}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={p} />}
    </g>
  );
};

/** Bracket under a span (inside <Svg>), tips pointing up. */
export const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end, color = C.violet }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 16);
  return <path d={`M${x1} ${y - 14} L${x1} ${y} L${x1 + (x2 - x1) * p} ${y} M${x1 + (x2 - x1) * p} ${y} L${x1 + (x2 - x1) * p} ${y - 14}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

/** Rounded outline box (inside <Svg>). */
export const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string }> = ({ x, y, w, h, start, end, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <rect x={x} y={y} width={w} height={h} rx={26} fill="none" stroke={color} strokeWidth={8} opacity={o} />;
};

// ---------------------------------------------------------------- the question card
export const CHOICES = ['289', '338', '404', '405', '406'];
export const Choices: React.FC<{ x: number; y: number; show: number; size?: number; lit?: (i: number) => number }> = ({ x, y, show, size = 50, lit = () => NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: ease(f, show, 10) }}>
      {CHOICES.map((c, i) => {
        const l = ease(f, lit(i), 8);
        return (
          <div key={i} style={{ background: '#fff', border: `5px solid ${l > 0 ? C.violet : C.line}`, borderRadius: 20, padding: '6px 24px', display: 'flex', alignItems: 'center', gap: 12, fontSize: size, fontWeight: 900 }}>
            <span style={{ color: l > 0 ? C.violet : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; helper?: boolean; ask?: string; divisor?: string }> = ({ x, y, w, size = 56, marks = [NEVER, NEVER, NEVER, NEVER], helper = true, ask = 'a_1,\\ \\ldots,\\ a_{2026}', divisor = '7' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div style={{ display: 'flex', gap: 26, alignItems: 'center' }}>
      <span>Let</span><Mark on={marks[0]}><Tex tex="a_1 = 1," size={size} /></Mark><Mark on={marks[1]}><Tex tex="a_2 = 2,\ \text{and}" size={size} /></Mark>
    </div>
    <div style={{ display: 'flex', gap: 20, alignItems: 'center', whiteSpace: 'nowrap' }}>
      <Mark on={marks[2]}><Tex tex="a_n = a_{n-1}\,a_{n-2} + 1" size={size} /></Mark><span>for</span><Tex tex="n \ge 3" size={size} />
    </div>
    {helper && <div style={{ fontSize: size * 0.72, color: C.violet, fontWeight: 800 }}>next = last two multiplied, plus 1</div>}
    <div style={{ whiteSpace: 'nowrap' }}>How many of <Mark on={marks[3]}><Tex tex={ask} size={size} /></Mark> are divisible by <Mark on={marks[3]}>{divisor}</Mark>?</div>
  </div>
);
