import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-12-units-digits';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per quantity, the whole video.
export const VIO = C.violet; // base
export const AMB = C.amber; // exponent
export const BLU = C.blue; // remainder, divisor
export const GRN = C.primary; // units digit, cycle spots
export const GRY = C.muted; // the rest (tens and up)
export const RED = C.red;
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tB = (s = 'a') => cl('#7b61ff', s);
export const tE = (s = 'n') => cl('#f59f0a', s);
export const tR = (s = 'r') => cl('#3c83f6', s);
export const tG = (s: string) => cl('#0cc281', s);
export const tY = (s: string) => cl('#8a91a0', s);
export const tX = (s: string) => cl('#ef4343', s);

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
/** 1 from `a`, back to 0 by `b` (fade windows). */
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const Tick: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={20} layout="none">
    <Audio src={TICK} volume={volume} />
  </Sequence>
);
export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- panel helpers (HTML over the stage) ----------
export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 940, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const op = (s.opacity as number) * o;
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 50, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.2, ...s, opacity: op }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; outline?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 42, outline, center, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const op = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        background: outline ? '#fff' : color,
        color: outline ? color : '#fff',
        border: outline ? `5px solid ${color}` : undefined,
        borderRadius: 999,
        padding: outline ? '5px 26px' : '10px 30px',
        fontSize: size,
        fontWeight: 900,
        whiteSpace: 'nowrap',
        opacity: op,
        transform: `${center ? 'translate(-50%, -50%) ' : ''}scale(${0.7 + 0.3 * Math.min(1.1, p)})`,
      }}
    >
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number }> = ({ x, y, ok, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Big green answer circle that pops at `start` (chime goes separately at the END of the line). */
export const Ans: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 180 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {value}
    </div>
  );
};

