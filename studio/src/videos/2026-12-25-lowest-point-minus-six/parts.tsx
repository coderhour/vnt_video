import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-lowest-point-minus-six';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- text helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, textShadow: '0 0 6px #fff, 0 0 6px #fff, 0 0 6px #fff' }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w = 900, align = 'left' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 46, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** Stroke-on-fill halo so labels stay readable over the curve. */
const HALO: React.CSSProperties = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 8, strokeLinejoin: 'round' };

// ---------------------------------------------------------------- curve graph (left panel): y = x^2 - 2ax + a, y UP
export const GX = (x: number) => 90 + 95 * (x + 3);
export const GY = (h: number) => 110 + 34 * (8 - h);
export const hh = (a: number, x: number) => x * x - 2 * a * x + a;
const BOX = { x: 90, y: 110, w: 855, h: 748 };

/** Axes + plot box. `ticks` = x values labelled on the axis. */
export const Axes: React.FC<{ ticks?: number[] }> = ({ ticks = [0, 3] }) => (
  <g>
    <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} />
    <line x1={BOX.x} y1={GY(0)} x2={BOX.x + BOX.w} y2={GY(0)} stroke={C.muted} strokeWidth={3} />
    <line x1={GX(0)} y1={BOX.y} x2={GX(0)} y2={BOX.y + BOX.h} stroke={C.line} strokeWidth={3} />
    {ticks.map((k) => (
      <text key={k} x={GX(k) + (k === 0 ? -30 : 30)} y={BOX.y + 52} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted} style={HALO}>{k}</text>
    ))}
  </g>
);

/** The window: amber posts at x = 0 and x = wr, light amber band between, tick label at the right post. `o` = opacity. */
export const Window: React.FC<{ wr?: number; o?: number; label?: boolean }> = ({ wr = 3, o = 1, label }) => {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <rect x={GX(0)} y={BOX.y} width={GX(wr) - GX(0)} height={BOX.h} fill={C.amber} opacity={0.14} />
      <line x1={GX(0)} y1={BOX.y} x2={GX(0)} y2={BOX.y + BOX.h} stroke={C.amber} strokeWidth={8} />
      <line x1={GX(wr)} y1={BOX.y} x2={GX(wr)} y2={BOX.y + BOX.h} stroke={C.amber} strokeWidth={8} />
      {label && <text x={GX(wr) + 30} y={BOX.y + 52} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted} style={HALO}>{Math.round(wr)}</text>}
    </g>
  );
};

const curvePts = (a: number, x0: number, x1: number) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1 + 1e-9; x += 0.05) pts.push(`${GX(x).toFixed(1)},${GY(hh(a, x)).toFixed(1)}`);
  return pts.join(' ');
};

/** The curve for a given a: thin/faint outside the window [0, wr] (by `win` strength 0..1), thick inside. */
export const Curve: React.FC<{ a: number; wr?: number; winOn?: number; o?: number; color?: string; thin?: boolean; id?: string }> = ({ a, wr = 3, winOn = 1, o = 1, color = C.violet, thin, id = 'cv' }) => {
  if (o <= 0) return null;
  return (
    <g opacity={o} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <clipPath id={`${id}-clip`}><rect x={BOX.x + 4} y={BOX.y + 4} width={BOX.w - 8} height={BOX.h - 8} /></clipPath>
      <g clipPath={`url(#${id}-clip)`}>
        <polyline points={curvePts(a, -3, 6)} stroke={color} strokeWidth={thin ? 5 : 8} opacity={thin ? 0.3 : 1 - 0.7 * winOn} />
        {!thin && winOn > 0 && <polyline points={curvePts(a, 0, wr)} stroke={color} strokeWidth={8 + 6 * winOn} opacity={winOn} />}
      </g>
    </g>
  );
};

/** A dot at (x, height) on the curve graph. */
export const Dot: React.FC<{ x: number; h: number; o?: number; color?: string; r?: number; pulse?: number }> = ({ x, h, o = 1, color = C.green, r = 15, pulse = 0 }) => {
  if (o <= 0) return null;
  return <circle cx={GX(x)} cy={GY(h)} r={(r + pulse) * (0.4 + 0.6 * o)} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;
};

/** Horizontal dashed level line across the plot at `h`. */
export const Level: React.FC<{ h: number; o?: number }> = ({ h, o = 1 }) =>
  o > 0 ? <line x1={BOX.x} y1={GY(h)} x2={BOX.x + BOX.w} y2={GY(h)} stroke={C.red} strokeWidth={5} strokeDasharray="14 12" opacity={o} /> : null;

