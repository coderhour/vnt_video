import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-growing-circle-four-hits';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const T = String.raw;
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 10;
export const NEVER = 1e9;
export const PAR = C.violet;
export const CIR = C.primary;
export const AMB = '#d98200';
export const RED = C.red;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export type Pt = [number, number];
export type M = { X: (x: number) => number; Y: (y: number) => number; s: number };

/** Meeting points of x² + y² = r² and y = x² − b (computed, never placed by eye). */
export const meet = (r: number, b = 9): Pt[] => {
  const D = 4 * r * r - 4 * b + 1;
  if (D < 0) return [];
  const out: Pt[] = [];
  for (const sg of [1, -1]) {
    const y = (-1 + sg * Math.sqrt(D)) / 2;
    if (y < -b - 1e-9) continue;
    const x = Math.sqrt(Math.max(0, y + b));
    if (x < 1e-6) out.push([0, y]);
    else out.push([x, y], [-x, y]);
  }
  return out;
};

export type Circ = { r: number; color?: string; op?: number; w?: number; dash?: string };

/** Coordinate plane (y up, equal scale) with the parabola y = x² − b and any circles x² + y² = r². Screen coords. */
export const Fig: React.FC<{
  id: string; cx: number; cy: number; s: number; b?: number; ymin?: number; ymax?: number; xl?: number;
  circles?: Circ[]; par?: number; axes?: boolean; sw?: number; children?: (m: M) => React.ReactNode;
}> = ({ id, cx, cy, s, b = 9, ymin = -10.3, ymax = 10.3, xl = 10.3, circles = [], par = 1, axes = true, sw = 7, children }) => {
  const X = (x: number) => cx + x * s;
  const Y = (y: number) => cy - y * s;
  const xm = Math.sqrt(Math.max(0, ymax + b));
  let d = '';
  for (let i = 0; i <= 120; i++) {
    const x = -xm + (2 * xm * i) / 120;
    d += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(x * x - b).toFixed(1)}`;
  }
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <clipPath id={id}><rect x={X(-xl)} y={Y(ymax)} width={2 * xl * s} height={(ymax - ymin) * s} /></clipPath>
      </defs>
      {axes && (
        <g stroke={C.muted} strokeWidth={2.5} opacity={0.7}>
          <line x1={X(-xl)} y1={Y(0)} x2={X(xl)} y2={Y(0)} />
          <line x1={X(0)} y1={Y(ymin)} x2={X(0)} y2={Y(ymax)} />
          <text x={X(xl) - 4} y={Y(0) + 40} fontSize={36} fontWeight={800} fill={C.muted} stroke="none" textAnchor="end">x</text>
          <text x={X(0) + 14} y={Y(ymax) + 34} fontSize={36} fontWeight={800} fill={C.muted} stroke="none">y</text>
        </g>
      )}
      <g clipPath={`url(#${id})`}>
        {circles.map((c, i) => (
          <circle key={i} cx={X(0)} cy={Y(0)} r={c.r * s} fill="none" stroke={c.color ?? CIR} strokeWidth={c.w ?? sw} opacity={c.op ?? 1} strokeDasharray={c.dash} />
        ))}
        <path d={d} fill="none" stroke={PAR} strokeWidth={sw} opacity={par} strokeLinecap="round" />
      </g>
      {children?.({ X, Y, s })}
    </svg>
  );
};

/** A meeting dot that pops in at frame `start`, with an optional pulse ring at `pulse`. */
export const Dot: React.FC<{ m: M; p: Pt; start: number; pulse?: number; size?: number }> = ({ m, p, start, pulse = NEVER, size = 11 }) => {
  const f = useCurrentFrame();
  const k = pop(f, start);
  const q = ease(f, pulse, 22);
  return (
    <g>
      {q > 0 && q < 1 && <circle cx={m.X(p[0])} cy={m.Y(p[1])} r={size + q * 30} fill="none" stroke={C.ink} strokeWidth={5} opacity={1 - q} />}
      {k > 0 && <circle cx={m.X(p[0])} cy={m.Y(p[1])} r={size * Math.max(0, k)} fill={C.ink} stroke="#fff" strokeWidth={3} />}
    </g>
  );
};

