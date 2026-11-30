import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import SEGS_RAW from './segs.json';

export const SLUG = '2026-11-19-light-grid-toggle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GREEN = C.primary;
export const VIO = C.violet;
export const OK = C.green;
export const ERR = C.red;
export const INK = C.ink;
export const ON = '#ffd23f';
export const OFF = '#e3e6ea';
export const ODD_BG = '#ffe9a3';
export const EVEN_BG = '#d9dde3';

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
/** Start frame of the first voiced segment of line i. */
export const voiceStart = (scene: Scene, i: number, off = 0) => {
  const v = SEGS[`${scene.id}:${i}`];
  return scene.lines[i].from + (v ? v[0][0] : 0) + off;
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

/** KaTeX at (x, y); `center` puts x at the middle. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end, tex, size = 58, color = INK, center,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Maths built from pieces that appear one by one (layout never shifts). */
export const Pieces: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; center?: boolean; start?: number; end?: number; lastColor?: string; gap?: number }> = ({
  x, y, items, size = 62, color = INK, center, start, end, lastColor, gap = 16,
}) => {
  const f = useCurrentFrame();
  const o = (start === undefined ? 1 : ease(f, start, 8)) * (end === undefined ? 1 : 1 - ease(f, end, 10));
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

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; textColor?: string; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 46, center, textColor = '#fff', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: textColor, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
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

/** Round answer badge, in empty space. */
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

const CH = ['1', '4', '6', '7', '16'];
/** The five answer choices; `pulse[i]` = frame to pulse choice i, `hi` = highlighted (green) choice from `hiAt`. */
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: number; pulse?: number[]; hi?: number; hiAt?: number; center?: boolean; end?: number }> = ({
  x, y, size = 52, start = -10, pulse, hi, hiAt = 0, center = true, end,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: o, transform: center ? 'translateX(-50%)' : undefined }}>
      {CH.map((c, i) => {
        const on = hi === i ? ease(f, hiAt, 8) : 0;
        const pu = pulse ? ease(f, pulse[i], 6) * (1 - ease(f, pulse[i] + 10, 16)) : 0;
        return (
          <div
            key={i}
            style={{
              background: on > 0.02 ? `rgba(33,196,93,${0.22 * on})` : C.card,
              borderRadius: 18,
              padding: '8px 22px',
              fontSize: size,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              border: `5px solid ${on > 0.02 ? C.green : pu > 0.02 ? `rgba(12,194,129,${pu})` : 'transparent'}`,
              transform: `scale(${1 + 0.07 * pu + 0.1 * on})`,
            }}
          >
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the light grid ----------
export type Cell = {
  on?: boolean;
  /** frame the bulb last flipped (scale pulse for 6 frames) */
  pulseAt?: number;
  /** press mark: appears at this frame (and goes at markEnd) */
  mark?: number;
  markEnd?: number;
  markColor?: string;
  /** second (outer) mark ring, for a light pressed in two crosses */
  mark2?: number;
  mark2Color?: string;
  /** glow ring (a highlighted mark) */
  glow?: [number, number][];
  /** pale purple tint on the whole cell over [start, end] */
  tint?: [number, number];
  /** hit badge */
  badge?: { text: string; tone: 'odd' | 'even' | 'plain' | 'red'; start: number; end?: number };
  /** dashed yellow target ring */
  target?: number;
  targetEnd?: number;
  /** empty dashed ring (a missing press) */
  missing?: number;
  /** red X over the target */
  cross?: number;
  /** faint "off" tag */
  offTag?: number;
  /** small toggle chip (sol2 L1) */
  toggle?: [number, number];
  /** red strike over the press mark */
  strike?: number;
  /** "+2" label */
  plus2?: number;
  /** dim the whole cell to this opacity */
  dim?: number;
};

export const flipState = (f: number, flips: number[] | undefined, base = false): { on: boolean; pulseAt?: number } => {
  if (!flips || flips.length === 0) return { on: base };
  let n = 0;
  let last: number | undefined;
  for (const t of flips) {
    if (t <= f) {
      n++;
      last = t;
    }
  }
  return { on: base !== (n % 2 === 1), pulseAt: last };
};

/** All presses -> per-cell flip lists. press = [r, c, frame] */
export const pressFlips = (presses: [number, number, number][]): number[][][] => {
  const fl: number[][][] = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => [] as number[]));
  for (const [pr, pc, t] of presses) for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (r === pr || c === pc) fl[r][c].push(t);
  return fl;
};

/** Hits per cell for a set of pressed lights. */
export const hits = (pressed: [number, number][]): number[][] =>
  Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => pressed.filter(([pr, pc]) => pr === r || pc === c).length));

const bump = (f: number, t: number | undefined) => {
  if (t === undefined) return 0;
  const d = f - t;
  return d < 0 || d > 8 ? 0 : Math.sin((d / 8) * Math.PI);
};

