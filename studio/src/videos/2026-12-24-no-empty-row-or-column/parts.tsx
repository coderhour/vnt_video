import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-no-empty-row-or-column';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const NEVER = 1e9;
export const INK = C.ink;
export const GRN = C.primary;
export const VIO = C.violet;
export const AMB = '#d98200';
export const AMBF = C.amber;
export const RED = C.red;
export const OK = C.green;
export const GREY = '#e3e6ee';
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;
export const tg = (s: string) => T`{\color{#0cc281}${s}}`;
export const tv = (s: string) => T`{\color{#7b61ff}${s}}`;
export const tr = (s: string) => T`{\color{#ef4343}${s}}`;
export const ta = (s: string) => T`{\color{#d98200}${s}}`;

export const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

/** Check / cross mark (SVG, centred at x,y). */
export const Mk: React.FC<{ x: number; y: number; ok?: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 30 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = size * (0.5 + 0.5 * ease(f, start, 10));
  const c = ok ? OK : RED;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <circle r={s * 1.4} fill="#fff" fillOpacity={0.92} />
      {ok ? <path d={`M${-s * 0.8} 0 L${-s * 0.2} ${s * 0.65} L${s * 0.9} ${-s * 0.6}`} fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        : <path d={`M${-s} ${-s} L${s} ${s} M${s} ${-s} L${-s} ${s}`} stroke={c} strokeWidth={9} strokeLinecap="round" />}
    </g>
  );
};

/** Strike line across a box (x,y top-left, w,h). */
export const Strike: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  const k = ease(f, start, 10);
  if (k <= 0) return null;
  return <line x1={x - 6} y1={y + h / 2} x2={x - 6 + (w + 12) * k} y2={y + h / 2} stroke={color} strokeWidth={9} strokeLinecap="round" />;
};

export type GridProps = {
  x: number; y: number; cell?: number; rows: string[]; // chars: 0, 1, . (undecided)
  rowT?: number[]; cellT?: (r: number, c: number) => number; // reveal frames (default 0 = visible)
  rowTint?: (string | undefined)[]; // outline colour per row
  red?: number[]; redT?: number; redEnd?: number; redColor?: string; // column outlines
  rowRed?: number[]; rowRedT?: number;
  names?: string[]; cols?: string[]; fs?: number; lab?: number; gap?: number; op?: number;
  flipT?: number; // when set, the cell(s) marked '?' alternate 0 / 1 after this frame
};
/** A 0/1 grid. 1 = green, 0 = grey, '.' = undecided (dashed, blank). */
export const Grid: React.FC<GridProps> = ({ x, y, cell = 160, rows, rowT, cellT, rowTint, red = [], redT = NEVER, redEnd, redColor = RED, rowRed = [], rowRedT = NEVER, names, cols, fs, lab = 52, gap = 8, op = 1, flipT = NEVER }) => {
  const f = useCurrentFrame();
  const font = fs ?? (cell >= 110 ? cell * 0.5 : cell * 0.75);
  const nr = rows.length, nc = rows[0].length;
  return (
    <g opacity={op}>
      {cols?.map((c, i) => <text key={'c' + i} x={x + i * cell + cell / 2} y={y - 34} textAnchor="middle" dominantBaseline="central" fontSize={lab} fontWeight={900} fill={INK}>{c}</text>)}
      {names?.map((n, r) => <text key={'n' + r} x={x - 26} y={y + r * cell + cell / 2} textAnchor="end" dominantBaseline="central" fontSize={lab} fontWeight={900} fill={INK}>{n}</text>)}
      {rows.map((row, r) => row.split('').map((ch, c) => {
        const t = cellT ? cellT(r, c) : rowT ? rowT[r] : -99;
        const o = ease(f, t, 8);
        if (o <= 0) return null;
        const flip = ch === '?';
        const v = flip ? (Math.floor(Math.max(0, f - flipT) / 14) % 2 === 0 ? '0' : '1') : ch;
        const und = ch === '.' || (flip && f < flipT);
        const one = v === '1' && !und;
        const cx = x + c * cell, cy = y + r * cell;
        return (
          <g key={r + '-' + c} opacity={o} transform={`translate(${cx + cell / 2} ${cy + cell / 2}) scale(${0.85 + 0.15 * o}) translate(${-cell / 2} ${-cell / 2})`}>
            <rect x={gap / 2} y={gap / 2} width={cell - gap} height={cell - gap} rx={cell * 0.12}
              fill={und ? '#fff' : one ? GRN : GREY} stroke={und ? '#aab1c0' : 'none'} strokeWidth={und ? 4 : 0} strokeDasharray={und ? '12 9' : undefined} />
            {!und && <text x={cell / 2} y={cell / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={font} fontWeight={900} fill={one ? '#fff' : '#8a91a0'}>{v}</text>}
          </g>
        );
      }))}
      {rowTint?.map((col, r) => col && <rect key={'t' + r} x={x - 4} y={y + r * cell - 2} width={nc * cell + 8} height={cell + 4} rx={cell * 0.14} fill={col} fillOpacity={0.12} stroke={col} strokeWidth={7} />)}
      {red.map((c) => {
        const k = ease(f, redT, 10) * (redEnd === undefined ? 1 : 1 - ease(f, redEnd, 8));
        return k > 0 && <rect key={'rc' + c} x={x + c * cell - 2} y={y - 4} width={cell + 4} height={nr * cell + 8} rx={cell * 0.14} fill="none" stroke={redColor} strokeWidth={9} opacity={k} />;
      })}
      {rowRed.map((r) => {
        const k = ease(f, rowRedT, 10);
        return k > 0 && <rect key={'rr' + r} x={x - 4} y={y + r * cell - 2} width={nc * cell + 8} height={cell + 4} rx={cell * 0.14} fill="none" stroke={RED} strokeWidth={9} opacity={k} />;
      })}
    </g>
  );
};

/** Curly-ish bracket line beside a grid: a row bracket (horizontal span) or column bracket. */
export const Brk: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string }> = ({ x1, y1, x2, y2, start, end, color = VIO }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = ease(f, start, 14);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={color} strokeWidth={9} strokeLinecap="round" opacity={o} />;
};

