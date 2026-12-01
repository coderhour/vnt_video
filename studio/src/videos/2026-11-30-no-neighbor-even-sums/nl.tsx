import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ERR, GRN, VIO } from './parts';

// Number-line pieces: tiles, gap braces, shift arrows.

export type St = 'plain' | 'pick' | 'mid' | 'grey' | 'glow' | 'odd' | 'even';
export const PITCH = 108;
export const X1 = 140; // centre of tile 1 in the full-width lines
export const cx = (i: number, pitch = PITCH, x0 = X1) => x0 + (i - 1) * pitch;

export const Tile: React.FC<{ n: number | string; x: number; y: number; size?: number; st?: St; o?: number; s?: number }> = ({ n, x, y, size = 96, st = 'plain', o = 1, s = 1 }) => {
  if (o < 0.01) return null;
  const solid = st === 'pick';
  const bg = st === 'odd' ? 'rgba(123,97,255,0.16)' : st === 'even' ? 'rgba(245,165,36,0.22)' : solid ? GRN : st === 'mid' ? C.violetSoft : st === 'grey' ? 'rgba(239,67,67,0.13)' : st === 'glow' ? C.primarySoft : '#fff';
  const bd = st === 'odd' ? VIO : st === 'even' ? '#f5a524' : solid ? 'transparent' : st === 'mid' ? VIO : st === 'grey' ? 'rgba(239,67,67,0.45)' : st === 'glow' ? GRN : '#c4cad6';
  const col = solid ? '#fff' : st === 'mid' ? VIO : st === 'grey' ? C.muted : C.ink;
  return (
    <div
      style={{
        position: 'absolute', left: x - size / 2, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2,
        background: bg, border: `${st === 'mid' || st === 'glow' ? 7 : 4}px solid ${bd}`, color: col, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: size * 0.58, fontWeight: 900, lineHeight: 1, opacity: o, transform: `scale(${s}) translateY(${(1 - o) * 14}px)`,
        boxShadow: solid ? '0 6px 16px rgba(12,194,129,0.28)' : '0 3px 10px rgba(30,40,80,0.08)',
      }}
    >
      {n}
    </div>
  );
};

/** A row of tiles 1…n, left-aligned at centre `x0`. `st(i, f)` gives each tile's state, `appear(i)` the frame it fades in. */
export const NLine: React.FC<{ n: number; y: number; size?: number; pitch?: number; x0?: number; st?: (i: number, f: number) => St; appear?: (i: number) => number; end?: number; o?: number }> = ({
  n, y, size = 96, pitch = PITCH, x0 = X1, st, appear, end, o = 1,
}) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (out < 0.01 || o < 0.01) return null;
  return (
    <>
      {Array.from({ length: n }, (_, k) => k + 1).map((i) => (
        <Tile key={i} n={i} x={cx(i, pitch, x0)} y={y} size={size} st={st ? st(i, f) : 'plain'} o={(appear ? ease(f, appear(i), 10) : 1) * out * o} />
      ))}
    </>
  );
};

/** Which of `sets` is showing at frame f (the one with the latest start time <= f). */
export const inSet = (sets: number[][], times: number[], i: number, f: number): St => {
  let k = -1;
  for (let j = 0; j < times.length; j++) if (f >= times[j]) k = j;
  return k >= 0 && sets[k].includes(i) ? 'pick' : 'plain';
};

/** Bracket from x1 to x2 at height y with a label (above: tick hangs down; below: tick points up). */
export const Brace: React.FC<{ x1: number; x2: number; y: number; label: React.ReactNode; color?: string; start: number; end?: number; below?: boolean; size?: number; labelDy?: number }> = ({
  x1, x2, y, label, color = VIO, start, end, below, size = 52, labelDy = 0,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  const t = below ? -14 : 14;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <path d={`M ${x1} ${y + t} V ${y} H ${x2} V ${y + t}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 150, width: 300, top: (below ? y + 8 : y - size - 14) + labelDy, textAlign: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: o }}>{label}</div>
    </>
  );
};

/** Straight arrow with a head at (x2, y2); `label` sits at (lx, ly) (its centre). */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; start: number; end?: number; label?: React.ReactNode; lx?: number; ly?: number; size?: number }> = ({
  x1, y1, x2, y2, color = VIO, start, end, label, lx, ly, size = 48,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  const p = ease(f, start, 18);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hl = 26;
  const head = [[ex, ey], [ex - hl * Math.cos(a - 0.5), ey - hl * Math.sin(a - 0.5)], [ex - hl * Math.cos(a + 0.5), ey - hl * Math.sin(a + 0.5)]];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={8} strokeLinecap="round" />
        <polygon points={head.map((q) => q.join(',')).join(' ')} fill={color} />
      </svg>
      {label !== undefined && lx !== undefined && ly !== undefined && (
        <div style={{ position: 'absolute', left: lx - 100, width: 200, top: ly - size / 2 - 4, textAlign: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: o }}>{label}</div>
      )}
    </>
  );
};

/** Dashed empty slot with a word on it; `fill` = frame it turns solid violet. */
export const WordSlot: React.FC<{ x: number; y: number; w?: number; text: string; start: number; fill?: number; end?: number }> = ({ x, y, w = 220, text, start, fill, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const p = fill === undefined ? 0 : ease(f, fill, 8);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 70, boxSizing: 'border-box', borderRadius: 20, border: `4px ${p > 0.5 ? 'solid' : 'dashed'} ${p > 0.5 ? VIO : C.muted}`, background: p > 0.5 ? VIO : 'transparent', color: p > 0.5 ? '#fff' : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, opacity: o }}>
      {text}
    </div>
  );
};

export const RedX: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 54 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ERR} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

export const Num: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 56, color }) => <Tex tex={tex} size={size} color={color} />;
