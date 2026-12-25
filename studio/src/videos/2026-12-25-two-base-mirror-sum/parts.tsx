import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { at } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-two-base-mirror-sum';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = at;
export const CR = C.red;
export const CG = C.green;
export const BASE: Record<number, string> = { 3: '#7b61ff', 4: '#0cc281', 5: '#f59e0b' };
export const NEVER = 1e9;

/** Visible from `from` (fades in) until `to` (fades out). */
export const Fade: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = NEVER, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Box: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 980, start, color, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, ...fadeUp(f, start), ...(color ? { borderLeft: `10px solid ${color}` } : {}), background: C.card, borderRadius: 22, padding: '14px 28px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', fontSize: 44, fontWeight: 700, lineHeight: 1.3, ...style }}>
      {children}
    </div>
  );
};

/** Plain text/maths placed at x, y (no card), fades up at `start`. */
export const Tx: React.FC<{ x: number; y: number; start: number; tex?: string; size?: number; color?: string; children?: React.ReactNode; w?: number; weight?: number; align?: 'left' | 'center' }> = ({ x, y, start, tex, size = 52, color = C.ink, children, w, weight = 800, align = 'left' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...fadeUp(f, start) }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : children}
    </div>
  );
};

export const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.red} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** Digit tiles with the base's coloured frame, small-caps label on the left and the decimal value on the right. */
export const Tiles: React.FC<{
  x: number; y: number; d: string[]; base: 3 | 4 | 5; start: number; size?: number; places?: string[]; label?: boolean; value?: string; step?: number;
  ring?: { at: number; color: string; idx?: number[] }; glow?: { at: number; idx: number[] }; covered?: number[]; strike?: { at: number; idx: number[] }; valueColor?: string;
}> = ({ x, y, d, base, start, size = 84, places, label = true, value, step = 5, ring, glow, covered = [], strike, valueColor = C.ink }) => {
  const f = useCurrentFrame();
  const col = BASE[base];
  const g = 10;
  const widths = d.map((s) => Math.max(size, s.length * size * 0.36 + 28));
  const xs: number[] = [];
  let cx = x + (label ? 190 : 0);
  for (const w of widths) { xs.push(cx); cx += w + g; }
  const gl = glow ? ease(f, glow.at, 10) : 0;
  return (
    <>
      {label && (
        <div style={{ position: 'absolute', left: x, top: y + size / 2 - 24, width: 180, fontSize: 38, fontWeight: 900, color: col, letterSpacing: 2, textTransform: 'uppercase', ...fadeUp(f, start) }}>base {base}</div>
      )}
      {d.map((s, i) => {
        const st = start + i * step;
        const ringOn = ring && (!ring.idx || ring.idx.includes(i)) ? ease(f, ring.at, 10) : 0;
        const glowOn = glow?.idx.includes(i) ? gl : 0;
        const cov = covered.includes(i);
        const struck = strike?.idx.includes(i) ? ease(f, strike.at, 10) : 0;
        return (
          <div key={i}>
            {places && places[i] && (
              <div style={{ position: 'absolute', left: xs[i], top: y - 46, width: widths[i], textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.muted, ...fadeUp(f, st) }}>{places[i]}</div>
            )}
            <div
              style={{
                position: 'absolute', left: xs[i], top: y, width: widths[i], height: size, borderRadius: 16, boxSizing: 'border-box',
                background: cov ? '#eceef4' : '#fff', border: `6px solid ${ringOn > 0.5 ? ring!.color : col}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: Math.round(size * 0.62), fontWeight: 900, color: cov ? C.muted : C.ink,
                boxShadow: glowOn > 0 ? `0 0 ${30 * glowOn}px ${10 * glowOn}px rgba(12,194,129,0.55)` : '0 4px 12px rgba(30,40,80,0.08)',
                ...fadeUp(f, st, 10),
              }}
            >
              {s}
              {struck > 0 && <div style={{ position: 'absolute', left: 4, right: 4, top: size / 2 - 4, height: 8, background: C.red, borderRadius: 4, transform: `scaleX(${struck})`, transformOrigin: 'left' }} />}
            </div>
          </div>
        );
      })}
      {value && <div style={{ position: 'absolute', left: cx + 8, top: y + size / 2 - 38, whiteSpace: 'nowrap', fontSize: 62, fontWeight: 900, color: valueColor, ...fadeUp(f, start + d.length * step) }}>{value}</div>}
    </>
  );
};

/** Curved arrow / arc under a row of tiles (from x1 to x2, dropping `h`). */
export const Arc: React.FC<{ x1: number; x2: number; y: number; h?: number; color: string; start: number; arrow?: boolean }> = ({ x1, x2, y, h = 60, color, start, arrow }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const len = (x2 - x1) * 1.6 + h * 2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + h * 2} ${x2} ${y}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      {arrow && p > 0.9 && <path d={`M${x2 - 14} ${y + 16} L${x2} ${y} L${x2 + 14} ${y + 16}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

// ---------------------------------------------------------------- the list
export const ROWS: number[][] = [
  [1, 2],
  [4, 8],
  [10, 13, 16, 20, 23, 26],
  [28, 40, 52, 56, 68, 80],
  [82, 91, 100, 112, 121, 130, 142, 151, 160, 164, 173, 182, 194],
];
const GROUP: number[][] = [[2], [2], [3, 3], [3, 3], [3, 3, 3, 4]];
export type ChipState = 'crossed' | 'win' | 'glow';
export type StEntry = [ChipState, number, number?];
export type StateMap = Record<number, StEntry | StEntry[]>;
const resolve = (s: StEntry | StEntry[] | undefined, f: number): StEntry | undefined => {
  if (!s) return undefined;
  if (!Array.isArray(s[0])) return s as StEntry;
  const all = s as StEntry[];
  let r: StEntry | undefined;
  for (const e of all) if (f >= e[1]) r = e;
  return r;
};

const chipPos = (r: number, i: number) => {
  let gaps = 0, n = 0;
  for (const g of GROUP[r]) { if (i >= n + g) gaps++; n += g; }
  return { x: 270 + i * 118 + gaps * 14, y: 130 + r * 100 };
};

export const ChipBox: React.FC<{ x: number; y: number; n: number | string; show?: number; st?: [ChipState, number, number?]; w?: number; fs?: number; h?: number }> = ({ x, y, n, show = 0, st, w = 104, fs = 44, h = 78 }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 10);
  if (o <= 0) return null;
  const on = st && f >= st[1] && (st[2] === undefined || f < st[2]);
  const k = on ? st![0] : undefined;
  const p = on ? ease(f, st![1], 12) : 0;
  const bg = k === 'win' ? C.green : k === 'crossed' ? '#e6e8ee' : '#fff';
  const fg = k === 'win' ? '#fff' : k === 'crossed' ? '#a0a6b4' : C.ink;
  const bd = k === 'glow' ? C.green : k === 'win' ? C.green : C.line;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: bg, color: fg, border: `5px solid ${bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, opacity: o, transform: `translateY(${(1 - o) * 16}px) scale(${k === 'glow' ? 1 + 0.08 * p : 1})`, boxShadow: k === 'glow' ? '0 0 30px 6px rgba(12,194,129,0.5)' : '0 3px 10px rgba(30,40,80,0.07)' }}>
      {n}
      {k === 'crossed' && <div style={{ position: 'absolute', left: -2, right: -2, top: h / 2 - 5, height: 8, background: C.red, borderRadius: 4, transform: `scaleX(${p}) rotate(-8deg)`, transformOrigin: 'left' }} />}
    </div>
  );
};

/** THE LIST: five rows by base-3 length. `rowAt[r]` = frame the row appears (undefined = hidden), `chipAt[n]` overrides one chip. */
export const ListFig: React.FC<{ rowAt: (number | undefined)[]; chipAt?: Record<number, number>; st?: StateMap; boxRow?: { r: number; at: number }; rows?: number }> = ({ rowAt, chipAt = {}, st = {}, boxRow, rows = 5 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {ROWS.slice(0, rows).map((row, r) => {
        const ap = row.map((n) => chipAt[n] ?? rowAt[r] ?? NEVER);
        const first = Math.min(...ap);
        const o = ease(f, first, 10);
        return (
          <div key={r}>
            {first < NEVER && <div style={{ position: 'absolute', left: 80, top: 130 + r * 100, width: 180, fontSize: 36, lineHeight: 1.1, fontWeight: 800, color: C.muted, opacity: o }}>{r + 1} digit{r ? 's' : ''}<div style={{ fontSize: 32, color: BASE[3] }}>base 3</div></div>}
            {row.map((n, i) => {
              const p = chipPos(r, i);
              return <ChipBox key={n} x={p.x} y={p.y} n={n} show={ap[i]} st={resolve(st[n], f)} />;
            })}
          </div>
        );
      })}
      {boxRow && ease(f, boxRow.at, 12) > 0 && (
        <div style={{ position: 'absolute', left: 60, top: 130 + boxRow.r * 100 - 10, width: 1800, height: 98, border: `6px solid ${C.violet}`, borderRadius: 24, opacity: ease(f, boxRow.at, 12) }} />
      )}
    </>
  );
};

/** A row of decimal chips (variant). */
export const ChipRow: React.FC<{ x: number; y: number; ns: number[]; start: number; st?: StateMap; pitch?: number }> = ({ x, y, ns, start, st = {}, pitch = 140 }) => (
  <>
    {ns.map((n, i) => (
      <ChipBox key={n} x={x + i * pitch} y={y} n={n} show={start + i * 3} st={st[n] as StEntry | undefined} />
    ))}
  </>
);

export const ChoiceRow: React.FC<{ x: number; y: number; start: number; hl?: number; hlAt?: number; stagger?: (i: number) => number; items?: string[] }> = ({ x, y, start, hl, hlAt = 0, stagger, items = ['133', '142', '143', '153', '273'] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {items.map((c, i) => {
        const on = hl === i && f >= hlAt;
        return (
          <div key={i} style={{ ...fadeUp(f, stagger ? stagger(i) : start + i * 4, 10), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Red trap card. */
export const TrapCard: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; letter: string; sub: string; note?: React.ReactNode; children: React.ReactNode }> = ({ x, y, w = 880, h = 300, start, letter, sub, note, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `6px solid ${C.red}`, padding: '16px 28px', ...fadeUp(f, start), boxShadow: '0 8px 24px rgba(239,67,67,0.12)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: 14, padding: '2px 22px', fontSize: 52, fontWeight: 900 }}>{letter}</div>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.red }}>{sub}</div>
      </div>
      <div style={{ marginTop: 12, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 8 }}>{children}</div>
      {note && <div style={{ marginTop: 8 }}>{note}</div>}
    </div>
  );
};

export const Dashed: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ display: 'inline-block', border: `5px dashed ${C.red}`, borderRadius: 14, padding: '0 14px', fontSize: 52, fontWeight: 900, color: C.red }}>{children}</span>
);

/** A number left out of the sum: greyed, with a red strike. */
export const Gone: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ position: 'relative', display: 'inline-block', padding: '0 10px', fontSize: 52, fontWeight: 900, color: '#7d8494' }}>
    {children}
    <span style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 5, marginTop: -2, background: C.red, borderRadius: 3, transform: 'rotate(-8deg)' }} />
  </span>
);

export const clampN = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
void clamp;

export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
