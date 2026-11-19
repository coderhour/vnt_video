import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-17-units-digit-self-powers';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const ACC = C.violet; // last digits
export const ERR = C.red;
export const OK = C.green;
export const HAND = C.blue;
export const Stg = Stage;

export const SUM = '1^{1} + 2^{2} + 3^{3} + \\cdots + 12^{12}';
export const TEXS = range(12).map((i) => `${i + 1}^{${i + 1}}`);
export const DIGITS = ['1', '4', '7', '6', '5', '6', '3', '6', '9', '0', '1', '6'];

// ---------- fades, positions ----------
export const Fx: React.FC<{ start?: number; end?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ start = -99, end, dy = 16, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <span style={{ display: 'inline-block', opacity: o, transform: `translateY(${(1 - o) * dy}px)`, whiteSpace: 'nowrap', ...style }}>{children}</span>;
};

/** Show-and-hide window for a block of absolutely positioned things. */
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A flex row; (x, y) is its left-middle, or its centre with `c`. */
export const Rw: React.FC<{ x: number; y: number; c?: boolean; gap?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, c, gap = 26, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: c ? 'translate(-50%,-50%)' : 'translateY(-50%)', ...style }}>{children}</div>
);

/** KaTeX piece that fades in. `size` is before KaTeX's 1.21 em. */
export const X: React.FC<{ tex: string; size?: number; color?: string; start?: number; end?: number }> = ({ tex, size = 52, color, start, end }) => (
  <Fx start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </Fx>
);

export const W: React.FC<{ size?: number; color?: string; weight?: number; start?: number; end?: number; children: React.ReactNode }> = ({ size = 46, color = C.ink, weight = 800, start, end, children }) => (
  <Fx start={start} end={end} style={{ fontSize: size, fontWeight: weight, color }}>
    {children}
  </Fx>
);

/** Red line struck through a whole row. */
export const Strike: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 22 }}>
      {children}
      <span style={{ position: 'absolute', left: -10, top: '50%', height: 6, marginTop: -3, width: `calc(${ease(f, at, 12) * 100}% + ${ease(f, at, 12) * 20}px)`, background: ERR, borderRadius: 3, opacity: 0.9 }} />
    </span>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; c?: boolean; rot?: number; children: React.ReactNode }> = ({ x, y, start, end, color = ACC, size = 42, c, rot = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px) rotate(${rot}deg)` }}>
      {children}
    </div>
  );
};

/** The `6?` chip from the intro. */
export const SixChip: React.FC<{ x: number; y: number; start: number; x2?: number; size?: number; rot?: number }> = ({ x, y, start, x2, size = 64, rot = -8 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p}) rotate(${rot}deg)`, background: '#fff', border: `6px solid ${ERR}`, color: ERR, borderRadius: 26, padding: '4px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      6?
      {x2 !== undefined && f >= x2 && <MarkIcon ok={false} size={size * 0.8} x={size * 1.3} y={-size * 0.5} start={x2} />}
    </div>
  );
};

// ---------- digits ----------
/** A number with every digit grey except the last, which is the accent colour with a ring. */
export const Spot: React.FC<{ s: string; size?: number; ring?: string; at?: number; color?: string }> = ({ s, size = 64, ring = ACC, at = -99, color }) => {
  const f = useCurrentFrame();
  const chars = s.split('');
  const r = ease(f, at, 10);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: size, fontWeight: 900, lineHeight: 1 }}>
      {chars.map((ch, i) => {
        const last = i === chars.length - 1;
        return (
          <span key={i} style={last ? { color: color ?? ring, boxShadow: `0 0 0 ${5 * r}px ${ring}`, borderRadius: size * 0.22, padding: '2px 8px', margin: '0 4px 0 12px', background: `rgba(123,97,255,${0.12 * r})` } : { color: C.muted }}>
            {ch}
          </span>
        );
      })}
    </span>
  );
};

// ---------- power tiles + last-digit slots ----------
export type SlotSpec = { d: string; at: number; color?: string; star?: boolean; check?: number };

