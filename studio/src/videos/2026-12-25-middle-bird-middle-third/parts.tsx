import { interpolate, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-middle-bird-middle-third';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), clamp);

export const PINK = '#ec4899';
export const BLUE = '#3b82f6';
export const GOLD = '#f5b301';
export const GRAYB = '#b8bfcc';
export const BIRDS = [PINK, BLUE, GOLD];

// ---------------------------------------------------------------- HTML helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** SVG tick or cross badge centred at (cx, cy). */
export const MkS: React.FC<{ cx: number; cy: number; ok: boolean; start: number; size?: number }> = ({ cx, cy, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s * size / 54}) translate(-27 -27)`}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </g>
  );
};

// ---------------------------------------------------------------- the wire
export type WireGeo = { x0: number; len: number; y: number };
export const BIG: WireGeo = { x0: 260, len: 1400, y: 560 };
export const LW: WireGeo = { x0: 70, len: 820, y: 600 };
export const px = (g: WireGeo, p: number) => g.x0 + g.len * p;
export const THIRDS = [0, 1 / 3, 2 / 3, 1];
const THIRD_COLS = [C.violet, C.primary, C.violet];
const THIRD_O = [0.15, 0.2, 0.15];

/** Wire, tinted parts (bounds), dashed cuts. `glow[i]` adds to part i's tint, `cutO` fades the cuts, `tintO` the tints. */
export const Wire: React.FC<{ g: WireGeo; bounds?: number[]; cols?: string[]; base?: number[]; glow?: number[]; cutO?: number; tintO?: number; h?: number }> = ({ g, bounds = THIRDS, cols = THIRD_COLS, base = THIRD_O, glow = [], cutO = 1, tintO = 1, h = 150 }) => (
  <g>
    {bounds.slice(0, -1).map((b, i) => (
      <rect key={i} x={px(g, b)} y={g.y - h} width={g.len * (bounds[i + 1] - b)} height={h} fill={cols[i % cols.length]} opacity={tintO * Math.min(0.55, (base[i % base.length] ?? 0.15) + (glow[i] ?? 0) * 0.3)} />
    ))}
    {bounds.slice(1, -1).map((b, i) => (
      <line key={i} x1={px(g, b)} y1={g.y - h} x2={px(g, b)} y2={g.y + 22} stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" opacity={cutO} />
    ))}
    <line x1={g.x0} y1={g.y} x2={g.x0 + g.len} y2={g.y} stroke={C.ink} strokeWidth={14} strokeLinecap="round" opacity={0.85} />
    {[0, 1].map((p) => <line key={p} x1={px(g, p)} y1={g.y - 30} x2={px(g, p)} y2={g.y + 22} stroke={C.ink} strokeWidth={10} strokeLinecap="round" opacity={0.85} />)}
  </g>
);

/** Labels under the wire: 0 and 1 at the ends, optional names under each part. */
export const PartLabels: React.FC<{ g: WireGeo; bounds?: number[]; names?: string[]; start: number; end?: number; ends?: boolean; size?: number; color?: string }> = ({ g, bounds = THIRDS, names = ['left', 'middle', 'right'], start, end, ends = true, size = 48, color = C.muted }) => (
  <>
    {ends && <Lbl x={g.x0} y={g.y + 32} w={80} align="center" size={size} color={C.muted} start={start} end={end}>0</Lbl>}
    {ends && <Lbl x={g.x0 + g.len} y={g.y + 32} w={80} align="center" size={size} color={C.muted} start={start} end={end}>1</Lbl>}
    {names.map((n, i) => (
      <Lbl key={i} x={px(g, (bounds[i] + bounds[i + 1]) / 2)} y={g.y + 32} w={300} align="center" size={size} color={color} start={start + i * 4} end={end}>{n}</Lbl>
    ))}
  </>
);

/** Horizontal flip of everything inside around x = cx (sx 1 -> -1). */
export const Flip: React.FC<{ cx: number; sx: number; children: React.ReactNode }> = ({ cx, sx, children }) => (
  <g transform={`translate(${cx} 0) scale(${sx} 1) translate(${-cx} 0)`}>{children}</g>
);

// ---------------------------------------------------------------- birds
export const Bird: React.FC<{ x: number; y: number; s: number; color: string; dy?: number; o?: number }> = ({ x, y, s, color, dy = 0, o = 1 }) => (
  <g transform={`translate(0 ${dy})`} opacity={o}>
    {[-0.13, 0.13].map((d) => <line key={d} x1={x + d * s} y1={y - 0.18 * s} x2={x + d * s} y2={y} stroke="#6b5b4b" strokeWidth={s * 0.05} strokeLinecap="round" />)}
    <ellipse cx={x} cy={y - 0.55 * s} rx={0.42 * s} ry={0.36 * s} fill={color} />
    <ellipse cx={x - 0.1 * s} cy={y - 0.5 * s} rx={0.22 * s} ry={0.13 * s} fill="#000" opacity={0.2} transform={`rotate(-20 ${x - 0.1 * s} ${y - 0.5 * s})`} />
    <polygon points={`${x + 0.4 * s},${y - 0.66 * s} ${x + 0.58 * s},${y - 0.58 * s} ${x + 0.4 * s},${y - 0.5 * s}`} fill={C.amber} />
    <circle cx={x + 0.17 * s} cy={y - 0.66 * s} r={0.09 * s} fill="#fff" />
    <circle cx={x + 0.2 * s} cy={y - 0.66 * s} r={0.05 * s} fill={C.ink} />
    <circle cx={x} cy={y} r={Math.max(6, 0.08 * s)} fill={C.ink} />
  </g>
);

export type Mk = { i: number; at: number; ok?: boolean };
/** Birds on the wire (ps sorted left to right). Land (drop) from `from`, leave at `to`. */
export const Flock: React.FC<{ g: WireGeo; ps: number[]; cols?: string[]; from: number; to?: number; s?: number; stagger?: number; drop?: boolean; mark?: Mk; ring?: { i: number; at: number }; nums?: number; qmark?: number }> = ({ g, ps, cols = BIRDS, from, to, s = 90, stagger = 10, drop = true, mark, ring, nums, qmark }) => {
  const f = useCurrentFrame();
  const o = to === undefined ? 1 : 1 - ease(f, to, 8);
  if (o <= 0 || f < from) return null;
  return (
    <g opacity={o}>
      {ps.map((p, i) => {
        const e = drop ? ease(f, from + i * stagger, 12) : 1;
        return <Bird key={i} x={px(g, p)} y={g.y} s={s} color={cols[i]} dy={-(1 - e) * 230} o={drop ? e : ease(f, from, 8)} />;
      })}
      {nums !== undefined && ps.map((p, i) => (
        <text key={i} x={px(g, p)} y={g.y - 2.15 * s} fontSize={48} fontWeight={900} textAnchor="middle" fill={C.muted} opacity={ease(f, nums + i * 6, 8)}>{i + 1}</text>
      ))}
      {ring && <circle cx={px(g, ps[ring.i])} cy={g.y - 0.5 * s} r={0.72 * s} fill="none" stroke={C.amber} strokeWidth={8} strokeDasharray="14 10" opacity={ease(f, ring.at, 10)} />}
      {mark && (
        <g opacity={ease(f, mark.at, 10)}>
          <polygon points={`${px(g, ps[mark.i]) - 20},${g.y - 1.4 * s - 34} ${px(g, ps[mark.i]) + 20},${g.y - 1.4 * s - 34} ${px(g, ps[mark.i])},${g.y - 1.4 * s}`} fill={C.violet} />
          {mark.ok !== undefined && <MkS cx={px(g, ps[mark.i])} cy={g.y - 1.4 * s - 112} ok={mark.ok} start={mark.at + 8} size={50} />}
        </g>
      )}
      {qmark !== undefined && (
        <text x={px(g, ps[1])} y={g.y - 1.4 * s - 14} fontSize={90} fontWeight={900} textAnchor="middle" fill={C.violet} opacity={ease(f, qmark, 10)}>?</text>
      )}
    </g>
  );
};

/** Birds colour in: returns the three bird colours at frame f (gray before `at`). */
export const useColors = (at: number): string[] => {
  const f = useCurrentFrame();
  return BIRDS.map((c, i) => interpolateColors(ease(f, at + i * 6, 14), [0, 1], [GRAYB, c]));
};
export const GRAYS = [GRAYB, GRAYB, GRAYB];

// ---------------------------------------------------------------- the board of 27 cases
export const KEYS: string[] = [];
for (const a of 'LMR') for (const b of 'LMR') for (const c of 'LMR') KEYS.push(a + b + c);
export const cntM = (k: string) => [...k].filter((c) => c === 'M').length;
export const swapLR = (k: string) => [...k].map((c) => (c === 'L' ? 'R' : c === 'R' ? 'L' : c)).join('');
export const BAD_L = ['LLL', 'LLM', 'LLR', 'LML', 'LRL', 'MLL', 'RLL'];
export const BAD_R = BAD_L.map(swapLR);
export const NO_M = KEYS.filter((k) => cntM(k) === 0);
export const TWO_M = KEYS.filter((k) => cntM(k) === 2);
export const ONE_GOOD = ['MLR', 'MRL', 'LMR', 'LRM', 'RML', 'RLM'];
export const ONE_BAD = ['MLL', 'MRR', 'LML', 'RMR', 'LLM', 'RRM'];
export const GOOD = ['MMM', ...TWO_M.filter((k) => k !== 'MMM'), ...ONE_GOOD];

export type Kind = 'neutral' | 'gray' | 'green' | 'red' | 'pink' | 'blue' | 'gold';
const KS: Record<Kind, { fill: string; stroke: string; sw: number; dots: number }> = {
  neutral: { fill: 'rgba(255,255,255,1)', stroke: 'rgba(227,230,238,1)', sw: 3, dots: 1 },
  gray: { fill: 'rgba(236,238,243,1)', stroke: 'rgba(227,230,238,1)', sw: 3, dots: 0.22 },
  green: { fill: 'rgba(214,244,224,1)', stroke: 'rgba(33,196,93,1)', sw: 6, dots: 1 },
  red: { fill: 'rgba(252,224,224,1)', stroke: 'rgba(239,67,67,1)', sw: 6, dots: 1 },
  pink: { fill: 'rgba(251,222,237,1)', stroke: 'rgba(236,72,153,1)', sw: 6, dots: 1 },
  blue: { fill: 'rgba(219,232,252,1)', stroke: 'rgba(59,130,246,1)', sw: 6, dots: 1 },
  gold: { fill: 'rgba(253,240,203,1)', stroke: 'rgba(245,179,1,1)', sw: 6, dots: 1 },
};
export type Rule = [string[], number, Kind];
export type TileStyle = (typeof KS)['neutral'];
/** Style of each tile at frame f: rules apply in order, each blending in from its start frame. */
export const tileStyle = (f: number, rules: Rule[]) => (k: string): TileStyle => {
  let cur = KS.neutral;
  for (const [ks, start, kind] of rules) {
    if (!ks.includes(k)) continue;
    const p = ease(f, start, 10);
    if (p <= 0) continue;
    const t = KS[kind];
    cur = { fill: interpolateColors(p, [0, 1], [cur.fill, t.fill]), stroke: interpolateColors(p, [0, 1], [cur.stroke, t.stroke]), sw: cur.sw + (t.sw - cur.sw) * p, dots: cur.dots + (t.dots - cur.dots) * p };
  }
  return cur;
};

const T = 84, BW = 252, BG = 30, RL = 56;
export const BOARD_W = RL + 3 * BW + 2 * BG;
/** Three blocks (pink bird's part), rows = blue bird, columns = gold bird. `pre` = start frames of blocks, row letters, column letters. */
export const Board: React.FC<{ x: number; y: number; style: (k: string) => TileStyle; pre?: [number, number, number]; o?: number }> = ({ x, y, style, pre = [-99, -99, -99], o = 1 }) => {
  const f = useCurrentFrame();
  const PL = ['L', 'M', 'R'];
  const ty = y + 100;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      {PL.map((pl, bi) => {
        const bx = x + RL + bi * (BW + BG);
        const eb = ease(f, pre[0] + bi * 14, 14);
        return (
          <div key={bi} style={{ opacity: eb }}>
            <div style={{ position: 'absolute', left: bx, top: y, width: BW, textAlign: 'center', fontSize: 52, fontWeight: 900, color: PINK, lineHeight: 1.2 }}>{pl}</div>
            {PL.map((cl, ci) => (
              <div key={ci} style={{ position: 'absolute', left: bx + ci * T, top: y + 50, width: T, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GOLD, lineHeight: 1.2, opacity: ease(f, pre[2], 12) }}>{cl}</div>
            ))}
            <svg style={{ position: 'absolute', left: bx, top: ty, overflow: 'visible' }} width={BW} height={BW}>
              {PL.map((bl, ri) => PL.map((gl, ci) => {
                const k = pl + bl + gl;
                const st = style(k);
                const tx = ci * T + 3, tyy = ri * T + 3, w = T - 6;
                const lane = (c: string) => 'LMR'.indexOf(c);
                return (
                  <g key={k}>
                    <rect x={tx} y={tyy} width={w} height={w} rx={12} fill={st.fill} stroke={st.stroke} strokeWidth={st.sw} />
                    {[1, 2].map((d) => <line key={d} x1={tx + (w * d) / 3} y1={tyy + 8} x2={tx + (w * d) / 3} y2={tyy + w - 8} stroke={C.line} strokeWidth={2} opacity={st.dots} />)}
                    {[pl, bl, gl].map((c, di) => <circle key={di} cx={tx + (w / 3) * (lane(c) + 0.5)} cy={tyy + (w / 4) * (di + 1)} r={9} fill={BIRDS[di]} opacity={st.dots} />)}
                  </g>
                );
              }))}
            </svg>
          </div>
        );
      })}
      {PL.map((rl, ri) => (
        <div key={ri} style={{ position: 'absolute', left: x, top: ty + ri * T + 14, width: 46, textAlign: 'center', fontSize: 48, fontWeight: 900, color: BLUE, lineHeight: 1.2, opacity: ease(f, pre[1], 12) }}>{rl}</div>
      ))}
    </div>
  );
};

/** Tally cards: birds in the middle part = 0..3. `vals[i]` = [start, text] or undefined. */
export const Tally: React.FC<{ x: number; y: number; vals: ([number, string] | undefined)[]; pulse?: number[]; start?: number; o?: number }> = ({ x, y, vals, pulse = [], start = 0, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o * ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: x, top: y - 62, width: 870, fontSize: 38, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>good cases, by birds in the middle part:</div>
      {[0, 1, 2, 3].map((i) => {
        const v = vals[i];
        const pl = pulse[i] !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 40))) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 218, top: y, width: 200, height: 130, boxSizing: 'border-box', background: '#fff', borderRadius: 24, border: `5px solid ${pl > 0.05 ? C.violet : C.line}`, transform: `scale(${1 + 0.08 * pl})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', textAlign: 'center' }}>
            <div style={{ fontSize: 52, fontWeight: 900, color: C.violet, lineHeight: 1.1, paddingTop: 6 }}>{i}</div>
            <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.2, opacity: v ? ease(f, v[0], 10) : 0 }}>{v ? v[1] : ''}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- question card + choices
