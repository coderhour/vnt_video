import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, StageSize, XMark, type Pt } from '../../lib/grid';
import { PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-whole-bisector-120';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
// C = (0,0) is the 120 degree corner, B = (5,0), A = (-1.5, 2.598): CA = a = 3, CB = b = 5, AB = c = 7.
// D = foot of the bisector on AB (AD:DB = 3:5), CD = L = 15/8 at 60 degrees.
const R3 = Math.sqrt(3);
const PT = {
  C: [0, 0] as Pt,
  B: [5, 0] as Pt,
  A: [-1.5, 1.5 * R3] as Pt,
  D: [0.9375, (1.5 * R3) * (5 / 8)] as Pt,
  F: [-1.5, 0] as Pt,
  E: [-3, 0] as Pt,
};
const plane = (ox: number, oy: number, unit: number) => (p: Pt): Pt => [ox + p[0] * unit, oy - p[1] * unit];
type M = (p: Pt) => Pt;
const M0 = plane(760, 640, 90);
const ANG = Math.PI / 180;
const pol = (c: Pt, r: number, d: number): Pt => [c[0] + r * Math.cos(d * ANG), c[1] - r * Math.sin(d * ANG)];
const pts = (p: Pt) => p.join(' ');
const arcP = (c: Pt, r: number, d1: number, d2: number) => `M ${pts(pol(c, r, d1))} A ${r} ${r} 0 0 0 ${pts(pol(c, r, d2))}`;

const COL_A = C.blue;
const COL_B = C.violet;
const COL_L = C.violet;

/** An HTML label centred on a pixel point (KaTeX). */
const Lab: React.FC<{ p: Pt; tex: string; size?: number; color?: string; o?: number }> = ({ p, tex, size = 56, color = C.ink, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

type FigP = {
  m?: M;
  draw?: number;
  labels?: 'abc' | 'num' | 'none';
  labelO?: number;
  tex?: Partial<Record<'a' | 'b' | 'c' | 'L', string>>;
  arc?: number; // 120 arc + label
  pulse?: number;
  bis?: number; // bisector draw progress
  bisLab?: number;
  bisTex?: string;
  bisSize?: number;
  bisDx?: number;
  hiAB?: number; // sides a, b thick
  hiC?: number; // far side grey
  hiBis?: number;
  split?: number; // two 60 arcs
  shadeL?: number;
  shadeR?: number;
  shadeAll?: number;
  ext?: number; // dashed CF + AF + right angle
  arc60?: number; // outside 60 at C (left)
  hTex?: string | null;
  hO?: number;
  shadeAFB?: number;
  brFB?: number; // bracket under F..B
  // solution 2
  ce?: number;
  arcE?: number;
  shadeE?: number;
  par?: number;
  cmp?: number;
  brEB?: number;
  arcLab?: boolean;
  eLab?: number; // labels for E-equilateral (a on CE, a on AE, 60 marks)
};

const Fig: React.FC<FigP> = ({
  m = M0, draw = 1, labels = 'abc', labelO = 1, tex = {}, arc = 1, pulse = 0, bis = 0, bisLab = 0, bisTex = 'L', bisSize = 1, bisDx = 0,
  hiAB = 0, hiC = 0, hiBis = 0, split = 0, shadeL = 0, shadeR = 0, shadeAll = 0, ext = 0, arc60 = 0, hTex = null, hO = 0, shadeAFB = 0, brFB = 0,
  ce = 0, arcE = 0, shadeE = 0, par = 0, cmp = 0, brEB = 0, eLab = 0, arcLab = true,
}) => {
  const [C0, B, A, D, F, E] = [m(PT.C), m(PT.B), m(PT.A), m(PT.D), m(PT.F), m(PT.E)];
  const unit = m([1, 0])[0] - m([0, 0])[0];
  const k = unit / 90;
  const pul = Math.sin(pulse * Math.PI * 4) * 0.5 + 0.5;
  const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const side = (p: Pt, q: Pt) => ({ x1: p[0], y1: p[1], x2: q[0], y2: q[1] });
  const lo = labelO * draw;
  const mCA = mid(C0, A);
  const mCB = mid(C0, B);
  const mAB = mid(A, B);
  const mCD = mid(C0, D);
  const tA = tex.a ?? (labels === 'num' ? '3' : 'a');
  const tB = tex.b ?? (labels === 'num' ? '5' : 'b');
  const tC = tex.c ?? (labels === 'num' ? '7' : 'c');
  const showLab = labels !== 'none';
  const Dd: Pt = [C0[0] + (D[0] - C0[0]) * bis, C0[1] + (D[1] - C0[1]) * bis];
  const Ee: Pt = [C0[0] + (E[0] - C0[0]) * ce, C0[1]];
  const chev = (q: Pt) => {
    const u: Pt = [Math.cos(60 * ANG), -Math.sin(60 * ANG)];
    const n: Pt = [-u[1], u[0]];
    return [0, 20].map((off) => {
      const tip: Pt = [q[0] + u[0] * (off - 6), q[1] + u[1] * (off - 6)];
      const w = (s: number): Pt => [tip[0] - u[0] * 20 + n[0] * 15 * s, tip[1] - u[1] * 20 + n[1] * 15 * s];
      return <path key={off} d={`M ${pts(w(1))} L ${pts(tip)} L ${pts(w(-1))}`} fill="none" stroke={C.violet} strokeWidth={7 * k} strokeLinecap="round" strokeLinejoin="round" />;
    });
  };
  return (
    <>
      <Stage>
        {shadeE > 0 && <path d={`M ${pts(C0)} L ${pts(E)} L ${pts(A)} Z`} fill={C.primary} opacity={0.2 * shadeE} />}
        {shadeAll > 0 && <path d={`M ${pts(C0)} L ${pts(B)} L ${pts(A)} Z`} fill={C.blue} opacity={0.14 * shadeAll} />}
        {shadeL > 0 && <path d={`M ${pts(C0)} L ${pts(D)} L ${pts(A)} Z`} fill={C.primary} opacity={0.26 * shadeL} />}
        {shadeR > 0 && <path d={`M ${pts(C0)} L ${pts(B)} L ${pts(D)} Z`} fill={C.violet} opacity={0.26 * shadeR} />}
        {shadeAFB > 0 && <path d={`M ${pts(F)} L ${pts(B)} L ${pts(A)} Z`} fill={C.blue} opacity={0.16 * shadeAFB} />}
        {cmp > 0 && <path d={`M ${pts(C0)} L ${pts(B)} L ${pts(D)} Z`} fill={C.violet} opacity={0.22 * cmp} />}
        {/* triangle */}
        <path d={`M ${pts(C0)} L ${pts(B)} L ${pts(A)} Z`} fill="none" stroke={C.ink} strokeWidth={7 * k} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        {hiAB > 0 && (
          <g stroke={C.primary} strokeWidth={(7 + 9 * hiAB) * k} strokeLinecap="round" opacity={hiAB}>
            <line {...side(C0, A)} />
            <line {...side(C0, B)} />
          </g>
        )}
        {hiC > 0 && <line {...side(A, B)} stroke={C.muted} strokeWidth={(7 + 9 * hiC) * k} strokeLinecap="round" opacity={hiC} />}
        {pulse > 0 && <path d={`M ${pts(C0)} L ${pts(B)} L ${pts(A)} Z`} fill="none" stroke={C.blue} strokeWidth={(7 + pul * 10) * k} strokeLinejoin="round" opacity={0.8 * pul} />}
        {/* solution 2 extension */}
        {ce > 0 && <line {...side(C0, Ee)} stroke={C.violet} strokeWidth={8 * k} strokeLinecap="round" />}
        {ce > 0 && <circle cx={Ee[0]} cy={Ee[1]} r={9 * k} fill={C.violet} />}
        {shadeE > 0 && (
          <g opacity={shadeE} stroke={C.primary} strokeWidth={8 * k} strokeLinecap="round">
            <line {...side(E, A)} />
          </g>
        )}
        {par > 0 && (
          <g opacity={par}>
            <line {...side(E, A)} stroke={C.violet} strokeWidth={11 * k} strokeLinecap="round" />
            {chev(mid(E, A))}
            {chev(mCD)}
          </g>
        )}
        {cmp > 0 && <path d={`M ${pts(E)} L ${pts(B)} L ${pts(A)} Z`} fill="none" stroke={C.blue} strokeWidth={9 * k} strokeLinejoin="round" opacity={cmp} />}
        {/* helper for solution 1 */}
        {ext > 0 && (
          <g opacity={ext} stroke={C.muted} strokeWidth={5 * k} strokeLinecap="round" strokeDasharray="12 10" fill="none">
            <line {...side(C0, [C0[0] + (F[0] - C0[0]) * ext, C0[1]])} />
            <line {...side(F, [F[0], F[1] + (A[1] - F[1]) * ext])} />
            <path d={`M ${F[0] + 26 * k} ${F[1]} L ${F[0] + 26 * k} ${F[1] - 26 * k} L ${F[0]} ${F[1] - 26 * k}`} stroke={C.ink} strokeDasharray="0" strokeWidth={4 * k} />
          </g>
        )}
        {brFB > 0 && (
          <path d={`M ${F[0]} ${F[1] + 20 * k} L ${F[0]} ${F[1] + 34 * k} L ${B[0]} ${F[1] + 34 * k} L ${B[0]} ${F[1] + 20 * k}`} fill="none" stroke={C.primary} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={brFB} />
        )}
        {brEB > 0 && (
          <path d={`M ${E[0]} ${E[1] + 84 * k} L ${E[0]} ${E[1] + 98 * k} L ${B[0]} ${E[1] + 98 * k} L ${B[0]} ${E[1] + 84 * k}`} fill="none" stroke={C.blue} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={brEB} />
        )}
        {/* bisector */}
        {bis > 0 && <line {...side(C0, Dd)} stroke={C.violet} strokeWidth={(7 + 8 * hiBis) * k} strokeLinecap="round" strokeDasharray={hiBis > 0.5 ? undefined : `${14 * k} ${11 * k}`} />}
        {/* angle arcs */}
        {arc > 0 && split < 1 && <path d={arcP(C0, 62 * k, 0, 120)} fill="none" stroke={C.green} strokeWidth={(9 + pul * 8) * k} strokeLinecap="round" opacity={arc * draw * (1 - split)} />}
        {split > 0 && (
          <g fill="none" strokeWidth={9 * k} strokeLinecap="round" opacity={split}>
            <path d={arcP(C0, 62 * k, 0, 60)} stroke={C.green} />
            <path d={arcP(C0, 62 * k, 60, 120)} stroke={C.green} />
          </g>
        )}
        {arc60 > 0 && <path d={arcP(C0, 68 * k, 120, 180)} fill="none" stroke={C.red} strokeWidth={8 * k} strokeLinecap="round" opacity={arc60} />}
        {arcE > 0 && <path d={arcP(C0, 62 * k, 120, 180)} fill="none" stroke={C.violet} strokeWidth={9 * k} strokeLinecap="round" opacity={arcE} />}
        {eLab > 0 && (
          <g fill="none" stroke={C.violet} strokeWidth={8 * k} strokeLinecap="round" opacity={eLab}>
            <path d={arcP(E, 52 * k, 0, 60)} />
            <path d={arcP(A, 52 * k, 240, 300)} />
          </g>
        )}
      </Stage>
      {/* labels */}
      <Lab p={pol(C0, 128 * k, 90)} tex="120^\circ" size={44 * k} color={C.green} o={arcLab ? arc * draw * (1 - split) : 0} />
      <Lab p={pol(C0, 140 * k, 8)} tex="60^\circ" size={40 * k} color={C.green} o={split} />
      <Lab p={pol(C0, 128 * k, 90)} tex="60^\circ" size={40 * k} color={C.green} o={split} />
      {showLab && <Lab p={[mCA[0] - 46 * k, mCA[1] - 18 * k]} tex={tA} size={56 * k} color={COL_A} o={lo} />}
      {showLab && <Lab p={[mCB[0], mCB[1] + 50 * k]} tex={tB} size={56 * k} color={COL_B} o={lo * (1 - brFB)} />}
      {showLab && <Lab p={[mAB[0] + 40 * k, mAB[1] - 34 * k]} tex={tC} size={56 * k} color={C.primary} o={lo} />}
      <Lab p={[mCD[0] + (52 + bisDx + (bisSize - 1) * 70) * k, mCD[1] + (16 + (bisSize - 1) * 90) * k]} tex={tex.L ?? bisTex} size={56 * k * bisSize} color={COL_L} o={bisLab * bis} />
      <Lab p={[C0[0] - 62 * k, C0[1] + 46 * k]} tex="60^\circ" size={40 * k} color={C.red} o={arc60} />
      {hTex && <Lab p={[F[0] - 18 * k - 6 * k * hTex.length, (F[1] + A[1]) / 2]} tex={hTex} size={46 * k} color={C.ink} o={hO} />}
      <Lab p={[(F[0] + B[0]) / 2, F[1] + 84 * k]} tex="b+\dfrac a2" size={46 * k} color={C.primary} o={brFB} />
      <Lab p={[(C0[0] + F[0]) / 2 - 0, C0[1] + 50 * k]} tex="a" size={56 * k} color={COL_A} o={ce > 0 ? ce : 0} />
      <Lab p={pol(C0, 112 * k, 150)} tex="60^\circ" size={42 * k} color={C.violet} o={arcE} />
      <Lab p={[mid(E, A)[0] - 46 * k, mid(E, A)[1] - 18 * k]} tex="a" size={56 * k} color={COL_A} o={eLab} />
      <Lab p={pol(E, 108 * k, 30)} tex="60^\circ" size={40 * k} color={C.violet} o={eLab} />
      <Lab p={[(E[0] + B[0]) / 2, E[1] + 150 * k]} tex="a+b" size={50 * k} color={C.blue} o={brEB} />
    </>
  );
};

// ---------- small helpers ----------

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = 1250, size = 50, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.green }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

/** The bisector formula, kept on screen top-left once found. */
const StickyL: React.FC = () => (
  <div style={{ position: 'absolute', left: 60, top: 116, background: C.card, border: `4px solid ${C.green}`, borderRadius: 18, padding: '4px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
    <Tex tex="L=\dfrac{ab}{a+b}" size={50} />
  </div>
);

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color = C.violet, size = 40, children }) => {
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

const CHOICES = ['15', '60', '105', '120', '420'];

/** Answer choices row; chip i appears at start(i) and is outlined while `hi(i)` is true. */
const ChipRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: (i: number, f: number) => boolean }> = ({ x, y, start, hi }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = hi ? hi(i, f) : false;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? C.violetSoft : C.card, border: `5px solid ${on ? C.violet : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipAt = at(scene, 0, 0.3);
  const sumAt = at(scene, 0, 0.5);
  const x0 = at(scene, 0, 0.82);
  const sh = f > chipAt && f < x0 ? Math.sin((f - chipAt) * 1.6) * 8 : 0;
  return (
    <>
      <Text x={960} y={118} w={1500} size={62} weight={900} align="center" style={fadeUp(f, 0)}>
        120° angle, whole bisector
      </Text>
      <Fig labels="num" bis={1} bisLab={1} />
      <div style={{ position: 'absolute', left: 1320 + sh, top: 330, ...fadeUp(f, chipAt - 8) }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: 28, padding: '12px 52px', fontSize: 130, fontWeight: 900, boxShadow: '0 12px 30px rgba(239,67,67,0.3)' }}>15?</div>
      </div>
      <Eq x={1320} y={540} tex="3+5+7=15" start={sumAt} size={64} color={C.red} />
      <Stage>
        <XMark at={[1700, 395]} size={90} opacity={ease(f, x0, 8)} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(1420, 600, 80);
  const cardIn = 3;
  const wm = fadeTo(f, at(scene, 1, 0), 0, 10);
  const cs = (i: number) => at(scene, i < 3 ? 4 : 5, i < 3 ? i / 3 : (i - 3) / 2);
  const hi = (i: number, ff: number) => ff >= cs(i) && ff < cs(i) + 40;
  return (
    <>
      <div style={{ position: 'absolute', left: 1330, top: 130, opacity: ease(f, 0, 12) * wm }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 110, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: -6, textAlign: 'center' }}>your math tutor</div>
      </div>
      <Card x={80} y={130} w={1090} style={{ ...fadeUp(f, cardIn), padding: '22px 36px' }}>
        <div style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.36 }}>
          A triangle has <Mark on={at(scene, 1, 0.3)}>whole-number sides</Mark> and one angle of <Mark on={at(scene, 1, 0.75)}>120°</Mark>.
          <div style={{ marginTop: 10 }}>
            The <Mark on={at(scene, 2, 0.2)}>bisector</Mark> of that angle runs from its corner to the opposite side.
          </div>
          <div style={{ marginTop: 10 }}>
            Its length is a <Mark on={at(scene, 3, 0.2)}>whole number</Mark> too. What is the smallest possible perimeter?
          </div>
        </div>
      </Card>
      <div style={{ opacity: ease(f, 3, 14) }}>
        <Fig m={m} labels="abc" bis={ease(f, at(scene, 3, 0.3), 20)} bisLab={1} />
      </div>
      <ChipRow x={110} y={690} start={cs} hi={hi} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t: number, d = 14) => ease(f, at(scene, i, t), d);
  const items: [string, string, string][] = [
    ['a', COL_A, 'whole?'],
    ['b', COL_B, 'whole?'],
    ['c', C.primary, 'whole?'],
    ['L', COL_L, 'whole?'],
  ];
  return (
    <>
      <Fig labels="abc" hiAB={e(0, 0.3)} hiC={e(0, 0.6)} bis={1} bisLab={1} hiBis={e(1, 0.1)} />
      <Text x={1280} y={150} w={600} size={50} weight={900} color={C.ink} style={fadeUp(f, at(scene, 1, 0.35))}>
        All four whole?
      </Text>
      {items.map(([t, col, w], i) => (
        <div key={t} style={{ position: 'absolute', left: 1280, top: 245 + i * 110, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 1, 0.45 + i * 0.12), 10) }}>
          <div style={{ width: 90, textAlign: 'center' }}><Tex tex={t} size={64} color={col} /></div>
          <div style={{ background: C.card, border: `4px solid ${col}`, borderRadius: 999, padding: '4px 30px', fontSize: 46, fontWeight: 800, color: col }}>{w}</div>
        </div>
      ))}
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(480, 760, 85);
  return (
    <>
      <Text x={110} y={170} w={1000} size={50} weight={800} style={fadeUp(f, 6)}>
        A triangle has whole sides and a 120° angle, and that angle's bisector is a whole number too. What is the smallest perimeter?
      </Text>
      <Fig m={m} labels="abc" bis={1} bisLab={1} />
      <Countdown scene={scene} seconds={5} x={1450} y={560} tick={TICK} />
    </>
  );
};

// ---------- Solution 1: the helper fact ----------

const EQ = { P1: [1300, 640] as Pt, P2: [1640, 640] as Pt, P3: [1470, 346] as Pt, V: [1470, 640] as Pt };

const Helper: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t: number, d = 16) => ease(f, at(scene, i, t), d);
  const draw = e(0, 0.1, 40);
  const half = e(1, 0.15, 20);
  const hiSide = e(2, 0.1);
  const mainIn = e(3, 0.0, 14);
  const { P1, P2, P3, V } = EQ;
  const t3 = `M ${pts(P1)} L ${pts(P2)} L ${pts(P3)} Z`;
  return (
    <>
      {/* equilateral triangle on the right */}
      <Stage>
        <path d={t3} fill={C.violet} fillOpacity={0.1 * draw} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <g fill="none" stroke={C.green} strokeWidth={7} strokeLinecap="round" opacity={e(0, 0.5)}>
          <path d={arcP(P1, 52, 0, 60)} />
          <path d={arcP(P2, 52, 120, 180)} />
          <path d={arcP(P3, 52, 240, 300)} />
        </g>
        <g opacity={half} stroke={C.muted} strokeWidth={5} strokeLinecap="round" strokeDasharray="12 10" fill="none">
          <line x1={P3[0]} y1={P3[1]} x2={P3[0]} y2={P3[1] + (V[1] - P3[1]) * half} />
          <path d={`M ${V[0] - 26} ${V[1]} L ${V[0] - 26} ${V[1] - 26} L ${V[0]} ${V[1] - 26}`} stroke={C.ink} strokeDasharray="0" strokeWidth={4} />
        </g>
        {hiSide > 0 && <line x1={P1[0]} y1={P1[1]} x2={P3[0]} y2={P3[1]} stroke={C.violet} strokeWidth={7 + 9 * hiSide} strokeLinecap="round" opacity={hiSide} />}
      </Stage>
      <Lab p={[1560, 592]} tex="60^\circ" size={38} color={C.green} o={e(0, 0.55) * (1 - half)} />
      <Lab p={[1382, 592]} tex="60^\circ" size={38} color={C.green} o={e(0, 0.55)} />
      <Lab p={[1470, 432]} tex="60^\circ" size={38} color={C.green} o={e(0, 0.55) * (1 - half)} />
      <Lab p={[1500, 450]} tex="30^\circ" size={38} color={C.green} o={half} />
      <Lab p={[1470, 696]} tex="s" size={56} color={C.ink} o={e(0, 0.3) * (1 - half)} />
      <Lab p={[1385, 718]} tex="\dfrac s2" size={50} color={C.ink} o={half} />
      <Lab p={[1520, 505]} tex="h" size={56} color={C.ink} o={half} />
      <Lab p={[1346, 470]} tex="s" size={56} color={C.violet} o={e(1, 0.5)} />
      <Eq x={1260} y={226} tex="30^\circ\text{-}60^\circ\text{-}90^\circ" start={at(scene, 1, 0.45)} size={50} color={C.violet} />
      <Eq x={960} y={470} tex="h=\dfrac{\sqrt3}{2}\,s" start={at(scene, 2, 0.45)} size={60} color={C.ink} />
      {/* the main figure, with the wide corner's helper */}
      <div style={{ opacity: mainIn }}>
        <Fig m={plane(380, 640, 70)} labels="abc" ext={e(3, 0.3, 30)} arc60={e(3, 0.45)} hTex="\dfrac{\sqrt3}{2}a" hO={e(3, 0.7)} />
      </div>
      <Eq x={1240} y={120} tex="120^\circ+60^\circ=180^\circ" start={at(scene, 3, 0.5)} size={50} color={C.red} />
    </>
  );
};

// ---------- Solution 1: compare areas ----------

const FACTOR = '\\dfrac12\\cdot\\dfrac{\\sqrt3}{2}';

const Areas: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t: number, d = 14) => ease(f, at(scene, i, t), d);
  const m = plane(520, 640, 80);
  const PX = 1020;
  const cancelOn = f >= at(scene, 5, 0.12);
  const eqTex = (cancel: boolean) => {
    const fac = cancel ? `\\cancel{${FACTOR}}` : `\\textcolor{#0cc281}{${FACTOR}}`;
    return `${fac}\\,ab=${fac}\\,aL+${fac}\\,bL`;
  };
  return (
    <>
      <Fig
        m={m}
        labels="abc"
        bis={1}
        bisLab={1}
        split={e(0, 0.25)}
        shadeL={e(1, 0.1) * fadeTo(f, at(scene, 2, 0.0), 0.25)}
        shadeR={e(2, 0.1) * fadeTo(f, at(scene, 3, 0.0), 0.25)}
        shadeAll={e(3, 0.15)}
        pulse={e(3, 0.15, 40) * (f < at(scene, 4, 0) ? 1 : 0)}
        ext={e(3, 0.25, 24)}
        hTex="\dfrac{\sqrt3}{2}a"
        hO={e(3, 0.55)}
      />
      <Eq x={PX} y={125} tex={`\\dfrac12\\cdot a\\cdot L\\cdot\\dfrac{\\sqrt3}{2}`} start={at(scene, 1, 0.3)} size={52} color={C.primary} />
      <Eq x={PX} y={230} tex={`\\dfrac12\\cdot b\\cdot L\\cdot\\dfrac{\\sqrt3}{2}`} start={at(scene, 2, 0.3)} size={52} color={C.violet} />
      <Eq x={PX} y={335} tex={`\\dfrac12\\cdot a\\cdot b\\cdot\\dfrac{\\sqrt3}{2}`} start={at(scene, 3, 0.45)} size={52} color={C.blue} />
      <Eq x={PX} y={460} tex={eqTex(cancelOn)} start={at(scene, 4, 0.4)} size={50} />
      <Eq x={PX} y={555} tex="ab=L(a+b)" start={at(scene, 5, 0.6)} size={58} />
      <Eq x={PX} y={655} tex="L=\dfrac{ab}{a+b}" start={at(scene, 6, 0.45)} size={54} color={C.green} />
      <Boxed x={PX - 20} y={638} w={400} h={185} start={at(scene, 6, 0.6)} />
    </>
  );
};

// ---------- Solution 1: the family of 120-degree triangles ----------

const Family: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t: number, d = 14) => ease(f, at(scene, i, t), d);
  const m = plane(540, 660, 80);
  const PX = 1000;
  const rows: [string, string, number][] = [
    ['3,\\ 5,\\ 7', 'keep', 0],
    ['7,\\ 8,\\ 13', 'keep', 0.35],
    ['5,\\ 16,\\ 19', 'keep', 0.65],
  ];
  return (
    <>
      <StickyL />
      <Fig m={m} labels="abc" ext={e(1, 0.0, 30)} shadeAFB={e(1, 0.15)} hTex="\dfrac{\sqrt3}{2}a" hO={e(1, 0.3)} brFB={e(1, 0.4)} />
      <Eq x={PX} y={170} tex={`c^2=\\left(\\dfrac{\\sqrt3}{2}a\\right)^2+\\left(b+\\dfrac a2\\right)^2`} start={at(scene, 1, 0.45)} size={46} />
      <Eq x={PX} y={300} tex="c^2=a^2+ab+b^2" start={at(scene, 1, 0.75)} size={54} color={C.green} />
      <Boxed x={PX - 16} y={288} w={530} h={96} start={at(scene, 1, 0.85)} />
      <Eq x={PX} y={410} tex="3^2+3\cdot5+5^2" start={at(scene, 2, 0.25)} size={48} />
      <Eq x={PX} y={478} tex="=9+15+25=49=7^2" start={at(scene, 2, 0.5)} size={48} />
      <Check x={PX + 620} y={484} start={at(scene, 2, 0.8)}>{''}</Check>
      {rows.map(([t, _k, off], i) => (
        <div key={t} style={{ position: 'absolute', left: PX, top: 580 + i * 80, width: 360, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', background: i === 0 ? 'rgba(33,196,93,0.14)' : C.card, border: i === 0 ? `4px solid ${C.green}` : '4px solid transparent', borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 3, 0.05 + off), 12) }}>
          <Tex tex={t} size={50} />
        </div>
      ))}
      <Tag x={PX + 390} y={586} start={at(scene, 3, 0.2)} color={C.green}>smallest</Tag>
    </>
  );
};

// ---------- Solution 1: scaling ----------

const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t: number, d = 14) => ease(f, at(scene, i, t), d);
  const grow = e(1, 0.15, 60);
  const unit = 90 + 26 * grow;
  const m = plane(430, 650, unit);
  const PX = 1180;
  const out = fadeTo(f, at(scene, 5, 0.0), 0, 12);
  const numbers = f >= at(scene, 3, 0.1);
  const tex: FigP['tex'] = numbers ? { a: '24', b: '40', c: '56', L: '15' } : f >= at(scene, 1, 0.2) ? { a: '3k', b: '5k', c: '7k', L: 'L' } : { a: '3', b: '5', c: '7', L: 'L' };
  const ansAt = at(scene, 5, 0.85);
  return (
    <>
      <StickyL />
      <Fig m={m} labels="abc" tex={tex} bis={1} bisLab={1} bisDx={46} />
      <div style={{ opacity: out }}>
        <Eq x={PX} y={115} tex="L=\dfrac{3\cdot5}{3+5}=\dfrac{15}{8}" start={at(scene, 0, 0.35)} size={52} />
        <Tag x={PX} y={262} start={at(scene, 0, 0.7)} color={C.red}>not whole</Tag>
        <Eq x={PX} y={340} tex="L=\dfrac{15k}{8}" start={at(scene, 1, 0.55)} size={56} />
        <Text x={PX} y={492} w={700} size={42} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.15))}>15 and 8 share no factor</Text>
        <Eq x={PX} y={535} tex="8\mid k" start={at(scene, 2, 0.6)} size={62} color={C.green} />
        <Eq x={PX} y={620} tex="k=8:\ 24,\ 40,\ 56,\ L=15" start={at(scene, 3, 0.45)} size={46} />
        <Eq x={PX} y={695} tex="24\times40=960=15\times64" start={at(scene, 4, 0.35)} size={48} />
        <Text x={PX + 300} y={760} w={500} size={40} weight={800} color={C.muted} style={fadeUp(f, at(scene, 4, 0.6))}>64 = 24 + 40</Text>
        <Check x={PX + 640} y={768} start={at(scene, 4, 0.85)}>{''}</Check>
      </div>
      <Eq x={PX - 10} y={260} tex="24+40+56" start={at(scene, 5, 0.1)} size={64} />
      <Eq x={PX + 440} y={260} tex="=120" start={at(scene, 5, 0.5)} size={64} color={C.green} />
      <Answer x={1620} y={540} value="120" start={ansAt} chime={CHIME} />
      <ChipRow x={960} y={730} start={(i) => at(scene, 5, 0.05 + i * 0.03)} hi={(i, ff) => i === 3 && ff >= ansAt} />
    </>
  );
};

