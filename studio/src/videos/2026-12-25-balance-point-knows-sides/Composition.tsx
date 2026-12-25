import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-balance-point-knows-sides';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const AM = '#f59f0a'; // GA = 4
const VI = '#7b61ff'; // GB = 5
const BL = '#3c83f6'; // GC = 6
const GREEN = C.primary;
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const GRAY = '#9aa1ae';
const TEAL = '#14b8a6'; // shadow / square of AB
const ORG = '#f97316'; // BC
const SLATE = '#64748b'; // CA
const FUC = '#c026d3'; // mixed terms
const PX = 1080; // right panel x
const NEVER = 1e9;

type V = [number, number];
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (p: V, q: V): V => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));
const poly = (...p: V[]) => p.map((q) => q.join(',')).join(' ');
/** point at fraction t from a to b, pushed `off` px to the left of the way a→b (screen) */
const on = (a: V, b: V, t: number, off = 0): V => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const m = lerp(a, b, t);
  return [m[0] + (off * (b[1] - a[1])) / d, m[1] - (off * (b[0] - a[0])) / d];
};

// ---------- the true figure (same numbers as verify.py) ----------
const rBC = Math.sqrt(106);
const aX = 73 / (2 * rBC);
const aY = Math.sqrt(46 - aX * aX);
const S = (x: number, y: number): V => [90 + 88 * x, 720 - 88 * y];
const A = S(aX, aY), B = S(0, 0), Cc = S(rBC, 0), G = S((aX + rBC) / 3, aY / 3);
const M = mid(B, Cc), N = mid(A, Cc), L = mid(A, B);

// ---------- small building blocks ----------
const Seg: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = GRAY, w = 6, dash, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};
const Fill: React.FC<{ pts: V[]; color: string; op?: number }> = ({ pts, color, op = 1 }) => (op > 0 ? <polygon points={poly(...pts)} fill={color} opacity={op} /> : null);
const Outline: React.FC<{ pts: V[]; color?: string; w?: number; op?: number }> = ({ pts, color = INK, w = 9, op = 1 }) =>
  op > 0 ? <polygon points={poly(...pts)} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" opacity={op} /> : null;
const Dot: React.FC<{ p: V; color?: string; r?: number; op?: number }> = ({ p, color = INK, r = 11, op = 1 }) =>
  op > 0 ? <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={op} /> : null;

const Ticks: React.FC<{ a: V; b: V; n?: number; color?: string; op?: number }> = ({ a, b, n = 1, color = INK, op = 1 }) => {
  if (op <= 0) return null;
  const m = mid(a, b);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u: V = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const nr: V = [-u[1], u[0]];
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const c: V = [m[0] + u[0] * (i - (n - 1) / 2) * 14, m[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nr[0] * 14} y1={c[1] - nr[1] * 14} x2={c[0] + nr[0] * 14} y2={c[1] + nr[1] * 14} />;
      })}
    </g>
  );
};

const RightMark: React.FC<{ at: V; to1: V; to2: V; size?: number; op?: number; color?: string }> = ({ at: p, to1, to2, size = 30, op = 1, color = INK }) => {
  if (op <= 0) return null;
  const u = (t: V): V => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [(t[0] - p[0]) / d, (t[1] - p[1]) / d]; };
  const a = u(to1), b = u(to2);
  return <path d={`M ${p[0] + a[0] * size} ${p[1] + a[1] * size} L ${p[0] + (a[0] + b[0]) * size} ${p[1] + (a[1] + b[1]) * size} L ${p[0] + b[0] * size} ${p[1] + b[1] * size}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};

const Lbl: React.FC<{ p: V; tex: string; op?: number; size?: number; color?: string; halo?: boolean }> = ({ p, tex, op = 1, size = 52, color = INK, halo = true }) => {
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap', ...(halo && { background: 'rgba(255,255,255,0.88)', borderRadius: 14, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Maths row in the right panel. */
const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string; fast?: boolean }> = ({ y, tex, start, end = NEVER, x = PX, size = 50, color = INK, fast }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, fast ? 6 : 14);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row whose text changes at `swap`: the old text fades out as the new one fades in. */
const Swap: React.FC<{ y: number; a: string; b: string; start: number; swap: number; end?: number; x?: number; size?: number; pop?: boolean }> = ({ y, a, b, start, swap, end = NEVER, x = PX, size = 50, pop }) => {
  const f = useCurrentFrame();
  const pp = ease(f, swap, 10);
  return (
    <>
      <R y={y} tex={a} start={start} end={Math.min(end, swap + 6)} x={x} size={size} />
      <div style={{ transform: pop ? `scale(${1 + 0.06 * Math.sin(Math.PI * pp)})` : undefined, transformOrigin: 'left center', position: 'absolute', left: 0, top: 0 }}>
        <R y={y} tex={b} start={swap} end={end} x={x} size={size} fast />
      </div>
    </>
  );
};

const Box: React.FC<{ x: number; y: number; start: number; end?: number; color: string; w?: number; bg?: string; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color, w, bg = C.card, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 30, padding: '10px 28px', fontSize: 48, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...s, opacity: o }}>{children}</div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color = INK, size = 44, w, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, lineHeight: 1.25, ...s, opacity: o }}>{children}</div>;
};

const AnsChip: React.FC<{ x: number; y: number; start: number; chime: number; tex: string; letter?: string }> = ({ x, y, start, chime, tex, letter = '' }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 36, padding: '8px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: s, transform: `scale(${0.85 + 0.15 * s})`, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          {letter && <span style={{ fontSize: 84, fontWeight: 900 }}>{letter}</span>}
          <Tex tex={tex} size={80} color="#fff" />
        </div>
      )}
    </>
  );
};

const Sweep: React.FC<{ p: number; color?: string; children: React.ReactNode }> = ({ p, color = 'rgba(12,194,129,0.35)', children }) => (
  <span style={{ backgroundImage: `linear-gradient(${color},${color})`, backgroundRepeat: 'no-repeat', backgroundSize: `${p * 100}% 100%`, borderRadius: 8 }}>{children}</span>
);

const QCard: React.FC<{ y?: number; children: React.ReactNode }> = ({ y = 100, children }) => (
  <div style={{ position: 'absolute', left: PX, top: y, width: 790, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: 38, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>{children}</div>
);

const Chip: React.FC<{ p: V; tex: string; color: string; op?: number; size?: number; rot?: number }> = ({ p, tex, color, op = 1, size = 48, rot = 0 }) =>
  op > 0 ? (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${0.8 + 0.2 * Math.min(1, op)})`, opacity: op, background: '#fff', border: `5px solid ${color}`, borderRadius: 24, padding: '0 14px', whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>
      <Tex tex={tex} size={size} color={INK} />
    </div>
  ) : null;

