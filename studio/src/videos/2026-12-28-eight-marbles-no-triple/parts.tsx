import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-eight-marbles-no-triple';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const DOTS = ['#f59f0a', '#3c83f6', '#ec4899', '#14b8a6'];

/** Window opacity: fades in at a (a < 0 = already there), fades out at b. */
export const win = (f: number, a: number, b?: number) => (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));

export const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- letter tiles ----------
export const LT: React.FC<{ ch: string; x?: number; y?: number; size?: number; o?: number; dim?: number; glow?: number; dot?: string; s?: number; rot?: number; ring?: string; inline?: boolean }> = ({
  ch, x = 0, y = 0, size = 110, o = 1, dim = 0, glow = 0, dot, s = 1, rot = 0, ring, inline,
}) => {
  if (o < 0.01) return null;
  const solid = ch === 'A' || ch === 'K' || ch === 'B';
  const bg = ch === 'A' ? GRN : ch === 'K' || ch === 'B' ? VIO : '#fff';
  const bw = Math.max(3, size * 0.045);
  return (
    <div
      style={{
        position: inline ? 'relative' : 'absolute', left: inline ? undefined : x, top: inline ? undefined : y, flex: '0 0 auto',
        width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: bg,
        border: `${bw}px solid ${ring ?? (solid ? 'transparent' : '#c4cad6')}`, color: solid ? '#fff' : C.ink,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.64, fontWeight: 900, lineHeight: 1,
        opacity: o * (1 - 0.6 * dim), filter: dim > 0 ? `grayscale(${dim})` : undefined,
        boxShadow: glow > 0 ? `0 0 ${34 * glow}px ${10 * glow}px rgba(123,97,255,${0.55 * glow})` : '0 3px 10px rgba(30,40,80,0.10)',
        transform: `scale(${s}) rotate(${rot}deg)`,
      }}
    >
      {ch}
      {dot && <div style={{ position: 'absolute', top: -size * 0.07, right: -size * 0.07, width: size * 0.26, height: size * 0.26, borderRadius: '50%', background: dot, border: '3px solid #fff' }} />}
    </div>
  );
};

/** Empty dashed spot; `ring` makes it a solid coloured outline (a picked spot). */
export const Slot: React.FC<{ x: number; y: number; size?: number; o?: number; ring?: string }> = ({ x, y, size = 110, o = 1, ring }) => {
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, border: `${ring ? 7 : 4}px ${ring ? 'solid' : 'dashed'} ${ring ?? C.muted}`, background: ring ? 'rgba(12,194,129,0.08)' : 'transparent', opacity: o }} />
  );
};

/** A small inline row of tiles; "…" items are dots. */
export const Race: React.FC<{ items: string[]; size?: number; o?: number; dim?: number; ring?: string }> = ({ items, size = 80, o = 1, dim = 0, ring }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.1, opacity: o }}>
    {items.map((ch, i) =>
      ch === '…' ? <span key={i} style={{ fontSize: size * 0.7, fontWeight: 900, color: C.muted, padding: `0 ${size * 0.08}px` }}>…</span> : <LT key={i} inline ch={ch} size={size} dim={dim} ring={ring} />,
    )}
  </div>
);

/** Absolute mini row of tiles at (x, y). */
export const MiniRow: React.FC<{ x: number; y: number; letters: string; size?: number; start: number; end?: number; dim?: number; ring?: string; gap?: number }> = ({ x, y, letters, size = 72, start, end, dim = 0, ring, gap = 6 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  return (
    <>
      {[...letters].map((ch, i) => (
        <LT key={i} ch={ch} x={x + i * (size + gap)} y={y + (1 - o) * 16} size={size} o={o} dim={dim} ring={ring} />
      ))}
    </>
  );
};

/** Position along keyframes [frame, x, y, lift?]: eased between keys; `lift` arcs the tile up by that many px mid-move. */
export type Key = [number, number, number, number?];
export const posAt = (f: number, keys: Key[]) => {
  if (f <= keys[0][0]) return { x: keys[0][1], y: keys[0][2] };
  for (let i = 1; i < keys.length; i++) {
    const [f1, x1, y1] = keys[i];
    const [f0, x0, y0] = keys[i - 1];
    if (f <= f1) {
      const p = interpolate(f, [f0, f1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.33, 0, 0.2, 1) });
      const lift = keys[i][3] ?? 0;
      return { x: x0 + (x1 - x0) * p, y: y0 + (y1 - y0) * p - lift * 4 * p * (1 - p) };
    }
  }
  const l = keys[keys.length - 1];
  return { x: l[1], y: l[2] };
};

