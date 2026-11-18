import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chime } from './parts';

/** Frame helper: eased 0..1 over d frames from a. */
export const F = (f: number, a: number, d = 12) => ease(f, a, d);

const vis = (f: number, start: number, out?: number) => {
  const s = fadeUp(f, start);
  return { s, op: (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)) };
};

/** Centred maths row at (cx, y). */
export const EqC: React.FC<{ cx: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; card?: boolean; ring?: string }> = ({ cx, y, tex, start, out, size = 72, color = C.ink, card, ring }) => {
  const f = useCurrentFrame();
  const { s, op } = vis(f, start, out);
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, whiteSpace: 'nowrap', transform: `translateX(-50%) ${s.transform ?? ''}`, opacity: op }}>
      <div style={card ? { background: C.card, borderRadius: 30, padding: '10px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', border: ring ? `5px solid ${ring}` : undefined } : undefined}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

/** Centred pill/tag at (cx, y). */
export const TagC: React.FC<{ cx: number; y: number; start: number; out?: number; color: string; size?: number; light?: boolean; children: React.ReactNode }> = ({ cx, y, start, out, color, size = 42, light, children }) => {
  const f = useCurrentFrame();
  const { s, op } = vis(f, start, out);
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: `translateX(-50%) ${s.transform ?? ''}`, opacity: op, background: light ? C.card : color, color: light ? color : '#fff', border: light ? `4px solid ${color}` : undefined, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** Plain text at (cx, y), centred. */
export const TxtC: React.FC<{ cx: number; y: number; start: number; out?: number; color?: string; size?: number; weight?: number; w?: number; children: React.ReactNode }> = ({ cx, y, start, out, color = C.ink, size = 52, weight = 800, w = 1200, children }) => {
  const f = useCurrentFrame();
  const { s, op } = vis(f, start, out);
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, textAlign: 'center', fontSize: size, fontWeight: weight, color, lineHeight: 1.2, opacity: op, transform: s.transform as string }}>
      {children}
    </div>
  );
};

/** Big question card, centred. */
export const QCard: React.FC<{ cx?: number; y: number; tex: string; size?: number; start?: number; out?: number }> = ({ cx = 960, y, tex, size = 120, start = 0, out }) => (
  <EqC cx={cx} y={y} tex={tex} start={start} out={out} size={size} card />
);

/** Green answer chip that pops at `start` (with chime at `chime`). */
export const AnsChip: React.FC<{ x: number; y: number; start: number; chime?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, chime, children, size = 96 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <>
      {chime !== undefined && <Chime at={chime} />}
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${p})`, background: C.green, color: '#fff', borderRadius: 36, padding: '4px 36px', fontSize: size, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {children}
        </div>
      )}
    </>
  );
};

/** A horizontal row of answer choices (question card / pause card). */
export const ChoiceRow: React.FC<{ x: number; y: number; items: string[]; start: number; size?: number }> = ({ x, y, items, start, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {items.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 5, 10), background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

export type ChoiceItem = { label: string; start: number; right?: number; wrong?: number; tag?: string; tagStart?: number };
/** Vertical list of choices, each with an optional note to its right (right = green, wrong = grey). */
export const ChoiceList: React.FC<{ x: number; y: number; items: ChoiceItem[]; gap?: number; tagW?: number; size?: number }> = ({ x, y, items, gap = 92, tagW = 520, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((c, i) => {
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 ? '#fff' : wrong > 0 ? '#8a91a0' : C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * gap, display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, c.start, 10) }}>
            <div style={{ background: bg, color: fg, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', minWidth: 150, transform: `scale(${1 + 0.1 * right})`, transformOrigin: 'left center' }}>
              <span style={{ opacity: 0.6, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {c.label}
            </div>
            {c.tag && (
              <div style={{ width: tagW, fontSize: 38, fontWeight: 800, color: C.muted, lineHeight: 1.1, opacity: ease(f, c.tagStart ?? c.start, 8) }}>{c.tag}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

/** Soft glow ring pulse around a point (SVG). */
export const Ring: React.FC<{ cx: number; cy: number; start: number; end: number; color: string; r?: number }> = ({ cx, cy, start, end, color, r = 30 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 5) * (1 - ease(f, end, 6));
  if (o <= 0) return null;
  const w = 0.5 + 0.5 * Math.sin(((f - start) / 12) * Math.PI);
  return <circle cx={cx} cy={cy} r={r + 6 * w} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};
