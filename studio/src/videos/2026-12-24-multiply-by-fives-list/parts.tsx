import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-multiply-by-fives-list';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Frame (scene-relative) of 1-based line n, a fraction t into it. */
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const NEVER = 1e9;

// ---- colours (one meaning each, whole video)
export const VIO = C.violet; // the pink-violet accent
export const GRN = C.primary; // primary green
export const AMB = C.amber; // amber
export const RED = C.red;
export const SUC = C.green;
export const tV = (s: string) => `{\\color{#7b61ff}${s}}`;
export const tG = (s: string) => `{\\color{#0cc281}${s}}`;
export const tA = (s: string) => `{\\color{#f59f0a}${s}}`;
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;
export const tS = (s: string) => `{\\color{#21c45d}${s}}`;
export const tM = (s: string) => `{\\color{#8a91a0}${s}}`;

/** One rounded tile with centred content. */
export const DTile: React.FC<{ x: number; y: number; w: number; h: number; o?: number; ring?: string; ringT?: number; ringEnd?: number; border?: string; dashed?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, o = 1, ring, ringT = 0, ringEnd, border = C.line, dashed, children }) => {
  const f = useCurrentFrame();
  if (o <= 0.001) return null;
  const rp = ring ? ease(f, ringT, 8) * (ringEnd === undefined ? 1 : 1 - ease(f, ringEnd, 8)) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, boxSizing: 'border-box', background: dashed ? 'transparent' : '#fff', border: `4px ${dashed ? 'dashed' : 'solid'} ${border}`, borderRadius: 16, boxShadow: dashed ? undefined : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {children}
      {ring && <div style={{ position: 'absolute', inset: -10, borderRadius: 24, border: `7px solid ${ring}`, opacity: rp }} />}
    </div>
  );
};

// ---- generic bits
export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; w?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, start, color, size = 48, solid, end, w, children, style }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 10) : win(f, start, end);
  if (o <= 0) return null;
  const inner = (
    <div style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, ...style }}>{children}</div>
  );
  if (w === undefined) return <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, display: 'flex', justifyContent: 'center' }}>{inner}</div>;
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export type Piece = { tex: string; t: number; end?: number; color?: string; box?: string };
/** A row of KaTeX pieces that fade in one by one (layout is fixed, so nothing jumps). `w` centres the row on x. */
export const Pieces: React.FC<{ x: number; y: number; pieces: Piece[]; size?: number; w?: number; gap?: number; end?: number }> = ({ x, y, pieces, size = 60, w, gap = 16, end }) => {
  const f = useCurrentFrame();
  const all = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (all <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: all }}>
      {pieces.map((p, i) => {
        const o = (p.end === undefined ? ease(f, p.t, 10) : win(f, p.t, p.end));
        const bp = p.box ? ease(f, p.t, 12) : 0;
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${p.box ? 1 + 0.07 * Math.sin(Math.min(1, Math.max(0, (f - p.t) / 24)) * Math.PI) : 1})`, border: p.box ? `5px solid ${p.box}` : undefined, background: p.box ? `${p.box}22` : undefined, borderRadius: 16, padding: p.box ? '0 14px' : undefined, boxShadow: p.box && bp > 0.5 ? `0 0 ${24 * bp}px ${p.box}66` : undefined }}>
            <Tex tex={p.tex} size={size} color={p.color} />
          </div>
        );
      })}
    </div>
  );
};

export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number }> = ({ x, y, tex, start, end, size = 60, color, w }) => (
  <Pieces x={x} y={y} w={w} size={size} pieces={[{ tex, t: start, end, color }]} />
);

export const Label: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 10) : win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

