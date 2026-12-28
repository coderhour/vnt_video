import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, Step, XMark, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-domino-l-tiles-2x8';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------------------------------------------------------------- word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (skip = which word of the phrase, nth = which occurrence). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------------------------------------------------------------- board geometry
// Cells are [row, col]. Row 0 is the TOP row, col 0 the LEFT column (screen coordinates, y grows down).
type RC = [number, number];
type Org = { ox: number; oy: number; u: number };
const O = (ox: number, oy: number, u: number): Org => ({ ox, oy, u });
const cellXY = (o: Org, [r, c]: RC): Pt => [o.ox + (c + 0.5) * o.u, o.oy + (r + 0.5) * o.u];
const centroid = (o: Org, cells: RC[]): Pt => {
  const pts = cells.map((c) => cellXY(o, c));
  return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
};
const board = (cols: number, c0 = 0): RC[] => range(cols).flatMap((i) => [[0, c0 + i], [1, c0 + i]] as RC[]);

type Kind = 'D' | 'L';
const FILL: Record<Kind, string> = { D: C.primary, L: C.violet };
const EDGE: Record<Kind, string> = { D: '#078a5b', L: '#4f35d6' };

/** Outline polygon (clockwise on screen, grid units [col,row]) of a set of cells; collinear points removed. */
const outline = (cells: RC[]): Pt[] => {
  const all: [Pt, Pt][] = [];
  for (const [r, c] of cells) all.push([[c, r], [c + 1, r]], [[c + 1, r], [c + 1, r + 1]], [[c + 1, r + 1], [c, r + 1]], [[c, r + 1], [c, r]]);
  const has = new Set(all.map(([a, b]) => `${a}>${b}`));
  const keep = all.filter(([a, b]) => !has.has(`${b}>${a}`));
  const next = new Map(keep.map(([a, b]) => [`${a}`, b] as [string, Pt]));
  const start = keep[0][0];
  const pts: Pt[] = [start];
  let cur = next.get(`${start}`);
  while (cur && `${cur}` !== `${start}`) {
    pts.push(cur);
    cur = next.get(`${cur}`);
  }
  const n = pts.length;
  return pts.filter((p, i) => {
    const a = pts[(i + n - 1) % n];
    const b = pts[(i + 1) % n];
    return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
  });
};
/** Move every vertex of a clockwise rectilinear polygon inward by g (grid units). */
const inset = (pts: Pt[], g: number): Pt[] =>
  pts.map((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length];
    const b = pts[(i + 1) % pts.length];
    const n1 = [-Math.sign(p[1] - a[1]), Math.sign(p[0] - a[0])];
    const n2 = [-Math.sign(b[1] - p[1]), Math.sign(b[0] - p[0])];
    return [p[0] + g * (n1[0] + n2[0]), p[1] + g * (n1[1] + n2[1])] as Pt;
  });
const pathOf = (o: Org, cells: RC[], g: number) => 'M ' + inset(outline(cells), g).map(([x, y]) => `${o.ox + x * o.u} ${o.oy + y * o.u}`).join(' L ') + ' Z';

const win = (f: number, t0: number, t1?: number, d = 8) => ease(f, t0, d) * (t1 === undefined ? 1 : 1 - ease(f, t1, d));

// ---------------------------------------------------------------- tiles
const Cells: React.FC<{ cells: RC[]; o: Org; opacity?: number }> = ({ cells, o, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      {cells.map(([r, c]) => (
        <rect key={`${r},${c}`} x={o.ox + c * o.u} y={o.oy + r * o.u} width={o.u} height={o.u} fill="#fff" stroke="#c9cfdd" strokeWidth={Math.max(2, o.u * 0.03)} />
      ))}
    </g>
  );

/** One tile = one shape. It snaps into its cells (pop in place, never travels between cells). */
const Tile: React.FC<{ cells: RC[]; o: Org; kind: Kind; t0: number; t1?: number; ghost?: boolean; bad?: boolean }> = ({ cells, o, kind, t0, t1, ghost, bad }) => {
  const f = useCurrentFrame();
  const a = win(f, t0, t1);
  if (a <= 0) return null;
  const [cx, cy] = centroid(o, cells);
  const s = 0.9 + 0.1 * ease(f, t0, 8);
  const col = bad ? C.red : FILL[kind];
  return (
    <g opacity={a} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      <path
        d={pathOf(o, cells, 0.045)}
        fill={col}
        fillOpacity={ghost ? 0.14 : 0.72}
        stroke={ghost || bad ? col : EDGE[kind]}
        strokeWidth={Math.max(3, o.u * 0.05)}
        strokeLinejoin="round"
        strokeDasharray={ghost ? `${o.u * 0.12} ${o.u * 0.1}` : undefined}
      />
    </g>
  );
};

type TileSpec = { cells: RC[]; kind: Kind; t0: number; t1?: number };
const Tiles: React.FC<{ list: TileSpec[]; o: Org }> = ({ list, o }) => (
  <>
    {list.map((t, i) => (
      <Tile key={i} {...t} o={o} />
    ))}
  </>
);

/** Dashed soft outline round a set of empty cells. */
const Region: React.FC<{ cells: RC[]; o: Org; t0: number; t1?: number; color?: string }> = ({ cells, o, t0, t1, color = C.ink }) => {
  const f = useCurrentFrame();
  const a = win(f, t0, t1, 10);
  if (a <= 0) return null;
  const d = pathOf(o, cells, 0.02);
  return (
    <g opacity={a}>
      <path d={d} fill={color} fillOpacity={0.07} />
      <path d={d} fill="none" stroke={color} strokeWidth={5} strokeDasharray="14 10" strokeLinejoin="round" strokeOpacity={0.75} />
    </g>
  );
};

const HiCell: React.FC<{ cell: RC; o: Org; t0: number; t1?: number; color?: string }> = ({ cell, o, t0, t1, color = C.amber }) => {
  const f = useCurrentFrame();
  const a = win(f, t0, t1, 6);
  if (a <= 0) return null;
  const pulse = 0.6 + 0.4 * Math.abs(Math.sin((f - t0) / 7));
  return <rect x={o.ox + cell[1] * o.u + 4} y={o.oy + cell[0] * o.u + 4} width={o.u - 8} height={o.u - 8} fill={color} fillOpacity={0.28 * pulse} stroke={color} strokeWidth={Math.max(5, o.u * 0.07)} opacity={a} rx={6} />;
};

const Badge: React.FC<{ p: Pt; ok: boolean; t0: number; t1?: number; r?: number }> = ({ p, ok, t0, t1, r = 26 }) => {
  const f = useCurrentFrame();
  const a = win(f, t0, t1, 6);
  if (a <= 0) return null;
  const col = ok ? C.green : C.red;
  return (
    <g opacity={a} transform={`translate(${p[0]} ${p[1]}) scale(${0.6 + 0.4 * a})`}>
      <circle r={r} fill={col} stroke="#fff" strokeWidth={4} />
      {ok ? (
        <path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.38} L ${r * 0.5} ${-r * 0.35}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d={`M ${-r * 0.4} ${-r * 0.4} L ${r * 0.4} ${r * 0.4} M ${r * 0.4} ${-r * 0.4} L ${-r * 0.4} ${r * 0.4}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
};

/** The zigzag: an L, k lying dominoes alternating rows, then a closing L. Length k + 3. */
const zig = (k: number, flip = false, t0 = 0, dt = 4): TileSpec[] => {
  const F = (r: number) => (flip ? 1 - r : r);
  const out: Omit<TileSpec, 't0'>[] = [{ kind: 'L', cells: [[0, 0], [1, 0], [0, 1]] }];
  for (let j = 0; j < k; j++) {
    const row = j % 2 === 0 ? 1 : 0;
    out.push({ kind: 'D', cells: [[row, 1 + j], [row, 2 + j]] });
  }
  const cb = 1 + k;
  const rb = k % 2 === 0 ? 1 : 0;
  out.push({ kind: 'L', cells: [[rb, cb], [rb, cb + 1], [1 - rb, cb + 1]] });
  return out.map((t, i) => ({ ...t, cells: t.cells.map(([r, c]): RC => [F(r), c]), t0: t0 + i * dt }));
};
const LBOX = (r0: number, c0: number, missing: 'br' | 'bl' | 'tl' | 'tr'): RC[] => {
  const miss: RC = { br: [r0 + 1, c0 + 1] as RC, bl: [r0 + 1, c0] as RC, tl: [r0, c0] as RC, tr: [r0, c0 + 1] as RC }[missing];
  return ([[r0, c0], [r0, c0 + 1], [r0 + 1, c0], [r0 + 1, c0 + 1]] as RC[]).filter(([r, c]) => !(r === miss[0] && c === miss[1]));
};
const DOM_V = (c: number, r0 = 0): RC[] => [[r0, c], [r0 + 1, c]];
const DOM_H = (r: number, c: number): RC[] => [[r, c], [r, c + 1]];
/** A dominoes-only cover of the 2 x 8 board: standing, lying pair, lying pair, standing, lying pair. */
const DOM_COVER: RC[][] = [DOM_V(0), DOM_H(0, 1), DOM_H(1, 1), DOM_H(0, 3), DOM_H(1, 3), DOM_V(5), DOM_H(0, 6), DOM_H(1, 6)];

// ---------------------------------------------------------------- text bits
const Tag: React.FC<{ cx: number; y: number; t0: number; t1?: number; color?: string; bg?: string; size?: number; border?: boolean; children: React.ReactNode }> = ({
  cx, y, t0, t1, color = C.ink, bg = C.card, size = 48, border = true, children,
}) => {
  const f = useCurrentFrame();
  const a = win(f, t0, t1, 12);
  if (a <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - a) * 16}px)` }}>
      <div style={{ background: bg, color, border: border ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>{children}</div>
    </div>
  );
};

const Tx: React.FC<{ x: number; y: number; w?: number; t0: number; t1?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x, y, w = 900, t0, t1, size = 48, color = C.ink, weight = 800, align = 'left', children,
}) => {
  const f = useCurrentFrame();
  const a = win(f, t0, t1, 12);
  if (a <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: a, transform: `translateY(${(1 - a) * 18}px)` }}>
      {children}
    </div>
  );
};

