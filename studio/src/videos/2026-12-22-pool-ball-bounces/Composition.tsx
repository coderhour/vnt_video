import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-pool-ball-bounces';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREY = '#8a91a0';
const RAIL = '#a87b51';
const FELT = '#d9f2e3';
const FELT2 = '#e7e1ff';
const PURPLE = C.violet;
const GREEN = '#17a05a';

type MapFn = (x: number, y: number) => Pt;
/** maths coordinates (y up) -> screen pixels */
const mk = (ox: number, oy: number, s: number): MapFn => (x, y) => [ox + s * x, oy - s * y];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const tri = (u: number, L: number) => {
  const r = ((u % (2 * L)) + 2 * L) % (2 * L);
  return r <= L ? r : 2 * L - r;
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

const RT = mk(110, 700, 60); // the real 10 x 7 table
const REAL: [number, number][] = [[0, 0], [10, 20 / 3], [9.5, 7], [0, 2 / 3], [1, 0]];

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 6, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number; stroke?: string }> = ({ p, color = C.ink, r = 10, o = 1, stroke }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke={stroke} strokeWidth={stroke ? 3 : 0} />;
const Ring: React.FC<{ p: Pt; r: number; color: string; o?: number; w?: number; dash?: string }> = ({ p, r, color, o = 1, w = 6, dash }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeDasharray={dash} />;
const Ball: React.FC<{ p: Pt; r?: number; o?: number }> = ({ p, r = 14, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="#fff" stroke={C.ink} strokeWidth={4} opacity={o} />);

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; p?: number; w?: number }> = ({ a, b, color, p = 1, w = 6 }) => {
  if (p <= 0) return null;
  const e = lerp(a, b, p);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (s: number) => `${e[0] - 24 * Math.cos(ang + s)} ${e[1] - 24 * Math.sin(ang + s)}`;
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      {p > 0.15 && <path d={`M ${h(0.5)} L ${e[0]} ${e[1]} L ${h(-0.5)}`} />}
    </g>
  );
};

/** Pool table L x W in maths coords through map m: felt, rail, pockets. */
const Table: React.FC<{ m: MapFn; L: number; W: number; o?: number; rail?: number; fill?: string; pockets?: boolean }> = ({ m, L, W, o = 1, rail = 18, fill = FELT, pockets = true }) => {
  if (o <= 0) return null;
  const a = m(0, 0), b = m(L, W);
  return (
    <g opacity={o}>
      <rect x={a[0]} y={b[1]} width={b[0] - a[0]} height={a[1] - b[1]} fill={fill} stroke={RAIL} strokeWidth={rail} rx={6} />
      {pockets && [m(0, 0), m(L, 0), m(0, W), m(L, W)].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={rail * 0.95} fill="#2f3440" />)}
    </g>
  );
};

