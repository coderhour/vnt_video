import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-21-average-lands-on-dot';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Frame (scene-relative) of 0-based line i, a fraction t into it (same numbering as the brief). */
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// remainder colours (same on both axes): 0 green, 1 purple, 2 amber
export const RC = ['#0cc281', '#7b61ff', '#f59e0b'];
export const RED = C.red;
export const NAVY = '#1e3a8a';
export const BLUE = '#3c83f6'; // case 1: same box
export const PINK = '#e0529c'; // case 2: rows / columns
export const TEAL = '#0891b2'; // spread-out patterns
export const tc = (r: number, s: string) => `{\\color{${RC[r % 3]}}${s}}`;
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;
export const tG = (s: string) => `{\\color{#21c45d}${s}}`;

// ---------------------------------------------------------------- generic bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** One KaTeX expression that fades in (and optionally out). `box` outlines it. */
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, w, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '0 16px', width: w ? w : undefined } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Highlighted phrase inside a question card. */
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 48, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

/** Pinned rule sticky, top right, from `start` through sol2-fix. `glow` pulses it. */
export const Sticky: React.FC<{ start: number; glow?: number }> = ({ start, glow }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 40)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: 1380, top: 108, width: 480, boxSizing: 'border-box', background: '#fff7d6', border: '4px solid #f2c94c', borderRadius: 18, padding: '8px 22px', fontSize: 40, fontWeight: 900, lineHeight: 1.2, opacity: o, transform: `scale(${(0.9 + 0.1 * o) * (1 + 0.05 * g)}) rotate(1.5deg)`, boxShadow: `0 0 ${34 * g}px #f2c94c, 0 6px 16px rgba(30,40,80,0.12)` }}>
      Rule: all the same<br />OR all different
    </div>
  );
};

/** Running tally on the right (x 1480..1880): label + value, each with its own start. */
export type TallyItem = { label: string; value: string; tL: number; tV: number; color?: string };
export const Tally: React.FC<{ items: TallyItem[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const lo = ease(f, it.tL, 10);
        const vo = ease(f, it.tV, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 1480, top: 250 + i * 84, width: 400, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box', background: C.card, border: `4px solid ${it.color ?? C.line}`, borderRadius: 18, padding: '0 20px', opacity: lo, transform: `translateY(${(1 - lo) * 12}px)`, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 44, fontWeight: 800, color: C.ink }}>{it.label}</span>
            <span style={{ fontSize: 56, fontWeight: 900, color: it.color ?? C.ink, opacity: vo, transform: `scale(${0.8 + 0.2 * vo})` }}>{it.value}</span>
          </div>
        );
      })}
    </>
  );
};

