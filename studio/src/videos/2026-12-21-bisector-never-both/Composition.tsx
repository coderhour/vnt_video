import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-bisector-never-both';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

const BIS = C.violet; // the bisector
const NA = C.blue; // "nearer A"
const NP = C.green; // "nearer P"
const COL_BC = C.primary; // region where BC is crossed (outside B's circle, near D)
const COL_CD = C.amber; // region where CD is crossed (outside D's circle, near B)
const LENS = C.blue;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- geometry (maths coordinates, y up; A(0,0) B(1,0) C(1,1) D(0,1)) ----------
const OX = 180;
const OY = 800;
const K = 560;
const m = (p: Pt): Pt => [OX + p[0] * K, OY - p[1] * K];
const A_: Pt = [0, 0];
const B_: Pt = [1, 0];
const C_: Pt = [1, 1];
const D_: Pt = [0, 1];
const P1: Pt = [0.75, 0.15];
const P2: Pt = [0.15, 0.75];
const P3: Pt = [0.5, 0.5];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
/** > 0: X nearer P, < 0: X nearer A. */
const gf = (X: Pt, P: Pt) => 2 * (X[0] * P[0] + X[1] * P[1]) - (P[0] * P[0] + P[1] * P[1]);
const SQ: Pt[] = [A_, B_, C_, D_];

/** The bisector of AP clipped to the unit square. */
const bisSeg = (P: Pt): [Pt, Pt] => {
  const hits: Pt[] = [];
  for (let i = 0; i < 4; i++) {
    const U = SQ[i];
    const V = SQ[(i + 1) % 4];
    const gu = gf(U, P);
    const gv = gf(V, P);
    if (gu * gv < 0) hits.push(lerp(U, V, gu / (gu - gv)));
  }
  if (hits.length < 2) return [A_, A_];
  return [hits[0], hits[1]];
};
/** Part of the square (convex) nearer A (sign −1) or nearer P (sign +1). */
const clipHalf = (poly: Pt[], P: Pt, sign: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const U = poly[i];
    const V = poly[(i + 1) % poly.length];
    const gu = sign * gf(U, P);
    const gv = sign * gf(V, P);
    if (gu >= 0) out.push(U);
    if (gu * gv < 0) out.push(lerp(U, V, gu / (gu - gv)));
  }
  return out;
};
const arc = (c: Pt, a0: number, a1: number, n = 36): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [c[0] + Math.cos(a), c[1] + Math.sin(a)] as Pt;
  });
const PI = Math.PI;
const arcB = arc(B_, PI, PI / 2); // A → C, centre B, bulges toward D
const arcD = arc(D_, -PI / 2, 0); // A → C, centre D, bulges toward B
const arcDrev = [...arcD].reverse(); // C → A
const REG = {
  outB: [...arcB, D_] as Pt[], // outside B's circle (near D): BC crossed
  outD: [A_, B_, C_, ...arcDrev.slice(1, -1)] as Pt[], // outside D's circle (near B): CD crossed
  lens: [...arcB, ...arcDrev.slice(1, -1)] as Pt[],
  discB: [B_, ...arcB] as Pt[],
  discD: [D_, ...arcD] as Pt[],
  sliceD: arcB as Pt[], // between AC and B's arc
  sliceB: arcD as Pt[], // between AC and D's arc
  tri: [A_, B_, C_] as Pt[],
};

/** Piecewise-linear glide through keyframes [frame, point]. */
const glide = (f: number, kfs: [number, Pt][]): Pt => {
  if (f <= kfs[0][0]) return kfs[0][1];
  for (let i = 1; i < kfs.length; i++) {
    if (f <= kfs[i][0]) {
      const [f0, p0] = kfs[i - 1];
      const [f1, p1] = kfs[i];
      return lerp(p0, p1, ease(f, f0, f1 - f0));
    }
  }
  return kfs[kfs.length - 1][1];
};

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const pts2s = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ');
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
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 12, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />);
const Shade: React.FC<{ pts: Pt[]; color: string; o: number; mm?: (p: Pt) => Pt }> = ({ pts, color, o, mm = m }) =>
  o <= 0 ? null : <polygon points={pts2s(pts.map(mm))} fill={color} opacity={o} />;
const Outline: React.FC<{ pts: Pt[]; color: string; w?: number; o?: number; dash?: string; mm?: (p: Pt) => Pt }> = ({ pts, color, w = 7, o = 1, dash, mm = m }) =>
  o <= 0 ? null : <polygon points={pts2s(pts.map(mm))} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeDasharray={dash} strokeLinejoin="round" />;
