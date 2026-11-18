import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { C } from '../../lib/theme';
import { AMBER, VIOLET } from './blocks';

export type Chip = { label: string; start: number; wrong?: number; right?: number; dim?: number };

/** Answer-choice chips without letter prefixes (the question's own letters are A and B). Tags hang under a chip. */
export const ChoiceChips: React.FC<{ x: number; y: number; items: Chip[]; gap?: number; size?: number; out?: number; tags?: Record<number, { text: string; start: number; color?: string; dy?: number; out?: number }> }> = ({ x, y, items, gap = 60, size = 56, out, tags }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: fo }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : dim > 0 ? '#8a91a0' : C.ink;
        const tg = tags?.[i];
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 22, minWidth: 130, textAlign: 'center', padding: '12px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, c.start, 10)) * 24}px) scale(${1 + 0.1 * right})` }}>
            {c.label}
            {tg && (
              <div style={{ position: 'absolute', left: -90, right: -90, top: 92 + (tg.dy ?? 0), textAlign: 'center', fontSize: 38, fontWeight: 800, color: tg.color ?? C.muted, whiteSpace: 'nowrap', opacity: ease(f, tg.start, 8) * (tg.out === undefined ? 1 : 1 - ease(f, tg.out, 8)) }}>{tg.text}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** White test box with a violet "÷ n" title. */
export const TestBox: React.FC<{ x: number; y: number; w: number; h: number; title: string; start: number; out?: number; children?: React.ReactNode }> = ({ x, y, w, h, title, start, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: C.card, border: `4px solid ${VIOLET}`, borderRadius: 30, boxSizing: 'border-box', boxShadow: '0 10px 30px rgba(30,40,80,0.08)' }}>
      <div style={{ position: 'absolute', left: 28, top: 14, fontSize: 60, fontWeight: 900, color: VIOLET }}>{title}</div>
      {children}
    </div>
  );
};

/** A strip of numbers from a to b (cells of 72 px), `lit` marks the green ones, others grey. */
export const Strip: React.FC<{ x: number; y: number; from: number; to: number; lit: number[]; start: number; litStart: number; out?: number; size?: number; cell?: number }> = ({ x, y, from, to, lit, start, litStart, out, size = 48, cell = 76 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  const l = ease(f, litStart, 10);
  if (o <= 0) return null;
  const nums = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 4, opacity: o }}>
      {nums.map((n) => {
        const on = lit.includes(n);
        return (
          <div key={n} style={{ width: cell, height: 66, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, background: on && l > 0.5 ? C.primary : '#eceff5', color: on && l > 0.5 ? '#fff' : '#8a91a0', transform: `scale(${on ? 1 + 0.12 * l : 1})` }}>
            {n}
          </div>
        );
      })}
    </div>
  );
};

export const AmberText: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: AMBER }}>{children}</span>;
