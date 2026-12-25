import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Stage } from '../../lib/grid';

export const SLUG = '2026-12-24-one-whole-around-a-ring';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const V = C.violet; // odd team
export const G = C.primary; // even team
export const AMB = C.amber;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const sinp = (f: number, t: number, d = 24) => Math.sin(Math.min(1, Math.max(0, (f - t) / d)) * Math.PI);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Ring geometry: x1..x6 clockwise from top left, y down. */
const DIR = [[-0.5, -0.866], [0.5, -0.866], [1, 0], [0.5, 0.866], [-0.5, 0.866], [-1, 0]];
export const pos = (k: number, cx: number, cy: number, R: number): [number, number] => [cx + DIR[k][0] * R, cy + DIR[k][1] * R];

/** x with a subscript, for SVG text. */
export const Xs: React.FC<{ i: string | number; fs: number }> = ({ i, fs }) => (
  <>x<tspan baselineShift="sub" fontSize={fs * 0.62}>{i}</tspan></>
);
/** Two-letter product label like x1x2 for SVG text. */
export const Xp: React.FC<{ a: number; b: number; fs: number }> = ({ a, b, fs }) => (
  <>x<tspan baselineShift="sub" fontSize={fs * 0.62}>{a}</tspan>x<tspan baselineShift="sub" fontSize={fs * 0.62}>{b}</tspan></>
);

export const Hatch: React.FC = () => (
  <defs>
    <pattern id="hatch-owr" width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={22} height={22} fill="#eef0f5" />
      <line x1={0} y1={0} x2={0} y2={22} stroke="#a9b0c0" strokeWidth={9} />
    </pattern>
  </defs>
);

export type NS = { fill?: string; stroke?: string; op?: number; txt?: string | null; tc?: string; scale?: number; lab?: number; txtSize?: number };
export type ES = { draw?: number; color?: string; w?: number; two?: [string, string]; dash?: boolean; op?: number };

/** The ring of six circles with its six neighbour edges. `outer` puts the x-labels outside (so chips / values go inside). */
export const Ring: React.FC<{ cx: number; cy: number; R: number; r: number; fs?: number; nodes?: NS[]; edges?: ES[]; outer?: boolean; names?: string[]; children?: React.ReactNode }> = ({
  cx, cy, R, r, fs = 52, nodes = [], edges = [], outer = false, names, children,
}) => (
  <>
    {range(6).map((e) => {
      const es = edges[e] ?? {};
      const [ax, ay] = pos(e, cx, cy, R);
      const [bx, by] = pos((e + 1) % 6, cx, cy, R);
      const d = es.draw ?? 1;
      const op = es.op ?? 1;
      const w = es.w ?? 10;
      const ex = ax + (bx - ax) * d;
      const ey = ay + (by - ay) * d;
      if (op <= 0 || d <= 0) return null;
      if (es.two) {
        const mx = (ax + bx) / 2, my = (ay + by) / 2;
        return (
          <g key={e} opacity={op}>
            <line x1={ax} y1={ay} x2={mx} y2={my} stroke={es.two[0]} strokeWidth={w} strokeLinecap="round" />
            <line x1={mx} y1={my} x2={bx} y2={by} stroke={es.two[1]} strokeWidth={w} strokeLinecap="round" />
          </g>
        );
      }
      return <line key={e} x1={ax} y1={ay} x2={ex} y2={ey} stroke={es.color ?? '#c9cfdc'} strokeWidth={w} strokeLinecap="round" strokeDasharray={es.dash ? '4 18' : undefined} opacity={op} />;
    })}
    {children}
    {range(6).map((k) => {
      const ns = nodes[k] ?? {};
      const [x, y] = pos(k, cx, cy, R);
      const op = ns.op ?? 1;
      const tc = ns.tc ?? C.ink;
      const lab = ns.lab ?? 1;
      const dx = DIR[k][0], dy = DIR[k][1];
      const nm = names?.[k];
      return (
        <g key={k}>
        <circle cx={x} cy={y} r={r * (ns.scale ?? 1)} fill="#fff" />
        <g opacity={op} transform={`translate(${x} ${y}) scale(${ns.scale ?? 1})`}>
          <circle r={r} fill={ns.fill ?? '#fff'} stroke={ns.stroke ?? '#b5bccd'} strokeWidth={7} />
          {!outer && ns.txt == null && (
            <text textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={tc} opacity={lab}>{nm ?? <Xs i={k + 1} fs={fs} />}</text>
          )}
          {ns.txt != null && <text textAnchor="middle" dominantBaseline="central" fontSize={ns.txtSize ?? fs} fontWeight={900} fill={tc}>{ns.txt}</text>}
          {outer && (
            <text x={dx * (r + 40)} y={dy * (r + 36)} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={C.muted} opacity={lab}>{nm ?? <Xs i={k + 1} fs={fs} />}</text>
          )}
        </g>
        </g>
      );
    })}
  </>
);

