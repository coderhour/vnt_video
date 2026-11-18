import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-12-number-bases-zh';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const CLICK = staticFile('brand/sfx/fs-528561.mp3');

// One colour per quantity, the whole video.
export const VIO = C.violet; // base b and every base subscript
export const AMB = C.amber; // digits
export const BLU = C.blue; // place values
export const GRN = C.primary; // base-ten value / total
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tB = (s = 'b') => cl('#7b61ff', s); // base
export const tD = (s = 'd') => cl('#f59f0a', s); // digit
export const tP = (s: string) => cl('#3c83f6', s); // place value
export const tV = (s: string) => cl('#0cc281', s); // base-ten value
export const tR = (s: string) => cl('#ef4343', s);
/** A base-b numeral with its violet subscript: `1011_2`. */
export const num = (digits: string, b: number | string) => `${digits}_{${tB(String(b))}}`;
export const FORM = `(${tD('d_k')} \\ldots ${tD('d_1')}${tD('d_0')})_{${tB()}} = ${tD('d_k')}\\,${tP('b^k')} + \\cdots + ${tD('d_1')}\\,${tP('b')} + ${tD('d_0')}`;

export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
export const F = (f: number, a: number, d = 12) => ease(f, a, d);

export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; bg?: boolean; center?: boolean; w?: number }> = ({ y, tex, start, x = 940, size = 56, color = C.ink, out, bg, center, w = 1920 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const op = (s.opacity as number) * o;
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, width: center ? w : undefined, display: center ? 'flex' : undefined, justifyContent: center ? 'center' : undefined, top: y, whiteSpace: 'nowrap' }}>
      <div style={{ ...s, opacity: op, ...(bg && { background: C.card, borderRadius: 22, padding: '8px 28px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }) }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 50, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...s, opacity: op }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color, size = 42, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: op }}>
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

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const Click: React.FC<{ at: number; v?: number }> = ({ at, v = 0.12 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={20} layout="none">
    <Audio src={CLICK} volume={v} />
  </Sequence>
);

/** Round pop badge (chips of results). */
export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 56, out, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (s <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', opacity: Math.min(1, s * 2) * o, boxShadow: '0 10px 28px rgba(30,40,80,0.16)' }}>
      {children}
    </div>
  );
};

/** Answer pill with the glow (green, big). */
export const Big: React.FC<{ x: number; y: number; start: number; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, size = 88, out, children }) => (
  <Chip x={x} y={y} start={start} color={C.green} size={size} out={out}>
    {children}
  </Chip>
);

// ---------------------------------------------------------------------------------------------
// Figure O: the odometer. Each wheel has a change list [[frame, digit], ...] (first entry = initial digit).
// ---------------------------------------------------------------------------------------------
export type Ch = [number, number][];
export const digitOf = (n: number, b: number, w: number) => Math.floor(n / b ** w) % b;
/** Per-wheel change lists (index 0 = ones wheel) from a count timeline [[frame, n], ...] (first entry = initial n). */
export const wheelsFrom = (b: number, count: number, ev: [number, number][]): Ch[] =>
  Array.from({ length: count }, (_, w) => {
    const out: Ch = [];
    ev.forEach(([t, n]) => {
      const d = digitOf(n, b, w);
      if (!out.length || out[out.length - 1][1] !== d) out.push([out.length ? t : -1000, d]);
    });
    return out;
  });

export const ROLL = 10;
const Wheel: React.FC<{ x: number; y: number; ch: Ch; w: number; h: number; fs: number; f: number; glow?: number }> = ({ x, y, ch, w, h, fs, f, glow = 0 }) => {
  let i = 0;
  ch.forEach(([t], k) => {
    if (f >= t) i = k;
  });
  const [t, d] = ch[i];
  const p = i > 0 ? Math.min(1, Math.max(0, (f - t) / ROLL)) : 1;
  const e = p * p * (3 - 2 * p);
  const nz = ch.some(([tt, dd]) => dd !== 0 && f >= tt);
  const col = (dd: number) => (dd === 0 && !nz ? '#b9bfcc' : AMB);
  const cell = (dd: number, dy: number) => (
    <div style={{ position: 'absolute', left: 0, top: dy, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: col(dd) }}>{dd}</div>
  );
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 28, background: '#fff', border: `6px solid ${glow > 0 ? AMB : '#2a3040'}`, boxShadow: glow > 0 ? `0 0 ${30 * glow}px rgba(245,159,10,${0.8 * glow})` : '0 8px 24px rgba(30,40,80,0.14)', overflow: 'hidden', boxSizing: 'border-box' }}>
      <div style={{ position: 'absolute', inset: -6 }}>
        {p < 1 && cell(ch[i - 1][1], -e * h)}
        {cell(d, (1 - e) * h)}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: h * 0.18, background: 'linear-gradient(rgba(30,40,80,0.10), rgba(255,255,255,0))' }} />
    </div>
  );
};

