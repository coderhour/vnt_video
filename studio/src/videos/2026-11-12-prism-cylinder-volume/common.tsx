import { ease } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN, VIO } from './parts';
import { proj } from './iso';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
/** Frame of line n (1-based, like brief.md) at fraction t. */
export const L = (s: Scene, n: number, t = 0) => at(s, n - 1, t);
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Figure P: the 4 × 5 × 3 box of cubes. */
export const PP = proj(200, 730, 80);
/** Figure A: prism (pentagon base), Figure F tank, Figure W brick tank. */
export const PA = proj(220, 740, 70);
export const PENT: [number, number][] = [[0, 0], [4, 0], [4, 2], [2, 3.2], [0, 2]];
export const PF = proj(240, 740, 9);
export const PW = proj(230, 740, 10);

/** Counter card (number + caption), absolute HTML. */
export const Counter: React.FC<{ x: number; y: number; n: number | string; label: string; color?: string; o?: number; size?: number }> = ({ x, y, n, label, color = C.ink, o = 1, size = 100 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: 22, background: C.card, borderRadius: 30, padding: '8px 36px 14px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', opacity: o, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: size, fontWeight: 900, color, minWidth: size * 1.1, textAlign: 'right' }}>{n}</span>
      <span style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>{label}</span>
    </div>
  );

/** Centred big tex line (short + figure rows). */
export const Big: React.FC<{ x: number; y: number; tex: string; size?: number; o?: number }> = ({ x, y, tex, size = 96, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} />
    </div>
  );

export const T = {
  V: '{\\color{#0cc281}V}',
  B: '{\\color{#7b61ff}B}',
  h: '{\\color{#f59f0a}h}',
  r: '{\\color{#3c83f6}r}',
};
export const FORM = `${T.V} = ${T.B} \\times ${T.h}`;
void [AMB, BLU, GRN, VIO];

export type ChipS = { node: React.ReactNode; start: number; wrong?: number; right?: number; dim?: number };
/** Answer choices A–E (ReactNode labels, so fractions work). */
export const Ch: React.FC<{ f: number; x: number; y: number; items: ChipS[]; gap?: number }> = ({ f, x, y, items, gap = 20 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
    {items.map((c, i) => {
      const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
      const right = c.right === undefined ? 0 : ease(f, c.right, 8);
      const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
      const p = ease(f, c.start, 10);
      const bg = right > 0 ? C.green : wrong > 0 ? C.red : dim > 0 ? '#d9dce4' : C.card;
      const fg = right > 0 || wrong > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
      return (
        <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${1 + 0.12 * right})`, background: bg, color: fg, borderRadius: 18, padding: '8px 22px', fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap' }}>
          <span style={{ opacity: 0.6, fontSize: 32 }}>{'ABCDE'[i]}</span>
          {c.node}
        </div>
      );
    })}
  </div>
);
