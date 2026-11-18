import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-12-multiplication-principle-zh';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per quantity, the whole video (figure AND KaTeX).
export const BLU = C.blue; // step 1 / m / shirts / 1st digit
export const VIO = C.violet; // step 2 / n / pants / 2nd digit
export const AMB = C.amber; // step 3 / p / hats / 3rd digit
export const TEAL = '#0ea5a4'; // step 4 / shoes / 4th digit
export const GRN = C.primary; // totals, leaf counter
export const ROSE = '#e64980'; // case 1 / pizzas
export const SLATE = '#475569'; // case 2 / pasta
export const SLOT = [BLU, VIO, AMB, TEAL];
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tm = (s = 'm') => cl(BLU, s);
export const tn = (s = 'n') => cl(VIO, s);
export const tp = (s = 'p') => cl(AMB, s);
export const tg = (s: string) => cl(GRN, s);
export const tr = (s: string) => cl(C.red, s);

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const win = (f: number, a: number, b?: number) => F(f, a, 8) * (b === undefined ? 1 : 1 - F(f, b, 8));

// ---------------------------------------------------------------- icons (100 x 100 box centred on 0,0)
export type Kind = 'shirt' | 'pants' | 'hat' | 'shoe' | 'pizza' | 'pasta';
const PATHS: Record<Kind, string> = {
  shirt: 'M-20 -40 L-50 -22 L-36 2 L-24 -6 L-24 42 L24 42 L24 -6 L36 2 L50 -22 L20 -40 Q0 -24 -20 -40 Z',
  pants: 'M-28 -42 L28 -42 L34 46 L10 46 L0 -4 L-10 46 L-34 46 Z',
  hat: 'M-24 -40 L24 -40 L24 8 L-24 8 Z M-48 8 L48 8 L48 24 L-48 24 Z',
  shoe: 'M-46 30 L-46 -18 L-16 -18 L-10 4 Q22 8 42 22 Q50 28 46 32 Z',
  pizza: 'M0 46 L-36 -28 Q0 -46 36 -28 Z',
  pasta: 'M-46 -8 L46 -8 Q42 42 0 42 Q-42 42 -46 -8 Z M-24 -8 Q-30 -34 -10 -30 Q4 -26 -2 -8 M8 -8 Q4 -40 26 -32 Q36 -26 28 -8',
};
export const Icon: React.FC<{ kind: Kind; x: number; y: number; size: number; color: string; v?: number; o?: number; ring?: string; sc?: number }> = ({ kind, x, y, size, color, v = 0, o = 1, ring, sc = 1 }) => {
  if (o <= 0) return null;
  const id = `st-${color.slice(1)}`;
  const fill = v === 0 ? color : v === 1 ? `${color}47` : `${color}2e`;
  return (
    <g transform={`translate(${x} ${y}) scale(${(size / 100) * sc})`} opacity={o}>
      {v === 2 && (
        <defs>
          <pattern id={id} width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={10} height={22} fill={color} />
          </pattern>
        </defs>
      )}
      {v === 3 && (
        <defs>
          <pattern id={`dt-${color.slice(1)}`} width={20} height={20} patternUnits="userSpaceOnUse">
            <circle cx={10} cy={10} r={4.5} fill={color} />
          </pattern>
        </defs>
      )}
      {ring && <circle r={64} fill="none" stroke={ring} strokeWidth={9} />}
      <path d={PATHS[kind]} fill={fill} stroke={color} strokeWidth={6} strokeLinejoin="round" fillRule="nonzero" />
      {v === 2 && <path d={PATHS[kind]} fill={`url(#${id})`} fillOpacity={0.55} />}
      {v === 3 && <path d={PATHS[kind]} fill={`url(#dt-${color.slice(1)})`} />}
    </g>
  );
};

