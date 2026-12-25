import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';

export const SLUG = '2026-12-24-ann-ben-cal-hour-turns';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });

export const WHO = ['#0cc281', '#7b61ff', '#f59f0a']; // Ann / Ben / Cal (Dan / Eve in the variant)

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 62, color = C.ink, w = 900, align = 'left' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 46, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export type TileSpec = { i: number; who: number; at: number; end?: number };

/** The job as a wall of cols x rows tiles. Tile lines show from `lines`; tiles with index >= cols*rows stick out below. */
export const Wall: React.FC<{ x: number; y: number; T: number; cols?: number; rows?: number; lines?: number; tiles?: TileSpec[]; hot?: { i: number; at: number; end?: number }[]; ghost?: number[]; ghostAt?: number }> = ({ x, y, T, cols = 6, rows = 4, lines = NEVER, tiles = [], hot = [], ghost = [], ghostAt = 0 }) => {
  const f = useCurrentFrame();
  const lo = ease(f, lines, 10);
  const pos = (i: number) => [x + (i % cols) * T, y + Math.floor(i / cols) * T];
  return (
    <Svg>
      <rect x={x - 6} y={y - 6} width={cols * T + 12} height={rows * T + 12} rx={18} fill="#fff" stroke={C.line} strokeWidth={6} />
      {range(cols * rows).map((i) => <rect key={`g${i}`} x={pos(i)[0]} y={pos(i)[1]} width={T} height={T} fill="none" stroke={C.muted} strokeWidth={2.5} opacity={lo * 0.45} />)}
      {ghost.map((i) => <rect key={`x${i}`} x={pos(i)[0] + 3} y={pos(i)[1] + 3} width={T - 6} height={T - 6} rx={8} fill="#fff" stroke={C.muted} strokeWidth={3} strokeDasharray="10 8" opacity={ease(f, ghostAt, 10)} />)}
      {tiles.map((t, k) => {
        const o = win(f, t.at, t.end);
        if (o <= 0) return null;
        const [px, py] = pos(t.i);
        return <rect key={`t${k}`} x={px} y={py} width={T} height={T} fill={WHO[t.who]} stroke="#fff" strokeWidth={4 * lo} opacity={o} rx={t.i >= cols * rows ? 8 : 0} />;
      })}
      {hot.map((h) => {
        const o = win(f, h.at, h.end);
        if (o <= 0) return null;
        const [px, py] = pos(h.i);
        return <rect key={`h${h.i}`} x={px + 4} y={py + 4} width={T - 8} height={T - 8} rx={6} fill="none" stroke={C.red} strokeWidth={8} opacity={o} />;
      })}
    </Svg>
  );
};

export type BlockSpec = { label: string; who?: number; at: number; end?: number; frac?: number; parts?: number; partsFilled?: number; dots?: boolean; grey?: boolean };

/** A row of hour blocks (A, B, C...). `frac` < 1 = cut short (the rest is dashed). */
export const Blocks: React.FC<{ x: number; y: number; w: number; h?: number; gap?: number; items: BlockSpec[]; size?: number }> = ({ x, y, w, h = 90, gap = 8, items, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((b, i) => {
        const o = win(f, b.at, b.end);
        if (o <= 0) return null;
        const left = x + i * (w + gap);
        const frac = b.frac ?? 1;
        if (b.dots) return <Lbl key={i} x={left + w / 2} y={y + 4} w={w} align="center" size={64} color={C.muted} start={b.at} end={b.end}>…</Lbl>;
        const col = b.grey ? C.muted : WHO[b.who ?? 0];
        return (
          <div key={i} style={{ position: 'absolute', left, top: y, width: w, height: h, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: `4px dashed ${C.muted}`, boxSizing: 'border-box', display: frac < 1 ? 'block' : 'none' }} />
            <div style={{ position: 'absolute', left: 0, top: 0, width: w * frac, height: h, background: col, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: size, fontWeight: 900, overflow: 'hidden' }}>
              {frac >= 0.9 || b.parts ? b.label : ''}
            </div>
            {b.parts && range(b.parts - 1).map((k) => <div key={k} style={{ position: 'absolute', left: ((k + 1) * w) / b.parts!, top: 0, width: 4, height: h, background: '#fff' }} />)}
          </div>
        );
      })}
    </>
  );
};

/** Circle avatar with a name under it. */
export const Worker: React.FC<{ x: number; y: number; who: number; name: string; dim?: number; r?: number }> = ({ x, y, who, name, dim = 1, r = 64 }) => (
  <div style={{ position: 'absolute', left: x - 120, top: y - r, width: 240, textAlign: 'center', opacity: dim }}>
    <div style={{ margin: '0 auto', width: 2 * r, height: 2 * r, borderRadius: '50%', background: WHO[who], color: '#fff', fontSize: r * 1.1, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{name[0]}</div>
    <div style={{ fontSize: 48, fontWeight: 800, marginTop: 6 }}>{name}</div>
  </div>
);

export const CHOICES = ['420', '440', '460', '480', '500'];
export type ChipMark = { i: number; at: number; color: string; end?: number };
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; show?: number; marks?: ChipMark[] }> = ({ x, y, size = 48, show = 0, marks = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: ease(f, show, 10) }}>
      {CHOICES.map((c, i) => {
        const m = marks.find((k) => k.i === i && win(f, k.at, k.end) > 0);
        const col = m ? m.color : C.line;
        return (
          <div key={i} style={{ transform: `scale(${m ? 1.05 : 1})`, background: m ? (m.color === C.green ? 'rgba(33,196,93,0.14)' : '#fff') : '#fff', border: `5px solid ${col}`, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: m ? col : C.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 800 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

/** The full question, verbatim. `hours`: frames for marking 6, 8, 12 hours. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; hours?: number[] }> = ({ x, y, w, size = 40, hours = [NEVER, NEVER, NEVER] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0) }}>
      Ann can do a job alone in <Mark on={hours[0]}>6 hours</Mark>, Ben in <Mark on={hours[1]}>8 hours</Mark>, and Cal in <Mark on={hours[2]}>12 hours</Mark>. They take turns working 1 hour each, in the order Ann, Ben, Cal, Ann, Ben, and so on, with only one person working at a time. How many minutes does the job take?
    </div>
  );
};

/** One round as a bar: segment widths = pieces each worker does (4 | 3 | 2), or the even 3 | 3 | 3 ghost. */
export const RoundBar: React.FC<{ x: number; y: number; unit?: number; parts?: number[]; start: number; end?: number; ghost?: boolean; h?: number }> = ({ x, y, unit = 80, parts = [4, 3, 2], start, end, ghost, h = 90 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  let x0 = x;
  return (
    <div style={{ opacity: o }}>
      {parts.map((n, k) => {
        const left = x0;
        x0 += n * unit;
        return (
          <div key={k} style={{ position: 'absolute', left, top: y, width: n * unit, height: h, boxSizing: 'border-box', background: ghost ? '#fff' : WHO[k], border: ghost ? `4px dashed ${C.muted}` : '3px solid #fff', color: ghost ? C.muted : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, borderRadius: k === 0 ? '14px 0 0 14px' : k === parts.length - 1 ? '0 14px 14px 0' : 0 }}>{n}</div>
        );
      })}
    </div>
  );
};
