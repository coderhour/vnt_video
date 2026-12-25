import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-25-hop-past-midpoints';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = '#333333';
const AMBER = C.amber;
const PURPLE = '#7b61ff';
const GREEN = '#0cc281';
const OK = C.green;
const RED = C.red;
const BLUE = C.blue;
const GRAY = '#6b7280';
const GFILL = 'rgba(12,194,129,0.12)';
const PX = 1050; // right panel x (1040–1880)
const NEVER = 1e9;

type V = [number, number];
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const poly = (p: V[]) => p.map((q) => q.join(',')).join(' ');
const ptsStr = poly;

// ---------- the true figure (same numbers as verify.py / brief) ----------
const A: V = [272, 672], B: V = [720, 672], Cc: V = [784, 352], D: V = [368, 384];
const GA = [A, B, Cc, D];
const P0: V = [560, 576];
const midOf = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const MS: V[] = GA.map((p, i) => midOf(p, GA[(i + 1) % 4]));
const [M1, M2, M3, M4] = MS;
const ns = (P: V): V[] => MS.map((m): V => [2 * m[0] - P[0], 2 * m[1] - P[1]]);
const N0 = ns(P0);
/** scale the midpoint shape by s about P: s = 1 is the midpoint shape, s = 2 the new shape */
const zoom = (P: V, s: number): V[] => MS.map((m): V => [P[0] + s * (m[0] - P[0]), P[1] + s * (m[1] - P[1])]);
const crossAt = (a: V, b: V, c: V, d: V): V => {
  const r: V = [b[0] - a[0], b[1] - a[1]], s: V = [d[0] - c[0], d[1] - c[1]];
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]);
  return [a[0] + t * r[0], a[1] + t * r[1]];
};
const X = crossAt(A, Cc, B, D); // (526, 513.3)
const MAC = midOf(A, Cc); // (528, 512), NOT X
const rotAbout = (p: V, c: V, a: number): V => {
  const dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};

// ---------- building blocks ----------
const Seg: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = GRAY, w = 6, dash, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};
const Fill: React.FC<{ pts: V[]; color: string; op?: number }> = ({ pts, color, op = 1 }) => (op > 0 ? <polygon points={poly(pts)} fill={color} opacity={op} /> : null);
const Outline: React.FC<{ pts: V[]; color?: string; w?: number; dash?: string; op?: number }> = ({ pts, color = INK, w = 9, dash, op = 1 }) =>
  op > 0 ? <polygon points={poly(pts)} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={op} /> : null;
const Dot: React.FC<{ p: V; color?: string; r?: number; op?: number }> = ({ p, color = INK, r = 11, op = 1 }) =>
  op > 0 ? <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={op} /> : null;
const Ticks: React.FC<{ a: V; b: V; n?: number; color?: string; op?: number }> = ({ a, b, n = 1, color = INK, op = 1 }) => {
  if (op <= 0) return null;
  const m = lerp(a, b, 0.5);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u: V = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const nr: V = [-u[1], u[0]];
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round" opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const c: V = [m[0] + u[0] * (i - (n - 1) / 2) * 14, m[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nr[0] * 15} y1={c[1] - nr[1] * 15} x2={c[0] + nr[0] * 15} y2={c[1] + nr[1] * 15} />;
      })}
    </g>
  );
};
/** parallel arrow(s) (chevrons) on the middle of a segment */
const Arrows: React.FC<{ a: V; b: V; n?: number; color: string; op?: number; at?: number }> = ({ a, b, n = 1, color, op = 1, at: t = 0.5 }) => {
  if (op <= 0) return null;
  const m = lerp(a, b, t);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u: V = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const nr: V = [-u[1], u[0]];
  return (
    <g stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const c: V = [m[0] + u[0] * (i - (n - 1) / 2) * 24, m[1] + u[1] * (i - (n - 1) / 2) * 24];
        return <path key={i} d={`M ${c[0] - u[0] * 14 + nr[0] * 15} ${c[1] - u[1] * 14 + nr[1] * 15} L ${c[0] + u[0] * 6} ${c[1] + u[1] * 6} L ${c[0] - u[0] * 14 - nr[0] * 15} ${c[1] - u[1] * 14 - nr[1] * 15}`} />;
      })}
    </g>
  );
};
const Lbl: React.FC<{ p: V; tex: string; op?: number; size?: number; color?: string; halo?: boolean }> = ({ p, tex, op = 1, size = 52, color = INK, halo = true }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap', ...(halo && { background: 'rgba(255,255,255,0.88)', borderRadius: 14, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
/** text chip placed on the figure */
const FChip: React.FC<{ p: V; color: string; op?: number; size?: number; children: React.ReactNode }> = ({ p, color, op = 1, size = 44, children }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * Math.min(1, op)})`, opacity: op, background: '#fff', border: `5px solid ${color}`, borderRadius: 24, padding: '2px 18px', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: INK, boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );

const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = NEVER, x = PX, size = 52, color = INK }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Box: React.FC<{ x?: number; y: number; start: number; end?: number; color: string; w?: number; bg?: string; children: React.ReactNode }> = ({ x = PX, y, start, end = NEVER, color, w, bg = C.card, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 30, padding: '10px 28px', fontSize: 46, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...s, opacity: o }}>
      {children}
    </div>
  );
};
const Note: React.FC<{ x?: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x = PX, y, start, end = NEVER, color = INK, size = 46, w, children }) => {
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
const QCard: React.FC<{ y?: number; w?: number; size?: number; children: React.ReactNode }> = ({ y = 100, w = 830, size = 38, children }) => (
  <div style={{ position: 'absolute', left: PX - 10, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>{children}</div>
);
const CHOICES = ['9', '18', '27', '36', '72'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; cross?: number; good?: number; goodAt?: number }> = ({ y, start, cross, good, goodAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX - 10, top: y, width: 830, display: 'flex', gap: 16 }}>
      {CHOICES.map((c, i) => {
        const isGood = good === i && f >= goodAt;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), flex: 1, textAlign: 'center', whiteSpace: 'nowrap', background: isGood ? OK : C.card, color: isGood ? '#fff' : INK, borderRadius: 18, padding: '12px 0', fontSize: 44, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ fontSize: 30, marginRight: 8, opacity: 0.7 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

/** letters A B C D (and P) next to the figure */
const C_IN: V = [822, 408], D_IN: V = [312, 394]; // clear of the new shape's sides when P is near P0
const C_OUT: V = [Cc[0] + 50, Cc[1] - 4], D_OUT: V = [D[0] - 50, D[1] - 30];
const P_LOW: V = [-82, 31], P_RIGHT: V = [64, -4]; // P label offsets: P near P0 / P at the crossing
/** out: 0 = C and D clear of the new shape, 1 = outside the corners */
const Letters: React.FC<{ abcd?: number; p?: number; pp?: V; out?: number; po?: V }> = ({ abcd = 0, p = 0, pp = P0, out = 0, po = P_LOW }) => (
  <>
    <Lbl p={[A[0] - 46, A[1] + 34]} tex="A" op={abcd} halo={false} />
    <Lbl p={[B[0] + 46, B[1] + 34]} tex="B" op={abcd} halo={false} />
    <Lbl p={lerp(C_IN, C_OUT, out)} tex="C" op={abcd} halo={false} />
    <Lbl p={lerp(D_IN, D_OUT, out)} tex="D" op={abcd} halo={false} />
    <Lbl p={[pp[0] + po[0], pp[1] + po[1]]} tex="P" op={p} halo={false} />
  </>
);

/** flat top-view frog, ~60 px */
const Frog: React.FC<{ p: V; s?: number; rot?: number; op?: number }> = ({ p, s = 1, rot = 0, op = 1 }) =>
  op <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot}) scale(${s})`} opacity={op}>
      {[[-24, -16], [24, -16], [-26, 20], [26, 20]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={13} ry={9} fill="#2f9e5b" stroke="#1f6f3f" strokeWidth={3} />)}
      <ellipse cx={0} cy={2} rx={24} ry={30} fill="#4cc26f" stroke="#1f6f3f" strokeWidth={4} />
      <circle cx={-12} cy={-22} r={9} fill="#fff" stroke="#1f6f3f" strokeWidth={3} />
      <circle cx={12} cy={-22} r={9} fill="#fff" stroke="#1f6f3f" strokeWidth={3} />
      <circle cx={-12} cy={-23} r={4} fill={INK} />
      <circle cx={12} cy={-23} r={4} fill={INK} />
    </g>
  );

