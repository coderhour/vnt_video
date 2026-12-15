import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-ball-under-ball-on-top';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const R3 = Math.sqrt(3);

// ---------- small SVG helpers ----------

const Lbl: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number; rot?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, t, color = C.ink, size = 50, o = 1, rot = 0, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" transform={rot ? `rotate(${rot} ${p[0]} ${p[1]})` : undefined} paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );

/** Line from a toward b, drawn up to progress p (0..1). */
const Seg: React.FC<{ a: Pt; b: Pt; p?: number; color: string; w?: number; dash?: string; o?: number }> = ({ a, b, p = 1, color, w = 7, dash, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

/** Vertical bracket from y1 to y2 at x, label on the left. */
const VBr: React.FC<{ x: number; y1: number; y2: number; t: string; color: string; o: number; size?: number }> = ({ x, y1, y2, t, color, o, size = 50 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${x + 14} ${y1} L ${x} ${y1} L ${x} ${y2} L ${x + 14} ${y2}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Lbl p={[x - 46, (y1 + y2) / 2]} t={t} color={color} size={size} />
    </g>
  );

/** Equal-length tick marks across a segment. */
const Ticks: React.FC<{ a: Pt; b: Pt; n: number; color: string; o: number }> = ({ a, b, n, color, o }) => {
  if (o <= 0) return null;
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const [nx, ny] = [-uy * 16, ux * 16];
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const k = (i - (n - 1) / 2) * 16;
        return <line key={i} x1={mx + ux * k - nx} y1={my + uy * k - ny} x2={mx + ux * k + nx} y2={my + uy * k + ny} />;
      })}
    </g>
  );
};

