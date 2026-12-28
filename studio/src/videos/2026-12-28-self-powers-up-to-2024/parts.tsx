import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-self-powers-up-to-2024';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const ACC = C.violet; // last digits
export const ERR = C.red;
export const OK = C.green;
export const HAND = C.blue;
export const AMB = C.amber;
export const Stg = Stage;

/** Last digits of n^n for n = 1..20 (one block). */
export const U20 = [1, 4, 7, 6, 5, 6, 3, 6, 9, 0, 1, 6, 3, 6, 5, 6, 7, 4, 9, 0];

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
export const X: React.FC<{ tex: string; size?: number; color?: string; start?: number; end?: number }> = ({ tex, size = 56, color, start, end }) => (
  <Fx start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </Fx>
);

export const W: React.FC<{ size?: number; color?: string; weight?: number; start?: number; end?: number; children: React.ReactNode }> = ({ size = 48, color = C.ink, weight = 800, start, end, children }) => (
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

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; c?: boolean; rot?: number; children: React.ReactNode }> = ({ x, y, start, end, color = ACC, size = 48, c, rot = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px) rotate(${rot}deg)` }}>
      {children}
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
          <span key={i} style={last ? { color: color ?? ring, boxShadow: `0 0 0 ${5 * r}px ${ring}`, borderRadius: size * 0.22, padding: `2px ${8 * r}px`, margin: `0 ${4 * r}px 0 ${12 * r}px`, background: `rgba(123,97,255,${0.12 * r})` } : { color: C.muted }}>
            {ch}
          </span>
        );
      })}
    </span>
  );
};

// ---------- power tiles + last-digit slots ----------
export type SlotSpec = { d: string; at: number; color?: string };

export const Slot: React.FC<{ x: number; y: number; size?: number; spec?: SlotSpec; o?: number }> = ({ x, y, size = 68, spec, o = 1 }) => {
  const f = useCurrentFrame();
  const p = spec ? ease(f, spec.at, 9) : 0;
  const col = spec?.color ?? ACC;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: `4px dashed ${p > 0.5 ? 'transparent' : '#c4cad6'}`, boxSizing: 'border-box' }} />
      {spec && p > 0 && (
        <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: col === ACC ? 'rgba(123,97,255,0.14)' : col === ERR ? 'rgba(239,67,67,0.12)' : 'rgba(33,196,93,0.16)', border: `4px solid ${col}`, boxSizing: 'border-box', color: col, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * -40}px)` }}>
          {spec.d}
        </div>
      )}
    </div>
  );
};

