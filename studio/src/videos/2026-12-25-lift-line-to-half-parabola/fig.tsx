import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { GR, PU, RD, OR } from './parts';

// Figure A: y = sqrt(x+3) (top half of a sideways parabola) and the slope-1 line y = x + k. y up, equal scales.
export const SX = (x: number) => 70 + 175 * (x + 3.9);
export const SY = (y: number) => 700 - 175 * y;
export const hitsAt = (k: number): [number, number][] => {
  const d = 13 - 4 * k;
  if (d < -1e-9) return [];
  const s = Math.sqrt(Math.max(0, d));
  const ts = s < 1e-6 ? [0.5] : [(1 - s) / 2, (1 + s) / 2];
  return ts.filter((t) => t >= -1e-9).map((t) => [t * t - 3, t]);
};
const TMAX = 2.03, NPT = 160;
/** Curve as a world path, drawn over t from 0 (never by even x steps: the slope is vertical at the start). */
export const curvePath = (p = 1) => {
  const n = Math.max(2, Math.round(NPT * p));
  return Array.from({ length: n + 1 }, (_, i) => { const t = (TMAX * p * i) / n; return `${i ? 'L' : 'M'}${(t * t - 3).toFixed(4)} ${t.toFixed(4)}`; }).join(' ');
};
const IC = { x: 270, y: 250, r: 160, z: 3, fx: -2.6, fy: 0.6 };
const WM = `matrix(175 0 0 -175 ${SX(0)} ${SY(0)})`;

export type FigProps = {
  k: number; line?: number; curve?: number; startDot?: number; dots?: number; chip?: boolean; chipText?: string; inset?: number;
  label?: number; dx?: number; idy?: number; ticks?: number; world?: (s: number) => React.ReactNode; over?: React.ReactNode; lines2?: number[];
};
export const FigA: React.FC<FigProps> = ({ k, line = 1, curve = 1, startDot, dots = 1, chip = false, chipText, inset = 0, label = 1, dx = 0, ticks = 1, world, over, lines2 = [], idy = 0 }) => {
  const sd = startDot ?? (curve > 0 ? 1 : 0);
  const hs = hitsAt(k);
  const W = (s: number) => (
    <>
      {curve > 0 && <path d={curvePath(curve)} fill="none" stroke={GR} strokeWidth={8} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
      {lines2.map((kk, i) => <line key={i} x1={-6} y1={-6 + kk} x2={4} y2={4 + kk} stroke={PU} strokeWidth={6} strokeDasharray="16 12" opacity={0.7} vectorEffect="non-scaling-stroke" />)}
      {line > 0 && <line x1={-6} y1={-6 + k} x2={4} y2={4 + k} stroke={PU} strokeWidth={7} opacity={line} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
      {world?.(s)}
      {sd > 0 && <circle cx={-3} cy={0} r={15 / (175 * s)} fill={GR} stroke="#fff" strokeWidth={3} opacity={sd} vectorEffect="non-scaling-stroke" />}
      {dots > 0 && hs.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10 / (175 * s)} fill={OR} stroke="#fff" strokeWidth={3} opacity={dots} vectorEffect="non-scaling-stroke" />)}
    </>
  );
  const n = hs.length;
  const fx = SX(IC.fx), fy = SY(IC.fy), icy = IC.y + idy;
  return (
    <Svg0 dx={dx}>
      <defs>
        <clipPath id="fa-clip"><rect x={70} y={70} width={875} height={770} rx={6} /></clipPath>
        <clipPath id="fa-iclip"><circle cx={IC.x} cy={icy} r={IC.r} /></clipPath>
      </defs>
      <rect x={70} y={70} width={875} height={770} rx={24} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g stroke={C.muted} strokeWidth={3}>
        <line x1={70} y1={SY(0)} x2={945} y2={SY(0)} />
        <line x1={SX(0)} y1={70} x2={SX(0)} y2={840} />
        {ticks > 0 && [-3, -2, -1, 1].map((v) => <line key={v} x1={SX(v)} y1={SY(0) - 8} x2={SX(v)} y2={SY(0) + 8} />)}
        {ticks > 0 && [1, 2, 3].map((v) => <line key={v} x1={SX(0) - 8} y1={SY(v)} x2={SX(0) + 8} y2={SY(v)} />)}
      </g>
      <g fontSize={44} fontWeight={700} fill={C.muted} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}>
        {ticks > 0 && [['−3', -3], ['−2', -2], ['−1', -1], ['1', 1]].map(([s, v]) => <text key={s} x={SX(v as number)} y={SY(0) + 52} textAnchor="middle">{s}</text>)}
        {ticks > 0 && [1, 2, 3].map((v) => <text key={v} x={SX(0) - 16} y={SY(v) + 15} textAnchor="end">{v}</text>)}
        <text x={918} y={SY(0) - 14} textAnchor="end" fontStyle="italic">x</text>
        <text x={SX(0) + 18} y={112} fontStyle="italic">y</text>
      </g>
      <g clipPath="url(#fa-clip)"><g transform={WM}>{W(1)}</g></g>
      {label > 0 && line > 0 && (() => {
        const x0 = Math.max(-1.2, Math.min(-0.35, -0.35 - 0.55 * (k - 2.5))), px = SX(x0) - 30, py = SY(x0 + k) - 30;
        return <text transform={`translate(${px} ${py}) rotate(-45)`} textAnchor="middle" fontSize={48} fontWeight={800} fill={PU} opacity={label} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}><tspan fontStyle="italic">y</tspan> = <tspan fontStyle="italic">x</tspan> + <tspan fontStyle="italic">k</tspan></text>;
      })()}
      {over}
      {inset > 0 && (
        <g opacity={inset}>
          <circle cx={fx} cy={fy} r={IC.r / IC.z} fill="none" stroke={C.muted} strokeWidth={3} strokeDasharray="8 6" />
          <circle cx={IC.x} cy={icy} r={IC.r} fill="#fff" />
          <g clipPath="url(#fa-iclip)">
            <g transform={`translate(${IC.x} ${icy}) scale(${IC.z}) translate(${-fx} ${-fy})`}><g transform={WM}>{W(IC.z)}</g></g>
          </g>
          <circle cx={IC.x} cy={icy} r={IC.r} fill="none" stroke={C.muted} strokeWidth={5} />
          <text x={IC.x} y={icy + IC.r + 44} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>zoom ×3</text>
        </g>
      )}
      {chip && (
        <g>
          <rect x={690} y={772} width={240} height={58} rx={29} fill={n === 2 ? C.green : '#fff'} stroke={n === 2 ? C.green : n === 0 ? RD : PU} strokeWidth={4} />
          <text x={810} y={814} textAnchor="middle" fontSize={40} fontWeight={900} fill={n === 2 ? '#fff' : n === 0 ? RD : PU}>{chipText ?? `${n} hit${n === 1 ? '' : 's'}`}</text>
        </g>
      )}
    </Svg0>
  );
};
const Svg0: React.FC<{ dx: number; children: React.ReactNode }> = ({ dx, children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}><g transform={`translate(${dx} 0)`}>{children}</g></svg>
);