/** Side labels "10" under the table and "7" right of it. */
const Dims: React.FC<{ m: MapFn; L: number; W: number; o?: number; hl?: number; size?: number }> = ({ m, L, W, o = 1, hl = 0, size = 56 }) => {
  const a = m(0, 0), b = m(L, W);
  return (
    <g>
      <Lbl p={[(a[0] + b[0]) / 2, a[1] + 52]} text={`${L}`} size={size * (1 + 0.15 * hl)} color={hl > 0 ? C.violet : C.ink} o={o} />
      <Lbl p={[b[0] + 48, (a[1] + b[1]) / 2]} text={`${W}`} size={size * (1 + 0.15 * hl)} color={hl > 0 ? C.violet : C.ink} o={o} />
    </g>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; size?: number; color?: string; children: React.ReactNode }> = ({ x = 1000, y, w = 880, start, out, border, size = 44, color, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, color, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x = 1000, y, tex, start, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; children: React.ReactNode; out?: number }> = ({ x, y, start, color, size = 44, children, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const T = (s: string, size = 50) => <Tex tex={s} size={size} />;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

/** A grid of tables, nx across and ny up, each L x W, through map m: vertical lines x = L k, horizontal y = W k. */
const GridLines: React.FC<{
  m: MapFn; L: number; W: number; nx: number; ny: number;
  v?: (k: number) => { color: string; o: number; w: number };
  h?: (k: number) => { color: string; o: number; w: number };
}> = ({ m, L, W, nx, ny, v, h }) => {
  const dv = (k: number) => (v ? v(k) : { color: GREY, o: 0.5, w: 2 });
  const dh = (k: number) => (h ? h(k) : { color: GREY, o: 0.5, w: 2 });
  return (
    <g strokeLinecap="round">
      {range(nx + 1).map((k) => { const d = dv(k); const a = m(L * k, 0), b = m(L * k, W * ny); return d.o > 0 && <line key={`v${k}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={d.color} strokeWidth={d.w} opacity={d.o} />; })}
      {range(ny + 1).map((k) => { const d = dh(k); const a = m(0, W * k), b = m(L * nx, W * k); return d.o > 0 && <line key={`h${k}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={d.color} strokeWidth={d.w} opacity={d.o} />; })}
    </g>
  );
};

const CHOICES = ['15', '20', '39', '40', '41'];

// ---------- the real-table figure with optional pieces ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const a = RT(0, 0);
  return (
    <>
      <Stage>
        <Table m={RT} L={10} W={7} />
        <Dims m={RT} L={10} W={7} />
        <Arrow a={a} b={RT(9, 6)} color={C.blue} p={ease(f, 0, 26)} w={8} />
        <Ball p={a} />
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 210, width: 1000, textAlign: 'center', ...fadeUp(f, 6) }}>
        <div style={{ fontSize: 84, fontWeight: 900 }}>How many bounces?</div>
      </div>
      <div style={{ position: 'absolute', left: 900, top: 380, display: 'flex', gap: 50 }}>
        {[['< 20', C.violet, 0.45], ['> 20', C.red, 0.62]].map(([t, col, tt], i) => (
          <div key={i} style={{ background: C.card, border: `10px solid ${col}`, borderRadius: 40, padding: '10px 50px', fontSize: 130, whiteSpace: 'nowrap', fontWeight: 900, color: col as string, transform: `scale(${pop(f, c(0, tt as number))})`, boxShadow: '0 12px 40px rgba(30,40,80,0.10)' }}>{t}</div>
        ))}
      </div>
    </>
  );
};

const Sketch: React.FC<{ o: number }> = ({ o }) => {
  // generic equal-angle sketch at a wall (not a real bounce point)
  const P: Pt = [1750, 610];
  const a: Pt = [1640, 490], b: Pt = [1860, 490];
  const arc = (r: number, s: number) => `M ${P[0]} ${P[1] - r} A ${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${P[0] + s * r * Math.sin(Math.PI / 4)} ${P[1] - r * Math.cos(Math.PI / 4)}`;
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <line x1={1610} y1={P[1]} x2={1890} y2={P[1]} stroke={RAIL} strokeWidth={16} strokeLinecap="round" />
      <line x1={P[0]} y1={P[1]} x2={P[0]} y2={450} stroke={GREY} strokeWidth={4} strokeDasharray="10 8" />
      <Arrow a={a} b={P} color={C.blue} w={7} />
      <Arrow a={P} b={b} color={C.blue} w={7} />
      <path d={arc(60, -1)} fill="none" stroke={C.amber} strokeWidth={9} />
      <path d={arc(60, 1)} fill="none" stroke={C.amber} strokeWidth={9} />
      <Lbl p={[1750, 665]} text="equal angles" size={44} color={C.amber} />
    </g>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hl = pulse(f, c(1, 0.1), c(1, 0.95));
  const a = RT(0, 0);
  const stepO = ease(f, c(4, 0.2), 12);
  const sk = ease(f, c(4, 0.1), 12);
  const hlC = (i: number) => pulse(f, c(6, 0.05 + 0.17 * i), c(6, 0.2 + 0.17 * i));
  return (
    <>
      <Stage>
        <Table m={RT} L={10} W={7} />
        <Dims m={RT} L={10} W={7} hl={hl} />
        <Arrow a={a} b={RT(9, 6)} color={C.blue} w={8} />
        {/* step triangle: 3 across, 2 up */}
        {stepO > 0 && (
          <g opacity={stepO}>
            <path d={`M ${RT(0, 0).join(' ')} L ${RT(3, 0).join(' ')} L ${RT(3, 2).join(' ')} Z`} fill={C.amber} fillOpacity={0.3} stroke={C.amber} strokeWidth={6} strokeLinejoin="round" />
            <Lbl p={RT(1.5, -0.55)} text="3" size={52} color={C.amber} />
            <Lbl p={RT(3.45, 1)} text="2" size={52} color={C.amber} />
          </g>
        )}
        <Ball p={a} />
        <Sketch o={sk} />
      </Stage>
      <Card x={860} y={120} w={1020} start={c(1, 0.2)} size={42}>
        A pool table: <b style={{ color: PURPLE }}>10 by 7</b>.
      </Card>
      <Card x={860} y={215} w={1020} start={c(2, 0.2)} size={42}>The ball starts at a corner and rolls straight.</Card>
      <Card x={860} y={310} w={1020} start={c(3, 0.2)} size={42}>
        <b style={{ color: C.amber }}>3 across, 2 up</b>: 3 along the long side for every 2 along the short side.
      </Card>
      <Card x={860} y={445} w={720} start={c(4, 0.2)} size={40}>Bounce at equal angles.</Card>
      <Card x={860} y={540} w={640} start={c(5, 0.1)} size={42}>It stops at the first corner.</Card>
      <Card x={860} y={640} w={640} start={c(5, 0.5)} size={46} border={C.violet}>How many bounces?</Card>
      <Choices x={860} y={758} start={(i) => c(6, 0.05 + 0.17 * i)} items={CHOICES} />
      <div style={{ position: 'absolute', left: 860, top: 750, width: 1, height: 1, opacity: hlC(0) * 0 }} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const a = RT(0, 0);
  const z = ease(f, c(0, 0.2), 30);
  const corners = [RT(0, 0), RT(10, 0), RT(0, 7), RT(10, 7)];
  const cp = pulse(f, c(1, 0.45), c(1, 0.98));
  return (
    <>
      <Stage>
        <Table m={RT} L={10} W={7} />
        <Dims m={RT} L={10} W={7} />
        <Seg a={RT(...REAL[0])} b={lerp(RT(...REAL[0]), RT(...REAL[1]), Math.min(1, z * 2))} color={C.blue} w={6} dash="14 10" />
        <Seg a={RT(...REAL[1])} b={lerp(RT(...REAL[1]), RT(...REAL[2]), Math.max(0, z * 2 - 1))} color={C.blue} w={6} dash="14 10" o={z > 0.5 ? 1 : 0} />
        <Ball p={a} />
        {corners.map((p, i) => <Ring key={i} p={p} r={34 + 5 * Math.sin(f / 4 + i)} color={C.red} o={cp} w={7} />)}
      </Stage>
      <Card x={860} y={200} w={1020} start={c(0, 0.2)} size={46}>The ball zigzags until it rolls into a corner.</Card>
      <Chip x={860} y={400} start={c(1, 0.2)} color={C.green} size={48}>count: hits on a side</Chip>
      <Chip x={860} y={520} start={c(1, 0.5)} color={C.red} size={48}>corner = STOP, not a bounce</Chip>
    </>
  );
};

const makePause = (L: number, W: number, m: MapFn, prompt: string, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const a = m(0, 0);
  return (
    <>
      <Stage>
        <Table m={m} L={L} W={W} />
        <Dims m={m} L={L} W={W} />
        <Arrow a={a} b={m(9, 6)} color={C.blue} w={8} />
        <Ball p={a} />
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 110, width: 1000, textAlign: 'center', fontSize: 58, fontWeight: 900, ...fadeUp(f, 6) }}>{prompt}</div>
      {choices && <Choices x={1010} y={215} start={() => 10} items={CHOICES} />}
      <Countdown scene={scene} seconds={5} x={1370} y={620} tick={TICK} />
    </>
  );
};

// ---------- Solution 1: trace ----------
const Trace: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const P = REAL.map(([x, y]) => RT(x, y));
  // segment k progress
  const win: [number, number][] = [[c(0, 0.15), c(0, 0.6)], [c(1, 0.1), c(1, 0.5)], [c(2, 0.05), c(2, 0.45)], [c(2, 0.5), c(2, 0.88)]];
  const prog = win.map(([a, b]) => interpolate(f, [a, b], [0, 1], clamp));
  const n = prog.filter((p) => p >= 1).length;
  const fade = 1 - 0.45 * ease(f, c(3, 0.1), 14);
  const ZC: Pt = [1330, 330], ZR = 140, ZS = 70;
  const zc: Pt = RT(9.4, 6.5);
  const zo = ease(f, c(1, 0.1), 10) * (1 - ease(f, c(2, 0.1), 10));
  return (
    <>
      <Stage>
        <Table m={RT} L={10} W={7} />
        <Dims m={RT} L={10} W={7} />
        {prog.map((p, k) => p > 0 && <Seg key={k} a={P[k]} b={lerp(P[k], P[k + 1], p)} color={C.blue} w={6} o={fade} />)}
        {prog.map((p, k) => p >= 1 && <Dot key={k} p={P[k + 1]} r={11} color={C.red} />)}
        <Ball p={P[0]} />
        {/* magnifier for the tiny segment to the top side */}
        {zo > 0 && (
          <g opacity={zo}>
            <Ring p={RT(9.75, 6.8)} r={38} color={C.red} w={4} dash="9 7" />
            <defs><clipPath id="trz"><circle cx={ZC[0]} cy={ZC[1]} r={ZR} /></clipPath></defs>
            <circle cx={ZC[0]} cy={ZC[1]} r={ZR + 6} fill="#fff" stroke={C.ink} strokeWidth={6} />
            <g clipPath="url(#trz)">
              <g transform={`translate(${ZC[0]} ${ZC[1]}) scale(${ZS / 60}) translate(${-zc[0]} ${-zc[1]})`}>
                <rect x={RT(0, 0)[0]} y={RT(10, 7)[1]} width={600} height={420} fill={FELT} stroke={RAIL} strokeWidth={18} />
                <Seg a={P[1]} b={P[2]} color={C.blue} w={4} />
                <Seg a={P[0]} b={P[1]} color={C.blue} w={4} />
                <Dot p={P[1]} r={6} color={C.red} />
                <Dot p={P[2]} r={6} color={C.red} />
              </g>
            </g>
          </g>
        )}
        <Lbl p={[ZC[0], ZC[1] + 190]} text="zoom in" size={44} color={GREY} o={zo} />
      </Stage>
      <Eq x={770} y={245} start={c(0, 0.62)} size={66} tex={`\\text{height } 6\\dfrac{2}{3}`} color={C.red} />
      <Card x={1080} y={560} w={560} start={c(0, 0.1)} size={56}>
        bounces: <b style={{ fontSize: 80, color: C.red }}>{n}</b>
      </Card>
      <Card x={1080} y={730} w={780} start={c(3, 0.4)} size={44}>too many to trace by hand</Card>
    </>
  );
};

