import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-lift-line-to-half-parabola';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const ON = -30; // "already there at frame 0"
export const GR = C.primary; // curve
export const PU = C.violet; // line
export const RD = C.red; // traps
export const OK = C.green; // window / answer
export const BL = C.blue;
export const OR = C.amber;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pulse = (f: number, t: number, amp = 0.07) => 1 + amp * Math.sin(Math.min(1, Math.max(0, (f - t) / 22)) * Math.PI);
export const lerp = (f: number, a: number, b: number, t: number, dur = 18) => a + (b - a) * ease(f, t, dur);
export const tc = (col: string, tex: string) => String.raw`\textcolor{${col}}{${tex}}`;
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** Absolutely positioned fade-in (and optional fade-out) box. `align=center` centres on x. */
export const Ab: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};
export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties }> = ({ x, y, start, end, tex, size = 56, color = C.ink, align = 'left', style }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={style}><Tex tex={tex} size={size} color={color} /></Ab>
);
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, align = 'left', weight = 800, children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2 }}>{children}</Ab>
);
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, align = 'left', children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</Ab>
);
export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '12px 30px', fontSize: 44, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...style }}>{children}</div>
  );
};
/** Highlight sweep behind its children from frame `on`. */
export const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};

export const CH = ['\\dfrac{1}{8}', '\\dfrac{1}{4}', '\\dfrac{1}{2}', '\\dfrac{3}{4}', '\\dfrac{13}{4}'];
/** Choice chips A-E wrapping in `w`. show(i) = fade-in frame; mark(i) = [frame, colour] border. */
export const Choices: React.FC<{ x: number; y: number; w?: number; show: (i: number) => number; end?: number; mark?: (i: number) => [number, string] | null }> = ({ x, y, w = 890, show, end, mark = () => null }) => {
  const f = useCurrentFrame();
  const fade = end === undefined ? 1 : 1 - ease(f, end, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, whiteSpace: 'nowrap', opacity: fade }}>
      {CH.map((c, i) => {
        const m = mark(i);
        const mc = m && f >= m[0] ? m[1] : null;
        return (
          <div key={i} style={{ opacity: ease(f, show(i), 12), background: '#fff', border: `5px solid ${mc ?? C.line}`, borderRadius: 20, padding: '12px 22px', display: 'flex', alignItems: 'center', gap: 12, fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: mc ?? C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </div>
  );
};
