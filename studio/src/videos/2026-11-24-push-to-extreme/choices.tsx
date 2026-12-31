import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { C } from '../../lib/theme';

export type Ch = { label: React.ReactNode; start: number; right?: number; red?: number; dim?: number };

const ChipBox: React.FC<{ i: number; c: Ch; size: number }> = ({ i, c, size }) => {
  const f = useCurrentFrame();
  const right = c.right === undefined ? 0 : ease(f, c.right, 8);
  const red = c.red === undefined ? 0 : ease(f, c.red, 8);
  const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
  const bg = right > 0.5 ? C.green : dim > 0.5 ? '#d9dce4' : red > 0.5 ? '#fde8e8' : C.card;
  const fg = right > 0.5 ? '#fff' : dim > 0.5 ? '#7d8493' : red > 0.5 ? C.red : C.ink;
  return (
    <div style={{ ...fadeUp(f, c.start, 10), background: bg, color: fg, border: `5px solid ${red > 0.5 ? C.red : 'transparent'}`, borderRadius: 18, padding: '2px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', textDecoration: red > 0.5 && false ? 'line-through' : undefined }}>
      <span style={{ opacity: 0.6, fontSize: Math.max(48, size * 0.62), marginRight: 10 }}>{'ABCDE'[i]}</span>
      {c.label}
    </div>
  );
};

/** A row of answer choices that can turn green (right), red (wrong, explained) or grey (dim). */
export const Chs: React.FC<{ x: number; y: number; items: Ch[]; size?: number; gap?: number }> = ({ x, y, items, size = 56, gap = 18 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
    {items.map((c, i) => (
      <ChipBox key={i} i={i} c={c} size={size} />
    ))}
  </div>
);

/** One choice centred on x (for annotated layouts). */
export const ChipAt: React.FC<{ cx: number; y: number; i: number; c: Ch; size?: number }> = ({ cx, y, i, c, size = 80 }) => (
  <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)' }}>
    <ChipBox i={i} c={c} size={size} />
  </div>
);
