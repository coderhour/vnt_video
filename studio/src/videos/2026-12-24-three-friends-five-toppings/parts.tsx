import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-three-friends-five-toppings';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const NEVER = 1e9;
export const INK = C.ink;
export const VIO = C.violet;
export const GRN = C.primary;
export const RED = C.red;
export const OK = C.green;
export const AMB = C.amber;
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export type Pt = [number, number];

// ---------------------------------------------------------------- layout
export const NAMES = ['Max', 'Lily', 'Sam'];
export const FX = [180, 480, 780];
export const FY = 400;
export const TOP = ['cheese', 'olives', 'corn', 'peppers', 'mushrooms'] as const;
export const LX = [240, 420, 600, 780, 960];
export const LY = 190;
export const listPos = (id: string): Pt => [LX[TOP.indexOf(id as (typeof TOP)[number])], LY];
export const LETTERS = 'ABCDEFGH'.split('');
export const letterPos = (id: string): Pt => [200 + 120 * LETTERS.indexOf(id), LY];

const OFFS: Record<number, number[]> = { 2: [17, 148], 3: [10, 95, 180] };
const SW: Record<number, number> = { 2: 105, 3: 80 };
/** Centre of slot s of friend card at (x,y), scale k, n slots. */
export const slotC = (s: number, n: number, x: number, y: number, k = 1): Pt => [x + k * (OFFS[n][s] + SW[n] / 2), y + k * (80 + SW[n] / 2)];

// ---------------------------------------------------------------- tokens
const COL: Record<string, { n: string; c: string; t: string }> = {
  cheese: { n: 'Cheese', c: '#f5b82e', t: INK },
  olives: { n: 'Olives', c: '#5b7a3a', t: '#fff' },
  corn: { n: 'Corn', c: '#ffd95a', t: INK },
  peppers: { n: 'Peppers', c: '#ef6a4c', t: INK },
  mushrooms: { n: 'Mushrooms', c: '#a98467', t: INK },
};
const LCOL = ['#7b61ff', '#3c83f6', '#0cc281', '#e0529c', '#f59f0a', '#0891b2', '#d9534f', '#6b7280'];