/** Three (or n) wheels, left wheel = highest place. cx = centre of the middle wheel; pitch = distance between wheels. */
export const Odo: React.FC<{ cx: number; cy: number; chs: Ch[]; w?: number; h?: number; pitch?: number; fs?: number; scale?: number; glow?: number[] }> = ({ cx, cy, chs, w = 160, h = 200, pitch = 200, fs = 130, scale = 1, glow }) => {
  const f = useCurrentFrame();
  const n = chs.length;
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: `${cx}px ${cy}px`, pointerEvents: 'none' }}>
      {chs.map((ch, k) => (
        <Wheel key={k} x={cx + ((n - 1) / 2 - k) * pitch} y={cy} ch={ch} w={w} h={h} fs={fs} f={f} glow={glow?.[k]} />
      ))}
    </div>
  );
};
/** x centre of wheel k (0 = ones). */
export const wx = (cx: number, n: number, pitch: number, k: number) => cx + ((n - 1) / 2 - k) * pitch;

/** Curved amber carry arrow from wheel (x0) to wheel (x1) over the windows; visible from t for ~30 frames. */
export const CarryArrow: React.FC<{ x0: number; x1: number; y: number; t: number; dur?: number }> = ({ x0, x1, y, t, dur = 34 }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 6) * (1 - ease(f, t + dur, 8));
  if (o <= 0) return null;
  const sy = y - 118;
  const mx = (x0 + x1) / 2;
  const cy = sy - 100;
  const ex = x1;
  const ang = Math.atan2(sy - cy, ex - mx);
  const h = (q: number) => `${ex - 30 * Math.cos(ang + q)} ${sy - 30 * Math.sin(ang + q)}`;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
      <path d={`M ${x0} ${sy} Q ${mx} ${cy} ${ex} ${sy}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${h(0.5)} L ${ex} ${sy} L ${h(-0.5)}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------
// Place-value chart.
// ---------------------------------------------------------------------------------------------
export type Col = {
  head?: string; // KaTeX for the header (blue)
  headAt?: number; // frame it appears (default 0)
  headColor?: string;
  headColor2?: string;
  tag?: string; // tiny tag above the header (e.g. 8^3)
  tagAt?: number;
  tagOut?: number;
  digit?: string; // digit shown (amber)
  digitAt?: number;
  digitColor?: string;
  prod?: string; // KaTeX under the box
  prodAt?: number;
  hl?: number; // 0..1 highlight on the header
  boxAt?: number; // frame the empty box appears (default headAt)
  slot?: boolean; // empty amber slot instead of digit
  swapAt?: number; // from this frame head2 / digit2 / prod2 replace head / digit / prod
  head2?: string;
  digit2?: string;
  prod2?: string;
};
export const BW = 160;
export const BH = 150;
export const GAP = 24;
export const PITCH = BW + GAP;

export const Chart: React.FC<{ x: number; y: number; cols: Col[]; arrows?: { at: number; out?: number; label?: string; label2?: string; swapAt?: number }[]; headSize?: number; digSize?: number; scale?: number; origin?: string; bg?: boolean; bw?: number; bh?: number; prodSize?: number; gap?: number }> = ({ x, y, cols, arrows, headSize = 50, digSize = 100, scale = 1, origin, bg, bw = BW, bh = BH, prodSize = 52, gap = GAP }) => {
  const PITCH = bw + gap;
  const BW = bw;
  const BH = bh;
  const f = useCurrentFrame();
  const n = cols.length;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${scale})`, transformOrigin: origin ?? `${x}px ${y}px`, pointerEvents: 'none' }}>
      {bg && <div style={{ position: 'absolute', left: x - 24, top: y - 86, width: n * PITCH, height: BH + 86 + 130, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />}
      {cols.map((c, i) => {
        const left = x + i * PITCH;
        const hO = ease(f, c.headAt ?? 0, 10);
        const bO = ease(f, c.boxAt ?? c.headAt ?? 0, 10);
        const dO = ease(f, c.digitAt ?? 0, 10);
        const pO = ease(f, c.prodAt ?? 0, 10);
        const tO = c.tag ? ease(f, c.tagAt ?? 0, 8) * (1 - (c.tagOut === undefined ? 0 : ease(f, c.tagOut, 8))) : 0;
        const hl = c.hl ?? 0;
        const sw = c.swapAt !== undefined && f >= c.swapAt;
        const head = sw && c.head2 !== undefined ? c.head2 : c.head;
        const digit = sw && c.digit2 !== undefined ? c.digit2 : c.digit;
        const prod = sw && c.prod2 !== undefined ? c.prod2 : c.prod;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left, top: y - 70, width: BW, height: 64, borderRadius: 18, background: hl > 0 ? `rgba(60,131,246,${0.14 + 0.3 * hl})` : 'rgba(60,131,246,0.14)', border: hl > 0 ? `4px solid ${BLU}` : '4px solid transparent', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: hO, transform: `translateY(${(1 - hO) * -16}px)`, whiteSpace: 'nowrap' }}>
              {head && <Tex tex={head} size={headSize} color={(sw ? c.headColor2 : undefined) ?? c.headColor ?? BLU} />}
            </div>
            {c.tag && (
              <div style={{ position: 'absolute', left, top: y - 140, width: BW, textAlign: 'center', opacity: tO }}>
                <Tex tex={c.tag} size={46} color={BLU} />
              </div>
            )}
            <div style={{ position: 'absolute', left, top: y, width: BW, height: BH, borderRadius: 24, background: '#fff', border: `5px solid ${c.slot && !digit ? AMB : C.line}`, borderStyle: c.slot && !digit ? 'dashed' : 'solid', boxSizing: 'border-box', boxShadow: '0 6px 18px rgba(30,40,80,0.08)', opacity: bO, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {digit !== undefined && (
                <span style={{ fontSize: digSize, fontWeight: 900, color: c.digitColor ?? AMB, opacity: dO, transform: `translateY(${(1 - dO) * -50}px)` }}>{digit}</span>
              )}
            </div>
            {prod && (
              <div style={{ position: 'absolute', left: left - 10, top: y + BH + 16, width: BW + 20, display: 'flex', justifyContent: 'center', opacity: pO, whiteSpace: 'nowrap', transform: `translateY(${(1 - pO) * 20}px)` }}>
                <Tex tex={prod} size={prodSize} />
              </div>
            )}
          </div>
        );
      })}
      {arrows?.map((a, i) => {
        // arrow i joins header i+1 (right) -> header i (left)
        const o = ease(f, a.at, 8) * (a.out === undefined ? 1 : 1 - ease(f, a.out, 8));
        if (o <= 0 || i >= n - 1) return null;
        const xr = x + (i + 1) * PITCH + BW / 2;
        const xl = x + i * PITCH + BW / 2;
        const yy = y - 96;
        return (
          <svg key={i} width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
            <path d={`M ${xr - 10} ${yy} Q ${(xr + xl) / 2} ${yy - 52} ${xl + 16} ${yy - 4}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
            <path d={`M ${xl + 38} ${yy - 14} L ${xl + 14} ${yy - 2} L ${xl + 32} ${yy + 20}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            <text x={(xr + xl) / 2} y={yy - 62} fill={VIO} fontSize={44} fontWeight={900} textAnchor="middle" fontFamily="inherit">{a.swapAt !== undefined && f >= a.swapAt && a.label2 ? a.label2 : (a.label ?? '×b')}</text>
          </svg>
        );
      })}
    </div>
  );
};

