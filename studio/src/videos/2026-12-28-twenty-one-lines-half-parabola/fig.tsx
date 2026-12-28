import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { GR, OR, PU, RD, Svg } from './parts';

const f1 = (v: number) => v.toFixed(2);
/** Curve y = √x as world points (t², t) for t from 0 to tmax·p: it is vertical at its starting dot, so never step by x. */
const curveD = (tmax: number, p: number, n = 140, sg = 1) => {
  const m = Math.max(2, Math.round(n * p));
  return Array.from({ length: m + 1 }, (_, i) => { const t = (tmax * p * i) / m; return `${i ? 'L' : 'M'}${(t * t).toFixed(4)} ${(sg * t).toFixed(4)}`; }).join(' ');
};
/** Points (x, y) where y = √x meets y = x − k (roots t >= 0 of t² − t − k = 0, x = t²). */
export const hitsAt = (k: number): [number, number][] => {
  const d = 1 + 4 * k;
  if (d < -1e-9) return [];
  const s = Math.sqrt(Math.max(0, d));
  const ts = s < 1e-6 ? [0.5] : [(1 - s) / 2, (1 + s) / 2];
  return ts.filter((t) => t >= -1e-9).map((t) => [t * t, t]);
};

// ---------------- Figure I: the curve and 21 thin lines (box 70-944 x 80-836) ----------------
const IX = (x: number) => 70 + 42 * (x + 1), IY = (y: number) => 80 + 42 * (12 - y);
export const FigI: React.FC<{ curve?: number; line?: (k: number) => number; s?: number; ox?: number; oy?: number }> = ({ curve = 1, line = () => 1, s = 1, ox = 70, oy = 80 }) => (
  <Svg>
    <g transform={`translate(${ox} ${oy}) scale(${s}) translate(-70 -80)`}>
      <defs><clipPath id="fi-clip"><rect x={70} y={80} width={874} height={756} rx={6} /></clipPath></defs>
      <rect x={70} y={80} width={874} height={756} rx={24} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g stroke={C.muted} strokeWidth={3}><line x1={70} y1={IY(0)} x2={944} y2={IY(0)} /><line x1={IX(0)} y1={80} x2={IX(0)} y2={836} /></g>
      <g clipPath="url(#fi-clip)">
        <g transform={`matrix(42 0 0 -42 ${IX(0)} ${IY(0)})`}>
          {Array.from({ length: 21 }, (_, i) => {
            const k = i - 10, o = line(k);
            return o > 0 ? <line key={k} x1={-3} y1={-3 - k} x2={24} y2={24 - k} stroke={PU} strokeWidth={3.5} opacity={0.75 * o} vectorEffect="non-scaling-stroke" /> : null;
          })}
          {curve > 0 && <path d={curveD(4.5, curve)} fill="none" stroke={GR} strokeWidth={9} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
        </g>
      </g>
      <circle cx={IX(0)} cy={IY(0)} r={13} fill={GR} stroke="#fff" strokeWidth={3} />
      <g fontSize={48 / s} fontWeight={700} fill={C.muted} fontStyle="italic" style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}><text x={920} y={IY(0) - 14} textAnchor="end">x</text><text x={IX(0) + 16} y={80 + 70 / s}>y</text></g>
    </g>
  </Svg>
);

