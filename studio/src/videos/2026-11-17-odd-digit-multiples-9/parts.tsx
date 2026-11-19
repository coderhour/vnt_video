import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-17-odd-digit-multiples-9';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour, one meaning, whole video.
export const BLUE = '#3c83f6'; // odd digits
export const GRN = '#0cc281'; // sum 18
export const AMB = '#f59f0a'; // sum 36 / 9999 (the sneaky one)
export const DARK = '#4b5563'; // dividers
export const GREY = '#9aa3ad'; // ruled out
export const ERR = C.red;
export const OK = C.green;
export const VIO = C.violet; // even parts / order counts

export const VALS = ['45', '80', '81', '90', '125'];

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
export const Strike: React.FC<{ at: number; color?: string; children: React.ReactNode }> = ({ at, color = ERR, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 12);
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 22 }}>
      {children}
      <span style={{ position: 'absolute', left: -10, top: '50%', height: 6, marginTop: -3, width: `calc(${p * 100}% + ${p * 20}px)`, background: color, borderRadius: 3, opacity: 0.9 }} />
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

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; c?: boolean; rot?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 42, c, rot = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px) rotate(${rot}deg)` }}>
      {children}
    </div>
  );
};

// ---------- digit tiles ----------
/** A rounded tile centred at (x, y). `start` fades it in. */
export const DT: React.FC<{ x: number; y: number; t: React.ReactNode; w?: number; h?: number; size?: number; color?: string; bg?: string; o?: number; start?: number; end?: number; dashed?: boolean; glow?: string; border?: string }> = ({
  x, y, t, w = 150, h = 180, size = 110, color = BLUE, bg = '#fff', o = 1, start, end, dashed, glow, border,
}) => {
  const f = useCurrentFrame();
  const a = (start === undefined ? 1 : ease(f, start, 10)) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  if (a < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: Math.min(w, h) * 0.2, background: bg, border: dashed ? `5px dashed ${border ?? '#c4cad6'}` : border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 6px ${glow}, 0 6px 20px rgba(30,40,80,0.10)` : dashed ? undefined : '0 4px 16px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, lineHeight: 1, opacity: a, whiteSpace: 'nowrap' }}>
      {t}
    </div>
  );
};

/** A row of small digit tiles, left edge x, centre y. */
export const TileRow: React.FC<{ x: number; y: number; d: string[]; start?: number; end?: number; w?: number; h?: number; size?: number; gap?: number; color?: string; bg?: string; o?: number; strike?: number }> = ({
  x, y, d, start, end, w = 64, h = 70, size = 46, gap = 10, color = BLUE, bg = '#fff', o = 1, strike,
}) => {
  const f = useCurrentFrame();
  const p = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <>
      {d.map((ch, i) => (
        <DT key={i} x={x + w / 2 + i * (w + gap)} y={y} w={w} h={h} size={size} color={color} bg={bg} t={ch} start={start} end={end} o={o} dashed={ch === '_'} />
      ))}
      {p > 0 && <div style={{ position: 'absolute', left: x - 8, top: y - 3, height: 6, width: (d.length * (w + gap) - gap + 16) * p, background: ERR, borderRadius: 3 }} />}
    </>
  );
};

/** One of the five answer choices as a row of chips. */
export const ChoiceRow: React.FC<{
  cx: number;
  y: number;
  size?: number;
  starts?: number;
  pulse?: number[]; // frame each chip is read aloud
  lit?: number;
  litAt?: number;
  bad?: { i: number; at: number }[];
  hot?: { i: number; at: number; end?: number }; // red pulse + "tempting"
  tagText?: string;
}> = ({ cx, y, size = 52, starts = -99, pulse = [], lit, litAt = 0, bad = [], hot, tagText }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => {
        const on = lit === i && f >= litAt;
        const isBad = bad.some((b) => b.i === i && f >= b.at);
        const pl = pulse[i] !== undefined && f >= pulse[i] && f < pulse[i] + 22;
        const hotOn = hot && hot.i === i && f >= hot.at && (hot.end === undefined || f < hot.end);
        const beat = hotOn ? 1 + 0.06 * Math.sin(((f - hot!.at) / 12) * Math.PI) : 1;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, starts, 10) }}>
            <div style={{ background: on ? OK : isBad || hotOn ? 'rgba(239,67,67,0.10)' : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: pl ? `6px solid ${VIO}` : isBad || hotOn ? `4px solid ${ERR}` : undefined, transform: `scale(${on || pl ? 1.08 : beat})`, whiteSpace: 'nowrap' }}>
              <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {v}
            </div>
            {isBad && <MarkIcon ok={false} size={size * 0.7} x={-size * 0.22} y={-size * 0.5} start={bad.find((b) => b.i === i)!.at} />}
            {tagText && hot && hot.i === i && (
              <div style={{ position: 'absolute', left: '50%', top: '100%', marginTop: 12, transform: 'translateX(-50%)', opacity: ease(f, hot.at + 6, 10) * (hot.end === undefined ? 1 : 1 - ease(f, hot.end, 10)) }}>
                <div style={{ background: ERR, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 38, fontWeight: 800, whiteSpace: 'nowrap' }}>{tagText}</div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** A candy: amber dot. */
export const Candy: React.FC<{ x: number; y: number; r?: number; o?: number; ring?: string }> = ({ x, y, r = 26, o = 1, ring }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: AMB, opacity: o, boxShadow: ring ? `0 0 0 5px ${ring}` : undefined }} />
);
export const Bar: React.FC<{ x: number; y: number; h?: number; o?: number }> = ({ x, y, h = 96, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - 7, top: y - h / 2, width: 14, height: h, borderRadius: 7, background: DARK, opacity: o }} />
);

/** A kid: a round face. */
export const Kid: React.FC<{ x: number; y: number; r?: number; o?: number; ring?: string }> = ({ x, y, r = 40, o = 1, ring }) => (
  <svg width={2 * r + 12} height={2 * r + 12} viewBox={`${-r - 6} ${-r - 6} ${2 * r + 12} ${2 * r + 12}`} style={{ position: 'absolute', left: x - r - 6, top: y - r - 6, opacity: o }}>
    <circle r={r} fill="rgba(123,97,255,0.14)" stroke={ring ?? VIO} strokeWidth={5} />
    <circle cx={-r * 0.33} cy={-r * 0.15} r={r * 0.09} fill={C.ink} />
    <circle cx={r * 0.33} cy={-r * 0.15} r={r * 0.09} fill={C.ink} />
    <path d={`M ${-r * 0.38} ${r * 0.2} Q 0 ${r * 0.62} ${r * 0.38} ${r * 0.2}`} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
  </svg>
);

/** The amber 9999 (or 999) card. */
export const Big: React.FC<{ x?: number; y?: number; s: string; start?: number; size?: number; o?: number; ring?: string; inline?: boolean }> = ({ x = 0, y = 0, s, start, size = 66, o = 1, ring, inline }) => {
  const f = useCurrentFrame();
  const p = start === undefined ? 1 : pop(f, start);
  return (
    <div style={{ ...(inline ? { position: 'relative' as const, transform: `scale(${p})` } : { position: 'absolute' as const, left: x, top: y, transform: `translate(-50%,-50%) scale(${p})` }), background: '#fff', border: `6px solid ${AMB}`, color: AMB, borderRadius: 24, padding: '4px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, outline: ring ? `6px dashed ${ring}` : undefined, outlineOffset: 10 }}>
      {s}
    </div>
  );
};

export const ticks = (n: number) => range(n);
