import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-25-factorial-box-square-floor';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const TILE = '#8fa0c0'; // the 2024 tiles: blue-grey
export const PUR = C.violet;

/** 0 -> 1 at `a`, back to 0 at `b` (open end when b is omitted). */
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
/** A short size pulse starting at frame `a`. */
export const pulse = (f: number, a: number, d = 22) => 1 + 0.12 * Math.sin(Math.PI * interpolate(f, [a, a + d], [0, 1], clamp));

type Pos = { x: number; y: number; start?: number; end?: number };

export const Lbl: React.FC<Pos & { color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start = 0, end, color = C.ink, size = 52, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<Pos & { tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start = 0, end, tex, size = 64, color = C.ink, w = 1200, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<Pos & { color: string; size?: number; solid?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start = 0, end, color, size = 48, solid, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

/** Round check / cross mark. */
export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end = NEVER, size = 60 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<Pos & { w: number; h?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, h, start = 0, end, border, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '18px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.35, border: border ? `6px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** A purple box holding `n` (or "?"), optionally crossed out in red at frame `cross`. */
export const Bx: React.FC<Pos & { n: React.ReactNode; s?: number; cross?: number; tone?: 'p' | 'g' | 'a'; pulseAt?: number; dim?: boolean }> = ({ x, y, n, s = 100, start = 0, end, cross = NEVER, tone = 'p', pulseAt = NEVER, dim }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const c = ease(f, cross, 10);
  const col = tone === 'g' ? C.green : tone === 'a' ? C.amber : PUR;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, opacity: o * (dim ? 0.5 : 1), transform: `scale(${(0.9 + 0.1 * o) * pulse(f, pulseAt)})`, background: c > 0 ? `color-mix(in srgb, ${col} ${100 - 55 * c}%, #fff)` : col, borderRadius: s * 0.2, color: c > 0.5 ? '#2d2272' : '#fff', fontSize: s * 0.52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(123,97,255,0.25)' }}>
      {n}
      {c > 0 && (
        <svg style={{ position: 'absolute', inset: 0, opacity: c, zIndex: -1 }} width={s} height={s} viewBox="0 0 100 100">
          <path d="M12 88 L88 12" stroke={C.red} strokeWidth={7} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** A row of boxes labelled by `labels` starting at (x, y); box i appears at start + i * step, crossed at crosses[i]. */
export const BoxRow: React.FC<{ x: number; y: number; labels: React.ReactNode[]; s?: number; gap?: number; start?: number; step?: number; end?: number; crosses?: Record<number, number>; tones?: Record<number, 'p' | 'g' | 'a'> }> = ({ x, y, labels, s = 100, gap = 24, start = 0, step = 4, end, crosses = {}, tones = {} }) => (
  <>
    {labels.map((l, i) => <Bx key={i} x={x + i * (s + gap)} y={y} s={s} n={l} start={start + i * step} end={end} cross={crosses[i] ?? NEVER} tone={tones[i] ?? 'p'} />)}
  </>
);

/** The 2024 tiles: a labelled blue-grey stack (never countable tiles). */
export const Stack: React.FC<Pos & { w?: number; label?: string; size?: number; pulseAt?: number }> = ({ x, y, w = 240, label = '2024 tiles', size = 52, start = 0, end, pulseAt = NEVER }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `scale(${(0.92 + 0.08 * o) * pulse(f, pulseAt)})`, textAlign: 'center' }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ height: 44, marginTop: i ? -10 : 0, marginLeft: i * 8 - 8, marginRight: 8 - i * 8, background: i % 2 ? '#a9b6d1' : TILE, borderRadius: 12, border: '3px solid #fff' }} />)}
      <div style={{ fontSize: size, fontWeight: 900, color: '#51607f', marginTop: 8, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
};

/** A round "2" token. */
export const Tok: React.FC<{ c?: string; s?: number; label?: string }> = ({ c = PUR, s = 72, label = '2' }) => (
  <span style={{ display: 'inline-flex', width: s, height: s, borderRadius: '50%', background: c, color: '#fff', fontWeight: 900, fontSize: s * 0.62, alignItems: 'center', justifyContent: 'center', verticalAlign: 'middle' }}>{label}</span>
);

/** One equation row, centred at x: a flex row of nodes. */
export const Eqn: React.FC<Pos & { w?: number; size?: number; gap?: number; children: React.ReactNode }> = ({ x, y, w = 1700, size = 72, gap = 20, start = 0, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, display: 'flex', justifyContent: 'center', alignItems: 'center', gap, fontSize: size, fontWeight: 800, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>{children}</div>;
};

export const Op: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.ink }) => <span style={{ color, fontWeight: 800 }}>{children}</span>;

/** Choice chips A-E (none stays lit unless `mark` says so). `lit(i)` = frame the chip pulses; `green` = chip index turned green at frame `at`. */
export const CHOICES = ['0', '1', '2', '3', '4'];
export const Chs: React.FC<{ x: number; y: number; size?: number; start?: number; lit?: (i: number) => number; green?: [number, number]; hots?: { i: number; a: number; b?: number }[] }> = ({ x, y, size = 52, start = 0, lit = () => NEVER, green, hots = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: win(f, start) }}>
      {CHOICES.map((c, i) => {
        const g = green && green[0] === i ? ease(f, green[1], 10) : 0;
        const h = Math.max(0, ...hots.filter((q) => q.i === i).map((q) => win(f, q.a, q.b)));
        const col = g > 0 ? C.green : h > 0 ? C.red : PUR;
        const p = pulse(f, lit(i), 24);
        return (
          <div key={i} style={{ transform: `scale(${p + 0.05 * Math.max(g, h)})`, background: g > 0 ? 'rgba(33,196,93,0.16)' : h > 0 ? 'rgba(239,67,67,0.12)' : '#fff', border: `5px solid ${g > 0 || h > 0 || p > 1.01 ? col : C.line}`, borderRadius: 20, padding: '4px 22px', display: 'flex', alignItems: 'center', gap: 12, fontWeight: 900, fontSize: size }}>
            <span style={{ color: g > 0 || h > 0 || p > 1.01 ? col : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

/** The full question card (the same on `question` and `try1`). */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; c?: string; def?: boolean }> = ({ x, y, w, size = 52, marks = [NEVER, NEVER, NEVER], c = '2024', def = true }) => {
  const f = useCurrentFrame();
  const m = (on: number, children: React.ReactNode) => {
    const p = ease(f, on, 18);
    return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>How many {m(marks[0], <>ordered pairs <Tex tex="(x,y)" size={size} /> of positive integers</>)} satisfy</div>
      <div style={{ textAlign: 'center' }}>{m(marks[1], <Tex tex={`x^2=y!+${c}`} size={size * 1.4} />)}</div>
      {def && <div style={{ color: C.muted, fontSize: size * 0.85 }}>{m(marks[2], <>(Here <Tex tex="y!=1\cdot2\cdot3\cdots y" size={size * 0.85} />.)</>)}</div>}
    </div>
  );
};

/** A dashed empty square (the floor). */
export const Floor: React.FC<Pos & { s?: number; pulseAt?: number; color?: string; children?: React.ReactNode }> = ({ x, y, s = 300, start = 0, end, pulseAt = NEVER, color = TILE, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, border: `8px dashed ${color}`, borderRadius: 16, boxSizing: 'border-box', opacity: o, transform: `scale(${pulse(f, pulseAt)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>;
};

/** Fades a group in/out (absolute, full stage). */
export const Show: React.FC<{ start?: number; end?: number; children: React.ReactNode }> = ({ start = 0, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Inline tag next to an equation. */
export const Tag: React.FC<{ color?: string; children: React.ReactNode }> = ({ color = PUR, children }) => (
  <span style={{ border: `4px solid ${color}`, color, borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900 }}>{children}</span>
);

/** A "2" token that drops in at frame `start` to (x, y); `to` moves it to (tx, ty) between frames [m0, m0 + 14], fading out at `out`. */
export const TokAt: React.FC<{ x: number; y: number; start: number; c?: string; s?: number; to?: [number, number]; m0?: number; out?: number }> = ({ x, y, start, c = PUR, s = 72, to, m0 = NEVER, out = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (1 - ease(f, out, 8));
  if (o <= 0) return null;
  const m = to ? ease(f, m0, 14) : 0;
  const px = to ? x + (to[0] - x) * m : x;
  const py = to ? y + (to[1] - y) * m : y;
  return <div style={{ position: 'absolute', left: px - s / 2, top: py - s / 2 - (1 - ease(f, start, 10)) * 60, opacity: o }}><Tok c={c} s={s} /></div>;
};