// ---------------- Figure A: y = √x and y = x − k (box 70-934 x 70-838) ----------------
export const SX = (x: number) => 70 + 120 * (x + 0.8), SY = (y: number) => 70 + 120 * (3.8 - y);
const WMA = `matrix(120 0 0 -120 ${SX(0)} ${SY(0)})`;
export type FigProps = {
  k: number; line?: number; curve?: number; startDot?: number; dots?: number; chip?: boolean; chipText?: string; tag?: string; tagOp?: number; tagX?: number;
  ticks?: boolean; world?: React.ReactNode; over?: React.ReactNode; ghosts?: number[]; ghostOp?: number;
};
export const FigA: React.FC<FigProps> = ({ k, line = 1, curve = 1, startDot, dots = 1, chip = false, chipText, tag, tagOp = 1, tagX = 330, ticks = true, world, over, ghosts = [], ghostOp = 1 }) => {
  const sd = startDot ?? (curve > 0 ? 1 : 0);
  const hs = hitsAt(k), n = hs.length;
  return (
    <Svg>
      <defs><clipPath id="fa-clip"><rect x={70} y={70} width={864} height={768} rx={6} /></clipPath></defs>
      <rect x={70} y={70} width={864} height={768} rx={24} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g stroke={C.muted} strokeWidth={3}>
        <line x1={70} y1={SY(0)} x2={934} y2={SY(0)} /><line x1={SX(0)} y1={70} x2={SX(0)} y2={838} />
        {ticks && [1, 2, 3, 4, 5, 6].map((v) => <line key={v} x1={SX(v)} y1={SY(0) - 8} x2={SX(v)} y2={SY(0) + 8} />)}
        {ticks && [-2, -1, 1, 2, 3].map((v) => <line key={v} x1={SX(0) - 8} y1={SY(v)} x2={SX(0) + 8} y2={SY(v)} />)}
      </g>
      <g fontSize={48} fontWeight={700} fill={C.muted} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}>
        {ticks && [1, 2, 3, 4, 5, 6].map((v) => <text key={v} x={SX(v)} y={SY(0) + 52} textAnchor="middle">{v}</text>)}
        {ticks && [[-2, '−2'], [-1, '−1'], [1, '1'], [2, '2'], [3, '3']].map(([v, s]) => <text key={s} x={SX(0) - 16} y={SY(Number(v)) + 15} textAnchor="end">{s}</text>)}
        <text x={910} y={SY(0) - 14} textAnchor="end" fontStyle="italic">x</text>
        <text x={SX(0) + 18} y={190} fontStyle="italic">y</text>
      </g>
      <g clipPath="url(#fa-clip)">
        <g transform={WMA}>
          {curve > 0 && <path d={curveD(2.55, curve)} fill="none" stroke={GR} strokeWidth={8} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
          {ghosts.map((g) => <line key={g} x1={-2} y1={-2 - g} x2={8} y2={8 - g} stroke={PU} strokeWidth={6} strokeDasharray="14 12" opacity={0.6 * ghostOp} vectorEffect="non-scaling-stroke" />)}
          {line > 0 && <line x1={-2} y1={-2 - k} x2={8} y2={8 - k} stroke={PU} strokeWidth={7} opacity={line} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
          {world}
        </g>
        {sd > 0 && <circle cx={SX(0)} cy={SY(0)} r={15} fill={GR} stroke="#fff" strokeWidth={3} opacity={sd} />}
        {dots > 0 && hs.map(([x, y], i) => <circle key={i} cx={SX(x)} cy={SY(y)} r={10} fill={OR} stroke="#fff" strokeWidth={3} opacity={dots} />)}
      </g>
      {tag && <text x={tagX} y={160} fontSize={52} fontWeight={900} fill={PU} opacity={tagOp} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}>{tag}</text>}
      {over}
      {chip && (
        <g>
          <rect x={690} y={772} width={240} height={58} rx={29} fill={n === 1 ? C.green : '#fff'} stroke={n === 1 ? C.green : n === 0 ? RD : PU} strokeWidth={4} />
          <text x={810} y={814} textAnchor="middle" fontSize={48} fontWeight={900} fill={n === 1 ? '#fff' : n === 0 ? RD : PU}>{chipText ?? `${n} hit${n === 1 ? '' : 's'}`}</text>
        </g>
      )}
    </Svg>
  );
};
/** A soft ring that grows and fades around world point (x, y) of Figure A from frame `t`. */
export const Ring: React.FC<{ f: number; t: number; x: number; y: number; color?: string }> = ({ f, t, x, y, color = OR }) => {
  const p = ease(f, t, 22);
  if (p <= 0 || p >= 1) return null;
  return <circle cx={SX(x)} cy={SY(y)} r={14 + 40 * p} fill="none" stroke={color} strokeWidth={6} opacity={1 - p} />;
};
/** Hit-count chip for figures that have no in-figure chip (text 48+, right panel). */
export const HitChip: React.FC<{ x: number; y: number; n: number; op?: number }> = ({ x, y, n, op = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, opacity: op, whiteSpace: 'nowrap', background: n === 1 ? C.green : '#fff', color: n === 1 ? '#fff' : n === 0 ? RD : PU, border: `4px solid ${n === 1 ? C.green : n === 0 ? RD : PU}`, borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900 }}>{n} hit{n === 1 ? '' : 's'}</div>
);

// ---------------- Figures B and V: the valley k = t(t − m) on a t-k plane ----------------
export type VCfg = { id: string; map: (t: number, k: number) => [number, number]; box: [number, number, number, number]; m: number; tmin: number; tmax: number };
export const CB: VCfg = { id: 'b', map: (t, k) => [130 + 200 * (t + 0.3), 80 + 60 * (10.6 - k)], box: [130, 80, 840, 750], m: 1, tmin: -0.3, tmax: 3.9 };
export const CV: VCfg = { id: 'v', map: (t, k) => [130 + 150 * (t + 0.3), 80 + 55 * (6.6 - k)], box: [130, 80, 840, 748], m: 4, tmin: -0.3, tmax: 5.3 };
const vPath = (c: VCfg, a: number, b: number, n = 100) =>
  Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; const [x, y] = c.map(t, t * (t - c.m)); return `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`; }).join(' ');
