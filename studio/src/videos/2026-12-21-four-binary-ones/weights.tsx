import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { C } from '../../lib/theme';
import { AMB, BLU, G2, NEVER, P3, RED } from './parts';

export const VALS = [512, 256, 128, 64, 32, 16, 8, 4, 2, 1];
export const GREENS = [1, 4, 16, 64, 256];
export const isGreen = (v: number) => GREENS.includes(v);
export const X0 = 340;
export const BW = 140;
export const BG = 12;
export const cxOf = (v: number, x0 = X0) => x0 + VALS.indexOf(v) * (BW + BG) + BW / 2;
/** position of a weight counted from the right (1 -> 0, 2 -> 1, ...) */
export const kOf = (v: number) => 9 - VALS.indexOf(v);

const GREYF = '#e6e8ee';
const GREYB = '#b9bfcc';

export const Block: React.FC<{ label: string; w: number; h: number; fill: string; border: string; borderW?: number; lift?: number; ink?: string; size?: number; opacity?: number; dashed?: boolean }> = ({ label, w, h, fill, border, borderW = 4, lift = 0, ink = C.ink, size = 56, opacity = 1, dashed }) => (
  <div style={{ position: 'relative', width: w, height: h, transform: `translateY(${-lift}px)`, opacity }}>
    <div style={{ position: 'absolute', left: w * 0.3, top: -14, width: w * 0.4, height: 22, borderRadius: 11, background: border }} />
    <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 20, background: fill, border: `${borderW}px ${dashed ? 'dashed' : 'solid'} ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: ink, boxShadow: lift > 0 ? '0 14px 24px rgba(30,40,80,0.18)' : '0 4px 10px rgba(30,40,80,0.08)' }}>{label}</div>
  </div>
);

type Iv = [number, number?];
export type Spec = Iv | Iv[];
const sum = (f: number, sp: Spec | undefined) => {
  if (!sp) return 0;
  const list: Iv[] = Array.isArray(sp[0]) ? (sp as Iv[]) : [sp as Iv];
  let r = 0;
  for (const [a, b] of list) r += ease(f, a, 10) - (b !== undefined ? ease(f, b, 10) : 0);
  return Math.max(0, Math.min(1, r));
};

/** The row of ten weights, labelled 512 ... 1 left to right. */
export const Weights: React.FC<{
  y: number; h?: number; start?: number; out?: number; popAt?: (v: number) => number; colorAt?: (v: number) => number;
  lift?: Record<number, Spec>; dim?: Record<number, Spec>; outline?: string;
}> = ({ y, h = 110, start = -100, out, popAt, colorAt, lift = {}, dim = {}, outline = AMB }) => {
  const f = useCurrentFrame();
  const g = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (g <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: g, pointerEvents: 'none' }}>
      {VALS.map((v) => {
        const p = popAt ? ease(f, popAt(v), 12) : 1;
        if (p <= 0.01) return null;
        const cA = colorAt ? ease(f, colorAt(v), 14) : 0;
        const tgt = isGreen(v) ? G2 : P3;
        const L = sum(f, lift[v]);
        const D = sum(f, dim[v]);
        const picked = L > 0.4;
        return (
          <div key={v} style={{ position: 'absolute', left: X0 + VALS.indexOf(v) * (BW + BG), top: y + (1 - p) * 20, opacity: p * (1 - 0.7 * D) }}>
            <Block label={String(v)} w={BW} h={h} fill={cA > 0 ? `color-mix(in srgb, ${tgt} ${Math.round(cA * 100)}%, ${GREYF})` : GREYF} border={picked ? outline : cA > 0.5 ? tgt : GREYB} borderW={picked ? 8 : 4} lift={40 * L} ink={cA > 0.5 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

/** 1024 ghost to the left of the row. */
export const Ghost: React.FC<{ y: number; h?: number; start: number; out?: number }> = ({ y, h = 110, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: X0 - BW - BG - 6, top: y, opacity: o }}>
      <Block label="1024" w={BW} h={h} fill="rgba(239,67,67,0.10)" border={RED} dashed size={50} ink={RED} />
    </div>
  );
};

/** A label centred under (or over) a weight. */
export const U: React.FC<{ v: number; y: number; start: number; out?: number; color?: string; size?: number; weight?: number; children: React.ReactNode }> = ({ v, y, start, out, color = C.ink, size = 56, weight = 900, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: cxOf(v) - 80, width: 160, top: y + (1 - o) * 10, textAlign: 'center', fontSize: size, fontWeight: weight, color, opacity: o, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

/** Pair / tag chip. */
export const PC: React.FC<{ x: number; y: number; text: string; start: number; color?: string; hot?: boolean; cross?: number; w?: number; h?: number; out?: number; size?: number }> = ({ x, y, text, start, color = G2, hot, cross, w = 190, h = 70, out, size = 48 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const cr = cross !== undefined ? ease(f, cross, 12) : 0;
  const bc = cr > 0.5 ? RED : hot ? AMB : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${p})`, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 18, background: hot ? 'rgba(245,159,10,0.18)' : '#fff', border: `${hot ? 6 : 4}px ${cr > 0.5 ? 'dashed' : 'solid'} ${bc}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: cr > 0.5 ? '#9aa0ad' : C.ink, whiteSpace: 'nowrap' }}>{text}</div>
      {cr > 0 && (
        <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={10} y1={h - 10} x2={10 + (w - 20) * cr} y2={h - 10 - (h - 20) * cr} stroke={RED} strokeWidth={8} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** 10 x 10 grid; row r (green pair) fills at rowAt(r). */
export const Grid10: React.FC<{ x: number; y: number; cell?: number; gap?: number; rows?: number; rowAt: (r: number) => number; color: (r: number) => string; rowOut?: (r: number) => number | undefined; out?: number }> = ({ x, y, cell = 44, gap = 6, rows = 10, rowAt, color, rowOut, out }) => {
  const f = useCurrentFrame();
  const go = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (go <= 0.01) return null;
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const ro = rowOut?.(r);
    const ra = ro === undefined ? 1 : 1 - ease(f, ro, 14);
    for (let c = 0; c < 10; c++) {
      const a = ease(f, rowAt(r) - 8 + c, 8);
      const p = ease(f, rowAt(r) + c * 1.2, 8);
      if (a <= 0.01) continue;
      cells.push(
        <div key={`${r}-${c}`} style={{ position: 'absolute', left: x + c * (cell + gap), top: y + r * (cell + gap), width: cell, height: cell, boxSizing: 'border-box', borderRadius: 8, border: `3px solid ${p > 0.5 ? color(r) : '#cfd4de'}`, background: `color-mix(in srgb, ${color(r)} ${Math.round(p * 80)}%, #fff)`, opacity: a * ra }} />,
      );
    }
  }
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: go, pointerEvents: 'none' }}>{cells}</div>;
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