// ---------- Solution 1: unfold ----------
const G3 = mk(90, 830, 32);
const Unfold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G3;
  const ghost = ease(f, c(0, 0.45), 14) * (1 - ease(f, c(1, 0.15), 6));
  const fp = ease(f, c(1, 0.2), 34);
  const tx = (x: number) => 10 + (x - 10) * (1 - 2 * fp);
  const flipOn = f >= c(1, 0.15);
  const order: [number, number][] = [[0, 1], [1, 1], [2, 0], [2, 1], [0, 2], [1, 2], [2, 2]];
  const tileO = (k: number) => ease(f, c(3, 0.08 + 0.09 * k), 10);
  const lineP = interpolate(f, [c(3, 0.15), c(3, 0.7)], [0, 1], clamp);
  const endA = RT; void endA;
  const cross: Pt[] = [[10, 20 / 3], [10.5, 7], [20, 40 / 3], [21, 14]];
  const crossO = (k: number) => pop(f, c(4, 0.1 + 0.2 * k));
  const ext = ease(f, c(2, 0.2), 20);
  const inset = ease(f, c(5, 0.2), 12);
  const Q: Pt = [1500, 600];
  return (
    <>
      <Stage>
        {/* tiles of the later grid */}
        {order.map(([i, j], k) => {
          const a = g(10 * i, 7 * j), b = g(10 * (i + 1), 7 * (j + 1));
          return <rect key={k} x={a[0]} y={b[1]} width={b[0] - a[0]} height={a[1] - b[1]} fill={(i + j) % 2 ? FELT2 : FELT} stroke={RAIL} strokeWidth={4} opacity={tileO(k)} />;
        })}
        {/* ghost room behind the mirror */}
        {ghost > 0 && <rect x={g(10, 7)[0]} y={g(10, 7)[1]} width={320} height={224} fill={FELT2} stroke={RAIL} strokeWidth={5} opacity={0.5 * ghost} />}
        {/* real table (0,0) */}
        <Table m={g} L={10} W={7} rail={8} pockets={false} />
        {/* mirror (fold) line x = 10 */}
        <Seg a={g(10, -0.6)} b={g(10, 7.6)} color={C.ink} w={5} dash="14 10" o={ease(f, c(0, 0.3), 10) * (1 - ease(f, c(3, 0.05), 8))} />
        {/* flipping copy */}
        {flipOn && (() => {
          const a = g(Math.min(tx(0), 10), 0), b = g(Math.max(tx(0), 10), 7);
          return <rect x={a[0]} y={b[1]} width={b[0] - a[0]} height={a[1] - b[1]} fill={FELT2} stroke={RAIL} strokeWidth={5} opacity={0.9} />;
        })()}
        {/* real path: 0 -> B1 -> B2 (before the flip) */}
        <Seg a={g(0, 0)} b={g(10, 20 / 3)} color={C.blue} w={4} />
        <Seg a={g(10, 20 / 3)} b={g(9.5, 7)} color={flipOn ? GREY : C.blue} w={4} dash={flipOn ? '8 6' : undefined} o={ease(f, c(0, 0.5), 8) + 0.0} />
        {flipOn && <Seg a={g(10, 20 / 3)} b={g(tx(9.5), 7)} color={C.blue} w={4} />}
        <Ball p={g(0, 0)} r={10} />
        {/* line continues in the copy */}
        <Seg a={g(10.5, 7)} b={lerp(g(10.5, 7), g(12, 8), ext)} color={C.blue} w={4} dash="9 7" o={ext > 0 ? 1 : 0} />
        {/* full straight line */}
        {lineP > 0 && <Seg a={g(0, 0)} b={lerp(g(0, 0), g(30, 20), lineP)} color={C.blue} w={4} />}
        {/* crossings */}
        {cross.map((p, k) => f >= c(4, 0.1 + 0.2 * k) && <circle key={k} cx={g(...p)[0]} cy={g(...p)[1]} r={11 * Math.min(1.2, crossO(k))} fill={C.red} stroke="#fff" strokeWidth={3} />)}
        {/* L21 inset: the line meets a grid corner */}
        {inset > 0 && (
          <g opacity={inset}>
            <rect x={1200} y={400} width={560} height={300} rx={26} fill="#fff" stroke={C.line} strokeWidth={4} />
            <Seg a={[1230, 600]} b={[1730, 600]} color={GREY} w={4} />
            <Seg a={Q} b={[Q[0], 430]} color={GREY} w={4} />
            <Seg a={Q} b={[Q[0], 670]} color={GREY} w={4} />
            <Seg a={[1230, 670]} b={Q} color={C.blue} w={5} />
            <Dot p={Q} r={11} color={C.ink} />
            <Ring p={Q} r={32 + 4 * Math.sin(f / 4)} color={C.red} w={7} />
          </g>
        )}
      </Stage>
      <Card x={1180} y={130} w={700} start={c(0, 0.3)} out={c(1, 0.1)} size={48}>a mirror shows a copy of the room</Card>
      <Card x={1180} y={130} w={700} start={c(1, 0.25)} out={c(2, 0.1)} size={48}>flip the table across the side it hits</Card>
      <Card x={1180} y={130} w={700} start={c(2, 0.15)} out={c(3, 0.1)} size={48} border={C.primary}>in the copy: straight on!</Card>
      <Card x={1180} y={130} w={700} start={c(3, 0.2)} out={c(4, 0.1)} size={48}>a grid of tables, one straight line</Card>
      <Card x={1180} y={130} w={700} start={c(4, 0.1)} size={48} border={C.red}>crossing = bounce</Card>
      <Card x={1180} y={730} w={700} start={c(5, 0.15)} size={48} border={C.ink}>grid corner = stop</Card>
    </>
  );
};

