import { useCurrentFrame } from 'remotion';
import { clamp, ease, range } from '../../lib/anim';
import { C } from '../../lib/theme';

export type Pt = [number, number];
export type Geo = { towns: Record<string, Pt>; ox: number; oy: number; k: number };

export const AMB = '#f59e0b';
export const LC: Record<string, string> = { t: C.violet, b: C.primary, x: AMB };

export const MAIN: Record<string, Pt> = { A: [40, 160], C: [200, 160], B: [360, 160], P: [140, 50], Q: [260, 50], R: [140, 270], S: [260, 270] };
export const MAIN_ROADS = ['AC', 'CB', 'CP', 'PQ', 'QC', 'CR', 'RS', 'SC'];
export const VAR: Record<string, Pt> = {
  A: [25, 150], C: [200, 150], B: [375, 150], P: [153, 34], Q: [247, 34], R: [151, 265], S: [85, 199], X: [315, 199], Y: [249, 265],
};
export const VAR_ROADS = [...MAIN_ROADS, 'CX', 'XY', 'YC'];
/** Which loop (t = top, b = bottom / lower-left, x = lower-right) a road belongs to. */
export const LOOP_OF: Record<string, string> = { CP: 't', PQ: 't', QC: 't', CR: 'b', RS: 'b', SC: 'b', CX: 'x', XY: 'x', YC: 'x' };

export const pt = (g: Geo, n: string): Pt => [g.ox + g.towns[n][0] * g.k, g.oy + g.towns[n][1] * g.k];
export const G_MAIN: Geo = { towns: MAIN, ox: 40, oy: 130, k: 2.2 };
export const G_VAR: Geo = { towns: VAR, ox: 40, oy: 170, k: 2.2 };
export const G_SMALL: Geo = { towns: MAIN, ox: 100, oy: 470, k: 1.4 };
export const G_VSMALL: Geo = { towns: VAR, ox: 60, oy: 480, k: 1.4 };
/** A mini map at (x, y) of size k (the loops only, no A/B legs when `core`). */
export const gMini = (x: number, y: number, k: number): Geo => ({ towns: MAIN, ox: x - 40 * k, oy: y - 50 * k, k });

const key = (a: string, b: string) => (a < b ? a + b : b + a);
export const roadEnds = (id: string): [string, string] => [id[0], id[1]];
/** Frame-independent position along a path of towns, with `p` = progress through segment i (0..1). */
export const along = (g: Geo, a: string, b: string, p: number): Pt => {
  const [x0, y0] = pt(g, a), [x1, y1] = pt(g, b);
  return [x0 + (x1 - x0) * p, y0 + (y1 - y0) * p];
};

const Wrap: React.FC<{ bare?: boolean; o?: number; children: React.ReactNode }> = ({ bare, o = 1, children }) =>
  bare ? <g opacity={o}>{children}</g> : <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>{children}</svg>;

type RoadHl = { c: string; o: number; w?: number };

