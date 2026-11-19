import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import type { Scene } from '../../lib/Explainer';
import { at } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ERR, OK, VIO, GRN } from './parts';

export const AMB = '#f59e0b';
export const INK = '#333333';
export const ANA_T = '#0a9d68';
export const BEN_T = '#6a4fe6';
export const WATER = '#e6f6ff';
export const WATER_EDGE = '#9ccbe6';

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

// ---------------------------------------------------------------- pool (top-down lane)
export const Pool: React.FC<{
  x: number; y: number; W: number; H?: number; len?: string; aTag?: string; bTag?: string;
  start?: number; end?: number; lenAt?: number; spdAt?: number; turnAt?: number; tags?: boolean;
}> = ({ x, y, W, H = 110, len = '75 m', aTag = 'Ana 3 m/s', bTag = 'Ben 5 m/s', start = -10, end, lenAt = 1e9, spdAt = 1e9, turnAt = 1e9, tags = true }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10);
  const r = H / 2 - 14;
  const cy = y + H / 2;
  const pl = pulse(f, lenAt);
  const ps = pulse(f, spdAt);
  const pt = pulse(f, turnAt);
  const ax = x + 14 + r;
  const bx = x + W - 14 - r;
  const turn = (sx: number, dir: 1 | -1) => (
    <g transform={`translate(${sx} ${y - 8}) scale(${dir * (1 + 0.25 * pt)} ${1 + 0.25 * pt})`} fill="none" stroke={pt > 0.1 ? INK : '#8a91a0'} strokeWidth={6} strokeLinecap="round">
      <path d="M12 0 C12 -44 76 -44 76 -4" />
      <polygon points="64,-10 76,6 88,-10" fill={pt > 0.1 ? INK : '#8a91a0'} stroke="none" />
    </g>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stage>
        <rect x={x} y={y} width={W} height={H} fill={WATER} stroke={WATER_EDGE} strokeWidth={5} rx={6} />
        <rect x={x - 16} y={y - 6} width={16} height={H + 12} fill="#4a5060" rx={4} />
        <rect x={x + W} y={y - 6} width={16} height={H + 12} fill="#4a5060" rx={4} />
        <text x={x - 30} y={cy + 15} textAnchor="end" fontFamily={NUNITO} fontWeight={800} fontSize={46} fill={INK}>West</text>
        <text x={x + W + 30} y={cy + 15} textAnchor="start" fontFamily={NUNITO} fontWeight={800} fontSize={46} fill={INK}>East</text>
        {turn(x + 6, 1)}
        <g transform={`translate(${x + W} 0) scale(-1 1)`}>{turn(6, 1)}</g>
        {/* length dimension */}
        <g>
          <line x1={x + 110} y1={y - 34} x2={x + W - 110} y2={y - 34} stroke={pl > 0.1 ? INK : '#8a91a0'} strokeWidth={5 + 3 * pl} />
          <line x1={x + 110} y1={y - 48} x2={x + 110} y2={y - 20} stroke="#8a91a0" strokeWidth={5} />
          <line x1={x + W - 110} y1={y - 48} x2={x + W - 110} y2={y - 20} stroke="#8a91a0" strokeWidth={5} />
          <rect x={x + W / 2 - 70} y={y - 62} width={140} height={58} fill={C.bg} />
          <text x={x + W / 2} y={y - 17} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={46 + 10 * pl} fill={INK}>{len}</text>
        </g>
        {/* swimmers at their start spots */}
        <circle cx={ax} cy={cy} r={r} fill={GRN} stroke="#fff" strokeWidth={5} />
        <circle cx={bx} cy={cy} r={r} fill={VIO} stroke="#fff" strokeWidth={5} />
        {tags && (
          <>
            <text x={ax + r + 16} y={cy + 15} fontFamily={NUNITO} fontWeight={900} fontSize={46 + 8 * ps} fill={ANA_T}>{aTag} →</text>
            <text x={bx - r - 16} y={cy + 15} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={46 + 8 * ps} fill={BEN_T}>← {bTag}</text>
          </>
        )}
      </Stage>
    </div>
  );
};

