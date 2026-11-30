import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ERR, GRN } from './parts';

export const KIM = GRN;
export const KIM_T = '#0a9d68';
export const LEO = '#f59e0b';
export const LEO_T = '#c97a00';
export const INK = '#333333';
export const TRAIL = '#cdb68c';

/** Frame of the line where `phrase` is spoken (by character position; `from` = search after this phrase). */
export const cue = (scene: Scene, i: number, phrase: string, from?: string, lead = 0) => {
  const t = scene.lines[i].text.replace(/<[^>]*>/g, '');
  const lc = t.toLowerCase();
  let s = 0;
  if (from) s = Math.max(0, lc.indexOf(from.toLowerCase()));
  let k = lc.indexOf(phrase.toLowerCase(), s);
  if (k < 0) k = Math.floor(t.length / 2);
  const fr = Math.min(0.96, Math.max(0, (k / t.length) * 0.93 + lead));
  return at(scene, i, fr);
};

export const pulse = (f: number, a: number) => ease(f, a, 6) * (1 - ease(f, a + 10, 14));
export const lin = (f: number, a: number, b: number, v0 = 0, v1 = 1) => interpolate(f, [a, b], [v0, v1], clamp);
const vis = (f: number, a: number, b?: number, d = 10) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));

/** Fade wrapper. */
export const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ a, b, children, style }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b, 12);
  if (o < 0.003) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, ...style }}>{children}</div>;
};

export const txt = (x: number, y: number, s: string, size = 48, fill = INK, anchor: 'start' | 'middle' | 'end' = 'start', o = 1, weight = 900) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={NUNITO} fontWeight={weight} fontSize={size} fill={fill} opacity={o}>{s}</text>
);

/** Little stopwatch icon centered at (cx, cy), radius r. */
export const Stopwatch: React.FC<{ cx: number; cy: number; r?: number; color: string }> = ({ cx, cy, r = 24, color }) => (
  <g>
    <rect x={cx - 6} y={cy - r - 14} width={12} height={10} rx={3} fill={color} />
    <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={color} strokeWidth={6} />
    <path d={`M${cx} ${cy} L${cx} ${cy - r * 0.62} M${cx} ${cy} L${cx + r * 0.42} ${cy + r * 0.2}`} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none" />
  </g>
);

/** Stopwatch chip: icon + time, centered at (cx, cy). */
export const Chip: React.FC<{ cx: number; cy: number; text: string; color: string; start: number; end?: number; pulseAt?: number; w?: number; size?: number; textColor?: string }> = ({
  cx, cy, text, color, start, end, pulseAt = 1e9, w, size = 48, textColor = INK,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10);
  if (o < 0.003) return null;
  const W = w ?? 112 + text.length * 27;
  const p = pulse(f, pulseAt);
  const s = (0.85 + 0.15 * o) * (1 + 0.12 * p);
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      <rect x={cx - W / 2} y={cy - 38} width={W} height={76} rx={38} fill="#fff" stroke={color} strokeWidth={6} />
      <Stopwatch cx={cx - W / 2 + 46} cy={cy + 4} r={19} color={color} />
      {txt(cx - W / 2 + 84, cy + 17, text, size, textColor, 'start')}
    </g>
  );
};