/** The road map. `lit` = per-loop colour strength, `dim` = per-loop greying, `hl` = extra overlays per road id. */
export const RoadMap: React.FC<{
  g: Geo;
  roads?: string[];
  lit?: Record<string, number>;
  dim?: Record<string, number>;
  hl?: Record<string, RoadHl>;
  towns?: string[];
  ringed?: Record<string, number>;
  r?: number;
  fs?: number;
  labels?: boolean;
  o?: number;
  roadW?: number;
  used?: Record<string, number>;
  bare?: boolean;
}> = ({ g, roads = MAIN_ROADS, lit = {}, dim = {}, hl = {}, towns, ringed = {}, r, fs, labels = true, o = 1, roadW, used = {}, bare }) => {
  const R = r ?? 15 * g.k;
  const F = fs ?? R * 1.35;
  const W = roadW ?? Math.max(4, 2.7 * g.k);
  const names = towns ?? Object.keys(g.towns);
  const loopOfTown = (n: string): string | null => {
    for (const id of roads) if (LOOP_OF[id] && id.includes(n) && n !== 'C') return LOOP_OF[id];
    return null;
  };
  return (
    <Wrap bare={bare} o={o}>
      {roads.map((id) => {
        const [a, b] = roadEnds(id);
        const [x0, y0] = pt(g, a), [x1, y1] = pt(g, b);
        const lp = LOOP_OF[id];
        const d = lp ? dim[lp] ?? 0 : 0;
        const l = lp ? lit[lp] ?? 0 : 0;
        const h = hl[id];
        const u = used[id] ?? 0;
        return (
          <g key={id}>
            <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#9aa1b0" strokeWidth={W} strokeLinecap="round" opacity={1 - 0.7 * d} />
            {l > 0.01 && <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={LC[lp]} strokeWidth={W * 1.5} strokeLinecap="round" opacity={l * (1 - 0.8 * d)} />}
            {u > 0.01 && <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={lp ? LC[lp] : '#9aa1b0'} strokeWidth={W * 1.1} strokeLinecap="round" strokeDasharray={`${W * 0.4} ${W * 1.8}`} opacity={0.6 * u} />}
            {h && h.o > 0.01 && <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={h.c} strokeWidth={(h.w ?? 1.7) * W} strokeLinecap="round" opacity={h.o} />}
          </g>
        );
      })}
      {names.map((n) => {
        const [x, y] = pt(g, n);
        const lp = loopOfTown(n);
        const d = lp ? dim[lp] ?? 0 : 0;
        const l = lp ? lit[lp] ?? 0 : 0;
        const rg = ringed[n] ?? 0;
        const col = lp && l > 0.01 ? LC[lp] : C.ink;
        return (
          <g key={n} opacity={1 - 0.65 * d}>
            {rg > 0.01 && <circle cx={x} cy={y} r={R * (1.3 + 0.35 * rg)} fill="none" stroke={C.green} strokeWidth={R * 0.28} opacity={0.85 * (1 - 0.35 * rg)} />}
            <circle cx={x} cy={y} r={R} fill={C.card} stroke={col} strokeWidth={Math.max(3, R * 0.18)} />
            {labels && <text x={x} y={y + F * 0.36} textAnchor="middle" fontSize={F} fontWeight={900} fill={col} fontFamily="inherit">{n}</text>}
          </g>
        );
      })}
    </Wrap>
  );
};

/** A bike (dot with two wheels' hint) that rides town to town along `path` leaving a coloured trail. */
export const Ride: React.FC<{
  g: Geo;
  path: string[];
  t0: number;
  step: number;
  color: (i: number) => string;
  w?: number;
  bike?: boolean;
  o?: number;
  end?: number;
  /** extra per-step start offsets (frames), default i * step */
  starts?: number[];
  r?: number;
}> = ({ g, path, t0, step, color, w, bike = true, o = 1, end, starts, r }) => {
  const f = useCurrentFrame();
  const W = w ?? 4.4 * g.k;
  const rt = 15 * g.k; // town radius: trails stop at the circles so letters stay readable
  const fade = end === undefined ? 1 : 1 - ease(f, end, 10);
  const segStart = (i: number) => (starts ? starts[i] : t0 + i * step);
  let pos = pt(g, path[0]);
  const segs = range(path.length - 1).map((i) => {
    const p = ease(f, segStart(i), step);
    const [x0, y0] = pt(g, path[i]), [x1, y1] = pt(g, path[i + 1]);
    const len = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    if (p > 0) pos = [x0 + ux * len * p, y0 + uy * len * p];
    const s0 = rt, e0 = p >= 0.999 ? len - rt : len * p;
    return p > 0 && e0 > s0 ? <line key={i} x1={x0 + ux * s0} y1={y0 + uy * s0} x2={x0 + ux * e0} y2={y0 + uy * e0} stroke={color(i)} strokeWidth={W} strokeLinecap="round" /> : null;
  });
  // near a town the bike sits on its shoulder, so the letter stays visible
  const dmin = Math.min(...path.map((n) => Math.hypot(pt(g, n)[0] - pos[0], pt(g, n)[1] - pos[1])));
  const nud = Math.max(0, Math.min(1, (1.9 * rt - dmin) / (0.9 * rt)));
  const appear = ease(f, t0 - 8, 8);
  const BR = r ?? 4.6 * g.k;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o * fade }}>
      {segs}
      {bike && appear > 0.01 && (
        <g opacity={appear} transform={`translate(${pos[0] + nud * rt * 0.95} ${pos[1] - nud * rt * 1.05})`}>
          <circle r={BR} fill={C.ink} stroke="#fff" strokeWidth={BR * 0.3} />
          <circle r={BR * 0.38} fill="#fff" />
        </g>
      )}
    </svg>
  );
};

