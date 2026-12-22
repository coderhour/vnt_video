import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-21-four-cards-sum-by-four';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Frame (scene-relative) of 0-based line i, a fraction t into it. */
export const T = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const NEVER = 1e9;

// remainder colours (one meaning each, whole video): R0 green, R1 purple, R2 orange, R3 blue. Red = traps only.
export const RC = ['#0cc281', '#7b61ff', '#f59e0b', '#3b82f6'];
export const RED = C.red;
export const cx = (r: number, s: string | number) => `{\\color{${RC[r]}}${s}}`;
export const tRed = (s: string) => `{\\color{#ef4343}${s}}`;
export const tGreen = (s: string) => `{\\color{#21c45d}${s}}`;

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

export const MarkSvg: React.FC<{ ok: boolean; size: number }> = ({ ok, size }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ display: 'block' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? C.green : C.red} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <MarkSvg ok={ok} size={size} />
    </div>
  );
};

export type Piece = { tex?: string; node?: React.ReactNode; t: number; end?: number; color?: string; box?: string };
/** A row of KaTeX pieces that fade in one by one (layout is fixed, so nothing jumps). `w` centres the row on x. */
export const Pieces: React.FC<{ x: number; y: number; pieces: Piece[]; size?: number; w?: number; gap?: number; end?: number }> = ({ x, y, pieces, size = 60, w, gap = 16, end }) => {
  const f = useCurrentFrame();
  const all = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (all <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: all }}>
      {pieces.map((p, i) => {
        const o = p.end === undefined ? ease(f, p.t, 10) : win(f, p.t, p.end);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px)`, border: p.box ? `5px solid ${p.box}` : undefined, background: p.box ? `${p.box}22` : undefined, borderRadius: 16, padding: p.box ? '0 14px' : undefined }}>
            {p.node ?? <Tex tex={p.tex ?? ''} size={size} color={p.color} />}
          </div>
        );
      })}
    </div>
  );
};

export const Label: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 10) : win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

// ---- number cards
export type Fx = {
  ring?: { c: string; t: number; end?: number };
  lift?: { t: number; end?: number; dy: number };
  pulse?: number;
  dim?: number;
  colorAt?: number; // frame from which the card shows its remainder colour
  badge?: { t: number; end?: number };
  glow?: { t: number; end?: number };
};

export const Card: React.FC<{ k: number; x: number; y: number; w: number; h: number; fs: number; fx?: Fx; o?: number }> = ({ k, x, y, w, h, fs, fx = {}, o = 1 }) => {
  const f = useCurrentFrame();
  const col = RC[k % 4];
  const colored = fx.colorAt !== undefined && f >= fx.colorAt;
  const ring = fx.ring ? win(f, fx.ring.t, fx.ring.end) : 0;
  const lift = fx.lift ? win(f, fx.lift.t, fx.lift.end) * fx.lift.dy : 0;
  const pu = fx.pulse === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - fx.pulse) / 24)) * Math.PI);
  const gl = fx.glow ? win(f, fx.glow.t, fx.glow.end) : 0;
  const bd = fx.badge ? win(f, fx.badge.t, fx.badge.end) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y + lift, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.min(22, h / 5), background: colored ? `${col}26` : '#fff', border: `${Math.max(4, h / 24)}px solid ${colored ? col : C.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 800, color: C.ink, opacity: (fx.dim ?? 1) * o, transform: `scale(${1 + 0.12 * pu + 0.05 * gl})`, boxShadow: pu > 0 || gl > 0 ? `0 0 ${26 * Math.max(pu, gl)}px ${colored ? col : C.ink}` : '0 3px 10px rgba(30,40,80,0.08)' }}>
        {k}
        {ring > 0 && <div style={{ position: 'absolute', inset: -12, borderRadius: Math.min(30, h / 4 + 8), border: `7px solid ${fx.ring!.c}`, opacity: ring }} />}
      </div>
      {bd > 0 && (
        <div style={{ position: 'absolute', left: x + w / 2 - 28, top: y + h + 10, width: 56, height: 56, borderRadius: 28, background: col, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: bd, transform: `scale(${0.6 + 0.4 * bd})` }}>{k % 4}</div>
      )}
    </>
  );
};