/** Dots for radius r. `starts` is one frame per dot (or one frame for all). */
export const Dots: React.FC<{ m: M; r: number; b?: number; start: number | number[]; pulse?: number[]; size?: number }> = ({ m, r, b = 9, start, pulse, size }) => (
  <>
    {meet(r, b).map((p, i) => (
      <Dot key={i} m={m} p={p} start={Array.isArray(start) ? start[i] ?? NEVER : start} pulse={pulse?.[i]} size={size} />
    ))}
  </>
);

export const Ring: React.FC<{ x: number; y: number; r: number; start: number; color?: string }> = ({ x, y, r, start, color = RED }) => {
  const f = useCurrentFrame();
  const k = ease(f, start, 14);
  if (k <= 0) return null;
  return <circle cx={x} cy={y} r={r * (1.5 - 0.5 * k)} fill="none" stroke={color} strokeWidth={6} opacity={k} />;
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start, end, size = 44, color = C.ink, anchor = 'start', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={o} stroke="#f6f7fb" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
};

/** Maths row, absolutely placed, fades up at `start` (optionally out at `end`). */
export const R: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean; w?: number }> = ({ x, y, tex, start, end, size = 56, color, center, w = 900 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Plain text, absolutely placed, fades up. */
export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 44, color = C.ink, w = 800, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      {children}
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color = C.violet, size = 56, children }) => {
  const f = useCurrentFrame();
  const k = pop(f, start);
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: '#fff', border: `6px solid ${color}`, color, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${k})`, transformOrigin: 'left center' }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h: number; color?: string; start?: number; children?: React.ReactNode }> = ({ x, y, w, h, color = C.line, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: '#fff', border: `5px solid ${color}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', boxSizing: 'border-box', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- the height graph  (r² against the height y)
export const HG = { x0: 150, x1: 930, yb: 790, yt: 170 }; // y = -9 .. 9 across, r² = 0 .. 90 up
export const hgX = (y: number) => HG.x0 + ((y + 9) / 18) * (HG.x1 - HG.x0);
export const hgY = (v: number) => HG.yb - (v / 90) * (HG.yb - HG.yt);
export const r2 = (y: number) => y * y + y + 9;
const HGMAX = (-1 + Math.sqrt(1 + 4 * 81)) / 2; // r² = 90

export const HeightGraph: React.FC<{ start: number; draw?: number; children?: React.ReactNode }> = ({ start, draw = 40, children }) => {
  const f = useCurrentFrame();
  let d = '';
  const n = 80;
  for (let i = 0; i <= n; i++) {
    const y = -9 + ((HGMAX + 9) * i) / n;
    d += `${i ? 'L' : 'M'}${hgX(y).toFixed(1)} ${hgY(r2(y)).toFixed(1)}`;
  }
  const p = ease(f, start, draw);
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <g opacity={ease(f, start - 10, 10)}>
        <text x={HG.x0 - 20} y={HG.yt - 14} fontSize={40} fontWeight={900} fill={AMB}>r² at each height</text>
        <line x1={HG.x0} y1={HG.yb} x2={HG.x1 + 20} y2={HG.yb} stroke={C.muted} strokeWidth={3} />
        <line x1={HG.x0} y1={HG.yb} x2={HG.x0} y2={HG.yt - 10} stroke={C.muted} strokeWidth={3} />
        {[-9, 0, 9].map((v) => (
          <text key={v} x={hgX(v)} y={HG.yb + 46} fontSize={36} fontWeight={800} fill={C.muted} textAnchor="middle">{v < 0 ? `−${-v}` : v}</text>
        ))}
        <text x={HG.x1 + 10} y={HG.yb + 46} fontSize={34} fontWeight={800} fill={C.muted} textAnchor="end" dx={0}>{''}</text>
        <text x={HG.x1 + 20} y={HG.yb + 92} fontSize={34} fontWeight={800} fill={C.muted} textAnchor="end">height y</text>
      </g>
      <path d={d} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p >= 1 && <circle cx={hgX(-9)} cy={hgY(81)} r={11} fill={AMB} stroke="#fff" strokeWidth={3} />}
      {children}
    </svg>
  );
};
export { Tex };
