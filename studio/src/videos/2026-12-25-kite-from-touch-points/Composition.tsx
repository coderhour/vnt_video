import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-kite-from-touch-points';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = '#333';
const GREEN = C.primary;
const PURP = C.violet;
const ORANGE = '#f97316';
const RED = C.red;
const OK = C.green;
const PX = 1010;
const NEVER = 1e9;

type V = [number, number];
type Tf = (p: V) => V;

// ---------- geometry (maths plane, y up) ----------

type Geo = { A: V; B: V; C: V; D: V; O: V; r: number; P: V; Q: V; R: V; S: V; T: Tf };
const mkGeo = (a: number, b: number, T: Tf): Geo => {
  const h = 2 * Math.sqrt(a * b);
  const t = a / (a + b);
  const sx = -a - t * (b - a);
  const sy = h * (1 - t);
  return { A: [-a, h], B: [a, h], C: [b, 0], D: [-b, 0], O: [0, h / 2], r: h / 2, P: [0, h], Q: [-sx, sy], R: [0, 0], S: [sx, sy], T };
};
const TM: Tf = ([x, y]) => [500 + 20 * x, 700 - 20 * y];
const TV: Tf = ([x, y]) => [520 + 9.4 * x, 660 - 9.4 * y];
const G = mkGeo(5, 20, TM);
const GV = mkGeo(5, 45, TV);

const pts = (g: Geo, ...p: V[]) => p.map((q) => g.T(q).join(',')).join(' ');
const refl = (X: V, a: V, b: V, p: number): V => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = ((X[0] - a[0]) * dx + (X[1] - a[1]) * dy) / (dx * dx + dy * dy);
  const F: V = [a[0] + t * dx, a[1] + t * dy];
  const k = 1 - 2 * p;
  return [F[0] + (X[0] - F[0]) * k, F[1] + (X[1] - F[1]) * k];
};
// p turned by `t` half turns about the midpoint of ab
const halfTurn = (p: V, a: V, b: V, t: number): V => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, c = Math.cos(Math.PI * t), n = Math.sin(Math.PI * t);
  return [mx + (p[0] - mx) * c - (p[1] - my) * n, my + (p[0] - mx) * n + (p[1] - my) * c];
};
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

// ---------- svg helpers (all take maths points) ----------

const Sg: React.FC<{ g: Geo; a: V; b: V; color?: string; w?: number; op?: number; p?: number; dash?: string }> = ({ g, a, b, color = INK, w = 10, op = 1, p = 1, dash }) => {
  if (op <= 0 || p <= 0) return null;
  const [x1, y1] = g.T(a), [x2, y2] = g.T(lerp(a, b, p));
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};
const Tk: React.FC<{ g: Geo; a: V; b: V; n: number; color: string; op?: number; at?: number }> = ({ g, a, b, n, color, op = 1, at: tt = 0.5 }) => {
  if (op <= 0) return null;
  const A = g.T(a), B = g.T(b);
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const m: V = [A[0] + dx * tt, A[1] + dy * tt];
  return (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 16;
        const cx = m[0] + ux * o, cy = m[1] + uy * o;
        return <line key={i} x1={cx - nx * 17} y1={cy - ny * 17} x2={cx + nx * 17} y2={cy + ny * 17} stroke={color} strokeWidth={7} strokeLinecap="round" />;
      })}
    </g>
  );
};
const Chev: React.FC<{ g: Geo; a: V; b: V; at?: number; op: number }> = ({ g, a, b, at: tt = 0.3, op }) => {
  if (op <= 0) return null;
  const A = g.T(a), B = g.T(b);
  const m: V = [A[0] + (B[0] - A[0]) * tt, A[1] + (B[1] - A[1]) * tt];
  const s = B[0] > A[0] ? 1 : -1;
  return <polyline points={`${m[0] - 10 * s},${m[1] - 17} ${m[0] + 10 * s},${m[1]} ${m[0] - 10 * s},${m[1] + 17}`} fill="none" stroke={PURP} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={op} />;
};
const T: React.FC<{ g: Geo; at: V; dx?: number; dy?: number; s?: string; color?: string; op?: number; size?: number }> = ({ g, at: p, dx = 0, dy = 0, s, color = INK, op = 1, size = 56 }) => {
  if (op <= 0) return null;
  const [x, y] = g.T(p);
  return (
    <text x={x + dx} y={y + dy} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={color} opacity={op} paintOrder="stroke" stroke="#fff" strokeWidth={12} strokeLinejoin="round">{s}</text>
  );
};
const Dot: React.FC<{ g: Geo; at: V; color?: string; op?: number; r?: number }> = ({ g, at: p, color = GREEN, op = 1, r = 13 }) => {
  if (op <= 0) return null;
  const [x, y] = g.T(p);
  return <circle cx={x} cy={y} r={r * (0.5 + 0.5 * op)} fill={color} stroke="#fff" strokeWidth={4} opacity={op} />;
};
const RM: React.FC<{ g: Geo; at: V; to1: V; to2: V; op: number; size?: number }> = ({ g, at: p, to1, to2, op, size = 26 }) => {
  if (op <= 0) return null;
  const c = g.T(p), a = g.T(to1), b = g.T(to2);
  const u = (q: V): V => { const d = Math.hypot(q[0] - c[0], q[1] - c[1]); return [(q[0] - c[0]) / d, (q[1] - c[1]) / d]; };
  const ua = u(a), ub = u(b);
  const p1: V = [c[0] + ua[0] * size, c[1] + ua[1] * size], p3: V = [c[0] + ub[0] * size, c[1] + ub[1] * size];
  const p2: V = [p1[0] + ub[0] * size, p1[1] + ub[1] * size];
  return <polyline points={`${p1} ${p2} ${p3}`} fill="none" stroke={INK} strokeWidth={6} opacity={op} />;
};
const Arrow2: React.FC<{ g: Geo; a: V; b: V; color: string; op: number }> = ({ g, a, b, color, op }) => {
  if (op <= 0) return null;
  const A = g.T(a), B = g.T(b);
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L;
  const head = (P: V, s: number) => `${P[0] + (-ux * 26 - uy * 14) * s},${P[1] + (-uy * 26 + ux * 14) * s} ${P[0]},${P[1]} ${P[0] + (-ux * 26 + uy * 14) * s},${P[1] + (-uy * 26 - ux * 14) * s}`;
  return (
    <g opacity={op} stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} />
      <polyline points={head(B, 1)} />
      <polyline points={head(A, -1)} />
    </g>
  );
};

