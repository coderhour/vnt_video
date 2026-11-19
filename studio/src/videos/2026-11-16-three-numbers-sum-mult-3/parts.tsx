import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-16-three-numbers-sum-mult-3';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Frame (scene-relative) of 1-based line n, a fraction t into it. */
export const L = (scene: Scene, n: number, t = 0) => at(scene, n - 1, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const NEVER = 1e9;

// ---- colours (one meaning each, whole video): remainder 0 blue, 1 violet, 2 amber; green = answer / good; red = bad / trap
export const RC = [C.blue, C.violet, C.amber];
export const RED = C.red;
export const SUC = C.green;
export const tB = (s: string) => `{\\color{#3c83f6}${s}}`;
export const tV = (s: string) => `{\\color{#7b61ff}${s}}`;
export const tA = (s: string) => `{\\color{#f59f0a}${s}}`;
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;
export const tS = (s: string) => `{\\color{#21c45d}${s}}`;
export const tRem = (r: number, s: string) => [tB, tV, tA][r](s);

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

/** Straight arrow that draws from (x1,y1) to (x2,y2). */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; t: number; end?: number; sw?: number }> = ({ x1, y1, x2, y2, color, t, end, sw = 8 }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 16);
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (p <= 0 || o <= 0) return null;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hs = 26;
  const head = [[ex, ey], [ex - hs * Math.cos(ang - 0.45), ey - hs * Math.sin(ang - 0.45)], [ex - hs * Math.cos(ang + 0.45), ey - hs * Math.sin(ang + 0.45)]].map((q) => q.join(',')).join(' ');
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={sw} strokeLinecap="round" />
      {p > 0.85 && <polygon points={head} fill={color} />}
    </svg>
  );
};


// ---- the remainder board (Figure R): tiles 1..n, row state (y = rowY) or three remainder columns
export const TWD = 110;
export const THT = 90;
export const COLX = [220, 420, 620];
export const ROWYS = [260, 370, 480, 590];
export const HDRY = 160;
export const BADGEY = 690;
export const rowX = (k: number) => 150 + 130 * (k - 1);
const rowIdx = (k: number) => (k % 3 === 0 ? k / 3 - 1 : (k - (k % 3)) / 3);

export type Fx = {
  move?: number; // frame the tile slides from the row into its column
  ring?: { c: string; t: number; end?: number };
  pulse?: number; // soft one-off glow at this frame
  cross?: { t: number; end?: number };
  lift?: { t: number; end?: number; dy: number };
  dim?: number;
};