// ---------- fixed-width formula rows: every token has a known x, so things can fly to / from it ----------
export type FT = { tex: string; n?: number; w?: number; color?: string; box?: string; show?: number; strike?: number; sz?: number; dy?: number; bg?: string };
/** Left x of token i (px), for a row at x with font `size`. Digits are 0.5 em wide in KaTeX_Main, and .katex scales the font by 1.21. */
export const tw = (t: FT, size: number) => t.w ?? (t.n ?? 1) * 0.605 * size;
export const fx = (x: number, size: number, toks: FT[], i: number) => toks.slice(0, i).reduce((a, t) => a + tw(t, size), x);
export const fcx = (x: number, size: number, toks: FT[], i: number) => fx(x, size, toks, i) + tw(toks[i], size) / 2;
export const FRow: React.FC<{ x: number; y: number; toks: FT[]; size?: number; out?: number; o?: number }> = ({ x, y, toks, size = 64, out, o = 1 }) => {
  const f = useCurrentFrame();
  void f;
  const fo = (out === undefined ? 1 : 1 - ease(f, out, 10)) * o;
  if (fo <= 0) return null;
  const h = size * 1.35;
  let cx = x;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, height: h, opacity: fo }}>
      {toks.map((t, i) => {
        const w = tw(t, size);
        const left = cx;
        cx += w;
        const sh = t.show === undefined ? 1 : t.show;
        const st = t.strike ?? 0;
        if (sh <= 0.01) return null;
        return (
          <div key={i} style={{ position: 'absolute', left, top: 0, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: sh * (1 - 0.6 * st), transform: `translateY(${(1 - sh) * 18 + (t.dy ?? 0)}px)` }}>
            {t.box && <div style={{ position: 'absolute', left: -2, right: -2, top: h * 0.1, bottom: h * 0.1, border: `${Math.max(4, size / 14)}px solid ${t.box}`, borderRadius: size / 6, background: t.bg ?? 'rgba(255,255,255,0.7)' }} />}
            <div style={{ position: 'relative' }}>
              <Tex tex={t.tex} size={size * (t.sz ?? 1)} color={t.color ?? C.ink} />
            </div>
            {st > 0 && <div style={{ position: 'absolute', left: 0, top: '50%', height: 7, width: `${st * 100}%`, background: C.red, borderRadius: 4 }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the cycle ring (Figure C) and day wheel (Figure D): SVG groups, use inside <Stage> ----------
export type Hop = { t: number; spot: number };
const lastHop = (f: number, hops: Hop[]) => {
  let h: Hop | undefined;
  for (const x of hops) if (f >= x.t) h = x;
  return h;
};
export const ringPos = (cx: number, cy: number, R: number, n: number, i: number): [number, number] => [cx + R * Math.sin((i * 2 * Math.PI) / n), cy - R * Math.cos((i * 2 * Math.PI) / n)];

const arrowPath = (cx: number, cy: number, R: number, a0: number, a1: number, head: number) => {
  const P = (a: number): [number, number] => [cx + R * Math.sin(a), cy - R * Math.cos(a)];
  const s = P(a0);
  const e = P(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  // tangent at the end (clockwise on screen): (cos a, sin a)
  const tx = Math.cos(a1);
  const ty = Math.sin(a1);
  const nx = -ty;
  const ny = tx;
  const b1 = [e[0] - tx * head + nx * head * 0.6, e[1] - ty * head + ny * head * 0.6];
  const b2 = [e[0] - tx * head - nx * head * 0.6, e[1] - ty * head - ny * head * 0.6];
  return { d: `M ${s[0]} ${s[1]} A ${R} ${R} 0 ${large} 1 ${e[0]} ${e[1]}`, head: `M ${b1[0]} ${b1[1]} L ${e[0]} ${e[1]} L ${b2[0]} ${b2[1]}` };
};

export type RingTag = { text: string; o: number; red?: boolean };
export const Ring: React.FC<{
  cx: number;
  cy: number;
  k?: number; // scale
  n?: number; // spots
  digits: (string | number)[];
  show?: number[]; // per spot, 0..1 (scale pop of the digit)
  color?: string; // digit + outline colour
  lab?: number; // ordinal labels opacity
  tags?: RingTag[];
  arr?: number; // arrows opacity
  glow?: number[]; // per arrow 0..1
  hops?: Hop[]; // pointer position over time
  ghost?: { spot: number; o: number }; // red wrong pointer
  big?: { spot: number; t: number }; // spot pops big
  o?: number; // overall opacity
  spotR?: number;
  fontScale?: number;
  flash?: number; // 0..1 all spots flash
  center?: React.ReactNode;
}> = ({ cx, cy, k = 1, n = 4, digits, show, color = C.primary, lab = 0, tags, arr = 1, glow, hops, ghost, big, o = 1, spotR = 75, fontScale = 1.07, flash = 0 }) => {
  const f = useCurrentFrame();
  const R = 210 * k;
  const r = spotR * k;
  const ords = ['1st', '2nd', '3rd', '4th'];
  const hop = hops ? lastHop(f, hops) : undefined;
  const d = (10 * k + r) / R;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const a0 = (i * 2 * Math.PI) / n + d;
        const a1 = ((i + 1) * 2 * Math.PI) / n - d;
        const g = glow?.[i] ?? 0;
        const p = arrowPath(cx, cy, R, a0, a1, 16 * k);
        const col = g > 0.02 ? color : '#b8bfcc';
        const w = (5 + 6 * g) * k;
        return (
          <g key={i} opacity={arr} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={p.d} />
            <path d={p.head} />
          </g>
        );
      })}
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = ringPos(cx, cy, R, n, i);
        const s = show ? show[i] : 1;
        const bg = big && big.spot === i ? pop(f, big.t) : 0;
        const spotScale = big && big.spot === i && f >= big.t ? 1 + 0.3 * bg : 1;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${spotScale})`}>
            <circle r={r} fill={flash > 0 ? `rgba(12,194,129,${0.25 * flash})` : '#fff'} stroke={color} strokeWidth={4 * k} />
            {flash > 0 && <circle r={r} fill="none" stroke={color} strokeWidth={4 * k} opacity={1} />}
            {s > 0.01 && (
              <text y={0} fontSize={r * fontScale} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} transform={`scale(${Math.min(1.25, s)})`} opacity={Math.min(1, s * 1.5)}>
                {digits[i]}
              </text>
            )}
          </g>
        );
      })}
      {lab > 0 &&
        Array.from({ length: n }, (_, i) => {
          const [x, y] = ringPos(cx, cy, R, n, i);
          const fs = Math.max(34, 40 * k);
          const pos = [
            { x, y: y - r - fs * 1.0, a: 'middle' as const },
            { x: x + r + 30 * k, y, a: 'start' as const },
            { x, y: y + r + fs * 1.0 + 10, a: 'middle' as const },
            { x: x - r - 30 * k, y, a: 'end' as const },
          ][n === 4 ? i : i === 0 ? 0 : 2];
          return (
            <text key={i} x={pos.x} y={pos.y} fontSize={fs} fontWeight={800} fill={C.muted} textAnchor={pos.a} dominantBaseline="central" fontFamily={NUNITO} opacity={lab}>
              {ords[i]}
            </text>
          );
        })}
      {tags?.map((t, i) => {
        if (t.o <= 0.01) return null;
        const [x, y] = ringPos(cx, cy, R, n, i);
        const fs = Math.max(34, 40 * k);
        const w = t.text.length * fs * 0.55 + 30;
        const h = fs * 1.3;
        const lbl = Math.max(34, 40 * k) * 1.0;
        const cxT = [x - 130 * k, x + r + 30 * k + w / 2, x + 130 * k, x - r - 30 * k - w / 2][i];
        const cyT = [y - r - lbl, y + fs * 1.35, y + r + lbl + 10, y + fs * 1.35][i];
        return (
          <g key={i} opacity={t.o} transform={`translate(${cxT} ${cyT}) scale(${0.8 + 0.2 * t.o})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={t.red ? '#fff' : C.blue} stroke={t.red ? C.red : 'none'} strokeWidth={5} />
            <text fontSize={fs} fontWeight={900} fill={t.red ? C.red : '#fff'} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>
              {t.text}
            </text>
          </g>
        );
      })}
      {ghost && ghost.o > 0.01 && (() => {
        const [x, y] = ringPos(cx, cy, R, n, ghost.spot);
        return (
          <g opacity={ghost.o}>
            <circle cx={x} cy={y} r={r + 14 * k} fill="none" stroke={C.red} strokeWidth={10 * k} strokeDasharray={`${14 * k} ${10 * k}`} />
            <g stroke={C.red} strokeWidth={12 * k} strokeLinecap="round">
              <line x1={x - 26 * k} y1={y - 26 * k} x2={x + 26 * k} y2={y + 26 * k} />
              <line x1={x + 26 * k} y1={y - 26 * k} x2={x - 26 * k} y2={y + 26 * k} />
            </g>
          </g>
        );
      })()}
      {hop && (() => {
        const [x, y] = ringPos(cx, cy, R, n, hop.spot);
        const s = 0.82 + 0.18 * Math.min(1.15, pop(f, hop.t));
        return <circle cx={x} cy={y} r={(r + 14 * k) * s} fill="rgba(12,194,129,0.12)" stroke={color} strokeWidth={11 * k} />;
      })()}
    </g>
  );
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const wheelPos = (cx: number, cy: number, R: number, i: number): [number, number] => ringPos(cx, cy, R, 7, i);
export const Wheel: React.FC<{
  cx: number;
  cy: number;
  k?: number;
  hops?: Hop[];
  glow?: number[]; // per arrow i -> i+1
  done?: number; // Wed chip turned green (0..1)
  today?: number; // "today" tag opacity
  o?: number;
}> = ({ cx, cy, k = 1, hops, glow, done = 0, today = 1, o = 1 }) => {
  const f = useCurrentFrame();
  const R = 270 * k;
  const cw = 150 * k;
  const ch = 70 * k;
  const hop = hops ? lastHop(f, hops) : undefined;
  const inside = (p: [number, number], q: [number, number]) => Math.abs(p[0] - q[0]) < cw / 2 + 8 * k && Math.abs(p[1] - q[1]) < ch / 2 + 8 * k;
  return (
    <g opacity={o}>
      {DAYS.map((_, i) => {
        const a0 = (i * 2 * Math.PI) / 7;
        const a1 = ((i + 1) * 2 * Math.PI) / 7;
        const c0 = wheelPos(cx, cy, R, i);
        const c1 = wheelPos(cx, cy, R, (i + 1) % 7);
        let s = a0;
        let e = a1;
        const P = (a: number): [number, number] => [cx + R * Math.sin(a), cy - R * Math.cos(a)];
        while (s < a1 && inside(P(s), c0)) s += 0.01;
        while (e > a0 && inside(P(e), c1)) e -= 0.01;
        const g = glow?.[i] ?? 0;
        if (e - s < 0.05) return null;
        const p = arrowPath(cx, cy, R, s, e, 15 * k);
        return (
          <g key={i} stroke={g > 0.02 ? C.primary : '#b8bfcc'} strokeWidth={(5 + 7 * g) * k} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={p.d} />
            <path d={p.head} />
          </g>
        );
      })}
      {DAYS.map((d, i) => {
        const [x, y] = wheelPos(cx, cy, R, i);
        const green = i === 2 ? done : 0;
        return (
          <g key={d}>
            <rect x={x - cw / 2} y={y - ch / 2} width={cw} height={ch} rx={ch / 2} fill={green > 0.5 ? C.primary : '#fff'} stroke={i === 0 ? C.violet : C.line} strokeWidth={i === 0 ? 6 * k : 3 * k} />
            <text x={x} y={y} fontSize={Math.max(14, 48 * k)} fontWeight={900} fill={green > 0.5 ? '#fff' : i === 0 ? C.violet : C.ink} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>
              {d}
            </text>
          </g>
        );
      })}
      {today > 0.01 && (() => {
        const [x, y] = wheelPos(cx, cy, R, 0);
        return (
          <text x={x + cw / 2 + 18 * k} y={y} fontSize={Math.max(14, 40 * k)} fontWeight={800} fill={C.violet} dominantBaseline="central" fontFamily={NUNITO} opacity={today}>
            today
          </text>
        );
      })()}
      {hop && (() => {
        const [x, y] = wheelPos(cx, cy, R, hop.spot);
        const s = 0.9 + 0.1 * Math.min(1.15, pop(f, hop.t));
        return <rect x={x - (cw / 2 + 11 * k) * s} y={y - (ch / 2 + 11 * k) * s} width={(cw + 22 * k) * s} height={(ch + 22 * k) * s} rx={(ch / 2 + 11 * k) * s} fill="none" stroke={C.primary} strokeWidth={10 * k} />;
      })()}
    </g>
  );
};

