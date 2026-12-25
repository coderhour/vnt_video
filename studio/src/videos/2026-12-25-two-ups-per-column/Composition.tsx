import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at as L } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Check, Choices, Mark, Text } from '../../lib/ui';

export const SLUG = '2026-12-25-two-ups-per-column';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;
const GREY = '#b9bfcc';

// ---------------------------------------------------------------- figure geometry
type G = { n: number; u: number; ox: number; oy: number };
type Pt = [number, number];
const MAIN: G = { n: 5, u: 100, ox: 170, oy: 700 };
const VAR: G = { n: 4, u: 125, ox: 170, oy: 700 };
const P = (g: G, x: number, y: number): Pt => [g.ox + g.u * x, g.oy - g.u * y];

const GOOD = [1, 0, 2, 1, 1, 0];
const BAD = [0, 3, 0, 1, 1, 0];
const SHORT: Pt[] = [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2], [4, 2], [5, 2]];
const VSHORT: Pt[] = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [4, 1]];

/** Vertices of the path whose up-count in column i is cols[i]. */
const ptsOf = (cols: number[]): Pt[] => {
  let x = 0, y = 0;
  const p: Pt[] = [[0, 0]];
  cols.forEach((c, i) => {
    if (c) { y += c; p.push([x, y]); }
    if (i < cols.length - 1) { x += 1; p.push([x, y]); }
  });
  return p;
};
const gcol = (c: number) => (c >= 3 ? C.red : c === 2 ? C.violet : c === 1 ? C.primary : GREY);

const win = (f: number, a: number, b = NEVER) => ease(f, a, 10) * (1 - ease(f, b, 10));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const Fig: React.FC<{ g: G }> = ({ g }) => (
  <g>
    {range(g.n + 1).map((i) => (
      <g key={i}>
        <line x1={P(g, i, 0)[0]} y1={P(g, i, 0)[1]} x2={P(g, i, g.n)[0]} y2={P(g, i, g.n)[1]} stroke={C.line} strokeWidth={4} />
        <line x1={P(g, 0, i)[0]} y1={P(g, 0, i)[1]} x2={P(g, g.n, i)[0]} y2={P(g, g.n, i)[1]} stroke={C.line} strokeWidth={4} />
        <text x={P(g, i, 0)[0]} y={P(g, i, 0)[1] + 52} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">{i}</text>
        <text x={P(g, 0, i)[0] - 42} y={P(g, 0, i)[1] + 16} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">{i}</text>
      </g>
    ))}
    {range(g.n + 1).flatMap((x) => range(g.n + 1).map((y) => <circle key={`${x}-${y}`} cx={P(g, x, y)[0]} cy={P(g, x, y)[1]} r={9} fill={C.muted} />))}
    <circle cx={P(g, 0, 0)[0]} cy={P(g, 0, 0)[1]} r={20} fill={C.primary} />
    <circle cx={P(g, g.n, g.n)[0]} cy={P(g, g.n, g.n)[1]} r={20} fill={C.violet} />
  </g>
);

