import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-circle-under-24-top';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (pixels, screen y down) ----------
// Rectangle 24 x 18, circle through both bottom corners touching the top side: center (12, 5), radius 13 (verify.py).
// Main and variant figures are drawn OFF-scale until the reveal (so no height or radius can be read off); `true` ones are to scale.
type G = { A: Pt; B: Pt; Cc: Pt; D: Pt; O: Pt; T: Pt; M: Pt; w: number; h: number; r: number };
const mkG = (ax: number, ay: number, w: number, h: number, cx: number, cy: number, r: number): G => ({
  A: [ax, ay], B: [ax + w, ay], Cc: [ax + w, ay - h], D: [ax, ay - h], O: [ax + cx, ay - cy], T: [ax + cx, ay - h], M: [ax + cx, ay], w, h, r,
});
const G1 = mkG(170, 590, 600, 360, 300, 55, 305); // off-scale main
const G2 = mkG(190, 600, 24 * 22, 18 * 22, 12 * 22, 5 * 22, 13 * 22); // true main, 22 px per unit
const GV = mkG(170, 600, 480, 420, 240, 141.4, 278.6); // off-scale variant
const GVT = mkG(190, 600, 48 * 13, 32 * 13, 24 * 13, 7 * 13, 25 * 13); // true variant, 13 px per unit
const U2 = 22;
const PANEL = 1040;

const VIOLET = C.violet; // r (radii)
const AMBER = C.amber; // center height
const GREEN = C.primary; // 12 (sideways distance)
const RED = C.red;

// ---------- drawing helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: string; p?: number; o?: number }> = ({ a, b, color = C.ink, w = 6, dash, p = 1, o = 1 }) =>
  p <= 0 || o <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 11, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Pulse: React.FC<{ p: Pt; start: number; color: string }> = ({ p, start, color }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 56) return null;
  const k = (t % 28) / 28;
  return <circle cx={p[0]} cy={p[1]} r={16 + 34 * k} fill="none" stroke={color} strokeWidth={6} opacity={1 - k} />;
};

const RA: React.FC<{ c: Pt; d1: Pt; d2: Pt; color?: string; o?: number; s?: number }> = ({ c, d1, d2, color = C.ink, o = 1, s = 22 }) =>
  o <= 0 ? null : (
    <path d={`M ${c[0] + d1[0] * s} ${c[1] + d1[1] * s} L ${c[0] + (d1[0] + d2[0]) * s} ${c[1] + (d1[1] + d2[1]) * s} L ${c[0] + d2[0] * s} ${c[1] + d2[1] * s}`} stroke={color} strokeWidth={5} fill="none" opacity={o} />
  );

const Br: React.FC<{ a: Pt; b: Pt; d: Pt; color: string; o: number; label?: string; lp?: Pt; size?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ a, b, d, color, o, label, lp, size = 48, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${a[0] + d[0] * 0.4} ${a[1] + d[1] * 0.4} L ${a[0] + d[0]} ${a[1] + d[1]} L ${b[0] + d[0]} ${b[1] + d[1]} L ${b[0] + d[0] * 0.4} ${b[1] + d[1] * 0.4}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {label && lp && <Lbl p={lp} text={label} color={color} size={size} anchor={anchor} />}
    </g>
  );

const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={0.17 * o} />;

/** Rectangle + circle + side lengths (no corner letters). `scale` adds the "not to scale" tag. */
const Fig: React.FC<{ g: G; wLabel: string; hLabel: string; circleO?: number; labelsO?: number; scale?: boolean; tagY?: number; o?: number }> = ({ g, wLabel, hLabel, circleO = 1, labelsO = 1, scale = false, tagY, o = 1 }) => (
  <g opacity={o}>
    <rect x={g.A[0]} y={g.D[1]} width={g.w} height={g.h} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={g.O[0]} cy={g.O[1]} r={g.r} fill={C.blue} fillOpacity={0.07 * circleO} stroke={C.blue} strokeWidth={6} opacity={circleO} />
    <Lbl p={[g.A[0] + g.w / 2, g.D[1] - 40]} text={wLabel} opacity={labelsO} />
    <Lbl p={[Math.min(g.A[0] - 62, g.O[0] - g.r - 48), (g.A[1] + g.D[1]) / 2]} text={hLabel} opacity={labelsO} />
    {scale && <Lbl p={[g.A[0] + g.w / 2, tagY ?? g.D[1] - 92]} text="not to scale" color={C.muted} size={40} opacity={labelsO} />}
  </g>
);

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 52, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; accent?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, o = 1, accent, children, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 26, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', borderLeft: accent ? `14px solid ${accent}` : undefined, opacity: o, ...style }}>{children}</div>
);

