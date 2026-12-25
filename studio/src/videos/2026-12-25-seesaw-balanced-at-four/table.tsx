import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { win } from './base';
import { type Cfg, mkCfg, Seesaw, Arc, tileColor, type TileSpec } from './seesaw';

export type Row = { low: number[]; steps: number; high: number[][]; ways: number; line: number; t: number };
const CX = { low: 930, steps: 1170, high: 1250, ways: 1840 };
const rowY = (i: number) => 190 + 76 * i;
const CH = 56;

const Chip56: React.FC<{ cfg: Cfg; n: number; x: number; y: number; o?: number; grey?: boolean }> = ({ cfg, n, x, y, o = 1, grey }) => (
  <div style={{ position: 'absolute', left: x, top: y - CH / 2, width: CH, height: CH, borderRadius: 12, background: grey ? '#fff' : tileColor(cfg, n), border: grey ? `4px dashed ${C.red}` : undefined, boxSizing: 'border-box', color: grey ? C.red : '#fff', fontSize: n > 9 ? 42 : 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>{n}</div>
);
const gw = (g: number[]) => g.length * (CH + 4) - 4;

export const Table: React.FC<{ cfg: Cfg; heads: string[]; rows: Row[]; start: number[]; end: number[]; o?: number; waysO?: number }> = ({ cfg, heads, rows, start, end, o = 1, waysO = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ opacity: o }}>
        {[[CX.low, 220, 'left'], [CX.steps - 80, 160, 'center'], [CX.high, 400, 'left'], [CX.ways - 100, 200, 'center']].map(([x, w, al], i) => (
          <div key={i} style={{ position: 'absolute', left: x as number, top: 94, fontSize: 44, fontWeight: 800, color: C.muted, width: w as number, textAlign: al as 'left' | 'center' }}>{heads[i]}</div>
        ))}
      </div>
      {rows.map((r, i) => {
        const p = ease(f, start[i], 10);
        if (p <= 0) return null;
        const hl = win(f, start[i], end[i]);
        const y = rowY(i);
        let hx = CX.high;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 900, top: y - 34, width: 1000, height: 68, borderRadius: 20, background: C.violetSoft, opacity: hl * o * 0.8 }} />
            <div style={{ opacity: p * o }}>
              {r.low.length === 0 && <div style={{ position: 'absolute', left: CX.low, top: y - 26, fontSize: 44, fontWeight: 800, color: C.muted }}>none</div>}
              {r.low.map((n, k) => <Chip56 key={k} cfg={cfg} n={n} x={CX.low + k * (CH + 4)} y={y} />)}
              <div style={{ position: 'absolute', left: CX.steps - 40, width: 80, top: y - 30, textAlign: 'center', fontSize: 48, fontWeight: 900 }}>{r.steps}</div>
              {r.high.length === 0 && <div style={{ position: 'absolute', left: CX.high, top: y - 26, fontSize: 44, fontWeight: 800, color: C.muted }}>none</div>}
              {r.high.map((g, gi) => {
                const x0 = hx; hx += gw(g) + 24;
                return <div key={gi}>{g.map((n, k) => <Chip56 key={k} cfg={cfg} n={n} x={x0 + k * (CH + 4)} y={y} />)}</div>;
              })}
            </div>
            <div style={{ position: 'absolute', left: CX.ways - 40, width: 80, top: y - 32, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.green, opacity: p * waysO }}>{r.ways}</div>
          </div>
        );
      })}
    </>
  );
};
export const highEnd = (r: Row) => CX.high + r.high.reduce((s, g) => s + gw(g) + 24, 0) - 24;
export { CX, rowY, CH, Chip56, gw };

/** Seesaw (small, left) showing each row's balanced groups in turn. */
export const MatchSeesaw: React.FC<{ cfg: Cfg; rows: Row[]; start: number[]; end: number[]; extra?: TileSpec[] }> = ({ cfg, rows, start, end, extra = [] }) => {
  const f = useCurrentFrame();
  const tiles: TileSpec[] = [];
  rows.forEach((r, i) => {
    const rs = start[i], re = end[i];
    r.low.forEach((n) => tiles.push({ n, at: rs + 2, end: re - 4, drop: 60 }));
    const G = r.high.length, span = re - rs - 10;
    r.high.forEach((g, gi) => {
      const gs = rs + 8 + (span * gi) / G, ge = gi === G - 1 ? re - 4 : rs + 8 + (span * (gi + 1)) / G;
      g.forEach((n) => tiles.push({ n, at: gs, end: ge, drop: 60 }));
    });
  });
  void f;
  return <Seesaw cfg={cfg} tiles={[...tiles, ...extra]} />;
};
export { mkCfg, Arc };