// ---------- Solution 1: nothing smaller ----------

const Best: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(480, 620, 80);
  const PX = 930;
  return (
    <>
      <StickyL />
      <Fig m={m} labels="abc" bis={1} bisLab={1} />
      <Text x={PX} y={130} w={950} size={46} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.3))}>
        any triangle = k × (sides with no common factor)
      </Text>
      <Eq x={PX} y={250} tex="\gcd(ab,\ a+b)=1" start={at(scene, 1, 0.45)} size={54} />
      <Card x={PX} y={345} w={930} border={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.1)), padding: '10px 28px' }}>
        <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.3 }}>
          A shared factor divides <span style={{ color: COL_A }}>a</span> or <span style={{ color: COL_B }}>b</span>, and then, through a + b, the other one too.
        </div>
      </Card>
      <Eq x={PX} y={525} tex="k\ge a+b" start={at(scene, 3, 0.15)} size={54} />
      <Eq x={PX} y={605} tex="3,5,7:\ 8\times15=120" start={at(scene, 3, 0.6)} size={54} color={C.green} />
      <Eq x={PX} y={690} tex="7,8,13:\ 15\times28=420" start={at(scene, 4, 0.3)} size={54} />
      <Eq x={PX} y={775} tex="5,16,19:\ 21\times40=840" start={at(scene, 4, 0.75)} size={54} opacity={0.4} />
    </>
  );
};

