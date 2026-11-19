import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-17-grid-moves-corners';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const GREEN_T = '#bde7cf'; // 25% of #21c45d over a cell
export const PURP_T = '#d3cff8'; // 25% of #7b61ff over a cell
const CELL = '#f1f3f5';
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, p: number) => {
  const x = rgb(a);
  const y = rgb(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * p)).join(',')})`;
};

/** Step function: value of the last keyframe at or before f. */
export const st = <T,>(f: number, init: T, keys: [number, T][]): T => {
  let v = init;
  for (const [k, x] of keys) if (f >= k) v = x;
  return v;
};

export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 42, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 56, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p }}>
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

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    {children}
  </svg>
);

// ---------- the 3×3 grid ----------
export type Geo = { x: number; y: number; cell: number; gap: number };
export const GEO: Geo = { x: 220, y: 190, cell: 170, gap: 8 };
/** Top-left corner of cell i (0..8, row-major) in px. */
export const cpos = (g: Geo, i: number): [number, number] => [g.x + (i % 3) * (g.cell + g.gap), g.y + Math.floor(i / 3) * (g.cell + g.gap)];
export const ccenter = (g: Geo, i: number): [number, number] => {
  const [x, y] = cpos(g, i);
  return [x + g.cell / 2, y + g.cell / 2];
};
// cell names: TL 0, T 1, TR 2, L 3, C 4, R 5, BL 6, B 7, BR 8
export const TL = 0, T = 1, TR = 2, L = 3, CC = 4, R = 5, BL = 6, B = 7, BR = 8;
export const CORNERS = [TL, TR, BR, BL];
export const EDGES = [T, R, B, L];
export const GREENS = [TL, TR, BR, BL, CC];

export type Cell = {
  v?: string | number;
  unk?: boolean; // grey "?"
  ucolor?: string;
  ring?: string;
  tint?: 'g' | 'p';
  tp?: number; // tint progress 0..1
  goal?: number;
  sc?: number; // whole-cell scale/opacity 0..1
  label?: string;
  strike?: boolean;
  vc?: string; // value color
};

export const Grid: React.FC<{ g?: Geo; cells: (Cell | undefined)[] }> = ({ g = GEO, cells }) => {
  const k = g.cell / 170;
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const c = cells[i] ?? {};
        const [x, y] = cpos(g, i);
        const sc = c.sc ?? 1;
        const fill = c.tint ? mix(CELL, c.tint === 'g' ? GREEN_T : PURP_T, c.tp ?? 1) : CELL;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: g.cell, height: g.cell, boxSizing: 'border-box', borderRadius: 12 * k, background: fill, border: c.ring ? `${6 * k}px solid ${c.ring}` : `${3 * k}px solid #c9ced6`, opacity: Math.min(1, sc * 1.5), transform: `scale(${0.6 + 0.4 * sc})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {c.unk ? (
              <span style={{ fontSize: 80 * k, fontWeight: 900, color: c.ucolor ?? '#9aa1ab' }}>?</span>
            ) : c.v !== undefined ? (
              <span style={{ fontSize: 80 * k, fontWeight: 800, color: c.vc ?? C.ink }}>{c.v}</span>
            ) : null}
            {c.goal !== undefined && (
              <span style={{ position: 'absolute', right: 8 * k, top: 6 * k, minWidth: 44 * k, textAlign: 'center', background: '#fff', border: `${2 * k}px solid #c9ced6`, borderRadius: 999, fontSize: 34 * k, fontWeight: 800, color: C.muted, padding: `0 ${8 * k}px` }}>{c.goal}</span>
            )}
            {c.label && <span style={{ position: 'absolute', bottom: 8 * k, left: 0, right: 0, textAlign: 'center', fontSize: 34 * k, fontWeight: 800, color: C.muted }}>{c.label}</span>}
            {c.strike && (
              <svg width={g.cell} height={g.cell} style={{ position: 'absolute', inset: -3 * k }}>
                <line x1={20 * k} y1={20 * k} x2={g.cell - 20 * k} y2={g.cell - 20 * k} stroke={ERR} strokeWidth={12 * k} strokeLinecap="round" />
                <line x1={g.cell - 20 * k} y1={20 * k} x2={20 * k} y2={g.cell - 20 * k} stroke={ERR} strokeWidth={12 * k} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

/** Outline around exactly two side-sharing cells, with an optional ×n counter on its border. */
export const Domino: React.FC<{ g?: Geo; a: number; b: number; color?: string; o?: number; n?: number }> = ({ g = GEO, a, b, color = GRN, o = 1, n }) => {
  if (o < 0.01) return null;
  const [ax, ay] = cpos(g, a);
  const [bx, by] = cpos(g, b);
  const x0 = Math.min(ax, bx) - 7;
  const y0 = Math.min(ay, by) - 7;
  const x1 = Math.max(ax, bx) + g.cell + 7;
  const y1 = Math.max(ay, by) + g.cell + 7;
  const horiz = ay === by;
  const cx = horiz ? (ax + bx + g.cell) / 2 : x1;
  const cy = horiz ? y0 : (ay + by + g.cell) / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, boxSizing: 'border-box', border: `5px solid ${color}`, borderRadius: 22, background: 'rgba(12,194,129,0.05)' }} />
      {n !== undefined && n > 0 && (
        <div style={{ position: 'absolute', left: cx, top: cy, transform: 'translate(-50%, -50%)', background: color, color: '#fff', borderRadius: 999, padding: '0 16px', height: 46, lineHeight: '46px', fontSize: 38, fontWeight: 900, whiteSpace: 'nowrap' }}>×{n}</div>
      )}
    </div>
  );
};

