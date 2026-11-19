import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-15-multiples-2-or-3';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Frame (scene-relative) of 1-based line n, a fraction t into it. */
export const L = (scene: Scene, n: number, t = 0) => at(scene, n - 1, t);
export const F = (f: number, a: number, d = 10) => ease(f, a, d);
/** Fade in at a, out at b. */
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const NEVER = 1e9;

// ---- colours (one meaning each, whole video)
export const BLU = C.blue; // multiple of 2
export const VIO = C.violet; // multiple of 3
export const AMB = C.amber; // multiple of 5 (variant)
export const CNT = C.primary; // counts / tallies
export const tB = (s: string) => `{\\color{#3c83f6}${s}}`;
export const tV = (s: string) => `{\\color{#7b61ff}${s}}`;
export const tA = (s: string) => `{\\color{#f59f0a}${s}}`;
export const tG = (s: string) => `{\\color{#0cc281}${s}}`; // count
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;
export const tS = (s: string) => `{\\color{#21c45d}${s}}`; // success

export const Abs: React.FC<{ x: number; y: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, ...style }}>{children}</div>
);

// ---- tiles
export type Kind = 'plain' | 'two' | 'three' | 'six' | 'five' | 'ten' | 'skip' | 'ph';
const TINT: Record<string, [string, string]> = {
  two: [BLU, 'rgba(60,131,246,0.20)'],
  three: [VIO, 'rgba(123,97,255,0.18)'],
  five: [AMB, 'rgba(245,159,10,0.22)'],
  skip: [C.muted, '#ffffff'],
  plain: [C.line, '#ffffff'],
};
const SPLIT: Record<string, [string, string]> = { six: [BLU, VIO], ten: [BLU, AMB] };
const TINT_SOFT: Record<string, [string, string]> = {
  six: ['rgba(60,131,246,0.22)', 'rgba(123,97,255,0.22)'],
  ten: ['rgba(60,131,246,0.22)', 'rgba(245,159,10,0.26)'],
};

/** kind of n in the multiples-of-2-or-3 world. */
export const k23 = (n: number): Kind => (n % 6 === 0 ? 'six' : n % 2 === 0 ? 'two' : n % 3 === 0 ? 'three' : 'skip');
/** kind of n in the multiples-of-2-or-5 world. */
export const k25 = (n: number): Kind => (n % 10 === 0 ? 'ten' : n % 2 === 0 ? 'two' : n % 5 === 0 ? 'five' : 'skip');

const TileFace: React.FC<{ kind: Kind; w: number; h: number }> = ({ kind, w, h }) => {
  if (kind === 'six' || kind === 'ten') {
    const [a, b] = SPLIT[kind];
    const [sa, sb] = TINT_SOFT[kind];
    return (
      <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: `linear-gradient(135deg, ${a} 50%, ${b} 50%)` }}>
        <div style={{ position: 'absolute', inset: 4, borderRadius: 10, background: `linear-gradient(135deg, ${sa} 50%, ${sb} 50%), #fff` }} />
      </div>
    );
  }
  if (kind === 'ph') {
    return <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: `4px dashed ${C.muted}`, opacity: 0.45, boxSizing: 'border-box' }} />;
  }
  const [bd, bg] = TINT[kind];
  void w; void h;
  return <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: `4px solid ${bd}`, background: bg, boxSizing: 'border-box' }} />;
};

/** One number tile. It pops in at `t0`; if `kind` differs from plain it tints at `tc` (default: with the pop). */
export const Tile: React.FC<{
  n?: number | string; x: number; y: number; w?: number; h?: number; fs?: number; kind: Kind; t0?: number; tc?: number;
  ring?: string; glow?: string; dy?: number; o?: number; ringT?: number; label?: string; labelColor?: string;
}> = ({ n, x, y, w = 104, h = 80, fs, kind, t0 = 0, tc, ring, glow, dy = 0, o = 1, ringT = 0, label, labelColor = C.muted }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = t0 <= 0 && f >= 0 ? 1 : pop(f, t0, fps);
  if (s <= 0.001 || o <= 0) return null;
  const tcv = tc ?? t0;
  const p = kind === 'plain' || kind === 'ph' ? 1 : tcv <= 0 ? 1 : ease(f, tcv, 10);
  const size = fs ?? (String(n ?? '').length >= 3 ? 48 : 52);
  const base: Kind = kind === 'ph' ? 'ph' : 'plain';
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, width: w, height: h, transform: `scale(${s})`, opacity: o, boxShadow: glow ? `0 0 0 6px ${glow}, 0 0 28px 8px ${glow}` : undefined, borderRadius: 14 }}>
      <TileFace kind={base} w={w} h={h} />
      {kind !== 'plain' && kind !== 'ph' && <div style={{ position: 'absolute', inset: 0, opacity: p }}><TileFace kind={kind} w={w} h={h} /></div>}
      {n !== undefined && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800, color: kind === 'skip' && p > 0.5 ? C.muted : C.ink }}>{n}</div>
      )}
      {ring && <div style={{ position: 'absolute', inset: -9, borderRadius: 22, border: `7px solid ${ring}`, opacity: ringT <= 0 ? 1 : ease(f, ringT, 8) }} />}
      {label && <div style={{ position: 'absolute', left: -20, right: -20, top: h + 6, textAlign: 'center', fontSize: 48, fontWeight: 800, color: labelColor, opacity: 1 }}>{label}</div>}
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, start, color, size = 48, solid, end, children, style }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 10) : win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, ...style }}>{children}</div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** KaTeX row that fades up at `start` (and out at `end`). */
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 56, color }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 12) : win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Label: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 10) : win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

