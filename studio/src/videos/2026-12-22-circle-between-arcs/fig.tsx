import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { C } from '../../lib/theme';
import { At, Circ, GREEN, type Map2, O, P2, PURPLE, RED, Svg, type XY, win, AMBER, BLUE } from './parts';

export const MF: Map2 = { ox: 180, oy: 800, s: 32 }; // main figure: 32 px per unit
export const MV: Map2 = { ox: 180, oy: 800, s: 640 / 24 }; // variant: 26.67 px per unit
export const H = 10 * Math.SQRT2; // height of the little circle's centre (exact: 10 root 2)
export const PM: XY = [5, H];
export const PV: XY = [8, Math.sqrt(192)];
export const FM: XY = [5, 0];
export const MM: XY = [10, 0];

/** The three touch points of the little circle (centre p, radius r) in a figure with quarter radius R and semicircle centre sc. */
export const touches = (p: XY, R: number, sc: number, sr: number): XY[] => {
  const d = Math.hypot(p[0], p[1]);
  const e = Math.hypot(p[0] - sc, p[1]);
  return [[0, p[1]], [(p[0] * R) / d, (p[1] * R) / d], [sc + (sr * (p[0] - sc)) / e, (sr * p[1]) / e]];
};

/** Quarter circle + semicircle + O A, O B and letters. flash / semiFlash = frame of a one-off blue highlight. */
export const Frame: React.FC<{ m: Map2; R?: number; sc?: number; sr?: number; start?: number; flash?: number; semiFlash?: number; letters?: boolean; dim?: number }> = ({ m, R = 20, sc = 10, sr = 10, start = 0, flash, semiFlash, letters = true, dim = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * dim;
  if (o <= 0) return null;
  const [ox, oy] = P2(m, O);
  const [ax, ay] = P2(m, [R, 0]);
  const [bx, by] = P2(m, [0, R]);
  const rp = R * m.s;
  const [s0] = P2(m, [sc - sr, 0]);
  const [s1] = P2(m, [sc + sr, 0]);
  const spx = sr * m.s;
  const arc = `M${ax} ${ay} A${rp} ${rp} 0 0 0 ${bx} ${by}`;
  const semi = `M${s0} ${oy} A${spx} ${spx} 0 0 1 ${s1} ${oy}`;
  const fl = flash === undefined ? 0 : win(f, flash, flash + 42);
  const sf = semiFlash === undefined ? 0 : win(f, semiFlash, semiFlash + 42);
  return (
    <>
      <Svg o={o}>
        <path d={`M${ox} ${oy} L${ax} ${ay} A${rp} ${rp} 0 0 0 ${bx} ${by} Z`} fill="rgba(51,51,51,0.045)" />
        <path d={`${semi} Z`} fill="rgba(123,97,255,0.07)" />
        <path d={semi} fill="none" stroke={PURPLE} strokeWidth={8} />
        <path d={arc} fill="none" stroke={C.ink} strokeWidth={7} />
        <line x1={ox} y1={oy} x2={ax} y2={ay} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        <line x1={ox} y1={oy} x2={bx} y2={by} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        {fl > 0 && (
          <g opacity={fl} stroke={BLUE} strokeWidth={13} fill="none" strokeLinecap="round">
            <path d={arc} />
            <line x1={ox} y1={oy} x2={ax} y2={ay} />
            <line x1={ox} y1={oy} x2={bx} y2={by} />
          </g>
        )}
        {sf > 0 && <path d={semi} fill="none" stroke={AMBER} strokeWidth={14} opacity={sf} strokeLinecap="round" />}
      </Svg>
      {letters && (
        <>
          <At m={m} p={O} dx={-36} dy={38} o={o}>O</At>
          <At m={m} p={[R, 0]} dx={46} dy={-4} o={o}>A</At>
          <At m={m} p={[0, R]} dx={-40} dy={-10} o={o}>B</At>
        </>
      )}
    </>
  );
};

/** The little circle (green, tinted), optional. */
export const Little: React.FC<{ m: Map2; p: XY; r: number; start: number; end?: number; color?: string; fill?: string; w?: number }> = ({ m, p, r, start, end, color = GREEN, fill = 'rgba(12,194,129,0.13)', w = 8 }) => (
  <Svg>
    <Circ m={m} c={p} r={r} color={color} start={start} end={end} fill={fill} w={w} />
  </Svg>
);

/** A touch point: dot pops in at `start`, a ring pulses after it. */
export const Touch: React.FC<{ m: Map2; p: XY; start: number; end?: number; color?: string; ring?: boolean }> = ({ m, p, start, end, color = AMBER, ring = true }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const [x, y] = P2(m, p);
  const t = Math.max(0, Math.min(1, (f - start) / 36));
  return (
    <Svg>
      {ring && t < 1 && <circle cx={x} cy={y} r={14 + 40 * t} fill="none" stroke={color} strokeWidth={6} opacity={1 - t} />}
      <circle cx={x} cy={y} r={14 * s} fill={color} stroke={C.ink} strokeWidth={4} />
    </Svg>
  );
};

/** Horizontal bracket label under a piece of O A: a thick segment on the axis plus a label below/above it. */
export const AxisSeg: React.FC<{ m: Map2; x0: number; x1: number; color: string; start: number; end?: number; w?: number }> = ({ m, x0, x1, color, start, end, w = 12 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [a, y] = P2(m, [x0, 0]);
  const [b] = P2(m, [x1, 0]);
  const p = ease(f, start, 14);
  return (
    <Svg>
      <line x1={a} y1={y} x2={a + (b - a) * p} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />
    </Svg>
  );
};

/** A bracket under the axis from x0 to x1 (tick ends). */
export const Under: React.FC<{ m: Map2; x0: number; x1: number; color: string; start: number; end?: number; dy?: number }> = ({ m, x0, x1, color, start, end, dy = 20 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [a, y] = P2(m, [x0, 0]);
  const [b] = P2(m, [x1, 0]);
  const yy = y + dy;
  return (
    <Svg o={o}>
      <path d={`M${a} ${yy - 10} V${yy} H${a + (b - a) * ease(f, start, 14)} ${ease(f, start, 14) > 0.95 ? `V${yy - 10}` : ''}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

export const Red = RED;