const Seg: React.FC<{ g: G; a: Pt; b: Pt; color: string; w?: number; o?: number }> = ({ g, a, b, color, w = 12, o = 1 }) => (
  <line x1={P(g, ...a)[0]} y1={P(g, ...a)[1]} x2={P(g, ...b)[0]} y2={P(g, ...b)[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />
);

/** Polyline through grid points, drawn on as p goes 0 to 1. */
const Poly: React.FC<{ g: G; pts: Pt[]; p?: number; col?: (a: Pt, b: Pt) => string; w?: number; o?: number }> = ({ g, pts, p = 1, col = () => C.primary, w = 12, o = 1 }) => {
  const segs = pts.length - 1;
  return (
    <g>
      {range(segs).map((i) => {
        const fr = Math.max(0, Math.min(1, p * segs - i));
        if (fr <= 0) return null;
        const a = pts[i], b = pts[i + 1];
        return <Seg key={i} g={g} a={a} b={[a[0] + (b[0] - a[0]) * fr, a[1] + (b[1] - a[1]) * fr]} color={col(a, b)} w={w} o={o} />;
      })}
    </g>
  );
};

/** A path from up-counts, up steps coloured by how many are in their column. */
const PathSvg: React.FC<{ g: G; cols: number[]; p?: number; grey?: boolean; o?: number }> = ({ g, cols, p = 1, grey, o = 1 }) => (
  <Poly g={g} pts={ptsOf(cols)} p={p} o={o} w={grey ? 12 : 14} col={(a, b) => (grey ? GREY : a[0] === b[0] ? gcol(cols[a[0]]) : C.primary)} />
);

const posAlong = (g: G, pts: Pt[], p: number): Pt => {
  const segs = pts.length - 1;
  const t = Math.max(0, Math.min(segs - 1e-9, p * segs));
  const i = Math.floor(t), fr = t - i;
  return P(g, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * fr, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * fr);
};

const Band: React.FC<{ g: G; i: number; color: string; o: number }> = ({ g, i, color, o }) => (
  <rect x={P(g, i, 0)[0] - 36} y={P(g, i, g.n)[1] - 34} width={72} height={g.u * g.n + 68} rx={22} fill={color} opacity={o} />
);

const Pulse: React.FC<{ g: G; at: Pt; a: number; color: string }> = ({ g, at, a, color }) => {
  const f = useCurrentFrame();
  const t = f - a;
  if (t < 0 || t > 70) return null;
  const k = (t % 35) / 35;
  return <circle cx={P(g, ...at)[0]} cy={P(g, ...at)[1]} r={24 + 40 * k} fill="none" stroke={color} strokeWidth={8} opacity={1 - k} />;
};

/** One box per column under the axis; null = empty slot. */
const Boxes: React.FC<{ g: G; vals: (number | null)[]; a: number; pulse?: number[]; pa?: number }> = ({ g, vals, a, pulse = [], pa = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12);
  return (
    <g opacity={o}>
      {vals.map((v, i) => {
        const [cx, cy] = P(g, i, 0);
        const pl = pulse.includes(i) && f >= pa ? 0.5 + 0.5 * Math.sin((f - pa) / 4) : 0;
        return (
          <g key={i}>
            <rect x={cx - 34} y={cy + 76} width={68} height={62} rx={14} fill={v === null ? '#fff' : v >= 3 ? 'rgba(239,67,67,.14)' : v === 2 ? C.violetSoft : v === 1 ? C.primarySoft : '#eef0f5'}
              stroke={pl > 0 ? C.amber : v === null ? C.line : gcol(v)} strokeWidth={pl > 0 ? 4 + 5 * pl : 4} strokeDasharray={v === null ? '8 6' : undefined} />
            {v !== null && <text x={cx} y={cy + 124} fontSize={50} fontWeight={900} fill={v === 0 ? C.muted : gcol(v)} textAnchor="middle">{v}</text>}
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- text helpers
const Tw: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; weight?: number; a: number; b?: number; children: React.ReactNode }> = ({ a, b = NEVER, ...r }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return <Text {...r} style={{ opacity: o, transform: `translateY(${(1 - o) * 18}px)`, whiteSpace: 'nowrap' }} />;
};
const TexW: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; a: number; b?: number }> = ({ tex, size = 60, color, ...r }) => (
  <Tw w={980} {...r}><Tex tex={tex} size={size} color={color} /></Tw>
);

const Badge: React.FC<{ x: number; y: number; start: number; text: string; chimeAt: number }> = ({ x, y, start, text, chimeAt }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 50px', fontSize: 96, fontWeight: 900, transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,.35)', whiteSpace: 'nowrap' }}>{text}</div>
      )}
    </>
  );
};
const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const QCard: React.FC<{ x: number; y: number; size: number; variant?: boolean; marks?: [number, number]; tight?: boolean }> = ({ x, y, size, variant, marks = [NEVER, NEVER] }) => {
  const f = useCurrentFrame();
  const N = variant ? 4 : 5;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 30px', fontSize: size, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,.08)', opacity: ease(f, 0, 10) }}>
      A path goes from (0, 0) to ({N}, {N}). Each step moves 1 unit right or 1 unit up.{' '}
      <Mark on={marks[0]}>The path never makes more than 2 up steps at the same x-value.</Mark>{' '}
      <Mark on={marks[1]}>How many such paths are there?</Mark>
    </div>
  );
};
const CHOICES = ['126', '136', '210', '246', '252'];