/** White pill label drawn on the middle of ring edge e. */
export const EdgeLab: React.FC<{ e: number; cx: number; cy: number; R: number; txt: string; op: number; fs?: number; w?: number; color?: string }> = ({ e, cx, cy, R, txt, op, fs = 44, w, color = C.ink }) => {
  if (op <= 0) return null;
  const [ax, ay] = pos(e, cx, cy, R);
  const [bx, by] = pos((e + 1) % 6, cx, cy, R);
  const mx = (ax + bx) / 2, my = (ay + by) / 2;
  const ww = w ?? txt.length * fs * 0.55 + 24;
  return (
    <g opacity={op} transform={`translate(${mx} ${my + (1 - op) * 8})`}>
      <rect x={-ww / 2} y={-fs * 0.62} width={ww} height={fs * 1.24} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} />
      <text textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={color}>{txt}</text>
    </g>
  );
};

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' | 'right' }> = ({ x, y, start, end, tex, size = 60, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return (
    <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 46, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; tag?: string; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 44, tag, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'center', gap: 24 }}>
      {tag && <span style={{ color: C.muted, fontSize: size * 0.9, fontWeight: 900 }}>{tag}</span>}
      <div>{children}</div>
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 60 }) => {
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

export const CH = ['\\dfrac16', '\\dfrac15', '\\dfrac14', '\\dfrac13', '\\dfrac12'];

/** The five neutral choices; each fades in at show(i) and lights at light(i); `markC` = frame the green tick lands on C. */
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show: (i: number) => number; light?: (i: number) => number; markC?: number }> = ({ x, y, size = 64, w = 1700, gap = 16, show, light, markC = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'nowrap', gap }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 12);
        const lit = light ? ease(f, light(i), 8) : 0;
        const mk = i === 2 ? ease(f, markC, 10) : 0;
        const dim = light ? 1 : ease(f, markC, 10);
        const col = mk > 0 ? C.green : V;
        return (
          <div key={i} style={{ opacity: (1 - 0.45 * dim * (1 - Math.max(lit, mk))) * o, transform: `scale(${1 + 0.05 * lit + 0.06 * mk})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${mk > 0 ? col : lit > 0 ? V : C.line}`, borderRadius: 20, padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: mk > 0 ? col : lit > 0 ? V : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
            {i === 2 && markC < NEVER && <span style={{ color: C.green, fontSize: 56, fontWeight: 900, opacity: mk }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

export const Hi: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 10);
  return <span style={{ background: `rgba(123,97,255,${0.2 * o})`, borderRadius: 12, padding: '0 8px', boxShadow: o > 0.5 ? `0 0 0 3px rgba(123,97,255,${0.5 * o})` : undefined }}>{children}</span>;
};

/** The full question card (all text there at once); `t` lights: [sum, products x6, goal]. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; tSum?: number; tProd?: number[]; tGoal?: number }> = ({ x, y, w, size = 56, tSum = NEVER, tProd = [], tGoal = NEVER }) => {
  const f = useCurrentFrame();
  const prods = ['x_1x_2', 'x_2x_3', 'x_3x_4', 'x_4x_5', 'x_5x_6', 'x_6x_1'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>
        <Hi t={tSum}>Real numbers <Tex tex={'x_1,\\ldots,x_6'} size={size + 4} />, each <Tex tex={'\\ge 0'} size={size + 4} />, have sum <Tex tex="1" size={size + 4} />.</Hi>
      </div>
      <div>
        What is the <Hi t={tGoal}>largest possible</Hi> value of
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
        {prods.map((p, i) => {
          const lit = ease(f, tProd[i] ?? NEVER, 8);
          return (
            <span key={i} style={{ display: 'flex', alignItems: 'center' }}>
              {i > 0 && <Tex tex="+" size={size + 4} />}
              <span style={{ background: `rgba(123,97,255,${0.2 * lit})`, borderRadius: 12, padding: '0 8px', margin: '0 4px', boxShadow: lit > 0.5 ? `0 0 0 3px rgba(123,97,255,${0.5 * lit})` : undefined }}>
                <Tex tex={p} size={size + 4} />
              </span>
            </span>
          );
        })}
        <Tex tex="?" size={size + 4} />
      </div>
    </div>
  );
};

type Cell = { lab: React.ReactNode; opp?: boolean; t: number };
/** Rows x columns box diagram in SVG. Row heights / column widths in px. */
export const Boxes: React.FC<{ x0: number; y0: number; rh: number[]; cw: number[]; cells: Cell[][]; rowLab?: React.ReactNode[]; colLab?: React.ReactNode[]; rowCol?: string; colCol?: string; tOutline?: number; tCuts?: number; tLab?: number; fs?: number; oppT?: number }> = ({
  x0, y0, rh, cw, cells, rowLab, colLab, rowCol = V, colCol = G, tOutline = 0, tCuts = NEVER, tLab = NEVER, fs = 48,
}) => {
  const f = useCurrentFrame();
  const W = cw.reduce((a, b) => a + b, 0), H = rh.reduce((a, b) => a + b, 0);
  const ry = (r: number) => y0 + rh.slice(0, r).reduce((a, b) => a + b, 0);
  const cx = (c: number) => x0 + cw.slice(0, c).reduce((a, b) => a + b, 0);
  const o = ease(f, tOutline, 14);
  const cuts = ease(f, tCuts, 18);
  const lb = ease(f, tLab, 12);
  return (
    <>
      {cells.map((row, r) => row.map((cell, c) => {
        const a = ease(f, cell.t, 12);
        if (a <= 0) return null;
        return (
          <g key={`${r}-${c}`} opacity={a}>
            <rect x={cx(c)} y={ry(r)} width={cw[c]} height={rh[r]} fill={cell.opp ? 'url(#hatch-owr)' : 'rgba(12,194,129,0.20)'} />
            <text x={cx(c) + cw[c] / 2} y={ry(r) + rh[r] / 2} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={cell.opp ? '#5b6272' : C.ink} stroke={cell.opp ? '#eef0f5' : 'none'} strokeWidth={6} paintOrder="stroke">{cell.lab}</text>
          </g>
        );
      }))}
      {cuts > 0 && range(cw.length - 1).map((i) => <line key={`v${i}`} x1={cx(i + 1)} y1={y0} x2={cx(i + 1)} y2={y0 + H * cuts} stroke={C.ink} strokeWidth={4} opacity={0.7} />)}
      {cuts > 0 && range(rh.length - 1).map((i) => <line key={`h${i}`} x1={x0} y1={ry(i + 1)} x2={x0 + W * cuts} y2={ry(i + 1)} stroke={C.ink} strokeWidth={4} opacity={0.7} />)}
      <rect x={x0} y={y0} width={W} height={H} rx={6} fill="none" stroke={C.ink} strokeWidth={7} opacity={o} />
      {rowLab && rowLab.map((l, r) => <text key={`rl${r}`} x={x0 - 22} y={ry(r) + rh[r] / 2} textAnchor="end" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={rowCol} opacity={lb}>{l}</text>)}
      {colLab && colLab.map((l, c) => <text key={`cl${c}`} x={cx(c) + cw[c] / 2} y={y0 - 34} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={colCol} opacity={lb}>{l}</text>)}
    </>
  );
};

export { fadeUp };
