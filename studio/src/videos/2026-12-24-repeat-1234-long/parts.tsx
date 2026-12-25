import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-repeat-1234-long';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour, one meaning, whole video.
export const GRN = '#0cc281'; // plus signs, leaves-chips, good
export const VIO = '#7b61ff'; // minus signs, tags
export const AMB = '#f59f0a';
export const BLUE = '#3c83f6';
export const GREY = '#9aa3ad';
export const ERR = C.red;
export const OK = C.green;
export const TINT = ['#d6f4e6', '#e4ddfd', '#fdecc8']; // block tiles alternate green / purple; amber = the extra digits
export const TINT_EDGE = ['#7fdcb4', '#b5a6fb', '#f5b942'];
export const VALS = ['0', '1', '2', '5', '10'];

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
export const Rw: React.FC<{ x: number; y: number; c?: boolean; gap?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, c, gap = 22, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: c ? 'translate(-50%,-50%)' : 'translateY(-50%)', ...style }}>{children}</div>
);

export const X: React.FC<{ tex: string; size?: number; color?: string; start?: number; end?: number }> = ({ tex, size = 60, color, start, end }) => (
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
export const Strike: React.FC<{ at: number; color?: string; children: React.ReactNode }> = ({ at, color = ERR, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 12);
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 22 }}>
      {children}
      <span style={{ position: 'absolute', left: -10, top: '50%', height: 7, marginTop: -3, width: `calc(${p * 100}% + ${p * 20}px)`, background: color, borderRadius: 3, opacity: 0.9 }} />
    </span>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, transform: `scale(${0.6 + 0.4 * p})`, flex: 'none' }}>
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

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; c?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 48, c, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** "leaves 2" chip, centred on x. */
export const Leaves: React.FC<{ x: number; y: number; start: number; end?: number; n?: number; size?: number; label?: string }> = ({ x, y, start, end, n = 2, size = 48, label }) => (
  <Tag x={x} y={y} start={start} end={end} color={GRN} size={size} c>
    {label ?? `leaves ${n}`}
  </Tag>
);

// ---------- block tiles ----------
const cw = (ch: string, size: number, sp = 0.64) => (ch === ',' ? size * 0.32 : size * sp);
export const tileW = (digits: string, size: number, sp = 0.64) => [...digits].reduce((a, ch) => a + cw(ch, size, sp), 0) + 40;
export const tileH = (size: number) => size * 1.55;

export type SignSpec = { ch: '+' | '−'; start: number; color?: string; ring?: number };

/** A block tile holding `digits`, centred on (cx, cy). Optional sign badges above each digit and a revealed-digit count. */
export const Tile: React.FC<{
  cx: number; cy: number; digits?: string; size?: number; tint?: number; start?: number; end?: number; o?: number; scale?: number;
  glow?: boolean; spread?: number; signs?: (SignSpec | null)[]; reveal?: number; ghost?: boolean; plain?: boolean; border?: string; dim?: boolean;
}> = ({ cx, cy, digits = '1234', size = 60, tint = 0, start, end, o = 1, scale = 1, glow, spread = 0.64, signs, reveal, ghost, plain, border, dim }) => {
  const f = useCurrentFrame();
  const a = (start === undefined ? 1 : ease(f, start, 10)) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  if (a < 0.002) return null;
  const w = tileW(digits, size, spread);
  const h = tileH(size);
  let xx = 20;
  const pos = [...digits].map((ch) => {
    const x0 = xx;
    xx += cw(ch, size, spread);
    return { ch, x0, w: cw(ch, size, spread) };
  });
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `scale(${scale})`, opacity: a * (dim ? 0.45 : 1) }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 22, background: ghost ? 'rgba(154,163,173,0.12)' : TINT[tint], border: `${ghost ? 4 : 5}px ${ghost ? 'dashed' : 'solid'} ${ghost ? '#c4cad6' : border ?? TINT_EDGE[tint]}`, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 8px rgba(12,194,129,0.35), 0 6px 20px rgba(30,40,80,0.10)` : plain ? undefined : '0 4px 14px rgba(30,40,80,0.09)' }} />
      {!ghost &&
        pos.map((p, i) => (
          <div key={i} style={{ position: 'absolute', left: p.x0, top: 0, width: p.w, height: h, lineHeight: `${h}px`, textAlign: 'center', fontSize: size, fontWeight: 900, color: C.ink, opacity: reveal === undefined || i < reveal ? 1 : 0 }}>
            {p.ch}
          </div>
        ))}
      {signs &&
        pos.map((p, i) => {
          const s = signs[i];
          if (!s) return null;
          const e = ease(f, s.start, 10);
          if (e < 0.01) return null;
          const col = s.color ?? (s.ch === '+' ? GRN : VIO);
          const d = Math.max(46, Math.min(size * 0.86, size * spread * 0.9));
          return (
            <div key={'s' + i} style={{ position: 'absolute', left: p.x0 + p.w / 2 - d / 2, top: -d - 8 - (1 - e) * 30, width: d, height: d, borderRadius: '50%', background: col, color: '#fff', fontSize: d * 0.9, fontWeight: 900, lineHeight: `${d - 4}px`, textAlign: 'center', opacity: e, outline: s.ring !== undefined && f >= s.ring ? `6px solid ${AMB}` : undefined, outlineOffset: 3 }}>
              {s.ch}
            </div>
          );
        })}
    </div>
  );
};

/** Small inline tile for use inside equation rows. */
export const MiniTile: React.FC<{ digits?: string; tint?: number; size?: number; start?: number }> = ({ digits = '1234', tint = 0, size = 44, start }) => (
  <Fx start={start}>
    <span style={{ display: 'inline-block', background: TINT[tint], border: `4px solid ${TINT_EDGE[tint]}`, borderRadius: 14, padding: '2px 14px', fontSize: size, fontWeight: 900, lineHeight: 1.3, color: C.ink }}>{digits}</span>
  </Fx>
);

/** Curly brace under a span (down-pointing) with a centred label. */
export const Brace: React.FC<{ x1: number; x2: number; y: number; label?: React.ReactNode; start: number; end?: number; color?: string; size?: number; dy?: number }> = ({ x1, x2, y, label, start, end, color = VIO, size = 48, dy = 70 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  const m = (x1 + x2) / 2;
  const r = 16;
  const d = `M ${x1} ${y} q 0 ${r} ${r} ${r} H ${m - r} q ${r} 0 ${r} ${r} q 0 -${r} ${r} -${r} H ${x2 - r} q ${r} 0 ${r} -${r}`;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
        <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
      </svg>
      {label !== undefined && (
        <div style={{ position: 'absolute', left: m, top: y + dy - size * 0.5, transform: 'translateX(-50%)', fontSize: size, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </>
  );
};

export const ChoiceRow: React.FC<{ cx: number; y: number; size?: number; starts?: number; pulse?: number[]; lit?: number; litAt?: number }> = ({ cx, y, size = 52, starts = -99, pulse = [], lit, litAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => {
        const on = lit === i && f >= litAt;
        const pl = pulse[i] !== undefined && f >= pulse[i] && f < pulse[i] + 22;
        return (
          <div key={i} style={{ ...fadeUp(f, starts, 10) }}>
            <div style={{ background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: pl ? `6px solid ${VIO}` : undefined, transform: `scale(${on || pl ? 1.08 : 1})`, whiteSpace: 'nowrap' }}>
              <span style={{ color: on ? '#fff' : C.muted, fontSize: Math.max(48, size * 0.72), marginRight: 12 }}>{'ABCDE'[i]}</span>
              {v}
            </div>
          </div>
        );
      })}
    </div>
  );
};