// slots of "→ ↑" steps
const Slots: React.FC<{ x: number; y: number; n: number; arrows: string[]; times: number[]; a: number; hold?: number }> = ({ x, y, n, arrows, times, a }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        const on = f >= times[i];
        const up = arrows[i] === '↑';
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 88, top: y, width: 76, height: 84, borderRadius: 16, border: `4px ${on ? 'solid' : 'dashed'} ${on ? (up ? C.violet : C.muted) : C.line}`, background: on && up ? C.violetSoft : '#fff', opacity: ease(f, a + i, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: up ? C.violet : C.muted, boxSizing: 'border-box' }}>
            {on ? arrows[i] : ''}
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- the cut-and-rejoin figure
/** A short path with `h` ups cut in at column c. r: red block moved out to the side (0..1); k: the tail dropped by h (0..1). */
const Lifter: React.FC<{ g: G; short: Pt[]; c: number; r: number; k: number; h?: number; outX: number }> = ({ g, short, c, r, k, h = 3, outX }) => {
  let idx = 0;
  short.forEach((p, i) => { if (p[0] === c) idx = i; });
  const yc = short[idx][1];
  const head = short.slice(0, idx + 1);
  const tail = short.slice(idx).map((p): Pt => [p[0], p[1] + h * (1 - k)]);
  const ax = c + (outX - c) * r, ay = yc + (0.5 - yc) * r;
  return (
    <g>
      <Poly g={g} pts={head} />
      <Poly g={g} pts={tail} />
      <Seg g={g} a={[ax, ay]} b={[ax, ay + h]} color={C.red} w={16} o={1 - 0.45 * r} />
    </g>
  );
};

// ---------------------------------------------------------------- case-table (Solution 1)
const CaseRows: React.FC<{ rows: { tex: string; a: number }[]; la: number[] }> = ({ rows, la }) => {
  const labels = ['no doubles', 'one double', 'two doubles'];
  return (
    <>
      {labels.map((t, i) => (
        <Tw key={i} x={900} y={230 + i * 100} w={340} size={44} color={C.muted} a={la[i]}>{t}</Tw>
      ))}
      {rows.map((r, i) => r && <TexW key={i} x={1250} y={216 + i * 100} tex={r.tex} size={56} a={r.a} />)}
    </>
  );
};

// ================================================================ scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const s = ease(f, l1, 12);
  return (
    <>
      <Svg>
        <Fig g={MAIN} />
        <PathSvg g={MAIN} cols={BAD} grey />
        <Seg g={MAIN} a={[1, 0]} b={[1, 3]} color={C.red} w={18} o={s} />
      </Svg>
      <Tw x={950} y={300} w={800} size={200} weight={900} color={s > 0.5 ? C.red : C.ink} a={0}>252?</Tw>
      <div style={{ position: 'absolute', left: 950, top: 435, width: ease(f, l1, 10) * 460, height: 14, background: C.red, borderRadius: 7 }} />
      <Tw x={950} y={580} w={900} size={56} color={C.red} a={L(scene, 1, 0.3)}>too many ups at once</Tw>
    </>
  );
};

const Pulses: React.FC<{ g: G; a: number }> = ({ g, a }) => (
  <>
    <Pulse g={g} at={[0, 0]} a={a} color={C.primary} />
    <Pulse g={g} at={[g.n, g.n]} a={a} color={C.violet} />
  </>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig g={MAIN} /><Pulses g={MAIN} a={L(scene, 0, 0.45)} /></Svg>
    <QCard x={900} y={110} size={44} marks={[L(scene, 2, 0.25), L(scene, 3, 0)]} />
    <Choices x={900} y={545} start={(i) => 20 + i * 5} items={CHOICES} />
    <Tw x={900} y={680} w={400} size={56} color={C.primary} a={L(scene, 1, 0.45)}>→ 1 unit</Tw>
    <Tw x={1300} y={680} w={400} size={56} color={C.violet} a={L(scene, 1, 0.7)}>↑ 1 unit</Tw>
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = L(scene, 1, 0), a2 = L(scene, 2, 0);
  const lit = (i: number) => L(scene, 2, 0.25 + 0.07 * i);
  return (
    <>
      <Svg>
        <Fig g={MAIN} />
        <Band g={MAIN} i={1} color={C.red} o={0.18 * win(f, a1 + 25, a2)} />
        <PathSvg g={MAIN} cols={BAD} p={ease(f, a1, 40)} o={1 - ease(f, a2, 10)} />
        {range(6).map((i) => (
          <Band key={i} g={MAIN} i={i} color={C.violet} o={0.22 * ease(f, lit(i), 8) * (1 - 0.5 * (i === 5 ? 0 : ease(f, lit(5) + 30, 20)))} />
        ))}
        {f > lit(5) && f < lit(5) + 90 && <rect x={P(MAIN, 5, 0)[0] - 42} y={P(MAIN, 5, 5)[1] - 40} width={84} height={580} rx={24} fill="none" stroke={C.violet} strokeWidth={4 + 5 * Math.sin((f - lit(5)) / 4) ** 2} />}
      </Svg>
      <Tw x={900} y={140} w={700} size={64} color={C.violet} a={0} b={a1}>Hi, I'm Vantee.</Tw>
      <Tw x={900} y={170} w={600} size={72} color={C.red} a={a1 + 30} b={a2}>3 ups ✕</Tw>
      <Tw x={900} y={290} w={800} size={64} color={C.green} a={a1 + 60} b={a2}>0, 1 or 2 ups ✓</Tw>
      <Tw x={900} y={200} w={800} size={90} color={C.violet} a={L(scene, 2, 0.8)}>6 columns</Tw>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig g={MAIN} /></Svg>
    <QCard x={900} y={96} size={38} />
    <Choices x={900} y={420} start={() => 0} items={CHOICES} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.65)', transformOrigin: '1400px 505px' }}>
      <Countdown scene={scene} seconds={5} x={1400} y={765} tick={TICK} />
    </div>
  </>
);