/** A maths line on the right panel. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 52, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const pulse = (f: number, start: number, dur = 30) => (f < start || f > start + dur ? 0 : Math.sin(((f - start) / dur) * Math.PI));

// ---------- the 3D stack (oblique view, top view rotated -20 degrees) ----------

const CA: Pt = [1220, 489];
const CB: Pt = [912, 609];
const CCC: Pt = [748, 462];
const LOW: Pt = [960, 680];
const TOP: Pt = [960, 360];
const BIG = 240;
const SMALL = 80;

type V = (p: Pt) => Pt;
const view = (s: number, cx: number, cy: number): V => (p) => [cx + (p[0] - 984) * s, cy + (p[1] - 535) * s];

const Grads: React.FC = () => (
  <defs>
    <radialGradient id="bb-big" cx="38%" cy="32%" r="75%">
      <stop offset="0" stopColor="#ffffff" />
      <stop offset="0.55" stopColor="#c9d8f6" />
      <stop offset="1" stopColor="#8fa8e0" />
    </radialGradient>
    <radialGradient id="bb-low" cx="38%" cy="32%" r="75%">
      <stop offset="0" stopColor="#e6fbf2" />
      <stop offset="0.6" stopColor="#4fd9a4" />
      <stop offset="1" stopColor="#0cc281" />
    </radialGradient>
    <radialGradient id="bb-top" cx="38%" cy="32%" r="75%">
      <stop offset="0" stopColor="#efeaff" />
      <stop offset="0.6" stopColor="#a592ff" />
      <stop offset="1" stopColor="#7b61ff" />
    </radialGradient>
  </defs>
);

const Ball: React.FC<{ c: Pt; r: number; fill: string; stroke: string; o?: number; sw?: number }> = ({ c, r, fill, stroke, o = 1, sw = 5 }) => (
  <circle cx={c[0]} cy={c[1]} r={r} fill={`url(#${fill})`} stroke={stroke} strokeWidth={sw} opacity={o} />
);

const Ring: React.FC<{ c: Pt; r: number; color: string; o: number }> = ({ c, r, color, o }) =>
  o <= 0 ? null : <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={12} opacity={o} />;

type StackProps = {
  v: V;
  s: number;
  topP?: number; // 0..1: the top ball drops in
  segP?: number; // 0..1: dashed centre-to-centre segment (+ "?")
  hiLow?: number;
  hiTop?: number;
  hiBig?: number;
  segColor?: string;
  q?: boolean;
  bAlpha?: number;
  table?: boolean;
};

const Stack3D: React.FC<StackProps> = ({ v, s, topP = 1, segP = 0, hiLow = 0, hiTop = 0, hiBig = 0, segColor = C.red, q = true, bAlpha = 0.5, table = true }) => {
  const drop = (1 - topP) * 300 * s;
  const lo = v(LOW);
  const tp = v(TOP);
  const topC: Pt = [tp[0], tp[1] - drop];
  const sw = Math.max(4, 6 * s);
  return (
    <>
      <Grads />
      {table && <ellipse cx={v([984, 700])[0]} cy={v([984, 700])[1]} rx={640 * s} ry={150 * s} fill="#e6e9f2" />}
      <Ball c={v(CCC)} r={BIG * s} fill="bb-big" stroke="#5b7bb8" sw={sw} />
      <Ball c={v(CA)} r={BIG * s} fill="bb-big" stroke="#5b7bb8" sw={sw} />
      <Ball c={lo} r={SMALL * s * (1 + 0.14 * hiLow)} fill="bb-low" stroke={C.primary} sw={sw} />
      <Ball c={v(CB)} r={BIG * s} fill="bb-big" stroke="#5b7bb8" o={bAlpha} sw={sw} />
      {topP > 0 && <Ball c={topC} r={SMALL * s} fill="bb-top" stroke={C.violet} o={Math.min(1, topP * 4)} sw={sw} />}
      <Ring c={lo} r={SMALL * s + 14 * s} color={C.amber} o={hiLow} />
      <Ring c={topC} r={SMALL * s + 14 * s} color={C.amber} o={hiTop * (topP > 0 ? 1 : 0)} />
      <Ring c={v(CA)} r={BIG * s + 10} color={C.amber} o={hiBig} />
      {segP > 0 && (
        <>
          <Seg a={lo} b={tp} p={segP} color={segColor} w={Math.max(6, 9 * s)} dash={`${24 * s + 4} ${16 * s + 4}`} />
          <Dot p={lo} color={segColor} r={Math.max(8, 12 * s)} o={segP} />
          <Dot p={tp} color={segColor} r={Math.max(8, 12 * s)} o={segP} />
          {q && <Lbl p={[lo[0] + 62, (lo[1] + tp[1]) / 2]} t="?" color={segColor} size={Math.max(72, 110 * s)} o={segP} />}
        </>
      )}
    </>
  );
};

// ---------- side slice (math units: x from the axis, h above the table) ----------

type Geo = { ax: number; tb: number; u: number };
const SL: Geo = { ax: 340, tb: 800, u: 50 };
const sp = (g: Geo, x: number, h: number): Pt => [g.ax + x * g.u, g.tb - h * g.u];
const XA = 4 * R3; // side-to-side gap, squared = 48

const BigBall: React.FC<{ g: Geo; R: number; o?: number; hi?: number }> = ({ g, R, o = 1, hi = 0 }) => {
  const c = sp(g, XA * (R / 6), R);
  return (
    <g opacity={o}>
      <circle cx={c[0]} cy={c[1]} r={R * g.u} fill={C.blue} fillOpacity={0.12} stroke="#5b7bb8" strokeWidth={6} />
      <Ring c={c} r={R * g.u + 8} color={C.amber} o={hi} />
      <Dot p={c} color={C.ink} r={9} />
    </g>
  );
};
const SmallBall: React.FC<{ g: Geo; r: number; h: number; color: string; o?: number; hi?: number }> = ({ g, r, h, color, o = 1, hi = 0 }) => {
  const c = sp(g, 0, h);
  return (
    <g opacity={o}>
      <circle cx={c[0]} cy={c[1]} r={r * g.u} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={6} />
      <Ring c={c} r={r * g.u + 8} color={C.amber} o={hi} />
      <Dot p={c} color={color} r={10} />
    </g>
  );
};
const Table: React.FC<{ g: Geo; x2: number }> = ({ g, x2 }) => (
  <g>
    <line x1={g.ax - 260} y1={g.tb} x2={x2} y2={g.tb} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    <line x1={g.ax} y1={g.tb} x2={g.ax} y2={g.tb - 12 * g.u - 30} stroke={C.muted} strokeWidth={4} strokeDasharray="14 12" />
  </g>
);

// Low small centre L, top small centre T, big centre A (side-slice pixel positions)
const PL = sp(SL, 0, 2);
const PT = sp(SL, 0, 10);
const PA = sp(SL, XA, 6);
const PLc: Pt = [PA[0], PL[1]]; // right-angle corner of the lower triangle
const PTc: Pt = [PA[0], PT[1]]; // right-angle corner of the upper triangle
const PANEL_S = 1000;

const Tri: React.FC<{ pts: Pt[]; color: string; o?: number; fill?: number }> = ({ pts, color, o = 1, fill = 0.14 }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} fillOpacity={fill} stroke={color} strokeWidth={7} strokeLinejoin="round" opacity={o} />;

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = view(1, 984, 535);
  const t0 = at(scene, 0, 0.55);
  const hp = pulse(f, t0, 40);
  return (
    <Stage>
      <Stack3D v={v} s={1} topP={ease(f, at(scene, 1, 0.08), 22)} segP={ease(f, at(scene, 1, 0.5), 24)} hiLow={hp} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.7;
  const v = view(s, 1450, 500);
  return (
    <>
      <div style={{ position: 'absolute', left: 70, top: 150, width: 1010, background: C.card, borderRadius: 32, padding: '36px 48px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Three balls of <Mark on={at(scene, 1, 0.5)}>radius 6</Mark> rest on a flat table, each touching the other two. A <Mark on={at(scene, 3, 0.2)}>small ball</Mark> also rests on the table and touches all three. A{' '}
        <Mark on={at(scene, 4, 0.2)}>second ball, the same size,</Mark> sits on top of the three and touches all three. What is{' '}
        <Mark on={at(scene, 5, 0.1)}>the distance between the centers</Mark> of the two small balls?
      </div>
      <Choices x={70} y={730} items={[4, 6, 8, 10, 12].map((c) => <span key={c}>{c}</span>)} start={(i) => at(scene, 6, 0.1 + i * 0.1)} />
      <Stage>
        <Stack3D v={v} s={s} topP={ease(f, at(scene, 4, 0.12), 20)} segP={ease(f, at(scene, 5, 0.3), 22)} hiLow={ease(f, at(scene, 3, 0.2), 10) * fadeTo(f, at(scene, 4), 0, 10)} hiTop={ease(f, at(scene, 4, 0.5), 10) * fadeTo(f, at(scene, 5), 0, 10)} />
        <Lbl p={[v(CA)[0] + 80, v(CA)[1] - 110]} t="radius 6" size={50} o={ease(f, at(scene, 1, 0.5), 12)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.62;
  const v = view(s, 1400, 500);
  const fig = fadeTo(f, at(scene, 1, 0.05), 0, 14);
  const a: Pt = v([1100, 280]);
  const b: Pt = v([1100, 760]);
  const chip = (y: number, color: string, start: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 80, top: y, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '22px 38px', fontSize: 46, fontWeight: 800, boxShadow: '0 6px 20px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{children}</div>
  );
  const o2 = ease(f, at(scene, 1, 0.05), 14);
  const mid: Pt = [1410, 430];
  return (
    <>
      {chip(200, C.violet, at(scene, 0, 0.08), <>small radius = <span style={{ color: C.violet }}>r</span> (unknown)</>)}
      {chip(360, C.green, at(scene, 0, 0.45), <>goal: <span style={{ color: C.green }}>center to center</span></>)}
      <Stage>
        <g opacity={fig}>
          <Stack3D v={v} s={s} segP={ease(f, at(scene, 0, 0.5), 16)} q={false} segColor={C.green} />
          <Seg a={a} b={b} p={ease(f, at(scene, 0, 0.6), 14)} color={C.red} w={8} o={0.8} />
          <XMark at={[a[0], (a[1] + b[1]) / 2]} size={70} opacity={ease(f, at(scene, 0, 0.75), 10)} />
        </g>
        <g opacity={o2}>
          <rect x={960} y={180} width={900} height={560} rx={36} fill={C.card} stroke={C.line} strokeWidth={4} />
          <circle cx={mid[0] - 175} cy={mid[1] + 40} r={130} fill={C.blue} fillOpacity={0.14} stroke="#5b7bb8" strokeWidth={7} />
          <circle cx={mid[0] + 195} cy={mid[1] + 40} r={65} fill={C.primary} fillOpacity={0.2} stroke={C.primary} strokeWidth={7} />
          <Seg a={[mid[0] - 175, mid[1] + 40]} b={[mid[0] + 195, mid[1] + 40]} p={ease(f, at(scene, 1, 0.45), 16)} color={C.red} w={8} dash="22 14" />
          <Dot p={[mid[0] - 175, mid[1] + 40]} color={C.ink} r={11} o={ease(f, at(scene, 1, 0.4), 8)} />
          <Dot p={[mid[0] + 195, mid[1] + 40]} color={C.ink} r={11} o={ease(f, at(scene, 1, 0.4), 8)} />
          <Lbl p={[mid[0] - 175, mid[1] - 50]} t="R" color="#5b7bb8" size={56} o={ease(f, at(scene, 1, 0.5), 10)} />
          <Lbl p={[mid[0] + 195, mid[1] - 50]} t="r" color={C.primary} size={56} o={ease(f, at(scene, 1, 0.55), 10)} />
          <Lbl p={[mid[0] + 10, mid[1] + 150]} t="R + r" color={C.red} size={64} o={ease(f, at(scene, 1, 0.6), 12)} />
          <Lbl p={[mid[0], 245]} t="touching: centers are R + r apart" size={50} o={ease(f, at(scene, 1, 0.15), 12)} />
        </g>
      </Stage>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.75;
  const v = view(s, 640, 520);
  return (
    <>
      <Text x={80} y={140} w={1100} size={50} weight={800} color={C.violet} style={fadeUp(f, 0)}>
        How far apart are the two small centers?
      </Text>
      <Stage>
        <Stack3D v={v} s={s} segP={1} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
    </>
  );
};

// ----- Solution 1, part 1: the top view -----

const TP = (x: number, y: number): Pt => [540 + 30 * x, 480 - 30 * y];
const TA = TP(4 * R3, 0);
const TB_ = TP(-2 * R3, 6);
const TC = TP(-2 * R3, -6);
const TM = TP(-2 * R3, 0);
const TO = TP(0, 0);
const PANEL_T = 980;

const SolTop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, 0, 14);
  const rowsAt = [at(scene, 6, 0.3), at(scene, 7, 0.4), at(scene, 8, 0.1), at(scene, 8, 0.45)];
  return (
    <>
      <Stage>
        <g opacity={o}>
          {[TA, TB_, TC].map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={180} fill={C.blue} fillOpacity={0.1} stroke="#5b7bb8" strokeWidth={6} />
          ))}
          {/* L2: all centres at the same height */}
          {[TA, TB_, TC].map((p, i) => (
            <Dot key={i} p={p} color={C.amber} r={13} o={ease(f, at(scene, 1, 0.3 + i * 0.1), 8)} />
          ))}
          <Lbl p={[TA[0] + 38, TA[1] - 30]} t="A" color={C.amber} o={ease(f, at(scene, 1, 0.35), 8)} />
          <Lbl p={[TB_[0] - 38, TB_[1] - 30]} t="B" color={C.amber} o={ease(f, at(scene, 1, 0.45), 8)} />
          <Lbl p={[TC[0] - 38, TC[1] + 30]} t="C" color={C.amber} o={ease(f, at(scene, 1, 0.55), 8)} />
          {/* L3: AB = 6 + 6 */}
          <Seg a={TA} b={TB_} p={ease(f, at(scene, 2, 0.1), 16)} color={C.amber} w={11} o={fadeTo(f, at(scene, 3, 0.1), 0.5)} />
          <Lbl p={[622, 335]} t="6 + 6 = 12" color={C.amber} size={50} rot={30} o={ease(f, at(scene, 2, 0.35), 10) * fadeTo(f, at(scene, 3, 0.4), 0, 10)} />
          {/* L4: the triangle */}
          <path d={`M ${TA.join(' ')} L ${TB_.join(' ')} L ${TC.join(' ')} Z`} fill={C.violet} fillOpacity={0.12 * ease(f, at(scene, 3, 0.3), 16)} stroke={C.violet} strokeWidth={9} strokeLinejoin="round" strokeDasharray="1" pathLength={1} strokeDashoffset={1 - ease(f, at(scene, 3, 0.05), 20)} />
          <Lbl p={[388, 480]} t="side 12" color={C.violet} size={50} rot={-90} o={ease(f, at(scene, 3, 0.5), 10)} />
          {/* L5: the small balls are over the middle */}
          <Dot p={TO} color={C.primary} r={17} o={ease(f, at(scene, 4, 0.3), 8)} />
          <Lbl p={[TO[0] + 8, TO[1] + 44]} t="O" color={C.primary} o={ease(f, at(scene, 4, 0.35), 8)} />
          {/* L6-7: the height AM */}
          <Seg a={TA} b={TM} p={ease(f, at(scene, 5, 0.3), 18)} color={C.red} w={8} dash="20 12" />
          <Dot p={TM} color={C.red} r={11} o={ease(f, at(scene, 5, 0.5), 8)} />
          <Lbl p={[TM[0] + 34, TM[1] - 34]} t="M" color={C.red} o={ease(f, at(scene, 5, 0.55), 8)} />
          {/* L8: AO = 2/3 of AM */}
          <Seg a={TA} b={TO} p={ease(f, at(scene, 7, 0.15), 14)} color={C.green} w={12} />
          <Ticks a={TA} b={TO} n={2} color={C.green} o={ease(f, at(scene, 7, 0.3), 8)} />
          <Ticks a={TO} b={TM} n={1} color={C.red} o={ease(f, at(scene, 7, 0.4), 8)} />
        </g>
      </Stage>
      <Pill x={PANEL_T} y={160} color={C.amber} style={{ ...fadeUp(f, at(scene, 1, 0.5)), fontSize: 48 }}>all centers at height 6</Pill>
      <Pill x={PANEL_T} y={245} color={C.primary} style={{ ...fadeUp(f, at(scene, 4, 0.4)), fontSize: 48 }}>small balls: above and below O</Pill>
      <Eq x={PANEL_T} y={350} start={rowsAt[0]} tex="AM^2 = 12^2 - 6^2 = 144 - 36 = 108" size={48} />
      <Eq x={PANEL_T} y={460} start={rowsAt[1]} tex="AO = \dfrac{2}{3}\, AM" size={56} color={C.green} />
      <Eq x={PANEL_T + 450} y={460} start={rowsAt[2]} tex="\left(\dfrac{2}{3}\right)^2 = \dfrac{4}{9}" size={56} />
      <Eq x={PANEL_T} y={705} start={rowsAt[3]} tex="AO^2 = \dfrac{4}{9} \times 108 = 48" size={58} color={C.green} />
      <Boxed x={PANEL_T - 20} y={685} w={800} h={195} start={rowsAt[3] + 10} />
    </>
  );
};