export type TokProps = {
  id: string; x: number; y: number; size?: number; start?: number; end?: number; from?: Pt; fly?: number;
  label?: 'in' | 'below' | 'under' | 'none'; grey?: number; ring?: number; tick?: number; blank?: number; dim?: number; ringColor?: string; flash?: number;
};
export const Tok: React.FC<TokProps> = ({ id, x, y, size = 110, start = -99, end, from, fly = 16, label = 'in', grey = NEVER, ring = NEVER, tick = NEVER, blank = NEVER, dim = NEVER, ringColor: rc }) => {
  const ringColor = rc ?? RED;
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = from ? ease(f, start, fly) : 1;
  const px = from ? from[0] + (x - from[0]) * k : x;
  const py = from ? from[1] + (y - from[1]) * k : y;
  const sc = from ? 1 : Math.min(1.12, pop(f, start));
  const g = ease(f, grey, 10);
  const bl = ease(f, blank, 10);
  const lt = LETTERS.indexOf(id);
  const info = COL[id] ?? { n: id, c: LCOL[Math.max(0, lt)], t: '#fff' };
  const fill = bl > 0 ? '#e1e4ec' : g > 0 ? '#d5d8e0' : info.c;
  const tcol = bl > 0 ? '#e1e4ec' : g > 0 ? '#8a91a0' : info.t;
  const inFont = lt >= 0 ? size * 0.55 : Math.max(15, size * (id === 'mushrooms' ? 0.155 : 0.21));
  const stroke = id === 'corn' && g === 0 && bl === 0 ? '#8a6a00' : g > 0 || bl > 0 ? '#b0b5c2' : 'rgba(0,0,0,0.18)';
  const d = 100;
  return (
    <div style={{ position: 'absolute', left: px - size / 2, top: py - size / 2, width: size, height: size, opacity: o * (1 - 0.55 * ease(f, dim, 10)), transform: `scale(${sc})` }}>
      <svg width={size} height={size} viewBox={`0 0 ${d} ${d}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {id === 'cheese' && bl === 0 ? (
          <path d="M6 72 L94 28 L94 76 Q94 86 84 86 L16 86 Q6 86 6 76 Z" fill={fill} stroke={stroke} strokeWidth={4} strokeLinejoin="round" />
        ) : id === 'corn' && bl === 0 ? (
          <ellipse cx={50} cy={50} rx={49} ry={41} fill={fill} stroke={stroke} strokeWidth={5} />
        ) : (
          <circle cx={50} cy={50} r={48} fill={fill} stroke={stroke} strokeWidth={4} />
        )}
        {id === 'cheese' && bl === 0 && g === 0 && (
          <>
            <circle cx={78} cy={64} r={5} fill="rgba(0,0,0,0.18)" />
            <circle cx={20} cy={76} r={4} fill="rgba(0,0,0,0.18)" />
          </>
        )}
        {ring > 0 && ring < NEVER && f >= ring && <circle cx={50} cy={50} r={55} fill="none" stroke={ringColor} strokeWidth={7} opacity={ease(f, ring, 8)} />}
      </svg>
      {label === 'in' && bl === 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: id === 'cheese' ? '56%' : '50%', transform: 'translateY(-50%)', textAlign: 'center', fontSize: inFont, fontWeight: 900, color: tcol, lineHeight: 1 }}>{info.n}</div>
      )}
      {label === 'below' && (
        <div style={{ position: 'absolute', left: -30, right: -30, top: size + 6, textAlign: 'center', fontSize: 36, fontWeight: 800, color: g > 0 ? C.muted : INK, lineHeight: 1 }}>{info.n}</div>
      )}
      {label === 'under' && bl === 0 && (
        <div style={{ position: 'absolute', left: -40, right: -40, top: size + 4, textAlign: 'center', fontSize: id === 'mushrooms' ? 22 : 24, fontWeight: 900, color: g > 0 ? C.muted : INK, lineHeight: 1 }}>{info.n}</div>
      )}
      {tick < NEVER && f >= tick && bl === 0 && (
        <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 40 40" style={{ position: 'absolute', right: -size * 0.12, top: -size * 0.14, transform: `scale(${Math.min(1.2, pop(f, tick))})` }}>
          <circle cx={20} cy={20} r={19} fill={OK} stroke="#fff" strokeWidth={3} />
          <path d="M10 21 L17 28 L30 12" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

/** The five toppings in a row (names below), with per-topping state times. */
export const List: React.FC<{
  start?: number; grey?: Partial<Record<string, number>>; ring?: Partial<Record<string, number>>; tick?: Partial<Record<string, number>>; dim?: Partial<Record<string, number>>; blank?: number; below?: boolean; end?: number; ringColor?: string;
}> = ({ start = -99, grey = {}, ring = {}, tick = {}, dim = {}, blank = NEVER, below = true, end, ringColor }) => (
  <>
    {TOP.map((id, i) => (
      <Tok key={id} id={id} x={LX[i]} y={LY} start={start} end={end} label={blank < NEVER ? 'none' : below ? 'below' : 'in'} grey={grey[id]} ring={ring[id]} ringColor={ringColor} tick={tick[id]} dim={dim[id]} blank={blank} />
    ))}
  </>
);

export const LetterList: React.FC<{ from: number[] }> = ({ from }) => (
  <>
    {LETTERS.map((id, i) => <Tok key={id} id={id} x={200 + 120 * i} y={LY} size={90} start={from[i]} label="in" />)}
  </>
);

// ---------------------------------------------------------------- friend cards
export const Friend: React.FC<{ fi: number; x?: number; y?: number; k?: number; n?: number; start?: number; hl?: number; hlEnd?: number; lit?: (number | undefined)[]; name?: string; color?: string }> = ({
  fi, x = FX[fi], y = FY, k = 1, n = 2, start = -99, hl = NEVER, hlEnd, lit = [], name = NAMES[fi], color,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const h = win(f, hl, hlEnd);
  const sw = SW[n];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 270, height: 300, transform: `scale(${k})`, transformOrigin: '0 0', opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: '#fff', border: `${5 + 3 * h}px solid ${h > 0 ? color ?? VIO : C.line}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 14, textAlign: 'center', fontSize: 44, fontWeight: 900, color: INK }}>{name}</div>
      {Array.from({ length: n }, (_, s) => {
        const l = lit[s] === undefined ? 0 : ease(f, lit[s] as number, 10);
        return (
          <div key={s} style={{ position: 'absolute', left: OFFS[n][s], top: 80, width: sw, height: sw, boxSizing: 'border-box', borderRadius: 20, border: `4px dashed ${l > 0 ? VIO : '#c8cddb'}`, background: l > 0 ? C.violetSoft : '#f6f7fb' }} />
        );
      })}
    </div>
  );
};