const SolCode: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pts = ptsOf(GOOD);
  const t = (i: number) => L(scene, 2, 0.35 + 0.09 * i);
  const vals = GOOD.map((v, i) => (f >= t(i) ? v : null));
  const wk = interpolate(f, [L(scene, 3, 0.08), L(scene, 3, 0.9)], [0, 1], clamp);
  const [wx, wy] = posAlong(MAIN, pts, wk);
  return (
    <>
      <Svg>
        <Fig g={MAIN} />
        {GOOD.map((v, i) => <Band key={i} g={MAIN} i={i} color={gcol(v)} o={0.25 * ease(f, t(i), 4) * (1 - ease(f, t(i) + 14, 20))} />)}
        <PathSvg g={MAIN} cols={GOOD} p={interpolate(f, [0, L(scene, 0, 0.9)], [0, 1], clamp)} />
        <Boxes g={MAIN} vals={vals} a={L(scene, 1, 0.2)} />
        {f >= L(scene, 3, 0.05) && f < L(scene, 4, 0) && <circle cx={wx} cy={wy} r={20} fill={C.amber} stroke="#fff" strokeWidth={5} />}
      </Svg>
      <Tw x={900} y={170} w={900} size={56} color={C.muted} a={L(scene, 1, 0.2)}>ups in each column</Tw>
      <TexW x={900} y={300} tex={'\\square+\\square+\\square+\\square+\\square+\\square=5'} size={64} a={L(scene, 4, 0.1)} />
      <TexW x={900} y={440} tex={'\\text{each }\\square\\text{ is }0,\\ 1\\text{ or }2'} size={56} a={L(scene, 4, 0.5)} />
    </>
  );
};

const ZERO: number[] = [1, 1, 1, 0, 1, 1];
const SolNone: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => L(scene, 1, 0.1 + 0.11 * (i === 3 ? 5.6 : i > 3 ? i - 1 : i));
  const filled = f >= t(3);
  const l2 = L(scene, 2, 0);
  const pos = Math.round(interpolate(f, [l2 + 10, l2 + 40, l2 + 100], [3, 0, 5], clamp));
  const cols = f < l2 + 10 ? ZERO : range(6).map((i) => (i === pos ? 0 : 1));
  const vals = filled ? cols : range(6).map((i) => (f >= t(i) ? ZERO[i] : null));
  return (
    <>
      <Svg>
        <Fig g={MAIN} />
        {filled && <PathSvg g={MAIN} cols={cols} />}
        <Boxes g={MAIN} vals={vals} a={L(scene, 1, 0)} />
      </Svg>
      <Tw x={900} y={120} w={900} size={64} color={C.violet} a={0}>How many 2s?</Tw>
      <CaseRows la={[L(scene, 0, 0.5), L(scene, 0, 0.65), L(scene, 0, 0.8)]} rows={[{ tex: '=6', a: L(scene, 2, 0.8) }]} />
    </>
  );
};

const SolOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = 0;
  const pos = Math.round(interpolate(f, [a0 + 10, a0 + 85, a0 + 100, a0 + 125], [0, 5, 5, 0], clamp));
  const ONE = [2, 1, 0, 1, 1, 0];
  const order = [1, 3, 4, 2, 5];
  const t = (i: number) => L(scene, 1, 0.15 + 0.13 * order.indexOf(i));
  const done = f >= t(5);
  const vals: (number | null)[] = f < L(scene, 1, 0)
    ? range(6).map((i) => (i === pos ? 2 : null))
    : range(6).map((i) => (i === 0 ? 2 : f >= t(i) ? ONE[i] : null));
  return (
    <>
      <Svg>
        <Fig g={MAIN} />
        {done && <PathSvg g={MAIN} cols={ONE} />}
        <Boxes g={MAIN} vals={vals} a={0} pulse={[2, 5]} pa={L(scene, 2, 0.05)} />
      </Svg>
      <CaseRows la={[0, 0, 0]} rows={[{ tex: '=6', a: 0 }, { tex: '6\\times10=60', a: L(scene, 3, 0.2) }]} />
      <Tw x={900} y={560} w={600} size={64} color={C.violet} a={L(scene, 0, 0.5)} b={L(scene, 1, 0)}>6 choices</Tw>
      <Tw x={900} y={560} w={900} size={52} color={C.ink} a={L(scene, 1, 0.5)} b={L(scene, 2, 0)}>3 singles, 2 empty</Tw>
      <TexW x={900} y={550} tex={'(5\\times4)\\div2=10'} size={64} a={L(scene, 2, 0.35)} />
      <Tw x={900} y={670} w={980} size={48} color={C.muted} a={L(scene, 2, 0.6)}>columns 2, 5 or 5, 2: same pair</Tw>
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seq = [1, 3, 5, 4];
  const l1 = L(scene, 1, 0);
  const si = f < l1 + 5 ? -1 : Math.min(3, Math.floor(interpolate(f, [l1 + 8, l1 + 110], [0, 3.99], clamp)));
  const vals: (number | null)[] = range(6).map((i) => (i === 0 || i === 2 ? (f >= L(scene, 0, i === 0 ? 0.25 : 0.4) ? 2 : null) : si < 0 ? null : i === seq[si] ? 1 : 0));
  const cols = [2, 0, 2, 0, 1, 0];
  return (
    <>
      <Svg>
        <Fig g={MAIN} />
        {f >= l1 + 120 && <PathSvg g={MAIN} cols={cols} />}
        <Boxes g={MAIN} vals={vals} a={0} />
      </Svg>
      <CaseRows la={[0, 0, 0]} rows={[{ tex: '=6', a: 0 }, { tex: '=60', a: 0 }, { tex: '15\\times4=60', a: L(scene, 2, 0.2) }]} />
      <TexW x={900} y={560} tex={'(6\\times5)\\div2=15'} size={56} a={L(scene, 0, 0.55)} b={L(scene, 4, 0)} />
      <Tw x={900} y={650} w={600} size={52} color={C.violet} a={L(scene, 1, 0.3)} b={L(scene, 4, 0)}>4 choices</Tw>
      <TexW x={900} y={720} tex={'2+2+2=6>5\\ \\times'} size={56} color={C.red} a={L(scene, 3, 0.35)} b={L(scene, 4, 0)} />
      <TexW x={900} y={540} tex={'6+60+60'} size={84} color={C.green} a={L(scene, 4, 0.1)} />
      <TexW x={900} y={540} tex={'6+60+60=126'} size={84} color={C.green} a={L(scene, 4, 0.5)} />
      <Badge x={900} y={690} start={L(scene, 4, 0.75)} chimeAt={L(scene, 4, 1)} text="A · 126" />
    </>
  );
};

const SolAll: SceneComponent = ({ scene }) => {
  const steps = ['→', '↑', '↑', '↑', '→', '→', '↑', '→', '↑', '→'];
  const ups = [1, 2, 3, 6, 8];
  const times = steps.map((_, i) => (ups.includes(i) ? L(scene, 1, 0.4 + 0.07 * ups.indexOf(i)) : L(scene, 1, 0.8)));
  return (
    <>
      <Svg><Fig g={MAIN} /><PathSvg g={MAIN} cols={BAD} grey /></Svg>
      <TexW x={900} y={120} tex={'\\text{all paths}-\\text{bad paths}'} size={64} a={L(scene, 0, 0.5)} />
      <Slots x={900} y={270} n={10} arrows={steps} times={times} a={L(scene, 1, 0.1)} />
      <Tw x={900} y={375} w={900} size={44} color={C.muted} a={L(scene, 1, 0.55)}>ten steps, we choose which are ups</Tw>
      <TexW x={900} y={450} tex={'\\dbinom{10}{5}=\\dfrac{10\\cdot9\\cdot8\\cdot7\\cdot6}{5\\cdot4\\cdot3\\cdot2\\cdot1}=252'} size={56} a={L(scene, 2, 0.15)} />
      <TexW x={900} y={660} tex={'252-\\text{bad}=\\,?'} size={72} a={L(scene, 2, 0.6)} />
    </>
  );
};

