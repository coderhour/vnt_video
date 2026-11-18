import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-12-arrangements-with-repeats-zh';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per quantity, the whole video.
export const BLU = C.blue; // n, n!, all the letters
export const AMB = C.amber; // a: the first repeated letter
export const VIO = C.violet; // b: the second repeated letter
export const GRN = C.primary; // words / the answer
export const SLATE = '#64748b';
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tN = (s = 'n') => cl('#3c83f6', s);
export const tA = (s = 'a') => cl('#f59f0a', s);
export const tB = (s = 'b') => cl('#7b61ff', s);
export const tG = (s: string) => cl('#0cc281', s);
export const tR = (s: string) => cl('#ef4343', s);

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const win = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));

const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mix = (a: string, b: string, t: number) => {
  const p = hex(a);
  const q = hex(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`;
};

// ---------- tiles ----------
export type Kind = 'a' | 'b' | 'x';
const COL: Record<Kind, string> = { a: AMB, b: VIO, x: SLATE };
const SHADE = [0.2, 0.12, 0.38, 0.58]; // untagged, tag 1 light, tag 2 mid, tag 3 deep

export type TileProps = {
  x: number;
  y: number;
  s: number;
  ch: string;
  k: Kind;
  tag?: number; // 1 | 2 | 3
  mv?: number; // 0..1 "moving" highlight
  o?: number;
  sc?: number;
  rot?: number;
  bad?: boolean; // red outline
  glow?: number; // 0..1 outline of `glowColor`
  glowColor?: string;
  tagO?: number; // tag badge opacity (default 1)
  off?: boolean; // greyed
};

export const Tile: React.FC<TileProps> = ({ x, y, s, ch, k, tag, mv = 0, o = 1, sc = 1, rot = 0, bad, glow = 0, glowColor = GRN, tagO = 1, off }) => {
  if (o <= 0.01) return null;
  const col = COL[k];
  const bg = k === 'x' ? mix('#e8edf5', '#cdd7e6', mv) : mix('#ffffff', col, (SHADE[tag ?? 0] ?? 0.2) + 0.18 * mv);
  const bw = Math.max(2, s * 0.03) + (mv > 0 ? 1.5 * mv : 0);
  const outline = bad ? C.red : glow > 0.02 ? glowColor : col;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: s,
        height: s,
        borderRadius: s * 0.18,
        background: off ? '#e6e8ee' : bg,
        border: `${glow > 0.02 || bad ? bw + 2 * Math.max(glow, bad ? 1 : 0) : bw}px solid ${off ? '#c3c8d2' : outline}`,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: s * 0.6,
        fontWeight: 800,
        color: off ? '#9aa0ad' : '#2b2f3a',
        opacity: o,
        transform: `scale(${sc}) rotate(${rot}deg)`,
        boxShadow: mv > 0.05 ? `0 ${6 * mv}px ${18 * mv}px rgba(30,40,80,0.22)` : undefined,
        lineHeight: 1,
      }}
    >
      {ch}
      {tag !== undefined && tagO > 0.02 && (
        <div
          style={{
            position: 'absolute',
            right: -s * 0.08,
            bottom: -s * 0.08,
            width: s * 0.4,
            height: s * 0.4,
            borderRadius: '50%',
            background: '#2b2f3a',
            color: '#fff',
            fontSize: s * 0.26,
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: tagO,
            transform: `scale(${Math.min(1, tagO * 1.2)})`,
          }}
        >
          {tag}
        </div>
      )}
    </div>
  );
};

export type Letter = { ch: string; k: Kind; tag?: number };
export const KINDS: Record<string, Kind> = {};

/** A word as a row of tiles: left edge x, top y. */
export const WordRow: React.FC<{ x: number; y: number; s: number; gap?: number; letters: Letter[]; o?: number; tagO?: number; mv?: number[]; sc?: number; glow?: number; glowColor?: string }> = ({ x, y, s, gap = 8, letters, o = 1, tagO = 1, mv, sc = 1, glow, glowColor }) => (
  <>
    {letters.map((l, i) => (
      <Tile key={i} x={x + i * (s + gap)} y={y} s={s} ch={l.ch} k={l.k} tag={l.tag} o={o} tagO={tagO} mv={mv?.[i] ?? 0} sc={sc} glow={glow} glowColor={glowColor} />
    ))}
  </>
);
export const rowW = (n: number, s: number, gap = 8) => n * s + (n - 1) * gap;

/** Build letters from a string with a kind map; tags numbered per letter in order of appearance when `tagged`. */
export const mk = (word: string, kinds: Record<string, Kind>, tagged = false): Letter[] => {
  const seen: Record<string, number> = {};
  return word.split('').map((ch) => {
    const k = kinds[ch] ?? 'x';
    seen[ch] = (seen[ch] ?? 0) + 1;
    return { ch, k, tag: tagged && k !== 'x' ? seen[ch] : undefined };
  });
};
export const K_TOOT: Record<string, Kind> = { T: 'a', O: 'b' };
export const K_BAN: Record<string, Kind> = { A: 'a', N: 'b' };
export const K_LEVEL: Record<string, Kind> = { L: 'a', E: 'b' };
export const K_PAPAYA: Record<string, Kind> = { A: 'a', P: 'b' };

// ---------- panel helpers ----------
export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: number }> = ({ y, tex, start, x = 1260, size = 64, color = C.ink, out, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const op = (s.opacity as number) * o;
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center === undefined ? x : center - 800, width: center === undefined ? undefined : 1600, display: center === undefined ? undefined : 'flex', justifyContent: 'center', top: y, whiteSpace: 'nowrap', ...s, opacity: op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 50, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...s, opacity: op }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const inner = (
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'inline-block' }}>{children}</div>
  );
  return center ? (
    <div style={{ position: 'absolute', left: x - 600, width: 1200, top: y, display: 'flex', justifyContent: 'center', ...s, opacity: op }}>{inner}</div>
  ) : (
    <div style={{ position: 'absolute', left: x, top: y, ...s, opacity: op }}>{inner}</div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; s?: number }> = ({ x, y, ok, start, out, s = 54 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={s} height={s} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
export const Tick: React.FC<{ at: number; v?: number }> = ({ at, v = 0.2 }) => (
  <Sequence from={at} durationInFrames={20} layout="none">
    <Audio src={TICK} volume={v} />
  </Sequence>
);

export type ChipState = { label: React.ReactNode; start: number; wrong?: number; right?: number; dim?: number };
export const Chips: React.FC<{ x: number; y: number; items: ChipState[]; out?: number; tags?: Record<number, { text: React.ReactNode; start: number; color?: string; out?: number; dy?: number }> }> = ({ x, y, items, out, tags }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: fo }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c.label}
            {tags?.[i] && (
              <div style={{ position: 'absolute', left: -30, right: -30, top: 88 + (tags[i].dy ?? 0), textAlign: 'center', fontSize: 40, fontWeight: 800, color: tags[i].color ?? C.muted, whiteSpace: 'nowrap', opacity: ease(f, tags[i].start, 8) * (tags[i].out === undefined ? 1 : 1 - ease(f, tags[i].out as number, 8)) }}>{tags[i].text}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** The formula card. `parts` 0..1 reveal progress for: n!, bar, a!, b!, dots. */
export const FormulaCard: React.FC<{ x: number; y: number; size?: number; start?: number; step?: number; once?: number }> = ({ x, y, size = 120, start, step = 14, once }) => {
  const f = useCurrentFrame();
  const sh = (i: number) => (start === undefined ? 1 : ease(f, start + i * step, 10));
  const row = (tex: string, i: number) => (
    <span key={i} style={{ display: 'inline-block', opacity: sh(i), transform: `translateY(${(1 - sh(i)) * 18}px)` }}>
      <Tex tex={tex} size={size} />
    </span>
  );
  void row;
  const o = start === undefined ? 1 : sh(0);
  // Build whole formula, hide later terms with colour transparent (keeps layout stable).
  const hide = (hexc: string, i: number) => (sh(i) > 0.5 ? hexc : 'transparent');
  const tex = `\\dfrac{{\\color{#3c83f6}n}!}{{\\color{${hide('#f59f0a', 2)}}a}!\\;{\\color{${hide('#7b61ff', 3)}}b}!\\;{\\color{${hide('#333333', 4)}}\\cdots}}`;
  void once;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

/** A row of separately timed KaTeX terms (each fades up at its own frame). */
export type Term = { tex: string; start: number; out?: number };
export const Terms: React.FC<{ x?: number; center?: number; y: number; items: Term[]; size?: number; gap?: number }> = ({ x, center, y, items, size = 72, gap = 14 }) => {
  const f = useCurrentFrame();
  const body = (
    <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap' }}>
      {items.map((t, i) => {
        const s = fadeUp(f, t.start, 12);
        const o = (s.opacity as number) * (t.out === undefined ? 1 : 1 - ease(f, t.out, 10));
        return (
          <span key={i} style={{ ...s, opacity: o, display: 'inline-block' }}>
            <Tex tex={t.tex} size={size} />
          </span>
        );
      })}
    </div>
  );
  return center === undefined ? (
    <div style={{ position: 'absolute', left: x, top: y }}>{body}</div>
  ) : (
    <div style={{ position: 'absolute', left: center - 900, width: 1800, top: y, display: 'flex', justifyContent: 'center' }}>{body}</div>
  );
};

/** A word-sized dashed slot box. */
export const Slot: React.FC<{ x: number; y: number; s: number; o?: number; color?: string }> = ({ x, y, s, o = 1, color = '#b8c0d0' }) =>
  o <= 0.01 ? null : <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s * 0.18, border: `4px dashed ${color}`, boxSizing: 'border-box', opacity: o }} />;

/** Solid rounded frame. */
export const Frame: React.FC<{ x: number; y: number; w: number; h: number; color: string; o?: number; bw?: number; r?: number; fill?: string }> = ({ x, y, w, h, color, o = 1, bw = 6, r = 18, fill }) =>
  o <= 0.01 ? null : <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, border: `${bw}px solid ${color}`, boxSizing: 'border-box', opacity: o, background: fill }} />;

/** Arc-swap offsets for two tiles swapping places over `dur` frames from `t`: returns [p, lift]. */
export const swapP = (f: number, t: number, dur = 35) => {
  const p = ease(f, t, dur);
  return { p, lift: Math.sin(Math.PI * p) };
};