export const SCORE_TILE = (f: number, at: number) => ease(f, at, 10);
export const ScoreTile: React.FC<{ x: number; y: number; v: string; label: string; start: number; w?: number; color?: string; circle?: number; dimAt?: number; strike?: number; dashed?: boolean; out?: number; lw?: number }> = ({ x, y, v, label, start, w = 250, color = BLU, circle, dimAt, strike, dashed, out, lw }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const dm = dimAt === undefined ? 0 : ease(f, dimAt, 10);
  const ci = circle === undefined ? 0 : ease(f, circle, 10);
  const o = Math.min(1, p * 2) * (1 - 0.65 * dm) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const sk = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, transform: `scale(${p})`, opacity: o }}>
        <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 22, background: ci > 0.3 ? 'rgba(12,194,129,0.16)' : '#fff', border: `${ci > 0.3 ? 8 : 4}px ${dashed ? 'dashed' : 'solid'} ${ci > 0.3 ? G2 : sk > 0.5 ? RED : '#cfd4de'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: sk > 0.5 ? '#9aa0ad' : color }}>{v}</div>
        {sk > 0 && (
          <svg width={w} height={100} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={20} y1={16} x2={20 + (w - 40) * sk} y2={16 + 68 * sk} stroke={RED} strokeWidth={9} strokeLinecap="round" />
            <line x1={w - 20} y1={16} x2={w - 20 - (w - 40) * sk} y2={16 + 68 * sk} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          </svg>
        )}
      </div>
      <div style={{ position: 'absolute', left: x + w / 2 - (lw ?? w) / 2, width: lw ?? w, top: y + 108, textAlign: 'center', fontSize: 48, fontWeight: 800, color: sk > 0.5 ? RED : C.ink, opacity: o }}>{label}</div>
    </>
  );
};
void NEVER;