const SolOnce: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cell = (i: number) => ({ x: 900 + i * 96, y: 330 });
  const a1 = L(scene, 1, 0.2), a2 = L(scene, 1, 0.45);
  return (
    <>
      <Svg>
        <Fig g={MAIN} />
        <Band g={MAIN} i={1} color={C.red} o={0.18} />
        <PathSvg g={MAIN} cols={BAD} />
        {range(6).map((i) => {
          const c = cell(i);
          const block = i < 3 ? ease(f, a1, 10) : i < 6 ? ease(f, a2, 10) : 0;
          return (
            <rect key={i} x={c.x} y={c.y} width={84} height={84} rx={16} fill={block ? 'rgba(239,67,67,.2)' : '#fff'} stroke={i === 5 ? C.red : block ? C.red : C.line} strokeWidth={4} strokeDasharray={i === 5 ? '8 6' : undefined} opacity={i === 5 ? ease(f, a2, 10) : ease(f, L(scene, 1, 0), 10)} />
          );
        })}
      </Svg>
      <Tw x={900} y={140} w={900} size={64} color={C.red} a={0} b={L(scene, 1, 0)}>3 or more ups</Tw>
      <Tw x={900} y={220} w={900} size={48} color={C.muted} a={L(scene, 1, 0.1)}>5 ups in a whole path</Tw>
      <TexW x={900} y={450} tex={'3+3=6>5\\ \\times'} size={72} color={C.red} a={L(scene, 1, 0.65)} />
      <Tw x={900} y={620} w={980} size={64} color={C.violet} a={L(scene, 2, 0.3)}>exactly 1 tall column</Tw>
      <Tw x={900} y={710} w={980} size={48} color={C.muted} a={L(scene, 2, 0.6)}>so nothing is counted twice</Tw>
    </>
  );
};

const SolLift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const r = interpolate(f, [40, 60, l2 + 40, l2 + 60, l2 + 90, l2 + 105, l2 + 150, l2 + 170], [0, 1, 1, 0, 0, 1, 1, 0], clamp);
  const k = interpolate(f, [80, 120, l2 + 10, l2 + 40, l2 + 105, l2 + 125, l2 + 130, l2 + 150], [0, 1, 1, 0, 0, 1, 1, 0], clamp);
  const c = f < l2 + 128 ? 2 : 4;
  return (
    <>
      <Svg>
        <Fig g={MAIN} />
        <Lifter g={MAIN} short={SHORT} c={c} r={r} k={k} outX={5.9} />
      </Svg>
      <Tw x={900} y={150} w={980} size={56} color={C.red} a={L(scene, 0, 0.2)} b={L(scene, 1, 0)}>cut out 3 ups, slide the rest down</Tw>
      <Tw x={900} y={150} w={980} size={64} color={C.primary} a={L(scene, 1, 0.3)} b={L(scene, 2, 0)}>short path: 5 → and 2 ↑</Tw>
      <Tw x={900} y={150} w={980} size={56} color={C.red} a={l2 + 5} b={L(scene, 3, 0)}>put 3 ups into a column</Tw>
      <Tw x={900} y={250} w={500} size={60} color={C.ink} a={l2 + 12} b={l2 + 100}>x = 2</Tw>
      <Tw x={900} y={250} w={500} size={60} color={C.ink} a={l2 + 130} b={L(scene, 3, 0)}>x = 4</Tw>
      <Tw x={900} y={420} w={980} size={56} color={C.violet} a={L(scene, 3, 0.25)}>bad path = column + short path</Tw>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const steps = ['→', '↑', '→', '→', '↑', '→', '→'];
  const ups = [1, 4];
  const times = steps.map((_, i) => (ups.includes(i) ? L(scene, 0, 0.5 + 0.12 * ups.indexOf(i)) : L(scene, 0, 0.8)));
  const f = useCurrentFrame();
  const card = (x: number, a: number, t: string) => (
    <div style={{ position: 'absolute', left: x, top: 670, width: 470, boxSizing: 'border-box', background: C.card, borderRadius: 22, border: `4px solid ${C.primary}`, padding: '14px 22px', fontSize: 44, fontWeight: 800, opacity: ease(f, a, 10) }}>{t}</div>
  );
  return (
    <>
      <Svg><Fig g={MAIN} /><PathSvg g={MAIN} cols={[0, 1, 0, 1, 0, 0].concat([])} p={1} grey /><Poly g={MAIN} pts={SHORT} /></Svg>
      <Slots x={900} y={130} n={7} arrows={steps} times={times} a={L(scene, 0, 0.1)} />
      <TexW x={900} y={250} tex={'(7\\times6)\\div2=21'} size={56} a={L(scene, 1, 0.35)} />
      <TexW x={900} y={345} tex={'6\\times21=126\\ \\text{bad paths}'} size={56} color={C.red} a={L(scene, 2, 0.5)} />
      <TexW x={900} y={440} tex={'252-\\text{bad}=\\,?'} size={64} a={L(scene, 2, 0.7)} b={L(scene, 3, 0.45)} />
      <TexW x={900} y={440} tex={'252-126=126'} size={72} color={C.green} a={L(scene, 3, 0.5)} />
      <Chime at={L(scene, 3, 0.9)} />
      <Check x={900} y={570} start={L(scene, 3, 0.9)}>Solution 1: 126</Check>
      {card(900, L(scene, 4, 0.35), 'cases: see every type')}
      {card(1410, L(scene, 4, 0.65), 'subtract: rule breaks only once')}
    </>
  );
};