// ---------- the true figure as a component ----------
type FigP = {
  fill?: number; side?: number; sideColor?: string;
  glow?: [number, number, number]; // AB, BC, CA
  med?: [number, number, number]; // dashed medians A-M, B-N, C-L progress
  medOp?: number;
  dist?: [number, number, number]; // GA, GB, GC progress (coloured)
  distW?: number;
  g?: number; abc?: number; mn?: number; gl?: number;
  nums?: [number, number, number]; // labels 4, 5, 6
  ticks?: number;
};
const Fig: React.FC<FigP> = ({ fill = 1, side = 1, sideColor = INK, glow = [0, 0, 0], med = [0, 0, 0], medOp = 1, dist = [0, 0, 0], distW = 11, g = 1, abc = 1, mn = 0, gl = 1, nums = [0, 0, 0], ticks = 0 }) => (
  <>
    <Stage>
      <Fill pts={[A, B, Cc]} color="rgba(60,131,246,0.07)" op={fill} />
      <Seg a={A} b={M} p={med[0]} color={GRAY} w={5} dash="14 10" op={medOp} />
      <Seg a={B} b={N} p={med[1]} color={GRAY} w={5} dash="14 10" op={medOp} />
      <Seg a={Cc} b={L} p={med[2]} color={GRAY} w={5} dash="14 10" op={medOp} />
      <Outline pts={[A, B, Cc]} color={sideColor} w={8} op={side} />
      <Seg a={A} b={B} color={GREEN} w={8 + 12 * glow[0]} op={glow[0]} />
      <Seg a={B} b={Cc} color={GREEN} w={8 + 12 * glow[1]} op={glow[1]} />
      <Seg a={Cc} b={A} color={GREEN} w={8 + 12 * glow[2]} op={glow[2]} />
      <Seg a={G} b={A} p={dist[0]} color={AM} w={distW} />
      <Seg a={G} b={B} p={dist[1]} color={VI} w={distW} />
      <Seg a={G} b={Cc} p={dist[2]} color={BL} w={distW} />
      <Ticks a={B} b={M} n={1} op={ticks} />
      <Ticks a={M} b={Cc} n={1} op={ticks} />
      <Ticks a={Cc} b={N} n={2} op={ticks} />
      <Ticks a={N} b={A} n={2} op={ticks} />
      <Ticks a={A} b={L} n={3} op={ticks} />
      <Ticks a={L} b={B} n={3} op={ticks} />
      <Dot p={G} op={g} />
    </Stage>
    <Lbl p={[A[0] - 46, A[1] + 6]} tex="A" op={abc} halo={false} />
    <Lbl p={[B[0] - 46, B[1] + 22]} tex="B" op={abc} halo={false} />
    <Lbl p={[Cc[0] + 46, Cc[1] + 22]} tex="C" op={abc} halo={false} />
    <Lbl p={[G[0] + 22, G[1] - 42]} tex="G" op={gl * g} halo={false} />
    <Lbl p={[M[0], M[1] + 48]} tex="M" op={mn} halo={false} />
    <Lbl p={[N[0] + 34, N[1] - 38]} tex="N" op={mn} halo={false} />
    <Lbl p={[mid(G, A)[0] + 44, mid(G, A)[1]]} tex="4" op={nums[0]} color={AM} />
    <Lbl p={[mid(G, B)[0] - 6, mid(G, B)[1] - 44]} tex="5" op={nums[1]} color={VI} />
    <Lbl p={[mid(G, Cc)[0] - 6, mid(G, Cc)[1] - 44]} tex="6" op={nums[2]} color={BL} />
  </>
);

