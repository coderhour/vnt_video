import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-heads-streaks-ten-flips';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (s: Scene, i: number, t = 0) => at(s, i, t);

export const HC = '#fbbf24', TC = '#64748b', GRN = '#0cc281', PUR = '#7b61ff', ORG = '#f97316', RED = C.red, NEU = '#d5d9e2';
export const EX = 'HHTHTHHHTT';
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pulse = (f: number, a: number, d = 22) => ease(f, a, d / 2) * (1 - ease(f, a + d / 2, d / 2));

export type Lay = (i: number) => number; // coin i (1-based) centre x
export const X10: Lay = (i) => 348 + 136 * (i - 1);
export const X9: Lay = (i) => 416 + 136 * (i - 1);

export const Coin: React.FC<{ cx: number; cy: number; ch?: string; d?: number; dashed?: boolean; o?: number; sx?: number; ring?: string }> = ({ cx, cy, ch, d = 116, dashed, o = 1, sx = 1, ring }) => (
  <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', opacity: o, transform: `scaleX(${sx})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.58, fontWeight: 900, lineHeight: 1,
    background: dashed ? '#fff' : ch ? (ch === 'H' ? HC : TC) : '#eceff4', color: ch === 'H' ? '#3b2a00' : '#fff',
    border: dashed ? `6px dashed ${ch === 'H' ? HC : ch === 'T' ? TC : '#9aa3b5'}` : ch ? 'none' : `4px solid ${NEU}`, outline: ring ? `8px solid ${ring}` : undefined, outlineOffset: 4 }}>
    {dashed ? '' : ch ?? ''}
  </div>
);

/** A row of coins for string s (a space = blank coin) with the flip numbers under them. */
export const Row: React.FC<{ s: string; lay?: Lay; cy: number; d?: number; nums?: boolean; first?: number; ring?: (i: number) => string | undefined; reveal?: (i: number) => number; o?: number }> = ({ s, lay = X10, cy, d = 116, nums = true, first = 1, ring, reveal, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[...s].map((ch, k) => {
        const i = first + k;
        const shown = ch !== ' ' && (!reveal || f >= reveal(k));
        return (
          <div key={k}>
            <Coin cx={lay(i)} cy={cy} ch={shown ? ch : undefined} d={d} ring={ring?.(i)} o={o} />
            {nums && <div style={{ position: 'absolute', left: lay(i) - 40, top: cy + d / 2 + 14, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: o }}>{i}</div>}
          </div>
        );
      })}
    </>
  );
};

/** Green capsule around coins a..b of a row. */
export const Capsule: React.FC<{ a: number; b: number; cy: number; lay?: Lay; start: number; end?: number; color?: string; dashed?: boolean; h?: number }> = ({ a, b, cy, lay = X10, start, end, color = GRN, dashed, h = 156 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x0 = lay(a) - 72, x1 = lay(b) + 72;
  return <div style={{ position: 'absolute', left: x0, top: cy - h / 2, width: x1 - x0, height: h, boxSizing: 'border-box', borderRadius: h / 2, border: `9px ${dashed ? 'dashed' : 'solid'} ${color}`, opacity: o, transform: `scale(${1 + 0.12 * (1 - o)})` }} />;
};

/** Flag on a pole standing on top of a coin (coin centre cx, cy, coin diameter d). */
export const Flag: React.FC<{ cx: number; cy: number; start: number; end?: number; d?: number; color?: string; k?: number }> = ({ cx, cy, start, end, d = 116, color = GRN, k = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const top = cy - d / 2, s = d / 116, p = 1 + 0.18 * k;
  return (
    <div style={{ position: 'absolute', left: cx - 4, top: top - 118 * s - (1 - o) * 80, opacity: o, transformOrigin: `4px ${118 * s}px`, transform: `scale(${p})` }}>
      <div style={{ width: 8, height: 118 * s, background: '#475569', borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: 8, top: 0, width: 84 * s, height: 64 * s, background: color, clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }} />
    </div>
  );
};

/** Rounded bracket under coins a..a+n-1 at height y. */
export const Bracket: React.FC<{ a: number; n: number; y: number; lay?: Lay; color: string; start: number; end?: number; hot?: number; d?: number }> = ({ a, n, y, lay = X10, color, start, end, hot, d = 116 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x0 = lay(a) - d / 2 + 4, x1 = lay(a + n - 1) + d / 2 - 4, p = hot === undefined ? 0 : pulse(f, hot, 20);
  return <div style={{ position: 'absolute', left: x0, top: y + (1 - o) * 14, width: x1 - x0, height: 24, boxSizing: 'border-box', borderRadius: '0 0 14px 14px', border: `${8 + 3 * p}px solid ${color}`, borderTop: 'none', opacity: o }} />;
};

// ------------------------------------------------------------------ text bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 900, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 52, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};

export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 64, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end, border, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '22px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: border ? `6px solid ${border}` : undefined, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>{children}</div>;
};

export const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0.01 && <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '12px 52px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>}
    </>
  );
};

export const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const o = win(useCurrentFrame(), a, b);
  return o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ------------------------------------------------------------------ free throw (hit = ball through the hoop, miss = ball off the rim)
export const Shot: React.FC<{ cx: number; cy: number; hit: boolean; sx?: number; o?: number }> = ({ cx, cy, hit, sx = 1, o = 1 }) => (
  <div style={{ position: 'absolute', left: cx - 70, top: cy - 70, width: 140, height: 140, opacity: o, transform: `scaleX(${sx})` }}>
    <div style={{ position: 'absolute', left: 20, top: 38, width: 100, height: 26, borderRadius: '50%', border: `8px solid ${ORG}`, boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: hit ? 42 : 98, top: hit ? 40 : 6, width: 56, height: 56, borderRadius: '50%', background: '#fb923c', border: '5px solid #9a3412', boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: 0, top: 88, width: 140, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1, color: hit ? GRN : RED }}>{hit ? '✓' : '✗'}</div>
  </div>
);

export const Flame: React.FC<{ cx: number; y: number; start: number; end?: number }> = ({ cx, y, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <svg width={90} height={110} viewBox="0 0 90 110" style={{ position: 'absolute', left: cx - 45, top: y - (1 - o) * -20, opacity: o }}>
      <path d="M45 0 C52 30 86 46 86 78 A41 41 0 0 1 4 78 C4 56 24 46 30 20 C36 30 40 14 45 0Z" fill={ORG} />
      <path d="M45 48 C50 62 66 68 66 84 A21 21 0 0 1 24 84 C24 72 36 66 45 48Z" fill="#fde047" />
    </svg>
  );
};

export { range };