const RCard: React.FC<{ y: number; h: number; a: number; children: React.ReactNode }> = ({ y, h, a, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: 900, top: y, width: 980, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.red}`, borderRadius: 24, padding: '10px 28px', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', gap: 0, paddingTop: 14, whiteSpace: 'nowrap' }}>{children}</div>
  );
};
const Sub: React.FC<{ color?: string; children: React.ReactNode }> = ({ color = C.muted, children }) => <div style={{ fontSize: 40, fontWeight: 700, color }}>{children}</div>;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg><Fig g={MAIN} /><Band g={MAIN} i={1} color={C.red} o={0.15} /><PathSvg g={MAIN} cols={BAD} /></Svg>
      <RCard y={105} h={150} a={L(scene, 0, 0.3)}><Tex tex={'\\text{E}\\quad252'} size={48} color={C.red} /><Sub>all paths, no rule</Sub></RCard>
      <RCard y={269} h={200} a={L(scene, 1, 0.3)}>
        <Tex tex={'\\text{D}\\quad252-6=246'} size={48} color={C.red} />
        <Sub>taking off 1 bad path per column</Sub>
        <div style={{ opacity: ease(f, L(scene, 2, 0.2), 10) }}><Sub color={C.red}>but each column has 21 bad paths</Sub></div>
      </RCard>
      <RCard y={483} h={160} a={L(scene, 3, 0.3)}><div style={{ display: 'flex', alignItems: 'center', gap: 36 }}><Tex tex={'\\text{C}\\quad\\dbinom{10}{4}=210'} size={48} color={C.red} /><Sub>5 ups, not 4</Sub></div></RCard>
      <RCard y={650} h={185} a={L(scene, 4, 0.2)}>
        <Tex tex={'\\text{B}\\quad252-126\\to136\\ \\times'} size={48} color={C.red} />
        <Tex tex={'\\text{tens: }\\cancel{5-2=3}\\qquad4-2=2'} size={48} />
      </RCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig g={VAR} /><Pulses g={VAR} a={L(scene, 0, 0.5)} /></Svg>
    <QCard x={900} y={110} size={44} variant marks={[L(scene, 1, 0.2), NEVER]} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig g={VAR} /></Svg>
    <QCard x={900} y={96} size={38} variant />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.65)', transformOrigin: '1400px 440px' }}>
      <Countdown scene={scene} seconds={5} x={1400} y={700} tick={TICK} />
    </div>
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const r = interpolate(f, [l1 + 90, l1 + 110], [0, 1], clamp);
  const k = interpolate(f, [l1 + 120, l1 + 155], [0, 1], clamp);
  const steps = ['→', '→', '→', '→', '→'];
  const si = Math.min(4, Math.floor(interpolate(f, [l2 + 40, l2 + 140], [0, 4.99], clamp)));
  const arrows = f < l2 + 40 ? ['', '', '', '', ''] : range(5).map((i) => (i === si ? '↑' : '→'));
  void steps;
  return (
    <>
      <Svg>
        <Fig g={VAR} />
        {range(5).map((i) => <Band key={i} g={VAR} i={i} color={C.violet} o={0.2 * ease(f, l1 + 20 + i * 8, 8) * (1 - ease(f, l1 + 70, 10))} />)}
        <Band g={VAR} i={1} color={C.red} o={0.16 * ease(f, l1 + 70, 10) * (1 - ease(f, l1 + 120, 10))} />
        {f >= l1 + 60 && f < l2 && <Lifter g={VAR} short={VSHORT} c={1} r={r} k={k} outX={4.9} />}
        {f >= l2 && <Poly g={VAR} pts={f < l2 + 40 ? VSHORT : [...range(si + 1).map((i): Pt => [i, 0]), ...range(5 - si).map((i): Pt => [si + i, 1])]} />}
      </Svg>
      <TexW x={900} y={95} tex={'\\dbinom{8}{4}=70'} size={64} a={L(scene, 0, 0.45)} />
      <Tw x={900} y={268} w={700} size={60} color={C.violet} a={l1 + 20}>5 columns</Tw>
      <Tw x={900} y={345} w={900} size={56} color={C.primary} a={l1 + 125}>1 ↑ and 4 →</Tw>
      <Slots x={900} y={430} n={5} arrows={arrows} times={range(5).map(() => l2 + 40)} a={l2 + 5} />
      <Tw x={900} y={530} w={700} size={56} color={C.violet} a={l2 + 120}>5 places</Tw>
      <TexW x={900} y={605} tex={'5\\times5=25'} size={64} a={L(scene, 2, 0.8)} />
      <TexW x={900} y={700} tex={'70-25'} size={80} color={C.green} a={L(scene, 3, 0.2)} />
      <TexW x={900} y={700} tex={'70-25=45'} size={80} color={C.green} a={L(scene, 3, 0.5)} />
      <Chime at={L(scene, 3, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig g={MAIN} /><Band g={MAIN} i={1} color={C.red} o={0.15} /><PathSvg g={MAIN} cols={BAD} /></Svg>
    <Tw x={900} y={190} w={980} size={72} color={C.violet} a={L(scene, 0, 0.3)}>all − rule breakers</Tw>
    <TexW x={900} y={320} tex={'252-126=126'} size={80} a={L(scene, 0, 0.6)} />
    <Tw x={900} y={500} w={980} size={56} color={C.muted} a={L(scene, 1, 0.1)}>check with cases</Tw>
    <TexW x={900} y={590} tex={'6+60+60=126'} size={72} color={C.green} a={L(scene, 1, 0.35)} />
    <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-code': SolCode,
  'sol1-none': SolNone,
  'sol1-one': SolOne,
  'sol1-two': SolTwo,
  'sol2-all': SolAll,
  'sol2-once': SolOnce,
  'sol2-lift': SolLift,
  'sol2-count': SolCount,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the 0..5 grid with the bad path, its tall column thick red with a cross. No numbers, no answer. */
export const Thumb: React.FC = () => {
  const g: G = { n: 5, u: 100, ox: 60, oy: 560 };
  const [cx, cy] = P(g, 1.55, 1.5);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Too', <span key="t"><span style={{ color: C.red }}>Tall</span>?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        <rect x={10} y={10} width={620} height={620} rx={28} fill="#fff" stroke={C.line} strokeWidth={4} />
        {range(6).map((i) => (
          <g key={i}>
            <line x1={P(g, i, 0)[0]} y1={P(g, i, 0)[1]} x2={P(g, i, 5)[0]} y2={P(g, i, 5)[1]} stroke={C.line} strokeWidth={4} />
            <line x1={P(g, 0, i)[0]} y1={P(g, 0, i)[1]} x2={P(g, 5, i)[0]} y2={P(g, 5, i)[1]} stroke={C.line} strokeWidth={4} />
          </g>
        ))}
        {range(6).flatMap((x) => range(6).map((y) => <circle key={`${x}${y}`} cx={P(g, x, y)[0]} cy={P(g, x, y)[1]} r={9} fill={C.muted} />))}
        <PathSvg g={g} cols={BAD} p={1} />
        <Seg g={g} a={[1, 0]} b={[1, 3]} color={C.red} w={24} />
        <circle cx={P(g, 0, 0)[0]} cy={P(g, 0, 0)[1]} r={22} fill={C.primary} />
        <circle cx={P(g, 5, 5)[0]} cy={P(g, 5, 5)[1]} r={22} fill={C.violet} />
        <path d={`M${cx - 26} ${cy - 26} L${cx + 26} ${cy + 26} M${cx + 26} ${cy - 26} L${cx - 26} ${cy + 26}`} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
      </svg>
    </ThumbFrame>
  );
};
export type { Scene };
