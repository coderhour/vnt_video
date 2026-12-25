import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-25-triangle-from-three-medians';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up): same construction as verify.py's build(10, 21, 17) ----------
const sidesOf = (ma: number, mb: number, mc: number) => {
  const f = (k: number, m: number, n: number) => (2 / 3) * Math.sqrt(2 * m * m + 2 * n * n - k * k);
  return [f(ma, mb, mc), f(mb, ma, mc), f(mc, ma, mb)];
};
const [SA, SB, SC] = sidesOf(10, 21, 17);
const BX = (SA * SA + SC * SC - SB * SB) / (2 * SA);
const A: Pt = [BX, Math.sqrt(SC * SC - BX * BX)];
const B: Pt = [0, 0];
const Cc: Pt = [SA, 0];
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const D = mid(B, Cc);
const E = mid(A, Cc);
const F = mid(A, B);
const G: Pt = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3];
const Pp: Pt = [2 * D[0] - G[0], 2 * D[1] - G[1]];
const H: Pt = [2 * E[0] - F[0], 2 * E[1] - F[1]];
const M: Pt = mid(D, H);

type Mp = (p: Pt) => Pt;
const MA: Mp = (p) => [80 + 40 * p[0], 600 - 40 * p[1]];
const MB: Mp = (p) => [80 + 34 * p[0], 640 - 34 * p[1]];
const MH: Mp = (p) => [120 + 44 * p[0], 640 - 44 * p[1]];
const MT: Mp = (p) => [70 + 20 * p[0], 640 - 20 * p[1]];
const PTS: Record<string, Pt> = { A, B, C: Cc, D, E, F, G, H, P: Pp, M };
const OFF: Record<string, Pt> = { A: [0, -36], B: [-38, 14], C: [38, 14], D: [0, 54], E: [40, -30], F: [-42, -8], G: [36, -22], H: [42, -8], P: [0, 56], M: [34, -38] };
const MEDS = [
  { a: A, b: D, c: C.amber, n: '10' },
  { a: B, b: E, c: C.blue, n: '21' },
  { a: Cc, b: F, c: C.violet, n: '17' },
];
const CHIPS: Pt[] = [[11.3, 1.5], [16.2, 5.0], [17.7, 1.2]];

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 7, p = 1, o = 1, dash }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={o} />;
const Lbl: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number; w?: number }> = ({ p, t, color = C.ink, size = 48, o = 1, w = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={w} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );
const Chip: React.FC<{ p: Pt; t: string; color: string; o?: number; size?: number; scale?: number }> = ({ p, t, color, o = 1, size = 44, scale = 1 }) => {
  if (o <= 0) return null;
  const w = t.length * size * 0.62 + 34;
  const h = size + 20;
  return (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) scale(${scale})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={color} />
      <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
};
/** Equal-length tick marks (n strokes) across the middle of a→b. */
const Tk: React.FC<{ a: Pt; b: Pt; n: number; color?: string; o?: number }> = ({ a, b, n, color = C.ink, o = 1 }) => {
  if (o <= 0) return null;
  const m = mid(a, b);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const nn: Pt = [-d[1], d[0]];
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {range(n).map((i) => {
        const s = (i - (n - 1) / 2) * 13;
        return <line key={i} x1={m[0] + d[0] * s - nn[0] * 16} y1={m[1] + d[1] * s - nn[1] * 16} x2={m[0] + d[0] * s + nn[0] * 16} y2={m[1] + d[1] * s + nn[1] * 16} />;
      })}
    </g>
  );
};
/** Ticks on both halves of a side (the midpoint splits it). */
const Half: React.FC<{ a: Pt; b: Pt; n: number; color?: string; o?: number }> = ({ a, b, n, color, o }) => (
  <>
    <Tk a={a} b={mid(a, b)} n={n} color={color} o={o} />
    <Tk a={mid(a, b)} b={b} n={n} color={color} o={o} />
  </>
);
/** "These two are parallel" chevrons in the middle of a→b. */
const Par: React.FC<{ a: Pt; b: Pt; color?: string; o?: number }> = ({ a, b, color = C.ink, o = 1 }) => {
  if (o <= 0) return null;
  const m = mid(a, b);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const nn: Pt = [-d[1], d[0]];
  return (
    <g opacity={o} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[-9, 9].map((k) => {
        const c: Pt = [m[0] + d[0] * k, m[1] + d[1] * k];
        return <path key={k} d={`M ${c[0] - d[0] * 9 + nn[0] * 14} ${c[1] - d[1] * 9 + nn[1] * 14} L ${c[0] + d[0] * 9} ${c[1] + d[1] * 9} L ${c[0] - d[0] * 9 - nn[0] * 14} ${c[1] - d[1] * 9 - nn[1] * 14}`} />;
      })}
    </g>
  );
};
const RightAngle: React.FC<{ at: Pt; o: number; mirror?: boolean }> = ({ at: p, o, mirror }) =>
  o <= 0 ? null : <path d={mirror ? `M ${p[0] + 26} ${p[1]} L ${p[0] + 26} ${p[1] - 26} L ${p[0]} ${p[1] - 26}` : `M ${p[0] - 26} ${p[1]} L ${p[0] - 26} ${p[1] - 26} L ${p[0]} ${p[1] - 26}`} stroke={C.ink} strokeWidth={5} fill="none" opacity={o} />;
