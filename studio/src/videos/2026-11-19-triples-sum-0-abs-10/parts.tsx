import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import SEGS_RAW from './segs.json';

export const SLUG = '2026-11-19-triples-sum-0-abs-10';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const POS = C.primary;
export const NEG = C.violet;
export const ZERO = '#9aa0a6';
export const OK = C.green;
export const ERR = C.red;
export const INK = C.ink;

// ---------- timing from the WAV's voiced segments ----------
const SEGS = SEGS_RAW as Record<string, number[][]>;

/** Scene-relative frame where `needle` starts in line i: its character share mapped onto the voiced parts of the WAV. */
export const W = (scene: Scene, i: number, needle: string, off = 0) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in line ${i}: ${t}`);
  const v = SEGS[`${scene.id}:${i}`] ?? [[0, line.frames]];
  const tot = v.reduce((a, [x, y]) => a + (y - x), 0);
  let rem = (k / t.length) * tot;
  let fr = v[v.length - 1][1];
  for (const [x, y] of v) {
    if (rem <= y - x) {
      fr = x + rem;
      break;
    }
    rem -= y - x;
  }
  return line.from + Math.round(fr) + off;
};
/** Frame where the last voiced part of line i ends (chimes go here). */
export const endV = (scene: Scene, i: number, off = 0) => {
  const line = scene.lines[i];
  const v = SEGS[`${scene.id}:${i}`];
  return line.from + (v ? v[v.length - 1][1] : line.frames) + off;
};
/** Start frame of the k-th voiced segment of line i (after a pause: use it for the reveal). */
export const segStart = (scene: Scene, i: number, k: number, off = 0) => {
  const v = SEGS[`${scene.id}:${i}`];
  return scene.lines[i].from + (v ? v[Math.min(k, v.length - 1)][0] : 0) + off;
};

// ---------- basic layout pieces ----------
export const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
    {children}
  </svg>
);

/** Window opacity: fades in at a (a < 0 = already there), out at b. */
export const win = (f: number, a: number, b?: number) => (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));

export const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return o < 0.01 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end, size = 52, color = INK, weight = 800, center, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** KaTeX at (x, y); `center` puts x at the middle. `strike` draws a red line through it from that frame. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; strike?: number; dim?: number }> = ({
  x, y, start, end, tex, size = 58, color = INK, center, strike, dim,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * (dim === undefined ? 1 : 1 - 0.65 * ease(f, dim, 10));
  if (o < 0.005) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={size} color={color} />
        {sp > 0 && <div style={{ position: 'absolute', left: -14, top: '50%', height: 9, width: `calc(${sp * 100}% + 28px)`, background: ERR, borderRadius: 5, marginTop: -5 }} />}
      </div>
    </div>
  );
};

/** Maths built from pieces that appear one by one (layout never shifts). */
export const Pieces: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; center?: boolean; end?: number; lastColor?: string; gap?: number }> = ({
  x, y, items, size = 62, color = INK, center, end, lastColor, gap = 16,
}) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'center', whiteSpace: 'nowrap', opacity: o, transform: center ? 'translateX(-50%)' : undefined }}>
      {items.map(([tex, at], i) => {
        const p = ease(f, at, 10);
        return (
          <span key={i} style={{ opacity: p, transform: `scale(${0.9 + 0.1 * p})`, display: 'inline-block' }}>
            <Tex tex={tex} size={size} color={i === items.length - 1 && lastColor ? lastColor : color} />
          </span>
        );
      })}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = (start < 0 ? 1 : ease(f, start, 14)) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - o) * 24}px)`, ...style, opacity: o }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = NEG, size = 46, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** A coloured number tile (a member of a team). */
export const Tile: React.FC<{ v: string; color: string; x: number; y: number; start: number; end?: number; size?: number }> = ({ v, color, x, y, start, end, size = 104 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const s = start < 0 ? 1 : pop(f, start);
  if (o < 0.005 || s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.22, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, opacity: o, transform: `scale(${s})`, boxShadow: '0 6px 16px rgba(30,40,80,0.16)' }}>
      {v}
    </div>
  );
};

/** Empty dashed spot. */
export const Slot: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; ring?: string }> = ({ x, y, start, end, size = 104, ring }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.22, border: `5px ${ring ? 'solid' : 'dashed'} ${ring ?? C.muted}`, opacity: o }} />;
};

/** Team box (tinted, with a coloured tab). */
export const Team: React.FC<{ x: number; y: number; w: number; h: number; color: string; label: string; start: number; end?: number; o2?: number }> = ({ x, y, w, h, color, label, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${color}`, background: color === POS ? 'rgba(12,194,129,0.10)' : 'rgba(123,97,255,0.10)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 26, top: -34, background: color, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 44, fontWeight: 900 }}>{label}</div>
    </div>
  );
};

export const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 9, borderRadius: 5, background: ERR, transform: 'rotate(-1.5deg)', transformOrigin: 'left center' }} />;
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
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

/** Round badge (e.g. "6"), in empty space. */
export const Badge: React.FC<{ x: number; y: number; start: number; end?: number; text: string; color?: string; r?: number }> = ({ x, y, start, end, text, color = OK, r = 90 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 1.05, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 12px 30px rgba(30,40,80,0.2)', whiteSpace: 'nowrap' }}>
      {text}
    </div>
  );
};

const CH = ['12', '18', '24', '30', '36'];
/** The five answer choices; `pulse[i]` = frame to pulse choice i, `hi` = highlighted (green) choice from `hiAt`. */
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: number; pulse?: number[]; hi?: number; hiAt?: number; center?: boolean; end?: number }> = ({
  x, y, size = 52, start = -10, pulse, hi, hiAt = 0, center = true, end,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: o, transform: center ? 'translateX(-50%)' : undefined }}>
      {CH.map((c, i) => {
        const on = hi === i ? ease(f, hiAt, 8) : 0;
        const pu = pulse ? ease(f, pulse[i], 6) * (1 - ease(f, pulse[i] + 10, 16)) : 0;
        return (
          <div
            key={i}
            style={{
              background: on > 0.02 ? `rgba(33,196,93,${0.22 * on})` : C.card,
              borderRadius: 18,
              padding: '8px 24px',
              fontSize: size,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              border: `5px solid ${on > 0.02 ? C.green : pu > 0.02 ? `rgba(12,194,129,${pu})` : 'transparent'}`,
              transform: `scale(${1 + 0.07 * pu + 0.1 * on})`,
            }}
          >
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** The two rules, centred or left-anchored; `m1`/`m2` = frames at which each row is highlighted. */
export const Rules: React.FC<{ x: number; y1: number; y2: number; size: number; start?: number; m1?: number; m2?: number; ten?: string; center?: boolean; end?: number }> = ({
  x, y1, y2, size, start = -10, m1, m2, ten = '10', center = true, end,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  const hl = (m?: number): React.CSSProperties => {
    const p = m === undefined ? 0 : ease(f, m, 18);
    return { backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 14, padding: '2px 18px' };
  };
  const box = (y: number, m: number | undefined, tex: string) => (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={hl(m)}>
        <Tex tex={tex} size={size} />
      </div>
    </div>
  );
  return (
    <div style={{ opacity: o }}>
      {box(y1, m1, 'a + b + c = 0')}
      {box(y2, m2, `|a| + |b| + |c| = ${ten}`)}
    </div>
  );
};