// ---------------------------------------------------------------- number line
export type Tick = { v: number; at: number; label?: string | boolean; bad?: boolean; ok?: boolean; dashed?: boolean };
export const NumLine: React.FC<{
  x: number; y: number; w: number; axisMax: number; barMax: number; barAt: number; end?: number;
  endLabel?: string; ticks: Tick[]; title?: string; titleSize?: number; tickLabelSize?: number;
}> = ({ x, y, w, axisMax, barMax, barAt, end, endLabel, ticks, title, titleSize = 40, tickLabelSize = 50 }) => {
  const f = useCurrentFrame();
  const o = vis(f, barAt - 4, end, 10);
  if (o < 0.003) return null;
  const sx = (v: number) => x + (w * v) / axisMax;
  const bw = (w * barMax) / axisMax * ease(f, barAt, 18);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stage>
        {title && <text x={x} y={y - 62} fontFamily={NUNITO} fontWeight={800} fontSize={titleSize} fill={C.muted}>{title}</text>}
        <rect x={x} y={y} width={bw} height={36} rx={10} fill="#dfe4f0" />
        <text x={sx(barMax)} y={y - 16} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={INK} opacity={ease(f, barAt + 10, 10)}>{endLabel ?? barMax}</text>
        {ticks.map((t, i) => {
          const p = ease(f, t.at, 10);
          if (p <= 0.01) return null;
          const tx = sx(t.v);
          const col = t.bad ? ERR : INK;
          return (
            <g key={i} opacity={p}>
              <line x1={tx} y1={y - 12} x2={tx} y2={y + 50} stroke={col} strokeWidth={t.bad ? 7 : 6} strokeDasharray={t.dashed || t.bad ? '9 7' : undefined} />
              {t.label !== false && (
                <text x={tx} y={y + 100} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={tickLabelSize} fill={col}>{typeof t.label === 'string' ? t.label : t.v}</text>
              )}
              {(t.ok || t.bad) && (
                <g transform={`translate(${tx} ${y + 132}) scale(${0.5 + 0.5 * pop(f, t.at)})`}>
                  <circle r={19} fill={t.bad ? ERR : OK} />
                  {t.bad ? <path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="#fff" strokeWidth={5} strokeLinecap="round" /> : <path d="M-9 1 L-3 8 L9 -7" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
                </g>
              )}
            </g>
          );
        })}
      </Stage>
    </div>
  );
};

// ---------------------------------------------------------------- loop track
export type G = { x0: number; len: number; yt: number; yb: number };
export const gR = (g: G) => (g.yb - g.yt) / 2;
export const gcy = (g: G) => (g.yt + g.yb) / 2;
export const gx = (g: G, pos: number) => g.x0 + (pos * g.len) / 75;

/** Position on the loop for loop coordinate u (0..150): top straight = trip east, bottom = trip west, arcs have no length. */
export const trackPos = (g: G, u: number): [number, number] => {
  const R = gR(g);
  const cy = gcy(g);
  const x1 = g.x0 + g.len;
  let m = ((u % 150) + 150) % 150;
  if (m >= 149) m -= 150;
  if (m < 1) {
    const th = ((90 + 180 * ((m + 1) / 2)) * Math.PI) / 180;
    return [g.x0 + R * Math.cos(th), cy + R * Math.sin(th)];
  }
  if (m >= 74 && m <= 76) {
    const th = ((270 + 180 * ((m - 74) / 2)) * Math.PI) / 180;
    return [x1 + R * Math.cos(th), cy + R * Math.sin(th)];
  }
  if (m < 74) return [gx(g, m), g.yt];
  return [gx(g, 150 - m), g.yb];
};