const CH = ['77', '154', '231', '308', '693'];
const Choices: React.FC<{ y?: number; strike?: number[]; sf?: number }> = ({ y = 340, strike = [], sf = 0 }) => (
  <>
    {CH.map((c, i) => (
      <div key={i} style={{ position: 'absolute', left: PX, top: y + i * 96, width: 790, height: 80, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', background: C.card, borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <span style={{ color: C.muted, fontSize: 36, fontWeight: 900 }}>{'ABCDE'[i]}</span>
        <Tex tex={c} size={50} />
        {strike.includes(i) && <div style={{ position: 'absolute', left: 20, top: 38, height: 6, width: 750 * sf, background: RED, borderRadius: 3 }} />}
      </div>
    ))}
  </>
);

const QTEXT = (p1 = 0, p2 = 0) => (
  <>
    Point G is the <Sweep p={p1}>centroid</Sweep> of triangle ABC, with GA = 4, GB = 5 and GC = 6. What is <Sweep p={p2}>AB² + BC² + CA²</Sweep>?
  </>
);

// ---------- intro ----------
const SIDECOL: Record<string, string> = { AB: TEAL, BC: ORG, CA: SLATE };
const outward = (p: V, q: V): V => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let n: V = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d];
  const m = mid(p, q);
  if ((G[0] - m[0]) * n[0] + (G[1] - m[1]) * n[1] > 0) n = [-n[0], -n[1]];
  return n;
};
const SIDES: [string, V, V][] = [['AB', A, B], ['BC', B, Cc], ['CA', Cc, A]];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const grow = ease(f, l(1, 0.05), 24) * (1 - ease(f, l(1, 0.5), 10));
  const chips = ease(f, l(1, 0.5), 10);
  return (
    <>
      <Stage>
        {SIDES.map(([k, p, q]) => {
          const n = outward(p, q);
          const len = Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.55 * grow;
          return grow > 0 ? <polygon key={k} points={poly(p, q, [q[0] + n[0] * len, q[1] + n[1] * len], [p[0] + n[0] * len, p[1] + n[1] * len])} fill={SIDECOL[k]} opacity={0.22} stroke={SIDECOL[k]} strokeWidth={4} /> : null;
        })}
      </Stage>
      <Fig g={1} gl={0} abc={0} />
      {SIDES.map(([k, p, q], i) => {
        const n = outward(p, q);
        const m = mid(p, q);
        const o = ease(f, l(0, 0.25 + 0.22 * i), 8) * (1 - ease(f, l(1, 0.1), 8));
        return <Chip key={k} p={[m[0] + n[0] * 62, m[1] + n[1] * 62]} tex="\sqrt{?}" color={SIDECOL[k]} op={o} size={56} rot={Math.sin((f + i * 9) / 5) * 5} />;
      })}
      {chips > 0 && (
        <div style={{ position: 'absolute', left: PX, top: 330, opacity: chips, transform: `translateY(${(1 - chips) * 24}px)`, whiteSpace: 'nowrap' }}>
          <Tex tex={`\\textcolor{${TEAL}}{\\text{side}^2}+\\textcolor{${ORG}}{\\text{side}^2}+\\textcolor{${SLATE}}{\\text{side}^2}`} size={56} />
        </div>
      )}
      <R y={450} tex="=\text{whole number!}" start={l(1, 0.78)} size={64} color={OK} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p0 = pulse(f, l(0, 0.1), l(0, 0.9));
  const d = (i: number) => ease(f, l(1, 0.18 + 0.28 * i), 14);
  const gl = (i: number): [number, number, number] => [0, 0, 0].map((_, k) => (k === i ? pulse(f, l(2, 0.05 + 0.22 * i), l(2, 0.25 + 0.22 * i)) : 0)) as [number, number, number];
  const g2 = gl(0).map((v, k) => v + gl(1)[k] + gl(2)[k]) as [number, number, number];
  return (
    <>
      <Fig dist={[d(0), d(1), d(2)]} nums={[d(0), d(1), d(2)]} glow={g2} />
      <Stage>
        {p0 > 0 && <circle cx={G[0]} cy={G[1]} r={22 + 14 * p0} fill="none" stroke={GREEN} strokeWidth={6} opacity={p0} />}
      </Stage>
      <QCard>{QTEXT(ease(f, l(0, 0.3), 24), ease(f, l(2, 0.45), 40))}</QCard>
      <Choices />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = (k: number) => ease(f, l(1, 0.35 + 0.15 * k), 22);
  const tk = ease(f, l(1, 0.6), 12);
  const strike = ease(f, l(2, 0.35), 10);
  const rows = ['AB', 'BC', 'CA'];
  return (
    <>
      <Fig med={[m(0), m(1), m(2)]} ticks={tk} dist={[1, 1, 1]} distW={8} nums={[1, 1, 1]} />
      <QCard>{QTEXT(1, 1)}</QCard>
      {rows.map((k, i) => (
        <div key={k} style={{ position: 'absolute', left: PX, top: 340 + i * 80, opacity: ease(f, l(2, 0.05 + 0.1 * i), 8), whiteSpace: 'nowrap' }}>
          <Tex tex={`${k}=\\;?`} size={52} color={strike > 0.5 ? GRAY : INK} />
          <div style={{ position: 'absolute', left: -6, top: 36, height: 6, width: 190 * strike, background: GRAY, borderRadius: 3 }} />
        </div>
      ))}
      <R y={610} tex="AB^2+BC^2+CA^2=\;?" start={l(2, 0.55)} size={58} color={OK} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig dist={[1, 1, 1]} nums={[1, 1, 1]} />
    <QCard>{QTEXT(1, 1)}</QCard>
    <Countdown scene={scene} seconds={5} x={1480} y={560} tick={TICK} />
  </>
);

// ---------- sol1-center ----------
const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const thirdOut = 1 - ease(f, 4, 20);
  const am = ease(f, l(0, 0.1), 20), bn = ease(f, l(0, 0.5), 20);
  const mn = ease(f, l(1, 0.1), 18);
  const tint = ease(f, l(2, 0.1), 14);
  const pairs = [pulse(f, l(2, 0.5), l(2, 0.62)), pulse(f, l(2, 0.62), l(2, 0.78)), pulse(f, l(2, 0.78), l(2, 0.95))];
  const out = 1 - ease(f, l(3, 0.55), 12);
  const lab = ease(f, l(3, 0.6), 10);
  const glowAB = ease(f, l(1, 0.2), 8) * (1 - ease(f, l(1, 0.8), 8));
  return (
    <>
      <Stage>
        {thirdOut > 0 && <Seg a={Cc} b={L} color={GRAY} w={5} dash="14 10" op={thirdOut} />}
        <Seg a={A} b={M} p={am} color={GRAY} w={5} dash="14 10" />
        <Seg a={B} b={N} p={bn} color={GRAY} w={5} dash="14 10" />
      </Stage>
      <Fig med={[am, bn, 0]} medOp={0} dist={[1, 1, 1]} nums={[1, 1, 1]} mn={ease(f, l(0, 0.35), 10)} glow={[glowAB, 0, 0]} ticks={0} />
      <Stage>
        <Ticks a={B} b={M} n={1} op={ease(f, l(0, 0.55), 10)} />
        <Ticks a={M} b={Cc} n={1} op={ease(f, l(0, 0.55), 10)} />
        <Ticks a={Cc} b={N} n={2} op={ease(f, l(0, 0.8), 10)} />
        <Ticks a={N} b={A} n={2} op={ease(f, l(0, 0.8), 10)} />
        <Fill pts={[G, M, N]} color="rgba(236,72,153,0.28)" op={tint * out} />
        <Fill pts={[G, A, B]} color="rgba(60,131,246,0.20)" op={tint * out} />
        <Seg a={M} b={N} p={mn} color={INK} w={8} op={out} />
        <Seg a={G} b={M} color={OK} w={10 + 8 * pairs[0]} op={lab * 0 + (pairs[0] > 0 || lab > 0 ? 1 : 0)} />
        <Seg a={G} b={A} color={AM} w={11 + 8 * pairs[0]} />
        <Seg a={G} b={N} color={VI} w={10 + 8 * pairs[1]} op={pairs[1] > 0 ? 1 : 0} />
        <Seg a={G} b={B} color={VI} w={11 + 8 * pairs[1]} />
        <Seg a={M} b={N} color={GREEN} w={14} op={pairs[2] * out} />
        <Seg a={A} b={B} color={GREEN} w={14} op={pairs[2] * out} />
        {/* parallel arrows */}
        {mn > 0.9 && (
          <g stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={out * ease(f, l(1, 0.4), 8)}>
            {[[M, N], [A, B]].map(([p, q], i) => {
              const m = mid(p, q);
              const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
              const u: V = [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
              const n: V = [-u[1], u[0]];
              return <path key={i} d={`M ${m[0] - u[0] * 14 + n[0] * 14} ${m[1] - u[1] * 14 + n[1] * 14} L ${m[0] + u[0] * 6} ${m[1] + u[1] * 6} L ${m[0] - u[0] * 14 - n[0] * 14} ${m[1] - u[1] * 14 - n[1] * 14}`} />;
            })}
          </g>
        )}
      </Stage>
      <Lbl p={[mid(G, M)[0] + 40, mid(G, M)[1] + 6]} tex="2" color={OK} op={lab} />
      <R y={150} tex="MN=\dfrac12\,AB" start={l(1, 0.55)} end={l(3, 0.55)} size={58} />
      <Note x={PX} y={330} start={l(2, 0.4)} end={l(3, 0.55)} color={INK} size={42} w={780}>
        <span style={{ color: '#be185d' }}>GMN</span> and <span style={{ color: BL }}>GAB</span>: same shape, <span style={{ color: OK }}>half size</span>
      </Note>
      <R y={400} tex="GM=\dfrac12\cdot GA=\dfrac12\cdot4=2" start={l(3, 0.15)} size={56} />
    </>
  );
};

// ---------- sol1-split / sol1-rule: triangle GBC, true then stretched ----------
const T = (x: number, y: number): V => [90 + 85 * x, 600 - 85 * y];
const sB = T(0, 0), sC = T(10, 0), sM = T(5, 0), sF = T(3, 0), sG = T(3, 4);
const Tri2: React.FC<{ p: number; names?: number; ticks?: number; h?: number; hl?: number; mm?: number; dgl?: number }> = ({ p, names = 0, ticks = 1, h = 0, hl = 0, mm = 1, dgl = 0 }) => {
  const b = lerp(B, sB, p), c = lerp(Cc, sC, p), g = lerp(G, sG, p), m = lerp(M, sM, p);
  const nums = 1 - names;
  const labPos = (a: V, z: V, dx: number, dy: number): V => { const q = mid(a, z); return [q[0] + dx, q[1] + dy]; };
  return (
    <>
      <Stage>
        <Fill pts={[g, b, c]} color="rgba(60,131,246,0.07)" />
        <Outline pts={[g, b, c]} w={8} />
        <Seg a={g} b={m} color={INK} w={7} dash="14 10" op={mm} />
        <Seg a={g} b={sF} p={h} color={GREEN} w={8} dash="12 9" />
        <RightMark at={sF} to1={sB} to2={g} op={h > 0.99 ? 1 : 0} />
        <Seg a={g} b={b} color={VI} w={10} />
        <Seg a={g} b={c} color={BL} w={10} />
        <Fill pts={[g, sF, m]} color="rgba(236,72,153,0.28)" op={dgl * p} />
        <Ticks a={b} b={m} n={1} op={ticks} />
        <Ticks a={m} b={c} n={1} op={ticks} />
        <Dot p={g} /><Dot p={m} r={9} />
      </Stage>
      <Lbl p={[g[0] + 10, g[1] - 50]} tex="G" halo={false} />
      <Lbl p={[b[0] - 46, b[1] + 20]} tex="B" halo={false} />
      <Lbl p={[c[0] + 46, c[1] + 20]} tex="C" halo={false} />
      <Lbl p={[m[0] + 40, m[1] - 36]} tex="M" op={mm} halo={false} />
      <Lbl p={labPos(g, b, -6 - 40 * p, -44 + 10 * p)} tex="5" color={VI} op={nums} />
      <Lbl p={labPos(g, c, -6 + 50 * p, -44 + 4 * p)} tex="6" color={BL} op={nums} />
      <Lbl p={labPos(g, m, -40, 6)} tex="2" color={OK} op={nums * mm} />
      <Lbl p={labPos(g, b, -50, -10)} tex="GB" color={VI} op={names} />
      <Lbl p={labPos(g, c, 50, -20)} tex="GC" color={BL} op={names} />
      <Lbl p={labPos(g, m, 56, 6)} tex="GM" color={OK} op={names * mm} />
      <Lbl p={[sF[0] + 44, (sF[1] + sG[1]) / 2 + 20]} tex="h" op={h > 0.99 ? 1 : 0} color={GREEN} />
    </>
  );
};

const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; p: number }> = ({ x1, x2, y, color, p }) =>
  p > 0 ? (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={p}>
      <line x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y} />
      <line x1={x1} y1={y - 12} x2={x1} y2={y + 12} />
      <line x1={x2} y1={y - 12} x2={x2} y2={y + 12} opacity={p > 0.99 ? 1 : 0} />
    </g>
  ) : null;

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = ease(f, l(1, 0.05), 36);
  const names = ease(f, l(1, 0.4), 14);
  const h = ease(f, l(1, 0.6), 20);
  const bd = ease(f, l(2, 0.25), 14), bl = ease(f, l(2, 0.55), 14), br = ease(f, l(3, 0.3), 14);
  const dgl = ease(f, l(6, 0.1), 14);
  const sl = (a: number) => f >= a;
  void sl;
  return (
    <>
      <Tri2 p={p} names={names} h={h} dgl={dgl} />
      <Note x={480} y={150} start={l(1, 0.5)} color={C.muted} size={38}>stretched to see the gap</Note>
      <Stage>
        <Brace x1={sF[0]} x2={sM[0]} y={660} color={FUC} p={bd} />
        <Brace x1={sB[0]} x2={sF[0]} y={722} color={VI} p={bl} />
        <Brace x1={sF[0]} x2={sC[0]} y={784} color={BL} p={br} />
      </Stage>
      <Lbl p={[(sF[0] + sM[0]) / 2, 660]} tex="d" op={bd} color={FUC} />
      <Lbl p={[(sB[0] + sF[0]) / 2, 722]} tex="m-d" op={bl} color={VI} />
      <Lbl p={[(sF[0] + sC[0]) / 2, 784]} tex="m+d" op={br} color={BL} />
      <R y={100} tex="m=BM=MC" start={l(2, 0.1)} size={50} />
      <R y={190} tex="GB^2=(m-d)^2+h^2" start={l(4, 0.05)} size={48} />
      <Swap y={260} a="\;=m^2-2md+d^2+h^2" b="\;=m^2-\cancel{2md}+d^2+h^2" start={l(4, 0.2)} swap={l(4, 0.62)} size={48} />
      <R y={350} tex="GC^2=(m+d)^2+h^2" start={l(4, 0.35)} size={48} />
      <Swap y={420} a="\;=m^2+2md+d^2+h^2" b="\;=m^2+\cancel{2md}+d^2+h^2" start={l(4, 0.45)} swap={l(4, 0.62)} size={48} />
      <R y={520} tex="GB^2+GC^2=2m^2+2d^2+2h^2" start={l(5, 0.2)} size={48} />
      <R y={620} tex="d^2+h^2=GM^2" start={l(6, 0.2)} size={52} color={FUC} />
      <R y={710} tex="GB^2+GC^2=2m^2+2GM^2" start={l(6, 0.6)} size={52} />
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const stretched = 1 - ease(f, l(2, 0), 12);
  const bcGlow = ease(f, l(1, 0.1), 10) * (1 - ease(f, l(2, 0), 10));
  const small = ease(f, l(2, 0.05), 14);
  // small true figure: A, G, M on a line, GA = 2 GM
  const sa: V = [420, 210], sg: V = [420, 450], sm: V = [420, 570];
  return (
    <>
      <div style={{ opacity: stretched }}>
        <Tri2 p={1} names={1} h={1} />
        <Stage>{bcGlow > 0 && <Seg a={sB} b={sC} color={GREEN} w={8 + 12 * bcGlow} />}</Stage>
      </div>
      {small > 0 && (
        <>
          <Stage>
            <g opacity={small}>
              <Seg a={sa} b={sg} color={AM} w={12} />
              <Seg a={sg} b={sm} color={OK} w={12} />
              <Ticks a={sg} b={sm} n={1} color={OK} />
              <Ticks a={sa} b={[420, 330]} n={2} color={AM} />
              <Ticks a={[420, 330]} b={sg} n={2} color={AM} />
              <Dot p={sa} /><Dot p={sg} /><Dot p={sm} />
            </g>
          </Stage>
          <Lbl p={[sa[0] - 54, sa[1]]} tex="A" op={small} halo={false} />
          <Lbl p={[sg[0] - 54, sg[1]]} tex="G" op={small} halo={false} />
          <Lbl p={[sm[0] - 54, sm[1]]} tex="M" op={small} halo={false} />
          <Lbl p={[sa[0] + 90, 330]} tex="GA" color={AM} op={small} />
          <Lbl p={[sg[0] + 90, 510]} tex="GM" color={OK} op={small} />
        </>
      )}
      <R y={100} tex="GB^2+GC^2=2m^2+2GM^2" start={0} size={50} fast />
      <Swap y={190} a="2GB^2+2GC^2=4m^2+4GM^2" b="2GB^2+2GC^2=\textcolor{#0cc281}{BC^2}+4GM^2" start={l(0, 0.3)} swap={l(1, 0.62)} end={l(2, 0.55)} size={48} />
      <R y={280} tex="BC=2m,\ \text{so}\ BC^2=4m^2" start={l(1, 0.15)} size={50} />
      <R y={370} tex="GA=2GM,\ \text{so}\ GA^2=4GM^2" start={l(2, 0.15)} size={50} />
      <Swap y={190} a="2GB^2+2GC^2=BC^2+4GM^2" b="2GB^2+2GC^2=BC^2+GA^2" start={l(2, 0.55)} swap={l(2, 0.62)} size={48} />
      <Box x={PX - 20} y={520} start={l(3, 0.55)} color={OK} w={830}>
        <Tex tex="BC^2=2GB^2+2GC^2-GA^2" size={48} />
      </Box>
      <Note x={PX} y={650} start={l(3, 0.7)} color={C.muted} size={40} w={790}>near corners ×2, far corner −1</Note>
    </>
  );
};

