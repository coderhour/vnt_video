import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-corner-six-middle-28';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- grid geometry
export type Geo = { n: number; cell: number; ox: number; oy: number };
export const G6: Geo = { n: 6, cell: 108, ox: 120, oy: 160 };
export const G5: Geo = { n: 5, cell: 108, ox: 120, oy: 160 };
export const G4: Geo = { n: 4, cell: 150, ox: 140, oy: 180 };
export const gx = (g: Geo, c: number) => g.ox + g.cell * (c - 1);
export const gy = (g: Geo, r: number) => g.oy + g.cell * (r - 1);

/** Sideways spots of a width-k square that contain column c, in an n-wide grid. */
const spot = (n: number, c: number, k: number) => Array.from({ length: n - k + 1 }, (_, i) => i + 1).filter((s) => s <= c && c < s + k).length;
export const spots = (c: number, n = 6) => Array.from({ length: n }, (_, i) => spot(n, c, i + 1));
export const val = (r: number, c: number, n = 6) => spots(r, n).reduce((a, s, i) => a + s * spot(n, c, i + 1), 0);

export type Fill = { r: number; c: number; color: string; s: number; e?: number; a?: number };
export type Num = { r: number; c: number; t: string; s: number; e?: number; color?: string };
export type Sq = { r: number; c: number; k: number; color?: string; w?: number; o?: number };
export type SqKey = { f: number; r: number; c: number; k: number };

/** Outline from keyframes: slides between spots of the same size, snaps when the size changes; k = 0 hides it. */
export const sqAt = (f: number, keys: SqKey[], tw = 5): Sq | null => {
  let i = -1;
  keys.forEach((kk, j) => { if (f >= kk.f) i = j; });
  if (i < 0 || keys[i].k === 0) return null;
  const cur = keys[i], prev = keys[i - 1];
  if (prev && prev.k === cur.k) {
    const p = ease(f, cur.f, tw);
    return { r: prev.r + (cur.r - prev.r) * p, c: prev.c + (cur.c - prev.c) * p, k: cur.k };
  }
  return cur;
};

/** One outline sliding through every spot of an m×m set of spots (row by row), between frames a and b. */
export const slideKeys = (n: number, k: number, a: number, b: number): SqKey[] => {
  const m = n - k + 1, N = m * m;
  return Array.from({ length: N }, (_, j) => ({ f: Math.round(a + ((b - a) * j) / N), r: 1 + Math.floor(j / m), c: 1 + (j % m), k }));
};

export const allCells = (n: number) => Array.from({ length: n * n }, (_, i) => [1 + Math.floor(i / n), 1 + (i % n)] as const);

export const Board: React.FC<{ g: Geo; fills?: Fill[]; nums?: Num[]; sq?: (Sq | null)[]; qs?: number; qEnd?: number; children?: React.ReactNode }> = ({ g, fills = [], nums = [], sq = [], qs, qEnd, children }) => {
  const f = useCurrentFrame();
  const fs = g.cell >= 150 ? 84 : 58;
  return (
    <Svg>
      {allCells(g.n).map(([r, c]) => (
        <rect key={`${r}-${c}`} x={gx(g, c)} y={gy(g, r)} width={g.cell} height={g.cell} fill="#fff" stroke={C.line} strokeWidth={4} />
      ))}
      {fills.map((q, i) => {
        const o = win(f, q.s, q.e) * (q.a ?? 0.3);
        return o > 0 ? <rect key={i} x={gx(g, q.c)} y={gy(g, q.r)} width={g.cell} height={g.cell} fill={q.color} opacity={o} /> : null;
      })}
      <rect x={g.ox} y={g.oy} width={g.cell * g.n} height={g.cell * g.n} fill="none" stroke={C.muted} strokeWidth={5} />
      {qs !== undefined && allCells(g.n).map(([r, c]) => {
        if (nums.some((n) => n.r === r && n.c === c && f >= n.s)) return null;
        const o = win(f, qs, qEnd) * 0.5;
        return o > 0 ? <text key={`q${r}-${c}`} x={gx(g, c) + g.cell / 2} y={gy(g, r) + g.cell / 2 + fs / 3} fontSize={fs} fontWeight={900} textAnchor="middle" fill={C.muted} opacity={o}>?</text> : null;
      })}
      {nums.map((n, i) => {
        const o = win(f, n.s, n.e);
        const sc = 0.7 + 0.3 * ease(f, n.s, 8);
        return o > 0 ? (
          <text key={i} x={gx(g, n.c) + g.cell / 2} y={gy(g, n.r) + g.cell / 2 + fs / 3} fontSize={fs} fontWeight={900} textAnchor="middle" fill={n.color ?? C.ink} opacity={o} transform={`translate(${gx(g, n.c) + g.cell / 2} ${gy(g, n.r) + g.cell / 2}) scale(${sc}) translate(${-(gx(g, n.c) + g.cell / 2)} ${-(gy(g, n.r) + g.cell / 2)})`}>{n.t}</text>
        ) : null;
      })}
      {children}
      {sq.map((s, i) => s && (
        <rect key={`sq${i}`} x={gx(g, s.c)} y={gy(g, s.r)} width={g.cell * s.k} height={g.cell * s.k} rx={4} fill="none" stroke={s.color ?? C.amber} strokeWidth={s.w ?? 13} opacity={s.o ?? 1} />
      ))}
    </Svg>
  );
};

