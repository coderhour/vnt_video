import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-19-coin-problems';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per quantity, the whole video.
export const BLU = C.blue; // a
export const VIO = C.violet; // b, openers
export const AMB = C.amber; // gaps
export const GRN = C.primary; // made
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tA = (s = 'a') => cl('#3c83f6', s);
export const tB = (s = 'b') => cl('#7b61ff', s);
export const tG = (s: string) => cl('#f59f0a', s);
export const tR = (s: string) => cl('#ef4343', s);
export const tK = (s: string) => cl('#0cc281', s);
export const AMB_SOFT = 'rgba(245,159,10,0.18)';

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const clean = (s: string) => s.replace(/<[^>]*>/g, '').toLowerCase();
/** Frame (scene-relative) where `phrase` starts (end: ends; last: last occurrence) inside line i. */
export const cue = (scene: Scene, i: number, phrase: string, o: { end?: boolean; last?: boolean; shift?: number; from?: number } = {}) => {
  const l = scene.lines[i];
  if (!l) return 1e6;
  const t = clean(l.text);
  phrase = phrase.toLowerCase();
  const k = o.last ? t.lastIndexOf(phrase) : t.indexOf(phrase, o.from ?? 0);
  if (k < 0) throw new Error(`cue: "${phrase}" not in "${t}"`);
  const p = (k + (o.end ? phrase.length : 0)) / t.length;
  return l.from + Math.round(l.frames * p) + (o.shift ?? 0);
};
/** Successive cues for several phrases in order inside line i (each searched after the previous). */
export const seq = (scene: Scene, i: number, phrases: string[], o: { end?: boolean; from?: string } = {}) => {
  const t = clean(scene.lines[i].text);
  let from = o.from ? t.indexOf(o.from.toLowerCase()) : 0;
  return phrases.map((p) => {
    p = p.toLowerCase();
    const k = t.indexOf(p, from);
    if (k < 0) throw new Error(`seq: "${p}" not in "${t}"`);
    from = k + p.length;
    return cue(scene, i, p, { end: o.end, from: k });
  });
};

export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const bump = (f: number, a: number, d = 14) => (f >= a && f < a + d ? Math.sin(((f - a) / d) * Math.PI) : 0);

const vis = (f: number, start: number, out?: number) => {
  const s = fadeUp(f, start);
  return { s, op: (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)) };
};

type Anchor = 'c' | 'l';
const place = (x: number, anchor: Anchor, tr: unknown) => ({ left: x, transform: `${anchor === 'c' ? 'translateX(-50%) ' : ''}${tr ?? ''}` });

/** Maths built part by part: part k shows from starts[k]; later parts are phantoms, so nothing moves. */
export const Built: React.FC<{ x: number; y: number; anchor?: Anchor; parts: string[]; starts: number[]; out?: number; size?: number; card?: boolean; ring?: string; color?: string }> = ({ x, y, anchor = 'c', parts, starts, out, size = 64, card, ring, color = C.ink }) => {
  const f = useCurrentFrame();
  const { s, op } = vis(f, Math.min(...starts), out);
  if (op <= 0) return null;
  const k = starts.filter((t) => f >= t).length;
  const tex = parts.map((p, i) => (i < k ? p : `\\phantom{${p}}`)).join('\\;');
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', opacity: op, ...place(x, anchor, s.transform) }}>
      <div style={card ? { background: C.card, borderRadius: 30, padding: '10px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', border: ring ? `5px solid ${ring}` : undefined } : undefined}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

export const Eq: React.FC<{ x: number; y: number; anchor?: Anchor; tex: string; start: number; out?: number; size?: number; card?: boolean; ring?: string; color?: string }> = ({ x, y, anchor = 'c', tex, start, out, size = 64, card, ring, color }) => (
  <Built x={x} y={y} anchor={anchor} parts={[tex]} starts={[start]} out={out} size={size} card={card} ring={ring} color={color} />
);

export const Tag: React.FC<{ x: number; y: number; anchor?: Anchor; start: number; out?: number; color: string; size?: number; light?: boolean; children: React.ReactNode }> = ({ x, y, anchor = 'l', start, out, color, size = 40, light, children }) => {
  const f = useCurrentFrame();
  const { s, op } = vis(f, start, out);
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', top: y, opacity: op, background: light ? C.card : color, color: light ? color : '#fff', border: light ? `4px solid ${color}` : undefined, borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...place(x, anchor, s.transform) }}>
      {children}
    </div>
  );
};