/** A 4 x 4 grid of bulbs. `cells` has 16 entries (row-major). Everything scales with `cell` (150 = full size). */
export const LightGrid: React.FC<{ x: number; y: number; cell?: number; cells: Cell[]; opacity?: number }> = ({ x, y, cell = 150, cells, opacity = 1 }) => {
  const f = useCurrentFrame();
  const k = cell / 150;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 4 * cell, height: 4 * cell, opacity }}>
      {cells.map((c, i) => {
        const r = Math.floor(i / 4);
        const col = i % 4;
        const b = bump(f, c.pulseAt);
        const sc = 1 + 0.22 * b;
        const tint = c.tint ? ease(f, c.tint[0], 6) * (1 - ease(f, c.tint[1], 8)) : 0;
        const mk = c.mark === undefined ? 0 : ease(f, c.mark, 8) * (c.markEnd === undefined ? 1 : 1 - ease(f, c.markEnd, 8));
        const mk2 = c.mark2 === undefined ? 0 : ease(f, c.mark2, 8);
        const gl = c.glow ? Math.max(0, ...c.glow.map(([a, b]) => ease(f, a, 6) * (1 - ease(f, b, 8)))) : 0;
        const bd = c.badge ? (c.badge.start < 0 ? 1 : pop(f, c.badge.start)) * (c.badge.end === undefined ? 1 : 1 - ease(f, c.badge.end, 8)) : 0;
        const tg = c.target === undefined ? 0 : ease(f, c.target, 10) * (c.targetEnd === undefined ? 1 : 1 - ease(f, c.targetEnd, 8));
        const ms = c.missing === undefined ? 0 : ease(f, c.missing, 10);
        const cr = c.cross === undefined ? 0 : ease(f, c.cross, 8);
        const ot = c.offTag === undefined ? 0 : ease(f, c.offTag, 10);
        const tgl = c.toggle ? ease(f, c.toggle[0], 8) * (1 - ease(f, c.toggle[1], 8)) : 0;
        const st = c.strike === undefined ? 0 : ease(f, c.strike, 10);
        const p2 = c.plus2 === undefined ? 0 : pop(f, c.plus2);
        const bulb = 100 * k;
        const lit = c.on ? 1 : 0;
        const tone = c.badge?.tone;
        const chipBg = tone === 'odd' ? ODD_BG : tone === 'even' ? EVEN_BG : tone === 'red' ? 'rgba(239,67,67,0.18)' : '#fff';
        const chipBd = tone === 'odd' ? ON : tone === 'even' ? '#9aa0a6' : tone === 'red' ? ERR : C.line;
        return (
          <div key={i} style={{ position: 'absolute', left: col * cell, top: r * cell, width: cell, height: cell, opacity: c.dim === undefined ? 1 : c.dim }}>
            <div style={{ position: 'absolute', left: 6 * k, top: 6 * k, width: cell - 12 * k, height: cell - 12 * k, borderRadius: 24 * k, background: C.card, boxShadow: '0 3px 12px rgba(30,40,80,0.07)' }} />
            {tint > 0.01 && <div style={{ position: 'absolute', left: 6 * k, top: 6 * k, width: cell - 12 * k, height: cell - 12 * k, borderRadius: 24 * k, background: VIO, opacity: 0.2 * tint }} />}
            {tg > 0.01 && <div style={{ position: 'absolute', left: 14 * k, top: 14 * k, width: cell - 28 * k, height: cell - 28 * k, borderRadius: '50%', border: `${6 * k}px dashed #e0a800`, opacity: tg }} />}
            {ms > 0.01 && <div style={{ position: 'absolute', left: 14 * k, top: 14 * k, width: cell - 28 * k, height: cell - 28 * k, borderRadius: '50%', border: `${6 * k}px dashed ${GREEN}`, opacity: 0.8 * ms }} />}
            <div
              style={{
                position: 'absolute',
                left: (cell - bulb) / 2,
                top: (cell - bulb) / 2,
                width: bulb,
                height: bulb,
                borderRadius: '50%',
                background: lit ? ON : OFF,
                border: lit ? `${3 * k}px solid #f2b600` : `${3 * k}px solid #b9bfc7`,
                boxShadow: lit ? `0 0 ${34 * k}px ${12 * k}px rgba(255,210,63,0.6)` : 'none',
                transform: `scale(${sc})`,
                boxSizing: 'border-box',
              }}
            />
            {ot > 0.01 && (
              <div style={{ position: 'absolute', left: 0, top: cell - 34 * k, width: cell, textAlign: 'center', fontSize: 26 * k + 4, fontWeight: 800, color: C.muted, opacity: ot * 0.8 }}>off</div>
            )}
            {mk > 0.01 && (
              <>
                <div style={{ position: 'absolute', left: (cell - 128 * k) / 2, top: (cell - 128 * k) / 2, width: 128 * k, height: 128 * k, borderRadius: '50%', border: `${9 * k}px solid ${c.markColor ?? GREEN}`, boxSizing: 'border-box', opacity: mk, transform: `scale(${0.8 + 0.2 * mk})`, boxShadow: gl > 0.01 ? `0 0 ${24 * k}px ${10 * k}px ${c.markColor ?? GREEN}` : undefined }} />
                <div style={{ position: 'absolute', left: cell / 2 + 40 * k, top: cell / 2 + 40 * k, width: 22 * k, height: 22 * k, borderRadius: '50%', background: c.markColor ?? GREEN, opacity: mk }} />
              </>
            )}
            {mk2 > 0.01 && (
              <div style={{ position: 'absolute', left: (cell - 144 * k) / 2, top: (cell - 144 * k) / 2, width: 144 * k, height: 144 * k, borderRadius: '50%', border: `${7 * k}px solid ${c.mark2Color ?? VIO}`, boxSizing: 'border-box', opacity: mk2 }} />
            )}
            {st > 0.01 && <div style={{ position: 'absolute', left: 10 * k, top: cell / 2 - 5, width: (cell - 20 * k) * st, height: 10, borderRadius: 5, background: ERR, transform: 'rotate(-35deg)', transformOrigin: 'center' }} />}
            {tgl > 0.01 && (
              <div style={{ position: 'absolute', left: cell / 2 - 28 * k, top: cell - 25 * k, width: 56 * k, height: 22 * k, borderRadius: 999, background: C.line, opacity: tgl }}>
                <div style={{ position: 'absolute', left: ((i * 7) % 3 === 0 ? 4 : 30) * k, top: 2 * k, width: 18 * k, height: 18 * k, borderRadius: '50%', background: GREEN }} />
              </div>
            )}
            {cr > 0.01 && (
              <svg width={cell} height={cell} viewBox="0 0 150 150" style={{ position: 'absolute', left: 0, top: 0, opacity: cr }}>
                <path d="M40 40 L110 110 M110 40 L40 110" stroke={ERR} strokeWidth={14} strokeLinecap="round" />
              </svg>
            )}
            {p2 > 0.01 && (
              <div style={{ position: 'absolute', left: 4 * k, top: -2 * k, padding: '0 8px', borderRadius: 14, background: C.card, border: `3px solid ${VIO}`, color: VIO, fontSize: 48, fontWeight: 900, lineHeight: 1.1, transform: `scale(${p2})`, whiteSpace: 'nowrap' }}>+2</div>
            )}
            {bd > 0.01 && c.badge && (
              <div style={{ position: 'absolute', right: -6 * k, top: -8 * k, minWidth: 64, height: 58, boxSizing: 'border-box', padding: '0 10px', borderRadius: 18, background: chipBg, border: `4px solid ${chipBd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1, color: INK, transform: `scale(${bd})`, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(30,40,80,0.15)' }}>
                {c.badge.text}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Empty cells (16 default objects). */
export const blank = (): Cell[] => Array.from({ length: 16 }, () => ({}));

export type MK = { r: number; c: number; start: number; end?: number; color?: string };
/** Put press marks on cells; a second mark on the same cell becomes the outer ring. */
export const applyMarks = (cells: Cell[], list: MK[]) => {
  for (const m of list) {
    const cell = cells[m.r * 4 + m.c];
    if (cell.mark === undefined) {
      cell.mark = m.start;
      cell.markEnd = m.end;
      cell.markColor = m.color;
    } else {
      cell.mark2 = m.start;
      cell.mark2Color = m.color;
    }
  }
};
export const addGlow = (cells: Cell[], r: number, c: number, a: number, b: number) => {
  const cell = cells[r * 4 + c];
  cell.glow = [...(cell.glow ?? []), [a, b]];
};
/** Marks for the cross of (r0, c0): its row first (left to right), then its column (top to bottom). */
export const crossMarks = (r0: number, c0: number, t0: number, step: number, color?: string, end?: number, tCol?: number): MK[] => {
  const out: MK[] = [];
  let i = 0;
  for (let c = 0; c < 4; c++) out.push({ r: r0, c, start: t0 + i++ * step, end, color });
  let j = 0;
  for (let r = 0; r < 4; r++) if (r !== r0) out.push({ r, c: c0, start: (tCol ?? t0 + i * step) + j++ * step, end, color });
  return out;
};
export const applyFlips = (cells: Cell[], f: number, fl: number[][][]) => {
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      const st = flipState(f, fl[r][c]);
      cells[r * 4 + c].on = st.on;
      cells[r * 4 + c].pulseAt = st.pulseAt;
    }
};