/** The right triangle O-M-A with its three labels, drawn on any geometry (off-scale or true). */
const Triangle: React.FC<{ g: G; oa: number; tri: number; r: string; leg: string; mid: string; midO?: number; shadeO?: number }> = ({ g, oa, tri, r, leg, mid, midO = 1, shadeO = 1 }) => {
  const f = useCurrentFrame();
  const { O, M, A } = g;
  return (
    <>
      <Seg a={O} b={A} color={VIOLET} w={9} p={ease(f, oa, 14)} />
      <Shade pts={[O, M, A]} color={AMBER} o={ease(f, tri, 14) * shadeO} />
      <Seg a={O} b={M} color={AMBER} w={9} p={ease(f, tri, 14)} />
      <Seg a={M} b={A} color={GREEN} w={9} p={ease(f, tri, 14)} />
      <RA c={M} d1={[-1, 0]} d2={[0, -1]} o={ease(f, tri + 10, 8)} />
      <Lbl p={[(O[0] + A[0]) / 2 - 40, (O[1] + A[1]) / 2 - 36]} text={r} color={VIOLET} size={54} opacity={ease(f, oa + 8, 10)} />
      <Lbl p={[(M[0] + A[0]) / 2, A[1] + 44]} text={leg} color={GREEN} size={52} opacity={ease(f, tri, 10)} />
      <Lbl p={[M[0] + 30, (O[1] + M[1]) / 2 + 2]} text={mid} color={AMBER} size={mid.length > 2 ? 42 : 52} opacity={ease(f, tri, 10) * midO} anchor="start" />
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = at(scene, 0, 0.3);
  const t = at(scene, 0, 0.62);
  const { A, B, T } = G1;
  return (
    <>
      <Stage>
        <Fig g={G1} wLabel="24" hLabel="18" scale />
        <Pulse p={A} start={c} color={GREEN} />
        <Pulse p={B} start={c} color={GREEN} />
        <Pulse p={T} start={t} color={VIOLET} />
        <Dot p={A} color={GREEN} o={ease(f, c, 8)} r={14} />
        <Dot p={B} color={GREEN} o={ease(f, c, 8)} r={14} />
        <Dot p={T} color={VIOLET} o={ease(f, t, 8)} r={14} />
      </Stage>
      <Text x={PANEL} y={250} w={820} size={56} weight={900} style={{ whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.3)) }}>
        A circle through <span style={{ color: GREEN }}>two corners</span>,
      </Text>
      <Text x={PANEL} y={335} w={820} size={56} weight={900} style={{ whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.5)) }}>
        touching the <span style={{ color: VIOLET }}>top side</span>.
      </Text>
      <Pill x={PANEL} y={470} color={VIOLET} style={{ fontSize: 56, ...fadeUp(f, at(scene, 0, 0.75)) }}>How big is it?</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={G1} wLabel="24" hLabel="18" scale />
      </Stage>
      <Pill x={PANEL} y={90} color={VIOLET} style={fadeUp(f, at(scene, 1, 0.1))}>AMC 8-style</Pill>
      <Card x={PANEL - 20} y={190} w={820} h={480} style={fadeUp(f, at(scene, 1, 0))}>
        <div style={{ padding: '30px 40px', fontSize: 46, fontWeight: 600, lineHeight: 1.5 }}>
          A rectangle is <Mark on={at(scene, 1, 0.55)}>24 wide and 18 tall</Mark>. A circle <Mark on={at(scene, 2, 0.25)}>passes through both bottom corners</Mark> of the rectangle and{' '}
          <Mark on={at(scene, 2, 0.65)}>touches the top side</Mark>, as shown. What is the <Mark on={at(scene, 3, 0.3)}>radius of the circle</Mark>?
        </div>
      </Card>
      <Choices x={PANEL - 20} y={720} items={[9, 12, 13, 15, 18]} start={(i) => at(scene, 4, 0.18 + i * 0.14)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = at(scene, 0, 0.3);
  const a1 = at(scene, 0, 0.6);
  const { A, B, T } = G1;
  return (
    <>
      <Stage>
        <Fig g={G1} wLabel="24" hLabel="18" scale />
        <Pulse p={A} start={a0} color={GREEN} />
        <Pulse p={B} start={a0} color={GREEN} />
        <Dot p={A} color={GREEN} r={15} o={ease(f, a0, 8)} />
        <Dot p={B} color={GREEN} r={15} o={ease(f, a0, 8)} />
        <Pulse p={T} start={a1} color={VIOLET} />
        <Dot p={T} color={VIOLET} r={15} o={ease(f, a1, 8)} />
      </Stage>
      <Check x={PANEL} y={250} start={a0}>Through both bottom corners</Check>
      <Check x={PANEL} y={360} start={a1}>Touches the top side</Check>
      <Pill x={PANEL} y={500} color={VIOLET} style={{ fontSize: 56, ...fadeUp(f, at(scene, 0, 0.85)) }}>radius = ?</Pill>
    </>
  );
};