export const Txt: React.FC<{ x: number; y: number; anchor?: Anchor; start: number; out?: number; color?: string; size?: number; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, anchor = 'l', start, out, color = C.ink, size = 46, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  const { s, op } = vis(f, start, out);
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', top: y, width: w, textAlign: anchor === 'c' ? 'center' : 'left', fontSize: size, fontWeight: weight, color, lineHeight: 1.2, opacity: op, whiteSpace: w ? 'normal' : 'nowrap', ...place(x, anchor, s.transform) }}>
      {children}
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; anchor?: Anchor; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, anchor = 'l', start, out, color, size = 52, children }) => {
  const f = useCurrentFrame();
  const { s, op } = vis(f, start, out);
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', top: y, opacity: op, background: C.card, border: `5px solid ${color}`, color, borderRadius: 24, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...place(x, anchor, s.transform) }}>
      {children}
    </div>
  );
};

/** Green answer chip that pops at `start`. */
export const Ans: React.FC<{ x: number; y: number; start: number; chime?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, chime, size = 96, children }) => {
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

/** Round coin / stamp-like token centred at (x, y). */
export const Coin: React.FC<{ x: number; y: number; r?: number; color: string; label: React.ReactNode; start?: number; out?: number; size?: number; hollow?: boolean }> = ({ x, y, r = 56, color, label, start = 0, out, size, hollow }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: hollow ? C.card : color, border: hollow ? `7px solid ${color}` : `5px solid rgba(255,255,255,0.55)`, boxShadow: `0 6px 18px rgba(30,40,80,0.18)`, color: hollow ? color : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size ?? r * 0.9, fontWeight: 900, transform: `scale(${p})`, whiteSpace: 'nowrap', zIndex: 7 }}>
      {label}
    </div>
  );
};

/** Postage-stamp icon (perforated edge) centred at (x, y). */
export const Stamp: React.FC<{ x: number; y: number; color: string; label: string; start?: number; out?: number }> = ({ x, y, color, label, start = 0, out }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - 70, top: y - 75, width: 140, height: 150, background: color, border: '9px dotted #fff', outline: `5px solid ${color}`, outlineOffset: -2, borderRadius: 10, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 8px 22px rgba(30,40,80,0.18)' }}>
      {label}
    </div>
  );
};

/** Egg carton icon centred at (x, y). */
export const Carton: React.FC<{ x: number; y: number; color: string; label: string; start?: number; out?: number }> = ({ x, y, color, label, start = 0, out }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 70, width: 220, height: 140, borderRadius: 26, background: `${color}22`, border: `6px solid ${color}`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 6px 18px rgba(30,40,80,0.1)' }}>
      {label}
    </div>
  );
};

export const CheckBadge: React.FC<{ x: number; y: number; start: number; r?: number; color?: string }> = ({ x, y, start, r = 22, color = C.primary }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <svg width={2 * r} height={2 * r} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - r, top: y - r, transform: `scale(${p})` }}>
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export type CellP = {
  x: number; y: number; w: number; h: number; n: number | string; size?: number;
  show?: number; g?: number; a?: number; open?: number; big?: number; pulses?: number[]; ghost?: number;
  grey?: boolean; slash?: number; dy?: number; ring?: [number, number, string]; qtag?: [number, number]; out?: number;
};
/** A grid cell: neutral card, turns green (made) or amber (gap) at g / a; violet opener ring, thick amber ring. */
export const Cell: React.FC<CellP> = ({ x, y, w, h, n, size = 52, show, g, a, open, big, pulses = [], grey, slash, dy = 0, ring, qtag, out }) => {
  const f = useCurrentFrame();
  const sh = (show === undefined ? 1 : pop(f, show)) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (sh <= 0.01) return null;
  const gp = g === undefined ? 0 : ease(f, g, 8);
  const ap = a === undefined ? 0 : ease(f, a, 8);
  const pu = pulses.reduce((s, p) => s + bump(f, p, 14), 0);
  const q = qtag ? win(f, qtag[0], qtag[1]) : 0;
  const base = grey ? '#e6e8ee' : C.card;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, width: w, height: h, transform: `scale(${sh * (1 + 0.14 * pu)})`, zIndex: pu > 0 || big !== undefined ? 3 : 1 }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: base, border: `2px solid ${C.line}`, boxShadow: '0 3px 10px rgba(30,40,80,0.05)' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: C.primarySoft, border: `3px solid ${C.primary}`, opacity: gp * (ap > gp ? 0 : 1) }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: AMB_SOFT, border: `3px solid ${AMB}`, opacity: ap }} />
      {q > 0 && <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: AMB_SOFT, border: `3px solid ${AMB}`, opacity: q * (0.5 + 0.5 * Math.sin(f * 0.4)) }} />}
      {open !== undefined && <div style={{ position: 'absolute', inset: -7, borderRadius: 20, border: `5px solid ${VIO}`, opacity: ease(f, open, 8) }} />}
      {ring && <div style={{ position: 'absolute', inset: -8, borderRadius: 21, border: `6px solid ${ring[2]}`, opacity: win(f, ring[0], ring[1]) }} />}
      {big !== undefined && <div style={{ position: 'absolute', inset: -10, borderRadius: 22, border: `7px solid ${AMB}`, opacity: ease(f, big, 8) }} />}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800, color: grey ? C.muted : C.ink }}>{n}</div>
      {slash !== undefined && (
        <svg width={w} height={h} style={{ position: 'absolute', inset: 0, opacity: ease(f, slash, 8) }}>
          <line x1={w * 0.18} y1={h * 0.82} x2={w * 0.82} y2={h * 0.18} stroke={C.red} strokeWidth={7} strokeLinecap="round" />
        </svg>
      )}
      {q > 0 && (
        <div style={{ position: 'absolute', right: -14, top: -22, width: 44, height: 44, borderRadius: 22, background: AMB, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q }}>?</div>
      )}
    </div>
  );
};

