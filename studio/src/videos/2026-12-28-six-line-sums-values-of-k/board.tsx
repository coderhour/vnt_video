import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { C } from '../../lib/theme';
import { ERR, MarkIcon, VIO, win } from './parts';
import { range } from '../../lib/anim';

export const ODD = '#f59f0a';
export const ODD_T = 'rgba(245,159,10,0.24)';
export const ODD_D = '#a85f00';
export const EVN = '#3c83f6';
export const EVN_T = 'rgba(60,131,246,0.14)';
export const EVN_D = '#2260c8';

export const G = { x: 180, y: 190, s: 150, gp: 12 };
export const cellX = (c: number) => G.x + c * (G.s + G.gp);
export const cellY = (r: number) => G.y + r * (G.s + G.gp);
export const ROWX = G.x + 3 * G.s + 2 * G.gp + 22;
export const COLY = G.y + 3 * G.s + 2 * G.gp + 18;

// ---------- tray tiles ----------
export const TRAY = (n: number): [number, number] => [900 + (n - 1) * 104, 724];
export const TRAY_S = 88;
export const CELL_TILE = 138;

export const Tile: React.FC<{ n: number; x: number; y: number; size: number; oddAt?: number; greyAt?: number; pulse?: number; o?: number }> = ({ n, x, y, size, oddAt, greyAt, pulse, o = 1 }) => {
  const f = useCurrentFrame();
  const od = oddAt === undefined ? 0 : oddAt < 0 ? 1 : ease(f, oddAt, 10);
  const gr = greyAt === undefined ? 0 : ease(f, greyAt, 10);
  const pu = pulse === undefined ? 0 : ease(f, pulse, 6) * (1 - ease(f, pulse + 8, 16));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: C.card, border: `${Math.max(3, size * 0.045)}px solid ${od > 0.5 ? ODD : '#c4cad6'}`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)', opacity: o * (1 - 0.55 * gr), transform: `scale(${1 + 0.16 * pu})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: C.ink }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: size * 0.2, background: ODD, opacity: 0.26 * od }} />
      <span style={{ position: 'relative' }}>{n}</span>
    </div>
  );
};

/** The nine number tiles: in the tray, then flying into grid cells (`fly[n] = {t0, t1, cell}`). */
export const Tiles: React.FC<{ show?: number; fly?: Record<number, { t0: number; t1: number; cell: number }>; oddAt?: (n: number) => number | undefined; pulse?: (n: number) => number | undefined; only?: number[]; hideTray?: boolean }> = ({ show = -1, fly = {}, oddAt, pulse, only, hideTray }) => {
  const f = useCurrentFrame();
  const o = win(f, show);
  return (
    <>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
        if (only && !only.includes(n)) return null;
        const [tx, ty] = TRAY(n);
        const fl = fly[n];
        if (!fl) return hideTray ? null : <Tile key={n} n={n} x={tx} y={ty} size={TRAY_S} oddAt={oddAt?.(n)} pulse={pulse?.(n)} o={o} />;
        const p = ease(f, fl.t0, fl.t1 - fl.t0);
        const r = Math.floor(fl.cell / 3), c = fl.cell % 3;
        const gx = cellX(c) + (G.s - CELL_TILE) / 2, gy = cellY(r) + (G.s - CELL_TILE) / 2;
        const sz = TRAY_S + (CELL_TILE - TRAY_S) * p;
        return (
          <div key={n}>
            {!hideTray && p < 1 && <div style={{ position: 'absolute', left: tx, top: ty, width: TRAY_S, height: TRAY_S, boxSizing: 'border-box', borderRadius: TRAY_S * 0.2, border: '3px dashed #d5dae6', opacity: o }} />}
            <Tile n={n} x={tx + (gx - tx) * p} y={ty + (gy - ty) * p - 60 * 4 * p * (1 - p) * 0.4} size={sz} oddAt={oddAt?.(n)} pulse={pulse?.(n)} o={o} />
          </div>
        );
      })}
    </>
  );
};

// ---------- board ----------
export type CellT = { at: number; kind?: 'odd' | 'ring' | 'hi' };

