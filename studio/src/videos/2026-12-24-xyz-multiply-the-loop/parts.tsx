import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-xyz-multiply-the-loop';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const ON = -30; // "already there at frame 0"
export const PU = C.violet;
export const BL = C.blue;
export const OR = C.amber;
export const GR = C.primary;
export const EQC = [PU, BL, OR];
export const EQ = [String.raw`x+\dfrac{1}{y}=2`, String.raw`y+\dfrac{1}{z}=3`, String.raw`z+\dfrac{1}{x}=\dfrac{3}{2}`];
export const EQV = [String.raw`x+\dfrac{1}{y}=1`, String.raw`y+\dfrac{1}{z}=2`, String.raw`z+\dfrac{1}{x}=5`];
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pulse = (f: number, t: number, amp = 0.07) => 1 + amp * Math.sin(Math.min(1, Math.max(0, (f - t) / 22)) * Math.PI);
export const lerp = (f: number, a: number, b: number, t: number, dur = 18) => a + (b - a) * ease(f, t, dur);

/** Absolutely positioned fade-in (and optional fade-out) box. `align=center` centres on x. */
export const Ab: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties }> = ({ x, y, start, end, tex, size = 64, color = C.ink, align = 'center', style }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={style}>
    <Tex tex={tex} size={size} color={color} />
  </Ab>
);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, align = 'left', weight = 800, children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2 }}>{children}</Ab>
);

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, align = 'left', children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</Ab>
);

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '12px 30px', fontSize: 44, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...style }}>{children}</div>
  );
};

/** The three equations in a row (or any triple), each in its colour; `hl` = [frame, index][] schedule of the glowing one (-1 = none). */
export const Eqs: React.FC<{ y: number; size?: number; start?: number; end?: number; hl?: [number, number][]; dim?: number[]; dimFrom?: number; eqs?: string[]; xs?: number[] }> = ({ y, size = 48, start = ON, end, hl = [], dim = [], dimFrom = NEVER, eqs = EQ, xs = [400, 960, 1520] }) => {
  const f = useCurrentFrame();
  const cur = hl.reduce((k, [t, i]) => (f >= t ? i : k), -1);
  const o = win(f, start, end);
  return (
    <>
      {eqs.map((e, i) => {
        const lit = cur === i;
        const d = dim.includes(i) ? 1 - 0.65 * ease(f, dimFrom, 10) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i], top: y, transform: 'translateX(-50%)', opacity: o * d, background: lit ? '#fff' : 'transparent', border: `4px solid ${lit ? EQC[i] : 'transparent'}`, borderRadius: 24, padding: '4px 22px', whiteSpace: 'nowrap', boxShadow: lit ? '0 6px 20px rgba(30,40,80,0.10)' : undefined }}>
            <Tex tex={e} size={size} color={EQC[i]} />
          </div>
        );
      })}
    </>
  );
};

export const CH = ['2', String.raw`\dfrac{5}{2}`, '6', String.raw`\dfrac{13}{2}`, '9'];
/** Choice chips A-E. show(i) = fade-in frame; pulse(i) = [from, to] window of a violet glow; mark(i) = [frame, colour] border. */
export const Choices: React.FC<{ x: number; y: number; size?: number; show: (i: number) => number; glow?: (i: number) => [number, number]; mark?: (i: number) => [number, string] | null }> = ({ x, y, size = 56, show, glow = () => [NEVER, NEVER], mark = () => null }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 12);
        const g = win(f, glow(i)[0], glow(i)[1]);
        const m = mark(i);
        const mc = m && f >= m[0] ? m[1] : null;
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${1 + 0.06 * g})`, background: '#fff', border: `5px solid ${mc ?? (g > 0.3 ? PU : C.line)}`, borderRadius: 20, padding: '4px 24px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: mc ?? (g > 0.3 ? PU : C.muted) }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** The 2x4 board of eight terms. Same geometry in the grid, group and traps scenes (traps scales it down). */
export const GX = [620, 960, 1300, 1640];
export const GY = [470, 660];
export const TILES: { tex: string; r: number; c: number; col: string }[] = [
  { tex: 'xyz', r: 0, c: 0, col: GR },
  { tex: 'x', r: 0, c: 1, col: PU },
  { tex: 'z', r: 0, c: 2, col: OR },
  { tex: String.raw`\dfrac{1}{y}`, r: 0, c: 3, col: PU },
  { tex: 'y', r: 1, c: 0, col: BL },
  { tex: String.raw`\dfrac{1}{z}`, r: 1, c: 1, col: BL },
  { tex: String.raw`\dfrac{1}{x}`, r: 1, c: 2, col: OR },
  { tex: String.raw`\dfrac{1}{xyz}`, r: 1, c: 3, col: GR },
];

export const Tile: React.FC<{ cx: number; cy: number; tex: string; col?: string; start: number; end?: number; w?: number; h?: number; size?: number; lit?: boolean; scale?: number }> = ({ cx, cy, tex, col, start, end, w = 220, h = 150, size = 52, lit = false, scale = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const c = lit && col ? col : C.muted;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', opacity: o, transform: `scale(${scale})`, background: lit && col ? `${col}22` : '#fff', border: `6px solid ${c}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', color: lit && col ? col : C.ink }}>
      <Tex tex={tex} size={size} color={lit && col ? col : C.ink} />
    </div>
  );
};

/** LaTeX centred on (x, cy). */
export const TexM: React.FC<{ x: number; cy: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, cy, start, end, tex, size = 56, color = C.ink }) => (
  <Ab x={x} y={cy - 70} start={start} end={end} align="center" style={{ height: 140, display: 'flex', alignItems: 'center' }}>
    <Tex tex={tex} size={size} color={color} />
  </Ab>
);
export const tc = (col: string, tex: string) => String.raw`\textcolor{${col}}{${tex}}`;