// ---------------------------------------------------------------- text helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w = 960, align = 'left' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; strike?: number; glow?: boolean; children: React.ReactNode }> = ({ x, y, w, start, end, border = C.line, size = 50, strike, glow, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const st = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o * (1 - 0.5 * st), transform: `translateY(${(1 - o) * 14}px)`, background: C.card, border: `5px solid ${border}`, borderRadius: 24, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: glow ? `0 0 0 8px ${border}33` : '0 4px 14px rgba(30,40,80,0.07)' }}>
      {children}
      {st > 0 && <div style={{ position: 'absolute', left: 20, right: 20, top: '50%', height: 8, borderRadius: 4, background: C.red, transform: `scaleX(${st})`, transformOrigin: 'left' }} />}
    </div>
  );
};

/** A row of numbers in columns (header and values), each number with its own start frame. */
export const NumRow: React.FC<{ x: number; y: number; label?: string; labelW?: number; vals: string[]; starts: number[]; end?: number; step?: number; size?: number; color?: string; lit?: (i: number) => number; litColor?: string }> = ({ x, y, label, labelW = 300, vals, starts, end, step = 100, size = 56, color = C.ink, lit, litColor = C.primary }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, height: size * 1.4 }}>
      {label && <Lbl x={0} y={0} end={end} start={Math.min(...starts) - 6} size={size * 0.7} w={labelW} color={C.muted}>{label}</Lbl>}
      {vals.map((v, i) => {
        const l = lit ? ease(f, lit(i), 8) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: (label ? labelW : 0) + i * step, top: 0, width: step - 12, textAlign: 'center', opacity: win(f, starts[i], end), transform: `scale(${1 + 0.18 * l})`, color: l > 0 ? litColor : color, background: l > 0 ? `${litColor}22` : 'transparent', borderRadius: 14 }}>{v}</div>
        );
      })}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const CHOICES = ['\\dfrac{91}{9}', '\\dfrac{91}{6}', '\\dfrac{140}{9}', '\\dfrac{35}{2}', '\\dfrac{91}{4}'];
export type Light = { s: number; color: string } | null;
export const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; show?: number; lights?: Light[]; dim?: boolean }> = ({ x, y, w = 1000, size = 48, show = 0, lights = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: ease(f, show, 10) }}>
      {CHOICES.map((c, i) => {
        const L = lights[i];
        const lit = L ? ease(f, L.s, 8) : 0;
        const col = L ? L.color : C.line;
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.05 * lit})`, background: lit > 0 && L?.color === C.green ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${lit > 0 ? col : C.line}`, borderRadius: 20, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: lit > 0 ? col : C.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

export const PROMPT6 = 'One of the 36 unit squares of a 6 × 6 grid is chosen at random. What is the expected number of squares of any size, with sides on the grid lines, that contain the chosen unit square?';
export const PROMPT4 = 'One of the 16 unit squares of a 4 × 4 grid is chosen at random. What is the expected number of squares of any size, with sides on the grid lines, that contain the chosen unit square?';

/** The question card (right panel). marks = start frames for "expected number" and "contain". */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; four?: boolean }> = ({ x, y, w, size = 44, marks = [NEVER, NEVER], four }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {four ? 'One of the 16 unit squares of a 4 × 4 grid is chosen at random. ' : 'One of the 36 unit squares of a 6 × 6 grid is chosen at random. '}
    What is the <Mark on={marks[0]}>expected number</Mark> of squares of any size, with sides on the grid lines, that <Mark on={marks[1]}>contain</Mark> the chosen unit square?
  </div>
);

export const Counter: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, fontSize: 60, fontWeight: 900, color: C.amber, whiteSpace: 'nowrap' }}>{children}</div>;
};
export type { Scene };

import { Audio, Sequence } from 'remotion';
/** Soft chime from frame `s` (the end of the answer line, so it never covers the spoken number). */
export const Chime: React.FC<{ s: number }> = ({ s }) => (
  <Sequence from={s} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
export const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames;
