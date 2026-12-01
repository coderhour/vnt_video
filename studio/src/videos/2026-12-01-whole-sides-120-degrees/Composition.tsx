import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, StageSize, XMark, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-whole-sides-120-degrees';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up): the real 3-5-7 triangle ----------
// C = (0,0) is the 120 degree corner, P = (5,0), Q = (-1.5, 2.598): CP = a = 5, CQ = b = 3, PQ = c = 7.
const R3 = Math.sqrt(3);
const PT = { C: [0, 0] as Pt, P: [5, 0] as Pt, Q: [-1.5, 1.5 * R3] as Pt, F: [-1.5, 0] as Pt, G: [-3, 0] as Pt };
const plane = (ox: number, oy: number, unit: number) => (p: Pt): Pt => [ox + p[0] * unit, oy - p[1] * unit];
type M = (p: Pt) => Pt;
const M0 = plane(700, 720, 90);
const ANG = Math.PI / 180;

const PANEL = 1230;
const GREEN = C.green;
const COL_A = C.blue;
const COL_B = C.violet;

/** An HTML label centred on a pixel point (KaTeX). */
const Lab: React.FC<{ p: Pt; tex: string; size?: number; color?: string; o?: number }> = ({ p, tex, size = 56, color = C.ink, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** The base figure plus every auxiliary piece of the 120-degree rule, each driven by a 0..1 value. */
type FigP = {
  m?: M;
  draw?: number;
  labels?: 'abc' | 'num' | null;
  labelO?: number;
  arc?: number; // 120 arc + its label
  pulse?: number; // 0..1 sine pulse on the arc
  cThick?: number;
  ext?: number; // dashed CF and QF + right angle
  arc60?: number;
  shadeSmall?: number;
  ghost?: number;
  half?: number; // b/2 label under CF
  hLab?: number;
  shadeBig?: number;
  bracket?: number; // a + b/2 under F..P (hides the "a" label)
  tagC?: number;
};

const Fig: React.FC<FigP> = ({ m = M0, draw = 1, labels = 'abc', labelO = 1, arc = 1, pulse = 0, cThick = 0, ext = 0, arc60 = 0, shadeSmall = 0, ghost = 0, half = 0, hLab = 0, shadeBig = 0, bracket = 0 }) => {
  const [C0, P, Q, F, G] = [m(PT.C), m(PT.P), m(PT.Q), m(PT.F), m(PT.G)];
  const pt = (p: Pt) => p.join(' ');
  const unit = m([1, 0])[0] - m([0, 0])[0];
  const k = unit / 90; // size factor against the 90 px reference
  const pp = (r: number, deg: number): Pt => [C0[0] + r * Math.cos(deg * ANG), C0[1] - r * Math.sin(deg * ANG)];
  const arcPath = (r: number, d1: number, d2: number) => `M ${pt(pp(r, d1))} A ${r} ${r} 0 0 0 ${pt(pp(r, d2))}`;
  const pul = Math.sin(pulse * Math.PI * 4) * 0.5 + 0.5;
  const side = (a: Pt, b: Pt) => ({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
  const labA = labels === 'num' ? '5' : 'a';
  const labB = labels === 'num' ? '3' : 'b';
  const labC = labels === 'num' ? '7' : 'c';
  const lo = labelO * draw;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const mCP = mid(C0, P);
  const mCQ = mid(C0, Q);
  const mPQ = mid(P, Q);
  return (
    <>
      <Stage>
        {shadeBig > 0 && <path d={`M ${pt(F)} L ${pt(P)} L ${pt(Q)} Z`} fill={C.primary} opacity={0.15 * shadeBig} />}
        {shadeSmall > 0 && <path d={`M ${pt(C0)} L ${pt(F)} L ${pt(Q)} Z`} fill={C.violet} opacity={0.24 * shadeSmall} />}
        {ghost > 0 && (
          <g opacity={ghost} stroke={C.violet} strokeWidth={5} strokeDasharray="10 9" fill={C.violet} fillOpacity={0.06}>
            <path d={`M ${pt(Q)} L ${pt(G)} L ${pt(F)} Z`} />
          </g>
        )}
        {/* the triangle */}
        <path d={`M ${pt(C0)} L ${pt(P)} L ${pt(Q)} Z`} fill="none" stroke={C.ink} strokeWidth={7 * k} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        {cThick > 0 && <line {...side(P, Q)} stroke={C.primary} strokeWidth={(7 + 8 * cThick) * k} strokeLinecap="round" opacity={cThick} />}
        {ext > 0 && (
          <g opacity={ext} stroke={C.muted} strokeWidth={5 * k} strokeLinecap="round" strokeDasharray="12 10" fill="none">
            <line {...side(C0, [C0[0] + (F[0] - C0[0]) * ext, C0[1]])} />
            <line {...side(F, [F[0], F[1] + (Q[1] - F[1]) * ext])} />
            <path d={`M ${F[0] + 26 * k} ${F[1]} L ${F[0] + 26 * k} ${F[1] - 26 * k} L ${F[0]} ${F[1] - 26 * k}`} stroke={C.ink} strokeDasharray="0" strokeWidth={4 * k} />
          </g>
        )}
        {/* angle arcs */}
        {arc > 0 && (
          <g opacity={arc * draw}>
            <path d={arcPath(62 * k, 0, 120)} fill="none" stroke={C.green} strokeWidth={(9 + pul * 8) * k} strokeLinecap="round" />
          </g>
        )}
        {arc60 > 0 && <path d={arcPath(68 * k, 120, 180)} fill="none" stroke={C.red} strokeWidth={8 * k} strokeLinecap="round" opacity={arc60} />}
        {bracket > 0 && (
          <path d={`M ${F[0]} ${F[1] + 22 * k} L ${F[0]} ${F[1] + 36 * k} L ${P[0]} ${F[1] + 36 * k} L ${P[0]} ${F[1] + 22 * k}`} fill="none" stroke={C.primary} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={bracket} />
        )}
      </Stage>
      {/* labels */}
      <Lab p={pp(105 * k, 60)} tex="120^\circ" size={44 * k} color={C.green} o={arc * draw} />
      <Lab p={[mCP[0], mCP[1] + (labels === 'num' ? -44 : 50) * k]} tex={labA} size={56 * k} color={COL_A} o={lo * (labels === 'num' ? 1 : 1 - bracket)} />
      <Lab p={[mCQ[0] + 44 * k, mCQ[1] - 4 * k]} tex={labB} size={56 * k} color={COL_B} o={lo} />
      <Lab p={[mPQ[0] + 30 * k, mPQ[1] - 40 * k]} tex={labC} size={56 * k} color={C.primary} o={lo} />
      <Lab p={pp(110 * k, 152)} tex="60^\circ" size={48 * k} color={C.red} o={arc60} />
      <Lab p={[(C0[0] + F[0]) / 2, C0[1] + 62 * k]} tex="\dfrac{b}{2}" size={52 * k} color={COL_B} o={half * (1 - bracket)} />
      <Lab p={[F[0] - 38 * k, (F[1] + Q[1]) / 2]} tex="h" size={56 * k} color={C.ink} o={hLab} />
      <Lab p={[(F[0] + P[0]) / 2, F[1] + 84 * k]} tex="a+\dfrac{b}{2}" size={52 * k} color={C.primary} o={bracket} />
    </>
  );
};

// ---------- small helpers ----------

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 52, color = C.ink, opacity = 1 }) => {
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

/** The 120-degree rule, kept on screen as a small chip after it is found. */
const Sticky: React.FC = () => (
  <div style={{ position: 'absolute', right: 60, top: 108, background: C.card, border: `4px solid ${C.green}`, borderRadius: 18, padding: '4px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
    <Tex tex="c^2=a^2+ab+b^2" size={44} />
  </div>
);

/** Tag with a coloured fill, popping in. */
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color = C.violet, size = 38, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: 'left center', background: color, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const ChimeAt: React.FC<{ from: number }> = ({ from }) => (
  <Sequence from={from} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, h, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 24, border: border ? `6px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '18px 32px', ...style }}>{children}</div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const shakeStart = at(scene, 0, 0.35);
  const x0 = at(scene, 0, 0.75);
  const sh = f > shakeStart && f < x0 ? Math.sin((f - shakeStart) * 1.6) * 10 : 0;
  return (
    <>
      <Text x={960} y={118} w={1500} size={68} weight={900} align="center" style={fadeUp(f, 0)}>
        Whole-number sides, one 120° angle
      </Text>
      <Fig labels="abc" />
      <div style={{ position: 'absolute', left: 1320 + sh, top: 360, ...fadeUp(f, shakeStart - 12) }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: 28, padding: '12px 52px', fontSize: 130, fontWeight: 900, boxShadow: '0 12px 30px rgba(239,67,67,0.3)' }}>7?</div>
      </div>
      <Stage>
        <XMark at={[1640, 395]} size={90} opacity={ease(f, x0, 8)} />
      </Stage>
    </>
  );
};

const CHOICE_TEX = ['7', '12', '15', '16', '19'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(1350, 620, 85);
  const cardIn = at(scene, 1, 0);
  const wm = fadeTo(f, cardIn, 0, 10);
  const cs = (i: number) => at(scene, i < 3 ? 4 : 5, i < 3 ? i / 3 : (i - 3) / 2) ;
  return (
    <>
      <div style={{ position: 'absolute', left: 430, top: 350, opacity: ease(f, 0, 12) * wm }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 110, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: -6, textAlign: 'center' }}>your math tutor</div>
      </div>
      <Card x={110} y={160} w={1000} style={{ ...fadeUp(f, cardIn), padding: '28px 40px' }}>
        <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.4 }}>
          A triangle has <Mark on={at(scene, 2, 0.1)}>whole-number sides</Mark>, one angle of exactly{' '}
          <Mark on={at(scene, 2, 0.35)}>120°</Mark>, and a longest side of <Mark on={at(scene, 2, 0.7)}>at most 50</Mark>.
          <div style={{ marginTop: 16 }}>
            How many such triangles are there? <span style={{ color: C.muted }}>(Same three sides count once.)</span>
          </div>
        </div>
      </Card>
      <div style={{ opacity: ease(f, at(scene, 1, 0.3), 14) }}>
        <Fig m={m} labels="abc" />
      </div>
      <Choices x={140} y={640} start={cs} items={CHOICE_TEX} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = ease(f, at(scene, 0, 0.1), 80) * (f < at(scene, 1, 0) ? 1 : 0);
  const cT = ease(f, at(scene, 1, 0.25), 14);
  return (
    <>
      <Fig labels="abc" pulse={pulse} cThick={cT} />
      <Tag x={565} y={768} start={at(scene, 0, 0.3)} color={C.green}>biggest angle</Tag>
      <Tag x={960} y={430} start={at(scene, 1, 0.45)} color={C.primary}>longest side c</Tag>
      <Card x={300} y={130} w={1320} border={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.1)), textAlign: 'center', padding: '10px 32px' }}>
        <Tex tex="a,\ b,\ c\ \text{whole numbers},\quad c\le 50" size={58} />
      </Card>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(520, 740, 80);
  return (
    <>
      <Text x={110} y={190} w={1000} size={52} weight={800} style={fadeUp(f, 6)}>
        How many triangles have whole-number sides, one 120° angle, and a longest side of at most 50?
      </Text>
      <Fig m={m} labels="abc" />
      <Countdown scene={scene} seconds={5} x={1450} y={560} tick={TICK} />
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0, d = 18) => ease(f, at(scene, i, t), d);
  const numAt = at(scene, 8, 0.05);
  return (
    <>
      <Fig
        m={plane(700, 600, 90)}
        labels={f >= numAt ? 'num' : 'abc'}
        ext={e(1, 0.25, 30)}
        arc60={e(2, 0.1)}
        shadeSmall={e(3, 0.15)}
        ghost={e(3, 0.4)}
        half={e(4, 0.2)}
        hLab={e(5, 0.25)}
        shadeBig={e(6, 0.1)}
        bracket={e(6, 0.3)}
      />
      <Text x={PANEL} y={140} w={620} size={50} weight={900} color={C.violet} style={{ ...fadeUp(f, 4), opacity: ease(f, 4, 14) * fadeTo(f, at(scene, 2, 0), 0, 10) }}>
        What links a, b and c?
      </Text>
      <Eq y={135} tex="60^\circ+120^\circ=180^\circ" start={at(scene, 2, 0.45)} size={50} />
      <Text x={PANEL} y={212} w={650} size={38} weight={800} color={C.violet} style={fadeUp(f, at(scene, 3, 0.3))}>
        Half of an equilateral triangle
      </Text>
      <Eq y={262} tex="h^2=b^2-\dfrac{b^2}{4}=\dfrac{3}{4}b^2" start={at(scene, 5, 0.3)} size={50} />
      <Eq y={408} tex="c^2=(a+\dfrac{b}{2})^2+\dfrac{3}{4}b^2" start={at(scene, 7, 0.0)} size={50} />
      <Eq y={528} tex="=a^2+ab+\dfrac{b^2}{4}+\dfrac{3b^2}{4}" start={at(scene, 7, 0.35)} size={50} />
      <Eq y={662} tex="c^2=a^2+ab+b^2" start={at(scene, 7, 0.65)} size={54} x={PANEL+8} color={C.green} />
      <Boxed x={PANEL - 8} y={649} w={560} h={96} start={at(scene, 7, 0.75)} />
      <Eq y={762} tex="b=3,\ a=5,\ c=7" start={at(scene, 8, 0.05)} size={50} x={PANEL + 60} />
      <Eq y={850} tex="9+15+25=49=7^2" start={at(scene, 8, 0.45)} size={50} x={PANEL + 60} />
      <div style={{ position: 'absolute', left: PANEL - 20, top: 850 }}>
        <svg width={70} height={70} viewBox="0 0 54 54" style={{ opacity: ease(f, at(scene, 8, 0.8), 10) }}>
          <circle cx={27} cy={27} r={27} fill={C.primary} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
};

// ---------- Solution 1: recipe ----------

const Recipe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sticky />
      <Text x={120} y={185} w={800} size={46} weight={900} color={C.violet} style={fadeUp(f, 4)}>
        A recipe: whole numbers m &gt; n
      </Text>
      <Eq x={120} y={265} tex="a=m^2-n^2" start={at(scene, 1, 0.45)} size={58} />
      <Eq x={120} y={375} tex="b=2mn+n^2" start={at(scene, 2, 0.35)} size={58} />
      <Eq x={120} y={485} tex="c=m^2+mn+n^2" start={at(scene, 3, 0.3)} size={58} />
      <div style={{ position: 'absolute', left: 700, top: 270, ...fadeUp(f, at(scene, 4, 0.3)) }}>
        <div style={{ background: C.violetSoft, color: C.violet, borderRadius: 20, padding: '8px 28px', fontSize: 42, fontWeight: 900 }}>Expand it: works for any m &gt; n</div>
      </div>
      <Eq x={700} y={370} tex="m=2,\ n=1\ \Rightarrow\ (a,b,c)=(3,5,7)" start={at(scene, 5, 0.4)} size={52} />
      <Check x={1660} y={378} start={at(scene, 5, 0.8)}>{''}</Check>
      <Card x={700} y={500} w={1100} border={C.green} style={{ ...fadeUp(f, at(scene, 6, 0.35)), padding: '12px 32px' }}>
        <div style={{ fontSize: 42, fontWeight: 800, whiteSpace: 'nowrap' }}>
          Key fact: no common factor <span style={{ color: C.green }}>⇒</span> from the recipe
        </div>
      </Card>
      <div style={{ position: 'absolute', left: 700, top: 640, display: 'flex', gap: 26 }}>
        {['m, n share a factor', 'm − n is a multiple of 3'].map((t, i) => (
          <div key={t} style={{ ...fadeUp(f, at(scene, 7, 0.25 + i * 0.35)), background: C.red, color: '#fff', borderRadius: 999, padding: '8px 24px', fontSize: 38, fontWeight: 900, whiteSpace: 'nowrap' }}>
            skip: {t}
          </div>
        ))}
      </div>
      <Eq x={120} y={735} tex="(4,1)\Rightarrow 9,\ 15,\ 21=3\times(3,5,7)" start={at(scene, 8, 0.35)} size={52} />
      <Tag x={1100} y={745} start={at(scene, 8, 0.6)} color={C.muted}>copy</Tag>
    </>
  );
};

// ---------- Solution 1: the list ----------

type Row = { mn: [number, number]; sides: string; kind: 'keep' | 'copy' | 'long'; tag?: string; line: number; t: number };
const ROWS_L: Row[] = [
  { mn: [2, 1], sides: '3,\\ 5,\\ 7', kind: 'keep', line: -1, t: 0 },
  { mn: [4, 1], sides: '9,\\ 15,\\ 21', kind: 'copy', tag: '×3', line: 0, t: 0.55 },
  { mn: [4, 2], sides: '12,\\ 20,\\ 28', kind: 'copy', tag: '×4', line: 0, t: 0.7 },
  { mn: [5, 2], sides: '21,\\ 24,\\ 39', kind: 'copy', tag: '×3', line: 0, t: 0.85 },
  { mn: [3, 1], sides: '7,\\ 8,\\ 13', kind: 'keep', line: 1, t: 0.25 },
  { mn: [3, 2], sides: '5,\\ 16,\\ 19', kind: 'keep', line: 1, t: 0.6 },
];
const ROWS_R: Row[] = [
  { mn: [4, 3], sides: '7,\\ 33,\\ 37', kind: 'keep', line: 2, t: 0.25 },
  { mn: [5, 1], sides: '11,\\ 24,\\ 31', kind: 'keep', line: 2, t: 0.6 },
  { mn: [5, 3], sides: '16,\\ 39,\\ 49', kind: 'keep', line: 3, t: 0.25 },
  { mn: [6, 1], sides: '13,\\ 35,\\ 43', kind: 'keep', line: 3, t: 0.6 },
  { mn: [5, 4], sides: 'c=61', kind: 'long', line: 4, t: 0.2 },
  { mn: [6, 2], sides: 'c=52', kind: 'long', line: 4, t: 0.45 },
];

const ListRow: React.FC<{ r: Row; x: number; y: number; scene: Scene }> = ({ r, x, y, scene }) => {
  const f = useCurrentFrame();
  const start = r.line < 0 ? 0 : at(scene, r.line, r.t);
  const col = r.kind === 'keep' ? C.ink : r.kind === 'copy' ? C.muted : C.red;
  const bg = r.kind === 'long' ? 'rgba(239,67,67,0.10)' : r.kind === 'keep' ? C.card : 'rgba(138,145,160,0.10)';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 820, height: 70, display: 'flex', alignItems: 'center', gap: 22, background: bg, borderRadius: 18, padding: '0 22px', whiteSpace: 'nowrap', ...fadeUp(f, start, 12) }}>
      <Tex tex={`(${r.mn[0]},${r.mn[1]})`} size={50} color={col} />
      <span style={{ fontSize: 40, color: C.muted }}>→</span>
      <Tex tex={r.sides} size={50} color={col} />
      {r.kind === 'copy' && (
        <>
          <span style={{ position: 'absolute', left: 190, right: 150, top: 35, height: 5, background: C.muted, borderRadius: 3, opacity: 0.8 }} />
          <span style={{ marginLeft: 'auto', background: C.muted, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 36, fontWeight: 900 }}>copy {r.tag}</span>
        </>
      )}
      {r.kind === 'long' && <span style={{ marginLeft: 'auto', color: C.red, fontSize: 44, fontWeight: 900 }}>&gt; 50</span>}
    </div>
  );
};

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fam = [7, 13, 19, 31, 37, 43, 49];
  return (
    <>
      <Sticky />
      <Text x={120} y={150} w={800} size={40} weight={800} color={C.muted} style={fadeUp(f, 4)}>
        (m, n) → the three sides
      </Text>
      {ROWS_L.map((r, i) => <ListRow key={i} r={r} x={80} y={210 + i * 82} scene={scene} />)}
      {ROWS_R.map((r, i) => <ListRow key={i} r={r} x={990} y={210 + i * 82} scene={scene} />)}
      <div style={{ position: 'absolute', left: 990, top: 705, ...fadeUp(f, at(scene, 4, 0.7)) }}>
        <Tex tex="m\ge 7\Rightarrow c\ge 57" size={46} color={C.red} />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 722, display: 'flex', gap: 14, alignItems: 'center' }}>
        {fam.map((v, i) => (
          <div key={v} style={{ ...fadeUp(f, at(scene, 5, 0.12 + i * 0.1), 10), background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 44, fontWeight: 900 }}>{v}</div>
        ))}
      </div>
      <Text x={120} y={792} w={700} size={36} weight={800} color={C.muted} style={fadeUp(f, at(scene, 5, 0.05))}>
        the longest side of each family
      </Text>
    </>
  );
};

// ---------- Solution 1: scaled copies on a ruler ----------

const RX = (v: number) => 340 + v * 27;
const LANE_Y = [330, 430, 530, 630];
const AXIS_Y = 700;

const Lane: React.FC<{ y: number; base: number; fam: string; color: string; steps: number; t0: number; t1: number; hold?: number; lab?: boolean; total: number; totalAt: number }> = ({ y, base, fam, color, steps, t0, t1, hold, lab = true, total, totalAt }) => {
  const f = useCurrentFrame();
  const tH = hold ?? t0 + 21;
  const p = interpolate(f, [t0, t0 + 20, tH, Math.max(t1, tH + 2)], [0, 1, 1, steps - 1], clamp);
  const k = Math.min(steps - 1, Math.floor(p + 1e-6));
  const fr = p - k;
  const hop = k >= steps - 1 ? 0 : ease(fr * 100, 40, 60); // hold on the tick, then hop
  const pos = (k + hop) * base + base;
  const count = Math.min(steps, Math.floor(p + 0.5) + 1);
  const shown = f >= t0 - 6;
  const n = Math.round(pos / base);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: y - 30, width: 250, fontSize: 48, fontWeight: 900, color, textAlign: 'right', opacity: ease(f, t0 - 12, 10) }}>{fam}</div>
      <Stage>
        <line x1={RX(0)} y1={y} x2={RX(50)} y2={y} stroke={C.line} strokeWidth={6} opacity={ease(f, t0 - 12, 10)} />
        {range(steps).map((i) => (i < k + (hop > 0 ? 1 : 0) ? <circle key={i} cx={RX(base * (i + 1))} cy={y} r={14} fill={color} opacity={0.35} /> : null))}
        {shown && <circle cx={RX(pos)} cy={y} r={22} fill={color} />}
        {total > 0 && <g opacity={ease(f, totalAt, 10)} />}
      </Stage>
      {shown && lab && (
        <div style={{ position: 'absolute', left: RX(pos) - (n === 7 && base === 7 ? 30 : 0), top: y - 66, transform: n === 7 && base === 7 ? 'translateX(-100%)' : 'translateX(-50%)', fontSize: 48, fontWeight: 800, color, whiteSpace: 'nowrap' }}>
          {base === 7 ? `(${3 * n}, ${5 * n}, ${7 * n})` : base === 13 ? `(${7 * n}, ${8 * n}, ${13 * n})` : `(${5 * n}, ${16 * n}, ${19 * n})`}
        </div>
      )}
      {shown && (
        <div style={{ position: 'absolute', left: 1790, top: y - 34, fontSize: 44, fontWeight: 900, color, opacity: ease(f, t0 - 6, 8) }}>
          ×{count}
        </div>
      )}
    </>
  );
};

const Copies: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fams4 = [31, 37, 43, 49];
  const cols4 = ['#e2539a', '#14b8a6', C.amber, C.primary];
  const sumAt = at(scene, 4, 0.1);
  return (
    <>
      <Sticky />
      {/* ruler 0 … 50 */}
      <Stage>
        <line x1={RX(0)} y1={AXIS_Y} x2={RX(50)} y2={AXIS_Y} stroke={C.ink} strokeWidth={5} />
        {range(6).map((i) => <line key={i} x1={RX(i * 10)} y1={AXIS_Y - 12} x2={RX(i * 10)} y2={AXIS_Y + 12} stroke={C.ink} strokeWidth={5} />)}
        <line x1={RX(50)} y1={LANE_Y[0] - 70} x2={RX(50)} y2={AXIS_Y} stroke={C.red} strokeWidth={4} strokeDasharray="10 9" />
      </Stage>
      {range(6).map((i) => (
        <div key={i} style={{ position: 'absolute', left: RX(i * 10), top: AXIS_Y + 18, transform: 'translateX(-50%)', fontSize: 38, fontWeight: 800, color: C.muted }}>{i * 10}</div>
      ))}
      <div style={{ position: 'absolute', left: RX(50) - 60, top: LANE_Y[0] - 115, fontSize: 48, fontWeight: 800, color: C.red }}>50</div>
      <Lane y={LANE_Y[0]} base={7} fam="7-family" color={C.violet} steps={7} t0={at(scene, 0, 0.5)} hold={at(scene, 1, 0.1)} t1={at(scene, 1, 0.85)} total={7} totalAt={at(scene, 1, 0.85)} />
      <Lane y={LANE_Y[1]} base={13} fam="13-family" color={C.blue} steps={3} t0={at(scene, 2, 0.1)} t1={at(scene, 2, 0.35)} total={3} totalAt={at(scene, 2, 0.4)} />
      <Lane y={LANE_Y[2]} base={19} fam="19-family" color={C.amber} steps={2} t0={at(scene, 2, 0.5)} t1={at(scene, 2, 0.75)} total={2} totalAt={at(scene, 2, 0.8)} />
      {/* the other four families: one triangle each, a second copy would pass 50 */}
      <div style={{ position: 'absolute', left: 60, top: LANE_Y[3] - 30, width: 250, fontSize: 48, fontWeight: 900, color: C.muted, textAlign: 'right', opacity: ease(f, at(scene, 3, 0), 10) }}>other four</div>
      <Stage>
        <line x1={RX(0)} y1={LANE_Y[3]} x2={RX(50)} y2={LANE_Y[3]} stroke={C.line} strokeWidth={6} opacity={ease(f, at(scene, 3, 0), 10)} />
        {fams4.map((v, i) => {
          const s = pop(f, at(scene, 3, 0.12 + i * 0.12));
          return s > 0 ? <circle key={v} cx={RX(v)} cy={LANE_Y[3]} r={22 * s} fill={cols4[i]} /> : null;
        })}
      </Stage>
      {fams4.map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: RX(v), top: LANE_Y[3] - 70, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: cols4[i], opacity: ease(f, at(scene, 3, 0.12 + i * 0.12), 8) }}>{v}</div>
      ))}
      <div style={{ position: 'absolute', left: RX(6), top: LANE_Y[3] - 70, fontSize: 48, fontWeight: 900, color: C.red, opacity: ease(f, at(scene, 3, 0.62), 10), whiteSpace: 'nowrap' }}>
        each ×2 &gt; 50
      </div>
      <div style={{ position: 'absolute', left: 1790, top: LANE_Y[3] - 34, fontSize: 44, fontWeight: 900, color: C.muted, opacity: ease(f, at(scene, 3, 0.75), 8) }}>×1</div>
      <Eq x={450} y={765} tex="7+3+2+4" start={sumAt} size={64} color={C.ink} />
      <Eq x={900} y={765} tex="=16" start={at(scene, 4, 0.62)} size={64} color={C.ink} />
      <Tag x={1160} y={770} start={at(scene, 4, 0.8)} color={C.green} size={52}>D · 16</Tag>
      <ChimeAt from={at(scene, 4, 1)} />
    </>
  );
};

// ---------- Solution 2: count by longest side ----------

const L2_TICKS: { v: number; cols: string[]; line: number; t: number }[] = (() => {
  const colOf = (v: number) => {
    const out: string[] = [];
    if (v % 7 === 0) out.push(C.violet);
    if ([13, 26, 39].includes(v)) out.push(C.blue);
    if ([19, 38].includes(v)) out.push(C.amber);
    if (v === 31) out.push('#e2539a');
    if (v === 37) out.push('#14b8a6');
    if (v === 43) out.push('#ea580c');
    if (v === 49) out.push(C.primary);
    return out;
  };
  const a = [7, 13, 14, 19, 21, 26, 28, 31];
  const b = [35, 37, 38, 39, 42, 43, 49];
  return [
    ...a.map((v, i) => ({ v, cols: colOf(v), line: 1, t: 0.08 + (i * 0.8) / 8 })),
    ...b.map((v, i) => ({ v, cols: colOf(v), line: 2, t: 0.08 + (i * 0.8) / 7 })),
  ];
})();
const SX = (v: number) => 120 + v * 35.2;
const S2_Y = 520;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = Math.sin(Math.max(0, f - at(scene, 3, 0.45)) * 0.35) * 0.5 + 0.5;
  const pulsing = f > at(scene, 3, 0.45) && f < at(scene, 4, 0);
  const sumAt = at(scene, 5, 0.12);
  return (
    <>
      <Sticky />
      <Text x={110} y={185} w={900} size={46} weight={900} color={C.violet} style={fadeUp(f, 4)}>
        family longest side × a whole number
      </Text>
      <Stage>
        <line x1={SX(0)} y1={S2_Y} x2={SX(50)} y2={S2_Y} stroke={C.ink} strokeWidth={5} opacity={ease(f, 6, 10)} />
        {range(6).map((i) => <line key={i} x1={SX(i * 10)} y1={S2_Y - 10} x2={SX(i * 10)} y2={S2_Y + 10} stroke={C.ink} strokeWidth={4} opacity={ease(f, 6, 10)} />)}
        {L2_TICKS.map((t, i) => {
          const s = pop(f, at(scene, t.line, t.t));
          if (s <= 0) return null;
          const r = (t.v === 49 && pulsing ? 22 + pulse * 12 : 20) * s;
          return (
            <g key={t.v}>
              <line x1={SX(t.v)} y1={S2_Y} x2={SX(t.v)} y2={S2_Y - 46 * s} stroke={t.cols[0]} strokeWidth={6} />
              <circle cx={SX(t.v)} cy={S2_Y} r={r} fill={t.cols[0]} />
              {t.cols.length > 1 && <circle cx={SX(t.v)} cy={S2_Y} r={r * 0.5} fill={t.cols[1]} />}
            </g>
          );
        })}
      </Stage>
      {range(6).map((i) => (
        <div key={i} style={{ position: 'absolute', left: SX(i * 10), top: S2_Y + 70, transform: 'translateX(-50%)', fontSize: 38, fontWeight: 800, color: C.muted, opacity: ease(f, 6, 10) }}>{i * 10}</div>
      ))}
      {L2_TICKS.map((t, i) => (
        <div key={t.v} style={{ position: 'absolute', left: SX(t.v), top: S2_Y - (i % 2 === 0 ? 108 : 160), transform: 'translateX(-50%)', fontSize: 42, fontWeight: 900, color: t.cols[0], opacity: ease(f, at(scene, t.line, t.t), 8) }}>{t.v}</div>
      ))}
      <div style={{ position: 'absolute', left: 1280, top: 190, ...fadeUp(f, at(scene, 3, 0.1)), display: 'flex', alignItems: 'baseline', gap: 16, whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 110, fontWeight: 900, color: C.primary }}>15</span>
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>longest sides</span>
      </div>
      <Eq x={110} y={640} tex="(21,35,49)=7\times(3,5,7)" start={at(scene, 4, 0.2)} size={52} />
      <Eq x={110} y={730} tex="(16,39,49)\ \text{is its own family}" start={at(scene, 4, 0.55)} size={52} />
      <Tag x={1500} y={668} start={at(scene, 3, 0.55)} color={C.red} size={40}>49: two triangles</Tag>
      <Eq x={1040} y={735} tex="15+1=16" start={sumAt} size={72} color={C.green} />
    </>
  );
};

// ---------- traps ----------

const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; head: string; children: React.ReactNode }> = ({ x, y, w, h, start, head, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const shake = f > start + 4 && f < start + 22 ? Math.sin((f - start) * 1.8) * 8 : 0;
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x + shake, top: y, width: w, height: h, transform: `scale(${Math.min(1, s)})`, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '14px 30px', boxShadow: '0 8px 22px rgba(239,67,67,0.14)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 52, fontWeight: 900 }}>{head}</div>
        <svg width={50} height={50} viewBox="-30 -30 60 60"><XMark at={[0, 0]} size={36} opacity={1} /></svg>
      </div>
      <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.3, marginTop: 8 }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sticky />
      <TrapCard x={90} y={200} w={880} h={210} start={at(scene, 0, 0.3)} head="A · 7">
        only the 7 families: no scaled copies
      </TrapCard>
      <TrapCard x={990} y={200} w={880} h={210} start={at(scene, 1, 0.3)} head="C · 15">
        distinct longest sides: 49 counted once
      </TrapCard>
      <TrapCard x={90} y={440} w={880} h={330} start={at(scene, 2, 0.25)} head="B · 12">
        <div>families + doubles + triples</div>
        <div style={{ marginTop: 6, opacity: ease(f, at(scene, 2, 0.5), 10) }}><Tex tex="7+3+2=12" size={58} /></div>
        <div style={{ fontSize: 48, color: C.muted, opacity: ease(f, at(scene, 2, 0.6), 10) }}>doubles 14, 26, 38 · triples 21, 39</div>
      </TrapCard>
      <TrapCard x={990} y={440} w={880} h={380} start={at(scene, 3, 0.25)} head="E · 19">
        <div>kept (4, 1) and (5, 2) as families</div>
        <div style={{ marginTop: 6, opacity: ease(f, at(scene, 4, 0.1), 10) }}>
          <Tex tex="9,15,21;\ 18,30,42;\ 21,24,39" size={50} />
        </div>
        <div style={{ fontSize: 48, color: C.red, opacity: ease(f, at(scene, 4, 0.3), 10) }}>each counted twice: 3 extras</div>
        <div style={{ marginTop: 4, opacity: ease(f, at(scene, 4, 0.6), 10) }}><Tex tex="16+3=19" size={58} /></div>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(1400, 640, 80);
  return (
    <>
      <Card x={110} y={190} w={1000} style={{ ...fadeUp(f, 6), padding: '28px 40px' }}>
        <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.4 }}>
          Same question: whole-number sides, one 120° angle. But now the longest side is <Mark on={at(scene, 0, 0.45)}>at most 60</Mark>.
          <div style={{ marginTop: 14 }}>How many triangles?</div>
        </div>
      </Card>
      <Pill x={330} y={600} color={C.green} style={{ ...fadeUp(f, at(scene, 0, 0.5)), fontSize: 72, padding: '8px 52px' }}>c ≤ 60</Pill>
      <Fig m={m} labels="abc" />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(520, 740, 80);
  return (
    <>
      <Text x={110} y={190} w={1000} size={52} weight={800} style={fadeUp(f, 6)}>
        How many triangles if the longest side is at most 60?
      </Text>
      <Fig m={m} labels="abc" />
      <Countdown scene={scene} seconds={5} x={1450} y={560} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sticky />
      <Eq x={110} y={215} tex="(7,1)\Rightarrow 15,\ 48,\ 57" start={at(scene, 0, 0.1)} size={54} />
      <Eq x={110} y={325} tex="7-1=6" start={at(scene, 0, 0.5)} size={58} color={C.red} />
      <Tag x={420} y={335} start={at(scene, 0, 0.75)} color={C.muted}>copy</Tag>
      <Eq x={110} y={440} tex="=3\times(5,\ 16,\ 19)" start={at(scene, 1, 0.05)} size={54} />
      <Eq x={110} y={550} tex="(5,4)\Rightarrow c=61>60" start={at(scene, 1, 0.55)} size={54} color={C.red} />
      <Eq x={1010} y={215} tex="7\text{-family: }\times 8\ (\le 56)" start={at(scene, 2, 0.25)} size={50} color={C.violet} />
      <Eq x={1010} y={315} tex="13\text{-family: }\times 4\ (\le 52)" start={at(scene, 2, 0.5)} size={50} color={C.blue} />
      <Eq x={1010} y={415} tex="19\text{-family: }\times 3\ (\le 57)" start={at(scene, 2, 0.75)} size={50} color={C.amber} />
      <Eq x={1010} y={515} tex="\text{other four: }\times 1\text{ each}" start={at(scene, 3, 0.1)} size={50} color={C.muted} />
      <Eq x={1010} y={630} tex="8+4+3+4" start={at(scene, 3, 0.45)} size={66} color={C.ink} />
      <Eq x={1490} y={630} tex="=19" start={at(scene, 3, 0.84)} size={66} color={C.ink} />
      <Tag x={1745} y={642} start={at(scene, 3, 0.86)} color={C.green} size={60}>19</Tag>
      <ChimeAt from={at(scene, 3, 1)} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(560, 700, 90);
  return (
    <>
      <Fig m={m} labels="abc" />
      <div style={{ position: 'absolute', left: 1070, top: 300, ...fadeUp(f, at(scene, 0, 0.55)), whiteSpace: 'nowrap' }}>
        <Tex tex="c^2=a^2+ab+b^2" size={68} color={C.green} />
      </div>
      <Boxed x={1050} y={284} w={720} h={110} start={at(scene, 0, 0.7)} />
      <div style={{ position: 'absolute', left: 1050, top: 470, ...fadeUp(f, at(scene, 1, 0.3)), fontSize: 50, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap' }}>
        families <span style={{ color: C.ink }}>→</span> every scaled copy
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  rule: Rule,
  'sol1-recipe': Recipe,
  'sol1-list': List,
  'sol1-copies': Copies,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the 3-5-7-shaped triangle, 120° arc, sides a b c, no numbers, no answer.
export const Thumb: React.FC = () => {
  const m = plane(150, 440, 86);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="s">It's <span style={{ color: C.red }}>7?</span></span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <StageSize.Provider value={[660, 640]}>
          <Fig m={m} labels="abc" />
        </StageSize.Provider>
      </div>
    </ThumbFrame>
  );
};