const Polyline: React.FC<{ pts: Pt[]; color: string; w?: number; o?: number; dash?: string; prog?: number; mm?: (p: Pt) => Pt }> = ({ pts, color, w = 7, o = 1, dash, prog = 1, mm = m }) =>
  o <= 0 || prog <= 0 ? null : (
    <polyline points={pts2s(pts.map(mm))} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={dash ?? 1} strokeDashoffset={dash ? 0 : 1 - prog} />
  );
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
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
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** The unit square: card fill, outline and the letters A B C D. */
const Base: React.FC<{ o?: number; fill?: boolean }> = ({ o = 1, fill = true }) => (
  <g opacity={o}>
    {fill && <polygon points={pts2s(SQ.map(m))} fill="#fff" />}
    <polygon points={pts2s(SQ.map(m))} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <Lbl p={[128, 828]} text="A" />
    <Lbl p={[792, 828]} text="B" />
    <Lbl p={[792, 195]} text="C" />
    <Lbl p={[130, 195]} text="D" />
  </g>
);
/** A side lit green while it is crossed (amount 0→1). */
const Lit: React.FC<{ a: Pt; b: Pt; amt: number }> = ({ a, b, amt }) =>
  amt <= 0.01 ? null : (
    <g opacity={amt}>
      <line x1={m(a)[0]} y1={m(a)[1]} x2={m(b)[0]} y2={m(b)[1]} stroke={C.green} strokeWidth={34} opacity={0.3} strokeLinecap="round" />
      <line x1={m(a)[0]} y1={m(a)[1]} x2={m(b)[0]} y2={m(b)[1]} stroke={C.green} strokeWidth={14} strokeLinecap="round" />
    </g>
  );
/** Side outlined in a colour (to mark "the sides we care about"). */
const SideMark: React.FC<{ a: Pt; b: Pt; color: string; o: number; dash?: string }> = ({ a, b, color, o, dash }) =>
  o <= 0 ? null : <line x1={m(a)[0]} y1={m(a)[1]} x2={m(b)[0]} y2={m(b)[1]} stroke={color} strokeWidth={14} opacity={o} strokeLinecap="round" strokeDasharray={dash} />;
/** Point P with its label. */
const PPt: React.FC<{ P: Pt; o?: number; label?: boolean }> = ({ P, o = 1, label = true }) => (
  <>
    <Dot p={m(P)} color={C.ink} r={13} o={o} />
    {label && <Lbl p={[m(P)[0] + 30, m(P)[1] - 32]} text="P" o={o} />}
  </>
);
/** The bisector line (+ optionally the segment AP, the midpoint, the right-angle mark). */
const Bis: React.FC<{ P: Pt; o?: number; prog?: number; ap?: number; mark?: number; w?: number }> = ({ P, o = 1, prog = 1, ap = 0, mark = 0, w = 8 }) => {
  const [s, e] = bisSeg(P);
  const M = mid(A_, P);
  return (
    <g>
      <Seg a={m(s)} b={m(e)} color={BIS} w={w} o={o} prog={prog} />
      <Seg a={m(A_)} b={m(P)} color={C.ink} w={5} dash="14 10" o={ap} />
      <Ticks p={m(A_)} q={m(M)} n={1} color={C.ink} o={mark} />
      <Ticks p={m(M)} q={m(P)} n={1} color={C.ink} o={mark} />
      <Dot p={m(M)} color={BIS} r={11} o={mark} />
      <RightMark at={m(M)} toward={m(A_)} along={m(e)} o={mark} />
    </g>
  );
};
/** BC / CD lit by the live crossing test. */
const LitBoth: React.FC<{ P: Pt; o?: number }> = ({ P, o = 1 }) => (
  <>
    <Lit a={B_} b={C_} amt={clamp01(-gf(B_, P) * 14) * o} />
    <Lit a={C_} b={D_} amt={clamp01(-gf(D_, P) * 14) * o} />
  </>
);

// ---------- panel helpers (HTML, right side) ----------
const PX = 960;
const Rw: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string; x?: number; end?: number }> = ({ y, start, tex, size = 52, color = C.ink, x = PX, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Note: React.FC<{ from: number; to?: number; y?: number; x?: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ from, to, y = 300, x = PX, w = 900, size = 52, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>{children}</div>;
};
const Box: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.violet, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '16px 28px', textAlign: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; start: number; end?: number; good?: boolean; text: string }> = ({ x, y, start, end, good = false, text }) => (
  <Box x={x} y={y} w={760} start={start} end={end} color={good ? C.green : C.red}>
    <span style={{ whiteSpace: 'nowrap' }}>
      {text} <span style={{ color: good ? C.green : C.red }}>{good ? '✓' : '✗'}</span>
    </span>
  </Box>
);

const CH = [T`1-\dfrac{\pi}{4}`, T`2-\dfrac{\pi}{2}`, T`\dfrac{\pi}{2}-1`, T`\dfrac{3}{2}-\dfrac{\pi}{4}`, T`\dfrac{\pi}{4}`];
const Chip: React.FC<{ i: number; x: number; y: number; start: number; glow?: number; w?: number; h?: number }> = ({ i, x, y, start, glow = 0, w = 470, h = 110 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, background: glow > 0 ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${glow > 0 ? C.green : C.line}`, borderRadius: 22, boxShadow: glow > 0 ? `0 0 ${30 * glow}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)', ...(glow > 0 ? {} : fadeUp(f, start, 10)) }}>
      <span style={{ fontSize: 48, color: C.muted, fontWeight: 900 }}>{'ABCDE'[i]}</span>
      <Tex tex={CH[i]} size={52} />
    </div>
  );
};