// ---------- sol1-use ----------
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const gl = (i: number): [number, number, number] => {
    const v = ease(f, l(i, 0.05), 8) * (1 - ease(f, l(i, 0.95), 8));
    return i === 0 ? [0, v, 0] : i === 1 ? [0, 0, v] : [v, 0, 0];
  };
  const g = [gl(0), gl(1), gl(2)];
  const glow = [0, 1, 2].map((k) => g[0][k] + g[1][k] + g[2][k]) as [number, number, number];
  return (
    <>
      <Fig dist={[1, 1, 1]} nums={[1, 1, 1]} glow={glow} />
      <R y={100} tex={`BC^2=\\textcolor{${VI}}{2\\cdot25}+\\textcolor{${BL}}{2\\cdot36}-\\textcolor{${AM}}{16}`} start={l(0, 0.1)} />
      <Swap y={170} a="=50+72-16" b="=50+72-16=106" start={l(0, 0.15)} swap={l(0, 0.78)} />
      <R y={270} tex={`CA^2=\\textcolor{${AM}}{2\\cdot16}+\\textcolor{${BL}}{2\\cdot36}-\\textcolor{${VI}}{25}`} start={l(1, 0.1)} />
      <Swap y={340} a="=32+72-25" b="=32+72-25=79" start={l(1, 0.2)} swap={l(1, 0.8)} />
      <R y={440} tex={`AB^2=\\textcolor{${AM}}{2\\cdot16}+\\textcolor{${VI}}{2\\cdot25}-\\textcolor{${BL}}{36}`} start={l(2, 0.1)} />
      <Swap y={510} a="=32+50-36" b="=32+50-36=46" start={l(2, 0.2)} swap={l(2, 0.8)} />
      <Swap y={590} a="106+79+46" b="106+79+46=\textcolor{#21c45d}{231}" start={l(3, 0.05)} swap={l(3, 0.55)} size={60} />
      <AnsChip x={PX + 20} y={700} start={l(3, 0.6)} chime={l(3, 0.93)} tex="231" letter="C" />
    </>
  );
};