export const Slot: React.FC<{ x: number; y: number; size?: number; spec?: SlotSpec; o?: number }> = ({ x, y, size = 64, spec, o = 1 }) => {
  const f = useCurrentFrame();
  const p = spec ? ease(f, spec.at, 9) : 0;
  const col = spec?.color ?? ACC;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: `4px dashed ${p > 0.5 ? 'transparent' : '#c4cad6'}`, boxSizing: 'border-box' }} />
      {spec && p > 0 && (
        <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: col === ACC ? 'rgba(123,97,255,0.14)' : col === ERR ? 'rgba(239,67,67,0.12)' : 'rgba(33,196,93,0.16)', border: `4px solid ${col}`, boxSizing: 'border-box', color: col, fontSize: size * 0.72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * -40}px)` }}>
          {spec.d}
        </div>
      )}
      {spec?.star && p > 0.9 && <div style={{ position: 'absolute', right: -16, top: -26, fontSize: 40, color: C.amber, opacity: ease(f, spec.at + 8, 10) }}>★</div>}
      {spec?.check !== undefined && <MarkIcon ok size={size * 0.52} x={size * 0.6} y={-size * 0.34} start={spec.check} />}
    </div>
  );
};

export const PTile: React.FC<{ x: number; y: number; tex: string; size?: number; w?: number; h?: number; o?: number; glow?: string; color?: string }> = ({ x, y, tex, size = 50, w = 120, h = 110, o = 1, glow, color }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 22, background: C.card, boxShadow: glow ? `0 0 0 6px ${glow}, 0 6px 20px rgba(30,40,80,0.10)` : '0 4px 16px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

export const SX = (i: number) => 150 + 147 * i;

/** The sum strip: 12 power tiles with a last-digit slot under each. `litAt[i]`: tile i is dim until then; `glow[i]`: [from, to] outline window. */
export const Strip: React.FC<{
  y?: number;
  start?: number;
  slots?: Record<number, SlotSpec>;
  litAt?: number[];
  glow?: Record<number, [number, number]>;
  noSlots?: boolean;
  o?: number;
  plus?: boolean;
  forgot?: number[];
}> = ({ y = 300, start = -99, slots = {}, litAt, glow = {}, noSlots, o = 1, plus = true, forgot = [] }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 12) * o;
  if (a < 0.002) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: a }}>
      {range(12).map((i) => {
        const lit = litAt ? 0.34 + 0.66 * ease(f, litAt[i], 10) : 1;
        const g = glow[i];
        const on = g && f >= g[0] && f < g[1];
        return (
          <div key={i}>
            <PTile x={SX(i)} y={y} tex={TEXS[i]} size={i >= 9 ? 45 : 52} o={forgot.includes(i) ? 0.3 : lit} glow={on ? ACC : undefined} />
            {plus && i < 11 && (
              <div style={{ position: 'absolute', left: SX(i) + 73.5 - 20, top: y - 22, width: 40, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted, opacity: 0.8 }}>+</div>
            )}
            {!noSlots && <Slot x={SX(i)} y={y + 110} spec={slots[i]} o={forgot.includes(i) ? 0.3 : lit} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- cycle loops ----------
type LoopP = {
  cx: number;
  cy: number;
  r: number;
  base: string; // label, "powers of 4"
  digits: string[];
  start: number;
  end?: number;
  dotAt?: number[];
  hops?: number[]; // frames when the hand steps to the next dot
  land?: { k: number; at: number; color?: string };
  lapLabel?: boolean;
  labelSize?: number;
  noLabel?: boolean;
  wrongAt?: number; // hand jumps to this dot and shows red
  wrongK?: number;
};

const arrowHead = (cx: number, cy: number, r: number, deg: number, col: string, k = 1) => {
  const a = (deg * Math.PI) / 180;
  const px = cx + r * Math.cos(a);
  const py = cy + r * Math.sin(a);
  const tx = -Math.sin(a);
  const ty = Math.cos(a);
  const nx = Math.cos(a);
  const ny = Math.sin(a);
  const pts = [[px + tx * 16 * k, py + ty * 16 * k], [px - tx * 8 * k + nx * 11 * k, py - ty * 8 * k + ny * 11 * k], [px - tx * 8 * k - nx * 11 * k, py - ty * 8 * k - ny * 11 * k]];
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={col} />;
};

export const Loop: React.FC<LoopP> = ({ cx, cy, r, base, digits, start, end, dotAt, hops = [], land, lapLabel, labelSize = 40, noLabel, wrongAt, wrongK }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  const n = digits.length;
  const dr = Math.max(26, Math.min(36, r * 0.3));
  const R = n === 1 ? dr * 1.9 : r;
  const pos = (k: number): [number, number] => {
    if (n === 1) return [cx, cy];
    const a = ((-90 + (360 * k) / n) * Math.PI) / 180;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  const count = hops.filter((h) => f >= h).length;
  const hk = count > 0 ? (count - 1) % n : -1;
  const lap = count > 0 ? Math.floor((count - 1) / n) + 1 : 0;
  const wrong = wrongAt !== undefined && f >= wrongAt;
  const heads = n === 1 ? [-60] : range(n).map((k) => -90 + (360 * (k + 0.5)) / n);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stg>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#c9cfdb" strokeWidth={5} strokeDasharray={n === 1 ? '10 8' : undefined} />
        {heads.map((d, i) => (
          <g key={i}>{arrowHead(cx, cy, R, d, '#9aa3b5', r < 60 ? 0.7 : 1)}</g>
        ))}
        {digits.map((d, k) => {
          const [px, py] = pos(k);
          const shown = dotAt ? ease(f, dotAt[k], 8) : 1;
          const landed = land && land.k === k && f >= land.at;
          const lc = land?.color ?? ACC;
          const isWrong = wrong && wrongK === k;
          return (
            <g key={k} opacity={shown} transform={`translate(${px} ${py}) scale(${0.7 + 0.3 * shown})`}>
              <circle r={dr} fill={landed ? 'rgba(123,97,255,0.18)' : isWrong ? 'rgba(239,67,67,0.14)' : '#fff'} stroke={landed ? lc : isWrong ? ERR : '#b9c0cf'} strokeWidth={landed || isWrong ? 7 : 4} />
              <text y={dr * 0.42} textAnchor="middle" fontSize={dr * 1.15} fontWeight={900} fill={isWrong ? ERR : landed ? lc : C.ink}>
                {d}
              </text>
            </g>
          );
        })}
        {hk >= 0 && !wrong && (
          <circle cx={pos(hk)[0]} cy={pos(hk)[1]} r={dr + 11} fill="none" stroke={HAND} strokeWidth={8} opacity={land && land.k === hk && f >= land.at ? 0 : 1} />
        )}
        {wrong && wrongK !== undefined && <circle cx={pos(wrongK)[0]} cy={pos(wrongK)[1]} r={dr + 11} fill="none" stroke={ERR} strokeWidth={8} />}
      </Stg>
      {!noLabel && (
        <div style={{ position: 'absolute', left: cx - 260, width: 520, top: cy - R - dr - labelSize - 26, textAlign: 'center', fontSize: labelSize, fontWeight: 800, color: C.muted }}>{base}</div>
      )}
      {lapLabel && lap > 0 && n > 1 && (
        <div style={{ position: 'absolute', left: cx - 100, width: 200, top: cy - 26, textAlign: 'center', fontSize: 34, fontWeight: 900, color: HAND }}>lap {lap}</div>
      )}
    </div>
  );
};

/** Right panel: the cycle shelf, one pill per base. at[base] = frame it lands on the shelf (default: already there). */
const SHELF: Record<string, { col: number; row: number; digits: string[] }> = {
  '5': { col: 0, row: 0, digits: ['5'] },
  '6': { col: 0, row: 1, digits: ['6'] },
  '4': { col: 1, row: 0, digits: ['4', '6'] },
  '9': { col: 1, row: 1, digits: ['9', '1'] },
  '7': { col: 2, row: 0, digits: ['7', '9', '3', '1'] },
  '8': { col: 2, row: 1, digits: ['8', '4', '2', '6'] },
  '2': { col: 2, row: 2, digits: ['2', '4', '8', '6'] },
};
export const Shelf: React.FC<{ at?: Record<string, number> }> = ({ at = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Object.entries(SHELF).map(([b, s]) => {
        const o = ease(f, at[b] ?? -99, 14);
        if (o < 0.002) return null;
        return (
          <div key={b} style={{ position: 'absolute', left: 1190 + s.col * 215, top: 560 + s.row * 78, width: 200, boxSizing: 'border-box', padding: '4px 0', textAlign: 'center', background: C.card, border: `3px solid rgba(123,97,255,0.45)`, borderRadius: 18, fontSize: 38, fontWeight: 900, color: C.ink, opacity: o, whiteSpace: 'nowrap', transform: `translateY(${(1 - o) * 14}px)` }}>
            <span style={{ color: C.muted }}>{b}:</span> {s.digits.join(' ')}
          </div>
        );
      })}
    </>
  );
};

/** Big grouped view of the same loops: 1 step / 2 steps / 4 steps. */
export const ShelfBig: React.FC<{ start: number; end?: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const groups: { name: string; xs: number[]; bases: string[] }[] = [
    { name: '1 step', xs: [190, 400], bases: ['5', '6'] },
    { name: '2 steps', xs: [720, 930], bases: ['4', '9'] },
    { name: '4 steps', xs: [1280, 1500, 1720], bases: ['7', '8', '2'] },
  ];
  return (
    <>
      {groups.map((g, gi) => {
        const a = start + gi * 22;
        const mid = (g.xs[0] + g.xs[g.xs.length - 1]) / 2;
        const o = ease(f, a, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
        return (
          <div key={g.name}>
            <div style={{ position: 'absolute', left: mid - 150, width: 300, top: 490, textAlign: 'center', fontSize: 50, fontWeight: 900, color: ACC, opacity: o }}>{g.name}</div>
            {g.bases.map((b, k) => (
              <div key={b}>
                <Loop cx={g.xs[k]} cy={665} r={58} base="" noLabel digits={SHELF[b].digits} start={a + 6} end={end} />
                <div style={{ position: 'absolute', left: g.xs[k] - 40, width: 80, top: 740, textAlign: 'center', fontSize: 46, fontWeight: 900, color: C.muted, opacity: o }}>{b}</div>
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
};

// ---------- choices ----------
export const VALS = [0, 2, 4, 6, 7];
export const ChoiceRow: React.FC<{
  x: number;
  y: number;
  size?: number;
  starts: number[];
  pulse?: number[]; // frame each chip is read aloud
  lit?: number;
  litAt?: number;
  bad?: { i: number; at: number }[];
}> = ({ x, y, size = 44, starts, pulse = [], lit, litAt = 0, bad = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => {
        const on = lit === i && f >= litAt;
        const isBad = bad.some((b) => b.i === i && f >= b.at);
        const pl = pulse[i] !== undefined && f >= pulse[i] && f < pulse[i] + 22;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, starts[i], 10) }}>
            <div style={{ background: on ? OK : isBad ? 'rgba(239,67,67,0.10)' : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: pl ? `6px solid ${ACC}` : isBad ? `4px solid ${ERR}` : undefined, transform: on || pl ? 'scale(1.08)' : undefined }}>
              <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {v}
            </div>
            {isBad && <MarkIcon ok={false} size={size * 0.8} x={size * 1.9} y={-size * 0.45} start={bad.find((b) => b.i === i)!.at} />}
          </div>
        );
      })}
    </div>
  );
};

export const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string; up?: boolean }> = ({ x1, x2, y, start, color = ACC, up }) => {
  const f = useCurrentFrame();
  const m = (x1 + x2) / 2;
  const s = up ? -1 : 1;
  const d = `M${x1},${y} Q${x1},${y + 16 * s} ${x1 + 22},${y + 16 * s} L${m - 16},${y + 16 * s} Q${m},${y + 16 * s} ${m},${y + 32 * s} Q${m},${y + 16 * s} ${m + 16},${y + 16 * s} L${x2 - 22},${y + 16 * s} Q${x2},${y + 16 * s} ${x2},${y}`;
  return (
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, start, 12) }} viewBox="0 0 1920 1080">
      <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

export const Magnifier: React.FC<{ x: number; y: number; size?: number; o?: number }> = ({ x, y, size = 150, o = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', left: x - size * 0.4, top: y - size * 0.4, opacity: o, overflow: 'visible' }}>
    <circle cx={40} cy={40} r={32} fill="rgba(123,97,255,0.10)" stroke={ACC} strokeWidth={8} />
    <path d="M64 64 L92 92" stroke={ACC} strokeWidth={11} strokeLinecap="round" />
  </svg>
);

/** The hop arrow between two powers: `n` fours knocked off. */
export const Hop: React.FC<{ n: number; start: number }> = ({ n, start }) => (
  <Fx start={start} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle' }}>
    <span style={{ fontSize: 34, fontWeight: 900, color: ACC, lineHeight: 1 }}>{range(n).map(() => '−4').join(' ')}</span>
    <svg width={Math.max(110, 56 * n + 30)} height={30} viewBox={`0 0 ${Math.max(110, 56 * n + 30)} 30`}>
      <path d={`M4 15 L${Math.max(110, 56 * n + 30) - 18} 15`} stroke={ACC} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${Math.max(110, 56 * n + 30) - 30} 4 L${Math.max(110, 56 * n + 30) - 6} 15 L${Math.max(110, 56 * n + 30) - 30} 26`} stroke={ACC} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Fx>
);

/** Plain arrow. */
export const Arrow: React.FC<{ start: number; color?: string; w?: number }> = ({ start, color = C.muted, w = 90 }) => (
  <Fx start={start}>
    <svg width={w} height={30} viewBox={`0 0 ${w} 30`}>
      <path d={`M4 15 L${w - 16} 15`} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${w - 28} 4 L${w - 6} 15 L${w - 28} 26`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Fx>
);
