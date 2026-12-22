import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Lbl, win } from './parts';

export const GREEN = '#0cc281';
export const PURPLE = '#7b61ff';
export const AMBER = '#f5b800';
export const RED = C.red;
export const OKG = '#21c45d';
export const X1 = 1300; // job-done line
export const rowY = (k: number) => 220 + 110 * k;
export const x0 = (k: number) => 400 + 150 * k;
export const BH = 80;

/** Horizontal bracket with end ticks; `down` puts the ticks below the line. */
export const HBrace: React.FC<{ a: number; b: number; y: number; color?: string; start: number; end?: number; down?: boolean; w?: number }> = ({ a, b, y, color = C.ink, start, end, down = false, w = 7 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const t = down ? -14 : 14;
  const p = ease(f, start, 14);
  const bb = a + (b - a) * p;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={`M ${a} ${y + t} L ${a} ${y} L ${bb} ${y} L ${bb} ${y + t}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const VBrace: React.FC<{ x: number; a: number; b: number; color?: string; start: number; end?: number }> = ({ x, a, b, color = C.ink, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={`M ${x + 16} ${a} L ${x} ${a} L ${x} ${b} L ${x + 16} ${b}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const JobLine: React.FC<{ y1?: number; y2?: number; start?: number; pulse?: number; label?: boolean; labelStart?: number }> = ({ y1 = 170, y2 = 770, start = -999, pulse, label = true, labelStart }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const p = pulse === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - pulse) / 40)) * Math.PI);
  if (o <= 0) return null;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        {p > 0 && <line x1={X1} y1={y1} x2={X1} y2={y2} stroke={AMBER} strokeWidth={26 * p} opacity={0.5} strokeLinecap="round" />}
        <line x1={X1} y1={y1} x2={X1} y2={y2} stroke={C.ink} strokeWidth={6 + 4 * p} strokeDasharray="16 12" />
      </svg>
      {label && <Lbl x={X1 + 10} y={y1 - 62} w={260} align="right" size={40} color={C.muted} start={labelStart ?? start}>job done</Lbl>}
    </>
  );
};

/** The staircase: five green bars right-aligned at the job-done line. grow[k] in 0..1 draws bar k from its left end. */
export const Stair: React.FC<{ grow?: number[]; o?: number; color?: string; dots?: boolean; hi?: number[]; glow?: number; dim?: number }> = ({ grow = [1, 1, 1, 1, 1], o = 1, color = GREEN, dots = true, hi = [], glow = 0, dim = 0 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
    {[0, 1, 2, 3, 4].map((k) => {
      const len = X1 - x0(k);
      const g = grow[k] ?? 1;
      if (g <= 0) return null;
      return (
        <g key={k} opacity={1 - dim}>
          <rect x={x0(k)} y={rowY(k)} width={len * g} height={BH} rx={14} fill={color} />
          {hi.includes(k) && <rect x={x0(k) - 6} y={rowY(k) - 6} width={len * g + 12} height={BH + 12} rx={18} fill="none" stroke={AMBER} strokeWidth={8} />}
          {dots && <circle cx={x0(k)} cy={rowY(k) + BH / 2} r={20} fill="#fff" stroke={C.ink} strokeWidth={6} />}
          {glow > 0 && g >= 1 && <circle cx={X1} cy={rowY(k) + BH / 2} r={26 * glow} fill={AMBER} opacity={0.55 * glow} />}
        </g>
      );
    })}
  </svg>
);

/** Small bars icon (no numbers): bars right-aligned at xr, lengths len0 - k*step. */
export const MiniStair: React.FC<{ xr: number; y: number; len0: number; step: number; n?: number; h?: number; gap?: number; color?: string; start: number }> = ({ xr, y, len0, step, n = 5, h = 40, gap = 20, color = GREEN, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <line x1={xr} y1={y - 24} x2={xr} y2={y + n * (h + gap)} stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" />
      {Array.from({ length: n }, (_, k) => {
        const len = len0 - k * step;
        return len > 0 ? <rect key={k} x={xr - len} y={y + k * (h + gap)} width={len} height={h} rx={10} fill={color} /> : null;
      })}
    </svg>
  );
};