type Fill = { id: string; at?: number; end?: number; from?: Pt }[][];
/** Three friend cards with tokens in their slots. `fill[fi][s]`; `at` = frame the token lands (omit = already there). */
export const Lineup: React.FC<{ fill: Fill; x?: number; y?: number; k?: number; n?: number; gap?: number; src?: (id: string) => Pt; start?: number; hl?: [number, number?, string?][]; lit?: (number | undefined)[][]; names?: string[] }> = ({
  fill, x = FX[0], y = FY, k = 1, n = 2, gap = 30, src = listPos, start = -99, hl = [], lit = [], names = NAMES,
}) => {
  const px = (fi: number) => x + fi * (270 + gap) * k;
  return (
    <>
      {[0, 1, 2].map((fi) => <Friend key={fi} fi={fi} x={px(fi)} y={y} k={k} n={n} start={start} hl={hl[fi]?.[0]} hlEnd={hl[fi]?.[1]} color={hl[fi]?.[2]} lit={lit[fi]} name={names[fi]} />)}
      {fill.flatMap((row, fi) =>
        row.map((t, s) => {
          if (!t) return null;
          const [cx, cy] = slotC(s, n, px(fi), y, k);
          return <Tok key={`${fi}-${s}-${t.id}-${t.at}`} id={t.id} x={cx} y={cy} size={(SW[n] - 8) * k} start={t.at ?? start} end={t.end} from={t.from ?? (t.at !== undefined ? src(t.id) : undefined)} label={LETTERS.includes(t.id) ? 'in' : k >= 1 ? 'under' : 'none'} />;
        }),
      )}
    </>
  );
};

// ---------------------------------------------------------------- overlays
export const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>{children}</svg>
);

export const Pulse: React.FC<{ p: Pt; start: number; color?: string; r?: number }> = ({ p, start, color = RED, r = 56 }) => {
  const f = useCurrentFrame();
  const k = (f - start) / 40;
  if (k < 0 || k > 2) return null;
  const kk = k % 1;
  return <circle cx={p[0]} cy={p[1]} r={14 + r * kk} fill="none" stroke={color} strokeWidth={6} opacity={(1 - kk) * 0.9} />;
};

export const Cross: React.FC<{ p: Pt; start: number; size?: number; color?: string; end?: number }> = ({ p, start, size = 40, color = RED, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = size * (0.5 + 0.5 * ease(f, start, 10));
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <circle r={s * 1.3} fill="#fff" fillOpacity={0.85} />
      <path d={`M${-s} ${-s} L${s} ${s} M${s} ${-s} L${-s} ${s}`} stroke={color} strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

/** A grey/violet pick dot that can travel and glow. */
export const PDot: React.FC<{ from: Pt; to?: Pt; start: number; dur?: number; end?: number; r?: number; color?: string; glow?: number; num?: string }> = ({ from, to, start, dur = 18, end, r = 28, color = '#9aa1b2', glow, num }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = to ? ease(f, start, dur) : 0;
  const px = to ? from[0] + (to[0] - from[0]) * k : from[0];
  const py = to ? from[1] + (to[1] - from[1]) * k : from[1];
  const g = glow === undefined ? 0 : ease(f, glow, 10);
  return (
    <g opacity={o}>
      {g > 0 && <circle cx={px} cy={py} r={r + 14 + 5 * Math.sin(f / 5)} fill={VIO} opacity={0.28 * g} />}
      <circle cx={px} cy={py} r={r} fill={g > 0 ? VIO : color} />
      {num && <text x={px} y={py + 2} textAnchor="middle" dominantBaseline="central" fontSize={r * 1.05} fontWeight={900} fill="#fff">{num}</text>}
    </g>
  );
};

export const Arrow: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color?: string; w?: number }> = ({ a, b, start, end, color = INK, w = 8 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = ease(f, start, 14);
  const e: Pt = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (da: number): string => `${e[0] - 24 * Math.cos(ang + da)},${e[1] - 24 * Math.sin(ang + da)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" strokeLinejoin="round">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      {k > 0.8 && <polyline points={`${hd(0.5)} ${e[0]},${e[1]} ${hd(-0.5)}`} />}
    </g>
  );
};

// ---------------------------------------------------------------- html overlay helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(1.12, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};

export const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 56, color, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};

export const CH = ['60', '90', '180', '360', '1000'];
/** Choice chips (A–E). */
export const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number; cols?: number; green?: number; greenT?: number }> = ({ x, y, start, w = 240, size = 50, cols = 3, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * (w + 20), top: y + Math.floor(i / cols) * 104, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', ...fadeUp(f, start(i), 10), background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : C.line}` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 80, width: 240, height: 160, borderRadius: 50, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** The question text card. */
export const QCard: React.FC<{ scene: Scene; hl?: boolean; w?: number; size?: number; x?: number; y?: number }> = ({ scene, hl = true, w = 760, size = 44, x = 1110, y = 90 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Three friends each choose <Hl on={h(1, 0.3)}>2 different toppings</Hl> from a list of <Hl on={h(1, 0.75)}>5 toppings</Hl>. In how many ways can they choose so that{' '}
      <Hl on={h(2, 0.3)}>every topping is chosen by at least one friend</Hl>? (The friends are different people.)
    </div>
  );
};