/** 3-cell pattern strip (cells 64 px, digits 48), optional struck / check / cross. */
export const Strip: React.FC<{ x: number; y: number; p: string; start: number; struck?: number; mark?: 'ok' | 'x'; markT?: number; cell?: number; op?: number; end?: number }> = ({ x, y, p, start, struck, mark, markT, cell = 64, op = 1, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  const so = struck !== undefined ? 1 - 0.55 * ease(f, struck, 8) : 1;
  if (o <= 0) return null;
  return (
    <g opacity={o * so}>
      <Grid x={x} y={y} cell={cell} rows={[p]} gap={6} />
      {struck !== undefined && <Strike x={x} y={y} w={cell * p.length} h={cell} start={struck} />}
      {mark && <Mk x={x + cell * p.length + 40} y={y + cell / 2} ok={mark === 'ok'} start={markT ?? start + 6} size={22} />}
    </g>
  );
};

// ---------------------------------------------------------------- html overlay helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(1.12, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};

/** A KaTeX row; `box` outlines it. */
export const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.05 * g})`, transformOrigin: '0 50%', ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};

/** Choice pills in a grid (2 columns). `start(i)` = pop frame; `green` highlights one. */

export const CHOICES = ['174', '216', '262', '264', '265'];
/** Choice pills. `start(i)` = pop frame; `green` highlights one; `dim` fades the others. */
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number }> = ({ x, y, start, w = 184, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * (w + 16), top: y, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...fadeUp(f, start(i), 10), background: '#fff', color: INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${C.line}` }}>
          <span style={{ color: C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: size }}>{c}</span>
        </div>
      ))}
    </>
  );
};

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 80 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 110, width: 300, height: 220, borderRadius: 60, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** Outline rectangle that fades in (and optionally out). */
export const Box: React.FC<{ x: number; y: number; w: number; h: number; color?: string; start: number; end?: number; sw?: number }> = ({ x, y, w, h, color = VIO, start, end, sw = 8 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <rect x={x} y={y} width={w} height={h} rx={18} fill="none" stroke={color} strokeWidth={sw} opacity={o} />;
};

/** A dashed-sheet style sign-up grid: white cells, a green tick for each joined club. */
export const Sheet: React.FC<{ x: number; y: number; cell: number; rows: string[]; names: string[]; cols: string[]; fade?: number; lab?: number }> = ({ x, y, cell, rows, names, cols, fade = NEVER, lab = 46 }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, fade, 10);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {cols.map((c, i) => <text key={c} x={x + i * cell + cell / 2} y={y - 34} textAnchor="middle" dominantBaseline="central" fontSize={lab} fontWeight={900} fill={INK}>{c}</text>)}
      {names.map((n, r) => <text key={n} x={x - 26} y={y + r * cell + cell / 2} textAnchor="end" dominantBaseline="central" fontSize={lab} fontWeight={900} fill={INK}>{n}</text>)}
      {rows.map((row, r) => row.split('').map((ch, c) => (
        <g key={r + '-' + c} transform={`translate(${x + c * cell} ${y + r * cell})`}>
          <rect x={4} y={4} width={cell - 8} height={cell - 8} rx={cell * 0.12} fill="#fff" stroke="#cfd5e3" strokeWidth={4} />
          {ch === '1' && <path d={`M${cell * 0.27} ${cell * 0.52} L${cell * 0.44} ${cell * 0.7} L${cell * 0.74} ${cell * 0.3}`} fill="none" stroke={GRN} strokeWidth={cell * 0.09} strokeLinecap="round" strokeLinejoin="round" />}
        </g>
      )))}
    </g>
  );
};

/** The full question card (right side by default). */
export const QCard: React.FC<{ scene: Scene; hl?: boolean; x?: number; y?: number; w?: number; size?: number }> = ({ scene, hl = true, x = 880, y = 110, w = 980, size = 42 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Each cell of a <Hl on={h(1, 0.3)}>3×3 grid</Hl> is filled with a 0 or a 1. How many fillings have <Hl on={h(2, 0.3)}>at least one 1 in every row</Hl> and <Hl on={h(2, 0.6)}>at least one 1 in every column</Hl>?
    </div>
  );
};