// ---------- Solution 1: aim ----------
const ListRow: React.FC<{ nums: (number | string)[]; ring?: number; ringO: number; color: string; size?: number }> = ({ nums, ring, ringO, color, size = 48 }) => (
  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'nowrap', whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color }}>
    <span style={{ color: C.muted, marginRight: 4 }}>steps:</span>
    {nums.map((n, i) => (
      <span key={i} style={{ display: 'inline-block', padding: '0 8px', borderRadius: 999, border: n === ring && ringO > 0 ? `5px solid ${C.red}` : '5px solid transparent', transform: n === ring ? `scale(${1 + 0.15 * ringO})` : undefined }}>{n}{i < nums.length - 1 ? ',' : ''}</span>
    ))}
  </div>
);

const Aim: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const zoomP = ease(f, c(7, 0.02), 36);
  const s = 20 + (4.6 - 20) * zoomP;
  const ox = 130 + (60 - 130) * zoomP, oy = 780 + (830 - 780) * zoomP;
  const m = mk(ox, oy, s);
  const nx = 21, ny = 20;
  const vHi = ease(f, c(3, 0.3), 12) * (1 - ease(f, c(4, 0.05), 8));
  const hHi = ease(f, c(4, 0.35), 12) * (1 - ease(f, c(5, 0.05), 8));
  const vk = (k: number) => (k <= 4 ? vHi : 0);
  const hk = (k: number) => (k <= 4 ? hHi : 0);
  const ringO = ease(f, c(5, 0.6), 10);
  const stepsO = ease(f, c(1, 0.25), 10) * (1 - ease(f, c(7, 0.0), 10));
  const lineE = interpolate(f, [c(0, 0.2), c(0, 0.9)], [0, 1], clamp);
  const endO = ease(f, c(7, 0.55), 10);
  return (
    <>
      <Stage>
        <defs><clipPath id="aimclip"><rect x={40} y={110} width={1000} height={750} /></clipPath></defs>
        <g clipPath="url(#aimclip)">
          <GridLines m={m} L={10} W={7} nx={nx} ny={ny}
            v={(k) => ({ color: vHi > 0 && k <= 4 && k >= 1 ? PURPLE : GREY, o: 0.5 + 0.5 * vk(k), w: 2 + 3 * vk(k) })}
            h={(k) => ({ color: hHi > 0 && k <= 4 && k >= 1 ? GREEN : GREY, o: 0.5 + 0.5 * hk(k), w: 2 + 3 * hk(k) })} />
          <Seg a={m(0, 0)} b={lerp(m(0, 0), m(210, 140), (zoomP > 0 ? 1 : lineE))} color={C.blue} w={3.5} />
          {/* step dots every (3, 2) */}
          {range(15).map((k) => {
            const p = m(3 * (k + 1), 2 * (k + 1));
            const o = ease(f, c(1, 0.3 + 0.03 * k), 8) * (1 - ease(f, c(7, 0), 10));
            return o > 0 && <circle key={k} cx={p[0]} cy={p[1]} r={7} fill={C.amber} stroke="#fff" strokeWidth={2} opacity={o} />;
          })}
          <circle cx={m(0, 0)[0]} cy={m(0, 0)[1]} r={9} fill="#fff" stroke={C.ink} strokeWidth={3} />
          <Ring p={m(210, 140)} r={26} color={C.red} w={6} o={endO} />
        </g>
        {/* the first step, big */}
        {stepsO > 0 && (
          <g opacity={stepsO}>
            <path d={`M ${m(0, 0).join(' ')} L ${m(3, 0).join(' ')} L ${m(3, 2).join(' ')} Z`} fill={C.amber} fillOpacity={0.35} stroke={C.amber} strokeWidth={4} />
            <Lbl p={m(1.5, -1.9)} text="3" size={48} color={C.amber} />
            <Lbl p={m(4.7, 1)} text="2" size={48} color={C.amber} />
          </g>
        )}
        {/* tick labels */}
        {zoomP < 0.5 && range(4).map((k) => <Lbl key={`a${k}`} p={m(10 * (k + 1), -1.9)} text={`${10 * (k + 1)}`} size={44} color={PURPLE} o={vk(k + 1)} />)}
        {zoomP < 0.5 && range(4).map((k) => <Lbl key={`b${k}`} p={m(-2.1, 7 * (k + 1))} text={`${7 * (k + 1)}`} size={44} color={GREEN} o={hk(k + 1)} />)}
        <Lbl p={[m(210, 140)[0] - 10, m(210, 140)[1] - 44]} text="first corner" size={44} color={C.red} o={endO} anchor="end" />
      </Stage>
      {/* right panel */}
      <Card x={1060} y={120} w={820} start={c(1, 0.3)} out={c(6, 0.2)} size={48}>1 step = <b style={{ color: C.amber }}>3 across, 2 up</b></Card>
      <Card x={1060} y={222} w={820} start={c(2, 0.3)} out={c(6, 0.2)} size={48}>3 : 2 → whole steps</Card>
      <Card x={1060} y={320} w={820} start={c(3, 0.3)} size={48}>
        <div>3 × steps = multiple of 10</div>
        <ListRow nums={[10, 20, 30, '…', 70]} ring={70} ringO={ease(f, c(5, 0.55), 10)} color={PURPLE} />
      </Card>
      <Card x={1060} y={484} w={820} start={c(4, 0.3)} size={48}>
        <div>2 × steps = multiple of 7</div>
        <ListRow nums={[7, 14, 21, '…', 70]} ring={70} ringO={ease(f, c(5, 0.55), 10)} color={GREEN} />
      </Card>
      <Card x={1060} y={120} w={820} start={c(6, 0.3)} size={48} border={C.red}>
        <b style={{ color: C.red }}>70 steps</b>: 70 × 3 = <b>210</b> across
      </Card>
      <Card x={1060} y={222} w={820} start={c(6, 0.5)} size={48} border={C.red}>70 × 2 = <b>140</b> up</Card>
      <Card x={1060} y={650} w={820} start={c(7, 0.2)} size={48} border={PURPLE}>210 ÷ 10 = <b>21</b> tables across</Card>
      <Card x={1060} y={745} w={820} start={c(7, 0.45)} size={48} border={GREEN}>140 ÷ 7 = <b>20</b> tables up</Card>
    </>
  );
};