// ---------- the figure ----------

type L = { abcd?: number; pq?: [number, number, number, number]; kiteFill?: number; kiteLine?: number; kiteColor?: string; trapFill?: number; circle?: number; dots?: number; par?: number; legTicks?: number; dim?: number };
const Fig: React.FC<{ g?: Geo; L?: L; under?: React.ReactNode; children?: React.ReactNode }> = ({ g = G, L: l = {}, under, children }) => {
  const { abcd = 1, pq = [0, 0, 0, 0], kiteFill = 0, kiteLine = 0, kiteColor = GREEN, trapFill = 0, circle = 1, dots, par = 0, legTicks = 0, dim = 1 } = l;
  const cp = g.T(g.O);
  const U = Math.abs(g.T([1, 0])[0] - g.T([0, 0])[0]);
  const lab = abcd;
  const big = U > 15;
  const dyT = big ? -42 : -38;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <polygon points={pts(g, g.A, g.B, g.C, g.D)} fill={`rgba(60,131,246,${0.14 * trapFill})`} stroke="none" />
      <circle cx={cp[0]} cy={cp[1]} r={g.r * U} fill="rgba(123,97,255,0.10)" stroke={PURP} strokeWidth={8} opacity={circle * dim} />
      {under}
      <polygon points={pts(g, g.P, g.Q, g.R, g.S)} fill={kiteColor} fillOpacity={0.3 * kiteFill} stroke="none" />
      <polygon points={pts(g, g.A, g.B, g.C, g.D)} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" opacity={dim} />
      {kiteLine > 0 && <polygon points={pts(g, g.P, g.Q, g.R, g.S)} fill="none" stroke={kiteColor} strokeWidth={10} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - kiteLine} opacity={kiteLine > 0 ? 1 : 0} />}
      <Chev g={g} a={g.A} b={g.B} op={par} at={0.27} />
      <Chev g={g} a={g.D} b={g.C} op={par} at={0.27} />
      <Tk g={g} a={g.A} b={g.D} n={1} color={ORANGE} op={legTicks} />
      <Tk g={g} a={g.B} b={g.C} n={1} color={ORANGE} op={legTicks} />
      <T g={g} at={g.A} dx={-34} dy={dyT} s="A" op={lab} />
      <T g={g} at={g.B} dx={34} dy={dyT} s="B" op={lab} />
      <T g={g} at={g.C} dx={36} dy={-dyT} s="C" op={lab} />
      <T g={g} at={g.D} dx={-36} dy={-dyT} s="D" op={lab} />
      {([['P', g.P, 0, dyT], ['Q', g.Q, 44, 0], ['R', g.R, 0, 46], ['S', g.S, -44, 0]] as [string, V, number, number][]).map(([s, p, dx, dy], i) => (
        <g key={s}>
          <Dot g={g} at={p} op={Math.max(pq[i], dots ?? 0)} />
          <T g={g} at={p} dx={dx} dy={dy} s={s} color={GREEN} op={pq[i]} />
        </g>
      ))}
      {children}
    </svg>
  );
};
const ALLPQ: [number, number, number, number] = [1, 1, 1, 1];

// ---------- panel pieces ----------