/** Sum / remainder card: coloured border, KaTeX inside. */
export const SumCard: React.FC<{ x: number; y: number; w: number; tex: string; color: string; start: number; end?: number; mark?: number; size?: number }> = ({ x, y, w, tex, color, start, end, mark, size = 52 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = pop(f, start, fps);
  const m = mark === undefined ? 0 : ease(f, mark, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: m > 0 ? `${color}30` : '#fff', border: `5px solid ${color}`, borderRadius: 20, opacity: o, transform: `scale(${s * (1 + 0.06 * Math.sin(m * Math.PI))})`, whiteSpace: 'nowrap', boxShadow: m > 0 ? `0 0 ${24 * m}px ${color}88` : '0 3px 10px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---------------------------------------------------------------- the 5x5 grid + fold board
export const OX = 260;
export const OY = 760;
export const SP = 110;
export const TX = 260;
export const TY = 200;
export const TC = 190;

export type Fold = { c: number; r: number; s: number };
export const UNFOLDED: Fold = { c: NEVER, r: NEVER, s: NEVER };
export const FOLDED: Fold = { c: -999, r: -999, s: -999 };

export const gx = (x: number) => OX + SP * x;
export const gy = (y: number) => OY - SP * y;

/** Screen position of the point (x, y) while it folds: columns slide, rows slide, then it settles into its box. */
export const pointPos = (x: number, y: number, fold: Fold, f: number): [number, number] => {
  const a = ease(f, fold.c, 22);
  const b = ease(f, fold.r, 22);
  const s = ease(f, fold.s, 26);
  const x1 = x >= 3 ? x - 3 * a : x;
  const y1 = y >= 3 ? y - 3 * b : y;
  const nx = (x >= 3 ? 22 : x <= 1 ? -22 : 0) * a;
  const ny = (y >= 3 ? -22 : y <= 1 ? 22 : 0) * b;
  const px = OX + SP * x1 + nx;
  const py = OY - SP * y1 + ny;
  const rx = x % 3;
  const ry = y % 3;
  const cx = TX + TC * (rx + 0.5) + (rx <= 1 ? (x >= 3 ? 34 : -34) : 0);
  const cy = TY + TC * (2 - ry + 0.5) + (ry <= 1 ? (y >= 3 ? -34 : 34) : 0);
  return [px + (cx - px) * s, py + (cy - py) * s];
};

export const cellX = (rx: number) => TX + TC * rx;
export const cellY = (ry: number) => TY + TC * (2 - ry);
export const SIZE = [[4, 4, 2], [4, 4, 2], [2, 2, 1]]; // SIZE[ry][rx]

export type CellFx = { rx: number; ry: number; color: string; t: number; end?: number };
export type Band = { kind: 'row' | 'col'; idx: number; color: string; t: number; end?: number };
export type Ring = { pts: [number, number][]; color: string; t: number; end?: number; kind?: 'ring' | 'dim' };
export type CellText = { rx: number; ry: number; text: string; color: string; t: number; end?: number };

const Tag: React.FC<{ cx: number; cy: number; r: number; o: number; v: number }> = ({ cx, cy, r, o, v }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${0.6 + 0.4 * o})`}>
      <circle r={33} fill={RC[r]} />
      <text y={17} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">{v}</text>
    </g>
  );

/** Remainder tags above the x axis and right of the y axis of a (cols x rows) dot grid. */
export const GridTags: React.FC<{ n: number; ox: number; oy: number; sp: number; tags: number[] }> = ({ n, ox, oy, sp, tags }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {range(n).map((i) => (
        <g key={i}>
          <Tag cx={ox + sp * i} cy={oy - sp * (n - 1) - 66} r={i % 3} v={i % 3} o={ease(f, tags[i] ?? NEVER, 10)} />
          <Tag cx={ox + sp * (n - 1) + 70} cy={oy - sp * i} r={i % 3} v={i % 3} o={ease(f, tags[i] ?? NEVER, 10)} />
        </g>
      ))}
    </svg>
  );
};

/** 3x3 table frame (cells + remainder headers + axis titles). `cell` = size, (x0, y0) = top-left. */
export const TableFrame: React.FC<{ x0: number; y0: number; cell: number; o: number; titles?: boolean }> = ({ x0, y0, cell, o, titles = true }) => {
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {range(3).flatMap((rx) => range(3).map((ry) => <rect key={`${rx}${ry}`} x={x0 + cell * rx + 4} y={y0 + cell * (2 - ry) + 4} width={cell - 8} height={cell - 8} rx={18} fill="#fff" stroke={C.line} strokeWidth={4} />))}
      {range(3).map((i) => (
        <g key={i}>
          <Tag cx={x0 + cell * (i + 0.5)} cy={y0 - 44} r={i} v={i} o={1} />
          <Tag cx={x0 - 46} cy={y0 + cell * (2 - i + 0.5)} r={i} v={i} o={1} />
        </g>
      ))}
      {titles && (
        <>
          <text x={x0 + cell * 1.5} y={y0 + cell * 3 + 52} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>x ÷ 3 remainder</text>
          <text transform={`translate(${x0 - 108} ${y0 + cell * 1.5}) rotate(-90)`} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>y ÷ 3 remainder</text>
        </>
      )}
    </svg>
  );
};

/** The 5x5 garden / the folding board. All 25 points live here, wherever they are. */
export const Board: React.FC<{
  fold?: Fold; tags?: number[]; cells?: CellFx[]; bands?: Band[]; rings?: Ring[]; cellText?: CellText[];
  badgeT?: number; markTwo?: number; markOne?: number; noAxes?: boolean; dotO?: number;
}> = ({ fold = UNFOLDED, tags, cells = [], bands = [], rings = [], cellText = [], badgeT = NEVER, markTwo, markOne, noAxes, dotO = 1 }) => {
  const f = useCurrentFrame();
  const axO = noAxes ? 0 : 1 - ease(f, fold.s, 12);
  const tf = ease(f, fold.s - 2, 16);
  const pts: [number, number][] = range(25).map((i) => [Math.floor(i / 5), i % 5]);
  return (
    <>
      <TableFrame x0={TX} y0={TY} cell={TC} o={tf} />
      {axO > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: axO }} width={1920} height={1080}>
          {range(5).map((i) => (
            <g key={i}>
              <text x={gx(i)} y={OY + 66} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{i}</text>
              <text x={OX - 62} y={gy(i) + 17} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{i}</text>
            </g>
          ))}
        </svg>
      )}
      {tags && <div style={{ opacity: axO }}><GridTags n={5} ox={OX} oy={OY} sp={SP} tags={tags} /></div>}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {cells.map((c, i) => {
          const o = win(f, c.t, c.end);
          if (o <= 0) return null;
          return <rect key={i} x={cellX(c.rx) + 8} y={cellY(c.ry) + 8} width={TC - 16} height={TC - 16} rx={18} fill={`${c.color}30`} stroke={c.color} strokeWidth={7} opacity={o} />;
        })}
        {bands.map((b, i) => {
          const o = win(f, b.t, b.end);
          if (o <= 0) return null;
          const x = b.kind === 'row' ? TX : cellX(b.idx);
          const y = b.kind === 'row' ? cellY(b.idx) : TY;
          const w = b.kind === 'row' ? TC * 3 : TC;
          const h = b.kind === 'row' ? TC : TC * 3;
          return <rect key={i} x={x + 2} y={y + 2} width={w - 4} height={h - 4} rx={26} fill={`${b.color}1f`} stroke={b.color} strokeWidth={9} opacity={o} />;
        })}
        {pts.map(([x, y]) => {
          const [px, py] = pointPos(x, y, fold, f);
          return <circle key={`${x}${y}`} cx={px} cy={py} r={14} fill={C.ink} stroke="#fff" strokeWidth={3} opacity={dotO} />;
        })}
        {rings.map((rg, i) => {
          const o = win(f, rg.t, rg.end);
          if (o <= 0) return null;
          return (
            <g key={i} opacity={o}>
              {rg.pts.map(([x, y], j) => {
                const [px, py] = pointPos(x, y, fold, f);
                return rg.kind === 'dim' ? (
                  <g key={j}>
                    <circle cx={px} cy={py} r={17} fill="#fff" opacity={0.85} />
                    <path d={`M${px - 9} ${py - 9} L${px + 9} ${py + 9} M${px + 9} ${py - 9} L${px - 9} ${py + 9}`} stroke={rg.color} strokeWidth={5} strokeLinecap="round" />
                  </g>
                ) : (
                  <circle key={j} cx={px} cy={py} r={25} fill="none" stroke={rg.color} strokeWidth={7} />
                );
              })}
            </g>
          );
        })}
        {range(9).map((i) => {
          const rx = i % 3;
          const ry = Math.floor(i / 3);
          const sz = SIZE[ry][rx];
          const o = ease(f, badgeT, 10);
          if (o <= 0) return null;
          const mt = sz === 2 ? markTwo : sz === 1 ? markOne : undefined;
          const m = mt === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - mt) / 30)) * Math.PI);
          const cx = cellX(rx) + TC / 2 + 82;
          const cy = cellY(ry) + TC / 2 - 82;
          return (
            <g key={i} transform={`translate(${cx} ${cy}) scale(${(0.6 + 0.4 * o) * (1 + 0.35 * m)})`} opacity={o}>
              <circle r={32} fill={m > 0 ? RED : NAVY} />
              <text y={17} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">{sz}</text>
            </g>
          );
        })}
        {cellText.map((c, i) => {
          const o = win(f, c.t, c.end);
          if (o <= 0) return null;
          return (
            <g key={i} transform={`translate(${cellX(c.rx) + TC / 2 - 82} ${cellY(c.ry) + TC / 2 + 82}) scale(${0.6 + 0.4 * o})`} opacity={o}>
              <circle r={32} fill={c.color} />
              <text y={17} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">{c.text}</text>
            </g>
          );
        })}
      </svg>
    </>
  );
};

/** Friend marker on the garden grid (grid coordinates). `to` slides it to a new spot at `moveT`. */
export const Friend: React.FC<{ x: number; y: number; label: string; start?: number; to?: [number, number]; moveT?: number }> = ({ x, y, label, start = -999, to, moveT = NEVER }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0.01) return null;
  const m = ease(f, moveT, 22);
  const px = gx(x + ((to?.[0] ?? x) - x) * m);
  const py = gy(y + ((to?.[1] ?? y) - y) * m);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g transform={`translate(${px} ${py}) scale(${s})`}>
        <circle r={32} fill={NAVY} stroke="#fff" strokeWidth={4} />
        <text y={16} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">{label}</text>
      </g>
    </svg>
  );
};

export const Star: React.FC<{ cx: number; cy: number; r: number; start: number; end?: number; fill?: string }> = ({ cx, cy, r, start, end, fill = '#f5b800' }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const pts = range(10).map((i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
  }).join(' ');
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <g transform={`translate(${cx} ${cy}) scale(${pop(f, start, fps)}) translate(${-cx} ${-cy})`}>
        <polygon points={pts} fill={fill} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      </g>
    </svg>
  );
};

/** Mini 3x3 pattern table: `cells` are [rx, ry] to tint, joined by a polyline. */
export const Mini: React.FC<{ x: number; y: number; cell: number; cells: [number, number][]; color: string; start: number; end?: number }> = ({ x, y, cell, cells, color, start, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const cx = (rx: number) => x + cell * (rx + 0.5);
  const cy = (ry: number) => y + cell * (2 - ry + 0.5);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <g transform={`translate(${x + cell * 1.5} ${y + cell * 1.5}) scale(${pop(f, start, fps)}) translate(${-(x + cell * 1.5)} ${-(y + cell * 1.5)})`}>
        {range(3).flatMap((rx) => range(3).map((ry) => {
          const on = cells.some(([a, b]) => a === rx && b === ry);
          return <rect key={`${rx}${ry}`} x={x + cell * rx + 2} y={y + cell * (2 - ry) + 2} width={cell - 4} height={cell - 4} rx={8} fill={on ? `${color}55` : '#fff'} stroke={on ? color : C.line} strokeWidth={on ? 4 : 3} />;
        }))}
        <polyline points={cells.map(([a, b]) => `${cx(a)},${cy(b)}`).join(' ')} fill="none" stroke={color} strokeWidth={4} strokeDasharray="2 8" strokeLinecap="round" />
        {cells.map(([a, b], i) => <circle key={i} cx={cx(a)} cy={cy(b)} r={cell * 0.17} fill={color} />)}
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- question card
const QTEXT = (hl: number[]) => (
  <>
    The <Hl on={hl[0] ?? NEVER}>25 points</Hl> <Tex tex="(x, y)" size={50} /> with <Tex tex="x" size={50} /> and <Tex tex="y" size={50} /> each in <Tex tex="\{0, 1, 2, 3, 4\}" size={50} /> are marked. How many ways are there to choose{' '}
    <Hl on={hl[1] ?? NEVER}>three different marked points</Hl> so that the average of their <Tex tex="x" size={50} />-coordinates and the average of their <Tex tex="y" size={50} />-coordinates are <Hl on={hl[2] ?? NEVER}>both integers</Hl>?
  </>
);
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; o?: number }> = ({ x, y, w, size, hl = [], o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    {QTEXT(hl)}
  </div>
);

export const CHOICES = [200, 232, 248, 264, 296];
/** Choice pills; `start(i)` = pop frame, `green` = index turned green at `greenT`. */
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; green?: number; greenT?: number; always?: boolean }> = ({ x, y, start, size = 44, gap = 22, green, greenT = NEVER, always }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export { Audio, Sequence };
