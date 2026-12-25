import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-two-centers-level';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
type Geo = { A: Pt; B: Pt; C: Pt; G: Pt; I: Pt; r: number };
type Map = (p: Pt) => Pt;
const mk = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const kOf = (m: Map) => m([1, 0])[0] - m([0, 0])[0];

/** AB = c, BC = a, CA = b, B at the origin, C on the x axis; centroid and incenter by formula. */
const geo = (c: number, a: number, b: number): Geo => {
  const x = (c * c + a * a - b * b) / (2 * a);
  const A: Pt = [x, Math.sqrt(c * c - x * x)];
  const B: Pt = [0, 0];
  const Cc: Pt = [a, 0];
  const s = a + b + c;
  const I: Pt = [(a * A[0] + b * B[0] + c * Cc[0]) / s, (a * A[1]) / s];
  return { A, B, C: Cc, G: [(A[0] + a) / 3, A[1] / 3], I, r: I[1] };
};
const MAIN = geo(10, 13, 16);
const SKETCH: Geo = { A: [-2, 7.746], B: [0, 0], C: [12, 0], G: [10 / 3, 2.582], I: [2, 2.582], r: 2.582 }; // not to scale
const TRUE: Geo = { A: [0, 9], B: [0, 0], C: [12, 0], G: [4, 3], I: [3, 3], r: 3 };

const M0 = mk(170, 740, 56);
const M1 = mk(230, 740, 50); // variant sketch
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const cen3 = (p: Pt, q: Pt, r: Pt): Pt => [(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3];
const foot = (P: Pt, U: Pt, V: Pt): Pt => {
  const dx = V[0] - U[0];
  const dy = V[1] - U[1];
  const t = ((P[0] - U[0]) * dx + (P[1] - U[1]) * dy) / (dx * dx + dy * dy);
  return [U[0] + t * dx, U[1] + t * dy];
};
/** Where the horizontal line at height y meets AB and AC. */
const levelEnds = (g: Geo, y: number): [Pt, Pt] => {
  const t = y / g.A[1];
  return [[g.A[0] * t, y], [g.C[0] + (g.A[0] - g.C[0]) * t, y]];
};

const VIO = C.violet;
const AMB = C.amber;
const GRN = C.primary;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

/** A segment that draws itself from a to b as p goes 0 to 1. */
const Draw: React.FC<{ a: Pt; b: Pt; p: number; color: string; w?: number; o?: number }> = ({ a, b, p, color, w = 8, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <Seg a={a} b={lerp(a, b, p)} color={color} w={w} o={o} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 50, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 8, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;

const Fill: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={o} stroke="none" />;

const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const [mx, my] = mid(p, q);
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const [mx, my] = mid(p, q);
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

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 18 }) => {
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

/** Parallel chevrons (>>) at p, pointing along +x. */
const Chev: React.FC<{ p: Pt; o: number }> = ({ p, o }) =>
  o <= 0 ? null : (
    <g opacity={o} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
      {[0, 16].map((d) => (
        <path key={d} d={`M ${p[0] + d - 10} ${p[1] - 14} L ${p[0] + d + 4} ${p[1]} L ${p[0] + d - 10} ${p[1] + 14}`} />
      ))}
    </g>
  );

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o: number; w?: number }> = ({ a, b, color, o, w = 6 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (s: number) => `${b[0] - 20 * Math.cos(ang + s)} ${b[1] - 20 * Math.sin(ang + s)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${h(0.5)} L ${b[0]} ${b[1]} L ${h(-0.5)}`} />
    </g>
  );
};

/** Text without the background halo (for white text on coloured blocks). */
const Tx: React.FC<{ x: number; y: number; t: string; color?: string; size?: number }> = ({ x, y, t, color = '#fff', size = 44 }) => (
  <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{t}</text>
);

type Spec = { t: string; o?: number; c?: string; glow?: number };