// ---------- Solution 2: an equilateral triangle ----------

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t: number, d = 14) => ease(f, at(scene, i, t), d);
  const early = fadeTo(f, at(scene, 4, 0.0), 0, 12);
  const mid = fadeTo(f, at(scene, 5, 0.0), 0, 12);
  const PX = 1250;
  return (
    <>
      <Fig
        labels="abc"
        bis={1}
        bisLab={1}
        ce={e(0, 0.25, 30)}
        arcE={e(1, 0.2)}
        shadeE={e(2, 0.15)}
        eLab={e(2, 0.25)}
        par={e(3, 0.2)}
        cmp={e(4, 0.2)}
        brEB={e(4, 0.3)}
      />
      <div style={{ opacity: early }}>
        <Eq x={PX} y={150} tex="180^\circ-120^\circ=60^\circ" start={at(scene, 1, 0.4)} size={48} />
        <Tag x={PX} y={250} start={at(scene, 2, 0.5)} color={C.primary}>equilateral!</Tag>
        <Eq x={PX} y={340} tex="\text{slanted side}\parallel L" start={at(scene, 3, 0.45)} size={54} color={C.violet} />
      </div>
      <div style={{ opacity: mid }}>
        <Eq x={PX} y={150} tex="\text{small triangle}\sim\text{big triangle}" start={at(scene, 4, 0.35)} size={52} color={C.ink} />
        <Eq x={PX} y={240} tex="L\leftrightarrow a" start={at(scene, 4, 0.5)} size={52} color={C.violet} />
        <Eq x={PX} y={330} tex="b\leftrightarrow a+b" start={at(scene, 4, 0.7)} size={52} color={C.blue} />
      </div>
      <div style={{ opacity: fadeTo(f, at(scene, 8, 0.0), 0, 12) }}>
        <Eq x={PX} y={115} tex="\dfrac{L}{a}=\dfrac{b}{a+b}" start={at(scene, 5, 0.3)} size={54} />
        <Eq x={PX} y={240} tex="L=\dfrac{ab}{a+b}" start={at(scene, 5, 0.65)} size={54} color={C.green} />
        <Eq x={PX} y={365} tex="\dfrac1L=\dfrac1a+\dfrac1b" start={at(scene, 6, 0.45)} size={54} />
        <Eq x={PX} y={490} tex="\dfrac13+\dfrac15=\dfrac{8}{15}" start={at(scene, 7, 0.25)} size={54} />
        <Eq x={PX} y={615} tex="L=\dfrac{15}{8}" start={at(scene, 7, 0.7)} size={58} color={C.green} />
      </div>
      <Card x={PX - 40} y={260} w={690} border={C.green} style={{ ...fadeUp(f, at(scene, 8, 0.45)), textAlign: 'center', background: C.card }}>
        <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.3 }}>
          <span style={{ color: C.green }}>120° angle</span> → hunt for an equilateral triangle
        </div>
      </Card>
    </>
  );
};