const makePause = (first: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {first ? <Fig g={G1} wLabel="24" hLabel="18" scale /> : <Fig g={GV} wLabel="48" hLabel="32" scale tagY={790} />}
      </Stage>
      <Text x={PANEL} y={first ? 100 : 110} w={800} size={first ? 42 : 44} weight={600} style={fadeUp(f, 6)}>
        {first ? '24 by 18. Circle through both bottom corners, touching the top. Radius?' : 'New rectangle: 48 wide, 32 tall. Same circle idea: both bottom corners, touching the top side. Radius?'}
      </Text>
      {first && <Choices x={PANEL} y={235} items={[9, 12, 13, 15, 18]} start={() => 0} />}
      <Countdown scene={scene} seconds={5} x={1420} y={first ? 605 : 560} tick={TICK} />
    </>
  );
};

// ---- Solution 1 ----

const Sol1Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, Cc, O, T, M } = G1;
  const c0 = at(scene, 0, 0.3);
  const rs = at(scene, 1, 0.2);
  const dashed = at(scene, 1, 0.55);
  const br12 = at(scene, 2, 0.4);
  const rT = at(scene, 3, 0.35);
  const same = at(scene, 4, 0.2);
  const lab = at(scene, 5, 0.5);
  const brk = at(scene, 6, 0.25);
  const pulseLine = ease(f, same, 8) * (1 - ease(f, same + 40, 8));
  const bx = Cc[0] + 50;
  return (
    <>
      <Stage>
        <Fig g={G1} wLabel="24" hLabel="18" scale />
        <Dot p={O} color={VIOLET} r={14} o={ease(f, c0, 8)} />
        <Lbl p={[O[0] + 100, O[1] - 40]} text="center?" color={VIOLET} size={44} opacity={ease(f, c0, 10) * (1 - ease(f, at(scene, 1, 0.1), 8))} />
        <Seg a={O} b={A} color={VIOLET} p={ease(f, rs, 14)} />
        <Seg a={O} b={B} color={VIOLET} p={ease(f, rs, 14)} />
        {[A, B].map((q, i) => {
          const m: Pt = [(O[0] + q[0]) / 2, (O[1] + q[1]) / 2];
          const n: Pt = [-(q[1] - O[1]), q[0] - O[0]];
          const len = Math.hypot(n[0], n[1]);
          return <line key={i} x1={m[0] - (n[0] / len) * 16} y1={m[1] - (n[1] / len) * 16} x2={m[0] + (n[0] / len) * 16} y2={m[1] + (n[1] / len) * 16} stroke={VIOLET} strokeWidth={6} strokeLinecap="round" opacity={ease(f, rs + 12, 8)} />;
        })}
        <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" p={ease(f, dashed, 16)} />
        <Br a={[A[0], A[1] + 6]} b={[M[0], M[1] + 6]} d={[0, 30]} color={GREEN} o={ease(f, br12, 10)} label="12" lp={[(A[0] + M[0]) / 2, A[1] + 80]} />
        <Seg a={O} b={T} color={VIOLET} p={ease(f, rT, 14)} />
        <RA c={T} d1={[1, 0]} d2={[0, 1]} color={C.ink} o={ease(f, rT + 12, 8)} />
        <Seg a={T} b={M} color={VIOLET} w={11} o={pulseLine * 0.55} />
        <Dot p={T} color={VIOLET} r={14} o={ease(f, rT, 8)} />
        <Pulse p={T} start={same} color={VIOLET} />
        <Lbl p={[O[0] + 40, (O[1] + T[1]) / 2]} text="r" color={VIOLET} size={54} opacity={ease(f, lab, 10)} />
        <Br a={[bx, T[1]]} b={[bx, O[1]]} d={[10, 0]} color={VIOLET} o={ease(f, brk, 10)} label="r" lp={[bx + 46, (T[1] + O[1]) / 2]} anchor="start" />
        <Br a={[bx, O[1]]} b={[bx, M[1]]} d={[10, 0]} color={AMBER} o={ease(f, brk + 14, 10)} label="18 − r" lp={[bx + 46, (O[1] + M[1]) / 2 + 10]} anchor="start" size={42} />
      </Stage>
      <Eq y={230} start={br12} tex="24 \div 2 = 12" color={GREEN} />
      <Eq y={330} start={lab} tex="\text{below the top side} = r" color={VIOLET} size={48} />
      <Eq y={430} start={brk + 14} tex="\text{center height} = 18 - r" color={AMBER} size={52} />
    </>
  );
};