export const CHOICES = ['\\dfrac{7}{27}', '\\dfrac{1}{3}', '\\dfrac{13}{27}', '\\dfrac{1}{2}', '\\dfrac{20}{27}'];
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show?: number; light?: (i: number) => number; bad?: (i: number) => number; dim?: boolean }> = ({ x, y, size = 52, w = 960, gap = 16, show = 0, light = () => NEVER, bad = () => NEVER, dim = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: ease(f, show, 10) }}>
      {CHOICES.map((c, i) => {
        const lit = ease(f, light(i), 8);
        const bd = ease(f, bad(i), 8);
        const col = bd > 0 ? C.red : C.violet;
        const on = Math.max(lit, bd);
        return (
          <div key={i} style={{ opacity: dim ? 0.55 + 0.45 * on : 1, transform: `scale(${1 + 0.05 * on})`, background: bd > 0 ? 'rgba(239,67,67,0.10)' : '#fff', border: `5px solid ${on > 0 ? col : C.line}`, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: on > 0 ? col : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[] }> = ({ x, y, w, size = 46, marks = [NEVER, NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Three points are chosen <Mark on={marks[0]}>independently and at random</Mark> on a segment of <Mark on={marks[1]}>length <Tex tex="1" size={size} /></Mark>. What is the probability that the <Mark on={marks[2]}>middle one</Mark> of the three points lies in the <Mark on={marks[3]}>middle third</Mark> of the segment?
  </div>
);