export const PTile: React.FC<{ x: number; y: number; tex: string; size?: number; w?: number; h?: number; o?: number; glow?: string; color?: string }> = ({ x, y, tex, size = 48, w = 140, h = 100, o = 1, glow, color }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 22, background: C.card, boxShadow: glow ? `0 0 0 6px ${glow}, 0 6px 20px rgba(30,40,80,0.10)` : '0 4px 16px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

// ---------- the 20-tile block ----------
export const BX = (i: number) => 195 + 170 * (i % 10);
export const TY = (i: number) => (i < 10 ? 184 : 399);
export const SY = (i: number) => TY(i) + 95;

/** Two rows of ten power tiles (n = 1..20) with a last-digit slot under each.
 * `litAt[i]`: tile i is dim until then; `glow[i]`: [from, to] outline window; `digitAt[i]`: frame its digit appears (missing = never);
 * `dimAt[col]`: from then column col (tile n and n + 10) is faded. */
export const Block: React.FC<{
  litAt?: number[];
  glow?: Record<number, [number, number]>;
  digitAt?: (number | undefined)[];
  dimAt?: Record<number, number>;
  dx?: number;
  o?: number;
}> = ({ litAt, glow = {}, digitAt = [], dimAt = {}, dx = 0, o = 1 }) => {
  const f = useCurrentFrame();
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateX(${dx}px)` }}>
      {range(20).map((i) => {
        const lit = litAt ? 0.34 + 0.66 * ease(f, litAt[i], 10) : 1;
        const dim = dimAt[i % 10] !== undefined ? 1 - 0.68 * ease(f, dimAt[i % 10], 10) : 1;
        const g = glow[i];
        const on = g && f >= g[0] && f < g[1];
        const at = digitAt[i];
        return (
          <div key={i}>
            <PTile x={BX(i)} y={TY(i)} tex={`${i + 1}^{${i + 1}}`} o={lit * dim} glow={on ? ACC : undefined} />
            <Slot x={BX(i)} y={SY(i)} spec={at === undefined ? undefined : { d: String(U20[i]), at }} o={lit * dim} />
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
  base: string; // label, "powers of 4"
  digits: string[];
  start: number;
  end?: number;
  dotAt?: number[];
  hops?: number[]; // frames when the hand steps to the next dot
  land?: { k: number; at: number; color?: string };
  lapLabel?: boolean;
  wrongAt?: number; // hand jumps to this dot and shows red
  wrongK?: number;
};

const arrowHead = (cx: number, cy: number, r: number, deg: number, col: string) => {
  const a = (deg * Math.PI) / 180;
  const px = cx + r * Math.cos(a);
  const py = cy + r * Math.sin(a);
  const tx = -Math.sin(a);
  const ty = Math.cos(a);
  const nx = Math.cos(a);
  const ny = Math.sin(a);
  const pts = [[px + tx * 16, py + ty * 16], [px - tx * 8 + nx * 11, py - ty * 8 + ny * 11], [px - tx * 8 - nx * 11, py - ty * 8 - ny * 11]];
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={col} />;
};

export const LOOP_DR = 40;
export const Loop: React.FC<LoopP> = ({ cx, cy, base, digits, start, end, dotAt, hops = [], land, lapLabel, wrongAt, wrongK }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  const n = digits.length;
  const dr = LOOP_DR;
  const R = n === 1 ? dr * 1.9 : n === 2 ? 64 : 110;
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
          <g key={i}>{arrowHead(cx, cy, R, d, '#9aa3b5')}</g>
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
              <text y={18} textAnchor="middle" fontSize={50} fontWeight={900} fill={isWrong ? ERR : landed ? lc : C.ink}>
                {d}
              </text>
            </g>
          );
        })}
        {hk >= 0 && !wrong && <circle cx={pos(hk)[0]} cy={pos(hk)[1]} r={dr + 11} fill="none" stroke={HAND} strokeWidth={8} opacity={land && land.k === hk && f >= land.at ? 0 : 1} />}
        {wrong && wrongK !== undefined && <circle cx={pos(wrongK)[0]} cy={pos(wrongK)[1]} r={dr + 11} fill="none" stroke={ERR} strokeWidth={8} />}
      </Stg>
      <div style={{ position: 'absolute', left: cx - 260, width: 520, top: cy - R - dr - 48 - 28, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{base}</div>
      {lapLabel && lap > 0 && n > 1 && (
        <div style={{ position: 'absolute', left: cx - 100, width: 200, top: cy + R + dr + 10, textAlign: 'center', fontSize: 48, fontWeight: 900, color: HAND }}>lap {lap}</div>
      )}
    </div>
  );
};

// ---------- choices ----------
export const VALS = [0, 2, 4, 6, 8];
export const ChoiceRow: React.FC<{
  x?: number; // left edge; omit to centre the row on the screen
  y: number;
  size?: number;
  starts: number[];
  pulse?: number[]; // frame each chip is read aloud
  lit?: number;
  litAt?: number;
  bad?: { i: number; at: number }[];
}> = ({ x, y, size = 48, starts, pulse = [], lit, litAt = 0, bad = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x ?? 0, width: x === undefined ? 1920 : undefined, top: y, display: 'flex', gap: 30, justifyContent: x === undefined ? 'center' : undefined }}>
      {VALS.map((v, i) => {
        const on = lit === i && f >= litAt;
        const isBad = bad.some((b) => b.i === i && f >= b.at);
        const pl = pulse[i] !== undefined && f >= pulse[i] && f < pulse[i] + 22;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, starts[i], 10) }}>
            <div style={{ background: on ? OK : isBad ? 'rgba(239,67,67,0.10)' : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: pl ? `6px solid ${ACC}` : isBad ? `4px solid ${ERR}` : undefined, transform: on || pl ? 'scale(1.08)' : undefined }}>
              <span style={{ color: on ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {v}
            </div>
            {isBad && <MarkIcon ok={false} size={size * 0.8} x={size * 2} y={-size * 0.45} start={bad.find((b) => b.i === i)!.at} />}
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

/** The hop arrow between two powers: `n` fours knocked off. */
export const Hop: React.FC<{ n: number; start: number }> = ({ n, start }) => {
  const w = Math.max(110, 56 * n + 30);
  return (
    <Fx start={start} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle' }}>
      <span style={{ fontSize: 48, fontWeight: 900, color: ACC, lineHeight: 1 }}>{n === 1 ? '−4' : `−4 × ${n}`}</span>
      <svg width={w} height={30} viewBox={`0 0 ${w} 30`}>
        <path d={`M4 15 L${w - 18} 15`} stroke={ACC} strokeWidth={6} strokeLinecap="round" />
        <path d={`M${w - 30} 4 L${w - 6} 15 L${w - 30} 26`} stroke={ACC} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Fx>
  );
};

/** Plain arrow. */
export const Arrow: React.FC<{ start: number; color?: string; w?: number }> = ({ start, color = C.muted, w = 90 }) => (
  <Fx start={start}>
    <svg width={w} height={30} viewBox={`0 0 ${w} 30`}>
      <path d={`M4 15 L${w - 16} 15`} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${w - 28} 4 L${w - 6} 15 L${w - 28} 26`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Fx>
);

// ---------- block bar (a few blocks of 20, a break, a last block, the leftover cells) ----------
export const BAR_Y = 300;
/** `blocksO` / `leftO`: opacity of the blocks / leftover cells (traps grey one of them). */
export const Bar: React.FC<{ start: number; leftAt?: number; blocksO?: number; leftO?: number; digits?: (number | undefined)[]; y?: number }> = ({ start, leftAt = 1e9, blocksO = 1, leftO = 1, digits = [], y = BAR_Y }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  const lo = ease(f, leftAt, 12);
  const bl = [160, 370, 580, 960];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {bl.map((x) => (
        <div key={x} style={{ position: 'absolute', left: x, top: y - 55, width: 200, height: 110, borderRadius: 18, background: C.green, opacity: blocksO, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>20</div>
      ))}
      <div style={{ position: 'absolute', left: 790, top: y - 55, width: 160, height: 110, opacity: blocksO, color: C.muted, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>⋯</div>
      {range(4).map((k) => (
        <div key={k} style={{ position: 'absolute', left: 1200 + 138 * k, top: y - 55, width: 132, height: 110, borderRadius: 18, background: AMB, opacity: lo * leftO, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{2021 + k}</div>
      ))}
      {range(4).map((k) => {
        const at = digits[k];
        return at === undefined ? null : <Slot key={k} x={1266 + 138 * k} y={y + 110} spec={{ d: String(U20[k]), at }} o={lo * leftO} />;
      })}
    </div>
  );
};

// ---------- two rulers: hops of 10 and hops of 4 meet at 20 ----------
export const RX = (v: number) => 200 + 76 * v;
export const Rulers: React.FC<{ y0: number; topAt: number[]; botAt: number[]; endAt: number; start: number; end?: number }> = ({ y0, topAt, botAt, endAt, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  const arc = (a: number, b: number, y: number, up: boolean, col: string, p: number) => {
    const x1 = RX(a);
    const x2 = RX(a + (b - a) * p);
    const h = up ? -50 : 50;
    return <path d={`M${x1},${y} Q${(x1 + x2) / 2},${y + h} ${x2},${y}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" />;
  };
  const done = f >= endAt;
  const topY = y0;
  const botY = y0 + 190;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stg>
        <line x1={RX(0)} y1={topY} x2={RX(20)} y2={topY} stroke="#c9cfdb" strokeWidth={6} />
        <line x1={RX(0)} y1={botY} x2={RX(20)} y2={botY} stroke="#c9cfdb" strokeWidth={6} />
        {[0, 1, 2].map((k) => (
          <g key={k}>
            {k > 0 && topAt[k - 1] !== undefined && f >= topAt[k - 1] && arc(10 * (k - 1), 10 * k, topY, true, HAND, ease(f, topAt[k - 1], 14))}
            <circle cx={RX(10 * k)} cy={topY} r={11} fill={k === 2 && done ? OK : HAND} opacity={k === 0 || (topAt[k - 1] !== undefined && f >= topAt[k - 1] + 10) ? 1 : 0} />
          </g>
        ))}
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <g key={k}>
            {k > 0 && botAt[k - 1] !== undefined && f >= botAt[k - 1] && arc(4 * (k - 1), 4 * k, botY, false, ACC, ease(f, botAt[k - 1], 10))}
            <circle cx={RX(4 * k)} cy={botY} r={11} fill={k === 5 && done ? OK : ACC} opacity={k === 0 || (botAt[k - 1] !== undefined && f >= botAt[k - 1] + 6) ? 1 : 0} />
          </g>
        ))}
        {/* two pieces, so the line doesn't cross the two 20 labels */}
        {done && [[topY - 70, topY + 24], [botY, botY + 70]].map(([a, b]) => <line key={a} x1={RX(20)} y1={a} x2={RX(20)} y2={b} stroke={OK} strokeWidth={6} strokeDasharray="12 8" />)}
      </Stg>
      <div style={{ position: 'absolute', left: 40, top: topY - 100, fontSize: 48, fontWeight: 800, color: HAND }}>hops of 10</div>
      <div style={{ position: 'absolute', left: 40, top: botY + 60, fontSize: 48, fontWeight: 800, color: ACC }}>hops of 4</div>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{ position: 'absolute', left: RX(10 * k) - 60, width: 120, top: topY + 26, textAlign: 'center', fontSize: 48, fontWeight: 900, color: k === 2 ? OK : C.ink, opacity: k === 2 ? (done ? 1 : 0) : 1 }}>{10 * k}</div>
      ))}
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const shown = k === 0 || (botAt[k - 1] !== undefined && f >= botAt[k - 1] + 6);
        return (
          <div key={k} style={{ position: 'absolute', left: RX(4 * k) - 50, width: 100, top: botY - 74, textAlign: 'center', fontSize: 48, fontWeight: 900, color: k === 5 ? OK : C.ink, opacity: k === 5 ? (done ? 1 : 0) : shown ? 1 : 0 }}>{4 * k}</div>
        );
      })}
    </div>
  );
};