export const LoopTrack: React.FC<{ g: G; lane?: number; topAt?: number; botAt?: number; arcAt?: number; arrowAt?: number; end?: number }> = ({
  g, lane = 90, topAt = -30, botAt = -30, arcAt = -30, arrowAt = 1e9, end,
}) => {
  const f = useCurrentFrame();
  const R = gR(g);
  const x1 = g.x0 + g.len;
  const o = vis(f, Math.min(topAt, botAt) - 2, end, 10);
  if (o < 0.003) return null;
  const bp = ease(f, botAt, 30);
  const strokes = (d: string, key: string, op: number, dy = 0) => (
    <g key={key} opacity={op} transform={`translate(0 ${dy})`}>
      <path d={d} stroke={WATER_EDGE} strokeWidth={lane + 10} fill="none" />
      <path d={d} stroke={WATER} strokeWidth={lane} fill="none" />
    </g>
  );
  const ar = ease(f, arrowAt, 12);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stage>
        {strokes(`M${g.x0} ${g.yt} H${x1}`, 'top', ease(f, topAt, 12))}
        {strokes(`M${g.x0} ${g.yb} H${x1}`, 'bot', bp, -(1 - bp) * (g.yb - g.yt))}
        {strokes(`M${x1} ${g.yt} A${R} ${R} 0 0 1 ${x1} ${g.yb} M${g.x0} ${g.yb} A${R} ${R} 0 0 1 ${g.x0} ${g.yt}`, 'arcs', ease(f, arcAt, 18))}
        {ar > 0.01 && (
          <g opacity={ar} fill="#5b6b8c">
            <polygon points={`${(g.x0 + x1) / 2 - 16},${g.yt - 22} ${(g.x0 + x1) / 2 + 20},${g.yt} ${(g.x0 + x1) / 2 - 16},${g.yt + 22}`} />
            <polygon points={`${(g.x0 + x1) / 2 + 16},${g.yb - 22} ${(g.x0 + x1) / 2 - 20},${g.yb} ${(g.x0 + x1) / 2 + 16},${g.yb + 22}`} />
            <polygon points={`${x1 + R - 22},${gcy(g) - 16} ${x1 + R},${gcy(g) + 20} ${x1 + R + 22},${gcy(g) - 16}`} />
            <polygon points={`${g.x0 - R - 22},${gcy(g) + 16} ${g.x0 - R},${gcy(g) - 20} ${g.x0 - R + 22},${gcy(g) + 16}`} />
          </g>
        )}
      </Stage>
    </div>
  );
};

export const TDot: React.FC<{ g: G; u: number; color: string; letter?: string; hollow?: boolean; a?: number; b?: number; r?: number }> = ({ g, u, color, letter, hollow, a = -10, b, r = 28 }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b, 8);
  if (o < 0.003) return null;
  const [x, y] = trackPos(g, u);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stage>
        <circle cx={x} cy={y} r={r} fill={hollow ? 'rgba(255,255,255,0.7)' : color} stroke={hollow ? color : '#fff'} strokeWidth={hollow ? 6 : 5} strokeDasharray={hollow ? '10 7' : undefined} />
        {letter && <text x={x} y={y + 13} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={36} fill={hollow ? color : '#fff'}>{letter}</text>}
      </Stage>
    </div>
  );
};

export const RingAt: React.FC<{ x: number; y: number; start: number; kind: 'h' | 'c'; r?: number; label?: string; grey?: boolean; end?: number; hollow?: boolean }> = ({ x, y, start, kind, r = 36, label, grey, end, hollow }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (s <= 0.01 || o < 0.01) return null;
  const col = grey ? '#b4bac6' : kind === 'h' ? INK : AMB;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill={hollow ? 'none' : 'rgba(255,255,255,0.88)'} stroke={col} strokeWidth={9} strokeDasharray={grey ? '10 8' : undefined} />
      {label && <text y={label.length > 1 ? 14 : 16} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={INK}>{label}</text>}
    </g>
  );
};

export const Tick2: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={22} fill={OK} />
      <path d="M-10 1 L-3 9 L11 -8" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