// ---------- Solution 1: count ----------
const GR = mk(60, 830, 4.6);
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const vHi = ease(f, c(0, 0.2), 14);
  const hHi = ease(f, c(2, 0.15), 14);
  const vDot = (k: number) => c(0, 0.45) + ((k - 1) / 19) * (c(1, 0.55) - c(0, 0.45)); // k = 1..20
  const hDot = (k: number) => c(2, 0.3) + ((k - 1) / 18) * (c(2, 0.9) - c(2, 0.3)); // k = 1..19
  const nv = range(20).filter((k) => f >= vDot(k + 1)).length;
  const nh = range(19).filter((k) => f >= hDot(k + 1)).length;
  const finV = ease(f, c(1, 0.05), 10);
  const finH = ease(f, c(2, 0.7), 10);
  const end = GR(210, 140);
  const zo = ease(f, c(3, 0.05), 10) * (1 - ease(f, c(4, 0.0), 8));
  const ZC: Pt = [1470, 520], ZR = 170, ZS = 56;
  const M = GR(20, 14);
  const zm = mk(0, 0, 1); void zm;
  const zg = (x: number, y: number): Pt => [ZC[0] + ZS * (x - 20), ZC[1] - ZS * (y - 14)];
  const eqO = ease(f, c(4, 0.2), 10);
  const inset = ease(f, c(5, 0.1), 12);
  const T0 = mk(1500, 640, 26);
  return (
    <>
      <Stage>
        <GridLines m={GR} L={10} W={7} nx={21} ny={20}
          v={(k) => (k === 0 ? { color: GREY, o: 0.5, w: 2 } : k === 21 ? { color: finV > 0 ? C.ink : PURPLE, o: 0.4 + 0.6 * Math.max(vHi, 0) * 0 + 0.3 + 0.4 * vHi, w: 2 + 4 * vHi } : { color: vHi > 0 ? PURPLE : GREY, o: 0.5 + 0.5 * vHi, w: 2 + 2 * vHi })}
          h={(k) => (k === 0 ? { color: GREY, o: 0.5, w: 2 } : k === 20 ? { color: finH > 0 ? C.ink : GREEN, o: 0.5, w: 2 + 2 * hHi } : { color: hHi > 0 ? GREEN : GREY, o: 0.5 + 0.5 * hHi, w: 2 + 2 * hHi })} />
        <Seg a={GR(0, 0)} b={end} color={C.blue} w={3} />
        {range(20).map((i) => f >= vDot(i + 1) && <circle key={`v${i}`} cx={GR(10 * (i + 1), (20 * (i + 1)) / 3)[0]} cy={GR(10 * (i + 1), (20 * (i + 1)) / 3)[1]} r={7} fill={PURPLE} stroke="#fff" strokeWidth={2.5} />)}
        {range(19).map((i) => f >= hDot(i + 1) && <circle key={`h${i}`} cx={GR(10.5 * (i + 1), 7 * (i + 1))[0]} cy={GR(10.5 * (i + 1), 7 * (i + 1))[1]} r={7} fill={GREEN} stroke="#fff" strokeWidth={2.5} />)}
        <Ring p={end} r={20} color={C.ink} w={5} o={Math.max(finV, finH)} />
        <Lbl p={[end[0] - 14, end[1] - 76]} text="finish" size={44} color={C.ink} o={finV} anchor="end" />
        {/* near-miss zoom */}
        <Ring p={M} r={26} color={C.red} w={4} dash="8 6" o={zo} />
        {zo > 0 && (
          <g opacity={zo}>
            <defs><clipPath id="cz"><circle cx={ZC[0]} cy={ZC[1]} r={ZR} /></clipPath></defs>
            <circle cx={ZC[0]} cy={ZC[1]} r={ZR + 6} fill="#fff" stroke={C.ink} strokeWidth={6} />
            <g clipPath="url(#cz)">
              <Seg a={zg(17, 14)} b={zg(23, 14)} color={GREEN} w={4} />
              <Seg a={zg(20, 11)} b={zg(20, 17)} color={PURPLE} w={4} />
              <Seg a={zg(18, 12)} b={zg(23.4, 15.6)} color={C.blue} w={4} />
              <Dot p={zg(20, 14)} r={9} color={C.ink} />
              <Dot p={zg(20, 40 / 3)} r={9} color={PURPLE} stroke="#fff" />
              <Dot p={zg(21, 14)} r={9} color={GREEN} stroke="#fff" />
            </g>
            <Lbl p={[ZC[0], ZC[1] + 200]} text="the line misses the corner" size={40} color={GREY} />
          </g>
        )}
        {/* L35 inset: real table, ball in the bottom-right pocket */}
        {inset > 0 && (
          <g opacity={inset}>
            <Table m={T0} L={10} W={7} rail={8} />
            <Ball p={T0(10, 0)} r={11} />
          </g>
        )}
        {/* position labels while the voice reads them */}
        {(() => {
          const tk = ease(f, c(0, 0.3), 8) * (1 - ease(f, c(4, 0.0), 8));
          const fk = ease(f, c(2, 0.2), 8) * (1 - ease(f, c(4, 0.0), 8));
          return (
            <>
              {[10, 20, 210].map((u) => <Lbl key={`u${u}`} p={u === 210 ? [GR(u, 0)[0] - 30, 162] : [GR(u, 0)[0], 162]} text={`${u}`} size={34} color={PURPLE} anchor={u === 210 ? 'end' : 'middle'} o={tk * (u === 210 ? ease(f, c(0, 0.6), 8) : 1)} />)}
              {[7, 14, 140].map((u) => <Lbl key={`l${u}`} p={[u === 140 ? GR(0, u)[0] + 4 : 30, GR(0, u)[1] + 6]} text={`${u}`} size={30} color={GREEN} o={fk * (u === 140 ? ease(f, c(2, 0.5), 8) : 1)} />)}
            </>
          );
        })()}
      </Stage>
      <Card x={1070} y={110} w={380} start={c(0, 0.3)} size={44} color={PURPLE}>upright: <b style={{ fontSize: 64 }}>{nv}</b></Card>
      <Card x={1480} y={110} w={380} start={c(2, 0.1)} size={44} color={GREEN}>flat: <b style={{ fontSize: 64 }}>{nh}</b></Card>
      <Card x={1070} y={265} w={790} start={c(3, 0.3)} out={c(4, 0.1)} size={40}>no crossing lands on a corner</Card>
      <Eq x={1090} y={290} start={c(4, 0.15)} size={84} tex={`${cl('#7b61ff', '20')}+${cl('#17a05a', '19')}=39`} />
      <Answer x={1250} y={560} value="39" start={c(4, 0.88)} chime={CHIME} />
      <Card x={1110} y={690} w={770} start={c(5, 0.15)} size={48}>
        <div>21 odd → <b>right</b> side</div>
        <div>20 even → <b>bottom</b></div>
      </Card>
    </>
  );
};

