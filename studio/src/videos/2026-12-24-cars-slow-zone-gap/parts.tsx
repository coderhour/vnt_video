import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';

export const GREEN = '#0cc281';
export const PURPLE = '#7b61ff';
export const BLUE3 = '#3c83f6';
export const AMBER = '#f59f0a';
export const RED = '#ef4343';
export const OKC = '#21c45d';
export const GROUND = 604;

/** piecewise-linear value over frames: pts = [[frame, value], ...] */
export const track = (f: number, pts: [number, number][]) =>
  interpolate(f, pts.map((p) => p[0]), pts.map((p) => p[1]), clamp);

const vis = (f: number, start: number, end?: number) => ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);

/** Full-stage SVG layer. */
export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <line x1={0} x2={1920} y1={GROUND} y2={GROUND} stroke="#cbd5e1" strokeWidth={6} />
    {children}
  </svg>
);

/** The zone: tinted road from x0 to the right edge, dashed line at x0. */
export const Zone: React.FC<{ x0?: number; tint?: string; start?: number; hot?: number }> = ({ x0 = 1000, tint = AMBER, start = -30, hot }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  const glow = hot === undefined ? 0 : Math.max(0, 1 - Math.abs(f - hot) / 25);
  return (
    <g opacity={o}>
      <rect x={x0} y={450} width={1880 - x0} height={GROUND - 450} fill={tint} opacity={0.14} />
      <line x1={x0} x2={x0} y1={430} y2={GROUND + 40} stroke={tint} strokeWidth={6 + glow * 8} strokeDasharray="16 12" />
    </g>
  );
};

/** A car; `front` is the x of its front, which carries the flag. */
export const Car: React.FC<{ front: number; color: string; start?: number; end?: number; brake?: boolean; flag?: boolean; small?: boolean }> = ({ front, color, start = -30, end, brake, flag = true, small }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  const L = small ? 70 : 90;
  const r = small ? 8 : 11;
  return (
    <g opacity={o}>
      <rect x={front - L} y={GROUND - 58} width={L} height={42} rx={14} fill={color} />
      <rect x={front - L * 0.72} y={GROUND - 74} width={L * 0.5} height={22} rx={8} fill={color} />
      <rect x={front - L * 0.66} y={GROUND - 70} width={L * 0.38} height={15} rx={5} fill="#fff" opacity={0.75} />
      <circle cx={front - L * 0.75} cy={GROUND - 14} r={r} fill="#334155" />
      <circle cx={front - L * 0.22} cy={GROUND - 14} r={r} fill="#334155" />
      {brake && (
        <>
          <circle cx={front - L} cy={GROUND - 40} r={16} fill={RED} opacity={0.35} />
          <circle cx={front - L + 3} cy={GROUND - 40} r={8} fill={RED} />
        </>
      )}
      {flag && (
        <>
          <line x1={front - 2} x2={front - 2} y1={GROUND - 140} y2={GROUND - 58} stroke="#334155" strokeWidth={5} />
          <path d={`M ${front - 2} ${GROUND - 140} L ${front + 34} ${GROUND - 122} L ${front - 2} ${GROUND - 104} Z`} fill={color} stroke="#334155" strokeWidth={3} />
        </>
      )}
    </g>
  );
};

/** A dimension bracket with a label under it. `fade` makes the left end dissolve (an unknown span). */
export const Bracket: React.FC<{ x1: number; x2: number; y?: number; label: string; color?: string; start: number; end?: number; size?: number; fade?: boolean; dy?: number }> = ({ x1, x2, y = 636, label, color = C.ink, start, end, size = 50, fade, dy = 66 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  const w = (x2 - x1) * ease(f, start, 14);
  const id = `g${Math.round(x1)}${Math.round(x2)}${label.length}${start}`;
  return (
    <g opacity={o}>
      {fade && (
        <defs>
          <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} x2={x2} y1={y} y2={y}>
            <stop offset="0" stopColor={color} stopOpacity={0} />
            <stop offset="0.7" stopColor={color} stopOpacity={1} />
          </linearGradient>
        </defs>
      )}
      <line x1={x1} x2={x1 + w} y1={y} y2={y} stroke={fade ? `url(#${id})` : color} strokeWidth={8} strokeLinecap="round" />
      {!fade && <line x1={x1} x2={x1} y1={y - 16} y2={y + 16} stroke={color} strokeWidth={8} strokeLinecap="round" />}
      <line x1={x1 + w} x2={x1 + w} y1={y - 16} y2={y + 16} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <text x={(x1 + x2) / 2} y={y + dy} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color}>{label}</text>
    </g>
  );
};

/** Right-pointing speed arrow with its label above a car. */
export const Speed: React.FC<{ x: number; y?: number; label: string; color?: string; start: number; end?: number }> = ({ x, y = 400, label, color = C.ink, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  return (
    <g opacity={o}>
      <text x={x} y={y - 18} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={color}>{label}</text>
      <line x1={x - 70} x2={x + 56} y1={y + 8} y2={y + 8} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <path d={`M ${x + 40} ${y - 10} L ${x + 72} ${y + 8} L ${x + 40} ${y + 26} Z`} fill={color} />
    </g>
  );
};

/** Name tag above a flag. */
export const NameTag: React.FC<{ x: number; y?: number; label: string; color: string; start: number; end?: number }> = ({ x, y = 372, label, color, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  return (
    <g opacity={o}>
      <rect x={x - 90} y={y - 46} width={180} height={64} rx={32} fill={color} />
      <text x={x} y={y} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={44} fill="#fff">{label}</text>
    </g>
  );
};

/** "No passing" sign: two cars with a red slash. */
export const NoPass: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0.001) return null;
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <circle r={74} fill="#fff" stroke={RED} strokeWidth={14} />
      <rect x={-46} y={-8} width={40} height={24} rx={8} fill={PURPLE} />
      <rect x={6} y={-8} width={40} height={24} rx={8} fill={GREEN} />
      <path d="M -46 36 Q 0 -38 46 36" stroke="#334155" strokeWidth={7} fill="none" strokeLinecap="round" />
      <line x1={-52} y1={-52} x2={52} y2={52} stroke={RED} strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};
