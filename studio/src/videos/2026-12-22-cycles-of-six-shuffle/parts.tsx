import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-cycles-of-six-shuffle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);

export const CG = '#0cc281';
export const CP = '#7b61ff';
export const CO = '#f59f0a';
export const CB = '#3c83f6';
export const GREY = '#8a91a0';
export const SLATE = '#5b6b8c';
export const CYC = [CG, CP, CO, CB];

type P = [number, number];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
const norm = (v: P): P => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};
const rot = (u: P, t: number): P => [u[0] * Math.cos(t) - u[1] * Math.sin(t), u[0] * Math.sin(t) + u[1] * Math.cos(t)];

// ---------------------------------------------------------------- geometry
export type Geo = { cx: number; cy: number; R: number; nr: number; n: number; a0: number };
export const G6: Geo = { cx: 560, cy: 470, R: 260, nr: 46, n: 6, a0: -90 };
export const pos = (g: Geo, k: number): P => {
  const a = ((g.a0 + (360 / g.n) * (k - 1)) * Math.PI) / 180;
  return [g.cx + g.R * Math.cos(a), g.cy + g.R * Math.sin(a)];
};

type Path = { d: string; head: string };

const arrowPath = (g: Geo, a: number, b: number, bend = 0.22): Path => {
  const nr = g.nr;
  const hl = nr * 0.55;
  const hw = nr * 0.3;
  const p0 = pos(g, a);
  const mk = (tip: P, dir: P) => {
    const base = sub(tip, mul(dir, hl));
    const n: P = [-dir[1], dir[0]];
    const l = add(base, mul(n, hw));
    const r = sub(base, mul(n, hw));
    return `${tip[0]},${tip[1]} ${l[0]},${l[1]} ${r[0]},${r[1]}`;
  };
  if (a === b) {
    let u = norm(sub(p0, [g.cx, g.cy]));
    if (u[1] < -0.95) u = rot(u, 0.9); // keep the top node's loop clear of the chapter pill
    const s = add(p0, mul(rot(u, -0.7), nr + 2));
    const e = add(p0, mul(rot(u, 0.7), nr + 2));
    const c1 = add(p0, mul(rot(u, -0.5), nr * 3.2));
    const c2 = add(p0, mul(rot(u, 0.5), nr * 3.2));
    const dir = norm(sub(e, c2));
    const e2 = sub(e, mul(dir, hl * 0.8));
    return { d: `M${s[0]},${s[1]} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${e2[0]},${e2[1]}`, head: mk(e, dir) };
  }
  const p1 = pos(g, b);
  const mid = mul(add(p0, p1), 0.5);
  const t = sub(p1, p0);
  const len = Math.hypot(t[0], t[1]);
  const nrm: P = [-t[1] / len, t[0] / len];
  const c = add(mid, mul(nrm, bend * len));
  const s = add(p0, mul(norm(sub(c, p0)), nr + 3));
  const d1 = norm(sub(p1, c));
  const tip = sub(p1, mul(d1, nr + 3));
  const e2 = sub(tip, mul(d1, hl * 0.8));
  return { d: `M${s[0]},${s[1]} Q${c[0]},${c[1]} ${e2[0]},${e2[1]}`, head: mk(tip, d1) };
};

export type ArrSpec = {
  a: number;
  b: number;
  color: string;
  start: number;
  dur?: number;
  end?: number;
  op?: number;
  dash?: boolean;
  w?: number;
  tint?: [number, string];
};
export type NodeFx = { fill?: string; stroke?: string; op?: number; ring?: string };

const Arr: React.FC<{ g: Geo; s: ArrSpec }> = ({ g, s }) => {
  const f = useCurrentFrame();
  const dur = s.dur ?? 14;
  const p = ease(f, s.start, dur);
  if (p <= 0) return null;
  const o = (s.op ?? 1) * (s.end === undefined ? 1 : 1 - ease(f, s.end, 10));
  if (o <= 0) return null;
  const col = s.tint && f >= s.tint[0] ? s.tint[1] : s.color;
  const { d, head } = arrowPath(g, s.a, s.b);
  const w = s.w ?? Math.max(4, g.nr * 0.17);
  if (s.dash) {
    return (
      <g opacity={o * p}>
        <path d={d} fill="none" stroke={col} strokeWidth={w} strokeDasharray={`${g.nr * 0.3} ${g.nr * 0.25}`} strokeLinecap="round" />
        <polygon points={head} fill={col} />
      </g>
    );
  }
  return (
    <g opacity={o}>
      <path d={d} pathLength={1} fill="none" stroke={col} strokeWidth={w} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinecap="round" />
      {p > 0.88 && <polygon points={head} fill={col} />}
    </g>
  );
};