const Cell: React.FC<{ children: React.ReactNode; color?: string; o: number; w?: number }> = ({ children, color = C.ink, o, w = 170 }) => (
  <div style={{ width: w, textAlign: 'center', fontSize: 46, fontWeight: 800, color, opacity: o }}>{children}</div>
);

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const oa = at(scene, 0, 0.3);
  const tri = at(scene, 1, 0.1);
  const r2 = at(scene, 2, 0.45);
  const gridS = at(scene, 3, 0.1);
  const rowA = at(scene, 3, 0.6);
  const note = at(scene, 4, 0.1);
  const row2 = at(scene, 4, 0.3);
  const cancel = at(scene, 4, 0.75);
  const row3 = at(scene, 5, 0.3);
  const div = at(scene, 6, 0.1);
  const reveal = at(scene, 7, 0.05);
  const morph = at(scene, 7, 0.3);
  const chip = at(scene, 7, 0.85);
  const five = at(scene, 8, 0.1);
  const check = at(scene, 8, 0.4);
  const m = ease(f, morph, 16);
  const g = (s: number) => ease(f, gridS + s, 10);
  const { Cc, T, O, M, B } = G1;
  const bx = Cc[0] + 50;
  return (
    <>
      <Stage>
        <g opacity={1 - m}>
          <Fig g={G1} wLabel="24" hLabel="18" scale />
          <Dot p={O} color={VIOLET} r={14} />
          <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" />
          <Seg a={O} b={T} color={VIOLET} />
          <Triangle g={G1} oa={oa} tri={tri} r="r" leg="12" mid="18 − r" />
          <Br a={[bx, T[1]]} b={[bx, O[1]]} d={[10, 0]} color={VIOLET} o={0.6} label="r" lp={[bx + 46, (T[1] + O[1]) / 2]} anchor="start" />
          <Br a={[bx, O[1]]} b={[bx, M[1]]} d={[10, 0]} color={AMBER} o={0.6} label="18 − r" lp={[bx + 46, (O[1] + B[1]) / 2 + 10]} anchor="start" size={40} />
        </g>
        <g opacity={m}>
          <Fig g={G2} wLabel="24" hLabel="18" />
          <Dot p={G2.O} color={VIOLET} r={14} />
          <Seg a={G2.T} b={G2.M} color={C.muted} w={5} dash="14 12" />
          <Seg a={G2.O} b={G2.T} color={VIOLET} />
          <Dot p={G2.T} color={VIOLET} r={13} />
          <Triangle g={G2} oa={0} tri={0} r="13" leg="12" mid="5" midO={ease(f, five, 8)} shadeO={ease(f, five, 12)} />
        </g>
      </Stage>
      <Eq y={105} start={r2} tex="r^2 = 12^2 + (18 - r)^2" size={50} />
      <Card x={PANEL} y={180} w={520} h={215} o={g(0)} style={{ boxShadow: 'none', border: `3px solid ${C.muted}33` }}>
        <div style={{ position: 'absolute', left: 20, top: 8, display: 'flex' }}>
          <Cell o={1} w={110}> </Cell>
          <Cell o={g(0)} color={GREEN}>18</Cell>
          <Cell o={g(0)} color={AMBER}>−r</Cell>
        </div>
        <div style={{ position: 'absolute', left: 20, top: 82, display: 'flex' }}>
          <Cell o={g(0)} color={GREEN} w={110}>18</Cell>
          <Cell o={g(2)}>324</Cell>
          <Cell o={g(4)} color={AMBER}>−18r</Cell>
        </div>
        <div style={{ position: 'absolute', left: 20, top: 148, display: 'flex' }}>
          <Cell o={g(0)} color={AMBER} w={110}>−r</Cell>
          <Cell o={g(6)} color={AMBER}>−18r</Cell>
          <Cell o={g(8)} color={VIOLET}>r²</Cell>
        </div>
      </Card>
      <Eq y={405} start={rowA} tex="(18 - r)^2 = 324 - 2 \times 18r + r^2" size={50} color={AMBER} />
      <Eq y={475} start={note} tex="2 \times 18r = 36r" size={46} color={AMBER} />
      <Eq y={545} start={row2} tex="r^2 = 144 + 324 - 36r + r^2" size={50} opacity={1 - ease(f, cancel, 8)} />
      <Eq y={545} start={cancel} tex="\cancel{r^2} = 144 + 324 - 36r + \cancel{r^2}" size={50} opacity={ease(f, cancel, 8)} />
      <Eq y={620} start={row3} tex="36r = 144 + 324 = 468" size={50} />
      <Eq y={695} start={div} tex="r = 468 \div 36" size={50} opacity={1 - ease(f, reveal, 6)} />
      <Eq y={695} start={reveal} tex="r = 468 \div 36 = 13" size={50} color={C.green} opacity={ease(f, reveal, 6)} />
      <Eq y={770} start={check} tex="5^2 + 12^2 = 13^2\ \checkmark" size={50} color={C.green} />
      <Answer x={900} y={150} value="13" start={chip} chime={CHIME} />
      <Pill x={800} y={290} color={C.green} style={{ ...fadeUp(f, chip + 6), fontSize: 38 }}>Choice C</Pill>
      <Confetti x={900} y={150} start={chip} seed={5} />
    </>
  );
};