/** the four hop lines P -> N_i (progress p), with optional landing dots */
const Hops: React.FC<{ P?: V; p?: number | number[]; op?: number; w?: number; color?: string; dash?: string; dots?: number | number[]; N?: V[] }> = ({ P = P0, p = 1, op = 1, w = 6, color = AMBER, dash, dots = 0, N }) => {
  const NN = N ?? ns(P);
  const pp = (i: number) => (Array.isArray(p) ? p[i] : p);
  const dd = (i: number) => (Array.isArray(dots) ? dots[i] : dots);
  return (
    <>
      {NN.map((n, i) => <Seg key={i} a={P} b={n} p={pp(i)} color={color} w={w} dash={dash} op={op} />)}
      {NN.map((n, i) => <Dot key={`d${i}`} p={n} color={AMBER} r={13} op={dd(i) * op} />)}
    </>
  );
};
/** the new shape, its sides drawn one after another (p: 0..1), dashed or solid */
const NewShape: React.FC<{ pts: V[]; p?: number; solid?: number; op?: number; w?: number; color?: string; fill?: number }> = ({ pts, p = 1, solid = 0, op = 1, w = 9, color = GREEN, fill = 0 }) => {
  if (op <= 0 || p <= 0) return null;
  return (
    <>
      {fill > 0 && <Fill pts={pts} color="rgba(12,194,129,0.14)" op={fill * op} />}
      {pts.map((a, i) => <Seg key={i} a={a} b={pts[(i + 1) % 4]} p={c01(p * 4 - i)} color={color} w={w} dash={solid >= 1 ? undefined : '22 14'} op={op} />)}
    </>
  );
};
const Garden: React.FC<{ fill?: number; glow?: number; op?: number; w?: number }> = ({ fill = 1, glow = 0, op = 1, w = 9 }) => (
  <>
    <Fill pts={GA} color={GFILL} op={fill * op} />
    {glow > 0 && <Outline pts={GA} color={GREEN} w={w + 18 * glow} op={0.5 * glow * op} />}
    <Outline pts={GA} w={w} op={op} />
  </>
);

/** hop of the frog along P -> N (straight), scaled up mid-way */
const frogAlong = (f: number, a: V, b: V, t0: number, t1: number): { p: V; s: number } => {
  const h = ease(f, t0, t1 - t0);
  return { p: lerp(a, b, h), s: 1 + 0.55 * Math.sin(Math.PI * h) };
};
const Choice4 = (l: (i: number, t?: number) => number) => (i: number) => l(4, [0.1, 0.25, 0.42, 0.62, 0.82][i]);