// ---------- Common traps ----------

type TR = { tex: string; line: number; t: number; color?: string };
const TrapCard: React.FC<{ x: number; y: number; head: string; rows: TR[]; status?: { text: string; color: string; line: number; t: number }; scene: Scene; start: number }> = ({ x, y, head, rows, status, scene, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 366, background: C.card, borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '14px 28px', boxSizing: 'border-box', ...fadeUp(f, start) }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 54 }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 38, fontWeight: 900 }}>{head}</div>
        {status && (
          <div style={{ ...fadeUp(f, at(scene, status.line, status.t), 10), background: status.color, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 38, fontWeight: 900 }}>{status.text}</div>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0, marginTop: 4 }}>
        {rows.map((r, i) => (
          <div key={i} style={{ ...fadeUp(f, at(scene, r.line, r.t), 12), whiteSpace: 'nowrap' }}>
            <Tex tex={r.tex} size={42} color={r.color ?? C.ink} />
          </div>
        ))}
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard scene={scene} x={50} y={110} head="A · 15" start={at(scene, 0, 0)} rows={[{ tex: '3+5+7=15', line: 0, t: 0.25 }, { tex: 'L=\\dfrac{3\\cdot5}{3+5}=\\dfrac{15}{8}', line: 0, t: 0.62 }]} status={{ text: 'not whole', color: C.red, line: 0, t: 0.8 }} />
    <TrapCard
      scene={scene}
      x={990}
      y={110}
      head="B · 60"
      start={at(scene, 1, 0)}
      rows={[
        { tex: 'L=\\dfrac{2ab}{a+b}=\\dfrac{15}{4}', line: 1, t: 0.45, color: C.red },
        { tex: '\\times4:\\ 12+20+28=60', line: 2, t: 0.15 },
        { tex: 'L=\\dfrac{12\\cdot20}{12+20}=\\dfrac{15}{2}', line: 2, t: 0.6 },
      ]}
      status={{ text: 'not whole', color: C.red, line: 2, t: 0.8 }}
    />
    <TrapCard
      scene={scene}
      x={50}
      y={480}
      head="C · 105"
      start={at(scene, 3, 0)}
      rows={[
        { tex: '\\dfrac{ab}{c}=\\dfrac{15}{7}', line: 3, t: 0.55, color: C.red },
        { tex: '\\times7:\\ 21+35+49=105', line: 4, t: 0.1 },
        { tex: 'L=\\dfrac{21\\cdot35}{21+35}=\\dfrac{105}{8}', line: 4, t: 0.5 },
      ]}
      status={{ text: 'not whole', color: C.red, line: 4, t: 0.8 }}
    />
    <TrapCard
      scene={scene}
      x={990}
      y={480}
      head="E · 420"
      start={at(scene, 5, 0)}
      rows={[
        { tex: '7,\\ 8,\\ 13\\ \\times15=105,\\ 120,\\ 195', line: 5, t: 0.3 },
        { tex: '105+120+195=420>120', line: 5, t: 0.6, color: C.amber },
        { tex: 'L=\\dfrac{56}{15}\\times15=56', line: 5, t: 0.8 },
      ]}
      status={{ text: 'works, too big', color: C.amber, line: 5, t: 0.85 }}
    />
  </>
);