// ---- Solution 2 ----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, M, T } = G2;
  const g15 = at(scene, 2, 0.1);
  const g13 = at(scene, 3, 0.1);
  const tip = at(scene, 4, 0.1);
  const showDot = f >= at(scene, 1, 0.4);
  const h = f < g13 ? 3 : 5; // the center dot steps: 3 above the bottom (guess 15), then 5 (guess 13)
  const Q: Pt = [M[0], M[1] - h * U2];
  const col = [PANEL + 10, PANEL + 175, PANEL + 545];
  const rowY = [330, 425];
  const good = f >= g13;
  return (
    <>
      <Stage>
        <Fig g={G2} wLabel="24" hLabel="18" circleO={0.3} />
        <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" />
        {showDot && f >= g15 && <Seg a={Q} b={A} color={good ? GREEN : RED} w={7} dash={good ? undefined : '12 10'} />}
        {showDot && good && <Shade pts={[Q, M, A]} color={GREEN} o={ease(f, g13 + 12, 14)} />}
        {showDot && <Dot p={Q} color={good ? C.green : VIOLET} r={15} />}
        {showDot && !good && f < g15 && <Lbl p={[Q[0] + 130, Q[1] - 30]} text="center" color={VIOLET} size={42} />}
        {showDot && f >= g15 && !good && <Lbl p={[(Q[0] + A[0]) / 2 - 20, (Q[1] + A[1]) / 2 - 40]} text="≈ 12" color={RED} size={46} />}
        {showDot && good && (
          <>
            <Lbl p={[(Q[0] + A[0]) / 2 - 36, (Q[1] + A[1]) / 2 - 36]} text="13" color={C.green} size={48} />
            <Lbl p={[M[0] + 30, (Q[1] + M[1]) / 2]} text="5" color={AMBER} size={46} anchor="start" />
            <Lbl p={[(A[0] + M[0]) / 2, A[1] + 40]} text="12" color={GREEN} size={46} />
          </>
        )}
      </Stage>
      <Card x={PANEL - 20} y={130} w={820} h={410} o={ease(f, 0, 12)} />
      <div style={{ position: 'absolute', left: col[0], top: 238, fontSize: 34, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.5)) }}>
        <span style={{ display: 'inline-block', width: 165 }}>guess</span>
        <span style={{ display: 'inline-block', width: 370 }}>center height</span>
        <span>corner distance</span>
      </div>
      <Eq y={146} x={col[0]} start={at(scene, 1, 0.1)} tex="\text{center height} = 18 - r" size={44} color={AMBER} />
      <Eq y={rowY[0]} x={col[0]} start={g15} tex="15" size={54} />
      <Eq y={rowY[0]} x={col[1]} start={g15} tex="18 - 15 = 3" size={54} color={AMBER} />
      <Eq y={rowY[0]} x={col[2]} start={g15 + 25} tex="\approx 12\ \times" size={54} color={RED} />
      <Eq y={rowY[1]} x={col[0]} start={g13} tex="13" size={54} />
      <Eq y={rowY[1]} x={col[1]} start={g13} tex="18 - 13 = 5" size={54} color={AMBER} />
      <Eq y={rowY[1]} x={col[2]} start={g13 + 25} tex="13\ \checkmark" size={54} color={C.green} />
      <Card x={PANEL - 20} y={600} w={820} h={150} o={ease(f, tip, 10)} accent={C.primary}>
        <div style={{ padding: '48px 40px', fontSize: 40, fontWeight: 800, whiteSpace: 'nowrap' }}>Whole-number choices: <span style={{ color: C.primary }}>test them</span></div>
      </Card>
    </>
  );
};

