import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-19-laws-of-exponents-zh';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per quantity, the whole video (figures AND KaTeX).
export const BLU = C.blue; // base a
export const PINK = '#d6458c'; // base b (rule four only)
export const VIO = C.violet; // exponent m
export const AMB = C.amber; // exponent n
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tA = (s = 'a') => cl(BLU, s);
export const tBb = (s = 'b') => cl(PINK, s);
export const tM = (s = 'm') => cl(VIO, s);
export const tN = (s = 'n') => cl(AMB, s);
export const tG = (s: string) => cl(C.green, s);
export const tR = (s: string) => cl(C.red, s);

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const win = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));

/** Tex that fades up at `start` (and out at `out`). `x` is the left edge, or the centre with `center`; `y` the top, or the centre with `mid`. */
export const Tx: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: boolean; mid?: boolean; bg?: boolean; o?: number }> = ({
  x, y, tex, start, size = 56, color = C.ink, out, center, mid, bg, o = 1,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)) * o;
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${mid ? '-50%' : '0'})`, whiteSpace: 'nowrap' }}>
      <div style={{ ...s, opacity: op, ...(bg && { background: C.card, borderRadius: 22, padding: '8px 28px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }) }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

/** Plain text that fades up. */
export const Say: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string; weight?: number; center?: boolean; mid?: boolean; children: React.ReactNode }> = ({
  x, y, start, out, size = 44, color = C.ink, weight = 800, center, mid, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${mid ? '-50%' : '0'})`, whiteSpace: 'nowrap' }}>
      <div style={{ ...s, opacity: op, fontSize: size, fontWeight: weight, color }}>{children}</div>
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 40, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap' }}>
      <div style={{ ...s, opacity: op, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900 }}>{children}</div>
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; size?: number }> = ({ x, y, ok, start, out, size = 54 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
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

// ---------- tiles ----------
const TINT: Record<string, string> = { a: 'rgba(60,131,246,0.18)', '2': 'rgba(60,131,246,0.18)', b: 'rgba(214,69,140,0.16)' };
const EDGE: Record<string, string> = { a: BLU, '2': BLU, b: PINK };

/** An 80 px tile (corner 12). `s` = pop scale 0..1, `hl` = 0..1 moving (brighter tint + shadow), `times` = opacity of the × in the gap to its right. */
export const Tile: React.FC<{ x: number; y: number; kind?: 'a' | 'b' | '2'; s?: number; op?: number; hl?: number; times?: number; size?: number; gap?: number; ring?: string; num?: number }> = ({
  x, y, kind = 'a', s = 1, op = 1, hl = 0, times = 0, size = 80, gap = 35, ring, num,
}) => {
  if (s <= 0 || op <= 0) return null;
  const k = size / 80;
  const col = EDGE[kind];
  return (
    <>
      <div
        style={{
          position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box',
          borderRadius: 12 * k, border: `${3}px solid ${ring ?? col}`,
          background: hl > 0 ? `color-mix(in srgb, ${TINT[kind]} ${100 - 30 * hl}%, ${col} ${30 * hl}%)` : TINT[kind],
          boxShadow: hl > 0 ? `0 ${10 * hl}px ${22 * hl}px rgba(30,40,80,${0.2 * hl})` : undefined,
          transform: `scale(${Math.min(1.12, s) * (1 + 0.06 * hl)})`, opacity: op * Math.min(1, s * 2),
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        {num ? <span style={{ fontSize: size * 0.62, fontWeight: 900, color: ring ?? C.ink }}>{num}</span> : kind === '2' ? <span style={{ fontSize: size * 0.7, fontWeight: 900, color: C.ink }}>2</span> : <Tex tex={kind} size={size * 0.7} color={col} />}
      </div>
      {times > 0 && (
        <div style={{ position: 'absolute', left: x + size + gap / 2 - 18, top: y, width: 36, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 * Math.max(0.7, k), fontWeight: 800, color: C.ink, opacity: times * op }}>×</div>
      )}
    </>
  );
};

/** Curly brace from x1 to x2; `dir` = side the label sits on ('down' = brace under tiles, label below). y = the edge nearest the tiles. */
export const Brace: React.FC<{ x1: number; x2: number; y: number; dir: 'down' | 'up'; color: string; label?: string; o?: number; size?: number; labelSize?: number }> = ({ x1, x2, y, dir, color, label, o = 1, labelSize = 52 }) => {
  if (o <= 0.001) return null;
  const s = dir === 'down' ? 1 : -1;
  const xm = (x1 + x2) / 2;
  const r = 16;
  const d = `M ${x1} ${y} Q ${x1} ${y + s * r} ${x1 + r} ${y + s * r} L ${xm - r} ${y + s * r} Q ${xm} ${y + s * r} ${xm} ${y + s * (r + 14)} Q ${xm} ${y + s * r} ${xm + r} ${y + s * r} L ${x2 - r} ${y + s * r} Q ${x2} ${y + s * r} ${x2} ${y}`;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: o }} width={1920} height={1080}>
        <path d={d} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label && (
        <div style={{ position: 'absolute', left: xm, top: y + s * (r + 14 + labelSize * 0.62), transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap' }}>
          <Tex tex={label} size={labelSize} color={color} />
        </div>
      )}
    </>
  );
};

export const tilePop = (f: number, start: number, fps = 30) => pop(f, start, fps);
export const useFps = () => useVideoConfig().fps;

/** Chips (A..E) with grey / green states and optional tags below. Text is KaTeX or plain. */
export type CS = { show: number; right?: number; dim?: number; tag?: React.ReactNode; tagShow?: number };
export const Ch: React.FC<{ x: number; y: number; items: React.ReactNode[]; st: CS[]; size?: number; gap?: number; vertical?: boolean }> = ({ x, y, items, st, size = 56, gap = 24 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'flex-start' }}>
    {items.map((it, i) => {
      const c = st[i];
      const right = c.right ?? 0;
      const dim = c.dim ?? 0;
      const bg = right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card;
      const fg = right > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
      return (
        <div key={i} style={{ position: 'relative', opacity: c.show, transform: `translateY(${(1 - c.show) * 20}px)`, background: bg, color: fg, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', flexShrink: 0 }}>
          <span style={{ opacity: 0.6, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          {typeof it === 'string' ? <Tex tex={it} size={size} color={fg} /> : it}
          {c.tag && (
            <div style={{ position: 'absolute', left: -40, right: -40, top: '100%', marginTop: 6, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: c.tagShow ?? 1 }}>{c.tag}</div>
          )}
        </div>
      );
    })}
  </div>
);