// ---------- sol2: balance at zero ----------
const AX = G[1]; // x-axis height
const BEAM_Y = 805;
const rX = A[0], sX = B[0], tX = Cc[0];
const Grid: React.FC<{ op: number; axes?: number }> = ({ op, axes = 1 }) => {
  const xs: number[] = [], ys: number[] = [];
  for (let x = G[0] % 88; x < 1060; x += 88) xs.push(x);
  for (let y = G[1] % 88; y < 880; y += 88) ys.push(y);
  return (
    <Stage>
      <g opacity={op}>
        {xs.map((x) => <line key={'x' + x} x1={x} y1={110} x2={x} y2={870} stroke="#d5d9e4" strokeWidth={2} />)}
        {ys.map((y) => y > 110 && <line key={'y' + y} x1={0} y1={y} x2={1060} y2={y} stroke="#d5d9e4" strokeWidth={2} />)}
        <line x1={0} y1={AX} x2={1060} y2={AX} stroke="#8a91a0" strokeWidth={4} opacity={axes} />
        <line x1={G[0]} y1={110} x2={G[0]} y2={870} stroke="#8a91a0" strokeWidth={4} opacity={axes} />
      </g>
    </Stage>
  );
};

const SeeSaw: React.FC<{ tilt: number; op?: number }> = ({ tilt, op = 1 }) => {
  const rot = (x: number): V => {
    const a = (tilt * Math.PI) / 180;
    const dx = x - G[0];
    return [G[0] + dx * Math.cos(a), BEAM_Y + dx * Math.sin(a) - 22];
  };
  const e1 = rot(60), e2 = rot(1040);
  return (
    <Stage>
      <g opacity={op}>
        <polygon points={poly([G[0], BEAM_Y], [G[0] - 34, BEAM_Y + 44], [G[0] + 34, BEAM_Y + 44])} fill={C.muted} />
        <line x1={e1[0]} y1={e1[1]} x2={e2[0]} y2={e2[1]} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <circle cx={rot(rX)[0]} cy={rot(rX)[1] - 20} r={16} fill={AM} />
        <circle cx={rot(sX)[0]} cy={rot(sX)[1] - 20} r={16} fill={VI} />
        <circle cx={rot(tX)[0]} cy={rot(tX)[1] - 20} r={16} fill={BL} />
        <circle cx={G[0]} cy={BEAM_Y - 22} r={8} fill={INK} />
      </g>
    </Stage>
  );
};