// ---- Traps ----

const TRAPS = [
  { k: 'A', v: '9', text: 'half the height: corner is 15 away' },
  { k: 'D', v: '15', text: 'that corner distance: top only 9 away' },
  { k: 'B', v: '12', text: 'half the width: reaches only 12 high' },
  { k: 'E', v: '18', text: 'the whole height: corner only 12 away' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, M, T, O } = G2;
  const t = [at(scene, 0, 0.1), at(scene, 2, 0.1), at(scene, 3, 0.1), at(scene, 4, 0.1)];
  const sA = at(scene, 0, 0.5);
  const sA2 = at(scene, 1, 0.2);
  const sD = at(scene, 2, 0.2);
  const sB = at(scene, 3, 0.2);
  const sE = at(scene, 4, 0.2);
  const showA = f >= sA && f < sB;
  const showB = f >= sB && f < sE;
  const showE = f >= sE;
  const Q: Pt = [M[0], M[1] - 9 * U2];
  const Bc: Pt = [M[0], M[1] - 12 * U2];
  return (
    <>
      <Stage>
        <clipPath id="rc"><rect x={G2.A[0]} y={G2.D[1]} width={G2.w} height={G2.h} /></clipPath>
        <Fig g={G2} wLabel="24" hLabel="18" circleO={0.4} />
        <Dot p={O} color={VIOLET} r={12} o={0.5} />
        {showA && (
          <>
            <Dot p={Q} color={RED} r={14} o={ease(f, sA, 8)} />
            <Seg a={Q} b={A} color={RED} w={8} dash="14 10" p={ease(f, sA2, 12)} />
            <Lbl p={[(Q[0] + A[0]) / 2 - 10, (Q[1] + A[1]) / 2 - 40]} text="15" color={RED} size={48} opacity={ease(f, sA2 + 8, 8)} />
            <circle cx={Q[0]} cy={Q[1]} r={9 * U2} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="16 12" opacity={f < sD ? ease(f, sA2, 14) : 0} />
            <circle cx={Q[0]} cy={Q[1]} r={15 * U2} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="16 12" opacity={ease(f, sD, 14)} clipPath="url(#rc)" />
            <Seg a={Q} b={T} color={RED} w={8} p={ease(f, sA, 12)} />
            <Lbl p={[T[0] + 24, (Q[1] + T[1]) / 2]} text="9" color={RED} size={46} opacity={ease(f, sA + 8, 8)} anchor="start" />
          </>
        )}
        {showB && (
          <>
            <path d={`M ${M[0] - 12 * U2} ${M[1]} A ${12 * U2} ${12 * U2} 0 0 1 ${M[0] + 12 * U2} ${M[1]}`} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="16 12" opacity={ease(f, sB, 14)} />
            <Dot p={M} color={RED} r={14} o={ease(f, sB, 8)} />
            <Lbl p={[M[0] + 30, (M[1] + Bc[1]) / 2]} text="12" color={RED} size={48} opacity={ease(f, sB + 8, 8)} anchor="start" />
            <Seg a={Bc} b={T} color={AMBER} w={9} p={ease(f, sB + 26, 12)} />
            <Lbl p={[T[0] + 24, (Bc[1] + T[1]) / 2 - 6]} text="gap" color={AMBER} size={42} opacity={ease(f, sB + 34, 8)} anchor="start" />
          </>
        )}
        {showE && (
          <>
            <Seg a={M} b={A} color={RED} w={8} dash="14 10" p={ease(f, sE, 12)} />
            <Seg a={M} b={T} color={VIOLET} w={7} p={ease(f, sE + 6, 12)} />
            <Dot p={M} color={RED} r={14} o={ease(f, sE, 8)} />
            <Lbl p={[(M[0] + A[0]) / 2, A[1] + 40]} text="12" color={RED} size={48} opacity={ease(f, sE + 10, 8)} />
            <Lbl p={[T[0] + 24, (M[1] + T[1]) / 2]} text="18" color={VIOLET} size={46} opacity={ease(f, sE + 12, 8)} anchor="start" />
          </>
        )}
      </Stage>
      {TRAPS.map((c, i) => (
        <Card key={c.k} x={PANEL - 20} y={140 + i * 130} w={820} h={112} o={ease(f, t[i], 10)} accent={RED}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', height: '100%' }}>
            <div style={{ background: RED, color: '#fff', borderRadius: 16, padding: '4px 20px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>
              {c.k} {c.v}
            </div>
            <div style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.15 }}>{c.text}</div>
          </div>
        </Card>
      ))}
    </>
  );
};