const QTEXT = 'Convex quadrilateral ABCD has area 18, and P is a point inside it. For each side, the reflection of P through the midpoint of that side is marked: the midpoint is halfway between P and the new point. What is the area of the quadrilateral whose corners are the four new points?';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const out = frogAlong(f, P0, N0[0], l(0, 0.2), l(0, 0.5));
  const back = frogAlong(f, N0[0], P0, l(0, 0.62), l(0, 0.9));
  const goingBack = f >= l(0, 0.58);
  const fr = goingBack ? back : out;
  const land = (i: number) => ease(f, l(1, 0.05 + 0.12 * i), 8);
  return (
    <>
      <Stage>
        <Fill pts={GA} color={GFILL} />
        <Outline pts={GA} w={12} dash="30 12" />
        <Hops dash="14 12" w={5} op={0.35} />
        {N0.map((n, i) => <Dot key={i} p={n} color={AMBER} r={13} op={land(i)} />)}
        <NewShape pts={N0} p={ease(f, l(1, 0.35), 40)} />
        <Frog p={fr.p} s={fr.s} />
      </Stage>
      <Lbl p={[650, 290]} tex="?" size={100} color={GREEN} op={ease(f, l(1, 0.7), 10)} halo={false} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = pulse(f, l(0, 0.1), l(0, 0.7));
  const hopA = [ease(f, l(1, 0.15), 14), ...[0, 1, 2].map((k) => ease(f, l(2, 0.05 + 0.2 * k), 14))];
  const shape = ease(f, l(2, 0.7), 24);
  const sh = pulse(f, l(3, 0.1), l(3, 0.9));
  const ring = pulse(f, l(0, 0.5), l(0, 0.95));
  return (
    <>
      <Stage>
        <Garden glow={g} />
        {/* line 1: the demo on side AB, then the other three hops */}
        <Seg a={P0} b={M1} p={ease(f, l(1, 0.1), 14)} color={AMBER} w={7} />
        <Seg a={M1} b={N0[0]} p={ease(f, l(1, 0.5), 14)} color={AMBER} w={7} />
        <Ticks a={P0} b={M1} op={ease(f, l(1, 0.35), 6)} />
        <Ticks a={M1} b={N0[0]} op={ease(f, l(1, 0.75), 6)} />
        <Dot p={N0[0]} color={AMBER} r={13} op={ease(f, l(1, 0.8), 6)} />
        {[1, 2, 3].map((i) => <Seg key={i} a={P0} b={N0[i]} p={hopA[i]} color={AMBER} w={7} />)}
        {[1, 2, 3].map((i) => <Dot key={`d${i}`} p={N0[i]} color={AMBER} r={13} op={hopA[i] >= 1 ? 1 : 0} />)}
        <NewShape pts={N0} p={shape} fill={sh * 0.7} />
        {sh > 0 && <NewShape pts={N0} w={9 + 14 * sh} op={0.4 * sh} />}
        {ring > 0 && <circle cx={P0[0]} cy={P0[1]} r={20 + 22 * ring} fill="none" stroke={AMBER} strokeWidth={6} opacity={ring} />}
        <Frog p={P0} />
      </Stage>
      <Letters abcd={ease(f, l(0, 0.2), 12)} p={ease(f, l(0, 0.5), 10)} />
      <FChip p={[485, 450]} color={GREEN} op={ease(f, l(0, 0.3), 10) * (1 - ease(f, l(1, 0.1), 8))}>area 18</FChip>
      <Lbl p={[650, 290]} tex="?" size={100} color={GREEN} op={ease(f, l(3, 0.3), 10)} halo={false} />
      <QCard y={90} size={34}>{QTEXT}</QCard>
      <ChoiceRow y={470} start={Choice4(l)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const hop = pulse(f, l(0, 0.05), l(0, 0.85));
  const sh = pulse(f, l(1, 0.35), l(1, 0.95));
  const gg = pulse(f, l(1, 0.05), l(1, 0.35));
  const pp = pulse(f, l(2, 0.3), l(2, 0.7));
  return (
    <>
      <Stage>
        <Garden glow={gg} />
        <Hops dots={1} w={6} op={0.5} />
        <Seg a={P0} b={M1} color={AMBER} w={8 + 5 * hop} />
        <Seg a={M1} b={N0[0]} color={AMBER} w={8 + 5 * hop} />
        <Ticks a={P0} b={M1} op={ease(f, l(0, 0.3), 8)} />
        <Ticks a={M1} b={N0[0]} op={ease(f, l(0, 0.5), 8)} />
        <NewShape pts={N0} fill={sh * 0.8} />
        {sh > 0 && <NewShape pts={N0} w={9 + 14 * sh} op={0.4 * sh} />}
        {pp > 0 && <circle cx={P0[0]} cy={P0[1]} r={18 + 30 * pp} fill="none" stroke={AMBER} strokeWidth={7} opacity={1 - 0.3 * pp} />}
        <Dot p={P0} color={AMBER} r={14} />
      </Stage>
      <Letters abcd={1} p={1} />
      <Box y={150} start={l(0, 0.3)} color={AMBER} w={830}>reflection of P: the midpoint is halfway</Box>
      <Box y={320} start={l(1, 0.1)} color={GREEN}><span>garden = 18</span></Box>
      <Box y={440} start={l(1, 0.5)} color={GREEN}><span>dashed shape = ?</span></Box>
      <Box y={600} start={l(2, 0.2)} color={AMBER}><span>P = ?</span></Box>
    </>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Garden />
      <Hops dots={1} w={6} op={0.8} />
      <NewShape pts={N0} />
      <Frog p={P0} />
    </Stage>
    <Letters abcd={1} p={1} />
    <Lbl p={[650, 290]} tex="?" size={100} color={GREEN} halo={false} />
    <QCard y={90} size={32}>Area of ABCD = 18. Reflect P through each side's midpoint. Area of the new shape?</QCard>
    <ChoiceRow y={224} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1460} y={585} tick={TICK} />
  </>
);

// ---------- sol1-midpoints ----------
const Mid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const dim = 1 - 0.85 * ease(f, 0, 14);
  const dots = MS.map((_, i) => ease(f, l(0, 0.15 + 0.12 * i), 8));
  const draw = ease(f, l(0, 0.6), 30);
  const purple = ease(f, l(1, 0.1), 16);
  const corners = GA.map((_, i) => ease(f, l(2, 0.2 + 0.18 * i), 12));
  const cs: V[][] = [[A, M1, M4], [M1, B, M2], [Cc, M3, M2], [D, M4, M3]]; // corners at A, B, C, D
  return (
    <>
      <Stage>
        <Garden fill={1 - 0.5 * purple} />
        <Fill pts={MS} color="rgba(123,97,255,0.30)" op={purple} />
        <Hops dots={1} op={dim} />
        <NewShape pts={N0} op={dim} />
        {cs.map((t, i) => <Fill key={i} pts={t} color="rgba(245,159,10,0.55)" op={corners[i]} />)}
        {MS.map((m, i) => <Seg key={i} a={m} b={MS[(i + 1) % 4]} p={c01(draw * 4 - i)} color={PURPLE} w={10} />)}
        {MS.map((m, i) => <Dot key={`m${i}`} p={m} color={PURPLE} r={12} op={dots[i]} />)}
        <Dot p={P0} color={AMBER} r={14} op={dim} />
      </Stage>
      <Letters abcd={1} p={dim} />
      <FChip p={[1450, 190]} color={PURPLE} op={ease(f, l(1, 0.3), 10)} size={52}>how much?</FChip>
      <Box y={300} start={l(1, 0.15)} color={PURPLE} w={830}><span style={{ color: PURPLE }}>midpoint shape</span> <span>vs</span> <span style={{ color: GREEN }}>garden</span></Box>
      <Note y={480} start={l(2, 0.2)} color={AMBER} w={830}>4 corner triangles it misses</Note>
    </>
  );
};

// ---------- sol1-corners ----------
const Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const ac = ease(f, l(0, 0.1), 18) * (1 - ease(f, l(5, 0.05), 10));
  const bd = ease(f, l(5, 0.1), 18);
  const cornerB = ease(f, l(0, 0.5), 12);
  const abc = ease(f, l(1, 0.05), 12) * (1 - ease(f, l(4, 0.2), 10));
  const split1 = ease(f, l(2, 0.15), 16) * (1 - ease(f, l(3, 0.05), 10));
  const acd = ease(f, l(3, 0.0), 12) * (1 - ease(f, l(4, 0.2), 10));
  const split2 = ease(f, l(3, 0.2), 16) * (1 - ease(f, l(4, 0.1), 10));
  const cornerD = ease(f, l(3, 0.3), 12);
  const glow = pulse(f, l(4, 0.15), l(4, 0.95));
  const abd = ease(f, l(5, 0.3), 12) * (1 - ease(f, l(6, 0.0), 10));
  const cornerAC = ease(f, l(5, 0.6), 12);
  const finalPurple = ease(f, l(6, 0.45), 14);
  const tk = (i: number) => ease(f, l(1, 0.25 + 0.12 * i), 8);
  return (
    <>
      <Stage>
        <Garden fill={1 - 0.4 * finalPurple} glow={glow} />
        <Fill pts={[M1, B, M2]} color="rgba(245,159,10,0.55)" op={cornerB} />
        <Fill pts={[M3, D, M4]} color="rgba(245,159,10,0.55)" op={cornerD} />
        <Fill pts={[M4, A, M1]} color="rgba(245,159,10,0.55)" op={cornerAC} />
        <Fill pts={[M2, Cc, M3]} color="rgba(245,159,10,0.55)" op={cornerAC} />
        <Fill pts={MS} color="rgba(123,97,255,0.30)" op={finalPurple} />
        <Outline pts={[A, B, Cc]} color={BLUE} w={11} op={abc} />
        <Outline pts={[A, Cc, D]} color={BLUE} w={11} op={acd} />
        <Outline pts={[A, B, D]} color={BLUE} w={11} op={abd} />
        <Outline pts={[B, Cc, D]} color={BLUE} w={11} op={abd} />
        <Seg a={A} b={Cc} p={ac} color={BLUE} w={8} />
        <Seg a={B} b={D} p={bd} color={BLUE} w={8} />
        {/* quarter splits: join M1, M2 and the midpoint of AC (not the crossing point) */}
        <Seg a={M1} b={M2} color={INK} w={6} op={split1} />
        <Seg a={M2} b={MAC} color={INK} w={6} op={split1} />
        <Seg a={MAC} b={M1} color={INK} w={6} op={split1} />
        <Seg a={M3} b={M4} color={INK} w={6} op={split2} />
        <Seg a={M4} b={MAC} color={INK} w={6} op={split2} />
        <Seg a={MAC} b={M3} color={INK} w={6} op={split2} />
        <Ticks a={B} b={M1} n={1} op={tk(0)} />
        <Ticks a={M1} b={A} n={1} op={tk(1)} />
        <Ticks a={B} b={M2} n={2} op={tk(2)} />
        <Ticks a={M2} b={Cc} n={2} op={tk(3)} />
        {MS.map((m, i) => <Dot key={i} p={m} color={PURPLE} r={12} />)}
        <Outline pts={MS} color={PURPLE} w={10} />
      </Stage>
      <Letters abcd={1} out={1} />
      <Lbl p={[505, 585]} tex="9" size={90} color={PURPLE} op={finalPurple} halo={false} />
      <R y={115} tex="\text{corner }B=ABC\div4" start={l(2, 0.3)} size={48} />
      <R y={205} tex="\text{corner }D=ACD\div4" start={l(3, 0.5)} size={48} />
      <R y={295} tex="B+D=\text{garden}\div4" start={l(4, 0.4)} size={48} color={GREEN} />
      <R y={385} tex="A+C=\text{garden}\div4" start={l(5, 0.7)} size={48} color={GREEN} />
      <R y={490} tex="\text{corners}=\dfrac12\times18=9" start={l(6, 0.1)} size={52} />
      <R y={650} tex="\text{midpoint shape}=18-9=9" start={l(6, 0.5)} size={52} color={PURPLE} />
    </>
  );
};