const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = NEVER, x = PX, size = 52, color = INK }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', color, ...s, opacity: o }}><Tex tex={tex} size={size} color={color} /></div>;
};
const Chip: React.FC<{ x?: number; y: number; start: number; end?: number; color: string; bg?: string; size?: number; glow?: number; children: React.ReactNode }> = ({ x = PX, y, start, end = NEVER, color, bg = C.card, size = 52, glow = 0, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: bg, border: `6px solid ${color}`, borderRadius: 30, padding: '12px 30px', fontSize: size, fontWeight: 900, lineHeight: 1.2, boxShadow: `0 10px 30px rgba(30,40,80,0.08), 0 0 ${50 * glow}px ${color}`, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', ...s, opacity: o }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; start: number; end?: number; chime: number; letter: string; tex: string }> = ({ x, y, start, end = NEVER, chime, letter, tex }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 12) * (1 - ease(f, end - 6, 8));
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 36, padding: '8px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: s, transform: `scale(${0.85 + 0.15 * s})`, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 84, fontWeight: 900 }}>{letter}</span>
          <Tex tex={tex} size={80} color="#fff" />
        </div>
      )}
    </>
  );
};
const Prompt: React.FC<{ y: number; w?: number; size: number; children: React.ReactNode }> = ({ y, w = 870, size, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: PX, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>{children}</div>;
};
const CHS = ['100', '160', '200', '250', '320'];
const Choices: React.FC<{ y: number; size?: number; mark?: { i: number; color: string; from: number } }> = ({ y, size = 48, mark }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 870, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CHS.map((c, i) => {
        const m = mark && mark.i === i ? ease(f, mark.from, 10) : 0;
        return (
          <div key={i} style={{ background: m > 0 ? mark!.color : C.card, color: m > 0 ? '#fff' : INK, borderRadius: 18, padding: '4px 18px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: m > 0 ? '#fff' : C.muted, fontSize: 30 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={m > 0 ? '#fff' : INK} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const k = 0.5 + 0.2 * Math.sin(f / 7) * pulse(f, l(0, 0.1), NEVER);
  const glow = pulse(f, l(1, 0.05), NEVER);
  return (
    <>
      <Fig L={{ kiteFill: k / 0.3 * 0.3 + 0.2, kiteLine: 1, abcd: 0 }} />
      <Chip y={260} start={l(0, 0.2)} color={PURP} bg="rgba(123,97,255,0.10)" glow={glow}><span>more than half?</span></Chip>
      <Chip y={430} start={l(0, 0.5)} color={ORANGE} bg="rgba(249,115,22,0.10)" glow={glow}><span>less than half?</span></Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const pq = [0, 0.25, 0.5, 0.75].map((d) => ease(f, l(3, 0.15 + d * 0.9), 10)) as [number, number, number, number];
  const ten = ease(f, l(2, 0.1), 10), forty = ease(f, l(2, 0.6), 10);
  const kl = ease(f, l(4, 0.3), 40);
  return (
    <>
      <Fig L={{ abcd: ease(f, l(1, 0.2), 12), pq, par: ease(f, l(1, 0.35), 10), legTicks: ease(f, l(1, 0.75), 10), kiteLine: kl, kiteFill: ease(f, l(4, 0.8), 14) }}>
        <T g={G} at={[0, 20]} dy={-100} s="10" color={ORANGE} op={ten} />
        <T g={G} at={[0, 0]} dy={104} s="40" color={ORANGE} op={forty} />
      </Fig>
      <Prompt y={110} size={37}>
        Isosceles trapezoid ABCD has AB ∥ CD, AB = 10 and CD = 40. A circle touches all four sides, at P, Q, R and S. What is the area of quadrilateral PQRS?
      </Prompt>
      <Choices y={500} size={52} />
      <Chip y={650} start={l(4, 0.5)} color={GREEN} bg="rgba(12,194,129,0.12)"><span>area of PQRS = ?</span></Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const e = (d: number) => ease(f, l(0, 0.25 + d), 12);
  const a1 = ease(f, l(1, 0.3), 12), a2 = ease(f, l(1, 0.7), 12);
  const { P, Q, R: Rr, S } = G;
  return (
    <>
      <Fig L={{ pq: ALLPQ, kiteFill: ease(f, l(0, 0.8), 14) }}>
        <Sg g={G} a={P} b={Q} color={GREEN} p={e(0)} />
        <Sg g={G} a={Q} b={Rr} color={GREEN} p={e(0.15)} />
        <Sg g={G} a={Rr} b={S} color={GREEN} p={e(0.3)} />
        <Sg g={G} a={S} b={P} color={GREEN} p={e(0.45)} />
        <Arrow2 g={G} a={[1.8, 0.4]} b={[1.8, 19.6]} color={ORANGE} op={a1} />
        <Arrow2 g={G} a={[-8, 15]} b={[8, 15]} color={PURP} op={a2} />
      </Fig>
      <Chip y={250} start={l(1, 0.3)} color={ORANGE} bg="rgba(249,115,22,0.12)"><span>tall = ?</span></Chip>
      <Chip y={400} start={l(1, 0.7)} color={PURP} bg="rgba(123,97,255,0.12)"><span>wide = ?</span></Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig L={{ pq: ALLPQ, kiteFill: 1, kiteLine: 1 }} />
    <Countdown scene={scene} seconds={5} x={1400} y={360} tick={TICK} />
    <Chip y={612} start={4} color={GREEN} bg="rgba(12,194,129,0.12)" size={46}><span>area of PQRS = ?</span></Chip>
    <Choices y={730} />
  </>
);

const Tangent: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fold = ease(f, l(0, 0.1), 14);
  const flip = ease(f, l(0, 0.3), 45);
  const flipOp = ease(f, l(0, 0.25), 6) * (1 - ease(f, l(1, 0), 10));
  const half: V[] = [G.D, G.R, G.P, G.A];
  const fl = half.map((p) => refl(p, [0, 0], [0, 20], flip));
  const five = ease(f, l(1, 0.15), 10), tw = ease(f, l(1, 0.55), 10);
  const mir = ease(f, l(2, 0.1), 10);
  const sw = pulse(f, l(2, 0.5), l(3, 0));
  const t3 = ease(f, l(3, 0.1), 10), t4 = ease(f, l(3, 0.55), 10);
  return (
    <>
      <Fig L={{ pq: [1, 1, 1, 1], dots: 1, kiteFill: 0.5, kiteLine: 1 }}
        under={flipOp > 0 && <polygon points={pts(G, ...fl)} fill="rgba(249,115,22,0.35)" stroke={ORANGE} strokeWidth={6} strokeLinejoin="round" opacity={flipOp} />}>
        <Sg g={G} a={[0, -0.7]} b={[0, 20.7]} color="#9aa1b0" w={6} dash="14 12" op={fold} />
        <Sg g={G} a={G.A} b={G.P} color={ORANGE} w={14} op={five} />
        <Sg g={G} a={G.D} b={G.R} color={ORANGE} w={14} op={tw} />
        <T g={G} at={[-2.5, 20]} dy={46} s="5" color={ORANGE} op={five} />
        <T g={G} at={[-10, 0]} dy={-46} s="20" color={ORANGE} op={tw} />
        <Sg g={G} a={G.A} b={G.O} color="#9aa1b0" w={6} dash="14 12" op={mir} />
        <Sg g={G} a={G.A} b={G.S} color={ORANGE} w={14} op={mir} />
        <Sg g={G} a={G.A} b={G.P} color={ORANGE} w={14 + 6 * sw} op={mir} />
        <Tk g={G} a={G.A} b={G.P} n={1} color={RED} op={mir} />
        <Tk g={G} a={G.A} b={G.S} n={1} color={RED} op={mir} />
        <T g={G} at={[-6.5, 18]} dx={-46} dy={-26} s="5" color={ORANGE} op={t3} />
        <Sg g={G} a={G.D} b={G.S} color={PURP} w={14} op={t3} />
        <Tk g={G} a={G.D} b={G.R} n={2} color={PURP} op={t3} />
        <Tk g={G} a={G.D} b={G.S} n={2} color={PURP} op={t3} at={0.35} />
        <T g={G} at={[-14, 8]} dx={-50} s="20" color={PURP} op={t4} />
      </Fig>
      <R y={170} tex="AD=5+20=25" start={l(4, 0.1)} color={INK} size={64} />
    </>
  );
};

const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const drop = ease(f, l(0, 0.3), 20);
  const tri = ease(f, l(0, 0.8), 14);
  const fifteen = ease(f, l(1, 0.3), 10);
  const slide = ease(f, l(4, 0.15), 30);
  const E: V = [-5, 0];
  return (
    <>
      <Fig L={{ pq: ALLPQ, kiteFill: 0.4, kiteLine: 1 }}
        under={<polygon points={pts(G, G.A, E, G.D)} fill="rgba(60,131,246,0.28)" opacity={tri} />}>
        <Sg g={G} a={G.A} b={E} color={INK} w={9} p={drop} />
        <RM g={G} at={E} to1={G.A} to2={G.D} op={ease(f, l(0, 0.85), 8)} size={24} />
        <T g={G} at={[-12.5, 0]} dy={-44} s="15" color={ORANGE} op={fifteen} size={52} />
        <T g={G} at={[-5, 10]} dx={-52} s="h" color={ORANGE} op={ease(f, l(2, 0.1), 10) * (1 - ease(f, l(3, 0.65), 6))} size={52} />
        <T g={G} at={[-5, 10]} dx={-46} s="20" color={GREEN} op={ease(f, l(3, 0.7), 10)} size={52} />
        <T g={G} at={[-12.5, 10]} dx={-52} dy={-22} s="25" color={ORANGE} op={ease(f, l(2, 0.3), 10)} size={52} />
        {slide > 0 && <Sg g={G} a={[-5 + 5 * slide, 0]} b={[-5 + 5 * slide, 20]} color={GREEN} w={14} op={ease(f, l(4, 0.1), 6)} />}
      </Fig>
      <R y={150} tex="20-5=15" start={l(1, 0.3)} end={l(2, 0)} />
      <R y={150} tex="15^2+h^2=25^2" start={l(2, 0.3)} />
      <R y={280} tex="h^2=625-225=400" start={l(3, 0.1)} />
      <R y={410} tex="h=20" start={l(3, 0.7)} color={GREEN} size={64} />
      <R y={560} tex="PR=20" start={l(4, 0.6)} color={GREEN} size={64} />
    </>
  );
};

const Width: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const q = ease(f, l(0, 0.1), 10);
  const walk = ease(f, l(0, 0.35), 90);
  const dot: V = lerp(G.A, G.S, walk);
  const big = ease(f, l(2, 0.1), 12), small = ease(f, l(2, 0.6), 12);
  const e = ease(f, l(3, 0.1), 14);
  return (
    <>
      <Fig L={{ pq: ALLPQ, kiteFill: 0.35, kiteLine: 1 }}>
        <Sg g={G} a={G.S} b={[0, 16]} color="#9aa1b0" w={6} dash="12 10" op={q} />
        <T g={G} at={[-4, 16]} dy={-36} s="?" color={ORANGE} op={q * (1 - ease(f, l(2, 0.5), 8))} size={60} />
        <Sg g={G} a={[-5, 1.8]} b={[-20, 1.8]} color={ORANGE} w={9} op={big} />
        <polyline points={`${G.T([-19.2, 3]).join(',')} ${G.T([-20, 1.8]).join(',')} ${G.T([-19.2, 0.6]).join(',')}`} fill="none" stroke={ORANGE} strokeWidth={9} strokeLinecap="round" opacity={big} />
        <T g={G} at={[-12.5, 1.8]} dy={-46} s="15" color={ORANGE} op={big} size={52} />
        <Sg g={G} a={[-5, 16]} b={G.S} color={ORANGE} w={12} op={small} />
        <T g={G} at={[-6.5, 16]} dy={-46} s="3" color={ORANGE} op={small} size={52} />
        <Sg g={G} a={[0, 16]} b={[-5, 16]} color={GREEN} w={12} op={e} />
        <T g={G} at={[-2.5, 16]} dy={-46} s="5" color={GREEN} op={e} size={52} />
        <Sg g={G} a={[-5, 20]} b={[-5, 12]} color="#9aa1b0" w={5} dash="10 10" op={e} />
        {walk > 0 && walk < 1 && <Dot g={G} at={dot} color={ORANGE} />}
      </Fig>
      <R y={150} tex="\dfrac{5}{25}=\dfrac15" start={l(1, 0.35)} end={l(2, 0)} size={64} />
      <R y={150} tex="\dfrac15\times15=3" start={l(2, 0.6)} end={l(3, 0)} size={64} />
      <R y={150} tex="5+3=8" start={l(3, 0.4)} color={GREEN} size={72} />
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const split = ease(f, l(0, 0.2), 14);
  const tri = ease(f, l(1, 0.1), 16) * (1 - ease(f, l(2, 0), 10));
  const turn = ease(f, l(1, 0.05), 30);
  const dimA = 0.35 * ease(f, l(3, 0), 14);
  const tick = ease(f, l(4, 0.75), 10);
  // panel triangle P-R-S turned: base PR (20) flat at the bottom, apex S 8 above
  const bx0 = 1060, bx1 = 1460, by = 520;
  const apx = bx0 + 16 * 20, apy = by - 8 * 20;
  const rot = (1 - turn) * -90;
  return (
    <>
      <Fig L={{ pq: ALLPQ, kiteLine: 1, kiteFill: 0.15, dim: 1 - dimA / 0.35 * 0.65 }}
        under={<>
          <polygon points={pts(G, G.P, G.S, G.R)} fill="rgba(12,194,129,0.45)" opacity={split} />
          <polygon points={pts(G, G.P, G.Q, G.R)} fill="rgba(123,97,255,0.30)" opacity={split} />
        </>}>
        <Sg g={G} a={G.P} b={G.R} color={INK} w={8} p={split} />
        <Sg g={G} a={G.P} b={G.R} color={PURP} w={10} op={ease(f, l(3, 0.1), 10)} />
        <T g={G} at={[0, 10]} dx={60} s="20" color={PURP} op={ease(f, l(3, 0.2), 10) * (1 - ease(f, l(4, 0), 8))} size={52} />
        <T g={G} at={[-4, 10]} s="r = 10" color={PURP} op={0} />
      </Fig>
      {tri > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: tri }}>
          <g transform={`rotate(${rot} ${(bx0 + bx1) / 2} ${(by + apy) / 2})`}>
            <polygon points={`${bx0},${by} ${bx1},${by} ${apx},${apy}`} fill="rgba(12,194,129,0.45)" stroke={GREEN} strokeWidth={8} strokeLinejoin="round" />
          </g>
          <g opacity={turn > 0.95 ? 1 : 0}>
            <line x1={apx} y1={apy} x2={apx} y2={by} stroke={INK} strokeWidth={5} strokeDasharray="10 8" />
            <text x={(bx0 + bx1) / 2} y={by + 50} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" fill={INK}>20</text>
            <text x={apx + 44} y={(apy + by) / 2} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" fill={ORANGE}>8</text>
          </g>
        </svg>
      )}
      <R y={600} tex="\dfrac12\times20\times8=80" start={l(1, 0.55)} end={l(2, 0)} />
      <R y={150} tex="2\times80=160" start={l(2, 0.35)} end={l(3, 0)} size={64} />
      <Badge x={PX} y={290} start={l(2, 0.75)} end={l(3, 0)} chime={l(2, 1)} letter="B" tex="160" />
      <R y={170} tex="r=10" start={l(3, 0.3)} end={l(4, 0)} size={60} />
      <R y={290} tex="\text{area}=100\pi" start={l(3, 0.6)} end={l(4, 0)} size={60} />
      <R y={170} tex="100\pi\approx314" start={l(4, 0.05)} size={56} />
      <R y={280} tex="\text{half}\approx157" start={l(4, 0.3)} size={56} />
      <R y={390} tex="160>157" start={l(4, 0.55)} color={GREEN} size={60} />
      <Chip y={540} start={l(4, 0.75)} color={OK} bg="rgba(33,196,93,0.12)" size={46}><span>more than half</span><span style={{ color: OK, fontSize: 60, opacity: tick }}>✓</span></Chip>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const trap = ease(f, l(0, 0.1), 14);
  const peel = ease(f, l(0, 0.6), 20) * (1 - ease(f, l(1, 0), 14) * 0.9);
  const gone = ease(f, l(5, 0.4), 16);
  const twin = ease(f, l(4, 0.1), 14);
  const aOn = ease(f, l(2, 0.1), 10), dOn = ease(f, l(3, 0.1), 10);
  const { A, B, C: Cc, D, P, Q, R: Rr, S } = G;
  const corners: { k: string; poly: V[]; d: V }[] = [
    { k: 'a', poly: [A, P, S], d: [-1.2, 0.8] }, { k: 'b', poly: [B, P, Q], d: [1.2, 0.8] },
    { k: 'c', poly: [Cc, Rr, Q], d: [1.2, -0.8] }, { k: 'd', poly: [D, Rr, S], d: [-1.2, -0.8] },
  ];
  const sx: V = [-8, 20];
  return (
    <>
      <Fig L={{ pq: ALLPQ, kiteFill: 0.5, kiteLine: 1, trapFill: trap * (1 - gone) }}
        under={corners.map((c) => {
          const lit = c.k === 'a' ? Math.max(aOn * (1 - ease(f, l(3, 0), 8)), twin) : c.k === 'd' ? Math.max(dOn * (1 - ease(f, l(4, 0), 8)), twin) : twin;
          const base = 0.3 + 0.35 * lit;
          const o = (1 - gone) * (0.15 + 0.85 * ease(f, l(0, 0.5), 14));
          return <polygon key={c.k} points={pts(G, ...c.poly.map((p): V => [p[0] + c.d[0] * peel * 0.5, p[1] + c.d[1] * peel * 0.5]))} fill={`rgba(249,115,22,${base})`} stroke={ORANGE} strokeWidth={5} opacity={o} />;
        })}>
        <Sg g={G} a={S} b={sx} color={INK} w={6} dash="10 8" op={aOn * (1 - ease(f, l(3, 0), 8))} />
        <Sg g={G} a={A} b={sx} color={INK} w={6} dash="10 8" op={aOn * (1 - ease(f, l(3, 0), 8))} />
        <T g={G} at={[-8, 19]} dx={-30} s="4" color={ORANGE} op={aOn * (1 - ease(f, l(3, 0), 8))} size={52} />
        <Sg g={G} a={S} b={[-8, 0]} color={INK} w={6} dash="10 8" op={dOn * (1 - ease(f, l(4, 0), 8))} />
        <T g={G} at={[-8, 8]} dx={50} s="16" color={ORANGE} op={dOn * (1 - ease(f, l(4, 0), 8))} size={52} />
      </Fig>
      <R y={140} tex="\dfrac{10+40}{2}\times20=25\times20=500" start={l(1, 0.1)} size={48} />
      <R y={300} tex="\dfrac15\text{ of }20=4" start={l(2, 0.15)} end={l(3, 0)} />
      <R y={490} tex="\dfrac12\times5\times4=10" start={l(2, 0.6)} end={l(3, 0)} color={ORANGE} />
      <R y={300} tex="20-4=16" start={l(3, 0.1)} end={l(4, 0)} />
      <R y={440} tex="\dfrac12\times20\times16=160" start={l(3, 0.5)} end={l(4, 0)} color={ORANGE} />
      <Chip y={590} start={l(3, 0.7)} end={l(4, 0)} color={ORANGE} size={44}><span>one corner</span></Chip>
      <R y={300} tex="2\times(10+160)=340" start={l(4, 0.3)} end={l(5, 0)} color={ORANGE} />
      <R y={300} tex="500-340=160\;\checkmark" start={l(5, 0.1)} color={OK} size={60} />
      <Sequence from={l(5, 0.8)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Chip y={460} start={l(6, 0.2)} color={PURP} bg="rgba(123,97,255,0.10)" size={44}><span>not a neat kite? cut the corners</span></Chip>
    </>
  );
};

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const os = ease(f, l(0, 0.25), 14);
  const rm = ease(f, l(0, 0.6), 10);
  // panel leg arrow with its step triangle (scale 8 px/unit), turned a quarter turn clockwise
  const o: V = [1740, 400]; // start (A end)
  const k = 13;
  const turn = ease(f, l(1, 0.55), 40);
  const shrink = ease(f, l(3, 0.1), 30);
  const sc = 1 - 0.6 * shrink;
  const ang = 90 * turn;
  const showLabs1 = ease(f, l(1, 0.2), 10) * (1 - ease(f, l(1, 0.55), 6));
  const showLabs2 = ease(f, l(2, 0.05), 10) * (1 - ease(f, l(3, 0.05), 6));
  const mid = ease(f, l(2, 0.5), 14);
  const eight = ease(f, l(3, 0.3), 10);
  const wide = ease(f, l(4, 0.15), 12), box = ease(f, l(4, 0.5), 14);
  return (
    <>
      <Fig L={{ pq: ALLPQ, kiteFill: 0.3, kiteLine: 1 }}>
        <Sg g={G} a={G.O} b={G.S} color={PURP} w={11} p={os} />
        <RM g={G} at={G.S} to1={G.O} to2={G.A} op={rm} size={24} />
        {mid > 0 && <Sg g={G} a={[1, 7]} b={[-7, 13]} color={ORANGE} w={9} op={mid * (1 - shrink)} dash="1 0" />}
        <T g={G} at={[0, 10]} dx={22} dy={30} s="" op={0} />
        <Sg g={G} a={G.O} b={[-8, 10]} color={ORANGE} w={10} op={eight} />
        <Sg g={G} a={[-8, 10]} b={G.S} color={ORANGE} w={10} op={eight} />
        <T g={G} at={[-4, 10]} dy={42} s="8" color={ORANGE} op={eight} size={52} />
        <T g={G} at={[-8, 13]} dx={-40} s="6" color={ORANGE} op={eight} size={52} />
        <Sg g={G} a={G.S} b={G.Q} color={GREEN} w={10} op={wide} />
        <T g={G} at={[0, 16]} dy={44} s="16" color={GREEN} op={wide} size={52} />
        <polygon points={pts(G, [-8, 0], [8, 0], [8, 20], [-8, 20])} fill="none" stroke={ORANGE} strokeWidth={6} strokeDasharray="14 10" opacity={box} />
      </Fig>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, l(1, 0.1), 10) * (1 - ease(f, l(4, 0), 8)) }}>
        <g transform={`rotate(${ang} ${o[0]} ${o[1]})`}>
          <g transform={`translate(${o[0]} ${o[1]}) scale(${sc}) translate(${-o[0]} ${-o[1]})`}>
            <polygon points={`${o[0]},${o[1]} ${o[0] - 15 * k},${o[1]} ${o[0] - 15 * k},${o[1] + 20 * k}`} fill="rgba(249,115,22,0.14)" stroke="none" />
            <line x1={o[0]} y1={o[1]} x2={o[0] - 15 * k} y2={o[1]} stroke="#9aa1b0" strokeWidth={5} strokeDasharray="10 8" />
            <line x1={o[0] - 15 * k} y1={o[1]} x2={o[0] - 15 * k} y2={o[1] + 20 * k} stroke="#9aa1b0" strokeWidth={5} strokeDasharray="10 8" />
            <line x1={o[0]} y1={o[1]} x2={o[0] - 15 * k} y2={o[1] + 20 * k} stroke={ORANGE} strokeWidth={10} strokeLinecap="round" />
          </g>
        </g>
        <text x={o[0] - 7.5 * k} y={o[1] - 18} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" fill={ORANGE} opacity={showLabs1}>15</text>
        <text x={o[0] - 15 * k - 44} y={o[1] + 10 * k} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" fill={ORANGE} opacity={showLabs1}>20</text>
        <text x={o[0] - 10 * k} y={o[1] - 15 * k - 18} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" fill={ORANGE} opacity={showLabs2}>20</text>
        <text x={o[0] + 52} y={o[1] - 7.5 * k} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" fill={ORANGE} opacity={showLabs2}>15</text>
      </svg>
      <R y={470} tex="20\text{ left},\;15\text{ up}" start={l(2, 0.15)} end={l(3, 0)} size={48} />
      <Chip y={590} start={l(2, 0.5)} end={l(3, 0)} color={PURP} size={42}><span>same direction as the radius</span></Chip>
      <R y={470} tex="10=\dfrac25\times25" start={l(3, 0.2)} size={52} />
      <R y={600} tex="8\text{ left},\;6\text{ up}" start={l(3, 0.6)} color={ORANGE} size={52} />
      <R y={150} tex="\dfrac12\times20\times16=160" start={l(4, 0.5)} color={OK} size={56} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, l(0, 0.25), 12) * (1 - ease(f, l(1, 0), 8));
  const c = ease(f, l(1, 0.25), 12) * (1 - ease(f, l(2, 0), 8));
  const d = ease(f, l(2, 0.25), 12) * (1 - ease(f, l(4, 0), 8));
  const flash = 0.6 + 0.4 * Math.sin(f / 3);
  const out = ease(f, l(3, 0.2), 10) * (1 - ease(f, l(4, 0), 8));
  const e = ease(f, l(4, 0.1), 14);
  const fold = ease(f, l(4, 0.55), 40);
  const { P, Q, R: Rr, S } = G;
  const corners: V[][] = [[[-8, 20], P, S], [[8, 20], P, Q], [[-8, 0], Rr, S], [[8, 0], Rr, Q]];
  const axes: [V, V][] = [[P, S], [P, Q], [Rr, S], [Rr, Q]];
  return (
    <>
      <Fig L={{ pq: ALLPQ, kiteFill: 0.35, kiteLine: 1, dim: 1 }}
        under={e > 0 && corners.map((cp, i) => (
          <polygon key={i} points={pts(G, ...cp.map((p) => halfTurn(p, axes[i][0], axes[i][1], fold)))} fill="rgba(239,67,67,0.30)" stroke={RED} strokeWidth={5} opacity={e} />
        ))}>
        <Sg g={G} a={[-5, 16]} b={[5, 16]} color={RED} w={14} op={a} />
        <T g={G} at={[0, 16]} dy={44} s="10" color={RED} op={a} size={52} />
        <Sg g={G} a={[-10, 10]} b={[10, 10]} color={RED} w={14} op={c} />
        <T g={G} at={[0, 10]} dy={44} s="20" color={RED} op={c} size={52} />
        <Sg g={G} a={S} b={Q} color={GREEN} w={10} op={c} />
        <Sg g={G} a={[-12.5, 10]} b={[12.5, 10]} color={RED} w={14} op={d} />
        <T g={G} at={[0, 10]} dy={44} s="25" color={RED} op={d * (1 - out)} size={52} />
        <Sg g={G} a={[-12.5, 10]} b={[-10, 10]} color={RED} w={26} op={out * flash} />
        <Sg g={G} a={[10, 10]} b={[12.5, 10]} color={RED} w={26} op={out * flash} />
        <polygon points={pts(G, [-8, 0], [8, 0], [8, 20], [-8, 20])} fill="none" stroke={ORANGE} strokeWidth={6} strokeDasharray="14 10" opacity={e} />
      </Fig>
      <Chip y={140} start={l(0, 0.05)} end={l(1, 0)} color={RED} bg="rgba(239,67,67,0.10)"><span style={{ color: C.muted, fontSize: 40 }}>Choice A</span><Tex tex="100" size={56} color={RED} /></Chip>
      <R y={290} tex="\dfrac12\times20\times10=100" start={l(0, 0.3)} end={l(1, 0)} color={RED} />
      <Chip y={140} start={l(1, 0.05)} end={l(2, 0)} color={RED} bg="rgba(239,67,67,0.10)"><span style={{ color: C.muted, fontSize: 40 }}>Choice C</span><Tex tex="200" size={56} color={RED} /></Chip>
      <R y={290} tex="\dfrac12\times20\times20=200" start={l(1, 0.3)} end={l(2, 0)} color={RED} />
      <Chip y={140} start={l(2, 0.05)} end={l(4, 0)} color={RED} bg="rgba(239,67,67,0.10)"><span style={{ color: C.muted, fontSize: 40 }}>Choice D</span><Tex tex="250" size={56} color={RED} /></Chip>
      <R y={290} tex="\dfrac12\times20\times25=250" start={l(2, 0.3)} end={l(4, 0)} color={RED} />
      <R y={430} tex="25>20" start={l(3, 0.25)} end={l(4, 0)} color={RED} size={64} />
      <Chip y={140} start={l(4, 0.05)} color={RED} bg="rgba(239,67,67,0.10)"><span style={{ color: C.muted, fontSize: 40 }}>Choice E</span><Tex tex="320" size={56} color={RED} /></Chip>
      <R y={290} tex="20\times16=320" start={l(4, 0.3)} color={RED} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const pulseC = pulse(f, l(1, 0.4), l(1, 0.9));
  return <VariantFig f={f} l={l} pulseC={pulseC} kite={ease(f, l(2, 0.3), 14)} q={ease(f, l(2, 0.4), 10)} scene={scene} />;
};
const VariantFig: React.FC<{ f: number; l: (i: number, t?: number) => number; pulseC: number; kite: number; q: number; scene: { id: string } }> = ({ f, l, pulseC, kite, q }) => (
  <>
    <Fig g={GV} L={{ pq: ALLPQ, kiteFill: kite, kiteLine: kite, abcd: ease(f, l(0, 0.05), 10), legTicks: ease(f, l(1, 0.1), 10), par: 1 }}>
      <T g={GV} at={[0, 30]} dy={-100} s="10" color={ORANGE} op={ease(f, l(0, 0.3), 10)} />
      <T g={GV} at={[0, 0]} dy={104} s="90" color={ORANGE} op={ease(f, l(0, 0.7), 10)} />
      {pulseC > 0 && <circle cx={GV.T(GV.O)[0]} cy={GV.T(GV.O)[1]} r={GV.r * 9.4 + 8 * pulseC} fill="none" stroke={PURP} strokeWidth={8 + 6 * pulseC} opacity={pulseC} />}
    </Fig>
    <Prompt y={120} size={38}>
      An isosceles trapezoid has bases 10 and 90. A circle touches all four sides. What is the area of the kite made by the four touch points?
    </Prompt>
    <Chip y={470} start={l(2, 0.4)} color={GREEN} bg="rgba(12,194,129,0.12)"><span>kite area = ?</span><span style={{ opacity: q }} /></Chip>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GV} L={{ pq: ALLPQ, kiteFill: 1, kiteLine: 1, par: 1, legTicks: 1 }}>
      <T g={GV} at={[0, 30]} dy={-100} s="10" color={ORANGE} />
      <T g={GV} at={[0, 0]} dy={104} s="90" color={ORANGE} />
    </Fig>
    <Countdown scene={scene} seconds={5} x={1400} y={370} tick={TICK} />
    <Prompt y={715} size={46}>Bases 10 and 90.<br />Area of the kite = ?</Prompt>
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GV;
  const E: V = [-5, 0];
  const five = ease(f, l(0, 0.1), 10), f45 = ease(f, l(0, 0.4), 10);
  const drop = ease(f, l(1, 0.1), 18);
  const wl = ease(f, l(2, 0.5), 12);
  const box = ease(f, l(4, 0.35), 14);
  const near = 1 - ease(f, l(2, 0), 10); // the height working clears before the 9 is measured
  const tall = ease(f, l(3, 0.05), 10);
  return (
    <>
      <Fig g={g} L={{ pq: ALLPQ, kiteFill: 0.35, kiteLine: 1, par: 0 }}>
        <Sg g={g} a={g.A} b={g.P} color={ORANGE} w={12} op={five} />
        <Sg g={g} a={g.D} b={g.R} color={ORANGE} w={12} op={f45} />
        <T g={g} at={[-2.5, 30]} dy={42} s="5" color={ORANGE} op={five * near} size={48} />
        <T g={g} at={[-22, 0]} dy={-40} s="45" color={ORANGE} op={f45} size={48} />
        <Sg g={g} a={g.A} b={E} color={INK} w={8} p={drop} op={near} dash="12 8" />
        <T g={g} at={[-5, 15]} dx={-52} s="30" color={GREEN} op={ease(f, l(1, 0.85), 10) * near} size={48} />
        <Sg g={g} a={g.P} b={g.R} color="#9aa1b0" w={6} dash="12 10" op={1 - near} />
        <Sg g={g} a={g.P} b={g.R} color={INK} w={8} op={tall} />
        <T g={g} at={[0, 12]} dx={44} s="30" color={INK} op={tall * (1 - ease(f, l(4, 0), 8))} size={48} />
        <Sg g={g} a={[0, 27]} b={g.S} color={GREEN} w={10} p={wl} />
        <T g={g} at={[-4.5, 27]} dy={46} s="9" color={GREEN} op={wl} size={48} />
        <polygon points={pts(g, [-9, 0], [9, 0], [9, 30], [-9, 30])} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={box} />
      </Fig>
      <R y={150} tex="5+45=50" start={l(0, 0.55)} end={l(1, 0)} size={60} />
      <R y={150} tex="45-5=40" start={l(1, 0.2)} end={l(2, 0)} size={52} />
      <R y={260} tex="50^2-40^2=900=30^2" start={l(1, 0.45)} end={l(2, 0)} size={52} />
      <R y={370} tex="\text{height}=30" start={l(1, 0.8)} end={l(2, 0)} color={GREEN} size={52} />
      <R y={150} tex="\dfrac{5}{50}=\dfrac1{10}" start={l(2, 0.1)} end={l(3, 0)} size={56} />
      <R y={330} tex="\dfrac1{10}\times40=4" start={l(2, 0.4)} end={l(3, 0)} size={56} />
      <R y={510} tex="5+4=9" start={l(2, 0.7)} end={l(3, 0)} size={56} color={GREEN} />
      <R y={150} tex="\dfrac12\times30\times9=135" start={l(3, 0.1)} end={l(4, 0)} size={56} />
      <R y={320} tex="2\times135=270" start={l(3, 0.75)} end={l(4, 0)} size={64} color={OK} />
      <Badge x={PX} y={440} start={l(3, 0.88)} end={l(4, 0)} chime={l(3, 1)} letter="" tex="270" />
      <Chip y={150} start={l(4, 0.1)} color={RED} bg="rgba(239,67,67,0.10)" size={56}><Tex tex="30\times18=540" size={56} color={RED} /><span style={{ color: RED }}>✗</span></Chip>
      <Chip y={290} start={l(4, 0.55)} color={PURP} size={46}><span>take half</span></Chip>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const t = ease(f, l(0, 0.3), 12);
  const lab = ease(f, l(1, 0.4), 12);
  return (
    <>
      <Fig L={{ pq: ALLPQ, kiteFill: 0.35, kiteLine: 1 }}>
        <Tk g={G} a={G.A} b={G.P} n={1} color={ORANGE} op={t} />
        <Tk g={G} a={G.A} b={G.S} n={1} color={ORANGE} op={t} />
        <Tk g={G} a={G.D} b={G.R} n={2} color={PURP} op={t} />
        <Tk g={G} a={G.D} b={G.S} n={2} color={PURP} op={t} at={0.35} />
        <Sg g={G} a={G.P} b={G.R} color={ORANGE} w={9} op={lab} />
        <Sg g={G} a={G.S} b={G.Q} color={PURP} w={9} op={lab} />
        <T g={G} at={[0, 10]} dx={46} s="20" color={ORANGE} op={lab} size={52} />
        <T g={G} at={[-4, 16]} dy={44} s="16" color={PURP} op={lab} size={52} />
      </Fig>
      <R y={170} tex="\text{tall}\times\text{wide}\div2" start={l(1, 0.1)} size={56} />
      <R y={300} tex="20\times16\div2=160" start={l(1, 0.5)} color={OK} size={60} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1,
  'sol1-tangent': Tangent, 'sol1-height': Height, 'sol1-width': Width, 'sol1-area': Area,
  sol2: Sol2, sol3: Sol3, traps: Traps, variant: Variant, try2: Try2, 'variant-sol': VariantSol, recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): trapezoid, circle and the kite of touch points. No numbers, letters or answer.
export const Thumb: React.FC = () => {
  const tf: Tf = ([x, y]) => [325 + 15 * x, 475 - 15 * y];
  const g = mkGeo(5, 20, tf);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Over', <span key="h" style={{ color: C.red }}>Half?</span>]}>
      <svg viewBox="0 0 650 650" style={{ width: '100%', height: '100%' }}>
        <circle cx={tf(g.O)[0]} cy={tf(g.O)[1]} r={g.r * 15} fill="rgba(123,97,255,0.18)" stroke={PURP} strokeWidth={10} />
        <polygon points={pts(g, g.P, g.Q, g.R, g.S)} fill={GREEN} stroke="#08a56c" strokeWidth={8} strokeLinejoin="round" />
        <polygon points={pts(g, g.A, g.B, g.C, g.D)} fill="none" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
        {[g.P, g.Q, g.R, g.S].map((p, i) => <circle key={i} cx={tf(p)[0]} cy={tf(p)[1]} r={13} fill="#fff" stroke={INK} strokeWidth={6} />)}
      </svg>
    </ThumbFrame>
  );
};
