import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-boxes-find-own-card';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Frame (scene-relative) of 0-based line i, a fraction t into it (same numbering as the brief). */
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// remainder colours (same on both axes): 0 green, 1 purple, 2 amber
export const RC = ['#0cc281', '#7b61ff', '#f59e0b'];
export const RED = C.red;
export const NAVY = '#1e3a8a';
export const BLUE = '#3c83f6'; // case 1: same box
export const PINK = '#e0529c'; // case 2: rows / columns
export const TEAL = '#0891b2'; // spread-out patterns
export const tc = (r: number, s: string) => `{\\color{${RC[r % 3]}}${s}}`;
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;
export const tG = (s: string) => `{\\color{#21c45d}${s}}`;

// ---------------------------------------------------------------- generic bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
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

/** One KaTeX expression that fades in (and optionally out). `box` outlines it. */
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, w, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '0 16px', width: w ? w : undefined } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Highlighted phrase inside a question card. */
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 48, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- the box row
/** Example placement (box i+1 holds card EX[i]); good boxes: 2 (home) and 3 <-> 6 (swap). */
export const EX = [4, 2, 6, 5, 8, 3, 1, 7];

export type CardSt = { n: number; openT: number; closeT?: number; op?: number; hlT?: number; hlColor?: string };
export type BoxSt = {
  cards?: CardSt[];
  dropT?: number; dropN?: number; // a card falls in (then it is hidden: closed box)
  goodT?: number; goodEnd?: number; good2T?: number;
  hlT?: number; hlEnd?: number; hlColor?: string;
  dimT?: number; dimEnd?: number;
  appT?: number;
};
export type RowGeo = { n?: number; x0?: number; step?: number; y?: number; size?: number };
export const geo = (g: RowGeo = {}) => ({ n: g.n ?? 8, x0: g.x0 ?? 150, step: g.step ?? 110, y: g.y ?? 360, size: g.size ?? 90 });
export const bx = (g: RowGeo, i: number) => geo(g).x0 + geo(g).step * i + geo(g).size / 2; // box centre x