const Zero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const grid = ease(f, l(0, 0.2), 20);
  const gd = (k: number) => ease(f, l(1, 0.35 + 0.18 * k), 14);
  const dotT = ease(f, l(3, 0.15), 40);
  const dotPos: V = dotT < 0.5 ? lerp(A, G, dotT * 2) : lerp(G, M, (dotT - 0.5) * 2);
  const lit = ease(f, l(3, 0.1), 10);
  const tilt = 14 * (1 - ease(f, l(4, 0.55), 40)) * ease(f, l(4, 0.45), 6) * Math.cos(ease(f, l(4, 0.55), 40) * 9) ;
  return (
    <>
      <Grid op={grid} />
      <Fig dist={[1, 1, 1]} nums={[1, 1, 1]} g={1} gl={0} mn={ease(f, l(2, 0.15), 10) * 0} />
      <Stage>
        {[A, B, Cc].map((p, k) => <Seg key={k} a={p} b={[p[0], AX]} p={gd(k)} color={INK} w={4} dash="3 10" />)}
        {lit > 0 && <Seg a={A} b={M} color={GREEN} w={7 + 6 * lit} op={lit} />}
        <Dot p={M} color={GREEN} op={ease(f, l(2, 0.15), 10)} />
        {lit > 0 && dotT > 0 && dotT < 1 && <circle cx={dotPos[0]} cy={dotPos[1]} r={14} fill={OK} stroke="#fff" strokeWidth={3} />}
      </Stage>
      <Lbl p={[G[0] + 96, AX - 42]} tex="(0,0)" size={48} op={ease(f, l(0, 0.45), 10)} />
      <Lbl p={[M[0] + 36, M[1] - 36]} tex="M" op={ease(f, l(2, 0.15), 10)} halo={false} />
      <Lbl p={[rX - 36, AX - 44]} tex="r" color={AM} op={gd(0)} />
      <Lbl p={[sX, AX - 46]} tex="s" color={VI} op={gd(1)} />
      <Lbl p={[tX, AX - 46]} tex="t" color={BL} op={gd(2)} />
      <Lbl p={[mid(G, M)[0] - 40, mid(G, M)[1]]} tex="2" color={OK} op={lit} />
      <Note x={PX} y={110} start={l(1, 0.5)} size={42} w={790}>Left of G counts as <span style={{ color: RED }}>negative</span></Note>
      <R y={190} tex="M:\ \dfrac{s+t}{2}" start={l(2, 0.45)} size={56} />
      <R y={365} tex="M:\ \dfrac{-r}{2}" start={l(3, 0.55)} size={56} />
      <R y={525} tex="s+t=-r" start={l(4, 0.1)} size={56} />
      <Box x={PX} y={620} start={l(4, 0.35)} color={OK} w={500}><Tex tex="r+s+t=0" size={60} /></Box>
      <SeeSaw tilt={tilt} op={ease(f, l(4, 0.4), 10)} />
    </>
  );
};

