import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-nine-bases-2026';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const ACC = C.violet; // last digits
export const ERR = C.red;
export const OK = C.green;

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
    <Tex tex={tex.replace(/^\s*([+-])\s*(?=\S)/, '{$1}\\:')} size={size} color={color} />
  </Fx>
);

export const W: React.FC<{ size?: number; color?: string; weight?: number; start?: number; end?: number; children: React.ReactNode }> = ({ size = 48, color = C.ink, weight = 800, start, end, children }) => (
  <Fx start={start} end={end} style={{ fontSize: size, fontWeight: weight, color }}>
    {children}
  </Fx>
);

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
          <span key={i} style={last ? { color: color ?? ring, boxShadow: `0 0 0 ${5 * r}px ${ring}`, borderRadius: size * 0.22, padding: '2px 8px', margin: '0 4px 0 12px', background: `rgba(123,97,255,${0.12 * r})` } : { color: C.muted }}>
            {ch}
          </span>
        );
      })}
    </span>
  );
};

// ---------- power tiles + last-digit slots ----------
export type SlotSpec = { d: string; at: number; color?: string };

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
    </div>
  );
};

export const PTile: React.FC<{ x: number; y: number; tex: string; size?: number; w?: number; h?: number; o?: number; glow?: string; color?: string }> = ({ x, y, tex, size = 50, w = 120, h = 110, o = 1, glow, color }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 22, background: C.card, boxShadow: glow ? `0 0 0 6px ${glow}, 0 6px 20px rgba(30,40,80,0.10)` : '0 4px 16px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);



// ---------- choices ----------
export const VALS = [0, 1, 4, 5, 9];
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


/** Plain arrow. */
export const Arrow: React.FC<{ start: number; color?: string; w?: number }> = ({ start, color = C.muted, w = 90 }) => (
  <Fx start={start}>
    <svg width={w} height={30} viewBox={`0 0 ${w} 30`}>
      <path d={`M4 15 L${w - 16} 15`} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${w - 28} 4 L${w - 6} 15 L${w - 28} 26`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Fx>
);