// ---------- sol1-enlarge ----------
const COPY_OFF: V[] = [[0, 0], [256, -160], [-176, -144], [80, -304]];
const Enlarge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const back = ease(f, 0, 14);
  const tk = ease(f, l(0, 0.25), 8);
  const hops = ease(f, 0, 16);
  const s = 1 + ease(f, l(1, 0.1), l(1, 0.9) - l(1, 0.1));
  const copyShape = zoom(P0, s);
  const copyOp = ease(f, l(1, 0.05), 8) * (1 - ease(f, l(2, 0.02), 10));
  const base: V = [N0[0][0] - M1[0], N0[0][1] - M1[1]]; // first copy: M1 on N1
  const tints = ['rgba(123,97,255,0.22)', 'rgba(245,159,10,0.22)', 'rgba(12,194,129,0.22)', 'rgba(60,131,246,0.22)'];
  const slide = (k: number) => ease(f, l(2, 0.06 + 0.2 * k), 16);
  const count = [0, 1, 2, 3].filter((k) => f >= l(2, 0.06 + 0.2 * k) + 8).length;
  const solid = ease(f, l(4, 0.1), 12);
  const win = ease(f, l(4, 0.4), 10);
  const glowAll = pulse(f, l(4, 0.1), l(4, 0.9));
  return (
    <>
      <Stage>
        <Garden fill={0.7} op={0.8} />
        <Hops dots={hops} op={back} w={6} />
        <Fill pts={MS} color="rgba(123,97,255,0.22)" op={copyOp * (s === 1 ? 1 : 0.4)} />
        <Outline pts={MS} color={PURPLE} w={7} op={copyOp * 0.5} />
        {copyOp > 0 && <Fill pts={copyShape} color="rgba(123,97,255,0.18)" op={copyOp} />}
        {copyOp > 0 && <Outline pts={copyShape} color={PURPLE} w={9} op={copyOp} />}
        <NewShape pts={N0} p={ease(f, l(0, 0.5), 24)} solid={solid} fill={0} op={1} w={9 + 10 * glowAll} />
        {COPY_OFF.map((o, k) => {
          const e = slide(k);
          const pts = MS.map((m): V => [m[0] + (base[0] + o[0]) * e, m[1] + (base[1] + o[1]) * e]);
          return e > 0 ? (
            <g key={k}>
              <Fill pts={pts} color={tints[k]} />
              <Outline pts={pts} color={PURPLE} w={6} />
            </g>
          ) : null;
        })}
        <Ticks a={P0} b={M1} op={tk} color={AMBER} />
        <Ticks a={M1} b={N0[0]} op={tk} color={AMBER} />
        <Ticks a={P0} b={M2} n={2} op={tk} color={AMBER} />
        <Ticks a={M2} b={N0[1]} n={2} op={tk} color={AMBER} />
        <Ticks a={P0} b={M3} n={3} op={tk} color={AMBER} />
        <Ticks a={M3} b={N0[2]} n={3} op={tk} color={AMBER} />
        <Ticks a={P0} b={M4} n={4} op={tk} color={AMBER} />
        <Ticks a={M4} b={N0[3]} n={4} op={tk} color={AMBER} />
        <Dot p={P0} color={AMBER} r={14} />
      </Stage>
      <Letters abcd={1} p={1} />
      <Box y={150} start={l(0, 0.4)} color={AMBER}><span>×2 from P</span></Box>
      {count > 0 && f >= l(2, 0.06) && f < l(3, 0.0) && (
        <div style={{ position: 'absolute', left: PX, top: 300, fontSize: 130, fontWeight: 900, color: PURPLE }}>×{count}</div>
      )}
      <R y={300} tex="\text{new area}=4\times9" start={l(3, 0.25)} size={64} />
      <R y={420} tex="=36" start={l(4, 0.25)} size={80} color={OK} />
      <ChoiceRow y={580} start={() => l(4, 0.1)} good={3} goodAt={l(4, 0.55)} />
      <AnsChip x={PX + 220} y={700} start={l(4, 0.6)} chime={l(4, 0.92)} tex="36" letter="D" />
      <Confetti x={1450} y={760} start={l(4, 0.6)} seed={7} />
    </>
  );
};