// ----- Solution 1, part 2: low small ball in the slice -----

const SolLow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, 0, 14);
  const g = SL;
  const L = (i: number, t = 0.2) => at(scene, i, t);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <Table g={g} x2={1000} />
          <BigBall g={g} R={6} />
          <SmallBall g={g} r={2} h={2} color={C.primary} />
          {/* guide levels */}
          <Seg a={[110, PA[1]]} b={[PA[0], PA[1]]} color={C.muted} w={3} dash="10 10" o={0.7 * ease(f, L(2), 10)} />
          <Seg a={[215, PL[1]]} b={[PA[0], PL[1]]} color={C.muted} w={3} dash="10 10" o={0.7 * ease(f, L(1), 10)} />
          {/* L2 r */}
          <Seg a={PL} b={[PL[0] + 100, PL[1]]} color={C.primary} w={8} o={ease(f, L(1, 0.15), 8)} />
          <Lbl p={[PL[0] + 52, PL[1] + 34]} t="r" color={C.primary} o={ease(f, L(1, 0.2), 8)} />
          <VBr x={215} y1={g.tb} y2={PL[1]} t="r" color={C.primary} o={ease(f, L(1, 0.4), 10)} />
          {/* L3 vertical leg */}
          <VBr x={110} y1={g.tb} y2={PA[1]} t="6" color={C.ink} o={ease(f, L(2, 0.05), 10)} />
          <Seg a={PA} b={PLc} p={ease(f, L(2, 0.35), 14)} color={C.amber} w={9} />
          <Lbl p={[PA[0] + 82, (PA[1] + PLc[1]) / 2]} t="6 − r" color={C.amber} o={ease(f, L(2, 0.6), 10)} />
          {/* L4 horizontal leg */}
          <Seg a={PL} b={PLc} p={ease(f, L(3, 0.1), 16)} color={C.violet} w={9} />
          <Lbl p={[(PL[0] + PLc[0]) / 2 + 20, PL[1] + 48]} t="√48" color={C.violet} o={ease(f, L(3, 0.4), 10)} />
          {/* L5 hypotenuse */}
          <Seg a={PL} b={PA} p={ease(f, L(4, 0.1), 16)} color={C.red} w={9} />
          <Lbl p={[(PL[0] + PA[0]) / 2 - 24, (PL[1] + PA[1]) / 2 - 48]} t="6 + r" color={C.red} rot={-30} o={ease(f, L(4, 0.4), 10)} />
          <Dot p={PLc} color={C.ink} r={8} o={ease(f, L(2, 0.3), 8)} />
        </g>
      </Stage>
      <Eq x={PANEL_S} y={180} start={L(5, 0.35)} tex="(6 + r)^2 = 48 + (6 - r)^2" size={52} />
      <Eq x={PANEL_S} y={290} start={L(6, 0.15)} tex="36 + 12r + r^2 = 48 + 36 - 12r + r^2" size={46} opacity={fadeTo(f, L(6, 0.6), 0, 6)} />
      <Eq x={PANEL_S} y={290} start={L(6, 0.6)} tex="\cancel{36} + 12r + \cancel{r^2} = 48 + \cancel{36} - 12r + \cancel{r^2}" size={46} />
      <Eq x={PANEL_S} y={420} start={L(7, 0.1)} tex="12r = 48 - 12r" size={54} />
      <Eq x={PANEL_S} y={520} start={L(7, 0.4)} tex="24r = 48" size={54} />
      <Eq x={PANEL_S} y={630} start={L(7, 0.75)} tex="r = 2" size={74} color={C.green} />
    </>
  );
};