// ---- Variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={GV} wLabel="48" hLabel="32" scale tagY={790} />
      </Stage>
      <Card x={PANEL - 20} y={190} w={820} h={400} style={fadeUp(f, at(scene, 0, 0))}>
        <div style={{ padding: '36px 40px', fontSize: 46, fontWeight: 600, lineHeight: 1.5 }}>
          A new rectangle is <Mark on={at(scene, 0, 0.5)}>48 wide and 32 tall</Mark>. A circle passes through both bottom corners and touches the top side. <Mark on={at(scene, 1, 0.6)}>Radius = ?</Mark>
        </div>
      </Card>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const half = at(scene, 0, 0.2);
  const split = at(scene, 0, 0.6);
  const r1 = at(scene, 1, 0.2);
  const row2 = at(scene, 1, 0.55);
  const cancel = at(scene, 1, 0.85);
  const r3 = at(scene, 2, 0.3);
  const div = at(scene, 3, 0.1);
  const reveal = at(scene, 4, 0.05);
  const morph = at(scene, 4, 0.3);
  const chip = at(scene, 4, 0.85);
  const m = ease(f, morph, 16);
  const { A, M, Cc, O, T, B } = GV;
  const bx = Cc[0] + 50;
  return (
    <>
      <Stage>
        <g opacity={1 - m}>
          <Fig g={GV} wLabel="48" hLabel="32" scale tagY={790} />
          <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" />
          <Dot p={O} color={VIOLET} r={13} />
          <Seg a={O} b={T} color={VIOLET} w={7} o={ease(f, split, 10)} />
          <Br a={[A[0], A[1] + 6]} b={[M[0], M[1] + 6]} d={[0, 30]} color={GREEN} o={ease(f, half, 10)} label="24" lp={[(A[0] + M[0]) / 2, A[1] + 80]} />
          <Br a={[bx, T[1]]} b={[bx, O[1]]} d={[10, 0]} color={VIOLET} o={ease(f, split, 10)} label="r" lp={[bx + 46, (T[1] + O[1]) / 2]} anchor="start" />
          <Br a={[bx, O[1]]} b={[bx, B[1]]} d={[10, 0]} color={AMBER} o={ease(f, split + 12, 10)} label="32 − r" lp={[bx + 46, (O[1] + B[1]) / 2 + 24]} anchor="start" size={42} />
          <Triangle g={GV} oa={at(scene, 1, 0.1)} tri={at(scene, 1, 0.25)} r="r" leg="" mid="32 − r" />
        </g>
        <g opacity={m}>
          <Fig g={GVT} wLabel="48" hLabel="32" />
          <Seg a={GVT.T} b={GVT.M} color={C.muted} w={5} dash="14 12" />
          <Dot p={GVT.O} color={VIOLET} r={13} />
          <Seg a={GVT.O} b={GVT.T} color={VIOLET} w={7} />
          <Triangle g={GVT} oa={0} tri={0} r="25" leg="24" mid="7" />
        </g>
      </Stage>
      <Eq y={150} start={r1} tex="r^2 = 24^2 + (32 - r)^2" size={50} />
      <Eq y={245} start={row2} tex="r^2 = 576 + 1024 - 64r + r^2" size={50} opacity={1 - ease(f, cancel, 8)} />
      <Eq y={245} start={cancel} tex="\cancel{r^2} = 576 + 1024 - 64r + \cancel{r^2}" size={50} opacity={ease(f, cancel, 8)} />
      <Eq y={340} start={r3} tex="64r = 576 + 1024 = 1600" size={50} />
      <Eq y={435} start={div} tex="r = 1600 \div 64" size={50} opacity={1 - ease(f, reveal, 6)} />
      <Eq y={435} start={reveal} tex="r = 1600 \div 64 = 25" size={50} color={C.green} opacity={ease(f, reveal, 6)} />
      <Answer x={1620} y={700} value="25" start={chip} chime={CHIME} />
      <Confetti x={1620} y={700} start={chip} seed={7} />
    </>
  );
};