// ---------------------------------------------------------------- tree pieces
export const Edge: React.FC<{ a: Pt; b: Pt; color: string; p: number; w?: number; o?: number }> = ({ a, b, color, p, w = 4, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const mx = (a[0] + b[0]) / 2;
  return <path d={`M ${a[0]} ${a[1]} C ${mx} ${a[1]} ${mx} ${b[1]} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={o} />;
};

export const Brace: React.FC<{ x: number; y0: number; y1: number; label: string; color: string; o?: number; size?: number }> = ({ x, y0, y1, label, color, o = 1, size = 64 }) => {
  if (o <= 0) return null;
  const m = (y0 + y1) / 2;
  const d = `M ${x} ${y0} Q ${x + 18} ${y0} ${x + 18} ${y0 + 20} L ${x + 18} ${m - 20} Q ${x + 18} ${m} ${x + 36} ${m} Q ${x + 18} ${m} ${x + 18} ${m + 20} L ${x + 18} ${y1 - 20} Q ${x + 18} ${y1} ${x} ${y1}`;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" />
      <text x={x + 70} y={m} fill={color} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
        {label}
      </text>
    </g>
  );
};

export const TextAt: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end'; weight?: number }> = ({ x, y, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={ZH_FONT} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

export const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 12, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

// ---------------------------------------------------------------- HTML helpers over the stage
export const Row: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; center?: boolean; w?: number }> = ({ x, y, tex, start, out, size = 64, center, w = 1920 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - F(f, out, 10));
  if (op <= 0) return null;
  const pos: React.CSSProperties = center ? { left: x - w / 2, width: w, display: 'flex', justifyContent: 'center' } : { left: x };
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', ...pos, ...s, opacity: op }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, start, out, w = 900, size = 50, color = C.ink, weight = 800, align = 'left', children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - F(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...s, opacity: op, ...style }}>
      {children}
    </div>
  );
};

/** Filled pill (tag) or outlined pill. */
export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; outline?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 42, outline, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - F(f, out, 10));
  if (op <= 0) return null;
  const box: React.CSSProperties = outline ? { background: C.card, color, border: `5px solid ${color}` } : { background: color, color: '#fff' };
  const inner = (
    <div style={{ display: 'inline-block', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...box, ...s, opacity: op }}>{children}</div>
  );
  return center ? <div style={{ position: 'absolute', left: x - 960, width: 1920, top: y, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; s?: number }> = ({ x, y, ok, start, out, s = 54 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 8) * (out === undefined ? 1 : 1 - F(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={s} height={s} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Big green answer circle that pops at `hit`; the chime is separate (end of the line). */
export const Ans: React.FC<{ x: number; y: number; value: string; hit: number; out?: number; size?: number; fs?: number }> = ({ x, y, value, hit, out, size = 230, fs = 0.46 }) => {
  const f = useCurrentFrame();
  const s = pop(f, hit);
  const o = out === undefined ? 1 : 1 - F(f, out, 10);
  if (s <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * fs, fontWeight: 900, transform: `scale(${s})`, opacity: o, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {value}
    </div>
  );
};

/** The question card on top of an example. */
export const QCard: React.FC<{ children: React.ReactNode; y?: number; x?: number; w?: number; size?: number }> = ({ children, y = 125, x = 300, w = 1560, size = 42 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '18px 32px', fontSize: size, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

export type ChipSt = { label: string; start: number; right?: number; dim?: number; wrong?: number };
export const Chips: React.FC<{ x: number; y: number; items: ChipSt[]; out?: number; size?: number }> = ({ x, y, items, out, size = 40 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - F(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: fo }}>
      {items.map((c, i) => {
        const right = c.right === undefined ? 0 : F(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : F(f, c.dim, 8);
        const bg = right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        return (
          <div key={i} style={{ ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * right})`, whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.75, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c.label}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- Figure S: slot boxes
export type TileSt = { d: string; st?: 'on' | 'off' | 'ring' | 'amber' | 'red'; o?: number };
export const BOX = 150;
export const GAP = 40;
export const boxX = (x0: number, i: number) => x0 + i * (BOX + GAP);

export const Tiles: React.FC<{ cx: number; y: number; tiles: TileSt[]; color: string; cols?: number; o?: number }> = ({ cx, y, tiles, color, cols = 3, o = 1 }) => {
  if (o <= 0) return null;
  const T = 52;
  const g = 6;
  const c = Math.min(cols, tiles.length);
  const w = c * T + (c - 1) * g;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: g, justifyContent: 'center', opacity: o }}>
      {tiles.map((t, i) => {
        const st = t.st ?? 'on';
        const off = st === 'off';
        const bd = st === 'ring' ? C.green : st === 'amber' ? AMB : st === 'red' ? C.red : off ? '#cfd3dc' : color;
        return (
          <div key={i} style={{ position: 'relative', width: T, height: T, boxSizing: 'border-box', borderRadius: 10, border: `${st === 'ring' ? 6 : 4}px solid ${bd}`, background: off ? '#e6e8ee' : C.card, color: off ? '#9aa0ad' : color, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: t.o ?? 1, boxShadow: st === 'ring' ? '0 0 0 6px rgba(33,196,93,0.25)' : undefined }}>
            {t.d}
            {off && <div style={{ position: 'absolute', left: 4, right: 4, top: '50%', height: 5, background: C.red, borderRadius: 3, transform: 'rotate(-35deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

export type SlotProps = {
  x0: number;
  y0: number; // top of the boxes
  labels: string[];
  count?: (React.ReactNode | null)[];
  countColor?: (string | undefined)[];
  boxO?: number[];
  labelO?: number[];
  times?: number; // opacity of the x signs (0 = hidden)
  badges?: (string | null)[];
  tiles?: (TileSt[] | null)[];
  tileCols?: number;
  tileO?: number[];
  notes?: (string | null)[];
  noteO?: number[];
  glow?: number[];
  struck?: number[];
  labelSize?: number;
  timesN?: number;
};
export const Slots: React.FC<SlotProps> = ({ x0, y0, labels, count = [], countColor = [], boxO, labelO, times = 0, badges = [], tiles = [], tileCols = 3, tileO, notes = [], noteO, glow = [], struck = [], labelSize = 40, timesN }) => {
  const k = labels.length;
  return (
    <>
      {labels.map((lb, i) => {
        const bo = boxO?.[i] ?? 1;
        const lo = labelO?.[i] ?? bo;
        const cx = boxX(x0, i) + BOX / 2;
        const col = SLOT[i];
        const gl = glow[i] ?? 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: cx - 100, width: 200, top: y0 - 54, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color: col, opacity: lo }}>{lb}</div>
            <div style={{ position: 'absolute', left: boxX(x0, i), top: y0, width: BOX, height: BOX, boxSizing: 'border-box', borderRadius: 26, border: `6px solid ${col}`, background: C.card, opacity: bo, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, color: countColor[i] ?? col, boxShadow: gl > 0 ? `0 0 0 ${10 * gl}px rgba(33,196,93,${0.35 * gl})` : '0 6px 18px rgba(30,40,80,0.06)' }}>
              <span style={{ position: 'relative' }}>
                {count[i] ?? ''}
                {(struck[i] ?? 0) > 0 && <span style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, background: C.red, borderRadius: 4, opacity: struck[i] }} />}
              </span>
            </div>
            {badges[i] && (
              <div style={{ position: 'absolute', left: boxX(x0, i) - 16, top: y0 - 16, width: 44, height: 44, borderRadius: '50%', background: C.card, border: `4px solid ${C.ink}`, color: C.ink, fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: bo }}>
                {badges[i]}
              </div>
            )}
            {tiles[i] && <Tiles cx={cx} y={y0 + BOX + 16} tiles={tiles[i]!} color={col} cols={tileCols} o={tileO?.[i] ?? 1} />}
            {notes[i] && (
              <div style={{ position: 'absolute', left: cx - 100, width: 200, top: y0 + BOX + 20, textAlign: 'center', fontSize: 33, fontWeight: 800, color: C.muted, opacity: noteO?.[i] ?? 1 }}>{notes[i]}</div>
            )}
          </div>
        );
      })}
      {times > 0 &&
        Array.from({ length: timesN ?? k - 1 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: boxX(x0, i) + BOX, width: GAP, top: y0 + BOX / 2 - 34, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.ink, opacity: times }}>
            ×
          </div>
        ))}
    </>
  );
};
