import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-shuffle-address-no-twins';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;

/** Window opacity: fades in at a (a < 0 = already there), fades out at b. */
export const win = (f: number, a: number, b?: number) => (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));

export const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- letter tiles ----------
export type Tone = 'g' | 'v' | 'w';
/** Tone of a letter: the green pair, the purple pair, or a plain white tile. `pair` = [green letter, purple letter]. */
export const toneOf = (ch: string, pair: [string, string] = ['D', 'S']): Tone => (ch === pair[0] ? 'g' : ch === pair[1] ? 'v' : 'w');
const TONE_BG: Record<Tone, string> = { g: GRN, v: VIO, w: '#fff' };

export const LT: React.FC<{ ch: string; x?: number; y?: number; size?: number; o?: number; dim?: number; glow?: number; sub?: number; s?: number; rot?: number; ring?: string; inline?: boolean; pair?: [string, string]; tone?: Tone }> = ({
  ch, x = 0, y = 0, size = 110, o = 1, dim = 0, glow = 0, sub, s = 1, rot = 0, ring, inline, pair, tone,
}) => {
  if (o < 0.01) return null;
  const t = tone ?? toneOf(ch, pair);
  const solid = t !== 'w';
  const bw = Math.max(3, size * 0.045);
  return (
    <div
      style={{
        position: inline ? 'relative' : 'absolute', left: inline ? undefined : x, top: inline ? undefined : y, flex: '0 0 auto',
        width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: TONE_BG[t],
        border: `${bw}px solid ${ring ?? (solid ? 'transparent' : '#c4cad6')}`, color: solid ? '#fff' : C.ink,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.64, fontWeight: 900, lineHeight: 1,
        opacity: o * (1 - 0.6 * dim), filter: dim > 0 ? `grayscale(${dim})` : undefined,
        boxShadow: glow > 0 ? `0 0 ${34 * glow}px ${10 * glow}px rgba(123,97,255,${0.55 * glow})` : '0 3px 10px rgba(30,40,80,0.10)',
        transform: `scale(${s}) rotate(${rot}deg)`,
      }}
    >
      {ch}
      {sub !== undefined && <span style={{ position: 'absolute', right: size * 0.07, bottom: size * 0.04, fontSize: size * 0.3, fontWeight: 800, opacity: 0.9 }}>{sub}</span>}
    </div>
  );
};

/** Clip across the seam of two glued tiles at (x, y) = the seam centre. */
export const Clip: React.FC<{ x: number; y: number; size: number; o: number }> = ({ x, y, size, o }) => {
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - size * 0.17, top: y - size * 0.1, width: size * 0.34, height: size * 1.2, borderRadius: size * 0.1, background: '#f5b301', border: `${Math.max(3, size * 0.04)}px solid #b98200`, boxSizing: 'border-box', opacity: o, transform: `scale(${0.7 + 0.3 * o})`, boxShadow: '0 4px 10px rgba(0,0,0,0.18)' }} />
  );
};

/** Glued pair: two tiles touching at (x, y), outlined as one block, clip fading in with `g`. */
export const Block: React.FC<{ ch: string; x: number; y: number; size?: number; o?: number; g?: number; pair?: [string, string]; tiles?: boolean }> = ({ ch, x, y, size = 100, o = 1, g = 1, pair, tiles = true }) => {
  if (o < 0.01) return null;
  const col = toneOf(ch, pair) === 'g' ? GRN : VIO;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 8, top: y - 8, width: size * 2 + 16, height: size + 16, borderRadius: size * 0.26, border: `${6 * g}px solid ${col}`, opacity: o * g, boxSizing: 'border-box' }} />
      {tiles && <LT ch={ch} x={x} y={y} size={size} o={o} pair={pair} />}
      {tiles && <LT ch={ch} x={x + size} y={y} size={size} o={o} pair={pair} />}
      <Clip x={x + size} y={y - size * 0.1} size={size} o={o * g} />
    </>
  );
};