// ---- Recap ----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 3));
  const g = mkG(1250, 640, 24 * 14, 18 * 14, 12 * 14, 5 * 14, 13 * 14);
  const { O, T, A, M } = g;
  const rows = [
    { n: '1', t: 'Find the center first', s: at(scene, 0, 0.1) },
    { n: '2', t: 'Middle line, one radius below the side it touches', s: at(scene, 1, 0.1) },
    { n: '3', t: 'Right triangle to a corner', s: at(scene, 2, 0.1) },
  ];
  return (
    <>
      <Card x={110} y={170} w={900} h={500} o={ease(f, 0, 14) * out}>
        <div style={{ position: 'absolute', left: 50, top: 36, fontSize: 40, fontWeight: 900, color: C.primary }}>The big idea</div>
        {rows.map((r, i) => (
          <div key={r.n} style={{ position: 'absolute', left: 50, top: 110 + i * 150, width: 800, display: 'flex', gap: 22, fontSize: 46, fontWeight: 800, lineHeight: 1.25, ...fadeUp(f, r.s) }}>
            <div style={{ flex: 'none', width: 62, height: 62, borderRadius: '50%', background: C.primary, color: '#fff', textAlign: 'center', lineHeight: '62px', fontSize: 40 }}>{r.n}</div>
            <div>{r.t}</div>
          </div>
        ))}
      </Card>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.3), 14) * out}>
          <Fig g={g} wLabel="" hLabel="" labelsO={0} />
          <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" o={ease(f, at(scene, 1, 0.3), 10)} />
          <Dot p={O} color={VIOLET} r={13} o={ease(f, at(scene, 0, 0.5), 8)} />
          <Seg a={O} b={T} color={VIOLET} w={7} p={ease(f, at(scene, 1, 0.4), 14)} />
          <Seg a={O} b={A} color={VIOLET} w={7} p={ease(f, at(scene, 2, 0.3), 14)} />
          <Seg a={O} b={M} color={AMBER} w={7} p={ease(f, at(scene, 2, 0.4), 14)} />
          <Seg a={M} b={A} color={GREEN} w={7} p={ease(f, at(scene, 2, 0.5), 14)} />
        </g>
      </Stage>
      <SignOff start={at(scene, 3, 0.1)} text="Happy measuring!" />
      <Confetti x={960} y={380} start={at(scene, 3, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(true),
  'sol1-center': Sol1Center,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale rectangle and circle. No center dot, no 13, no 5.
export const Thumb: React.FC = () => {
  const g = mkG(110, 400, 480, 288, 240, 44, 244);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={["What's the", <span key="b" style={{ color: C.red }}>Radius?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} wLabel="24" hLabel="18" />
      </svg>
    </ThumbFrame>
  );
};