// ----- Solution 1, part 3: the top small ball -----

const SolHigh: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, 0, 12);
  const g = SL;
  const L = (i: number, t = 0.2) => at(scene, i, t);
  const done = at(scene, 5, 1.0);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <Table g={g} x2={1000} />
          <BigBall g={g} R={6} />
          <SmallBall g={g} r={2} h={2} color={C.primary} />
          <SmallBall g={g} r={2} h={10} color={C.violet} o={ease(f, 0, 10)} />
          <Dot p={PTc} color={C.ink} r={8} />
          {/* L1 hypotenuse TA */}
          <Seg a={PT} b={PA} p={ease(f, L(0, 0.2), 16)} color={C.red} w={9} />
          <Lbl p={[(PT[0] + PA[0]) / 2 - 31, (PT[1] + PA[1]) / 2 + 54]} t="2 + 6 = 8" color={C.red} rot={30} o={ease(f, L(0, 0.55), 10)} />
          {/* L2 horizontal leg */}
          <Seg a={PT} b={PTc} p={ease(f, L(1, 0.1), 14)} color={C.violet} w={9} />
          <Lbl p={[(PT[0] + PTc[0]) / 2 + 60, PT[1] + 40]} t="√48" color={C.violet} o={ease(f, L(1, 0.4), 10)} />
          {/* L3 vertical leg */}
          <Seg a={PTc} b={PA} p={ease(f, L(2, 0.55), 14)} color={C.amber} w={9} />
          <Lbl p={[PA[0] + 52, (PTc[1] + PA[1]) / 2]} t="4" color={C.amber} o={ease(f, L(2, 0.8), 10)} />
          {/* L4 ruler: T at 6 + 4 */}
          <VBr x={110} y1={g.tb} y2={PA[1]} t="6" color={C.ink} o={ease(f, L(3, 0.1), 10)} />
          <VBr x={110} y1={PA[1]} y2={PT[1]} t="4" color={C.amber} o={ease(f, L(3, 0.4), 10)} />
          <Seg a={[110, PT[1]]} b={PT} color={C.muted} w={3} dash="10 10" o={0.7 * ease(f, L(3, 0.4), 10)} />
          {/* L5 low centre at 2 */}
          <VBr x={215} y1={g.tb} y2={PL[1]} t="2" color={C.primary} o={ease(f, L(4, 0.2), 10)} />
          {/* L6 the distance */}
          <line x1={PT[0]} y1={PT[1] + 14} x2={PL[0]} y2={PL[1] - 14} stroke={C.green} strokeWidth={11} strokeLinecap="round" opacity={ease(f, L(5, 0.15), 14)} />
          <Lbl p={[PA[0] - 185, PA[1] + 85]} t="10 − 2 = 8" color={C.green} size={50} o={ease(f, L(5, 0.35), 10)} />
        </g>
      </Stage>
      <Eq x={PANEL_S} y={190} start={L(1, 0.5)} tex="\text{side-to-side}^2 = 48" size={52} />
      <Eq x={PANEL_S} y={290} start={L(2, 0.35)} tex="\text{up-down}^2 = 64 - 48 = 16" size={52} />
      <Eq x={PANEL_S} y={390} start={L(2, 0.8)} tex="\text{up-down} = 4" size={52} color={C.amber} />
      <Eq x={PANEL_S} y={490} start={L(3, 0.35)} tex="6 + 4 = 10" size={56} />
      <Eq x={PANEL_S} y={590} start={L(4, 0.2)} tex="\text{low center} = 2" size={52} color={C.primary} />
      <Answer x={1620} y={690} value="8" chime={CHIME} start={done} />
      <Confetti x={1620} y={690} start={done} seed={7} />
    </>
  );
};