// ---------- variant ----------

const VariantCard: React.FC<{ f: number; start: number }> = ({ f, start }) => (
  <Card x={110} y={170} w={1000} border={C.violet} style={fadeUp(f, start)}>
    <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.35 }}>
      Same kind of triangle: whole sides, a 120° angle. Now the bisector is <span style={{ color: C.violet }}>L = 45</span>.
      <div style={{ marginTop: 10, color: C.violet, fontWeight: 900 }}>What is the perimeter?</div>
    </div>
  </Card>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantCard f={f} start={at(scene, 0, 0.1)} />
      <Fig m={plane(1400, 600, 80)} labels="abc" bis={1} bisLab={1} tex={{ L: '45' }} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantCard f={f} start={0} />
      <Fig m={plane(420, 760, 80)} labels="abc" bis={1} bisLab={1} tex={{ L: '45' }} />
      <Countdown scene={scene} seconds={5} x={1450} y={560} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const PX = 860;
  const ansAt = at(scene, 3, 0.97);
  return (
    <>
      <Fig m={plane(380, 640, 70)} labels="abc" bis={1} bisLab={1} tex={{ L: '45' }} />
      <Eq x={PX} y={120} tex="k=m(a+b)\ \Rightarrow\ L=m\cdot ab" start={at(scene, 0, 0.5)} size={54} />
      <Eq x={PX} y={215} tex="ab\ge7\cdot8=56>45" start={at(scene, 1, 0.6)} size={54} color={C.red} />
      <Eq x={PX} y={330} tex="\dfrac{15k}{8}=45\ \Rightarrow\ k=24" start={at(scene, 2, 0.55)} size={54} />
      <Eq x={PX} y={470} tex="72,\ 120,\ 168" start={at(scene, 3, 0.1)} size={56} />
      <Eq x={PX} y={565} tex="72+120+168=" start={at(scene, 3, 0.55)} size={56} />
      <Eq x={PX + 520} y={565} tex="360" start={ansAt - 6} size={64} color={C.green} />
      <Answer x={1680} y={470} value="360" start={ansAt} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig m={plane(540, 680, 90)} labels="abc" bis={1} bisLab={1} />
      <Card x={1000} y={150} w={850} border={C.violet} style={fadeUp(f, at(scene, 0, 0.2))}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.violet }}>Split the angle</div>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.ink }}>compare areas</div>
        <div style={{ marginTop: 6 }}><Tex tex="L=\dfrac{ab}{a+b}" size={64} color={C.green} /></div>
      </Card>
      <Card x={1000} y={560} w={850} border={C.primary} style={fadeUp(f, at(scene, 1, 0.2))}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.ink }}>
          Scale the <span style={{ color: C.primary }}>smallest</span> triangle until every length is whole
        </div>
      </Card>
      <ChimeNone />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};
const ChimeNone: React.FC = () => null;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-helper': Helper,
  'sol1-areas': Areas,
  'sol1-family': Family,
  'sol1-scale': Scale,
  'sol1-best': Best,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 3-5-7 triangle, 120° arc, bisector with "L = ?". No answer.
export const Thumb: React.FC = () => {
  const m = plane(160, 440, 92);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="s">It's <span style={{ color: C.red }}>15?</span></span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <StageSize.Provider value={[660, 640]}>
          <Fig m={m} labels="num" bis={1} bisLab={1} bisTex="L=?" bisSize={1.1} bisDx={66} arcLab={false} />
        </StageSize.Provider>
      </div>
    </ThumbFrame>
  );
};

// keep interpolate/clamp imports used by future tweaks
void interpolate;
void clamp;