/** Centered chip in HTML space (centre x, y). */
export const Chip: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; outline?: boolean; children: React.ReactNode }> = ({ x, y, ...p }) => <Tag x={x} y={y} center {...p} />;

/** Choice chips A–E with per-chip right / wrong / dim states and tags that can fade out. */
export type ChipState = { label: string; start: number; wrong?: number; right?: number; dim?: number };
export const Chips: React.FC<{ x: number; y: number; items: ChipState[]; out?: number; tags?: Record<number, { text: string; start: number; out?: number; dy?: number; dx?: number; color?: string }> }> = ({ x, y, items, out, tags }) => {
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
        const tg = tags?.[i];
        const to = tg ? ease(f, tg.start, 8) * (tg.out === undefined ? 1 : 1 - ease(f, tg.out, 8)) : 0;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${right > 0 ? 1 + 0.1 * Math.sin(Math.min(1, right) * Math.PI) : 1})` }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c.label}
            {tg && (
              <div style={{ position: 'absolute', left: `calc(50% + ${tg.dx ?? 0}px)`, transform: 'translateX(-50%)', top: 82 + (tg.dy ?? 0), textAlign: 'center', fontSize: 38, fontWeight: 800, color: tg.color ?? C.muted, whiteSpace: 'nowrap', opacity: to }}>
                {tg.text}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Flying digit: moves from a to b between frames t0..t0+d, then disappears (or stays). */
export const Fly: React.FC<{ from: [number, number]; to: [number, number]; t0: number; d?: number; text: string; color?: string; size?: number; stay?: boolean; lift?: number }> = ({ from, to, t0, d = 22, text, color = C.primary, size = 80, stay, lift = 0 }) => {
  const f = useCurrentFrame();
  if (f < t0 || (!stay && f > t0 + d + 4)) return null;
  const p = ease(f, t0, d);
  const x = from[0] + (to[0] - from[0]) * p;
  const y = from[1] + (to[1] - from[1]) * p - lift * Math.sin(p * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x - size, top: y - size, width: size * 2, height: size * 2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, fontFamily: NUNITO, opacity: stay ? 1 : 1 - 0.3 * ease(f, t0 + d - 4, 6), textShadow: '0 4px 14px rgba(12,194,129,0.4)' }}>
      {text}
    </div>
  );
};