/** The triangle, optional incircle, vertex letters. `fade` dims everything for scenes that spotlight a part. */
const Main: React.FC<{ g: Geo; m: Map; tri?: number; circ?: number; letters?: number; children?: React.ReactNode }> = ({ g, m, tri = 1, circ = 0, letters = 1, children }) => {
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(m) as Pt[];
  const k = kOf(m);
  return (
    <>
      <Poly pts={[A, B, Cc]} color={C.ink} width={7} fill={C.card} fillOpacity={1} progress={tri} />
      {circ > 0 && <circle cx={I[0]} cy={I[1]} r={g.r * k} fill={AMB} fillOpacity={0.1 * circ} stroke={AMB} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${I[0]} ${I[1]})`} />}
      {children}
      <Lbl p={[A[0], A[1] - 42]} text="A" o={letters} />
      <Lbl p={[B[0] - 42, B[1] + 4]} text="B" o={letters} />
      <Lbl p={[Cc[0] + 42, Cc[1] + 4]} text="C" o={letters} />
    </>
  );
};

/** Side-length labels outside AB and CA, and BC's on a bracket below the letters. */
const Sides: React.FC<{ g: Geo; m: Map; ab?: Spec; ac?: Spec; bc?: Spec }> = ({ g, m, ab, ac, bc }) => {
  const [A, B, Cc] = [g.A, g.B, g.C].map(m) as Pt[];
  const cen = cen3(A, B, Cc);
  const item = (s: Spec | undefined, p: Pt, q: Pt, pos: Pt) =>
    s && (s.o ?? 1) > 0 ? (
      <>
        <Seg a={p} b={q} color={GRN} w={16} o={(s.glow ?? 0) * 0.75} />
        <Lbl p={pos} text={s.t} color={s.c ?? C.ink} size={s.glow ? 58 : 52} o={s.o ?? 1} />
      </>
    ) : null;
  const y = B[1] + 52;
  return (
    <>
      {item(ab, A, B, away(A, B, cen, 46))}
      {item(ac, A, Cc, away(A, Cc, cen, 46))}
      {bc && (bc.o ?? 1) > 0 && (
        <>
          <g opacity={bc.o ?? 1} stroke={C.muted} strokeWidth={4} strokeLinecap="round">
            <line x1={B[0]} y1={y} x2={Cc[0]} y2={y} />
            <line x1={B[0]} y1={y - 10} x2={B[0]} y2={y + 10} />
            <line x1={Cc[0]} y1={y - 10} x2={Cc[0]} y2={y + 10} />
          </g>
          <Seg a={B} b={Cc} color={GRN} w={16} o={(bc.glow ?? 0) * 0.75} />
          <Lbl p={[(B[0] + Cc[0]) / 2, y + 30]} text={bc.t} color={bc.c ?? C.ink} size={bc.glow ? 58 : 52} o={bc.o ?? 1} />
        </>
      )}
    </>
  );
};

/** Dashed level line across the triangle at the height of G and I. */
const Level: React.FC<{ g: Geo; m: Map; o: number }> = ({ g, m, o }) => {
  const [p, q] = levelEnds(g, g.G[1]).map(m) as Pt[];
  return <Seg a={p} b={q} color={C.ink} w={5} o={o} dash="16 11" />;
};

const Centers: React.FC<{ g: Geo; m: Map; o?: number; io?: number; gl?: number; il?: number }> = ({ g, m, o = 1, io = o, gl = 0, il = 0 }) => {
  const G = m(g.G);
  const I = m(g.I);
  return (
    <>
      {gl > 0 && <circle cx={G[0]} cy={G[1]} r={8 + 22 * gl} fill="none" stroke={VIO} strokeWidth={6} opacity={1 - gl * 0.4} />}
      {il > 0 && <circle cx={I[0]} cy={I[1]} r={8 + 22 * il} fill="none" stroke={AMB} strokeWidth={6} opacity={1 - il * 0.4} />}
      <Dot p={G} color={VIO} o={o} />
      <Dot p={I} color={AMB} o={io} />
      <Lbl p={[G[0] + 28, G[1] - 32]} text="G" color={VIO} o={o} />
      <Lbl p={[I[0] - 28, I[1] - 32]} text="I" color={AMB} o={io} />
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 980, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ y: number; start: number; out?: number; color?: string; size?: number; x?: number; w?: number; children: React.ReactNode }> = ({ y, start, out, color = C.ink, size = 48, x = 980, w = 880, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: o }}>
      {children}
    </Text>
  );
};

type ChipState = { label: string; start: number; wrong?: number; right?: number };
const Chips: React.FC<{ x: number; y: number; items: ChipState[] }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '12px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c.label}
          </div>
        );
      })}
    </div>
  );
};
const CH = ['6', '8', '10', '13', '26'];
const chips = (start: (i: number) => number): ChipState[] => CH.map((label, i) => ({ label, start: start(i) }));

/** Bar of three blocks 10 | 16 | x on the panel, 14 px per unit. `wavy`: x block's right edge is wavy (length unknown). */
const Bar: React.FC<{ x: number; y: number; o: number; wavy?: boolean; xLabel: string; tags?: number }> = ({ x, y, o, wavy, xLabel, tags = 0 }) => {
  if (o <= 0) return null;
  const u = 14;
  const h = 78;
  const w10 = 10 * u;
  const w16 = 16 * u;
  const wx = 13 * u;
  const x0 = x + w10 + w16;
  const wave = `M ${x0} 0 L ${x0 + wx - 14} 0 Q ${x0 + wx + 8} ${h * 0.25} ${x0 + wx - 14} ${h * 0.5} Q ${x0 + wx - 36} ${h * 0.75} ${x0 + wx - 14} ${h} L ${x0} ${h} Z`;
  return (
    <g opacity={o} transform={`translate(0 ${y})`}>
      <rect x={x} y={0} width={w10} height={h} rx={10} fill={AMB} fillOpacity={0.85} />
      <rect x={x + w10} y={0} width={w16} height={h} rx={10} fill={AMB} fillOpacity={0.55} />
      {wavy ? <path d={wave} fill={GRN} /> : <rect x={x0} y={0} width={wx} height={h} rx={10} fill={GRN} />}
      <Tx x={x + w10 / 2} y={h / 2 + 2} t="10" size={48} />
      <Tx x={x + w10 + w16 / 2} y={h / 2 + 2} t="16" size={48} />
      <Tx x={x0 + wx / 2 - 6} y={h / 2 + 2} t={xLabel} size={48} />
      {tags > 0 && (
        <g opacity={tags}>
          <path d={`M ${x} -14 L ${x + w10 + w16} -14`} stroke={AMB} strokeWidth={6} strokeLinecap="round" />
          <path d={`M ${x0} -14 L ${x0 + wx} -14`} stroke={GRN} strokeWidth={6} strokeLinecap="round" />
          <Lbl p={[x + (w10 + w16) / 2, -50]} text="2/3" color={AMB} size={50} />
          <Lbl p={[x0 + wx / 2, -50]} text="1/3" color={GRN} size={50} />
        </g>
      )}
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [G, I] = [M0(g.G), M0(g.I)];
  const pg = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.66));
  const pi = pulse(f, at(scene, 0, 0.8), at(scene, 0, 0.96));
  const q = ease(f, at(scene, 1, 0.05), 14);
  const l0 = 1 - ease(f, at(scene, 1, 0.0), 10);
  return (
    <>
      <Stage>
        <Main g={g} m={M0} circ={1}>
          <Centers g={g} m={M0} gl={pg} il={pi} />
          <Arrow a={[G[0] + 74, G[1] + 14]} b={[G[0] + 74, G[1] - 56]} color={VIO} o={q} />
          <Lbl p={[G[0] + 74, G[1] - 92]} text="?" color={VIO} size={64} o={q} />
          <Arrow a={[I[0] - 74, I[1] + 14]} b={[I[0] - 74, I[1] - 56]} color={AMB} o={q} />
          <Lbl p={[I[0] - 74, I[1] - 92]} text="?" color={AMB} size={64} o={q} />
        </Main>
      </Stage>
      <div style={{ position: 'absolute', left: 1040, top: 330, display: 'flex', gap: 40, opacity: l0 * ease(f, 6, 14) }}>
        <Pill x={0} y={0} color={VIO} style={{ position: 'relative', fontSize: 80, padding: '14px 56px' }}>G</Pill>
        <Pill x={0} y={0} color={AMB} style={{ position: 'relative', fontSize: 80, padding: '14px 56px' }}>I</Pill>
      </div>
      <Text x={1000} y={300} w={860} size={84} weight={900} style={fadeUp(f, at(scene, 1, 0.02))}>
        Which one sits <span style={{ color: C.red }}>higher</span>?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const bc = pulse(f, at(scene, 2, 0.6), at(scene, 2, 0.98));
  const o10 = ease(f, at(scene, 1, 0.55), 10);
  const o16 = ease(f, at(scene, 1, 0.85), 10);
  return (
    <>
      <Stage>
        <Main g={g} m={M0} circ={1}>
          <Centers g={g} m={M0} />
          <Sides g={g} m={M0} ab={{ t: '10', o: o10, c: C.blue }} ac={{ t: '16', o: o16, c: C.blue }} bc={bc > 0 || f > at(scene, 2, 0.6) ? { t: '?', c: C.red, glow: Math.max(bc, f > at(scene, 2, 0.98) ? 0.001 : 0) } : undefined} />
        </Main>
      </Stage>
      <div style={{ position: 'absolute', left: 980, top: 130, width: 880, background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.4)) }}>
        In triangle <Tex tex="ABC" size={48} />, <Tex tex="AB = 10" size={48} /> and <Tex tex="AC = 16" size={48} />. The segment joining its <Mark on={at(scene, 2, 0.5)}>centroid</Mark> and its <Mark on={at(scene, 2, 0.72)}>incenter</Mark> is parallel to <Tex tex="BC" size={48} />. What is <Tex tex="BC" size={48} />?
      </div>
      <Chips x={980} y={560} items={chips((i) => at(scene, 3, [0.1, 0.28, 0.42, 0.58, 0.8][i]))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [A, B, Cc] = [g.A, g.B, g.C].map(M0) as Pt[];
  const Mm = M0([6.5, 0]);
  const Nn = M0(mid(g.A, g.C));
  const med = ease(f, at(scene, 0, 0.55), 22);
  const med2 = ease(f, at(scene, 1, 0.1), 22);
  const medOut = 1 - ease(f, at(scene, 2, 0.0), 12);
  const circ = ease(f, at(scene, 2, 0.1), 30);
  const tp = [foot(g.I, g.B, g.C), foot(g.I, g.A, g.B), foot(g.I, g.A, g.C)].map(M0);
  const tpPulse = pulse(f, at(scene, 2, 0.35), at(scene, 2, 0.6));
  const il = pulse(f, at(scene, 2, 0.6), at(scene, 2, 0.95));
  const lv = ease(f, at(scene, 3, 0.05), 20);
  const arr = ease(f, at(scene, 3, 0.3), 16);
  const G = M0(g.G);
  const I = M0(g.I);
  const [lp, lq] = levelEnds(g, g.G[1]).map(M0) as Pt[];
  return (
    <>
      <Stage>
        <Main g={g} m={M0} circ={circ}>
          <g opacity={medOut}>
            <Draw a={A} b={Mm} p={med} color={VIO} w={7} />
            <Ticks p={B} q={Mm} n={1} color={VIO} o={med} />
            <Ticks p={Mm} q={Cc} n={1} color={VIO} o={med} />
            <Draw a={B} b={Nn} p={med2} color={VIO} w={4} />
            <Draw a={Cc} b={M0(mid(g.A, g.B))} p={med2} color={VIO} w={4} />
          </g>
          <Dot p={Mm} color={VIO} r={7} o={med * medOut} />
          <Lbl p={[Mm[0], Mm[1] + 38]} text="M" color={VIO} size={44} o={med * medOut} />
          {tp.map((t, i) => (
            <circle key={i} cx={t[0]} cy={t[1]} r={9 + 14 * tpPulse} fill={AMB} opacity={circ >= 1 ? 1 : 0} />
          ))}
          <Centers g={g} m={M0} o={ease(f, at(scene, 1, 0.5), 8)} io={ease(f, at(scene, 2, 0.55), 8)} il={il} />
          <Seg a={lp} b={lq} color={C.ink} w={5} o={lv} dash="16 11" />
          <Chev p={mid(lp, G)} o={lv} />
          <Chev p={[mid(B, Cc)[0] + 140, B[1]]} o={lv} />
          <Arrow a={[G[0], G[1] + 8]} b={[G[0], B[1] - 4]} color={VIO} o={arr} />
          <Arrow a={[I[0], I[1] + 8]} b={[I[0], B[1] - 4]} color={AMB} o={arr} />
        </Main>
      </Stage>
      <Note y={170} start={at(scene, 0, 0.1)}>
        <span style={{ color: VIO }}>Median</span>: corner to the middle of the opposite side
      </Note>
      <Note y={300} start={at(scene, 1, 0.5)} color={VIO}>Centroid G: where the medians cross</Note>
      <Note y={420} start={at(scene, 2, 0.6)} color={AMB}>Incenter I: center of the circle touching all 3 sides</Note>
      <div style={{ position: 'absolute', left: 620, top: 380, ...fadeUp(f, at(scene, 3, 0.4)) }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 44, fontWeight: 900 }}>same height</div>
      </div>
      <Note y={560} start={at(scene, 3, 0.55)} size={52} color={C.green}>Parallel to BC: G and I are level!</Note>
    </>
  );
};

const makePause = (g: Geo, m: Map, sides: { ab: Spec; ac: Spec; bc: Spec }, tag = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Main g={g} m={m}>
          <Sides g={g} m={m} {...sides} />
        </Main>
      </Stage>
      {tag && <Note x={640} y={360} w={420} size={44} color={C.muted} start={0}>not to scale</Note>}
      <Countdown scene={scene} seconds={5} x={1400} y={440} tick={TICK} />
      {!tag && <Chips x={980} y={730} items={chips(() => 0)} />}
      {tag && <Text x={980} y={730} w={880} size={50} weight={800} style={fadeUp(f, 4)}>AB = 9, BC = 12, AC = ?</Text>}
    </>
  );
};

const Sol1G: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [A, B, Cc, G] = [g.A, g.B, g.C, g.G].map(M0) as Pt[];
  const Mm = M0([6.5, 0]);
  const Nn = M0(mid(g.A, g.C));
  const sp = [ease(f, at(scene, 0, 0.45), 14), ease(f, at(scene, 0, 0.6), 14), ease(f, at(scene, 0, 0.75), 14)];
  const med = ease(f, at(scene, 1, 0.0), 20) * (1 - ease(f, at(scene, 3, 0.0), 10));
  const medB = ease(f, at(scene, 3, 0.05), 22);
  const f1 = [pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.28)), pulse(f, at(scene, 1, 0.28), at(scene, 1, 0.45)), pulse(f, at(scene, 1, 0.62), at(scene, 1, 0.8)), pulse(f, at(scene, 1, 0.8), at(scene, 1, 0.98))];
  const tint = 0.3;
  const gab = ease(f, at(scene, 2, 0.1), 12) * tint;
  const gac = ease(f, at(scene, 2, 0.1), 12) * tint * (1 - 0.75 * (ease(f, at(scene, 3, 0.0), 10) - ease(f, at(scene, 4, 0.0), 10)));
  const gbc = ease(f, at(scene, 3, 0.3), 12) * tint;
  const eq = ease(f, at(scene, 2, 0.2), 10) * (1 - ease(f, at(scene, 3, 0.0), 10));
  const gbcFlash = pulse(f, at(scene, 4, 0.35), at(scene, 4, 0.9));
  return (
    <>
      <Stage>
        <Main g={g} m={M0}>
          <Fill pts={[A, B, Mm]} color={GRN} o={f1[0] * 0.35} />
          <Fill pts={[A, Mm, Cc]} color={GRN} o={f1[1] * 0.35} />
          <Fill pts={[G, B, Mm]} color={C.blue} o={f1[2] * 0.45} />
          <Fill pts={[G, Mm, Cc]} color={C.blue} o={f1[3] * 0.45} />
          <Fill pts={[G, A, B]} color={VIO} o={gab} />
          <Fill pts={[G, A, Cc]} color={VIO} o={gac} />
          <Fill pts={[G, B, Cc]} color={VIO} o={Math.max(gbc, gbcFlash * 0.2)} />
          <Draw a={G} b={A} p={sp[0]} color={VIO} w={6} />
          <Draw a={G} b={B} p={sp[1]} color={VIO} w={6} />
          <Draw a={G} b={Cc} p={sp[2]} color={VIO} w={6} />
          <Draw a={A} b={Mm} p={med} color={VIO} w={5} />
          <Ticks p={B} q={Mm} n={1} color={VIO} o={med} />
          <Ticks p={Mm} q={Cc} n={1} color={VIO} o={med} />
          <Draw a={B} b={Nn} p={medB} color={VIO} w={5} />
          <Dot p={G} color={VIO} />
          <Lbl p={[G[0] + 30, G[1] - 30]} text="G" color={VIO} />
          <Dot p={Mm} color={VIO} r={7} o={med} />
          <Lbl p={[Mm[0], Mm[1] + 38]} text="M" color={VIO} size={44} o={med} />
          <Lbl p={mid(cen3(G, A, B), cen3(G, A, Cc))} text="=" color={VIO} size={64} o={eq} />
          <Lbl p={cen3(G, B, Cc)} text="1/3" color={VIO} size={54} o={ease(f, at(scene, 4, 0.35), 10)} />
        </Main>
      </Stage>
      <Note y={110} w={900} start={at(scene, 1, 0.02)}>BM = MC, same height: equal areas</Note>
      <Eq y={185} start={at(scene, 1, 0.1)} size={50} tex={'ABM = ACM = \\dfrac{1}{2} \\text{ of the whole}'} />
      <Eq y={300} start={at(scene, 1, 0.62)} size={50} tex={'GBM = GCM'} />
      <Eq y={380} start={at(scene, 2, 0.1)} size={50} tex={'GAB = ABM - GBM'} />
      <Eq y={460} start={at(scene, 2, 0.4)} size={50} tex={'GAC = ACM - GCM'} />
      <Eq y={540} start={at(scene, 2, 0.75)} size={50} tex={'GAB = GAC'} />
      <Eq y={620} start={at(scene, 3, 0.45)} size={52} tex={'GBC = GAB'} />
      <Eq y={692} start={at(scene, 4, 0.45)} size={56} color={C.green} tex={'GBC = \\dfrac{1}{3} \\text{ of the whole}'} />
    </>
  );
};

const Sol1I: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(M0) as Pt[];
  const sp = [ease(f, at(scene, 0, 0.3), 14), ease(f, at(scene, 0, 0.5), 14), ease(f, at(scene, 0, 0.7), 14)];
  const circ = ease(f, at(scene, 1, 0.0), 26);
  const rad = ease(f, at(scene, 1, 0.45), 14);
  const tps = [foot(g.I, g.B, g.C), foot(g.I, g.A, g.B), foot(g.I, g.A, g.C)].map(M0);
  const sides: [Pt, Pt][] = [[B, Cc], [A, B], [A, Cc]];
  const gl = pulse(f, at(scene, 2, 0.3), at(scene, 2, 0.95));
  const xo = ease(f, at(scene, 2, 0.6), 10);
  const inside = ease(f, at(scene, 3, 0.05), 12);
  const piece = [cen3(I, A, B), cen3(I, A, Cc), cen3(I, B, Cc)];
  return (
    <>
      <Stage>
        <Main g={g} m={M0} circ={circ}>
          <Fill pts={[I, A, B]} color={AMB} o={inside * 0.28} />
          <Fill pts={[I, A, Cc]} color={AMB} o={inside * 0.14} />
          <Fill pts={[I, B, Cc]} color={GRN} o={inside * 0.3} />
          <Draw a={I} b={A} p={sp[0]} color={AMB} w={6} />
          <Draw a={I} b={B} p={sp[1]} color={AMB} w={6} />
          <Draw a={I} b={Cc} p={sp[2]} color={AMB} w={6} />
          <Dot p={I} color={AMB} />
          <Lbl p={[I[0] - 28, I[1] - 32]} text="I" color={AMB} o={ease(f, 4, 8)} />
          {tps.map((t, i) => (
            <g key={i}>
              <Seg a={I} b={t} color={C.ink} w={5} o={rad} dash="10 8" />
              <RightMark at={t} toward={I} along={sides[i][0] === A && i === 2 ? A : sides[i][i === 0 ? 0 : 1]} o={rad} s={16} />
              <Lbl p={[lerp(I, t, 0.5)[0] + (i === 0 ? 24 : i === 1 ? -22 : 22), lerp(I, t, 0.5)[1] + (i === 0 ? 0 : i === 1 ? -2 : -14)]} text="r" size={44} color={C.ink} o={rad} />
            </g>
          ))}
          <Sides g={g} m={M0} ab={{ t: '10', c: C.blue, glow: gl }} ac={{ t: '16', c: C.blue, glow: gl }} bc={{ t: 'x', c: GRN, o: xo }} />
          <Sides g={g} m={M0} bc={{ t: '?', c: C.red, o: 1 - xo }} />
          <Lbl p={piece[0]} text="10" color={AMB} size={46} o={inside} />
          <Lbl p={piece[1]} text="16" color={AMB} size={46} o={inside} />
          <Lbl p={piece[2]} text="x" color={GRN} size={50} o={inside} />
        </Main>
      </Stage>
      <Eq y={150} start={at(scene, 2, 0.1)} size={56} tex={'\\text{area} = \\dfrac{1}{2} \\cdot \\text{base} \\cdot r'} />
      <Note y={290} start={at(scene, 3, 0.05)} size={44} color={C.muted}>Same r, so the areas follow the bases</Note>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <Bar x={980} y={460} o={ease(f, at(scene, 3, 0.4), 12)} wavy xLabel="x" />
      </svg>
      <Eq y={600} start={at(scene, 3, 0.7)} size={50} tex={'IAB : IAC : IBC = 10 : 16 : x'} />
    </>
  );
};

const Sol1Level: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [B, Cc] = [g.B, g.C].map(M0) as Pt[];
  const slide = ease(f, at(scene, 0, 0.5), 50);
  const tip = M0(lerp(g.G, g.I, slide));
  const lv = ease(f, at(scene, 0, 0.02), 14);
  const glow = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.9));
  const ax = M0([2.2, 0])[0];
  const done = ease(f, at(scene, 4, 0.2), 10);
  const ans = at(scene, 4, 0.82);
  return (
    <>
      <Stage>
        <Main g={g} m={M0}>
          <Fill pts={[B, Cc, tip]} color={GRN} o={lv * 0.4} />
          <Poly pts={[B, Cc, tip]} color={VIO} width={7} progress={lv} />
          <Level g={g} m={M0} o={lv} />
          <Centers g={g} m={M0} />
          <Arrow a={[ax, M0(g.I)[1] + 4]} b={[ax, B[1] - 4]} color={GRN} o={0.35 + glow * 0.65} w={6 + glow * 6} />
          <Sides g={g} m={M0} ab={{ t: '10', c: C.blue }} ac={{ t: '16', c: C.blue }} bc={{ t: done > 0.5 ? '13' : 'x', c: GRN, glow }} />
        </Main>
      </Stage>
      <Eq y={130} start={at(scene, 1, 0.3)} size={56} tex={'IBC = GBC = \\dfrac{1}{3}'} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <Bar x={980} y={350} o={ease(f, at(scene, 2, 0.1), 12)} xLabel={done > 0.5 ? '13' : 'x'} tags={ease(f, at(scene, 2, 0.35), 12)} />
      </svg>
      <Eq y={470} start={at(scene, 2, 0.55)} size={56} tex={'10 + 16 = 2 \\cdot x'} />
      <Eq y={560} start={at(scene, 3, 0.2)} size={56} tex={'26 = 2x'} />
      <Eq y={640} start={at(scene, 4, 0.1)} size={64} color={C.green} tex={'x = 13'} />
      <div style={{ opacity: ease(f, at(scene, 4, 0.1), 10) }}>
        <Chips x={980} y={760} items={CH.map((label, i) => ({ label, start: 0, right: i === 3 ? ans : undefined }))} />
      </div>
      <Answer x={1690} y={540} value="13" start={ans} chime={CHIME} />
    </>
  );
};

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // BC: 13 -> 18 (L1), 18 -> 9 -> 13 (L2)
  let a = 13;
  if (f >= L(1, 0.3)) a = 13 + 5 * ease(f, L(1, 0.3), Math.round(scene.lines[1].frames * 0.65));
  if (f >= L(2, 0)) {
    const d = scene.lines[2].frames;
    const p1 = ease(f, L(2, 0.05), Math.round(d * 0.4));
    const p2 = ease(f, L(2, 0.55), Math.round(d * 0.35));
    a = 18 - 9 * p1 + 4 * p2;
  }
  const live = f >= L(1, 0.3) ? Math.max(9, Math.min(18, a)) : 13;
  const g = geo(10, live, 16);
  const m = mk(330, 700, 42);
  const gy = m(g.G)[1];
  const iy = m(g.I)[1];
  const aboveG = iy < gy - 2;
  const near13 = Math.abs(live - 13) < 0.05;
  return (
    <>
      <Stage>
        <Main g={g} m={m} circ={1}>
          <Level g={g} m={m} o={near13 ? 0.9 : 0.25} />
          <Centers g={g} m={m} />
          <Sides g={g} m={m} ab={{ t: '10', c: C.blue }} ac={{ t: '16', c: C.blue }} bc={{ t: String(Math.round(live)), c: GRN }} />
          <g strokeWidth={7} strokeLinecap="round" opacity={ease(f, L(1, 0.1), 10)}>
            <line x1={1120} y1={gy} x2={1175} y2={gy} stroke={VIO} />
            <line x1={1120} y1={iy} x2={1175} y2={iy} stroke={AMB} strokeOpacity={near13 ? 0.6 : 1} />
          </g>
        </Main>
      </Stage>
      <Eq x={1260} y={110} start={L(0, 0.1)} size={52} tex={'10 + 16 + 13 = 39'} />
      <Eq x={1260} y={210} start={L(0, 0.5)} size={56} color={C.green} tex={'\\dfrac{13}{39} = \\dfrac{1}{3}'} />
      <Note x={1240} y={410} w={640} start={L(1, 0.1)} size={42} color={C.muted}>BC changes. AB and AC stay.</Note>
      <Note x={1240} y={540} w={620} start={L(1, 0.3)} size={64} color={aboveG ? AMB : near13 ? C.green : VIO}>
        {near13 ? 'level!' : aboveG ? 'I above G' : 'I below G'}
      </Note>
    </>
  );
};

const Sol2Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [A, B, Cc, G, I] = [g.A, g.B, g.C, g.G, g.I].map(M0) as Pt[];
  const D = M0([5, 0]);
  const ad = ease(f, at(scene, 0, 0.3), 24);
  const arcs = ease(f, at(scene, 0, 0.75), 12);
  const ibc = ease(f, at(scene, 1, 0.1), 14);
  const gOn = 1 - ease(f, at(scene, 2, 0.0), 10);
  const walk = ease(f, at(scene, 2, 0.1), 40);
  const ticks = ease(f, at(scene, 2, 0.6), 12);
  const parts = ease(f, at(scene, 3, 0.1), 12);
  const ang = (p: Pt): Pt => {
    const l = Math.hypot(p[0] - A[0], p[1] - A[1]);
    return [(p[0] - A[0]) / l, (p[1] - A[1]) / l];
  };
  const [u1, u2, u3] = [ang(B), ang(D), ang(Cc)];
  const arc = (ua: Pt, ub: Pt, r: number) => {
    const s = ua[0] * ub[1] - ua[1] * ub[0] > 0 ? 1 : 0;
    return `M ${A[0] + ua[0] * r} ${A[1] + ua[1] * r} A ${r} ${r} 0 0 ${s} ${A[0] + ub[0] * r} ${A[1] + ub[1] * r}`;
  };
  const tk = (ua: Pt, ub: Pt, r: number) => {
    const dx = ua[0] + ub[0];
    const dy = ua[1] + ub[1];
    const l = Math.hypot(dx, dy);
    const d: Pt = [dx / l, dy / l];
    return <line x1={A[0] + d[0] * (r - 12)} y1={A[1] + d[1] * (r - 12)} x2={A[0] + d[0] * (r + 12)} y2={A[1] + d[1] * (r + 12)} stroke={C.red} strokeWidth={5} strokeLinecap="round" />;
  };
  const rulerX = 50;
  const yTop = A[1];
  const yI = I[1];
  const yB = B[1];
  const part = (t0: number, t1: number) => [lerp(D, A, t0), lerp(D, A, t1)] as [Pt, Pt];
  return (
    <>
      <Stage>
        <Main g={g} m={M0}>
          <Fill pts={[I, B, Cc]} color={GRN} o={ibc * 0.3} />
          <Level g={g} m={M0} o={ibc * 0.9} />
          <Draw a={A} b={D} p={ad} color={AMB} w={6} />
          <g opacity={arcs} fill="none" stroke={C.red} strokeWidth={5}>
            <path d={arc(u1, u2, 52)} />
            <path d={arc(u2, u3, 52)} />
          </g>
          <g opacity={arcs}>{tk(u1, u2, 52)}{tk(u2, u3, 52)}</g>
          <Dot p={I} color={AMB} />
          <Lbl p={[I[0] - 28, I[1] - 32]} text="I" color={AMB} />
          <Dot p={G} color={VIO} o={gOn * ibc} />
          <Lbl p={[G[0] + 28, G[1] - 32]} text="G" color={VIO} o={gOn * ibc} />
          <Lbl p={[D[0], D[1] + 36]} text="D" size={46} o={ad} />
          <Dot p={D} color={C.ink} r={6} o={ad} />
          <g opacity={ibc}>
            <line x1={rulerX} y1={yB} x2={rulerX} y2={yTop} stroke={C.muted} strokeWidth={5} />
            <line x1={rulerX - 14} y1={yB} x2={rulerX + 14} y2={yB} stroke={C.muted} strokeWidth={5} />
            <line x1={rulerX - 14} y1={yTop} x2={rulerX + 14} y2={yTop} stroke={C.muted} strokeWidth={5} />
            <line x1={rulerX - 14} y1={yI} x2={rulerX + 14} y2={yI} stroke={AMB} strokeWidth={7} />
            <Lbl p={[rulerX + 58, (yB + yI) / 2]} text="1/3" color={AMB} size={48} />
          </g>
          <Dot p={lerp(D, I, walk)} color={C.red} r={11} o={walk > 0 ? 1 - ease(f, at(scene, 2, 0.95), 6) : 0} />
          {[0, 1, 2].map((i) => {
            const [p, q] = part(i / 3, (i + 1) / 3);
            return <Ticks key={i} p={p} q={q} n={1} color={C.red} o={ticks} />;
          })}
          <Lbl p={[lerp(I, A, 0.17)[0] + 118, lerp(I, A, 0.17)[1]]} text="2 parts" color={AMB} size={48} o={parts} />
          <Lbl p={[mid(I, D)[0] + 105, mid(I, D)[1] + 8]} text="1 part" color={GRN} size={48} o={parts} />
        </Main>
      </Stage>
      <Note y={170} start={at(scene, 1, 0.1)}>IBC has <span style={{ color: GRN }}>1/3</span> of the area on the same base BC</Note>
      <Note y={290} start={at(scene, 1, 0.55)}>So the height of I is <span style={{ color: AMB }}>1/3</span> of the height of A</Note>
      <Eq y={450} start={at(scene, 3, 0.2)} size={62} color={AMB} tex={'AI : ID = 2 : 1'} />
    </>
  );
};

const Sol2Halves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(M0) as Pt[];
  const D = M0([5, 0]);
  const t = [foot(g.I, g.B, g.C), foot(g.I, g.A, g.B)].map(M0);
  const tAC = M0(foot(g.I, g.A, g.C));
  const lc = ease(f, at(scene, 4, 0.0), 12); // right half in focus
  const faded = 0.28 + 0.72 * (1 - lc);
  const gl1 = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.9));
  const gl2 = pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.5));
  const rad = ease(f, at(scene, 2, 0.35), 14);
  const rad2 = ease(f, at(scene, 4, 0.25), 14);
  const bi = ease(f, at(scene, 0, 0.5), 18);
  const ic = ease(f, at(scene, 4, 0.1), 18);
  const side = pulse(f, at(scene, 3, 0.1), at(scene, 3, 0.9));
  const side2 = pulse(f, at(scene, 4, 0.5), at(scene, 4, 0.95));
  const ans = at(scene, 5, 0.85);
  return (
    <>
      <Stage>
        <Main g={g} m={M0} circ={1}>
          <Fill pts={[Cc, A, D]} color={GRN} o={0.18 * lc} />
          <Fill pts={[A, B, D]} color={AMB} o={0.2 * (1 - lc * 0.7)} />
          <g opacity={faded}>
            <Seg a={A} b={D} color={AMB} w={6} />
          </g>
          <Draw a={B} b={I} p={bi} color={AMB} w={6} />
          <Draw a={Cc} b={I} p={ic} color={GRN} w={6} />
          <Seg a={A} b={I} color={C.red} w={14} o={gl1 * 0.8} />
          <Seg a={I} b={D} color={C.blue} w={14} o={gl1 * 0.8} />
          <Seg a={A} b={B} color={GRN} w={16} o={gl2 * 0.7 + side * 0.7} />
          <Seg a={B} b={D} color={C.blue} w={16} o={gl2 * 0.7 + side * 0.7} />
          <Seg a={Cc} b={D} color={C.blue} w={16} o={side2 * 0.7} />
          <Seg a={A} b={Cc} color={GRN} w={16} o={side2 * 0.7} />
          <Dot p={I} color={AMB} />
          <Lbl p={[I[0] - 28, I[1] - 32]} text="I" color={AMB} />
          <Dot p={D} color={C.ink} r={6} />
          <Lbl p={[D[0], D[1] + 36]} text="D" size={46} />
          <Lbl p={[cen3(A, B, I)[0], cen3(A, B, I)[1] - 30]} text="×2" color={C.red} size={48} o={ease(f, at(scene, 1, 0.55), 10)} />
          <Lbl p={[cen3(D, B, I)[0] - 16, cen3(D, B, I)[1] + 6]} text="×1" color={C.blue} size={48} o={ease(f, at(scene, 1, 0.7), 10)} />
          <Seg a={I} b={t[0]} color={C.ink} w={5} o={rad} dash="10 8" />
          <Seg a={I} b={t[1]} color={C.ink} w={5} o={rad} dash="10 8" />
          <RightMark at={t[0]} toward={I} along={B} o={rad} s={16} />
          <RightMark at={t[1]} toward={I} along={A} o={rad} s={16} />
          <Lbl p={[lerp(I, t[0], 0.5)[0] + 24, lerp(I, t[0], 0.5)[1]]} text="r" size={42} o={rad} />
          <Lbl p={[lerp(I, t[1], 0.5)[0] + 4, lerp(I, t[1], 0.5)[1] - 24]} text="r" size={42} o={rad} />
          <Seg a={I} b={tAC} color={C.ink} w={5} o={rad2} dash="10 8" />
          <RightMark at={tAC} toward={I} along={A} o={rad2} s={16} />
          <Lbl p={[lerp(I, tAC, 0.5)[0] - 6, lerp(I, tAC, 0.5)[1] - 26]} text="r" size={42} o={rad2} />
          <Lbl p={[mid(B, D)[0] - 6, mid(B, D)[1] + 78]} text="5" color={C.blue} size={52} o={ease(f, at(scene, 3, 0.8), 10)} />
          <Lbl p={[mid(D, Cc)[0], mid(D, Cc)[1] + 78]} text="8" color={C.blue} size={52} o={ease(f, at(scene, 4, 0.85), 10)} />
        </Main>
      </Stage>
      <Note y={150} start={at(scene, 0, 0.1)} out={at(scene, 1, 0.0)}>Triangle ABD, cut by BI</Note>
      <Note y={150} start={at(scene, 1, 0.1)} out={at(scene, 2, 0.0)}>Bases AI and ID, same height</Note>
      <Note y={150} start={at(scene, 2, 0.1)} out={at(scene, 3, 0.0)}>Bases AB and BD, both heights r: AB is twice BD</Note>
      <Eq y={230} start={at(scene, 3, 0.1)} size={56} tex={'AB = 2 \\cdot BD'} />
      <Eq y={330} start={at(scene, 3, 0.45)} size={56} tex={'10 = 2 \\cdot 5'} />
      <Eq y={440} start={at(scene, 4, 0.1)} size={56} tex={'AC = 2 \\cdot DC'} />
      <Eq y={540} start={at(scene, 4, 0.45)} size={56} tex={'16 = 2 \\cdot 8'} />
      <Eq y={660} start={at(scene, 5, 0.2)} size={66} color={C.green} tex={'BC = 5 + 8 = 13'} />
      <Note y={780} start={at(scene, 6, 0.3)} size={44} color={C.muted}>Need D? Use this one.</Note>
      <Answer x={1690} y={500} value="13" start={ans} chime={CHIME} />
    </>
  );
};

const Card: React.FC<{ y: number; start: number; out?: number; children: React.ReactNode }> = ({ y, start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 980, top: y, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '16px 34px', boxShadow: '0 8px 30px rgba(239,67,67,0.15)', whiteSpace: 'nowrap', ...s, opacity: o }}>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [A, B, Cc] = [g.A, g.B, g.C].map(M0) as Pt[];
  const D = M0([5, 0]);
  const dc = ease(f, at(scene, 3, 0.4), 12) * (1 - ease(f, at(scene, 4, 0), 10));
  const lg = ease(f, at(scene, 2, 0.1), 14);
  const lg2 = ease(f, at(scene, 2, 0.5), 14);
  const u = 28;
  const g5 = geo(10, 10, 16);
  const m5 = mk(1080, 725, 29);
  const live = ease(f, at(scene, 5, 0.3), 14);
  const gy = m5(g5.G)[1];
  const iy = m5(g5.I)[1];
  const L = (i: number, tt = 0) => at(scene, i, tt);
  return (
    <>
      <Stage>
        <Main g={g} m={M0}>
          <Sides g={g} m={M0} ab={{ t: '10', c: C.blue }} ac={{ t: '16', c: C.blue }} bc={{ t: '?', c: C.red }} />
          <Seg a={D} b={Cc} color={GRN} w={16} o={dc * 0.8} />
          <Dot p={D} color={C.ink} r={6} o={dc} />
          <Lbl p={[D[0], D[1] - 34]} text="D" size={48} o={dc} />
        </Main>
        {/* flat pictures, L2 */}
        <g opacity={lg * (1 - ease(f, L(3, 0), 10))}>
          <rect x={980} y={380} width={6 * u} height={52} rx={8} fill={C.red} />
          <rect x={980 + 6 * u} y={380} width={10 * u} height={52} rx={8} fill={C.blue} />
          <Tx x={980 + 3 * u} y={407} t="6" />
          <Tx x={980 + 11 * u} y={407} t="10" />
          <Tx x={980 + 8 * u} y={350} t="16" color={C.ink} />
        </g>
        <g opacity={lg2 * (1 - ease(f, L(3, 0), 10))}>
          <rect x={980} y={540} width={10 * u} height={52} rx={8} fill={C.blue} />
          <rect x={980 + 10 * u} y={540} width={16 * u} height={52} rx={8} fill={C.violet} />
          <Tx x={980 + 5 * u} y={567} t="10" />
          <Tx x={980 + 18 * u} y={567} t="16" />
          <Tx x={980 + 13 * u} y={510} t="26" color={C.ink} />
        </g>
        {/* small live triangle, L5 */}
        <g opacity={live}>
          <Main g={g5} m={m5} circ={1} letters={live}>
            <Level g={g5} m={m5} o={0.35} />
            <Centers g={g5} m={m5} />
            <Seg a={[1500, gy]} b={[1560, gy]} color={VIO} w={7} />
            <Seg a={[1500, iy]} b={[1560, iy]} color={AMB} w={7} />
                <Sides g={g5} m={m5} bc={{ t: '10', c: C.red }} />
          </Main>
        </g>
      </Stage>
      <Card y={130} start={L(0, 0.2)} out={L(1, 0)}><Tex tex={'\\text{E: } 10 + 16 = 26 = 2 \\cdot BC'} size={56} /></Card>
      <Card y={130} start={L(1, 0.2)} out={L(2, 0)}><Tex tex={'\\text{A: } 16 - 10 = 6'} size={60} /></Card>
      <Note y={250} start={L(2, 0.0)} out={L(3, 0)} color={C.red}>Flat! No triangle fits</Note>
      <Card y={130} start={L(3, 0.2)} out={L(4, 0)}><Tex tex={'\\text{B: } 16 \\div 2 = 8'} size={60} /></Card>
      <Card y={130} start={L(4, 0.2)}><Tex tex={'\\text{C: } 10 + 16 + 10 = 36'} size={56} /></Card>
      <Eq y={262} start={L(5, 0.05)} size={58} color={C.red} tex={'10 < \\dfrac{36}{3} = 12'} />
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = SKETCH;
  const lv = ease(f, at(scene, 1, 0.1), 16);
  const gl = pulse(f, at(scene, 1, 0.55), at(scene, 1, 0.98));
  return (
    <>
      <Stage>
        <Main g={g} m={M1} circ={lv}>
          <Level g={g} m={M1} o={lv} />
          <Centers g={g} m={M1} o={lv} />
          <Sides g={g} m={M1} ab={{ t: '9', c: C.blue, o: ease(f, at(scene, 0, 0.35), 10) }} bc={{ t: '12', c: C.blue, o: ease(f, at(scene, 0, 0.8), 10) }} ac={{ t: '?', c: C.red, o: lv, glow: gl }} />
        </Main>
      </Stage>
      <Note x={640} y={360} w={420} size={44} color={C.muted} start={0}>not to scale</Note>
      <Eq y={200} start={at(scene, 0, 0.3)} size={62} tex={'AB = 9, \\quad BC = 12'} />
      <Eq y={330} start={at(scene, 1, 0.1)} size={56} tex={'G \\text{ and } I \\text{ level}'} />
      <Eq y={450} start={at(scene, 1, 0.5)} size={66} color={C.red} tex={'AC = ?'} />
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sw = ease(f, L(3, 0.0), 14);
  const glow = pulse(f, L(0, 0.1), L(0, 0.9));
  const ans = L(2, 1);
  const gT = TRUE;
  const [A, B, Cc, G, I] = [gT.A, gT.B, gT.C, gT.G, gT.I].map(M0) as Pt[];
  const ang = ease(f, L(3, 0.35), 10);
  const hg = ease(f, L(4, 0.1), 14);
  const circ = ease(f, L(4, 0.55), 30);
  const ac = f > ans ? '15' : '?';
  return (
    <>
      <Stage>
        <g opacity={1 - sw}>
          <Main g={SKETCH} m={M1}>
            <Level g={SKETCH} m={M1} o={0.9} />
            <Centers g={SKETCH} m={M1} />
            <Sides g={SKETCH} m={M1} ab={{ t: '9', c: C.blue }} bc={{ t: '12', c: C.blue, glow }} ac={{ t: ac, c: ac === '?' ? C.red : C.green }} />
          </Main>
        </g>
        <g opacity={sw}>
          <Main g={gT} m={M0} circ={circ}>
            <Level g={gT} m={M0} o={0.9} />
            <Centers g={gT} m={M0} />
            <Sides g={gT} m={M0} ab={{ t: '9', c: C.blue, glow: hg > 0 ? hg * 0.5 : 0 }} bc={{ t: '12', c: C.blue }} ac={{ t: '15', c: C.green }} />
            <RightMark at={B} toward={A} along={Cc} o={ang} s={26} />
            <Arrow a={[G[0], G[1] + 6]} b={[G[0], B[1] - 4]} color={VIO} o={hg} />
            <Lbl p={[G[0] + 34, (G[1] + B[1]) / 2]} text="3" color={VIO} size={52} o={hg} />
            <Dot p={I} color={AMB} o={0} />
          </Main>
        </g>
      </Stage>
      {sw < 0.5 && <Note x={640} y={360} w={420} size={44} color={C.muted} start={0}>not to scale</Note>}
      <Eq y={120} start={L(0, 0.25)} size={56} tex={'12 = \\dfrac{1}{3} \\text{ of the perimeter}'} />
      <Eq y={245} start={L(1, 0.4)} size={56} tex={'3 \\cdot 12 = 36'} />
      <Eq y={325} start={L(2, 0.1)} size={56} tex={'36 - 12 = 24'} />
      <Eq y={405} start={L(2, 0.5)} size={56} color={C.green} tex={'24 - 9 = 15'} />
      <Eq y={490} start={L(3, 0.4)} size={52} tex={'9^2 + 12^2 = 15^2'} />
      <Eq y={570} start={L(4, 0.15)} size={52} tex={'9 \\div 3 = 3'} />
      <Eq y={650} start={L(4, 0.6)} size={50} tex={'\\dfrac{9 \\cdot 12}{2} = 54 = \\dfrac{36 \\cdot 3}{2}'} />
      <Answer x={1700} y={400} value="15" start={ans} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  return (
    <>
      <Stage>
        <Main g={g} m={M0} circ={1}>
          <Level g={g} m={M0} o={0.9} />
          <Centers g={g} m={M0} />
          <Sides g={g} m={M0} ab={{ t: '10', c: C.blue }} ac={{ t: '16', c: C.blue }} bc={{ t: '13', c: C.green }} />
        </Main>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.2)} size={62} tex={'BC = \\dfrac{AB + BC + CA}{3}'} />
      <Eq y={340} start={at(scene, 0, 0.6)} size={62} color={C.green} tex={'13 = \\dfrac{39}{3}'} />
      <Eq y={530} start={at(scene, 1, 0.15)} size={62} tex={'13 = \\dfrac{10 + 16}{2}'} />
      <Text x={980} y={730} w={880} size={44} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.5))}>
        Level centers: BC is the average of the other two sides
      </Text>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(MAIN, M0, { ab: { t: '10', c: C.blue }, ac: { t: '16', c: C.blue }, bc: { t: '?', c: C.red } }),
  'sol1-g': Sol1G,
  'sol1-i': Sol1I,
  'sol1-level': Sol1Level,
  'sol1-check': Sol1Check,
  'sol2-split': Sol2Split,
  'sol2-halves': Sol2Halves,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(SKETCH, M1, { ab: { t: '9', c: C.blue }, ac: { t: '?', c: C.red }, bc: { t: '12', c: C.blue } }, true),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the question's own triangle, circle and level centers, no answer.
export const Thumb: React.FC = () => {
  const m = mk(70, 560, 46);
  const g = MAIN;
  const B = m(g.B);
  const Cc = m(g.C);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Third', <span style={{ color: C.red }}>Side?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Main g={g} m={m} circ={1} letters={0}>
          <Level g={g} m={m} o={0.9} />
          <Centers g={g} m={m} />
          <Sides g={g} m={m} ab={{ t: '10', c: C.blue }} ac={{ t: '16', c: C.blue }} />
        </Main>
        <text x={(B[0] + Cc[0]) / 2} y={B[1] + 62} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </ThumbFrame>
  );
};