const Letters: React.FC<{ m: Mp; show: Record<string, number> }> = ({ m, show }) => (
  <>
    {Object.entries(show).map(([k, o]) => {
      const p = m(PTS[k]);
      return <Lbl key={k} p={[p[0] + OFF[k][0], p[1] + OFF[k][1]]} t={k} o={o} />;
    })}
  </>
);
/** Triangle ABC with its three coloured medians (opacity each), the number chips and the point letters. */
const Base: React.FC<{ m: Mp; med?: [number, number, number]; chips?: number; fill?: number; letters?: Record<string, number>; medW?: number }> = ({ m, med = [1, 1, 1], chips = 0, fill = 1, letters = {}, medW = 7 }) => (
  <>
    <Shade pts={[A, B, Cc].map(m)} color={C.card} o={fill} />
    {MEDS.map((d, i) => <Seg key={i} a={m(d.a)} b={m(d.b)} color={d.c} w={medW} o={med[i]} />)}
    <path d={`M ${[A, B, Cc].map(m).map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    {MEDS.map((d, i) => <Chip key={i} p={MA(CHIPS[i])} t={d.n} color={d.c} o={chips * med[i]} />)}
    <Letters m={m} show={letters} />
  </>
);
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color = C.muted, size = 40, w = 700, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 8)) }}>{children}</Text>;
};
const QUESTION = (on1: number, on2: number, f: number) => (
  <>
    A triangle has <Mark on={on1}>medians of lengths 10, 17, and 21</Mark>. What is the <Mark on={on2}>area</Mark> of the triangle?
  </>
);
const Choices5: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {['84', '98', '112', '126', '168'].map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), width: 330, background: C.card, borderRadius: 18, padding: '8px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 34, marginRight: 16 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = at(scene, 0, 0.6);
  const s1 = at(scene, 1, 0.05);
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  const flash = ease(f, s1, 8) * (0.55 + 0.45 * pulse);
  return (
    <>
      <Stage>
        <Base m={MA} chips={1} />
        {[[A, B], [B, Cc], [Cc, A]].map(([p, q], i) => <Seg key={i} a={MA(p as Pt)} b={MA(q as Pt)} color={C.red} w={11} o={flash} />)}
        {MEDS.map((d, i) => <Chip key={i} p={MA(CHIPS[i])} t={d.n} color={d.c} o={ease(f, s1, 8)} scale={1 + 0.12 * pulse} />)}
      </Stage>
      <div style={{ position: 'absolute', left: 1180, top: 170, fontSize: 230, fontWeight: 900, color: C.ink, opacity: ease(f, 3, 8), transform: `scale(${0.7 + 0.3 * ease(f, 3, 12)})`, textDecoration: f > strike ? 'line-through' : 'none', textDecorationColor: C.red, textDecorationThickness: 18 }}>
        <span style={{ color: f > strike ? C.red : C.ink }}>84?</span>
      </div>
      <Text x={1180} y={480} w={700} size={64} weight={900} color={C.red} style={fadeUp(f, s1)}>not these!</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><Base m={MA} chips={1} /></Stage>
      <div style={{ position: 'absolute', left: 1130, top: 130, width: 750, background: C.card, borderRadius: 32, padding: '32px 40px', fontSize: 46, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        {QUESTION(at(scene, 1, 0.45), at(scene, 2, 0.3), f)}
      </div>
      <Choices5 x={1130} y={430} start={(i) => at(scene, 2, 0.5 + i * 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = [at(scene, 0, 0.12), at(scene, 0, 0.55), at(scene, 0, 0.75)];
  const op = on.map((s) => 0.18 + 0.82 * ease(f, s, 12)) as [number, number, number];
  const pulse = 0.5 + 0.5 * Math.sin((f - at(scene, 1)) / 5);
  const q = ease(f, at(scene, 1, 0.45), 10);
  const sides: [Pt, Pt][] = [[B, Cc], [Cc, A], [A, B]];
  return (
    <>
      <Stage>
        <Shade pts={[A, B, Cc].map(MA)} color={C.card} o={1} />
        <Shade pts={[A, B, Cc].map(MA)} color={C.primary} o={0.14 * ease(f, at(scene, 1, 0.55), 16)} />
        <Base m={MA} fill={0} med={op} medW={7 + 3 * ease(f, at(scene, 1), 6) * pulse} chips={ease(f, at(scene, 0, 0.12), 10)} />
        {sides.map(([p, q2], i) => <Half key={i} a={MA(p)} b={MA(q2)} n={i + 1} color={MEDS[i].c} o={ease(f, on[i] + 8, 10)} />)}
        {sides.map(([p, q2], i) => {
          const m = MA(mid(p, q2));
          const out: Pt = i === 0 ? [0, 54] : i === 1 ? [48, 30] : [-48, -26];
          return <Chip key={i} p={[m[0] + out[0], m[1] + out[1]]} t="?" color={C.muted} o={q} size={44} />;
        })}
      </Stage>
      <Text x={1130} y={300} w={750} size={72} weight={900} style={fadeUp(f, at(scene, 1, 0.5))}>area = ?</Text>
    </>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number }> = ({ x, y, w, size = 42 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '26px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>{QUESTION(9999, 9999, f)}</div>;
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage><Base m={MA} chips={1} /></Stage>
    <QCard x={1130} y={90} w={750} size={40} />
    <Countdown scene={scene} seconds={5} x={1500} y={575} tick={TICK} />
  </>
);

const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 10) => ease(f, at(scene, i, t), d);
  const letters = { A: o(0, 0.1), B: o(0, 0.25), C: o(0, 0.4), D: o(0, 0.55), E: o(0, 0.7), F: o(0, 0.85), G: o(1, 0.05, 8) };
  const g = o(1, 0.05, 8);
  const [pa, pb, pc, pd, pe, pf, pg] = [A, B, Cc, D, E, F, G].map(MA);
  return (
    <>
      <Stage>
        <Shade pts={[A, B, Cc].map(MA)} color={C.card} o={1} />
        <Shade pts={[G, D, E].map(MA)} color={C.primary} o={0.34 * o(3, 0.05, 16)} />
        <Shade pts={[G, A, B].map(MA)} color="#ec4899" o={0.2 * o(3, 0.05, 16)} />
        <Base m={MA} fill={0} chips={1 - g} letters={letters} />
        <Half a={pb} b={pc} n={1} o={o(0, 0.55)} /><Half a={pc} b={pa} n={2} o={o(0, 0.7)} /><Half a={pa} b={pb} n={3} o={o(0, 0.85)} />
        <circle cx={pg[0]} cy={pg[1]} r={12} fill={C.ink} opacity={g} />
        <Lbl p={[(pa[0] + pg[0]) / 2 + 70, (pa[1] + pg[1]) / 2]} t="long" size={42} color={C.amber} o={o(1, 0.45)} />
        <Lbl p={[(pg[0] + pd[0]) / 2 - 82, (pg[1] + pd[1]) / 2 + 26]} t="short" size={42} color={C.amber} o={o(1, 0.7)} />
        <Seg a={pd} b={pe} color={C.ink} w={7} p={o(2, 0.1, 14)} dash="12 9" />
        <Par a={pd} b={pe} o={o(2, 0.45)} /><Par a={pa} b={pb} o={o(2, 0.45)} />
        {/* triangles GDE and GAB: matching sides light in pairs */}
        <Seg a={pg} b={pd} color={C.primary} w={12} o={o(3, 0.3)} /><Seg a={pg} b={pa} color="#ec4899" w={12} o={o(3, 0.3)} />
        <Seg a={pg} b={pe} color={C.primary} w={12} o={o(3, 0.65)} /><Seg a={pg} b={pb} color="#ec4899" w={12} o={o(3, 0.65)} />
        {/* AD as a bar of three equal parts */}
        {range(3).map((i) => <rect key={i} x={1130 + i * 240} y={700} width={240} height={64} fill={C.amber} opacity={(i < 2 ? 0.95 : 0.55) * o(4, 0.1, 14)} stroke={C.bg} strokeWidth={4} />)}
      </Stage>
      <Eq x={1130} y={100} tex="DE=\dfrac12\,AB" start={at(scene, 2, 0.55)} />
      <Eq x={1130} y={250} tex="GD=\dfrac12\,GA" start={at(scene, 3, 0.35)} color={C.primary} />
      <Eq x={1130} y={400} tex="GE=\dfrac12\,GB" start={at(scene, 3, 0.7)} color={C.primary} />
      <Eq x={1130} y={550} tex="\dfrac{2}{3}\ \text{long}\qquad\dfrac13\ \text{short}" start={at(scene, 4, 0.1)} color={C.amber} />
      <Text x={1130} y={780} w={720} size={44} weight={800} color={C.amber} style={fadeUp(f, at(scene, 4, 0.2))}>AD, cut in three equal parts</Text>
    </>
  );
};

const Third: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const fa: Pt = [A[0], 0];
  const fg: Pt = [G[0], 0];
  return (
    <>
      <Stage>
        <Shade pts={[A, B, Cc].map(MA)} color={C.card} o={1} />
        <Shade pts={[G, B, Cc].map(MA)} color={C.blue} o={0.28 * o(0, 0.02, 16)} />
        <Base m={MA} fill={0} med={[1, 0.35, 0.35]} letters={{ A: 1, B: 1, C: 1, D: 1, G: 1 }} />
        <Seg a={MA(A)} b={MA(fa)} color={C.muted} w={5} dash="10 9" p={o(0, 0.35, 16)} />
        <Seg a={MA(G)} b={MA(fg)} color={C.muted} w={5} dash="10 9" p={o(0, 0.55, 16)} />
        <circle cx={MA(G)[0]} cy={MA(G)[1]} r={12} fill={C.ink} />
        <Lbl p={[MA(fa)[0] + 62, MA(A)[1] + 190]} t="tall" size={42} color={C.muted} o={o(0, 0.4)} />
        <Lbl p={[MA(fg)[0] - 76, MA(G)[1] + 62]} t="short" size={42} color={C.muted} o={o(0, 0.6)} />
      </Stage>
      <Eq x={1130} y={140} tex="GD=\dfrac13\,AD" start={at(scene, 0, 0.25)} color={C.amber} />
      <Text x={1130} y={300} w={750} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.5))}>same base, 1/3 of the height</Text>
      <Eq x={1130} y={460} tex="\text{area } GBC=\dfrac13\,\text{area } ABC" start={at(scene, 1, 0.45)} color={C.blue} size={50} />
    </>
  );
};

const rot = (p: Pt, c: Pt, a: number): Pt => {
  const [x, y] = [p[0] - c[0], p[1] - c[1]];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};
const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const spin = interpolate(f, [at(scene, 0, 0.55), at(scene, 1, 0.35)], [0, 1], clamp);
  const sp = spin * spin * (3 - 2 * spin);
  const ang = -Math.PI * sp; // counter-clockwise on screen: C swings up and over, like a true half turn
  const pD = MA(D);
  const movedC = rot(MA(Cc), pD, ang);
  const movedG = rot(MA(G), pD, ang);
  const [pB, pG, pC, pP] = [B, G, Cc, Pp].map(MA);
  const done = f > at(scene, 1, 0.4);
  return (
    <>
      <Stage>
        <Base m={MA} med={[0.3, 0.3, 0.3]} fill={0.5} letters={{ A: 1, B: 1, C: 1, G: 1 }} />
        <Lbl p={[pD[0] + 40, pD[1] + 36]} t="D" />
        <Shade pts={[G, B, D].map(MA)} color={C.blue} o={0.3} />
        <Shade pts={[pG, movedG, movedC, pD].length ? [pG, pD, pC] : []} color={C.blue} o={0.12 * (1 - spin)} />
        <Seg a={pG} b={pD} color={C.ink} w={9} p={o(0, 0.2)} />
        <path d={`M ${pG.join(' ')} L ${pD.join(' ')} L ${pC.join(' ')} Z`} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="10 9" opacity={ease(f, at(scene, 0, 0.5), 8) * 0.8} />
        <path d={`M ${movedG.join(' ')} L ${pD.join(' ')} L ${movedC.join(' ')} Z`} fill={C.blue} fillOpacity={0.3} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={o(0, 0.45, 6)} />
        <Lbl p={[movedC[0] + 36 * (1 - sp), movedC[1] + 14]} t="C" color={C.blue} o={o(0, 0.5, 6) * Math.min(1, sp * 8) * (1 - o(1, 0.55, 8))} />
        <circle cx={pB[0]} cy={pB[1]} r={26} fill="none" stroke={C.red} strokeWidth={6} opacity={o(1, 0.4, 8) * (1 - o(1, 0.9, 10))} />
        <Lbl p={[pP[0], pP[1] + 54]} t="P" o={o(1, 0.6)} />
        <path d={`M ${pG.join(' ')} L ${pB.join(' ')} L ${pP.join(' ')} Z`} fill="none" stroke={C.ink} strokeWidth={11} strokeLinejoin="round" opacity={o(2, 0.1)} />
        <Seg a={pB} b={pG} color={C.blue} w={13} o={o(3, 0.3)} />
        <Seg a={pP} b={pB} color={C.violet} w={13} o={o(4, 0.3)} />
        <Seg a={pG} b={pC} color={C.violet} w={9} dash="4 11" o={o(4, 0.3) * (done ? 1 : 0)} />
        <Seg a={pG} b={pD} color={C.amber} w={13} o={o(5, 0.3)} /><Seg a={pD} b={pP} color={C.amber} w={13} o={o(5, 0.3)} />
        <Tk a={pG} b={pD} n={1} o={o(5, 0.45)} color={C.amber} /><Tk a={pD} b={pP} n={1} o={o(5, 0.45)} color={C.amber} />
      </Stage>
      <Eq x={1130} y={110} tex="GBP=\dfrac13\ \text{of } ABC" start={at(scene, 2, 0.4)} />
      <Eq x={1130} y={250} tex="BG=\dfrac23\ \text{of } 21" start={at(scene, 3, 0.45)} color={C.blue} />
      <Eq x={1130} y={380} tex="BP=GC=\dfrac23\ \text{of } 17" start={at(scene, 4, 0.45)} color={C.violet} />
      <Eq x={1130} y={510} tex="GP=\dfrac13+\dfrac13=\dfrac23\ \text{of } 10" start={at(scene, 5, 0.45)} color={C.amber} size={52} />
    </>
  );
};

/** The 10-17-21 triangle: base 21, apex (6, 8). */
const T1: Pt[] = [[0, 0], [21, 0], [6, 8]];
const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const big = (p: Pt): Pt => [1130 + 20 * p[0], 470 - 20 * p[1]];
  const small = (p: Pt): Pt => [1590 + (40 / 3) * p[0], 470 - (40 / 3) * p[1]];
  const path = (m: Mp) => `M ${T1.map(m).map((p) => p.join(' ')).join(' L ')} Z`;
  const [pB, pG, pP] = [B, G, Pp].map(MA);
  return (
    <>
      <Stage>
        <Base m={MA} med={[0.25, 0.25, 0.25]} fill={0.5} />
        <path d={`M ${pG.join(' ')} L ${pB.join(' ')} L ${pP.join(' ')} Z`} fill={C.blue} fillOpacity={0.22} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
        <path d={path(big)} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" opacity={o(0, 0.1)} />
        <Seg a={big(T1[0])} b={big(T1[1])} color={C.blue} w={10} o={o(0, 0.1)} /><Seg a={big(T1[0])} b={big(T1[2])} color={C.amber} w={10} o={o(0, 0.1)} /><Seg a={big(T1[1])} b={big(T1[2])} color={C.violet} w={10} o={o(0, 0.1)} />
        <Lbl p={[big([10.5, 0])[0], 470 + 52]} t="21" color={C.blue} o={o(0, 0.2)} />
        <Lbl p={[big([2.4, 4.4])[0] - 34, big([2.4, 4.4])[1] - 8]} t="10" color={C.amber} o={o(0, 0.2)} />
        <Lbl p={[big([13.5, 4])[0] + 46, big([13.5, 4])[1] - 10]} t="17" color={C.violet} o={o(0, 0.2)} />
        <path d={path(small)} fill={C.blue} fillOpacity={0.22} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" opacity={o(0, 0.45)} />
        <Seg a={[1330, 275]} b={[1730, 275]} color={C.ink} w={7} p={o(0, 0.6, 16)} />
        <path d="M 1706 257 L 1734 275 L 1706 293" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" opacity={o(0, 0.8, 6)} />
      </Stage>
      <Eq x={1450} y={110} tex="\times\dfrac23" start={at(scene, 0, 0.6)} size={60} />
      <Eq x={1130} y={570} tex="\dfrac23\times\dfrac23=\dfrac49" start={at(scene, 1, 0.45)} color={C.primary} />
      <Text x={1130} y={720} w={750} size={44} weight={800} color={C.blue} style={fadeUp(f, at(scene, 1, 0.55))}>small = <span style={{ color: C.ink }}>4/9</span> of the big one</Text>
    </>
  );
};

const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const m = MH;
  const [pl, pr, pt] = T1.map(m);
  const foot: Pt = [pt[0], pl[1]];
  const gap = 46 * (o(1, 0.1, 18) - o(2, 0.05, 18));
  const L = [pl, foot, pt].map((p): Pt => [p[0] - gap, p[1]]);
  const R = [foot, pr, pt].map((p): Pt => [p[0] + gap, p[1]]);
  const tri = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
  return (
    <>
      <Stage>
        <path d={tri(L)} fill={C.amber} fillOpacity={0.14} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d={tri(R)} fill={C.violet} fillOpacity={0.14} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <Seg a={pt} b={foot} color={C.muted} w={5} dash="10 9" o={o(0, 0.3) * (1 - o(1, 0.1, 6))} />
        <Lbl p={[foot[0] + 40, (pt[1] + foot[1]) / 2]} t="?" color={C.muted} o={o(0, 0.45) * (1 - o(1, 0.1, 6))} />
        <Seg a={L[1]} b={L[2]} color={C.ink} w={7} o={o(1, 0.1)} /><Seg a={R[0]} b={R[2]} color={C.ink} w={7} o={o(1, 0.1)} />
        <RightAngle at={[L[1][0], L[1][1]]} o={o(1, 0.4)} /><RightAngle at={R[0]} mirror o={o(1, 0.4)} />
        <Lbl p={[L[1][0] - 34, (pt[1] + foot[1]) / 2 - 2]} t="8" size={46} o={o(2, 0.3)} />
        <Lbl p={[(pl[0] + foot[0]) / 2 - gap, pl[1] + 52]} t="6" color={C.amber} o={o(2, 0.5)} />
        <Lbl p={[(pr[0] + foot[0]) / 2 + gap, pr[1] + 52]} t="15" color={C.violet} o={o(2, 0.5)} />
        <Lbl p={[(pl[0] + pt[0]) / 2 - 58 - gap, (pl[1] + pt[1]) / 2 - 8]} t="10" color={C.amber} o={o(0, 0.2)} />
        <Lbl p={[(pr[0] + pt[0]) / 2 + 66 + gap, (pr[1] + pt[1]) / 2 - 8]} t="17" color={C.violet} o={o(0, 0.2)} />
        <Lbl p={[(pl[0] + pr[0]) / 2, 640 + 100]} t="21" color={C.blue} o={o(0, 0.1) * (1 - o(2, 0.5, 6))} />
        <Seg a={[pl[0], 640 + 100]} b={[pr[0], 640 + 100]} color={C.blue} w={5} o={o(2, 0.7) * 0} />
      </Stage>
      <Eq x={1130} y={150} tex="6,\ 8,\ 10" start={at(scene, 1, 0.3)} color={C.amber} />
      <Eq x={1130} y={260} tex="8,\ 15,\ 17" start={at(scene, 1, 0.6)} color={C.violet} />
      <Eq x={1130} y={400} tex="6+15=21" start={at(scene, 2, 0.6)} color={C.blue} />
      <Eq x={1130} y={530} tex="\dfrac12\times21\times8=84" start={at(scene, 3, 0.4)} color={C.ink} />
      <Note x={1130} y={700} start={at(scene, 3, 0.6)} size={48} w={790}>84 = area with sides 10, 17, 21</Note>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [pB, pG, pP] = [B, G, Pp].map(MA);
  return (
    <>
      <Stage>
        <Base m={MA} med={[0.25, 0.25, 0.25]} letters={{ A: 1, B: 1, C: 1 }} />
        <path d={`M ${pG.join(' ')} L ${pB.join(' ')} L ${pP.join(' ')} Z`} fill={C.blue} fillOpacity={0.24} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
        <Lbl p={[pP[0], pP[1] + 54]} t="P" />
      </Stage>
      <Eq x={1130} y={80} tex="GBP=\dfrac49\ \text{of } 84" start={at(scene, 0, 0.3)} />
      <Note x={1130} y={210} start={at(scene, 0, 0.45)} size={48} w={790}>84 = area with sides 10, 17, 21</Note>
      <Eq x={1130} y={305} tex="ABC=3\times GBP" start={at(scene, 0, 0.75)} />
      <Eq x={1130} y={420} tex="3\times\dfrac49=\dfrac43" start={at(scene, 1, 0.4)} color={C.primary} />
      <Eq x={1130} y={550} tex="\dfrac43\times84=112" start={at(scene, 2, 0.35)} color={C.green} size={64} />
      <Answer x={1740} y={600} value="C" start={at(scene, 2, 1)} chime={CHIME} />
    </>
  );
};

const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const m = MB;
  const [pa, pb, pc, pd, pe, pf, ph] = [A, B, Cc, D, E, F, H].map(m);
  const sh = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const s1 = ease(f, at(scene, 3, 0.35), 40), s2 = ease(f, at(scene, 4, 0.45), 40);
  const d1: Pt = [pd[0] - pb[0], pd[1] - pb[1]];
  const d2: Pt = [pa[0] - pf[0], pa[1] - pf[1]];
  const sk = (p: Pt, d: Pt, k: number): Pt => [p[0] + d[0] * k, p[1] + d[1] * k];
  const tgt = (p: Pt): Pt => [1280 + 16 * p[0], 330 - 16 * p[1]];
  return (
    <>
      <Stage>
        <Shade pts={[A, B, Cc].map(m)} color={C.card} o={1} />
        <Shade pts={[B, D, H, E].map(m)} color={C.blue} o={0.18 * o(3, 0.05) * (1 - o(4, 0.05))} />
        <Shade pts={[A, F, Cc, H].map(m)} color={C.violet} o={0.16 * o(4, 0.05)} />
        <Base m={m} fill={0} med={[1, 1, 1]} letters={{ A: 1, B: 1, C: 1, D: 1, E: 1, F: 1, H: o(2, 0.3, 8) }} medW={6} />
        <Seg a={pf} b={pe} color={C.ink} w={7} dash="12 9" p={o(1, 0.1, 16)} />
        <Par a={pf} b={pe} o={o(1, 0.5)} /><Par a={pb} b={pc} o={o(1, 0.5)} />
        <Seg a={pe} b={ph} color={C.ink} w={7} dash="12 9" p={o(2, 0.1, 18)} />
        <Tk a={pf} b={pe} n={1} o={o(2, 0.5)} /><Tk a={pe} b={ph} n={1} o={o(2, 0.5)} />
        <Seg a={pd} b={ph} color={C.blue} w={7} dash="12 9" o={o(3, 0.1) * (1 - 0)} />
        <Seg a={pa} b={pc} color={C.ink} w={6} o={o(4, 0.1)} /><Seg a={pf} b={ph} color={C.ink} w={6} o={o(4, 0.1)} />
        <Tk a={pa} b={pe} n={2} o={o(4, 0.3)} /><Tk a={pe} b={pc} n={2} o={o(4, 0.3)} />
        <Seg a={sk(pb, d1, s1)} b={sk(pe, d1, s1)} color={C.blue} w={11} o={o(3, 0.3, 4)} />
        <Seg a={sk(pf, d2, s2)} b={sk(pc, d2, s2)} color={C.violet} w={11} o={o(4, 0.55, 4)} />
        <Seg a={pa} b={ph} color={C.violet} w={9} o={o(4, 0.9)} />
        <Seg a={pa} b={pd} color={C.amber} w={11} o={o(5, 0.1)} /><Seg a={pd} b={ph} color={C.blue} w={11} o={o(5, 0.1)} />
        <path d={`M ${pa.join(' ')} L ${pd.join(' ')} L ${ph.join(' ')} Z`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" opacity={o(5, 0.4)} />
        <Lbl p={[(pd[0] + ph[0]) / 2 - 10, (pd[1] + ph[1]) / 2 + 52]} t="21" color={C.blue} o={o(3, 0.75)} />
        <Lbl p={[(pa[0] + ph[0]) / 2 + 10, (pa[1] + ph[1]) / 2 - 46]} t="17" color={C.violet} o={o(4, 0.9)} />
        <Lbl p={[pa[0] - 86, (pa[1] + pd[1]) / 2 - 90]} t="10" color={C.amber} o={o(5, 0.15)} />
        {/* target sketch */}
        <g opacity={o(0, 0.25)}>
          <path d={`M ${T1.map(tgt).map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeDasharray="12 9" />
          <Lbl p={[tgt([10.5, 0])[0], tgt([0, 0])[1] + 40]} t="21" color={C.blue} size={44} />
          <Lbl p={[tgt([2.4, 4.4])[0] - 40, tgt([2.4, 4.4])[1]]} t="10" color={C.amber} size={44} />
          <Lbl p={[tgt([13.5, 4])[0] + 46, tgt([13.5, 4])[1]]} t="17" color={C.violet} size={44} />
        </g>
      </Stage>
      <Text x={1280} y={395} w={600} size={40} weight={900} color={C.muted} style={fadeUp(f, at(scene, 0, 0.25))}>our target</Text>
      <Eq x={1280} y={470} tex="FE=\dfrac12\,BC" start={at(scene, 1, 0.55)} />
      <Eq x={1280} y={610} tex="EH=FE" start={at(scene, 2, 0.55)} />
      <Eq x={1280} y={710} tex="\text{area } 84" start={at(scene, 5, 0.6)} color={C.green} />
    </>
  );
};

const AreaScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const m = MB;
  const [pa, pc, pd, pe, ph, pm] = [A, Cc, D, E, H, M].map(m);
  const q = (i: number) => [1280 + i * 145, 0] as Pt;
  return (
    <>
      <Stage>
        <Shade pts={[D, Cc, H, E].map(m)} color={C.primary} o={0.16 * o(0, 0.1) * (1 - o(2, 0.05))} />
        <Shade pts={[A, D, Cc].map(m)} color={C.violet} o={0.22 * o(2, 0.15) * (1 - o(3, 0.05))} />
        <Shade pts={[A, D, M].map(m)} color={C.amber} o={0.3 * o(2, 0.6)} />
        <Shade pts={[A, M, H].map(m)} color="#ec4899" o={0.28 * o(3, 0.3)} />
        <Base m={m} med={[0, 0, 0]} fill={0} letters={{ A: 1, B: 1, C: 1, D: 1, E: 1, H: 1, M: o(1, 0.3) }} />
        <circle cx={pm[0]} cy={pm[1]} r={9} fill={C.ink} opacity={o(1, 0.3)} />
        <Seg a={pa} b={ph} color={C.ink} w={7} /><Seg a={pa} b={pd} color={C.amber} w={9} /><Seg a={pd} b={ph} color={C.blue} w={9} />
        <Seg a={pd} b={pc} color={C.ink} w={5} dash="12 9" /><Seg a={pc} b={ph} color={C.ink} w={5} dash="12 9" /><Seg a={pe} b={ph} color={C.ink} w={5} dash="12 9" />
        <Seg a={pd} b={pe} color={C.ink} w={5} dash="12 9" o={o(0, 0.1)} />
        <Seg a={pd} b={ph} color={C.blue} w={9} /><Seg a={pc} b={pe} color={C.ink} w={5} o={o(1, 0.1)} />
        <Tk a={pd} b={pm} n={1} o={o(3, 0.3)} /><Tk a={pm} b={ph} n={1} o={o(3, 0.3)} />
        <Tk a={pc} b={pm} n={2} o={o(1, 0.5)} /><Tk a={pm} b={pe} n={2} o={o(1, 0.5)} />
        {/* AC as four equal parts */}
        <g opacity={o(1, 0.4) * (1 - o(2, 0.05, 8))}>
          {range(4).map((i) => <rect key={i} x={1280 + i * 145} y={330} width={145} height={60} fill={i < 3 ? C.violet : C.line} opacity={i < 3 ? 0.55 : 1} stroke={C.bg} strokeWidth={4} />)}
          <Lbl p={[1280, 440]} t="A" size={44} /><Lbl p={[1280 + 290, 440]} t="E" size={44} /><Lbl p={[1280 + 435, 440]} t="M" size={44} /><Lbl p={[1280 + 580, 440]} t="C" size={44} />
        </g>
        {/* bar of four quarters */}
        <g opacity={o(4, 0.1) * (1 - o(6, 0.05, 8))}>
          {range(4).map((i) => <rect key={i} x={q(i)[0]} y={300} width={145} height={90} fill={i < 3 ? C.green : C.green} opacity={i < 3 ? 0.6 : 0.6 * o(5, 0.05, 16)} stroke={C.bg} strokeWidth={5} />)}
          <rect x={q(3)[0]} y={300} width={145} height={90} fill="none" stroke={C.green} strokeWidth={5} strokeDasharray="10 8" />
          {range(3).map((i) => <Lbl key={i} p={[q(i)[0] + 72, 345]} t="28" size={46} o={o(4, 0.15 + i * 0.1)} />)}
          <Lbl p={[q(3)[0] + 72, 345]} t="28" size={46} o={o(5, 0.1)} />
        </g>
      </Stage>
      <Eq x={1280} y={150} tex="AM=\dfrac34\,AC" start={at(scene, 1, 0.5)} out={at(scene, 2, 0.02)} />
      <Eq x={1280} y={110} tex="ADC=\dfrac12" start={at(scene, 2, 0.3)} out={at(scene, 4, 0.0)} color={C.violet} />
      <Eq x={1280} y={270} tex="ADM=\dfrac34\times\dfrac12=\dfrac38" start={at(scene, 2, 0.7)} out={at(scene, 4, 0.0)} color={C.amber} size={52} />
      <Note x={1280} y={410} start={at(scene, 2, 0.8)} out={at(scene, 4, 0)} size={48} w={600}>same height from D</Note>
      <Eq x={1280} y={495} tex="\dfrac38+\dfrac38=\dfrac68=\dfrac34" start={at(scene, 3, 0.7)} out={at(scene, 4, 0.0)} color="#ec4899" size={52} />
      <Eq x={1280} y={440} tex="3\times28=84" start={at(scene, 4, 0.2)} out={at(scene, 6, 0.05)} />
      <Eq x={1280} y={560} tex="4\times28=112\ \checkmark" start={at(scene, 5, 0.5)} out={at(scene, 6, 0.05)} color={C.green} />
      <div style={{ position: 'absolute', left: 1280, top: 300, display: 'flex', flexDirection: 'column', gap: 36, opacity: o(6, 0.3) }}>
        <Pill x={0} y={0} color={C.primary} style={{ position: 'relative', left: 0, top: 0, fontSize: 40 }}>Remember 3/4: build it</Pill>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', left: 0, top: 0, fontSize: 40 }}>Forgot it: flip a piece</Pill>
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 10) => ease(f, at(scene, i, t), d);
  const card = (i: number) => (o(i, 0.0, 10)) * (i < 4 ? 1 - o(i + 1, 0.0, 8) : 1);
  const [pa, pd, pg] = [A, D, G].map(MT);
  const Head: React.FC<{ i: number; ch: string; v: string }> = ({ i, ch, v }) => (
    <div style={{ position: 'absolute', left: 760, top: 110, display: 'flex', alignItems: 'center', gap: 24, opacity: card(i) }}>
      <div style={{ width: 90, height: 90, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ch}</div>
      <div style={{ fontSize: 80, fontWeight: 900, color: C.red }}>{v}</div>
    </div>
  );
  const tm = (p: Pt): Pt => [790 + 20 * p[0], 720 - 20 * p[1]];
  const [tl, tr, tt] = T1.map(tm);
  return (
    <>
      <Stage>
        <Base m={MT} chips={0} med={[1, 1, 1]} medW={5} />
        <Seg a={MT(A)} b={MT(G)} color={C.red} w={11} o={o(2, 0.2) * (1 - o(3, 0, 8))} />
        <Seg a={tl} b={tr} color={C.blue} w={1} o={0} />
        <g opacity={card(3)}>
          <path d={`M ${tl.join(' ')} L ${tr.join(' ')} L ${tt.join(' ')} Z`} fill={C.red} fillOpacity={0.1} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <Seg a={tt} b={[tt[0], tl[1]]} color={C.muted} w={5} dash="10 9" />
          <RightAngle at={[tt[0], tl[1]]} o={1} />
          <Lbl p={[tt[0] + 34, (tt[1] + tl[1]) / 2]} t="8" size={46} />
          <Lbl p={[(tl[0] + tr[0]) / 2, tl[1] + 46]} t="21" color={C.blue} size={46} />
        </g>
      </Stage>
      <Head i={0} ch="A" v="84" /><Head i={1} ch="D" v="126" /><Head i={2} ch="D" v="126" /><Head i={3} ch="E" v="168" /><Head i={4} ch="B" v="98" />
      <div style={{ opacity: card(0) }}>
        <Eq x={760} y={260} tex="84=\text{area with SIDES } 10,\,17,\,21" start={at(scene, 0, 0.3)} size={52} color={C.red} />
        <Eq x={760} y={400} tex="84=\dfrac34\ \text{of ours}" start={at(scene, 0, 0.75)} size={60} />
      </div>
      <div style={{ opacity: card(1) }}>
        <Eq x={760} y={260} tex="84\times\cancel{\dfrac32}=126" start={at(scene, 1, 0.25)} color={C.red} size={64} />
        <Eq x={760} y={420} tex="\text{should be}\times\dfrac43" start={at(scene, 1, 0.7)} color={C.green} size={60} />
      </div>
      <div style={{ opacity: card(2) }}>
        <Eq x={760} y={260} tex="\text{long part}\times\dfrac32=\text{whole median}" start={at(scene, 2, 0.3)} size={50} />
        <Pill x={760} y={420} color={C.amber} style={{ fontSize: 46 }}>a length rule, not an area rule</Pill>
      </div>
      <div style={{ opacity: card(3) }}>
        <Eq x={1230} y={310} tex="21\times8=168" start={at(scene, 3, 0.3)} color={C.red} size={64} />
        <Eq x={1230} y={440} tex="\text{no }\dfrac12\text{ !}" start={at(scene, 3, 0.65)} color={C.red} size={64} />
      </div>
      <div style={{ opacity: card(4) }}>
        <Eq x={760} y={260} tex="\dfrac34\times98=73.5<74" start={at(scene, 4, 0.25)} size={60} />
        <Eq x={760} y={400} tex="\text{but we need } 84" start={at(scene, 4, 0.65)} color={C.red} size={60} />
      </div>
    </>
  );
};

const Sticks: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const st = [{ l: 10, c: C.amber }, { l: 13, c: C.violet }, { l: 13, c: C.blue }];
  return (
    <>
      {st.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y + i * 96, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, start + i * 8) }}>
          <div style={{ width: s.l * 30, height: 26, borderRadius: 13, background: s.c }} />
          <div style={{ fontSize: 50, fontWeight: 900, color: s.c }}>{s.l}</div>
        </div>
      ))}
    </>
  );
};
const VarCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 130, width: 1000, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 50, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      A triangle has medians of lengths <b>10, 13, and 13</b>. What is its area?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarCard />
    <Sticks x={160} y={470} start={at(scene, 0, 0.5)} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarCard />
    <Sticks x={160} y={470} start={0} />
    <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const m: Mp = (p) => [160 + 40 * p[0], 720 - 40 * p[1]];
  const [pl, pr, pt, ft] = [[0, 0], [10, 0], [5, 12], [5, 0]].map((p) => m(p as Pt));
  const sticksOut = 1 - o(0, 0.05, 18);
  return (
    <>
      <Stage>
        <Shade pts={[pl, pr, pt]} color={C.green} o={0.1 * o(0, 0.3)} />
        <Seg a={pl} b={pr} color={C.amber} w={11} p={o(0, 0.1, 20)} />
        <Seg a={pl} b={pt} color={C.violet} w={11} p={o(0, 0.25, 20)} />
        <Seg a={pr} b={pt} color={C.blue} w={11} p={o(0, 0.4, 20)} />
        <Lbl p={[(pl[0] + pr[0]) / 2, pl[1] + 54]} t="10" color={C.amber} o={o(0, 0.5)} />
        <Lbl p={[(pl[0] + pt[0]) / 2 - 56, (pl[1] + pt[1]) / 2]} t="13" color={C.violet} o={o(0, 0.55)} />
        <Lbl p={[(pr[0] + pt[0]) / 2 + 56, (pr[1] + pt[1]) / 2]} t="13" color={C.blue} o={o(0, 0.6)} />
        <Seg a={pt} b={ft} color={C.muted} w={6} dash="10 9" p={o(0, 0.75, 16)} />
        <RightAngle at={ft} o={o(0, 0.9)} />
        <Lbl p={[(pl[0] + ft[0]) / 2, pl[1] - 30]} t="5" size={46} o={o(0, 0.85)} /><Lbl p={[(ft[0] + pr[0]) / 2, pl[1] - 30]} t="5" size={46} o={o(0, 0.88)} />
        <Lbl p={[ft[0] + 46, (pt[1] + ft[1]) / 2]} t="12" color={C.green} size={48} o={o(1, 0.4)} />
        {/* bar of four quarters */}
        {range(4).map((i) => <rect key={i} x={700 + i * 270} y={500} width={270} height={90} fill={C.green} opacity={(i < 3 ? 0.6 * o(3, 0.05) : 0.6 * o(3, 0.5, 16))} stroke={C.bg} strokeWidth={5} />)}
        <rect x={700 + 3 * 270} y={500} width={270} height={90} fill="none" stroke={C.green} strokeWidth={5} strokeDasharray="10 8" opacity={o(3, 0.05)} />
        {range(3).map((i) => <Lbl key={i} p={[835 + i * 270, 545]} t="20" size={48} o={o(3, 0.1 + i * 0.1)} />)}
        <Lbl p={[835 + 3 * 270, 545]} t="20" size={48} o={o(3, 0.55)} />
      </Stage>
      <Eq x={700} y={130} tex="5,\ 12,\ 13" start={at(scene, 1, 0.3)} />
      <Text x={1000} y={142} w={700} size={50} weight={800} color={C.green} style={fadeUp(f, at(scene, 1, 0.55))}>height = 12</Text>
      <Eq x={700} y={250} tex="\dfrac12\times10\times12=60" start={at(scene, 2, 0.3)} />
      <Pill x={700} y={400} color={C.violet} style={{ fontSize: 40, ...fadeUp(f, at(scene, 2, 0.55)) }}>that is 3/4 of the area</Pill>
      <Eq x={700} y={640} tex="4\times20=80" start={at(scene, 3, 0.8)} color={C.green} size={64} />
      <Answer x={1620} y={740} value="80" start={at(scene, 3, 1)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const [pa, pd, ph] = [A, D, H].map(MB);
  return (
    <>
      <Stage>
        <Base m={MB} med={[0, 0, 0]} fill={0.6} />
        <path d={`M ${pa.join(' ')} L ${pd.join(' ')} L ${ph.join(' ')} Z`} fill={C.green} fillOpacity={0.14} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={o(0, 0.1)} />
        <Seg a={pa} b={pd} color={C.amber} w={11} o={o(0, 0.1)} /><Seg a={pd} b={ph} color={C.blue} w={11} o={o(0, 0.1)} /><Seg a={pa} b={ph} color={C.violet} w={11} o={o(0, 0.1)} />
      </Stage>
      <Eq x={1280} y={150} tex="\text{median triangle}" start={at(scene, 0, 0.3)} size={52} />
      <Eq x={1280} y={250} tex="=\dfrac34\ \text{of the area}" start={at(scene, 0, 0.5)} color={C.green} size={56} />
      <Eq x={1280} y={420} tex="\text{area}=\dfrac43\times" start={at(scene, 1, 0.3)} size={56} />
      <Eq x={1280} y={600} tex="\text{median triangle}" start={at(scene, 1, 0.5)} size={52} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-center': Center,
  'sol1-third': Third,
  'sol1-flip': Flip,
  'sol1-scale': Scale,
  'sol1-height': Height,
  'sol1-answer': Answer1,
  'sol2-build': Build,
  'sol2-area': AreaScene,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the triangle with its three medians and their lengths; no sides given, no answer.
export const Thumb: React.FC = () => {
  const m: Mp = (p) => [70 + 24 * p[0], 380 - 24 * p[1]];
  const cm = (p: Pt): Pt => m(p);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['No sides', <span style={{ color: C.red }}>given?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${[A, B, Cc].map(cm).map((p) => p.join(' ')).join(' L ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" transform="translate(0 70)" />
        <g transform="translate(0 70)">
          {MEDS.map((d, i) => <line key={i} x1={cm(d.a)[0]} y1={cm(d.a)[1]} x2={cm(d.b)[0]} y2={cm(d.b)[1]} stroke={d.c} strokeWidth={13} strokeLinecap="round" />)}
          <Chip p={cm([12.3, -2.4])} t="10" color={C.amber} size={60} />
          <Chip p={cm([22.7, 5.9])} t="21" color={C.blue} size={60} />
          <Chip p={cm([5.0, 5.4])} t="17" color={C.violet} size={60} />
        </g>
      </svg>
    </ThumbFrame>
  );
};