/** Curved arrow around the centre of a loop: `cw` true = clockwise on screen. */
export const LoopArrow: React.FC<{ g: Geo; loop: [string, string, string]; cw: boolean; color: string; o?: number; r?: number; p?: number; bare?: boolean; head?: number; sw?: number }> = ({ g, loop, cw, color, o = 1, r, p = 1, bare, head, sw }) => {
  if (o < 0.01) return null;
  const pts = loop.map((n) => pt(g, n));
  const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3;
  const cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
  const R = r ?? 9.5 * g.k;
  const a0 = cw ? -200 : 20;
  const sweep = (cw ? 1 : -1) * 250 * p;
  const rad = (d: number) => (d * Math.PI) / 180;
  const a1 = a0 + sweep;
  const X = (a: number) => cx + R * Math.cos(rad(a));
  const Y = (a: number) => cy + R * Math.sin(rad(a));
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  // arrowhead at the end, tangent direction
  const tx = (cw ? -1 : 1) * Math.sin(rad(a1));
  const ty = (cw ? 1 : -1) * Math.cos(rad(a1));
  const hx = X(a1), hy = Y(a1);
  const L = (head ?? 1) * 5.4 * g.k, Wd = (head ?? 1) * 3.4 * g.k;
  const nx = -ty, ny = tx;
  return (
    <Wrap bare={bare} o={o}>
      {Math.abs(sweep) > 2 && <path d={`M ${X(a0)} ${Y(a0)} A ${R} ${R} 0 ${large} ${cw ? 1 : 0} ${hx} ${hy}`} fill="none" stroke={color} strokeWidth={sw ?? Math.max(3, 1.9 * g.k)} strokeLinecap="round" />}
      {p > 0.95 && <path d={`M ${hx + tx * L} ${hy + ty * L} L ${hx + nx * Wd} ${hy + ny * Wd} L ${hx - nx * Wd} ${hy - ny * Wd} Z`} fill={color} />}
    </Wrap>
  );
};

/** A hand with five fingers; `lit(i)` 0..1 per finger (0 = thumb ... 4 = pinky). Mirror for the right hand. */
export const Hand: React.FC<{ x: number; y: number; s?: number; mirror?: boolean; lit: (i: number) => number; o?: number }> = ({ x, y, s = 1, mirror, lit, o = 1 }) => {
  const fingers: { x: number; h: number; rot: number; ox: number; oy: number }[] = [
    { x: 0, h: 100, rot: -52, ox: 30, oy: 215 },
    { x: 46, h: 150, rot: -8, ox: 46, oy: 130 },
    { x: 100, h: 172, rot: 0, ox: 100, oy: 130 },
    { x: 154, h: 156, rot: 0, ox: 154, oy: 130 },
    { x: 206, h: 122, rot: 8, ox: 206, oy: 140 },
  ];
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <g transform={`translate(${x} ${y}) scale(${mirror ? -s : s} ${s})`}>
        <rect x={10} y={130} width={250} height={210} rx={70} fill={C.card} stroke="#9aa1b0" strokeWidth={7} />
        {fingers.map((f, i) => {
          const l = lit(i);
          return (
            <g key={i} transform={`translate(${f.ox} ${f.oy}) rotate(${f.rot})`}>
              <rect x={-24} y={-f.h + 20} width={48} height={f.h} rx={24} fill={l > 0.01 ? C.primary : C.card} fillOpacity={l > 0.01 ? 0.25 + 0.75 * l : 1} stroke={l > 0.01 ? C.primary : '#9aa1b0'} strokeWidth={7} />
            </g>
          );
        })}
        <rect x={20} y={150} width={230} height={170} rx={60} fill={C.card} />
      </g>
    </svg>
  );
};

/** A small 'used' check. */
export const clampP = (v: number) => Math.max(0, Math.min(1, v));
export { clamp };
