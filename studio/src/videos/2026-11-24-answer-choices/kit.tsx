import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chime, TICK } from './parts';

export { Tex };
export const OR = '#f59e0b'; // working backward
export const VIO = C.violet; // test bench / selection
export const RED = '#ef4343';
export const GOOD = '#21c45d';

export type Tg = { t: string; at: number; c?: string };
export type Bub = { v: string; show?: number; cross?: number; tags?: Tg[]; green?: number; red?: number };

const bx = (i: number, x0: number, w: number, gap: number) => x0 + i * (w + gap);

/** The choice row: five rounded bubbles (letter + value). Cross-out = red slash (10 f) + dim; tags name the broken rule. */
export const Row: React.FC<{
  y: number; items: Bub[]; x0?: number; w?: number; h?: number; gap?: number; size?: number; tagPos?: 'below' | 'above';
  sel?: [number, number][]; selOff?: number; sound?: boolean; li?: number[]; ls?: number;
}> = ({ li, ls = 48, y, items, x0, w = 270, h = 140, gap = 20, size = 80, tagPos = 'below', sel, selOff, sound = true }) => {
  const f = useCurrentFrame();
  const X0 = x0 ?? (1920 - (items.length * w + (items.length - 1) * gap)) / 2;
  let pos = 0;
  let selVis = 0;
  if (sel) {
    pos = sel[0][1];
    selVis = ease(f, sel[0][0], 8) * (selOff === undefined ? 1 : 1 - ease(f, selOff, 8));
    for (let j = 1; j < sel.length; j++) pos = sel[j - 1][1] + (sel[j][1] - sel[j - 1][1]) * ease(f, sel[j][0], 18);
  }
  return (
    <>
      {items.map((b, i) => {
        const x = bx(i, X0, w, gap);
        const cp = b.cross === undefined ? 0 : ease(f, b.cross, 10);
        const dim = b.cross === undefined ? 0 : ease(f, b.cross + 8, 8);
        const gr = b.green === undefined ? 0 : ease(f, b.green, 8);
        const rd = b.red === undefined ? 0 : ease(f, b.red, 8);
        const bg = gr > 0.5 ? GOOD : rd > 0.5 ? '#fde8e8' : C.card;
        const fg = gr > 0.5 ? '#fff' : rd > 0.5 ? RED : C.ink;
        const sc = 1 + 0.06 * Math.sin(Math.PI * Math.min(1, gr));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', ...fadeUp(f, b.show ?? -20, 10), opacity: ((fadeUp(f, b.show ?? -20, 10).opacity as number) ?? 1) * (1 - 0.65 * dim), transform: `translateY(${8 * dim}px) scale(${sc})`, background: bg, color: fg, border: `5px solid ${rd > 0.5 ? RED : 'transparent'}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: ls < 48 ? 6 : 14, boxShadow: '0 5px 16px rgba(30,40,80,0.09)', fontWeight: 900 }}>
              <span style={{ fontSize: ls, opacity: 0.55 }}>{'ABCDE'[li?.[i] ?? i]}</span>
              <span style={{ fontSize: size }}>{b.v}</span>
              {cp > 0 && (
                <svg width={w} height={h} style={{ position: 'absolute', left: -5, top: -5 }}>
                  <line x1={w * 0.08} y1={h * 0.88} x2={w * 0.08 + w * 0.84 * cp} y2={h * 0.88 - h * 0.76 * cp} stroke={RED} strokeWidth={13} strokeLinecap="round" />
                </svg>
              )}
            </div>
            {sound && b.cross !== undefined && b.cross >= 0 && (
              <Sequence from={b.cross} durationInFrames={20} layout="none">
                <Audio src={TICK} volume={0.25} />
              </Sequence>
            )}
            {sound && b.green !== undefined && <Chime at={b.green} />}
            {(b.tags ?? []).map((g, k) => {
              const top = tagPos === 'below' ? y + h + 18 + k * 56 : y - 64 - ((b.tags ?? []).length - 1 - k) * 58;
              return (
                <div key={k} style={{ position: 'absolute', left: x - 20, top, width: w + 40, textAlign: 'center', fontSize: 48, fontWeight: 900, color: g.c ?? RED, whiteSpace: 'nowrap', lineHeight: 1.1, ...fadeUp(f, g.at, 10) }}>{g.t}</div>
              );
            })}
          </div>
        );
      })}
      {sel && selVis > 0 && (
        <div style={{ position: 'absolute', left: bx(pos, X0, w, gap) - 14, top: y - 14, width: w + 28, height: h + 28, boxSizing: 'border-box', border: `9px solid ${VIO}`, borderRadius: 38, opacity: selVis, boxShadow: `0 0 0 6px ${C.violetSoft}` }} />
      )}
    </>
  );
};

/** The test bench: a violet-edged panel the facts and checks are listed on. */
export const Bench: React.FC<{ x?: number; y: number; w?: number; h: number; start?: number; out?: number }> = ({ x = 245, y, w = 1430, h, start = 0, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, boxShadow: '0 8px 26px rgba(30,40,80,0.1)' }} />;
};

/** Question card. */
export const Q: React.FC<{ y?: number; x?: number; w?: number; size?: number; start?: number; out?: number; children: React.ReactNode }> = ({ y = 124, x = 120, w = 1680, size = 48, start = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = (fadeUp(f, start, 12).opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 40px', fontSize: size, fontWeight: 800, lineHeight: 1.28, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12), opacity: o }}>{children}</div>;
};

/** An age card: a name chip over big digits. */
export const Age: React.FC<{ x: number; y: number; name: string; v: string; color: string; w?: number; o?: number; ns?: number }> = ({ x, y, name, v, color, w = 480, o = 1, ns = 52 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: 250, opacity: o, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 8px 26px rgba(30,40,80,0.12)', borderLeft: `18px solid ${color}`, textAlign: 'center' }}>
    <div style={{ display: 'inline-block', marginTop: 16, background: color, color: '#fff', borderRadius: 999, padding: '0 30px', fontSize: ns, fontWeight: 900 }}>{name}</div>
    <div style={{ fontSize: 140, fontWeight: 900, lineHeight: 1.1, color: C.ink }}>{v}</div>
  </div>
);

/** A number tile (egg chain). */
export const Tile: React.FC<{ x: number; y: number; v: string; color?: string; fill?: string; ink?: string; o?: number; w?: number; h?: number; size?: number }> = ({ x, y, v, color = C.line, fill = '#fff', ink = C.ink, o = 1, w = 150, h = 150, size = 84 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, background: fill, border: `7px solid ${color}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: ink, fontFamily: NUNITO, transform: `scale(${0.85 + 0.15 * o})` }}>{v}</div>
  );

/** Horizontal arrow (pointing right, or left when `flip`=1 by scaleX). */
export const HArrow: React.FC<{ x: number; y: number; w: number; color: string; flip?: number; o?: number }> = ({ x, y, w, color, flip = 0, o = 1 }) =>
  o <= 0 ? null : (
    <svg width={w} height={50} viewBox={`0 0 ${w} 50`} style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scaleX(${1 - 2 * flip})` }}>
      <line x1={6} y1={25} x2={w - 10} y2={25} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${w - 34} 5 L ${w - 6} 25 L ${w - 34} 45`} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

/** Centered text label. */
export const Lab: React.FC<{ x: number; y: number; w: number; start: number; out?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start, out, size = 48, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = (fadeUp(f, start, 10).opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', ...fadeUp(f, start, 10), opacity: o }}>{children}</div>;
};