const Tile: React.FC<{ k: number; x: number; y: number; p: number; fx: Fx }> = ({ k, x, y, p, fx }) => {
  const f = useCurrentFrame();
  const col = RC[k % 3];
  const ring = fx.ring ? win(f, fx.ring.t, fx.ring.end) : 0;
  const pu = fx.pulse === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - fx.pulse) / 24)) * Math.PI);
  const cr = fx.cross ? win(f, fx.cross.t, fx.cross.end) : 0;
  const lift = fx.lift ? win(f, fx.lift.t, fx.lift.end) * fx.lift.dy : 0;
  const border = p > 0.5 ? col : C.muted;
  return (
    <div style={{ position: 'absolute', left: x, top: y + lift, width: TWD, height: THT, boxSizing: 'border-box', borderRadius: 14, background: p > 0.5 ? `${col}26` : '#fff', border: `5px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 800, color: C.ink, opacity: (fx.dim ?? 1) * (1 - 0.6 * cr), transform: `scale(${1 + 0.14 * pu})`, boxShadow: pu > 0 ? `0 0 ${26 * pu}px ${col}` : '0 3px 10px rgba(30,40,80,0.08)' }}>
      {k}
      {ring > 0 && <div style={{ position: 'absolute', inset: -12, borderRadius: 22, border: `7px solid ${fx.ring!.c}`, opacity: ring }} />}
      {cr > 0 && (
        <svg style={{ position: 'absolute', left: -6, top: -6, opacity: cr }} width={TWD} height={THT} viewBox={`0 0 ${TWD} ${THT}`}>
          <path d={`M 14 12 L ${TWD - 26} ${THT - 22} M ${TWD - 26} 12 L 14 ${THT - 22}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

export const Board: React.FC<{ n?: number; tx?: number; ty?: number; s?: number; rowY?: number; fx?: Record<number, Fx>; hdr?: number[]; hdrEnd?: number; badge?: number[]; badgeText?: string[]; badgeEnd?: number; o?: number; tiny?: boolean }> = ({
  n = 12, tx = 0, ty = 0, s = 1, rowY = 560, fx = {}, hdr, hdrEnd, badge, badgeText = ['×4', '×4', '×4'], badgeEnd, o = 1, tiny,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0', opacity: o, pointerEvents: 'none' }}>
      {hdr && [0, 1, 2].map((r) => {
        const e = ease(f, hdr[r], 10) * (hdrEnd === undefined ? 1 : 1 - ease(f, hdrEnd, 8));
        if (e <= 0) return null;
        return (
          <div key={r} style={{ position: 'absolute', left: COLX[r] + TWD / 2 - 100, top: HDRY, width: 200, display: 'flex', justifyContent: 'center', opacity: e, transform: `translateY(${(1 - e) * 14}px)` }}>
            <div style={{ whiteSpace: 'nowrap', background: `${RC[r]}26`, border: `4px solid ${RC[r]}`, color: C.ink, borderRadius: 999, padding: '2px 22px', fontSize: tiny ? 40 : 48, fontWeight: 900 }}>rem {r}</div>
          </div>
        );
      })}
      {Array.from({ length: n }, (_, i) => i + 1).map((k) => {
        const e = fx[k] ?? {};
        const p = e.move === undefined ? 0 : ease(f, e.move, 20);
        const x = rowX(k) + (COLX[k % 3] - rowX(k)) * p;
        const y = rowY + (ROWYS[rowIdx(k)] - rowY) * p;
        return <Tile key={k} k={k} x={x} y={y} p={p} fx={e} />;
      })}
      {badge && [0, 1, 2].map((r) => {
        const e = pop(f, badge[r], 30) * (badgeEnd === undefined ? 1 : 1 - ease(f, badgeEnd, 8));
        if (e <= 0.01) return null;
        return (
          <div key={r} style={{ position: 'absolute', left: COLX[r] + TWD / 2 - 70, top: BADGEY, width: 140, display: 'flex', justifyContent: 'center', transform: `scale(${e})` }}>
            <div style={{ background: RC[r], color: '#fff', borderRadius: 999, padding: '0 26px', fontSize: 54, fontWeight: 900 }}>{badgeText[r]}</div>
          </div>
        );
      })}
    </div>
  );
};

/** All tiles already in their columns (no animation). */
export const sorted = (n = 12): Record<number, Fx> => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, { move: -100 }]));

// ---- question card
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; o?: number; dim?: number }> = ({ x, y, w, size, hl = [], o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    How many ways can you choose <Hl on={hl[0] ?? NEVER}>3 different numbers</Hl> from <Hl on={hl[1] ?? NEVER}>1 to 12</Hl> so that their sum is a <Hl on={hl[2] ?? NEVER}>multiple of 3</Hl>? <Hl on={hl[3] ?? NEVER}>The order does not matter.</Hl>
  </div>
);

export const CHOICES = [12, 64, 73, 76, 88];
export type CMark = { c: 'red' | 'green' | 'ink'; a: number; b?: number };
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; marks?: Record<number, CMark>; show?: (i: number) => number; dim?: number; gap?: number }> = ({ x, y, size = 56, marks = {}, show = () => -30, dim = 1, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: dim }}>
      {CHOICES.map((c, i) => {
        const m = marks[i];
        const p = m ? (m.b === undefined ? ease(f, m.a, 8) : win(f, m.a, m.b)) : 0;
        const col = m ? (m.c === 'red' ? C.red : m.c === 'green' ? C.green : C.ink) : C.line;
        const on = p > 0.5;
        const bg = on ? (m!.c === 'green' ? C.green : m!.c === 'red' ? 'rgba(239,67,67,0.12)' : '#e9ecf7') : C.card;
        const white = on && m!.c === 'green';
        return (
          <div key={c} style={{ ...fadeUp(f, show(i), 10), transform: `scale(${1 + 0.06 * p})` }}>
            <div style={{ background: bg, border: `5px solid ${on ? col : C.line}`, borderRadius: 20, padding: '8px 24px', fontSize: size, fontWeight: 800, color: white ? '#fff' : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
              <span style={{ color: white ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          </div>
        );
      })}
    </div>
  );
};
void clamp;
