import { useCurrentFrame } from 'remotion';
import { C } from '../../lib/theme';
import { AMBER, At, Circ, Dt as RawDt, GREEN, type Map2, O, P2, PURPLE, RED, Svg, type XY, win } from './parts';

export const WM: Map2 = { ox: 960, oy: 740, s: 90 }; // intro: full width
export const LM: Map2 = { ox: 450, oy: 590, s: 62 }; // left figure, rows on the right
export const RM: Map2 = { ox: 1400, oy: 520, s: 42 }; // recap
export const M: XY = [3, 0];
export const P: XY = [-2, 8 / 3];
export const T: XY = [-2, 0];
export const K: XY = [-3.6, 4.8];
export const J: XY = [6 / 17, 24 / 17];
export const AMB = '#b8730a'; // dark amber outline
export const AMB_FILL = 'rgba(245,165,36,0.28)';
export const DARK = '#8a5200';

/** Axis + upper halves of the two given circles (smaller one centred at c with radius a). flash = frame of a one-off highlight. */
export const Base: React.FC<{ m: Map2; c?: number; a?: number; start?: number; bigFlash?: number; smallFlash?: number; axisFlash?: number; dim?: number }> = ({ m, c = 3, a = 3, start = -999, bigFlash, smallFlash, axisFlash, dim = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start) * dim;
  if (o <= 0) return null;
  const R = 6 * m.s;
  const half = (cx: number, r: number) => {
    const [x0, y0] = P2(m, [cx - r, 0]);
    const [x1] = P2(m, [cx + r, 0]);
    return `M${x0} ${y0} A${r * m.s} ${r * m.s} 0 0 1 ${x1} ${y0}`;
  };
  const [ax, ay] = P2(m, [-6.8, 0]);
  const [bx] = P2(m, [6.8, 0]);
  const fl = (s?: number) => (s === undefined ? 0 : win(f, s, s + 42));
  void R;
  return (
    <Svg o={o}>
      <path d={`${half(0, 6)} Z`} fill="rgba(51,51,51,0.04)" />
      <path d={`${half(c, a)} Z`} fill="rgba(123,97,255,0.08)" />
      <line x1={ax} y1={ay} x2={bx} y2={ay} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <path d={half(0, 6)} fill="none" stroke={C.ink} strokeWidth={8} />
      <path d={half(c, a)} fill="none" stroke={PURPLE} strokeWidth={8} />
      {fl(bigFlash) > 0 && <path d={half(0, 6)} fill="none" stroke={C.blue} strokeWidth={15} opacity={fl(bigFlash)} strokeLinecap="round" />}
      {fl(smallFlash) > 0 && <path d={half(c, a)} fill="none" stroke={AMBER} strokeWidth={15} opacity={fl(smallFlash)} strokeLinecap="round" />}
      {fl(axisFlash) > 0 && <line x1={ax} y1={ay} x2={bx} y2={ay} stroke={C.blue} strokeWidth={14} opacity={fl(axisFlash)} strokeLinecap="round" />}
    </Svg>
  );
};

/** The shaded circle (amber fill, dark amber outline), always on from `start`. */
export const Shade: React.FC<{ m: Map2; c?: XY; r?: number; start?: number; end?: number; dash?: boolean; color?: string }> = ({ m, c = P, r = 8 / 3, start = -999, end, dash, color = AMB }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x, y] = P2(m, c);
  return <Svg o={o}><circle cx={x} cy={y} r={r * m.s} fill={dash ? 'rgba(245,165,36,0.10)' : AMB_FILL} stroke={color} strokeWidth={8} strokeDasharray={dash ? '16 12' : undefined} /></Svg>;
};

/** Letters under the axis: O, M, T (as asked). */
export const Letters: React.FC<{ m: Map2; start?: number; t?: boolean; end?: number; six?: boolean; mx?: number }> = ({ m, start = -999, t, end, six, mx = 3 }) => (
  <>
    <At m={m} p={O} dy={48} start={start} end={end} size={50}>O</At>
    <At m={m} p={[mx, 0]} dy={48} start={start} end={end} size={50} color={PURPLE}>M</At>
    {t && <At m={m} p={T} dy={48} start={start} end={end} size={50} color={DARK}>T</At>}
    {six && <At m={m} p={[6, 0]} dy={48} start={start} end={end} size={50}>6</At>}
  </>
);

export const PDot: React.FC<{ m: Map2; c?: XY; start: number; end?: number; dx?: number; dy?: number; label?: string }> = ({ m, c = P, start, end, dx = -42, dy = -20, label = 'P' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x, y] = P2(m, c);
  return (
    <>
      <Svg o={o}><circle cx={x} cy={y} r={12} fill={AMBER} stroke={C.ink} strokeWidth={4} /></Svg>
      <At m={m} p={c} dx={dx} dy={dy} start={start} end={end} size={52}>{label}</At>
    </>
  );
};

/** A small, true-shape right triangle in pixels: right angle at bottom-left. w, h in px. Labels are given in tex-free text. */
export const MiniTri: React.FC<{ x: number; y: number; w: number; h: number; fill: string; stroke: string; start: number; end?: number; base: string; side: string; hyp: string; hypDx?: number; hypDy?: number }> = ({ x, y, w, h, fill, stroke, start, end, base, side, hyp, hypDx = 30, hypDy = -22 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const lab: React.CSSProperties = { position: 'absolute', fontWeight: 900, fontSize: 50, whiteSpace: 'nowrap', transform: 'translate(-50%,-50%)', lineHeight: 1 };
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <polygon points={`${x},${y} ${x + w},${y} ${x},${y - h}`} fill={fill} stroke={stroke} strokeWidth={7} strokeLinejoin="round" />
        <polyline points={`${x + 26},${y} ${x + 26},${y - 26} ${x},${y - 26}`} fill="none" stroke={C.ink} strokeWidth={4} />
      </svg>
      <div style={{ ...lab, left: x + w / 2, top: y + 42, color: stroke }}>{base}</div>
      <div style={{ ...lab, left: x - 44, top: y - h / 2, color: C.ink }}>{side}</div>
      <div style={{ ...lab, left: x + w / 2 + hypDx, top: y - h / 2 + hypDy, color: stroke }}>{hyp}</div>
    </div>
  );
};

export const Pg2: React.FC<{ m: Map2; pts: XY[]; fill: string; start: number; end?: number }> = ({ m, pts, fill, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <Svg o={o}><polygon points={pts.map((p) => P2(m, p).join(',')).join(' ')} fill={fill} /></Svg>;
};

/** A dot (parts' Dt is a bare <circle>, so wrap it in an svg). */
export const Dt: React.FC<React.ComponentProps<typeof RawDt>> = (p) => <Svg><RawDt {...p} /></Svg>;

export { Circ, GREEN, RED };