// ---------- Solution 2: two dots ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const s = f < c(2, 0) ? 1 : f < c(4, 0.1) ? interpolate(f, [c(2, 0), c(4, 0.1)], [1, 18], clamp) : interpolate(f, [c(4, 0.1), c(4, 0.85)], [18, 70], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  const bx = tri(3 * s, 10), by = tri(2 * s, 7);
  const ball = RT(bx, by), pd = RT(bx, 0), sd = RT(0, by);
  const dotsO = 1;
  const bOn = ease(f, c(0, 0.5), 8);
  const sOn = ease(f, c(1, 0.3), 8);
  const corner = ease(f, c(4, 0.85), 10);
  return (
    <>
      <Stage>
        <Table m={RT} L={10} W={7} />
        <Dims m={RT} L={10} W={7} />
        <Seg a={ball} b={pd} color={PURPLE} w={4} dash="8 7" o={bOn} />
        <Seg a={ball} b={sd} color={GREEN} w={4} dash="8 7" o={sOn} />
        <Ball p={ball} />
        <Dot p={pd} r={17} color={PURPLE} stroke="#fff" o={bOn * dotsO} />
        <Dot p={sd} r={17} color={GREEN} stroke="#fff" o={sOn * dotsO} />
        <Ring p={RT(10, 0)} r={38} color={C.red} w={7} o={corner} />
        <Ring p={RT(0, 0)} r={38} color={C.red} w={7} o={corner} />
      </Stage>
      <Card x={850} y={120} w={1030} start={c(2, 0.3)} size={48} color={PURPLE}>bottom dot: an end every <b>10</b> across</Card>
      <Card x={850} y={220} w={1030} start={c(3, 0.3)} size={48} color={GREEN}>side dot: an end every <b>7</b> up</Card>
      <Card x={850} y={320} w={1030} start={c(4, 0.3)} size={48} border={C.red}>both at an end together = corner</Card>
      <Card x={850} y={420} w={1030} start={c(5, 0.3)} size={48}>70 steps: <b>210</b> across, <b>140</b> up</Card>
      <Card x={850} y={520} w={1030} start={c(6, 0.2)} size={48} color={PURPLE}>210 ÷ 10 = <b>21</b> end-hits</Card>
      <Card x={850} y={620} w={1030} start={c(6, 0.5)} size={48} color={GREEN}>140 ÷ 7 = <b>20</b> end-hits</Card>
      <Eq x={870} y={735} start={c(7, 0.2)} size={52} tex={`(${cl('#7b61ff', '21-1')})+(${cl('#17a05a', '20-1')})=20+19=39`} />
      <Card x={100} y={110} w={700} start={c(8, 0.4)} size={48}>
        <b style={{ color: PURPLE }}>20</b> short sides, <b style={{ color: GREEN }}>19</b> long sides
      </Card>
    </>
  );
};

