import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, mulberry32, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-closest-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GA = C.primary; // A's colour
const GB = C.violet; // B's colour
const GC = C.amber; // C's colour
const CREASE = C.blue;

// ---------- geometry (maths coordinates, y up) ----------
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const circum = (A: Pt, B: Pt, Cc: Pt): Pt => {
  const d = 2 * (A[0] * (B[1] - Cc[1]) + B[0] * (Cc[1] - A[1]) + Cc[0] * (A[1] - B[1]));
  const a2 = A[0] ** 2 + A[1] ** 2;
  const b2 = B[0] ** 2 + B[1] ** 2;
  const c2 = Cc[0] ** 2 + Cc[1] ** 2;
  return [(a2 * (B[1] - Cc[1]) + b2 * (Cc[1] - A[1]) + c2 * (A[1] - B[1])) / d, (a2 * (Cc[0] - B[0]) + b2 * (A[0] - Cc[0]) + c2 * (B[0] - A[0])) / d];
};
/** Where the ray S→O (past O) meets segment UV. */
const hit = (S: Pt, O: Pt, U: Pt, V: Pt): Pt => {
  const dx = O[0] - S[0];
  const dy = O[1] - S[1];
  const ex = V[0] - U[0];
  const ey = V[1] - U[1];
  const ux = U[0] - S[0];
  const uy = U[1] - S[1];
  const det = -dx * ey + ex * dy;
  const t = (-ux * ey + ex * uy) / det;
  return [S[0] + t * dx, S[1] + t * dy];
};

const mk = (B: Pt, Cc: Pt, A: Pt, ox: number, oy: number, k: number) => {
  const m = (p: Pt): Pt => [ox + p[0] * k, oy - p[1] * k];
  const M = mid(A, B);
  const N = mid(A, Cc);
  const O = circum(A, B, Cc);
  return { A, B, C: Cc, M, N, O, E: [O[0], 0] as Pt, D: [A[0], 0] as Pt, P1: hit(M, O, A, Cc), Q1: hit(N, O, B, Cc), m, k };
};
type Geo = ReturnType<typeof mk>;

const G = mk([0, 0], [14, 0], [5, 12], 170, 770, 52); // 13-14-15 triangle
const V = mk([0, 0], [21, 0], [5, 12], 130, 770, 40); // variant 13-21-20

const nearest = (p: Pt, g: { A: Pt; B: Pt; C: Pt }) => {
  const d = [g.A, g.B, g.C].map((q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2);
  return d[0] < d[1] && d[0] < d[2] ? 0 : d[1] < d[2] ? 1 : 2;
};
// seeded jittered grid of dots inside the triangle (maths coords), coloured by nearest corner
const DOTS: { p: Pt; c: number }[] = (() => {
  const rnd = mulberry32(2026);
  const out: { p: Pt; c: number }[] = [];
  const s = 0.34;
  for (let y = s / 2; y < 12; y += s) {
    for (let x = s / 2; x < 14; x += s) {
      const p: Pt = [x + (rnd() - 0.5) * s * 0.7, y + (rnd() - 0.5) * s * 0.7];
      // inside triangle B(0,0) C(14,0) A(5,12)
      const inside = p[1] > 0.12 && p[1] < 12 && p[0] > (5 / 12) * p[1] + 0.12 * 0 + 0.1 && p[0] < 14 - (9 / 12) * p[1] - 0.1;
      if (inside) out.push({ p, c: nearest(p, G) });
    }
  }
  return out;
})();
const DCOL = [GA, GB, GC];

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; prog?: number }> = ({ a, b, color, w = 7, o = 1, dash, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const e = lerp(a, b, prog);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) => (o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} />;
      })}
    </g>
  );
};
const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};
/** Point `d` px away from the middle of pq, on the side away from `from`. */
const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

/** Triangle outline + vertex letters (+ optional side labels). */
const Tri: React.FC<{ g: Geo; prog?: number; letters?: number; sides?: [string, string, string]; sideO?: number; fill?: string; fo?: number; lw?: number }> = ({ g, prog = 1, letters = 1, sides, sideO = 1, fill, fo = 0.1, lw = 8 }) => {
  const { m } = g;
  const pa = m(g.A);
  const pb = m(g.B);
  const pc = m(g.C);
  const cen: Pt = [(pa[0] + pb[0] + pc[0]) / 3, (pa[1] + pb[1] + pc[1]) / 3];
  return (
    <g>
      <Poly pts={[pa, pb, pc]} progress={prog} color={C.ink} width={lw} fill={fill} fillOpacity={fo} />
      <Lbl p={[pa[0] + 48, pa[1] - 14]} text="A" color={GA} o={letters} />
      <Lbl p={[pb[0] - 44, pb[1] + 14]} text="B" color={GB} o={letters} />
      <Lbl p={[pc[0] + 44, pc[1] + 14]} text="C" color={GC} o={letters} />
      {sides && (
        <>
          <Lbl p={away(pa, pb, cen, 40)} text={sides[0]} o={sideO} />
          <Lbl p={away(pb, pc, cen, 42)} text={sides[1]} o={sideO} />
          <Lbl p={away(pc, pa, cen, 40)} text={sides[2]} o={sideO} />
        </>
      )}
    </g>
  );
};

