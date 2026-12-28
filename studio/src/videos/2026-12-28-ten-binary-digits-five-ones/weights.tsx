import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { C } from '../../lib/theme';
import { AMB, G2, P3 } from './parts';

export const VALS = [512, 256, 128, 64, 32, 16, 8, 4, 2, 1];
export const isGreen = (v: number) => v % 3 === 1;
export const BW = 150;
export const PITCH = 170;
/** left edge of weight v in the ten-weight row (centres 195, 365, ... 1725) */
export const xTen = (v: number) => 120 + VALS.indexOf(v) * PITCH;
/** left edge in the nine-weight row (no 512; centres 280, 450, ... 1640) */
export const xNine = (v: number) => 205 + (VALS.indexOf(v) - 1) * PITCH;
export const cxTen = (v: number) => xTen(v) + BW / 2;
export const cxNine = (v: number) => xNine(v) + BW / 2;
/** position of a weight counted from the right (1 -> 0, 2 -> 1, ...) */
export const kOf = (v: number) => 9 - VALS.indexOf(v);

const GREYF = '#e6e8ee';
const GREYB = '#b9bfcc';

export const Lock: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: 'absolute', right: -8, top: -34 }}>
    <rect x={4} y={10} width={16} height={12} rx={3} fill={C.ink} />
    <path d="M7.5 10 V7 a4.5 4.5 0 0 1 9 0 V10" fill="none" stroke={C.ink} strokeWidth={2.4} />
    <circle cx={12} cy={16} r={1.8} fill="#fff" />
  </svg>
);