export const slotOf = (k: number) => (k % 4 === 0 ? k / 4 - 1 : Math.floor(k / 4));
export const rowX = (k: number, w = 130, gap = 14, n = 12) => (1920 - (n * w + (n - 1) * gap)) / 2 + (k - 1) * (w + gap);
export const BOARD = { x0: 400, dx: 170, w: 140 };
export const boardPos = (k: number, top = 200, pitch = 130) => ({ x: BOARD.x0 + BOARD.dx * slotOf(k), y: top + pitch * (k % 4) });

/** Row labels "rem r" at the left of the board. */
export const RowLabels: React.FC<{ start: number[]; top?: number; pitch?: number; h?: number; size?: number; end?: number }> = ({ start, top = 200, pitch = 130, h = 100, size = 46, end }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2, 3].map((r) => {
        const e = ease(f, start[r], 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
        if (e <= 0) return null;
        return (
          <div key={r} style={{ position: 'absolute', left: 120, top: top + pitch * r + (h - 66) / 2, width: 230, height: 66, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: e, transform: `translateX(${(1 - e) * -20}px)`, background: `${RC[r]}26`, border: `4px solid ${RC[r]}`, borderRadius: 999, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>rem {r}</div>
        );
      })}
    </>
  );
};

/** A remainder pattern: four small circles with the remainder digit inside. */
export const Pat: React.FC<{ d: string; x: number; y: number; s?: number; o?: number; bg?: boolean; sc?: number }> = ({ d, x, y, s = 56, o = 1, bg, sc = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, opacity: o, padding: bg ? 8 : 0, margin: bg ? -8 : 0, background: bg ? C.primarySoft : undefined, borderRadius: 999, transform: `scale(${sc})`, transformOrigin: '0 50%' }}>
    {d.split('').map((ch, i) => (
      <div key={i} style={{ width: s, height: s, borderRadius: s / 2, background: RC[+ch], color: '#fff', fontSize: s * 0.64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ch}</div>
    ))}
  </div>
);
export const patW = (s = 56) => 4 * s + 3 * 8;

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
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; max?: number; hl?: number[]; o?: number }> = ({ x, y, w, size, max = 12, hl = [], o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    How many <Hl on={hl[0] ?? NEVER}>4-element subsets</Hl> of <Hl on={hl[1] ?? NEVER}><Tex tex={max === 12 ? '\\{1,2,3,\\ldots,12\\}' : '\\{1,2,\\ldots,8\\}'} size={size} /></Hl> have a <Hl on={hl[2] ?? NEVER}>sum that is a multiple of 4</Hl>?
  </div>
);

export const CHOICES = [108, 117, 124, 126, 135];
export type CMark = { c: 'red' | 'green' | 'ink'; a: number; b?: number };
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; marks?: Record<number, CMark>; show?: (i: number) => number; gap?: number; w?: number }> = ({ x, y, size = 56, marks = {}, show = () => -30, gap = 22, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, justifyContent: w ? 'center' : undefined, display: 'flex', gap }}>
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

/** The six winning patterns, in the order used from `patterns` L6 on. */
export const SIX = ['0013', '0112', '0233', '1223', '0022', '1133'];
export const COLY = (i: number) => 200 + 86 * i;
export const COLX = 980;

/** The one strong motion beat: the answer pops in (box + confetti) and a chime plays at `chime`. */
export const BigReveal: React.FC<{ x: number; y: number; w: number; h: number; value: string; start: number; chime: number; seed: number; fs?: number }> = ({ x, y, w, h, value, start, chime, seed, fs = 200 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 40, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
      )}
      <Confetti x={x + w / 2} y={y + h / 2} start={start} seed={seed} />
    </>
  );
};