// ---------- panel helpers (HTML, right side) ----------
const PX = 1000;
const Rw: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string; x?: number; end?: number; dim?: number; y2?: number; move?: number }> = ({ y, start, tex, size = 52, color = C.ink, x = PX, end, dim = 0, y2, move = 0 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : fadeTo(f, end, dim);
  return (
    <div style={{ position: 'absolute', left: x, top: y2 === undefined ? y : y + (y2 - y) * ease(f, move, 14), whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Note: React.FC<{ from: number; to?: number; y?: number; x?: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ from, to, y = 300, x = PX, w = 880, size = 52, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start, color = C.violet, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '18px 30px', textAlign: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const CH = [T`\dfrac14`, T`\dfrac{21}{64}`, T`\dfrac13`, T`\dfrac{7}{20}`, T`\dfrac{25}{64}`];
const Chip: React.FC<{ i: number; x: number; y: number; start: number; glow?: number; strike?: number; w?: number }> = ({ i, x, y, start, glow = 0, strike = 0, w = 280 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 132, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, background: glow > 0 ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${glow > 0 ? C.green : C.line}`, borderRadius: 22, boxShadow: glow > 0 ? `0 0 ${30 * glow}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start, 10) }}>
      <span style={{ fontSize: 48, color: C.muted, fontWeight: 900 }}>{'ABCDE'[i]}</span>
      <Tex tex={CH[i]} size={52} />
      {strike > 0 && <div style={{ position: 'absolute', left: 14, right: 14, top: 62, height: 7, borderRadius: 4, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />}
    </div>
  );
};
const ChipGrid: React.FC<{ y: number; start: (i: number) => number }> = ({ y, start }) => (
  <>
    {CH.map((_, i) => (
      <Chip key={i} i={i} x={PX + (i % 3) * 300} y={y + Math.floor(i / 3) * 150} start={start(i)} />
    ))}
  </>
);

const Pause: (qtext: string, g: Geo, sides: [string, string, string]) => SceneComponent = (qtext, g, sides) => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Tri g={g} sides={sides} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={400} tick={TICK} />
      <Note from={4} y={690} x={PX} size={48} color={C.ink}>
        <span style={fadeUp(f, 4)}>{qtext}</span>
      </Note>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { m } = G;
  return (
    <>
      <Stage>
        {DOTS.map((d, i) => {
          const p = m(d.p);
          return <circle key={i} cx={p[0]} cy={p[1]} r={6.5} fill={DCOL[d.c]} opacity={0.9} />;
        })}
        <Tri g={G} fo={0} lw={7} />
      </Stage>
      <Box x={1010} y={250} w={850} start={at(scene, 0, 0.5)}>
        <span style={{ color: C.violet }}>More</span> / <span style={{ color: C.red }}>Less</span>
        <div style={{ marginTop: 6 }}>
          <Tex tex={T`\text{than }\dfrac13\ ?`} size={80} />
        </div>
      </Box>
      <Note from={at(scene, 0, 0.7)} y={620} size={48} color={C.muted}>
        <div style={fadeUp(f, at(scene, 0, 0.7))}>Guess first, then watch!</div>
      </Note>
    </>
  );
};

const P_: Pt = [9, 3.2];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { m } = G;
  const p = m(P_);
  return (
    <>
      <Stage>
        {DOTS.map((d, i) => {
          const q = m(d.p);
          return <circle key={i} cx={q[0]} cy={q[1]} r={6.5} fill={DCOL[d.c]} opacity={0.9 * (1 - ease(f, 10, 20)) + 0.0} />;
        })}
        <Tri g={G} sides={['13', '14', '15']} sideO={ease(f, at(scene, 0, 0.5), 12)} />
        <Dot p={p} color={C.ink} r={11} o={ease(f, at(scene, 1, 0.4), 10)} />
        <Lbl p={[p[0] + 26, p[1] - 30]} text="P" size={52} o={ease(f, at(scene, 1, 0.4), 10)} />
        <Seg a={p} b={m(G.A)} color={GA} w={5} dash="14 12" prog={ease(f, at(scene, 2, 0.15), 18)} />
        <Seg a={p} b={m(G.B)} color={GB} w={5} dash="14 12" prog={ease(f, at(scene, 2, 0.25), 18)} />
        <Seg a={p} b={m(G.C)} color={GC} w={5} dash="14 12" prog={ease(f, at(scene, 2, 0.35), 18)} />
      </Stage>
      <Note from={at(scene, 0, 0.2)} y={120} size={50}>
        A random point <b>P</b> inside the triangle.
      </Note>
      <Note from={at(scene, 0, 0.2)} y={290} size={50}>
        Is P closer to <span style={{ color: GA }}>A</span> than to <span style={{ color: GB }}>B</span> <u>and</u> than to <span style={{ color: GC }}>C</span>?
      </Note>
      <ChipGrid y={520} start={(i) => at(scene, 0, 0.5) + i * 8} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { m } = G;
  const t = at(scene, 0, 0.3);
  return (
    <>
      <Stage>
        {DOTS.map((d, i) => {
          const q = m(d.p);
          return <circle key={i} cx={q[0]} cy={q[1]} r={6.5} fill={d.c === 0 ? GA : "#cfd3de"} opacity={0.35 + 0.6 * (d.c === 0 ? ease(f, 6, 20) : 1)} />;
        })}
        <Tri g={G} fo={0} />
      </Stage>
      <Rw y={300} start={t} size={64} tex={T`\dfrac{\text{area where }A\text{ is nearest}}{\text{area of the whole triangle}}`} />
      <Note from={t + 20} y={540} size={48} color={C.muted}>
        The green dots are the ones nearest A.
      </Note>
    </>
  );
};

const Try1 = Pause('Closer to A than to B and to C?', G, ['13', '14', '15']);

const Region: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { m } = g;
  const aFly = ease(f, l(1, 0.05), 40);
  const crAB = ease(f, l(1, 0.5), 30);
  const crAC = ease(f, l(4, 0.4), 30);
  return (
    <>
      <Stage>
        <Shade pts={[m(g.A), m(g.M), m(g.P1)]} color={GA} o={0.2 * ease(f, l(3, 0.1), 14) * (1 - ease(f, l(7, 0), 14))} />
        <Shade pts={[m(g.A), m(g.B), m(g.Q1), m(g.N)]} color={CREASE} o={0.18 * ease(f, l(4, 0.7), 14) * (1 - ease(f, l(7, 0), 14))} />
        <Shade pts={[m(g.A), m(g.M), m(g.O), m(g.N)]} color={GA} o={0.5 * ease(f, l(7, 0.1), 16)} />
        <Tri g={g} />
        <Ring p={m(g.A)} color={GA} o={pulse(f, l(0, 0.1), l(0, 0.5))} />
        <Ring p={m(g.B)} color={GB} o={pulse(f, l(0, 0.1), l(0, 0.5))} />
        {/* fold A onto B */}
        <Dot p={lerp(m(g.A), m(g.B), aFly)} color={GA} r={13} o={pulse(f, l(1, 0), l(1, 0.65)) * (aFly > 0 ? 1 : 0)} />
        <Seg a={m(g.M)} b={m(g.P1)} color={CREASE} w={8} prog={crAB} />
        <RightMark at={m(g.M)} toward={m(g.A)} along={m(g.P1)} o={ease(f, l(2, 0.35), 8)} />
        <Ticks p={m(g.A)} q={m(g.M)} n={1} color={C.ink} o={ease(f, l(2, 0.45), 8)} />
        <Ticks p={m(g.M)} q={m(g.B)} n={1} color={C.ink} o={ease(f, l(2, 0.45), 8)} />
        <Dot p={m(g.M)} color={CREASE} o={ease(f, l(2, 0.1), 8)} />
        <Lbl p={[m(g.M)[0] - 36, m(g.M)[1] - 8]} text="M" o={ease(f, l(2, 0.1), 8)} />
        {/* fold A onto C */}
        <Seg a={m(g.N)} b={m(g.Q1)} color={CREASE} w={8} prog={crAC} />
        <RightMark at={m(g.N)} toward={m(g.A)} along={m(g.O)} o={ease(f, l(4, 0.75), 8)} />
        <Dot p={m(g.N)} color={CREASE} o={ease(f, l(4, 0.15), 8)} />
        <Lbl p={[m(g.N)[0] + 38, m(g.N)[1] - 10]} text="N" o={ease(f, l(4, 0.15), 8)} />
        <Ticks p={m(g.A)} q={m(g.N)} n={2} color={C.ink} o={ease(f, l(4, 0.8), 8)} />
        <Ticks p={m(g.N)} q={m(g.C)} n={2} color={C.ink} o={ease(f, l(4, 0.8), 8)} />
        {/* O and the three equal distances */}
        <Seg a={m(g.O)} b={m(g.A)} color={GA} w={6} dash="12 10" o={ease(f, l(6, 0.2), 10)} />
        <Seg a={m(g.O)} b={m(g.B)} color={GB} w={6} dash="12 10" o={ease(f, l(6, 0.3), 10)} />
        <Seg a={m(g.O)} b={m(g.C)} color={GC} w={6} dash="12 10" o={ease(f, l(6, 0.4), 10)} />
        <Ticks p={m(g.O)} q={m(g.A)} n={3} color={C.ink} o={ease(f, l(6, 0.55), 8)} />
        <Ticks p={m(g.O)} q={m(g.B)} n={3} color={C.ink} o={ease(f, l(6, 0.55), 8)} />
        <Ticks p={m(g.O)} q={m(g.C)} n={3} color={C.ink} o={ease(f, l(6, 0.55), 8)} />
        <Dot p={m(g.O)} color={C.ink} r={12} o={ease(f, l(5, 0.55), 8)} />
        <Ring p={m(g.O)} color={C.red} o={pulse(f, l(5, 0.55), l(5, 0.9))} r={34} />
        <Lbl p={[m(g.O)[0] + 12, m(g.O)[1] + 50]} text="O" o={ease(f, l(5, 0.55), 8)} />
      </Stage>
      <Note from={l(0, 0.2)} to={l(1, 0)} y={300}>
        Same distance from <span style={{ color: GA }}>A</span> and <span style={{ color: GB }}>B</span>?
      </Note>
      <Note from={l(1, 0.1)} to={l(2, 0)} y={300}>
        Fold A onto B: the crease marks the spots.
      </Note>
      <Note from={l(2, 0.1)} to={l(3, 0)} y={300}>
        Crease ⟂ A B, through the midpoint M.
      </Note>
      <Note from={l(3, 0.1)} to={l(4, 0)} y={300}>
        <span style={{ color: GA }}>A's side</span>: closer to A than to B.
      </Note>
      <Note from={l(4, 0.1)} to={l(5, 0)} y={300}>
        Fold A onto C: the second crease, through N.
      </Note>
      <Note from={l(5, 0.1)} to={l(6, 0)} y={300}>
        The creases cross at O, inside the triangle.
      </Note>
      <Note from={l(6, 0.2)} to={l(7, 0)} y={300}>
        <Tex tex={T`OA = OB = OC`} size={64} />
      </Note>
      <Note from={l(7, 0.1)} y={300} color={GA}>
        A's region: the four-sided shape A M O N
      </Note>
    </>
  );
};

const Grid: React.FC<{ g: Geo; o: number }> = ({ g, o }) => (
  <g opacity={o} stroke={C.line} strokeWidth={2.5}>
    {Array.from({ length: 15 }, (_, i) => (
      <line key={`v${i}`} x1={g.m([i, 0])[0]} y1={g.m([i, 0])[1]} x2={g.m([i, 13])[0]} y2={g.m([i, 13])[1]} />
    ))}
    {Array.from({ length: 14 }, (_, j) => (
      <line key={`h${j}`} x1={g.m([0, j])[0]} y1={g.m([0, j])[1]} x2={g.m([15, j])[0]} y2={g.m([15, j])[1]} />
    ))}
  </g>
);

const Grid1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { m } = g;
  return (
    <>
      <Stage>
        <Grid g={g} o={ease(f, 4, 20)} />
        <Tri g={g} letters={0} />
        <Dot p={m(g.B)} color={GB} o={ease(f, l(0, 0.3), 8)} />
        <Dot p={m(g.C)} color={GC} o={ease(f, l(0, 0.6), 8)} />
        <Lbl p={[m(g.B)[0] - 40, m(g.B)[1] + 16]} text="B" color={GB} />
        <Lbl p={[m(g.C)[0] + 40, m(g.C)[1] + 16]} text="C" color={GC} />
        <Seg a={m(g.A)} b={m(g.D)} color={C.red} w={7} dash="14 10" prog={ease(f, l(1, 0.1), 25)} />
        <Lbl p={[m(g.D)[0] - 34, (m(g.A)[1] + m(g.D)[1]) / 2]} text="12" color={C.red} o={ease(f, l(1, 0.5), 10)} />
        <RightMark at={m(g.D)} toward={m(g.A)} along={m(g.B)} o={ease(f, l(1, 0.6), 10)} s={26} />
        <Lbl p={[(m(g.B)[0] + m(g.D)[0]) / 2, m(g.B)[1] + 44]} text="5" o={ease(f, l(2, 0.1), 10)} />
        <Lbl p={[(m(g.C)[0] + m(g.D)[0]) / 2, m(g.B)[1] + 44]} text="9" o={ease(f, l(2, 0.3), 10)} />
        <Lbl p={[m(g.A)[0] + 52, m(g.A)[1] - 14]} text="A" color={GA} o={ease(f, l(2, 0.6), 10)} />
        <Dot p={m(g.A)} color={GA} o={ease(f, l(2, 0.6), 10)} />
      </Stage>
      <Rw y={120} start={l(0, 0.3)} tex={T`B=(0,0)\quad C=(14,0)`} />
      <Rw y={230} start={l(1, 0.1)} tex={T`\text{height} = 12`} color={C.red} />
      <Box x={PX} y={350} w={400} start={l(2, 0.1)} color={C.violet}>
        5 · 12 · 13
      </Box>
      <Box x={PX + 440} y={350} w={400} start={l(2, 0.3)} color={C.violet}>
        9 · 12 · 15
      </Box>
      <Rw y={500} start={l(2, 0.65)} tex={T`A=(5,12)`} color={GA} />
      <Rw y={640} start={l(3, 0.3)} tex={T`\dfrac{14\cdot 12}{2}=84`} size={60} />
    </>
  );
};

const Midline: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { m } = g;
  const flash = pulse(f, l(4, 0.1), l(4, 0.9));
  return (
    <>
      <Stage>
        <Shade pts={[m(g.A), m(g.M), m(g.N)]} color={GA} o={0.45 * ease(f, l(2, 0.1), 14)} />
        <Shade pts={[m(g.M), m(g.O), m(g.N)]} color={C.red} o={0.6 * flash} />
        <Tri g={g} />
        <Seg a={m(g.M)} b={m(g.N)} color={C.ink} w={7} dash="14 10" prog={ease(f, l(0, 0.4), 20)} />
        <Dot p={m(g.M)} color={CREASE} o={ease(f, l(0, 0.3), 8)} />
        <Dot p={m(g.N)} color={CREASE} o={ease(f, l(0, 0.3), 8)} />
        <Lbl p={[m(g.M)[0] - 40, m(g.M)[1] - 6]} text="M" o={ease(f, l(0, 0.3), 8)} />
        <Lbl p={[m(g.N)[0] + 42, m(g.N)[1] - 6]} text="N" o={ease(f, l(0, 0.3), 8)} />
        <Lbl p={[m([4.75, 6])[0], m([4.75, 6])[1] + 36]} text="7" color={C.red} o={ease(f, l(1, 0.5), 10)} />
        <Seg a={m([5, 6])} b={m([5, 12])} color={C.ink} w={5} dash="10 10" o={ease(f, l(2, 0.15), 10)} />
        <Lbl p={[m([5, 9])[0] + 30, m([5, 9])[1]]} text="6" color={C.red} o={ease(f, l(2, 0.15), 10)} />
        <Dot p={m(g.O)} color={C.ink} r={11} o={ease(f, l(4, 0.05), 8)} />
        <Lbl p={[m(g.O)[0] + 12, m(g.O)[1] + 46]} text="O" o={ease(f, l(4, 0.05), 8)} />
        <Lbl p={[m(g.O)[0] + 50, m(g.O)[1] - 46]} text="?" color={C.red} size={64} o={flash} />
      </Stage>
      <Rw y={130} start={l(0, 0.3)} tex={T`M,N\text{ at height }6`} />
      <Rw y={240} start={l(1, 0.3)} tex={T`MN=\dfrac{14}{2}=7`} />
      <Rw y={370} start={l(2, 0.3)} tex={T`[AMN]=\dfrac12\cdot7\cdot6=21`} color={C.ink} />
      <Rw y={510} start={l(3, 0.2)} tex={T`\dfrac{21}{84}=\dfrac14`} size={60} />
      <Note from={l(4, 0.1)} y={700} size={48} color={C.red}>
        The sliver M O N: its height is the question.
      </Note>
    </>
  );
};

const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { m } = g;
  const F5: Pt = [5, g.O[1]];
  return (
    <>
      <Stage>
        <Tri g={g} />
        <Seg a={m(g.E)} b={m([7, 28 / 3])} color={CREASE} w={7} dash="14 10" prog={ease(f, l(0, 0.35), 25)} />
        <Lbl p={[720, 300]} text="B C crease" color={CREASE} size={48} o={ease(f, l(0, 0.6), 10)} />
        <Dot p={m(g.E)} color={C.ink} o={ease(f, l(0, 0.3), 8)} />
        <Lbl p={[m(g.E)[0] + 6, m(g.E)[1] + 40]} text="7" o={ease(f, l(0, 0.5), 10) * (1 - ease(f, l(2, 0), 6))} />
        <Dot p={m(g.O)} color={C.ink} r={11} o={ease(f, l(0, 0.5), 8)} />
        <Lbl p={[m(g.O)[0] + 12, m(g.O)[1] + 46]} text="O" o={ease(f, l(0, 0.5), 8)} />
        <Lbl p={[m(g.E)[0] + 40, (m(g.E)[1] + m(g.O)[1]) / 2]} text="y" color={GB} o={ease(f, l(0, 0.6), 10)} />
        {/* OB and its legs 7, y */}
        <Seg a={m(g.O)} b={m(g.B)} color={GB} w={8} prog={ease(f, l(1, 0.1), 20)} />
        <Lbl p={[(m(g.B)[0] + m(g.E)[0]) / 2 - 30, (m(g.B)[1] + m(g.O)[1]) / 2 - 22]} text="OB" color={GB} size={48} o={ease(f, l(1, 0.4), 10)} />
        {/* OA and its legs 2, 12 − y */}
        <Seg a={m(g.O)} b={m(g.A)} color={GA} w={8} prog={ease(f, l(1, 0.5), 20)} />
        <Seg a={m(g.O)} b={m(F5)} color={C.ink} w={5} dash="10 10" o={ease(f, l(2, 0.35), 10)} />
        <Seg a={m(F5)} b={m(g.A)} color={C.ink} w={5} dash="10 10" o={ease(f, l(2, 0.35), 10)} />
        <Lbl p={[(m(F5)[0] + m(g.O)[0]) / 2, m(F5)[1] - 34]} text="2" o={ease(f, l(2, 0.45), 10)} />
        <Lbl p={[m(F5)[0] - 155, (m(F5)[1] + m(g.A)[1]) / 2]} text="12−y" size={48} o={ease(f, l(2, 0.55), 10)} />
        <Lbl p={[(m(g.B)[0] + m(g.E)[0]) / 2 - 20, m(g.B)[1] + 44]} text="7" o={ease(f, l(2, 0.1), 10)} />
      </Stage>
      <Rw y={70} start={l(0, 0.4)} tex={T`O=(7,\,y)`} />
      <Rw y={150} start={l(2, 0.05)} tex={T`OB^2=7^2+y^2`} color={GB} />
      <Rw y={230} start={l(2, 0.5)} tex={T`OA^2=2^2+(12-y)^2`} color={GA} />
      <Rw y={310} start={l(3, 0.05)} tex={T`(12-y)^2=144-24y+y^2`} size={46} />
      <Rw y={395} start={l(3, 0.45)} tex={T`49+y^2=148-24y+y^2`} />
      <Rw y={395} start={l(4, 0.05)} tex={T`49+\cancel{y^2}=148-24y+\cancel{y^2}`} color={C.red} />
      <Rw y={480} start={l(4, 0.3)} tex={T`24y=99`} />
      <Rw y={560} start={l(4, 0.6)} tex={T`y=\dfrac{33}{8}`} size={64} color={C.green} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { m } = g;
  const reveal = l(3, 0.45);
  const endChime = Math.max(reveal, l(3, 0.97) - 20);
  const glow = ease(f, reveal, 14);
  return (
    <>
      <Stage>
        <Shade pts={[m(g.A), m(g.M), m(g.N)]} color={GA} o={0.45} />
        <Shade pts={[m(g.M), m(g.O), m(g.N)]} color={C.red} o={0.45 * ease(f, 4, 12) * (1 - 0.5 * ease(f, l(1, 0), 12))} />
        <Tri g={g} />
        <Seg a={m(g.M)} b={m(g.N)} color={C.ink} w={6} dash="14 10" />
        <Dot p={m(g.O)} color={C.ink} r={11} />
        <Lbl p={[m(g.O)[0] + 12, m(g.O)[1] + 46]} text="O" />
        <Seg a={m([8.4, 4.125])} b={m([8.4, 6])} color={C.ink} w={5} o={ease(f, l(0, 0.2), 10)} />
        <Lbl p={[m([8.4, 5])[0] + 80, m([8.4, 5])[1]]} text="15/8" color={C.red} size={48} o={ease(f, l(0, 0.4), 10)} />
      </Stage>
      <Rw y={90} start={l(0, 0.2)} tex={T`6-\dfrac{33}{8}=\dfrac{15}{8}`} />
      <Rw y={225} start={l(1, 0.2)} tex={T`[MON]=\dfrac12\cdot7\cdot\dfrac{15}{8}=\dfrac{105}{16}`} size={50} />
      <Rw y={350} start={l(2, 0.15)} tex={T`\dfrac{21}{84}=\dfrac{16}{64}`} />
      <Rw y={350} x={PX + 440} start={l(2, 0.45)} tex={T`\dfrac{105/16}{84}=\dfrac{5}{64}`} size={48} />
      <Rw y={490} start={l(3, 0.05)} tex={T`\dfrac{16}{64}+\dfrac{5}{64}=`} size={56} />
      {glow > 0 && (
        <div style={{ position: 'absolute', left: PX + 380, top: 490, opacity: glow, transform: `scale(${0.7 + 0.3 * glow})`, transformOrigin: 'left center' }}>
          <Tex tex={T`\dfrac{21}{64}`} size={72} color={C.green} />
        </div>
      )}
      <Sequence from={endChime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {glow > 0 && <Chip i={1} x={PX} y={670} w={280} start={reveal} glow={glow} />}
      <Rw y={685} x={PX + 330} start={l(3, 0.7)} tex={T`\dfrac13=\dfrac{21.33\ldots}{64}`} size={50} color={C.muted} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { m } = g;
  const hl = (a: number, b: number) => pulse(f, a, b);
  const oab = [m(g.O), m(g.A), m(g.B)];
  const obc = [m(g.O), m(g.B), m(g.C)];
  const oca = [m(g.O), m(g.C), m(g.A)];
  const tint = ease(f, l(1, 0.1), 16);
  const fadeAll = ease(f, l(9, 0.1), 14);
  return (
    <>
      <Stage>
        <Shade pts={oab} color={GB} o={0.12 * tint + 0.18 * hl(l(2, 0), l(3, 0))} />
        <Shade pts={obc} color={GC} o={0.16 * tint + 0.3 * hl(l(6, 0.1), l(7, 0))} />
        <Shade pts={oca} color={CREASE} o={0.12 * tint + 0.18 * hl(l(4, 0), l(5, 0))} />
        <Shade pts={[m(g.O), m(g.A), m(g.M)]} color={GA} o={0.5 * ease(f, l(3, 0.15), 14)} />
        <Shade pts={[m(g.O), m(g.A), m(g.N)]} color={GA} o={0.5 * ease(f, l(4, 0.15), 14)} />
        <Shade pts={[m(g.A), m(g.M), m(g.O), m(g.N)]} color={GA} o={0.35 * ease(f, l(5, 0.2), 14)} />
        <Tri g={g} />
        <Seg a={m(g.O)} b={m(g.A)} color={GA} w={6} prog={ease(f, l(0, 0.4), 16)} />
        <Seg a={m(g.O)} b={m(g.B)} color={GB} w={6} prog={ease(f, l(0, 0.5), 16)} />
        <Seg a={m(g.O)} b={m(g.C)} color={GC} w={6} prog={ease(f, l(0, 0.6), 16)} />
        <Dot p={m(g.O)} color={C.ink} r={11} />
        <Lbl p={[m(g.O)[0] + 4, m(g.O)[1] + 40]} text="O" size={48} />
        {/* triangle labels */}
        <Lbl p={[415, 350]} text="OAB" size={48} color={GB} o={ease(f, l(1, 0.3), 10)} />
        <Lbl p={[440, 722]} text="OBC" size={48} color={C.amber} o={ease(f, l(1, 0.5), 10)} />
        <Lbl p={[547, 400]} text="OCA" size={48} color={C.blue} o={ease(f, l(1, 0.7), 10)} />
        {/* equal bases AM = MB and the shared height O→M */}
        <Seg a={m(g.O)} b={m(g.M)} color={C.ink} w={5} dash="10 10" o={ease(f, l(2, 0.2), 10)} />
        <Dot p={m(g.M)} color={CREASE} o={ease(f, l(2, 0.1), 8)} />
        <Lbl p={[m(g.M)[0] - 36, m(g.M)[1] - 6]} text="M" size={48} o={ease(f, l(2, 0.1), 8)} />
        <Ticks p={m(g.A)} q={m(g.M)} n={1} color={C.ink} o={ease(f, l(2, 0.3), 8)} />
        <Ticks p={m(g.M)} q={m(g.B)} n={1} color={C.ink} o={ease(f, l(2, 0.3), 8)} />
        <RightMark at={m(g.M)} toward={m(g.A)} along={m(g.O)} o={ease(f, l(2, 0.4), 8)} s={20} />
        <Dot p={m(g.N)} color={CREASE} o={ease(f, l(4, 0.1), 8)} />
        <Lbl p={[m(g.N)[0] + 38, m(g.N)[1] - 8]} text="N" size={48} o={ease(f, l(4, 0.1), 8)} />
        <Seg a={m(g.O)} b={m(g.N)} color={C.ink} w={5} dash="10 10" o={ease(f, l(4, 0.15), 10)} />
        <Seg a={m(g.O)} b={m(g.E)} color={C.ink} w={5} dash="10 10" o={ease(f, l(6, 0.2), 10)} />
        <Lbl p={[m(g.E)[0] + 62, (m(g.E)[1] + m(g.O)[1]) / 2]} text="33/8" size={48} o={ease(f, l(6, 0.5), 10)} />
      </Stage>
      <Rw y={90} start={l(3, 0.3)} tex={T`[OAM]=\dfrac12[OAB]`} size={48} end={l(6, 0.1)} />
      <Rw y={215} start={l(4, 0.3)} tex={T`[OAN]=\dfrac12[OAC]`} size={48} end={l(6, 0.1)} />
      <Rw y={340} y2={90} move={l(6, 0.1)} start={l(5, 0.3)} tex={T`\text{region}=\dfrac12\big(84-[OBC]\big)`} size={48} end={l(9, 0)} />
      <Rw y={210} start={l(6, 0.5)} tex={T`[OBC]=\dfrac12\cdot14\cdot\dfrac{33}{8}=\dfrac{231}{8}`} size={48} end={l(9, 0)} />
      <Rw y={345} start={l(7, 0.1)} tex={T`84-\dfrac{231}{8}=\dfrac{441}{8}`} size={48} end={l(9, 0)} />
      <Rw y={480} start={l(7, 0.55)} tex={T`\dfrac12\cdot\dfrac{441}{8}=\dfrac{441}{16}`} size={48} end={l(9, 0)} />
      <Rw y={615} start={l(8, 0.3)} tex={T`\dfrac{441/16}{84}=\dfrac{21}{64}`} size={48} end={l(9, 0)} />
      <div style={{ opacity: fadeAll }}>
        <Box x={PX} y={330} w={860} start={l(9, 0.2)} color={C.primary}>
          Pick it when you know <span style={{ color: C.violet }}>O's height</span> above one side.
        </Box>
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { m } = g;
  const bReg = [m(g.B), m(g.E), m(g.O), m(g.M)];
  const cReg = [m(g.C), m(g.N), m(g.O), m(g.E)];
  const aReg = [m(g.A), m(g.M), m(g.O), m(g.N)];
  const s0 = 1 - ease(f, l(1, 0), 12);
  const s1 = ease(f, l(1, 0.15), 14) * (1 - ease(f, l(2, 0), 10));
  return (
    <>
      <Stage>
        <Shade pts={[m(g.A), m(g.M), m(g.N)]} color={GA} o={0.45 * s0} />
        <Shade pts={[m(g.M), m(g.O), m(g.N)]} color={C.red} o={0.3 * ease(f, l(0, 0.4), 10) * s0} />
        <Shade pts={aReg} color={GA} o={0.4 * ease(f, l(1, 0.15), 14)} />
        <Shade pts={bReg} color={GB} o={0.4 * ease(f, l(1, 0.3), 14)} />
        <Shade pts={cReg} color={GC} o={0.4 * ease(f, l(1, 0.45), 14)} />
        <Tri g={g} />
        <Seg a={m(g.M)} b={m(g.N)} color={C.red} w={7} dash="14 10" o={ease(f, l(0, 0.4), 10) * s0} />
        <Seg a={m(g.M)} b={m(g.O)} color={C.ink} w={4} o={ease(f, l(1, 0.15), 10)} />
        <Seg a={m(g.N)} b={m(g.O)} color={C.ink} w={4} o={ease(f, l(1, 0.15), 10)} />
        <Seg a={m(g.E)} b={m(g.O)} color={C.ink} w={4} o={ease(f, l(1, 0.15), 10)} />
        <Lbl p={m([6.9, 8.1])} text="A" color={GA} o={ease(f, l(1, 0.4), 10) * s1} />
        <Lbl p={m([3.2, 1.8])} text="B" color={GB} o={ease(f, l(1, 0.4), 10) * s1} />
        <Lbl p={m([10.6, 2.4])} text="C" color={GC} o={ease(f, l(1, 0.4), 10) * s1} />
      </Stage>
      <Chip i={0} x={PX} y={100} start={4} strike={ease(f, l(0, 0.5), 12)} />
      <Note from={l(0, 0.3)} to={l(1, 0)} y={270} size={50}>
        Only triangle A M N: the sliver is missing.
      </Note>
      <Chip i={2} x={PX} y={100} start={l(1, 0) + 4} strike={ease(f, l(1, 0.5), 12)} />
      <div style={{ opacity: ease(f, l(1, 0), 4) * (1 - ease(f, l(2, 0), 10)) }}>
        <Rw y={255} start={l(1, 0.2)} tex={T`\text{equal shares}:\ 28,\ 28,\ 28`} size={48} color={C.muted} />
        <Rw y={345} start={l(1, 0.5)} tex={T`A\approx27.6\quad B\approx30.3\quad C\approx26.2`} size={48} />
        <Note from={l(1, 0.6)} y={490} size={48} color={GB}>
          B's region is the biggest.
        </Note>
      </div>
      <div style={{ opacity: ease(f, l(2, 0), 10) }}>
        <Chip i={3} x={PX} y={100} start={l(2, 0)} />
        <Chip i={4} x={PX + 310} y={100} start={l(2, 0.15)} />
        <Rw y={265} start={l(2, 0.45)} tex={T`\dfrac{7}{20}\cdot84=29.4`} size={50} />
        <Rw y={420} start={l(2, 0.65)} tex={T`\dfrac{25}{64}\cdot84\approx32.8`} size={50} />
      </div>
      <div style={{ opacity: ease(f, l(3, 0), 10) }}>
        <Rw y={570} start={l(3, 0.1)} tex={T`\text{D, E need }>29`} size={52} color={C.red} />
        <Rw y={690} start={l(3, 0.5)} tex={T`[AMON]=\dfrac{441}{16}\approx27.6<28`} size={52} color={GA} />
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Tri g={V} sides={['13', '21', '20']} sideO={ease(f, at(scene, 0, 0.5), 12)} />
      </Stage>
      <Note from={at(scene, 0, 0.3)} y={140} size={52}>
        A new triangle: 13, 21, 20.
      </Note>
      <Note from={at(scene, 1, 0.1)} y={310} size={52}>
        Chance a random point is closer to <span style={{ color: GA }}>A</span> than to <span style={{ color: GB }}>B</span> and <span style={{ color: GC }}>C</span>?
      </Note>
    </>
  );
};
const Try2 = Pause('Your turn: closer to A than to B and C?', V, ['13', '21', '20']);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = V;
  const { m } = g;
  const F5: Pt = [5, g.O[1]];
  const reveal = l(5, 0.35);
  const endChime = Math.max(reveal, l(5, 0.97) - 20);
  const glow = ease(f, reveal, 14);
  return (
    <>
      <Stage>
        <Shade pts={[m(g.O), m(g.B), m(g.C)]} color={GC} o={0.4 * ease(f, l(3, 0.1), 14) * (1 - 0.5 * ease(f, l(5, 0), 12))} />
        <Tri g={g} lw={7} />
        <Seg a={m(g.A)} b={m(g.D)} color={C.red} w={6} dash="12 9" prog={ease(f, l(0, 0.1), 22)} />
        <Lbl p={[m(g.D)[0] - 34, (m(g.A)[1] + m(g.D)[1]) / 2]} text="12" color={C.red} o={ease(f, l(0, 0.2), 10)} />
        <Lbl p={[(m(g.B)[0] + m(g.D)[0]) / 2, m(g.B)[1] + 40]} text="5" o={ease(f, l(0, 0.35), 10) * (1 - ease(f, l(2, 0.1), 6))} />
        <Lbl p={[(m(g.C)[0] + m(g.D)[0]) / 2, m(g.B)[1] + 40]} text="16" o={ease(f, l(0, 0.5), 10) * (1 - ease(f, l(2, 0.1), 6))} />
        <Seg a={m(g.E)} b={m(g.O)} color={CREASE} w={6} dash="12 9" prog={ease(f, l(2, 0.15), 22)} />
        <Dot p={m(g.O)} color={C.ink} r={10} o={ease(f, l(2, 0.3), 8)} />
        <Lbl p={[m(g.O)[0] + 10, m(g.O)[1] - 36]} text="O" size={48} o={ease(f, l(2, 0.3), 8)} />
        <Lbl p={[m(g.E)[0], m(g.E)[1] + 40]} text="21/2" size={48} o={ease(f, l(2, 0.3), 8)} />
        <Seg a={m(g.O)} b={m(F5)} color={C.ink} w={4} dash="9 9" o={ease(f, l(2, 0.55), 10)} />
        <Lbl p={[(m(F5)[0] + m(g.O)[0]) / 2, m(F5)[1] + 34]} text="11/2" size={48} o={ease(f, l(2, 0.55), 10)} />
        <Lbl p={[m(g.E)[0] + 56, (m(g.E)[1] + m(g.O)[1]) / 2]} text="y" color={GB} o={ease(f, l(2, 0.4), 10)} />
      </Stage>
      <div style={{ opacity: 1 - ease(f, l(2, 0), 8) }}>
        <Box x={PX + 40} y={140} w={330} start={l(0, 0.3)} color={C.violet}>
          5 · 12 · 13
        </Box>
        <Box x={PX + 410} y={140} w={380} start={l(0, 0.55)} color={C.violet}>
          16 · 12 · 20
        </Box>
      </div>
      <Rw y={300} y2={90} move={l(2, 0)} start={l(1, 0.3)} tex={T`\text{area}=\dfrac{21\cdot12}{2}=126`} x={PX + 40} />
      <Rw y={225} start={l(2, 0.3)} tex={T`OB^2=\left(\tfrac{21}{2}\right)^2+y^2`} size={48} x={PX + 40} color={GB} end={l(3, 0)} />
      <Rw y={320} start={l(2, 0.55)} tex={T`OA^2=\left(\tfrac{11}{2}\right)^2+(12-y)^2`} size={48} x={PX + 40} color={GA} end={l(3, 0)} />
      <Rw y={410} start={l(2, 0.7)} tex={T`\dfrac{441}{4}-\dfrac{121}{4}=80`} size={48} x={PX + 40} end={l(3, 0)} />
      <Rw y={560} y2={225} move={l(3, 0)} start={l(2, 0.85)} tex={T`80=144-24y\ \Rightarrow\ y=\dfrac83`} size={52} x={PX + 40} />
      <Rw y={360} start={l(3, 0.3)} tex={T`[OBC]=\dfrac{21\cdot\frac83}{2}=28`} size={52} x={PX + 40} color={C.amber} />
      <Rw y={505} start={l(4, 0.3)} tex={T`\dfrac{126-28}{2}=49`} size={52} x={PX + 40} />
      {glow > 0 && (
        <div style={{ position: 'absolute', left: PX + 100, top: 650, opacity: glow, transform: `scale(${0.7 + 0.3 * glow})`, transformOrigin: 'left center' }}>
          <Tex tex={T`\dfrac{49}{126}=\dfrac{7}{18}`} size={62} color={C.green} />
        </div>
      )}
      <Sequence from={endChime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = mk([0, 0], [14, 0], [5, 12], 190, 780, 36);
  const { m } = g;
  return (
    <>
      <Stage>
        <Shade pts={[m(g.A), m(g.M), m(g.O), m(g.N)]} color={GA} o={0.55 * ease(f, 8, 16)} />
        <Tri g={g} lw={6} />
        <Seg a={m(g.M)} b={m(g.P1)} color={CREASE} w={6} />
        <Seg a={m(g.N)} b={m(g.Q1)} color={CREASE} w={6} />
        <Dot p={m(g.O)} color={C.ink} r={9} />
        <Lbl p={[m(g.O)[0] + 8, m(g.O)[1] + 36]} text="O" size={48} />
      </Stage>
      <Box x={PX - 60} y={150} w={940} start={l(0, 0.3)} color={C.primary}>
        Fold the creases: they meet at <b>O</b>.
      </Box>
      <Box x={PX - 60} y={340} w={940} start={l(0, 0.6)} color={C.violet}>
        <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\text{A's region}=\dfrac12\big(\text{triangle}-[OBC]\big)`} size={48} /></span>
      </Box>
      <SignOff start={l(1, 0.1)} text="Try the variant again!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  region: Region,
  'sol1-grid': Grid1,
  'sol1-midline': Midline,
  'sol1-height': Height,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 13-14-15 triangle filled with nearest-corner dots; no answer, no bisectors.
export const Thumb: React.FC = () => {
  const k = 42;
  const tm = (p: Pt): Pt => [34 + p[0] * k, 580 - p[1] * k];
  const tri = [tm([0, 0]), tm([14, 0]), tm([5, 12])];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['More than', <span key="x" style={{ color: C.red }}>1/3?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        {DOTS.map((d, i) => {
          const p = tm(d.p);
          return <circle key={i} cx={p[0]} cy={p[1]} r={5.2} fill={DCOL[d.c]} />;
        })}
        <polygon points={tri.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <Lbl p={[tm([5, 12])[0] + 44, tm([5, 12])[1] - 4]} text="A" color={GA} size={56} />
        <Lbl p={[tm([0, 0])[0] - 8, tm([0, 0])[1] + 34]} text="B" color={GB} size={56} />
        <Lbl p={[tm([14, 0])[0] - 6, tm([14, 0])[1] + 34]} text="C" color={GC} size={56} />
        <Lbl p={away(tri[0], tri[2], tm([6, 4]), 34)} text="13" size={48} />
        <Lbl p={[tm([7, 0])[0], tm([7, 0])[1] + 34]} text="14" size={48} />
        <Lbl p={away(tri[1], tri[2], tm([6, 4]), 34)} text="15" size={48} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