export const Block: React.FC<{ label: string; w: number; h: number; fill: string; border: string; borderW?: number; lift?: number; ink?: string; size?: number; opacity?: number; dashed?: boolean; lock?: number }> = ({ label, w, h, fill, border, borderW = 4, lift = 0, ink = C.ink, size = 56, opacity = 1, dashed, lock = 0 }) => (
  <div style={{ position: 'relative', width: w, height: h, transform: `translateY(${-lift}px)`, opacity }}>
    <div style={{ position: 'absolute', left: w * 0.3, top: -14, width: w * 0.4, height: 22, borderRadius: 11, background: border }} />
    <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 20, background: fill, border: `${borderW}px ${dashed ? 'dashed' : 'solid'} ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: ink, boxShadow: lift > 0 ? '0 14px 24px rgba(30,40,80,0.18)' : '0 4px 10px rgba(30,40,80,0.08)' }}>{label}</div>
    {lock > 0.05 && <div style={{ opacity: lock }}><Lock /></div>}
  </div>
);

export type Iv = [number, number?];
export type Spec = Iv | Iv[];
export const sum = (f: number, sp: Spec | undefined) => {
  if (!sp) return 0;
  const list: Iv[] = Array.isArray(sp[0]) ? (sp as Iv[]) : [sp as Iv];
  let r = 0;
  for (const [a, b] of list) r += ease(f, a, 10) - (b !== undefined ? ease(f, b, 10) : 0);
  return Math.max(0, Math.min(1, r));
};

/** The row of weights (ten, or nine without 512), labelled left to right. `slide` = frame at which the ten-row turns into the nine-row. */
export const Weights: React.FC<{
  y: number; h?: number; start?: number; out?: number; popAt?: (v: number) => number; colorAt?: (v: number) => number;
  lift?: Record<number, Spec>; dim?: Record<number, Spec>; outline?: string;
  nine?: boolean; slide?: number; lock?: Record<number, Spec>;
}> = ({ y, h = 110, start = -100, out, popAt, colorAt, lift = {}, dim = {}, outline = AMB, nine, slide, lock = {} }) => {
  const f = useCurrentFrame();
  const g = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (g <= 0.01) return null;
  const sl = nine ? 1 : slide === undefined ? 0 : ease(f, slide, 22);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: g, pointerEvents: 'none' }}>
      {VALS.map((v) => {
        if (v === 512 && sl >= 1) return null;
        const p = popAt ? ease(f, popAt(v), 12) : 1;
        if (p <= 0.01) return null;
        const cA = colorAt ? ease(f, colorAt(v), 14) : 0;
        const tgt = isGreen(v) ? G2 : P3;
        const L = sum(f, lift[v]);
        const D = sum(f, dim[v]);
        const K = sum(f, lock[v]);
        const picked = L > 0.4;
        const x = v === 512 ? xTen(v) : xTen(v) + (xNine(v) - xTen(v)) * sl;
        const o = v === 512 ? 1 - sl : 1;
        return (
          <div key={v} style={{ position: 'absolute', left: x, top: y + (1 - p) * 20, opacity: p * o * (1 - 0.7 * D) }}>
            <Block label={String(v)} w={BW} h={h} fill={cA > 0 ? `color-mix(in srgb, ${tgt} ${Math.round(cA * 100)}%, ${GREYF})` : GREYF} border={picked ? outline : cA > 0.5 ? tgt : GREYB} borderW={picked ? 8 : 4} lift={40 * L} ink={cA > 0.5 ? '#fff' : C.ink} lock={K} />
          </div>
        );
      })}
    </div>
  );
};

/** A label centred under (or over) a weight. */
export const U: React.FC<{ v: number; y: number; start: number; out?: number; color?: string; size?: number; weight?: number; nine?: boolean; children: React.ReactNode }> = ({ v, y, start, out, color = C.ink, size = 56, weight = 900, nine, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: (nine ? cxNine(v) : cxTen(v)) - 80, width: 160, top: y + (1 - o) * 10, textAlign: 'center', fontSize: size, fontWeight: weight, color, opacity: o, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

/** Pair / tag chip. */
export const PC: React.FC<{ x: number; y: number; text: string; start: number; color?: string; hot?: boolean; cross?: number; w?: number; h?: number; out?: number; size?: number }> = ({ x, y, text, start, color = G2, hot, cross, w = 190, h = 70, out, size = 48 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const cr = cross !== undefined ? ease(f, cross, 12) : 0;
  const bc = cr > 0.5 ? '#ef4343' : hot ? AMB : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${p})`, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 18, background: hot ? 'rgba(245,159,10,0.18)' : '#fff', border: `${hot ? 6 : 4}px ${cr > 0.5 ? 'dashed' : 'solid'} ${bc}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: cr > 0.5 ? '#9aa0ad' : C.ink, whiteSpace: 'nowrap' }}>{text}</div>
      {cr > 0 && (
        <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={10} y1={h - 10} x2={10 + (w - 20) * cr} y2={h - 10 - (h - 20) * cr} stroke="#ef4343" strokeWidth={8} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

export const Friend: React.FC<{ x: number; y: number; start: number; color: string }> = ({ x, y, start, color }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <svg width={120} height={150} viewBox="0 0 120 150" style={{ position: 'absolute', left: x - 60, top: y, transform: `scale(${p})`, transformOrigin: '60px 150px' }}>
      <circle cx={60} cy={36} r={32} fill={color} />
      <path d="M8 148 Q8 78 60 78 Q112 78 112 148 Z" fill={color} />
    </svg>
  );
};

export const ScoreTile: React.FC<{ x: number; y: number; v: string; label: string; start: number; w?: number; color?: string; circle?: number; dimAt?: number; out?: number }> = ({ x, y, v, label, start, w = 250, color = '#3c9cf6', circle, dimAt, out }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const dm = dimAt === undefined ? 0 : ease(f, dimAt, 10);
  const ci = circle === undefined ? 0 : ease(f, circle, 10);
  const o = Math.min(1, p * 2) * (1 - 0.65 * dm) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, transform: `scale(${p})`, opacity: o }}>
        <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 22, background: ci > 0.3 ? 'rgba(12,194,129,0.16)' : '#fff', border: `${ci > 0.3 ? 8 : 4}px solid ${ci > 0.3 ? G2 : '#cfd4de'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color }}>{v}</div>
      </div>
      <div style={{ position: 'absolute', left: x, width: w, top: y + 108, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.ink, opacity: o, whiteSpace: 'nowrap' }}>{label}</div>
    </>
  );
};