// ---------- sol2-slide ----------
const STEPS: V[] = [P0, [608, 528], [512, 608], P0];
const Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const wig = ease(f, l(0, 0.1), 6) * (1 - ease(f, l(0, 0.8), 8));
  const rot = wig * 14 * Math.sin(f * 0.6);
  // l4: P moves in three straight steps
  const seg = (k: number) => ease(f, l(4, 0.08 + 0.26 * k), 14);
  const P: V = seg(2) > 0 ? lerp(STEPS[2], STEPS[3], seg(2)) : seg(1) > 0 ? lerp(STEPS[1], STEPS[2], seg(1)) : lerp(STEPS[0], STEPS[1], seg(0));
  const N = ns(P);
  const extra = 1 - ease(f, l(4, 0.0), 10);
  // A and C would be crossed by the moving sides, so the letters step out while P moves
  const letters = Math.max(extra, ease(f, l(4, 0.6) + 14, 10));
  const hlSide = ease(f, l(1, 0.1), 12);
  const acP = ease(f, l(2, 0.1), 18);
  const bdP = ease(f, l(3, 0.5), 18);
  const par = ease(f, l(2, 0.55), 10);
  const par2 = ease(f, l(3, 0.15), 10);
  const par3 = ease(f, l(3, 0.55), 10);
  return (
    <>
      <Stage>
        <Garden />
        <Hops P={P} dots={1} w={5} op={0.55} />
        <Fill pts={[P, N[0], N[1]]} color="rgba(12,194,129,0.16)" op={hlSide * extra} />
        <NewShape pts={N} w={9} />
        <Seg a={N[0]} b={N[1]} color={GREEN} w={9 + 9 * hlSide * extra} op={hlSide} />
        <Seg a={M1} b={M2} color={PURPLE} w={9 + 9 * hlSide * extra} op={hlSide} />
        <Seg a={A} b={Cc} p={acP} color={GREEN} w={14} op={extra} />
        <Seg a={B} b={D} p={bdP} color={BLUE} w={14} op={extra} />
        <Arrows a={M1} b={M2} color={PURPLE} op={par * extra} />
        <Arrows a={A} b={Cc} color={GREEN} op={par * extra} />
        <Arrows a={N[0]} b={N[1]} color={GREEN} op={par * extra} />
        <Arrows a={N[3]} b={N[2]} color={GREEN} op={par2 * extra} />
        <Arrows a={N[1]} b={N[2]} n={2} color={BLUE} op={par3 * extra} />
        <Arrows a={N[0]} b={N[3]} n={2} color={BLUE} op={par3 * extra} />
        <Arrows a={B} b={D} n={2} color={BLUE} op={par3 * extra} />
        <Frog p={P} rot={rot} />
      </Stage>
      <Letters abcd={letters} p={1} pp={P} />
      <FChip p={[1450, 150]} color={AMBER} op={ease(f, l(0, 0.5), 10) * (1 - ease(f, l(1, 0.0), 8))} size={52}>what if?</FChip>
      <R y={110} tex="\text{new side}=2\times\text{midpoint segment}" start={l(1, 0.3)} size={42} />
      <R y={210} tex="\text{midpoint segment}=\dfrac12\times AC" start={l(2, 0.35)} size={42} color={GREEN} />
      <R y={320} tex="\text{new side}=AC" start={l(2, 0.7)} size={52} color={GREEN} />
      <Note y={450} start={l(3, 0.3)} end={l(4, 0.1)} color={GREEN} size={44}>2 sides match AC</Note>
      <Note y={520} start={l(3, 0.6)} end={l(4, 0.1)} color={BLUE} size={44}>2 sides match BD</Note>
      <Box y={450} start={l(4, 0.55)} color={GREEN}><span>same shape, same size</span></Box>
    </>
  );
};