/** A soft ring that grows and fades around world point (x, y) of Figure A from frame `t`. */
export const Ring: React.FC<{ f: number; t: number; x: number; y: number; color?: string }> = ({ f, t, x, y, color = OR }) => {
  const p = ease(f, t, 22);
  if (p <= 0 || p >= 1) return null;
  return <circle cx={SX(x)} cy={SY(y)} r={14 + 40 * p} fill="none" stroke={color} strokeWidth={6} opacity={1 - p} />;
};

// Figure B: the hill k = base + t(m - t) on a t-k plane. map(t, k) -> screen.
export type HillMap = { B: (t: number, k: number) => [number, number]; base: number; m: number; t0: number; t1: number };
export const hillPath = (h: HillMap, a: number, b: number, n = 120) =>
  Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; const [x, y] = h.B(t, h.base + t * (h.m - t)); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ');
export const HB: HillMap = { B: (t, k) => [130 + 480 * (t + 0.3), 160 + 600 * (3.4 - k)], base: 3, m: 1, t0: -0.3, t1: 1.42 };
export const HV: HillMap = { B: (t, k) => [130 + 140 * (t + 0.6), 80 + 100 * (6.5 - k)], base: 2, m: 4, t0: -0.6, t1: 4.6 };
/** The hill: dashed grey for t < 0, solid green for t from 0 up to `draw` (0..1 of the solid part). */
export const Hill: React.FC<{ h: HillMap; draw: number; dashed?: number }> = ({ h, draw, dashed = 1 }) => (
  <>
    <path d={hillPath(h, h.t0, 0, 30)} fill="none" stroke={C.muted} strokeWidth={7} strokeDasharray="14 12" opacity={dashed} />
    {draw > 0 && <path d={hillPath(h, 0, h.t1 * draw)} fill="none" stroke={GR} strokeWidth={9} strokeLinecap="round" />}
  </>
);
