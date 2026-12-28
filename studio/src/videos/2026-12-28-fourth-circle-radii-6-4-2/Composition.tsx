import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-fourth-circle-radii-6-4-2';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Frame of a spoken phrase in line i (`skip` = which word of the phrase, `off` = frames after it, `nth` = which occurrence). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (maths coordinates, big center at the origin, y up): screen = (440 + 56u, 480 - 56v) ----------
const S = 56;
const P = (u: number, v: number): Pt => [440 + S * u, 480 - S * v];
const R4 = 12 / 7;
const FX = 18 / 7;
const FY = 24 / 7;
const BIG = P(0, 0);
const PUR = P(-2, 0);
const GRN = P(4, 0);
const FOU = P(FX, FY);
const RB = 6 * S;
const RP = 4 * S;
const RG = 2 * S;
const RF = R4 * S;
/** Where the fourth circle touches a circle of radius R centered at u = c. */
const tpt = (c: number, R: number, inside: boolean): Pt => {
  const d = inside ? R - R4 : R + R4;
  return P(c + ((FX - c) * R) / d, (FY * R) / d);
};
const TA = tpt(-2, 4, false);
const TB = tpt(4, 2, false);
const TC = tpt(0, 6, true);
const T2 = P(2, 0);
const TL = P(-6, 0);
const TR = P(6, 0);

const GREEN = C.primary;
const VIO = C.violet;
const DARK = C.ink;
const ACC = C.amber;
const RED = C.red;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const cg = (s: string) => cl('#0cc281', s);
const cv = (s: string) => cl('#7b61ff', s);
const cr = (s: string) => cl('#ef4343', s);

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- drawing helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 56, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 7, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;