/** The arrow circle (inner <g>, to place inside any svg). */
export const FigG: React.FC<{ g: Geo; arrows: ArrSpec[]; nodeStart?: (k: number) => number; node?: (k: number) => NodeFx; numbers?: boolean; op?: number }> = ({
  g, arrows, nodeStart, node, numbers = true, op = 1,
}) => {
  const f = useCurrentFrame();
  const ks = Array.from({ length: g.n }, (_, i) => i + 1);
  return (
    <g opacity={op}>
      {arrows.map((s, i) => <Arr key={i} g={g} s={s} />)}
      {ks.map((k) => {
        const [x, y] = pos(g, k);
        const fx = node?.(k) ?? {};
        const sc = nodeStart ? pop(f, nodeStart(k), 30) : 1;
        if (sc <= 0) return null;
        return (
          <g key={k} opacity={fx.op ?? 1} transform={`translate(${x} ${y}) scale(${sc})`}>
            {fx.ring && <circle r={g.nr + 14} fill="none" stroke={fx.ring} strokeWidth={7} opacity={0.9} />}
            <circle r={g.nr} fill={fx.fill ?? '#fff'} stroke={fx.stroke ?? SLATE} strokeWidth={Math.max(3, g.nr * 0.11)} />
            {numbers && (
              <text textAnchor="middle" dominantBaseline="central" y={2} fontSize={g.nr * 1.15} fontWeight={900} fill={C.ink}>
                {k}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

export const Fig: React.FC<React.ComponentProps<typeof FigG>> = (p) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    <FigG {...p} />
  </svg>
);

// ---------------------------------------------------------------- text blocks
export const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));

/** Absolutely positioned block that fades up at `start` and out at `end`. */
export const Box: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, w, start, end, align = 'left', style, children,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: align === 'center' && w ? x - w / 2 : x,
        top: y,
        width: w,
        textAlign: align,
        opacity: o,
        transform: `translateY(${(1 - o) * 18}px)`,
        whiteSpace: w ? 'normal' : 'nowrap',
        lineHeight: 1.25,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const T: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({
  x, y, start, end, tex, size = 56, color = C.ink, w, align,
}) => (
  <Box x={x} y={y} start={start} end={end} w={w} align={align}>
    <Tex tex={tex} size={size} color={color} />
  </Box>
);

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({
  x, y, w, start, end, color = C.violet, size = 52, children,
}) => (
  <Box x={x} y={y} w={w} start={start} end={end} style={{ boxSizing: 'border-box', background: '#fff', borderRadius: 26, border: `6px solid ${color}`, padding: '14px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
    {children}
  </Box>
);

export const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 50, children }) => (
  <Box x={x} y={y} start={start} end={end} style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900 }}>
    {children}
  </Box>
);

export const ChoiceChip: React.FC<{ x: number; y: number; start: number; letter: string; tex: string; green?: number }> = ({ x, y, start, letter, tex, green }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0) return null;
  const g = green === undefined ? 0 : ease(f, green, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 18}px)`, display: 'flex', alignItems: 'center', gap: 14, background: g > 0.5 ? '#dcfce9' : '#fff', border: `5px solid ${g > 0.5 ? C.green : C.line}`, borderRadius: 22, padding: '8px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 40, fontWeight: 900, color: g > 0.5 ? C.green : C.muted }}>{letter}</span>
      <Tex tex={tex} size={52} />
    </div>
  );
};

export const CHOICES: [string, string][] = [['A', '2'], ['B', '\\dfrac{49}{20}'], ['C', '\\dfrac52'], ['D', '3'], ['E', '\\dfrac72']];

/** The five choices in two rows (A B C / D E). `start(i)` = frame each appears. */
export const ChoiceGrid: React.FC<{ x: number; y: number; start: (i: number) => number; dx?: number; dy?: number; green?: number }> = ({ x, y, start, dx = 290, dy = 120, green }) => (
  <>
    {CHOICES.map(([l, t], i) => (
      <ChoiceChip key={l} x={x + (i % 3) * dx} y={y + Math.floor(i / 3) * dy} start={start(i)} letter={l} tex={t} green={l === 'B' ? green : undefined} />
    ))}
  </>
);

/** Shared question text (card) */
export const QText: React.FC<{ x: number; y: number; w: number; size?: number; start: number; second?: boolean }> = ({ x, y, w, size = 48, start, second = true }) => (
  <Card x={x} y={y} w={w} start={start} size={size} color={C.line}>
    The numbers 1, 2, 3, 4, 5, 6 are shuffled at random.
    {second && <div style={{ fontSize: size - 6, color: C.muted, fontWeight: 700 }}>All 720 shuffles are equally likely.</div>}
  </Card>
);

export const Mark: React.FC<{ x: number; y: number; start: number; ok?: boolean; size?: number }> = ({ x, y, start, ok = true, size = 60 }) => (
  <Box x={x} y={y} start={start} style={{ fontSize: size, fontWeight: 900, color: ok ? C.green : C.red }}>
    {ok ? '✓' : '✗'}
  </Box>
);

/** Free-target strip: chips 1..6; `used[k]` = frame the chip greys out; `glow` = [k, from, to]; `outline` = [from, to] for the free chips. */
export const Strip: React.FC<{ x: number; y: number; start: number; used?: Record<number, number>; glow?: [number, number, number][]; outline?: [number, number] }> = ({ x, y, start, used = {}, glow = [], outline }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, marginBottom: 8 }}>free targets</div>
      <div style={{ display: 'flex', gap: 16 }}>
        {[1, 2, 3, 4, 5, 6].map((k) => {
          const u = used[k] !== undefined ? ease(f, used[k], 8) : 0;
          const gl = glow.some(([gk, a, b]) => gk === k && f >= a && f < b);
          const ol = outline && f >= outline[0] && f < outline[1] && u < 0.5;
          const col = gl ? C.green : ol ? C.violet : C.line;
          return (
            <div key={k} style={{ width: 96, height: 96, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${u > 0.5 ? C.line : col}`, background: gl ? '#dcfce9' : u > 0.5 ? '#e9ebf1' : '#fff', opacity: u > 0.5 ? 0.55 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: u > 0.5 ? C.muted : C.ink, transform: gl ? 'scale(1.1)' : 'none', boxShadow: gl ? '0 0 24px rgba(33,196,93,0.55)' : 'none' }}>
              {k}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** One log column: "step j / k free / 1/k / check". */
export const LogCol: React.FC<{ j: number; k: number; start: number; end?: number; closed?: boolean; y?: number }> = ({ j, k, start, end, closed, y = 290 }) => (
  <Box x={1010 + (j - 1) * 145} y={y} w={135} align="center" start={start} end={end}>
    <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>step {j}</div>
    <div style={{ fontSize: 40, fontWeight: 800 }}>{k} free</div>
    <Tex tex={`\\dfrac{1}{${k}}`} size={52} color={closed ? C.green : C.violet} />
    {closed && <div style={{ color: C.green, fontSize: 56, fontWeight: 900, lineHeight: 1 }}>✓</div>}
  </Box>
);

export const Ring: React.FC<{ x: number; y: number; r?: number; color: string; start: number; end?: number }> = ({ x, y, r = 66, color, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <circle cx={x} cy={y} r={r + (1 - o) * 20} fill="none" stroke={color} strokeWidth={8} strokeDasharray="16 12" />
    </svg>
  );
};

/** Small number badge. */
export const Tag: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = C.violet, children }) => (
  <Box x={x - 36} y={y - 36} start={start}>
    <div style={{ width: 72, height: 72, borderRadius: 36, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>{children}</div>
  </Box>
);
