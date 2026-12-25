import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-circle-through-square-8';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry ----------
// True figure: square 0-8, circle centre (4, 3), radius 5 (verify.py). Before the pause it is drawn OFF-scale
// (12 wide : 10 tall, circle truly through A, B and touching CD, radius 6.8) so no side can be used as a ruler.
type Geo = { ax: number; ay: number; w: number; h: number; cx: number; cy: number; r: number };
const geo = (ax: number, ay: number, u: number, w: number, h: number, cx: number, cy: number, r: number): Geo => ({ ax, ay, w: w * u, h: h * u, cx: ax + cx * u, cy: ay - cy * u, r: r * u });
const mix = (a: Geo, b: Geo, p: number): Geo => Object.fromEntries((Object.keys(a) as (keyof Geo)[]).map((k) => [k, a[k] + (b[k] - a[k]) * p])) as Geo;
const OFF = geo(250, 680, 40, 12, 10, 6, 3.2, 6.8);
const TRUE = geo(270, 650, 55, 8, 8, 4, 3, 5);
const VOFF = geo(280, 720, 34, 12, 14, 6, 40 / 7, 58 / 7);
const VTRUE = geo(300, 720, 29, 12, 18, 6, 8, 10);
const P = (x: number, y: number): Pt => [270 + 55 * x, 650 - 55 * y];
const PANEL = 980;

const VIOLET = C.violet; // r (radii)
const AMBER = C.amber; // 8 - r (centre height)
const GREEN = C.primary; // 4 (sideways distance)
const RED = C.red;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json); throws if the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

/** First frame of line i. */
const s0 = (s: Scene, i: number) => s.lines[i].from;

// ---------- drawing helpers ----------

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Straight segment that draws itself from a to b as p goes 0 to 1. */
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: string; p?: number; o?: number }> = ({ a, b, color = C.ink, w = 6, dash, p = 1, o = 1 }) =>
  p <= 0 || o <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 11, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

/** An expanding ring around a point, twice, from frame `start`. */
const Pulse: React.FC<{ p: Pt; start: number; color: string }> = ({ p, start, color }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 56) return null;
  const k = (t % 28) / 28;
  return <circle cx={p[0]} cy={p[1]} r={16 + 34 * k} fill="none" stroke={color} strokeWidth={6} opacity={1 - k} />;
};

/** Right-angle square at `c`, along unit directions d1 and d2 (pixels). */
const RA: React.FC<{ c: Pt; d1: Pt; d2: Pt; color?: string; o?: number; s?: number }> = ({ c, d1, d2, color = C.ink, o = 1, s = 22 }) =>
  o <= 0 ? null : (
    <path d={`M ${c[0] + d1[0] * s} ${c[1] + d1[1] * s} L ${c[0] + (d1[0] + d2[0]) * s} ${c[1] + (d1[1] + d2[1]) * s} L ${c[0] + d2[0] * s} ${c[1] + d2[1] * s}`} stroke={color} strokeWidth={5} fill="none" opacity={o} />
  );

/** Bracket from a to b pushed out by d; label at an absolute point. */
const Br: React.FC<{ a: Pt; b: Pt; d: Pt; color: string; o: number; label?: string; lp?: Pt; size?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ a, b, d, color, o, label, lp, size = 48, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${a[0] + d[0] * 0.4} ${a[1] + d[1] * 0.4} L ${a[0] + d[0]} ${a[1] + d[1]} L ${b[0] + d[0]} ${b[1] + d[1]} L ${b[0] + d[0] * 0.4} ${b[1] + d[1] * 0.4}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {label && lp && <Lbl p={lp} text={label} color={color} size={size} anchor={anchor} />}
    </g>
  );

/** Filled polygon. */
const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={0.17 * o} />;

/** Square/rectangle + circle + corner letters + side labels, drawn from a pixel geometry. */
const Fig: React.FC<{ g: Geo; right?: string; bottom?: string; circleO?: number; labelsO?: number; rightO?: number }> = ({ g, right = '', bottom = '', circleO = 1, labelsO = 1, rightO = 1 }) => {
  const bx = g.ax + g.w;
  const dy = g.ay - g.h;
  return (
    <>
      <rect x={g.ax} y={dy} width={g.w} height={g.h} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={g.cx} cy={g.cy} r={g.r} fill={C.blue} fillOpacity={0.07 * circleO} stroke={C.blue} strokeWidth={6} opacity={circleO} />
      <Lbl p={[g.ax - 36, g.ay + 34]} text="A" opacity={labelsO} />
      <Lbl p={[bx + 36, g.ay + 34]} text="B" opacity={labelsO} />
      <Lbl p={[bx + 36, dy - 30]} text="C" opacity={labelsO} />
      <Lbl p={[g.ax - 36, dy - 30]} text="D" opacity={labelsO} />
      {right && <Lbl p={[bx + 46, dy + 52]} text={right} size={56} opacity={labelsO * rightO} />}
      {bottom && <Lbl p={[g.ax + g.w / 2, g.ay + 44]} text={bottom} size={56} opacity={labelsO} />}
    </>
  );
};