const Pause: (qtext: string, P?: Pt, sides?: 'bc-cd' | 'ab-cd') => SceneComponent = (qtext, P = P1, sides = 'bc-cd') => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Base />
        <Bis P={P} />
        <PPt P={P} />
        <SideMark a={sides === 'bc-cd' ? B_ : A_} b={sides === 'bc-cd' ? C_ : B_} color={C.amber} o={0.9} dash="2 22" />
        <SideMark a={C_} b={D_} color={C.amber} o={0.9} dash="2 22" />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1400} y={400} tick={TICK} />
      <Note from={4} y={640} x={PX} w={900} size={48}>
        <span style={fadeUp(f, 4)}>{qtext}</span>
      </Note>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = glide(f, [
    [l(0, 0.42), P2],
    [l(0, 0.72), P1],
  ]);
  const litBC = clamp01(-gf(B_, P) * 14);
  const litCD = clamp01(-gf(D_, P) * 14);
  const q = ease(f, l(1, 0.1), 12);
  return (
    <>
      <Stage>
        <Base />
        <Bis P={P} />
        <PPt P={P} />
        <LitBoth P={P} />
        {q > 0 && (
          <>
            <Lbl p={[900, 520]} text="?" size={120} color={C.red} o={q} />
            <Lbl p={[460, 150]} text="?" size={110} color={C.red} o={q} />
          </>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: PX + 40, top: 250, ...fadeUp(f, 6) }}>
        <div style={{ display: 'flex', gap: 24 }}>
          {[
            ['side BC', litBC],
            ['side CD', litCD],
          ].map(([t, a]) => (
            <div key={t as string} style={{ fontSize: 56, fontWeight: 900, padding: '14px 34px', borderRadius: 24, border: `6px solid ${(a as number) > 0.5 ? C.green : C.line}`, background: (a as number) > 0.5 ? 'rgba(33,196,93,0.2)' : C.card, color: (a as number) > 0.5 ? '#12843b' : C.muted }}>
              {t as string}
            </div>
          ))}
        </div>
      </div>
      <Badge x={PX + 40} y={470} start={l(0, 0.8)} text="BC and CD?" />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const so = ease(f, l(0, 0.35), 12);
  return (
    <>
      <Stage>
        <Base />
        <Lbl p={[460, 760]} text="1" size={52} color={C.muted} o={so} />
        <Lbl p={[108, 520]} text="1" size={52} color={C.muted} o={so} />
        <Bis P={P1} prog={ease(f, l(2, 0.1), 22)} />
        <PPt P={P1} o={pop(f, l(1, 0.4))} />
        <SideMark a={B_} b={C_} color={C.amber} o={ease(f, l(2, 0.5), 12)} dash="2 22" />
        <SideMark a={C_} b={D_} color={C.amber} o={ease(f, l(2, 0.5), 12)} dash="2 22" />
      </Stage>
      <Note from={0} x={900} y={120} w={970} size={48}>
        Square <b>ABCD</b> has side length <b>1</b>.
      </Note>
      <Note from={0} x={900} y={185} w={970} size={48}>
        A point <b>P</b> is chosen at random inside it.
      </Note>
      <Note from={0} x={900} y={250} w={970} size={48}>
        Probability that the perpendicular bisector of <b>AP</b> crosses side <b>BC</b> or side <b>CD</b>?
      </Note>
      {CH.map((_, i) => (
        <Chip key={i} i={i} x={900 + (i % 2) * 500} y={410 + Math.floor(i / 2) * 130} start={i * 3} />
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = glide(f, [
    [l(1, 0.12), P1],
    [l(1, 0.45), P3],
    [l(1, 0.85), P2],
  ]);
  const apO = ease(f, l(0, 0.15), 14);
  return (
    <>
      <Stage>
        <Base />
        <Bis P={P} ap={apO} mark={ease(f, l(0, 0.45), 10)} prog={ease(f, l(0, 0.5), 20)} />
        <PPt P={P} />
        <LitBoth P={P} />
        <Lbl p={[m(mid(A_, P))[0] - 34, m(mid(A_, P))[1] - 40]} text="M" size={48} color={BIS} o={ease(f, l(0, 0.45), 10)} />
      </Stage>
      <Note from={l(0, 0.3)} y={110} size={52}>
        The line passes through the <span style={{ color: BIS }}>middle</span> of AP, at a right angle.
      </Note>
      <Box x={PX + 20} y={380} w={860} start={l(1, 0.45)} color={C.violet}>
        <Tex tex={T`P(\text{cuts }BC\text{ or }CD)=\ ?`} size={52} />
      </Box>
    </>
  );
};
const Try1 = Pause('P(the bisector crosses BC or CD) = ?');

const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const M = mid(A_, P1);
  const len = Math.hypot(P1[0], P1[1]);
  const u: Pt = [-P1[1] / len, P1[0] / len];
  const X: Pt = [M[0] + u[0] * 0.33, M[1] + u[1] * 0.33];
  const xo = ease(f, l(0, 0.25), 12);
  const tint = ease(f, l(1, 0.1), 16);
  const dots = ease(f, l(3, 0.25), 10);
  return (
    <>
      <Stage>
        <Base />
        <Shade pts={clipHalf(SQ, P1, -1)} color={NA} o={0.22 * tint} />
        <Shade pts={clipHalf(SQ, P1, 1)} color={NP} o={0.2 * tint} />
        <Bis P={P1} />
        <PPt P={P1} />
        <Seg a={m(X)} b={m(A_)} color={C.ink} w={5} dash="12 10" o={xo} />
        <Seg a={m(X)} b={m(P1)} color={C.ink} w={5} dash="12 10" o={xo} />
        <Ticks p={m(X)} q={m(A_)} n={2} color={C.ink} o={xo} />
        <Ticks p={m(X)} q={m(P1)} n={2} color={C.ink} o={xo} />
        <Dot p={m(X)} color={BIS} r={12} o={xo} />
        <Lbl p={[m(X)[0] + 6, m(X)[1] - 36]} text="X" size={48} color={BIS} o={xo} />
        <Dot p={m(D_)} color={NA} r={18} o={dots} />
        <Dot p={m(C_)} color={NP} r={18} o={dots} />
        <SideMark a={C_} b={D_} color={C.amber} o={0.8 * dots} dash="2 22" />
      </Stage>
      <Note from={l(0, 0.3)} y={125} size={50}>
        <Tex tex={T`XA=XP`} size={56} /> for every point X on the line.
      </Note>
      <div style={{ position: 'absolute', left: PX, top: 300, ...fadeUp(f, l(1, 0.2)), display: 'flex', flexDirection: 'column', gap: 14, fontSize: 52, fontWeight: 900 }}>
        <div>
          <span style={{ color: NA }}>●</span> nearer A
        </div>
        <div>
          <span style={{ color: NP }}>●</span> nearer P
        </div>
      </div>
      <Box x={PX} y={490} w={880} start={l(2, 0.3)} color={C.violet}>
        A side is crossed <span style={{ color: C.violet }}>⇔</span> its ends are on different sides
      </Box>
      <Note from={l(3, 0.3)} y={700} size={48} color={C.muted}>
        <span style={{ color: NA }}>D: nearer A</span> · <span style={{ color: NP }}>C: nearer P</span>
      </Note>
    </>
  );
};

const Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = glide(f, [
    [l(3, 0.02), P1],
    [l(3, 0.3), P2],
    [l(6, 0.04), P2],
    [l(6, 0.3), P1],
  ]);
  const cOn = ease(f, l(2, 0.3), 10);
  const bOn = ease(f, l(3, 0.55), 10);
  const bcFocus = ease(f, l(3, 0.1), 12);
  const circB = ease(f, l(5, 0.1), 26);
  const circD = ease(f, l(6, 0.1), 26);
  const dOn = ease(f, l(6, 0.45), 10);
  return (
    <>
      <Stage>
        <Base />
        <Shade pts={REG.outB} color={COL_BC} o={0.28 * ease(f, l(5, 0.5), 16)} />
        <Shade pts={REG.outD} color={COL_CD} o={0.3 * ease(f, l(6, 0.5), 16)} />
        <Polyline pts={arcB} color={C.primary} w={8} prog={circB} />
        <Polyline pts={arcD} color={C.amber} w={8} prog={circD} />
        <Bis P={P} />
        <Lit a={B_} b={C_} amt={clamp01(-gf(B_, P) * 14) * bcFocus} />
        <PPt P={P} />
        <Seg a={m(A_)} b={m(C_)} color={C.ink} w={5} dash="14 10" o={ease(f, l(0, 0.3), 10)} />
        <Lbl p={[m(P3)[0] - 56, m(P3)[1] - 56]} text="√2" size={52} o={ease(f, l(0, 0.6), 10)} />
        <Seg a={m(C_)} b={m(P1)} color={C.red} w={6} o={ease(f, l(1, 0.15), 14) * (1 - ease(f, l(3, 0), 8))} prog={ease(f, l(1, 0.15), 18)} />
        <Dot p={m(C_)} color={NP} r={19} o={cOn} />
        <SideMark a={B_} b={C_} color={C.amber} o={0.85 * bcFocus} dash="2 22" />
        <Dot p={m(B_)} color={NA} r={19} o={bOn} />
        <Seg a={m(A_)} b={m(B_)} color={C.ink} w={5} dash="14 10" o={ease(f, l(4, 0.3), 10)} />
        <Lbl p={[m(mid(A_, B_))[0], m(A_)[1] - 44]} text="1" size={52} o={ease(f, l(4, 0.3), 10)} />
        <Dot p={m(D_)} color={NA} r={19} o={dOn} />
      </Stage>
      <Rw y={125} start={l(1, 0.3)} tex={T`CP<\sqrt{2}=CA`} size={56} />
      <Note from={l(2, 0.3)} y={250} size={50} color={'#12843b'}>
        C is always nearer P
      </Note>
      <Note from={l(3, 0.1)} to={l(4, 0)} y={370} size={50}>
        Side BC: crossed when B is on A's side
      </Note>
      <Rw y={370} start={l(4, 0.35)} tex={T`B\text{ nearer }A\iff BP>BA=1`} size={52} />
      <Box x={PX} y={500} w={820} start={l(5, 0.5)} color={C.primary}>
        <Tex tex={T`BC\text{ crossed}\iff BP>1`} size={52} />
      </Box>
      <Box x={PX} y={660} w={820} start={l(6, 0.5)} color={C.amber}>
        <Tex tex={T`CD\text{ crossed}\iff DP>1`} size={52} />
      </Box>
    </>
  );
};

const Lens: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lensO = ease(f, l(1, 0.1), 16);
  const diag = ease(f, l(2, 0.1), 14);
  const sliceHi = ease(f, l(3, 0.1), 14);
  const bothHi = ease(f, l(4, 0.1), 14);
  const tail = ease(f, l(6, 0.2), 14);
  const reveal = l(8, 0.45);
  const endChime = Math.max(reveal, l(8, 0.97) - 20);
  const glow = ease(f, reveal, 14);
  return (
    <>
      <Stage>
        <defs>
          <pattern id="hatch-abc" patternUnits="userSpaceOnUse" width="16" height="16" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="16" stroke={C.muted} strokeWidth={5} />
          </pattern>
        </defs>
        <Base />
        <Shade pts={REG.lens} color={LENS} o={0.35 * lensO * (1 - 0.7 * tail)} />
        {/* the complement of the lens = where a side IS crossed */}
        <Shade pts={REG.outB} color={C.green} o={0.3 * tail} />
        <Shade pts={REG.outD} color={C.green} o={0.3 * tail} />
        <Shade pts={REG.sliceD} color={LENS} o={0.35 * sliceHi * (1 - bothHi)} />
        <polygon points={pts2s(REG.tri.map(m))} fill="url(#hatch-abc)" opacity={0.7 * sliceHi * (1 - bothHi)} />
        <Outline pts={REG.discB} color={C.primary} w={5} dash="14 10" o={sliceHi * (1 - bothHi)} />
        <Polyline pts={arcB} color={C.primary} w={8} />
        <Polyline pts={arcD} color={C.amber} w={8} />
        <Seg a={m(A_)} b={m(C_)} color={C.ink} w={6} dash="14 10" prog={diag} />
        <Dot p={m(P1)} color={C.ink} r={0} />
      </Stage>
      <Rw y={118} start={l(0, 0.55)} tex={T`\text{neither}\iff BP<1\ \text{and}\ DP<1`} size={48} />
      <Rw y={200} start={l(3, 0.3)} tex={T`\dfrac{\pi}{4}-\dfrac{1}{2}`} size={56} color={C.primary} />
      <Rw y={330} start={l(4, 0.25)} tex={T`2\left(\dfrac{\pi}{4}-\dfrac{1}{2}\right)=\dfrac{\pi}{2}-1`} size={52} color={LENS} />
      <Rw y={485} start={l(5, 0.45)} tex={T`\text{square}=1`} size={52} />
      <Rw y={555} start={l(6, 0.2)} tex={T`1-\left(\dfrac{\pi}{2}-1\right)=2-\dfrac{\pi}{2}`} size={52} />
      <Rw y={705} start={l(7, 0.3)} tex={T`\approx 43\%`} size={56} color={C.muted} />
      {glow > 0 && <Chip i={1} x={1280} y={690} w={420} h={140} start={reveal} glow={glow} />}
      <Sequence from={endChime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Sol2Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const oD = ease(f, l(1, 0.2), 16);
  const oB = ease(f, l(3, 0.1), 16);
  return (
    <>
      <Stage>
        <Base />
        <Shade pts={REG.outD} color={COL_CD} o={0.4 * oD} />
        <Shade pts={REG.outB} color={COL_BC} o={0.4 * oB} />
        <Polyline pts={arcD} color={C.amber} w={8} o={oD} />
        <Polyline pts={arcB} color={C.primary} w={8} o={oB} />
        <Ring p={m(A_)} color={C.red} o={pulse(f, l(4, 0.5), l(4, 0.9))} />
        <Ring p={m(C_)} color={C.red} o={pulse(f, l(4, 0.5), l(4, 0.9))} />
      </Stage>
      <Note from={l(0, 0.4)} y={125} size={50}>
        Look at each side on its own.
      </Note>
      <Box x={PX} y={250} w={860} start={l(2, 0.1)} color={C.amber}>
        <span style={{ whiteSpace: 'nowrap' }}>
          CD crossed: <Tex tex={T`1-\dfrac{\pi}{4}`} size={56} />
        </span>
      </Box>
      <Box x={PX} y={420} w={860} start={l(3, 0.3)} color={C.primary}>
        <span style={{ whiteSpace: 'nowrap' }}>
          BC crossed: <Tex tex={T`1-\dfrac{\pi}{4}`} size={56} />
        </span>
      </Box>
      <Note from={l(4, 0.3)} y={620} size={64} color={C.red}>
        Overlap? <span style={{ fontSize: 48, color: C.muted }}>(touch only at A, C)</span>
      </Note>
    </>
  );
};

const Midpoint: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = glide(f, [
    [l(0, 0.6), P1],
    [l(1, 0.35), [0.95, 0.9]],
    [l(1, 0.6), P2],
    [l(1, 0.85), [0.9, 0.1]],
    [l(1, 1.0), P3],
  ]);
  const M = mid(A_, P);
  const sq = ease(f, l(1, 0.1), 14);
  const out2 = 1 - ease(f, l(2, 0.05), 10);
  const sample = ease(f, l(2, 0.25), 18);
  const s1: Pt = [1, 0.6];
  const s2: Pt = [0.6, 1];
  const half: Pt[] = [B_, C_, D_];
  return (
    <>
      <Stage>
        <Base />
        <Shade pts={[A_, [0.5, 0], [0.5, 0.5], [0, 0.5]]} color={C.blue} o={0.3 * sq} />
        <Seg a={m(B_)} b={m(D_)} color={C.ink} w={7} dash="16 10" prog={ease(f, l(1, 0.2), 16)} />
        <Lbl p={[m([0.5, 0.5])[0] + 62, m([0.5, 0.5])[1] + 4]} text="" o={0} />
        <Shade pts={half} color={C.amber} o={0.16 * sample} />
        <Seg a={m(s1)} b={m(s2)} color={BIS} w={9} prog={sample} />
        <Dot p={m(s1)} color={BIS} r={9} o={sample} />
        <Dot p={m(s2)} color={BIS} r={9} o={sample} />
        <Seg a={m(A_)} b={m(P)} color={C.ink} w={5} dash="14 10" o={ease(f, l(0, 0.3), 10) * out2} />
        <PPt P={P} o={ease(f, l(0, 0.3), 10) * out2} />
        <Dot p={m(M)} color={BIS} r={13} o={ease(f, l(0, 0.5), 10) * out2} />
        <Lbl p={[m(M)[0] + 36, m(M)[1] + 30]} text="M" size={48} color={BIS} o={ease(f, l(0, 0.5), 10) * out2} />
        <Dot p={m([0.5, 0.5])} color={C.red} r={11} o={sq} />
      </Stage>
      <Note from={l(0, 0.45)} to={l(1, 0.15)} y={125} size={50}>
        The line goes through the midpoint M of AP.
      </Note>
      <Note from={l(1, 0.2)} to={l(2, 0)} y={125} size={50}>
        M stays in the small square at A, <span style={{ color: C.blue }}>below</span> diagonal BD.
      </Note>
      <Note from={l(2, 0.3)} y={125} size={50}>
        A line cutting both BC and CD only clips corner C: it stays on C's side of BD.
      </Note>
      <Badge x={PX} y={345} start={l(3, 0.2)} good text="never both" />
      <Rw y={490} start={l(4, 0.2)} tex={T`\left(1-\dfrac{\pi}{4}\right)+\left(1-\dfrac{\pi}{4}\right)=2-\dfrac{\pi}{2}`} size={52} x={PX - 20} />
      <Box x={PX} y={680} w={780} start={l(5, 0.2)} color={C.primary}>
        No overlap → just add
      </Box>
    </>
  );
};

/** A mini square for the trap cards. */
const Mini: React.FC<{ x: number; y: number; s: number; children?: React.ReactNode; start: number }> = ({ x, y, s, children, start }) => {
  const f = useCurrentFrame();
  const mm = (p: Pt): Pt => [x + p[0] * s, y + s - p[1] * s];
  return (
    <g opacity={ease(f, start, 10)}>
      <polygon points={pts2s(SQ.map(mm))} fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {children}
      <polygon points={pts2s(SQ.map(mm))} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};
const Card: React.FC<{ x: number; y: number; start: number; letter: string; tex: string; tex2?: string; note: string }> = ({ x, y, start, letter, tex, tex2, note }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 345, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, transform: `scale(${p})`, transformOrigin: 'center', boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      <div style={{ position: 'absolute', left: 300, top: 14, width: 560, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 56, fontWeight: 900 }}>
          <span style={{ color: C.muted }}>{letter}</span>
          <Tex tex={tex} size={52} />
          <span style={{ color: C.red }}>✗</span>
        </div>
        {tex2 && <Tex tex={tex2} size={48} />}
        <div style={{ fontSize: 44, fontWeight: 800, color: C.red, lineHeight: 1.1 }}>{note}</div>
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const S = 250;
  const CX = [60, 980];
  const CY = [120, 470];
  const mini = (cx: number, cy: number) => (p: Pt): Pt => [cx + 30 + p[0] * S, cy + 40 + S - p[1] * S];
  const redO = 0.5;
  return (
    <>
      <Card x={CX[0]} y={CY[0]} start={l(0, 0.05)} letter="A" tex={T`1-\dfrac{\pi}{4}`} note="Only side CD: BC is forgotten" />
      <Card x={CX[1]} y={CY[0]} start={l(2, 0.05)} letter="C" tex={T`\dfrac{\pi}{2}-1`} note="The lens: it misses BOTH sides" />
      <Card x={CX[0]} y={CY[1]} start={l(3, 0.05)} letter="D" tex={T`\dfrac{3}{2}-\dfrac{\pi}{4}`} tex2={T`=1-\left(\dfrac{\pi}{4}-\dfrac{1}{2}\right)`} note="Only ONE slice removed" />
      <Card x={CX[1]} y={CY[1]} start={l(5, 0.05)} letter="E" tex={T`\dfrac{\pi}{4}`} note="Inside D's circle: misses CD" />
      <Stage>
        {/* A: corner at B only */}
        <Mini x={CX[0] + 30} y={CY[0] + 40} s={S} start={l(0, 0.1)}>
          <Shade pts={REG.outD} color={C.red} o={redO} mm={mini(CX[0], CY[0])} />
          <Polyline pts={arcD} color={C.red} w={5} mm={mini(CX[0], CY[0])} />
        </Mini>
        {/* C: the lens */}
        <Mini x={CX[1] + 30} y={CY[0] + 40} s={S} start={l(2, 0.1)}>
          <Shade pts={REG.lens} color={C.red} o={redO} mm={mini(CX[1], CY[0])} />
          <Polyline pts={arcB} color={C.red} w={5} mm={mini(CX[1], CY[0])} />
          <Polyline pts={arcD} color={C.red} w={5} mm={mini(CX[1], CY[0])} />
        </Mini>
        {/* D: the square minus ONE slice */}
        <Mini x={CX[0] + 30} y={CY[1] + 40} s={S} start={l(3, 0.1)}>
          <Shade pts={SQ} color={C.red} o={redO} mm={mini(CX[0], CY[1])} />
          <Shade pts={REG.sliceD} color="#ffffff" o={1} mm={mini(CX[0], CY[1])} />
          <Polyline pts={arcB} color={C.red} w={5} mm={mini(CX[0], CY[1])} />
          <Seg a={mini(CX[0], CY[1])(A_)} b={mini(CX[0], CY[1])(C_)} color={C.red} w={4} dash="10 8" />
        </Mini>
        {/* E: D's quarter disc */}
        <Mini x={CX[1] + 30} y={CY[1] + 40} s={S} start={l(5, 0.1)}>
          <Shade pts={REG.discD} color={C.red} o={redO} mm={mini(CX[1], CY[1])} />
          <Polyline pts={arcD} color={C.red} w={5} mm={mini(CX[1], CY[1])} />
        </Mini>
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Base />
        <Bis P={P1} />
        <PPt P={P1} />
        <SideMark a={A_} b={B_} color={C.amber} o={ease(f, l(1, 0.3), 12)} dash="2 22" />
        <SideMark a={C_} b={D_} color={C.amber} o={ease(f, l(1, 0.3), 12)} dash="2 22" />
      </Stage>
      <Note from={l(0, 0.3)} y={170} size={52}>
        Same square, same random point P.
      </Note>
      <Box x={PX} y={340} w={870} start={l(1, 0.1)} color={C.violet}>
        <Tex tex={T`P(\text{crosses }AB\text{ or }CD)=\ ?`} size={52} />
      </Box>
    </>
  );
};
const Try2 = Pause('P(the bisector crosses AB or CD) = ?', P1, 'ab-cd');

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const aOn = ease(f, l(0, 0.3), 10);
  const inB = ease(f, l(1, 0.2), 16);
  const outD = ease(f, l(2, 0.3), 16);
  const left = ease(f, l(3, 0.3), 16);
  const fadeBoth = ease(f, l(3, 0.2), 14);
  const reveal = l(6, 0.4);
  const endChime = Math.max(reveal, l(6, 0.97) - 20);
  const glow = ease(f, reveal, 14);
  return (
    <>
      <Stage>
        <Base />
        <Shade pts={REG.discB} color={NA} o={0.3 * inB * (1 - fadeBoth)} />
        <Shade pts={REG.outD} color={COL_CD} o={0.35 * outD * (1 - fadeBoth)} />
        <Shade pts={REG.outB} color="#8a91a0" o={0.35 * left} />
        <Outline pts={REG.outB} color="#5b6270" w={7} dash="12 9" o={left} />
        <Polyline pts={arcB} color={C.primary} w={8} o={inB} />
        <Polyline pts={arcD} color={C.amber} w={8} o={outD} />
        <Dot p={m(A_)} color={NA} r={19} o={aOn} />
        <SideMark a={A_} b={B_} color={C.amber} o={0.9 * aOn} dash="2 22" />
        <SideMark a={C_} b={D_} color={C.amber} o={0.9 * ease(f, l(2, 0.1), 10)} dash="2 22" />
      </Stage>
      <Rw y={125} start={l(0, 0.4)} tex={T`AB\text{ crossed}\iff BP<1`} size={52} />
      <Note from={l(1, 0.3)} y={225} size={48} color={NA}>
        P inside B's circle
      </Note>
      <Rw y={310} start={l(2, 0.4)} tex={T`CD\text{ crossed}\iff DP>1`} size={52} />
      <Note from={l(3, 0.4)} y={420} size={48} color={'#5b6270'}>
        Misses both: inside D's circle, outside B's
      </Note>
      <Rw y={545} start={l(5, 0.1)} tex={T`\dfrac{\pi}{4}-\left(\dfrac{\pi}{2}-1\right)=1-\dfrac{\pi}{4}`} size={52} />
      <Rw y={700} start={l(6, 0.05)} tex={T`1-\left(1-\dfrac{\pi}{4}\right)=\dfrac{\pi}{4}`} size={56} color={C.green} />
      {glow > 0 && (
        <div style={{ position: 'absolute', left: 1500, top: 680, opacity: glow, transform: `scale(${0.7 + 0.3 * glow})`, transformOrigin: 'left center', fontSize: 64, fontWeight: 900, color: '#12843b', background: 'rgba(33,196,93,0.18)', border: `5px solid ${C.green}`, borderRadius: 22, padding: '8px 30px', boxShadow: `0 0 ${30 * glow}px rgba(33,196,93,0.6)` }}>
          ✓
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
  const dots = ease(f, l(0, 0.5), 10);
  const chip = (i: number, text: string, color: string) => (
    <div key={i} style={{ position: 'absolute', left: PX + 40, top: 430 + i * 120, width: 780, boxSizing: 'border-box', textAlign: 'center', fontSize: 52, fontWeight: 900, padding: '12px 20px', background: C.card, border: `6px solid ${color}`, borderRadius: 26, ...fadeUp(f, l(2, 0.1) + i * 14) }}>
      {text}
    </div>
  );
  return (
    <>
      <Stage>
        <Base />
        <Bis P={P1} ap={1} mark={1} />
        <PPt P={P1} />
        <LitBoth P={P1} />
        <Dot p={m(D_)} color={NA} r={18} o={dots} />
        <Dot p={m(C_)} color={NP} r={18} o={dots} />
      </Stage>
      <Box x={PX + 40} y={130} w={780} start={l(0, 0.3)} color={C.violet}>
        crossed <span style={{ color: C.violet }}>⇔</span> one end <span style={{ color: NA }}>nearer A</span>, the other <span style={{ color: NP }}>nearer P</span>
      </Box>
      {chip(0, 'test the corners', C.blue)}
      {chip(1, 'shade the regions', C.primary)}
      {chip(2, 'area = probability', C.violet)}
      <SignOff start={l(3, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-test': Test,
  'sol1-corners': Corners,
  'sol1-lens': Lens,
  'sol2-corners': Sol2Corners,
  'sol2-midpoint': Midpoint,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): square, P at P1, AP and its bisector, CD glowing green, BC outlined with a "?".
export const Thumb: React.FC = () => {
  const s = 440;
  const tm = (p: Pt): Pt => [100 + p[0] * s, 560 - p[1] * s];
  const [b0, b1] = bisSeg(P1);
  const sq = SQ.map(tm);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: C.red }}>Never</span>, 'Both', 'Sides?']}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <polygon points={pts2s(sq)} fill="#fff" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <line x1={tm(C_)[0]} y1={tm(C_)[1]} x2={tm(D_)[0]} y2={tm(D_)[1]} stroke={C.green} strokeWidth={46} opacity={0.3} strokeLinecap="round" />
        <line x1={tm(C_)[0]} y1={tm(C_)[1]} x2={tm(D_)[0]} y2={tm(D_)[1]} stroke={C.green} strokeWidth={18} strokeLinecap="round" />
        <line x1={tm(B_)[0]} y1={tm(B_)[1]} x2={tm(C_)[0]} y2={tm(C_)[1]} stroke={C.amber} strokeWidth={16} strokeLinecap="round" strokeDasharray="2 24" />
        <line x1={tm(A_)[0]} y1={tm(A_)[1]} x2={tm(P1)[0]} y2={tm(P1)[1]} stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" />
        <line x1={tm(b0)[0]} y1={tm(b0)[1]} x2={tm(b1)[0]} y2={tm(b1)[1]} stroke={BIS} strokeWidth={10} strokeLinecap="round" />
        <circle cx={tm(P1)[0]} cy={tm(P1)[1]} r={15} fill={C.ink} />
        <Lbl p={[tm(P1)[0] + 6, tm(P1)[1] - 38]} text="P" size={52} />
        <Lbl p={[58, 590]} text="A" size={52} />
        <Lbl p={[598, 590]} text="B" size={52} />
        <Lbl p={[598, 100]} text="C" size={52} />
        <Lbl p={[58, 100]} text="D" size={52} />
        <Lbl p={[628, 340]} text="?" size={90} color={C.red} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
