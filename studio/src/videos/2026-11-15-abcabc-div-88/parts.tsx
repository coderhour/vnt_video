import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-15-abcabc-div-88';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Frame (scene-relative) of 1-based line n, a fraction t into it. */
export const L = (scene: Scene, n: number, t = 0) => at(scene, n - 1, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const NEVER = 1e9;

// ---- colours (one meaning each, whole video)
export const VIO = C.violet; // the block abc
export const GRN = C.primary; // factor 11 / "free" from 1001
export const AMB = C.amber; // what abc must supply (8, or 4 in the variant)
export const RED = C.red;
export const SUC = C.green;
export const tV = (s: string) => `{\\color{#7b61ff}${s}}`;
export const tG = (s: string) => `{\\color{#0cc281}${s}}`;
export const tA = (s: string) => `{\\color{#f59f0a}${s}}`;
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;
export const tS = (s: string) => `{\\color{#21c45d}${s}}`;
export const tM = (s: string) => `{\\color{#8a91a0}${s}}`;

// ---- the digit strip (Figure A)
export const TW = 120;
export const TH = 150;
export const STEP = 136;
const LET = ['a', 'b', 'c', 'a', 'b', 'c'];
const DIG = ['1', '2', '3', '1', '2', '3'];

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

export type Ring = { c: string; t: number; end?: number };
export type Br = { a?: number; b?: number; ca?: string; cb?: string; la?: React.ReactNode; lb?: React.ReactNode; glow?: number };

const Bracket: React.FC<{ k: number; t: number; color: string; label?: React.ReactNode; glow?: number }> = ({ k, t, color, label, glow }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 12);
  if (p <= 0) return null;
  const w = 3 * TW + 2 * (STEP - TW);
  const x0 = k * 3 * STEP;
  const gl = glow !== undefined && f >= glow && f < glow + 54 ? Math.sin(((f - glow) / 54) * Math.PI) : 0;
  return (
    <>
      <svg style={{ position: 'absolute', left: x0, top: TH + 14, opacity: p, overflow: 'visible', filter: gl > 0 ? `drop-shadow(0 0 ${22 * gl}px ${color})` : undefined }} width={w} height={30}>
        <path d={`M 4 2 L 4 20 L ${w - 4} 20 L ${w - 4} 2`} stroke={color} strokeWidth={8 + 6 * gl} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: x0 - 100, width: w + 200, top: TH + 46, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: p, fontWeight: 800, fontSize: 56, color }}>{label ?? <Tex tex="abc" size={64} color={color} />}</div>
    </>
  );
};

/** The six-tile strip. digits 0..1 morphs letters -> 123123; copy slides tiles 4-6 in; cells overrides the content. */
export const Strip: React.FC<{ x: number; y: number; s?: number; digits?: number; copy?: number; first?: number; cells?: string[]; cellsP?: number; dim?: number[]; rings?: Record<number, Ring>; br?: Br; o?: number; fs?: number; color?: string; cellColor?: string }> = ({
  x, y, s = 1, digits = 0, copy = 1, first = 1, cells, cellsP = 0, dim, rings = {}, br = {}, o = 1, fs = 96, color = VIO, cellColor = C.ink,
}) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 6 * STEP, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o }}>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const second = i >= 3;
      const op = (second ? copy : first) * (dim ? dim[i] : 1);
      const dx = second ? -(1 - copy) * 3 * STEP : 0;
      const dy = second ? 0 : (1 - first) * 20;
      const r = rings[i];
      return (
        <DTile key={i} x={i * STEP + dx} y={dy} w={TW} h={TH} o={op} ring={r?.c} ringT={r?.t} ringEnd={r?.end}>
          <div style={{ position: 'absolute', opacity: (1 - digits) * (1 - cellsP) }}><Tex tex={LET[i]} size={fs} color={color} /></div>
          <div style={{ position: 'absolute', opacity: digits * (1 - cellsP) }}><Tex tex={DIG[i]} size={fs} color={color} /></div>
          {cells && <div style={{ position: 'absolute', opacity: cellsP }}><Tex tex={cells[i]} size={fs} color={cellColor} /></div>}
        </DTile>
      );
    })}
    {br.a !== undefined && <Bracket k={0} t={br.a} color={br.ca ?? VIO} label={br.la} glow={br.glow} />}
    {br.b !== undefined && <Bracket k={1} t={br.b} color={br.cb ?? VIO} label={br.lb} glow={br.glow} />}
  </div>
);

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

// ---- the question card (letters underlined like the bank's prompt)
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>
      {children}
    </span>
  );
};
const UL = '\\underline{\\,a\\,}\\,\\underline{\\,b\\,}\\,\\underline{\\,c\\,}\\,\\underline{\\,a\\,}\\,\\underline{\\,b\\,}\\,\\underline{\\,c\\,}';
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; n?: number; hl?: number; o?: number; ul?: string }> = ({ x, y, w, size, n = 88, hl = NEVER, o = 1, ul = UL }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    How many six-digit numbers of the form <Tex tex={ul} size={size} /> are divisible by <Hl on={hl}>{n}</Hl>?
  </div>
);

export const CHOICES = [100, 111, 112, 113, 125];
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