/** Down-arrow marking a gap, centred on x, tip at y + h. */
export const Arrow: React.FC<{ x: number; y: number; h?: number; color?: string; o?: number; w?: number }> = ({ x, y, h = 66, color = VIO, o = 1, w = 14 }) => {
  if (o < 0.01) return null;
  return (
    <svg width={60} height={h} viewBox={`0 0 60 ${h}`} style={{ position: 'absolute', left: x - 30, top: y, opacity: o, overflow: 'visible' }}>
      <path d={`M30 4 V${h - 22}`} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" />
      <path d={`M10 ${h - 30} L30 ${h - 6} L50 ${h - 30}`} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
};

/** Red bracket under tiles from x0 to x1 at y. */
export const Bracket: React.FC<{ x0: number; x1: number; y: number; o?: number; color?: string; pulse?: number }> = ({ x0, x1, y, o = 1, color = ERR, pulse = 0 }) => {
  if (o < 0.01) return null;
  return (
    <svg width={x1 - x0 + 20} height={36} viewBox={`0 0 ${x1 - x0 + 20} 36`} style={{ position: 'absolute', left: x0 - 10, top: y, opacity: o, overflow: 'visible' }}>
      <path d={`M10 4 V22 H${x1 - x0 + 10} V4`} stroke={color} strokeWidth={9 + 4 * pulse} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
};

/** Round sign stamp (+ or -) that pops at (x, y) = centre. */
export const Stamp: React.FC<{ x: number; y: number; sign: '+' | '-'; start: number; end?: number; size?: number }> = ({ x, y, sign, start, end, size = 78 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (s <= 0.01) return null;
  const col = sign === '+' ? OK : ERR;
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={40} cy={40} r={38} fill={col} />
      <path d={sign === '+' ? 'M20 40 H60 M40 20 V60' : 'M20 40 H60'} stroke="#fff" strokeWidth={11} strokeLinecap="round" />
    </svg>
  );
};

/** Two overlapping rings in a box. All coordinates are absolute (x, y = box top-left). */
export type VennProps = {
  x: number; y: number; w: number; h: number; r: number; d: number; id: string; o?: number;
  lens?: number;      // 0..1 glow of the overlap
  union?: number;     // 0..1 red fill of both rings
  outside?: number;   // 0..1 green glow of the box outside the rings
  boxStroke?: string;
};
export const vennGeom = (p: { x: number; y: number; w: number; h: number; r: number; d: number }) => {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2 + (p.h > 300 ? 36 : 0);
  return { cx, cy, c1: cx - p.d / 2, c2: cx + p.d / 2 };
};
export const Venn: React.FC<VennProps> = ({ x, y, w, h, r, d, id, o = 1, lens = 0, union = 0, outside = 0, boxStroke = '#c4cad6' }) => {
  if (o < 0.01) return null;
  const { cx, cy, c1, c2 } = vennGeom({ x, y, w, h, r, d });
  void cx;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible', pointerEvents: 'none' }}>
      <defs>
        <clipPath id={`${id}-a`}><circle cx={c1} cy={cy} r={r} /></clipPath>
        <clipPath id={`${id}-b`}><circle cx={c2} cy={cy} r={r} /></clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={34} fill="#fff" stroke={outside > 0.02 ? `rgba(33,196,93,${0.35 + 0.65 * outside})` : boxStroke} strokeWidth={outside > 0.02 ? 6 + 6 * outside : 5} />
      {outside > 0.02 && <rect x={x} y={y} width={w} height={h} rx={34} fill={`rgba(33,196,93,${0.14 * outside})`} />}
      <circle cx={c1} cy={cy} r={r} fill={`rgba(239,67,67,${0.28 * union})`} />
      <circle cx={c2} cy={cy} r={r} fill={`rgba(239,67,67,${0.28 * union})`} />
      <circle cx={c1} cy={cy} r={r} fill={`rgba(12,194,129,${0.12 * (1 - union)})`} stroke={union > 0.5 ? ERR : GRN} strokeWidth={9} />
      <circle cx={c2} cy={cy} r={r} fill={`rgba(123,97,255,${0.12 * (1 - union)})`} stroke={union > 0.5 ? ERR : VIO} strokeWidth={9} />
      <g clipPath={`url(#${id}-a)`}>
        <circle cx={c2} cy={cy} r={r} fill={`rgba(245,179,1,${0.18 + 0.4 * lens})`} />
        {lens > 0.02 && <circle cx={c2} cy={cy} r={r} fill="none" stroke={`rgba(245,179,1,${lens})`} strokeWidth={14} />}
      </g>
    </svg>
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

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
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
      <div style={{ position: 'absolute', left: 0, top: 0, width: 'max-content', whiteSpace: 'nowrap', opacity: r, transform: `scale(${0.9 + 0.1 * r})`, transformOrigin: 'left center' }}>
        <Tex tex={`\\phantom{${pre}}\\ ${post}`} size={size} color={postColor} />
      </div>
    </div>
  );
};


/** One linear equation revealed piece by piece, each piece on the word (layout never shifts). */
export const EqSeq: React.FC<{ x: number; y: number; size?: number; end?: number; segs: { tex: string; a: number; color?: string }[] }> = ({ x, y, size = 56, end, segs }) => {
  const f = useCurrentFrame();
  const e = end === undefined ? 1 : 1 - ease(f, end, 10);
  const o0 = ease(f, segs[0].a, 12);
  if (o0 * e < 0.005) return null;
  const all = segs.map((g) => g.tex).join('');
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: e, transform: `translateY(${(1 - o0) * 16}px)` }}>
      <div style={{ visibility: 'hidden' }}><Tex tex={all} size={size} /></div>
      {segs.map((g, k) => {
        const pre = segs.slice(0, k).map((q) => q.tex).join('');
        const post = segs.slice(k + 1).map((q) => q.tex).join('');
        const p = ease(f, g.a, 10);
        return (
          <div key={k} style={{ position: 'absolute', left: 0, top: 0, width: 'max-content', whiteSpace: 'nowrap', opacity: p, transform: `scale(${0.92 + 0.08 * p})`, transformOrigin: 'left center' }}>
            <Tex tex={`${pre ? `\\phantom{${pre}}` : ''}${g.tex}${post ? `\\phantom{${post}}` : ''}`} size={size} color={g.color ?? C.ink} />
          </div>
        );
      })}
    </div>
  );
};

/** Red strike line over (x, y, w). */
export const Strike: React.FC<{ x: number; y: number; w: number; start: number; color?: string }> = ({ x, y, w, start, color = ERR }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 9, borderRadius: 5, background: color, transform: 'rotate(-1.5deg)', transformOrigin: 'left center' }} />;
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

export const ChoiceRow: React.FC<{ x: number; y: number; items: (string | number)[]; start: (i: number) => number; pulse?: (i: number) => number; size?: number; gap?: number }> = ({ x, y, items, start, pulse, size = 44, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {items.map((c, i) => {
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 8, 14)) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(12,194,129,${pu})` : '4px solid transparent', transform: `${fadeUp(f, start(i), 10).transform} scale(${1 + 0.08 * pu})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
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
      <span style={{ opacity: 0.8, fontSize: size * 0.75, marginRight: 14 }}>{letter}</span>
      {value}
    </div>
  );
};

export { range };