const Circ: React.FC<{ c: Pt; r: number; color: string; p?: number; fill?: number; w?: number; o?: number }> = ({ c, r, color, p = 1, fill = 0.14, w = 7, o = 1 }) =>
  p <= 0 || o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={c[0]} cy={c[1]} r={r} fill={color} fillOpacity={fill * Math.min(1, p * 1.5)} />
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(-90 ${c[0]} ${c[1]})`} />
    </g>
  );

/** The figure: big circle, radius 4 (left, purple), radius 2 (right, green) and the fourth circle (orange). */
const Fig: React.FC<{ fou?: number; fouDy?: number; fouO?: number; fouCol?: string; fouFill?: number }> = ({ fou = 1, fouDy = 0, fouO = 1, fouCol = ACC, fouFill = 0.2 }) => (
  <>
    <Circ c={BIG} r={RB} color={DARK} fill={0.04} />
    <Circ c={PUR} r={RP} color={VIO} fill={0.08} />
    <Circ c={GRN} r={RG} color={GREEN} fill={0.1} />
    <Circ c={[FOU[0], FOU[1] + fouDy]} r={RF} color={fouCol} p={fou} fill={fouFill} o={fouO} />
  </>
);

/** Radius labels 6 (on a radius from the big center), 4 and 2. */
const RAD_END: Pt = [BIG[0] + RB * Math.cos(0.7), BIG[1] + RB * Math.sin(0.7)];
const RadLabels: React.FC<{ o6: number; o4: number; o2: number }> = ({ o6, o4, o2 }) => (
  <>
    <Seg a={BIG} b={RAD_END} color={DARK} w={5} dash="10 8" o={o6} />
    <Dot p={BIG} r={8} o={o6} />
    <Lbl p={[618, 676]} text="6" color={DARK} o={o6} />
    <Lbl p={[262, 560]} text="4" color={VIO} o={o4} />
    <Lbl p={[672, 438]} text="2" color={GREEN} o={o2} />
  </>
);

/** HTML maths centred on a pixel point (put after <Stage>). */
const At: React.FC<{ p: Pt; tex: string; size?: number; color?: string; o?: number }> = ({ p, tex, size = 56, color = C.ink, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 940, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Several parts on one baseline, each fading in at its own frame (a result shows only when it is said). Strings are KaTeX. */
type Part = [string, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; out?: number }> = ({ x, y, parts, size = 56, color = C.ink, out = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= out) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 1 - ease(f, out - 8, 8) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={/^[-+=]/.test(t) ? `{}${t}` : t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const BoxEq: React.FC<{ x: number; y: number; tex: string; start: number; color: string; size?: number; out?: number }> = ({ x, y, tex, start, color, size = 68, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (out === undefined ? 1 : 1 - ease(f, out, 10)) * (s.opacity as number);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', border: `6px solid ${color}`, borderRadius: 22, padding: '4px 26px', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={C.ink} />
    </div>
  );
};

const Num: React.FC<{ n: number; x: number; y: number; start: number }> = ({ n, x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 66, height: 66, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
      {n}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 60 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const CHOICES = ['\\dfrac43', '\\dfrac32', '\\dfrac{12}{7}', '2', '\\dfrac{12}{5}'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: number; litAt?: number }> = ({ x, y, start, lit = -1, litAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CHOICES.map((c, i) => {
        const on = i === lit ? ease(f, litAt, 8) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '4px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ opacity: 0.6, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} color={on > 0 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ p: Pt; text: string; color: string; o: number }> = ({ p, text, color, o }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', background: color, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900, opacity: o }}>{text}</div>
  );

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Bar: React.FC<{ x1: number; x2: number; y: number; color: string; w: number; o: number }> = ({ x1, x2, y, color, w, o }) =>
  o <= 0 ? null : <line x1={x1} y1={y} x2={x1 + (x2 - x1) * o} y2={y} stroke={color} strokeWidth={w} strokeLinecap="butt" />;

// ---------- the question card ----------
/** `marks` = highlight the parts as they are read (question scene only). */
const QCard: React.FC<{ scene: Scene; marks?: boolean }> = ({ scene, marks = false }) => {
  const f = useCurrentFrame();
  const on = (i: number, phrase: string) => (marks ? wf(scene, i, phrase) : INF);
  return (
    <div style={{ position: 'absolute', left: 1000, top: 92, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '16px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, marks ? 0 : -30) }}>
      <Mark on={on(1, 'a circle')}>
        A circle of radius <Tex tex="6" size={48} /> contains circles of radii <Tex tex="4" size={48} /> and <Tex tex="2" size={48} />.
      </Mark>{' '}
      <Mark on={on(2, 'touch')}>The two small circles are externally tangent to each other</Mark>, and each is internally tangent to the big circle.{' '}
      <Mark on={on(3, 'fourth')}>A fourth circle is externally tangent to both small circles and internally tangent to the big circle.</Mark>{' '}
      What is its <Mark on={on(4, 'what')}>radius</Mark>?
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'one more');
  const slide = ease(f, t0, 24);
  const tq = wf(scene, 1, 'how big');
  const pl = pulse(f, tq, tq + 28);
  return (
    <>
      <Stage>
        <Fig fouDy={-(1 - slide) * 420} fouO={ease(f, t0, 4)} />
        <circle cx={FOU[0]} cy={FOU[1]} r={RF + 10 * pl} fill="none" stroke={ACC} strokeWidth={5} opacity={pl} />
        <Lbl p={FOU} text="?" size={72} color={DARK} o={ease(f, tq, 10)} />
      </Stage>
      <Eq x={1000} y={380} size={80} start={tq} tex="\text{fourth circle: } r=\,?" />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o6 = ease(f, wf(scene, 1, 'six'), 10);
  const o4 = ease(f, wf(scene, 1, 'four'), 10);
  const o2 = ease(f, wf(scene, 1, 'two'), 10);
  const d0 = ease(f, wf(scene, 2, 'touch'), 10);
  const d1 = ease(f, wf(scene, 2, 'big'), 10);
  const fp = ease(f, wf(scene, 3, 'fourth'), 20);
  const dAB = ease(f, wf(scene, 3, 'both'), 10);
  const out = ease(f, wf(scene, 3, 'from outside', 1), 10);
  const dC = ease(f, wf(scene, 3, 'big'), 10);
  const ins = ease(f, wf(scene, 3, 'from inside', 1), 10);
  const lw = wf(scene, 3, 'from outside', 1);
  return (
    <>
      <QCard scene={scene} marks />
      <ChoiceRow x={1000} y={708} start={() => 0} />
      <Stage>
        <Fig fou={fp} />
        <RadLabels o6={o6} o4={o4} o2={o2} />
        <Dot p={T2} o={d0} r={10} />
        <Dot p={TL} o={d1} r={10} />
        <Dot p={TR} o={d1} r={10} />
        <Dot p={TA} o={dAB} r={10} />
        <Dot p={TB} o={dAB} r={10} />
        <Dot p={TC} o={dC} r={10} />
        <Seg a={TA} b={[430, 262]} color={C.blue} w={4} o={out} />
        <Seg a={TB} b={[745, 332]} color={C.blue} w={4} o={out} />
        <Seg a={TC} b={[760, 212]} color={DARK} w={4} o={ins} />
      </Stage>
      <Tag p={[330, 262]} text="outside" color={C.blue} o={out} />
      <Tag p={[860, 332]} text="outside" color={C.blue} o={ease(f, lw + 2, 10)} />
      <Tag p={[860, 212]} text="inside" color={DARK} o={ins} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b8 = ease(f, wf(scene, 0, 'eight'), 14);
  const b4 = ease(f, wf(scene, 0, 'four wide'), 14);
  const b12 = ease(f, wf(scene, 0, 'twelve'), 16);
  const cs = [wf(scene, 1, 'centers'), wf(scene, 1, 'all three'), wf(scene, 1, 'one straight')];
  return (
    <>
      <Stage>
        <Fig />
        <Bar x1={TL[0]} x2={TR[0]} y={BIG[1]} color={DARK} w={16} o={b12} />
        <Bar x1={TL[0]} x2={T2[0]} y={BIG[1]} color={VIO} w={9} o={b8} />
        <Bar x1={T2[0]} x2={TR[0]} y={BIG[1]} color={GREEN} w={9} o={b4} />
        {[PUR, BIG, GRN].map((p, i) => (
          <Dot key={i} p={p} r={12} color={[VIO, DARK, GREEN][i]} o={ease(f, cs[i], 8)} />
        ))}
      </Stage>
      <At p={[328, 410]} tex="8" color={VIO} size={64} o={b8} />
      <At p={[664, 430]} tex="4" color={GREEN} size={64} o={b4} />
      <At p={[440, 742]} tex={`${cv('8')}+${cg('4')}=12`} size={52} o={b12} />
      <QCard scene={scene} />
      <ChoiceRow x={1000} y={708} start={() => -30} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig />
        <RadLabels o6={1} o4={1} o2={1} />
        <Lbl p={FOU} text="?" size={64} color={DARK} />
      </Stage>
      <Text x={880} y={140} w={520} size={52} weight={900} style={fadeUp(f, 6)}>
        The radii are 6, 4 and 2. What is the radius of the fourth circle, which touches all three?
      </Text>
      <ChoiceRow x={880} y={690} start={() => 0} />
      <Countdown scene={scene} seconds={5} x={1650} y={400} tick={TICK} />
    </>
  );
};

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, wf(scene, 0, 'zero'), 10);
  const m6 = ease(f, wf(scene, 1, 'minus six'), 10);
  const p6 = ease(f, wf(scene, 1, 'to six'), 10);
  const t2 = ease(f, wf(scene, 1, 'meet at two', 2), 10);
  const cp = ease(f, wf(scene, 2, 'at minus two', 1), 10);
  const cg2 = ease(f, wf(scene, 2, 'circle at four', 2), 10);
  const cen = ease(f, wf(scene, 3, 'center'), 10);
  const tick = (p: Pt, o: number) => <Seg a={[p[0], p[1] - 16]} b={[p[0], p[1] + 16]} color={C.ink} w={6} o={o} />;
  return (
    <>
      <Stage>
        <Fig />
        <Seg a={TL} b={TR} color={C.ink} w={4} o={z} />
        {tick(BIG, z)}
        {tick(TL, m6)}
        {tick(TR, p6)}
        {tick(T2, t2)}
        <Seg a={T2} b={[T2[0], 584]} color={C.muted} w={4} dash="6 8" o={t2} />
        <Dot p={PUR} color={VIO} r={11} o={cp} />
        <Dot p={GRN} color={GREEN} r={11} o={cg2} />
        <Dot p={FOU} color={DARK} r={10} o={cen} />
        <Seg a={FOU} b={[FOU[0] + RF, FOU[1]]} color={DARK} w={6} dash="10 8" o={cen} />
        <Lbl p={[FOU[0] + RF / 2, FOU[1] - 34]} text="r" o={cen} />
        <Lbl p={[FOU[0], FOU[1] + 52]} text="(x, y)" size={48} o={cen} />
      </Stage>
      <At p={[BIG[0], BIG[1] + 50]} tex="0" o={z} />
      <At p={[TL[0] + 58, TL[1] + 50]} tex="-6" o={m6} />
      <At p={[832, TR[1]]} tex="6" o={p6} />
      <At p={[T2[0], 612]} tex="2" o={t2} />
      <At p={[PUR[0], PUR[1] + 54]} tex="-2" color={VIO} o={cp} />
      <At p={[GRN[0], GRN[1] + 54]} tex="4" color={GREEN} o={cg2} />
      <Eq x={1000} y={160} start={wf(scene, 0, 'zero')} tex="\text{big center}=0" />
      <EqSplit x={1000} y={290} parts={[['\\text{edges: }{-6}', wf(scene, 1, 'minus six')], [',\\;6', wf(scene, 1, 'to six')], [',\\;\\text{ meet at }2', wf(scene, 1, 'meet at two', 2)]]} />
      <EqSplit x={1000} y={420} parts={[[`${cv('2-4=-2')}`, wf(scene, 2, 'at minus two', 1)]]} />
      <EqSplit x={1000} y={540} parts={[[`${cg('6-2=4')}`, wf(scene, 2, 'circle at four', 2)]]} />
      <Eq x={1000} y={680} start={wf(scene, 3, 'center')} tex={`\\text{fourth: }(x,\\,y),\\;\\;r`} />
    </>
  );
};

const E1 = `(x-${cg('4')})^2+y^2=(${cg('2')}+r)^2`;
const E2 = `(x+${cv('2')})^2+y^2=(${cv('4')}+r)^2`;
const E3 = `x^2+y^2=(6-r)^2`;

const Touch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const in1 = (1 - ease(f, wf(scene, 2, 'touching from inside'), 10)) * ease(f, wf(scene, 0, 'key fact'), 12);
  const in2 = ease(f, wf(scene, 2, 'touching from inside'), 12) * (1 - ease(f, wf(scene, 3, 'so the'), 10));
  const split = ease(f, wf(scene, 1, 'added'), 10);
  const o1: Pt = [1150, 330];
  const o2: Pt = [1430, 330];
  const tp: Pt = [1260, 330];
  const ib: Pt = [1400, 330];
  const is: Pt = [1300, 330];
  const s3 = wf(scene, 3, 'two plus r');
  const s4 = wf(scene, 3, 'four plus r');
  const s6 = wf(scene, 3, 'six minus r');
  const p3 = ease(f, s3, 12);
  const ctr: [Pt, number, string][] = [
    [GRN, s3, GREEN],
    [PUR, s4, VIO],
    [BIG, s6, DARK],
  ];
  return (
    <>
      <Stage>
        <Fig />
        {ctr.map(([c, st, col], i) => (
          <g key={i}>
            <Seg a={FOU} b={c} color={col} w={6} o={ease(f, st, 12)} />
            <Dot p={c} color={col} r={9} o={ease(f, st, 8)} />
          </g>
        ))}
        <Dot p={FOU} r={9} o={p3} />
        <g opacity={in1}>
          <Circ c={o1} r={110} color={GREEN} />
          <Circ c={o2} r={170} color={VIO} />
          <Seg a={o1} b={o2} color={C.ink} w={7} o={1 - split} />
          <Seg a={o1} b={tp} color={GREEN} w={9} o={split} />
          <Seg a={tp} b={o2} color={VIO} w={9} o={split} />
          <Dot p={o1} r={9} />
          <Dot p={o2} r={9} />
          <Dot p={tp} color={C.red} r={11} />
        </g>
        <g opacity={in2}>
          <Circ c={ib} r={200} color={DARK} fill={0.05} />
          <Circ c={is} r={100} color={GREEN} />
          <Seg a={is} b={ib} color={ACC} w={9} />
          <Seg a={ib} b={[1400, 130]} color={DARK} w={6} dash="10 8" />
          <Seg a={is} b={[1300, 230]} color={GREEN} w={6} dash="10 8" />
          <Dot p={is} r={9} />
          <Dot p={ib} r={9} />
          <Dot p={[1200, 330]} color={C.red} r={11} />
        </g>
      </Stage>
      <At p={[1195, 285]} tex="R_1" color={GREEN} o={in1 * split} />
      <At p={[1350, 285]} tex="R_2" color={VIO} o={in1 * split} />
      <At p={[1290, 580]} tex="d = R_1 + R_2" o={in1 * split} />
      <At p={[1350, 580]} tex="d = R - r" o={in2} />
      <At p={[1440, 200]} tex="R" color={DARK} o={in2} />
      <At p={[1272, 285]} tex="r" color={GREEN} o={in2} />
      <At p={[1200, 250]} tex={`${cg('2 + r')}`} size={72} o={p3} />
      <At p={[1200, 400]} tex={`${cv('4 + r')}`} size={72} o={ease(f, s4, 10)} />
      <At p={[1200, 550]} tex="6 - r" size={72} o={ease(f, s6, 10)} />
    </>
  );
};

const EqScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const foot: Pt = [FOU[0], GRN[1]];
  const tri = ease(f, wf(scene, 0, 'pythagoras'), 14);
  const lab = ease(f, wf(scene, 0, 'turns'), 10);
  const seg2 = ease(f, wf(scene, 2, 'second'), 12);
  const gl = wf(scene, 3, 'squares');
  const glow = pulse(f, gl, gl + 30);
  const ys = [200, 340, 480];
  const st = [wf(scene, 1, 'first'), wf(scene, 2, 'second'), wf(scene, 2, 'third')];
  return (
    <>
      <Stage>
        <Fig />
        <Seg a={FOU} b={foot} color={ACC} w={9} o={tri} />
        <Seg a={foot} b={GRN} color={GREEN} w={9} o={tri} />
        <Seg a={FOU} b={GRN} color={C.ink} w={7} o={tri} />
        <Dot p={FOU} r={9} o={tri} />
        <Dot p={GRN} color={GREEN} r={9} o={tri} />
        <path d={`M ${foot[0] + 22} ${foot[1]} L ${foot[0] + 22} ${foot[1] - 22} L ${foot[0]} ${foot[1] - 22}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={tri} />
        <Seg a={FOU} b={PUR} color={VIO} w={5} o={seg2 * 0.8} />
        <Seg a={FOU} b={BIG} color={DARK} w={5} o={seg2 * 0.8} />
      </Stage>
      <At p={[660, 530]} tex="4-x" size={48} color={GREEN} o={lab} />
      <At p={[612, 422]} tex="y" size={48} color={ACC} o={lab} />
      <Eq x={1000} y={640} size={56} start={wf(scene, 0, 'distance')} tex="\text{hypotenuse}=2+r" />
      <Eq x={1000} y={760} size={52} start={wf(scene, 0, 'equation')} out={wf(scene, 2, 'second')} color={C.muted} tex="(4-x)^2=(x-4)^2" />
      <Eq x={1000} y={760} size={52} start={wf(scene, 2, 'x plus two')} color={C.muted} tex="x-(-2)=x+2" />
      {[E1, E2, E3].map((e, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 940, top: ys[i] - 14, width: 940, height: 100, borderRadius: 24, background: ACC, opacity: glow * 0.25 }} />
          <Num n={i + 1} x={960} y={ys[i] + 12} start={st[i]} />
          <Eq x={1040} y={ys[i]} start={st[i]} tex={e} />
        </div>
      ))}
    </>
  );
};