export const Board: React.FC<{ x0?: number; y0?: number; s?: number; gp?: number; tint?: (r: number, c: number) => CellT | undefined; vals?: (number | null)[]; valAt?: (i: number) => number; pulse?: (r: number, c: number) => number | undefined; fs?: number; rows?: number }> = ({ x0 = G.x, y0 = G.y, s = G.s, gp = G.gp, tint, vals, valAt, pulse, fs = 82, rows = 3 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(rows).map((r) =>
        [0, 1, 2].map((c) => {
          const t = tint?.(r, c);
          const p = t ? (t.at < 0 ? 1 : ease(f, t.at, 12)) : 0;
          const pu = pulse?.(r, c);
          const pp = pu === undefined ? 0 : ease(f, pu, 6) * (1 - ease(f, pu + 8, 16));
          const v = vals?.[r * 3 + c];
          const va = valAt ? ease(f, valAt(r * 3 + c), 10) : 1;
          const col = t?.kind === 'ring' ? VIO : ODD;
          return (
            <div key={`${r}${c}`} style={{ position: 'absolute', left: x0 + c * (s + gp), top: y0 + r * (s + gp), width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.15, background: C.card, border: `5px solid ${p > 0.5 ? col : '#d5dae6'}`, transform: `scale(${1 + 0.1 * pp})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink, boxShadow: '0 3px 10px rgba(30,40,80,0.06)' }}>
              {t && <div style={{ position: 'absolute', inset: 0, borderRadius: s * 0.12, background: col, opacity: (t.kind === 'ring' ? 0.12 : 0.28) * p }} />}
              {v !== null && v !== undefined && <span style={{ position: 'relative', opacity: va }}>{v}</span>}
            </div>
          );
        }),
      )}
    </>
  );
};

// ---------- sum pills ----------
export type Entry = { at: number; t?: string; kind: 'q' | 'hi' | 'odd' | 'even' | 'tag' | 'bad' | 'none'; mark?: 'ok' | 'x'; size?: number };
export const Q: Entry = { at: -1, t: '?', kind: 'q' };

const Pill3: React.FC<{ x: number; y: number; w: number; h: number; entries: Entry[] }> = ({ x, y, w, h, entries }) => {
  const f = useCurrentFrame();
  const cur = [...entries].reverse().find((e) => f >= e.at);
  if (!cur || cur.kind === 'none') return null;
  const o = cur.at < 0 ? 1 : ease(f, cur.at, 10);
  const sc = cur.at < 0 ? 1 : 0.9 + 0.1 * pop(f, cur.at);
  const k = cur.kind;
  const bg = k === 'odd' ? ODD_T : k === 'even' ? EVN_T : k === 'tag' ? 'rgba(123,97,255,0.14)' : k === 'bad' ? 'rgba(239,67,67,0.12)' : k === 'hi' ? 'rgba(123,97,255,0.16)' : 'transparent';
  const bd = k === 'odd' ? ODD : k === 'even' ? EVN : k === 'tag' ? VIO : k === 'bad' ? ERR : k === 'hi' ? VIO : '#c4cad6';
  const tc = k === 'odd' ? ODD_D : k === 'even' ? EVN_D : k === 'tag' ? VIO : k === 'bad' ? ERR : k === 'hi' ? VIO : C.muted;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: bg, border: `${k === 'q' ? 4 : 5}px ${k === 'q' ? 'dashed' : 'solid'} ${bd}`, color: tc, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: cur.size ?? 50, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `scale(${sc})` }}>
      <span>{cur.t}</span>
      {cur.mark && <MarkIcon ok={cur.mark === 'ok'} size={Math.min(44, h * 0.55)} start={cur.at < 0 ? 0 : cur.at} />}
    </div>
  );
};

export const Sums: React.FC<{ rows?: (Entry[] | null)[]; cols?: (Entry[] | null)[]; s?: number; gp?: number; x0?: number; y0?: number; nr?: number }> = ({ rows, cols, s = G.s, gp = G.gp, x0 = G.x, y0 = G.y, nr = 3 }) => {
  const rx = x0 + 3 * s + 2 * gp + 22, cy0 = y0 + nr * s + (nr - 1) * gp + 18;
  return (
    <>
      {rows?.map((e, i) => e && <Pill3 key={`r${i}`} x={rx} y={y0 + i * (s + gp) + (s - 84) / 2} w={220} h={84} entries={e} />)}
      {cols?.map((e, j) => e && <Pill3 key={`c${j}`} x={x0 + j * (s + gp)} y={cy0} w={s} h={80} entries={e} />)}
    </>
  );
};


export type Move = { t0: number; t1: number; cell: number; lift?: number };
const cellPos = (cell: number): [number, number] => [cellX(cell % 3) + (G.s - CELL_TILE) / 2, cellY(Math.floor(cell / 3)) + (G.s - CELL_TILE) / 2];

/** Number tiles: in the tray, then along their moves (tray -> cell -> cell ...), fading in at `a` and out at `b`. */
export const Placed: React.FC<{ moves: Record<number, Move[]>; a?: number; b?: number; only?: number[] }> = ({ moves, a = -1, b, only }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.01) return null;
  return (
    <>
      {(only ?? range(9).map((i) => i + 1)).map((n) => {
        let [x, y] = TRAY(n);
        let sz = TRAY_S;
        const tray = TRAY(n);
        let first = true;
        for (const m of moves[n] ?? []) {
          const p = ease(f, m.t0, m.t1 - m.t0);
          if (p <= 0) break;
          const [gx, gy] = cellPos(m.cell);
          x += (gx - x) * p;
          y += (gy - y) * p - (m.lift ?? 24) * 4 * p * (1 - p);
          sz += (CELL_TILE - sz) * p;
          if (p < 1) break;
          first = false;
        }
        const ghost = (moves[n]?.[0] && f >= moves[n][0].t0) || false;
        return (
          <div key={n}>
            {first && ghost && <div style={{ position: 'absolute', left: tray[0], top: tray[1], width: TRAY_S, height: TRAY_S, boxSizing: 'border-box', borderRadius: TRAY_S * 0.2, border: '3px dashed #d5dae6', opacity: o }} />}
            <Tile n={n} x={x} y={y} size={sz} oddAt={n % 2 ? -1 : undefined} o={o} />
          </div>
        );
      })}
    </>
  );
};