/** Pill like "base 3" in violet. */
export const BaseChip: React.FC<{ x: number; y: number; start: number; out?: number; children: React.ReactNode; size?: number; color?: string }> = ({ x, y, start, out, children, size = 52, color = VIO }) => (
  <Tag x={x} y={y} start={start} out={out} color={color} size={size}>
    {children}
  </Tag>
);

export const Glow: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = '12,194,129' }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (0.55 + 0.45 * Math.sin(((f - start) / 30) * Math.PI * 2));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, boxShadow: `0 0 0 6px rgba(${color},${o}), 0 0 40px rgba(${color},${o * 0.5})`, pointerEvents: 'none' }} />;
};

/** A row of KaTeX tokens, each fading in at its own frame (space reserved so the row never shifts). Centred on x (or left at x). */
export type TokS = { tex: string; at: number; color?: string };
export const Toks: React.FC<{ y: number; toks: TokS[]; size?: number; cx?: number; x?: number; out?: number; gap?: number; bg?: boolean }> = ({ y, toks, size = 64, cx = 960, x, out, gap = 14, bg }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0 || f < Math.min(...toks.map((t) => t.at)) - 2) return null;
  return (
    <div style={{ position: 'absolute', top: y, ...(x !== undefined ? { left: x } : { left: cx, transform: 'translateX(-50%)' }), whiteSpace: 'nowrap', opacity: fo }}>
      <div style={{ display: 'flex', alignItems: 'center', gap, ...(bg && { background: C.card, borderRadius: 24, padding: '8px 30px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }) }}>
        {toks.map((t, i) => {
          const o = ease(f, t.at, 10);
          return (
            <span key={i} style={{ display: 'inline-block', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
              <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
            </span>
          );
        })}
      </div>
    </div>
  );
};