// ---- question card
const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = 'rgba(138,145,160,0.25)', children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>
      {children}
    </span>
  );
};
export const B2 = () => <span style={{ color: BLU, fontWeight: 900 }}>2</span>;
export const B3 = () => <span style={{ color: VIO, fontWeight: 900 }}>3</span>;
export const B5 = () => <span style={{ color: AMB, fontWeight: 900 }}>5</span>;

export type Marks = { from?: number; mult?: number; exactly?: number; largest?: number };
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: Marks; dim?: number }> = ({ x, y, w, size, marks = {}, dim = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: dim }}>
    Look at the whole numbers <Hl on={marks.from ?? NEVER}>from 1 up to N</Hl>. <Hl on={marks.exactly ?? NEVER} color="rgba(12,194,129,0.22)">Exactly 100</Hl> of them are{' '}
    <Hl on={marks.mult ?? NEVER}>multiples of <B2 /> or <B3 /></Hl>. What is the <Hl on={marks.largest ?? NEVER} color="rgba(245,159,10,0.30)">largest possible value of N</Hl>?
  </div>
);

export type ChipState = { lit?: number; red?: number; green?: number; tag?: string; tagT?: number };
export const CHOICES = [148, 149, 150, 151, 152];
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; state?: (i: number) => ChipState; show?: (i: number) => number; dim?: number; gap?: number }> = ({ x, y, size = 48, state = (): ChipState => ({}), show = (): number => 0, dim = 1, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: dim }}>
      {CHOICES.map((c, i) => {
        const s = state(i);
        const lit = s.lit === undefined ? 0 : ease(f, s.lit, 8);
        const red = s.red === undefined ? 0 : ease(f, s.red, 8);
        const grn = s.green === undefined ? 0 : ease(f, s.green, 8);
        const bd = grn > 0.5 ? C.green : red > 0.5 ? C.red : lit > 0.5 ? C.ink : C.line;
        const bg = grn > 0.5 ? C.green : red > 0.5 ? 'rgba(239,67,67,0.12)' : lit > 0.5 ? '#e9ecf7' : C.card;
        return (
          <div key={c} style={{ position: 'relative', ...fadeUp(f, show(i), 10), transform: `scale(${1 + 0.06 * Math.max(lit, red, grn)})` }}>
            {s.tag && s.tagT !== undefined && <div style={{ position: 'absolute', left: -20, right: -20, top: -size * 1.15, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.red, opacity: ease(f, s.tagT, 8) }}>{s.tag}</div>}
            <div style={{ background: bg, border: `5px solid ${bd}`, borderRadius: 20, padding: '8px 24px', fontSize: size, fontWeight: 800, color: grn > 0.5 ? '#fff' : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
              <span style={{ color: grn > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---- count badge
export const Badge: React.FC<{ x: number; y: number; text: string; color?: string; start: number; wobble?: number; size?: number; end?: number }> = ({ x, y, text, color = CNT, start, wobble, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  const o = end === undefined ? 1 : 1 - ease(f, end, 6);
  if (s <= 0.01 || o <= 0) return null;
  const wob = wobble === undefined ? 0 : Math.sin((f - wobble) * 0.9) * 7 * Math.max(0, 1 - (f - wobble) / 24) * (f >= wobble ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${s}) rotate(${wob}deg)`, transformOrigin: 'left center', whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${color}`, color, borderRadius: 24, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>{text}</div>
  );
};

export const Dots3: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 10) : win(f, start, end);
  return <div style={{ position: 'absolute', left: x - 40, top: y, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: o, lineHeight: 1 }}>⋮</div>;
};
