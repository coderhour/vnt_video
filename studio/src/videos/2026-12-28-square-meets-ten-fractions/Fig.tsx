import { ease } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, GRN } from './parts';

/** Figure S / V: parabola y = x^2 and the sawtooth y = c{x}. Maths (x, y) -> pixel (600 + k x, 778 - s y). Teeth n = nlo ... nhi. */
export type Cfg = { k: number; s: number; c: number; nlo: number; nhi: number; pm: number };
export const MAIN: Cfg = { k: 110, s: 36, c: 10, nlo: -4, nhi: 3, pm: 4.1 };
export const VAR: Cfg = { k: 150, s: 60, c: 6, nlo: -3, nhi: 2, pm: 3.1 };
export const gx = (g: Cfg, x: number) => 600 + g.k * x;
export const gy = (g: Cfg, y: number) => 778 - g.s * y;
export const NEG = '−';

/** Zoom of the figure around a pixel point, clipped to the left part of the stage (the right part holds the text). */
export const Zoom: React.FC<{ s: number; ox: number; oy: number; children: React.ReactNode }> = ({ s, ox, oy, children }) => (
  <>
    <defs>
      <clipPath id="figclip">
        <rect x={0} y={125} width={1160} height={745} />
      </clipPath>
    </defs>
    <g clipPath="url(#figclip)">
      <g transform={`translate(${ox} ${oy}) scale(${s}) translate(${-ox} ${-oy})`}>{children}</g>
    </g>
  </>
);

export type SawP = {
  g: Cfg;
  par?: number;
  tooth?: (n: number) => number;
  col?: (n: number) => string;
  wd?: (n: number) => number;
  dimT?: (n: number) => number;
  yl?: number;
  tlab?: number;
  lab1?: number;
  lab2?: number;
};

export const SawFig: React.FC<SawP> = ({ g, par = 1, tooth = () => 1, col = () => AMB, wd = () => 6, dimT = () => 1, yl = 0, tlab = 1, lab1 = 0, lab2 = 0 }) => {
  const X = (x: number) => gx(g, x);
  const Y = (y: number) => gy(g, y);
  const pts: string[] = [];
  for (let x = -g.pm; x <= g.pm + 1e-9; x += 0.04) pts.push(`${X(x).toFixed(1)},${Y(x * x).toFixed(1)}`);
  const ns: number[] = [];
  for (let n = g.nlo; n <= g.nhi; n++) ns.push(n);
  const ticks: number[] = [];
  for (let t = g.nlo; t <= g.nhi + 1; t++) ticks.push(t);
  return (
    <g>
      <line x1={X(g.nlo - 0.5)} x2={X(g.nhi + 1.5)} y1={Y(0)} y2={Y(0)} stroke="#64748b" strokeWidth={3} />
      <line x1={X(0)} x2={X(0)} y1={Y(0)} y2={Y(g.pm * g.pm + 0.3)} stroke="#64748b" strokeWidth={3} />
      {ticks.map((t) => (
        <g key={t} opacity={tlab}>
          <line x1={X(t)} x2={X(t)} y1={Y(0) - 7} y2={Y(0) + 7} stroke="#64748b" strokeWidth={3} />
          <text x={X(t)} y={Y(0) + 52} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.ink} opacity={0.85}>
            {t < 0 ? NEG + -t : t}
          </text>
        </g>
      ))}
      <g opacity={yl}>
        <line x1={X(g.nlo - 0.3)} x2={X(g.nhi + 1.3)} y1={Y(g.c)} y2={Y(g.c)} stroke={AMB} strokeWidth={5} strokeDasharray="12 9" />
        <text x={X(g.nhi + 1.3) + 9} y={Y(g.c)} dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={AMB}>
          {g.c}
        </text>
      </g>
      {par > 0 && <path d={`M ${pts.join(' L ')}`} fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - par} />}
      {ns.map((n) => {
        const p = tooth(n);
        if (p <= 0) return null;
        const sx = X(n);
        const sy = Y(0);
        const ex = X(n + 1);
        const ey = Y(g.c);
        const L = Math.hypot(ex - sx, ey - sy);
        const c = col(n);
        return (
          <g key={n} opacity={dimT(n)}>
            <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={c} strokeWidth={wd(n)} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
            <line x1={ex} x2={ex} y1={ey} y2={sy} stroke={c} strokeWidth={3} strokeDasharray="3 9" strokeLinecap="round" opacity={p} />
            <circle cx={sx} cy={sy} r={8} fill={c} opacity={p} />
            <circle cx={ex} cy={ey} r={9} fill={C.bg} stroke={c} strokeWidth={4} opacity={p} />
          </g>
        );
      })}
      {lab1 > 0 && (
        <text x={X(-2.3)} y={Y(14.3)} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={GRN} opacity={lab1}>
          x²
        </text>
      )}
      {lab2 > 0 && (
        <text x={X(2.1)} y={Y(14.3)} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={AMB} opacity={lab2}>
          10{'{x}'}
        </text>
      )}
    </g>
  );
};

/** Pixel offset of the k² label from its point (k, k²), clear of the teeth, the dashed lines and the solution dots. */
export const sqOff = (g: Cfg, k: number): [number, number] => {
  if (k === 0) return [-42, -42];
  if (k === 1) return [-28, -34];
  if (g === MAIN) return k === 2 ? [-28, -34] : k === 3 ? [36, 0] : k === -1 ? [-44, 4] : [-36, 0];
  return k === -2 ? [-30, 40] : [40 * Math.sign(k), 0];
};

/** A small blue solution dot (white rim). */
export const SolDot: React.FC<{ x: number; y: number; o?: number; r?: number; color: string }> = ({ x, y, o = 1, r = 9, color }) =>
  o <= 0 ? null : <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;

/** Bold red cross. */
export const RedX: React.FC<{ x: number; y: number; o: number; size?: number }> = ({ x, y, o, size = 70 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.red} strokeWidth={14} strokeLinecap="round">
      <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />
      <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
    </g>
  );

export const eo = (f: number, a: number, d = 12) => ease(f, a, d);
