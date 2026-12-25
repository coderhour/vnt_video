import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Chip, FB, GRN, MUTED, VIO, bump } from './kit';

// Plan geometry (time tiles: every hour is the same width, whoever works)
export const X0 = 330;
export const TW = 104;
export const TH = 84;
export const Y1 = 170;
export const Y2 = 340;
export const INK = C.ink;

export type TS = { x: number; y: number; w: number; h: number; c: string; s: number; e?: number; lift?: [number, number]; ghost?: boolean; glow?: number; text?: string; size?: number };

export const Tile: React.FC<TS> = ({ x, y, w, h, c, s, e, lift, ghost, glow, text, size = 44 }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 8) * (e !== undefined ? fadeTo(f, e, 0, 10) : 1);
  if (o <= 0.001) return null;
  const dy = lift ? -ease(f, lift[0], 12) * lift[1] : 0;
  const g = glow !== undefined ? bump(f, glow) : 0;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y + dy, width: w, height: h, boxSizing: 'border-box', opacity: o,
        transform: `scale(${Math.max(0, pop(f, s)) * (1 + 0.07 * g)})`,
        background: ghost ? 'transparent' : c,
        border: ghost ? `5px dashed ${c}` : '3px solid #fff',
        borderRadius: 14, boxShadow: ghost ? 'none' : '0 4px 14px rgba(30,40,80,0.12)',
        color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};
export const Tiles: React.FC<{ specs: TS[] }> = ({ specs }) => (
  <>
    {specs.map((t, i) => (
      <Tile key={i} {...t} />
    ))}
  </>
);

/** A plan row: nA tiles of colour cA, then nB of cB, all the same width. */
export const plan = (x: number, y: number, tw: number, nA: number, nB: number, s: number, per = 2, cA = GRN, cB = VIO, th = TH): TS[] => [
  ...Array.from({ length: nA }, (_, i) => ({ x: x + i * tw, y, w: tw, h: th, c: cA, s: s + i * per })),
  ...Array.from({ length: nB }, (_, j) => ({ x: x + (nA + j) * tw, y, w: tw, h: th, c: cB, s: s + (nA + j) * per })),
];

/** Bracket under (or over) a span with a label; x = centre. */
export const Brace: React.FC<{ x: number; y: number; w: number; text: string; color: string; start: number; end?: number; size?: number }> = ({ x, y, w, text, color, start, end, size = 48 }) => (
  <FB x={x} y={y} start={start} end={end} w={w} align="center">
    <svg width={w} height={18} viewBox={`0 0 ${w} 18`} style={{ display: 'block' }}>
      <path d={`M3 0 V13 H${w - 3} V0`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div style={{ fontSize: size, fontWeight: 900, color, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.1 }}>{text}</div>
  </FB>
);

/** "Plan N" label left of a row, plus an optional "job done" tick at the row end. */
export const RowLabel: React.FC<{ y: number; text: string; start: number; end?: number }> = ({ y, text, start, end }) => (
  <FB x={60} y={y + 16} start={start} end={end}>
    <span style={{ fontSize: 40, fontWeight: 800, color: MUTED }}>{text}</span>
  </FB>
);

export const Choices: React.FC<{ x: number; y: number; start: number; end?: number; okAt?: number; step?: number }> = ({ x, y, start, end, okAt, step = 12 }) => {
  const vals = [['A', '4'], ['B', '6'], ['C', '7'], ['D', '9'], ['E', '12']];
  return (
    <>
      {vals.map(([l, v], i) => (
        <Chip key={l} x={x + i * 200} y={y} start={start + i * step} end={end} color={C.ink} size={48}>
          {l} · {v}
        </Chip>
      ))}
      {okAt !== undefined && (
        <Chip x={x} y={y} start={okAt} end={end} color={C.green} solid size={48}>
          A · 4
        </Chip>
      )}
    </>
  );
};
