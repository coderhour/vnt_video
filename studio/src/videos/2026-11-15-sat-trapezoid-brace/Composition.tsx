import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Easing } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-sat-trapezoid-brace';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GREEN = C.primary;
export const VIO = C.violet;
export const RED = C.red;
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const STONE = '#cbbfa6';

// ---------- the maths (same formulas as verify.py) ----------
// Bottom base DC = 12 on y = 0, top base AB = `top` on y = h, top-left corner A = (s, h). Maths plane, y up.
export type G = {
  s: number; top: number; h: number;
  A: Pt; B: Pt; C: Pt; D: Pt; O: Pt; P: Pt; Q: Pt; ML: Pt; MR: Pt; MD: Pt; MA: Pt; t: number;
};
export const geom = (s = 1.5, top = 6, h = 6): G => {
  const t = top / (top + 12); // the diagonals cross this fraction of the way down
  const yO = h * (1 - t);
  return {
    s, top, h, t,
    A: [s, h], B: [s + top, h], C: [12, 0], D: [0, 0],
    O: [s + (12 - s) * t, yO], // crossing of AC and BD
    P: [s * (1 - t), yO], // on the left leg
    Q: [12 + (s + top - 12) * (1 - t), yO], // on the right leg
    ML: [s / 2, h / 2], MR: [(12 + s + top) / 2, h / 2], // midsegment
    MD: [(s + top) / 2, h / 2], MA: [(s + 12) / 2, h / 2], // where it meets BD and AC
  };
};
export const G1 = geom(); // the question: bases 6 and 12
export const GV = geom(3, 4); // the variant: bases 4 and 12

// ---------- drawing helpers ----------
type M = (p: Pt) => Pt;
export const mk = (ox: number, oy: number, k: number): M => (p) => [ox + p[0] * k, oy - p[1] * k];
const MAINM = mk(80, 660, 80);

const pathOf = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const pt = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];

export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; halo?: string }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle', halo = C.bg }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={halo} strokeWidth={11} strokeLinejoin="round">
      {text}
    </text>
  );

export const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.amber, r = 14, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={C.card} strokeWidth={4} opacity={o} />;

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

/** A straight segment that draws itself on (p) or, dashed, fades in. */
export const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, p = 1, o = 1, dash }) =>
  p <= 0 || o <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap={dash ? 'butt' : 'round'} opacity={dash ? o * Math.min(1, p * 2) : o}
      {...(dash ? { strokeDasharray: dash } : { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p })} />
  );

/** The trapezoid: stone fill + dark outline that draws on. */
export const Body: React.FC<{ m: M; g: G; p?: number; fillO?: number; sw?: number }> = ({ m, g, p = 1, fillO = 1, sw = 8 }) => {
  const pts = [g.D, g.C, g.B, g.A].map(m);
  return (
    <>
      <path d={pathOf(pts)} fill={STONE} opacity={0.32 * fillO * Math.min(1, p * 1.5)} />
      <path d={pathOf(pts)} fill="none" stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </>
  );
};

/** The two diagonals (violet). */
export const Diags: React.FC<{ m: M; g: G; p?: number; o?: number; w?: number }> = ({ m, g, p = 1, o = 1, w = 7 }) => (
  <>
    <Seg a={m(g.A)} b={m(g.C)} color={VIO} w={w} p={p} o={o} />
    <Seg a={m(g.B)} b={m(g.D)} color={VIO} w={w} p={p} o={o} />
  </>
);

/** The brace (green bar) from leg to leg through the crossing point. */
export const Brace: React.FC<{ m: M; g: G; p?: number; o?: number; w?: number }> = ({ m, g, p = 1, o = 1, w = 12 }) => (
  <Seg a={m(g.P)} b={m(g.Q)} color={GREEN} w={w} p={p} o={o} />
);

/** The midsegment (red dashed). */
export const Mid: React.FC<{ m: M; g: G; o?: number; w?: number }> = ({ m, g, o = 1, w = 9 }) => (
  <Seg a={m(g.ML)} b={m(g.MR)} color={RED} w={w} p={1} o={o} dash="18 12" />
);

const Bases: React.FC<{ m: M; g: G; top: string; bot: string; o?: number; sizeTop?: number; sizeBot?: number }> = ({ m, g, top, bot, o = 1, sizeTop = 58, sizeBot = 58 }) => (
  <>
    <Lbl p={pt(m(mid(g.A, g.B)), 0, -42)} text={top} size={sizeTop} o={o} />
    <Lbl p={pt(m(mid(g.D, g.C)), 0, 48)} text={bot} size={sizeBot} o={o} />
  </>
);

const Arc: React.FC<{ p: Pt; a: Pt; b: Pt; r?: number; color: string; o: number }> = ({ p, a, b, r = 50, color, o }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(a[1] - p[1], a[0] - p[0]);
  const a2 = Math.atan2(b[1] - p[1], b[0] - p[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const p1: Pt = [p[0] + r * Math.cos(a1), p[1] + r * Math.sin(a1)];
  const p2: Pt = [p[0] + r * Math.cos(a2), p[1] + r * Math.sin(a2)];
  return <path d={`M ${p[0]} ${p[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`} fill={color} fillOpacity={0.3 * o} stroke={color} strokeWidth={6} opacity={o} strokeLinejoin="round" />;
};

const Tri: React.FC<{ pts: Pt[]; color: string; fill: string; o: number; w?: number }> = ({ pts, color, fill, o, w = 7 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={pathOf(pts)} fill={fill} />
      <path d={pathOf(pts)} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" />
    </g>
  );

/** Small ">" mark = "these lines are parallel". */
const ParMark: React.FC<{ p: Pt; o: number }> = ({ p, o }) =>
  o <= 0 ? null : <path d={`M ${p[0] - 9} ${p[1] - 14} L ${p[0] + 9} ${p[1]} L ${p[0] - 9} ${p[1] + 14}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

/** A horizontal double-ended arrow with arrowheads. */
const DArrow: React.FC<{ a: Pt; b: Pt; color: string; o: number }> = ({ a, b, color, o }) => {
  if (o <= 0) return null;
  const hd = (p: Pt, dir: number): string => `M ${p[0] + dir * 22} ${p[1] - 14} L ${p[0]} ${p[1]} L ${p[0] + dir * 22} ${p[1] + 14}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={hd(a, 1)} />
      <path d={hd(b, -1)} />
    </g>
  );
};

// ---------- layout helpers ----------
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string }> = ({ x, y, tex, start, size = 56, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 46, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, ...fadeUp(f, start) }}>{children}</div>;
};