const Subtract: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = wf(scene, 0, 'y squared', 1, 0, 0);
  const c2 = wf(scene, 4, 'second');
  const o4 = wf(scene, 4, 'now');
  const rows: [string, string, number][] = [
    [`(x-4)^2+y^2=(2+r)^2`, `(x-4)^2+\\cancel{y^2}=(2+r)^2`, c1],
    [`(x+2)^2+y^2=(4+r)^2`, `(x+2)^2+\\cancel{y^2}=(4+r)^2`, c2],
    [`x^2+y^2=(6-r)^2`, `x^2+\\cancel{y^2}=(6-r)^2`, c1],
  ];
  const x1 = wf(scene, 1, 'x squared');
  const l2a = wf(scene, 2, 'sixteen minus');
  const l2b = wf(scene, 2, 'sixteen r');
  const l3a = wf(scene, 3, 'eight x');
  const l4a = wf(scene, 4, 'four x');
  const l4b = wf(scene, 4, 'twenty r');
  const l5a = wf(scene, 5, 'four x');
  return (
    <>
      {rows.map(([a, b, cx], i) => (
        <div key={i}>
          <Num n={i + 1} x={56} y={151 + i * 100} start={0} />
          <Eq x={140} y={150 + i * 100} size={48} tex={a} start={0} out={cx} />
          <Eq x={140} y={150 + i * 100} size={48} tex={b} start={cx} />
        </div>
      ))}
      <BoxEq x={100} y={500} tex="x = 6 - 2r" color={C.green} start={wf(scene, 3, 'x equals', 0, 0, 1)} />
      <BoxEq x={100} y={640} tex="x = 5r - 6" color={VIO} start={wf(scene, 5, 'x equals', 0, 0, 1)} />
      {/* first minus third */}
      <div style={{ opacity: 1 - ease(f, o4, 10) }}>
        <Pill x={880} y={120} color={VIO} style={{ ...fadeUp(f, wf(scene, 1, 'first')), fontSize: 48 }}>
          eq 1 − eq 3
        </Pill>
        <Eq x={880} y={225} size={48} start={wf(scene, 1, 'first')} out={x1} tex="(x^2-8x+16)-x^2" />
        <Eq x={880} y={225} size={48} start={x1} tex="(\cancel{x^2}-8x+16)-\cancel{x^2}" />
        <Eq x={880} y={310} size={48} start={wf(scene, 1, 'first')} out={x1} tex="=(4+4r+r^2)-(36-12r+r^2)" />
        <Eq x={880} y={310} size={48} start={x1} tex="=(4+4r+\cancel{r^2})-(36-12r+\cancel{r^2})" />
        <EqSplit x={880} y={420} parts={[['16-8x', l2a], ['\\;=16r-32', l2b]]} />
        <EqSplit x={880} y={530} parts={[['8x=48-16r', l3a]]} />
      </div>
      {/* second minus third */}
      <Pill x={880} y={120} color={VIO} style={{ ...fadeUp(f, o4 + 4), fontSize: 48 }}>
        eq 2 − eq 3
      </Pill>
      <Eq x={880} y={225} size={48} start={o4 + 6} out={wf(scene, 4, 'left')} tex="(x^2+4x+4)-x^2" />
      <Eq x={880} y={225} size={48} start={wf(scene, 4, 'left')} tex="(\cancel{x^2}+4x+4)-\cancel{x^2}" />
      <Eq x={880} y={310} size={48} start={o4 + 6} out={wf(scene, 4, 'left')} tex="=(16+8r+r^2)-(36-12r+r^2)" />
      <Eq x={880} y={310} size={48} start={wf(scene, 4, 'left')} tex="=(16+8r+\cancel{r^2})-(36-12r+\cancel{r^2})" />
      <EqSplit x={880} y={420} parts={[['4x+4', l4a], ['\\;=20r-20', l4b]]} />
      <EqSplit x={880} y={530} parts={[['4x=20r-24', l5a]]} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = scene.lines[0].from;
  const move = ease(f, t0, 24);
  const merged = wf(scene, 0, 'five r');
  const ans = lineEnd(scene, 1);
  const x1 = wf(scene, 2, 'x is');
  const xr = wf(scene, 2, 'eighteen over seven');
  const y1 = wf(scene, 2, 'y is');
  const yr = wf(scene, 2, 'twenty four over', 0);
  return (
    <>
      <ChoiceRow x={100} y={130} start={() => 0} lit={2} litAt={ans} />
      {f < merged + 10 && (
        <>
          <div style={{ position: 'absolute', left: 100 + (480 - 100) * move, top: 500 + (270 - 500) * move, whiteSpace: 'nowrap', border: `6px solid ${C.green}`, borderRadius: 22, padding: '4px 26px', opacity: 1 - ease(f, merged, 10) }}>
            <Tex tex="x = 6 - 2r" size={68} />
          </div>
          <div style={{ position: 'absolute', left: 100 + (100 - 100) * move, top: 640 + (270 - 640) * move, whiteSpace: 'nowrap', border: `6px solid ${VIO}`, borderRadius: 22, padding: '4px 26px', opacity: 1 - ease(f, merged, 10) }}>
            <Tex tex="x = 5r - 6" size={68} />
          </div>
        </>
      )}
      <Eq x={100} y={270} size={64} start={merged} tex="5r-6=6-2r" />
      <Eq x={100} y={370} size={56} start={scene.lines[1].from + 4} color={C.muted} tex="5r+2r=6+6" />
      <Eq x={100} y={470} size={64} start={wf(scene, 1, 'seven')} tex="7r=12" />
      <div style={{ position: 'absolute', left: 80, top: 580, width: 300, height: 200, borderRadius: 26, background: C.green, opacity: ease(f, ans, 10) }} />
      <Eq x={110} y={600} size={64} start={wf(scene, 1, 'twelve over seven')} color={f >= ans ? '#fff' : C.ink} tex={`r=\\dfrac{12}{7}`} />
      <Chime start={ans} />
      <Confetti x={400} y={650} start={ans} seed={5} />
      <EqSplit x={880} y={200} parts={[[`x=6-2\\cdot\\dfrac{12}{7}`, x1], [`\\;=\\dfrac{18}{7}`, xr]]} />
      <EqSplit x={880} y={360} size={48} parts={[[`y^2=\\left(\\dfrac{30}{7}\\right)^2-\\left(\\dfrac{18}{7}\\right)^2`, y1], [`\\;=\\dfrac{576}{49}`, yr - 20]]} />
      <Eq x={880} y={540} size={60} start={yr} tex={`y=\\dfrac{24}{7}`} />
      <Mk x={1130} y={568} ok start={wf(scene, 2, 'real')} />
      <Eq x={880} y={700} size={48} start={y1} color={C.muted} tex={`6-r=\\dfrac{42}{7}-\\dfrac{12}{7}=\\dfrac{30}{7}`} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pl = wf(scene, 1, 'all touch');
  const pls = pulse(f, pl, pl + 40);
  const outA = scene.lines[3].from;
  const outB = scene.lines[7].from;
  const b1 = ease(f, wf(scene, 3, 'one over two'), 10);
  const b2 = ease(f, wf(scene, 3, 'one over four'), 10);
  const b3 = ease(f, wf(scene, 3, 'minus one over six'), 10);
  const tw = [TL, TR, T2, TA, TB, TC];
  return (
    <>
      <Stage>
        <Fig />
        {tw.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={10 + 14 * pls} fill={ACC} fillOpacity={0.4 * pls} stroke={DARK} strokeWidth={3} opacity={ease(f, pl, 6)} />
        ))}
      </Stage>
      <At p={[664, 480]} tex="\dfrac12" color={GREEN} o={b1} />
      <At p={[290, 480]} tex="\dfrac14" color={VIO} o={b2} />
      <At p={[565, 668]} tex="-\dfrac16" size={50} color={DARK} o={b3} />
      <div style={{ opacity: 1 - ease(f, outA, 10) }}>
        <Text x={940} y={120} w={940} size={64} weight={900} style={fadeUp(f, scene.lines[0].from + 4)}>Descartes' circle theorem</Text>
        <Eq x={1000} y={290} size={64} start={wf(scene, 2, 'bend')} tex={`\\text{bend }k=\\dfrac{1}{\\text{radius}}`} />
        <Pill x={1000} y={500} color={RED} style={{ ...fadeUp(f, wf(scene, 2, 'outside')), fontSize: 48 }}>
          outside circle: minus
        </Pill>
      </div>
      <div style={{ opacity: 1 - ease(f, outB, 10) }}>
        <Eq x={880} y={105} size={56} start={wf(scene, 3, 'bends')} tex={`k_1=${cg('\\dfrac12')},\\;k_2=${cv('\\dfrac14')},\\;k_3=-\\dfrac16`} />
        <Eq x={880} y={268} size={52} start={wf(scene, 4, 'sum')} tex="k_4=k_1+k_2+k_3" />
        <Eq x={880} y={355} size={52} start={wf(scene, 4, 'plus')} tex="\pm2\sqrt{k_1k_2+k_2k_3+k_3k_1}" />
        <EqSplit x={880} y={470} size={52} parts={[['\\dfrac{6}{12}', wf(scene, 5, 'six twelfths')], ['+\\dfrac{3}{12}', wf(scene, 5, 'three twelfths')], ['-\\dfrac{2}{12}', wf(scene, 5, 'two twelfths')], ['=\\dfrac{7}{12}', wf(scene, 5, 'seven twelfths')]]} />
        <EqSplit x={880} y={630} size={52} parts={[['\\dfrac18', wf(scene, 6, 'one over eight')], ['-\\dfrac1{24}', wf(scene, 6, 'twenty four')], ['-\\dfrac1{12}', wf(scene, 6, 'one over twelve')], ['=\\dfrac{3-1-2}{24}=0', wf(scene, 6, 'zero')]]} />
      </div>
      <Eq x={880} y={180} size={64} start={wf(scene, 7, 'root')} tex={`k_4=\\dfrac{7}{12}\\pm2\\sqrt{0}=\\dfrac{7}{12}`} />
      <Eq x={880} y={400} size={76} start={wf(scene, 7, 'radius')} tex={`k_4=\\dfrac{7}{12}\\;\\Rightarrow\\; r=\\dfrac{12}{7}`} />
      <Mk x={1710} y={455} ok start={lineEnd(scene, 7)} size={70} />
      <Chime start={lineEnd(scene, 7)} />
      <Pill x={880} y={660} color={VIO} style={{ ...fadeUp(f, wf(scene, 8, 'when')), fontSize: 48 }}>
        All circles touch? Use bends
      </Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = scene.lines[0].from;
  const tB = scene.lines[2].from;
  const tD = scene.lines[3].from;
  const tE = scene.lines[4].from;
  const tT = scene.lines[5].from;
  const redP = ease(f, wf(scene, 1, 'real'), 20) * (1 - ease(f, tB, 10));
  const lineP = ease(f, wf(scene, 1, 'upright'), 16) * (1 - ease(f, tB, 10));
  const fouO = f < tB ? 1 - redP * 0.85 : 1;
  const card = (h: number, on: number, off: number, letter: string): React.ReactNode => (
    <div style={{ position: 'absolute', left: 930, top: 110, width: 950, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 26, boxShadow: '0 8px 24px rgba(239,67,67,0.10)', opacity: ease(f, on, 12) * (1 - ease(f, off, 10)) }}>
      <div style={{ position: 'absolute', left: 24, top: 20, background: RED, color: '#fff', width: 64, height: 64, borderRadius: 18, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    </div>
  );
  const cols: { c: string; a: string; b: string; ok: boolean }[] = [
    { c: '\\dfrac43', a: '\\dfrac23', b: '\\dfrac{10}{3}', ok: false },
    { c: '\\dfrac32', a: '\\dfrac32', b: '3', ok: false },
    { c: '\\dfrac{12}{7}', a: '\\dfrac{18}{7}', b: '\\dfrac{18}{7}', ok: true },
    { c: '2', a: '4', b: '2', ok: false },
    { c: '\\dfrac{12}{5}', a: '6', b: '\\dfrac65', ok: false },
  ];
  const tsh = wf(scene, 5, 'five r');
  const rs = wf(scene, 5, 'equal');
  const verdict = wf(scene, 5, 'only');
  const pass = wf(scene, 5, 'passes');
  const cap = (k: number) => (k === 2 ? pass : verdict + k * 8);
  const cx = (i: number) => 1190 + i * 150; // column centers
  return (
    <>
      <Stage>
        <Fig fouO={fouO} fouFill={f < tB ? 0.05 : 0.2} />
        <Seg a={[T2[0], BIG[1]]} b={[T2[0], 163.2]} color={RED} w={5} dash="14 10" o={lineP} />
        <Circ c={[626.7, 297.1]} r={74.7} color={RED} p={redP} fill={0.16} />
      </Stage>
      {/* A */}
      {card(190, tA, tB, 'A')}
      <EqSplit x={1050} y={125} size={56} out={tB} parts={[['\\dfrac43', wf(scene, 0, 'four over three')], ['=\\dfrac{2\\cdot4}{2+4}', wf(scene, 0, 'two times')]]} />
      <Text x={930} y={330} w={950} size={48} weight={800} color={RED} style={{ opacity: ease(f, wf(scene, 1, 'real'), 14) * (1 - ease(f, tB, 10)) }}>
        A real circle! But it touches the dashed line x = 2, not the purple circle.
      </Text>
      {/* B */}
      {card(190, tB, tD, 'B')}
      <EqSplit x={1050} y={125} size={56} out={tD} parts={[['\\dfrac32', wf(scene, 2, 'three over two')], ['=\\dfrac12\\cdot\\dfrac{4+2}{2}', wf(scene, 2, 'halving')]]} />
      {/* D */}
      {card(340, tD, tE, 'D')}
      <EqSplit x={1050} y={135} size={56} out={tE} parts={[['2', wf(scene, 3, 'two')], ['\\;=\\text{green radius}', wf(scene, 3, 'radius')]]} />
      <EqSplit x={1050} y={250} size={56} out={tE} parts={[['\\dfrac{12}{7}<\\dfrac{14}{7}=2', wf(scene, 3, 'smaller', 0, 0, 1)]]} />
      {/* E */}
      {card(190, tE, tT, 'E')}
      <EqSplit x={1050} y={125} size={56} out={tT} parts={[['\\dfrac{12}{5}', wf(scene, 4, 'twelve over five')], [`\\;\\leftarrow\\; 5r-6=6\\,${cr('\\cancel{-2r}')}`, wf(scene, 4, 'lost')]]} />
      {/* test table: one column per choice */}
      <Eq x={930} y={151} size={48} start={tsh} color={C.muted} tex="\text{choice}" />
      <Eq x={930} y={300} size={56} start={tsh} tex="5r-6" />
      <Eq x={930} y={455} size={56} start={tsh} tex="6-2r" />
      {cols.map((r, i) => {
        const st = rs + i * 6;
        return (
          <div key={i}>
            {r.ok && <div style={{ position: 'absolute', left: cx(i) - 66, top: 108, width: 132, height: 572, borderRadius: 24, background: C.green, opacity: 0.18 * ease(f, pass, 10) }} />}
            <At p={[cx(i), 185]} tex={r.c} o={ease(f, st, 10)} />
            <At p={[cx(i), 342]} tex={r.a} o={ease(f, st, 10)} />
            <At p={[cx(i), 497]} tex={r.b} o={ease(f, st, 10)} />
            <Mk x={cx(i) - 32} y={596} ok={r.ok} start={cap(i)} size={64} />
          </div>
        );
      })}
    </>
  );
};

const VBIG: Pt = BIG;
const VL: Pt = P(-3, 0);
const VR: Pt = P(3, 0);
const VF: Pt = P(0, 4);
const FigV: React.FC<{ fou?: number }> = ({ fou = 1 }) => (
  <>
    <Circ c={VBIG} r={RB} color={DARK} fill={0.04} />
    <Circ c={VL} r={3 * S} color={VIO} fill={0.08} />
    <Circ c={VR} r={3 * S} color={GREEN} fill={0.1} />
    <Circ c={VF} r={2 * S} color={ACC} p={fou} fill={0.2} />
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lt = wf(scene, 0, 'both');
  const q = wf(scene, 1, 'what');
  return (
    <>
      <Stage>
        <FigV fou={ease(f, q, 22)} />
        <Seg a={BIG} b={RAD_END} color={DARK} w={5} dash="10 8" o={ease(f, wf(scene, 0, 'six'), 10)} />
        <Dot p={BIG} r={8} o={ease(f, wf(scene, 0, 'six'), 10)} />
        <Lbl p={[618, 676]} text="6" color={DARK} o={ease(f, wf(scene, 0, 'six'), 10)} />
        <Lbl p={[VL[0] - 20, VL[1] + 30]} text="3" color={VIO} o={ease(f, lt, 10)} />
        <Lbl p={[VR[0] + 20, VR[1] + 30]} text="3" color={GREEN} o={ease(f, lt, 10)} />
        <Lbl p={VF} text="?" size={64} color={DARK} o={ease(f, q, 12)} />
      </Stage>
      <Text x={1000} y={160} w={860} size={72} weight={900} style={fadeUp(f, 4)}>
        Your turn!
      </Text>
      <Eq x={1000} y={300} size={64} start={wf(scene, 0, 'six')} tex={`\\text{radii: } 6,\\;\\; ${cv('3')},\\;\\; ${cg('3')}`} />
      <Text x={1000} y={450} w={860} size={56} weight={800} color={C.muted} style={fadeUp(f, q)}>
        Radius of the circle that touches all three?
      </Text>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigV />
        <Seg a={BIG} b={RAD_END} color={DARK} w={5} dash="10 8" />
        <Dot p={BIG} r={8} />
        <Lbl p={[618, 676]} text="6" color={DARK} />
        <Lbl p={[VL[0] - 20, VL[1] + 30]} text="3" color={VIO} />
        <Lbl p={[VR[0] + 20, VR[1] + 30]} text="3" color={GREEN} />
        <Lbl p={VF} text="?" size={64} color={DARK} />
      </Stage>
      <Text x={880} y={140} w={520} size={52} weight={900} style={fadeUp(f, 6)}>
        Radii 6, 3, 3. What is the radius of the circle that touches all three?
      </Text>
      <Countdown scene={scene} seconds={5} x={1650} y={400} tick={TICK} />
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = scene.lines[3].from;
  const rowsO = 1 - ease(f, o1, 10);
  const ans = lineEnd(scene, 2);
  const bd = (k: number) => ease(f, wf(scene, 0, k === 0 ? 'one over three' : k === 1 ? 'one over three' : 'minus one over six', 0, 0, k === 1 ? 1 : 0), 10);
  const dl = wf(scene, 3, 'center');
  const tri = wf(scene, 4, 'sides');
  return (
    <>
      <Stage>
        <FigV />
        <Seg a={VBIG} b={VF} color={DARK} w={6} dash="12 9" o={ease(f, dl, 14)} />
        <Seg a={VBIG} b={VR} color={GREEN} w={7} o={ease(f, tri, 10)} />
        <Seg a={VR} b={VF} color={ACC} w={7} o={ease(f, tri, 10)} />
        <Dot p={VF} r={9} o={ease(f, dl, 10)} />
        <Dot p={VR} color={GREEN} r={9} o={ease(f, tri, 10)} />
        <Dot p={VBIG} r={9} o={ease(f, dl, 10)} />
        <path d={`M ${VBIG[0] + 26} ${VBIG[1]} L ${VBIG[0] + 26} ${VBIG[1] - 26} L ${VBIG[0]} ${VBIG[1] - 26}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={ease(f, tri, 10)} />
      </Stage>
      <At p={[VL[0], VL[1] + 30]} tex="\dfrac13" color={VIO} o={bd(0)} />
      <At p={[VR[0] + 60, VR[1] + 30]} tex="\dfrac13" color={GREEN} o={bd(1) * (1 - ease(f, tri, 10))} />
      <At p={[524, 520]} tex="3" size={48} color={GREEN} o={ease(f, tri, 10)} />
      <At p={[412, 318]} tex="4" size={48} color={DARK} o={ease(f, wf(scene, 4, 'six minus two'), 10)} />
      <At p={[562, 356]} tex="5" size={48} color={DARK} o={ease(f, wf(scene, 4, 'three plus two'), 10)} />
      <At p={[430, 725]} tex="-\dfrac16" color={DARK} o={bd(2)} />
      <div style={{ opacity: rowsO }}>
        <Eq x={1000} y={140} size={52} start={wf(scene, 0, 'one over three')} tex={`k=${cv('\\dfrac13')},\\;\\; ${cg('\\dfrac13')},\\;\\; -\\dfrac16`} />
        <EqSplit x={1000} y={290} size={52} parts={[['\\dfrac19', wf(scene, 1, 'one over nine')], ['-\\dfrac1{18}', wf(scene, 1, 'eighteen')], ['-\\dfrac1{18}', wf(scene, 1, 'eighteen', 0, 0, 1)], ['=0', wf(scene, 1, 'zero')]]} />
        <EqSplit x={1000} y={440} size={52} parts={[['\\dfrac46-\\dfrac16', wf(scene, 2, 'four sixths')], ['=\\dfrac36=\\dfrac12', wf(scene, 2, 'one over two')]]} />
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 640, background: C.green, color: '#fff', borderRadius: 28, padding: '8px 40px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', opacity: ease(f, ans, 12), transform: `scale(${0.8 + 0.2 * ease(f, ans, 12)})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
        <Tex tex="r=2" size={64} color="#fff" />
      </div>
      <Chime start={ans} />
      <Eq x={1000} y={160} size={56} start={wf(scene, 3, 'straight')} tex="x=0" color={C.muted} />
      <EqSplit x={1000} y={330} size={56} parts={[['3', wf(scene, 4, 'three')], [',\\;\\; 6-2=4', wf(scene, 4, 'six minus two')], [',\\;\\; 3+2=5', wf(scene, 4, 'three plus two')]]} />
      <EqSplit x={1000} y={500} size={64} parts={[['3^2+4^2=5^2', wf(scene, 4, 'three four five')]]} />
      <Mk x={1560} y={515} ok start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = 1 - ease(f, scene.lines[2].from, 10);
  const o1 = ease(f, wf(scene, 1, 'four circles'), 12);
  return (
    <>
      <div style={{ opacity: fade }}>
        <Eq x={1000} y={170} size={56} start={wf(scene, 0, 'subtract')} tex={`\\cancel{x^2},\\;\\cancel{y^2},\\;\\cancel{r^2}`} />
        <BoxEq x={1000} y={300} tex="x = 6 - 2r" color={C.green} start={wf(scene, 0, 'squares')} />
        <Stage>
          <Fig />
        </Stage>
        <At p={[664, 480]} tex="\dfrac12" color={GREEN} o={o1} />
        <At p={[290, 480]} tex="\dfrac14" color={VIO} o={o1} />
        <At p={[565, 668]} tex="-\dfrac16" size={50} color={DARK} o={o1} />
        <At p={FOU} tex="\dfrac{7}{12}" color={DARK} size={48} o={o1} />
        <Eq x={1000} y={470} size={56} start={wf(scene, 1, 'bends')} tex={`k_4=\\dfrac{7}{12}\\;\\Rightarrow\\; r=\\dfrac{12}{7}`} />
      </div>
      <SignOff start={wf(scene, 2, 'see')} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-touch': Touch,
  'sol1-eq': EqScene,
  'sol1-subtract': Subtract,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the four circles, the radii 6, 4, 2 and a "?" in the orange one. No answer, no centers, no choices.
export const Thumb: React.FC = () => {
  const k = 48;
  const o: Pt = [340, 320];
  const q: Pt = [o[0] + k * FX, o[1] - k * FY];
  const end: Pt = [o[0] + 6 * k * Math.cos(0.7), o[1] + 6 * k * Math.sin(0.7)];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Squeeze', <span key="t">One <span style={{ color: C.red }}>In?</span></span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <circle cx={o[0]} cy={o[1]} r={6 * k} fill="none" stroke={DARK} strokeWidth={12} />
        <circle cx={o[0] - 2 * k} cy={o[1]} r={4 * k} fill={VIO} fillOpacity={0.12} stroke={VIO} strokeWidth={12} />
        <circle cx={o[0] + 4 * k} cy={o[1]} r={2 * k} fill={GREEN} fillOpacity={0.12} stroke={GREEN} strokeWidth={12} />
        <circle cx={q[0]} cy={q[1]} r={R4 * k} fill={ACC} fillOpacity={0.35} stroke={ACC} strokeWidth={12} />
        <Seg a={o} b={end} color={DARK} w={7} dash="12 9" />
        <Lbl p={q} text="?" size={100} color={DARK} />
        <Lbl p={[o[0] - 2 * k - 40, o[1] + 20]} text="4" size={84} color={VIO} />
        <Lbl p={[o[0] + 4 * k + 10, o[1] + 20]} text="2" size={84} color={GREEN} />
        <Lbl p={[o[0] + 125, o[1] + 185]} text="6" size={84} color={DARK} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