// ---------- Traps ----------
const TrapCard: React.FC<{ y: number; start: number; sumStart: number; v: string; sum: string; why: string }> = ({ y, start, sumStart, v, sum, why }) => {
  const f = useCurrentFrame();
  return (
    <Card x={1040} y={y} w={840} start={start} border={C.red} size={48}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 24 }}>
        <span style={{ fontSize: 60, fontWeight: 900, color: C.red }}>{v}</span>
        <span style={{ color: C.muted, fontWeight: 700 }}>{why}</span>
      </div>
      <div style={{ fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, sumStart, 10) }}>{sum}</div>
    </Card>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const A = c(2, 0), B = c(4, 0), D = c(5, 0), E = c(5, 0.0) + 0; void A; void B; void D; void E;
  const gA = mk(130, 770, 7), gB = mk(130, 770, 5), gD = mk(110, 790, 3.4);
  const inA = ease(f, c(0, 0.1), 10) * (1 - ease(f, c(2, 0.0), 8));
  const inB = ease(f, c(2, 0.1), 10) * (1 - ease(f, c(4, 0.0), 8));
  const inD = ease(f, c(4, 0.1), 10) * (1 - ease(f, c(5, 0.0), 8));
  const inE = ease(f, c(5, 0.1), 10);
  const endD = gD(210, 140);
  const cz: Pt = [500, 540];
  return (
    <>
      <Stage>
        {/* A: 1 across 1 up */}
        <g opacity={inA}>
          <GridLines m={gA} L={10} W={7} nx={7} ny={10} />
          <Seg a={gA(0, 0)} b={lerp(gA(0, 0), gA(70, 70), ease(f, c(0, 0.2), 30))} color={C.blue} w={4} />
          <Ring p={gA(70, 70)} r={20} color={C.red} w={6} o={ease(f, c(1, 0.1), 10)} />
          <Lbl p={[gA(35, 0)[0], 815]} text="70 across = 7 tables" size={44} color={PURPLE} o={ease(f, c(1, 0.2), 10)} />
          <Lbl p={[gA(0, 70)[0] + 20, gA(0, 70)[1] - 32]} text="70 up = 10 tables" size={44} color={GREEN} o={ease(f, c(1, 0.35), 10)} anchor="start" />
          <Lbl p={gA(33, 8)} text="1 across, 1 up" size={44} color={C.blue} o={ease(f, c(0, 0.4), 10) * (1 - ease(f, c(1, 0.0), 8))} anchor="start" />
        </g>
        {/* B: 2 across 3 up */}
        <g opacity={inB}>
          <GridLines m={gB} L={10} W={7} nx={7} ny={15} />
          <Seg a={gB(0, 0)} b={lerp(gB(0, 0), gB(70, 105), ease(f, c(2, 0.2), 30))} color={C.blue} w={4} />
          <Ring p={gB(70, 105)} r={18} color={C.red} w={6} o={ease(f, c(3, 0.1), 10)} />
          <Lbl p={[500, 470]} text="2 along the long side," size={48} color={C.blue} anchor="start" o={ease(f, c(2, 0.3), 10)} />
          <Lbl p={[500, 520]} text="3 along the short side" size={48} color={C.blue} anchor="start" o={ease(f, c(2, 0.3), 10)} />
          <Lbl p={[500, 590]} text="steps: multiple of 5" size={48} color={C.ink} anchor="start" o={ease(f, c(2, 0.6), 10)} />
          <Lbl p={[500, 640]} text="and of 7 → 35" size={48} color={C.ink} anchor="start" o={ease(f, c(2, 0.6), 10)} />
          <Lbl p={[500, 710]} text="70 across = 7 tables" size={48} color={PURPLE} anchor="start" o={ease(f, c(3, 0.2), 10)} />
          <Lbl p={[500, 760]} text="105 up = 15 tables" size={48} color={GREEN} anchor="start" o={ease(f, c(3, 0.35), 10)} />
        </g>
        {/* D: the corner counted */}
        <g opacity={inD}>
          <GridLines m={gD} L={10} W={7} nx={21} ny={20} v={() => ({ color: GREY, o: 0.35, w: 1.5 })} h={() => ({ color: GREY, o: 0.35, w: 1.5 })} />
          <Seg a={gD(0, 0)} b={endD} color={C.blue} w={3} />
          <Ring p={endD} r={22} color={C.red} w={7} o={ease(f, c(4, 0.15), 10)} />
          <Lbl p={[endD[0] - 10, 690]} text="stop, not a bounce" size={44} color={C.red} anchor="end" o={ease(f, c(4, 0.3), 10)} />
        </g>
        {/* E: both sides at the corner */}
        <g opacity={inE}>
          <rect x={cz[0] - 320} y={cz[1] - 260} width={640} height={520} rx={30} fill="#fff" stroke={C.line} strokeWidth={4} />
          <Seg a={[cz[0], cz[1] - 240]} b={[cz[0], cz[1]]} color={PURPLE} w={10} o={ease(f, c(5, 0.2), 10)} />
          <Seg a={[cz[0] - 300, cz[1]]} b={[cz[0], cz[1]]} color={GREEN} w={10} o={ease(f, c(5, 0.3), 10)} />
          <Seg a={[cz[0] - 285, cz[1] + 190]} b={[cz[0], cz[1]]} color={C.blue} w={5} />
          <Dot p={cz} r={14} color={C.ink} />
          <Lbl p={[cz[0] + 24, cz[1] - 170]} text="one side" size={44} color={PURPLE} anchor="start" o={ease(f, c(5, 0.2), 10)} />
          <Lbl p={[cz[0] - 290, cz[1] - 46]} text="other side" size={44} color={GREEN} anchor="start" o={ease(f, c(5, 0.35), 10)} />
        </g>
      </Stage>
      <TrapCard y={110} start={c(0, 0.05)} sumStart={c(1, 0.55)} v="A · 15" why="1 across, 1 up" sum="(7 − 1) + (10 − 1) = 15" />
      <TrapCard y={290} start={c(2, 0.05)} sumStart={c(3, 0.55)} v="B · 20" why="directions swapped" sum="(7 − 1) + (15 − 1) = 20" />
      <TrapCard y={470} start={c(4, 0.05)} sumStart={c(4, 0.45)} v="D · 40" why="the stop counted" sum="39 + 1 = 40" />
      <TrapCard y={650} start={c(5, 0.05)} sumStart={c(5, 0.45)} v="E · 41" why="counted twice" sum="39 + 2 = 41" />
    </>
  );
};

// ---------- Variant ----------
const RV = mk(110, 700, 50); // 12 x 9 table
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const a = RV(0, 0);
  return (
    <>
      <Stage>
        <Table m={RV} L={12} W={9} />
        <Dims m={RV} L={12} W={9} />
        <Arrow a={a} b={RV(9, 6)} color={C.blue} w={8} />
        <path d={`M ${RV(0, 0).join(' ')} L ${RV(3, 0).join(' ')} L ${RV(3, 2).join(' ')} Z`} fill={C.amber} fillOpacity={0.3} stroke={C.amber} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, c(0, 0.2), 12)} />
        <Lbl p={RV(1.5, -0.7)} text="3" size={52} color={C.amber} o={ease(f, c(0, 0.2), 12)} />
        <Lbl p={RV(3.55, 1)} text="2" size={52} color={C.amber} o={ease(f, c(0, 0.2), 12)} />
        <Ball p={a} />
      </Stage>
      <Card x={860} y={170} w={1020} start={c(0, 0.2)} size={46}>Same direction: <b style={{ color: C.amber }}>3 across, 2 up</b></Card>
      <Card x={860} y={290} w={1020} start={c(1, 0.1)} size={48}>The table is <b style={{ color: PURPLE }}>12 by 9</b>.</Card>
      <Card x={860} y={410} w={760} start={c(1, 0.4)} size={52} border={C.violet}>How many bounces?</Card>
    </>
  );
};