// ---------- sol2-twins ----------
const TINTS = ['rgba(245,159,10,0.30)', 'rgba(123,97,255,0.26)', 'rgba(60,131,246,0.26)', 'rgba(239,67,67,0.22)'];
const Twins: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const glide = ease(f, 0, l(0, 0.8));
  const P = lerp(P0, X, glide);
  const N = ns(P);
  const tri = (k: number): V[] => [GA[k], GA[(k + 1) % 4], P];
  const tints = GA.map(() => ease(f, l(1, 0.1), 12));
  const rotP = (k: number) => {
    if (k === 0) return ease(f, l(2, 0.25), 36);
    return ease(f, l(4, 0.05 + 0.17 * (k - 1)), 36);
  };
  const edges = ease(f, l(4, 0.75), 12) * (1 - ease(f, l(5, 0.4), 10));
  const straightA = pulse(f, l(4, 0.6), l(4, 0.97));
  const equal = ease(f, l(3, 0.3), 10);
  const sum = ease(f, l(5, 0.1), 10);
  const icons = ease(f, l(6, 0.2), 12);
  const ac = ease(f, 0, 20), bd = ease(f, 0, 20);
  return (
    <>
      <Stage>
        <Garden fill={0.6} />
        <NewShape pts={N} w={7} op={0.6} />
        {GA.map((_, k) => <Fill key={k} pts={tri(k)} color={TINTS[k]} op={tints[k]} />)}
        {GA.map((_, k) => {
          const a = rotP(k) * Math.PI;
          const m = MS[k];
          const tw = tri(k).map((p) => rotAbout(p, m, a)) as V[];
          return rotP(k) > 0 ? <g key={k}><Fill pts={tw} color={TINTS[k]} /><Outline pts={tw} color={INK} w={5} /></g> : null;
        })}
        <Seg a={A} b={Cc} p={ac} color={INK} w={7} />
        <Seg a={B} b={D} p={bd} color={INK} w={7} />
        <Outline pts={N} color={GREEN} w={14} op={edges} />
        <Seg a={N[3]} b={N[0]} color={GREEN} w={20} op={straightA} />
        <Seg a={B} b={D} color={BLUE} w={14} op={straightA} />
        <Dot p={P} color={AMBER} r={14} />
        {GA.map((_, k) => <Dot key={k} p={MS[k]} color={PURPLE} r={11} op={rotP(k) > 0 ? 1 : 0} />)}
      </Stage>
      {/* the letters fade out and back in on their new side while P glides */}
      <Letters abcd={Math.abs(2 * glide - 1)} p={Math.abs(2 * glide - 1)} pp={P} out={glide < 0.5 ? 0 : 1} po={glide < 0.5 ? P_LOW : P_RIGHT} />
      <FChip p={[1450, 150]} color={GREEN} op={equal} size={50}>equal areas</FChip>
      <Box y={300} start={l(5, 0.15)} color={OK} w={830}><Tex tex="18\ \text{inside}+18\ \text{outside}=36" size={50} /></Box>
      <Icons op={icons} />
    </>
  );
};
const Icons: React.FC<{ op: number }> = ({ op }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: PX, top: 470, width: 830, display: 'flex', gap: 30, opacity: op }}>
      <div style={{ flex: 1, background: C.card, borderRadius: 28, padding: '16px 10px', textAlign: 'center', border: `6px solid ${PURPLE}` }}>
        <svg width={110} height={110} viewBox="0 0 110 110">
          <circle cx={46} cy={46} r={30} fill="rgba(123,97,255,0.12)" stroke={PURPLE} strokeWidth={9} />
          <line x1={68} y1={68} x2={98} y2={98} stroke={PURPLE} strokeWidth={13} strokeLinecap="round" />
          <path d="M46 32 V60 M32 46 H60" stroke={PURPLE} strokeWidth={7} strokeLinecap="round" />
        </svg>
        <div style={{ fontSize: 44, fontWeight: 900 }}>midpoints</div>
        <div style={{ fontSize: 44, fontWeight: 900, color: PURPLE }}>zoom in</div>
      </div>
      <div style={{ flex: 1, background: C.card, borderRadius: 28, padding: '16px 10px', textAlign: 'center', border: `6px solid ${AMBER}` }}>
        <svg width={110} height={110} viewBox="0 0 110 110">
          <path d="M55 10 V100 M10 55 H100" stroke={AMBER} strokeWidth={9} strokeLinecap="round" />
          <path d="M55 10 l-14 16 M55 10 l14 16 M55 100 l-14 -16 M55 100 l14 -16 M10 55 l16 -14 M10 55 l16 14 M100 55 l-16 -14 M100 55 l-16 14" stroke={AMBER} strokeWidth={9} strokeLinecap="round" />
        </svg>
        <div style={{ fontSize: 44, fontWeight: 900 }}>any spot for P</div>
        <div style={{ fontSize: 44, fontWeight: 900, color: AMBER }}>move P</div>
      </div>
    </div>
  );

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const idx = [0, 1, 2, 3, 4].filter((i) => f >= l(i)).pop() ?? 0;
  const pills: [string, string][] = [['A', '9'], ['B', '18'], ['C', '27'], ['E', '72'], ['E', '72']];
  const [letter, val] = pills[idx];
  const p0 = ease(f, l(idx), 10);
  const gg = pulse(f, l(3, 0.3), l(3, 0.97));
  const mm = pulse(f, l(4, 0.15), l(4, 0.9));
  const sq = ease(f, l(1, 0.5), 30);
  return (
    <>
      <Stage>
        <Garden fill={idx === 3 ? 1 : 0.8} glow={gg} />
        <Fill pts={MS} color="rgba(123,97,255,0.30)" op={idx === 0 || idx === 4 ? 1 : 0} />
        {(idx === 0 || idx === 4) && <Outline pts={MS} color={PURPLE} w={10 + 14 * mm} />}
        {idx === 4 && mm > 0 && <Outline pts={MS} color={PURPLE} w={10 + 24 * mm} op={0.35 * mm} />}
        <Dot p={P0} color={AMBER} r={14} />
        {idx === 1 && (
          <g transform="translate(1140 520)" opacity={ease(f, l(1, 0.35), 10)}>
            <rect x={0} y={0} width={90 + 90 * sq} height={90 + 90 * sq} fill="rgba(123,97,255,0.25)" stroke={PURPLE} strokeWidth={6} />
            <path d={`M ${(90 + 90 * sq) / 2} 0 V ${90 + 90 * sq} M 0 ${(90 + 90 * sq) / 2} H ${90 + 90 * sq}`} stroke={PURPLE} strokeWidth={5} opacity={sq} />
          </g>
        )}
      </Stage>
      <Letters abcd={1} p={1} out={1} />
      <div style={{ position: 'absolute', left: PX, top: 110, opacity: p0, transform: `scale(${0.85 + 0.15 * p0})`, background: '#fff', border: `6px solid ${RED}`, borderRadius: 36, padding: '4px 36px', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 8px 20px rgba(239,67,67,0.2)' }}>
        <span style={{ fontSize: 40, fontWeight: 900, color: C.muted }}>{letter}</span>
        <span style={{ fontSize: 86, fontWeight: 900 }}>{val}</span>
        <span style={{ fontSize: 80, fontWeight: 900, color: RED }}>✗</span>
      </div>
      {idx === 0 && <Note y={300} w={820} start={l(0, 0.4)} color={PURPLE} size={50}>just the midpoint shape, before the zoom</Note>}
      {idx === 1 && (
        <>
          <R y={290} tex="2\times9=18" start={l(1, 0.4)} size={64} color={RED} />
          <Note y={400} start={l(1, 0.62)} size={46} color={INK} w={820}>lengths ×2 → area ×4</Note>
        </>
      )}
      {idx === 2 && <Note y={300} start={l(2, 0.3)} color={INK} size={50} w={820}><Tex tex="18+9=27" size={70} color={RED} /><div style={{ fontSize: 40, color: C.muted }}>what you'd get if you added them</div></Note>}
      {idx === 3 && (
        <>
          <R y={290} tex="4\times18=72" start={l(3, 0.15)} size={64} color={RED} />
          <FChip p={[1450, 470]} color={GREEN} op={ease(f, l(3, 0.4), 10)} size={50}>zoom this?</FChip>
        </>
      )}
      {idx === 4 && <FChip p={[1450, 330]} color={PURPLE} op={ease(f, l(4, 0.15), 10)} size={50}>zoom THIS: 9</FChip>}
    </>
  );
};

// ---------- variant ----------
const VA: V = [180, 675], VB: V = [860, 675], VC: V = [420, 205], VP: V = [480, 535];
const VT = [VA, VB, VC];
const VM: V[] = [midOf(VA, VB), midOf(VB, VC), midOf(VC, VA)]; // AB, BC, CA
const VN: V[] = VM.map((m): V => [2 * m[0] - VP[0], 2 * m[1] - VP[1]]);
const VZ = (s: number): V[] => VM.map((m): V => [VP[0] + s * (m[0] - VP[0]), VP[1] + s * (m[1] - VP[1])]);
const VNew: React.FC<{ p?: number; solid?: number; op?: number; w?: number }> = ({ p = 1, solid = 0, op = 1, w = 9 }) =>
  p <= 0 ? null : <>{VN.map((a, i) => <Seg key={i} a={a} b={VN[(i + 1) % 3]} p={c01(p * 3 - i)} color={GREEN} w={w} dash={solid >= 1 ? undefined : '22 14'} op={op} />)}</>;

const VFig: React.FC<{ g?: number; hops?: number; shape?: number; q?: number; p?: number; chip?: number }> = ({ g = 1, hops = 1, shape = 1, q = 1, p = 1, chip = 1 }) => (
  <>
    <Stage>
      <Fill pts={VT} color={GFILL} op={g} />
      <Outline pts={VT} op={g} />
      {VN.map((n, i) => <Seg key={i} a={VP} b={n} p={c01(hops * 3 - i)} color={AMBER} w={7} />)}
      {VN.map((n, i) => <Dot key={`d${i}`} p={n} color={AMBER} r={13} op={c01(hops * 3 - i) >= 1 ? 1 : 0} />)}
      <VNew p={shape} />
      <Dot p={VP} color={AMBER} r={14} op={p} />
    </Stage>
    <Lbl p={[VP[0] + 44, VP[1] + 22]} tex="P" op={p} halo={false} />
    <Lbl p={[480, 425]} tex="?" size={90} color={GREEN} op={q} halo={false} />
    <FChip p={[335, 630]} color={GREEN} op={chip}>area 20</FChip>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VFig g={ease(f, 0, 12)} hops={ease(f, l(1, 0.1), 40)} shape={ease(f, l(1, 0.55), 36)} q={ease(f, l(2, 0.35), 10)} p={ease(f, l(0, 0.3), 10)} chip={ease(f, l(0, 0.3), 10)} />
      <QCard y={120}>Triangle garden, area 20. P is inside. Reflect P through each side's midpoint. What is the area of the new triangle?</QCard>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VFig />
    <QCard y={90}>Triangle garden, area 20. What is the area of the new triangle?</QCard>
    <Countdown scene={scene} seconds={5} x={1460} y={540} tick={TICK} />
  </>
);
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const draw = ease(f, l(0, 0.05), 22);
  const tin = (k: number) => ease(f, l(0, 0.4 + 0.13 * k), 10);
  const s = 1 + ease(f, l(2, 0.15), l(2, 0.85) - l(2, 0.15));
  const Z = VZ(s);
  const zoomOp = ease(f, l(2, 0.1), 8);
  const cn: V[][] = [[VA, VM[0], VM[2]], [VM[0], VB, VM[1]], [VM[2], VM[1], VC], VM];
  const tints = ['rgba(245,159,10,0.40)', 'rgba(60,131,246,0.30)', 'rgba(239,67,67,0.28)', 'rgba(123,97,255,0.34)'];
  const solid = ease(f, l(3, 0.1), 10);
  return (
    <>
      <Stage>
        <Fill pts={VT} color={GFILL} />
        <Outline pts={VT} />
        {cn.map((t, k) => <Fill key={k} pts={t} color={tints[k]} op={tin(k)} />)}
        {VM.map((m, i) => <Seg key={i} a={m} b={VM[(i + 1) % 3]} p={c01(draw * 3 - i)} color={PURPLE} w={9} />)}
        <VNew p={zoomOp} solid={solid} op={zoomOp} />
        {zoomOp > 0 && s > 1 && <Outline pts={Z} color={PURPLE} w={9} op={zoomOp * (1 - solid)} />}
        <Dot p={VP} color={AMBER} r={14} />
        {VN.map((n, i) => <Dot key={i} p={n} color={AMBER} r={13} op={zoomOp} />)}
      </Stage>
      <Lbl p={[VP[0] + 44, VP[1] + 22]} tex="P" halo={false} />
      <Lbl p={[415, 493]} tex="5" size={80} color={PURPLE} op={ease(f, l(1, 0.5), 10)} halo={false} />
      <R y={140} tex="20\div4=5" start={l(1, 0.35)} size={72} color={PURPLE} />
      <FChip p={[1450, 330]} color={AMBER} op={ease(f, l(2, 0.15), 10)} size={50}>area ×4</FChip>
      <R y={430} tex="4\times5=20" start={l(3, 0.25)} size={72} />
      <Box y={550} start={l(3, 0.45)} color={OK} w={830}><span>same area as the garden</span></Box>
      <AnsChip x={PX + 290} y={700} start={l(3, 0.6)} chime={l(3, 0.92)} tex="20" />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const s = 1 + ease(f, l(0, 0.2), l(0, 0.85) - l(0, 0.2));
  const Z = zoom(P0, s);
  const done = ease(f, l(0, 0.85), 10);
  return (
    <>
      <Stage>
        <Garden />
        <Hops dots={done} w={6} op={0.7} />
        <Fill pts={Z} color="rgba(123,97,255,0.2)" />
        <Outline pts={Z} color={PURPLE} w={9} op={1 - done} />
        <NewShape pts={N0} p={done} solid={done} />
        <Dot p={P0} color={AMBER} r={14} />
      </Stage>
      <Letters abcd={1} p={1} />
      <Box y={200} start={l(0, 0.3)} color={PURPLE} w={830}><Tex tex="\text{midpoint shape}\times2" size={50} /></Box>
      <Box y={380} start={l(1, 0.15)} color={GREEN} w={830}><Tex tex="\text{lengths}\times2\ \to\ \text{area}\times4" size={50} /></Box>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-midpoints': Mid,
  'sol1-corners': Corners,
  'sol1-enlarge': Enlarge,
  'sol2-slide': Slide,
  'sol2-twins': Twins,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the garden with the frog at P, four straight hop lines to the landing dots, the dashed new shape and a "?" in it. No midpoint shape, no 36, no 9.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Join the', <span key="s" style={{ color: C.red }}>Landings?</span>]}>
    <svg viewBox="30 110 960 720" style={{ width: '100%', height: '100%' }}>
      <polygon points={poly(GA)} fill="rgba(12,194,129,0.2)" stroke={INK} strokeWidth={16} strokeLinejoin="round" />
      {N0.map((n, i) => <line key={i} x1={P0[0]} y1={P0[1]} x2={n[0]} y2={n[1]} stroke={AMBER} strokeWidth={13} strokeLinecap="round" />)}
      <polygon points={ptsStr(N0)} fill="none" stroke={GREEN} strokeWidth={17} strokeLinejoin="round" strokeDasharray="38 22" />
      {N0.map((n, i) => <circle key={i} cx={n[0]} cy={n[1]} r={22} fill={AMBER} stroke="#fff" strokeWidth={6} />)}
      <Frog p={P0} s={1.9} />
      <text x={668} y={300} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={150} textAnchor="middle" dominantBaseline="central" fill={GREEN} paintOrder="stroke" stroke="#fff" strokeWidth={18}>?</text>
      <text x={415} y={610} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={90} textAnchor="middle" dominantBaseline="central" fill={INK} paintOrder="stroke" stroke="#fff" strokeWidth={14}>18</text>
    </svg>
  </ThumbFrame>
);