/** Column header ("rem 2"), optionally lit and with a ✓ badge. */
export const Head: React.FC<{ cx: number; y: number; label: string; start: number; glow?: [number, number]; check?: number; size?: number }> = ({ cx, y, label, start, glow, check, size = 32 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const gl = glow ? win(f, glow[0], glow[1]) : 0;
  const ck = check === undefined ? 0 : ease(f, check, 8);
  return (
    <div style={{ position: 'absolute', left: cx - 69, width: 138, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, opacity: o, fontSize: size, fontWeight: 800, color: ck > 0.5 ? C.primary : gl > 0.1 ? VIO : C.muted, transform: `scale(${1 + 0.12 * gl})` }}>
      {label}
      {ck > 0 && (
        <svg width={28} height={28} viewBox="0 0 54 54" style={{ opacity: ck }}>
          <circle cx={27} cy={27} r={27} fill={C.primary} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

export type P = [number, number];
const qb = (a: P, c: P, b: P, t: number): P => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];

/** SVG arc a→b (draws on over `dur` frames from `start`) with arrowhead and an optional coin riding it. `bend` offsets the control point. */
export const Arc: React.FC<{ a: P; b: P; bend: P; start: number; dur?: number; color: string; coin?: string; out?: number; w?: number; cr?: number }> = ({ a, b, bend, start, dur = 35, color, coin, out, w = 7, cr = 28 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const o = out === undefined ? 1 : 1 - ease(f, out, 8);
  if (p <= 0 || o <= 0) return null;
  const c: P = [(a[0] + b[0]) / 2 + bend[0], (a[1] + b[1]) / 2 + bend[1]];
  const d = `M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`;
  const e = qb(a, c, b, 0.97);
  const ang = Math.atan2(b[1] - e[1], b[0] - e[0]);
  const hd = (s: number) => `${b[0] - 26 * Math.cos(ang + s)} ${b[1] - 26 * Math.sin(ang + s)}`;
  const cp = qb(a, c, b, p);
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} />
      {p > 0.95 && <path d={`M ${hd(0.5)} L ${b[0]} ${b[1]} L ${hd(-0.5)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
      {coin && p < 0.999 && (
        <g transform={`translate(${cp[0]} ${cp[1]})`}>
          <circle r={cr} fill={color} stroke="#fff" strokeWidth={4} />
          <text textAnchor="middle" dominantBaseline="central" fontSize={cr * 0.9} fontWeight={900} fill="#fff" fontFamily="Nunito, sans-serif">{coin}</text>
        </g>
      )}
    </g>
  );
};

/** Straight arrow a→b with draw-on and optional riding coin. */
export const Lin: React.FC<{ a: P; b: P; start: number; dur?: number; color: string; coin?: string; out?: number; w?: number; cr?: number }> = ({ a, b, start, dur = 12, color, coin, out, w = 6, cr }) => (
  <Arc a={a} b={b} bend={[0, 0]} start={start} dur={dur} color={color} coin={coin} out={out} w={w} cr={cr} />
);

/** The 35-cell Figure G geometry. */
export const GX = (c: number) => 110 + 138 * c;
export const GY = (r: number) => 170 + 98 * r;
export const gc = (n: number): P => [GX(n % 5) + 64, GY(Math.floor(n / 5)) + 44]; // cell centre
export const GAPS = [1, 6, 11, 16, 2, 3, 8, 13, 18, 23, 4, 9];
export const OPENERS: Record<number, number> = { 0: 0, 7: 2, 14: 4, 21: 1, 28: 3 };
export const finalState = (n: number): 'g' | 'a' => (GAPS.includes(n) ? 'a' : 'g');

/** Static, fully coloured Figure G (thumbnail, mini thumbnails). */
export const FigG: React.FC<{ scale?: number; ox?: number; oy?: number; rings?: boolean }> = ({ rings = true }) => (
  <>
    {Array.from({ length: 35 }, (_, n) => (
      <Cell key={n} x={GX(n % 5)} y={GY(Math.floor(n / 5))} w={128} h={88} n={n} g={finalState(n) === "g" ? -100 : undefined} a={finalState(n) === "a" ? -100 : undefined} open={rings && [7, 14, 21, 28].includes(n) ? -100 : undefined} big={n === 23 ? -100 : undefined} />
    ))}
  </>
);