const CHOICES = ['3', '4', '8', '9'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiStart?: number; size?: number }> = ({ x, y, start, hi = -1, hiStart = 0, size = 50 }) => {
  const f = useCurrentFrame();
  const h = hi >= 0 ? ease(f, hiStart, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = i === hi ? h : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? `rgba(33,196,93,${0.18 * on})` : C.card, borderRadius: 18, padding: '12px 28px', fontSize: 44, fontWeight: 800, border: `${5 * on}px solid ${C.green}`, margin: `${-5 * on}px`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on > 0 ? C.green : C.muted, fontSize: 32, marginRight: 12 }}>{'ABCD'[i]}</span>
            <Tex tex={c} size={size} color={on > 0.5 ? C.green : undefined} />
          </div>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; small?: boolean }> = ({ x, y, value, start, small }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - (small ? 100 : 150), top: y - (small ? 55 : 80), width: small ? 200 : 300, height: small ? 110 : 160, borderRadius: 44, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: small ? 66 : 100, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const PX = 1130; // right panel x
const PX2 = 1200; // sol2 panel (the height arrow sits left of it)

const PromptCard: React.FC<{ x: number; y: number; w: number; f: number; start?: number; variant?: boolean }> = ({ x, y, w, f, start = 0, variant = false }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 36px', fontSize: 42, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
    {variant ? (
      <>
        A trapezoid has parallel bases of <b>4 meters</b> and <b>12 meters</b>. A brace runs parallel to the bases, through the point where the diagonals cross. <b>How long is the brace?</b>
      </>
    ) : (
      <>
        The side of a stone bridge is a trapezoid with parallel bases of <b>6 meters</b> and <b>12 meters</b>. A brace runs parallel to the bases through the point where the two diagonals cross, from one leg to the other. <b>How long is the brace, in meters?</b>
      </>
    )}
  </div>
);

/** The main figure at its fixed place: body, diagonals, brace bar. All optional so each scene picks its own. */
const Figure: React.FC<{
  g?: G; m?: M; body?: number; diags?: number; diagsO?: number; brace?: number; braceO?: number; dot?: number; labels?: number; q?: number;
  top?: string; bot?: string; topSize?: number; botSize?: number; children?: React.ReactNode;
}> = ({ g = G1, m = MAINM, body = 1, diags = 1, diagsO = 1, brace = 1, braceO = 1, dot = 1, labels = 1, q = 1, top = '6', bot = '12', topSize = 58, botSize = 58, children }) => (
  <Stage>
    <Body m={m} g={g} p={body} />
    <Diags m={m} g={g} p={diags} o={diagsO} />
    <Brace m={m} g={g} p={brace} o={braceO} />
    <Dot p={m(g.O)} o={dot} />
    <Lbl p={m([g.O[0] + 2.4, g.O[1] + 0.5])} text="?" color={GREEN} size={64} o={q} />
    <Bases m={m} g={g} top={top} bot={bot} o={labels} sizeTop={topSize} sizeBot={botSize} />
    {children}
  </Stage>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MAINM;
  const g = G1;
  const midO = ease(f, at(scene, 0, 0.3), 12);
  const x = ease(f, at(scene, 1, 0.05), 8);
  const pulse = ease(f, at(scene, 1, 0.5), 10) * (1 - ease(f, at(scene, 1, 0.5) + 22, 10));
  const up = ease(f, at(scene, 1, 0.55), 12);
  return (
    <>
      <Figure dot={Math.max(0.01, pop(f, 6))} q={1}>
        <Mid m={m} g={g} o={midO} />
        {/* the trap chip sits just right of the midsegment's end */}
        <g opacity={midO}>
          <rect x={m(g.MR)[0] + 40} y={m(g.MR)[1] - 6} width={104} height={80} rx={22} fill={C.card} stroke={RED} strokeWidth={6} />
          <text x={m(g.MR)[0] + 92} y={m(g.MR)[1] + 36} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={RED}>9</text>
        </g>
        <XMark at={[m(g.MR)[0] + 92, m(g.MR)[1] + 34]} size={96} opacity={x} />
        {/* the brace pulses and an arrow shows it sits above the midsegment */}
        <Seg a={m(g.P)} b={m(g.Q)} color={C.green} w={12 + 8 * pulse} p={1} o={pulse} />
        <g opacity={up}>
          <line x1={m(g.MR)[0] + 270} y1={m([0, 2.85])[1]} x2={m(g.MR)[0] + 270} y2={m([0, 4.2])[1] + 14} stroke={GREEN} strokeWidth={8} strokeLinecap="round" />
          <path d={`M ${m(g.MR)[0] + 250} ${m([0, 4.2])[1] + 40} L ${m(g.MR)[0] + 270} ${m([0, 4.2])[1] + 8} L ${m(g.MR)[0] + 290} ${m([0, 4.2])[1] + 40}`} fill="none" stroke={GREEN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Figure>
      <TexRow x={PX + 20} y={220} start={at(scene, 0, 0.5)} tex={'\\dfrac{6 + 12}{2} = 9'} size={70} color={RED} />
      <Note x={PX + 20} y={150} start={at(scene, 0, 0.3)} color={RED} size={46}>the midsegment</Note>
      <Note x={PX + 20} y={440} start={at(scene, 1, 0.55)} color={GREEN} size={54}>the brace is higher!</Note>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Figure />
      <Pill x={PX - 20} y={120} color={VIO} style={fadeUp(f, 0)}>SAT-style · Level 5</Pill>
      <PromptCard x={PX - 20} y={200} w={800} f={f} start={6} />
      <ChoiceRow x={PX - 20} y={690} start={(i) => at(scene, 4, 0.55) + i * 4} />
      <div style={{ position: 'absolute', left: PX - 20, top: 790, ...fadeUp(f, at(scene, 5, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 76, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 36, fontWeight: 700, color: C.muted, marginLeft: 18 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MAINM;
  const g = G1;
  const tp = ease(f, at(scene, 0, 0.18), 8) * (1 - ease(f, at(scene, 0, 0.4), 8));
  const bp = ease(f, at(scene, 0, 0.55), 8) * (1 - ease(f, at(scene, 0, 0.85), 8));
  const sw = ease(f, at(scene, 1, 0.2), 12);
  const sweep = ease(f, at(scene, 1, 0.55), 28);
  const len = ease(f, at(scene, 2, 0.15), 14);
  return (
    <>
      <Figure braceO={0.25} dot={sw} topSize={58 + 14 * tp} botSize={58 + 14 * bp} q={0}>
        <Diags m={m} g={g} p={1} o={sw * 0.0} />
        <Seg a={m(g.A)} b={m(g.C)} color={VIO} w={7 + 7 * sw * (1 - ease(f, at(scene, 1, 0.5), 10))} />
        <Seg a={m(g.B)} b={m(g.D)} color={VIO} w={7 + 7 * sw * (1 - ease(f, at(scene, 1, 0.5), 10))} />
        <Ring p={m(g.O)} color={C.amber} o={sw * (1 - ease(f, at(scene, 1, 0.5), 10))} r={34} />
        <Seg a={m(g.P)} b={m(g.Q)} color={GREEN} w={14} p={sweep} />
        <Dot p={m(g.O)} o={sw} />
        <DArrow a={m(pt(g.P, 0.12, 0.62))} b={m(pt(g.Q, -0.12, 0.62))} color={GREEN} o={len} />
        <Lbl p={m([g.Q[0] + 0.9, g.Q[1] + 0.65])} text="?" color={GREEN} size={72} o={len} />
      </Figure>
      <div style={{ position: 'absolute', left: PX, top: 190, display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start' }}>
        <div style={{ ...fadeUp(f, at(scene, 0, 0.15)) }}><Pill x={0} y={0} color={VIO} style={{ position: 'static' }}>short base on top: <Tex tex="6" size={50} color="#fff" /></Pill></div>
        <div style={{ ...fadeUp(f, at(scene, 0, 0.55)) }}><Pill x={0} y={0} color={C.ink} style={{ position: 'static' }}>long base at the bottom: <Tex tex="12" size={50} color="#fff" /></Pill></div>
      </div>
      <Note x={PX} y={440} start={at(scene, 1, 0.3)} color={C.amber} size={52}>the crossing point</Note>
      <div style={{ position: 'absolute', left: PX, top: 560, whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900, color: GREEN, ...fadeUp(f, at(scene, 2, 0.15)) }}>
        brace length = <Mark on={at(scene, 2, 0.3)}>?</Mark>
      </div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Figure />
      <div style={{ position: 'absolute', left: PX - 20, top: 120, width: 800, fontSize: 38, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 4) }}>
        Bases 6 and 12. The brace goes through the diagonals' crossing point. How long is it?
      </div>
      <Countdown scene={scene} seconds={5} x={1520} y={500} tick={TICK} />
      <ChoiceRow x={PX - 20} y={760} start={() => 10} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MAINM;
  const g = G1;
  const topO = ease(f, at(scene, 1, 0.2), 14);
  const botO = ease(f, at(scene, 1, 0.65), 14);
  const arcO = ease(f, at(scene, 2, 0.35), 12);
  const arcO2 = ease(f, at(scene, 2, 0.65), 12);
  const lab = ease(f, at(scene, 4, 0.2), 12);
  const one = ease(f, at(scene, 5, 0.25), 12);
  const [A, B, C2, D, O] = [m(g.A), m(g.B), m(g.C), m(g.D), m(g.O)];
  return (
    <>
      <Figure braceO={fadeTo(f, at(scene, 0, 0.3), 0.18, 14)} q={0}>
        <Tri pts={[A, B, O]} color={GREEN} fill="rgba(12,194,129,0.22)" o={topO} />
        <Tri pts={[D, C2, O]} color={VIO} fill="rgba(123,97,255,0.16)" o={botO} />
        <Diags m={m} g={g} />
        <Arc p={A} a={B} b={O} color={C.amber} o={arcO} />
        <Arc p={C2} a={D} b={O} color={C.amber} o={arcO} />
        <Arc p={B} a={A} b={O} color={C.blue} o={arcO2} />
        <Arc p={D} a={C2} b={O} color={C.blue} o={arcO2} />
        {/* 1 : 2 on each diagonal */}
        <Lbl p={pt(m(mid(g.A, g.O)), -22, 32)} text="1" color={C.amber} size={56} o={lab} />
        <Lbl p={pt(m(mid(g.O, g.C)), -22, 32)} text="2" color={C.amber} size={56} o={lab} />
        <Lbl p={pt(m(mid(g.B, g.O)), 30, 30)} text="1" color={C.amber} size={56} o={lab} />
        <Lbl p={pt(m(mid(g.O, g.D)), 30, 30)} text="2" color={C.amber} size={56} o={lab} />
        <Dot p={O} />
        {/* height arrow with the 1/3 tick */}
        <g opacity={one}>
          <line x1={m([12.45, 0])[0]} y1={m([0, 0])[1]} x2={m([12.45, 0])[0]} y2={m([0, 6])[1]} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          <line x1={m([12.45, 0])[0] - 18} y1={m([0, 6])[1]} x2={m([12.45, 0])[0] + 18} y2={m([0, 6])[1]} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          <line x1={m([12.45, 0])[0] - 18} y1={m([0, 0])[1]} x2={m([12.45, 0])[0] + 18} y2={m([0, 0])[1]} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          <line x1={m([12.45, 0])[0] - 26} y1={m([0, 4])[1]} x2={m([12.45, 0])[0] + 26} y2={m([0, 4])[1]} stroke={C.amber} strokeWidth={9} strokeLinecap="round" />
        </g>
      </Figure>
      <Pill x={PX} y={150} color={GREEN} style={fadeUp(f, at(scene, 1, 0.2))}>top triangle</Pill>
      <Pill x={PX + 300} y={150} color={VIO} style={fadeUp(f, at(scene, 1, 0.65))}>bottom triangle</Pill>
      <Note x={PX} y={265} start={at(scene, 2, 0.4)} size={48}>parallel bases → matching angles</Note>
      <TexRow x={PX} y={350} start={at(scene, 3, 0.35)} tex="12 = 2 \times 6" />
      <TexRow x={PX} y={440} start={at(scene, 3, 0.6)} tex={'\\text{bottom} = 2 \\times \\text{top}'} size={52} />
      <TexRow x={PX} y={550} start={at(scene, 4, 0.3)} tex={`${cl(C.amber, '1 : 2')}\\;\\text{on each diagonal}`} size={56} />
      <TexRow x={PX} y={655} start={at(scene, 5, 0.3)} tex={`\\text{crossing point} = ${cl(C.amber, '\\tfrac{1}{3}')} \\text{ down}`} size={52} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MAINM;
  const g = G1;
  const [A, B, C2, D, O, P, Q] = [m(g.A), m(g.B), m(g.C), m(g.D), m(g.O), m(g.P), m(g.Q)];
  const left = f < at(scene, 4, 0);
  const big1 = ease(f, at(scene, 0, 0.2), 12) * (left ? 1 : fadeTo(f, at(scene, 4, 0), 0, 10));
  const small1 = ease(f, at(scene, 1, 0.3), 12) * (left ? 1 : fadeTo(f, at(scene, 4, 0), 0, 10));
  const big2 = ease(f, at(scene, 4, 0.15), 12);
  const small2 = ease(f, at(scene, 4, 0.35), 12);
  const braceL = ease(f, at(scene, 1, 0.3), 14);
  const braceR = ease(f, at(scene, 4, 0.4), 14);
  const par = ease(f, at(scene, 1, 0.65), 10);
  const l4 = ease(f, at(scene, 3, 0.5), 10);
  const r4 = ease(f, at(scene, 4, 0.85), 10);
  const reveal = at(scene, 5, 0.88);
  return (
    <>
      <Figure brace={0} q={0} labels={1}>
        <Tri pts={[A, D, C2]} color={C.amber} fill="rgba(245,159,10,0.14)" o={big1} />
        <Tri pts={[A, P, O]} color={GREEN} fill="rgba(12,194,129,0.28)" o={small1} />
        <Tri pts={[B, C2, D]} color={C.amber} fill="rgba(245,159,10,0.14)" o={big2} />
        <Tri pts={[B, Q, O]} color={GREEN} fill="rgba(12,194,129,0.28)" o={small2} />
        <Diags m={m} g={g} />
        <Seg a={P} b={O} color={GREEN} w={16} p={braceL} />
        <Seg a={O} b={Q} color={GREEN} w={16} p={braceR} />
        <Dot p={O} />
        <ParMark p={mid(P, O)} o={par} />
        <ParMark p={m([6, 0])} o={par} />
        <Lbl p={pt(mid(P, O), 0, 44)} text="4" color={GREEN} size={60} o={l4} />
        <Lbl p={pt(mid(O, Q), 0, 44)} text="4" color={GREEN} size={60} o={r4} />
      </Figure>
      <TexRow x={PX} y={150} start={at(scene, 2, 0.3)} tex={`\\text{small} : \\text{big} = ${cl(C.amber, '1 : 3')}`} size={54} />
      <TexRow x={PX} y={250} start={at(scene, 3, 0.35)} tex={`\\text{left piece} = \\tfrac{1}{3} \\times 12 = ${cl(GREEN, '4')}`} size={52} />
      <TexRow x={PX} y={350} start={at(scene, 4, 0.7)} tex={`\\text{right piece} = \\tfrac{1}{3} \\times 12 = ${cl(GREEN, '4')}`} size={52} />
      <TexRow x={PX} y={470} start={at(scene, 5, 0.25)} tex={`4 + 4 = ${cl(C.green, '8')}`} size={80} />
      <ChoiceRow x={PX - 20} y={745} start={() => 0} hi={2} hiStart={reveal} />
      <Badge x={1690} y={640} value="8 m" start={reveal} />
      <Confetti x={1690} y={640} start={reveal} seed={11} />
    </>
  );
};

const kf = (f: number, ks: [number, number][]): number => interpolate(f, ks.map((k) => k[0]), ks.map((k) => k[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) });

const fmt = (v: number) => String(Math.round(v * 10) / 10);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MAINM;
  const g = G1;
  // the width bar's height y (6 = top, 0 = bottom): top, slides down, comes back to 1/3 down, then to 1/2 down
  const y = kf(f, [[at(scene, 1, 0.08), 6], [at(scene, 1, 0.85), 0], [at(scene, 2, 0.15), 0], [at(scene, 2, 0.6), 4], [at(scene, 5, 0.08), 4], [at(scene, 5, 0.5), 3], [at(scene, 6, 0.05), 3], [at(scene, 6, 0.4), 4]]);
  const w = 12 - y; // width of the trapezoid at height y
  const xl = (g.s * y) / g.h;
  const barA = m([xl, y]);
  const barB = m([xl + w, y]);
  const barO = ease(f, at(scene, 0, 0.45), 12);
  const arrow = ease(f, at(scene, 2, 0.3), 12);
  const ax = m([12.45, 0])[0];
  const tick = (yy: number, label: string, o: number, color: string, left = false) => (
    <g key={label} opacity={o}>
      <line x1={ax - 16} y1={m([0, yy])[1]} x2={ax + 16} y2={m([0, yy])[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <foreignObject x={left ? ax - 100 : ax + 24} y={m([0, yy])[1] - 44} width={76} height={90}>
        <div style={{ display: 'flex', justifyContent: left ? 'flex-end' : 'flex-start' }}><Tex tex={label} size={58} color={color} /></div>
      </foreignObject>
    </g>
  );
  const eight = ease(f, at(scene, 4, 0.35), 12);
  const mid9 = ease(f, at(scene, 5, 0.3), 12);
  const frac = f >= at(scene, 5, 0.1);
  return (
    <>
      <Figure brace={0} braceO={0} q={0} labels={1} dot={ease(f, at(scene, 2, 0.4), 10)}>
        <Diags m={m} g={g} o={0.55} />
        <Mid m={m} g={g} o={mid9} />
        <Brace m={m} g={g} o={eight} />
        {/* the sliding width bar */}
        <g opacity={barO}>
          <Seg a={barA} b={barB} color={C.amber} w={14} />
        </g>
        {/* height arrow */}
        <g opacity={arrow}>
          <line x1={ax} y1={m([0, 6])[1]} x2={ax} y2={m([0, 0])[1]} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          {tick(6, '0', 1, C.muted)}
          {tick(4, '\\tfrac{1}{3}', 1, C.amber)}
          {tick(3, '\\tfrac{1}{2}', mid9, RED, true)}
          {tick(0, '1', 1, C.muted)}
        </g>
        <Lbl p={m([g.Q[0] - 1.8, g.Q[1] + 0.52])} text="8" color={GREEN} size={60} o={eight} />
      </Figure>
      <div style={{ position: 'absolute', left: PX2, top: 130, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.45)) }}>
        width = <span style={{ display: 'inline-block', minWidth: 110, color: C.amber }}>{fmt(w)}</span>
      </div>
      <Note x={PX2 + 400} y={142} start={at(scene, 1, 0.5)} color={C.muted} size={42}>grows steadily</Note>
      <TexRow x={PX2} y={225} start={at(scene, 3, 0.35)} tex={`6 + ${cl(C.amber, '\\tfrac{1}{3}')} \\times 6`} size={58} />
      <TexRow x={PX2} y={310} start={at(scene, 4, 0.2)} tex={`= 6 + 2 = ${cl(GREEN, '8')}`} size={58} />
      <TexRow x={PX2} y={395} start={at(scene, 5, 0.4)} tex={`6 + ${cl(RED, '\\tfrac{1}{2}')} \\times 6 = 6 + 3 = ${cl(RED, '9')}`} size={54} />
      <TexRow x={PX2} y={510} start={at(scene, 6, 0.45)} tex={'\\dfrac{2 \\cdot 6 \\cdot 12}{6 + 12}'} size={54} />
      <TexRow x={PX2 + 270} y={510} start={at(scene, 7, 0.45)} tex={`= \\dfrac{144}{18} = ${cl(GREEN, '8')}`} size={54} />
      <div style={{ position: 'absolute', left: PX2, top: 660, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14, ...fadeUp(f, at(scene, 8, 0.25)) }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 36, whiteSpace: 'nowrap', fontWeight: 900 }}>fast: shortcut</div>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 36, whiteSpace: 'nowrap', fontWeight: 900 }}>why: similar triangles</div>
      </div>
      {frac && null}
    </>
  );
};

// ---- Desmos-style panel (our own drawing) ----
const PM = (ox: number, oy: number, k: number): M => mk(ox, oy, k);

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ox = 150;
  const oy = 700;
  const k = 75;
  const m = PM(ox, oy, k);
  // the slant: top-left x moves 1.5 -> 2.5 -> 0.75 -> 1.5 (always inside 0.75 … 2.5)
  const t1 = at(scene, 4, 0.4);
  const t2 = at(scene, 4, 0.62);
  const t3 = at(scene, 4, 0.82);
  const t4 = Math.max(t3 + 12, scene.frames - 6);
  const s = kf(f, [[t1, 1.5], [t2, 2.5], [t3, 0.75], [t4, 1.5]]);
  const g = geom(s, 6);
  const slant = f >= t1 && f < t4;
  const p = ease(f, at(scene, 1, 0.1), 40);
  const diag = ease(f, at(scene, 2, 0.1), 24);
  const tap = ease(f, at(scene, 2, 0.4), 18);
  const dash = ease(f, at(scene, 3, 0.1), 14);
  const pts = ease(f, at(scene, 3, 0.55), 10);
  const labels = ease(f, at(scene, 2, 0.5), 10) * (slant ? 0 : 1);
  const hO = ease(f, at(scene, 1, 0.5), 10);
  const [A, B, C2, D, O, P, Q] = [m(g.A), m(g.B), m(g.C), m(g.D), m(g.O), m(g.P), m(g.Q)];
  const hx = m([12.45, 0])[0];
  const brace = Math.round((g.Q[0] - g.P[0]) * 10) / 10;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 115, width: 1070, height: 700, background: C.card, borderRadius: 26, border: `4px solid ${C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <div style={{ height: 66, borderBottom: `4px solid ${C.line}`, padding: '10px 28px', boxSizing: 'border-box', fontSize: 36, fontWeight: 800, color: C.muted }}>graphing calculator</div>
      </div>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.3), 14)}>
          {Array.from({ length: 13 }, (_, i) => <line key={`gx${i}`} x1={m([i, 0])[0]} y1={m([0, 0])[1]} x2={m([i, 0])[0]} y2={m([0, 6.4])[1]} stroke={C.line} strokeWidth={i === 0 ? 0 : 2.5} />)}
          {Array.from({ length: 7 }, (_, i) => <line key={`gy${i}`} x1={m([0, i])[0]} y1={m([0, i])[1]} x2={m([12.6, 0])[0]} y2={m([0, i])[1]} stroke={C.line} strokeWidth={i === 0 ? 0 : 2.5} />)}
          <line x1={m([0, 0])[0]} y1={m([0, 0])[1]} x2={m([12.7, 0])[0]} y2={m([0, 0])[1]} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
          <line x1={m([0, 0])[0]} y1={m([0, 0])[1]} x2={m([0, 0])[0]} y2={m([0, 6.5])[1]} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
          <g fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={30} textAnchor="middle" dominantBaseline="central">
            {[0, 2, 4, 6, 8, 10, 12].map((v) => <text key={`nx${v}`} x={m([v, 0])[0]} y={m([0, 0])[1] + 28}>{v}</text>)}
            {[1, 2, 3, 4, 5, 6].map((v) => <text key={`ny${v}`} x={m([0, 0])[0] - 24} y={m([0, v])[1]}>{v}</text>)}
          </g>
        </g>
        {/* the trapezoid drawn from its four points */}
        <path d={pathOf([D, C2, B, A])} fill="rgba(203,191,166,0.3)" opacity={Math.min(1, p * 1.5)} />
        <path d={pathOf([D, C2, B, A])} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <Diags m={m} g={g} p={diag} />
        <Seg a={m([-0.3, g.O[1]])} b={m([12.4, g.O[1]])} color={C.amber} w={5} dash="14 10" p={dash} o={0.9} />
        <Seg a={P} b={Q} color={GREEN} w={12} p={ease(f, at(scene, 3, 0.35), 14)} />
        <Dot p={O} o={diag} />
        {tap > 0 && tap < 1 && <Ring p={O} color={C.amber} o={1 - tap} r={20 + 40 * tap} />}
        <Dot p={P} color={GREEN} o={pts} r={13} />
        <Dot p={Q} color={GREEN} o={pts} r={13} />
        {/* height 6 */}
        <g opacity={hO}>
          <line x1={hx} y1={m([0, 0])[1]} x2={hx} y2={m([0, 6])[1]} stroke={VIO} strokeWidth={6} strokeLinecap="round" />
          <line x1={hx - 14} y1={m([0, 0])[1]} x2={hx + 14} y2={m([0, 0])[1]} stroke={VIO} strokeWidth={6} strokeLinecap="round" />
          <line x1={hx - 14} y1={m([0, 6])[1]} x2={hx + 14} y2={m([0, 6])[1]} stroke={VIO} strokeWidth={6} strokeLinecap="round" />
        </g>
        <Lbl p={[hx - 22, m([0, 3])[1]]} anchor="end" halo={C.card} text="6" color={VIO} size={64} o={hO} />
        {/* coordinate labels */}
        <Lbl p={pt(O, 18, -46)} text="(5, 4)" halo={C.card} anchor="start" size={50} o={labels} />
        <Lbl p={pt(P, 12, 44)} text="(1, 4)" halo={C.card} anchor="start" size={50} o={labels * pts} />
        <Lbl p={pt(Q, -12, 44)} text="(9, 4)" halo={C.card} anchor="end" size={50} o={labels * pts} />
        {slant && <Dot p={A} color={VIO} r={18} />}
      </Stage>
      {/* expression list: small and grey, the points are not spoken */}
      <div style={{ position: 'absolute', left: 1160, top: 130, width: 700, opacity: ease(f, at(scene, 1, 0.1), 10) * (slant ? 0 : 1), color: C.muted }}>
        <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>expressions</div>
        <Tex tex="\mathrm{polygon}\bigl((0,0),(12,0),\,(7.5,6),(1.5,6)\bigr)" size={32} color={C.muted} />
      </div>
      <TexRow x={1160} y={250} start={at(scene, 2, 0.5)} tex={`\\text{cross} = (5,\\,4)`} size={58} />
      <TexRow x={1160} y={350} start={at(scene, 3, 0.15)} tex={`y = ${cl(C.amber, '4')}`} size={58} />
      <div style={{ opacity: slant ? 0 : 1 }}><TexRow x={1160} y={445} start={at(scene, 3, 0.55)} tex={`x = 1 \\;\\text{and}\\; x = 9`} size={54} /></div>
      <div style={{ position: 'absolute', left: 1160, top: 555, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 4, 0.05), 12) }}>
        <Tex tex={slant ? `${fmt(g.Q[0])} - ${fmt(g.P[0])} = ${fmt(brace)}` : `9 - 1 = 8`} size={64} />
      </div>
      <div style={{ position: 'absolute', left: 1160, top: 660, whiteSpace: 'nowrap', fontSize: 58, fontWeight: 900, color: GREEN, opacity: ease(f, at(scene, 4, 0.3), 12) }}>
        brace = {fmt(brace)}
      </div>
      <div style={{ position: 'absolute', left: 1160, top: 740, whiteSpace: 'nowrap', fontSize: 38, fontWeight: 800, color: C.muted, opacity: ease(f, t1 - 6, 10) * (slant ? 1 : 0) }}>
        dragging the top-left corner
      </div>
    </>
  );
};

// ---- traps ----
const CARD_X = [15, 655, 1295];
const CARD_W = 610;
const CARD_TOP = 120;
const CARD_H = 600;

const MiniCard: React.FC<{ i: number; start: number; answer: string; note: string; noteStart: number; children: React.ReactNode }> = ({ i, start, answer, note, noteStart, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: CARD_X[i], top: CARD_TOP, width: CARD_W, height: CARD_H, background: C.card, borderRadius: 28, border: `5px solid ${RED}`, boxShadow: '0 8px 30px rgba(239,67,67,0.1)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 24, top: 6, fontSize: 70, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{answer}</div>
      <div style={{ position: 'absolute', left: 24, top: 88, fontSize: 40, fontWeight: 800, color: RED, whiteSpace: 'nowrap', ...fadeUp(f, noteStart) }}>{note}</div>
      {children}
    </div>
  );
};

const CRow: React.FC<{ i: number; top: number; start: number; tex: string }> = ({ i, top, start, tex }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 24, top, whiteSpace: 'nowrap', ...fadeUp(f, start) }}><Tex tex={tex} size={50} /></div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const mini = (i: number) => mk(CARD_X[i] + 30, CARD_TOP + CARD_H - 50, 42);
  const [m0, m1, m2] = [mini(0), mini(1), mini(2)];
  const draw = (i: number, st: number) => ease(f, st, 14);
  const O = (m: M) => m(g.O);
  const ring = 1;
  void ring;
  const arrow = ease(f, at(scene, 2, 0.3), 12);
  const ax = m0([12.4, 0])[0];
  const b4 = ease(f, at(scene, 4, 0.4), 12);
  const b4r = ease(f, at(scene, 4, 0.75), 12);
  const mid3 = ease(f, at(scene, 5, 0.2), 12);
  return (
    <>
      <MiniCard i={0} start={at(scene, 0, 0.3)} answer="D · 9" note="the midsegment" noteStart={at(scene, 1, 0.4)}>
        <CRow i={0} top={150} start={at(scene, 1, 0.55)} tex={'(6 + 12) \\div 2 = 9'} />
      </MiniCard>
      <MiniCard i={1} start={at(scene, 0, 0.55)} answer="B · 4" note="one piece only" noteStart={at(scene, 4, 0.2)}>
        <CRow i={1} top={150} start={at(scene, 4, 0.4)} tex={'\\text{left } 4\\text{, then stop}'} />
      </MiniCard>
      <MiniCard i={2} start={at(scene, 0, 0.8)} answer="A · 3" note="between the diagonals" noteStart={at(scene, 5, 0.2)}>
        <CRow i={2} top={150} start={at(scene, 6, 0.4)} tex={'(12 - 6) \\div 2 = 3'} />
      </MiniCard>
      <Stage>
        {[m0, m1, m2].map((m, i) => (
          <g key={i} opacity={ease(f, at(scene, 0, 0.5 + i * 0.2), 12)}>
            <Body m={m} g={g} sw={6} />
            <Diags m={m} g={g} w={5} />
            <Dot p={O(m)} r={10} />
          </g>
        ))}
        {/* D: midsegment below the brace, 1/2 vs 1/3 down */}
        <Brace m={m0} g={g} w={9} p={draw(0, at(scene, 1, 0.1))} />
        <Mid m={m0} g={g} w={7} o={ease(f, at(scene, 1, 0.3), 12)} />
        <g opacity={arrow}>
          <line x1={ax} y1={m0([0, 6])[1]} x2={ax} y2={m0([0, 0])[1]} stroke={C.muted} strokeWidth={4} strokeLinecap="round" />
          <line x1={ax - 14} y1={m0([0, 4])[1]} x2={ax + 14} y2={m0([0, 4])[1]} stroke={GREEN} strokeWidth={7} strokeLinecap="round" />
          <line x1={ax - 14} y1={m0([0, 3])[1]} x2={ax + 14} y2={m0([0, 3])[1]} stroke={RED} strokeWidth={7} strokeLinecap="round" />
        </g>
        {/* B: only the left piece */}
        <Seg a={m1(g.P)} b={m1(g.O)} color={GREEN} w={11} p={b4} />
        <Seg a={m1(g.O)} b={m1(g.Q)} color={GREEN} w={8} dash="10 9" o={0.7 * b4r} />
        <Lbl p={pt(mid(m1(g.P), m1(g.O)), 0, 36)} text="4" color={GREEN} size={52} o={b4} />
        <Lbl p={pt(mid(m1(g.O), m1(g.Q)), 4, 40)} text="+ 4 ?" color={RED} size={50} o={b4r} />
        {/* A: the middle part of the midsegment */}
        <Seg a={m2(g.ML)} b={m2(g.MR)} color={RED} w={5} dash="8 8" o={0.45 * mid3} />
        <Seg a={m2(g.MD)} b={m2(g.MA)} color={RED} w={12} p={mid3} />
        <Lbl p={pt(mid(m2(g.MD), m2(g.MA)), 0, 38)} text="3" color={RED} size={52} o={mid3} />
      </Stage>
      <div style={{ position: 'absolute', left: ax + 14, top: m0([0, 4])[1] - 74, ...fadeUp(f, at(scene, 3, 0.3)) }}><Tex tex="\tfrac{1}{3}" size={46} color={GREEN} /></div>
      <div style={{ position: 'absolute', left: ax + 14, top: m0([0, 3])[1] + 4, ...fadeUp(f, at(scene, 3, 0.3)) }}><Tex tex="\tfrac{1}{2}" size={46} color={RED} /></div>
      <div style={{ position: 'absolute', left: 380, top: 765, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.primary}`, borderRadius: 999, padding: '4px 40px', fontSize: 42, fontWeight: 900, boxShadow: '0 6px 20px rgba(12,194,129,0.18)', ...fadeUp(f, at(scene, 7, 0.3)) }}>
        through the crossing point · <span style={{ color: C.primary }}>leg to leg ✓</span>
      </div>
    </>
  );
};

// ---- variant ----
const VM = MAINM;

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  return (
    <>
      <Stage>
        <Body m={VM} g={g} p={ease(f, 4, 22)} />
        <Diags m={VM} g={g} p={ease(f, 12, 24)} />
        <Brace m={VM} g={g} p={ease(f, 20, 18)} />
        <Dot p={VM(g.O)} o={pop(f, 34)} />
        <Lbl p={VM([g.O[0] + 1.5, g.O[1] + 0.5])} text="?" color={GREEN} size={64} o={ease(f, 36, 10)} />
        <Bases m={VM} g={g} top="4" bot="12" o={ease(f, at(scene, 1, 0.5), 10)} />
      </Stage>
      <Pill x={PX - 20} y={120} color={VIO} style={fadeUp(f, at(scene, 0, 0.1))}>Your turn</Pill>
      <PromptCard x={PX - 20} y={200} w={800} f={f} start={at(scene, 1, 0.1)} variant />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  return (
    <>
      <Stage>
        <Body m={VM} g={g} />
        <Diags m={VM} g={g} />
        <Brace m={VM} g={g} />
        <Dot p={VM(g.O)} />
        <Lbl p={VM([g.O[0] + 1.5, g.O[1] + 0.5])} text="?" color={GREEN} size={64} />
        <Bases m={VM} g={g} top="4" bot="12" />
      </Stage>
      <div style={{ position: 'absolute', left: PX - 20, top: 150, width: 800, fontSize: 44, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 4) }}>
        Bases 4 and 12. Brace through the crossing point. How long is it?
      </div>
      <Countdown scene={scene} seconds={5} x={1520} y={560} tick={TICK} />
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  const m = VM;
  const split = ease(f, at(scene, 1, 0.2), 12);
  const tickO = ease(f, at(scene, 1, 0.55), 12);
  const lab3 = ease(f, at(scene, 2, 0.55), 12);
  const lab3b = ease(f, at(scene, 2, 0.8), 12);
  const midO = ease(f, at(scene, 6, 0.35), 12);
  const fade13 = fadeTo(f, at(scene, 2, 0.5), 0, 10);
  const reveal = at(scene, 3, 0.7);
  const ax = m([12.45, 0])[0];
  return (
    <>
      <Stage>
        <Body m={m} g={g} />
        <Diags m={m} g={g} />
        <Brace m={m} g={g} />
        <Dot p={m(g.O)} />
        <Bases m={m} g={g} top="4" bot="12" />
        <Mid m={m} g={g} o={midO} />
        {/* split marks 1 : 3 on a diagonal */}
        <Lbl p={pt(m(mid(g.A, g.O)), -22, 34)} text="1" color={C.amber} size={56} o={split * fade13} />
        <Lbl p={pt(m(mid(g.O, g.C)), -22, 34)} text="3" color={C.amber} size={56} o={split * fade13} />
        {/* 1/4 down */}
        <g opacity={tickO * fade13}>
          <line x1={ax} y1={m([0, 6])[1]} x2={ax} y2={m([0, 0])[1]} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          <line x1={ax - 22} y1={m([0, g.O[1]])[1]} x2={ax + 22} y2={m([0, g.O[1]])[1]} stroke={C.amber} strokeWidth={9} strokeLinecap="round" />
        </g>
        <Lbl p={pt(mid(m(g.P), m(g.O)), 0, 40)} text="3" color={GREEN} size={60} o={lab3} />
        <Lbl p={pt(mid(m(g.O), m(g.Q)), 0, 40)} text="3" color={GREEN} size={60} o={lab3b} />
      </Stage>
      <div style={{ position: 'absolute', left: ax + 30, top: m([0, g.O[1]])[1] - 36, opacity: ease(f, at(scene, 1, 0.55), 12) * fade13 }}><Tex tex="\tfrac{1}{4}" size={52} color={C.amber} /></div>
      <TexRow x={PX + 40} y={140} start={at(scene, 0, 0.4)} tex={`4 : 12 = ${cl(C.amber, '1 : 3')}`} size={60} />
      <TexRow x={PX + 40} y={240} start={at(scene, 1, 0.5)} tex={`\\text{crossing: } ${cl(C.amber, '\\tfrac{1}{4}')} \\text{ down}`} size={54} />
      <TexRow x={PX + 40} y={340} start={at(scene, 2, 0.5)} tex={`\\tfrac{1}{4} \\times 12 = ${cl(GREEN, '3')}`} size={58} />
      <TexRow x={PX + 40} y={470} start={at(scene, 4, 0.4)} tex={`\\dfrac{2 \\cdot 4 \\cdot 12}{16} = \\dfrac{96}{16} = ${cl(GREEN, '6')}`} size={52} />
      <Badge x={1770} y={385} value="6 m" small start={reveal} />
      <Confetti x={1770} y={385} start={reveal} seed={21} />
      <div style={{ position: 'absolute', left: PX + 40, top: 620, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${RED}`, borderRadius: 24, padding: '4px 30px', fontSize: 46, fontWeight: 900, color: RED, ...fadeUp(f, at(scene, 6, 0.4)) }}>
        8 = the midsegment ✗
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { tex: string; label: string; color: string }[] = [
    { tex: '6 : 12 = 1 : 2', label: 'the diagonals cut each other in the ratio of the bases', color: C.amber },
    { tex: '', label: 'ratio → where they cross → similar triangles → each piece', color: GREEN },
    { tex: '\\text{brace} \\neq \\text{midsegment}', label: 'the brace is closer to the short base', color: RED },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 120, top: 190 + i * 200, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 40px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 30, ...fadeUp(f, at(scene, i, 0.15)) }}>
          <div style={{ fontSize: 42, fontWeight: 800, color: C.ink, lineHeight: 1.25, maxWidth: r.tex ? 900 : 1560 }}>{r.label}</div>
          {r.tex ? <Tex tex={r.tex} size={52} /> : null}
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="Look for the hidden triangles!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="SAT-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): trapezoid, both diagonals, the brace bar "?" and the red
// dashed midsegment "9?". No numbers on the figure, no answer.
export const Thumb: React.FC = () => {
  const m = mk(26, 480, 52);
  const g = G1;
  return (
    <ThumbFrame chip="SAT Math Practice" lines={['Think', "it's", <span key="n" style={{ color: RED }}>9?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Body m={m} g={g} sw={9} />
        <Diags m={m} g={g} w={9} />
        <Brace m={m} g={g} w={16} />
        <Mid m={m} g={g} w={11} />
        <Dot p={m(g.O)} r={17} />
        <Lbl p={m([g.O[0] + 2.45, g.O[1] + 0.65])} text="?" color={GREEN} size={84} />
        <Lbl p={pt(m(g.MR), 62, 4)} text="9?" color={RED} size={80} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void Text;
