import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export type Choice = { tex: string; start: number; dim?: number; right?: number; tag?: { node: React.ReactNode; start: number }; letterCol?: string };

/** One row of answer choices (letter + maths), with grey-out / green states and a tag under each chip. */
export const ChoiceRow: React.FC<{ x: number; y: number; items: Choice[]; size?: number; out?: number }> = ({ x, y, items, size = 46, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, opacity: fo }}>
      {items.map((c, i) => {
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const bg = right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        const sc = 1 + 0.08 * right * (1 - ease(f, (c.right ?? 0) + 8, 14));
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '8px 12px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', transform: `${fadeUp(f, c.start, 10).transform} scale(${sc})` }}>
            <span style={{ color: dim > 0 ? '#9aa0ad' : right > 0 ? '#fff' : C.ink, fontWeight: 800, fontSize: 30 }}>{'ABCDE'[i]}</span>
            <Tex tex={c.tex} size={size} />
            {c.tag && (
              <div style={{ position: 'absolute', left: -30, right: -30, top: 80, textAlign: 'center', fontSize: 30, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, c.tag.start, 8) }}>{c.tag.node}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};