/** Roots t >= 0 of t² − m t − k = 0 (each one is a solution x = t²). */
export const rootsAt = (m: number, k: number) => {
  const d = m * m + 4 * k;
  if (d < -1e-9) return [];
  const s = Math.sqrt(Math.max(0, d));
  return (s < 1e-6 ? [m / 2] : [(m - s) / 2, (m + s) / 2]).filter((t) => t >= -1e-9);
};
export type Flat = { k: number; op: number; color?: string; dots?: number };
export type Mark = { t: number; k: number; op: number; r?: number; color?: string };
export const ValleyFig: React.FC<{
  cfg: VCfg; drawTo: number; dashed?: number; flats?: Flat[]; marks?: Mark[]; vline?: { t: number; op: number };
  xt?: [number, string, number][]; yt?: [number, string, number][]; over?: React.ReactNode;
}> = ({ cfg, drawTo, dashed = 1, flats = [], marks = [], vline, xt = [], yt = [], over }) => {
  const [bx, by, bw, bh] = cfg.box, M = cfg.map;
  const [ox, oy] = M(0, 0);
  const cid = `vf-clip-${cfg.id}`;
  return (
    <Svg>
      <defs><clipPath id={cid}><rect x={bx} y={by} width={bw} height={bh} /></clipPath></defs>
      <rect x={bx} y={by} width={bw} height={bh} rx={20} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g stroke={C.muted} strokeWidth={3}><line x1={bx} y1={oy} x2={bx + bw} y2={oy} /><line x1={ox} y1={by} x2={ox} y2={by + bh} /></g>
      <g clipPath={`url(#${cid})`}>
        {flats.map((fl) => fl.op > 0 && <line key={fl.k} x1={bx} y1={M(0, fl.k)[1]} x2={bx + bw} y2={M(0, fl.k)[1]} stroke={fl.color ?? PU} strokeWidth={5} opacity={0.85 * fl.op} />)}
        {dashed > 0 && <path d={vPath(cfg, cfg.tmin, 0, 20)} fill="none" stroke={C.muted} strokeWidth={7} strokeDasharray="12 10" opacity={dashed} />}
        {drawTo > 0 && <path d={vPath(cfg, 0, drawTo, Math.max(8, Math.round(120 * drawTo / cfg.tmax)))} fill="none" stroke={GR} strokeWidth={9} strokeLinecap="round" />}
        {vline && vline.op > 0 && <line x1={M(vline.t, 0)[0]} y1={by} x2={M(vline.t, 0)[0]} y2={by + bh} stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={vline.op} />}
        {flats.map((fl) => (fl.dots ?? 0) > 0 && rootsAt(cfg.m, fl.k).map((t, i) => { const [x, y] = M(t, fl.k); return <circle key={`${fl.k}-${i}`} cx={x} cy={y} r={10} fill={OR} stroke="#fff" strokeWidth={3} opacity={fl.dots} />; }))}
        {marks.map((mk, i) => { if (mk.op <= 0) return null; const [x, y] = M(mk.t, mk.k); return <circle key={i} cx={x} cy={y} r={mk.r ?? 12} fill={mk.color ?? GR} stroke="#fff" strokeWidth={3} opacity={mk.op} />; })}
      </g>
      <g fontSize={48} fontWeight={700} fill={C.muted} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}>
        <text x={bx + bw - 14} y={oy - 14} textAnchor="end" fontStyle="italic">t</text>
        <text x={ox - 12} y={by + 84} textAnchor="end" fontStyle="italic">k</text>
        {xt.map(([t, s, o]) => o > 0 && <text key={s} x={M(t, 0)[0] - (t === 0 ? 26 : 0)} y={oy + 56} textAnchor="middle" opacity={o}>{s}</text>)}
        {yt.map(([k, s, o]) => o > 0 && <text key={s} x={ox + 14} y={M(0, k)[1] - 10} opacity={o}>{s}</text>)}
      </g>
      {over}
    </Svg>
  );
};