/** A "+1" chip that pops on a cell and drifts up. */
export const Plus: React.FC<{ g?: Geo; i: number; start: number; text?: string; color?: string }> = ({ g = GEO, i, start, text = '+1', color = GRN }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 40) return null;
  const [x, y] = cpos(g, i);
  const s = pop(f, start);
  const o = 1 - ease(f, start + 28, 10);
  return (
    <div style={{ position: 'absolute', left: x + g.cell - 90, top: y - 22 - t * 0.4, background: color, color: '#fff', borderRadius: 999, padding: '0 16px', height: 46, lineHeight: '46px', fontSize: 38, fontWeight: 900, opacity: o, transform: `scale(${s})` }}>{text}</div>
  );
};

/** Dashed diagonal "not a move" pair. */
export const Diag: React.FC<{ g?: Geo; a: number; b: number; start: number }> = ({ g = GEO, a, b, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o < 0.01) return null;
  const [ax0, ay0] = ccenter(g, a);
  const [bx0, by0] = ccenter(g, b);
  const ux = Math.sign(bx0 - ax0);
  const uy = Math.sign(by0 - ay0);
  const [ax, ay] = [ax0 + ux * 26, ay0 + uy * 26];
  const [bx, by] = [bx0 - ux * 26, by0 - uy * 26];
  return (
    <Svg>
      <g opacity={o}>
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke={ERR} strokeWidth={8} strokeDasharray="16 14" strokeLinecap="round" />
        <circle cx={(ax + bx) / 2} cy={(ay + by) / 2} r={34} fill={ERR} />
        <path d={`M${(ax + bx) / 2 - 14} ${(ay + by) / 2 - 14} l28 28 M${(ax + bx) / 2 + 14} ${(ay + by) / 2 - 14} l-28 28`} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
      </g>
    </Svg>
  );
};

export type ChipMark = { at: number; kind: 'ok' | 'bad' | 'dim'; tag?: string; tagAt?: number };
/** Answer choices (A–E) at (x, y), each fading up at start(i); `mark(i)` colors a chip from a frame on. */
export const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; mark?: (i: number) => ChipMark | undefined }> = ({ x, y, start, mark }) => {
  const f = useCurrentFrame();
  const vals = [10, 16, 17, 20, 34];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {vals.map((v, i) => {
        const m = mark?.(i);
        const p = m ? ease(f, m.at, 10) : 0;
        const ok = m?.kind === 'ok';
        const bad = m?.kind === 'bad';
        const bg = ok ? mix('#ffffff', '#21c45d', p) : '#ffffff';
        const col = ok ? (p > 0.5 ? '#fff' : C.ink) : bad ? mix('#333333', '#ef4343', p) : C.ink;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, start(i), 10), opacity: ease(f, start(i), 10) * (m?.kind === 'dim' || bad ? 1 - 0.35 * p : 1) }}>
            <div style={{ background: bg, color: col, borderRadius: 18, padding: '8px 20px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', textDecoration: bad && p > 0.5 ? 'line-through' : undefined }}>
              <span style={{ color: ok && p > 0.5 ? '#fff' : C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {v}
            </div>
            {m?.tag && f >= (m.tagAt ?? m.at) && (
              <div style={{ position: 'absolute', left: '50%', top: 82, transform: `translateX(-50%) scale(${pop(f, m.tagAt ?? m.at)})`, background: ok ? OK : ERR, color: '#fff', borderRadius: 999, padding: '0 16px', height: 44, lineHeight: '44px', fontSize: 36, fontWeight: 800, whiteSpace: 'nowrap' }}>{m.tag}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};