const GV = mk(70, 800, 6);
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const gridO = ease(f, c(2, 0.1), 14);
  const tableO = 1 - gridO;
  const lineP = ease(f, c(2, 0.3), 30);
  const dotsV = (k: number) => c(3, 0.0) + (k / 8) * (c(3, 0.55) - c(3, 0.0));
  const dotsH = (k: number) => c(3, 0.15) + (k / 7) * (c(3, 0.6) - c(3, 0.15));
  const end = GV(108, 72);
  const ringO = ease(f, c(2, 0.6), 10);
  const ro = ease(f, c(2, 0.15), 10);
  return (
    <>
      <Stage>
        {tableO > 0 && (
          <g opacity={tableO}>
            <Table m={RV} L={12} W={9} />
            <Dims m={RV} L={12} W={9} />
            <Arrow a={RV(0, 0)} b={RV(9, 6)} color={C.blue} w={8} />
            <Ball p={RV(0, 0)} />
          </g>
        )}
        {gridO > 0 && (
          <g opacity={gridO}>
            <GridLines m={GV} L={12} W={9} nx={9} ny={8} />
            <Seg a={GV(0, 0)} b={lerp(GV(0, 0), end, lineP)} color={C.blue} w={4} />
            {range(8).map((i) => f >= dotsV(i) && <circle key={`v${i}`} cx={GV(12 * (i + 1), 8 * (i + 1))[0]} cy={GV(12 * (i + 1), 8 * (i + 1))[1]} r={9} fill={PURPLE} stroke="#fff" strokeWidth={3} />)}
            {range(7).map((i) => f >= dotsH(i) && <circle key={`h${i}`} cx={GV(13.5 * (i + 1), 9 * (i + 1))[0]} cy={GV(13.5 * (i + 1), 9 * (i + 1))[1]} r={9} fill={GREEN} stroke="#fff" strokeWidth={3} />)}
            <Ring p={end} r={22} color={C.red} w={6} o={ringO} />
          </g>
        )}
      </Stage>
      <Card x={1000} y={110} w={880} start={c(0, 0.3)} size={48}>
        <div>3 × steps = multiple of 12</div>
        <div style={{ color: C.amber }}>12 = 3 × 4, so steps: multiples of 4</div>
        <ListRow nums={[4, 8, 12, '…', 32, 36]} ring={36} ringO={ro} color={PURPLE} />
      </Card>
      <Card x={1000} y={345} w={880} start={c(1, 0.3)} size={48}>
        <div>2 × steps = multiple of 9</div>
        <ListRow nums={[9, 18, 27, 36]} ring={36} ringO={ro} color={GREEN} />
      </Card>
      <Card x={1000} y={505} w={880} start={c(2, 0.2)} size={48} border={C.red}><b style={{ color: C.red }}>36 steps</b>: 108 across, 72 up</Card>
      <Card x={1000} y={600} w={880} start={c(2, 0.45)} size={48} color={PURPLE}>108 ÷ 12 = <b>9</b> tables across</Card>
      <Card x={1000} y={695} w={880} start={c(2, 0.7)} size={48} color={GREEN}>72 ÷ 9 = <b>8</b> tables up</Card>
      <Eq x={70} y={150} start={c(3, 0.3)} size={64} tex={`(${cl('#7b61ff', '9-1')})+(${cl('#17a05a', '8-1')})=`} />
      <Answer x={850} y={235} value="15" start={c(3, 0.88)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const gR = mk(90, 800, 14);
  return (
    <>
      <Stage>
        <g opacity={0.55}>
          <GridLines m={gR} L={10} W={7} nx={6} ny={6} />
          <Seg a={gR(0, 0)} b={gR(63, 42)} color={C.blue} w={4} />
        </g>
      </Stage>
      <Card x={940} y={150} w={940} start={c(0, 0.2)} size={58} border={C.primary}>
        <span style={{ color: C.primary }}>Flip</span> the table, not the ball.
      </Card>
      <Card x={940} y={360} w={940} start={c(1, 0.2)} size={46}>
        <div style={{ fontWeight: 900 }}>bounces = grid-line crossings</div>
        <div style={{ color: PURPLE, marginTop: 8 }}>find the first corner, then count</div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(10, 7, RT, 'How many bounces?', true),
  'sol1-trace': Trace,
  'sol1-unfold': Unfold,
  'sol1-aim': Aim,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(12, 9, RV, 'How many bounces on 12 by 9?', false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 10 x 7 pool table, ball bottom-left, the first 4 bounce segments dashed with an arrow. No answer.
export const Thumb: React.FC = () => {
  const m = mk(60, 500, 56);
  const P = REAL.map(([x, y]) => m(x, y));
  const e: Pt = lerp(P[0], P[1], 0.6), d = [P[1][0] - P[0][0], P[1][1] - P[0][1]];
  const ang = Math.atan2(d[1], d[0]);
  const h = (s: number) => `${e[0] - 50 * Math.cos(ang + s)} ${e[1] - 50 * Math.sin(ang + s)}`;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span style={{ color: C.red }}>20?</span>]}>
      <svg viewBox="0 0 700 620" style={{ width: '100%', height: '100%' }}>
        <rect x={60} y={500 - 392} width={560} height={392} rx={8} fill={FELT} stroke={RAIL} strokeWidth={30} />
        {[m(0, 0), m(10, 0), m(0, 7), m(10, 7)].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={28} fill="#2f3440" />)}
        <path d={`M ${P.map((p) => p.join(' ')).join(' L ')}`} fill="none" stroke={C.blue} strokeWidth={10} strokeDasharray="22 16" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${h(0.5)} L ${e[0]} ${e[1]} L ${h(-0.5)}`} fill="none" stroke={C.blue} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        {P.slice(1, 4).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={11} fill={C.red} />)}
        <circle cx={P[0][0] + 6} cy={P[0][1] - 6} r={22} fill="#fff" stroke={C.ink} strokeWidth={6} />
        <text x={340} y={576} fontFamily={NUNITO} fontWeight={900} fontSize={68} fill={C.ink} textAnchor="middle" dominantBaseline="central">10</text>
        <text x={672} y={304} fontFamily={NUNITO} fontWeight={900} fontSize={68} fill={C.ink} textAnchor="middle" dominantBaseline="central">7</text>
      </svg>
    </ThumbFrame>
  );
};