const tc = (color: string, s: string) => `\\textcolor{${color}}{${s}}`;
const cP = C.primary;
const cB = C.blue;
const cV = C.violet;
const cA = C.amber;

type Piece = { tex: string; t: number; color?: string };
/** A line of maths built piece by piece on the voice. */
const Work: React.FC<{ x: number; y: number; pieces: Piece[]; size?: number; t1?: number; align?: 'left' | 'center'; gap?: number }> = ({ x, y, pieces, size = 60, t1, align = 'center', gap = 16 }) => {
  const f = useCurrentFrame();
  const o = t1 === undefined ? 1 : 1 - ease(f, t1, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - 900 : x, width: align === 'center' ? 1800 : undefined, top: y, display: 'flex', alignItems: 'center', justifyContent: align === 'center' ? 'center' : 'flex-start', gap, whiteSpace: 'nowrap', opacity: o }}>
      {pieces.map((p, i) => (
        <div key={i} style={fadeUp(f, p.t, 12)}>
          <Tex tex={p.tex} size={size} color={p.color ?? C.ink} />
        </div>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------- table
type TCell = { v: string; t: number; ph?: string; color?: string } | null;
type TRow = { label: string; cells: TCell[]; rowT?: number };
type TMark = { col: number; row: number; color: string; t0: number; t1?: number };
type TB = { x: number; y: number; labelW: number; colW: number; headH: number; rowH: number };
const tbX = (tb: TB, i: number) => tb.x + tb.labelW + i * tb.colW;
const tbBottom = (tb: TB, rows: number) => tb.y + tb.headH + rows * tb.rowH;
const TBL: TB = { x: 40, y: 130, labelW: 230, colW: 178, headH: 70, rowH: 120 };

const Table: React.FC<{ tb: TB; heads: string[]; head?: string; headT: number; colT?: number[]; rows: TRow[]; marks?: TMark[]; t1?: number; size?: number }> = ({
  tb, heads, head = 'length', headT, colT, rows, marks = [], t1, size = 64,
}) => {
  const f = useCurrentFrame();
  const out = t1 === undefined ? 1 : 1 - ease(f, t1, 10);
  if (out <= 0) return null;
  const pad = 5;
  const lab: React.CSSProperties = { position: 'absolute', left: tb.x, width: tb.labelW - 4, fontSize: 48, fontWeight: 800, color: C.muted, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' };
  return (
    <div style={{ opacity: out }}>
      <div style={{ ...lab, top: tb.y, height: tb.headH, ...fadeUp(f, headT) }}>{head}</div>
      {rows.map((r, ri) => (
        <div key={ri} style={{ ...lab, top: tb.y + tb.headH + ri * tb.rowH, height: tb.rowH, ...fadeUp(f, r.rowT ?? headT + 4) }}>
          {r.label}
        </div>
      ))}
      {heads.map((h, i) => {
        const ct = colT ? colT[i] : headT + i * 3;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: tbX(tb, i) + pad, top: tb.y + pad, width: tb.colW - 2 * pad, height: tb.headH - 2 * pad, borderRadius: 14, background: '#e9ecf5', color: C.ink, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, ct) }}>{h}</div>
            {rows.map((r, ri) => {
              const c = r.cells[i];
              const showV = c !== null && c !== undefined && f >= c.t;
              const s = c ? pop(f, c.t) : 1;
              return (
                <div key={ri} style={{ position: 'absolute', left: tbX(tb, i) + pad, top: tb.y + tb.headH + ri * tb.rowH + pad, width: tb.colW - 2 * pad, height: tb.rowH - 2 * pad, borderRadius: 14, background: C.card, border: `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, ct, 12) * (r.rowT === undefined ? 1 : ease(f, r.rowT, 10)) }}>
                  {c && (
                    <span style={{ fontSize: size, fontWeight: 900, color: showV ? (c.color ?? C.ink) : C.muted, transform: showV ? `scale(${s})` : undefined, opacity: showV || c.ph ? 1 : 0 }}>
                      {showV ? c.v : c.ph}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
      {marks.map((m, i) => {
        const a = win(f, m.t0, m.t1, 8);
        if (a <= 0) return null;
        return <div key={i} style={{ position: 'absolute', left: tbX(tb, m.col) + 1, top: tb.y + tb.headH + m.row * tb.rowH + 1, width: tb.colW - 2, height: tb.rowH - 2, borderRadius: 16, border: `8px solid ${m.color}`, opacity: a, boxSizing: 'border-box' }} />;
      })}
    </div>
  );
};

/** Brackets under table cells (a..b inclusive) with a stem, coloured like the term in the sum. */
type BGroup = { a: number; b: number; color: string; t0: number; t1?: number };
const Brackets: React.FC<{ tb: TB; rows: number; groups: BGroup[] }> = ({ tb, rows, groups }) => {
  const f = useCurrentFrame();
  const y0 = tbBottom(tb, rows) + 8;
  return (
    <Stage>
      {groups.map((g, i) => {
        const a = win(f, g.t0, g.t1, 8);
        if (a <= 0) return null;
        const x1 = tbX(tb, g.a) + 14;
        const x2 = tbX(tb, g.b + 1) - 14;
        const xm = (x1 + x2) / 2;
        return <path key={i} d={`M ${x1} ${y0} V ${y0 + 18} H ${x2} V ${y0} M ${xm} ${y0 + 18} V ${y0 + 46}`} stroke={g.color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={a} />;
      })}
    </Stage>
  );
};

/** ways for lengths 0 to 8 (verify.py) */
const F8 = [1, 1, 2, 5, 11, 24, 53, 117, 258];

// ---------------------------------------------------------------- shared small pieces
const Fade: React.FC<{ t1?: number; t0?: number; children: React.ReactNode }> = ({ t1, t0, children }) => {
  const f = useCurrentFrame();
  const a = (t0 === undefined ? 1 : ease(f, t0, 10)) * (t1 === undefined ? 1 : 1 - ease(f, t1, 10));
  return a <= 0 ? null : <g opacity={a}>{children}</g>;
};

const Chk: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800, ...fadeUp(f, start) }}>
      <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={C.primary} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

/** Highlight on a stretch of the question text. */
const Hl: React.FC<{ t?: number; t1?: number; children: React.ReactNode }> = ({ t, t1, children }) => {
  const f = useCurrentFrame();
  const a = t === undefined ? 0 : win(f, t, t1, 8);
  return <span style={{ background: `rgba(255, 190, 40, ${0.45 * a})`, borderRadius: 8, padding: '0 6px' }}>{children}</span>;
};

/** The bank question, word for word. */
const QCard: React.FC<{ t0: number; h0?: [number, number?]; h1?: [number, number?]; h2?: [number, number?] }> = ({ t0, h0, h1, h2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 125, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '18px 36px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...fadeUp(f, t0) }}>
      A <Hl t={h0?.[0]} t1={h0?.[1]}><Tex tex="2\times 8" size={56} /> board</Hl> is to be covered, with no gaps or overlaps, by pieces of two kinds:{' '}
      <Hl t={h1?.[0]} t1={h1?.[1]}>
        <Tex tex="1\times 2" size={56} /> dominoes
      </Hl>{' '}
      (placed either way) and{' '}
      <Hl t={h2?.[0]} t1={h2?.[1]}>L-shaped pieces</Hl> made of three squares (a <Tex tex="2\times 2" size={56} /> square with one square removed, in any of its four turns). How many coverings are there?
    </div>
  );
};

const CH = ['34', '117', '234', '258', '280'];
/** The five choices. hi = amber while being read; red / green = frame the chip turns that colour. */
const Chips: React.FC<{ x: number; y: number; t0: (i: number) => number; hi?: Record<number, [number, number]>; red?: Record<number, number>; green?: Record<number, number> }> = ({ x, y, t0, hi = {}, red = {}, green = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((v, i) => {
        const r = red[i] !== undefined ? ease(f, red[i], 10) : 0;
        const g = green[i] !== undefined ? ease(f, green[i], 10) : 0;
        const h = hi[i] ? win(f, hi[i][0], hi[i][1], 8) : 0;
        const col = r > 0 ? C.red : g > 0 ? C.green : h > 0 ? C.amber : C.ink;
        const bg = r > 0 ? 'rgba(239,67,67,0.12)' : g > 0 ? 'rgba(33,196,93,0.16)' : h > 0 ? 'rgba(255,190,40,0.2)' : C.card;
        return (
          <div key={i} style={{ ...fadeUp(f, t0(i), 10), boxSizing: 'border-box', borderRadius: 20, background: bg, border: `5px solid ${r > 0 || g > 0 || h > 0 ? col : 'transparent'}`, color: col, padding: '4px 24px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

/** Where the board sits in intro, question and the first pause. */
const QB = O(620, 478, 85);

// ================================================================= scenes

const Intro: SceneComponent = ({ scene }) => {
  const gone = at(scene, 1, 0);
  const l1 = wf(scene, 1, 'l shaped');
  return (
    <>
      <QCard t0={6} />
      <Stage>
        <Cells cells={board(8)} o={QB} />
        <Tiles o={QB} list={DOM_COVER.map((cells, i) => ({ cells, kind: 'D' as Kind, t0: 14 + i * 11, t1: gone }))} />
        <Tile cells={LBOX(0, 0, 'br')} o={QB} kind="L" t0={l1} />
      </Stage>
      <Tag cx={960} y={662} t0={wf(scene, 0, 'thirty four')} t1={gone} color={C.primary}>dominoes only: 34 ways</Tag>
      <Tag cx={960} y={662} t0={wf(scene, 1, 'how many')} color={C.violet}>with L pieces: ?</Tag>
      <Chips x={410} y={748} t0={(i) => 120 + i * 12} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const S1 = O(1400, 520, 70);
  const S2 = O(1620, 500, 70);
  return (
    <>
      <QCard
        t0={0}
        h0={[wf(scene, 0, 'two by eight'), wf(scene, 0, 'be covered')]}
        h1={[wf(scene, 1, 'one by two'), wf(scene, 1, 'and', 0, 0)]}
        h2={[wf(scene, 1, 'l shaped'), wf(scene, 1, 'pieces', 0, 1)]}
      />
      <Stage>
        <Cells cells={board(8)} o={QB} />
        <Tile cells={DOM_H(0, 0)} o={S1} kind="D" t0={wf(scene, 1, 'dominoes')} />
        <Tile cells={LBOX(0, 0, 'br')} o={S2} kind="L" t0={wf(scene, 1, 'l shaped')} />
      </Stage>
      <Tx x={1470} y={650} w={300} align="center" color={C.primary} t0={wf(scene, 1, 'dominoes')}>domino</Tx>
      <Tx x={1690} y={650} w={300} align="center" color={C.violet} t0={wf(scene, 1, 'l shaped')}>L piece</Tx>
      <Chips
        x={410}
        y={748}
        t0={() => 0}
        hi={{
          0: [wf(scene, 2, 'a'), wf(scene, 2, 'choice', 0, 1)],
          1: [wf(scene, 2, 'b'), wf(scene, 2, 'choice', 0, 2)],
          2: [wf(scene, 2, 'c'), lineEnd(scene, 2)],
          3: [wf(scene, 3, 'd'), wf(scene, 3, 'choice', 0, 1)],
          4: [wf(scene, 3, 'e'), lineEnd(scene, 3)],
        }}
      />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const B = O(150, 290, 100);
  const Dm = O(1000, 230, 70);
  const Dm2 = O(1140, 260, 70);
  const Ts = ['br', 'bl', 'tl', 'tr'] as const;
  const Lo = (i: number) => O(1000 + i * 200, 470, 70);
  const small = O(150, 690, 60);
  const dim = (t: number) => ease(f, t, 14);
  const tl = wf(scene, 1, 'l piece');
  return (
    <>
      <Stage>
        <Cells cells={board(8)} o={B} />
        <g stroke={C.primary} strokeWidth={6} strokeLinecap="round" fill="none" opacity={dim(wf(scene, 0, 'two squares'))}>
          <path d={`M ${B.ox} ${B.oy - 20} V ${B.oy - 34} H ${B.ox + 8 * B.u} V ${B.oy - 20}`} />
          <path d={`M ${B.ox - 20} ${B.oy} H ${B.ox - 34} V ${B.oy + 2 * B.u} H ${B.ox - 20}`} />
        </g>
        <Fade t0={wf(scene, 1, 'domino')}>
          <Tile cells={DOM_V(0)} o={Dm} kind="D" t0={wf(scene, 1, 'domino')} />
          <Tile cells={DOM_H(0, 0)} o={Dm2} kind="D" t0={wf(scene, 1, 'domino') + 8} />
          {Ts.map((m, i) => (
            <Tile key={m} cells={LBOX(0, 0, m)} o={Lo(i)} kind="L" t0={tl + 6 + i * 10} />
          ))}
        </Fade>
        <Fade t0={wf(scene, 2, 'only dominoes')}>
          <Cells cells={board(8)} o={small} />
          <Tiles o={small} list={DOM_COVER.map((cells, i) => ({ cells, kind: 'D' as Kind, t0: wf(scene, 2, 'only dominoes') + i * 4 }))} />
        </Fade>
      </Stage>
      <Tx x={B.ox + 4 * B.u} y={B.oy - 110} w={200} align="center" color={C.primary} t0={wf(scene, 0, 'two squares')}>8</Tx>
      <Tx x={B.ox - 70} y={B.oy + 60} w={50} align="center" color={C.primary} t0={wf(scene, 0, 'two squares')}>2</Tx>
      <Tag cx={B.ox + 4 * B.u} y={B.oy + 2 * B.u + 30} t0={wf(scene, 0, 'sixteen')} color={C.primary}>16 squares</Tag>
      <Tx x={1000} y={170} w={850} color={C.primary} t0={wf(scene, 1, 'two squares')}>domino: 2 squares</Tx>
      <Tx x={1000} y={390} w={850} color={C.violet} t0={wf(scene, 1, 'three')}>L piece: 3 squares</Tx>
      <Tag cx={1620} y={630} t0={wf(scene, 1, 'four ways')} color={C.violet}>4 turns</Tag>
      <Tx x={150} y={612} w={900} t0={wf(scene, 2, 'every')}>each square covered exactly once</Tx>
      <div style={{ position: 'absolute', left: 740, top: 715, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, ...fadeUp(f, wf(scene, 2, 'still counts')) }}>
        <svg width={54} height={54} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.green} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        dominoes alone count too
      </div>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  const f = useCurrentFrame();
  const B = variant ? O(900, 400, 100) : O(700, 478, 85);
  return (
    <>
      {variant ? (
        <Countdown scene={scene} seconds={5} x={400} y={600} tick={TICK} />
      ) : (
        <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: 'translate(194px, 474px) scale(0.72)' }}>
          <Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} label={<span style={{ fontSize: 68, whiteSpace: 'nowrap' }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></span>} />
        </div>
      )}
      {variant ? (
        <div style={{ position: 'absolute', left: 60, top: 125, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '18px 36px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...fadeUp(f, 4) }}>
          Cover a <Tex tex="2\times 7" size={56} /> board with L pieces and dominoes, but every domino must stand up. How many ways?
        </div>
      ) : (
        <QCard t0={4} />
      )}
      <Stage>
        <Cells cells={board(variant ? 7 : 8)} o={B} />
      </Stage>
      {!variant && <Chips x={640} y={748} t0={(i) => 8 + i * 4} />}
    </>
  );
};
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} variant />;

// ---------------------------------------------------------------- solution 1, the cases
const Sol1Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const M = O(90, 300, 100);
  const out = wf(scene, 6, 'three to eight');
  const L1: RC[] = [[0, 0], [1, 0], [0, 1]];
  const L2: RC[] = [[0, 0], [1, 0], [1, 1]];
  const L3: RC[] = [[0, 0], [0, 1], [1, 1]];
  const cols = (c0: number, c1: number): RC[] => board(c1 - c0 + 1, c0);
  const rows: [string, number, string][] = [
    ['standing domino → 2 × 7 left', wf(scene, 1, 'two by seven'), C.primary],
    ['lying pair → 2 × 6 left', wf(scene, 2, 'two by six'), C.blue],
    ['L → starts a zigzag', wf(scene, 3, 'an l'), C.violet],
  ];
  // mini zigzags, lengths 3 to 8, two rows of three
  const u = 45;
  const lens = [3, 4, 5, 6, 7, 8];
  const xs = [510, 825, 1185, 337, 757, 1222];
  const oys = [200, 200, 200, 470, 470, 470];
  const t3 = wf(scene, 6, 'three to eight');
  const t8 = wf(scene, 6, 'three to eight', 2);
  const starts = lens.map((_, k) => Math.round(t3 + ((t8 - t3) * k) / 5));
  const fs = wf(scene, 7, 'flipped');
  const s = Math.cos(ease(f, fs, 18) * Math.PI);
  const chips: [string, string, number, number, number][] = [
    ['standing → 1 shorter', C.primary, 560, 665, wf(scene, 7, 'so there')],
    ['lying pair → 2 shorter', C.blue, 1300, 665, wf(scene, 7, 'two of')],
    ['zigzag (× 2) → 3 or more shorter', C.violet, 960, 755, wf(scene, 7, 'every length')],
  ];
  return (
    <>
      <Stage>
        <g opacity={fadeTo(f, out, 0, 10)}>
          <Cells cells={board(8)} o={M} />
          <HiCell cell={[0, 0]} o={M} t0={wf(scene, 0, 'top left')} t1={a(1, 0.1)} color={C.amber} />
          {/* case 1: standing */}
          <Tile cells={DOM_V(0)} o={M} kind="D" t0={wf(scene, 1, 'standing')} t1={a(2, 0.02)} />
          <Region cells={cols(1, 7)} o={M} t0={wf(scene, 1, 'two by seven')} t1={a(2, 0.02)} />
          {/* case 2: lying pair; nothing else covers the square below */}
          <Tile cells={DOM_H(0, 0)} o={M} kind="D" t0={wf(scene, 2, 'lying domino')} t1={a(3, 0.02)} />
          <Tile cells={DOM_V(0)} o={M} kind="D" ghost bad t0={wf(scene, 2, 'on top')} t1={wf(scene, 2, 'needs')} />
          <Tile cells={LBOX(0, 0, 'tl')} o={M} kind="L" ghost bad t0={wf(scene, 2, 'needs')} t1={wf(scene, 2, 'twin')} />
          <XMark at={cellXY(M, [0.5, 0])} opacity={win(f, wf(scene, 2, 'on top'), wf(scene, 2, 'needs'), 6)} />
          <XMark at={cellXY(M, [0.5, 0.5])} opacity={win(f, wf(scene, 2, 'needs'), wf(scene, 2, 'twin'), 6)} />
          <Tile cells={DOM_H(1, 0)} o={M} kind="D" t0={wf(scene, 2, 'lying twin', 1)} t1={a(3, 0.02)} />
          <Region cells={cols(2, 7)} o={M} t0={wf(scene, 2, 'two by six')} t1={a(3, 0.02)} />
          {/* case 3: the three L's containing the top-left square */}
          <Tile cells={L1} o={M} kind="L" t0={wf(scene, 3, 'an l')} t1={wf(scene, 3, 'tiles')} />
          <Badge p={[M.ox + 0.5 * M.u, M.oy + M.u]} ok t0={wf(scene, 3, 'an l') + 4} t1={wf(scene, 3, 'tiles')} />
          <Tile cells={L2} o={M} kind="L" t0={wf(scene, 3, 'tiles')} t1={wf(scene, 3, 'this third')} />
          <Badge p={[M.ox + 0.5 * M.u, M.oy + M.u]} ok t0={wf(scene, 3, 'tiles') + 4} t1={wf(scene, 3, 'this third')} />
          <Tile cells={L3} o={M} kind="L" t0={wf(scene, 3, 'this third')} t1={a(4, 0)} />
          <HiCell cell={[1, 0]} o={M} t0={wf(scene, 3, 'trap')} t1={a(4, 0)} color={C.red} />
          <Badge p={[M.ox + 1.2 * M.u, M.oy + 0.9 * M.u]} ok={false} t0={wf(scene, 3, 'below')} t1={a(4, 0)} />
          {/* the zigzag: good L, a lying domino, a second L */}
          <Tile cells={L1} o={M} kind="L" t0={a(4, 0.02)} />
          <HiCell cell={[1, 1]} o={M} t0={wf(scene, 4, 'one square')} t1={wf(scene, 4, 'lying domino')} />
          <Tile cells={DOM_H(1, 1)} o={M} kind="D" t0={wf(scene, 4, 'lying domino')} />
          <HiCell cell={[0, 2]} o={M} t0={wf(scene, 4, 'bump')} t1={a(5, 0.15)} />
          <Step a={cellXY(M, [1, 1])} b={cellXY(M, [0, 2])} label="" color={C.amber} opacity={win(f, wf(scene, 4, 'moves'), a(5, 0.12), 8)} />
          <Tile cells={[[0, 2], [0, 3], [1, 3]]} o={M} kind="L" t0={wf(scene, 5, 'second l')} />
          <Region cells={board(4)} o={M} t0={wf(scene, 5, 'block')} color={C.violet} />
        </g>
        {lens.map((w, k) => {
          const o = O(xs[k], oys[k], u);
          const Ym = oys[k] + u;
          return (
            <g key={w}>
              <Cells cells={board(w)} o={o} opacity={ease(f, starts[k], 10)} />
              <Tiles o={o} list={zig(w - 3, false, starts[k], 4)} />
              {f >= fs && (
                <g transform={`translate(0 ${Ym}) scale(1 ${s}) translate(0 ${-Ym})`} opacity={ease(f, fs, 3)}>
                  <Cells cells={board(w)} o={o} />
                  <Tiles o={o} list={zig(w - 3, false, 0, 0)} />
                </g>
              )}
            </g>
          );
        })}
      </Stage>
      <Tag cx={M.ox + 4 * M.u} y={M.oy + 2 * M.u + 30} t0={wf(scene, 0, 'which one')} t1={a(1, 0.2)}>who covers this square?</Tag>
      <Tag cx={M.ox + 4 * M.u} y={M.oy + 2 * M.u + 30} t0={wf(scene, 4, 'moves')} t1={a(5, 0.1)} color={C.amber}>the bump moves along</Tag>
      <Tag cx={M.ox + 4 * M.u} y={M.oy + 2 * M.u + 30} t0={wf(scene, 5, 'block')} t1={out} color={C.violet}>a zigzag, 4 long</Tag>
      {rows.map(([text, t, col], i) => (
        <div key={i} style={{ position: 'absolute', left: 960, top: 300 + i * 125, width: 900, height: 96, boxSizing: 'border-box', background: C.card, borderRadius: 24, borderLeft: `14px solid ${col}`, display: 'flex', alignItems: 'center', padding: '0 24px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', opacity: win(f, t, out, 12), transform: `translateX(${(1 - ease(f, t, 12)) * 30}px)` }}>
          {text}
        </div>
      ))}
      {lens.map((w, k) => (
        <div key={w}>
          <Tx x={xs[k] + (w * u) / 2} y={oys[k] - 62} w={300} align="center" color={C.violet} t0={starts[k]}>{w} long</Tx>
          <Tag cx={xs[k] + (w * u) / 2} y={oys[k] + 2 * u + 14} t0={wf(scene, 7, 'two of')} color={C.violet}>× 2</Tag>
        </div>
      ))}
      {chips.map(([text, col, cx, y, t], i) => (
        <Tag key={i} cx={cx} y={y} t0={t} color={col}>{text}</Tag>
      ))}
    </>
  );
};

// ---------------------------------------------------------------- solution 1, the table
const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tb = TBL;
  const tT = [
    wf(scene, 0, 'as one', 1),
    wf(scene, 1, 'one way'),
    wf(scene, 1, 'two ways'),
    wf(scene, 3, 'five'),
    wf(scene, 4, 'eleven'),
    wf(scene, 5, 'twenty four'),
    wf(scene, 7, 'fifty three'),
    wf(scene, 9, 'one hundred seventeen'),
    wf(scene, 11, 'two hundred fifty eight'),
  ];
  const cells: TCell[] = F8.map((v, i) => ({ v: String(v), t: tT[i], ph: i === 8 ? '?' : undefined, color: i === 8 ? C.green : undefined }));
  const left = a(8, 0);
  const lT = [wf(scene, 8, 'leftovers'), wf(scene, 8, 'gain'), wf(scene, 8, 'more'), wf(scene, 8, 'nine')];
  const leftCells: TCell[] = [null, null, null, ...[1, 2, 4, 9].map((v, i) => ({ v: String(v), t: lT[i] })), { v: '20', t: wf(scene, 8, 'twenty') }, { v: '44', t: wf(scene, 10, 'forty four') }];
  // sources for length n: one shorter, two shorter, the zigzag leftovers (cols 0 to n-3)
  const m = (n: number, line: number, ts: number[]): TMark[] => [
    { col: n - 1, row: 0, color: cP, t0: ts[0], t1: a(line + 1, 0) },
    { col: n - 2, row: 0, color: cB, t0: ts[1], t1: a(line + 1, 0) },
    ...range(n - 2).map((c) => ({ col: c, row: 0, color: cV, t0: ts[2], t1: a(line + 1, 0) })),
  ];
  const T3 = [wf(scene, 3, 'two'), wf(scene, 3, 'plus one', 1), wf(scene, 3, 'double')];
  const T4 = [wf(scene, 4, 'five'), wf(scene, 4, 'plus two', 1), wf(scene, 4, 'double')];
  const T5 = [wf(scene, 5, 'eleven'), wf(scene, 5, 'plus five', 1), wf(scene, 5, 'double')];
  const T6 = [wf(scene, 6, 'twenty four'), wf(scene, 6, 'eleven'), wf(scene, 6, 'double')];
  const marks: TMark[] = [
    { col: 8, row: 0, color: C.amber, t0: wf(scene, 0, 'table'), t1: tT[8] },
    ...m(3, 3, T3),
    ...m(4, 4, T4),
    ...m(5, 5, T5),
    ...m(6, 6, T6),
    // length 7: 53, 24 and the leftovers 20
    { col: 6, row: 0, color: cP, t0: wf(scene, 9, 'fifty three'), t1: a(10, 0) },
    { col: 5, row: 0, color: cB, t0: wf(scene, 9, 'twenty four'), t1: a(10, 0) },
    { col: 7, row: 1, color: cV, t0: wf(scene, 9, 'double twenty', 1), t1: a(10, 0) },
    // length 8: leftovers 20 + 24
    { col: 4, row: 0, color: C.amber, t0: wf(scene, 8, 'eleven'), t1: a(9, 0) },
    { col: 6, row: 1, color: cV, t0: wf(scene, 8, 'nine'), t1: a(9, 0) },
    { col: 7, row: 1, color: cV, t0: wf(scene, 10, 'twenty'), t1: a(11, 0) },
    { col: 5, row: 0, color: C.amber, t0: wf(scene, 10, 'twenty four'), t1: a(11, 0) },
    { col: 8, row: 1, color: C.green, t0: wf(scene, 10, 'forty four'), t1: a(11, 0) },
  ];
  const groups = (n: number, line: number, ts: number[]): BGroup[] => [
    { a: n - 1, b: n - 1, color: cP, t0: ts[0], t1: a(line + 1, 0) },
    { a: n - 2, b: n - 2, color: cB, t0: ts[1], t1: a(line + 1, 0) },
    { a: 0, b: n - 3, color: cV, t0: ts[2], t1: a(line + 1, 0) },
  ];
  const work = (line: number, p: [string, string, string, string | null], ts: number[], end = a(line + 1, 0)) => (
    <Work
      x={900}
      y={420}
      t1={end}
      pieces={[
        { tex: tc(cP, p[0]), t: ts[0] },
        { tex: '+\\,' + tc(cB, p[1]), t: ts[1] },
        { tex: '+\\,' + tc(cV, p[2]), t: ts[2] },
        ...(p[3] ? [{ tex: '=\\,' + p[3], t: ts[3] }] : []),
      ]}
    />
  );
  const L1 = O(150, 420, 100);
  const rule: [string, string][] = [['one shorter', cP], ['two shorter', cB], ['2 × zigzag leftovers', cV]];
  const ruleT = [wf(scene, 2, 'one shorter'), wf(scene, 2, 'two shorter'), wf(scene, 2, 'double')];
  const one = wf(scene, 1, 'one way');
  return (
    <>
      <Table tb={tb} heads={range(9).map(String)} headT={a(0, 0.05)} rows={[{ label: 'ways', cells }, { label: 'leftovers', cells: leftCells, rowT: left }]} marks={marks} />
      <Brackets tb={tb} rows={1} groups={[...groups(3, 3, T3), ...groups(4, 4, T4), ...groups(5, 5, T5), ...groups(6, 6, T6)]} />
      {/* L0: a zigzag filling 2 x 3 exactly */}
      <Stage>
        <Fade t0={wf(scene, 0, 'zigzag')} t1={a(1, 0.0)}>
          <Cells cells={board(3)} o={L1} />
          <Tiles o={L1} list={zig(0, false, wf(scene, 0, 'zigzag'), 8)} />
        </Fade>
        {/* L1: length 1 and length 2 */}
        <Fade t0={wf(scene, 1, 'length')} t1={a(2, 0.0)}>
          <Cells cells={board(1)} o={O(250, 420, 100)} />
          <Tile cells={DOM_V(0)} o={O(250, 420, 100)} kind="D" t0={wf(scene, 1, 'length') + 6} />
        </Fade>
        <Fade t0={wf(scene, 1, 'length', 0, 1)} t1={a(2, 0.0)}>
          <Cells cells={board(2)} o={O(500, 420, 100)} />
          <Tile cells={DOM_V(0)} o={O(500, 420, 100)} kind="D" t0={wf(scene, 1, 'standing')} />
          <Tile cells={DOM_V(1)} o={O(500, 420, 100)} kind="D" t0={wf(scene, 1, 'dominoes')} />
          <Cells cells={board(2)} o={O(900, 420, 100)} />
          <Tile cells={DOM_H(0, 0)} o={O(900, 420, 100)} kind="D" t0={wf(scene, 1, 'lying')} />
          <Tile cells={DOM_H(1, 0)} o={O(900, 420, 100)} kind="D" t0={wf(scene, 1, 'pair')} />
        </Fade>
      </Stage>
      <Tag cx={330} y={650} t0={wf(scene, 0, 'one way')} t1={a(1, 0.0)} color={C.violet}>nothing left = 1 way</Tag>
      <Tag cx={300} y={650} t0={one} t1={a(2, 0.0)} color={C.primary}>1 way</Tag>
      <Tag cx={800} y={650} t0={wf(scene, 1, 'two ways')} t1={a(2, 0.0)} color={C.primary}>1 + 1 = 2 ways</Tag>
      <Tx x={790} y={450} w={100} color={C.muted} align="center" t0={wf(scene, 1, 'or')} t1={a(2, 0)}>or</Tx>
      <Tx x={960} y={470} w={1700} align="center" color={C.violet} t0={wf(scene, 2, 'double')} t1={a(3, 0)}>a 3-long zigzag leaves n − 3, a 4-long one leaves n − 4, …</Tx>
      {/* the rule, from line 2 on */}
      <div style={{ position: 'absolute', left: 50, top: 750, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', ...fadeUp(f, a(2, 0.02)) }}>
        <span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>ways(n) =</span>
        {rule.map(([text, col], i) => (
          <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: ease(f, ruleT[i], 10) }}>
            {i > 0 && <span style={{ fontSize: 48, fontWeight: 900 }}>+</span>}
            <span style={{ background: C.card, color: col, border: `4px solid ${col}`, borderRadius: 18, padding: '2px 20px', fontSize: 48, fontWeight: 900 }}>{text}</span>
          </span>
        ))}
      </div>
      {work(3, ['2', '1', '2\\times 1', '5'], [T3[0], T3[1], T3[2], wf(scene, 3, 'five')])}
      {work(4, ['5', '2', '2\\times(1+1)', '11'], [T4[0], T4[1], T4[2], wf(scene, 4, 'eleven')])}
      {work(5, ['11', '5', '2\\times(2+1+1)', '24'], [T5[0], T5[1], T5[2], wf(scene, 5, 'twenty four')])}
      {work(6, ['24', '11', '2\\times(5+2+1+1)', null], [T6[0], T6[1], T6[2], 0], a(8, 0))}
      {/* L7 */}
      <Work
        x={900}
        y={520}
        t1={a(8, 0)}
        pieces={[
          { tex: '=\\,' + tc(cP, '24'), t: wf(scene, 7, 'twenty four') },
          { tex: '+\\,' + tc(cB, '11'), t: wf(scene, 7, 'eleven') },
          { tex: '+\\,' + tc(cV, '18'), t: wf(scene, 7, 'eighteen') },
          { tex: '=\\,' + tc(C.green, '53'), t: wf(scene, 7, 'fifty three') },
        ]}
      />
      <Tag cx={900} y={625} t0={wf(scene, 7, 'eighteen')} t1={a(8, 0)} color={C.violet} border={false} bg="transparent">5 + 2 + 1 + 1 = 9, and 2 × 9 = 18</Tag>
      {/* L8 to L11 */}
      <Work x={900} y={520} t1={a(9, 0)} pieces={[{ tex: tc(cV, '9'), t: wf(scene, 8, 'nine') }, { tex: '+\\,' + tc(cA, '11'), t: wf(scene, 8, 'eleven') }, { tex: '=\\,' + tc(cV, '20'), t: wf(scene, 8, 'twenty') }]} />
      <Work
        x={900}
        y={520}
        t1={a(10, 0)}
        pieces={[
          { tex: tc(cP, '53'), t: wf(scene, 9, 'fifty three') },
          { tex: '+\\,' + tc(cB, '24'), t: wf(scene, 9, 'twenty four') },
          { tex: '+\\,' + tc(cV, '2\\times 20'), t: wf(scene, 9, 'double') },
          { tex: '=\\,' + tc(C.ink, '117'), t: wf(scene, 9, 'one hundred seventeen') },
        ]}
      />
      <Work x={900} y={520} t1={a(11, 0)} pieces={[{ tex: tc(cV, '20'), t: wf(scene, 10, 'twenty') }, { tex: '+\\,' + tc(cA, '24'), t: wf(scene, 10, 'twenty four') }, { tex: '=\\,' + tc(C.green, '44'), t: wf(scene, 10, 'forty four') }]} />
      <Work x={900} y={615} t1={a(11, 0)} pieces={[{ tex: tc(cV, '2\\times 44'), t: wf(scene, 10, 'double') }, { tex: '=\\,' + tc(cV, '88'), t: wf(scene, 10, 'eighty eight') }]} />
      <Work
        x={900}
        y={520}
        pieces={[
          { tex: tc(cP, '117'), t: wf(scene, 11, 'one hundred seventeen') },
          { tex: '+\\,' + tc(cB, '53'), t: wf(scene, 11, 'fifty three') },
          { tex: '+\\,' + tc(cV, '88'), t: wf(scene, 11, 'eighty eight') },
          { tex: '=\\,' + tc(C.green, '258'), t: wf(scene, 11, 'two hundred fifty eight') },
        ]}
      />
      <Tag cx={1690} y={462} t0={wf(scene, 11, 'choice d')} color={C.green} bg="rgba(33,196,93,0.14)">Choice D</Tag>
      <Answer x={1690} y={665} value="258" start={lineEnd(scene, 11)} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- solution 2, flat and bumpy
const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const Fl = O(250, 270, 100); // flat 2 x 4
  const Bu = O(1010, 270, 100); // bumpy: extra cell at col -1
  const Bu2 = O(520, 270, 110); // bumpy, L3/L4
  const bumpCells: RC[] = [[0, -1], ...board(4)];
  const cols = (c0: number, c1: number) => board(c1 - c0 + 1, c0);
  const tb: TB = { ...TBL, rowH: 100 };
  const toTable = a(5, 0);
  const swap = a(3, 0);
  const L2 = a(2, 0);
  const lone: RC = [0, -1];
  const flatRow: TCell[] = F8.map((v, i) => ({ v: String(v), t: i === 8 ? wf(scene, 8, 'same') : toTable + 2, ph: i === 8 ? '?' : undefined, color: i === 8 ? C.green : undefined }));
  const bump: TCell[] = [
    null,
    { v: '1', t: wf(scene, 5, 'one way') },
    { v: '2', t: wf(scene, 5, 'one two', 1) },
    { v: '4', t: wf(scene, 6, 'two four', 1) },
    { v: '9', t: wf(scene, 6, 'nine') },
    { v: '20', t: wf(scene, 7, 'twenty') },
    { v: '44', t: wf(scene, 7, 'forty four') },
    null,
    null,
  ];
  // bumpy m = bumpy(m-1) + flat(m-1): the two cells in column m-1
  const pair = (col: number, t: number, t1: number): TMark[] => [
    { col, row: 1, color: cP, t0: t, t1 },
    { col, row: 0, color: cV, t0: t, t1 },
  ];
  const marks: TMark[] = [
    ...pair(1, wf(scene, 5, 'plus', 0), a(6, 0)),
    ...pair(2, wf(scene, 6, 'plus', 0), wf(scene, 6, 'bumpy', 0, 1)),
    ...pair(3, wf(scene, 6, 'plus', 0, 1), a(7, 0)),
    ...pair(4, wf(scene, 7, 'plus', 0), wf(scene, 7, 'bumpy', 0, 1)),
    ...pair(5, wf(scene, 7, 'plus', 0, 1), a(8, 0)),
    { col: 7, row: 0, color: cP, t0: wf(scene, 8, 'one hundred seventeen'), t1: a(9, 0) },
    { col: 6, row: 0, color: cB, t0: wf(scene, 8, 'fifty three'), t1: a(9, 0) },
    { col: 6, row: 1, color: cV, t0: wf(scene, 8, 'forty four'), t1: a(9, 0) },
  ];
  const flatRule = '\\text{flat}(n)=' + tc(cP, '\\text{flat}(n-1)') + '+' + tc(cB, '\\text{flat}(n-2)') + '+' + tc(cV, '2\\times\\text{bumpy}(n-2)');
  const bumpRule = '\\text{bumpy}(m)=' + tc(cP, '\\text{bumpy}(m-1)') + '+' + tc(cV, '\\text{flat}(m-1)');
  const bw = (n: number, x: number, y: number, parts: [string, string, string], ts: [number, number, number, number]): React.ReactNode => (
    <Work
      x={x}
      y={y}
      align="left"
      size={56}
      t1={a(8, 0)}
      pieces={[
        { tex: `\\text{bumpy }${n}=`, t: ts[0] },
        { tex: tc(cP, parts[0]), t: ts[1] },
        { tex: '+\\,' + tc(cV, parts[1]), t: ts[2] },
        { tex: '=' + parts[2], t: ts[3] },
      ]}
    />
  );
  const bTag = wf(scene, 0, 'extra square');
  return (
    <>
      <Stage>
        {/* L0-L2: flat and bumpy side by side; the flat one stays through L2, the bumpy one goes at L2 */}
        <Fade t1={swap}>
          <Fade t0={wf(scene, 0, 'flat')}>
            <Cells cells={board(4)} o={Fl} />
          </Fade>
          <Fade t0={wf(scene, 0, 'bumpy')} t1={L2}>
            <Cells cells={bumpCells} o={Bu} />
          </Fade>
          <HiCell cell={lone} o={Bu} t0={bTag} t1={L2} />
          {/* L1: flat board, starts */}
          <Tile cells={DOM_V(0)} o={Fl} kind="D" t0={wf(scene, 1, 'domino')} t1={wf(scene, 1, 'leaves')} />
          <Region cells={cols(1, 3)} o={Fl} t0={wf(scene, 1, 'domino')} t1={wf(scene, 1, 'leaves')} />
          <Tiles o={Fl} list={[{ cells: DOM_H(0, 0), kind: 'D', t0: wf(scene, 1, 'leaves'), t1: wf(scene, 1, 'an l') }, { cells: DOM_H(1, 0), kind: 'D', t0: wf(scene, 1, 'leaves') + 3, t1: wf(scene, 1, 'an l') }]} />
          <Region cells={cols(2, 3)} o={Fl} t0={wf(scene, 1, 'leaves') + 4} t1={wf(scene, 1, 'an l')} />
          <Tile cells={[[0, 0], [1, 0], [1, 1]]} o={Fl} kind="L" t0={wf(scene, 1, 'an l')} t1={wf(scene, 2, 'two good')} />
          <Region cells={[[0, 1], ...cols(2, 3)]} o={Fl} t0={wf(scene, 1, 'an l') + 4} t1={wf(scene, 2, 'two good')} color={C.violet} />
          {/* L2: the mirror L */}
          <Tile cells={[[0, 0], [1, 0], [0, 1]]} o={Fl} kind="L" t0={wf(scene, 2, 'two good')} />
          <Region cells={[[1, 1], ...cols(2, 3)]} o={Fl} t0={wf(scene, 2, 'two good') + 4} color={C.violet} />
        </Fade>
        {/* L3-L4: the bumpy board */}
        <Fade t0={swap} t1={toTable}>
          <Cells cells={bumpCells} o={Bu2} />
          <HiCell cell={lone} o={Bu2} t0={wf(scene, 3, 'lonely')} t1={wf(scene, 3, 'lying')} />
          <Tile cells={[[0, -1], [0, 0]]} o={Bu2} kind="D" t0={wf(scene, 3, 'lying domino')} t1={a(4, 0.02)} />
          <Region cells={[[1, 0], ...cols(1, 3)]} o={Bu2} t0={wf(scene, 3, 'leaves')} t1={a(4, 0.02)} color={C.amber} />
          <Tile cells={[[0, -1], [0, 0], [1, 0]]} o={Bu2} kind="L" t0={wf(scene, 4, 'an l')} />
          <Region cells={cols(1, 3)} o={Bu2} t0={wf(scene, 4, 'flat')} color={C.violet} />
        </Fade>
        {/* L5: the one-L bumpy board */}
        <Fade t0={wf(scene, 5, 'bumpy')} t1={wf(scene, 5, 'bumpy', 0, 1)}>
          <Cells cells={[[0, -1], [0, 0], [1, 0]]} o={O(420, 500, 100)} />
          <Tile cells={[[0, -1], [0, 0], [1, 0]]} o={O(420, 500, 100)} kind="L" t0={wf(scene, 5, 'an l')} />
        </Fade>
      </Stage>
      <Tx x={Fl.ox + 200} y={175} w={400} align="center" color={C.primary} t0={wf(scene, 0, 'flat')} t1={swap}>flat</Tx>
      <Tx x={Bu.ox + 250} y={175} w={400} align="center" color={C.violet} t0={wf(scene, 0, 'bumpy')} t1={L2}>bumpy</Tx>
      <Tx x={Bu.ox + 250} y={Bu.oy + 2 * Bu.u + 30} w={800} align="center" t0={bTag} t1={L2}>bumpy 4 = 2 × 4 + 1 square</Tx>

      <Tag cx={Fl.ox + 2 * Fl.u} y={Fl.oy + 2 * Fl.u + 30} t0={wf(scene, 1, 'domino') + 6} t1={wf(scene, 1, 'leaves')} color={C.primary}>flat, 1 shorter</Tag>
      <Tag cx={Fl.ox + 2 * Fl.u} y={Fl.oy + 2 * Fl.u + 30} t0={wf(scene, 1, 'leaves') + 6} t1={wf(scene, 1, 'an l')} color={C.primary}>flat, 2 shorter</Tag>
      <Tag cx={Fl.ox + 2 * Fl.u} y={Fl.oy + 2 * Fl.u + 30} t0={wf(scene, 1, 'bumpy')} t1={swap} color={C.violet}>bumpy, 2 shorter</Tag>
      <Tag cx={Fl.ox + 5.4 * Fl.u} y={Fl.oy + 0.5 * Fl.u} t0={wf(scene, 2, 'doubled')} t1={swap} color={C.violet} size={56}>× 2</Tag>

      <Tag cx={Bu2.ox + 2 * Bu2.u} y={Bu2.oy + 2 * Bu2.u + 30} t0={wf(scene, 3, 'one shorter')} t1={a(4, 0.02)} color={C.amber}>bumpy, 1 shorter</Tag>
      <Tag cx={Bu2.ox + 2 * Bu2.u} y={Bu2.oy + 2 * Bu2.u + 30} t0={wf(scene, 4, 'one shorter')} t1={toTable} color={C.violet}>flat, 1 shorter</Tag>
      <Tx x={Bu2.ox + 220} y={175} w={500} align="center" color={C.violet} t0={swap} t1={toTable}>bumpy</Tx>
      <Work x={960} y={625} t1={toTable} size={56} pieces={[{ tex: flatRule, t: wf(scene, 2, 'doubled') }]} />
      <Work x={960} y={715} t1={toTable} size={56} pieces={[{ tex: bumpRule, t: wf(scene, 4, 'add those') }]} />

      {/* L5-L8: the two-row table */}
      <Table tb={tb} heads={range(9).map(String)} headT={toTable} rows={[{ label: 'flat', cells: flatRow }, { label: 'bumpy', cells: bump }]} marks={marks} />
      <Tag cx={1000} y={560} t0={wf(scene, 5, 'one way')} t1={wf(scene, 5, 'bumpy', 0, 1)} color={C.violet}>bumpy 1 = 1 way</Tag>
      {bw(2, 600, 440, ['1', '1', '2'], [wf(scene, 5, 'bumpy', 0, 1), wf(scene, 5, 'is one', 1), wf(scene, 5, 'plus', 0), wf(scene, 5, 'one two', 1)])}
      {bw(3, 600, 515, ['2', '2', '4'], [wf(scene, 6, 'bumpy three'), wf(scene, 6, 'is two', 1), wf(scene, 6, 'plus two', 1), wf(scene, 6, 'two four', 1)])}
      {bw(4, 600, 590, ['4', '5', '9'], [wf(scene, 6, 'bumpy', 0, 1), wf(scene, 6, 'is four', 1), wf(scene, 6, 'plus five', 1), wf(scene, 6, 'nine')])}
      {bw(5, 600, 665, ['9', '11', '20'], [wf(scene, 7, 'bumpy five'), wf(scene, 7, 'nine'), wf(scene, 7, 'plus eleven', 1), wf(scene, 7, 'twenty')])}
      {bw(6, 600, 740, ['20', '24', '44'], [wf(scene, 7, 'bumpy six'), wf(scene, 7, 'is twenty', 1), wf(scene, 7, 'plus twenty four', 1), wf(scene, 7, 'forty four')])}
      <Work
        x={960}
        y={480}
        size={56}
        pieces={[
          { tex: '\\text{flat}(8)=' + tc(cP, '117'), t: wf(scene, 8, 'one hundred seventeen') },
          { tex: '+\\,' + tc(cB, '53'), t: wf(scene, 8, 'fifty three') },
          { tex: '+\\,' + tc(cV, '2\\times 44'), t: wf(scene, 8, 'two times') },
          { tex: '=' + tc(C.green, '258'), t: wf(scene, 8, 'same') },
        ]}
      />
      <Chk x={660} y={620} start={wf(scene, 8, 'same answer')}>same answer as the table</Chk>
      <Tag cx={960} y={720} t0={wf(scene, 9, 'long boards')} color={C.violet}>long boards → two short rules</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the traps
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const D = O(640, 330, 80);
  const small: TB = { x: 40, y: 525, labelW: 170, colW: 200, headH: 70, rowH: 100 };
  const dv = [1, 2, 3, 5, 8, 13, 21, 34];
  const u0 = wf(scene, 0, 'uses');
  const dT = dv.map((_, k) => u0 + k * 9);
  const big: TB = { x: 40, y: 260, labelW: 170, colW: 200, headH: 70, rowH: 110 };
  const bigCells: TCell[] = F8.slice(0, 8).map((v, i) => ({ v: String(v), t: i === 7 ? wf(scene, 1, 'one hundred seventeen') : a(1, 0.02), color: i === 7 ? C.red : undefined }));
  const gone = a(3, 0);
  const c7 = wf(scene, 3, 'length seven');
  const sum = (tex: string, t: number, color?: string): Piece => ({ tex, t, color });
  const fadeT = wf(scene, 3, 'gain');
  const strike = `\\textcolor{#9aa3b5}{53}`;
  return (
    <>
      <Chips
        x={410}
        y={130}
        t0={(i) => 4 + i * 4}
        red={{ 0: wf(scene, 0, 'uses'), 1: wf(scene, 1, 'stops'), 2: wf(scene, 2, 'is just'), 4: wf(scene, 4, 'is too') }}
        green={{ 3: wf(scene, 4, 'both ways') }}
      />
      {/* L0: dominoes only */}
      <Stage>
        <Fade t0={wf(scene, 0, 'dominoes')} t1={a(1, 0)}>
          <Cells cells={board(8)} o={D} />
          <Tiles o={D} list={DOM_COVER.map((cells, i) => ({ cells, kind: 'D' as Kind, t0: wf(scene, 0, 'dominoes') + i * 6 }))} />
        </Fade>
      </Stage>
      <Tag cx={960} y={235} t0={wf(scene, 0, 'uses')} t1={a(1, 0)} color={C.red}>dominoes only: no L at all</Tag>
      <Table tb={small} heads={['1', '2', '3', '4', '5', '6', '7', '8']} headT={u0} t1={a(1, 0)} rows={[{ label: 'ways', cells: dv.map((v, i) => ({ v: String(v), t: dT[i], color: i === 7 ? C.red : undefined })) }]} />
      <Tx x={40} y={730} w={1840} color={C.muted} t0={wf(scene, 0, 'forgets')} t1={a(1, 0)}>each number after the first two = the two before it, added</Tx>
      {/* L1: one board too short */}
      <Table tb={big} heads={range(8).map(String)} headT={a(1, 0.02)} t1={gone} rows={[{ label: 'ways', cells: bigCells }]} marks={[{ col: 7, row: 0, color: C.red, t0: wf(scene, 1, 'one hundred seventeen'), t1: gone }]} />
      <Tag cx={1600} y={460} t0={wf(scene, 1, 'two by seven')} t1={gone} color={C.red}>2 × 7 board</Tag>
      {/* L2: double it */}
      <Work
        x={960}
        y={560}
        size={64}
        t1={gone}
        pieces={[
          sum(tc(C.red, '234'), wf(scene, 2, 'two hundred thirty four')),
          sum('=\\,' + tc(C.ink, '2\\times 117'), wf(scene, 2, 'double')),
        ]}
      />
      <Tag cx={960} y={670} t0={wf(scene, 2, 'misses')} t1={gone} color={C.red}>24 more ways are missing</Tag>
      {/* L3: what really changes from length 7 to 8 */}
      <Work
        x={960}
        y={330}
        size={56}
        t1={a(4, 0)}
        pieces={[
          sum('\\text{length 7:}', c7),
          sum(tc(C.ink, '53'), c7),
          sum('+\\,' + tc(C.ink, '24'), c7),
          sum('+\\,' + tc(C.ink, '2\\times 20'), c7),
        ]}
      />
      <Work
        x={960}
        y={245}
        size={56}
        t1={a(4, 0)}
        pieces={[
          sum('\\text{length 8:}', wf(scene, 3, 'length eight')),
          sum(tc(C.ink, '117'), wf(scene, 3, 'length eight')),
          sum('+\\,' + tc(C.ink, '53'), wf(scene, 3, 'length eight')),
          sum('+\\,' + tc(C.ink, '2\\times 44'), wf(scene, 3, 'length eight')),
        ]}
      />
      <Work x={960} y={425} size={56} t1={a(4, 0)} pieces={[sum(strike + '\\text{ matches }' + strike + '\\text{, so they cancel}', fadeT)]} />
      <Work x={960} y={510} size={56} t1={a(4, 0)} pieces={[sum('2\\times 44-2\\times 20=2\\times 24', fadeT + 12), sum('\\;\\text{then }2\\times 24-24=24', fadeT + 24)]} />
      <Work x={960} y={605} size={64} t1={a(4, 0)} pieces={[sum('\\text{gain}=' + tc(cP, '117'), wf(scene, 3, 'one hundred seventeen')), sum('+\\,' + tc(cV, '24'), wf(scene, 3, 'twenty four'))]} />
      {/* L4: E, and both ways agree */}
      <Tag cx={960} y={300} t0={wf(scene, 4, 'is too')} t1={wf(scene, 4, 'both ways', 0, 0, -8)} color={C.red}>280: too many</Tag>
      <Work x={960} y={300} size={64} pieces={[sum(tc(cP, '117'), wf(scene, 4, 'both ways')), sum('+\\,' + tc(cB, '117'), wf(scene, 4, 'both ways', 0, 0, 8)), sum('+\\,' + tc(cV, '24'), wf(scene, 4, 'both ways', 0, 0, 16)), sum('=' + tc(C.green, '258'), wf(scene, 4, 'two hundred fifty eight'))]} />
      <Tx x={960} y={400} w={1200} size={130} weight={900} color={C.green} align="center" t0={wf(scene, 4, 'two hundred fifty eight')}>258 ✓ ✓</Tx>
      <Chk x={560} y={600} start={wf(scene, 4, 'both ways')}>Solution 1: the table</Chk>
      <Chk x={560} y={690} start={wf(scene, 4, 'exactly')}>Solution 2: flat and bumpy</Chk>
    </>
  );
};

// ---------------------------------------------------------------- the variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const T1 = O(300, 350, 70);
  const T2 = (i: number) => O(540 + i * 200, 350, 70);
  const T3 = O(1400, 350, 70);
  const B = O(610, 480, 100);
  const tStand = wf(scene, 0, 'same idea');
  const tL = wf(scene, 0, 'one new');
  const tLie = wf(scene, 0, 'new rule', 1);
  return (
    <>
      <Stage>
        <Fade t1={t1}>
          <Tile cells={DOM_V(0)} o={T1} kind="D" t0={tStand} />
          {(['br', 'bl', 'tl', 'tr'] as const).map((m, i) => (
            <Tile key={m} cells={LBOX(0, 0, m)} o={T2(i)} kind="L" t0={tL + i * 6} />
          ))}
          <Tile cells={DOM_H(0, 0)} o={T3} kind="D" ghost t0={tLie} />
          <XMark at={cellXY(T3, [0, 0.5])} size={110} opacity={ease(f, tLie + 8, 10)} />
        </Fade>
        <Fade t0={wf(scene, 1, 'board')}>
          <Cells cells={board(7)} o={B} />
        </Fade>
      </Stage>
      <Tx x={T1.ox + 35} y={520} w={400} align="center" color={C.primary} t0={tStand} t1={t1}>domino stands</Tx>
      <Tx x={T2(0).ox + 400} y={520} w={600} align="center" color={C.violet} t0={tL} t1={t1}>L piece, any turn</Tx>
      <Tx x={T3.ox + 70} y={520} w={500} align="center" color={C.red} t0={tLie} t1={t1}>lying: not allowed</Tx>
      <div style={{ position: 'absolute', left: 60, top: 125, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '18px 36px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...fadeUp(f, wf(scene, 1, 'cover')) }}>
        Cover a <Tex tex="2\times 7" size={56} /> board with L pieces and dominoes, but every domino must stand up. How many ways?
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const B = O(300, 330, 100);
  const B2 = O(760, 330, 100);
  const tb: TB = { x: 40, y: 130, labelW: 170, colW: 184, headH: 70, rowH: 130 };
  const vv = [1, 1, 1, 3, 5, 7, 13, 23];
  const vT = [
    wf(scene, 3, 'zero'),
    wf(scene, 3, 'one'),
    wf(scene, 3, 'two'),
    wf(scene, 3, 'one three', 1),
    wf(scene, 4, 'one five', 1),
    wf(scene, 4, 'one seven', 1),
    wf(scene, 5, 'thirteen'),
    wf(scene, 6, 'twenty three'),
  ];
  const cells: TCell[] = vv.map((v, i) => ({ v: String(v), t: vT[i], ph: i === 7 ? '?' : undefined, color: i === 7 ? C.green : undefined }));
  const mk = (n: number, t: number[], t1: number): TMark[] => [
    { col: n - 1, row: 0, color: cP, t0: t[0], t1 },
    { col: n - 3, row: 0, color: cV, t0: t[1], t1 },
  ];
  const marks: TMark[] = [
    { col: 7, row: 0, color: C.amber, t0: a(3, 0), t1: vT[7] },
    ...mk(3, [wf(scene, 3, 'one plus'), wf(scene, 3, 'double')], a(4, 0)),
    ...mk(4, [wf(scene, 4, 'four three', 1), wf(scene, 4, 'double')], wf(scene, 4, 'length', 0, 1)),
    ...mk(5, [wf(scene, 4, 'five five', 1), wf(scene, 4, 'double', 0, 1)], a(5, 0)),
    ...mk(6, [wf(scene, 5, 'seven'), wf(scene, 5, 'double')], a(6, 0)),
    ...mk(7, [wf(scene, 6, 'thirteen'), wf(scene, 6, 'double')], vT[7] + 90),
  ];
  const bg = (n: number, t: number[], t1: number): BGroup[] => [
    { a: n - 1, b: n - 1, color: cP, t0: t[0], t1 },
    { a: n - 3, b: n - 3, color: cV, t0: t[1], t1 },
  ];
  const rule: [string, string][] = [['one shorter', cP], ['2 × three shorter', cV]];
  const ruleT = [wf(scene, 2, 'one shorter'), wf(scene, 2, 'double')];
  const tw = wf(scene, 1, 'two of');
  const z = zig(0, false, 0, 0);
  const zf = zig(0, true, 0, 0);
  return (
    <>
      <Stage>
        {/* L0: the lying pair is gone */}
        <Fade t1={a(1, 0)}>
          <Cells cells={board(2)} o={O(840, 330, 100)} />
          <Tiles o={O(840, 330, 100)} list={[{ cells: DOM_H(0, 0), kind: 'D', t0: wf(scene, 0, 'lying pair') }, { cells: DOM_H(1, 0), kind: 'D', t0: wf(scene, 0, 'lying pair') + 4 }]} />
          <XMark at={cellXY(O(840, 330, 100), [0.5, 0.5])} size={170} opacity={ease(f, wf(scene, 0, 'gone'), 10)} />
        </Fade>
        {/* L1: only an L fills the bump; every zigzag is 3 long, two of them */}
        <Fade t0={a(1, 0)} t1={a(3, 0)}>
          <Cells cells={board(3)} o={B} />
          <Tile cells={z[0].cells} o={B} kind="L" t0={a(1, 0.02)} />
          <HiCell cell={[1, 1]} o={B} t0={wf(scene, 1, 'only')} t1={wf(scene, 1, 'an l', 0, 0, 14)} />
          <Tile cells={DOM_H(1, 1)} o={B} kind="D" ghost bad t0={wf(scene, 1, 'only')} t1={wf(scene, 1, 'an l')} />
          <XMark at={cellXY(B, [1, 1.5])} opacity={win(f, wf(scene, 1, 'only') + 4, wf(scene, 1, 'an l'), 6)} />
          <Tile cells={z[1].cells} o={B} kind="L" t0={wf(scene, 1, 'an l')} />
          <Region cells={board(3)} o={B} t0={wf(scene, 1, 'zigzag')} color={C.violet} />
          <Cells cells={board(3)} o={B2} opacity={ease(f, tw, 10)} />
          <Tiles o={B2} list={zf.map((t) => ({ ...t, t0: tw }))} />
        </Fade>
      </Stage>
      <Tag cx={940} y={560} t0={wf(scene, 0, 'lying pair')} t1={a(1, 0)} color={C.red}>no lying pair</Tag>
      <Tag cx={B.ox + 1.5 * B.u} y={B.oy + 2 * B.u + 30} t0={wf(scene, 1, 'three long')} t1={a(2, 0)} color={C.violet}>3 long</Tag>
      <Tag cx={B2.ox + 1.5 * B2.u} y={B2.oy + 2 * B2.u + 30} t0={tw} t1={a(2, 0)} color={C.violet}>the twin</Tag>
      <Tag cx={610} y={B.oy - 110} t0={tw} t1={a(2, 0)} color={C.violet} size={56}>× 2</Tag>
      <div style={{ position: 'absolute', left: 330, top: 620, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', opacity: win(f, a(2, 0.02), a(3, 0), 10) }}>
        <span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>ways(n) =</span>
        {rule.map(([text, col], i) => (
          <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: ease(f, ruleT[i], 10) }}>
            {i > 0 && <span style={{ fontSize: 48, fontWeight: 900 }}>+</span>}
            <span style={{ background: C.card, color: col, border: `4px solid ${col}`, borderRadius: 18, padding: '2px 22px', fontSize: 48, fontWeight: 900 }}>{text}</span>
          </span>
        ))}
      </div>
      {/* L3-L6: the table */}
      <Table tb={tb} heads={range(8).map(String)} headT={a(3, 0.0)} rows={[{ label: 'ways', cells }]} marks={marks} />
      <Brackets
        tb={tb}
        rows={1}
        groups={[
          ...bg(3, [wf(scene, 3, 'one plus'), wf(scene, 3, 'double')], a(4, 0)),
          ...bg(4, [wf(scene, 4, 'four three', 1), wf(scene, 4, 'double')], wf(scene, 4, 'length', 0, 1)),
          ...bg(5, [wf(scene, 4, 'five five', 1), wf(scene, 4, 'double', 0, 1)], a(5, 0)),
          ...bg(6, [wf(scene, 5, 'seven'), wf(scene, 5, 'double')], a(6, 0)),
          ...bg(7, [wf(scene, 6, 'thirteen'), wf(scene, 6, 'double')], vT[7] + 90),
        ]}
      />
      <Work x={960} y={440} size={70} t1={a(4, 0)} pieces={[{ tex: tc(cP, '1'), t: wf(scene, 3, 'one plus') }, { tex: '+\\,' + tc(cV, '2\\times 1'), t: wf(scene, 3, 'double') }, { tex: '=3', t: wf(scene, 3, 'one three', 1) }]} />
      <Work x={960} y={440} size={70} t1={wf(scene, 4, 'length', 0, 1)} pieces={[{ tex: tc(cP, '3'), t: wf(scene, 4, 'four three', 1) }, { tex: '+\\,' + tc(cV, '2\\times 1'), t: wf(scene, 4, 'double') }, { tex: '=5', t: wf(scene, 4, 'one five', 1) }]} />
      <Work x={960} y={440} size={70} t1={a(5, 0)} pieces={[{ tex: tc(cP, '5'), t: wf(scene, 4, 'five five', 1) }, { tex: '+\\,' + tc(cV, '2\\times 1'), t: wf(scene, 4, 'double', 0, 1) }, { tex: '=7', t: wf(scene, 4, 'seven') }]} />
      <Work x={960} y={440} size={70} t1={a(6, 0)} pieces={[{ tex: tc(cP, '7'), t: wf(scene, 5, 'seven') }, { tex: '+\\,' + tc(cV, '2\\times 3'), t: wf(scene, 5, 'double') }, { tex: '=13', t: wf(scene, 5, 'thirteen') }]} />
      <Work x={960} y={440} size={70} pieces={[{ tex: tc(cP, '13'), t: wf(scene, 6, 'thirteen') }, { tex: '+\\,' + tc(cV, '2\\times 5'), t: wf(scene, 6, 'double') }, { tex: '=' + tc(C.green, '23'), t: wf(scene, 6, 'twenty three') }]} />
      <Answer x={1740} y={700} value="23" start={lineEnd(scene, 6)} chime={CHIME} />
      <Confetti x={960} y={500} start={lineEnd(scene, 6)} seed={7} />
    </>
  );
};

// ---------------------------------------------------------------- recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const B = O(150, 330, 80);
  const out = a(2, 0);
  const tb: TB = { x: 40, y: 650, labelW: 170, colW: 184, headH: 64, rowH: 110 };
  const targets: [string, string, number][] = [
    ['standing domino → 1 shorter', C.primary, wf(scene, 0, 'covers')],
    ['lying pair → 2 shorter', C.blue, wf(scene, 0, 'first square')],
    ['zigzag (× 2) → 3 or more shorter', C.violet, wf(scene, 0, 'then count')],
  ];
  const t0 = wf(scene, 1, 'build');
  const cells: TCell[] = F8.map((v, i) => ({ v: String(v), t: t0 + i * 10, color: i === 8 ? C.green : undefined }));
  const oc = fadeTo(f, out, 0, 10);
  return (
    <>
      <div style={{ opacity: oc }}>
        <Tx x={130} y={140} w={1650} weight={900} t0={wf(scene, 0, 'ask which')}>Ask which tile covers the first square.</Tx>
        <Stage>
          <Fade t0={wf(scene, 0, 'first square')}>
            <Cells cells={board(8)} o={B} />
            <HiCell cell={[0, 0]} o={B} t0={wf(scene, 0, 'first square')} />
          </Fade>
          {targets.map(([, col, t], i) => {
            const p = cellXY(B, [0, 0]);
            return <Step key={i} a={[p[0] + 30, p[1] + 20]} b={[960, 340 + i * 80 + 30]} label="" color={col} opacity={ease(f, t, 10)} />;
          })}
        </Stage>
        {targets.map(([text, col, t], i) => (
          <Tx key={i} x={990} y={340 + i * 80} w={880} color={col} t0={t}>{text}</Tx>
        ))}
        <Table tb={tb} heads={range(9).map(String)} headT={t0} rows={[{ label: 'ways', cells }]} />
        <Tx x={960} y={590} w={1400} color={C.muted} align="center" t0={wf(scene, 1, 'build')}>build up from short boards</Tx>
      </div>
      <SignOff start={a(2, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={a(2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-cases': Sol1Cases,
  'sol1-table': Sol1Table,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-28-domino-l-tiles-2x8-thumb`): an empty 2×8 board and the two kinds of tile, no count.
export const Thumb: React.FC = () => {
  const B = O(40, 380, 75);
  const t = -50;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="w" style={{ color: C.red }}>Ways?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Cells cells={board(8)} o={B} />
        <Tiles o={O(100, 200, 100)} list={[{ cells: DOM_H(0, 0), kind: 'D', t0: t }]} />
        <Tiles o={O(380, 120, 100)} list={[{ cells: LBOX(0, 0, 'br'), kind: 'L', t0: t }]} />
      </svg>
    </ThumbFrame>
  );
};