const CARD_W = 60, CARD_H = 80;
const CardShape: React.FC<{ x: number; y: number; n: number; op?: number; color?: string; w?: number; h?: number; fs?: number; rot?: number }> = ({ x, y, n, op = 1, color = C.violet, w = CARD_W, h = CARD_H, fs = 46, rot = 0 }) => (
  <g opacity={op} transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
    <rect x={x} y={y} width={w} height={h} rx={10} fill="#fff" stroke={color} strokeWidth={4} />
    <text x={x + w / 2} y={y + h / 2 + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={C.violet}>{n}</text>
  </g>
);

export const BoxRow: React.FC<{ g?: RowGeo; boxes: BoxSt[]; numSize?: number }> = ({ g: gg, boxes, numSize = 46 }) => {
  const f = useCurrentFrame();
  const { n, x0, step, y, size } = geo(gg);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {range(n).map((i) => {
        const b = boxes[i] ?? {};
        const x = x0 + step * i;
        const cx = x + size / 2;
        const good = Math.max(win(f, b.goodT ?? NEVER, b.goodEnd), win(f, b.good2T ?? NEVER));
        const hl = win(f, b.hlT ?? NEVER, b.hlEnd);
        const dim = 1 - 0.65 * win(f, b.dimT ?? NEVER, b.dimEnd);
        const app = b.appT === undefined ? 1 : ease(f, b.appT, 10);
        const dropE = b.dropT === undefined ? -1 : ease(f, b.dropT, 16);
        const stroke = good > 0 ? C.green : hl > 0 ? (b.hlColor ?? C.violet) : '#c9cfdd';
        return (
          <g key={i} opacity={dim * app}>
            {(b.cards ?? []).map((c, k) => {
              const p = win(f, c.openT, c.closeT);
              if (p <= 0) return null;
              const top = y - 98 * p + 0;
              const hh = c.hlT === undefined ? 0 : ease(f, c.hlT, 10);
              return <CardShape key={k} x={cx - CARD_W / 2} y={top} n={c.n} op={(c.op ?? 1) * p} color={hh > 0 ? (c.hlColor ?? C.green) : C.violet} />;
            })}
            <rect x={x} y={y} width={size} height={size} rx={16} fill={good > 0 ? 'rgba(33,196,93,0.16)' : '#fff'} stroke={stroke} strokeWidth={good > 0 || hl > 0 ? 8 : 5} />
            <path d={`M${x + 10} ${y + 12} H${x + size - 10}`} stroke={stroke} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
            <text x={cx} y={y + size / 2 + numSize * 0.42 + 6} textAnchor="middle" fontSize={numSize} fontWeight={900} fill={C.ink}>{i + 1}</text>
            {dropE > 0 && dropE < 1 && b.dropN !== undefined && (
              <CardShape x={cx - CARD_W / 2} y={y - 150 + (150 + 14) * dropE} n={b.dropN} op={dropE < 0.75 ? 1 : (1 - dropE) / 0.25} />
            )}
            {good > 0 && (
              <g transform={`translate(${x + size - 6} ${y + 4}) scale(${good})`}>
                <circle r={20} fill={C.green} stroke="#fff" strokeWidth={3} />
                <path d="M-9 1 L-3 8 L10 -8" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

/** A curved arrow from the top of box `a` (its card) to the top of box `b`. Arc above the row. */
export const Jump: React.FC<{ g?: RowGeo; a: number; b: number; start: number; end?: number; color?: string; width?: number; fade?: number; fadeTo?: number; toCard?: boolean; maxH?: number }> = ({ g: gg, a, b, start, end, color = C.violet, width = 7, fade, fadeTo = 0.2, toCard, maxH = 150 }) => {
  const f = useCurrentFrame();
  const { y, size } = geo(gg);
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 22);
  const x1 = bx(gg ?? {}, a), x2 = bx(gg ?? {}, b);
  const d = Math.abs(x2 - x1);
  const y1 = y - 104, y2 = toCard ? y - 112 : y - 8;
  const cy = y1 - Math.min(maxH, 50 + d * 0.22);
  const cx = (x1 + x2) / 2;
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const op = o * (fade === undefined ? 1 : 1 - ease(f, fade, 10) * (1 - fadeTo));
  void size;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={op}>
      <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} pathLength={1} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.92 && <polygon points="0,0 -26,-14 -26,14" fill={color} transform={`translate(${x2} ${y2}) rotate(${(ang * 180) / Math.PI})`} />}
    </svg>
  );
};

/** Purple arc under the row joining boxes a and b (a swap). */
export const SwapArc: React.FC<{ g?: RowGeo; a: number; b: number; start: number; end?: number; dashed?: boolean; color?: string }> = ({ g: gg, a, b, start, end, dashed, color = C.violet }) => {
  const f = useCurrentFrame();
  const { y, size } = geo(gg);
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 20);
  const x1 = bx(gg ?? {}, a), x2 = bx(gg ?? {}, b);
  const yy = y + size + 4;
  const cy = yy + (x2 - x1) * 0.5 + 34;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={o}>
      <path d={`M${x1} ${yy} Q${(x1 + x2) / 2} ${cy} ${x2} ${yy}`} pathLength={1} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={dashed ? '0.04 0.03' : 1} strokeDashoffset={dashed ? 0 : 1 - p} />
    </svg>
  );
};

/** Choice pills A..E (plain). `hl` = [index, colour, frame]. */
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; always?: boolean; hl?: [number, string, number] }> = ({ x, y, start, size = 52, gap = 28, always, hl }) => {
  const f = useCurrentFrame();
  const items = ['1', '2', '3', '4', '8'];
  const w = size * 3.2;
  return (
    <>
      {items.map((v, i) => {
        const o = always ? 1 : ease(f, start(i), 10);
        if (o <= 0) return null;
        const h = hl && hl[0] === i ? ease(f, hl[2], 12) : 0;
        const col = h > 0 ? hl![1] : C.violet;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 14, background: h > 0 ? `${col}28` : '#fff', border: `5px solid ${h > 0 ? col : C.line}`, borderRadius: 22, padding: '8px 18px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.08 * Math.sin(h * Math.PI)})` }}>
            <span style={{ width: size * 0.95, height: size * 0.95, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6 }}>{'ABCDE'[i]}</span>
            <span>{v}</span>
          </div>
        );
      })}
    </>
  );
};

/** The intro graphic as a small strip: 8 boxes then a faded row trailing to 8,000,000. */
export const IntroStrip: React.FC<{ x: number; y: number; scale?: number; start: number; q?: boolean }> = ({ x, y, scale = 1, start, q }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const s = 90 * scale, st = 110 * scale;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={o}>
      {range(8).map((i) => (
        <g key={i}>
          <rect x={x + st * i} y={y} width={s} height={s} rx={14} fill="#fff" stroke="#c9cfdd" strokeWidth={5} />
          <text x={x + st * i + s / 2} y={y + s / 2 + 16 * scale} textAnchor="middle" fontSize={44 * scale} fontWeight={900} fill={C.ink}>{i + 1}</text>
        </g>
      ))}
      {range(9).map((i) => (
        <rect key={i} x={x + st * 8 + 24 * scale + i * 50 * scale} y={y + s / 2 - 20 * scale} width={40 * scale} height={40 * scale} rx={7} fill="#fff" stroke="#c9cfdd" strokeWidth={4} opacity={0.75 - i * 0.075} />
      ))}
      <text x={x + st * 8 + 24 * scale + 9 * 50 * scale + 14} y={y + s / 2 + 18 * scale} fontSize={52 * scale} fontWeight={900} fill={C.muted}>… 8,000,000</text>
      {q && <text x={x + (st * 7 + s) / 2} y={y - 40} textAnchor="middle" fontSize={110} fontWeight={900} fill={C.violet}>?</text>}
    </svg>
  );
};

/** Fade a block of children in at `start` (and out at `end`). */
export const Fade: React.FC<{ start: number; end?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, end, children, style }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  return <span style={{ display: 'block', opacity: o, ...style }}>{children}</span>;
};