const NotToScale: React.FC<{ o?: number; x?: number; y?: number }> = ({ o = 1, x = 320, y = 140 }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 800, color: C.muted, background: C.card, borderRadius: 999, padding: '0 30px', whiteSpace: 'nowrap', opacity: o }}>Not to scale</div>;

/** The five choice chips; `lit(i)` is the frame at which chip i pulses. */
const Chips: React.FC<{ x: number; y: number; lit?: (i: number) => number; start?: number }> = ({ x, y, lit, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start) }}>
      {['16π', '20π', '25π', '32π', '64π'].map((c, i) => {
        const t = lit ? f - lit(i) : -1;
        const k = t >= 0 && t < 20 ? Math.sin((t / 20) * Math.PI) : 0;
        return (
          <div key={c} style={{ background: C.card, borderRadius: 18, padding: '10px 14px', fontSize: 48, fontWeight: 800, boxShadow: `0 4px 14px rgba(30,40,80,0.1), 0 0 0 ${6 * k}px ${C.primary}`, transform: `scale(${1 + 0.1 * k})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A maths line on the right panel (cross-fade by passing `opacity`). */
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

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const two = wf(scene, 0, 'two corners');
  const kiss = wf(scene, 0, 'kisses');
  const how = wf(scene, 0, 'how big');
  const A: Pt = [250, 680], B: Pt = [730, 680], T: Pt = [490, 280];
  return (
    <>
      <Stage>
        <Fig g={OFF} right="8" />
        {[A, B].map((q, i) => <g key={i}><Pulse p={q} start={two} color={GREEN} /><Dot p={q} color={GREEN} r={15} o={ease(f, two, 8)} /></g>)}
        <Pulse p={T} start={kiss} color={VIOLET} />
        <Dot p={T} color={VIOLET} r={15} o={ease(f, kiss, 8)} />
      </Stage>
      <NotToScale />
      <Text x={PANEL} y={260} w={900} size={60} weight={900} style={{ whiteSpace: 'nowrap', ...fadeUp(f, two) }}>Grabs <span style={{ color: GREEN }}>two corners</span></Text>
      <Text x={PANEL} y={370} w={900} size={60} weight={900} style={{ whiteSpace: 'nowrap', ...fadeUp(f, kiss) }}>Kisses <span style={{ color: VIOLET }}>one side</span></Text>
      <Pill x={PANEL} y={520} color={VIOLET} style={{ fontSize: 60, ...fadeUp(f, how - 12) }}>area = ?</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = ['sixteen', 'twenty', 'twenty five', 'thirty two', 'sixty four'];
  return (
    <>
      <Stage>
        <Fig g={OFF} right="8" circleO={ease(f, 4, 14)} />
      </Stage>
      <NotToScale />
      <Card x={PANEL - 30} y={140} w={900} h={430} style={fadeUp(f, 0)}>
        <div style={{ padding: '32px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.45 }}>
          Square ABCD has <Mark on={wf(scene, 1, 'side')}>side length 8</Mark>. A circle{' '}
          <Mark on={wf(scene, 2, 'passes')}>passes through A and B</Mark> and{' '}
          <Mark on={wf(scene, 2, 'touches')}>touches side CD at exactly one point</Mark>, as shown. What is the{' '}
          <Mark on={wf(scene, 3, 'area')}>area of the circle</Mark>?
        </div>
      </Card>
      <Chips x={PANEL - 40} y={690} start={40} lit={(i) => wf(scene, 4, lit[i])} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = wf(scene, 0, 'two bottom');
  const a1 = wf(scene, 1, 'touches');
  const A: Pt = [250, 680], B: Pt = [730, 680], T: Pt = [490, 280];
  return (
    <>
      <Stage>
        <Fig g={OFF} right="8" />
        {[A, B].map((q, i) => <g key={i}><Pulse p={q} start={a0} color={GREEN} /><Dot p={q} color={GREEN} r={15} o={ease(f, a0, 8)} /></g>)}
        <Pulse p={T} start={a1} color={VIOLET} />
        <Dot p={T} color={VIOLET} r={15} o={ease(f, a1, 8)} />
      </Stage>
      <NotToScale />
      <Check x={PANEL} y={210} start={a0}>Goes through A and B</Check>
      <Check x={PANEL} y={320} start={a1}>Touches CD at one point</Check>
      <Eq y={470} start={wf(scene, 2, 'area')} tex="\text{area} = \pi \times r^2" size={72} />
      <Pill x={PANEL} y={640} color={VIOLET} style={{ fontSize: 56, ...fadeUp(f, wf(scene, 2, 'need the radius')) }}>r = ?</Pill>
    </>
  );
};

/** Countdown, scaled down so question, choices and figure all fit. */
const SmallCount: React.FC<{ scene: Scene; x: number; y: number }> = ({ scene, x, y }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.6)', transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={OFF} right="8" />
      </Stage>
      <NotToScale />
      <Text x={PANEL - 20} y={120} w={900} size={48} weight={600} style={fadeUp(f, 0)}>
        Square ABCD has side length 8. A circle passes through A and B and touches side CD at exactly one point, as shown. What is the area of the circle?
      </Text>
      <Chips x={PANEL - 40} y={440} />
      <SmallCount scene={scene} x={1400} y={685} />
    </>
  );
};

// ---- Solution 1 ----

const Sol1Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const morph = ease(f, 0, 24);
  const c0 = wf(scene, 0, 'center');
  const ra = wf(scene, 1, 'from a');
  const rb = wf(scene, 1, 'from b');
  const mid = wf(scene, 1, 'middle');
  const four = wf(scene, 2, 'four');
  const half = wf(scene, 2, 'half');
  const rT = wf(scene, 3, 'radius');
  const perp = wf(scene, 3, 'right angle');
  const same = wf(scene, 4, 'straight above');
  const lab = wf(scene, 5, 'radius r');
  const below = wf(scene, 5, 'below');
  const whole = wf(scene, 6, 'eight');
  const split = wf(scene, 6, 'eight minus');
  const pulse = ease(f, same, 8) * (1 - ease(f, same + 45, 10));
  const A = P(0, 0), B = P(8, 0), O = P(4, 3), T = P(4, 8), M = P(4, 0);
  return (
    <>
      <Stage>
        <Fig g={mix(OFF, TRUE, morph)} right="8" rightO={1 - ease(f, whole - 6, 6)} />
        <Dot p={O} color={VIOLET} r={14} o={ease(f, c0, 8)} />
        <Lbl p={[O[0] + 118, O[1]]} text="center?" color={VIOLET} opacity={ease(f, c0, 10) * (1 - ease(f, rT - 6, 8))} />
        <Seg a={O} b={A} color={VIOLET} p={ease(f, ra, 14)} />
        <Seg a={O} b={B} color={VIOLET} p={ease(f, rb, 14)} />
        <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" p={ease(f, mid, 16)} />
        <Br a={[A[0], A[1] + 6]} b={[M[0], M[1] + 6]} d={[0, 14]} color={GREEN} o={ease(f, four, 10)} label="4" lp={[(A[0] + M[0]) / 2, A[1] + 48]} />
        <Seg a={O} b={T} color={VIOLET} p={ease(f, rT, 14)} />
        <RA c={T} d1={[1, 0]} d2={[0, 1]} o={ease(f, perp, 8)} />
        <Seg a={T} b={M} color={VIOLET} w={13} o={pulse * 0.5} />
        <Dot p={T} color={VIOLET} r={14} o={ease(f, rT, 8)} />
        <Pulse p={T} start={same} color={VIOLET} />
        <Lbl p={[O[0] + 36, (O[1] + T[1]) / 2]} text="r" color={VIOLET} size={60} opacity={ease(f, lab, 10)} />
        <Br a={[210, T[1]]} b={[210, A[1]]} d={[-30, 0]} color={C.ink} o={ease(f, whole, 10)} label="8" lp={[140, (T[1] + A[1]) / 2]} size={56} />
        <Br a={[780, T[1]]} b={[780, O[1]]} d={[12, 0]} color={VIOLET} o={ease(f, split, 10)} label="r" lp={[820, (T[1] + O[1]) / 2]} anchor="start" size={56} />
        <Br a={[780, O[1]]} b={[780, B[1]]} d={[12, 0]} color={AMBER} o={ease(f, split, 10)} label="8 − r" lp={[814, (O[1] + B[1]) / 2]} anchor="start" />
      </Stage>
      <NotToScale o={1 - ease(f, 0, 10)} />
      <Eq y={230} start={half} tex="\text{sideways from A} = 8 \div 2 = 4" color={GREEN} size={56} />
      <Eq y={360} start={below} tex="\text{below } CD = r" color={VIOLET} size={56} />
      <Eq y={490} start={split} tex="\text{height of center} = 8 - r" color={AMBER} size={56} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const oa = wf(scene, 0, 'draw');
  const isr = wf(scene, 0, 'also');
  const tri = wf(scene, 1, 'right triangle');
  const leg4 = wf(scene, 1, 'four');
  const leg8 = wf(scene, 1, 'eight minus');
  const py = wf(scene, 2, 'r squared');
  const sq4 = wf(scene, 3, 'sixteen');
  const sq8 = wf(scene, 3, 'sixty four');
  const m16 = wf(scene, 3, 'minus sixteen');
  const comb = s0(scene, 4);
  const cancel = wf(scene, 4, 'cancels');
  const sixteenR = wf(scene, 4, 'sixteen r');
  const div = wf(scene, 5, 'divide');
  const five = wf(scene, 5, 'five');
  const area = wf(scene, 6, 'area');
  const reveal = wf(scene, 7, 'twenty five');
  const three = wf(scene, 8, 'three above');
  const check = wf(scene, 8, 'three squared');
  const phaseA = 1 - ease(f, div - 8, 8);
  const A = P(0, 0), O = P(4, 3), T = P(4, 8), M = P(4, 0);
  return (
    <>
      <Stage>
        <Fig g={TRUE} />
        <Dot p={O} color={VIOLET} r={14} />
        <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" />
        <Seg a={O} b={T} color={VIOLET} />
        <Lbl p={[O[0] + 36, (O[1] + T[1]) / 2]} text={f >= five ? '5' : 'r'} color={VIOLET} size={60} />
        <Seg a={O} b={A} color={VIOLET} w={9} p={ease(f, oa, 14)} />
        <Shade pts={[O, M, A]} color={AMBER} o={ease(f, tri, 14)} />
        <Seg a={O} b={M} color={AMBER} w={9} p={ease(f, leg8, 14)} />
        <Seg a={M} b={A} color={GREEN} w={9} p={ease(f, leg4, 14)} />
        <RA c={M} d1={[-1, 0]} d2={[0, -1]} o={ease(f, tri, 8)} />
        <Lbl p={[(O[0] + A[0]) / 2 - 30, (O[1] + A[1]) / 2 - 36]} text={f >= five ? '5' : 'r'} color={VIOLET} size={60} opacity={ease(f, isr, 10)} />
        <Lbl p={[(M[0] + A[0]) / 2, A[1] + 44]} text="4" color={GREEN} size={56} opacity={ease(f, leg4, 10)} />
        <Lbl p={[M[0] + 22, (O[1] + M[1]) / 2]} text="8 − r" color={AMBER} opacity={ease(f, leg8, 10) * (1 - ease(f, three, 8))} anchor="start" />
        <Lbl p={[M[0] + 40, (O[1] + M[1]) / 2]} text="3" color={AMBER} size={60} opacity={ease(f, three, 8)} anchor="start" />
      </Stage>
      <Eq y={140} start={py} tex="r^2 = 4^2 + (8 - r)^2" size={60} />
      <Eq y={250} start={sq4} tex="4^2 = 16" color={GREEN} size={56} opacity={phaseA} />
      <Eq y={345} start={sq8} tex="(8 - r)^2 = 64 - 16r + r^2" color={AMBER} size={56} opacity={phaseA} />
      <Eq y={440} start={m16} tex="8r + 8r = 16r" color={C.muted} size={56} opacity={phaseA} />
      <Eq y={540} start={comb} tex="r^2 = 16 + 64 - 16r + r^2" size={56} opacity={phaseA * (1 - ease(f, cancel, 8))} />
      <Eq y={540} start={comb} tex="\cancel{r^2} = 16 + 64 - 16r + \cancel{r^2}" size={56} opacity={phaseA * ease(f, cancel, 8)} />
      <Eq y={650} start={sixteenR} tex="16r = 16 + 64 = 80" size={56} opacity={phaseA} />
      <Eq y={255} start={div} tex="16r = 80" size={56} />
      <Eq y={355} start={div} tex="r = 80 \div 16" size={56} opacity={1 - ease(f, five, 6)} />
      <Eq y={355} start={div} tex="r = 80 \div 16 = 5" color={C.green} size={56} opacity={ease(f, five, 6)} />
      <Eq y={450} start={area} tex="\text{area} = \pi \times 5^2" size={64} opacity={1 - ease(f, reveal, 6)} />
      <Eq y={450} start={area} tex="\text{area} = \pi \times 5^2 = 25\pi" color={C.green} size={64} opacity={ease(f, reveal, 6)} />
      <Eq y={545} start={check} tex="3^2 + 4^2 = 9 + 16 = 25 = 5^2\ \checkmark" color={C.green} size={56} />
      <Answer x={1320} y={755} value="25π" start={reveal} chime={CHIME} />
      <Pill x={1520} y={720} color={C.green} style={{ ...fadeUp(f, reveal + 6), fontSize: 48 }}>Choice C</Pill>
      <Confetti x={1320} y={755} start={reveal} seed={5} />
    </>
  );
};

// ---- Solution 2 ----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const back = wf(scene, 0, 'backwards');
  const gives = wf(scene, 1, 'radius');
  const below = wf(scene, 1, 'far below');
  const fromA = wf(scene, 1, 'far from a');
  const t16 = wf(scene, 2, 'sixteen');
  const r4 = wf(scene, 2, 'radius four');
  const up4 = wf(scene, 2, 'four above');
  const six = wf(scene, 2, 'almost six');
  const no = wf(scene, 2, 'no match');
  const t25 = wf(scene, 3, 'twenty five');
  const r5 = wf(scene, 3, 'radius five');
  const up3 = wf(scene, 3, 'three above');
  const five = wf(scene, 3, 'exactly five');
  const yes = wf(scene, 3, 'match');
  const when = wf(scene, 4, 'pick');
  // centre height above AB, stepped: a sample, then 16π's (4), then 25π's (3)
  const h = f >= up3 ? 3 : f >= up4 ? 4 : 2.2;
  const show = f >= below && !(f >= t16 && f < up4) && !(f >= t25 && f < up3);
  const Q = P(4, h), A = P(0, 0), T = P(4, 8), M = P(4, 0);
  const ok = f >= up3;
  const col = [PANEL, PANEL + 150, PANEL + 240, PANEL + 610];
  const rowY = [300, 420];
  return (
    <>
      <Stage>
        <Fig g={TRUE} circleO={1 - 0.8 * ease(f, 0, 12)} />
        <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" />
        {show && f >= up4 && <circle cx={Q[0]} cy={Q[1]} r={(8 - h) * 55} fill="none" stroke={ok ? C.green : RED} strokeWidth={6} strokeDasharray={ok ? undefined : '16 12'} />}
        {show && ok && <Shade pts={[Q, M, A]} color={GREEN} o={ease(f, five, 14)} />}
        {show && <Seg a={T} b={Q} color={VIOLET} w={8} />}
        {show && f >= fromA && <Seg a={Q} b={A} color={ok ? C.green : RED} w={8} dash={ok ? undefined : '12 10'} />}
        {show && <Dot p={Q} color={VIOLET} r={15} />}
        {show && <Lbl p={[Q[0] + 36, (Q[1] + T[1]) / 2]} text={f >= up3 ? '5' : f >= up4 ? '4' : 'r'} color={VIOLET} size={60} />}
        {show && f >= fromA && f < up4 && <Lbl p={[(Q[0] + A[0]) / 2 - 30, (Q[1] + A[1]) / 2 - 36]} text="r ?" color={RED} />}
        {show && f >= six && f < t25 && <Lbl p={[(Q[0] + A[0]) / 2 - 36, (Q[1] + A[1]) / 2 - 36]} text="≈ 6" color={RED} size={56} />}
        {show && f >= five && <Lbl p={[(Q[0] + A[0]) / 2 - 30, (Q[1] + A[1]) / 2 - 36]} text="5" color={C.green} size={56} />}
        {show && ok && <Lbl p={[M[0] + 40, (Q[1] + M[1]) / 2]} text="3" color={AMBER} size={56} anchor="start" />}
        {show && ok && <Lbl p={[(A[0] + M[0]) / 2, A[1] + 44]} text="4" color={GREEN} size={56} />}
      </Stage>
      <Card x={PANEL - 30} y={150} w={890} h={370} o={ease(f, back, 12)} />
      {['area', 'r', 'center up', 'to A'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: col[i], top: 185, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, [back, gives, below, fromA][i]) }}>{t}</div>
      ))}
      <Eq y={rowY[0]} x={col[0]} start={t16} tex="16\pi" size={56} />
      <Eq y={rowY[0]} x={col[1]} start={r4} tex="4" size={56} color={VIOLET} />
      <Eq y={rowY[0]} x={col[2]} start={up4} tex="8 - 4 = 4" size={56} color={AMBER} />
      <Eq y={rowY[0]} x={col[3]} start={six} tex="\approx 6" size={56} color={RED} />
      <Eq y={rowY[0]} x={col[3] + 160} start={no} tex="\times" size={60} color={RED} />
      <Eq y={rowY[1]} x={col[0]} start={t25} tex="25\pi" size={56} />
      <Eq y={rowY[1]} x={col[1]} start={r5} tex="5" size={56} color={VIOLET} />
      <Eq y={rowY[1]} x={col[2]} start={up3} tex="8 - 5 = 3" size={56} color={AMBER} />
      <Eq y={rowY[1]} x={col[3]} start={five} tex="5" size={56} color={C.green} />
      <Eq y={rowY[1]} x={col[3] + 160} start={yes} tex="\checkmark" size={60} color={C.green} />
      <Card x={PANEL - 30} y={600} w={890} h={190} o={ease(f, when, 10)} accent={C.primary}>
        <div style={{ padding: '30px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>Each check is quick? <span style={{ color: C.primary }}>Test the choices.</span></div>
      </Card>
    </>
  );
};

// ---- Traps ----

const TRAPS = [
  { k: 'A', v: '16π', text: 'radius 4 is only the sideways part' },
  { k: 'E', v: '64π', text: 'radius 8: center only 4 from A' },
  { k: 'D', v: '32π', text: 'middle of the square: pokes past CD' },
  { k: 'B', v: '20π', text: 'center 2 up: never reaches CD' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 0, 'choice a');
  const four = wf(scene, 0, 'uses four');
  const side = wf(scene, 1, 'sideways');
  const tE = wf(scene, 2, 'choice e');
  const whole = wf(scene, 2, 'whole side');
  const onAB = wf(scene, 2, 'center on');
  const only = wf(scene, 2, 'only four');
  const tD = wf(scene, 3, 'choice d');
  const inMid = wf(scene, 3, 'center in');
  const corners = wf(scene, 4, 'all four');
  const pokes = wf(scene, 4, 'pokes');
  const tB = wf(scene, 5, 'choice b');
  const up2 = wf(scene, 5, 'two above');
  const never = wf(scene, 5, 'never');
  const habit = wf(scene, 6, 'does');
  const t = [tA, tE, tD, tB];
  const showA = f >= four && f < tE;
  const showE = f >= onAB && f < tD;
  const showD = f >= inMid && f < tB;
  const showB = f >= up2 && f < s0(scene, 6);
  const showOK = f >= s0(scene, 6);
  const A = P(0, 0), B = P(8, 0), Cc = P(8, 8), D = P(0, 8), M = P(4, 0), O = P(4, 3), T = P(4, 8);
  const Dc = P(4, 4), Bc = P(4, 2);
  const rD = Math.sqrt(32) * 55, rB = Math.sqrt(20) * 55;
  const topB = Bc[1] - rB;
  const dx = Math.sqrt(32 - 16) * 55; // the D circle crosses line CD at x = 4 ± 4, i.e. at the corners
  return (
    <>
      <Stage>
        <Fig g={TRUE} circleO={showOK ? 1 : 0.2} />
        {showA && (
          <>
            <Seg a={A} b={M} color={RED} w={12} p={ease(f, four, 12)} />
            <Lbl p={[(A[0] + M[0]) / 2, A[1] + 44]} text="4" color={RED} size={60} />
            <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" />
            <Dot p={O} color={VIOLET} r={14} o={ease(f, side, 8)} />
            <Seg a={O} b={A} color={VIOLET} w={7} dash="14 10" p={ease(f, side, 14)} />
          </>
        )}
        {f >= whole && f < onAB && (
          <>
            <Seg a={B} b={Cc} color={RED} w={12} p={ease(f, whole, 12)} />
            <Lbl p={[B[0] + 44, (B[1] + Cc[1]) / 2]} text="8" color={RED} size={60} />
          </>
        )}
        {showE && (
          <>
            <path d={`M ${M[0] - 440} ${M[1]} A 440 440 0 0 1 ${M[0] + 440} ${M[1]}`} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="16 12" opacity={ease(f, onAB, 14)} />
            <Seg a={M} b={T} color={RED} w={9} p={ease(f, onAB, 14)} />
            <Lbl p={[M[0] + 34, (M[1] + T[1]) / 2]} text="8" color={RED} size={60} />
            <Seg a={M} b={A} color={GREEN} w={12} p={ease(f, only, 10)} />
            <Lbl p={[(A[0] + M[0]) / 2, A[1] + 44]} text="4" color={GREEN} size={60} opacity={ease(f, only, 8)} />
            <Dot p={M} color={RED} r={16} />
          </>
        )}
        {showD && (
          <>
            <circle cx={Dc[0]} cy={Dc[1]} r={rD} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, inMid, 14)} />
            <Dot p={Dc} color={RED} r={16} />
            {[A, B, Cc, D].map((q, i) => <Dot key={i} p={q} color={RED} r={16} o={ease(f, corners, 8)} />)}
            <path d={`M ${Dc[0] - dx} ${D[1]} A ${rD} ${rD} 0 0 1 ${Dc[0] + dx} ${D[1]} Z`} fill={RED} opacity={0.35 * ease(f, pokes, 10)} />
          </>
        )}
        {showB && (
          <>
            <circle cx={Bc[0]} cy={Bc[1]} r={rB} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, up2, 14)} />
            <Seg a={M} b={Bc} color={AMBER} w={10} />
            <Lbl p={[M[0] + 34, (M[1] + Bc[1]) / 2]} text="2" color={AMBER} size={60} />
            <Dot p={Bc} color={RED} r={16} />
            <Seg a={[T[0], topB]} b={T} color={RED} w={10} dash="12 10" p={ease(f, never, 12)} />
            <Lbl p={[T[0] + 30, (topB + T[1]) / 2]} text="gap" color={RED} size={52} anchor="start" opacity={ease(f, never, 10)} />
          </>
        )}
        {showOK && (
          <>
            <Seg a={O} b={A} color={VIOLET} w={9} p={ease(f, habit, 14)} />
            <Seg a={O} b={T} color={VIOLET} w={9} p={ease(f, habit, 14)} />
            <Dot p={O} color={VIOLET} r={15} />
          </>
        )}
      </Stage>
      {TRAPS.map((c, i) => (
        <Card key={c.k} x={PANEL - 30} y={132 + i * 132} w={890} h={120} o={ease(f, t[i], 10)} accent={RED}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '0 24px', height: '100%' }}>
            <div style={{ flex: 'none', width: 200, textAlign: 'center', background: RED, color: '#fff', borderRadius: 16, padding: '4px 0', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>
              {c.k} {c.v}
            </div>
            <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.15 }}>{c.text}</div>
          </div>
        </Card>
      ))}
      <Card x={PANEL - 30} y={668} w={890} h={140} o={ease(f, habit, 12)} accent={C.primary}>
        <div style={{ padding: '8px 30px', fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>
          Does it go from the <span style={{ color: VIOLET }}>center</span> to the <span style={{ color: C.blue }}>circle</span>?
        </div>
      </Card>
    </>
  );
};

// ---- Variant ----

const VPROMPT = 'Rectangle ABCD: AB = 12, AD = 18.';

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={VOFF} right="18" bottom="12" circleO={ease(f, wf(scene, 1, 'circle'), 16)} />
      </Stage>
      <NotToScale />
      <Card x={PANEL - 30} y={190} w={890} h={420} style={fadeUp(f, 0)}>
        <div style={{ padding: '36px 44px', fontSize: 52, fontWeight: 600, lineHeight: 1.5 }}>
          Rectangle ABCD: <Mark on={wf(scene, 0, 'twelve')}>AB = 12</Mark>, <Mark on={wf(scene, 0, 'eighteen')}>AD{'\u00a0'}={'\u00a0'}18</Mark>. A circle passes through A and B and touches side CD. <Mark on={wf(scene, 1, 'area')}>What is its area?</Mark>
        </div>
      </Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={VOFF} right="18" bottom="12" />
      </Stage>
      <NotToScale />
      <Text x={PANEL - 20} y={150} w={900} size={52} weight={600} style={fadeUp(f, 0)}>
        {VPROMPT} A circle passes through A and B and touches side CD. What is its area?
      </Text>
      <SmallCount scene={scene} x={1400} y={680} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const half = wf(scene, 0, 'six');
  const belowTop = wf(scene, 0, 'r below');
  const split = wf(scene, 0, 'eighteen minus');
  const r1 = wf(scene, 1, 'r squared');
  const r2 = wf(scene, 1, 'eighteen minus');
  const cancel = wf(scene, 1, 'cancel');
  const r3 = wf(scene, 2, 'thirty six r');
  const r360 = wf(scene, 2, 'sixty');
  const div = wf(scene, 3, 'divide');
  const ten = wf(scene, 3, 'ten');
  const area = wf(scene, 3, 'area');
  const reveal = wf(scene, 4, 'one hundred');
  const check = wf(scene, 4, 'well done');
  const Q = (x: number, y: number): Pt => [300 + 29 * x, 720 - 29 * y];
  const A = Q(0, 0), B = Q(12, 0), M = Q(6, 0), O = Q(6, 8), T = Q(6, 18);
  return (
    <>
      <Stage>
        <Fig g={mix(VOFF, VTRUE, ease(f, 0, 20))} right="18" />
        <Seg a={T} b={M} color={C.muted} w={5} dash="14 12" p={ease(f, 20, 14)} />
        <Shade pts={[O, M, A]} color={AMBER} o={ease(f, r1, 14)} />
        <Dot p={O} color={VIOLET} r={13} o={ease(f, 24, 8)} />
        <Br a={[A[0], A[1] + 6]} b={[M[0], M[1] + 6]} d={[0, 28]} color={GREEN} o={ease(f, half, 10)} label="6" lp={[(A[0] + M[0]) / 2, A[1] + 76]} size={56} />
        <Seg a={O} b={T} color={VIOLET} o={ease(f, belowTop, 10)} w={8} />
        <Seg a={O} b={A} color={VIOLET} o={ease(f, r1, 10)} w={8} />
        <Lbl p={[O[0] + 24, (O[1] + T[1]) / 2]} text={f >= ten ? '10' : 'r'} color={VIOLET} size={60} anchor="start" opacity={ease(f, belowTop, 10)} />
        {f >= ten && <Lbl p={[(O[0] + A[0]) / 2 - 38, (O[1] + A[1]) / 2 - 40]} text="10" color={VIOLET} size={56} />}
        <Br a={[780, T[1]]} b={[780, O[1]]} d={[12, 0]} color={VIOLET} o={ease(f, belowTop, 10)} label={f >= ten ? '10' : 'r'} lp={[820, (T[1] + O[1]) / 2]} anchor="start" size={56} />
        <Br a={[780, O[1]]} b={[780, B[1]]} d={[12, 0]} color={AMBER} o={ease(f, split, 10)} label={f >= check ? '8' : '18 − r'} lp={[806, (O[1] + B[1]) / 2]} anchor="start" />
      </Stage>
      <NotToScale o={1 - ease(f, 0, 10)} />
      <Eq y={140} start={r1} tex="r^2 = 6^2 + (18 - r)^2" size={60} />
      <Eq y={245} start={r2} tex="r^2 = 36 + 324 - 36r + r^2" size={56} opacity={1 - ease(f, cancel, 8)} />
      <Eq y={245} start={r2} tex="\cancel{r^2} = 36 + 324 - 36r + \cancel{r^2}" size={56} opacity={ease(f, cancel, 8)} />
      <Eq y={345} start={r3} tex="36r = 36 + 324" size={56} opacity={1 - ease(f, r360, 6)} />
      <Eq y={345} start={r3} tex="36r = 36 + 324 = 360" size={56} opacity={ease(f, r360, 6)} />
      <Eq y={445} start={div} tex="r = 360 \div 36" size={56} opacity={1 - ease(f, ten, 6)} />
      <Eq y={445} start={div} tex="r = 360 \div 36 = 10" color={C.green} size={56} opacity={ease(f, ten, 6)} />
      <Eq y={550} start={area} tex="\text{area} = \pi \times 10^2" size={60} opacity={1 - ease(f, reveal, 6)} />
      <Eq y={550} start={area} tex="\text{area} = \pi \times 10^2 = 100\pi" color={C.green} size={60} opacity={ease(f, reveal, 6)} />
      <Eq y={665} start={check} tex="6^2 + 8^2 = 10^2\ \checkmark" color={C.green} size={56} />
      <Sequence from={reveal} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Pill x={1520} y={650} color={C.green} style={{ fontSize: 88, padding: '10px 44px', ...fadeUp(f, reveal) }}>100π</Pill>
      <Confetti x={1650} y={720} start={reveal} seed={7} />
    </>
  );
};

// ---- Recap ----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sign = wf(scene, 3, 'look');
  const out = fadeTo(f, sign - 6);
  const u = 40;
  const g = geo(1250, 640, u, 8, 8, 4, 3, 5);
  const p = (x: number, y: number): Pt => [1250 + u * x, 640 - u * y];
  const o = p(4, 3), t = p(4, 8), a = p(0, 0), m = p(4, 0);
  const rows = [
    { n: '1', t: 'Find the center first', s: wf(scene, 0, 'find') },
    { n: '2', t: 'Middle line, one radius below the side it touches', s: wf(scene, 1, 'middle') },
    { n: '3', t: 'Right triangle to a corner', s: wf(scene, 2, 'right triangle') },
  ];
  return (
    <>
      <Card x={110} y={170} w={900} h={540} o={ease(f, 0, 14) * out}>
        <div style={{ position: 'absolute', left: 50, top: 30, fontSize: 52, fontWeight: 900, color: C.primary }}>The big idea</div>
        {rows.map((r, i) => (
          <div key={r.n} style={{ position: 'absolute', left: 50, top: [125, 240, 400][i], width: 800, display: 'flex', gap: 22, fontSize: 50, fontWeight: 800, lineHeight: 1.25, ...fadeUp(f, r.s) }}>
            <div style={{ flex: 'none', width: 66, height: 66, borderRadius: '50%', background: C.primary, color: '#fff', textAlign: 'center', lineHeight: '66px', fontSize: 48 }}>{r.n}</div>
            <div>{r.t}</div>
          </div>
        ))}
      </Card>
      <Stage>
        <g opacity={out}>
          <Fig g={g} labelsO={0} />
          <Seg a={t} b={m} color={C.muted} w={5} dash="14 12" o={ease(f, rows[1].s, 10)} />
          <Dot p={o} color={VIOLET} r={13} o={ease(f, rows[0].s, 8)} />
          <Seg a={o} b={t} color={VIOLET} w={7} p={ease(f, rows[1].s + 30, 14)} />
          <Seg a={o} b={a} color={VIOLET} w={7} p={ease(f, rows[2].s, 14)} />
          <Seg a={o} b={m} color={AMBER} w={7} p={ease(f, rows[2].s + 8, 14)} />
          <Seg a={m} b={a} color={GREEN} w={7} p={ease(f, rows[2].s + 16, 14)} />
        </g>
      </Stage>
      <SignOff start={sign} text="Look straight down!" />
      <Confetti x={960} y={380} start={sign + 6} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-center': Sol1Center,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the off-scale figure with its one label. No radius, no centre, no answer.
export const Thumb: React.FC = () => {
  const g = geo(80, 448, 40, 12, 10, 6, 3.2, 6.8);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How', <span key="b" style={{ color: C.red }}>Big?</span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} right="8" />
      </svg>
    </ThumbFrame>
  );
};