// ---------- cards, text, equations ----------
export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - o) * 24}px)`, ...style, opacity: o }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 48, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** KaTeX line at (x, y); `center` puts x at the middle. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Equation whose result appears later, on the word: `pre` shows from `start`, `post` fades in at `revAt` (layout never shifts). */
export const EqRev: React.FC<{ x: number; y: number; start: number; revAt: number; end?: number; pre: string; post: string; size?: number; center?: boolean; postColor?: string }> = ({ x, y, start, revAt, end, pre, post, size = 56, center, postColor = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const r = ease(f, revAt, 10);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={`${pre}\\ \\phantom{${post}}`} size={size} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: r, transform: `scale(${0.9 + 0.1 * r})`, transformOrigin: 'left center' }}>
        <Tex tex={`\\phantom{${pre}}\\ ${post}`} size={size} color={postColor} />
      </div>
    </div>
  );
};

/** Red strike line over (x, y, w). */
export const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 9, borderRadius: 5, background: ERR, transform: 'rotate(-1.5deg)', transformOrigin: 'left center' }} />;
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Lock: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o < 0.01) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <path d="M11 18 V13 a9 9 0 0 1 18 0 V18" stroke={ERR} strokeWidth={5} fill="none" />
      <rect x={6} y={17} width={28} height={20} rx={5} fill={ERR} />
      <circle cx={20} cy={27} r={3} fill="#fff" />
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** Answer reveal badge. The chime is separate (end of the line). */
export const Badge: React.FC<{ x: number; y: number; start: number; end?: number; text: string }> = ({ x, y, start, end, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 260, top: y - 100, width: 520, height: 200, borderRadius: 48, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

/** Numbered pick bubble. */
export const Pick: React.FC<{ x: number; y: number; n: number; color: string; start: number; end?: number; size?: number }> = ({ x, y, n, color, start, end, size = 68 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, transform: `scale(${s})` }}>{n}</div>
  );
};

export const Dot: React.FC<{ x: number; y: number; color: string; size?: number; o?: number }> = ({ x, y, color, size = 44, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - size / 2, top: y, width: size, height: size, borderRadius: '50%', background: color, opacity: o }} />
);

export const ChoiceRow: React.FC<{ x: number; y: number; items: React.ReactNode[]; green?: (i: number) => number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; gap?: number }> = ({ x, y, items, start, pulse, green, size = 44, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {items.map((c, i) => {
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 8, 14)) : 0;
        const g = green ? ease(f, green(i), 8) : 0;
        const b = Math.max(pu, g);
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', background: g > 0.02 ? `rgba(12,194,129,${0.18 * g})` : C.card, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: b > 0.02 ? `4px solid rgba(12,194,129,${b})` : '4px solid transparent', transform: `${fadeUp(f, start(i), 10).transform} scale(${1 + 0.08 * pu + 0.06 * g})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.86, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Red pill for a choice ("A 420") on the trap cards. */
export const ChoiceChip: React.FC<{ x: number; y: number; letter: string; value: string; start: number; end?: number; size?: number }> = ({ x, y, letter, value, start, end, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: ERR, color: '#fff', borderRadius: 24, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
      <span style={{ opacity: 0.8, fontSize: size * 0.8, marginRight: 14 }}>{letter}</span>
      {value}
    </div>
  );
};

export { range };