/** The lowest height on x in [0, wr] and where. */
export const lowest = (a: number, wr = 3) => {
  const x = Math.min(Math.max(a, 0), wr);
  return { x, h: hh(a, x) };
};

/** Arrow trail along the curve from x0 to x1 (progress p 0..1) with a head. */
export const Walk: React.FC<{ a: number; x0: number; x1: number; p: number; o?: number }> = ({ a, x0, x1, p, o = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const xe = x0 + (x1 - x0) * p;
  const pts: string[] = [];
  const dir = Math.sign(x1 - x0) || 1;
  for (let x = x0; dir * (xe - x) >= -1e-9; x += 0.05 * dir) pts.push(`${GX(x).toFixed(1)},${GY(hh(a, x)).toFixed(1)}`);
  const hx = GX(xe), hy = GY(hh(a, xe));
  const ang = (Math.atan2(GY(hh(a, xe + 0.05 * dir)) - hy, GX(xe + 0.05 * dir) - hx) * 180) / Math.PI;
  return (
    <g opacity={o}>
      <clipPath id="walk-clip"><rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} /></clipPath>
      <g clipPath="url(#walk-clip)">
      <polyline points={pts.join(' ')} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={0.55} />
      <polygon points="0,-17 34,0 0,17" fill={C.ink} transform={`translate(${hx},${hy}) rotate(${ang})`} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- map graph: a across, lowest height up
export type MapGeom = { ox: number; sx: number };
export const MAP_SMALL: MapGeom = { ox: 1030, sx: 62 };
export const MAP_BIG: MapGeom = { ox: 200, sx: 120 };
export const MX = (g: MapGeom, a: number) => g.ox + g.sx * (a + 8);
export const MY = (h: number) => 130 + 40 * (3 - h);
export const lowAt = (a: number) => lowest(a, 3).h;

/** Axes and frame of the map. */
export const MapAxes: React.FC<{ g: MapGeom; glow?: number }> = ({ g, glow = 0 }) => (
  <g>
    <rect x={MX(g, -8) - 10} y={MY(3) - 40} width={g.sx * 13 + 20} height={MY(-14) - MY(3) + 60} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} />
    <line x1={MX(g, -8)} y1={MY(0)} x2={MX(g, 5)} y2={MY(0)} stroke={C.muted} strokeWidth={3} />
    <line x1={MX(g, 0)} y1={MY(3) - 20} x2={MX(g, 0)} y2={MY(-14)} stroke={C.line} strokeWidth={3} />
    {g.sx > 80 ? [1, 2, 3, 4].map((k) => <text key={k} x={MX(g, k)} y={MY(0) - 14} textAnchor="middle" fontSize={36} fontWeight={800} fill={C.muted} style={HALO}>{k}</text>) : [1, 2, 3].map((k) => <text key={k} x={MX(g, k)} y={MY(0) + 46} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted} style={HALO}>{k}</text>)}
    <text x={MX(g, 5) - 4} y={MY(0) + 44} textAnchor="end" fontSize={44} fontWeight={900} fill={glow > 0.2 ? C.violet : C.muted} style={HALO}>a</text>
    <text x={MX(g, 0) + 16} y={MY(3) - 4} fontSize={40} fontWeight={900} fill={glow > 0.2 ? C.violet : C.muted} style={HALO}>lowest height</text>
  </g>
);

type Seg3 = [number, number][];
const pieceA = (p: number): Seg3 => [[-8, -8], [-8 + 8 * p, -8 + 8 * p]];
const pieceB = (p: number): Seg3 => Array.from({ length: 41 }, (_, i) => { const a = 3 * p * (i / 40); return [a, a - a * a] as [number, number]; });
const pieceC = (p: number): Seg3 => [[3, -6], [3 + 2 * p, 9 - 5 * (3 + 2 * p)]];
const mstr = (g: MapGeom, s: Seg3) => s.map(([a, h]) => `${MX(g, a).toFixed(1)},${MY(h).toFixed(1)}`).join(' ');

/** The three pieces of the map, each drawn left to right by its progress p1..p3. */
export const MapCurve: React.FC<{ g: MapGeom; p1?: number; p2?: number; p3?: number }> = ({ g, p1 = 1, p2 = 1, p3 = 1 }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={9}>
    <clipPath id="map-clip"><rect x={MX(g, -8)} y={MY(3) - 30} width={g.sx * 13} height={MY(-14) - MY(3) + 30} /></clipPath>
    <g clipPath="url(#map-clip)">
      {p1 > 0 && <polyline points={mstr(g, pieceA(p1))} stroke={C.violet} />}
      {p2 > 0 && <polyline points={mstr(g, pieceB(p2))} stroke={C.violet} />}
      {p3 > 0 && <polyline points={mstr(g, pieceC(p3))} stroke={C.violet} />}
    </g>
  </g>
);