// ----- Solution 2: the mirror -----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, 0, 12);
  const g = SL;
  const L = (i: number, t = 0.2) => at(scene, i, t);
  const lowTri: Pt[] = [PL, PLc, PA];
  const upTri: Pt[] = [PT, PTc, PA];
  const flip = ease(f, L(3, 0.45), 30);
  const sy = 1 - 2 * flip;
  const flash = pulse(f, L(2, 0.55), 40);
  const mirrorO = ease(f, L(3, 0.1), 12);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <Table g={g} x2={1000} />
          <BigBall g={g} R={6} />
          <SmallBall g={g} r={2} h={2} color={C.primary} />
          <SmallBall g={g} r={2} h={10} color={C.violet} />
          <Tri pts={lowTri} color={C.green} o={ease(f, L(0, 0.2), 14) * (1 - 0.55 * flip)} fill={0.2} />
          <Tri pts={upTri} color={C.violet} o={ease(f, L(0, 0.35), 14)} fill={0.2} />
          {/* flipping copy of the lower triangle */}
          {flip > 0 && (
            <g transform={`translate(0 ${PA[1]}) scale(1 ${sy}) translate(0 ${-PA[1]})`}>
              <Tri pts={lowTri} color={C.green} fill={0.35} />
            </g>
          )}
          <Seg a={[110, PA[1]]} b={[1000, PA[1]]} color={C.amber} w={6} dash="22 14" o={mirrorO} />
          <Lbl p={[170, PA[1] - 36]} t="mirror" color={C.amber} size={48} o={mirrorO * fadeTo(f, L(4, 0.2), 0, 10)} />
          {/* L2 slanted sides */}
          <Lbl p={[(PL[0] + PA[0]) / 2 + 22, (PL[1] + PA[1]) / 2 + 39 + 14]} t="6 + r" color={C.green} rot={-30} o={ease(f, L(1, 0.25), 10)} />
          <Lbl p={[(PT[0] + PA[0]) / 2 + 22, (PT[1] + PA[1]) / 2 - 39 - 14]} t="6 + r" color={C.violet} rot={30} o={ease(f, L(1, 0.35), 10)} />
          {/* L3 horizontals and verticals */}
          <Lbl p={[(PL[0] + PLc[0]) / 2, PL[1] + 48]} t="√48" color={C.green} o={ease(f, L(2, 0.15), 10)} />
          <Lbl p={[(PT[0] + PTc[0]) / 2, PT[1] - 48]} t="√48" color={C.violet} o={ease(f, L(2, 0.25), 10)} />
          <Seg a={PLc} b={PA} color={C.amber} w={9 + 8 * flash} o={ease(f, L(2, 0.5), 8)} />
          <Seg a={PTc} b={PA} color={C.amber} w={9 + 8 * flash} o={ease(f, L(2, 0.5), 8)} />
          <Ticks a={PLc} b={PA} n={2} color={C.amber} o={ease(f, L(2, 0.7), 8)} />
          <Ticks a={PTc} b={PA} n={2} color={C.amber} o={ease(f, L(2, 0.7), 8)} />
          {/* L5 4 + 4 */}
          <Lbl p={[PA[0] + 48, (PLc[1] + PA[1]) / 2]} t="4" color={C.amber} o={ease(f, L(4, 0.5), 10)} />
          <Lbl p={[PA[0] + 48, (PTc[1] + PA[1]) / 2]} t="4" color={C.amber} o={ease(f, L(4, 0.5), 10)} />
          {/* L6 the h = 12 line */}
          <Seg a={[110, 200]} b={[1000, 200]} color={C.blue} w={6} dash="22 14" o={ease(f, L(5, 0.2), 14)} />
          <Lbl p={[58, 200]} t="12" color={C.blue} o={ease(f, L(5, 0.3), 10)} />
        </g>
      </Stage>
      <Pill x={PANEL_S} y={170} color={C.violet} style={{ ...fadeUp(f, L(6, 0.45)), fontSize: 48, maxWidth: 1000, lineHeight: 1.3, borderRadius: 36 }}>
        Same-size balls, same neighbours → mirror
      </Pill>
      <Eq x={PANEL_S} y={330} start={L(1, 0.4)} tex="\text{slant: } 6 + r \text{ (both)}" size={50} />
      <Eq x={PANEL_S} y={420} start={L(2, 0.3)} tex="\text{side-to-side: } \sqrt{48} \text{ (both)}" size={50} />
      <Eq x={PANEL_S} y={510} start={L(2, 0.65)} tex="\text{so up-down: equal}" size={50} color={C.amber} />
      <Eq x={PANEL_S} y={600} start={L(4, 0.35)} tex="6 - 2 = 4" size={54} />
      <Eq x={PANEL_S} y={690} start={L(4, 0.65)} tex="4 + 4 = 8" size={62} color={C.green} />
    </>
  );
};