/** Horizontal arrow from xa to xb (either direction) at y, drawn from `start`. */
export const Arr: React.FC<{ xa: number; xb: number; y: number; color: string; start: number; end?: number; w?: number }> = ({ xa, xb, y, color, start, end, w = 12 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8);
  if (o < 0.003) return null;
  const p = ease(f, start, 18);
  const dir = xb > xa ? 1 : -1;
  const xe = xa + (xb - xa) * p;
  return (
    <g opacity={o}>
      <line x1={xa} y1={y} x2={xe - dir * 20} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${xe},${y} ${xe - dir * 34},${y - 22} ${xe - dir * 34},${y + 22}`} fill={color} />
    </g>
  );
};

/** Curved swap arrow from (xa, ya) to (xb, ya) peaking `h` px above; ends with an arrowhead pointing down. */
export const Swap: React.FC<{ xa: number; xb: number; ya: number; h: number; color: string; start: number; end?: number }> = ({ xa, xb, ya, h, color, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8);
  if (o < 0.003) return null;
  const p = ease(f, start, 26);
  const cy = ya - 2 * h;
  const d = `M${xa} ${ya} Q${(xa + xb) / 2} ${cy} ${xb} ${ya}`;
  const tx = (xb - xa) / 2;
  const ty = ya - cy;
  const L = Math.hypot(tx, ty);
  const ux = tx / L;
  const uy = ty / L;
  const bx = xb - ux * 42;
  const by = ya - uy * 42;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.96 && <polygon points={`${xb},${ya} ${bx - uy * 24},${by + ux * 24} ${bx + uy * 24},${by - ux * 24}`} fill={color} />}
    </g>
  );
};

export type TrailProps = {
  x0?: number; x1?: number; y?: number;
  /** flag position as a fraction from Kim's end */
  pf?: number;
  flagA?: number;
  kimX?: number; leoX?: number;
  r?: number;
  endsA?: number; // end labels
  hideEnds?: boolean;
  kimSegA?: number; leoSegA?: number;
  partsA?: number; // "Kim's part" / "Leo's part" labels
  partsEnd?: number;
  tint?: string;
  children?: React.ReactNode;
  fade?: number; // frame to start fading in the whole trail (default visible)
  end?: number;
  labelSize?: number;
};

export const Walker: React.FC<{ x: number; y: number; r: number; color: string; letter: string; o?: number }> = ({ x, y, r, color, letter, o = 1 }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={6} />
    {txt(x, y + r * 0.36, letter, r * 1.05, '#fff', 'middle')}
  </g>
);

/** The trail: base path, optional coloured parts, flag at the meeting point, walkers and end labels. */
export const Trail: React.FC<TrailProps> = ({
  x0 = 260, x1 = 1660, y = 480, pf = 0.52, flagA = 1e9, kimX, leoX, r = 32, endsA = -10, hideEnds, kimSegA = 1e9, leoSegA = 1e9,
  partsA = 1e9, partsEnd, tint = TRAIL, children, fade, end, labelSize = 48,
}) => {
  const f = useCurrentFrame();
  const o = fade === undefined && end === undefined ? 1 : vis(f, fade ?? -10, end, 14);
  const fx = x0 + (x1 - x0) * pf;
  const kx = kimX ?? x0;
  const lx = leoX ?? x1;
  const fo = ease(f, flagA, 10);
  const ks = ease(f, kimSegA, 18);
  const ls = ease(f, leoSegA, 18);
  const po = vis(f, partsA, partsEnd, 12);
  const lab = (t: string, cx: number, color: string) => txt(cx, y - 56, t, labelSize, color, 'middle', po);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stage>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={tint} strokeWidth={34} strokeLinecap="round" />
        <line x1={x0 + 8} y1={y} x2={x1 - 8} y2={y} stroke="#f3ead6" strokeWidth={5} strokeDasharray="20 16" />
        {ks > 0.001 && <line x1={x0} y1={y} x2={x0 + (fx - x0) * ks} y2={y} stroke={KIM} strokeWidth={34} strokeLinecap="round" opacity={0.85} />}
        {ls > 0.001 && <line x1={x1} y1={y} x2={x1 - (x1 - fx) * ls} y2={y} stroke={LEO} strokeWidth={34} strokeLinecap="round" opacity={0.85} />}
        {fo > 0.01 && (
          <g opacity={fo} transform={`translate(0 ${(1 - fo) * -14})`}>
            <line x1={fx} y1={y - 16} x2={fx} y2={y - 84} stroke={INK} strokeWidth={7} strokeLinecap="round" />
            <polygon points={`${fx + 3},${y - 84} ${fx + 56},${y - 66} ${fx + 3},${y - 48}`} fill={ERR} />
          </g>
        )}
        {!hideEnds && (
          <>
            {txt(x0, y + 82, "Kim's start", 44, KIM_T, 'middle', ease(f, endsA, 10))}
            {txt(x1, y + 82, "Leo's start", 44, LEO_T, 'middle', ease(f, endsA, 10))}
          </>
        )}
        {po > 0.01 && (
          <>
            {lab("Kim's part", (x0 + fx) / 2, KIM_T)}
            {lab("Leo's part", (fx + x1) / 2, LEO_T)}
          </>
        )}
        <Walker x={kx} y={y} r={r} color={KIM} letter="K" />
        <Walker x={lx} y={y} r={r} color={LEO} letter="L" />
        {children}
      </Stage>
    </div>
  );
};

export { pop };