export const MDot: React.FC<{ g: MapGeom; a: number; h: number; o?: number; color?: string; r?: number; ring?: boolean }> = ({ g, a, h, o = 1, color = C.green, r = 14, ring }) => {
  if (o <= 0) return null;
  return ring
    ? <circle cx={MX(g, a)} cy={MY(h)} r={r + 8} fill="none" stroke={color} strokeWidth={6} opacity={o} />
    : <circle cx={MX(g, a)} cy={MY(h)} r={r * (0.4 + 0.6 * o)} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};

/** A straight arrow in pixel coordinates. */
export const Arr: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; o?: number; w?: number }> = ({ x1, y1, x2, y2, color, o = 1, w = 9 }) => {
  if (o <= 0) return null;
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points="0,-18 36,0 0,18" fill={color} transform={`translate(${x2},${y2}) rotate(${ang})`} />
    </g>
  );
};

// ---------------------------------------------------------------- tracker, tray, choices, cards
export const Tracker: React.FC<{ lit: number; x?: number; y?: number; w?: [string, string, string]; start?: number }> = ({ lit, x = 980, y = 100, w = ['a \u2264 0', '0 < a < 3', 'a \u2265 3'], start = 0 }) => {
  const f = useCurrentFrame();
  const xs = [x, x + 230, x + 560];
  return (
    <>
      {w.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: xs[i], top: y, opacity: ease(f, start + i * 6, 10), whiteSpace: 'nowrap', background: lit === i ? C.violet : '#fff', color: lit === i ? '#fff' : C.muted, border: `4px solid ${lit === i ? C.violet : C.line}`, borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900 }}>{t}</div>
      ))}
    </>
  );
};

/** "Kept" tray: items drop in at their start frames. */
export const Tray: React.FC<{ items: { tex: string; start: number }[]; x?: number; y?: number }> = ({ items, x = 980, y = 745 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 100, boxSizing: 'border-box', border: `5px dashed ${C.green}`, borderRadius: 24, background: 'rgba(33,196,93,0.07)' }} />
      <div style={{ position: 'absolute', left: x + 24, top: y + 24, fontSize: 44, fontWeight: 900, color: C.green }}>Kept</div>
      {items.map((it, i) => {
        const p = ease(f, it.start, 14);
        return p > 0 ? (
          <div key={i} style={{ position: 'absolute', left: x + 220 + i * 200, top: y + 12 - (1 - p) * 90, opacity: p, background: '#fff', border: `4px solid ${C.green}`, borderRadius: 18, padding: '0 22px' }}>
            <Tex tex={it.tex} size={56} />
          </div>
        ) : null;
      })}
    </>
  );
};

/** The five choices in one row. */
export const Choices5: React.FC<{ x: number; y: number; size?: number; gap?: number; light?: (i: number) => number; markB?: number; show?: number; dim?: boolean }> = ({ x, y, size = 50, gap = 14, light = () => NEVER, markB = NEVER, show = 0, dim = false }) => {
  const f = useCurrentFrame();
  const CH = ['-6', '-3', '-2', '1', '3'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: ease(f, show, 10) }}>
      {CH.map((c, i) => {
        const lit = ease(f, light(i), 8);
        const mk = i === 1 ? ease(f, markB, 10) : 0;
        const col = mk > 0 ? C.green : C.violet;
        const on = Math.max(lit, mk);
        return (
          <div key={i} style={{ opacity: dim ? 0.55 + 0.45 * on : 1, transform: `scale(${1 + 0.05 * on})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${on > 0 ? col : C.line}`, borderRadius: 20, padding: '4px 18px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: on > 0 ? col : C.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** The question card (right panel). `variant` = the wide-window version; `compact` = 3 short rows. */
export const QCard: React.FC<{ x: number; y: number; w: number; variant?: boolean; size?: number; marks?: number[] }> = ({ x, y, w, variant, size = 46, marks = [NEVER, NEVER, NEVER] }) => {
  const R = variant ? 5 : 3;
  const T = variant ? '-12' : '-6';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>Curve: <Tex tex="y=x^2-2ax+a" size={size + 4} /></div>
      <div>Smallest value on <Mark on={marks[0]}><Tex tex={`0\\le x\\le ${R}`} size={size + 4} /></Mark> is <Mark on={marks[1]}><Tex tex={T} size={size + 4} /></Mark></div>
      <div>What is the <Mark on={marks[2]}>sum of all such <Tex tex="a" size={size + 4} /></Mark>?</div>
    </div>
  );
};