/** Inset Z of Figure B: the dip magnified (box 200-568 x 125-470). */
const ZX = (t: number) => 200 + 230 * (t + 0.3), ZY = (k: number) => 125 + 230 * (0.35 - k);
const zPath = (a: number, b: number) => Array.from({ length: 61 }, (_, i) => { const t = a + ((b - a) * i) / 60; return `${i ? 'L' : 'M'}${f1(ZX(t))} ${f1(ZY(t * (t - 1)))}`; }).join(' ');
export const InsetZ: React.FC<{ op: number; vline?: number; bottom?: number; level?: number; labels?: number }> = ({ op, vline = 0, bottom = 0, level = 0, labels = 0 }) => (
  <Svg>
    <g opacity={op}>
      <defs><clipPath id="z-clip"><rect x={200} y={125} width={368} height={345} rx={10} /></clipPath></defs>
      <rect x={200} y={125} width={368} height={345} rx={10} fill="#fff" stroke={C.muted} strokeWidth={4} />
      <g clipPath="url(#z-clip)">
        <line x1={200} y1={ZY(0)} x2={568} y2={ZY(0)} stroke={C.muted} strokeWidth={3} />
        <path d={zPath(-0.3, 0)} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray="10 8" />
        <path d={zPath(0, 1.3)} fill="none" stroke={GR} strokeWidth={8} strokeLinecap="round" />
        {vline > 0 && <line x1={ZX(0.5)} y1={125} x2={ZX(0.5)} y2={470} stroke={C.muted} strokeWidth={4} strokeDasharray="10 8" opacity={vline} />}
        {level > 0 && <line x1={200} y1={ZY(-1)} x2={568} y2={ZY(-1)} stroke={RD} strokeWidth={7} opacity={level} />}
        {[0, 1].map((t) => <circle key={t} cx={ZX(t)} cy={ZY(0)} r={10} fill={GR} stroke="#fff" strokeWidth={3} />)}
        {bottom > 0 && <circle cx={ZX(0.5)} cy={ZY(-0.25)} r={12} fill={GR} stroke="#fff" strokeWidth={3} opacity={bottom} />}
      </g>
      <g fontSize={48} fontWeight={800} fill={C.muted} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}>
        <text x={ZX(0) + 18} y={ZY(0) - 14} textAnchor="middle">0</text><text x={ZX(1) - 18} y={ZY(0) - 14} textAnchor="middle">1</text>
        {labels > 0 && <text x={ZX(0.5)} y={ZY(0) - 14} textAnchor="middle" opacity={labels}>1/2</text>}
      </g>
    </g>
  </Svg>
);

// ---------------- Figure F: both halves of the sideways parabola and y = x − 2 (box 90-930 x 60-802) ----------------
export const FX = (x: number) => 90 + 140 * (x + 0.6), FY = (y: number) => 60 + 140 * (2.9 - y);
export const FigF: React.FC<{ d1?: number; d4?: number; fake?: number; ok?: number }> = ({ d1 = 0, d4 = 0, fake = 0, ok = 0 }) => (
  <Svg>
    <defs><clipPath id="ff-clip"><rect x={90} y={60} width={840} height={742} rx={6} /></clipPath></defs>
    <rect x={90} y={60} width={840} height={742} rx={24} fill="#fff" stroke={C.line} strokeWidth={3} />
    <g stroke={C.muted} strokeWidth={3}><line x1={90} y1={FY(0)} x2={930} y2={FY(0)} /><line x1={FX(0)} y1={60} x2={FX(0)} y2={802} /></g>
    <g fontSize={48} fontWeight={700} fill={C.muted} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}>
      {[1, 2, 3, 4, 5].map((v) => <text key={v} x={FX(v)} y={FY(0) + 52} textAnchor="middle">{v}</text>)}
      {[[-2, '−2'], [-1, '−1'], [1, '1'], [2, '2']].map(([v, s]) => <text key={s} x={FX(0) - 16} y={FY(Number(v)) + 15} textAnchor="end">{s}</text>)}
    </g>
    <g clipPath="url(#ff-clip)">
      <g transform={`matrix(140 0 0 -140 ${FX(0)} ${FY(0)})`}>
        <path d={curveD(2.34, 1, 140, -1)} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray="14 10" vectorEffect="non-scaling-stroke" />
        <path d={curveD(2.34, 1)} fill="none" stroke={GR} strokeWidth={8} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <line x1={-1} y1={-3} x2={8} y2={6} stroke={PU} strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </g>
      <circle cx={FX(0)} cy={FY(0)} r={15} fill={GR} stroke="#fff" strokeWidth={3} />
      {d4 > 0 && <circle cx={FX(4)} cy={FY(2)} r={12} fill={OR} stroke="#fff" strokeWidth={3} opacity={d4} />}
      {d1 > 0 && <circle cx={FX(1)} cy={FY(-1)} r={12} fill={fake > 0.5 ? RD : OR} stroke="#fff" strokeWidth={3} opacity={d1} />}
      {fake > 0 && <path d={`M${FX(1) - 24} ${FY(-1) - 24} L${FX(1) + 24} ${FY(-1) + 24} M${FX(1) + 24} ${FY(-1) - 24} L${FX(1) - 24} ${FY(-1) + 24}`} stroke={RD} strokeWidth={8} strokeLinecap="round" opacity={fake} />}
      {ok > 0 && <circle cx={FX(4)} cy={FY(2)} r={26} fill="none" stroke={C.green} strokeWidth={6} opacity={ok} />}
    </g>
    <text x={250} y={160} fontSize={48} fontWeight={800} fill={PU} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}>y = x − 2</text>
    <text x={340} y={764} fontSize={48} fontWeight={800} fill={C.muted} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}>y = −√x</text>
  </Svg>
);