const SQ_Y = [755, 790, 825];
const Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sh = (k: number) => ease(f, l(0, 0.35 + 0.18 * k), 16);
  const ends: [number, number][] = [[rX, sX], [sX, tX], [tX, rX]];
  const cols = [TEAL, ORG, SLATE];
  const verts: V[] = [A, B, Cc];
  const pr = [[0, 1], [1, 2], [2, 0]];
  return (
    <>
      <Grid op={0.55} />
      <Fig dist={[1, 1, 1]} g={1} gl={0} nums={[0, 0, 0]} />
      <Stage>
        {pr.map(([a, b], k) => (
          <g key={k} opacity={sh(k)}>
            <line x1={verts[a][0]} y1={verts[a][1]} x2={verts[a][0]} y2={SQ_Y[k]} stroke={cols[k]} strokeWidth={3} strokeDasharray="3 8" />
            <line x1={verts[b][0]} y1={verts[b][1]} x2={verts[b][0]} y2={SQ_Y[k]} stroke={cols[k]} strokeWidth={3} strokeDasharray="3 8" />
            <line x1={ends[k][0]} y1={SQ_Y[k]} x2={ends[k][1]} y2={SQ_Y[k]} stroke={cols[k]} strokeWidth={10} strokeLinecap="round" />
          </g>
        ))}
      </Stage>
      <R y={105} tex={`\\textcolor{${TEAL}}{(r-s)^2}+\\textcolor{${ORG}}{(s-t)^2}+\\textcolor{${SLATE}}{(t-r)^2}`} start={l(0, 0.3)} size={48} />
      <R y={205} tex="=2r^2+2s^2+2t^2" start={l(1, 0.25)} size={52} />
      <Swap y={285} a={`\\;-\\textcolor{${FUC}}{(2rs+2st+2tr)}`} b="\;+r^2+s^2+t^2" start={l(1, 0.5)} swap={l(3, 0.1)} size={52} />
      <Note x={PX + 560} y={290} start={l(1, 0.65)} end={l(3, 0.1)} color={FUC} size={36} w={300}>mixed terms</Note>
      <R y={385} tex="0=(r+s+t)^2" start={l(2, 0.2)} size={52} />
      <R y={475} tex="\;=r^2+s^2+t^2" start={l(2, 0.45)} size={52} />
      <R y={555} tex={`\\;+\\textcolor{${FUC}}{(2rs+2st+2tr)}`} start={l(2, 0.6)} size={52} />
      <R x={PX + 40} y={660} tex="\text{total}=3r^2+3s^2+3t^2" start={l(3, 0.6)} size={56} color={OK} />
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const gd = (k: number) => ease(f, l(0, 0.2 + 0.2 * k), 14);
  const tri = (k: number) => ease(f, l(1, 0.15 + 0.3 * k), 14);
  const pts: V[] = [A, B, Cc];
  const cols = [AM, VI, BL];
  const rowsOut = l(3, 0);
  return (
    <>
      <Grid op={0.55} />
      <Fig dist={[1, 1, 1]} g={1} gl={0} nums={[0, 0, 0]} />
      <Stage>
        {pts.map((p, k) => (
          <g key={k}>
            <Seg a={p} b={[G[0], p[1]]} p={gd(k)} color={INK} w={4} dash="3 10" />
            <Seg a={[p[0], AX]} b={G} p={tri(k)} color={cols[k]} w={8} />
            <Seg a={p} b={[p[0], AX]} p={tri(k)} color={cols[k]} w={8} />
          </g>
        ))}
      </Stage>
      <Lbl p={[G[0] + 48, A[1]]} tex="u" color={AM} op={gd(0)} />
      <Lbl p={[G[0] - 50, B[1] - 56]} tex="v" color={VI} op={gd(1)} />
      <Lbl p={[G[0] + 50, Cc[1] - 56]} tex="w" color={BL} op={gd(2)} />
      <R y={105} tex="u+v+w=0" start={l(0, 0.5)} end={l(1, 0.9)} size={52} />
      <R y={195} tex="3u^2+3v^2+3w^2" start={l(0, 0.75)} end={l(1, 0.9)} size={52} />
      <R y={105} tex="AB^2+BC^2+CA^2" start={l(1, 0.9) + 2} end={rowsOut} size={52} />
      <R y={195} tex="=3\,(GA^2+GB^2+GC^2)" start={l(1, 0.9) + 2} end={rowsOut} size={52} />
      <R y={330} tex="r^2+u^2=GA^2" start={l(1, 0.25)} end={rowsOut} size={52} color={AM} />
      <R y={410} tex="s^2+v^2=GB^2" start={l(1, 0.55)} end={rowsOut} size={52} color={VI} />
      <R y={490} tex="t^2+w^2=GC^2" start={l(1, 0.75)} end={rowsOut} size={52} color={BL} />
      <R x={PX + 40} y={610} tex="16+25+36=77" start={l(2, 0.1)} end={rowsOut} size={56} />
      <R x={PX + 40} y={690} tex="3\cdot77=231\ \checkmark" start={l(2, 0.5)} end={rowsOut} size={58} color={OK} />
      <Sequence from={l(2, 0.93)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Box x={PX} y={240} start={l(3, 0.2)} color={VI} w={790}><span style={{ fontSize: 38 }}>each side? → solution 1</span></Box>
      <Box x={PX} y={380} start={l(3, 0.55)} color={GREEN} w={790}><span style={{ fontSize: 38 }}>only the total? → solution 2</span></Box>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a0 = l(0, 0), a1 = l(1, 0), a2 = l(2, 0), a3 = l(3, 0), a4 = l(4, 0), a5 = l(5, 0), a6 = l(6, 0);
  const distLit = ease(f, a0, 10) * (1 - ease(f, a1, 8));
  const marks = ease(f, a1 + 20, 10) * (1 - ease(f, a3, 8));
  const strike = ease(f, l(2, 0.5), 12);
  const dirs: V[] = [A, B, Cc];
  const sides3: [number, number][] = [[0, 1], [1, 2], [2, 0]];
  const tri5 = (k: number) => ease(f, l(5, 0.1 + 0.3 * k), 10) * (1 - ease(f, a6, 8));
  return (
    <>
      <Fig dist={[1, 1, 1]} nums={[1, 1, 1]} sideColor={distLit > 0 ? GRAY : INK} />
      <Stage>
        {marks > 0 && sides3.map(([i, j], k) => (
          <RightMark key={k} at={G} to1={dirs[i]} to2={dirs[j]} size={26} color={RED} op={marks} />
        ))}
        {strike > 0 && sides3.map(([i, j], k) => {
          const m = lerp(G, mid(dirs[i], dirs[j]), 0.0);
          const u = [dirs[i][0] + dirs[j][0] - 2 * G[0], dirs[i][1] + dirs[j][1] - 2 * G[1]];
          const d = Math.hypot(u[0], u[1]);
          const c: V = [m[0] + (u[0] / d) * 110, m[1] + (u[1] / d) * 110];
          return <g key={k} stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={strike * marks}><line x1={c[0] - 24} y1={c[1] - 24} x2={c[0] + 24} y2={c[1] + 24} /><line x1={c[0] - 24} y1={c[1] + 24} x2={c[0] + 24} y2={c[1] - 24} /></g>;
        })}
      </Stage>
      {sides3.map(([i, j], k) => {
        const u = [dirs[i][0] + dirs[j][0] - 2 * G[0], dirs[i][1] + dirs[j][1] - 2 * G[1]];
        const d = Math.hypot(u[0], u[1]);
        return <Lbl key={k} p={[G[0] + (u[0] / d) * 110, G[1] + (u[1] / d) * 110]} tex="?" color={RED} size={44} op={marks * (1 - strike)} halo={false} />;
      })}
      {/* A */}
      <R y={110} tex="A:\ 4^2+5^2+6^2=77" start={a0 + 10} end={a1} size={54} />
      <Note x={PX} y={200} start={a0 + 40} end={a1} color={C.muted} size={40}>distances to G</Note>
      {/* B */}
      <R y={110} tex="B:\ (16+25)+(25+36)" start={a1 + 8} end={a3} size={50} />
      <R y={190} tex="\;+(36+16)=154" start={a1 + 40} end={a3} size={50} />
      <Note x={PX} y={290} start={a1 + 18} end={a3} color={RED} size={44}>90° at G?</Note>
      <R y={400} tex="3\times90^\circ=270^\circ" start={a2 + 10} end={a3} size={56} />
      <R y={490} tex="\text{full turn}=360^\circ" start={a2 + 40} end={a3} size={56} color={OK} />
      {/* D */}
      <R y={110} tex="D:\ 2\cdot41+2\cdot61+2\cdot52" start={a3 + 8} end={a4} size={50} />
      <R y={190} tex="=308" start={a3 + 40} end={a4} size={54} />
      <R y={300} tex="-36\quad-16\quad-25" start={a3 + 70} end={a4} size={54} color={GRAY} />
      <Note x={PX} y={390} start={a3 + 85} end={a4} color={RED} size={44}>forgotten!</Note>
      {/* E */}
      <R y={110} tex="E:\ 3\cdot\textcolor{#ef4343}{3}\cdot77=693" start={a4 + 8} end={a5} size={54} />
      <Note x={PX} y={210} start={a4 + 40} end={a5} color={RED} size={44}>times three, twice</Note>
      {/* bounds */}
      <Stage>
        {[0, 1, 2].map((k) => {
          const [p, q] = [[A, B], [B, Cc], [Cc, A]][k] as [V, V];
          const o = tri5(k);
          return o > 0 ? <g key={k} opacity={o}><line x1={G[0]} y1={G[1]} x2={p[0]} y2={p[1]} stroke={GREEN} strokeWidth={14} /><line x1={G[0]} y1={G[1]} x2={q[0]} y2={q[1]} stroke={GREEN} strokeWidth={14} /></g> : null;
        })}
      </Stage>
      <R y={110} tex="AB<4+5=9" start={a5 + 10} size={56} />
      <R y={200} tex="BC<5+6=11" start={l(5, 0.4)} size={56} />
      <R y={290} tex="CA<6+4=10" start={l(5, 0.7)} size={56} />
      <R y={420} tex="\text{total}<81+121+100=302" start={a6 + 20} size={52} color={OK} />
      {[3, 4].map((k) => (
        <div key={k} style={{ position: 'absolute', left: PX, top: 540 + (k - 3) * 100, width: 400, height: 80, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', background: C.card, borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, a6 + 40, 10) }}>
          <span style={{ color: C.muted, fontSize: 36, fontWeight: 900 }}>{'ABCDE'[k]}</span>
          <Tex tex={CH[k]} size={50} />
          <div style={{ position: 'absolute', left: 16, top: 37, height: 6, width: 368 * ease(f, a6 + 70, 14), background: RED, borderRadius: 3 }} />
        </div>
      ))}
    </>
  );
};

// ---------- variant ----------
const vrBC = 11;
const vaX = (49 + 121 - 100) / (2 * vrBC);
const vaY = Math.sqrt(49 - vaX * vaX);
const VS = (x: number, y: number): V => [90 + 82 * x, 720 - 82 * y];
const vA = VS(vaX, vaY), vB = VS(0, 0), vC = VS(vrBC, 0), vG = VS((vaX + vrBC) / 3, vaY / 3);
const VFig: React.FC<{ sides?: [number, number, number]; g?: number; dist?: number }> = ({ sides = [0, 0, 0], g = 1, dist = 0 }) => (
  <>
    <Stage>
      <Fill pts={[vA, vB, vC]} color="rgba(60,131,246,0.07)" />
      <Outline pts={[vA, vB, vC]} w={8} />
      <Seg a={vG} b={vA} p={dist} color={GRAY} w={7} dash="12 9" />
      <Seg a={vG} b={vB} p={dist} color={GRAY} w={7} dash="12 9" />
      <Seg a={vG} b={vC} p={dist} color={GRAY} w={7} dash="12 9" />
      <Dot p={vG} op={g} />
    </Stage>
    <Lbl p={[vA[0] - 46, vA[1] + 6]} tex="A" halo={false} />
    <Lbl p={[vB[0] - 46, vB[1] + 22]} tex="B" halo={false} />
    <Lbl p={[vC[0] + 46, vC[1] + 22]} tex="C" halo={false} />
    <Lbl p={[vG[0] + 22, vG[1] - 42]} tex="G" op={g} halo={false} />
    <Lbl p={on(vA, vB, 0.5, 50)} tex="7" color={TEAL} op={sides[0]} />
    <Lbl p={[(vB[0] + vC[0]) / 2, vB[1] + 52]} tex="11" color={ORG} op={sides[1]} />
    <Lbl p={on(vC, vA, 0.5, 50)} tex="10" color={SLATE} op={sides[2]} />
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const s = (k: number) => ease(f, l(0, 0.55 + 0.17 * k), 12);
  return (
    <>
      <VFig sides={[s(0), s(1), s(2)]} g={ease(f, l(1, 0.05), 10)} dist={ease(f, l(1, 0.1), 16)} />
      <QCard y={130}>AB = 7, BC = 11, CA = 10.<br />GA² + GB² + GC² = ?</QCard>
      <Note x={PX} y={330} start={l(1, 0.5)} color={C.muted} size={42} w={780}>same trick, run backwards</Note>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VFig sides={[1, 1, 1]} dist={1} />
    <QCard y={130}>AB = 7, BC = 11, CA = 10.<br />GA² + GB² + GC² = ?</QCard>
    <Countdown scene={scene} seconds={5} x={1480} y={580} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VFig sides={[1, 1, 1]} dist={1} />
      <R y={110} tex="7^2+11^2+10^2" start={l(0, 0)} size={56} />
      <Swap y={190} a="=49+121+100" b="=49+121+100=270" start={l(0, 0.05)} swap={l(0, 0.78)} size={56} />
      <R y={330} tex="270=3\times(GA^2+GB^2+GC^2)" start={l(1, 0.15)} size={48} />
      <R y={420} tex="270\div3=90" start={l(1, 0.5)} size={58} />
      <AnsChip x={PX + 150} y={540} start={l(1, 0.7)} chime={l(1, 0.93)} tex="90" />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const tilt = 14 * Math.cos(ease(f, l(0, 0.1), 60) * 9) * (1 - ease(f, l(0, 0.1), 60));
  return (
    <>
      <Grid op={0} axes={0} />
      <Fig dist={[1, 1, 1]} nums={[0, 0, 0]} g={1} gl={1} />
      <SeeSaw tilt={tilt} />
      <Box x={PX} y={260} start={l(1, 0.2)} color={OK} w={790} bg="#fff">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Tex tex="AB^2+BC^2+CA^2" size={54} />
          <Tex tex="=3\,(GA^2+GB^2+GC^2)" size={54} />
        </div>
      </Box>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-center': Center,
  'sol1-split': Split,
  'sol1-rule': Rule,
  'sol1-use': Use,
  'sol2-zero': Zero,
  'sol2-squares': Squares,
  'sol2-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the triangle with a green "?" on each side, G, and the segments 4, 5, 6. No M / N, no choices, no answer.
export const Thumb: React.FC = () => {
  const s = (x: number, y: number): V => [50 + 52 * x, 390 - 52 * y];
  const a = s(aX, aY), b = s(0, 0), c = s(rBC, 0), g = s((aX + rBC) / 3, aY / 3);
  const lab = (p: V, t: string, col: string, size = 68) => (
    <text x={p[0]} y={p[1]} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={12}>{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Add the', <span key="s" style={{ color: C.red }}>Squares!</span>]}>
      <svg viewBox="0 0 640 460" style={{ width: '100%', height: '100%' }}>
        <polygon points={poly(a, b, c)} fill="rgba(60,131,246,0.08)" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
        <line x1={g[0]} y1={g[1]} x2={a[0]} y2={a[1]} stroke={AM} strokeWidth={13} strokeLinecap="round" />
        <line x1={g[0]} y1={g[1]} x2={b[0]} y2={b[1]} stroke={VI} strokeWidth={13} strokeLinecap="round" />
        <line x1={g[0]} y1={g[1]} x2={c[0]} y2={c[1]} stroke={BL} strokeWidth={13} strokeLinecap="round" />
        <circle cx={g[0]} cy={g[1]} r={13} fill={INK} stroke="#fff" strokeWidth={4} />
        {lab(on(g, a, 0.5, 40), '4', AM)}
        {lab(on(g, b, 0.5, -42), '5', VI)}
        {lab(on(g, c, 0.31, 37), '6', BL)}
        {lab(on(a, b, 0.5, -50), '?', GREEN, 76)}
        {lab([(b[0] + c[0]) / 2, b[1] + 48], '?', GREEN, 76)}
        {lab(on(c, a, 0.5, -50), '?', GREEN, 76)}
      </svg>
    </ThumbFrame>
  );
};