// ----- Traps -----

const TRAPS = [
  { c: 'A', tex: '6 - 2 = 4', note: 'one small center to the big centers’ level' },
  { c: 'B', tex: '10 - 4 = 6', note: 'top center to the TOP of the low ball' },
  { c: 'D', tex: '10 - 0 = 10', note: 'top center to the table' },
  { c: 'E', tex: '12 - 0 = 12', note: 'the whole stack, table to top' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = SL;
  const o = ease(f, 0, 12);
  const start = [0, 1, 2, 3].map((i) => at(scene, i, 0.1));
  const end = (i: number) => (i < 3 ? start[i + 1] : Infinity);
  const act = (i: number) => ease(f, start[i], 10) * (f >= end(i) ? fadeTo(f, end(i), 0, 10) : 1);
  const segs: { a: Pt; b: Pt; x: number }[] = [
    { a: [0, 2], b: [0, 6], x: 60 },
    { a: [0, 10], b: [0, 4], x: 60 },
    { a: [0, 10], b: [0, 0], x: 60 },
    { a: [0, 0], b: [0, 12], x: 60 },
  ].map(({ a, b }, i) => ({ a: sp(g, a[0], a[1]), b: sp(g, b[0], b[1]), x: [440, 520, 200, 120][i] }));
  return (
    <>
      <Stage>
        <g opacity={o}>
          <Table g={g} x2={1000} />
          <BigBall g={g} R={6} />
          <SmallBall g={g} r={2} h={2} color={C.primary} />
          <SmallBall g={g} r={2} h={10} color={C.violet} />
          {segs.map((s, i) => (
            <g key={i} opacity={act(i)}>
              <path d={`M ${s.x - 22} ${s.a[1]} L ${s.x} ${s.a[1]} L ${s.x} ${s.b[1]} L ${s.x - 22} ${s.b[1]}`} stroke={C.red} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <Lbl p={[s.x + 34, (s.a[1] + s.b[1]) / 2]} t={['4', '6', '10', '12'][i]} color={C.red} size={56} anchor="start" />
            </g>
          ))}
          {/* the level helpers for each trap */}
          <Seg a={[PL[0] - 30, PA[1]]} b={[470, PA[1]]} color={C.red} w={4} dash="8 8" o={0.7 * act(0)} />
          <Seg a={[PL[0] - 30, 600]} b={[560, 600]} color={C.red} w={4} dash="8 8" o={0.7 * act(1)} />
        </g>
      </Stage>
      {TRAPS.map((t, i) => (
        <div key={t.c} style={{ position: 'absolute', left: 1040, top: 170 + i * 168, width: 820, height: 148, borderRadius: 28, background: C.card, border: `6px solid ${f >= start[i] ? C.red : C.line}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, 8 + i * 6, 12), opacity: ease(f, 8 + i * 6, 12) }}>
          <div style={{ position: 'absolute', left: 28, top: 22, fontSize: 56, fontWeight: 900, color: C.red }}>{t.c}</div>
          <div style={{ position: 'absolute', left: 110, top: 14, opacity: ease(f, start[i], 10) }}>
            <Tex tex={t.tex} size={54} color={C.red} />
          </div>
          <div style={{ position: 'absolute', left: 110, top: 90, fontSize: 48, fontWeight: 700, color: C.muted, opacity: ease(f, start[i] + 6, 10), whiteSpace: 'nowrap' }}>{t.note}</div>
          <div style={{ position: 'absolute', right: 30, top: 28, opacity: ease(f, start[i] + 8, 8) }}>
            <svg width={64} height={64} viewBox="0 0 64 64"><circle cx={32} cy={32} r={32} fill={C.red} /><path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" /></svg>
          </div>
        </div>
      ))}
    </>
  );
};

// ----- Variant -----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.82;
  const v = view(s, 960, 480);
  return <VariantFig f={f} v={v} s={s} scene={scene} />;
};

const VariantFig: React.FC<{ f: number; v: V; s: number; scene: Scene; ask?: boolean }> = ({ f, v, s, scene, ask = true }) => {
  const hiT = ask ? ease(f, at(scene, 1, 0.2), 10) : 0;
  const lo = v(LOW);
  const tp = v(TOP);
  const base: Pt = [lo[0], lo[1] + 80 * s];
  const bx = 1440;
  return (
    <>
      <Stage>
        <Stack3D v={v} s={s} hiTop={hiT} />
        <Lbl p={[v(CA)[0] + 30, v(CA)[1] + 10]} t="radius 9" size={54} o={ease(f, at(scene, 0, 0.5), 12)} />
        {ask && (
          <g opacity={ease(f, at(scene, 1, 0.3), 14)}>
            <Seg a={[tp[0], tp[1]]} b={[bx + 20, tp[1]]} color={C.red} w={4} dash="10 8" />
            <Seg a={base} b={[bx + 20, base[1]]} color={C.red} w={4} dash="10 8" />
            <path d={`M ${bx - 14} ${tp[1]} L ${bx} ${tp[1]} L ${bx} ${base[1]} L ${bx - 14} ${base[1]}`} stroke={C.red} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Lbl p={[bx + 60, (tp[1] + base[1]) / 2]} t="?" color={C.red} size={110} />
          </g>
        )}
      </Stage>
      {ask && (
        <Text x={1080} y={140} w={800} size={44} weight={800} color={C.red} style={fadeUp(f, at(scene, 1, 0.3))}>
          height of the top center above the table
        </Text>
      )}
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.75;
  const v = view(s, 640, 520);
  const tp = v(TOP);
  const base: Pt = [v(LOW)[0], v(LOW)[1] + 80 * s];
  const bx = 1040;
  return (
    <>
      <Text x={80} y={140} w={1100} size={50} weight={800} color={C.red} style={fadeUp(f, 0)}>
        How high is the top center? (radius 9)
      </Text>
      <Stage>
        <Stack3D v={v} s={s} />
        <Seg a={tp} b={[bx + 20, tp[1]]} color={C.red} w={4} dash="10 8" />
        <Seg a={base} b={[bx + 20, base[1]]} color={C.red} w={4} dash="10 8" />
        <path d={`M ${bx - 14} ${tp[1]} L ${bx} ${tp[1]} L ${bx} ${base[1]} L ${bx - 14} ${base[1]}`} stroke={C.red} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Lbl p={[bx + 56, (tp[1] + base[1]) / 2]} t="?" color={C.red} size={100} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
    </>
  );
};

// ----- Variant answer -----

const VG: Geo = { ax: 1330, tb: 800, u: 26 };

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VG;
  const L = (i: number, t = 0.2) => at(scene, i, t);
  const A = sp(g, 6 * R3, 9);
  const Lc = sp(g, 0, 3);
  const T = sp(g, 0, 15);
  const done = at(scene, 5, 1.0);
  const showSlice = ease(f, L(3, 0.8), 12);
  const row = (label: string, tex: string, y: number, start: number, strong = false, color = C.ink) => (
    <div style={{ position: 'absolute', left: 60, top: y, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 300, fontSize: 48, fontWeight: 800, color: C.muted }}>{label}</div>
      <Tex tex={tex} size={strong ? 60 : 52} color={strong ? C.green : color} />
    </div>
  );
  return (
    <>
      <Stage>
        <g opacity={showSlice}>
          <Table g={g} x2={1850} />
          <circle cx={A[0]} cy={A[1]} r={9 * g.u} fill={C.blue} fillOpacity={0.12} stroke="#5b7bb8" strokeWidth={6} />
          <Dot p={A} color={C.ink} r={9} />
          <circle cx={Lc[0]} cy={Lc[1]} r={3 * g.u} fill={C.primary} fillOpacity={0.2} stroke={C.primary} strokeWidth={6} />
          <Dot p={Lc} color={C.primary} r={9} />
          <g opacity={ease(f, L(4, 0.15), 12)}>
            <circle cx={T[0]} cy={T[1]} r={3 * g.u} fill={C.violet} fillOpacity={0.2} stroke={C.violet} strokeWidth={6} />
            <Dot p={T} color={C.violet} r={9} />
          </g>
          <Seg a={[1180, A[1]]} b={[A[0], A[1]]} color={C.amber} w={5} dash="16 12" o={ease(f, L(4, 0.1), 10)} />
          <VBr x={1170} y1={A[1]} y2={T[1]} t="6" color={C.amber} o={ease(f, L(4, 0.5), 10)} />
          <VBr x={1170} y1={g.tb} y2={A[1]} t="9" color={C.ink} o={ease(f, L(5, 0.1), 10)} />
          <VBr x={1060} y1={g.tb} y2={T[1]} t="15" color={C.green} o={ease(f, L(5, 0.5), 10)} size={56} />
          <Seg a={[1060, T[1]]} b={T} color={C.green} w={4} dash="10 8" o={ease(f, L(5, 0.5), 10)} />
        </g>
      </Stage>
      {row('height²', '18^2 - 9^2 = 324 - 81 = 243', 150, L(0, 0.55))}
      {row('gap²', '\\dfrac{4}{9} \\times 243 = 108', 245, L(1, 0.35))}
      {row('Pythagoras', '(9 + r)^2 = 108 + (9 - r)^2', 400, L(2, 0.45))}
      {row('expand', '36r = 108', 500, L(3, 0.4))}
      {row('so', 'r = 3', 590, L(3, 0.75), false, C.primary)}
      {row('mirror', '9 - 3 = 6', 680, L(4, 0.5))}
      {row('top center', '9 + 6 = 15', 765, L(5, 0.5), true)}
      <Sequence from={done} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2));
  const c1: Pt = [330, 560];
  const L = (i: number, t = 0.2) => at(scene, i, t);
  const a: Pt = [1320, 440];
  const b: Pt = [1320, 640];
  const c: Pt = [1620, 640];
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1680, height: 640, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 60, top: 40, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 60, top: 110, width: 700, fontSize: 52, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, L(0, 0.2)) }}>
          Touching balls: centers are the two radii apart.
        </div>
        <div style={{ position: 'absolute', left: 900, top: 110, width: 700, fontSize: 52, fontWeight: 900, lineHeight: 1.2, color: C.violet, ...fadeUp(f, L(1, 0.2)) }}>
          Side view, right triangle, Pythagoras.
        </div>
      </div>
      <Stage>
        <g opacity={cardOut}>
          <g opacity={ease(f, L(0, 0.3), 14)}>
            <circle cx={c1[0]} cy={c1[1]} r={120} fill={C.blue} fillOpacity={0.14} stroke="#5b7bb8" strokeWidth={7} />
            <circle cx={c1[0] + 180} cy={c1[1]} r={60} fill={C.primary} fillOpacity={0.2} stroke={C.primary} strokeWidth={7} />
            <Seg a={c1} b={[c1[0] + 180, c1[1]]} color={C.red} w={8} dash="20 12" />
            <Dot p={c1} color={C.ink} r={10} />
            <Dot p={[c1[0] + 180, c1[1]]} color={C.ink} r={10} />
            <Lbl p={[c1[0] + 90, c1[1] + 170]} t="R + r" color={C.red} size={60} />
          </g>
          <g opacity={ease(f, L(1, 0.3), 14)}>
            <Tri pts={[a, b, c]} color={C.violet} fill={0.16} />
            <Seg a={a} b={c} color={C.red} w={9} />
            <Lbl p={[1505, 492]} t="R + r" color={C.red} size={50} rot={34} />
            <Lbl p={[1470, 690]} t="√48" color={C.violet} size={46} />
          </g>
        </g>
      </Stage>
      <SignOff start={L(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-top': SolTop,
  'sol1-low': SolLow,
  'sol1-high': SolHigh,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, 1280x720): the stack with a red "?" between the small centers. No 8, no captions.
export const Thumb: React.FC = () => {
  const s = 0.7;
  const v = view(s, 340, 335);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', 'It’s', <span key="x" style={{ color: C.red }}>10?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Stack3D v={v} s={s} segP={1} table={false} />
      </svg>
    </ThumbFrame>
  );
};
